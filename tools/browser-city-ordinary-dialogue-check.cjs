"use strict";
/* Additional real gameplay checks inside the established court-case browser shard. */
const assert=require("node:assert/strict");
module.exports=async function ordinaryDialogue(browser,key,errors,out,seed){
 const context=await browser.newContext({viewport:{width:1280,height:900},reducedMotion:"reduce"}),p=await context.newPage();
 p.on("pageerror",e=>errors.push(String(e)));
 try{
  await p.goto("http://127.0.0.1:4173/",{waitUntil:"load"});
  const anchors=await p.evaluate(()=>VTM_URBAN_LAYOUT.byId.bastilla.consequences);
  await p.addInitScript(k=>{const s=sessionStorage.getItem("__ordinaryQA");if(s){localStorage.setItem(k,s);sessionStorage.removeItem("__ordinaryQA");}},key);
  const load=async g=>{if(g)await p.evaluate(g=>sessionStorage.setItem("__ordinaryQA",JSON.stringify(g)),g);await p.reload({waitUntil:"load"});await p.locator("#continueGame").click();await p.evaluate(()=>Math.random=()=>.99);};
  const read=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  const opt=t=>p.locator("#dialogOptions button").filter({hasText:t}).first(),close=()=>p.locator("#dialogClose").click();
  const talk=async()=>{await p.locator("#world").focus();await p.keyboard.press("e");};
  const snapshot=g=>JSON.stringify({clock:g.clock,mechanics:g.mechanics,story:g.story,court:g.court,city:g.cityConsequences,factions:g.factions,exposure:g.exposure,history:g.history,scene:g.scene,district:g.district,x:g.x,y:g.y});
  async function reject(old){
   const before=await read();
   const rolls=await old.evaluate(b=>{const rng=Math.random;let n=0;Math.random=()=>{n++;return .99;};try{b.click();return n;}finally{Math.random=rng;}});
   assert.equal(rolls,0);assert.equal(snapshot(await read()),snapshot(before));
  }
  const witness=(minute=1250,embraced=true)=>({...structuredClone(seed),scene:"district",district:"bastilla",...anchors.witness,clock:{night:2,minutes:minute},embraced,initialDisciplines:{status:"complete"},character:{...seed.character,disciplines:embraced?seed.character.disciplines:{}},mechanics:{...seed.mechanics,health:7},cityConsequences:{...structuredClone(seed.cityConsequences),heat:{...seed.cityConsequences.heat,bastilla:10},attempts:{}}});

  await load(witness());await talk();const w=opt("Escuchar al testigo");assert(await w.isEnabled());const oldW=await w.elementHandle();await close();
  // Drive the actual avatar beyond the interaction radius, then save via the game's C action.
  await p.locator("#world").focus();await p.keyboard.down("ArrowRight");await p.waitForTimeout(2400);await p.keyboard.up("ArrowRight");
  await p.keyboard.press("c");const moved=await read();assert(moved.scene==="district"&&Math.hypot(moved.x-anchors.witness.x,moved.y-anchors.witness.y)>30);assert.equal(moved.clock.minutes,1250);
  await reject(oldW);

  await load(witness());await talk();const oldTime=await opt("Escuchar al testigo").elementHandle();await close();
  await p.locator("#actionsBtn").click();await opt("Mascarada y vigilancia policial · La ciudad recuerda").click();await opt("Aclarar los rumores del barrio").click();await close();
  assert.equal((await read()).clock.minutes,1260);await reject(oldTime);

  // Capture an ordinary patrol dialogue, then leave via the real map exit.
  const patrol={...witness(),...anchors.patrol};patrol.cityConsequences.heat.bastilla=30;
  patrol.stealthChase={patrols:{bastilla:{...anchors.patrol,alert:0,cooldown:60,lost:0,night:2,mode:"cooldown",capturePending:false}}};
  await load(patrol);await talk();const oldP=await opt("Explicar tu presencia").elementHandle();assert(oldP);await close();
  await p.locator("#stageMapExit").click();const left=await read();assert.equal(left.scene,"paris");assert.equal(left.clock.minutes,1253);await reject(oldP);

  // The same actual dialogue, with 9 minutes remaining, is unavailable.
  await load(witness(351));await talk();assert.equal(await opt("Escuchar al testigo").count(),0);await close();
  // Exactly 10 minutes remains allowed; normal engine night transition preserves testimony.
  await load(witness(350));await talk();await opt("Escuchar al testigo").click();const earned=await read();
  assert.equal(earned.clock.night,3);assert.equal(earned.clock.minutes,1200);assert.equal(earned.cityConsequences.witnesses["bastilla:1"].speaks,true);assert.equal(earned.cityConsequences.witnesses["bastilla:1"].trust,1);assert.equal(earned.cityConsequences.attempts["2:bastilla:witness"],true);
  await close();await load();assert.equal((await read()).cityConsequences.witnesses["bastilla:1"].speaks,true);

  await load(witness(1250,false));await talk();const before=await read();await opt("Escuchar al testigo").click();const ghoul=await read();assert.equal(ghoul.clock.minutes,1260);assert.equal(ghoul.cityConsequences.witnesses["bastilla:1"].speaks,true);assert.equal(ghoul.mechanics.blood,before.mechanics.blood);await close();
  out.ordinaryDialogue={realMovementRejected:true,real10MinutesRejected:true,patrolMapExitRejected:true,noRollOrSaveOnReject:true,nineMinutesHidden:true,exactTenMinutesAllowed:true,nightTransitionPersists:true,ghoulLegitimate:true};
 }finally{await context.close();}
};
