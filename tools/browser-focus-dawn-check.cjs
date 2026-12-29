"use strict";
/* Added to existing Chromium discipline-context probe: real game clock and UI. */
const assert=require("node:assert/strict");
module.exports=async function focusDawn(browser,key,errors,checks){
 const context=await browser.newContext({viewport:{width:1280,height:900},reducedMotion:"reduce"}),p=await context.newPage();
 p.on("pageerror",e=>errors.push("focus-dawn: "+e.message));
 try{
  await p.goto("http://127.0.0.1:4173/",{waitUntil:"load"});
  const seed=await p.evaluate(()=>{
   const D=VTM_DATA,character={name:"QA concentración al alba",clan:"Tremere",concept:"Investigador",nature:"Superviviente",demeanor:"Protector",attr:Object.fromEntries(Object.values(D.attributes).flat().map(n=>[n,4])),skills:Object.fromEntries(Object.values(D.abilities).flat().map(n=>[n,3])),backgrounds:{Recursos:2},virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:7,willpower:5,disciplines:{Taumaturgia:3,Auspex:1,Dominación:1},appearance:VTM_APPEARANCE.normalize()};
   const a=VTM_URBAN_LAYOUT.rooms["Tremere:study"].exitApproach;
   return {version:1,character,scene:"study",x:a.x,y:a.y,embraced:true,initialDisciplines:{status:"complete"},hasSpoken:true,appreciation:100,questIndex:1,activeQuest:null,readyReport:null,clock:{night:3,minutes:1250},mechanics:{health:7,blood:8,will:5},story:{xp:10,totalXp:10},factions:{camarilla:0,brujah:0,tremere:0},arc:{clues:[],visited:[],outcome:null},access:{},exposure:10,history:[],cityPos:{x:46,y:267}};
  });
  await p.addInitScript(k=>{const s=sessionStorage.getItem("__focusDawnQA");if(s){localStorage.setItem(k,s);sessionStorage.removeItem("__focusDawnQA");}},key);
  const load=async(minute)=>{if(minute!==undefined)await p.evaluate(g=>sessionStorage.setItem("__focusDawnQA",JSON.stringify(g)),{...structuredClone(seed),clock:{night:3,minutes:minute}});await p.reload({waitUntil:"load"});await p.locator("#continueGame").click();await p.evaluate(()=>Math.random=()=>.99);};
  const raw=()=>p.evaluate(k=>localStorage.getItem(k),key),read=async()=>JSON.parse(await raw()),opt=t=>p.locator("#dialogOptions button").filter({hasText:t}).first(),close=()=>p.locator("#dialogClose").click();
  const actions=()=>p.locator("#actionsBtn").click(),powers=async()=>{await actions();await opt("Disciplinas · poderes del clan").click();await opt("Taumaturgia").click();};
  const focus=()=>opt("Potencia de la Sangre");
  async function reject(handle,force=false){
   const effect=await handle.evaluate((b,{key,force})=>{
    const old=Storage.prototype.setItem,rng=Math.random;let writes=0,rolls=0;
    Storage.prototype.setItem=function(k,v){if(k===key)writes++;return old.call(this,k,v);};Math.random=()=>{rolls++;return .99;};
    const raw=localStorage.getItem(key);try{if(force)b.disabled=false;b.click();return {writes,rolls,unchanged:raw===localStorage.getItem(key)};}finally{Storage.prototype.setItem=old;Math.random=rng;}
   },{key,force});
   assert.deepEqual(effect,{writes:0,rolls:0,unchanged:true});
   if(force){assert.match(await p.locator("#dialogText").innerText(),/amanecer/);await close();}
  }
  for(const minute of [352,353]){
   await load(minute);await powers();assert(await focus().isDisabled());assert.match(await focus().innerText(),/amanecer/);
   await reject(await focus().elementHandle(),true);const after=await read();assert.equal(after.clock.minutes,minute);assert.equal(after.clock.night,3);assert.equal(after.mechanics.blood,8);assert.equal(after.vitae.ritualWatch,0);
  }
  for(const minute of [351,1437]){
   await load(minute);await powers();assert(await focus().isEnabled());const before=await read();await focus().click();const after=await read();assert.equal(after.clock.night,before.clock.night);assert.equal(after.clock.minutes,(minute+8)%1440);assert.equal(after.mechanics.blood,before.mechanics.blood-1);assert.equal(after.mechanics.power.name,"Taumaturgia");assert.equal(after.mechanics.power.charges,2);assert.equal(after.mechanics.tokens.pista,(before.mechanics.tokens?.pista||0)+1);assert.equal(after.vitae.ritualWatch,1);assert.equal(after.mechanics.powerHistory["3|Taumaturgia|3"],true);await close();
   await load();const restored=await read();assert.deepEqual(restored.mechanics.power,after.mechanics.power);assert.equal(restored.vitae.ritualWatch,after.vitae.ritualWatch);assert.equal(restored.clock.night,after.clock.night);
  }
  // Change time by a real background action in the same study; stale menus are invalid
  // even when the current minute would still allow a fresh invocation.
  for(const [from,to] of [[338,353],[1250,1265]]){
   await load(from);await powers();assert(await focus().isEnabled());const old=await focus().elementHandle();await close();
   await actions();await opt("Trasfondos · favores, influencia y recursos").click();await opt("Recursos (2 círculos)").click();await close();assert.equal((await read()).clock.minutes,to);
   await reject(old);await powers();assert.equal(await focus().isEnabled(),to===1265);
   if(to===1265){const before=await read();await focus().click();assert.equal((await read()).mechanics.blood,before.mechanics.blood-1);assert.equal((await read()).mechanics.power.charges,2);await close();}else await close();
  }
  // A real room transition at a known exit must also preserve the detached action guard.
  await load(1250);await powers();const oldRoom=await focus().elementHandle();await close();await p.locator("#world").focus();await p.keyboard.press("e");assert.equal((await read()).scene,"house");await reject(oldRoom);await powers();assert(await focus().isEnabled());await close();
  checks.focusDawn={exactEightRejected:true,sevenRejected:true,noRollNoSave:true,exactBeforeDawn:true,midnightSameNight:true,realFocusChargesPersist:true,normalVitaeAndDuty:true,staleNearDawn:true,staleLegalNewTime:true,freshLegal:true,roomChangeRejected:true};
 }finally{await context.close();}
};
