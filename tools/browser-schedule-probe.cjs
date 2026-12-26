"use strict";
/* Gate retry by night and scheduled contact: actual menus, deterministic isolated fixtures. */
const {chromium}=require("playwright"),fs=require("node:fs"),assert=require("node:assert/strict");
(async()=>{
 const browser=await chromium.launch({headless:true}),errors=[],key="cronicas-paris-ghoul-v1";
 try{
 const page=await browser.newPage({viewport:{width:1280,height:900},reducedMotion:"reduce"});page.on("pageerror",e=>errors.push(String(e)));
 await page.goto("http://127.0.0.1:4173/",{waitUntil:"load"});
 await page.evaluate(key=>{const d=window.VTM_DATA,attr=Object.fromEntries(Object.values(d.attributes).flat().map(n=>[n,2])),skills=Object.fromEntries(Object.values(d.abilities).flat().map(n=>[n,1])),backgrounds=Object.fromEntries(d.backgrounds.map(n=>[n,0])),loc=d.locations.find(x=>x.id==="elysee");
  const x=(loc.x+loc.w/2)/2.1,y=(loc.y+loc.h/2)/2;
  const character={name:"QA horarios",concept:"Investigador",nature:"Superviviente",demeanor:"Protector",clan:"Toreador",attr,skills,backgrounds,virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:6,willpower:3,disciplines:{},appearance:window.VTM_APPEARANCE.normalize()};
  localStorage.setItem(key,JSON.stringify({version:1,character,scene:"paris",x,y,appreciation:0,activeQuest:null,readyReport:null,questIndex:0,history:[],embraced:false,hasSpoken:true,disciplineSpent:0,observed:{},arc:{clues:[],outcome:null,visited:[]},relations:{dupont:0},exposure:0,cityPos:{x,y},venue:null,district:null,districtVisited:[],districtNotes:{},venueReturn:null,sidevenue:null,sideReturn:null,localPlaces:{},localClues:[],localCases:{},contactMemory:{},contactIntroductions:{},contactLeads:[],flags:{},npcRelations:{},npcFlags:{},knownNpcs:[],access:{},sideQuests:{},factions:{camarilla:0,brujah:0,nosferatu:0,tremere:0},clock:{night:1,minutes:1250}}));},key);
 await page.addInitScript(k=>{const pending=sessionStorage.getItem("__scheduleQa");if(pending){localStorage.setItem(k,pending);sessionStorage.removeItem("__scheduleQa");}},key);
 const read=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key),reload=async()=>{await page.reload({waitUntil:"load"});await page.locator("#continueGame").click();};
 const menu=t=>page.locator("#dialogOptions button").filter({hasText:t}),interact=async()=>{await page.locator("#world").focus();await page.keyboard.press("e");};
 async function position(scene){await page.evaluate(({key,scene})=>{const g=JSON.parse(localStorage.getItem(key));g.scene=scene;
  if(scene==="house"){g.x=240;g.y=155;g.venue=null;g.district=null;}
  else if(scene==="paris"){const l=window.VTM_DATA.locations.find(x=>x.id==="elysee");g.x=(l.x+l.w/2)/2.1;g.y=(l.y+l.h/2)/2;g.cityPos={x:g.x,y:g.y};g.venue=null;g.district=null;}
  else {g.venue="elysee";const a=VTM_URBAN_LAYOUT.rooms["venue:elysee"].anchors.npc;g.x=a.x;g.y=a.y+22;g.clock={night:g.clock.night,minutes:1080};} // independent schedule fixture time, same saved character
  sessionStorage.setItem("__scheduleQa",JSON.stringify(g));
 },{key,scene});await reload();}
 const gate=async()=>{await interact();await menu("Entrar directamente al lugar").click();await page.locator("#dialogTitle").filter({hasText:"Las puertas del Elíseo"}).waitFor();};
 await reload();await page.evaluate(()=>Math.random=()=>0);const first=await read();await gate();await menu("Solicitar acceso mediante Carisma + Etiqueta").click();
 await page.locator("#dialogTitle").filter({hasText:"Acceso denegado"}).waitFor();const denied=await read();assert.equal(denied.npcFlags.elyseeAttemptNight,first.clock.night);assert.equal(denied.clock.minutes,first.clock.minutes+8);assert.notEqual(denied.access.elysee,true);
 await menu("Retirarte").click();await reload();await gate();assert.equal(await menu("ya intentada esta noche").isDisabled(),true);await page.locator("#dialogClose").click();
 await position("house");await page.locator("#restNightBtn").click();await menu("Descansar y avanzar una noche").click();const next=await read();assert.equal(next.clock.night,first.clock.night+1);assert.notEqual(next.access.elysee,true);
 await position("paris");await page.evaluate(()=>Math.random=()=>.99);await gate();assert.equal(await menu("Solicitar acceso mediante Carisma + Etiqueta").isEnabled(),true);await menu("Solicitar acceso mediante Carisma + Etiqueta").click();const accepted=await read();assert.equal(accepted.access.elysee,true);assert.equal(accepted.scene,"venue");assert.equal(accepted.venue,"elysee");
 await position("venue");await interact();await page.locator("#dialogTitle").filter({hasText:"Ahora no está Guardiana del Elíseo"}).waitFor();
 const beforeWait=await read();await menu("Esperar hasta su llegada").click();await page.locator("#dialogTitle").filter({hasText:"Guardiana del Elíseo"}).waitFor();
 const after=await read();assert.equal(after.clock.night,beforeWait.clock.night);assert.equal(after.clock.minutes,1200);assert.equal(after.access.elysee,true);assert.deepEqual(errors,[]);
 await page.screenshot({path:"rework-guardiana-schedule.png"});fs.writeFileSync("browser-schedule-probe.json",JSON.stringify({denialNight:denied.clock.night,retryNight:accepted.clock.night,accepted:true,scheduleWait:after.clock.minutes-beforeWait.clock.minutes,persisted:true},null,2));console.log("OK: negativa Elíseo persiste, reintento otra noche y espera de Guardiana sin adelantar noche");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
