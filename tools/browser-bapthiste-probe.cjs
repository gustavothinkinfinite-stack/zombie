"use strict";
/* Bapthiste social confrontation is an advantage, never fabricated capture or duplicate XP. */
const {chromium}=require("playwright"),fs=require("node:fs"),assert=require("node:assert/strict");
(async()=>{
 const browser=await chromium.launch({headless:true}),errors=[],key="cronicas-paris-ghoul-v1";
 try{
 const page=await browser.newPage({viewport:{width:1280,height:900},reducedMotion:"reduce"});page.on("pageerror",e=>errors.push(String(e)));await page.goto("http://127.0.0.1:4173/",{waitUntil:"load"});
 await page.evaluate(key=>{const d=window.VTM_DATA,attr=Object.fromEntries(Object.values(d.attributes).flat().map(n=>[n,3])),skills=Object.fromEntries(Object.values(d.abilities).flat().map(n=>[n,2])),backgrounds=Object.fromEntries(d.backgrounds.map(n=>[n,0]));
 const character={name:"QA Bapthiste",concept:"Investigador",nature:"Superviviente",demeanor:"Protector",clan:"Toreador",attr,skills,backgrounds,virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:6,willpower:5,disciplines:{Auspex:2,Presencia:1},appearance:window.VTM_APPEARANCE.normalize()};
 localStorage.setItem(key,JSON.stringify({version:1,character,scene:"district",district:"bastilla",x:240,y:195,appreciation:30,activeQuest:null,readyReport:null,questIndex:0,history:[],embraced:true,hasSpoken:true,disciplineSpent:3,observed:{},arc:{clues:[],outcome:null,visited:[]},relations:{dupont:0},exposure:0,cityPos:{x:46,y:267},venue:null,districtVisited:[],districtNotes:{},venueReturn:null,sidevenue:null,sideReturn:null,localPlaces:{},localClues:[],localCases:{},contactMemory:{},contactIntroductions:{},contactLeads:[],flags:{},npcRelations:{},npcFlags:{},knownNpcs:[],access:{},sideQuests:{},factions:{camarilla:0,brujah:0,nosferatu:0,tremere:0},clock:{night:3,minutes:1250},mechanics:{health:7,blood:5,will:5},story:{xp:10,totalXp:10},elizabeth:{status:"active",startedNight:1,evidence:["apartment","mathieu","lucien","garage"],attempts:{},history:[],alert:3}}));},key);
 await page.addInitScript(k=>{const p=sessionStorage.getItem("__bapthisteQa");if(p){localStorage.setItem(k,p);sessionStorage.removeItem("__bapthisteQa");}},key);
 const read=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key),reload=async()=>{await page.reload({waitUntil:"load"});await page.locator("#continueGame").click();await page.evaluate(()=>Math.random=()=>.99);};
 const opt=t=>page.locator("#dialogOptions button").filter({hasText:t});
 await reload();await page.locator("#actionsBtn").click();await opt("Expediente Elizabeth Parker").click();await opt("Entrar al refugio de Bapthiste").click();assert.equal((await read()).scene,"case-hideout");
 async function encounter(){
  await page.evaluate(key=>{const g=JSON.parse(localStorage.getItem(key));g.x=243;g.y=151;g.caseActors.bapthiste.x=243;g.caseActors.bapthiste.y=151;g.caseActors.bapthiste.mode="watch";sessionStorage.setItem("__bapthisteQa",JSON.stringify(g));},key);
  await reload();await page.locator("#world").focus();await page.keyboard.press("e");if(await opt("Hablar con Bapthiste").count())await opt("Hablar con Bapthiste").click();
  await page.locator("#dialogTitle").filter({hasText:"Bapthiste"}).waitFor();
 }
 await encounter();const before=await read();await opt("Confrontarlo con las pruebas").click();await opt("Ordenar referencias antes de hablar").click();
 const prepared=await read();assert.equal(prepared.mechanics.will,before.mechanics.will-1);assert.equal(prepared.clock.minutes,before.clock.minutes+15);
 assert.ok(await opt("Exponer contradicciones").isEnabled());await opt("Exponer contradicciones").click();await page.locator("#dialogTitle").filter({hasText:"La respuesta de Bapthiste"}).waitFor();
 const after=await read();assert.equal(after.elizabeth.confrontation.success,true);assert.equal(after.elizabeth.alert,before.elizabeth.alert-1);assert.equal(after.story.xp,before.story.xp+3);assert.equal(after.combat.rewards.bapthiste,true);assert.notEqual(after.combat.records?.bapthiste,"won");assert.ok(!after.elizabeth.bapthisteOutcome);assert.deepEqual(after.elizabeth.evidence,before.elizabeth.evidence);
 assert.match(await page.locator("#dialogText").innerText(),/No ha sido capturado/);await page.screenshot({path:"rework-bapthiste-confrontation.png"});
 await page.locator("#dialogClose").click();await encounter();assert.equal(await opt("Confrontarlo con las pruebas").isDisabled(),true);assert.equal(await opt("Intentar reducirlo en combate").isDisabled(),true);assert.equal((await read()).story.xp,after.story.xp);assert.deepEqual(errors,[]);
 fs.writeFileSync("browser-bapthiste-probe.json",JSON.stringify({actualPortal:true,preparedWill:1,advantage:true,xp:3,notCaptured:true,notRepeatable:true},null,2));console.log("OK: Bapthiste preparado y confrontado, ventaja sin captura ni recompensa duplicada");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
