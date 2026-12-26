"use strict";
/* C41/C42 independent, synthetic histories only. Execute against localhost candidate.
 * No engine mutations or user storage: isolated context per route; only fixture positioning
 * and intentional write-failure instrumentation use evaluate/addInitScript.
 */
const {chromium}=require("playwright"),assert=require("node:assert/strict"),fs=require("node:fs");
const KEY="cronicas-paris-ghoul-v1",LEGACY="cronicas-paris-ep47-v1",BASE="http://127.0.0.1:4173/";
const weak="Duvalier autoriza nuevas diligencias y suspende cualquier conclusión definitiva contra John. La prohibición de acceso al Elíseo continúa como asunto separado.";
const strong="Duvalier ordena revisar la acusación contra John y abrir una investigación reservada sobre las alteraciones del expediente. La prohibición de acceso al Elíseo continúa como asunto separado.";
const old={collected:["EP-03","EP-04","EP-05","EP-06","EP-11","EP-12","EP-13"],linked:["porter","route","fabric","order"],verdict:strong};
const routes=["xxiv-confirm","xxiv-rollback","xxiv-unrelated","xxv-historical","v1-backup","xxvi-audience"];
(async()=>{
 const browser=await chromium.launch({headless:true}),results=[],errors=[];
 try{
  for(const route of routes){
   const context=await browser.newContext({viewport:{width:1280,height:900},reducedMotion:"reduce"});
   try{
    const page=await context.newPage();page.on("pageerror",e=>errors.push(route+": "+e.message));
    await page.goto(BASE,{waitUntil:"load"});
    await page.evaluate(({KEY,LEGACY,route,old,weak})=>{
     const d=window.VTM_DATA,attr=Object.fromEntries(Object.values(d.attributes).flat().map(n=>[n,3])),skills=Object.fromEntries(Object.values(d.abilities).flat().map(n=>[n,2])),backgrounds=Object.fromEntries(d.backgrounds.map(n=>[n,0]));
     const character={name:"QA EP47 "+route,concept:"Investigador",nature:"Superviviente",demeanor:"Protector",clan:"Toreador",attr,skills,backgrounds,virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:7,willpower:5,disciplines:{},appearance:window.VTM_APPEARANCE.normalize()};
     const g={version:1,character,scene:"house",x:240,y:155,appreciation:30,activeQuest:null,readyReport:null,questIndex:1,history:["QA origen"],embraced:false,hasSpoken:true,disciplineSpent:0,observed:{},arc:{clues:[],outcome:null,visited:[]},relations:{dupont:0},exposure:0,cityPos:{x:46,y:267},venue:null,flags:{},npcRelations:{john:1},npcFlags:{},knownNpcs:[],access:{elysee:true},sideQuests:{},factions:{camarilla:0,brujah:0,nosferatu:0,tremere:0},clock:{night:3,minutes:1300},mechanics:{health:7,blood:0,will:5},story:{xp:8,totalXp:12},elizabeth:{status:"reported",evidence:["apartment","police"],alert:0,outcome:"sheriff",history:[]},court:{prestige:3}};
     if(route.startsWith("xxiv")){
      g.elizabeth.status="active";
      if(route==="xxiv-unrelated")g.elizabeth.evidence=["mathieu"];
      localStorage.setItem(LEGACY,JSON.stringify(old)); 
     }
     if(route==="xxv-historical"){
      g.parkerDossier={collected:["EP-04","EP-05","EP-06"],linked:["porter","route"],verdict:weak};
      g.elizabeth.court="inquiry";g.elizabeth.history=["Dossier EP/47 presentado en audiencia: solicitud de nuevas diligencias"];
     }
     if(route==="xxvi-audience"){
      g.elizabeth.evidence=["apartment","police","garage","elodie","john"];
      g.parkerDossier={collected:old.collected,linked:old.linked};
     }
     if(route==="v1-backup"){
      localStorage.setItem(KEY+"-backup",JSON.stringify(g));g.parkerDossier={collected:{wrong:true}};
     }
     localStorage.setItem(KEY,JSON.stringify(g));
    },{KEY,LEGACY,route,old,weak});
    await page.addInitScript(k=>{const p=sessionStorage.getItem("__ep47LegacyQa");if(p){localStorage.setItem(k,p);sessionStorage.removeItem("__ep47LegacyQa");}},KEY);
    const read=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),KEY);
    const raw=k=>page.evaluate(k=>localStorage.getItem(k),k);
    async function confirmAction(locator,accept,pattern){
     const dlg=page.waitForEvent("dialog");const clicked=locator.click();const dialog=await dlg;assert.match(dialog.message(),pattern);
     if(accept)await dialog.accept();else await dialog.dismiss();await clicked;
    }
    const open=()=>page.locator("#ep-open").click(),close=()=>page.locator("#ep-close").click(),body=()=>page.locator("#ep-body").innerText();
    const reload=async()=>{await page.reload({waitUntil:"load"});await page.locator("#continueGame").click();await page.locator("#play").waitFor({state:"visible"});};
    const before=await read(),legacyRaw=await raw(LEGACY);
    if(route==="v1-backup"){
     const original=await raw(KEY),backup=await raw(KEY+"-backup");
     await page.reload({waitUntil:"load"});
     await confirmAction(page.locator("#continueGame"),false,/copia de respaldo válida/);
     assert.equal(await raw(KEY),original);assert.equal(await raw(KEY+"-backup"),backup);assert(await page.locator("#welcome").isVisible());
     await confirmAction(page.locator("#continueGame"),true,/copia de respaldo válida/);
     assert(await page.locator("#play").isVisible());const recovered=await read();assert.equal(recovered.character.name,before.character.name);assert(!recovered.parkerDossier?.collected||Array.isArray(recovered.parkerDossier.collected));assert.equal(await raw(KEY+"-backup"),backup);assert.equal(recovered.story.xp,8);
     await open();assert.match(await body(),/EP\/47/);results.push({route,declinePreserves:true,recovered:true,backupUnchanged:true});
     continue;
    }
    await reload();await open();
    if(route==="xxiv-unrelated"){
     assert.equal(await page.locator("#ep-recover").count(),0);assert.equal(await raw(LEGACY),legacyRaw);assert.equal((await read()).parkerDossier?.legacyRecovery,undefined);
     results.push({route,isolated:true});continue;
    }
    if(route.startsWith("xxiv")){
     assert.match(await body(),/EP-03, EP-04, EP-05, EP-06/);assert.match(await body(),/no se trasladarán dictámenes/);
     if(route==="xxiv-rollback"){
      // Artificial quota failure restricted to this synthetic browser context and save key.
      await page.evaluate(k=>{window.__qaSetItem=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){if(key===k||key===k+"-backup")throw new DOMException("Quota QA","QuotaExceededError");return window.__qaSetItem.call(this,key,value)}},KEY);
      const primary=await raw(KEY),backup=await raw(KEY+"-backup");
      await confirmAction(page.locator("#ep-recover"),true,/pertenece a este personaje/);
      assert.equal(await raw(KEY),primary);assert.equal(await raw(KEY+"-backup"),backup);assert(await page.locator("#ep-recover").isVisible());
      await page.evaluate(()=>{Storage.prototype.setItem=window.__qaSetItem;delete window.__qaSetItem});
     }else{
      const primary=await raw(KEY),backup=await raw(KEY+"-backup");
      await confirmAction(page.locator("#ep-recover"),false,/pertenece a este personaje/);
      assert.equal(await raw(KEY),primary);assert.equal(await raw(KEY+"-backup"),backup);assert(await page.locator("#ep-recover").isVisible());
     }
     await confirmAction(page.locator("#ep-recover"),true,/pertenece a este personaje/);
     const saved=await read();
     assert.deepEqual(saved.parkerDossier.collected,["EP-03","EP-04","EP-05","EP-06"]);assert.deepEqual(saved.parkerDossier.linked,["porter","route"]);assert.equal(saved.parkerDossier.legacyRecovery,true);assert.equal(saved.parkerDossier.verdict,undefined);
     assert.equal(saved.npcRelations.john,before.npcRelations.john);assert.equal(saved.story.xp,before.story.xp);assert.equal(saved.court.prestige,before.court.prestige);assert(!saved.parkerPolitics.processed);assert.equal(await raw(LEGACY),legacyRaw);
     await close();await reload();await open();assert.equal(await page.locator("#ep-recover").count(),0);assert.equal(await raw(LEGACY),legacyRaw);
     results.push({route,recovered:true,legacyBytesUnchanged:true,noVerdict:true,noDuplicate:true});continue;
    }
    if(route==="xxv-historical"){
     const saved=await read();assert.equal(saved.parkerPolitics.verdict,"inquiry");assert.equal(saved.parkerPolitics.processed,true);assert(saved.parkerPolitics.flags.prefectura);
     assert.equal(saved.parkerDossier.verdict,weak);assert.equal(saved.npcRelations.john,1);assert.equal(saved.court.prestige,3);assert.equal(saved.story.xp,8);
     assert(await page.locator("#ep-hearing").isDisabled());assert.match(await body(),/Presentación registrada/);
     await close();await reload();await open();assert.equal((await read()).parkerPolitics.history.filter(t=>t.includes("audiencia histórica")).length,1);
     results.push({route,preservedRuling:true,unlockedFollowup:true,noRewards:true});continue;
    }
    // Valid new documentary hearing. Positions are solely synthetic, UI click is actual.
    async function position(scene,venue,x,y,minutes,authorized){
     await close();
     await page.evaluate(({KEY,scene,venue,x,y,minutes,authorized})=>{const g=JSON.parse(localStorage.getItem(KEY));Object.assign(g,{scene,venue,x,y});if(scene==="venue"&&venue==="elysee"&&x===240&&y===145){const a=VTM_URBAN_LAYOUT.rooms["venue:elysee"].anchors.npc;g.x=a.x;g.y=a.y+22;}g.clock.minutes=minutes;g.access.elysee=authorized;sessionStorage.setItem("__ep47LegacyQa",JSON.stringify(g));},{KEY,scene,venue,x,y,minutes,authorized});
     await reload();await open();
    }
    async function denied(pattern){assert(await page.locator("#ep-hearing").isDisabled());assert.match(await body(),pattern);assert.match(await body(),/Inventario del apartamento/);assert.equal((await read()).parkerDossier.verdict,undefined);}
    await denied(/Visitá el Elíseo/);
    await position("venue","elysee",240,145,1300,false);await denied(/Necesitás autorización/);
    await position("venue","elysee",240,145,19*60,true);await denied(/atiende de 20:00 a 04:00/);
    await position("venue","elysee",240,145,230,true);await denied(/No queda tiempo/);
    await position("venue","elysee",240,237,1300,true);await denied(/Acercate a la Guardiana/);
    await position("venue","elysee",240,145,1300,true);
    const proximity=await page.evaluate(k=>window.VTM_NPCS.nearby(JSON.parse(localStorage.getItem(k)))?.role,KEY);assert.equal(proximity,"npc");
    assert(!(await page.locator("#ep-hearing").isDisabled()));assert.match(await body(),/20 min/);
    const initial=await read();await page.locator("#ep-hearing").click();const saved=await read();
    assert.equal(saved.clock.minutes,initial.clock.minutes+20);assert.equal(saved.npcRelations.john,initial.npcRelations.john+1);assert.equal(saved.parkerPolitics.verdict,"strong");assert.equal(saved.parkerDossier.verdict,strong);assert.equal(saved.court.prestige,initial.court.prestige+3);assert.equal(saved.story.xp,initial.story.xp);assert.deepEqual([saved.scene,saved.venue,saved.x,saved.y],[initial.scene,initial.venue,initial.x,initial.y]);
    await close();await reload();await open();assert(await page.locator("#ep-hearing").isDisabled());const again=await read();assert.equal(again.clock.minutes,saved.clock.minutes);assert.equal(again.npcRelations.john,saved.npcRelations.john);assert.equal(again.court.prestige,saved.court.prestige);
    results.push({route,blocked:5,cost:20,relation:1,persisted:true,positionUnchanged:true}); 
   }finally{await context.close();}
  }
  assert.deepEqual(errors,[]);assert.equal(results.length,6);fs.writeFileSync("browser-ep47-legacy-audience-probe.json",JSON.stringify(results,null,2));console.log("EP47 LEGACY/AUDIENCE "+JSON.stringify(results));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
