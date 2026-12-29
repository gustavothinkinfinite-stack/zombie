"use strict";
/* Uses the existing real credit-branch saves, not invented progress or NPCs. */
const assert=require("node:assert/strict");
module.exports=async function politicalWitnessContext(browser,key,errors,active,reported){
 const context=await browser.newContext({viewport:{width:1280,height:900},reducedMotion:"reduce"}),p=await context.newPage();
 p.on("pageerror",e=>errors.push("political-witness-context: "+e.message));
 try{
  await p.goto("http://127.0.0.1:4173/",{waitUntil:"load"});
  const a=await p.evaluate(()=>{const r=VTM_URBAN_LAYOUT.rooms["venue:saintdenis"];return {exit:r.door,workfield:r.anchors.workfield};});
  await p.addInitScript(k=>{const s=sessionStorage.getItem("__politicalWitnessQa");if(s){localStorage.setItem(k,s);sessionStorage.removeItem("__politicalWitnessQa");}},key);
  const load=async(base,role,minute,night=base.clock.night)=>{const g={...structuredClone(base),scene:"venue",venue:"saintdenis",district:"saintdenis",x:a[role].x,y:a[role].y,clock:{night,minutes:minute}};await p.evaluate(g=>sessionStorage.setItem("__politicalWitnessQa",JSON.stringify(g)),g);await p.reload({waitUntil:"load"});await p.locator("#continueGame").click();await p.evaluate(()=>Math.random=()=>.99);};
  const raw=()=>p.evaluate(k=>localStorage.getItem(k),key),read=async()=>JSON.parse(await raw());
  const opt=t=>p.locator("#dialogOptions button").filter({hasText:t}).first(),close=()=>p.locator("#dialogClose").click(),actions=()=>p.locator("#actionsBtn").click();
  const ledger=async()=>{await actions();await opt("Política · libro de favores y deudas").click();};
  const role=()=>p.evaluate(k=>VTM_NPCS.nearby(JSON.parse(localStorage.getItem(k)))?.role,key);
  async function reject(o){const before=await raw(),rolls=await o.evaluate(b=>{const rng=Math.random;let n=0;Math.random=()=>{n++;return .99;};try{b.click();return n;}finally{Math.random=rng;}});assert.equal(rolls,0);assert.equal(await raw(),before);}
  async function advanceOrdinary(){await actions();await opt("Talentos · diez acciones").click();await opt("Detectar a quien te vigila").click();await close();}
  const consult=async()=>{await ledger();await opt("Investigar ahora: Testigos sin intimidación").click();};

  // The actual door approach is not enough. Walk to the existing workfield
  // using real pointer navigation; ledger then exposes the legitimate options.
  await load(active,"exit",1250);assert.equal(await role(),"exit");await ledger();assert.equal(await opt("Investigar ahora: Testigos sin intimidación").count(),0);assert.match(await p.locator("#dialogText").innerText(),/Acercate al punto de investigación de Saint-Denis/);await close();
  const canvas=p.locator("#world"),r=await canvas.boundingBox();await canvas.focus();await p.mouse.click(r.x+r.width*a.workfield.x/480,r.y+r.height*a.workfield.y/300);
  await p.waitForFunction(()=>document.getElementById("floatingHint").textContent.includes("Examinar archivos"),null,{timeout:15000});
  await p.locator("#manualSaveBtn").click();assert.equal(await role(),"workfield");
  await consult();const beforeStale=await opt("Presencia · abrir un diálogo respetuoso").elementHandle();assert(beforeStale);await close();const beforeTime=await read();await advanceOrdinary();const afterTime=await read();assert.equal(afterTime.clock.minutes,beforeTime.clock.minutes+12);await reject(beforeStale);

  await load(active,"workfield",347);await ledger();assert.equal(await opt("Investigar ahora").count(),0);assert.match(await p.locator("#dialogText").innerText(),/14 minutos completos/);await close();
  await load(active,"workfield",346);await consult();assert.equal(await opt("Presencia · abrir un diálogo respetuoso").count(),0);let before=await read();await opt("Escuchar relatos y contrastar discrepancias").click();let after=await read();assert.equal(after.politics.errands.lucien.status,"ready");assert.equal(after.clock.night,before.clock.night+1);assert.equal(after.clock.minutes,1200);assert.equal(after.mechanics.blood,before.mechanics.blood-1);await close();
  await load(active,"workfield",341);await consult();assert.equal(await opt("Presencia · abrir un diálogo respetuoso").count(),0);await close();
  await load(active,"workfield",340);await consult();before=await read();await opt("Presencia · abrir un diálogo respetuoso").click();after=await read();assert.equal(after.politics.errands.lucien.route,"presence");assert.equal(after.clock.night,before.clock.night+1);assert.equal(after.mechanics.blood,before.mechanics.blood-2);await close();

  const followNight=reported.politics.errands.lucien.followup.night;
  await load(reported,"exit",1250,followNight);await ledger();await opt("Consultar el cierre del compromiso en Saint-Denis").click();assert.equal(await opt("Escuchar cómo quedó el barrio").count(),0);assert.equal(await opt("Asumir la tarea comunitaria").count(),0);before=await read();await opt("Dar por concluido el encargo").click();after=await read();assert.equal(after.politics.errands.lucien.followup.status,"closed");assert.deepEqual(after.clock,before.clock);assert.equal(after.mechanics.will,before.mechanics.will);assert.equal(after.npcRelations.lucien,before.npcRelations.lucien);assert.equal(after.politics.credits.lucien,before.politics.credits.lucien);await close();

  await load(reported,"workfield",1250,followNight);await ledger();await opt("Volver a escuchar a los vecinos").click();const oldFollow=await opt("Asumir la tarea comunitaria").elementHandle();assert(oldFollow);await close();await advanceOrdinary();await reject(oldFollow);
  await load(reported,"workfield",341,followNight);await ledger();await opt("Consultar el cierre del compromiso").click();assert.equal(await opt("Escuchar cómo").count(),0);assert.equal(await opt("Asumir la tarea").count(),0);await close();
  await load(reported,"workfield",336,followNight);await ledger();await opt("Volver a escuchar a los vecinos").click();assert.equal(await opt("Escuchar cómo").count(),0);assert(await opt("Asumir la tarea").isEnabled());await close();
  await load(reported,"workfield",340,followNight);await ledger();await opt("Volver a escuchar a los vecinos").click();await p.evaluate(()=>Math.random=()=>.01);before=await read();await opt("Asumir la tarea comunitaria").click();after=await read();assert.equal(after.politics.errands.lucien.followup.status,"awaiting");assert.equal(after.politics.errands.lucien.followup.attemptNight,followNight);assert.equal(after.clock.night,followNight+1);assert.equal(after.politics.credits.lucien,before.politics.credits.lucien);await close();
  await load(reported,"workfield",335,followNight);await ledger();await opt("Volver a escuchar a los vecinos").click();before=await read();await opt("Escuchar cómo quedó el barrio").click();after=await read();assert.equal(after.politics.errands.lucien.followup.status,"reconciled");assert.equal(after.clock.night,followNight+1);assert.equal(after.politics.credits.lucien,before.politics.credits.lucien);assert.equal(after.story.xp,before.story.xp);assert.equal(after.npcRelations.lucien,Math.min(3,before.npcRelations.lucien+1));assert.equal(after.cityConsequences.repression.sources["community:saintdenis:lucien-followup"],true);
  await p.screenshot({path:"rework-lucien-context-time.png"});
  await close();await p.reload({waitUntil:"load"});await p.locator("#continueGame").click();assert.equal((await read()).politics.errands.lucien.followup.status,"reconciled");
  return {ledgerDoorBlocked:true,actualWalkToSource:true,staleInvestigationNoRollNoSave:true,thirteenMinutesBlocked:true,exactFourteenAllowed:true,nineteenBlocksPower:true,exactTwentyPower:true,freeClosureAtDoor:true,staleFollowupNoRollNoSave:true,nineteenBlocksFollowup:true,twentyFourBlocksListen:true,exactTwentyFailureConsumesAttempt:true,exactTwentyFiveAllowed:true,oneRewardAndReload:true};
 }finally{await context.close();}
};
