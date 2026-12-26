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
     const hunting=mode==="hunt",clan=hunting?"Brujah":"Malkavian";
     const disciplines=hunting?{Celeridad:1,Potencia:1,Presencia:1}:{Auspex:1,"Ofuscación":1,"Dementación":1};
     const character={name:"QA "+mode,concept:"Investigador",nature:"Superviviente",demeanor:"Protector",clan,attr,skills,backgrounds,
      virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:7,willpower:5,disciplines,appearance:window.VTM_APPEARANCE.normalize()};
     const game={version:1,character,scene:hunting?"venue":"district",venue:hunting?"stjuly":null,district:hunting?null:"stjuly",x:240,y:145,
      appreciation:100,activeQuest:null,readyReport:null,questIndex:0,history:[],embraced:true,hasSpoken:true,disciplineSpent:3,
      observed:{},arc:{clues:[],outcome:null,visited:[]},relations:{dupont:0},exposure:10,cityPos:{x:46,y:267},districtVisited:[],
      districtNotes:{},venueReturn:null,sidevenue:null,sideReturn:null,localPlaces:{},localClues:[],localCases:{},contactMemory:{},
      contactIntroductions:{},contactLeads:[],flags:{},npcRelations:{},npcFlags:{},knownNpcs:[],access:{},sideQuests:{},
      factions:{camarilla:0,brujah:0,nosferatu:0,tremere:0},clock:{night:3,minutes:1215},mechanics:{blood:4,will:5,used:{}}};
     localStorage.setItem(key,JSON.stringify(game));
    },{key,mode});
    await page.reload({waitUntil:"load"});await page.locator("#continueGame").click();await page.locator("#play").waitFor();
    const read=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
    const before=await read();
    const options=page.locator("#dialogOptions button"),action=()=>page.locator("#actionsBtn").click();
    const menu=label=>options.filter({hasText:label});
    async function successfulChoice(button){
     await page.evaluate(()=>{window.__qaOriginalRng=Math.random;Math.random=()=>.99;});
     try{await button.click();}finally{await page.evaluate(()=>{Math.random=window.__qaOriginalRng;delete window.__qaOriginalRng;});}
    }
    await run({page,read,before,action,menu,successfulChoice});
   }finally{await ctx.close();}
  }
  await fixture("hunt",async({page,read,before,action,menu,successfulChoice})=>{
   await action();await menu("Cazar · reponer Reserva de Sangre").click();
   assert.match(await page.locator("#dialogText").innerText(),/Sangre 4\/10/);
   assert.ok(await menu("Contener la Bestia").isEnabled());
   assert.ok(await menu("Caza habitual").isEnabled());
   assert.ok(await menu("Ceder a la urgencia de la Bestia").isEnabled());
   await successfulChoice(menu("Contener la Bestia"));
   const result=await read();
   assert.equal(result.mechanics.blood,before.mechanics.blood+2);
   assert.equal(result.clock.minutes,before.clock.minutes+35);
   assert.equal(result.mechanics.huntHistory.at(-1).approach,"prudent");
   assert.equal(result.mechanics.huntHistory.at(-1).success,true);
   await page.locator("#dialogClose").click();await action();assert.equal(await menu("Cazar · reponer Reserva de Sangre").isDisabled(),true);
   await page.reload({waitUntil:"load"});await page.locator("#continueGame").click();await action();
   assert.equal(await menu("Cazar · reponer Reserva de Sangre").isDisabled(),true);
   const restored=await read();assert.deepEqual(restored.mechanics.huntHistory,result.mechanics.huntHistory);assert.equal(restored.mechanics.blood,result.mechanics.blood);
   checks.push({scenario:"Caza prudente",bloodBefore:before.mechanics.blood,bloodAfter:restored.mechanics.blood,minutes:35,repeatBlocked:true,reloadPersisted:true});
   console.log("OK: caza prudente, vitae y tiempo correctos, límite por noche persiste");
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
  assert.equal(errors.length,0,errors.join("\n"));
  fs.writeFileSync("browser-rpg-probe.json",JSON.stringify({result:"passed",checks,errors},null,2)+"\n");
 }catch(e){fs.writeFileSync("browser-rpg-probe.json",JSON.stringify({result:"failed",checks,errors,error:String(e)},null,2)+"\n");throw e;}
 finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
