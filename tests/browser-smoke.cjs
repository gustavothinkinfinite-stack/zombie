"use strict";
/* Fase XVII — Prueba real en Chromium, ejecutada en GitHub Actions.
 * node tests/browser-smoke.cjs (requiere "playwright" y servidor HTTP local).
 * Nunca usa la partida de un usuario: perfil de navegador aislado.
 */
const assert=require("node:assert/strict");
const {chromium}=require("playwright");
const fs=require("node:fs");
const {createHash}=require("node:crypto");
const base=process.env.GAME_URL||"http://127.0.0.1:4173/";
const key="cronicas-paris-ghoul-v1";
// La comparación pública habitual usa URLs sin caché; esta comprobación observa
// los bytes que Chromium recibió realmente con las URLs normales de index.html.
const entryBundleManifest=fs.existsSync("entry-bundles.json")?JSON.parse(fs.readFileSync("entry-bundles.json","utf8")):null;
const verifyBrowserAssets=Boolean(process.env.GAME_URL)||!!entryBundleManifest;
const expectedBrowserAssets=new Map();
if(verifyBrowserAssets){
 const html=fs.readFileSync("index.html","utf8");
 const origin=new URL(base).origin;
 for(const tag of html.match(/<(?:script|link)\b[^>]*>/gi)||[]){
  const script=/^<script\b/i.test(tag);
  if(!script&&!/\brel\s*=\s*["']stylesheet["']/i.test(tag))continue;
  const attribute=tag.match(script?/\bsrc\s*=\s*["']([^"']+)["']/i:/\bhref\s*=\s*["']([^"']+)["']/i);
  if(!attribute)continue;
  const url=new URL(attribute[1],base);
  if(url.origin!==origin||!/\.(?:js|css)$/i.test(url.pathname))continue;
  const path=decodeURIComponent(url.pathname).replace(/^\/+/,"");
  assert.ok(!path.split("/").includes(".."),"Ruta de recurso no segura: "+path);
  assert.ok(fs.existsSync(path),"Falta recurso de entrada: "+path);
  expectedBrowserAssets.set(url.href,createHash("sha256").update(fs.readFileSync(path)).digest("hex"));
 }
 assert.ok(expectedBrowserAssets.size>=14,"No se detectaron suficientes recursos JS/CSS");
}
(async()=>{
 const browser=await chromium.launch({headless:true});
 const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:"reduce"});
 const page=await context.newPage();
 const errors=[],httpFailures=[],checks=[];
 const browserAssetResponses=new Map(),initialResourceRequests=[];
 const startedAt=new Date().toISOString();
 page.on("pageerror",e=>errors.push(String(e)));
 page.on("request",r=>{const u=new URL(r.url());if(u.origin===new URL(base).origin&&/\.(?:js|css)$/i.test(u.pathname))initialResourceRequests.push(u.href);});
 page.on("response",response=>{
   if(expectedBrowserAssets.has(response.url()))browserAssetResponses.set(response.url(),response);
   if(response.status()>=400&&/\.(?:js|css)(?:\?|$)/.test(response.url()))
     httpFailures.push(response.status()+" "+response.url());
 });
 await context.tracing.start({screenshots:true,snapshots:true,sources:true});
 const check=async(label,fn)=>{
   await fn();
   checks.push({label,status:"passed"});
   console.log("OK: "+label);
 };
 const report=(status,error=null)=>({
   result:status,url:base,startedAt,finishedAt:new Date().toISOString(),
   checks,errors,httpFailures,error:error?String(error):null
 });
 try{
  if(entryBundleManifest){
   await check("Un error real de módulo agrupado sigue siendo un error de Chromium",async()=>{
    const os=require("node:os"),path=require("node:path"),{chunk}=require("../tools/build-entry-bundles.cjs");
    const tmp=fs.mkdtempSync(path.join(os.tmpdir(),"paris-bundle-browser-error-"));
    try{
     fs.writeFileSync(path.join(tmp,"vtm-test-a.js"),'"use strict"; window.__qaStrictThis=this===window; throw Error("QA bundle module failure");');
     fs.writeFileSync(path.join(tmp,"vtm-test-b.js"),'window.__qaNextModule=true;');
     const generated=chunk(tmp,{sources:["vtm-test-a.js","vtm-test-b.js"]}).toString();
     for(const fallback of [false,true]){
      const isolated=await browser.newContext();
      try{
       const probe=await isolated.newPage();
       const reported=probe.waitForEvent("pageerror",{predicate:e=>e.message.includes("QA bundle module failure"),timeout:10000});
       const disable=fallback?'<script>Object.defineProperty(window,"reportError",{value:undefined,configurable:true});</script>':"";
       await probe.setContent(disable+'<script>'+generated+'</script>');
       await reported;
       assert.deepEqual(await probe.evaluate(()=>[window.__qaStrictThis,window.__qaNextModule]),[true,true]);
      }finally{await isolated.close();}
     }
    }finally{fs.rmSync(tmp,{recursive:true,force:true});}
   });
  }
  await page.goto(base,{waitUntil:"load"});
  await check("La portada identifica el RPG en desarrollo",async()=>{
   assert.match(await page.locator(".brand-version").innerText(),/RPG NARRATIVO · EN DESARROLLO/);
   assert.match(await page.title(),/Crónicas de París/);
   assert.equal(errors.length,0,errors.join("\n"));
  });
  if(entryBundleManifest){
   await check("La entrada agrupada no solicita fuentes individuales",async()=>{
    const groups=entryBundleManifest.groups,sources=groups.flatMap(g=>g.sources);
    assert.equal(groups.length,8);
    assert.deepEqual(groups.filter(g=>g.direct).map(g=>g.file),["vtm-urban-layout.js","vtm-noir-roll.js","vtm-game.js"]);assert.equal(new Set(sources).size,sources.length);assert.ok(sources.length>=76);
    assert.equal(groups.at(-1).file,"vtm-game.js");
    assert.deepEqual([...initialResourceRequests].sort(),[...expectedBrowserAssets.keys()].sort(),"Cada JS/CSS de entrada debe solicitarse una vez; no se permite una ráfaga de fuentes individuales.");
    assert.equal(initialResourceRequests.filter(u=>/\.js$/.test(new URL(u).pathname)).length,groups.length);
    console.log("Entrada agrupada: "+sources.length+" fuentes; "+initialResourceRequests.length+" solicitudes iniciales JS/CSS.");
   });
  }
  if(verifyBrowserAssets){
   await check("Chromium carga los JS/CSS publicados, sin saltarse la caché",async()=>{
    const differences=[];
    for(const [url,expected] of expectedBrowserAssets){
     const response=browserAssetResponses.get(url);
     if(!response){differences.push("No cargado: "+url);continue;}
     if(response.status()!==200){differences.push("HTTP "+response.status()+": "+url);continue;}
     try{
      const actual=createHash("sha256").update(await response.body()).digest("hex");
      if(actual!==expected)differences.push("Versión distinta: "+url);
     }catch(error){differences.push("No se pudo leer "+url+": "+String(error));}
    }
    assert.deepEqual(differences,[],"El navegador recibió recursos desactualizados: "+differences.join("; "));
    console.log("Recursos JS/CSS cargados en Chromium: "+expectedBrowserAssets.size+"/"+expectedBrowserAssets.size);
   });
  }
  await check("El creador de personaje responde a los controles",async()=>{
   await page.locator("#startNew").click();
   await page.locator("#creator-name").fill("Prueba de navegador");
   await page.locator("#nextStep").click();
   assert.match(await page.locator("#stepMark").innerText(),/PASO 2 \/ 6/);
  });
  await page.evaluate((saveKey)=>{
   const d=window.VTM_DATA;
   const attr=Object.fromEntries(Object.values(d.attributes).flat().map(n=>[n,2]));
   const skills=Object.fromEntries(Object.values(d.abilities).flat().map(n=>[n,1]));
   const backgrounds=Object.fromEntries(d.backgrounds.map(n=>[n,0]));
   backgrounds.Recursos=2;
   const character={name:"Inspección automática",concept:"Investigador",nature:"Superviviente",demeanor:"Protector",clan:"Toreador",
    attr,skills,backgrounds,virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:6,willpower:3,disciplines:{},appearance:window.VTM_APPEARANCE.normalize()};
   const game={version:1,character,scene:"house",x:240,y:220,appreciation:0,activeQuest:null,readyReport:null,questIndex:0,history:[],
    embraced:false,hasSpoken:false,disciplineSpent:0,observed:{},arc:{clues:[],outcome:null,visited:[]},relations:{dupont:0},exposure:0,
    cityPos:{x:46,y:267},venue:null,district:null,districtVisited:[],districtNotes:{},venueReturn:null,
    sidevenue:null,sideReturn:null,localPlaces:{},localClues:[],localCases:{},contactMemory:{},contactIntroductions:{},contactLeads:[],
    flags:{},npcRelations:{},npcFlags:{},knownNpcs:[],access:{},sideQuests:{},
    factions:{camarilla:0,brujah:0,nosferatu:0,tremere:0},clock:{night:1,minutes:1215}};
   localStorage.setItem(saveKey,JSON.stringify(game));
  },key);
  await page.reload({waitUntil:"load"});
  await check("Continuar partida abre el mapa con guardado compatible",async()=>{
   assert.equal(await page.locator("#continueGame").isDisabled(),false);
   await page.locator("#continueGame").click();
   assert.equal(await page.locator("#play").isVisible(),true);
   assert.equal(await page.locator("#world").isVisible(),true);
   await page.locator("#journalBtn").click();await page.locator("#nbTab-archive").click();
   assert.equal(await page.locator("#journalModal").isVisible(),true);
   const body=await page.locator("#journalDetail").innerText();
   assert.match(body,/Passy/);
   assert.match(body,/Saint-Denis/);
   await page.locator("#journalClose").click();
  });
  await check("El atlas ilustrado o SVG de respaldo se carga sin alterar la partida",async()=>{
   const isolated=await browser.newContext({viewport:{width:1759,height:900},reducedMotion:"reduce"});
   try{
    const mapPage=await isolated.newPage();
    const saved=await page.evaluate(saveKey=>JSON.parse(localStorage.getItem(saveKey)),key);
    saved.scene="paris";saved.x=46;saved.y=267;saved.cityPos={x:46,y:267};
    await mapPage.addInitScript(({saveKey,game})=>{
     localStorage.setItem(saveKey,JSON.stringify(game));
    },{saveKey:key,game:saved});
    await mapPage.goto(base,{waitUntil:"load"});
    await mapPage.locator("#continueGame").click();
    await mapPage.waitForFunction(()=>window.VTM_NOIR_CITY_MAP?window.VTM_NOIR_CITY_MAP.status()==="ready":window.VTM_GRAPHICS?.backgroundStatus().ready>0,null,{timeout:12000});
    if(await mapPage.evaluate(()=>!!window.VTM_NOIR_CITY_MAP)){const atlas=await mapPage.request.get(new URL("art-prototype/paris-atlas.webp",base).href);assert.equal(atlas.status(),200);}
    const image=await mapPage.request.get(new URL("assets/paris-nocturno.svg",base).href);
    assert.equal(image.status(),200,"El arte SVG debe estar disponible en el servidor");
    assert.equal(await mapPage.locator("#world").getAttribute("width"),"960");
    // Una imagen cargada puede pasar las pruebas aun cuando el motor pinte
    // solamente el cuarto superior izquierdo. Verificar la escala efectiva
    // y que las cuatro regiones del lienzo contengan píxeles reales.
    await mapPage.waitForTimeout(320);
    const coverage=await mapPage.locator("#world").evaluate(canvas=>{
      const ctx=canvas.getContext("2d");
      const matrix=ctx.getTransform();
      const {width,height}=canvas;
      const quadrants=[];
      for(const y0 of [0,height/2])for(const x0 of [0,width/2]){
        let total=0,solid=0,brightness=0;
        for(let y=y0+28;y<y0+height/2-22;y+=27){
          for(let x=x0+26;x<x0+width/2-20;x+=27){
            const rgb=ctx.getImageData(x,y,1,1).data;
            const light=(rgb[0]+rgb[1]+rgb[2])/3;
            total++;brightness+=light;
            if(light>12)solid++;
          }
        }
        quadrants.push({coverage:solid/total,mean:brightness/total});
      }
      return {scale:matrix.a,scaleY:matrix.d,quadrants};
    });
    assert.ok(Math.abs(coverage.scale-2)<.01&&Math.abs(coverage.scaleY-2)<.01,
      "La escala del mapa debe ser 2x en ambos ejes: "+JSON.stringify(coverage));
    for(let index=0;index<coverage.quadrants.length;index++){
      const quad=coverage.quadrants[index];
      assert.ok(quad.coverage>.68&&quad.mean>18,
        "El mapa tiene un cuadrante negro o incompleto "+index+": "+JSON.stringify(coverage));
    }
    await mapPage.locator("#world").screenshot({path:"paris-map-preview.png"});
   }finally{await isolated.close();}
  });
  await check("Los menús de ocho barrios reactivos aparecen",async()=>{
   await page.locator("#actionsBtn").click();
   const menu=await page.locator("#dialogOptions").innerText();
   assert.match(menu,/investigar el robo de Bastilla/i);
   assert.match(menu,/otros siete barrios/i);
   assert.match(menu,/La Sangre y la Bestia/i);
   assert.match(menu,/Conspiración del Principado/i);
   await page.locator("#dialogClose").click();
  });
  await check("La Sangre y la Bestia abre su estado sin perder la partida",async()=>{
   await page.locator("#actionsBtn").click();
   await page.locator("#dialogOptions button").filter({hasText:"La Sangre y la Bestia"}).click();
   assert.match(await page.locator("#dialogTitle").innerText(),/La Sangre y la Bestia/);
   assert.match(await page.locator("#dialogText").innerText(),/Ghoul|Sangre/);
   await page.locator("#dialogClose").click();
  });
  await check("El prólogo conspirativo se inicia y persiste con las misiones antiguas",async()=>{
   await page.locator("#actionsBtn").click();
   await page.locator("#dialogOptions button").filter({hasText:"investigar coincidencias"}).click();
   assert.match(await page.locator("#dialogTitle").innerText(),/Crónica del Principado/);
   await page.locator("#dialogOptions button").filter({hasText:"Comenzar a contrastar registros"}).click();
   assert.match(await page.locator("#dialogText").innerText(),/Fuentes corroboradas: 0\/4/);
   await page.locator("#dialogClose").click();
   const current=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
   assert.equal(current.principado.accepted,true);
   assert.ok(current.elizabeth||current.arc,"El caso y progreso existentes siguen guardados");
  });
  await check("La campaña principal no revela secretos antes del prólogo",async()=>{
   await page.locator("#actionsBtn").click();
   await page.locator("#dialogOptions button").filter({hasText:"Campaña principal"}).click();
   const text=await page.locator("#dialogText").innerText();
   assert.match(text,/prólogo documental/i);
   assert.doesNotMatch(text,/antigua anarquista|usurpación|sexta generación/i);
   await page.locator("#dialogClose").click();
  });
  // El guardado al salir de la página anterior no debe reemplazar la posición de prueba.
  // Aplicamos el escenario antes de que arranque el motor en la nueva navegación.
  await page.addInitScript(saveKey=>{
   const pending=sessionStorage.getItem("__cronicas_smoke_pending");
   if(pending){
    localStorage.setItem(saveKey,pending);
    sessionStorage.removeItem("__cronicas_smoke_pending");
   }
  },key);
  const expectedTitles={
   passy:"La valija del mensajero",
   stjuly:"Una invitación falsificada",
   elysee:"El pase extraviado",
   hemeroteca:"Un legajo alterado",
   saintdenis:"El cargamento desviado",
   policia:"La carpeta extraviada",
   tuneles:"La avería del conducto"
  };
  const places=Object.keys(expectedTitles);
  for(const district of places){
   await page.evaluate(([saveKey,id])=>{
    const game=JSON.parse(localStorage.getItem(saveKey));
    game.scene="district";game.district=id;const clue=window.VTM_URBAN_LAYOUT?.byId?.[id]?.regional?.clue;game.x=clue?.x??236;game.y=clue?.y??216;game.clock.night=1;game.clock.minutes=23*60+50;
    // La ficción del dossier existe sólo en este perfil aislado de Chromium.
    if(id==="passy"){
     game.principado=game.principado||{};game.principado.dossier=true;
     game.access=game.access||{};game.access.elysee=true;
    }
    sessionStorage.setItem("__cronicas_smoke_pending",JSON.stringify(game));
   },[key,district]);
   await page.reload({waitUntil:"load"});
   await page.locator("#continueGame").click();
   if(district==="passy"){
    await check("La campaña abre acto I sin revelar secretos anticipados",async()=>{
     await page.locator("#actionsBtn").click();
     await page.locator("#dialogOptions button").filter({hasText:"Campaña principal"}).click();
     await page.locator("#dialogOptions button").filter({hasText:"Abrir investigación reservada"}).click();
     const body=await page.locator("#dialogText").innerText();
     assert.match(body,/Una ausencia en los archivos/);
     assert.doesNotMatch(body,/antigua anarquista|usurpación|sexta generación/i);
     await page.locator("#dialogClose").click();
     const stored=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
     assert.equal(stored.conspiracy.started,true);
     assert.equal(stored.conspiracy.revealed,false);
     assert.equal(stored.conspiracy.chapter,1);
    });
    await check("Sigilo y carrera — controles de la Fase XIX",async()=>{
     await page.evaluate(()=>document.activeElement?.blur());
     await page.keyboard.press("c");
     const crouched=await page.evaluate(k=>JSON.parse(localStorage.getItem(k))?.stealthChase?.crouched,key);
     assert.equal(crouched,true,"La tecla C debe guardar el modo sigilo");
     assert.match(await page.locator("#stealthStatus").innerText(),/Sigilo activo/);
     await page.keyboard.down("Shift");await page.keyboard.down("d");
     await page.waitForTimeout(75);await page.keyboard.up("d");await page.keyboard.up("Shift");
     await page.keyboard.press("c");
     assert.equal(await page.evaluate(k=>JSON.parse(localStorage.getItem(k))?.stealthChase?.crouched,key),false);
    });
   }
   await check("Mapa + objeto interactivo de "+district,async()=>{
    assert.equal(await page.locator("#play").isVisible(),true);
    const state=await page.locator("#sceneTitle").innerText();
    assert.ok(state.length>0);
    // El botón Continuar partida puede conservar el foco después de ocultarse.
    // Comprobamos E desde la superficie de juego, no desde un botón oculto.
    await page.evaluate(()=>document.activeElement?.blur());
    await page.keyboard.press("e");
    await page.waitForSelector("#dialog:not(.hidden)",{timeout:5000});
    const title=await page.locator("#dialogTitle").innerText();
    assert.equal(title.trim(),expectedTitles[district],`Escena equivocada en ${district}: ${title}`);
    await page.locator("#dialogClose").click();
    assert.equal(errors.length,0,errors.join("\n"));
   });
  }

  await check("EP/47 conserva audiencia y custodia tras recuperar un respaldo",async()=>{
   // Navegador aislado: no modifica el guardado de las demás pruebas.
   const isolated=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:"reduce"});
   try{
    const ep=await isolated.newPage();
    const epErrors=[];
    ep.on("pageerror",error=>epErrors.push(String(error)));
    const source=await page.evaluate(saveKey=>JSON.parse(localStorage.getItem(saveKey)),key);
    assert.ok(source&&source.version===1,"Se necesita una partida compatible para EP/47");
    source.scene="venue";source.venue="elysee";source.district=null;source.x=315;source.y=129;source.access={...(source.access||{}),elysee:true};source.clock={...(source.clock||{}),minutes:1300};
    source.elizabeth={status:"reported",evidence:["apartment","police"],history:[]};
    source.parkerDossier={};
    delete source.parkerPolitics;
    await ep.addInitScript(({saveKey,game})=>{
     if(!sessionStorage.getItem("__ep_initialised")){
      localStorage.setItem(saveKey,JSON.stringify(game));
      sessionStorage.setItem("__ep_initialised","1");
     }
    },{saveKey:key,game:source});
    await ep.goto(base,{waitUntil:"load"});
    await ep.locator("#continueGame").click();
    await ep.locator("#ep-open").click();
    const epSnapshot=await ep.evaluate(()=>({
     playHidden:document.getElementById("play")?.classList.contains("hidden"),
     modalHidden:document.getElementById("ep-modal")?.classList.contains("hidden"),
     docs:document.querySelectorAll("#ep-body [data-doc]").length,
     body:document.getElementById("ep-body")?.innerText?.slice(0,250),
     politicsLoaded:!!window.VTM_PARKER_POLITICS
    }));
    assert.ok(epSnapshot.docs===8,
     "EP/47 debe mostrar ocho documentos: "+JSON.stringify({epSnapshot,epErrors}));
    for(const id of ["EP-03","EP-04","EP-05","EP-06"])
     await ep.locator('[data-doc="'+id+'"]').click();
    for(const id of ["porter","route"])
     await ep.locator('[data-issue="'+id+'"]').click();
    assert.equal(await ep.locator("[data-protect]").count(),0,"El dossier sólo permite lectura de garantías");
    await ep.locator("#ep-close").click();await ep.evaluate(()=>Math.random=()=>.99);
    const protectionBefore=await ep.evaluate(saveKey=>JSON.parse(localStorage.getItem(saveKey)).clock.minutes,key);
    await ep.locator("#actionsBtn").click();await ep.locator("#dialogOptions button").filter({hasText:"Expediente Elizabeth Parker"}).click();
    await ep.locator("#dialogOptions button").filter({hasText:"Custodia bajo autoridad del Sheriff"}).click();
    await ep.locator("#dialogOptions button").filter({hasText:"Solicitar garantías de protección"}).click();
    const realProtection=await ep.evaluate(saveKey=>JSON.parse(localStorage.getItem(saveKey)),key);
    assert.equal(realProtection.clock.minutes,protectionBefore+20);assert.equal(realProtection.parkerPolitics.protection,"sheriff");
    await ep.locator("#dialogClose").click();await ep.locator("#ep-open").click();
    const hearingBefore=await ep.evaluate(saveKey=>JSON.parse(localStorage.getItem(saveKey)).clock.minutes,key);await ep.locator("#ep-hearing").click();
    const completed=await ep.evaluate(saveKey=>JSON.parse(localStorage.getItem(saveKey)),key);
    assert.equal(completed.clock.minutes,hearingBefore+20);assert.equal(completed.parkerDossier.collected.length,4);
    assert.equal(completed.parkerDossier.linked.length,2);
    assert.equal(completed.parkerPolitics.protection,"sheriff");
    assert.equal(completed.parkerPolitics.verdict,"inquiry");
    assert.equal(completed.elizabeth.status,"reported");
    await ep.locator("#ep-close").click();
    await ep.locator("#manualSaveBtn").click();
    const backup=await ep.evaluate(saveKey=>JSON.parse(localStorage.getItem(saveKey+"-backup")),key);
    assert.equal(backup.parkerPolitics.verdict,"inquiry","El respaldo debe conservar la audiencia");
    assert.equal(backup.parkerDossier.linked.length,2);
    // Corromper el principal al iniciar la nueva página evita que un guardado
    // al descargar la anterior falsee la prueba de recuperación.
    await ep.addInitScript(saveKey=>{
     if(sessionStorage.getItem("__ep_corrupt_once")==="1"){
      localStorage.setItem(saveKey,"{guardado principal ilegible");
      sessionStorage.removeItem("__ep_corrupt_once");
     }
    },key);
    await ep.evaluate(()=>sessionStorage.setItem("__ep_corrupt_once","1"));
    const confirmations=[];
    ep.on("dialog",dialog=>{confirmations.push(dialog.message());return dialog.accept();});
    await ep.reload({waitUntil:"load"});
    assert.equal(await ep.locator("#continueGame").isDisabled(),false);
    await ep.locator("#continueGame").click();
    assert.equal(confirmations.length,1,"Recuperar exige confirmación del jugador");
    assert.match(confirmations[0],/copia de respaldo válida/i);
    await ep.locator("#ep-open").click();
    const body=await ep.locator("#ep-body").innerText();
    assert.match(body,/4\/8 documentos · 2\/5 contradicciones/);
    assert.match(body,/Protección elegida:/);
    assert.match(body,/Presentación registrada/);
    assert.doesNotMatch(body,/antigua anarquista|usurpación|sexta generación/i);
    assert.equal(await ep.locator("#ep-hearing").isDisabled(),true,"La audiencia no se repite");
    const restored=await ep.evaluate(saveKey=>JSON.parse(localStorage.getItem(saveKey)),key);
    assert.equal(restored.parkerPolitics.verdict,"inquiry");
    assert.equal(restored.parkerPolitics.protection,"sheriff");
    assert.equal(restored.elizabeth.status,"reported");
    assert.equal(restored.parkerDossier.linked.length,2);
   }finally{await isolated.close();}
  });
  await check("Cancelar recuperación mantiene intactos el principal dañado y su respaldo",async()=>{
   // Perfil aislado: comprueba consentimiento sin tocar partidas de jugadores.
   const isolated=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:"reduce"});
   try{
    const recovery=await isolated.newPage();
    const saved=await page.evaluate(saveKey=>JSON.parse(localStorage.getItem(saveKey)),key);
    assert.equal(saved.version,1);
    const backup=JSON.stringify(saved);
    const damaged="{guardado principal ilegible";
    await recovery.addInitScript(({saveKey,backup,damaged})=>{
     if(sessionStorage.getItem("__recovery_consent_setup")!=="1"){
      localStorage.setItem(saveKey,damaged);
      localStorage.setItem(saveKey+"-backup",backup);
      sessionStorage.setItem("__recovery_consent_setup","1");
     }
    },{saveKey:key,backup,damaged});
    await recovery.goto(base,{waitUntil:"load"});
    assert.equal(await recovery.locator("#continueGame").isDisabled(),false);
    const prompts=[];
    recovery.on("dialog",async dialog=>{
     prompts.push(dialog.message());
     if(prompts.length===1)await dialog.dismiss();
     else await dialog.accept();
    });
    await recovery.locator("#continueGame").click();
    assert.equal(prompts.length,1,"La recuperación debe solicitar consentimiento");
    assert.match(prompts[0],/copia de respaldo válida/i);
    assert.equal(await recovery.locator("#welcome").isVisible(),true);
    assert.equal(await recovery.locator("#play").isVisible(),false);
    const rejected=await recovery.evaluate(saveKey=>({
     primary:localStorage.getItem(saveKey),
     backup:localStorage.getItem(saveKey+"-backup")
    }),key);
    assert.equal(rejected.primary,damaged,"Rechazar no debe sobrescribir el principal");
    assert.equal(rejected.backup,backup,"Rechazar no debe tocar la copia recuperable");
    await recovery.locator("#continueGame").click();
    assert.equal(prompts.length,2,"Aceptar después debe solicitar confirmación nuevamente");
    assert.equal(await recovery.locator("#play").isVisible(),true);
    const accepted=await recovery.evaluate(saveKey=>({
     primary:localStorage.getItem(saveKey),
     backup:localStorage.getItem(saveKey+"-backup")
    }),key);
    assert.equal(JSON.parse(accepted.primary).version,1);
    assert.equal(JSON.parse(accepted.primary).character.name,saved.character.name);
    assert.equal(accepted.backup,backup,"Aceptar conserva el respaldo válido");
   }finally{await isolated.close();}
  });
  await check("Guardar, reiniciar y cargar no elimina la partida",async()=>{
   await page.locator("#manualSaveBtn").click();
   const raw=await page.evaluate(k=>localStorage.getItem(k),key);
   const save=JSON.parse(raw);
   assert.equal(save.version,1);
   assert.ok(save.reactiveDistricts?.cases?.passy);
   assert.ok(save.reactiveDistricts?.cases?.tuneles);
   await page.reload({waitUntil:"load"});
   assert.equal(await page.locator("#continueGame").isDisabled(),false);
  });
  await check("Importar partida exige consentimiento, preserva copia anterior y permite continuar",async()=>{
   const isolated=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:"reduce",acceptDownloads:true});
   try{
    const imported=await isolated.newPage();
    const saved=await page.evaluate(saveKey=>JSON.parse(localStorage.getItem(saveKey)),key);
    const previous=JSON.stringify({...saved,character:{...saved.character,name:"Partida anterior QA"}});
    const candidate=JSON.stringify({...saved,character:{...saved.character,name:"Partida importada QA"}});
    await imported.addInitScript(({key,previous})=>{
     if(!sessionStorage.getItem("portableQA")){localStorage.setItem(key,previous);localStorage.setItem(key+"-backup",previous);sessionStorage.setItem("portableQA","1");}
    },{key,previous});
    await imported.goto(base,{waitUntil:"load"});
    let prompts=0;
    imported.on("dialog",d=>{prompts++;return prompts===1?d.dismiss():d.accept();});
    const file={name:"partida.json",mimeType:"application/json",buffer:Buffer.from(candidate)};
    await imported.locator("#portable-save-file").setInputFiles(file);
    await imported.locator("#portable-save-status").filter({hasText:"cancelada"}).waitFor();
    assert.equal(await imported.evaluate(k=>localStorage.getItem(k),key),previous);
    assert.equal(await imported.evaluate(k=>localStorage.getItem(k+"-backup"),key),previous);
    await Promise.all([imported.waitForEvent("framenavigated"),imported.locator("#portable-save-file").setInputFiles(file)]);
    await imported.locator("#continueGame").waitFor();
    assert.equal(await imported.evaluate(k=>JSON.parse(localStorage.getItem(k)).character.name,key),"Partida importada QA");
    assert.equal(await imported.evaluate(k=>localStorage.getItem(k+"-backup"),key),previous);
    const archive=await imported.evaluate(k=>JSON.parse(localStorage.getItem(k+"-import-previous")),key);
    assert.equal(archive.primary,previous);assert.equal(archive.backup,previous);
    const download=imported.waitForEvent("download");
    await imported.locator("#portable-save-previous").click();
    assert.equal((await download).suggestedFilename(),"cronicas-paris-anterior.json");
    await imported.locator("#continueGame").click();
    await imported.locator("#play").waitFor({state:"visible"});
    assert.equal(await imported.locator("#playName").textContent(),"Partida importada QA");
    assert.equal(prompts,2);
   }finally{await isolated.close();}
  });
  assert.equal(errors.length,0,"Excepciones del juego:\n"+errors.join("\n"));
  assert.equal(httpFailures.length,0,"Recursos no disponibles:\n"+httpFailures.join("\n"));
  fs.writeFileSync("browser-smoke-report.json",JSON.stringify(report("passed"),null,2)+"\n");
  await context.tracing.stop({path:"browser-smoke-trace.zip"});
  console.log("PASS: Smoke test real Chromium — Crónicas de París");
 }catch(e){
  checks.push({label:"Fallo observado",status:"failed",message:String(e)});
  try{await page.screenshot({path:"browser-smoke-failure.png",fullPage:true});}catch(_){}
  try{await context.tracing.stop({path:"browser-smoke-trace.zip"});}catch(_){}
  try{fs.writeFileSync("browser-smoke-report.json",JSON.stringify(report("failed",e),null,2)+"\n");}catch(_){}
  console.error("Errores de página:",errors.join("\n"));
  console.error("Errores HTTP:",httpFailures.join("\n"));
  throw e;
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
