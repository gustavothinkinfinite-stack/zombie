"use strict";
const {chromium}=require("playwright");
const assert=require("node:assert/strict"),fs=require("node:fs");
const key="cronicas-paris-ghoul-v1",url="http://127.0.0.1:4173/";
(async()=>{
 const browser=await chromium.launch({headless:true}),errors=[],report={};
 let a,b;
 try{
  const c=await browser.newContext({viewport:{width:1280,height:900},reducedMotion:"reduce"});
  a=await c.newPage();
  // Count every actual storage write in A; the test itself seeds only once.
  await a.addInitScript(k=>{
   const original=Storage.prototype.setItem;
   window.__menuQAWrites=[];
   Storage.prototype.setItem=function(name,...args){
    if(this===localStorage&&[k,k+"-backup"].includes(name))window.__menuQAWrites.push(name);
    return original.call(this,name,...args);
   };
  },key);
  const observe=p=>p.on("pageerror",e=>errors.push(String(e)));
  observe(a);
  await a.goto(url,{waitUntil:"load"});
  await a.evaluate(k=>{
   const D=VTM_DATA;
   const seed={version:1,character:{name:"QA C42",clan:"Toreador",concept:"Investigador",nature:"Superviviente",demeanor:"Protector",attr:Object.fromEntries(Object.values(D.attributes).flat().map(n=>[n,3])),skills:Object.fromEntries(Object.values(D.abilities).flat().map(n=>[n,2])),backgrounds:{},disciplines:{},virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:7,willpower:5,appearance:VTM_APPEARANCE.normalize()},scene:"house",x:240,y:220,appreciation:30,questIndex:2,embraced:false,hasSpoken:true,clock:{night:4,minutes:1215},mechanics:{health:7,blood:0,will:5},arc:{clues:[],visited:[],outcome:null},story:{xp:8,totalXp:12},cityPos:{x:46,y:267},history:["Punto inicial de la prueba QA C42"]};
   localStorage.setItem(k,JSON.stringify(seed));
  },key);
  const read=p=>p.evaluate(k=>({primary:localStorage.getItem(k),backup:localStorage.getItem(k+"-backup")}),key);
  const summary=s=>({primaryNight:JSON.parse(s.primary).clock.night,backupNight:JSON.parse(s.backup).clock.night});
  const writes=()=>a.evaluate(()=>__menuQAWrites.length);
  const menu=async p=>{
   await p.locator("#titleBtn").click();
   await p.locator("#welcome").waitFor({state:"visible"});
  };
  const resume=async p=>{
   await p.locator("#continueGame").click();
   await p.locator("#play").waitFor({state:"visible"});
  };
  await a.reload({waitUntil:"load"});
  await resume(a);
  const initial=await read(a);
  assert.equal(JSON.parse(initial.primary).clock.night,4);
  await menu(a);
  report.initial=summary(await read(a));
  const inactiveWrites=await writes();
  // Same origin and browser context, independent page/JS state.
  b=await c.newPage();observe(b);
  await b.goto(url,{waitUntil:"load"});
  await resume(b);
  assert.equal(JSON.parse((await read(b)).primary).clock.night,4);
  // Actual player action changes and saves B's progress; not a fixture rewrite.
  await b.locator("#restNightBtn").click();
  await b.locator("#dialogOptions button").filter({hasText:"Descansar y avanzar una noche"}).click();
  const afterRest=await read(b),advanced=JSON.parse(afterRest.primary);
  assert.equal(advanced.clock.night,5);
  assert.equal(JSON.parse(afterRest.backup).clock.night,4);
  assert(advanced.history.some(x=>x.includes("Descansaste hasta el inicio de la noche 5")));
  assert.notEqual(afterRest.primary,initial.primary);
  report.actualRest=summary(afterRest);
  await b.screenshot({path:"rework-c42-menu-save-rest.png"});
  // B completes its own verified menu transition; then neither tab should write.
  await menu(b);
  const written=await read(b);
  assert.equal(JSON.parse(written.primary).clock.night,5);
  report.beforeLifecycle=summary(written);
  await a.bringToFront();
  assert.deepEqual(await read(a),written,"Switching tabs changed B's save or backup");
  await a.evaluate(()=>window.dispatchEvent(new Event("blur")));
  const afterBlur=await read(a);
  assert.deepEqual(afterBlur,written,"Inactive A menu blur overwrote B's save or backup");
  assert.equal(await writes(),inactiveWrites,"Inactive menu wrote to storage");
  report.afterBlur=summary(afterBlur);
  // Deterministic hidden-state event, even in headless Chromium implementations
  // that may keep background documents visible. Uses the actual listener.
  await a.evaluate(()=>{
   const own=Object.getOwnPropertyDescriptor(document,"hidden");
   Object.defineProperty(document,"hidden",{configurable:true,value:true});
   try{document.dispatchEvent(new Event("visibilitychange"))}
   finally{if(own)Object.defineProperty(document,"hidden",own);else delete document.hidden;}
  });
  const afterHidden=await read(a);
  assert.deepEqual(afterHidden,written,"Inactive A visibilitychange overwrote B's save or backup");
  assert.equal(await writes(),inactiveWrites,"Inactive hidden menu wrote to storage");
  report.afterHidden=summary(afterHidden);
  await b.bringToFront();await a.bringToFront();
  assert.deepEqual(await read(a),written,"Real tab switching changed either save");
  assert.equal(await writes(),inactiveWrites);
  report.menuStorageWrites=(await writes())-inactiveWrites;
  report.exactPrimaryAndBackupPreserved=true;
  await a.screenshot({path:"rework-c42-menu-save-inactive.png"});
  await resume(a);
  const resumed=JSON.parse((await read(a)).primary);
  assert.equal(resumed.clock.night,5);
  assert.match(await a.locator("#stageClock").innerText(),/NOCHE 5/);
  assert(resumed.history.some(x=>x.includes("Descansaste hasta el inicio de la noche 5")));
  assert.deepEqual(errors,[]);
  report.resumedNight=resumed.clock.night;
  report.resumedHistoryPreserved=true;
  report.ok=true;
  await a.screenshot({path:"rework-c42-menu-save-resumed.png"});
 }catch(e){
  report.error=String(e);
  if(a)await a.screenshot({path:"rework-c42-menu-save-failure-a.png"}).catch(()=>{});
  if(b)await b.screenshot({path:"rework-c42-menu-save-failure-b.png"}).catch(()=>{});
  throw e;
 }finally{
  report.pageErrors=errors;
  fs.writeFileSync("browser-menu-save-guard-probe.json",JSON.stringify(report,null,2)+"\n");
  console.log(JSON.stringify(report,null,2));
  await browser.close();
 }
})().catch(e=>{console.error(e);process.exitCode=1});
