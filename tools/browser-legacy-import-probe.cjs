"use strict";
/* Import three legacy v1 histories through actual file picker/confirmation, then play. */
const {chromium}=require("playwright"),assert=require("node:assert/strict"),fs=require("node:fs");
const key="cronicas-paris-ghoul-v1",url="http://127.0.0.1:4173/";
(async()=>{
 const browser=await chromium.launch({headless:true}),results=[],errors=[];
 try{
 for(const mode of ["report","discipline","conspiracy"]){
  const context=await browser.newContext({viewport:{width:1280,height:900},reducedMotion:"reduce"});
  try{
   const page=await context.newPage();page.on("pageerror",e=>errors.push(String(e)));await page.goto(url,{waitUntil:"load"});
   const imported=await page.evaluate(({key,mode})=>{
    const d=window.VTM_DATA,attr=Object.fromEntries(Object.values(d.attributes).flat().map(n=>[n,2])),skills=Object.fromEntries(Object.values(d.abilities).flat().map(n=>[n,1])),backgrounds=Object.fromEntries(d.backgrounds.map(n=>[n,0]));
    const character={name:"QA legado "+mode,concept:"Investigador",nature:"Superviviente",demeanor:"Protector",clan:"Toreador",attr,skills,backgrounds,virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:6,willpower:3,disciplines:{},appearance:window.VTM_APPEARANCE.normalize()};
    const g={version:1,character,scene:"house",x:240,y:155,appreciation:30,activeQuest:null,readyReport:null,questIndex:0,history:["Historia original"],embraced:false,hasSpoken:true,disciplineSpent:0,observed:{},arc:{clues:[],outcome:null},relations:{dupont:0},exposure:0,cityPos:{x:46,y:267},venue:null,clock:{night:1,minutes:1380}};
    localStorage.setItem(key,JSON.stringify({...g,character:{...character,name:"QA partida anterior"}}));
    if(mode==="report"){g.activeQuest="archivos";g.arc={clues:["policia","policia","stjuly","antigua"],outcome:{approach:"persuade",success:true,dice:[9,8],detail:"Decisión original"}};}
    if(mode==="discipline"){g.embraced=true;g.character.disciplines={Auspex:1,Potencia:1};g.initialDisciplines={status:"complete"};}
    if(mode==="conspiracy")g.conspiracy={started:false,ending:"silence",revealed:true,chapter:4,clues:{}};
    return g;
   },{key,mode});
   await page.reload({waitUntil:"load"});let accepted=false;
   page.once("dialog",async d=>{assert.match(d.message(),/Importar la partida/);accepted=true;await d.accept();});
   const nav=page.waitForEvent("framenavigated",f=>f===page.mainFrame());
   await page.locator("#portable-save-file").setInputFiles({name:"legacy-v1.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(imported))});
   await nav.catch(async e=>{console.error("IMPORT "+mode+" "+await page.locator("#portable-save-status").innerText());throw e;});await page.waitForLoadState("load");assert.equal(accepted,true);
   const read=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key),after=await read();
   assert.equal(after.character.name,imported.character.name);assert.ok(after.history.includes("Historia original"));
   const archive=await page.evaluate(k=>JSON.parse(localStorage.getItem(k+"-import-previous")),key);assert.equal(JSON.parse(archive.primary).character.name,"QA partida anterior");
   const menu=label=>page.locator("#dialogOptions button").filter({hasText:label});
   await page.locator("#continueGame").click();
   if(mode==="report"){
    assert.equal(after.appreciation,30);assert.equal(after.questIndex,0);assert.equal(after.readyReport.id,"archivos");assert.equal(after.readyReport.praise,34);assert.equal(after.readyReport.net,null);assert.equal(after.readyReport.detail,"Decisión original");assert.deepEqual(after.arc.clues,["policia","stjuly"]);assert.deepEqual(after.arc.legacyClues,["antigua"]);
    await page.locator("#world").focus();await page.keyboard.press("e");await menu("Informar del encargo concluido").click();assert.match(await page.locator("#dialogText").innerText(),/Decisión original/);await menu("Informar con honestidad").click();
    const r=await read();assert.equal(r.appreciation,64);assert.equal(r.questIndex,1);assert.equal(r.readyReport,null);
    await page.reload({waitUntil:"load"});await page.locator("#continueGame").click();assert.equal((await read()).appreciation,64);
   }
   if(mode==="discipline"){
    await page.locator("#dialogTitle").filter({hasText:"Primeros dones de la sangre"}).waitFor();assert.match(await page.locator("#dialogText").innerText(),/1\/3/);
    assert.equal((await read()).character.disciplines.Potencia,1);await menu("Añadir 1 · Auspex").click();await menu("Añadir 1 · Presencia").click();await menu("Confirmar Disciplinas y continuar").click();let r=await read();assert.equal(r.character.disciplines.Potencia,1);assert.equal(r.character.disciplines.Auspex,2);assert.equal(r.character.disciplines.Presencia,1);
    await page.reload({waitUntil:"load"});await page.locator("#continueGame").click();assert.equal(await page.locator("#dialog").isVisible(),false);
   }
   if(mode==="conspiracy"){
    assert.equal(after.conspiracy.started,true);assert.equal(after.conspiracy.ending,"silence");assert.equal(await page.evaluate(g=>window.VTM_CONSPIRACY.summary(g).revealed,after),false,"Legacy reveal flag must not reveal identity without proof");
    await page.locator("#journalBtn").click();await page.locator("#nbTab-archive").click();const body=await page.locator("#journalDetail").innerText();assert.ok(!body.includes("Senescal"),"No premature identity reveal");
    assert.match(body,/desenlace anterior|referencias insuficientes/i);
   }
   await page.screenshot({path:"rework-legacy-"+mode+".png"});results.push({mode,imported:true,previousArchived:true,legacyPreserved:true});console.log("LEGACY IMPORT OK "+mode);
  }finally{await context.close();}
 }
 assert.deepEqual(errors,[]);fs.writeFileSync("browser-legacy-import-probe.json",JSON.stringify(results,null,2));console.log("LEGACY IMPORT "+JSON.stringify(results));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
