"use strict";
/* Political witness arc through real menus, two payment decisions and next-night epilogue. */
const {chromium}=require("playwright"),fs=require("node:fs"),assert=require("node:assert/strict");
(async()=>{
 const browser=await chromium.launch({headless:true}),errors=[],results=[],key="cronicas-paris-ghoul-v1";
 try{
 for(const mode of ["credit","debt"]){
  const context=await browser.newContext({viewport:{width:1280,height:900},reducedMotion:"reduce"});
  try{
   const page=await context.newPage();page.on("pageerror",e=>errors.push(String(e)));await page.goto("http://127.0.0.1:4173/",{waitUntil:"load"});
   await page.evaluate(({key,mode})=>{const d=window.VTM_DATA,attr=Object.fromEntries(Object.values(d.attributes).flat().map(n=>[n,3])),skills=Object.fromEntries(Object.values(d.abilities).flat().map(n=>[n,2])),backgrounds=Object.fromEntries(d.backgrounds.map(n=>[n,0]));
   const character={name:"QA Lucien "+mode,concept:"Investigador",nature:"Superviviente",demeanor:"Protector",clan:"Brujah",attr,skills,backgrounds,virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:6,willpower:5,disciplines:{Presencia:1,Celeridad:1,Potencia:1},appearance:window.VTM_APPEARANCE.normalize()};
   localStorage.setItem(key,JSON.stringify({version:1,character,scene:"venue",venue:"bastilla",x:VTM_URBAN_LAYOUT.rooms["venue:bastilla"].npc.x,y:VTM_URBAN_LAYOUT.rooms["venue:bastilla"].npc.y+22,appreciation:30,activeQuest:null,readyReport:null,questIndex:0,history:[],embraced:true,hasSpoken:true,disciplineSpent:3,observed:{},arc:{clues:[],outcome:null,visited:[]},relations:{dupont:0},exposure:0,cityPos:{x:46,y:267},district:null,districtVisited:[],districtNotes:{},venueReturn:null,sidevenue:null,sideReturn:null,localPlaces:{},localClues:[],localCases:{},contactMemory:{},contactIntroductions:{},contactLeads:[],flags:{},npcRelations:{lucien:1},npcFlags:{},knownNpcs:[],access:{},sideQuests:{},factions:{camarilla:0,brujah:0,nosferatu:0,tremere:0},clock:{night:1,minutes:1230},mechanics:{health:7,blood:5,will:5},story:{xp:10,totalXp:10},cityConsequences:{repression:{cells:{saintdenis:{points:3,stage:"warning"}}}}}));},{key,mode});
   await page.addInitScript(k=>{const p=sessionStorage.getItem("__lucienQa");if(p){localStorage.setItem(k,p);sessionStorage.removeItem("__lucienQa");}},key);
   const read=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key),reload=async()=>{await page.reload({waitUntil:"load"});await page.locator("#continueGame").click();await page.evaluate(()=>Math.random=()=>.99);};
   const option=t=>page.locator("#dialogOptions button").filter({hasText:t}),interact=async()=>{await page.locator("#world").focus();await page.keyboard.press("e");};
   async function position(venue){await page.evaluate(({key,venue})=>{const g=JSON.parse(localStorage.getItem(key));if(venue==="house"){g.scene="house";g.venue=null;g.x=240;g.y=155;}else{g.scene="venue";g.venue=venue;const a=VTM_URBAN_LAYOUT.rooms?.["venue:"+venue]?.anchors?.[venue==="bastilla"?"npc":"workfield"];g.x=a?.x??(venue==="bastilla"?240:130);g.y=a?(a.y+(venue==="bastilla"?22:0)):(venue==="bastilla"?145:135);}sessionStorage.setItem("__lucienQa",JSON.stringify(g));},{key,venue});await reload();}
   async function lucien(){await interact();await option("Negociar favores, deudas y servicios políticos").click();}
   await reload();const initial=await read();await lucien();
   if(mode==="debt"){
    await option("Pedir protección, información o mediación").click();await option("Solicitar protección temporal · contraer una deuda").click();
    assert.ok((await read()).politics.debts.some(d=>d.npc==="lucien"&&d.status==="open"));await option("Continuar la conversación").click();
   }
   await option("Ofrecer un servicio a cambio de un favor").click();await option("Empezar la investigación").click();
   const active=await read();assert.equal(active.politics.errands.lucien.status,"active");
   await position("saintdenis");await interact();await option("Servicio político: Testigos sin intimidación").click();
   const ordinary=option("Escuchar relatos y contrastar discrepancias");assert.equal(await ordinary.isEnabled(),true);await ordinary.click();
   await page.locator("#dialogTitle").filter({hasText:"Pruebas recuperadas"}).waitFor();const prepared=await read();assert.equal(prepared.politics.errands.lucien.status,"ready");assert.equal(prepared.mechanics.blood,initial.mechanics.blood);await option("Continuar").click();
   await position("bastilla");await lucien();await option(mode==="credit"?"Entregar el servicio y cobrar un favor":"Entregar el servicio para saldar tu deuda").click();
   await page.locator("#dialogTitle").filter({hasText:"Obligación cumplida"}).waitFor();const reported=await read();assert.equal(reported.politics.errands.lucien.status,"done");assert.equal(reported.politics.credits.lucien,mode==="credit"?1:0);if(mode==="debt")assert.ok(reported.politics.debts.some(d=>d.npc==="lucien"&&d.status==="paid"));
   assert.equal(reported.story.xp,initial.story.xp);assert.equal(reported.politics.errands.lucien.followup.status,"awaiting");
   await page.locator("#dialogClose").click();await position("saintdenis");await interact();assert.equal(await option("Los testigos de Saint-Denis · escuchar consecuencias").count(),0);await page.locator("#dialogClose").click();
   await position("house");await page.locator("#restNightBtn").click();await option("Descansar y avanzar una noche").click();assert.equal((await read()).clock.night,2);
   await position("saintdenis");await interact();await option("Los testigos de Saint-Denis · escuchar consecuencias").click();
   const before=await read();await option("Escuchar cómo quedó el barrio").click();await page.locator("#dialogTitle").filter({hasText:"La ciudad recuerda"}).waitFor();const after=await read();
   assert.equal(after.politics.errands.lucien.followup.status,"reconciled");assert.equal(after.politics.credits.lucien,reported.politics.credits.lucien);assert.equal(after.story.xp,reported.story.xp);assert.equal(after.npcRelations.lucien,Math.min(3,before.npcRelations.lucien+1));assert.equal(after.cityConsequences.repression.sources["community:saintdenis:lucien-followup"],true);
   await page.screenshot({path:"rework-lucien-"+mode+".png"});await option("Continuar").click();await reload();await interact();assert.equal(await option("Los testigos de Saint-Denis · escuchar consecuencias").count(),0,"No repeated epilogue after reload");
   const physicalContext=mode==="credit"?await require("./browser-political-witness-context-check.cjs")(browser,key,errors,active,reported):null;results.push({mode,credit:after.politics.credits.lucien,followup:"reconciled",night:after.clock.night,oneTime:true,...(physicalContext?{physicalContext}:{})});console.log("LUCIEN ARC OK "+mode);
  }finally{await context.close();}
 }
 assert.deepEqual(errors,[]);fs.writeFileSync("browser-lucien-arc-probe.json",JSON.stringify(results,null,2));console.log("LUCIEN ARC "+JSON.stringify(results));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
