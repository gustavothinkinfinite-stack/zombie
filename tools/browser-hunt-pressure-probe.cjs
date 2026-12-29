"use strict";
/* C23B integration browser proof: one artificial save, real hunt/rest across consecutive
 * nights, UI-only hunt/rest choices. Positioning is a synthetic fixture, not a walking
 * test; semantic anchors come from integrated art/physics, never engine calls
 * to activate/resolve chapters. No user data or production URL.
 */
const {chromium}=require("playwright"),assert=require("node:assert/strict"),fs=require("node:fs");
const url="http://127.0.0.1:4173/",key="cronicas-paris-ghoul-v1",rev="Las cenizas de la Revolución",tun="Los secretos bajo París";
(async()=>{
 const browser=await chromium.launch({headless:true}),errors=[];let results={};
 try{
  const context=await browser.newContext({viewport:{width:1280,height:900},reducedMotion:"reduce"});
  try{
   const page=await context.newPage();page.on("pageerror",e=>errors.push(String(e)));
   await page.goto(url,{waitUntil:"load"});
   await page.evaluate(k=>{
    const d=window.VTM_DATA,attr=Object.fromEntries(Object.values(d.attributes).flat().map(n=>[n,4])),skills=Object.fromEntries(Object.values(d.abilities).flat().map(n=>[n,3])),backgrounds=Object.fromEntries(d.backgrounds.map(n=>[n,0]));
    const character={name:"QA presión local",concept:"Investigador",nature:"Superviviente",demeanor:"Protector",clan:"Gangrel",attr,skills,backgrounds,virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:7,willpower:5,disciplines:{Animalismo:1,Fortaleza:1,Protean:1},appearance:window.VTM_APPEARANCE.normalize()};
    const g={version:1,character,scene:"house",x:240,y:155,appreciation:30,activeQuest:null,readyReport:null,questIndex:1,history:["QA historia previa"],embraced:true,initialDisciplines:{status:"complete"},hasSpoken:true,disciplineSpent:0,observed:{},arc:{clues:[],outcome:null,visited:[]},relations:{dupont:0},exposure:16,cityPos:{x:46,y:267},venue:null,flags:{},npcRelations:{lucien:0,ingrid:0},npcFlags:{},knownNpcs:[],access:{elysee:true},sideQuests:{},factions:{camarilla:0,brujah:0,nosferatu:0,tremere:0},clock:{night:2,minutes:1200},mechanics:{health:7,blood:5,will:5},story:{xp:8,totalXp:12},conspiracy:{started:true,chapter:4,ending:"silence",endedNight:3,revealed:false,history:[]},elizabeth:{hunters:false,status:"reported",evidence:["apartment"],history:[]}};
    localStorage.setItem(k,JSON.stringify(g));
   },key);
   await page.addInitScript(k=>{const data=sessionStorage.getItem("__postVerdictQa");if(data){localStorage.setItem(k,data);sessionStorage.removeItem("__postVerdictQa");}},key);
   const read=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
   async function reload(){await page.reload({waitUntil:"load"});await page.locator("#continueGame").click();await page.locator("#play").waitFor({state:"visible"});await page.evaluate(()=>Math.random=()=>.99)}
   const choice=label=>page.locator("#dialogOptions button").filter({hasText:label});
   const journal=()=>page.locator("#journalBtn").click(),closeJournal=()=>page.locator("#journalClose").click();
   const startChapter=async title=>{await journal();await page.locator("#journalDetail button").filter({hasText:"Abrir capítulo · "+title}).click();await closeJournal()};
   const interact=async()=>{await page.locator("#world").focus();await page.keyboard.press("e");};
   async function position(place,role,minutes=null){
    // Scan presentation/collision providers to place fixture at a current
    // semantic approach. No hardcoded pilot coordinates; no gameplay action.
    const pos=await page.evaluate(({key,place,role,minutes})=>{
     const g=JSON.parse(localStorage.getItem(key)),P=window.VTM_PHYSICS,N=window.VTM_NPCS;
     if(place==="refuge"){g.scene="house";g.venue=null;g.x=240;g.y=155;}
     else{
      g.scene="venue";g.venue=place;
      const scene=P.sceneFor(g),opts=[];
      for(let y=50;y<=275;y+=3)for(let x=20;x<=460;x+=3){
       g.x=x;g.y=y;const near=N.nearby(g);
       if(near?.role===role&&P.canStand(scene,x,y))opts.push({x,y,d:Number.isFinite(near.d)?near.d:0});
      }
      opts.sort((a,b)=>a.d-b.d);
      if(!opts.length)throw Error("No hay posición física para "+place+" / "+role);
      Object.assign(g,{x:opts[0].x,y:opts[0].y});
     }
     if(Number.isFinite(minutes))g.clock.minutes=minutes;
     sessionStorage.setItem("__postVerdictQa",JSON.stringify(g));return {scene:g.scene,venue:g.venue,x:g.x,y:g.y};
    },{key,place,role,minutes});
    await reload();
    if(place!=="refuge"){const actual=await page.evaluate(k=>window.VTM_NPCS.nearby(JSON.parse(localStorage.getItem(k)))?.role,key);assert.equal(actual,role,JSON.stringify(pos));}
    return pos;
   }
   const hunt=async()=>{await position("bastilla","display",1200);await page.evaluate(()=>Math.random=()=>0);await page.locator("#actionsBtn").click();await choice("Cazar · reponer Reserva de Sangre").click();const preview=await page.locator("#dialogText").innerText();assert.match(preview,/silueta desconocida/i);await choice("Ceder a la urgencia de la Bestia").click();const g=await read();assert.equal(g.mechanics.huntHistory.at(-1).success,false);assert.equal(g.mechanics.huntHistory.at(-1).approach,"reckless");await page.locator("#dialogClose").click();return g;};
   const rest=async()=>{await position("refuge","refuge");await page.locator("#restNightBtn").click();await choice("Descansar y avanzar una noche").click();return read();};
   const district=async()=>{await page.evaluate(k=>{const g=JSON.parse(localStorage.getItem(k));g.scene="district";g.district="bastilla";g.venue=null;g.x=240;g.y=195;sessionStorage.setItem("__postVerdictQa",JSON.stringify(g));},key);await reload();await page.locator("#manualSaveBtn").click();return read();};
   await reload();let g=await hunt();assert.deepEqual(g.cityConsequences.repression.cells.bastilla.feedingNights,[2]);let next=await rest();assert.equal(next.clock.night,3);g=await district();assert.equal(g.hunters?.follower||null,null);assert.equal(await page.evaluate(k=>VTM_HUNTERS.source(JSON.parse(localStorage.getItem(k))),key),null);
   g=await hunt();assert.deepEqual(g.cityConsequences.repression.cells.bastilla.feedingNights,[2,3]);assert.equal(g.cityConsequences.repression.cells.bastilla.feedingWatchNight,0,"The current hunt is not a second previous-night incident");const reports=g.cityConsequences.reports.length;
   next=await rest();assert.equal(next.clock.night,4);g=await district();const source=await page.evaluate(k=>VTM_HUNTERS.source(JSON.parse(localStorage.getItem(k))),key);assert.equal(source.origin,"feeding-pressure");assert.equal(g.cityLife?.surveillanceEpisodes?.length||0,0);assert.equal(g.hunters.follower.mode,"watch");assert.equal(g.cityConsequences.repression.cells.bastilla.feedingWatchNight,4);assert.ok(!g.combat?.active);assert.equal(g.cityConsequences.reports.length,reports);assert.equal(await page.evaluate(k=>VTM_HUNTERS.canFight(JSON.parse(localStorage.getItem(k)),VTM_PHYSICS),key),false);
   const id=g.hunters.follower.source;await page.screenshot({path:"rework-hunt-pressure-watch.png"});await reload();await page.locator("#manualSaveBtn").click();g=await read();assert.equal(g.hunters.follower.source,id);assert.equal(g.hunters.history.length,1);assert.equal(g.cityConsequences.reports.length,reports);
   const nightFour=structuredClone(g);
   next=await rest();assert.equal(next.clock.night,5);g=await district();assert.equal(await page.evaluate(k=>VTM_HUNTERS.source(JSON.parse(localStorage.getItem(k))),key),null);assert.equal(g.hunters.follower||null,null);assert.equal(g.hunters.resolved[id],"expired");
   // Preserve the preceding no-third-hunt expiry scenario. Resume the exact
   // prior playable save for a separate branch and perform the third hunt from
   // the real dialogue, rather than adding synthetic incidents to state.
   await page.evaluate(g=>sessionStorage.setItem("__postVerdictQa",JSON.stringify(g)),nightFour);await reload();
   g=await hunt();assert.equal(g.clock.night,4);assert.deepEqual(g.cityConsequences.repression.cells.bastilla.feedingNights,[2,3,4]);assert.equal(g.cityConsequences.repression.cells.bastilla.feedingWatchNight,4);
   g=await district();const continued=await page.evaluate(k=>{const g=JSON.parse(localStorage.getItem(k));return {source:VTM_HUNTERS.source(g),position:VTM_HUNTERS.position(g)}},key);
   assert.equal(continued.source.origin,"feeding-pressure");assert.ok(continued.position);assert.equal(g.hunters.follower.source,id);assert.equal(g.hunters.history.filter(s=>s.includes("una silueta apareció")).length,1);assert.equal(g.cityConsequences.reports.length,reports+1);
   await page.screenshot({path:"rework-hunt-pressure-third-continuity.png"});
   await reload();await page.locator("#manualSaveBtn").click();g=await read();assert.equal(g.hunters.follower.source,id);assert.equal(g.hunters.history.filter(s=>s.includes("una silueta apareció")).length,1);
   next=await rest();assert.equal(next.clock.night,5);g=await district();const newSource=await page.evaluate(k=>VTM_HUNTERS.source(JSON.parse(localStorage.getItem(k))),key);
   assert.equal(newSource.origin,"feeding-pressure");assert.equal(g.hunters.follower.source,"4:bastilla");assert.notEqual(g.hunters.follower.source,id);assert.equal(g.hunters.resolved[id],"expired");assert.equal(g.cityLife?.surveillanceEpisodes?.length||0,0);assert.ok(!g.combat?.active);assert.equal(g.cityConsequences.reports.length,reports+1);
   results={oneIncidentNoWatcher:true,twoSeparateNightIncidents:true,nightRestActual:true,neutralObserver:true,identityUnknown:true,reloadNoDuplicate:true,expired:true,thirdHunt:{noPrematureNote:true,actualThirdHunt:true,sameWatcherAndSource:true,reloadNoDuplicate:true,previousExpired:true,newNightDistinctEpisode:true,noInventedIdentity:true,noDuplicateReports:true}};
  }finally{await context.close()}
  assert.deepEqual(errors,[]);fs.writeFileSync("browser-hunt-pressure-probe.json",JSON.stringify(results,null,2));console.log("HUNT PRESSURE "+JSON.stringify(results));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});