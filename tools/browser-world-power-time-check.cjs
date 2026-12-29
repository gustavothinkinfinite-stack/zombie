"use strict";
/* Additional real exploration checks inside existing discipline-context Chromium shard. */
const assert=require("node:assert/strict");
module.exports=async function worldPowerTime(browser,key,errors,checks){
 const context=await browser.newContext({viewport:{width:1280,height:900},reducedMotion:"reduce"}),p=await context.newPage();
 p.on("pageerror",e=>errors.push("world-clock: "+e.message));
 try{
  await p.goto("http://127.0.0.1:4173/",{waitUntil:"load"});
  const seed=await p.evaluate(()=>{
   const D=VTM_DATA,character={name:"QA reloj disciplinas",clan:"Toreador",concept:"Investigador",nature:"Superviviente",demeanor:"Protector",attr:Object.fromEntries(Object.values(D.attributes).flat().map(n=>[n,4])),skills:Object.fromEntries(Object.values(D.abilities).flat().map(n=>[n,3])),backgrounds:Object.fromEntries(D.backgrounds.map(n=>[n,0])),virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:7,willpower:5,disciplines:{Auspex:1,Celeridad:1,Presencia:1},appearance:VTM_APPEARANCE.normalize()};
   const a=VTM_URBAN_LAYOUT.byId.hemeroteca.anchors.venue;
   return {version:1,character,scene:"district",district:"hemeroteca",x:a.x,y:a.y,embraced:true,initialDisciplines:{status:"complete"},hasSpoken:true,appreciation:100,questIndex:1,activeQuest:null,readyReport:null,clock:{night:3,minutes:1250},mechanics:{health:7,blood:6,will:5},story:{xp:10,totalXp:10},factions:{camarilla:0,brujah:0,tremere:0},arc:{clues:[],visited:[],outcome:null},access:{},exposure:10,history:[],cityPos:{x:46,y:267},cityConsequences:{heat:{hemeroteca:10}}};
  });
  await p.addInitScript(k=>{const s=sessionStorage.getItem("__worldTimeQA");if(s){localStorage.setItem(k,s);sessionStorage.removeItem("__worldTimeQA");}},key);
  const load=async(minute)=>{if(minute!==undefined)await p.evaluate(g=>sessionStorage.setItem("__worldTimeQA",JSON.stringify(g)),{...structuredClone(seed),clock:{night:3,minutes:minute}});await p.reload({waitUntil:"load"});await p.locator("#continueGame").click();await p.evaluate(()=>Math.random=()=>.99);};
  const raw=()=>p.evaluate(k=>localStorage.getItem(k),key),read=async()=>JSON.parse(await raw()),opt=t=>p.locator("#dialogOptions button").filter({hasText:t}).first(),close=()=>p.locator("#dialogClose").click();
  const actions=()=>p.locator("#actionsBtn").click(),world=async()=>{await actions();await opt("Disciplinas aplicadas a personas y lugares").click();};
  async function rejected(handle,enable=false){
   const before=await raw();
   const rolls=await handle.evaluate((b,enable)=>{if(enable)b.disabled=false;const rng=Math.random;let count=0;Math.random=()=>{count++;return .99;};try{b.click();return count;}finally{Math.random=rng;}},enable);
   assert.equal(rolls,0);assert.equal(await raw(),before);
  }
  async function cast(minute){
   await load(minute);await world();const before=await read();const a=opt("Agudizar los sentidos e investigar el lugar");assert(await a.isEnabled());await a.click();const after=await read();assert.equal(after.worldPowers.used["3|hemeroteca|Auspex"],true);assert.equal(after.mechanics.tokens.pista,1);assert.deepEqual(after.arc.clues,before.arc.clues);assert.equal(after.exposure,before.exposure);await close();return {before,after};
  }
  await load(353);await world();const late=opt("Agudizar los sentidos e investigar el lugar");assert(await late.isDisabled());assert.match(await late.innerText(),/tiempo suficiente antes del alba/);await rejected(await late.elementHandle(),true);
  const dawn=await cast(352);assert.equal(dawn.after.clock.night,4);assert.equal(dawn.after.clock.minutes,1200);assert.equal(dawn.after.mechanics.blood,dawn.before.mechanics.blood-2,"1 Vitae de Auspex + 1 del despertar normal");
  await load();assert.equal((await read()).worldPowers.used["3|hemeroteca|Auspex"],true);
  const midnight=await cast(1436);assert.equal(midnight.after.clock.night,3);assert.equal(midnight.after.clock.minutes,4);assert.equal(midnight.after.mechanics.blood,midnight.before.mechanics.blood-1);

  // Advance genuine game time in the same district without activating the selected power.
  await load(1250);await world();const oldTime=await opt("Agudizar los sentidos e investigar el lugar").elementHandle();await close();
  await actions();await opt("Mascarada y vigilancia policial · La ciudad recuerda").click();await opt("Aclarar los rumores del barrio").click();await close();assert.equal((await read()).clock.minutes,1260);await rejected(oldTime);

  // District and its venue deliberately share id. The detached Celeridad action
  // cannot cast in the indoor context, even though the power itself is valid there.
  await load(1250);await world();const oldPlace=await opt("Activar desplazamiento sobrenatural esta noche").elementHandle();assert(oldPlace);await close();
  await p.locator("#world").focus();await p.keyboard.press("e");const entered=await read();assert.equal(entered.scene,"venue");assert.equal(entered.venue,seed.district);assert.equal(entered.clock.minutes,1262);await rejected(oldPlace);
  await world();assert(await opt("Activar desplazamiento sobrenatural esta noche").isEnabled());await opt("Activar desplazamiento sobrenatural esta noche").click();
  const legal=await read();assert.equal(legal.worldPowers.sprintNight,3);assert.equal(legal.clock.minutes,1270);assert.equal(legal.mechanics.blood,entered.mechanics.blood-1);await close();
  checks.worldTiming={sevenMinutesRejected:true,exactEightMinutes:true,normalDawnVitaeSeparate:true,midnightSameNight:true,staleSamePlaceTime:true,staleSameIdDifferentContext:true,noRollOrSaveOnRejected:true,legalNewContext:true,persisted:true};
 }finally{await context.close();}
};
