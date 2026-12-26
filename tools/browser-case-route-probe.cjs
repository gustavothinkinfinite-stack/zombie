"use strict";
/* Case interaction choice + witness route. Synthetic fixture; all decisions via actual UI. */
const {chromium}=require("playwright"),fs=require("node:fs"),assert=require("node:assert/strict");
(async()=>{
 const browser=await chromium.launch({headless:true}),errors=[],key="cronicas-paris-ghoul-v1";
 try{
  const page=await browser.newPage({viewport:{width:1280,height:900},reducedMotion:"reduce"});page.on("pageerror",e=>errors.push(String(e)));
  await page.goto("http://127.0.0.1:4173/",{waitUntil:"load"});
  await page.evaluate(key=>{
   const d=window.VTM_DATA,attr=Object.fromEntries(Object.values(d.attributes).flat().map(n=>[n,4])),skills=Object.fromEntries(Object.values(d.abilities).flat().map(n=>[n,3])),backgrounds=Object.fromEntries(d.backgrounds.map(n=>[n,0]));
   const character={name:"QA testimonio",concept:"Investigador",nature:"Superviviente",demeanor:"Protector",clan:"Toreador",attr,skills,backgrounds,virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:6,willpower:3,disciplines:{},appearance:window.VTM_APPEARANCE.normalize()};
   localStorage.setItem(key,JSON.stringify({version:1,character,scene:"district",district:"hemeroteca",x:240,y:195,appreciation:0,activeQuest:null,readyReport:null,questIndex:0,history:[],embraced:false,hasSpoken:false,disciplineSpent:0,observed:{},arc:{clues:[],outcome:null,visited:[]},relations:{dupont:0},exposure:10,cityPos:{x:46,y:267},venue:null,districtVisited:[],districtNotes:{},venueReturn:null,sidevenue:null,sideReturn:null,localPlaces:{},localClues:[],localCases:{},contactMemory:{},contactIntroductions:{},contactLeads:[],flags:{},npcRelations:{},npcFlags:{},knownNpcs:[],access:{},sideQuests:{},factions:{camarilla:0,brujah:0,nosferatu:0,tremere:0},clock:{night:3,minutes:1250},elizabeth:{status:"active",startedNight:1,evidence:[],attempts:{},history:[]}}));
  },key);
  await page.addInitScript(k=>{const p=sessionStorage.getItem("__caseQa");if(p){localStorage.setItem(k,p);sessionStorage.removeItem("__caseQa");}},key);
  const read=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key),reload=async()=>{await page.reload({waitUntil:"load"});await page.locator("#continueGame").click();await page.evaluate(()=>Math.random=()=>.99);};
  const option=text=>page.locator("#dialogOptions button").filter({hasText:text});
  await reload();await page.locator("#actionsBtn").click();await option("Expediente Elizabeth Parker").click();await option("Entrar al apartamento de Elizabeth").click();assert.equal((await read()).scene,"case-apartment");
  async function approach(){
   await page.evaluate(key=>{let g=JSON.parse(localStorage.getItem(key));g.x=278;g.y=236;g.caseActors.madeleine.x=290;g.caseActors.madeleine.y=236;g.caseActors.madeleine.mode="watch";sessionStorage.setItem("__caseQa",JSON.stringify(g));},key);
   await reload();await page.locator("#world").focus();await page.keyboard.press("e");
   await page.locator("#dialogTitle").filter({hasText:"Elegir interacción"}).waitFor();
  }
  await approach();await option("Hablar con Madeleine Roche").click();await page.locator("#dialogTitle").filter({hasText:"Madeleine Roche"}).waitFor();
  assert.equal(await page.locator("#portraitPanel").isVisible(),true,"Case NPC must have portrait");
  if(await page.evaluate(()=>window.VTM_NOIR_PORTRAITS?.known("madeleine")))await page.waitForFunction(()=>document.getElementById("npcPortrait").dataset.noirPortrait==="madeleine");
  await option("Pedir su testimonio").click();await page.locator("#dialogTitle").filter({hasText:"Conversación con Madeleine"}).waitFor();
  const witness=await read();assert.equal(witness.caseActors.madeleine.interviewed,true);assert.ok(!witness.elizabeth.evidence.includes("apartment"),"Interview does not count as separate proof");
  await option("Continuar explorando").click();await approach();await option("Examinar · Teléfono y mensajes").click();assert.equal(await page.locator("#portraitPanel").isVisible(),false);
  const before=await read(),alternative=option("Cruzar el relato de Madeleine");assert.equal(await alternative.isEnabled(),true);await alternative.click();
  await page.locator("#dialogTitle").filter({hasText:"Una fuente contrastada"}).waitFor();
  const after=await read();assert.equal(after.elizabeth.evidence.filter(x=>x==="apartment").length,1);assert.equal(after.story.xp,before.story.xp+1);
  await page.screenshot({path:"rework-witness-contrast.png"});await option("Seguir investigando").click();
  await approach();await option("Examinar · Teléfono y mensajes").click();
  assert.equal(await option("Cruzar el relato de Madeleine").isDisabled(),true,"Same evidence cannot be farmed after reload");
  assert.equal((await read()).story.xp,after.story.xp);assert.deepEqual(errors,[]);
  fs.writeFileSync("browser-case-route-probe.json",JSON.stringify({portal:true,choice:true,witness:true,oneEvidence:true,persisted:true},null,2));console.log("OK: portal, elección persona/objeto, testimonio y contraste único con persistencia");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
