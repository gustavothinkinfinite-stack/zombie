"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
const source=fs.readFileSync(path.join(__dirname,"../vtm-game.js"),"utf8");
function span(a,b){const i=source.indexOf(a),j=source.indexOf(b,i+a.length);assert(i>=0&&j>i);return source.slice(i,j);}
const runtime=span(" let portablePreflight=false"," function log(")+span(" function notice("," function expandSave(")+span(" function restUntilTomorrow("," function npcIsPresent(")+span(" function confirmNewStory(){"," function startStory(){");
const win={};for(const file of ["vtm-save.js","vtm-portable-save.js"])vm.runInNewContext(fs.readFileSync(path.join(__dirname,"../"+file),"utf8"),{window:win,TextEncoder});
const SAVER=win.VTM_SAVE,key="cronicas-paris-ghoul-v1",clans={Toreador:{}};
const initial={version:1,character:{name:"QA",clan:"Toreador"},clock:{night:4,minutes:1215},history:["QA inicial"],scene:"house"};
const entries=new Map(),storage={denied:false,getItem:k=>entries.get(k)??null,setItem:(k,v)=>{if(storage.denied)throw Error("QuotaExceededError");entries.set(k,v);}};
assert(SAVER.save(storage,key,initial,clans));
const notice={textContent:"",classList:{remove(){}}},status={textContent:"",hidden:true},nodes={notice,saveStatus:status};let choices=[];
const context={SAVER,SAVE_KEY:key,D:{clans},localStorage:storage,document:{getElementById:id=>nodes[id]},window:{confirm:()=>false},$:id=>nodes[id],game:null,loadedFromBackup:false,toastTimer:0,
 ST:{initialDisciplinesPending:()=>false},POL:{agenda:()=>[]},M:{ghoulRest:()=>false,nextNight(){}},ECON:{nextNight:()=>0},CITY:null,
 processReactiveNight(){},processContactNight(){},processPoliticalNight(){},log:s=>context.game.history.unshift(s),hud(){},askMenu:(_a,_b,c)=>choices=c};
vm.createContext(context);vm.runInContext(runtime+"\ngame=loadForEntry()",context);
const useRest=()=>{vm.runInContext("restUntilTomorrow()",context);assert.equal(choices[0].label,"Descansar y avanzar una noche");choices[0].action();};
const before=storage.getItem(key);storage.denied=true;useRest();
assert.equal(context.game.clock.night,5);assert.equal(storage.getItem(key),before);
assert.match(notice.textContent,/nueva noche/,"actual rest success toast replaces transient save error");
assert.equal(status.hidden,false,"failed save must remain visible after ordinary story feedback");
assert.match(status.textContent,/No se pudo guardar/);
vm.runInContext('notice("Explorás la ciudad.")',context);
assert.equal(status.hidden,false);assert.match(status.textContent,/No se pudo guardar/);
storage.denied=false;assert.equal(vm.runInContext("save()",context),true);
assert.equal(JSON.parse(storage.getItem(key)).clock.night,5);assert.equal(status.hidden,true);assert.equal(status.textContent,"");
// A conflict is different from blocked storage; it stays distinct and no write occurs.
const latest={...context.game,clock:{night:6,minutes:1215}};assert(SAVER.save(storage,key,latest,clans));const primary=storage.getItem(key),backup=storage.getItem(SAVER.backupKey(key));
useRest();assert.equal(status.hidden,false);assert.match(status.textContent,/otra pestaña/);assert.equal(storage.getItem(key),primary);assert.equal(storage.getItem(SAVER.backupKey(key)),backup);
vm.runInContext('notice("Otro mensaje narrativo.")',context);assert.match(status.textContent,/otra pestaña/);
vm.runInContext("game=loadForEntry();save()",context);assert.equal(status.hidden,true);
// Recovery and actual import/reset guards may not prematurely wipe the warning.
storage.denied=true;useRest();assert.equal(status.hidden,false);
const warning=status.textContent;
assert.equal(vm.runInContext("portablePreflight=true;save()",context),false);assert.equal(status.textContent,warning);
vm.runInContext("portablePreflight=false",context);
assert.equal(vm.runInContext("confirmNewStory()",context),false);assert.equal(status.textContent,warning);
context.window.confirm=()=>true;assert.equal(vm.runInContext("confirmNewStory()",context),true);assert.equal(status.textContent,warning);
assert.equal(vm.runInContext("save()",context),false);assert.equal(status.textContent,warning);
storage.denied=false;
const imported={...initial,character:{name:"QA importada",clan:"Toreador",attr:{Fuerza:2},skills:{Pelea:1},virtues:{Conciencia:3}},x:240,y:220};
const P=win.VTM_PORTABLE_SAVE;const oldPrimary=storage.getItem(key),oldBackup=storage.getItem(SAVER.backupKey(key));
assert(P.commit(storage,key,imported,clans,checked=>{vm.runInContext("portablePreflight=true;save()",context);assert.equal(status.textContent,warning);vm.runInContext("portablePreflight=false",context);return checked;}));
assert.equal(JSON.parse(storage.getItem(P.archiveKey(key))).primary,oldPrimary);
assert.equal(storage.getItem(SAVER.backupKey(key)),oldBackup);assert.equal(status.textContent,warning);
vm.runInContext("game=loadForEntry();save()",context);assert.equal(status.hidden,true);
storage.denied=true;useRest();assert.equal(status.hidden,false);storage.denied=false;
const backupCopy=storage.getItem(SAVER.backupKey(key));entries.set(key,"{broken");
vm.runInContext("game=loadForEntry()",context);assert.equal(context.loadedFromBackup,true);assert.equal(status.hidden,false);
assert(vm.runInContext("save()",context));assert.equal(status.hidden,true);assert.equal(storage.getItem(SAVER.backupKey(key)),backupCopy);
console.log("PASS: actual rest denied or stale write, independent persistent status, rejected reset/preflight retained warning, import archive and recovery remain valid, verified save clears it");
