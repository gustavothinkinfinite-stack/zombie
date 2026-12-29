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
  await a.screenshot({path:"rework-c42-menu-save-resumed.png"});
  // Valid JSON may still contain invalid nested engine state. Use the
  // actual game-produced save above as a backup and damage only the
  // synthetic primary. Recovery must require consent and preserve bytes.
  report.nestedMechanicsRecovery=[];
  for(const layout of [{id:"pc",viewport:{width:1280,height:900}},{id:"mobile",viewport:{width:390,height:844},hasTouch:true,isMobile:true}]){
   const testContext=await browser.newContext({viewport:layout.viewport,hasTouch:!!layout.hasTouch,isMobile:!!layout.isMobile,reducedMotion:"reduce"}),p=await testContext.newPage();observe(p);
   try{
    await p.addInitScript(k=>{
     const original=Storage.prototype.setItem;window.__nestedQAWrites=[];
     Storage.prototype.setItem=function(name,...args){if(this===localStorage&&[k,k+"-backup"].includes(name))window.__nestedQAWrites.push(name);return original.call(this,name,...args);};
    },key);
    const writeLog=()=>p.evaluate(()=>[...window.__nestedQAWrites]);
    await p.goto(url,{waitUntil:"load"});
    const backupRaw=JSON.stringify(resumed);
    const bad={...resumed,clock:{...resumed.clock,night:resumed.clock.night+1},mechanics:{...resumed.mechanics,tokens:"QA dato dañado"}};
    const badRaw=JSON.stringify(bad);
    await p.evaluate(({k,badRaw,backupRaw})=>{localStorage.setItem(k,badRaw);localStorage.setItem(k+"-backup",backupRaw);},{k:key,badRaw,backupRaw});
    await p.reload({waitUntil:"load"});
    let canceled="";
    p.once("dialog",async d=>{canceled=d.message();await d.dismiss();});
    await p.locator("#continueGame").click();assert.match(canceled,/respaldo válida/);
    assert(await p.locator("#welcome").isVisible());
    const life=async()=>p.evaluate(()=>{
     window.dispatchEvent(new Event("blur"));
     const own=Object.getOwnPropertyDescriptor(document,"hidden");Object.defineProperty(document,"hidden",{configurable:true,value:true});
     try{document.dispatchEvent(new Event("visibilitychange"));}finally{if(own)Object.defineProperty(document,"hidden",own);else delete document.hidden;}
    });
    await life();assert.deepEqual(await read(p),{primary:badRaw,backup:backupRaw});assert.deepEqual(await writeLog(),[]);
    let accepted="";
    p.once("dialog",async d=>{accepted=d.message();await d.accept();});
    await resume(p);assert.match(accepted,/respaldo válida/);
    assert.match(await p.locator("#stageClock").innerText(),/NOCHE 5/);
    const after=await read(p);assert.equal(JSON.parse(after.primary).clock.night,resumed.clock.night);assert.equal(after.backup,backupRaw);assert.deepEqual(await writeLog(),[key]);
    assert.equal(JSON.parse(after.primary).mechanics.health,resumed.mechanics.health);
    await p.screenshot({path:"rework-c42-nested-save-"+layout.id+"-recovered.png"});
    await menu(p);
    // Unknown runtime failure during migration, injected only in this
    // disposable QA page. Incomplete in-memory state must never be saved.
    const prior=await read(p),priorWrites=await writeLog();
    await p.evaluate(()=>{const original=VTM_MECHANICS.init;window.__qaRestoreMechanics=()=>{VTM_MECHANICS.init=original;};VTM_MECHANICS.init=g=>{g.history.unshift("QA carga parcial");throw Error("QA migration failure");};});
    await p.locator("#continueGame").click();
    assert(await p.locator("#welcome").isVisible());assert.match(await p.locator("#portable-save-status").innerText(),/No se pudo abrir.*No se guardará una carga incompleta/);
    await life();assert.deepEqual(await read(p),prior);assert.deepEqual(await writeLog(),priorWrites);
    await p.screenshot({path:"rework-c42-nested-save-"+layout.id+"-fail-closed.png"});
    await p.evaluate(()=>window.__qaRestoreMechanics());await resume(p);
    assert.equal(await p.locator("#portable-save-status").textContent(),"");
    report.nestedMechanicsRecovery.push({layout:layout.id,cancelNoWrites:true,backupPreserved:true,recoveredNight:JSON.parse(after.primary).clock.night,unknownFailureNoWrites:true,retryLoaded:true});
   }finally{await testContext.close();}
  }
  assert.deepEqual(errors,[]);
  report.ok=true;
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
