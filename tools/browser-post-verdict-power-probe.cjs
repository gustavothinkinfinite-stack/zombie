"use strict";
/* C21B integration browser proof: one artificial save, two consecutive
 * chapters, UI-only choices. Positioning is a synthetic fixture, not a walking
 * test; semantic anchors come from integrated art/physics, never engine calls
 * to activate/resolve chapters. No user data or production URL.
 */
const {chromium}=require("playwright"),assert=require("node:assert/strict"),fs=require("node:fs");
const url="http://127.0.0.1:4173/",key="cronicas-paris-ghoul-v1",rev="Las cenizas de la Revolución",tun="Los secretos bajo París";
(async()=>{
 const browser=await chromium.launch({headless:true}),errors=[],results={};
 try{
  const context=await browser.newContext({viewport:{width:1280,height:900},reducedMotion:"reduce"});
  try{
   const page=await context.newPage();page.on("pageerror",e=>errors.push(String(e)));
   await page.goto(url,{waitUntil:"load"});
   await page.evaluate(k=>{
    const d=window.VTM_DATA,attr=Object.fromEntries(Object.values(d.attributes).flat().map(n=>[n,4])),skills=Object.fromEntries(Object.values(d.abilities).flat().map(n=>[n,3])),backgrounds=Object.fromEntries(d.backgrounds.map(n=>[n,0]));
    const character={name:"QA fuentes sobrenaturales",concept:"Investigador",nature:"Superviviente",demeanor:"Protector",clan:"Toreador",attr,skills,backgrounds,virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:7,willpower:5,disciplines:{Auspex:3,Presencia:1,Celeridad:1,Dementación:3},appearance:window.VTM_APPEARANCE.normalize()};
    const g={version:1,character,scene:"house",x:240,y:155,appreciation:30,activeQuest:null,readyReport:null,questIndex:1,history:["QA historia previa"],embraced:true,initialDisciplines:{status:"complete"},hasSpoken:true,disciplineSpent:0,observed:{},arc:{clues:[],outcome:null,visited:[]},relations:{dupont:0},exposure:8,cityPos:{x:46,y:267},venue:null,flags:{},npcRelations:{lucien:0,ingrid:0},npcFlags:{},knownNpcs:[],access:{elysee:true},sideQuests:{},factions:{camarilla:0,brujah:0,nosferatu:0,tremere:0},clock:{night:4,minutes:1260},mechanics:{health:7,blood:4,will:5},story:{xp:8,totalXp:12},conspiracy:{started:true,chapter:4,ending:"silence",endedNight:3,revealed:false,history:[]},elizabeth:{status:"reported",evidence:["apartment","police","garage","john"],bapthisteOutcome:"captured",outcome:"sheriff",history:[]}};
    localStorage.setItem(k,JSON.stringify(g));
   },key);
   await page.addInitScript(k=>{const data=sessionStorage.getItem("__postVerdictQa");if(data){localStorage.setItem(k,data);sessionStorage.removeItem("__postVerdictQa");}},key);
   const read=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
   async function reload(){await page.reload({waitUntil:"load"});await page.locator("#continueGame").click();await page.locator("#play").waitFor({state:"visible"});await page.evaluate(()=>Math.random=()=>.99)}
   const choice=label=>page.locator("#dialogOptions button").filter({hasText:label});
   const journal=async()=>{await page.locator("#journalBtn").click();await page.locator("#nbTab-archive").click();},closeJournal=()=>page.locator("#journalClose").click();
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
   await reload();const initial=await read();assert.equal(initial.embraced,true);assert.equal(initial.mechanics.blood,4);
   await startChapter(rev);await position("hemeroteca","workfield");await interact();await choice(rev).click();
   const before=await read();const chaos=choice("Los Ojos del Caos");assert.match(await chaos.innerText(),/20 min · 1 Vitae/);await chaos.click();
   let after=await read();assert.equal(after.mechanics.blood,before.mechanics.blood-1);assert.equal(after.clock.minutes,before.clock.minutes+20);assert.equal(after.story.xp,before.story.xp);assert.equal(after.postVerdict.revolution.sources.communiqueScope.verified,true);assert.equal(after.mechanics.powerHistory["4|Dementación|3"],true);assert.match(await page.locator("#dialogText").innerText(),/Vitae gastada: 1/);await page.locator("#dialogClose").click();
   await reload();await interact();await choice(rev).click();assert.ok(!(await choice("Los Ojos del Caos").count())||await choice("Los Ojos del Caos").isDisabled());assert.ok(!(await choice("Comparar los dos textos públicos").count())||await choice("Comparar los dos textos públicos").isDisabled());const repeat=await read();assert.equal(repeat.mechanics.blood,3);assert.deepEqual(repeat.postVerdict.revolution,after.postVerdict.revolution);await page.locator("#dialogClose").click();
   await startChapter(tun);await interact();await choice(tun).click();const touch=choice("El Toque del Espíritu");assert.match(await touch.innerText(),/20 min · 1 Vitae/);await page.evaluate(()=>Math.random=()=>0);const failBefore=await read();await touch.click();let failed=await read();assert.equal(failed.mechanics.blood,failBefore.mechanics.blood-1);assert.equal(failed.clock.minutes,failBefore.clock.minutes+20);assert.equal(failed.story.xp,failBefore.story.xp);assert.ok(!failed.postVerdict.tunnels.sources.archiveCopy?.verified);assert.equal(failed.mechanics.powerHistory["4|Auspex|3"],true);await page.locator("#dialogClose").click();
   await reload();await interact();await choice(tun).click();assert.ok(await choice("Cotejar los márgenes de procedencia de la copia").isDisabled());assert.ok(await choice("El Toque del Espíritu").isDisabled());await page.locator("#dialogClose").click();
   await page.evaluate(k=>{const g=JSON.parse(localStorage.getItem(k));g.clock.night=5;g.clock.minutes=1260;sessionStorage.setItem("__postVerdictQa",JSON.stringify(g));},key);await reload();await interact();await choice(tun).click();const retryBefore=await read();await choice("El Toque del Espíritu").click();const success=await read();assert.equal(success.mechanics.blood,retryBefore.mechanics.blood-1);assert.equal(success.clock.minutes,retryBefore.clock.minutes+20);assert.equal(success.postVerdict.tunnels.sources.archiveCopy.verified,true);assert.equal(success.mechanics.powerHistory["5|Auspex|3"],true);assert.deepEqual(success.postVerdict.revolution,after.postVerdict.revolution);assert.equal(success.story.xp,initial.story.xp);assert.equal(success.conspiracy.ending,initial.conspiracy.ending);assert.deepEqual(success.elizabeth.evidence,initial.elizabeth.evidence);await page.screenshot({path:"rework-post-verdict-power-source.png"});await page.locator("#dialogClose").click();
   await reload();assert.deepEqual((await read()).postVerdict,success.postVerdict);results.contextualSources={successful:2,failureCosts:true,reloadNoDuplicate:true,alternativeBlocked:true,retryNextNight:true,oldEvidenceIntact:true,noExtraXp:true};
  }finally{await context.close()}
  assert.deepEqual(errors,[]);fs.writeFileSync("browser-post-verdict-power-probe.json",JSON.stringify(results,null,2));console.log("POST VERDICT POWERS "+JSON.stringify(results));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});