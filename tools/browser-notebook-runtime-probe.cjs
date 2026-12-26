"use strict";
/* C49/C50 integration browser proof: one artificial save, two consecutive
 * chapters, UI-only choices. Positioning is a synthetic fixture, not a walking
 * test; semantic anchors come from integrated art/physics, never engine calls
 * to activate/resolve chapters. No user data or production URL.
 */
const {chromium}=require("playwright"),assert=require("node:assert/strict"),fs=require("node:fs");
const url="http://127.0.0.1:4173/",key="cronicas-paris-ghoul-v1",rev="Las cenizas de la Revolución",tun="Los secretos bajo París";
(async()=>{
 const browser=await chromium.launch({headless:true}),errors=[],results={};fs.mkdirSync("notebook-runtime-qa",{recursive:true});
 try{
  const context=await browser.newContext({viewport:{width:1280,height:900},reducedMotion:"reduce"});
  try{
   const page=await context.newPage();page.on("pageerror",e=>errors.push(String(e)));
   await page.goto(url,{waitUntil:"load"});
   await page.evaluate(k=>{
    const d=window.VTM_DATA,attr=Object.fromEntries(Object.values(d.attributes).flat().map(n=>[n,4])),skills=Object.fromEntries(Object.values(d.abilities).flat().map(n=>[n,3])),backgrounds=Object.fromEntries(d.backgrounds.map(n=>[n,0]));
    const character={name:"QA dos crónicas",concept:"Investigador",nature:"Superviviente",demeanor:"Protector",clan:"Toreador",attr,skills,backgrounds,virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:7,willpower:5,disciplines:{},appearance:window.VTM_APPEARANCE.normalize()};
    const g={version:1,character,scene:"house",x:240,y:155,appreciation:30,activeQuest:null,readyReport:null,questIndex:1,history:["QA historia previa"],embraced:false,hasSpoken:true,disciplineSpent:0,observed:{},arc:{clues:[],outcome:null,visited:[]},relations:{dupont:0},exposure:8,cityPos:{x:46,y:267},venue:null,flags:{},npcRelations:{lucien:0,ingrid:0},npcFlags:{},knownNpcs:[],access:{elysee:true},sideQuests:{},factions:{camarilla:0,brujah:0,nosferatu:0,tremere:0},clock:{night:4,minutes:1110},mechanics:{health:7,blood:0,will:5},story:{xp:8,totalXp:12},conspiracy:{started:true,chapter:4,ending:"silence",endedNight:3,revealed:false,history:[]},elizabeth:{status:"reported",evidence:["apartment","police","garage","john"],bapthisteOutcome:"captured",outcome:"sheriff",history:[]}};
    localStorage.setItem(k,JSON.stringify(g));
   },key);
   await page.addInitScript(k=>{const data=sessionStorage.getItem("__postVerdictQa");if(data){localStorage.setItem(k,data);sessionStorage.removeItem("__postVerdictQa");}},key);
   const read=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
   async function reload(){await page.reload({waitUntil:"load"});await page.locator("#continueGame").click();await page.locator("#play").waitFor({state:"visible"});await page.evaluate(()=>Math.random=()=>.99)}
   const choice=label=>page.locator("#dialogOptions button").filter({hasText:label});
   const journal=async()=>{await page.locator("#journalBtn").click();await page.locator("#notebookShell").waitFor();},closeJournal=()=>page.locator("#journalClose").click();
   const selectCase=async id=>{await page.locator("#nbTab-cases").click();await page.locator("#notebookCaseIndex button[data-case-id="+JSON.stringify(id)+"]").click();};
   const archive=async()=>{await page.locator("#nbTab-archive").click();await page.locator("#notebookRecords").waitFor();};
   const startChapter=async title=>{await journal();await selectCase("chapter:"+(title===rev?"revolution":"tunnels"));await page.locator("#journalDetail button").filter({hasText:"Abrir capítulo · "+title}).click();assert.match(await page.locator("#notebookPanel .nb-pill").innerText(),/En investigación/);await closeJournal()};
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
   async function runSource({chapter,title,place,role,option,source,minutes=null,wait=false}){
    await position(place,role,minutes);await interact();
    if(wait){
     assert.match(await page.locator("#dialogTitle").innerText(),/Ahora no está Lucien/);
     await choice("Esperar hasta su llegada").click();
     const afterWait=await read();assert.equal(afterWait.clock.night,4);assert.equal(afterWait.clock.minutes,1140);
    }
    await choice(title).click();
    const before=await read();await choice(option).click();
    const after=await read();assert(after.postVerdict[chapter].sources[source]?.verified);assert.equal(after.story.xp,before.story.xp);assert.equal(after.clock.minutes,before.clock.minutes+20);
    assert.match(await page.locator("#dialogEyebrow").innerText(),/REFERENCIA/);
    await page.locator("#dialogClose").click();return after;
   }
   await reload();let initial=await read();assert.equal(initial.embraced,false);assert.equal(initial.mechanics.blood,0);
   // Parity: every original node remains in order and keeps identity/listeners after restore.
   await journal();await page.waitForFunction(()=>document.activeElement.id==="journalTitle");const beforeUI=await read();
   const snap=await page.evaluate(()=>window.VTM_NOTEBOOK.snapshot(document.getElementById("journalDetail")));assert(snap.total>20&&snap.cases.some(c=>c.id==="chapter:revolution"&&c.state==="available"));
   await selectCase("chapter:revolution");assert.equal(await page.locator("#notebookPanel .nb-source").count(),0,"available chapter must not reveal sources");
   assert(!await page.locator("#journalDetail").textContent().then(s=>s.includes("Lucien consiente citar únicamente el alcance")));
   await archive();
   const parity=await page.evaluate(()=>{const root=document.getElementById("journalDetail"),old=[...root.querySelectorAll("[data-notebook-original=true]")];window.__notebookQARefs=old;return {count:old.length,text:old.map(e=>e.textContent),visible:old.every(e=>!e.closest("[hidden]"))}});
   assert.equal(parity.count,snap.total);assert(parity.visible);assert(parity.text.some(t=>t.includes("Prioridad de esta noche")));assert(parity.text.some(t=>t.includes("Contactos conocidos")));
   await page.locator(".nb-legacy-link").click();assert.equal(await page.locator("#notebookShell").count(),0);
   const restored=await page.evaluate(()=>{const root=document.getElementById("journalDetail"),nodes=[...root.children],old=window.__notebookQARefs;return {same:nodes.length===old.length&&nodes.every((n,i)=>n===old[i]),text:nodes.map(e=>e.textContent)}});
   assert(restored.same);assert.deepEqual(restored.text,parity.text);assert.deepEqual(await read(),beforeUI);
   // Existing callback is the original node, not a clone. Open the real night plan then close.
   await page.locator("#journalDetail button").filter({hasText:"Consultar prioridades nocturnas"}).click();await page.locator("#dialogClose").waitFor({state:"visible"});await page.locator("#dialogClose").click();results.parity={originalNodes:parity.count,groups:snap.groups.length,identityRestored:true,saveUnchanged:true,agendaCallback:true};
   // Ficha and EP47 remain the original independent controls.
   await page.locator("#characterBtn").click();await page.locator("#sheetModal").waitFor({state:"visible"});assert.match(await page.locator("#sheetDetail").innerText(),/Atributos/);await page.locator("#sheetClose").click();
   await page.locator("#ep-open").click();await page.locator("#ep-modal").waitFor({state:"visible"});assert.match(await page.locator("#ep-body").innerText(),/Documentos/);await page.locator("#ep-close").click();
   initial=await read();
   // Optional activation, followed by actual dialogue with the waiting system.
   await startChapter(rev);let after=await read();assert.equal(after.postVerdict.revolution.status,"active");assert.equal(after.postVerdict.tunnels,undefined);
   await runSource({chapter:"revolution",title:rev,place:"bastilla",role:"npc",option:"Escuchar y delimitar qué puede citarse",source:"quotationConsent",minutes:1110,wait:true});
   after=await runSource({chapter:"revolution",title:rev,place:"hemeroteca",role:"workfield",option:"Comparar los dos textos públicos",source:"communiqueScope"});
   assert.equal(Object.keys(after.postVerdict.revolution.sources).length,2);
   await position("bastilla","npc");await interact();await choice(rev).click();const beforeMediation=await read();await choice("Proponer mediación limitada con Lucien").click();const closed=await read();
   assert.equal(closed.postVerdict.revolution.status,"done");assert.equal(closed.postVerdict.revolution.closure.id,"mediation");assert.equal(closed.story.xp,beforeMediation.story.xp+2);assert.equal(closed.story.totalXp,beforeMediation.story.totalXp+2);assert.equal(closed.npcRelations.lucien,beforeMediation.npcRelations.lucien+1);assert.equal(closed.clock.minutes,beforeMediation.clock.minutes+20);
   const revolution=JSON.stringify(closed.postVerdict.revolution);results.revolution={sources:2,closure:"mediation",xp:2,relation:1};
   await page.locator("#dialogClose").click();await reload();await journal();await archive();assert.match(await page.locator("#journalDetail").innerText(),/Cerrado: Proponer mediación limitada con Lucien/);assert.equal(await page.locator("#journalDetail button").filter({hasText:"Abrir capítulo · "+rev}).count(),0);
   await closeJournal();await startChapter(tun);after=await read();assert.equal(JSON.stringify(after.postVerdict.revolution),revolution);assert.equal(Object.keys(after.postVerdict.tunnels.sources).length,0);
   // Same Hemeroteca yields a different source for Case07, not Case05 credit.
   await runSource({chapter:"tunnels",title:tun,place:"policia",role:"npc",option:"Solicitar verificación formal limitada",source:"custodyPayment"});
   after=await runSource({chapter:"tunnels",title:tun,place:"hemeroteca",role:"workfield",option:"Cotejar los márgenes de procedencia de la copia",source:"archiveCopy"});
   assert.equal(Object.keys(after.postVerdict.tunnels.sources).length,2);assert.equal(JSON.stringify(after.postVerdict.revolution),revolution);
   await position("refuge","refuge");await journal();await selectCase("chapter:tunnels");await page.locator("#journalDetail button").filter({hasText:"Conservar en archivo privado · "+tun}).click();
   const beforeArchive=await read();await choice("Conservar los fragmentos en tu archivo privado").click();const final=await read();
   assert.equal(final.postVerdict.tunnels.status,"done");assert.equal(final.postVerdict.tunnels.closure.id,"archive");assert.equal(final.story.xp,beforeArchive.story.xp+2);assert.equal(final.story.totalXp,beforeArchive.story.totalXp+2);assert.equal(final.clock.minutes,beforeArchive.clock.minutes+10);assert.equal(final.npcRelations.ingrid,0);assert.equal(final.story.xp,initial.story.xp+4);assert.equal(final.mechanics.blood,0);
   assert.equal(final.conspiracy.ending,initial.conspiracy.ending);assert.deepEqual(final.elizabeth.evidence,initial.elizabeth.evidence);assert.equal(final.elizabeth.bapthisteOutcome,initial.elizabeth.bapthisteOutcome);assert.equal(JSON.stringify(final.postVerdict.revolution),revolution);
   await page.locator("#dialogClose").click();await reload();await journal();await archive();assert.match(await page.locator("#journalDetail").innerText(),/Cerrado: Conservar los fragmentos en tu archivo privado/);
   assert.equal(await page.locator("#journalDetail button").filter({hasText:"Abrir capítulo · "+tun}).count(),0);assert.equal(await page.locator("#journalDetail button").filter({hasText:"Conservar en archivo privado · "+tun}).count(),0);
   const again=await read();assert.equal(again.story.xp,final.story.xp);assert.equal(again.npcRelations.lucien,final.npcRelations.lucien);assert.deepEqual(again.postVerdict,final.postVerdict);
   results.tunnels={sources:2,closure:"archive",xp:2,relation:0};results.final={xpTotalDelta:4,oldEndingUnchanged:true,oldEvidenceUnchanged:true,independentSources:true,reloadNoDuplicate:true,actualNpcWait:true};
   await closeJournal();results.viewports=[];
   for(const [width,height] of [[1280,900],[844,390],[568,320],[390,844]]){
    await page.setViewportSize({width,height});await journal();await selectCase("chapter:revolution");
    await page.locator("#notebookPanel .nb-source summary").first().click();
    assert.match(await page.locator("#notebookPanel .nb-source details, #notebookPanel details.nb-source").first().innerText(),/Lucien consiente citar únicamente el alcance/);
    const pending=page.locator("#notebookPanel .nb-source-static").filter({hasText:"Constancia de reunión"});assert.match(await pending.innerText(),/Pendiente/);assert.equal(await pending.locator("p").count(),0);
    assert.equal(await page.locator("#notebookPanel .nb-metric strong").innerText(),"2 / 2");assert.match(await page.locator("#notebookPanel .nb-metric").innerText(),/1 opcional/);
    const before=await read();
    const bounds=await page.evaluate(()=>{const r=e=>{const x=e.getBoundingClientRect();return {x:x.x,y:x.y,w:x.width,h:x.height,right:x.right,bottom:x.bottom}};const q=s=>document.querySelector(s),card=q("#journalModal .notebook-mounted"),panel=q("#notebookPanel"),index=q("#notebookCaseIndex"),rail=q(".nb-rail"),sel=index.querySelector("[aria-current=true]");const p=r(panel),i=r(index),s=r(sel),c=r(card);const controls=[...card.querySelectorAll("button:not([disabled]),select,summary")].filter(e=>e.getClientRects().length&&!e.closest("[hidden]")).map(e=>({text:e.textContent.slice(0,45),...r(e)}));const old=scrollY;panel.scrollTop=panel.scrollHeight;const result={card:c,panel:p,rail:r(rail),index:i,selected:s,controls,minTarget:Math.min(...controls.map(e=>Math.min(e.w,e.h))),overflow:[card.clientWidth,card.scrollWidth,panel.clientWidth,panel.scrollWidth,index.clientWidth,index.scrollWidth],innerScroll:panel.scrollTop,pageScrollDelta:scrollY-old};panel.scrollTop=0;return result});
    assert(bounds.card.x>=0&&bounds.card.y>=0&&bounds.card.right<=width+1&&bounds.card.bottom<=height+1,"modal bounds "+JSON.stringify(bounds.card));
    assert(bounds.overflow[1]<=bounds.overflow[0]+2&&bounds.overflow[3]<=bounds.overflow[2]+2&&bounds.overflow[5]<=bounds.overflow[4]+2,"horizontal overflow "+JSON.stringify(bounds.overflow));
    assert(bounds.minTarget>=43.9,"target under 44 "+JSON.stringify(bounds.controls.filter(x=>x.w<43.9||x.h<43.9)));
    assert.equal(bounds.pageScrollDelta,0);assert(bounds.selected.y>=bounds.index.y-2&&bounds.selected.bottom<=bounds.index.bottom+2,"selected clipped "+JSON.stringify(bounds));
    const filter=page.locator("#notebookCompactFilter");if(await filter.isVisible())await filter.selectOption("closed");else await page.locator(".nb-filter-btn[data-filter=closed]").click();
    const closedCount=await page.locator("#notebookCaseIndex button").count();assert(closedCount>=2);assert.equal(await page.locator("#notebookCaseIndex button[data-case-id='chapter:tunnels']").count(),1);
    await page.locator("#notebookCaseIndex button[data-case-id='chapter:revolution']").click();await page.locator("#notebookPanel details.nb-source summary").first().click();await page.screenshot({path:"notebook-runtime-qa/expediente-"+width+"x"+height+".png"});
    await page.locator("#nbTab-cases").focus();await page.keyboard.press("Home");assert.equal(await page.locator("#nbTab-diary").getAttribute("aria-selected"),"true");const focus=await page.locator("#nbTab-diary").evaluate(e=>({width:parseFloat(getComputedStyle(e).outlineWidth),visible:e.matches(":focus-visible")}));assert(focus.width>=2&&focus.visible);
    await page.screenshot({path:"notebook-runtime-qa/diario-"+width+"x"+height+".png"});await page.keyboard.press("End");assert.equal(await page.locator("#nbTab-archive").getAttribute("aria-selected"),"true");assert.match(await page.locator("#notebookRecords").innerText(),/Cerrado: Proponer mediación limitada con Lucien/);assert.deepEqual(await read(),before);
    await page.keyboard.press("Escape");await page.locator("#journalModal").waitFor({state:"hidden"});await page.waitForFunction(()=>document.activeElement.id==="journalBtn");results.viewports.push({width,height,minTarget:bounds.minTarget,overflow:bounds.overflow,focus,innerScroll:bounds.innerScroll,selectedVisible:true});
   }
  }finally{await context.close()}
  assert.deepEqual(errors,[]);fs.writeFileSync("notebook-runtime-qa/report.json",JSON.stringify(results,null,2));console.log("POST VERDICT "+JSON.stringify(results));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
