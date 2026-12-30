"use strict";
const assert=require("node:assert/strict");
module.exports=async function domitorService(browser,key,errors,checks){
 const c=await browser.newContext({viewport:{width:1280,height:900},reducedMotion:"reduce"}),p=await c.newPage();
 p.on("pageerror",e=>errors.push("domitor-service: "+e.message));
 try{
  await p.goto("http://127.0.0.1:4173/",{waitUntil:"load"});
  const seed=await p.evaluate(()=>{
   const D=VTM_DATA,character={name:"QA servicio físico",clan:"Toreador",concept:"Investigador",nature:"Superviviente",demeanor:"Protector",attr:Object.fromEntries(Object.values(D.attributes).flat().map(n=>[n,4])),skills:Object.fromEntries(Object.values(D.abilities).flat().map(n=>[n,3])),backgrounds:{Recursos:2},virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:7,willpower:5,disciplines:{},appearance:VTM_APPEARANCE.normalize()},a=VTM_CONTENT.investigation.approaches.persuade;
   return {version:1,character,scene:"house",x:240,y:155,embraced:false,hasSpoken:true,appreciation:30,questIndex:0,clock:{night:3,minutes:1250},mechanics:{health:7,blood:0,will:5,lastNight:3,damage:{contundente:0,letal:0,agravado:0}},story:{xp:3,totalXp:3},factions:{},arc:{clues:[],visited:[],outcome:null},access:{},exposure:30,history:[],flags:{},cityPos:{x:46,y:267},qaReport:{id:"archivos",success:true,praise:34,detail:"QA entrega completa",dice:[10],net:1,skill:a.skill,attribute:a.attr,difficulty:a.difficulty}};
  });
  await p.addInitScript(k=>{const s=sessionStorage.getItem("__domitorServiceQA");if(s){localStorage.setItem(k,s);sessionStorage.removeItem("__domitorServiceQA");}},key);
  async function resume(){await p.reload({waitUntil:"load"});await p.locator("#continueGame").click();await p.evaluate(()=>Math.random=()=>.99);}
  async function load(mode="request",health=7){
   const g=structuredClone(seed),r=g.qaReport;delete g.qaReport;g.mechanics.health=health;g.mechanics.damage.contundente=7-health;
   if(mode==="report"){g.activeQuest="archivos";g.readyReport=r;g.arc.outcome={approach:"persuade",success:true,dice:[10]};g.arc.clues=["policia","stjuly"];}
   if(mode==="embrace")g.appreciation=100;
   await p.evaluate(g=>sessionStorage.setItem("__domitorServiceQA",JSON.stringify(g)),g);await resume();
  }
  const read=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key),opt=t=>p.locator("#dialogOptions button").filter({hasText:t}).first(),close=async()=>{const b=p.locator("#dialogClose");if(await b.isVisible())await b.click();},world=p.locator("#world");
  async function open(){const g=await read();assert(await p.evaluate(g=>VTM_STORY.domitorNearby(g),g));await world.focus();await p.keyboard.press("e");assert(await opt("Responder de forma desafiante").isVisible());}
  async function reject(handle,force=false){
   const effect=await handle.evaluate((b,{key,force})=>{const old=Storage.prototype.setItem,rng=Math.random;let writes=0,rolls=0;Storage.prototype.setItem=function(k,v){if(k===key)writes++;return old.call(this,k,v);};Math.random=()=>{rolls++;return .99;};const raw=localStorage.getItem(key);try{if(force)b.disabled=false;b.click();return{writes,rolls,unchanged:raw===localStorage.getItem(key)};}finally{Storage.prototype.setItem=old;Math.random=rng;}},{key,force});
   assert.deepEqual(effect,{writes:0,rolls:0,unchanged:true});
  }
  for(const [mode,outer] of [["request","Solicitar un nuevo encargo"],["report","Informar del encargo concluido"],["embrace","Solicitar el Abrazo"]]){
   await load(mode,0);await open();assert(await opt(outer).isDisabled());assert.match(await opt(outer).innerText(),/incapacitado/);await reject(await opt(outer).elementHandle(),true);
   assert(await opt("Saludar con el protocolo").isDisabled());await reject(await opt("Saludar con el protocolo").elementHandle(),true);assert(await opt("Responder de forma desafiante").isVisible());await close();
  }
  for(const [mode,outer,inner] of [["request","Solicitar un nuevo encargo","Aceptar con respeto"],["report","Informar del encargo concluido","Disimular las dificultades"],["embrace","Solicitar el Abrazo","Acepto el Abrazo"]]){
   await load(mode);await open();await opt(outer).click();const stale=await opt(inner).elementHandle();await close();await open();await opt(outer).click();await reject(stale);assert(await opt(inner).isVisible(),"old selection cannot close the current menu");await close();
  }
  await load();await open();const pre=await read();await opt("Solicitar un nuevo encargo").click();const accepted=await opt("Aceptar con respeto").elementHandle();await opt("Aceptar con respeto").click();let g=await read();assert.equal(g.activeQuest,"archivos");assert.equal(g.appreciation,pre.appreciation+2);assert.equal(g.clock.minutes,pre.clock.minutes);await reject(accepted);await resume();await open();assert.equal(await opt("Solicitar un nuevo encargo").count(),0);assert(await opt("Pedir instrucciones sobre el encargo").isVisible());await close();
  await load("report");await open();const before=await read();await opt("Informar del encargo concluido").click();const report=await opt("Informar con honestidad").elementHandle();await opt("Informar con honestidad").click();g=await read();assert.equal(g.questIndex,1);assert.equal(g.readyReport,null);assert.equal(g.activeQuest,null);assert.equal(g.appreciation,before.appreciation+34);assert.equal(g.economy.cash,before.economy.cash+30);assert.equal(g.story.xp,before.story.xp+2);assert.equal(g.clock.minutes,before.clock.minutes);await reject(report);await close();await resume();await open();assert.equal(await opt("Informar del encargo concluido").count(),0);await close();
  await load("embrace");await open();await opt("Solicitar el Abrazo").click();await opt("Rechazo por ahora").click();g=await read();assert.equal(g.embraced,false);assert.equal(g.mechanics.blood,0);await open();await opt("Solicitar el Abrazo").click();await opt("Acepto el Abrazo").click();g=await read();assert.equal(g.embraced,true);assert.equal(g.mechanics.blood,10);assert(await p.evaluate(g=>VTM_STORY.initialDisciplinesPending(g),g));assert(await opt("Confirmar Disciplinas").isDisabled());await close();
  checks.domitorService={healthyPhysicalCore:true,incapacitatedMenuRejected:true,forcedNoSaveNoRoll:true,closedAndSupersededMenuRejected:true,oldMenuCannotCloseCurrent:true,requestRewardPreserved:true,reportCreditPreserved:true,optionalEmbraceAndDraftPreserved:true,reloadNoDuplicate:true};
 }finally{await c.close();}
};
