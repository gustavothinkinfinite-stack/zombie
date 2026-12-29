"use strict";
/* Real UI regression of vampire choices. Only local isolated synthetic saves.
 * npm install --no-save playwright@1.55.0; node tools/browser-rpg-probe.cjs
 */
const assert=require("node:assert/strict"),fs=require("node:fs"),{chromium}=require("playwright");
const origin="http://127.0.0.1:4173/",key="cronicas-paris-ghoul-v1";
(async()=>{
 const browser=await chromium.launch({headless:true}),checks=[],errors=[];
 try{
  async function fixture(mode,run){
   const ctx=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:"reduce"});
   try{
    const page=await ctx.newPage();page.on("pageerror",e=>errors.push(String(e)));
    await page.goto(origin,{waitUntil:"load"});
    await page.evaluate(({key,mode})=>{
     const d=window.VTM_DATA,attr=Object.fromEntries(Object.values(d.attributes).flat().map(n=>[n,2]));
     const skills=Object.fromEntries(Object.values(d.abilities).flat().map(n=>[n,1]));
     attr["Percepción"]=5;attr.Destreza=5;skills.Callejeo=5;skills.Sigilo=5;
     const backgrounds=Object.fromEntries(d.backgrounds.map(n=>[n,0]));
     backgrounds.Recursos=2;
     const hunting=mode==="hunt"||mode==="hunt-fail"||mode==="frenzy"||mode==="frenzy-commit",embrace=mode==="embrace",clan=embrace?"Toreador":mode.startsWith("frenzy")?"Gangrel":hunting?"Brujah":"Malkavian";
     const disciplines=embrace?{}:mode.startsWith("frenzy")?{Animalismo:1,Fortaleza:1,Protean:1}:hunting?{Celeridad:1,Potencia:1,Presencia:1}:{Auspex:1,"Ofuscación":1,"Dementación":1};
     const character={name:"QA "+mode,concept:"Investigador",nature:"Superviviente",demeanor:"Protector",clan,attr,skills,backgrounds,
      virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:7,willpower:5,disciplines,appearance:window.VTM_APPEARANCE.normalize()};
     const game={version:1,character,scene:embrace?"house":hunting?"venue":"district",venue:hunting?"stjuly":null,district:embrace||hunting?null:"stjuly",x:hunting?(VTM_URBAN_LAYOUT.rooms["venue:stjuly"]?.anchors.display.x??350):240,y:embrace?155:hunting?(VTM_URBAN_LAYOUT.rooms["venue:stjuly"]?.anchors.display.y??146):145,
      appreciation:100,activeQuest:null,readyReport:null,questIndex:0,history:[],embraced:!embrace,hasSpoken:true,disciplineSpent:embrace?0:3,
      observed:{},arc:{clues:[],outcome:null,visited:[]},relations:{dupont:0},exposure:10,cityPos:{x:46,y:267},districtVisited:[],
      districtNotes:{},venueReturn:null,sidevenue:null,sideReturn:null,localPlaces:{},localClues:[],localCases:{},contactMemory:{},
      contactIntroductions:{},contactLeads:[],flags:{},npcRelations:{},npcFlags:{},knownNpcs:[],access:{},sideQuests:{},
      factions:{camarilla:0,brujah:0,nosferatu:0,tremere:0},clock:{night:3,minutes:1215},mechanics:{blood:embrace?0:mode.startsWith("frenzy")?2:4,will:5,used:{}}};
     localStorage.setItem(key,JSON.stringify(game));
    },{key,mode});
    await page.reload({waitUntil:"load"});await page.locator("#continueGame").click();await page.locator("#play").waitFor();
    const read=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
    const before=await read();
    const options=page.locator("#dialogOptions button"),action=()=>page.locator("#actionsBtn").click();
    const menu=label=>options.filter({hasText:label});
    async function successfulChoice(button,rng=.99){
     await page.evaluate(rng=>{window.__qaOriginalRng=Math.random;Math.random=()=>rng;},rng);
     try{await button.click();}finally{await page.evaluate(()=>{Math.random=window.__qaOriginalRng;delete window.__qaOriginalRng;});}
    }
    await run({page,read,before,action,menu,successfulChoice});
   }finally{await ctx.close();}
  }
  await fixture("hunt",async({page,read,before,action,menu,successfulChoice})=>{
   await action();await menu("Cazar · reponer Reserva de Sangre").click();
   assert.match(await page.locator("#dialogText").innerText(),/Vitae 4\/10/);
   assert.ok(await menu("Contener la Bestia").isEnabled());
   assert.ok(await menu("Caza habitual").isEnabled());
   assert.ok(await menu("Ceder a la urgencia de la Bestia").isEnabled());
   let focused=false;
   const focus=menu("Concentrarte con Voluntad");
   if(await focus.count()){
    const basePool=Number((await page.locator("#dialogText").innerText()).match(/(\d+) dados/)?.[1]);
    await focus.click();assert.equal((await read()).mechanics.will,before.mechanics.will);
    assert.equal(Number((await page.locator("#dialogText").innerText()).match(/(\d+) dados/)?.[1]),basePool+1);
    await menu("Cazar sin gastar Voluntad").click();assert.equal((await read()).mechanics.will,before.mechanics.will);
    await focus.click();focused=true;
   }
   await successfulChoice(menu("Contener la Bestia"));
   const result=await read();
   assert.equal(result.mechanics.will,before.mechanics.will-(focused?1:0));
   assert.equal(result.mechanics.blood,before.mechanics.blood+2);
   assert.equal(result.clock.minutes,before.clock.minutes+35);
   assert.equal(result.mechanics.huntHistory.at(-1).approach,"prudent");
   assert.equal(result.mechanics.huntHistory.at(-1).success,true);
   if(await page.evaluate(()=>!!window.VTM_NOIR_SCENES)){
    const pic=page.locator("#noirSceneIllustration");
    await pic.waitFor({state:"visible"});assert.match(await pic.evaluate(e=>e.src||e.querySelector("img")?.src||""),/hunt-success\.webp/);
   }
   await page.locator("#dialogClose").click();
   if(await page.evaluate(()=>!!window.VTM_NOIR_SCENES))assert.equal(await page.locator("#noirSceneIllustration").count(),0);await action();assert.equal(await menu("Cazar · reponer Reserva de Sangre").isDisabled(),true);
   await page.reload({waitUntil:"load"});await page.locator("#continueGame").click();await action();
   assert.equal(await menu("Cazar · reponer Reserva de Sangre").isDisabled(),true);
   const restored=await read();assert.deepEqual(restored.mechanics.huntHistory,result.mechanics.huntHistory);assert.equal(restored.mechanics.blood,result.mechanics.blood);
   checks.push({scenario:"Caza prudente",bloodBefore:before.mechanics.blood,bloodAfter:restored.mechanics.blood,minutes:35,willSpentOnExecute:focused?1:0,repeatBlocked:true,reloadPersisted:true});
   console.log("OK: caza prudente, vitae y tiempo correctos, límite por noche persiste");
  });
  await fixture("hunt-fail",async({page,read,before,action,menu,successfulChoice})=>{
   await action();await menu("Cazar · reponer Reserva de Sangre").click();
   await successfulChoice(menu("Caza habitual"),0);
   const result=await read();assert.equal(result.mechanics.blood,before.mechanics.blood);
   assert.equal(result.mechanics.will,before.mechanics.will-1);assert.equal(result.mechanics.huntHistory.at(-1).success,false);
   assert.equal(result.clock.minutes,before.clock.minutes+25);
   if(await page.evaluate(()=>!!window.VTM_NOIR_SCENES)){
    const pic=page.locator("#noirSceneIllustration");await pic.waitFor({state:"visible"});assert.match(await pic.evaluate(e=>e.src||e.querySelector("img")?.src||""),/hunt-failed\.webp/);
   }
   await page.locator("#dialogClose").click();if(await page.evaluate(()=>!!window.VTM_NOIR_SCENES))assert.equal(await page.locator("#noirSceneIllustration").count(),0);
   await page.reload({waitUntil:"load"});await page.locator("#continueGame").click();assert.equal((await read()).mechanics.huntHistory.at(-1).success,false);
   checks.push({scenario:"Caza fallida",bloodUnchanged:true,willLost:1,reloadPersisted:true});
   console.log("OK: caza fallida, coste Voluntad y desenlace guardado");
  });
  await fixture("frenzy",async({page,read,before,action,menu,successfulChoice})=>{
   await action();await menu("Cazar · reponer Reserva de Sangre").click();await menu("Concentrarte con Voluntad").click();
   await successfulChoice(menu("Contener la Bestia"),0);assert.match(await page.locator("#dialogTitle").innerText(),/La Bestia reclama su lugar/);const pre=await read();assert.equal(pre.mechanics.will,before.mechanics.will);assert.equal(pre.mechanics.blood,before.mechanics.blood);assert.equal(pre.clock.minutes,before.clock.minutes);assert.equal(pre.vitae.marks,(before.vitae?.marks||0)+1);assert.equal(pre.vitae.frenzy.active,true);assert.equal(pre.mechanics.huntHistory?.length||0,0);assert.equal(await page.locator("#noirSceneIllustration").count(),0);await page.screenshot({path:"rework-hunt-frenzy-choice.png"});
   await menu("Postergar la caza").click();await page.locator("#dialogClose").click();await page.reload();await page.locator("#continueGame").click();await action();await menu("Cazar · reponer Reserva de Sangre").click();const resumed=await read();assert.equal(resumed.vitae.marks,pre.vitae.marks);assert.equal(resumed.mechanics.will,before.mechanics.will);assert.equal(resumed.mechanics.huntHistory?.length||0,0);
   await menu("Recuperar el control · 1 Voluntad").click();const calm=await read();assert.equal(calm.vitae.frenzy.active,false);assert.equal(calm.mechanics.will,before.mechanics.will-1);await successfulChoice(menu("Contener la Bestia"),.99);const result=await read();assert.equal(result.mechanics.blood,before.mechanics.blood+2);assert.equal(result.mechanics.will,before.mechanics.will-1);assert.equal(result.clock.minutes,before.clock.minutes+35);assert.equal(result.vitae.marks,pre.vitae.marks);assert.equal(result.mechanics.huntHistory.length,1);assert.equal(result.mechanics.huntHistory[0].success,true);checks.push({scenario:"Frenesí resistido",postponeReload:true,oneMark:true,willCalm:1,huntMinutes:35});
  });
  await fixture("frenzy-commit",async({page,read,before,action,menu,successfulChoice})=>{
   await action();await menu("Cazar · reponer Reserva de Sangre").click();await menu("Concentrarte con Voluntad").click();await successfulChoice(menu("Caza habitual"),0);const pre=await read();assert.equal(pre.vitae.marks,(before.vitae?.marks||0)+1);assert.equal(pre.mechanics.will,before.mechanics.will);assert.equal(pre.mechanics.huntHistory?.length||0,0);
   await successfulChoice(menu("Continuar con la Bestia · Ceder a la urgencia"),0);const after=await read();assert.equal(after.vitae.marks,pre.vitae.marks);assert.equal(after.mechanics.will,before.mechanics.will-2);assert.equal(after.clock.minutes,before.clock.minutes+15);assert.equal(after.mechanics.huntHistory.length,1);assert.equal(after.mechanics.huntHistory[0].success,false);assert.equal(after.character.humanity,before.character.humanity-1);assert.ok(after.exposure>before.exposure);assert.equal(after.mechanics.blood,before.mechanics.blood);assert.match(await page.locator("#noirSceneIllustration").evaluate(e=>e.src||e.querySelector("img")?.src||""),/hunt-failed/);
   await page.locator("#dialogClose").click();await page.reload();await page.locator("#continueGame").click();let again=await read();assert.equal(again.vitae.marks,pre.vitae.marks);assert.deepEqual(again.mechanics.huntHistory,after.mechanics.huntHistory);checks.push({scenario:"Frenesí comprometido",oneMark:true,willTotal:2,huntMinutes:15,failed:true,reload:true}); 
  });
  await fixture("discipline",async({page,read,before,action,menu,successfulChoice})=>{
   await action();await menu("Disciplinas aplicadas a personas y lugares").click();
   const power=menu("Ocultar tu paso entre las sombras");assert.ok(await power.isEnabled());await successfulChoice(power);
   assert.match(await page.locator("#dialogTitle").innerText(),/Efecto sobrenatural/);
   const result=await read();assert.equal(result.mechanics.blood,before.mechanics.blood-1);
   assert.equal(result.worldPowers.veil.district,"stjuly");
   assert.equal(result.worldPowers.veil.night,result.clock.night);
   assert.ok(await page.evaluate(k=>window.VTM_WORLD_POWERS.veilActive(JSON.parse(localStorage.getItem(k))),key));
   await page.locator("#dialogClose").click();await page.reload({waitUntil:"load"});await page.locator("#continueGame").click();
   const restored=await read();assert.equal(restored.mechanics.blood,result.mechanics.blood);assert.deepEqual(restored.worldPowers.veil,result.worldPowers.veil);
   await action();await menu("Disciplinas aplicadas a personas y lugares").click();assert.equal(await power.isDisabled(),true);
   checks.push({scenario:"Ofuscación contextual",bloodBefore:before.mechanics.blood,bloodAfter:restored.mechanics.blood,veil:restored.worldPowers.veil,reloadPersisted:true,repeatBlocked:true});
   console.log("OK: Ofuscación contextual, coste, duración, guardado y límite persisten");
  });
  await fixture("embrace",async({page,read,before,action,menu})=>{
   assert.equal(before.embraced,false);assert.deepEqual(before.character.disciplines,{});
   async function domitor(){await page.evaluate(()=>document.activeElement?.blur());await page.keyboard.press("e");await menu("Solicitar el Abrazo").click();}
   await domitor();assert.match(await page.locator("#dialogText").innerText(),/irreversible/);
   await menu("Rechazo por ahora").click();assert.equal((await read()).embraced,false);
   await domitor();await menu("Acepto el Abrazo y sus consecuencias").click();
   await page.locator("#dialogTitle").filter({hasText:"Primeros dones de la sangre"}).waitFor();
   const changed=await read();assert.equal(changed.embraced,true);assert.equal(changed.mechanics.blood,10);
   assert.deepEqual(changed.character.disciplines,{});
   const confirm=menu("Confirmar Disciplinas y continuar");
   await menu("Añadir 1 · Auspex").click();await menu("Añadir 1 · Celeridad").click();
   assert.equal(await confirm.isDisabled(),true);assert.deepEqual((await read()).character.disciplines,{});
   await page.locator("#dialogClose").click();
   assert.match(await page.locator("#dialogTitle").innerText(),/Primeros dones/);
   await page.reload({waitUntil:"load"});await page.locator("#continueGame").click();
   await page.locator("#dialogTitle").filter({hasText:"Primeros dones de la sangre"}).waitFor();
   assert.match(await page.locator("#dialogText").innerText(),/2\/3/);
   assert.deepEqual((await read()).character.disciplines,{});
   await menu("Añadir 1 · Presencia").click();assert.ok(await confirm.isEnabled());await confirm.click();
   let completed=await read();assert.equal(Object.values(completed.character.disciplines).reduce((a,b)=>a+b,0),3);
   assert.equal(completed.mechanics.blood,10);
   await page.reload({waitUntil:"load"});await page.locator("#continueGame").click();
   assert.equal(await page.locator("#dialog").isVisible(),false,"No debe repetir ceremonia tras confirmación");
   completed=await read();assert.equal(completed.embraced,true);assert.equal(completed.mechanics.blood,10);
   assert.equal(Object.values(completed.character.disciplines).reduce((a,b)=>a+b,0),3);
   await page.locator("#restNightBtn").click();assert.match(await page.locator("#dialogText").innerText(),/Vitae/);
   await menu("Descansar y avanzar una noche").click();const tomorrow=await read();
   assert.equal(tomorrow.clock.night,completed.clock.night+1);assert.equal(tomorrow.mechanics.blood,9);
   await page.reload({waitUntil:"load"});await page.locator("#continueGame").click();assert.equal((await read()).mechanics.blood,9);
   checks.push({scenario:"Ghoul a Vástago",declinePreserved:true,partialDraftReload:true,exactlyThree:true,nightVitae:9,noDoubleCharge:true});
   console.log("OK: rechazo o aceptación Abrazo, borrador 2/3 persistente, confirmación exacta, descanso consume una Vitae sin duplicar");
  });
  checks.push({scenario:"Capacidad de servicios comerciales",...await require("./browser-market-capacity-check.cjs")(browser,errors)});
  assert.equal(errors.length,0,errors.join("\n"));
  fs.writeFileSync("browser-rpg-probe.json",JSON.stringify({result:"passed",checks,errors},null,2)+"\n");
 }catch(e){fs.writeFileSync("browser-rpg-probe.json",JSON.stringify({result:"failed",checks,errors,error:String(e)},null,2)+"\n");throw e;}
 finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
