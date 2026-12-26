"use strict";
/* C27A integration browser proof: disposable synthetic save, real hunt/rest across consecutive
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
    const character={name:"QA orientación local",concept:"Investigador",nature:"Superviviente",demeanor:"Protector",clan:"Gangrel",attr,skills,backgrounds,virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:7,willpower:5,disciplines:{Animalismo:1,Fortaleza:1,Protean:1},appearance:window.VTM_APPEARANCE.normalize()};
    const g={version:1,character,scene:"house",x:240,y:155,appreciation:30,activeQuest:null,readyReport:null,questIndex:1,history:["QA historia previa"],embraced:true,initialDisciplines:{status:"complete"},hasSpoken:true,disciplineSpent:0,observed:{},arc:{clues:[],outcome:null,visited:[]},relations:{dupont:0},exposure:16,cityPos:{x:46,y:267},venue:null,flags:{},npcRelations:{lucien:1,ingrid:0},npcFlags:{},knownNpcs:["lucien"],access:{elysee:true},sideQuests:{},factions:{camarilla:0,brujah:0,nosferatu:0,tremere:0},clock:{night:2,minutes:1200},mechanics:{health:7,blood:5,will:5},story:{xp:8,totalXp:12},conspiracy:{started:true,chapter:4,ending:"silence",endedNight:3,revealed:false,history:[]},elizabeth:{hunters:false,status:"reported",evidence:["apartment"],history:[]}};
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
   g=await hunt();assert.deepEqual(g.cityConsequences.repression.cells.bastilla.feedingNights,[2,3]);const reports=g.cityConsequences.reports.length;
   next=await rest();assert.equal(next.clock.night,4);g=await district();const source=await page.evaluate(k=>VTM_HUNTERS.source(JSON.parse(localStorage.getItem(k))),key);assert.equal(source.origin,"feeding-pressure");assert.equal(g.cityLife?.surveillanceEpisodes?.length||0,0);assert.equal(g.hunters.follower.mode,"watch");assert.equal(g.cityConsequences.repression.cells.bastilla.feedingWatchNight,4);assert.ok(!g.combat?.active);assert.equal(g.cityConsequences.reports.length,reports);assert.equal(await page.evaluate(k=>VTM_HUNTERS.canFight(JSON.parse(localStorage.getItem(k)),VTM_PHYSICS),key),false);
   const id=g.hunters.follower.source;await page.screenshot({path:"rework-hunt-pressure-watch.png"});await reload();await page.locator("#manualSaveBtn").click();g=await read();assert.equal(g.hunters.follower.source,id);assert.equal(g.hunters.history.length,1);assert.equal(g.cityConsequences.reports.length,reports);
   // Synthetic physical position only; follower state and time remain untouched.
   // Let the live renderer/step create the actual concern before intervening.
   const visibleSpot=await page.evaluate(k=>{const g=JSON.parse(localStorage.getItem(k)),P=VTM_PHYSICS,H=VTM_HUNTERS,p=g.hunters.follower,scene=P.sceneFor(g),pts=[];for(let y=55;y<=275;y+=3)for(let x=25;x<=455;x+=3){const d=Math.hypot(x-p.x,y-p.y);if(d>=76&&d<=94&&P.canStand(scene,x,y,8)&&H.sight(P,scene,p.x,p.y,x,y))pts.push({x,y,d});}pts.sort((a,b)=>b.d-a.d);if(!pts.length)throw Error("No clear fixture position");Object.assign(g,pts[0]);sessionStorage.setItem("__postVerdictQa",JSON.stringify(g));return pts[0];},key);
   await reload();
   await page.waitForFunction(k=>{const g=JSON.parse(localStorage.getItem(k));return !!g.hunters?.concerns?.[g.hunters?.follower?.source||Object.keys(g.hunters?.concerns||{})[0]];},key,{timeout:12000});
   g=await read();const concern=g.hunters.concerns[id];assert.equal(concern.status,"pending");assert.equal(concern.origin,"feeding-pressure");await page.screenshot({path:"rework-c27a-watch-concern.png"});
   // Enter the actual door by E after placing the synthetic player at
   // the measured district venue anchor. No modification of the follower.
   await page.evaluate(k=>{const g=JSON.parse(localStorage.getItem(k)),a=VTM_URBAN_LAYOUT.byId.bastilla.anchors.venue;Object.assign(g,{x:a.x,y:a.y});sessionStorage.setItem("__postVerdictQa",JSON.stringify(g));},key);await reload();await interact();g=await read();assert.equal(g.scene,"venue");assert.equal(g.venue,"bastilla");assert.equal(g.venueReturn.district,"bastilla");
   await position("bastilla","npc",1320);
   await page.locator("#actionsBtn").click();await choice("Mascarada y vigilancia").click();
   const before=await read(),points=before.cityConsequences.repression.cells.bastilla.points,priorReports=before.cityConsequences.reports,priorCourt=before.court,priorXp=before.story.xp,priorRelation=before.npcRelations,priorAccess=before.access,priorExposure=before.exposure;
   assert.ok(points>=2);assert.equal(await choice("Relatar la vigilancia y pedir orientación a Lucien").count(),1);
   // Save the genuine pre-intervention context for a disposable failure
   // branch. This preserves real prior hunt reports and real concern.
   const checkpoint=JSON.parse(JSON.stringify(before));
   await page.evaluate(()=>Math.random=()=>.99);await choice("Relatar la vigilancia y pedir orientación a Lucien").click();let after=await read();
   assert.equal(after.clock.minutes,before.clock.minutes+20);assert.equal(after.cityConsequences.repression.cells.bastilla.points,points-2);assert.equal(after.hunters.concerns[id].status,"helped");assert.equal(after.story.xp,priorXp);assert.deepEqual(after.npcRelations,priorRelation);assert.deepEqual(after.access,priorAccess);assert.equal(after.exposure,priorExposure);assert.deepEqual(after.cityConsequences.reports,priorReports);assert.deepEqual(after.court,priorCourt);if(before.hunters.follower?.source===id&&!before.hunters.resolved[id])assert.equal(after.hunters.resolved[id],"supported");else assert.equal(after.hunters.resolved[id],before.hunters.resolved[id]);
   await page.screenshot({path:"rework-c27a-watch-supported.png"});await reload();assert.equal((await read()).hunters.concerns[id].status,"helped");await page.locator("#actionsBtn").click();await choice("Mascarada y vigilancia").click();assert.equal(await choice("Relatar la vigilancia y pedir orientación").count(),0);
   // Restore only the isolated synthetic checkpoint for resistance.
   await page.evaluate(v=>sessionStorage.setItem("__postVerdictQa",JSON.stringify(v)),checkpoint);await reload();await page.locator("#actionsBtn").click();await choice("Mascarada y vigilancia").click();await page.evaluate(()=>Math.random=()=>0);await choice("Relatar la vigilancia y pedir orientación a Lucien").click();after=await read();assert.equal(after.clock.minutes,checkpoint.clock.minutes+20);assert.equal(after.cityConsequences.repression.cells.bastilla.points,points);assert.equal(after.hunters.concerns[id].status,"pending");assert.equal(after.hunters.resolved[id],checkpoint.hunters.resolved[id]);assert.deepEqual(after.cityConsequences.reports,priorReports);assert.equal(after.story.xp,priorXp);await reload();await page.locator("#actionsBtn").click();await choice("Mascarada y vigilancia").click();assert.equal(await choice("Relatar la vigilancia y pedir orientación").count(),0);
   results={realTwoHunts:true,actualConcern:true,enteredMeasuredVenue:true,successMinutes:20,localPressureDelta:2,noNewPrivilege:true,reloadUnique:true,resisted:true,ordinaryReportPreserved:true,identityUnknown:true};

  }finally{await context.close()}
  assert.deepEqual(errors,[]);fs.writeFileSync("browser-c27a-watch-support-probe.json",JSON.stringify(results,null,2));console.log("C27A WATCH SUPPORT "+JSON.stringify(results));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});