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
    const character={name:"QA presión local",concept:"Investigador",nature:"Superviviente",demeanor:"Protector",clan:"Toreador",attr,skills,backgrounds,virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:7,willpower:5,disciplines:{Auspex:1,Presencia:2,Celeridad:1},appearance:window.VTM_APPEARANCE.normalize()};
    const g={version:1,character,scene:"house",x:240,y:155,appreciation:30,activeQuest:null,readyReport:null,questIndex:1,history:["QA historia previa"],embraced:true,initialDisciplines:{status:"complete"},hasSpoken:true,disciplineSpent:0,observed:{},arc:{clues:[],outcome:null,visited:[]},relations:{dupont:0},exposure:16,cityPos:{x:46,y:267},venue:null,flags:{},npcRelations:{lucien:1,ingrid:0},npcFlags:{},knownNpcs:["lucien"],access:{elysee:true},sideQuests:{},factions:{camarilla:0,brujah:0,nosferatu:0,tremere:0},clock:{night:2,minutes:1200},mechanics:{health:7,blood:5,will:5},story:{xp:8,totalXp:12},conspiracy:{started:true,chapter:4,ending:"silence",endedNight:3,revealed:false,history:[]},elizabeth:{hunters:false,status:"reported",evidence:["apartment"],history:[]}};
    localStorage.setItem(k,JSON.stringify(g));
   },key);
   await page.addInitScript(k=>{const data=sessionStorage.getItem("__c32QA");if(data){localStorage.setItem(k,data);sessionStorage.removeItem("__c32QA");}},key);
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
     sessionStorage.setItem("__c32QA",JSON.stringify(g));return {scene:g.scene,venue:g.venue,x:g.x,y:g.y};
    },{key,place,role,minutes});
    await reload();
    if(place!=="refuge"){const actual=await page.evaluate(k=>window.VTM_NPCS.nearby(JSON.parse(localStorage.getItem(k)))?.role,key);assert.equal(actual,role,JSON.stringify(pos));}
    return pos;
   }
   const hunt=async()=>{await position("bastilla","display",1200);await page.evaluate(()=>Math.random=()=>0);await page.locator("#actionsBtn").click();await choice("Cazar · reponer Reserva de Sangre").click();const preview=await page.locator("#dialogText").innerText();assert.match(preview,/silueta desconocida/i);await choice("Ceder a la urgencia de la Bestia").click();const g=await read();assert.equal(g.mechanics.huntHistory.at(-1).success,false);assert.equal(g.mechanics.huntHistory.at(-1).approach,"reckless");await page.locator("#dialogClose").click();return g;};
   const rest=async()=>{await position("refuge","refuge");await page.locator("#restNightBtn").click();await choice("Descansar y avanzar una noche").click();return read();};
   const district=async()=>{await page.evaluate(k=>{const g=JSON.parse(localStorage.getItem(k));g.scene="district";g.district="bastilla";g.venue=null;g.x=240;g.y=195;sessionStorage.setItem("__c32QA",JSON.stringify(g));},key);await reload();await page.locator("#manualSaveBtn").click();return read();};
   await reload();let g=await hunt();assert.deepEqual(g.cityConsequences.repression.cells.bastilla.feedingNights,[2]);let next=await rest();assert.equal(next.clock.night,3);g=await district();assert.equal(g.hunters?.follower||null,null);assert.equal(await page.evaluate(k=>VTM_HUNTERS.source(JSON.parse(localStorage.getItem(k))),key),null);
   g=await hunt();assert.deepEqual(g.cityConsequences.repression.cells.bastilla.feedingNights,[2,3]);const reports=g.cityConsequences.reports.length;
   next=await rest();assert.equal(next.clock.night,4);g=await district();const source=await page.evaluate(k=>VTM_HUNTERS.source(JSON.parse(localStorage.getItem(k))),key);assert.equal(source.origin,"feeding-pressure");assert.equal(g.cityLife?.surveillanceEpisodes?.length||0,0);assert.equal(g.hunters.follower.mode,"watch");assert.equal(g.cityConsequences.repression.cells.bastilla.feedingWatchNight,4);assert.ok(!g.combat?.active);assert.equal(g.cityConsequences.reports.length,reports);assert.equal(await page.evaluate(k=>VTM_HUNTERS.canFight(JSON.parse(localStorage.getItem(k)),VTM_PHYSICS),key),false);
   const open=async()=>{await page.locator("#actionsBtn").click();await choice("Mascarada y vigilancia").click();},close=()=>page.locator("#dialogClose").click();
   await open();assert.equal(await choice("Auspex I · percibir").count(),0);assert.equal(await choice("Presencia I · buscar").count(),0);assert.equal(await choice("Dar una explicación a").count(),0);await close();
   await page.evaluate(k=>{const g=JSON.parse(localStorage.getItem(k));g.scene="paris";g.district=null;g.venue=null;g.x=46;g.y=269;sessionStorage.setItem("__c32QA",JSON.stringify(g));},key);await reload();await open();assert.equal(await choice("Auspex I · percibir").count(),0);assert.equal(await choice("Presencia I · buscar").count(),0);assert.equal(await choice("Dar una explicación a").count(),0);await close();
   await position("bastilla","workfield",1320);await open();assert.equal(await choice("Auspex I · percibir").count(),0);assert.equal(await choice("Presencia I · buscar").count(),0);await close();
   await position("bastilla","npc",1300);await open();assert.equal(await choice("Auspex I · percibir").count(),1);await close();
   await position("bastilla","npc",185);await open();assert.equal(await choice("Auspex I · percibir").count(),0);await close(); // 03:05, Lucien shift ended
   await position("bastilla","npc",1320);await open();const stale=await choice("Auspex I · percibir").elementHandle();await close();
   // The held button is still an actual UI callback. Walk away physically before invoking it.
   const point=await page.evaluate(()=>VTM_URBAN_LAYOUT.rooms["venue:bastilla"].anchors.workfield),canvas=page.locator("#world"),box=await canvas.boundingBox();await page.evaluate(()=>{const P=VTM_PHYSICS,old=P.slide;window.__c32Motion=null;P.slide=function(scene,x,y,dx,dy){const q=old(scene,x,y,dx,dy);if(scene==="room:venue:bastilla")__c32Motion=q;return q;};});await canvas.focus();await page.mouse.click(box.x+box.width*point.x/480,box.y+box.height*point.y/300);await page.waitForFunction(t=>{const q=__c32Motion;return q&&Math.hypot(q.x-t.x,q.y-t.y)<6&&VTM_NPCS.nearby({...q,scene:"venue",venue:"bastilla"})?.role==="workfield";},point,{timeout:20000});await page.locator("#manualSaveBtn").click();const beforeStale=await read();assert.equal(await page.evaluate(g=>VTM_NPCS.nearby(g)?.role,beforeStale),"workfield");await stale.evaluate(b=>b.click());const afterStale=await read();assert.deepEqual(afterStale.mechanics,beforeStale.mechanics);assert.deepEqual(afterStale.story,beforeStale.story);assert.deepEqual(afterStale.clock,beforeStale.clock);
   await position("bastilla","npc",1320);await open();const before=await read(),checkpoint=JSON.parse(JSON.stringify(before)),points=before.cityConsequences.repression.cells.bastilla.points;assert(points>=3);assert.equal(await choice("Dar una explicación a Lucien").count(),1);assert.equal(await choice("Auspex I · percibir la inquietud y conversar con Lucien").count(),1);assert.equal(await choice("Presencia I · buscar la atención de Lucien").count(),1);
   function preserved(a,b){assert.deepEqual(a.cityConsequences.reports,b.cityConsequences.reports);assert.deepEqual(a.cityConsequences.heat,b.cityConsequences.heat);assert.deepEqual(a.cityConsequences.witnesses,b.cityConsequences.witnesses);assert.deepEqual(a.court,b.court);assert.deepEqual(a.npcRelations,b.npcRelations);assert.deepEqual(a.access,b.access);assert.equal(a.story.xp,b.story.xp);assert.equal(a.exposure,b.exposure);}
   await page.evaluate(()=>Math.random=()=>.99);await choice("Auspex I · percibir").click();let a=await read();assert.equal(a.clock.minutes,before.clock.minutes+20);assert.equal(a.mechanics.blood,before.mechanics.blood-1);assert.equal(a.cityConsequences.repression.cells.bastilla.points,points-2);preserved(a,before);await page.screenshot({path:"rework-c32a-auspex.png"});await reload();await open();assert.equal(await choice("Auspex I · percibir").count(),0);await close();
   await page.evaluate(v=>sessionStorage.setItem("__c32QA",JSON.stringify(v)),checkpoint);await reload();await open();await page.evaluate(()=>Math.random=()=>0);await choice("Presencia I · buscar").click();a=await read();assert.equal(a.clock.minutes,before.clock.minutes+20);assert.equal(a.mechanics.blood,before.mechanics.blood-1);assert.equal(a.cityConsequences.repression.cells.bastilla.points,points);preserved(a,before);await reload();await open();assert.equal(await choice("Presencia I · buscar").count(),0);await close();
   await page.evaluate(v=>sessionStorage.setItem("__c32QA",JSON.stringify(v)),checkpoint);await reload();await open();await page.evaluate(()=>Math.random=()=>.99);await choice("Dar una explicación a Lucien").click();a=await read();assert.equal(a.clock.minutes,before.clock.minutes+25);assert.equal(a.mechanics.blood,before.mechanics.blood);assert.equal(a.cityConsequences.repression.cells.bastilla.points,points-3);preserved(a,before);await page.screenshot({path:"rework-c32a-audience.png"});
   results={realTwoHunts:true,localOnly:true,staleRejected:true,schedule:true,auspex:{minutes:20,blood:1,points:-2},presenceFail:{minutes:20,blood:1,points:0},audience:{minutes:25,blood:0,points:-3},historyPreserved:true,reload:true};
  }finally{await context.close();}
  assert.deepEqual(errors,[]);fs.writeFileSync("browser-c32a-local-pressure-probe.json",JSON.stringify(results,null,2));console.log("C32A LOCAL PRESSURE "+JSON.stringify(results));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});