"use strict";
// Synthetic QA save only; actual same-origin pages, menus, save handlers and
// visible rest action. No cross-device sync, no user data.
const {chromium}=require("playwright"),assert=require("node:assert/strict"),fs=require("node:fs");
const key="cronicas-paris-ghoul-v1",url="http://127.0.0.1:4173/";
(async()=>{
 const browser=await chromium.launch({headless:true}),results=[];
 try{
  for(const layout of [{id:"pc",viewport:{width:1280,height:900}},{id:"mobile",viewport:{width:390,height:844},hasTouch:true}]){
   const context=await browser.newContext({viewport:layout.viewport,hasTouch:!!layout.hasTouch,reducedMotion:"reduce"}),a=await context.newPage(),errors=[],result={layout:layout.id};let b;
   try{
    const observe=p=>p.on("pageerror",e=>errors.push(String(e)));observe(a);
    await a.addInitScript(k=>{
     const original=Storage.prototype.setItem;
     window.__activeQAWrites=0;
     Storage.prototype.setItem=function(name,...args){if(this===localStorage&&[k,k+"-backup"].includes(name))window.__activeQAWrites++;return original.call(this,name,...args);};
    },key);
    await a.goto(url,{waitUntil:"load"});
    await a.evaluate(k=>{
     const D=VTM_DATA;
     const g={version:1,character:{name:"QA pestañas activas",clan:"Toreador",concept:"Investigador",nature:"Superviviente",demeanor:"Protector",attr:Object.fromEntries(Object.values(D.attributes).flat().map(n=>[n,3])),skills:Object.fromEntries(Object.values(D.abilities).flat().map(n=>[n,2])),backgrounds:{},disciplines:{},virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:7,willpower:5,appearance:VTM_APPEARANCE.normalize()},scene:"house",x:240,y:220,appreciation:30,questIndex:2,embraced:false,hasSpoken:true,clock:{night:4,minutes:1215},mechanics:{health:7,blood:0,will:5},arc:{clues:[],visited:[],outcome:null},story:{xp:8,totalXp:12},cityPos:{x:46,y:267},history:["Punto inicial de la prueba"]};
     localStorage.setItem(k,JSON.stringify(g));
    },key);
    const read=p=>p.evaluate(k=>({primary:localStorage.getItem(k),backup:localStorage.getItem(k+"-backup")}),key);
    const writes=()=>a.evaluate(()=>__activeQAWrites);
    const resume=async p=>{await p.locator("#continueGame").click();await p.locator("#play").waitFor({state:"visible"});};
    const menu=async p=>{await p.locator("#titleBtn").click();await p.locator("#welcome").waitFor({state:"visible"});};
    const night=p=>p.locator("#stageClock").innerText();
    const choice=(p,label)=>p.locator("#dialogOptions button").filter({hasText:label});
    await a.reload({waitUntil:"load"});await resume(a);assert.match(await night(a),/NOCHE 4/);
    b=await context.newPage();observe(b);await b.goto(url,{waitUntil:"load"});await resume(b);assert.match(await night(b),/NOCHE 4/);
    // Both remain ACTIVE. B performs real rest and saves its actual new night.
    await b.locator("#restNightBtn").click();await choice(b,"Descansar y avanzar una noche").click();
    assert.match(await night(b),/NOCHE 5/);const written=await read(b),advanced=JSON.parse(written.primary);
    assert.equal(advanced.clock.night,5);assert.equal(JSON.parse(written.backup).clock.night,4);
    assert(advanced.history.some(x=>x.includes("Descansaste hasta el inicio de la noche 5")));
    result.actualRest={primary:advanced.clock.night,backup:JSON.parse(written.backup).clock.night};
    const count=await writes();
    // Deterministic lifecycle dispatch even when headless keeps documents
    // visible. Both pages still have real independent active runtime state.
    await a.evaluate(()=>window.dispatchEvent(new Event("blur")));
    assert.deepEqual(await read(b),written);assert.equal(await writes(),count);
    await a.evaluate(()=>{
     const own=Object.getOwnPropertyDescriptor(document,"hidden");
     Object.defineProperty(document,"hidden",{configurable:true,value:true});
     try{document.dispatchEvent(new Event("visibilitychange"))}
     finally{if(own)Object.defineProperty(document,"hidden",own);else delete document.hidden;}
    });
    assert.deepEqual(await read(b),written);assert.equal(await writes(),count);
    assert.match(await night(a),/NOCHE 4/);
    result.activeLifecycleNoWrites=true;
    const banner=a.locator("#saveStatus");
    assert(await banner.isVisible());assert.match(await banner.innerText(),/otra pestaña.*No se sobrescribió/);
    assert.equal(await banner.getAttribute("role"),"alert");
    // B intentionally leaves its game after the active-active test to avoid
    // its own ordinary blur writes invalidating the following byte comparison.
    await menu(b);const latest=await read(b);assert.equal(JSON.parse(latest.primary).clock.night,5);
    await a.bringToFront();await a.locator("#manualSaveBtn").click();
    assert.deepEqual(await read(a),latest);assert.equal(await writes(),count);assert.match(await a.locator("#notice").innerText(),/otra pestaña.*No se sobrescribió/);
    await a.screenshot({path:"rework-active-tab-"+layout.id+"-conflict.png",fullPage:false});
    let canceled="",approved="";
    a.once("dialog",async d=>{canceled=d.message();await d.dismiss()});
    await a.locator("#titleBtn").click();assert.match(canceled,/Se perderán los cambios sin guardar/);
    assert.match(await night(a),/NOCHE 4/);assert.equal(await a.locator("#play").isVisible(),true);assert.deepEqual(await read(a),latest);
    a.once("dialog",async d=>{approved=d.message();await d.accept()});
    await a.locator("#titleBtn").click();await a.locator("#welcome").waitFor({state:"visible"});
    assert.match(approved,/Se perderán los cambios sin guardar/);assert.deepEqual(await read(a),latest);assert.equal(await writes(),count);
    await resume(a);assert.match(await night(a),/NOCHE 5/);
    const resumed=JSON.parse((await read(a)).primary);
    assert.equal(resumed.clock.night,5);assert(resumed.history.some(x=>x.includes("Descansaste hasta el inicio de la noche 5")));
    assert.deepEqual(errors,[]);
    result.explicitCancelRetained=true;result.approvedMenuRecovered=true;result.resumedNight=5;
    await a.screenshot({path:"rework-active-tab-"+layout.id+"-resumed.png",fullPage:false});
    assert.equal(await banner.isVisible(),false,"verified recovery clears previous warning");
    // Simulate quota/storage denial after a valid save, without changing
    // any real user data. Actual rest handler emits ordinary story feedback.
    await a.evaluate(k=>{
     const original=Storage.prototype.setItem;
     window.__qaRestoreSaveWrite=()=>{Storage.prototype.setItem=original};
     Storage.prototype.setItem=function(name,...args){if(this===localStorage&&[k,k+"-backup"].includes(name))throw new DOMException("QA write denied","QuotaExceededError");return original.call(this,name,...args);};
    },key);
    const beforeFail=await read(a);
    await a.locator("#restNightBtn").click();await choice(a,"Descansar y avanzar una noche").click();
    assert.match(await night(a),/NOCHE 6/);assert.deepEqual(await read(a),beforeFail);
    assert.match(await banner.innerText(),/No se pudo guardar.*No la cierres/);
    assert.doesNotMatch(await a.locator("#notice").innerText(),/No se pudo guardar/,"story feedback remains independent");
    // In vertical mobile the rest button may be far below the canvas.
    // A persistent sticky warning must be visible without scrolling up.
    const bounds=await banner.evaluate(e=>{const r=e.getBoundingClientRect();return {top:r.top,bottom:r.bottom,left:r.left,right:r.right,width:innerWidth,height:innerHeight};});
    assert(bounds.top>=-1&&bounds.bottom<=bounds.height+1&&bounds.left>=-1&&bounds.right<=bounds.width+1,JSON.stringify(bounds));
    await a.screenshot({path:"rework-active-tab-"+layout.id+"-persistent-save-warning.png",fullPage:false});
    await a.waitForTimeout(5000);assert(await banner.isVisible(),"warning persists beyond narrative toast");
    await a.evaluate(()=>window.__qaRestoreSaveWrite());
    await a.locator("#manualSaveBtn").click();assert.equal(await banner.isVisible(),false);
    assert.equal(JSON.parse((await read(a)).primary).clock.night,6);
    assert.deepEqual(errors,[]);
    result.persistedSaveWarning=true;result.quotaRetrySavedNight=6;result.ok=true;
   }catch(e){result.error=String(e);result.pageErrors=errors;await a.screenshot({path:"rework-active-tab-"+layout.id+"-failure.png"}).catch(()=>{});throw e;}
   finally{results.push(result);fs.writeFileSync("browser-active-tab-save-conflict-probe.json",JSON.stringify(results,null,2)+"\n");console.log(JSON.stringify(result));await context.close();}
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
