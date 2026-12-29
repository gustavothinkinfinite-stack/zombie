"use strict";
// Fictional RPG QA. Synthetic initial save fixes the game position/night/pressure;
// all subsequent hunt, refusal, frenzy, and reload actions use actual runtime UI.
const {chromium}=require("playwright"),assert=require("node:assert/strict"),fs=require("node:fs");
const url="http://127.0.0.1:4173/",key="cronicas-paris-ghoul-v1";
const cases=[
 {name:"quiet-exact",minute:335,blood:5,blocked:["Contener la Bestia"],available:["Caza habitual","Ceder a la urgencia"],commit:"Caza habitual",time:25,success:true,rollover:true},
 {name:"quiet-too-late",minute:346,blood:1,allBlocked:true},
 {name:"pressure-exact",minute:330,blood:5,pressure:true,blocked:["Contener la Bestia"],available:["Caza habitual","Ceder a la urgencia"],commit:"Caza habitual",time:30,success:true,rollover:true},
 {name:"pressure-same-night",minute:335,blood:5,pressure:true,blocked:["Contener la Bestia","Caza habitual"],available:["Ceder a la urgencia"],commit:"Ceder a la urgencia",time:20,success:false,rollover:false},
 {name:"pressure-too-late",minute:341,blood:1,pressure:true,allBlocked:true},
 {name:"frenzy-window",minute:340,blood:1,blocked:["Contener la Bestia","Caza habitual"],available:["Ceder a la urgencia"],frenzy:true,commit:"Continuar con la Bestia · Ceder a la urgencia",time:15,success:true,rollover:false},
 {name:"ghoul-no-hunt",minute:335,blood:0,ghoul:true}
];
(async()=>{
 const browser=await chromium.launch({headless:true}),results=[];
 try{
  for(const test of cases){
   const context=await browser.newContext({viewport:{width:1280,height:900},reducedMotion:"reduce"}),page=await context.newPage(),errors=[],result={name:test.name,minute:test.minute};
   try{
    page.on("pageerror",e=>errors.push(String(e)));
    await page.addInitScript(k=>{
     const set=Storage.prototype.setItem;
     window.__huntWrites=0;
     Storage.prototype.setItem=function(name,...args){if(this===localStorage&&[k,k+"-backup"].includes(name))window.__huntWrites++;return set.call(this,name,...args);};
    },key);
    await page.goto(url,{waitUntil:"load"});
    await page.evaluate(({k,test})=>{
     const d=window.VTM_DATA,attr=Object.fromEntries(Object.values(d.attributes).flat().map(n=>[n,4])),skills=Object.fromEntries(Object.values(d.abilities).flat().map(n=>[n,3])),backgrounds=Object.fromEntries(d.backgrounds.map(n=>[n,0]));
     const character={name:"QA C42A",concept:"Investigador",nature:"Superviviente",demeanor:"Protector",clan:"Gangrel",attr,skills,backgrounds,virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:7,willpower:5,disciplines:test.ghoul?{}:{Animalismo:1,Fortaleza:1,Protean:1},appearance:window.VTM_APPEARANCE.normalize()};
     const g={version:1,character,scene:"venue",district:"bastilla",venue:"bastilla",x:388,y:82,appreciation:30,activeQuest:null,readyReport:null,questIndex:1,history:["QA historia previa"],embraced:!test.ghoul,initialDisciplines:{status:"complete"},hasSpoken:true,disciplineSpent:0,observed:{},arc:{clues:[],outcome:null,visited:[]},relations:{dupont:0},exposure:0,cityPos:{x:46,y:267},flags:{},npcRelations:{lucien:0,ingrid:0},npcFlags:{},knownNpcs:[],access:{elysee:true},sideQuests:{},factions:{camarilla:0,brujah:0,nosferatu:0,tremere:0},clock:{night:4,minutes:test.minute},mechanics:{health:7,blood:test.blood,will:5},story:{xp:8,totalXp:12},conspiracy:{started:true,chapter:4,ending:"silence",endedNight:3,revealed:false,history:[]},elizabeth:{hunters:false,status:"reported",evidence:["apartment"],history:[]}};
     const a=VTM_URBAN_LAYOUT.rooms["venue:bastilla"].anchors.display;g.x=a.x;g.y=a.y;
     if(test.pressure)g.cityConsequences={repression:{cells:{bastilla:{stage:"pressure",points:4,warningNight:3,lastIncident:3,lastTick:4}}}};
     localStorage.setItem(k,JSON.stringify(g));
    },{k:key,test});
    const read=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
    const raw=()=>page.evaluate(k=>({primary:localStorage.getItem(k),backup:localStorage.getItem(k+"-backup"),writes:__huntWrites}),key);
    const state=g=>({clock:g.clock,mechanics:g.mechanics,exposure:g.exposure,history:g.history,humanity:g.character.humanity,vitae:g.vitae,consequences:g.cityConsequences,court:g.court,story:g.story,embraced:g.embraced});
    const choice=t=>page.locator("#dialogOptions button").filter({hasText:t}).first();
    const body=()=>page.locator("#dialogText").innerText();
    const openActions=()=>page.locator("#actionsBtn").click();
    const open=async()=>{await openActions();await choice("Cazar · reponer Reserva de Sangre").click();};
    const reload=async()=>{
     await page.reload({waitUntil:"load"});await page.locator("#continueGame").click();await page.locator("#play").waitFor({state:"visible"});
     await page.evaluate(()=>{window.__moralCount=0;const orig=VTM_STORY.moralTest;VTM_STORY.moralTest=function(g,severity){window.__moralCount++;return orig(g,severity,()=>.99)};Math.random=()=>.99});
    };
    await reload();
    // Synchronize the initial stationary runtime state before taking any comparison.
    await page.locator("#manualSaveBtn").click();
    const start=await read();
    const actual=await page.evaluate(k=>{const g=JSON.parse(localStorage.getItem(k));return {role:VTM_NPCS.nearby(g)?.role,clear:VTM_PHYSICS.canStand(VTM_PHYSICS.sceneFor(g),g.x,g.y),pressure:VTM_CITY_CONSEQUENCES.repressionStatus(g)}},key);
    assert.equal(actual.role,"display");assert.equal(actual.clear,true);assert.equal(start.clock.minutes,test.minute);assert.equal(actual.pressure.extraMinutes,test.pressure?5:0);
    result.actualContext=actual;
    if(test.ghoul){
     await openActions();assert.equal(await choice("Cazar · reponer Reserva de Sangre").count(),0);
     assert.equal(start.embraced,false);assert.equal(start.mechanics.blood,0);
     result.ghoulNoHunt=true;
    }else if(test.allBlocked){
     await openActions();const b=choice("Cazar · reponer Reserva de Sangre");
     assert.equal(await b.isDisabled(),true);assert.match(await b.innerText(),/amanecer/);
     const before=await raw();await b.evaluate(el=>el.click());assert.deepEqual(await raw(),before);
     // Synthetic event on the disabled element tests the real handler's internal guard.
     const randomCalls=await b.evaluate(el=>{const orig=Math.random;let count=0;Math.random=()=>{count++;return .99};try{el.dispatchEvent(new MouseEvent("click",{bubbles:true,cancelable:true}))}finally{Math.random=orig}return count});
     assert.equal(randomCalls,0);assert.deepEqual(await raw(),before);assert.equal(await page.evaluate(()=>__moralCount),0);
     assert.match(await body(),/amanecer/);assert.equal(await choice("Caza habitual").count(),0);
     await page.locator("#dialogClose").click();await page.locator("#manualSaveBtn").click();
     assert.deepEqual(state(await read()),state(start),"all-blocked hunt changed in-memory state");
     result.allBlockedNoMutation=true;result.noRng=true;
    }else{
     await open();
     if(test.pressure)assert.match(await body(),/5 minutos adicionales/);
     for(const name of test.blocked){const b=choice(name);assert.equal(await b.isDisabled(),true);assert.match(await b.innerText(),/amanecer/);}
     for(const name of test.available){assert.equal(await choice(name).isEnabled(),true);}
     if(test.pressure&&test.minute===335)assert.match(await choice("Caza habitual").innerText(),/30 minutos completos/);
     await page.screenshot({path:"rework-c42a-"+test.name+"-options.png"});
     const before=await raw(),blocked=choice(test.blocked.at(-1));
     await blocked.evaluate(el=>el.click());assert.deepEqual(await raw(),before);
     const randomCalls=await blocked.evaluate(el=>{const orig=Math.random;let count=0;Math.random=()=>{count++;return .99};try{el.dispatchEvent(new MouseEvent("click",{bubbles:true,cancelable:true}))}finally{Math.random=orig}return count});
     assert.equal(randomCalls,0);assert.deepEqual(await raw(),before);assert.equal(await page.evaluate(()=>__moralCount),0);
     // Verify rejection did not mutate the actual in-memory game, even without a save.
     if(await page.locator("#dialog").isVisible())await page.locator("#dialogClose").click();
     await page.locator("#manualSaveBtn").click();assert.deepEqual(state(await read()),state(start));
     result.disabledAndForgedNoMutation=true;
     await open();
     if(test.frenzy){
      await page.evaluate(()=>Math.random=()=>0);
      await choice("Ceder a la urgencia").click();
      assert.match(await body(),/Todavía no comprometiste/);
      const fr=await read();assert.equal(fr.mechanics.huntHistory?.length||0,0);assert.equal(fr.vitae.frenzy.active,true);
      assert.equal(await choice("Continuar con la Bestia · Caza habitual").isDisabled(),true);
      assert.equal(await choice(test.commit).isEnabled(),true);
      const snap=await raw();await choice("Continuar con la Bestia · Caza habitual").evaluate(el=>el.click());assert.deepEqual(await raw(),snap);
      await page.screenshot({path:"rework-c42a-"+test.name+"-frenzy.png"});
      result.frenzyWithoutCommit=true;
     }
     await page.evaluate(ok=>Math.random=()=>ok?.99:0,test.success);
     await choice(test.commit).click();
     const g=await read(),record=g.mechanics.huntHistory.at(-1);
     assert.equal(g.mechanics.huntHistory.length,1);assert.equal(record.night,start.clock.night);
     assert.equal(record.success,test.success);assert.equal(record.approach,test.commit.includes("Caza habitual")?"normal":"reckless");
     assert.equal(record.underFrenzy,!!test.frenzy);
     if(test.pressure)assert.match(await body(),/añadió 5 minutos/);
     assert.equal(g.clock.night,start.clock.night+(test.rollover?1:0));
     assert.equal(g.clock.minutes,test.rollover?1200:start.clock.minutes+test.time);
     assert.equal(g.mechanics.blood,start.mechanics.blood+(test.success?3:0)-(test.rollover?1:0));
     assert.equal(g.mechanics.will,start.mechanics.will-(test.success?0:1));
     assert.equal(await page.evaluate(()=>__moralCount),test.commit.includes("Ceder a la urgencia")?1:0);
     const nightly=g.vitae.history.filter(x=>x.includes("El despertar consumió 1 punto(s) de vitae."));
     assert.equal(nightly.length,test.rollover?1:0);
     result.actual={clock:g.clock,oldNight:start.clock.night,record,blood:g.mechanics.blood,will:g.mechanics.will,exposure:g.exposure,nightlyCost:nightly.length,paidMinutes:test.time};
     await page.screenshot({path:"rework-c42a-"+test.name+"-result.png"});
     await reload();const restored=await read();
     assert.deepEqual(restored.mechanics.huntHistory,g.mechanics.huntHistory);
     assert.equal(restored.mechanics.blood,g.mechanics.blood);
     assert.deepEqual(restored.clock,g.clock);
     assert.equal(restored.vitae.history.filter(x=>x.includes("El despertar consumió 1 punto(s) de vitae.")).length,nightly.length);
     if(!test.rollover){await openActions();assert.equal(await choice("Cazar · reponer Reserva de Sangre").isDisabled(),true);assert.match(await choice("Cazar · reponer Reserva de Sangre").innerText(),/Ya cazaste/);}
     result.reloadNoDuplicate=true;
    }
    assert.deepEqual(errors,[]);result.ok=true;results.push(result);
   }catch(e){
    result.error=String(e);result.pageErrors=errors;results.push(result);
    await page.screenshot({path:"rework-c42a-"+test.name+"-failure.png"}).catch(()=>{});
    throw e;
   }finally{
    fs.writeFileSync("browser-hunt-dawn-window-probe.json",JSON.stringify(results,null,2)+"\n");
    console.log("C42A "+JSON.stringify(result));
    await context.close();
   }
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
