"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict"),path=require("node:path");
const root=path.join(__dirname,".."),source=fs.readFileSync(path.join(root,"vtm-game.js"),"utf8");
function span(a,b){const i=source.indexOf(a),j=source.indexOf(b,i+a.length);assert(i>=0&&j>i);return source.slice(i,j);}
const runtime=span(" let portablePreflight=false"," function log(")+span('  $("continueGame").addEventListener("click"','  $("previousStep").addEventListener("click"')+span('  window.addEventListener("blur"','  canvas.addEventListener("pointerdown"');
const window={};for(const f of ["vtm-save.js","vtm-mechanics.js","vtm-portable-save.js"])vm.runInNewContext(fs.readFileSync(path.join(root,f),"utf8"),{window,TextEncoder});
const S=window.VTM_SAVE,M=window.VTM_MECHANICS,P=window.VTM_PORTABLE_SAVE,key="cronicas-paris-ghoul-v1",bk=S.backupKey(key),clans={Toreador:{}};
const initial={version:1,character:{name:"QA recuperación",clan:"Toreador",willpower:5,attr:{Fuerza:2},skills:{Pelea:1},virtues:{Conciencia:3}},clock:{night:4,minutes:1215},scene:"house",x:240,y:220,history:["Respaldo QA"],mechanics:{tokens:{pista:1},used:{"4|accion":true},health:6}};
const corrupt={...initial,clock:{night:5,minutes:1215},mechanics:{...initial.mechanics,tokens:"dato dañado"}};
const good=JSON.stringify(initial),bad=JSON.stringify(corrupt);
const entries=new Map([[key,bad],[bk,good]]),storage={getItem:k=>entries.get(k)??null,setItem:(k,v)=>entries.set(k,v)};
const before={primary:storage.getItem(key),backup:storage.getItem(bk)};
const events={},messages=[],status={textContent:""};let confirmCount=0,approved=true,entered=false;
const c={game:null,loadedFromBackup:false,SAVER:S,SAVE_KEY:key,D:{clans},localStorage:storage,notice:s=>messages.push(s),window:{confirm:()=>{confirmCount++;return approved;},addEventListener:(t,f)=>events[t]=f},document:{hidden:false,addEventListener:(t,f)=>events[t]=f},$:id=>id==="portable-save-status"?status:{addEventListener:(t,f)=>events[id+":"+t]=f},stopWalking(){},show:id=>events.screen=id,ST:{initialDisciplinesPending:()=>false},enterGame(){
 // Exact expandSave() calls M.init(game). Use the real module with no
 // rendering dependencies to isolate this corrupt persisted field.
 M.init(c.game);entered=true;return vm.runInContext("save()",c);
}};
vm.createContext(c);vm.runInContext(runtime,c);
let entryError=null;try{events["continueGame:click"]();}catch(error){entryError=error;}
if(entryError){
 console.log("RED real mechanics migration failed:",entryError.message);
 events.blur();c.document.hidden=true;events.visibilitychange();
 console.log("RED recovery copy changed:",storage.getItem(bk)!==before.backup);
}
assert.equal(entryError,null,"JSON-valid but engine-invalid primary must not abort Continue");
assert.equal(confirmCount,1,"backup recovery requires explicit consent");
assert(entered);assert.equal(c.game.clock.night,4,"must recover actual valid backup");
assert.equal(storage.getItem(bk),good,"never rotate engine-invalid primary over valid backup");
assert.equal(JSON.parse(storage.getItem(key)).clock.night,4);


// A canceled recovery does not activate anything or write either copy.
entries.set(key,bad);entries.set(bk,good);c.game=null;approved=false;entered=false;
events["continueGame:click"]();assert.equal(entered,false);assert.equal(c.game,null);
events.blur();events.visibilitychange();assert.equal(storage.getItem(key),bad);assert.equal(storage.getItem(bk),good);
// Both map fields are part of the engine's mutable state, not arrays/primitives.
// Older saves without these fields or with explicit null remain recoverable.
for(const field of ["tokens","used"]){
 for(const invalid of [[],["x"],true,1,"dato dañado"]){
  const candidate={...initial,mechanics:{...initial.mechanics,[field]:invalid}};
  const raw=JSON.stringify(candidate);assert.equal(S.parse(raw,clans),null);
  assert.throws(()=>P.inspect(raw,clans));assert.throws(()=>P.commit(storage,key,candidate,clans,()=>{assert.fail("invalid preflight");}));
  assert.equal(storage.getItem(key),bad);assert.equal(storage.getItem(bk),good);
 }
 for(const omitted of [undefined,null]){
  const candidate={...initial,mechanics:{...initial.mechanics,[field]:omitted}};
  const accepted=S.parse(JSON.stringify(candidate),clans);assert(accepted);assert.doesNotThrow(()=>M.init(accepted));
 }
}
assert.equal(P.exportStored(storage,key,clans).fromBackup,true);
// Unexpected unclassified failure before successful entry is also fail-closed.
// Even if some migration module changed part of the in-memory object, it
// must not leave active game state to be saved by browser lifecycle hooks.
entries.set(key,good);entries.set(bk,good);c.game=null;approved=true;entered=false;status.textContent="";
c.enterGame=()=>{c.game.history.unshift("carga incompleta QA");throw Error("QA migration exception");};
events["continueGame:click"]();assert.equal(c.game,null);assert.equal(events.screen,"welcome");
assert.match(status.textContent,/No se pudo abrir.*No se guardará una carga incompleta/);
events.blur();events.visibilitychange();assert.equal(storage.getItem(key),good);assert.equal(storage.getItem(bk),good);
// A later legitimate entry still succeeds and clears the menu status.
c.enterGame=()=>{M.init(c.game);return vm.runInContext("save()",c);};
events["continueGame:click"]();assert(c.game);assert.equal(status.textContent,"");
console.log("PASS: mechanics map damage falls back with consent, cancellation and invalid import leave copies, legacy absent/null accepted, unexpected migration abort leaves no active game or lifecycle writes");
