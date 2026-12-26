"use strict";
/* C09 three-night prologue: partial source, retries, contacts, scheduled negotiation and report. */
const {chromium}=require("playwright"),fs=require("node:fs"),assert=require("node:assert/strict");
(async()=>{
 const browser=await chromium.launch({headless:true}),errors=[],key="cronicas-paris-ghoul-v1";
 try{
 const page=await browser.newPage({viewport:{width:1280,height:900},reducedMotion:"reduce"});page.on("pageerror",e=>errors.push(String(e)));await page.goto("http://127.0.0.1:4173/",{waitUntil:"load"});
 await page.evaluate(key=>{const d=window.VTM_DATA,attr=Object.fromEntries(Object.values(d.attributes).flat().map(n=>[n,3])),skills=Object.fromEntries(Object.values(d.abilities).flat().map(n=>[n,2])),backgrounds=Object.fromEntries(d.backgrounds.map(n=>[n,0]));backgrounds.Contactos=2;
 const character={name:"QA tres noches",concept:"Investigador",nature:"Superviviente",demeanor:"Protector",clan:"Toreador",attr,skills,backgrounds,virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:6,willpower:3,disciplines:{},appearance:window.VTM_APPEARANCE.normalize()};
 localStorage.setItem(key,JSON.stringify({version:1,character,scene:"venue",venue:"policia",x:130,y:135,appreciation:20,activeQuest:"archivos",readyReport:null,questIndex:0,history:[],embraced:false,hasSpoken:true,disciplineSpent:0,observed:{},arc:{clues:[],findings:{},outcome:null,visited:[]},relations:{dupont:0},exposure:0,cityPos:{x:46,y:267},district:null,districtVisited:[],districtNotes:{},venueReturn:null,sidevenue:null,sideReturn:null,localPlaces:{},localClues:[],localCases:{},contactMemory:{},contactIntroductions:{},contactLeads:[],flags:{},npcRelations:{},npcFlags:{},knownNpcs:[],access:{},sideQuests:{},factions:{camarilla:0,brujah:0,nosferatu:0,tremere:0},clock:{night:1,minutes:1230},mechanics:{health:7,blood:3,will:3},story:{xp:0,totalXp:0}}));},key);
 await page.addInitScript(k=>{const pending=sessionStorage.getItem("__prologueQa");if(pending){localStorage.setItem(k,pending);sessionStorage.removeItem("__prologueQa");}},key);
 const read=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key),reload=async()=>{await page.reload({waitUntil:"load"});await page.locator("#continueGame").click();await page.evaluate(()=>Math.random=()=>.99);};
 const opt=t=>page.locator("#dialogOptions button").filter({hasText:t}),interact=async()=>{await page.locator("#world").focus();await page.keyboard.press("e");};
 async function position(venue,clock=null,role=venue==="hemeroteca"?"npc":"workfield"){
  await page.evaluate(({key,venue,clock,role})=>{
   const g=JSON.parse(localStorage.getItem(key));if(venue==="house"){g.scene="house";g.venue=null;g.x=240;g.y=155;}else{
    g.scene="venue";g.venue=venue;
    const P=window.VTM_PHYSICS,N=window.VTM_NPCS,room=window.VTM_URBAN_LAYOUT?.rooms?.["venue:"+venue];
    const anchor=room?.anchors?.[role]||(role==="exit"?room?.door:null)||{workfield:{x:130,y:143},npc:{x:240,y:104},exit:{x:240,y:270}}[role];
    if(!anchor)throw Error("No anchor "+venue+" "+role);
    const points=[anchor];for(const radius of [12,18,22,26,30])for(let i=0;i<16;i++)points.push({x:anchor.x+radius*Math.cos(i*Math.PI/8),y:anchor.y+radius*Math.sin(i*Math.PI/8)});
    const scene=P.sceneFor(g),point=points.find(p=>P.canStand(scene,p.x,p.y)&&N.nearby({...g,x:p.x,y:p.y})?.role===role);
    if(!point)throw Error("No physical point "+venue+" "+role);g.x=point.x;g.y=point.y;
   }if(clock!==null)g.clock.minutes=clock;sessionStorage.setItem("__prologueQa",JSON.stringify(g));
  },{key,venue,clock,role});await reload();
  if(venue!=="house")assert.equal(await page.evaluate(k=>window.VTM_NPCS.nearby(JSON.parse(localStorage.getItem(k)))?.role,key),role);
 }
 async function source(){await interact();await opt("Investigar el caso Pierre Dupont").click();}
 await reload();await position("policia",null,"exit");await page.locator("#journalBtn").click();await page.locator("#nbTab-archive").click();
 assert.equal(await page.locator("#journalDetail button").filter({hasText:"Consultar la fuente de este lugar"}).count(),0);assert.match(await page.locator("#journalDetail").innerText(),/Acercate al punto de investigación/);await page.locator("#journalClose").click();
 await position("policia");await page.evaluate(()=>Math.random=()=>0);const initial=await read();await source();await opt("Examinar la fuente").click();await opt("Guardar esta información").click();
 const partial=await read();assert.deepEqual(partial.arc.clues,["policia"]);assert.equal(partial.arc.findings.policia.quality,"partial");assert.equal(partial.arc.findings.policia.night,1);assert.equal(partial.clock.minutes,initial.clock.minutes+12);assert.equal(partial.story.xp,initial.story.xp);assert.equal(partial.exposure,initial.exposure+9);
 await reload();await source();assert.match(await page.locator("#dialogText").innerText(),/Ya consultaste esta fuente esta noche/);await page.locator("#dialogClose").click();
 await position("house");await page.locator("#restNightBtn").click();await opt("Descansar y avanzar una noche").click();assert.equal((await read()).clock.night,2);
 await position("policia");const beforeRetry=await read();await source();await opt("Volver a contrastar la referencia").click();await opt("Guardar esta información").click();
 const verified=await read();assert.deepEqual(verified.arc.clues,["policia"]);assert.equal(verified.arc.findings.policia.quality,"verified");assert.equal(verified.arc.findings.policia.night,2);assert.equal(verified.clock.minutes,beforeRetry.clock.minutes+15);assert.equal(verified.story.xp,initial.story.xp);
 await position("stjuly");const beforeContacts=await read();await source();await opt("Consultar tus Contactos").click();await opt("Guardar esta información").click();
 const two=await read();assert.deepEqual(two.arc.clues,["policia","stjuly"]);assert.equal(two.arc.findings.stjuly.quality,"verified");assert.equal(two.clock.minutes,beforeContacts.clock.minutes+15);assert.equal(two.story.xp,initial.story.xp);
 // Independent time fixture at 03:00, preserve actual clues; wait via game, not direct mutation of night.
 await position("hemeroteca",180,"exit");await page.locator("#journalBtn").click();await page.locator("#nbTab-archive").click();assert.equal(await page.locator("#journalDetail button").filter({hasText:"Hablar con Dupont o consultar su horario"}).count(),0);assert.match(await page.locator("#journalDetail").innerText(),/horario 19:00–02:00/);assert.match(await page.locator("#journalDetail").innerText(),/Acercate a Pierre Dupont/);await page.locator("#journalClose").click();
 await position("hemeroteca",180,"npc");await page.locator("#journalBtn").click();await page.locator("#nbTab-archive").click();await page.locator("#journalDetail button").filter({hasText:"Hablar con Dupont o consultar su horario"}).click();
 await page.locator("#dialogTitle").filter({hasText:"Pierre Dupont no está presente"}).waitFor();await opt("Esperar al periodista").click();await opt("Confrontar a Dupont sobre sus documentos").click();
 const negotiatedBefore=await read();assert.equal(negotiatedBefore.clock.night,3);assert.equal(negotiatedBefore.clock.minutes,1140);assert.match(await opt("Negociar con Pierre Dupont").innerText(),/dif\. 6/);
 await opt("Negociar con Pierre Dupont").click();await page.locator("#dialogTitle").filter({hasText:"El destino de las pruebas"}).waitFor();const outcome=await read();assert.equal(outcome.arc.outcome.success,true);assert.equal(outcome.arc.outcome.approach,"persuade");assert.equal(outcome.readyReport.difficulty,6);assert.equal(outcome.clock.minutes,negotiatedBefore.clock.minutes+20);assert.equal(outcome.embraced,false);
 await opt("Regresar con los resultados").click();await position("house");await interact();await opt("Informar del encargo concluido").click();await opt("Informar con honestidad").click();
 const report=await read();assert.equal(report.questIndex,1);assert.equal(report.activeQuest,null);assert.equal(report.readyReport,null);assert.equal(report.embraced,false);assert.equal(report.story.lastMentorReport.choice,"honest");assert.ok(report.appreciation===outcome.appreciation+34);
 await page.screenshot({path:"rework-prologue-report.png"});await page.locator("#dialogClose").click();await reload();assert.equal((await read()).questIndex,1);assert.deepEqual(errors,[]);
 fs.writeFileSync("browser-prologue-nights-probe.json",JSON.stringify({partial:true,retryNoDuplicate:true,contacts:true,scheduledThirdNight:true,negotiationDifficulty:6,report:true,notEmbraced:true},null,2));console.log("OK: prólogo tres noches, pista parcial recuperable, Contactos, horario y resolución sin forzar Abrazo");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
