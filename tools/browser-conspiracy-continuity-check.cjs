"use strict";
/* Existing campaign-document probe calls this helper, without a new gate. */
const assert=require("node:assert/strict");
module.exports=async function continuity(browser,key,errors,out){
 for(const mode of ["ghoulActIII","vastagoActIV"]){
  const c=await browser.newContext({viewport:{width:1280,height:900},reducedMotion:"reduce"}),p=await c.newPage();
  p.on("pageerror",e=>errors.push(String(e)));
  try{
   await p.goto("http://127.0.0.1:4173/",{waitUntil:"load"});
   const seed=await p.evaluate(mode=>{
    const D=VTM_DATA,embraced=mode==="vastagoActIV",chapter=embraced?4:3;
    const character={name:"QA continuidad",clan:"Toreador",concept:"Investigador",nature:"Superviviente",demeanor:"Protector",attr:Object.fromEntries(Object.values(D.attributes).flat().map(n=>[n,4])),skills:Object.fromEntries(Object.values(D.abilities).flat().map(n=>[n,3])),backgrounds:{},disciplines:embraced?{Auspex:1,Presencia:1,Celeridad:1}:{},virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:7,willpower:5,appearance:VTM_APPEARANCE.normalize()};
    const clues={};for(const act of [1,2,3])for(const l of VTM_CONSPIRACY.LEADS.filter(x=>x.act===act).slice(act===1?1:0,3))clues[l.id]={confirmed:true};
    const a=VTM_URBAN_LAYOUT.rooms["venue:policia"].anchors.npc;
    return {version:1,character,scene:"venue",venue:"policia",district:"policia",x:a.x,y:a.y,appreciation:100,activeQuest:null,readyReport:null,questIndex:2,embraced,initialDisciplines:{status:"complete"},hasSpoken:true,clock:{night:5,minutes:1320},mechanics:{health:7,blood:embraced?6:0,will:5},arc:{clues:[],visited:[],outcome:null},story:{xp:12,totalXp:20},principado:{dossier:true},conspiracy:{started:true,chapter,revealed:false,clues,credits:{"act:1":true,"act:2":true,"clue:despacho":true}},access:{elysee:true},cityPos:{x:46,y:267},history:[]};
   },mode);
   await p.addInitScript(k=>{const raw=sessionStorage.getItem("__continuityQA");if(raw){localStorage.setItem(k,raw);sessionStorage.removeItem("__continuityQA");}},key);
   const load=async g=>{if(g)await p.evaluate(g=>sessionStorage.setItem("__continuityQA",JSON.stringify(g)),g);await p.reload({waitUntil:"load"});await p.locator("#continueGame").click();await p.evaluate(()=>Math.random=()=>.99)};
   const read=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key),opt=t=>p.locator("#dialogOptions button").filter({hasText:t}).first(),close=()=>p.locator("#dialogClose").click();
   const menu=async()=>{await p.locator("#actionsBtn").click();await opt("Campaña principal · La conspiración del Principado de París").click()};
   const guide=()=>p.evaluate(k=>VTM_CAMPAIGN_GUIDE.derive(JSON.parse(localStorage.getItem(k))),key);
   const snapshot=g=>JSON.stringify({clock:g.clock,story:g.story,conspiracy:g.conspiracy,mechanics:g.mechanics,exposure:g.exposure});
   const title="El registro de custodia",target=()=>opt("Retomar examen · "+title);
   await load(seed);const original=await read();assert.equal(original.embraced,seed.embraced);
   const initialGuide=await guide();assert.equal(initialGuide.primary.id,"consp");assert.equal(initialGuide.primary.place,"policia");assert.match(initialGuide.primary.detail,/acto 1/);
   assert.match(await p.locator("#noirRumboAccessible").textContent(),/acto 1/);
   await menu();assert(await target().isDisabled());assert.match(await target().innerText(),/mesa de consulta/);
   let old=null;
   if(mode==="ghoulActIII"){
    const blocked=opt("Comparar todas las pruebas");assert(await blocked.isDisabled());assert.match(await blocked.innerText(),/acto 1/);
    old=await blocked.elementHandle();const before=snapshot(await read());await old.evaluate(x=>{x.disabled=false;x.click()});assert.equal(snapshot(await read()),before);await menu();
   }else{
    assert.equal(await opt("Revisar el expediente y corroborar").count(),0);
   }
   await close();
   const a=await p.evaluate(()=>VTM_URBAN_LAYOUT.rooms["venue:policia"].anchors.workfield),world=p.locator("#world"),box=await world.boundingBox();
   await p.mouse.click(box.x+box.width*a.x/480,box.y+box.height*a.y/300);
   await p.waitForFunction(()=>document.getElementById("floatingHint").textContent.includes("Examinar archivos"),null,{timeout:15000});
   await p.locator("#manualSaveBtn").click();assert.equal(await p.evaluate(k=>VTM_NPCS.nearby(JSON.parse(localStorage.getItem(k)))?.role,key),"workfield");
   await menu();assert(await target().isEnabled());const before=await read();await target().click();const recovered=await read();
   assert.equal(recovered.conspiracy.clues.despacho.confirmed,true);assert.equal(recovered.story.xp,before.story.xp);assert.equal(recovered.clock.minutes,before.clock.minutes+14);assert.equal(recovered.mechanics.blood,before.mechanics.blood);assert.equal(recovered.conspiracy.credits["clue:despacho"],true);
   await close();
   if(old){await old.evaluate(b=>b.click());assert.equal((await read()).conspiracy.chapter,3)}
   await menu();const next=mode==="ghoulActIII"?opt("Comparar todas las pruebas"):opt("Revisar el expediente y corroborar");
   assert(await next.isEnabled());const prior=await read();await next.click();const finished=await read();assert.equal(finished.conspiracy.chapter,4);assert.equal(finished.conspiracy.revealed,true);assert.equal(finished.story.xp,prior.story.xp+(mode==="ghoulActIII"?3:0));assert.equal(finished.mechanics.blood,prior.mechanics.blood);assert.equal(finished.conspiracy.ending,null);
   await close();await load();const persisted=await read();assert.equal(persisted.story.xp,finished.story.xp);assert.deepEqual(persisted.conspiracy,finished.conspiracy);
   assert.equal(await p.evaluate(k=>VTM_CONSPIRACY.canReadRevelation(JSON.parse(localStorage.getItem(k))),key),true);
   out[mode]={incorrectAnchorDisabled:true,guidePreviousAct:true,recoveredMinutes:14,repeatedSourceXP:0,vitaeUnchanged:true,staleNoCost:!!old,closeXP:mode==="ghoulActIII"?3:0,persisted:true,endingNotChosen:true};
  }finally{await c.close();}
 }
};
