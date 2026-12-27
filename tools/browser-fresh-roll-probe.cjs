"use strict";
/* Fresh browser journey; no localStorage fixture, no injected quest/character/position/time.
 * Exact C21A may fail at atlas return; C22 mobility is a separate gate.
 * Run from repo server at http://127.0.0.1:4173/; this is not in CI by default.
 */
const {chromium}=require("playwright"),fs=require("node:fs"),assert=require("node:assert/strict");
(async()=>{
 const browser=await chromium.launch({headless:true}),errors=[],key="cronicas-paris-ghoul-v1",trace=[];
 try{
  const page=await browser.newPage({viewport:{width:1280,height:900},reducedMotion:"reduce"});page.on("pageerror",e=>errors.push(String(e)));
  await page.goto(process.env.QA_BASE||"http://127.0.0.1:4173/",{waitUntil:"load"});
  const read=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)||"null"),key),opt=t=>page.locator("#dialogOptions button").filter({hasText:t}).first();
  assert.equal(await read(),null);
  await page.locator("#startNew").click();await page.locator("#creator-name").fill("QA desde cero");
  const next=page.locator("#nextStep"),dot=(name,n)=>page.locator("#createBody").getByRole("button",{name:name+" "+n+" círculos",exact:true});
  await next.click();
  for(const [n,k] of [["Fuerza",5],["Destreza",4],["Carisma",5],["Manipulación",2],["Percepción",4]])await dot(n,k).click();
  await next.click();
  const groups=await page.evaluate(()=>Object.values(window.VTM_DATA.abilities)),chosen=new Set();
  for(const [i,group] of groups.entries()){const amounts=[[3,3,3,3,1],[3,3,3],[3,2]][i];for(let j=0;j<amounts.length;j++){chosen.add(group[j]);await dot(group[j],amounts[j]).click();}}
  await next.click();await dot("Recursos",3).click();await dot("Contactos",2).click();await next.click();await dot("Conciencia",4).click();await dot("Autocontrol",3).click();await dot("Coraje",3).click();await next.click();
  const cat=page.locator(".free-actions select").first(),trait=page.locator(".free-actions select").nth(1),plus=page.locator(".free-actions button").last();
  await cat.selectOption("Voluntad");for(let j=0;j<5;j++)await plus.click();
  await cat.selectOption("Habilidad");await trait.selectOption(groups.flat().find(s=>!chosen.has(s)));for(let j=0;j<5;j++)await plus.click();
  assert.equal(await next.isEnabled(),true);await next.click();await page.waitForFunction(()=>!document.getElementById("play").classList.contains("hidden"));
  assert.equal((await read()).clock.night,1);assert.equal(await page.locator("#noirRumbo").getAttribute("data-phase"),"introduccion");assert.equal((await read()).questIndex,0);assert(!((await read()).hasSpoken));assert(!((await read()).embraced));
  const random=async n=>page.evaluate(n=>{Math.random=()=>n},n);
  const waitHint=async pattern=>page.waitForFunction(p=>new RegExp(p,"i").test(document.getElementById("floatingHint").textContent),pattern,{timeout:15000});
  async function clickWorld(x,y){const r=await page.locator("#world").boundingBox();assert(r);await page.mouse.click(r.x+x*r.width/480,r.y+y*r.height/300);}
  async function at(x,y,hint){await clickWorld(x,y);await waitHint(hint);}
  const use=async()=>{await page.locator("#world").focus();await page.keyboard.press("e");};
  async function arrive(scene,venue=null){await page.waitForFunction(({key,scene,venue})=>{const g=JSON.parse(localStorage.getItem(key)||"null");return g?.scene===scene&&(!venue||g.venue===venue);},{key,scene,venue},{timeout:10000});}
  async function checkpoint(name){const g=await read();trace.push({name,scene:g.scene,venue:g.venue,night:g.clock.night,minutes:g.clock.minutes,quest:g.activeQuest,clues:g.arc.clues,appreciation:g.appreciation,exposure:g.exposure,xp:g.story?.xp,totalXp:g.story?.totalXp});const ui=await page.locator("#noirRumboAccessible").textContent();const state=await page.locator("#noirRumbo").getAttribute("data-phase");
  if(name==="first-quest"){assert.equal(state,"referencias");assert.match(ui,/Referencias reunidas 0 de 2/);}
  if(name==="partial"){assert.equal(state,"referencias");assert.match(ui,/contrastadas 0; parciales 1/);assert.match(ui,/otra noche/);}
  if(name==="retry"){assert.match(ui,/contrastadas 1; parciales 0/);}
  if(name==="confront"){assert.equal(state,"informe");assert.match(ui,/Informá al Domitor/);}
  if(name==="report-pasadizos"){assert.equal(state,"cronica");assert.match(ui,/expediente Parker/);assert.match(ui,/Abrazo sigue siendo opcional/);}
  trace.at(-1).rumbo={phase:state,label:ui};
  console.log("FRESH CHECKPOINT "+JSON.stringify(trace.at(-1)));}
  async function domitor(){await at(240,132,"Hablar con");await use();}
  async function outside(){await at(240,269,"Salir a París");await use();await arrive("paris");}
  async function walkAtlas(id){
   const target=await page.evaluate(id=>VTM_ATLAS_NAV.destination(id),id),name=id==="residencia"?"Volver a la residencia":await page.evaluate(id=>VTM_DATA.locations.find(l=>l.id===id).name,id);
   await page.evaluate(()=>{const P=VTM_PHYSICS;if(!window.__freshMotionInstalled){const old=P.slide;P.slide=function(scene,x,y,dx,dy){const q=old(scene,x,y,dx,dy);if(scene==="paris")window.__freshAtlasPosition=q;return q;};window.__freshMotionInstalled=true;}window.__freshAtlasPosition=null;});
   const saved=await read();if(Math.hypot(saved.x-target.x,saved.y-target.y)<1.5)return;
   await page.locator("#stageDestinations").click();await opt(name).click();await page.waitForFunction(t=>window.__freshAtlasPosition&&Math.hypot(window.__freshAtlasPosition.x-t.x,window.__freshAtlasPosition.y-t.y)<1.5,target,{timeout:35000});await page.waitForTimeout(100);
  }
  async function mapTo(id){await walkAtlas(id);await use();await opt("Entrar directamente al lugar").click();if(id==="elysee"&&!(await read()).access.elysee){await opt("Solicitar acceso mediante Carisma + Etiqueta").click();}await arrive("venue",id);}
  async function role(r,hint){
   const g=await read(),a=await page.evaluate(({venue,r})=>{const room=window.VTM_URBAN_LAYOUT?.rooms?.["venue:"+venue];return (r==="exit"?room?.exitApproach:room?.anchors?.[r])||({workfield:{x:130,y:143},npc:{x:240,y:104},exit:{x:240,y:270}}[r]);},{venue:g.venue,r});
   assert(a);await at(a.x,a.y,r==="npc"?"Hablar con Pierre Dupont|Consultar cuándo regresa Pierre Dupont":hint);await use();if(r==="npc"&&await opt("Esperar hasta su llegada").count())await opt("Esperar hasta su llegada").click();
  }
  async function exitVenue(){await role("exit","Regresar a las calles");await arrive("paris");}
  async function backHome(){await walkAtlas("residencia");await use();await arrive("house");}
  async function source(){await role("workfield","Investigar el encargo|Examinar archivos");await opt("Investigar el caso Pierre Dupont").click();assert(await page.locator(".noir-roll-choice").first().isVisible());}
  async function resultCard(outcome){const c=page.locator("#noirRollResult");assert.equal(await c.getAttribute("data-outcome"),outcome);assert(await c.locator(".noir-roll-die").count()>0);assert.match(await c.locator(".noir-roll-stats").innerText(),/Éxitos netos.*Dificultad/s);assert(await page.locator("#noirRollOriginal #dialogText").count());}
  await random(.99);await domitor();await opt("Solicitar un nuevo encargo").click();await opt("Aceptar con respeto").click();await checkpoint("first-quest");
  await outside();await mapTo("policia");await page.locator("#journalBtn").click();await page.locator("#nbTab-archive").click();
  // Observation only; do not take the shortcut from spawn. Future fix should retain read access but disable execution.
  const sourceButtonVisible=await page.locator("#journalDetail button").filter({hasText:"Consultar la fuente de este lugar"}).count()>0;assert.equal(sourceButtonVisible,false);assert.match(await page.locator("#journalDetail").innerText(),/Acercate al punto de investigación/);trace.push({name:"journal-at-spawn",sourceButtonVisible});
  await page.locator("#journalClose").click();await random(0);await source();await opt("Examinar la fuente").click();await resultCard("partial");await page.screenshot({path:"roll-fresh-partial.png"});await opt("Guardar esta información").click();
  let g=await read();assert.deepEqual(g.arc.clues,["policia"]);assert.equal(g.arc.findings.policia.quality,"partial");await checkpoint("partial");
  await exitVenue();await backHome();await page.locator("#restNightBtn").click();await opt("Descansar y avanzar una noche").click();assert.equal((await read()).clock.night,2);
  await page.reload({waitUntil:"load"});await page.locator("#continueGame").click();await random(.99);await arrive("house");await outside();await mapTo("policia");await source();await opt("Volver a contrastar la referencia").click();await resultCard("success");await page.screenshot({path:"roll-fresh-retry.png"});await opt("Guardar esta información").click();
  g=await read();assert.deepEqual(g.arc.clues,["policia"]);assert.equal(g.arc.findings.policia.quality,"verified");await checkpoint("retry");
  await exitVenue();await mapTo("stjuly");await source();await opt("Consultar tus Contactos").click();await resultCard("success");await opt("Guardar esta información").click();
  g=await read();assert.equal(g.arc.findings.stjuly.quality,"verified");assert.equal(g.arc.clues.length,2);
  await exitVenue();await mapTo("hemeroteca");await role("npc","Hablar con Pierre Dupont");await opt("Confrontar a Dupont sobre sus documentos").click();await opt("Negociar con Pierre Dupont").click();await opt("Regresar con los resultados").click();assert((await read()).readyReport);await checkpoint("confront");
  await exitVenue();await backHome();await domitor();await opt("Informar del encargo concluido").click();await opt("Informar con honestidad").click();
  g=await read();assert.equal(g.questIndex,1);assert.equal(g.story.xp,2);assert.equal(g.story.totalXp,2);assert.equal(g.activeQuest,null);assert(!g.embraced);assert.equal(g.mechanics.blood,0);await checkpoint("report");
  await page.locator("#dialogClose").click();await page.reload({waitUntil:"load"});await page.locator("#continueGame").click();assert.equal((await read()).questIndex,1);assert.equal((await read()).story.xp,2);
  await page.screenshot({path:"rework-fresh-prologue-report.png"});
  await outside();await mapTo("passy");await role("workfield","Examinar archivos|Investigar el encargo");await opt("Investigar el asesinato de Elizabeth Parker").click();await opt("Aceptar el encargo del Sheriff").click();await opt("Comenzar la investigación").click();
  g=await read();assert.equal(g.elizabeth.status,"active");assert(!g.embraced);assert.equal(g.questIndex,1);await checkpoint("case02-as-ghoul");await page.locator("#dialogClose").click();
  // Continue standard assignments using actual navigation/interaction; no injected character, time or points.
  await exitVenue();await backHome();
  for(const [quest,place,xp] of [["club","stjuly",3],["audiencia","elysee",4],["pasadizos","tuneles",5]]){
   await domitor();await opt("Solicitar un nuevo encargo").click();await opt("Aceptar con respeto").click();assert.equal((await read()).activeQuest,quest);
   await outside();await mapTo(place);await role("workfield","Investigar el encargo|Examinar archivos");await opt("Investigar el encargo de tu Domitor").click();await random(.99);assert(await page.locator(".noir-roll-choice").first().isVisible());await opt("Proceder").click();await resultCard("success");await opt("Volver a informar").click();
   const before=await read();assert.equal(before.story.xp,xp-1);assert.equal(before.readyReport.id,quest);await exitVenue();await backHome();await domitor();await opt("Informar del encargo concluido").click();assert.match(await page.locator("#dialogText").innerText(),/Aprendizaje|PX/);await opt("Informar con honestidad").click();
   const after=await read();assert.equal(after.story.xp,xp);assert.equal(after.story.totalXp,xp);assert.equal(after.activeQuest,null);assert.equal(after.readyReport,null);await checkpoint("report-"+quest);await page.locator("#dialogClose").click();
  }
  await page.reload({waitUntil:"load"});await page.locator("#continueGame").click();await random(.99);g=await read();assert.equal(g.story.xp,5);assert.equal(g.embraced,false);assert.ok(g.appreciation>=100);
  await domitor();await opt("Solicitar el Abrazo").click();await opt("Rechazo por ahora").click();assert.equal((await read()).story.xp,5);assert.equal((await read()).embraced,false);await domitor();await opt("Solicitar el Abrazo").click();await opt("Acepto el Abrazo y sus consecuencias").click();
  await opt("Añadir 1 · Auspex").click();await opt("Añadir 1 · Celeridad").click();await opt("Añadir 1 · Presencia").click();await opt("Confirmar Disciplinas y continuar").click();g=await read();assert.equal(g.embraced,true);assert.equal(g.story.xp,5);assert.equal(g.character.disciplines.Auspex,1);
  await page.locator("#characterBtn").click();await page.locator("#sheetDetail button").filter({hasText:"Mejorar rasgos con experiencia"}).click();await opt("Mejorar Disciplina").click();await opt("Auspex 1 → 2").click();await opt("Comenzar sesión de aprendizaje").click();g=await read();assert.equal(g.story.disciplineTraining.status,"pending");assert.equal(g.story.xp,0);assert.equal(g.story.totalXp,5);assert.equal(g.character.disciplines.Auspex,1);assert.equal(g.mechanics.blood,9);assert.equal(await opt("Consolidar el círculo").isDisabled(),true);assert.equal(await page.locator("#noirRumbo").getAttribute("data-phase"),"aprendizaje");
  await page.locator("#dialogClose").click();await page.reload();await page.locator("#continueGame").click();await page.locator("#restNightBtn").click();await opt("Descansar y avanzar una noche").click();await page.locator("#journalBtn").click();await page.locator("#nbTab-archive").click();await page.locator("#journalDetail button").filter({hasText:"Consultar aprendizaje pendiente"}).click();await opt("Consolidar el círculo").click();g=await read();assert.equal(g.character.disciplines.Auspex,2);assert.equal(g.story.xp,0);assert.equal(g.story.totalXp,5);await page.screenshot({path:"rework-fresh-learning-rank2.png"});await checkpoint("rank2-fresh");await page.locator("#dialogClose").click();await page.reload();await page.locator("#continueGame").click();g=await read();assert.equal(g.character.disciplines.Auspex,2);assert.equal(g.story.xp,0);
  assert.deepEqual(errors,[]);fs.writeFileSync("fresh-prologue-trace.json",JSON.stringify({trace,errors},null,2));console.log("OK fresh creator→actual travel→partial/retry→report→5 XP→Abrazo→rank2, no fixture injection");
 }catch(err){fs.writeFileSync("fresh-prologue-trace.json",JSON.stringify({trace,errors,error:String(err)},null,2));throw err;}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
