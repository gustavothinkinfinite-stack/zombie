"use strict";
/* Private CI only: interiors transitions, five known NPC portraits, fallback. */
const {chromium}=require("playwright"),fs=require("node:fs"),assert=require("node:assert/strict");
(async()=>{
 const browser=await chromium.launch({headless:true}),key="cronicas-paris-ghoul-v1",url="http://127.0.0.1:4173/",checks=[],errors=[];
 try{
  const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:"reduce"});
  const page=await context.newPage();page.on("pageerror",e=>errors.push(String(e)));
  await page.addInitScript(()=>{const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage;window.__qaPaintedActors={};proto.drawImage=function(source,...rest){if(source?.src&&source.src.includes("/art-prototype/characters/")){const key=source.src.split("/").at(-1);window.__qaPaintedActors[key]=(window.__qaPaintedActors[key]||0)+1;}return draw.call(this,source,...rest);};});
  await page.goto(url,{waitUntil:"load"});
  if(!await page.evaluate(()=>!!window.VTM_NOIR_INTERIORS)){console.log("Interiors not present in this snapshot");return;}
  await page.evaluate(key=>{
   const d=window.VTM_DATA,attr=Object.fromEntries(Object.values(d.attributes).flat().map(n=>[n,2])),skills=Object.fromEntries(Object.values(d.abilities).flat().map(n=>[n,1])),backgrounds=Object.fromEntries(d.backgrounds.map(n=>[n,0]));
   const character={name:"QA interiores",concept:"Investigador",nature:"Superviviente",demeanor:"Protector",clan:"Toreador",
    attr,skills,backgrounds,virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:6,willpower:3,disciplines:{},appearance:window.VTM_APPEARANCE.normalize()};
   const game={version:1,character,scene:"house",x:240,y:155,appreciation:0,activeQuest:null,readyReport:null,questIndex:0,history:[],
    embraced:false,hasSpoken:false,disciplineSpent:0,observed:{},arc:{clues:[],outcome:null,visited:[]},relations:{dupont:0},exposure:10,
    cityPos:{x:46,y:267},venue:null,district:null,districtVisited:[],districtNotes:{},venueReturn:null,sidevenue:null,sideReturn:null,localPlaces:{},localClues:[],localCases:{},contactMemory:{},contactIntroductions:{},contactLeads:[],flags:{},npcRelations:{},npcFlags:{},knownNpcs:[],access:{},sideQuests:{},factions:{camarilla:0,brujah:0,nosferatu:0,tremere:0},clock:{night:1,minutes:1380}};
   localStorage.setItem(key,JSON.stringify(game));
  },key);
  await page.addInitScript(k=>{
   const pending=sessionStorage.getItem("__interior_qa_pending");
   if(pending){localStorage.setItem(k,pending);sessionStorage.removeItem("__interior_qa_pending");}
  },key);
  const read=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  const reload=async()=>{await page.reload({waitUntil:"load"});await page.locator("#continueGame").click();};
  async function position(p){await page.evaluate(({key,p})=>{
   const game=JSON.parse(localStorage.getItem(key));Object.assign(game,p);if(p.scene==="venue"&&p.venue==="stjuly"&&p.x===240&&p.y===145){const a=window.VTM_URBAN_LAYOUT.rooms["venue:stjuly"].anchors.npc;game.x=a.x;game.y=a.y+22;}
   if(p.scene==="venue"&&p.venue==="hemeroteca"&&p.x===240&&p.y===145){const a=window.VTM_URBAN_LAYOUT.rooms["venue:hemeroteca"].anchors.npc;game.x=a.x-22;game.y=a.y;}
   if(p.scene==="venue"&&p.venue==="bastilla"&&p.x===240&&p.y===145){const a=window.VTM_URBAN_LAYOUT.rooms["venue:bastilla"].anchors.npc;game.x=a.x;game.y=a.y+22;}
   if(p.scene==="venue"&&p.venue==="policia"&&p.x===240&&p.y===145){const a=window.VTM_URBAN_LAYOUT.rooms["venue:policia"].anchors.npc;game.x=a.x;game.y=a.y+24;}
   if(p.scene==="venue"&&p.venue==="elysee"&&p.x===240&&p.y===145){const a=window.VTM_URBAN_LAYOUT.rooms["venue:elysee"].anchors.npc;game.x=a.x;game.y=a.y+22;}
   if(p.mapLocation){const loc=window.VTM_DATA.locations.find(d=>d.id===p.mapLocation);game.x=(loc.x+loc.w/2)/2.1;game.y=(loc.y+loc.h/2)/2;game.cityPos={x:game.x,y:game.y};delete game.mapLocation;}
   sessionStorage.setItem("__interior_qa_pending",JSON.stringify(game));
  },{key,p});await reload();}
  const interact=async()=>{await page.evaluate(()=>document.activeElement?.blur());await page.keyboard.press("e");};
  async function plate(id){await page.waitForFunction(id=>window.VTM_NOIR_INTERIORS.status(id)==="ready"&&window.VTM_NOIR_INTERIORS.active(),id,{timeout:12000});}
  async function portrait(slug,name){await page.locator("#dialogTitle").filter({hasText:name}).waitFor();
   await page.waitForFunction(slug=>document.getElementById("npcPortrait").dataset.noirPortrait===slug,slug,{timeout:12000});
   const canvas=page.locator("#npcPortrait");assert.equal(await canvas.getAttribute("width"),"432");assert.equal(await canvas.getAttribute("height"),"528");
   await canvas.screenshot({path:"rework-portrait-"+slug+".png"});checks.push({portrait:slug,id:name,hires:true});
  }
  await reload();await plate("Toreador:house");if(await page.evaluate(()=>!!window.VTM_NOIR_CHARACTER_ART))await page.waitForFunction(()=>window.__qaPaintedActors["duvalier-seated.webp"]>0,null,{timeout:12000});await page.locator("#world").screenshot({path:"rework-interior-house.png"});
  await interact();await portrait("duvalier","Pierre Duvalier");
  await page.locator("#dialogOptions button").filter({hasText:"Preguntar por la corte"}).click();
  assert.equal(await page.locator("#portraitPanel").isVisible(),false,"Diálogo sin interlocutor no debe mostrar retrato anterior");
  await page.locator("#dialogClose").click();
  await position({scene:"house",x:44,y:233});await interact();await plate("Toreador:study");
  assert.equal((await read()).scene,"study");await page.locator("#world").screenshot({path:"rework-interior-study.png"});
  await interact();assert.equal((await read()).scene,"house");
  await position({scene:"house",x:436,y:233});await interact();await plate("Toreador:quarters");
  assert.equal((await read()).scene,"quarters");await page.locator("#world").screenshot({path:"rework-interior-quarters.png"});
  await interact();assert.equal((await read()).scene,"house");
  await position({scene:"paris",venue:null,district:null,mapLocation:"stjuly"});await interact();
  await page.locator("#dialogOptions button").filter({hasText:"Entrar directamente al lugar"}).click();
  await plate("venue:stjuly");assert.equal((await read()).venue,"stjuly");await page.locator("#world").screenshot({path:"rework-interior-stjuly.png"});
  checks.push({interiors:["house","study","quarters","stjuly"],actualTransitions:true});
  const portraits=[["stjuly","isabelle","Isabelle Dubois"],["passy","marcus","Marcus von Württemberg"],["hemeroteca","dupont","Pierre Dupont"],["bastilla","lucien","Lucien"]];
  if(await page.evaluate(()=>!!window.VTM_NOIR_PORTRAITS.known("ingrid")))portraits.push(["tuneles","ingrid","Ingrid"],["saintdenis","john","John Winthrop"],["elysee","guardiana","Guardiana del Elíseo"]);
  for(const [venue,slug,name] of portraits){
   const anchor=await page.evaluate(venue=>window.VTM_URBAN_LAYOUT?.rooms?.["venue:"+venue]?.anchors?.npc||{x:240,y:145},venue);await position({scene:"venue",venue,district:null,x:anchor.x,y:anchor.y,clock:{night:1,minutes:1380}});if(venue==="stjuly"&&await page.evaluate(()=>!!window.VTM_NOIR_CHARACTER_ART))await page.waitForFunction(()=>window.__qaPaintedActors["isabelle-standing.webp"]>0,null,{timeout:12000});if(venue==="hemeroteca")await page.waitForFunction(()=>window.__qaPaintedActors["dupont-standing.webp"]>0,null,{timeout:12000});await interact();await portrait(slug,name);await page.locator("#dialogClose").click();
  }
  const archivistaAnchor=await page.evaluate(()=>window.VTM_URBAN_LAYOUT?.rooms?.["venue:policia"]?.anchors?.npc||{x:240,y:145});await position({scene:"venue",venue:"policia",district:null,x:archivistaAnchor.x,y:archivistaAnchor.y,clock:{night:1,minutes:1380}});await interact();
  await page.locator("#dialogTitle").filter({hasText:"Encargado del archivo policial"}).waitFor();
  if(await page.evaluate(()=>window.VTM_NOIR_PORTRAITS.known("archivista")))await portrait("archivista","Encargado del archivo policial");
  else{const fallback=page.locator("#npcPortrait");assert.equal(await fallback.getAttribute("width"),"144");assert.equal(await fallback.getAttribute("data-noir-portrait"),null);}
  // New case interiors are unlocked only via the actual Elizabeth dossier
  // actions; use synthetic already-discovered evidence, not a fabricated reveal.
  if(await page.evaluate(()=>window.VTM_NOIR_INTERIORS.status("case-apartment")!=="unavailable")){
   await page.locator("#dialogClose").click();
   await position({scene:"paris",venue:null,district:null,mapLocation:"elysee",access:{elysee:true}});
   await interact();await page.locator("#dialogOptions button").filter({hasText:"Entrar directamente al lugar"}).click();
   await plate("venue:elysee");assert.equal((await read()).venue,"elysee");await page.locator("#world").screenshot({path:"rework-interior-elysee.png"});
   checks.push({interior:"venue:elysee",actualEntry:true,accessRequired:true});
   const portals=[["hemeroteca","case-apartment","Entrar al apartamento de Elizabeth",[]],
    ["saintdenis","case-garage","Entrar al garaje de Vasseur",["mathieu"]],
    ["bastilla","case-hideout","Entrar al refugio de Bapthiste",["apartment","mathieu","lucien","garage"]]];
   for(const [district,id,label,evidence] of portals){
    const seed={scene:"district",district,venue:null,x:240,y:195,elizabeth:{status:"active",startedNight:1,evidence,attempts:{},history:[]}};
    if(id==="case-garage"||id==="case-hideout"){
     await position({...seed,elizabeth:{...seed.elizabeth,evidence:[]}});
     await page.locator("#actionsBtn").click();await page.locator("#dialogOptions button").filter({hasText:"Expediente Elizabeth Parker"}).click();
     assert.equal(await page.locator("#dialogOptions button").filter({hasText:label}).isDisabled(),true,"No abrir interior sin requisitos");
     await page.locator("#dialogClose").click();
    }
    await position(seed);await page.locator("#actionsBtn").click();await page.locator("#dialogOptions button").filter({hasText:"Expediente Elizabeth Parker"}).click();
    await page.locator("#dialogOptions button").filter({hasText:label}).click();await plate(id);
    const entered=await read();assert.equal(entered.scene,id);assert.equal(entered.caseReturn.district,district);
    await page.locator("#manualSaveBtn").click();await reload();await plate(id);
    const restored=await read();assert.equal(restored.scene,id);assert.deepEqual(restored.elizabeth.evidence,entered.elizabeth.evidence);
    await page.locator("#world").screenshot({path:"rework-interior-"+id+".png"});await interact();
    const exited=await read();assert.equal(exited.scene,"district");assert.equal(exited.district,district);assert.equal(exited.caseReturn,null);
    checks.push({caseInterior:id,actualPortal:true,requirementsChecked:true,reload:true,exit:true});
   }
   console.log("OK: Elíseo + tres interiores de Elizabeth por portales reales, requisitos, reload y salida conservada");
  }
  assert.equal(errors.length,0,errors.join("\n"));
  fs.writeFileSync("browser-noir-interiors.json",JSON.stringify({result:"passed",checks,errors},null,2)+"\n");
  console.log("OK: cuatro interiores por transición real, retratos por identidad, sin rostro stale al cambiar de diálogo");
 }catch(e){fs.writeFileSync("browser-noir-interiors.json",JSON.stringify({result:"failed",checks,errors,error:String(e)},null,2)+"\n");throw e;}
 finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
