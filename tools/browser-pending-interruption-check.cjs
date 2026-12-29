"use strict";
/* Real menu and existing encounter, scoped to the game's fictional mechanics. */
const assert=require("node:assert/strict");
module.exports=async function pendingInterruption(browser,key,errors,checks){
 const c=await browser.newContext({viewport:{width:1280,height:900},reducedMotion:"reduce"}),p=await c.newPage();
 p.on("pageerror",e=>errors.push("pending-interruption: "+e.message));
 try{
  await p.goto("http://127.0.0.1:4173/",{waitUntil:"load"});
  const seed=await p.evaluate(()=>{
   const d=VTM_DATA,a=VTM_URBAN_LAYOUT.rooms["venue:bastilla"].anchors.workfield;
   const character={name:"QA interrupción pendiente",concept:"Investigador",nature:"Superviviente",demeanor:"Protector",clan:"Ventrue",attr:Object.fromEntries(Object.values(d.attributes).flat().map(n=>[n,5])),skills:Object.fromEntries(Object.values(d.abilities).flat().map(n=>[n,5])),backgrounds:Object.fromEntries(d.backgrounds.map(n=>[n,0])),virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:7,willpower:5,disciplines:{Dominación:1,Presencia:2},appearance:VTM_APPEARANCE.normalize()};
   return {version:1,character,scene:"venue",venue:"bastilla",district:"bastilla",x:a.x,y:a.y,embraced:true,initialDisciplines:{status:"complete"},hasSpoken:true,questIndex:1,clock:{night:3,minutes:1250},mechanics:{health:7,blood:6,will:5},story:{xp:3,totalXp:3},factions:{},access:{},arc:{clues:[],visited:[],outcome:null},exposure:10,history:[],cityPos:{x:46,y:267}};
  });
  await p.addInitScript(k=>{const s=sessionStorage.getItem("__interruptQA");if(s){localStorage.setItem(k,s);sessionStorage.removeItem("__interruptQA");}},key);
  const load=async(g)=>{if(g)await p.evaluate(g=>sessionStorage.setItem("__interruptQA",JSON.stringify(g)),g);await p.reload({waitUntil:"load"});await p.locator("#continueGame").click();await p.evaluate(()=>Math.random=()=>.99);};
  const raw=()=>p.evaluate(k=>localStorage.getItem(k),key),read=async()=>JSON.parse(await raw()),opt=t=>p.locator("#dialogOptions button").filter({hasText:t}).first();
  const start=async()=>{await load(seed);await p.locator("#world").focus();await p.keyboard.press("e");await opt("Enfrentar físicamente una amenaza del lugar").click();await opt("Intervenir físicamente · iniciar enfrentamiento").click();assert.ok((await read()).combat.active?.encounterId);};
  async function powers(name){if(!await opt("Activar una Disciplina antes del siguiente intercambio").isVisible())await p.locator("#actionsBtn").click();await opt("Activar una Disciplina antes del siguiente intercambio").click();await opt(name+" ·").click();}
  async function win(o){await p.evaluate(()=>{let n=0;Math.random=()=>n++<10?.99:.01;});await o.click();await p.evaluate(()=>Math.random=()=>.99);}
  async function reject(o,force=false){
   const before=await raw(),count=await o.evaluate((b,force)=>{if(force)b.disabled=false;const rng=Math.random;let n=0;Math.random=()=>{n++;return .99;};try{b.click();return n;}finally{Math.random=rng;}},force);
   assert.equal(count,0);assert.equal(await raw(),before);assert.match(await p.locator("#dialogText").innerText(),/interrupción pendiente/i);
  }
  await start();
  await powers("Presencia");const old=await opt("Nivel 2 · Mirada Aterradora").elementHandle();assert(old);
  await opt("Regresar").click();await opt("Dominación ·").click();const before=await read();await win(opt("Nivel 1 · Orden"));const first=await read();
  assert.equal(first.mechanics.blood,before.mechanics.blood-1);assert.equal(first.combat.active.enemy.skipAttack,true);assert.equal(first.mechanics.powerHistory["3|Dominación|1"],true);
  await reject(old);await opt("Volver").click();const blocked=opt("Nivel 2 · Mirada Aterradora");assert(await blocked.isDisabled());assert.match(await blocked.innerText(),/interrupción pendiente/i);
  await reject(await blocked.elementHandle(),true);await p.locator("#dialogClose").click();
  await load();const persisted=await read();assert.equal(persisted.combat.active.enemy.skipAttack,true);await powers("Presencia");assert(await opt("Nivel 2 · Mirada Aterradora").isDisabled());await p.locator("#dialogClose").click();
  await p.locator("#actionsBtn").click();await opt("Defender y esquivar").click();const resolved=await read();assert.equal(resolved.combat.active.enemy.skipAttack,false);assert.equal(resolved.combat.active.round,first.combat.active.round+1);assert.equal(resolved.clock.minutes,first.clock.minutes+7);assert.match(await p.locator("#dialogText").innerText(),/pierde su acción por un poder sobrenatural/);
  await opt("Siguiente turno").click();await powers("Presencia");const next=opt("Nivel 2 · Mirada Aterradora");assert(await next.isEnabled());await win(next);const applied=await read();
  assert.equal(applied.mechanics.blood,resolved.mechanics.blood-1);assert.equal(applied.exposure,resolved.exposure+6);assert.equal(applied.mechanics.powerHistory["3|Presencia|2"],true);assert.equal(applied.combat.active.enemy.skipAttack,true);
  await p.screenshot({path:"rework-interruption-reevaluated.png"});await p.locator("#dialogClose").click();

  await start();await powers("Dominación");await p.evaluate(()=>Math.random=()=>.01);await opt("Nivel 1 · Orden").click();const resisted=await read();assert(!resisted.combat.active.enemy.skipAttack);assert.equal(resisted.mechanics.blood,5);assert.equal(resisted.mechanics.powerHistory["3|Dominación|1"],true);
  await opt("Regresar al combate").click();await powers("Presencia");assert(await opt("Nivel 2 · Mirada Aterradora").isEnabled());await win(opt("Nivel 2 · Mirada Aterradora"));assert.equal((await read()).combat.active.enemy.skipAttack,true);
  checks.pendingInterruption={realEncounter:true,staleNoRollNoSave:true,disabledReason:true,forcedNoCost:true,reloadPending:true,oneExchangeConsumes:true,nextPureEffectValid:true,riskOnlyOnValid:true,resistedFirstDoesNotBlock:true};
 }finally{await c.close();}
};
