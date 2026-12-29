"use strict";
/* Browser bridge: witnessed incident, independent court case, corroboration limited to its cause. */
const {chromium}=require("playwright"),assert=require("node:assert/strict"),fs=require("node:fs");
(async()=>{
 const browser=await chromium.launch({headless:true}),errors=[],key="cronicas-paris-ghoul-v1";
 try{
 const page=await browser.newPage({viewport:{width:1280,height:900},reducedMotion:"reduce"});page.on("pageerror",e=>errors.push(String(e)));
 await page.goto("http://127.0.0.1:4173/",{waitUntil:"load"});
 await page.evaluate(key=>{
  const d=window.VTM_DATA,attr=Object.fromEntries(Object.values(d.attributes).flat().map(n=>[n,2])),skills=Object.fromEntries(Object.values(d.abilities).flat().map(n=>[n,1])),backgrounds=Object.fromEntries(d.backgrounds.map(n=>[n,0]));attr.Carisma=1;skills.Empatía=3;skills.Etiqueta=1;
  const character={name:"QA causa vecinal",concept:"Investigador",nature:"Superviviente",demeanor:"Protector",clan:"Toreador",attr,skills,backgrounds,virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:6,willpower:3,disciplines:{Auspex:1,Celeridad:1,Presencia:1},appearance:window.VTM_APPEARANCE.normalize()};
  localStorage.setItem(key,JSON.stringify({version:1,character,scene:"district",district:"bastilla",x:104,y:216,appreciation:30,activeQuest:null,readyReport:null,questIndex:0,history:[],embraced:true,hasSpoken:true,disciplineSpent:3,observed:{},arc:{clues:[],outcome:null},relations:{dupont:0},exposure:0,cityPos:{x:46,y:267},venue:null,districtVisited:[],districtNotes:{},venueReturn:null,sidevenue:null,sideReturn:null,localPlaces:{},localClues:[],localCases:{},contactMemory:{},contactIntroductions:{},contactLeads:[],flags:{},npcRelations:{},npcFlags:{},knownNpcs:[],access:{elysee:true},sideQuests:{},factions:{camarilla:0,brujah:0,nosferatu:0,tremere:0},clock:{night:2,minutes:1250},mechanics:{blood:5,health:7,will:3},court:{recognized:true,idCounter:90,cases:[{id:90,tradition:"mascarada",source:"unrelated",status:"open",evidence:1,description:"Caso independiente QA"}]},cityConsequences:{heat:{bastilla:10},reports:[{id:"report:1:bastilla:power:Celeridad:bastilla",night:1,district:"bastilla",kind:"supernatural",observed:true,due:2,processed:true},{id:"report:1:saintdenis:power:Potencia:saintdenis",night:1,district:"saintdenis",kind:"supernatural",observed:true,due:2,processed:true}],witnesses:{"bastilla:1":{district:"bastilla",firstNight:1,trust:0,speaks:false,seenSources:["1:bastilla:power:Celeridad:bastilla"]}}}}));
 },key);
 await page.addInitScript(k=>{const pending=sessionStorage.getItem("__courtQa");if(pending){localStorage.setItem(k,pending);sessionStorage.removeItem("__courtQa");}},key);
 const read=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key),reload=async()=>{await page.reload({waitUntil:"load"});await page.locator("#continueGame").click();await page.evaluate(()=>Math.random=()=>.99);};
 const option=label=>page.locator("#dialogOptions button").filter({hasText:label});
 await reload();const ordinarySeed=await read();await page.locator("#world").focus();await page.keyboard.press("e");await option("Escuchar al testigo").click();
 const heard=await read();assert.equal(heard.cityConsequences.witnesses["bastilla:1"].speaks,true);assert.equal(heard.cityConsequences.witnesses["bastilla:1"].trust,1);
 await page.locator("#dialogClose").click();await page.locator("#stageMapExit").click();assert.equal((await read()).scene,"paris");
 await page.evaluate(key=>{const g=JSON.parse(localStorage.getItem(key)),loc=window.VTM_DATA.locations.find(x=>x.id==="elysee");g.x=(loc.x+loc.w/2)/2.1;g.y=(loc.y+loc.h/2)/2;g.cityPos={x:g.x,y:g.y};sessionStorage.setItem("__courtQa",JSON.stringify(g));},key);
 await reload();await page.locator("#world").focus();await page.keyboard.press("e");await option("Entrar directamente al lugar").click();
 const court=async()=>{await page.locator("#actionsBtn").click();await option("Corte del príncipe").click();await option("Comparecer en una investigación disciplinaria").click();};
 await court();await option("dos referencias sobre posibles manifestaciones").click();assert.match(await page.locator("#dialogText").innerText(),/Testimonio local contrastado de esta causa: 1 de apoyo/);
 await option("Declarar con sinceridad").click();await page.locator("#dialogTitle").filter({hasText:"Expediente archivado"}).waitFor();
 const resolved=await read(),corroborated=resolved.court.cases.find(x=>x.source.startsWith("city-consequences:corroborated:"));assert.equal(corroborated.status,"dismissed");assert.equal(resolved.court.cases.find(x=>x.source==="unrelated").status,"open");
 await page.locator("#dialogClose").click();await reload();await court();await option("Caso independiente QA").click();
 assert.match(await page.locator("#dialogText").innerText(),/Testimonio local contrastado de esta causa: 0 de apoyo/);
 await page.screenshot({path:"rework-court-independent.png"});const result={witness:true,corroboratedArchived:true,unrelatedOpen:true,unrelatedSupport:0,reload:true};await require("./browser-court-arbitration-check.cjs")(browser,key,errors,result);await require("./browser-city-ordinary-dialogue-check.cjs")(browser,key,errors,result,ordinarySeed);assert.deepEqual(errors,[]);fs.writeFileSync("browser-court-case-probe.json",JSON.stringify(result,null,2));console.log("OK: testimonio específico, expediente archivado y causa independiente sin compartir apoyo");console.log("COURT CASE "+JSON.stringify(result));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
