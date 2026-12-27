"use strict";
/* Development-only performance / viewport probe. Never use a player profile.
 * Run with local server: node tools/browser-rework-probe.cjs
 * Measures presented frame intervals in CI, not physical device FPS.
 */
const {chromium}=require("playwright"),fs=require("node:fs"),assert=require("node:assert/strict");
const origin="http://127.0.0.1:4173/",key="cronicas-paris-ghoul-v1";
const viewports=[{name:"desktop",width:1280,height:720},{name:"mobile-horizontal",width:844,height:390},{name:"mobile-horizontal-small",width:568,height:320},{name:"mobile-vertical",width:390,height:844}];
(async()=>{
 const browser=await chromium.launch({headless:true}),results=[],errors=[];
 try{
  const context=await browser.newContext({viewport:{width:1280,height:720},reducedMotion:"reduce",hasTouch:true,isMobile:true});
  const page=await context.newPage();
  page.on("pageerror",e=>errors.push(String(e)));
  const cdp=await context.newCDPSession(page);
  await cdp.send("Network.enable");await cdp.send("Network.setCacheDisabled",{cacheDisabled:true});
  await page.goto(origin,{waitUntil:"load"});
  await page.evaluate(saveKey=>{
   const d=window.VTM_DATA;
   const attr=Object.fromEntries(Object.values(d.attributes).flat().map(n=>[n,2]));
   const skills=Object.fromEntries(Object.values(d.abilities).flat().map(n=>[n,1]));
   const backgrounds=Object.fromEntries(d.backgrounds.map(n=>[n,0]));backgrounds.Recursos=2;
   const character={name:"QA rendimiento",concept:"Investigador",nature:"Superviviente",demeanor:"Protector",clan:"Toreador",
    attr,skills,backgrounds,virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:6,willpower:3,disciplines:{},appearance:window.VTM_APPEARANCE.normalize()};
   const game={version:1,character,scene:"district",district:"stjuly",x:240,y:195,appreciation:0,
    activeQuest:null,readyReport:null,questIndex:0,history:[],embraced:false,hasSpoken:false,disciplineSpent:0,
    observed:{},arc:{clues:[],outcome:null,visited:[]},relations:{dupont:0},exposure:0,cityPos:{x:46,y:267},
    venue:null,districtVisited:[],districtNotes:{},venueReturn:null,sidevenue:null,sideReturn:null,localPlaces:{},
    localClues:[],localCases:{},contactMemory:{},contactIntroductions:{},contactLeads:[],flags:{},npcRelations:{},npcFlags:{},
    knownNpcs:[],access:{},sideQuests:{},factions:{camarilla:0,brujah:0,nosferatu:0,tremere:0},clock:{night:1,minutes:1215}};
   localStorage.setItem(saveKey,JSON.stringify(game));
  },key);
  await page.reload({waitUntil:"load"});await page.locator("#continueGame").click();
  if(await page.evaluate(()=>!!window.VTM_NOIR_BACKPLATE))await page.waitForFunction(()=>window.VTM_NOIR_BACKPLATE.status()==="ready",null,{timeout:12000});
  const read=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  // Toggle FX to compare the expensive scene with ambient effects enabled.
  if(await page.locator("#visualEffectsBtn").getAttribute("aria-pressed")==="false")await page.locator("#visualEffectsBtn").click();
  for(const [i,v] of viewports.entries()){
   await page.setViewportSize({width:v.width,height:v.height});
   const world=page.locator("#world");await world.scrollIntoViewIfNeeded();
   const box=await world.boundingBox();
   assert.ok(box&&box.width>100&&box.height>50,"Lienzo no visible: "+v.name);
   let mobileFit=null;
   if(v.name.startsWith("mobile-horizontal")&&await page.evaluate(()=>!!window.VTM_NOIR_ACTORS&&matchMedia("(pointer:coarse)").matches)){
    // Check active gameplay at page top (without relying on auto scroll into view).
    await page.evaluate(()=>scrollTo(0,0));
    mobileFit=await page.evaluate(()=>{
     const section=id=>{const e=document.getElementById(id),r=e.getBoundingClientRect();return {left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height,visible:getComputedStyle(e).display!=="none"};};
     return {viewport:{width:innerWidth,height:innerHeight},canvas:section("world"),touch:section("touchPanel"),rail:document.querySelector(".stage-rail")?(()=>{const r=document.querySelector(".stage-rail").getBoundingClientRect();return {left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height};})():null,mapExit:section("stageMapExit"),risk:document.getElementById("stageRiskValue")?.textContent||null,
      targets:[...document.querySelectorAll("#touchPanel button")].filter(e=>getComputedStyle(e).display!=="none").map(e=>({width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height})),toolbar:[...document.querySelectorAll(".game-buttons button")].map(e=>{const r=e.getBoundingClientRect();return {id:e.id,label:e.getAttribute("aria-label"),left:r.left,top:r.top,right:r.right,bottom:r.bottom,w:r.width,h:r.height};}),sceneHeading:(()=>{const e=document.getElementById("sceneTitle"),r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,scrollWidth:e.scrollWidth,clientWidth:e.clientWidth};})()};
    });
    for(const k of ["canvas","touch"]){const r=mobileFit[k];assert.ok(r.visible&&r.left>=-3&&r.top>=-3&&r.right<=v.width+3&&r.bottom<=v.height+3,"Zona crítica fuera del viewport móvil: "+k+" "+JSON.stringify(mobileFit));}
    assert.equal(mobileFit.targets.length,6,"Measured district has the six visible controls including sprint");assert.ok(mobileFit.targets.every(t=>t.width>=44&&t.height>=44),"Controles táctiles menores de 44px "+JSON.stringify(mobileFit.targets));
    assert.equal(mobileFit.toolbar.length,8);for(const t of mobileFit.toolbar)assert.ok(t.label&&t.w>=44&&t.h>=44&&t.left>=-3&&t.right<=v.width+3&&t.top>=-3&&t.bottom<=v.height+3,"Toolbar recortada: "+JSON.stringify(t));
    if(mobileFit.rail){const r=mobileFit.rail,c=mobileFit.canvas,t=mobileFit.touch;assert.ok(r.left>=-3&&r.top>=-3&&r.right<=v.width+3&&r.bottom<=v.height+3,"HUD rail escapes viewport");const overlap=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1;assert.ok(!overlap(r,c)&&!overlap(r,t),"HUD rail overlaps field or touch controls");assert.ok(mobileFit.mapExit.visible&&mobileFit.mapExit.height>=44&&mobileFit.mapExit.width>=44,"Exit touch target inaccessible");assert.ok(mobileFit.risk&&/\d/.test(mobileFit.risk),"Risk not numerically visible");}
    assert.ok(mobileFit.sceneHeading.left>=-3&&mobileFit.sceneHeading.right<=v.width+3&&mobileFit.sceneHeading.scrollWidth<=mobileFit.sceneHeading.clientWidth+1,"Título de escena recortado");
   }

   if(v.name.startsWith("mobile-horizontal")&&await page.evaluate(()=>!!window.VTM_NOIR_ACTORS&&matchMedia("(pointer:coarse)").matches))assert.ok(box.height<=v.height,"Cancha horizontal requiere desplazamiento vertical: "+JSON.stringify(box));
   await page.locator("#manualSaveBtn").click();const before=await read();
   await world.scrollIntoViewIfNeeded();
   const rect=await world.boundingBox();
   // Use actual rendered dimensions and pointer mapping from logical coordinates.
   const target={x:i%2===0?220:265,y:i%2===0?145:170};
   const point={x:rect.x+target.x/480*rect.width,y:rect.y+target.y/300*rect.height};
   if(i===0)await page.mouse.click(point.x,point.y);else await page.touchscreen.tap(point.x,point.y);
   // Sample the frame intervals while moving/standing in an active scene.
   const perf=await page.evaluate(()=>new Promise(resolve=>{
    const samples=[],start=performance.now();let previous=start;
    function frame(now){
     samples.push(now-previous);previous=now;
     if(now-start<10000)requestAnimationFrame(frame);
     else{
      samples.sort((a,b)=>a-b);const pick=p=>samples[Math.min(samples.length-1,Math.floor(samples.length*p))];
      const resources=performance.getEntriesByType("resource");
      resolve({frames:samples.length,msP50:pick(.5),msP95:pick(.95),
       framesPerSecond:samples.length/((now-start)/1000),assetTransferBytes:resources.reduce((a,r)=>a+r.transferSize,0),
       resourceCount:resources.length});
     }
    }requestAnimationFrame(frame);
   }));
   await page.locator("#manualSaveBtn").click();const after=await read();
   const dist=p=>Math.hypot(p.x-target.x,p.y-target.y);
   assert.equal(after.scene,"district");assert.equal(after.district,"stjuly");
   assert.ok(dist(after)<Math.max(14,dist(before)-5),"El pointer no se acercó al destino tras resize: "+v.name+" "+JSON.stringify({before:[before.x,before.y],after:[after.x,after.y],target}));
   await world.scrollIntoViewIfNeeded();
   await page.screenshot({path:"rework-"+v.name+".png"});
   await world.screenshot({path:"rework-"+v.name+"-canvas.png"});
   results.push({viewport:v,canvas:{width:box.width,height:box.height},mobileFit,target,end:{x:after.x,y:after.y},...perf});
  }
  // Keyboard focus must remain visible after responsive layout.
  await page.locator("#appearanceBtn").focus();await page.keyboard.press("Tab");
  const focus=await page.evaluate(()=>{
   const e=document.activeElement,s=getComputedStyle(e);
   return {id:e.id||e.tagName,outline:s.outlineStyle,outlineWidth:s.outlineWidth,visible:e.matches(":focus-visible"),color:s.color,background:s.backgroundColor};
  });
  assert.ok(focus.visible&&focus.outline!=="none"&&parseFloat(focus.outlineWidth)>0,"Foco teclado sin indicador visible");
  console.log("REWORK FOCUS "+JSON.stringify(focus));
  // Instrument only this isolated browser; measure actual draw calls when
  // navigating to title and when resuming.
  await page.evaluate(()=>{
   const proto=CanvasRenderingContext2D.prototype,original=proto.drawImage;
   window.__qaCanvasDraws=0;
   proto.drawImage=function(...args){if(this.canvas.id==="world")window.__qaCanvasDraws++;return original.apply(this,args);};
  });
  await page.waitForTimeout(400);
  assert.ok(await page.evaluate(()=>window.__qaCanvasDraws)>0,"El mundo activo debe dibujarse.");
  await page.locator("#titleBtn").click();await page.locator("#welcome").waitFor({state:"visible"});
  const stopped=await page.evaluate(()=>window.__qaCanvasDraws);
  await page.waitForTimeout(400);
  assert.equal(await page.evaluate(()=>window.__qaCanvasDraws),stopped,"El menú no debe mantener render activo");
  await page.locator("#continueGame").click();await page.waitForTimeout(400);
  assert.ok(await page.evaluate(()=>window.__qaCanvasDraws)>stopped,"Reanudar debe dibujar el mundo");
  console.log("OK: el menú detiene el renderer y continuar lo reactiva");
  if(await page.evaluate(()=>!!window.VTM_NOIR_ACTORS)){
   await page.addInitScript(saveKey=>{
    const pending=sessionStorage.getItem("__noir_probe_pending");
    if(pending){localStorage.setItem(saveKey,pending);sessionStorage.removeItem("__noir_probe_pending");}
   },key);
   await page.addInitScript(()=>{const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage;window.__qaDistrictAssets={};proto.drawImage=function(source,...args){if(source?.src&&source.src.includes("/art-prototype/")){const name=source.src.split("/").at(-1);window.__qaDistrictAssets[name]={width:source.naturalWidth,height:source.naturalHeight,count:(window.__qaDistrictAssets[name]?.count||0)+1};}return draw.call(this,source,...args);};});
   const finalPlate={passy:"passy-urban.webp",stjuly:"stjuly-urban.webp",elysee:"elysee-urban.webp",hemeroteca:"hemeroteca-urban.webp",bastilla:"bastilla-urban.webp",saintdenis:"saintdenis-urban.webp",policia:"policia-urban.webp",tuneles:"tuneles-urban.webp"};
   const art=[];
   const districts=await page.evaluate(()=>window.VTM_DISTRICTS.defs.map(x=>x.id));
   for(const id of districts){
    await page.evaluate(({key,id})=>{
     const g=JSON.parse(localStorage.getItem(key));const loc=window.VTM_DATA.locations.find(x=>x.id===id);
     g.scene="paris";g.district=null;g.x=(loc.x+loc.w/2)/2.1;g.y=(loc.y+loc.h/2)/2;g.cityPos={x:g.x,y:g.y};
     sessionStorage.setItem("__noir_probe_pending",JSON.stringify(g));
    },{key,id});
    await page.reload({waitUntil:"load"});await page.locator("#continueGame").click();
    await page.evaluate(()=>document.activeElement?.blur());await page.keyboard.press("e");
    await page.locator("#dialogOptions button").filter({hasText:"Explorar las calles de"}).click();
    const state=await page.waitForFunction(id=>{const s=window.VTM_NOIR_BACKPLATE?.status(id);return s&&s!=="loading"?s:false;},id,{timeout:12000}).then(x=>x.jsonValue());
    const expected=await page.evaluate(()=>!!window.VTM_NOIR_SCENES)||["stjuly","passy","bastilla","hemeroteca","policia"].includes(id);
    assert.ok(state==="ready"||(!expected&&state==="unavailable"),"Backplate inválida "+id+":"+state);
    if(await page.evaluate(()=>!!document.querySelector(".stage-rail"))){const name=finalPlate[id];if(name)await page.waitForFunction(name=>{const a=window.__qaDistrictAssets[name];return a&&a.width===960&&a.height===600&&a.count>0;},name,{timeout:12000});}
    const entered=await read();assert.equal(entered.scene,"district");assert.equal(entered.district,id);
    assert.equal(await page.evaluate(()=>window.VTM_NOIR_BACKPLATE.active()),state==="ready");
    await page.locator("#manualSaveBtn").click();await page.reload({waitUntil:"load"});await page.locator("#continueGame").click();
    await page.waitForFunction(({id,state})=>window.VTM_NOIR_BACKPLATE?.status(id)===state,{id,state},{timeout:12000});
    const restored=await read();assert.equal(restored.district,id);assert.deepEqual(restored.character.appearance,entered.character.appearance);
    await page.locator("#world").screenshot({path:"rework-district-"+id+".png"});
    await page.locator("#stageMapExit").click();assert.equal((await read()).scene,"paris");
    art.push({id,actualEntry:true,backplate:state,appearancePersisted:true,exit:true,finalPlate:finalPlate[id]});
   }
   if(await page.evaluate(()=>!!document.querySelector(".stage-rail"))){
    await page.route("**/vtm-urban-layout.js?*",route=>route.abort()); // isolated absence of optional measured-layout module preserves legacy fallback
    await page.route("**/saintdenis-railyard.webp",route=>route.abort());
    await page.evaluate(key=>{const g=JSON.parse(localStorage.getItem(key)),loc=window.VTM_DATA.locations.find(x=>x.id==="saintdenis");g.scene="paris";g.district=null;g.x=(loc.x+loc.w/2)/2.1;g.y=(loc.y+loc.h/2)/2;g.cityPos={x:g.x,y:g.y};sessionStorage.setItem("__noir_probe_pending",JSON.stringify(g));},key);
    await page.reload({waitUntil:"load"});await page.locator("#continueGame").click();await page.locator("#world").focus();await page.keyboard.press("e");await page.locator("#dialogOptions button").filter({hasText:"Explorar las calles de"}).click();
    await page.waitForFunction(()=>window.__qaDistrictAssets["saintdenis-backplate.webp"]?.count>0,null,{timeout:12000});assert.equal((await read()).district,"saintdenis");assert.equal(await page.evaluate(()=>[...document.querySelectorAll("#touchPanel button")].filter(e=>getComputedStyle(e).display!=="none").length),5,"Legacy district retains exactly five visible controls");
    await page.locator("#stageMapExit").click();await page.unroute("**/saintdenis-railyard.webp");await page.unroute("**/vtm-urban-layout.js?*");await page.reload({waitUntil:"load"});await page.locator("#continueGame").click();assert.ok(await page.evaluate(()=>!!VTM_URBAN_LAYOUT.byId.passy&&!!VTM_URBAN_LAYOUT.byId.saintdenis),"Measured layout resumed after legacy fallback");art.push({district:"saintdenis",directAssetBlocked:true,legacyFallbackDrawn:true});
   }
   for(const [from,dir,to] of [["passy","east","stjuly"],["stjuly","west","passy"]]){
    await page.evaluate(({key,from,dir})=>{
     const g=JSON.parse(localStorage.getItem(key)),D=window.VTM_DISTRICTS,P=window.VTM_PHYSICS;
     g.scene="district";g.district=from;g.venue=null;const gate=window.VTM_URBAN_LAYOUT?.byId?.[from]?.exits?.[dir]||D.exits[dir],scene=P.sceneFor(g);
     let point=null;for(let dy=-10;dy<=10&&!point;dy+=5)for(let dx=-10;dx<=10&&!point;dx+=5){
      const candidate={x:gate.x+dx,y:gate.y+dy};const trial={...g,...candidate};
      if(P.canStand(scene,candidate.x,candidate.y)&&D.nearby(trial)?.type==="neighbour"&&D.nearby(trial).dir===dir)point=candidate;
     }
     if(!point)throw Error("Salida vecina no accesible: "+from+"/"+dir);
     Object.assign(g,point);sessionStorage.setItem("__noir_probe_pending",JSON.stringify(g));
    },{key,from,dir});
    await page.reload({waitUntil:"load"});await page.locator("#continueGame").click();
    const before=await read();await page.evaluate(()=>document.activeElement?.blur());await page.keyboard.press("e");
    const after=await read();assert.equal(after.district,to);assert.equal(after.clock.minutes,before.clock.minutes+3);
    assert.ok(after.districtVisited.includes(to));art.push({travel:from+"→"+to,minutes:3,actualExit:true});
   }
   console.log("REWORK ART PROBE "+JSON.stringify(art));
  }
  assert.equal(errors.length,0,errors.join("\n"));
  fs.writeFileSync("browser-rework-probe.json",JSON.stringify({scope:"CI Chromium local, isolated profile; 10s per viewport, observed frame intervals",result:"passed",results,errors},null,2)+"\n");
  console.log("REWORK PROBE "+JSON.stringify(results));
  await context.close();
 }catch(e){
  fs.writeFileSync("browser-rework-probe.json",JSON.stringify({result:"failed",results,errors,error:String(e)},null,2)+"\n");
  throw e;
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
