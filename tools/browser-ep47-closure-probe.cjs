"use strict";
/* EP/47 closure is a sequel to an existing ruling, not a second conviction/reward. */
const {chromium}=require("playwright"),fs=require("node:fs"),assert=require("node:assert/strict");
(async()=>{
 const browser=await chromium.launch({headless:true}),errors=[],results=[],key="cronicas-paris-ghoul-v1";
 try{
 for(const mode of ["formal","archive"]){
  const context=await browser.newContext({viewport:{width:1280,height:900},reducedMotion:"reduce"});
  try{
   const page=await context.newPage();page.on("pageerror",e=>errors.push(String(e)));await page.goto("http://127.0.0.1:4173/",{waitUntil:"load"});
   await page.evaluate(({key,mode})=>{const d=window.VTM_DATA,attr=Object.fromEntries(Object.values(d.attributes).flat().map(n=>[n,3])),skills=Object.fromEntries(Object.values(d.abilities).flat().map(n=>[n,2])),backgrounds=Object.fromEntries(d.backgrounds.map(n=>[n,0]));
    const character={name:"QA EP47 "+mode,concept:"Investigador",nature:"Superviviente",demeanor:"Protector",clan:"Toreador",attr,skills,backgrounds,virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:7,willpower:5,disciplines:{},appearance:window.VTM_APPEARANCE.normalize()};
    localStorage.setItem(key,JSON.stringify({version:1,character,scene:"venue",venue:"policia",x:VTM_URBAN_LAYOUT.rooms["venue:policia"].anchors.workfield.x,y:VTM_URBAN_LAYOUT.rooms["venue:policia"].anchors.workfield.y,appreciation:30,activeQuest:null,readyReport:null,questIndex:1,history:[],embraced:false,hasSpoken:true,disciplineSpent:0,observed:{},arc:{clues:[],outcome:null,visited:[]},relations:{dupont:0},exposure:20,cityPos:{x:46,y:267},district:null,districtVisited:[],districtNotes:{},venueReturn:null,sidevenue:null,sideReturn:null,localPlaces:{},localClues:[],localCases:{},contactMemory:{},contactIntroductions:{},contactLeads:[],flags:{},npcRelations:{john:0},npcFlags:{},knownNpcs:[],access:{elysee:true},sideQuests:{},factions:{camarilla:0,brujah:0,nosferatu:0,tremere:0},clock:{night:1,minutes:1380},mechanics:{health:7,blood:0,will:5},story:{xp:8,totalXp:12},elizabeth:{status:"reported",evidence:["john","apartment","mathieu","garage"],alert:2,outcome:"sheriff",history:[]},parkerPolitics:{processed:true,verdict:mode==="formal"?"inquiry":"strong",flags:{prefectura:true},followups:{prefectura:{done:true,night:1}},pressure:10},court:{prestige:3}}));},{key,mode});
   await page.addInitScript(k=>{const p=sessionStorage.getItem("__epQa");if(p){localStorage.setItem(k,p);sessionStorage.removeItem("__epQa");}},key);
   const read=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key),reload=async()=>{await page.reload({waitUntil:"load"});await page.locator("#continueGame").click();await page.evaluate(()=>Math.random=()=>.99);};
   const opt=t=>page.locator("#dialogOptions button").filter({hasText:t}),interact=async()=>{await page.locator("#world").focus();await page.keyboard.press("e");};
   async function position(venue){await page.evaluate(({key,venue})=>{const g=JSON.parse(localStorage.getItem(key));if(venue==="house"){g.scene="house";g.venue=null;g.x=240;g.y=155;}else{g.scene="venue";g.venue=venue;const a=VTM_URBAN_LAYOUT.rooms["venue:"+venue]?.anchors.npc;g.x=a?.x??240;g.y=a?a.y+22:145;}sessionStorage.setItem("__epQa",JSON.stringify(g));},{key,venue});await reload();}
   async function rest(){await position("house");await page.locator("#restNightBtn").click();await opt("Descansar y avanzar una noche").click();}
   await reload();const initial=await read();await page.locator("#actionsBtn").click();await opt("Expediente Elizabeth Parker").click();await opt("EP/47 · Lo que queda del expediente").click();await opt("Preservar la cadena documental").click();
   const route=await read();assert.equal(route.parkerPolitics.closure.stage,"john");assert.equal(route.parkerPolitics.closure.dueNight,2);await page.locator("#dialogClose").click();
   await rest();await position("saintdenis");await interact();if(await opt("Esperar hasta su llegada").count())await opt("Esperar hasta su llegada").click();
   await opt("Hablar del cierre del expediente EP/47").click();await opt("Explicar los límites de las pruebas").click();
   const john=await read();assert.equal(john.parkerPolitics.closure.stage,"court");assert.equal(john.parkerPolitics.closure.dueNight,3);assert.equal(john.npcRelations.john,1);await page.locator("#dialogClose").click();
   await rest();
   if(mode==="formal"){await position("elysee");await interact();if(await opt("Esperar hasta su llegada").count())await opt("Esperar hasta su llegada").click();await opt("Hablar del cierre del expediente EP/47").click();await opt("Comunicar el cierre limitado").click();}
   else{await page.locator("#journalBtn").click();await page.locator("#nbTab-archive").click();await page.locator("#journalDetail button").filter({hasText:"Retomar cierre del expediente EP/47"}).click();await opt("Conservar el registro sin otra presentación").click();}
   const after=await read();assert.equal(after.parkerPolitics.closure.stage,"done");assert.equal(after.parkerPolitics.closure.outcome,mode==="formal"?"formal":"archive");assert.equal(after.parkerPolitics.verdict,initial.parkerPolitics.verdict);assert.equal(after.elizabeth.status,"reported");assert.deepEqual(after.elizabeth.evidence,initial.elizabeth.evidence);assert.equal(after.story.xp,initial.story.xp);assert.equal(after.story.totalXp,initial.story.totalXp);assert.equal(after.court.prestige,initial.court.prestige+(mode==="formal"?1:0));
   await page.screenshot({path:"rework-ep47-closure-"+mode+".png"});await page.locator("#dialogClose").click();await reload();await page.locator("#journalBtn").click();await page.locator("#nbTab-archive").click();assert.match(await page.locator("#journalDetail").innerText(),/Cierre EP\/47 registrado/);assert.equal(await page.locator("#journalDetail button").filter({hasText:"Retomar cierre del expediente EP/47"}).count(),0);
   results.push({mode,outcome:after.parkerPolitics.closure.outcome,verdict:after.parkerPolitics.verdict,unchangedEvidence:true,unchangedXp:true,night:after.clock.night});console.log("EP47 CLOSURE OK "+mode);
  }finally{await context.close();}
 }
 assert.deepEqual(errors,[]);fs.writeFileSync("browser-ep47-closure-probe.json",JSON.stringify(results,null,2));console.log("EP47 CLOSURE "+JSON.stringify(results));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
