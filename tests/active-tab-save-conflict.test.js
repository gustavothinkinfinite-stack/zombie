"use strict";
// Two independent ACTIVE tabs, same origin/storage. Actual VTM_SAVE and
// actual runtime handlers; changed game state is a deterministic QA fixture.
const assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs"),path=require("node:path");
const root=path.join(__dirname,".."),source=fs.readFileSync(path.join(root,"vtm-game.js"),"utf8");
const storageMap=new Map(),writes=[];
const storage={getItem:k=>storageMap.get(k)??null,setItem:(k,v)=>{writes.push([k,v]);storageMap.set(k,v);}};
const window={};for(const f of ["vtm-save.js","vtm-portable-save.js"])vm.runInNewContext(fs.readFileSync(path.join(root,f),"utf8"),{window,TextEncoder});
const S=window.VTM_SAVE,P=window.VTM_PORTABLE_SAVE,key="cronicas-paris-ghoul-v1",bk=S.backupKey(key),clans={Toreador:{}};
const fixture={version:1,character:{name:"QA",clan:"Toreador"},clock:{night:4,minutes:1215},history:["Noche 4"],scene:"house"};
assert.equal(S.save(storage,key,fixture,clans),true);
function span(begin,end){const i=source.indexOf(begin),j=source.indexOf(end,i+begin.length);assert(i>=0&&j>i);return source.slice(i,j);}
const sections=span(" let portablePreflight=false"," function log(");
const lifecycle=span('  window.addEventListener("blur"','  canvas.addEventListener("pointerdown"');
const manual=span('  $("manualSaveBtn").addEventListener("click"','  $("visualEffectsBtn").addEventListener("click"');
const cont=span('  $("continueGame").addEventListener("click"','  $("previousStep").addEventListener("click"');
const title=span('  $("titleBtn").addEventListener("click"','  $("touchUse").addEventListener("click"');
const newGuard=span(" function confirmNewStory(){"," function startStory(){");
function tab(name){
 const events={},notices=[],context={
  SAVER:S,localStorage:storage,SAVE_KEY:key,D:{clans},game:null,loadedFromBackup:false,notice:s=>notices.push(s),
  window:{confirm:()=>false,addEventListener:(t,f)=>events[t]=f},document:{hidden:false,addEventListener:(t,f)=>events[t]=f},
  $:id=>({addEventListener:(t,f)=>events[id+":"+t]=f}),stopWalking(){},show:id=>events.screen=id,
  ST:{initialDisciplinesPending:()=>false},enterGame(){return vm.runInContext("save()",context)}
 };
 vm.createContext(context);vm.runInContext(sections+"\n"+lifecycle+"\n"+manual+"\n"+cont+"\n"+title+"\n"+newGuard,context);
 return {name,context,events,notices};
}
const a=tab("A"),b=tab("B");a.events["continueGame:click"]();b.events["continueGame:click"]();
assert.equal(a.context.game.clock.night,4);assert.equal(b.context.game.clock.night,4);
b.context.game.clock.night=5;b.context.game.history.unshift("Descansaste hasta el inicio de la noche 5");b.events["manualSaveBtn:click"]();
const newer=storage.getItem(key),olderBackup=storage.getItem(bk);assert.equal(JSON.parse(newer).clock.night,5);
const before=writes.length;
// Two ordinary lifecycle writes by A. Under the bug, first rolls back primary,
// and second copies the obsolete primary over the recovery backup as well.
a.events.blur();a.context.document.hidden=true;a.events.visibilitychange();a.events["manualSaveBtn:click"]();
const afterPrimary=storage.getItem(key),afterBackup=storage.getItem(bk);
console.log("after active stale tab writes:",JSON.stringify({principal:JSON.parse(afterPrimary).clock.night,backup:JSON.parse(afterBackup).clock.night,writes:writes.length-before}));
assert.equal(afterPrimary,newer,"stale active tab overwrote newer principal");
assert.equal(afterBackup,olderBackup,"stale active tab changed recovery copy");
assert.equal(writes.length,before,"stale tab wrote storage");
assert(a.notices.some(x=>/otra pestaña/.test(x)),"player must know save conflicted");
assert.equal(a.context.game.clock.night,4,"don't discard in-memory state automatically");
// Cancelled safe exit retains unsaved memory; explicit acceptance only after
// checking the saved copy abandons the stale session, then Continue loads B.
a.events["titleBtn:click"]();assert.equal(a.context.game.clock.night,4);
assert.equal(storage.getItem(key),newer);assert.equal(storage.getItem(bk),olderBackup);
a.context.window.confirm=()=>true;
a.events["titleBtn:click"]();assert.equal(a.context.game,null);assert.equal(a.events.screen,"welcome");
assert.equal(storage.getItem(key),newer);assert.equal(storage.getItem(bk),olderBackup);
a.events["continueGame:click"]();assert.equal(a.context.game.clock.night,5);
a.context.game.clock.night=6;a.events["manualSaveBtn:click"]();
assert.equal(JSON.parse(storage.getItem(key)).clock.night,6);
assert.equal(JSON.parse(storage.getItem(bk)).clock.night,5);
// New session B is now stale; a rejected save keeps both current copies.
const latest=storage.getItem(key),backup=storage.getItem(bk);
b.events.blur();assert.equal(storage.getItem(key),latest);assert.equal(storage.getItem(bk),backup);
// A saved copy that disappears while the conflict confirmation is open
// must not cause an automatic discard of the only remaining active state.
const dead=tab("dead");dead.events["continueGame:click"]();const deadBefore=dead.context.game;
S.save(storage,key,{...fixture,clock:{night:7,minutes:1215}},clans);
dead.context.window.confirm=()=>{storageMap.set(key,"{broken");storageMap.set(bk,"{broken-backup");return true;};
dead.events["titleBtn:click"]();assert.equal(dead.context.game,deadBefore);
assert(dead.notices.some(s=>/dejó de ser recuperable/.test(s)));
// Recovery after a malformed primary uses the raw malformed observation;
// it may safely restore the valid backup and leave that copy intact.
storageMap.set(key,"{broken");storageMap.set(bk,latest);
const recover=tab("recover");recover.context.window.confirm=()=>true;recover.events["continueGame:click"]();
assert.equal(recover.context.game.clock.night,6);assert.equal(storage.getItem(key),latest);assert.equal(storage.getItem(bk),latest);
// A confirmed new story captures the primary BEFORE the confirmation.
// Another tab's write within the prompt must not authorize overwriting it.
const fresh=tab("new");
fresh.context.window.confirm=()=>{S.save(storage,key,{...fixture,clock:{night:8,minutes:1215}},clans);return true;};
assert.equal(vm.runInContext("confirmNewStory()",fresh.context),true);
fresh.context.game={...fixture,character:{...fixture.character,name:"Nueva"}};
const beforeNew=storage.getItem(key),backupNew=storage.getItem(bk);
fresh.events["manualSaveBtn:click"]();
assert.equal(storage.getItem(key),beforeNew);assert.equal(storage.getItem(bk),backupNew);
assert(fresh.notices.some(x=>/otra pestaña/.test(x)));
// Legitimate normal new-game save works from a verified empty profile.
storageMap.clear();const first=tab("first");assert.equal(vm.runInContext("confirmNewStory()",first.context),true);
first.context.game={...fixture};first.events["manualSaveBtn:click"]();
assert.equal(JSON.parse(storage.getItem(key)).clock.night,4);
assert.equal(storage.getItem(key),storage.getItem(bk));
// Real portable writer still commits a validated import and archives old copies.
// A tab left active before import cannot undo that decision afterward.
const imported={...fixture,character:{name:"Importada",clan:"Toreador",attr:{Fuerza:2},skills:{Pelea:1},virtues:{Conciencia:3}},clock:{night:9,minutes:1215},history:["Importación QA"],x:240,y:220};
const beforeImport=storage.getItem(key),oldImportBackup=storage.getItem(bk);
assert.equal(P.commit(storage,key,imported,clans,x=>x),true);
const importedRaw=storage.getItem(key),archive=storage.getItem(P.archiveKey(key));
assert.equal(JSON.parse(importedRaw).clock.night,9);assert.equal(JSON.parse(archive).primary,beforeImport);
assert.equal(JSON.parse(archive).backup,oldImportBackup);assert.equal(storage.getItem(bk),oldImportBackup);
first.events.blur();first.events["manualSaveBtn:click"]();
assert.equal(storage.getItem(key),importedRaw);assert.equal(storage.getItem(bk),oldImportBackup);
assert.equal(storage.getItem(P.archiveKey(key)),archive);
assert.equal(P.inspect(P.exportStored(storage,key,clans).text,clans).game.character.name,"Importada");
const loadedImport=tab("imported");loadedImport.events["continueGame:click"]();assert.equal(loadedImport.context.game.clock.night,9);
// If another write lands during backup preparation, rechecking protects
// the new primary. This is not an atomic compare-and-swap guarantee.
const raceMap=new Map([[key,JSON.stringify(fixture)],[bk,JSON.stringify({...fixture,clock:{night:3,minutes:1215}})]]);
const other=JSON.stringify({...fixture,clock:{night:10,minutes:1215}});
const raceStorage={getItem:k=>raceMap.get(k)??null,setItem(k,v){raceMap.set(k,v);if(k===bk)raceMap.set(key,other);}};
assert.equal(S.saveObserved(raceStorage,key,{...fixture,clock:{night:5,minutes:1215}},clans,JSON.stringify(fixture)).conflict,true);
assert.equal(raceMap.get(key),other);
console.log("PASS active stale tab cannot overwrite newer primary/backup, cancellation retains memory, explicit menu exit and resume latest, recovery preserved, no discard if copy disappears, new-game confirmation race rejected, legitimate save/import/export, recheck before primary write");
