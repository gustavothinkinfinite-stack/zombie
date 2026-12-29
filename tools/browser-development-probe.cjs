"use strict";
/* C09 staged discipline study and voluntary Domitor bond, real dialogs and night rollover. */
const {chromium}=require("playwright"),fs=require("node:fs"),assert=require("node:assert/strict");
(async()=>{
 const browser=await chromium.launch({headless:true}),errors=[],results=[],key="cronicas-paris-ghoul-v1";
 try{
 for(const mode of ["training","mentor","ghoul","legacy"]){
  const context=await browser.newContext({viewport:{width:1280,height:900},reducedMotion:"reduce"});
  try{
   const page=await context.newPage();page.on("pageerror",e=>errors.push(String(e)));await page.goto("http://127.0.0.1:4173/",{waitUntil:"load"});
   await page.evaluate(({key,mode})=>{const d=window.VTM_DATA,attr=Object.fromEntries(Object.values(d.attributes).flat().map(n=>[n,3])),skills=Object.fromEntries(Object.values(d.abilities).flat().map(n=>[n,2])),backgrounds=Object.fromEntries(d.backgrounds.map(n=>[n,0])),clan=mode==="legacy"?"Gangrel":mode==="training"||mode==="ghoul"?"Toreador":"Brujah";
    const character={name:"QA desarrollo "+mode,concept:"Investigador",nature:"Superviviente",demeanor:"Protector",clan,attr,skills,backgrounds,virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:6,willpower:5,disciplines:mode==="ghoul"?{}:{...Object.fromEntries(d.clans[clan].disciplines.map(n=>[n,1])),...(mode==="legacy"?{Auspex:1}:{})},appearance:window.VTM_APPEARANCE.normalize()};
    localStorage.setItem(key,JSON.stringify({version:1,character,scene:mode==="legacy"?"study":"house",x:240,y:mode==="training"?232:155,appreciation:50,activeQuest:null,readyReport:null,questIndex:0,history:[],embraced:mode!=="ghoul",hasSpoken:true,disciplineSpent:mode==="ghoul"?0:3,observed:{},arc:{clues:[],outcome:null,visited:[]},relations:{dupont:0},exposure:0,cityPos:{x:46,y:267},venue:null,district:null,districtVisited:[],districtNotes:{},venueReturn:null,sidevenue:null,sideReturn:null,localPlaces:{},localClues:[],localCases:{},contactMemory:{},contactIntroductions:{},contactLeads:[],flags:{},npcRelations:{},npcFlags:{},knownNpcs:[],access:{},sideQuests:{},factions:{camarilla:0,brujah:0,nosferatu:0,tremere:0},clock:{night:1,minutes:1250},mechanics:{health:7,blood:7,will:5},story:{xp:25,totalXp:30}}));},{key,mode});
   const read=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key),reload=async()=>{await page.reload({waitUntil:"load"});await page.locator("#continueGame").click();await page.evaluate(()=>Math.random=()=>.99);};
   const opt=t=>page.locator("#dialogOptions button").filter({hasText:t}),interact=async()=>{await page.locator("#world").focus();await page.keyboard.press("e");};
   const rest=async()=>{await page.locator("#restNightBtn").click();await opt("Descansar y avanzar una noche").click();};
   async function sheetTraining(){await page.locator("#characterBtn").click();await page.locator("#sheetDetail button").filter({hasText:"Mejorar rasgos con experiencia"}).click();}
   async function trainChoice(name){await sheetTraining();await opt("Mejorar Disciplina").click();await opt(name+" 1 → 2").click();}
   async function train(name){await trainChoice(name);await opt("Comenzar sesión de aprendizaje").click();}
   async function moveMentor(near){const canvas=page.locator("#world"),r=await canvas.boundingBox();await page.mouse.click(r.x+r.width*.5,r.y+r.height*(near?145:232)/300);await page.waitForFunction(n=>document.getElementById("floatingHint").textContent.includes(n?"Hablar con":"Salir a París"),near,{timeout:15000});await page.locator("#manualSaveBtn").click();assert.equal(await page.evaluate(k=>VTM_STORY.domitorNearby(JSON.parse(localStorage.getItem(k))),key),near);}
   await reload();let initial=await read();
   if(mode==="training"){
    await sheetTraining();await opt("Mejorar Disciplina").click();const remote=opt("Auspex 1 → 2");assert.equal(await remote.isDisabled(),true);assert.match(await remote.innerText(),/Acercate al Domitor/);await page.locator("#dialogClose").click();assert.equal((await read()).story.xp,initial.story.xp);
    await moveMentor(true);await trainChoice("Auspex");await opt("Comenzar sesión de aprendizaje").evaluate(b=>window.__staleTraining=b);await page.locator("#dialogClose").click();
    await moveMentor(false);const staleBefore=await read();await page.evaluate(()=>window.__staleTraining.click());await page.locator("#manualSaveBtn").click();const staleAfter=await read();assert.equal(staleAfter.story.xp,staleBefore.story.xp);assert.equal(staleAfter.mechanics.blood,staleBefore.mechanics.blood);assert.deepEqual(staleAfter.story.disciplineTraining,staleBefore.story.disciplineTraining);assert.equal(staleAfter.clock.minutes,staleBefore.clock.minutes);
    await moveMentor(true);initial=await read();await train("Auspex");const pending=await read();assert.equal(pending.story.disciplineTraining.status,"pending");assert.equal(pending.story.xp,20);assert.equal(pending.mechanics.blood,6);assert.equal(pending.character.disciplines.Auspex,1);assert.equal(pending.clock.minutes,initial.clock.minutes+25);assert.equal(await opt("Consolidar el círculo").isDisabled(),true);
    await page.locator("#dialogClose").click();await reload();assert.equal((await read()).story.disciplineTraining.status,"pending");await rest();assert.equal((await read()).mechanics.blood,5);
    await page.locator("#journalBtn").click();await page.locator("#nbTab-archive").click();await page.locator("#journalDetail button").filter({hasText:"Consultar aprendizaje pendiente"}).click();const before=await read();await opt("Consolidar el círculo").click();
    const after=await read();assert.equal(after.character.disciplines.Auspex,2);assert.equal(after.story.disciplineTraining.status,"done");assert.equal(after.story.xp,20);assert.equal(after.clock.minutes,before.clock.minutes+15);
    await page.locator("#dialogClose").click();await reload();assert.equal((await read()).character.disciplines.Auspex,2);results.push({mode,rank:2,xp:20,reload:true,farDisabled:true,nearEnabled:true,staleNoCost:true});
   }else if(mode==="mentor"){
    await interact();await opt("Hablar de tu vínculo después del Abrazo").click();await opt("Aceptar la responsabilidad ante otros").click();const first=await read();assert.equal(first.story.mentorBond.stage,"second");assert.equal(first.story.xp,initial.story.xp);assert.equal(first.story.mentorBond.commitment,"pending");await opt("Continuar").click();
    await interact();assert.equal(await opt("Retomar el compromiso con tu Domitor").isDisabled(),true);await page.locator("#dialogClose").click();await reload();await rest();await interact();await opt("Retomar el compromiso con tu Domitor").click();await opt("Acompañar una conversación responsable con los tuyos").click();
    const bonded=await read();assert.equal(bonded.story.mentorBond.stage,"done");assert.equal(bonded.story.mentorBond.trust,2);assert.equal(bonded.story.mentorBond.guidance,true);assert.equal(bonded.access.brujahContact,true);assert.equal(bonded.story.xp,initial.story.xp);assert.ok(!(bonded.politics?.debts||[]).some(d=>d.status==="open"));
    assert.ok(!(await page.locator("#dialogText").innerText()).includes("\\n"),"No literal backslash-n in mentor dialogue");assert.match(await page.locator("#dialogText").innerText(),/La confianza entre ambos se fortalece/);await page.screenshot({path:"rework-mentor-bond.png"});await opt("Continuar").click();const pre=await read();await train("Presencia");const guided=await read();assert.equal(guided.story.mentorBond.guidance,false);assert.equal(guided.story.disciplineTraining.status,"pending");assert.equal(guided.clock.minutes,pre.clock.minutes+20);assert.equal(guided.story.xp,pre.story.xp-5);results.push({mode,trust:2,reference:true,guidedMinutes:20,noFormalDebt:true});
   }else if(mode==="ghoul"){
    await sheetTraining();assert.equal(await opt("Mejorar Disciplina").count(),0);await opt("Mejorar Atributo").click();await opt("Destreza 3 → 4").click();const after=await read();assert.equal(after.character.attr.Destreza,4);assert.equal(after.embraced,false);assert.equal(after.story.disciplineTraining,undefined);results.push({mode,noDiscipline:true,ordinaryAttribute:true});
   }else{
    assert.equal(initial.scene,"study");assert.equal(await page.evaluate(k=>VTM_STORY.domitorNearby(JSON.parse(localStorage.getItem(k))),key),false);
    await train("Auspex");const after=await read();assert.equal(after.story.disciplineTraining.route,"practice");assert.equal(after.story.disciplineTraining.name,"Auspex");assert.equal(after.character.disciplines.Auspex,1);assert.equal(after.mechanics.blood,initial.mechanics.blood-1);assert.equal(after.clock.minutes,initial.clock.minutes+25);results.push({mode,legacyKnownPractice:true,mentorNotRequired:true});
   }
   console.log("DEVELOPMENT OK "+mode);
  }finally{await context.close();}
 }
 assert.deepEqual(errors,[]);fs.writeFileSync("browser-development-probe.json",JSON.stringify(results,null,2));console.log("DEVELOPMENT "+JSON.stringify(results));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

