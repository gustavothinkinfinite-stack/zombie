"use strict";
/* Real Tremere discipline, actual Marcus dialogue, durable report and untouched campaign. */
const assert=require("node:assert/strict");
module.exports=async function ritualReport(browser,key,errors,checks){
 const c=await browser.newContext({viewport:{width:1280,height:900},reducedMotion:"reduce"}),p=await c.newPage();
 p.on("pageerror",e=>errors.push("ritual-report: "+e.message));
 try{
  await p.goto("http://127.0.0.1:4173/",{waitUntil:"load"});
  const seed=await p.evaluate(()=>{
   const D=VTM_DATA,character={name:"QA informes rituales",clan:"Tremere",concept:"Investigador",nature:"Superviviente",demeanor:"Protector",attr:Object.fromEntries(Object.values(D.attributes).flat().map(n=>[n,4])),skills:Object.fromEntries(Object.values(D.abilities).flat().map(n=>[n,3])),backgrounds:{Recursos:2},virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:7,willpower:5,disciplines:{Taumaturgia:3,Auspex:1,Dominación:1},appearance:VTM_APPEARANCE.normalize()};
   const q=D.quests.find(x=>x.id==="archivos");
   return {version:1,character,scene:"house",x:240,y:155,embraced:true,initialDisciplines:{status:"complete"},hasSpoken:true,appreciation:45,questIndex:D.quests.indexOf(q),activeQuest:q.id,readyReport:{id:q.id,success:true,praise:q.praise,detail:"QA objective complete",dice:[8],net:1,skill:"Investigación",attribute:"Percepción",difficulty:6},clock:{night:3,minutes:1250},mechanics:{health:7,blood:8,will:5},story:{xp:10,totalXp:10},factions:{camarilla:0,brujah:0,tremere:0},arc:{clues:[],visited:[],outcome:null},access:{},exposure:10,history:[],cityPos:{x:46,y:267}};
  });
  await p.addInitScript(k=>{const s=sessionStorage.getItem("__ritualReportQA");if(s){localStorage.setItem(k,s);sessionStorage.removeItem("__ritualReportQA");}},key);
  async function load({pending=0,minute=1250,night=3,clan="Tremere",embraced=true,...other}={}){
   const g=structuredClone(seed);g.clock={night,minutes:minute};g.character.clan=clan;g.embraced=embraced;
   if(!embraced){g.character.disciplines={};g.mechanics.blood=0;delete g.initialDisciplines;}
   else if(clan!=="Tremere")g.character.disciplines={Auspex:1,Celeridad:1,Presencia:1};
   g.vitae={ritualWatch:pending,lastNight:night};Object.assign(g,other);
   await p.evaluate(g=>sessionStorage.setItem("__ritualReportQA",JSON.stringify(g)),g);await resume();
  }
  async function resume(){await p.reload({waitUntil:"load"});await p.locator("#continueGame").click();await p.evaluate(()=>Math.random=()=>.99);}
  const raw=()=>p.evaluate(k=>localStorage.getItem(k),key),read=async()=>JSON.parse(await raw()),opt=t=>p.locator("#dialogOptions button").filter({hasText:t}).first(),close=()=>p.locator("#dialogClose").click(),actions=()=>p.locator("#actionsBtn").click(),world=p.locator("#world");
  const report=()=>opt("Presentar un informe ritual");
  async function mentor(){await world.focus();await p.keyboard.press("e");assert.equal(await p.locator("#dialogTitle").innerText(),"Marcus von Württemberg");}
  async function reject(handle,force=false){
   const effect=await handle.evaluate((b,{key,force})=>{
    const old=Storage.prototype.setItem,rng=Math.random;let writes=0,rolls=0;
    Storage.prototype.setItem=function(k,v){if(k===key)writes++;return old.call(this,k,v);};Math.random=()=>{rolls++;return .99;};const raw=localStorage.getItem(key);
    try{if(force)b.disabled=false;b.click();return{writes,rolls,unchanged:raw===localStorage.getItem(key)};}finally{Storage.prototype.setItem=old;Math.random=rng;}
   },{key,force});assert.deepEqual(effect,{writes:0,rolls:0,unchanged:true});
  }
  const unchanged=(before,after)=>{
   for(const k of ["blood","will","health","power","powerHistory","tokens"])assert.deepEqual(after.mechanics[k],before.mechanics[k],k);
   for(const k of ["appreciation","exposure","factions","readyReport","activeQuest","questIndex","access","arc"])assert.deepEqual(after[k],before[k],k);
   assert.equal(after.story.xp,before.story.xp);assert.equal(after.story.totalXp,before.story.totalXp);assert.equal(after.character.humanity,before.character.humanity);assert.deepEqual(after.politics?.debts,before.politics?.debts);assert.equal(after.economy.cash,before.economy.cash);
  };
  async function perform(){
   assert(await report().isEnabled());assert.match(await report().innerText(),/10 min/);const before=await read();await report().click();assert.match(await p.locator("#dialogTitle").innerText(),/Informe ritual presentado/);const after=await read();assert.equal(after.vitae.ritualWatch,before.vitae.ritualWatch-1);assert.equal(after.vitae.attempts[before.clock.night+":ritual-report"],true);assert.equal(after.clock.night,before.clock.night);assert.equal(after.clock.minutes,(before.clock.minutes+10)%1440);unchanged(before,after);await close();return after;
  }
  // Actual activation of the known discipline, then the existing physical mentor.
  await load();await actions();await opt("Disciplinas · poderes del clan").click();await opt("Taumaturgia").click();await opt("Potencia de la Sangre").click();assert.equal((await read()).vitae.ritualWatch,1);await close();
  await actions();await opt("La Sangre y la Bestia").click();assert.match(await p.locator("#dialogText").innerText(),/Marcus von Württemberg.*10 min/s);await close();
  await mentor();assert(await opt("Informar del encargo concluido").isVisible());const stale=await report().elementHandle(),done=await perform();await reject(stale);await resume();assert.equal((await read()).vitae.ritualWatch,0);assert.deepEqual((await read()).readyReport,done.readyReport);await mentor();assert.equal(await report().count(),0);await close();
  // Three obligations, one per night, including durable next-night eligibility.
  await load({pending:3});await mentor();await perform();await resume();await mentor();assert(await report().isDisabled());assert.match(await report().innerText(),/esta noche/);await reject(await report().elementHandle(),true);
  await p.locator("#restNightBtn").click();await opt("Descansar y avanzar una noche").click();if(await p.locator("#dialog").isVisible())await close();const tomorrow=await read();assert.equal(tomorrow.vitae.ritualWatch,2);assert.equal(tomorrow.clock.night,4);await mentor();await perform();assert.equal((await read()).vitae.ritualWatch,1);
  // Finish before dawn: exact 10 remaining is intentionally not enough (avoids dawn's unrelated costs).
  for(const minute of [350,351]){await load({pending:1,minute});await mentor();assert(await report().isDisabled());assert.match(await report().innerText(),/amanecer/);await reject(await report().elementHandle(),true);assert.equal((await read()).clock.minutes,minute);assert.equal((await read()).vitae.ritualWatch,1);}
  for(const minute of [349,1437]){await load({pending:1,minute});await mentor();await perform();}
  // Detached time changed by legitimate background action in same room.
  await load({pending:1});await mentor();const oldTime=await report().elementHandle();await close();await actions();await opt("Trasfondos · favores, influencia y recursos").click();await opt("Recursos (2 círculos)").click();await close();assert.equal((await read()).clock.minutes,1265);await reject(oldTime);await mentor();assert(await report().isEnabled());await close();
  // Detached location changed by a real walk. This is not arbitrary-coordinate mutation.
  await load({pending:1});await mentor();const oldPlace=await report().elementHandle();await close();
  await p.evaluate(()=>{const P=VTM_PHYSICS,org=P.slide;window.__ritualMove=null;P.slide=function(scene,x,y,dx,dy){const q=org(scene,x,y,dx,dy);window.__ritualMove={x:q.x,y:q.y};return q;};});
  const target={x:240,y:225},box=await world.boundingBox();await p.mouse.click(box.x+box.width*target.x/480,box.y+box.height*target.y/300);
  await p.waitForFunction(()=>window.__ritualMove&&Math.hypot(__ritualMove.x-240,__ritualMove.y-98)>=70,{},{timeout:30000});await p.locator("#manualSaveBtn").click();const far=await read();assert.equal(far.scene,"house");assert(await p.evaluate(g=>!VTM_STORY.domitorNearby(g),far));
  await reject(oldPlace);
  // Non-Tremere or Ghoul should not be offered a clan-specific report, even with legacy stray count.
  await load({pending:1,clan:"Toreador"});await world.focus();await p.keyboard.press("e");assert.equal(await report().count(),0);await close();
  await load({pending:1,embraced:false});await mentor();assert.equal(await report().count(),0);await close();
  checks.ritualReport={actualPowerAndMentor:true,guidance:true,questSeparate:true,oneReportAndTenMinutes:true,reserveAndStoryUnchanged:true,staleNoRollOrSave:true,firstAndMultiplePersist:true,onceNight:true,nextNightAllowed:true,exactDawnBlocked:true,preDawnAndMidnight:true,staleSamePlaceTime:true,physicalMentorRequired:true,otherClanAndGhoulBlocked:true,noPendingHidden:true};
 }finally{await c.close();}
};
