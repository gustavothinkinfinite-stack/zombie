"use strict";
/* Private CI only: interiors transitions, five known NPC portraits, fallback. */
const {chromium}=require("playwright"),fs=require("node:fs"),assert=require("node:assert/strict");
(async()=>{
 const browser=await chromium.launch({headless:true}),key="cronicas-paris-ghoul-v1",url="http://127.0.0.1:4173/",checks=[],errors=[];
 try{
  const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:"reduce"});
  const page=await context.newPage();page.on("pageerror",e=>errors.push(String(e)));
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
   const game=JSON.parse(localStorage.getItem(key));Object.assign(game,p);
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
  await reload();await plate("Toreador:house");await page.locator("#world").screenshot({path:"rework-interior-house.png"});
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
  for(const [venue,slug,name] of [["stjuly","isabelle","Isabelle Dubois"],["passy","marcus","Marcus von Württemberg"],["hemeroteca","dupont","Pierre Dupont"],["bastilla","lucien","Lucien"]]){
   await position({scene:"venue",venue,district:null,x:240,y:145,clock:{night:1,minutes:1380}});await interact();await portrait(slug,name);await page.locator("#dialogClose").click();
  }
  await position({scene:"venue",venue:"policia",district:null,x:240,y:145,clock:{night:1,minutes:1380}});await interact();
  await page.locator("#dialogTitle").filter({hasText:"Encargado del archivo policial"}).waitFor();
  const fallback=page.locator("#npcPortrait");assert.equal(await fallback.getAttribute("width"),"144");assert.equal(await fallback.getAttribute("data-noir-portrait"),null);
  assert.equal(errors.length,0,errors.join("\n"));
  fs.writeFileSync("browser-noir-interiors.json",JSON.stringify({result:"passed",checks,errors},null,2)+"\n");
  console.log("OK: cuatro interiores por transición real, cinco retratos por identidad, fallback sin rostro stale");
 }catch(e){fs.writeFileSync("browser-noir-interiors.json",JSON.stringify({result:"failed",checks,errors,error:String(e)},null,2)+"\n");throw e;}
 finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
