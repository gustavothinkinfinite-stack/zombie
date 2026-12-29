"use strict";
/* Runs as part of the existing court-case Chromium probe, unchanged shard count. */
const assert=require("node:assert/strict");
module.exports=async function arbitration(browser,key,errors,out){
 const c=await browser.newContext({viewport:{width:1280,height:900},reducedMotion:"reduce"}),p=await c.newPage();
 p.on("pageerror",e=>errors.push(String(e)));
 try{
  await p.goto("http://127.0.0.1:4173/",{waitUntil:"load"});
  const seed=await p.evaluate(()=>{
   const D=VTM_DATA,character={name:"QA arbitraje",clan:"Toreador",concept:"Investigador",nature:"Superviviente",demeanor:"Protector",attr:Object.fromEntries(Object.values(D.attributes).flat().map(n=>[n,4])),skills:Object.fromEntries(Object.values(D.abilities).flat().map(n=>[n,3])),backgrounds:{},disciplines:{Auspex:1,Celeridad:1,Presencia:1},virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:7,willpower:5,appearance:VTM_APPEARANCE.normalize()};
   const a=VTM_URBAN_LAYOUT.rooms["venue:elysee"].anchors.npc;
   return {version:1,character,scene:"venue",venue:"elysee",district:"elysee",x:a.x,y:a.y,embraced:true,initialDisciplines:{status:"complete"},hasSpoken:true,appreciation:100,questIndex:4,activeQuest:null,readyReport:null,clock:{night:5,minutes:1320},mechanics:{health:7,blood:6,will:5,tokens:{influencia:1,preparacion:1,pista:1,cobertura:0}},court:{recognized:true},story:{xp:10,totalXp:15,locations:{bastilla:{success:true},passy:{success:true},stjuly:{success:true}}},factions:{camarilla:0,brujah:0,tremere:0},arc:{clues:[],visited:[],outcome:null},access:{elysee:true},exposure:10,history:[],cityPos:{x:46,y:267}};
  });
  await p.addInitScript(k=>{const s=sessionStorage.getItem("__arbitrationQA");if(s){localStorage.setItem(k,s);sessionStorage.removeItem("__arbitrationQA");}},key);
  const load=async g=>{if(g)await p.evaluate(g=>sessionStorage.setItem("__arbitrationQA",JSON.stringify(g)),g);await p.reload({waitUntil:"load"});await p.locator("#continueGame").click();await p.evaluate(()=>Math.random=()=>.99)};
  const read=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key),opt=t=>p.locator("#dialogOptions button").filter({hasText:t}).first(),close=()=>p.locator("#dialogClose").click();
  const snapshot=g=>JSON.stringify({clock:g.clock,court:g.court,story:g.story,mechanics:g.mechanics,factions:g.factions,access:g.access,exposure:g.exposure});
  const pageCourt=async()=>{await p.locator("#actionsBtn").click();await opt("Corte del príncipe").click()};
  async function chooseDispute(place="bastilla"){
   const title=await p.evaluate(place=>VTM_COURT.DISPUTES[place].title,place);await pageCourt();await opt("Disputas pendientes en la corte").click();await opt(title).click();
  }
  async function rejected(g,pattern){
   await load(g);await chooseDispute();const a=opt("Mediar entre las partes");assert(await a.isDisabled());assert.match(await a.innerText(),pattern);
   const before=snapshot(await read());await a.evaluate(b=>{b.disabled=false;b.click()});assert.equal(snapshot(await read()),before);
  }
  await rejected({...seed,clock:{...seed.clock,minutes:240}},/horario/);
  await rejected({...seed,clock:{...seed.clock,minutes:219}},/22 minutos/);
  await rejected({...seed,mechanics:{...seed.mechanics,health:0}},/recuperate|recuperá/i);

  await load(seed);await chooseDispute();const a=opt("Mediar entre las partes");assert(await a.isEnabled());const old=await a.elementHandle();await close();
  // A legitimate ordinary game action advances time under the same loaded character.
  await p.locator("#actionsBtn").click();await opt("Talentos · diez acciones").click();await opt("Detectar a quien te vigila").click();await close();
  const staleBefore=await read();assert.equal(staleBefore.clock.minutes,seed.clock.minutes+12);await old.evaluate(b=>b.click());assert.equal(snapshot(await read()),snapshot(staleBefore));
  await chooseDispute();assert(await opt("Mediar entre las partes").isEnabled());await close();

  await load({...seed,clock:{...seed.clock,minutes:218}});await chooseDispute();
  const before=await read();await opt("Mediar entre las partes").click();const settled=await read();
  assert.equal(settled.clock.minutes,240);assert.equal(settled.court.disputes.bastilla.status,"settled");assert.equal(settled.court.prestige,before.court.prestige+4);assert.equal(settled.factions.brujah,before.factions.brujah+4);assert.equal(settled.access.brujahContact,true);assert.equal(settled.mechanics.blood,before.mechanics.blood);
  await close();await load();const reloaded=await read();assert.equal(reloaded.court.disputes.bastilla.status,"settled");assert.equal(reloaded.court.prestige,settled.court.prestige);
  await pageCourt();await opt("Disputas pendientes en la corte").click();assert(await opt(await p.evaluate(()=>VTM_COURT.DISPUTES.bastilla.title)).isDisabled());await close();

  await load({...seed,clock:{...seed.clock,minutes:1280}});await chooseDispute("passy");await p.evaluate(()=>Math.random=()=>0);
  const failBefore=await read();await opt("Presentar un expediente contrastado").click();const failed=await read();assert.equal(failed.clock.minutes,failBefore.clock.minutes+22);assert.equal(failed.court.disputes.passy.attemptNight,failBefore.clock.night);assert.notEqual(failed.court.disputes.passy.status,"settled");assert.equal(failed.court.prestige,failBefore.court.prestige-1);
  await close();await load();await pageCourt();await opt("Disputas pendientes en la corte").click();assert(await opt(await p.evaluate(()=>VTM_COURT.DISPUTES.passy.title)).isDisabled());await close();
  await load({...failed,clock:{night:failed.clock.night+1,minutes:1280}});await chooseDispute("passy");await opt("Presentar un expediente contrastado").click();const retried=await read();assert.equal(retried.court.disputes.passy.status,"settled");assert.equal(retried.access.tremereReference,true);await close();

  await load({...seed,embraced:false,character:{...seed.character,disciplines:{}},mechanics:{...seed.mechanics,blood:0}});
  await pageCourt();assert(await opt("Disputas pendientes en la corte").isDisabled());await close();
  out.arbitration={closed04Rejected:true,late03_39Rejected:true,incapacityRejected:true,staleAfterActual12Minutes:true,exact03_38Allowed:true,minutes:22,prestige:4,reference:true,vitaeUnchanged:true,uniqueAfterReload:true,failedOnce22Minutes:true,nextNightRetry:true,ghoulBlocked:true};
 }finally{await c.close();}
};
