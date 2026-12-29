"use strict";
// Isolated browser storage and synthetic V1 fixtures; actual menu download only.
const {chromium}=require("playwright"),assert=require("node:assert/strict"),fs=require("node:fs");
const key="cronicas-paris-ghoul-v1",backupKey=key+"-backup",url="http://127.0.0.1:4173/";
const old={version:1,character:{name:"QA respaldo",clan:"Toreador",attr:{Fuerza:2},skills:{Pelea:1},virtues:{Conciencia:3}},scene:"house",x:240,y:220,history:["Historia anterior"],clock:{night:2,minutes:1215},extra:{future:true}};
const newer={...old,character:{...old.character,name:"QA principal"},clock:{night:3,minutes:1215}};
const malformed={...newer,clock:{night:3,minutes:"desconocido"}};
const scenarios=[
 {name:"primary",primary:newer,backup:old,expected:newer,status:"Partida guardada descargada."},
 {name:"portable-fallback",primary:malformed,backup:old,expected:old,status:"Respaldo recuperable descargado."},
 {name:"no-portable-copy",primary:malformed,backup:{...old,history:undefined},status:"Reloj de partida no válido."}
];
(async()=>{
 const browser=await chromium.launch({headless:true}),results=[];
 try{
  for(const test of scenarios){
   const context=await browser.newContext({viewport:{width:1280,height:900},acceptDownloads:true,reducedMotion:"reduce"}),page=await context.newPage(),errors=[],downloads=[];
   const result={name:test.name};
   try{
    page.on("pageerror",e=>errors.push(String(e)));page.on("download",d=>downloads.push(d));
    await page.addInitScript(({key,backupKey,primary,backup})=>{
     localStorage.setItem(key,JSON.stringify(primary));localStorage.setItem(backupKey,JSON.stringify(backup));
     const set=Storage.prototype.setItem,remove=Storage.prototype.removeItem;
     window.__exportWrites=0;
     Storage.prototype.setItem=function(k,...args){if(this===localStorage&&[key,backupKey].includes(k))window.__exportWrites++;return set.call(this,k,...args);};
     Storage.prototype.removeItem=function(k,...args){if(this===localStorage&&[key,backupKey].includes(k))window.__exportWrites++;return remove.call(this,k,...args);};
    },{key,backupKey,primary:test.primary,backup:test.backup});
    await page.goto(url,{waitUntil:"load"});await page.locator("#welcome").waitFor({state:"visible"});
    const snapshot=()=>page.evaluate(({key,backupKey})=>({primary:localStorage.getItem(key),backup:localStorage.getItem(backupKey),writes:__exportWrites}),{key,backupKey});
    const before=await snapshot();
    if(test.expected){
     const event=page.waitForEvent("download");
     await page.locator("#portable-save-export").click();const d=await event;
     assert.equal(d.suggestedFilename(),"cronicas-paris-partida.json");
     const envelope=JSON.parse(fs.readFileSync(await d.path(),"utf8"));
     assert.equal(envelope.format,"cronicas-paris-save");assert.equal(envelope.envelopeVersion,1);
     assert.deepEqual(envelope.game,test.expected);
     result.download={name:d.suggestedFilename(),sourceNight:envelope.game.clock.night};
    }else await page.locator("#portable-save-export").click();
    assert.equal(await page.locator("#portable-save-status").innerText(),test.status);
    assert.deepEqual(await snapshot(),before);
    assert.equal(before.writes,0);
    assert.equal(downloads.length,test.expected?1:0);
    assert.deepEqual(errors,[]);
    result.status=test.status;result.noWrites=true;result.ok=true;
    await page.screenshot({path:"rework-portable-export-"+test.name+".png"});
   }catch(error){result.error=String(error);result.pageErrors=errors;await page.screenshot({path:"rework-portable-export-"+test.name+"-failure.png"}).catch(()=>{});throw error;}
   finally{results.push(result);fs.writeFileSync("browser-portable-export-recovery-probe.json",JSON.stringify(results,null,2)+"\n");await context.close();}
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
