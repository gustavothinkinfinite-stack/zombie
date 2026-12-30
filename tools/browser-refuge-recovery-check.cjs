"use strict";
const assert=require("node:assert/strict");
module.exports=async function refugeRecovery(browser,key,errors,checks){
 const c=await browser.newContext({viewport:{width:1280,height:900},reducedMotion:"reduce"}),p=await c.newPage();
 p.on("pageerror",e=>errors.push("refuge-recovery: "+e.message));
 try{
  await p.goto("http://127.0.0.1:4173/",{waitUntil:"load"});
  const seed=await p.evaluate(()=>{
   const D=VTM_DATA,character={name:"QA convalecencia",clan:"Tremere",concept:"Investigador",nature:"Superviviente",demeanor:"Protector",attr:Object.fromEntries(Object.values(D.attributes).flat().map(n=>[n,4])),skills:Object.fromEntries(Object.values(D.abilities).flat().map(n=>[n,3])),backgrounds:{Recursos:2},virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:7,willpower:5,disciplines:{Taumaturgia:3,Auspex:1,Dominación:1},appearance:VTM_APPEARANCE.normalize()};
   return {version:1,character,scene:"house",x:240,y:155,embraced:true,initialDisciplines:{status:"complete"},hasSpoken:true,appreciation:45,questIndex:1,clock:{night:3,minutes:1250},mechanics:{health:3,blood:5,will:3,damage:{contundente:3,letal:0,agravado:1},lastNight:3},vitae:{lastNight:3},story:{xp:10,totalXp:10},factions:{camarilla:0,brujah:0,tremere:0},arc:{clues:[],visited:[],outcome:null},access:{},exposure:10,history:[],cityPos:{x:46,y:267}};
  });
  await p.addInitScript(k=>{const s=sessionStorage.getItem("__refugeQA");if(s){localStorage.setItem(k,s);sessionStorage.removeItem("__refugeQA");}},key);
  async function resume(){await p.reload({waitUntil:"load"});await p.locator("#continueGame").click();await p.evaluate(()=>Math.random=()=>.99);}
  async function load(minute,options={}){const g=structuredClone(seed);g.clock.minutes=minute;Object.assign(g,options);await p.evaluate(g=>sessionStorage.setItem("__refugeQA",JSON.stringify(g)),g);await resume();}
  const read=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key),opt=t=>p.locator("#dialogOptions button").filter({hasText:t}).first(),actions=()=>p.locator("#actionsBtn").click(),close=async()=>{const button=p.locator("#dialogClose");if(await button.isVisible())await button.click();},recovery=()=>opt("Regenerar una herida ordinaria"),finish=()=>opt("Consumir 1 Vitae y descansar");
  async function reject(handle,force=false){
   const effect=await handle.evaluate((b,{key,force})=>{const old=Storage.prototype.setItem,rng=Math.random;let writes=0,rolls=0;Storage.prototype.setItem=function(k,v){if(k===key)writes++;return old.call(this,k,v);};Math.random=()=>{rolls++;return .99;};const raw=localStorage.getItem(key);try{if(force)b.disabled=false;b.click();return{writes,rolls,unchanged:raw===localStorage.getItem(key)};}finally{Storage.prototype.setItem=old;Math.random=rng;}},{key,force});
   assert.deepEqual(effect,{writes:0,rolls:0,unchanged:true});
  }
  for(const minute of [343,359]){await load(minute);await actions();assert(await recovery().isDisabled());assert.match(await recovery().innerText(),/amanecer/);await reject(await recovery().elementHandle(),true);assert.equal((await read()).clock.minutes,minute);await close();}
  await load(342);await actions();await recovery().click();assert.match(await p.locator("#dialog").innerText(),/despertar consume otro punto/);const old=await finish().elementHandle();await finish().click();const dawn=await read();assert.equal(dawn.clock.night,4);assert.equal(dawn.clock.minutes,1200);assert.equal(dawn.mechanics.blood,3);assert.equal(dawn.mechanics.health,4);assert.equal(dawn.mechanics.damage.agravado,1);await reject(old);await close();
  await load(1437);await actions();await recovery().click();await finish().click();const midnight=await read();assert.equal(midnight.clock.night,3);assert.equal(midnight.clock.minutes,15);assert.equal(midnight.mechanics.blood,4);assert.equal(midnight.mechanics.health,4);await resume();await actions();assert(await recovery().isDisabled());assert.match(await recovery().innerText(),/esta noche/);await reject(await recovery().elementHandle(),true);await close();
  await load(1250);await actions();await recovery().click();const stale=await finish().elementHandle();await close();await actions();await opt("Trasfondos · favores, influencia y recursos").click();await opt("Recursos (2 círculos)").click();await close();assert.equal((await read()).clock.minutes,1265);await reject(stale);await actions();await recovery().click();await finish().click();assert.equal((await read()).clock.minutes,1283);await close();
  checks.refugeRecovery={lateDawnRejected:true,exactDawnDisclosed:true,exactDawnCost:true,midnightSameNight:true,ordinaryOnly:true,onceNightReload:true,staleNoSpendRollSave:true,freshContextAllowed:true};
 }finally{await c.close();}
};
