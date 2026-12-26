"use strict";
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),assert=require("node:assert/strict");
const root=path.join(__dirname,".."),read=f=>fs.readFileSync(path.join(root,f),"utf8"),window={};
const c=vm.createContext({window,queue:[],fallback:0});vm.runInContext("Math.random=()=>queue.length?queue.shift():fallback",c);
for(const f of ["vtm-data.js","vtm-content.js","vtm-arcs.js","vtm-mechanics.js","vtm-story.js","vtm-save.js","vtm-equipment.js","vtm-advanced-tactics.js","vtm-tactics.js","vtm-tactics-ui.js","vtm-main-learning.js"])vm.runInContext(read(f),c);
const D=window.VTM_DATA,ST=window.VTM_STORY,ML=window.VTM_MAIN_LEARNING,T=window.VTM_TACTICS,UI=window.VTM_TACTICS_UI,S=window.VTM_SAVE;
const storage={_:{},getItem(k){return this._[k]??null},setItem(k,v){this._[k]=v}},key="qa";
const fixture=(n=0,id="archivos")=>({version:1,character:{name:"QA",clan:"Brujah",attr:{Destreza:5,Fuerza:5,Astucia:3,Carisma:3,Percepción:3},skills:{Pelea:5,Empatía:2},disciplines:{},backgrounds:{},virtues:{Conciencia:3,Coraje:3,Autocontrol:3},humanity:7,willpower:3},embraced:false,hasSpoken:true,scene:"house",clock:{night:1,minutes:1215},questIndex:n,activeQuest:id,readyReport:null,arc:{clues:[],outcome:null},economy:{rewards:{},cash:144},appreciation:10,story:{xp:0,totalXp:0},sideQuests:{},factions:{},history:[]});
function reload(g){assert(S.save(storage,key,g,D.clans));return S.load(storage,key,D.clans).game}
function report(g,win=true){
 const id=g.activeQuest,q=D.quests.find(x=>x.id===id),dice=win?[10,9]:[1,2],p=id==="archivos"?window.VTM_CONTENT.investigation.approaches.persuade:{attr:q.attr,skill:q.skill,difficulty:q.difficulty};
 if(id==="archivos")g.arc.outcome={approach:"persuade",success:win,dice:[...dice]};
 g.readyReport={id,success:win,dice,net:win?2:0,skill:p.skill,attribute:p.attr,difficulty:p.difficulty};return g.readyReport;
}
function next(g,id){g.economy.rewards["main:"+g.questIndex+":"+g.activeQuest]=true;g.questIndex++;g.activeQuest=id;g.readyReport=null;}
let g=fixture();let initial=JSON.stringify(g);assert.equal(ML.preview(g).points,0);assert.equal(ML.settle(g).points,0);assert.equal(JSON.stringify(g),initial);
const r=report(g,false);g.scene="venue";assert.equal(ML.settle(g,r).kind,"invalid");assert.equal(g.story.xp,0);g.scene="house";initial=JSON.stringify(g);assert.equal(ML.preview(g,r).points,2);assert.equal(ML.preview(g,{...r}).points,0);assert.equal(JSON.stringify(g),initial);
g=reload(g);const pending=g.readyReport;
assert.equal(ML.init(g).settled.archivos,undefined);assert.equal(g.story.xp,0);assert.equal(ML.settle(g,pending).points,2);assert.equal(ML.settle(g,pending).points,0);assert.equal(g.story.xp,2);assert.equal(g.story.totalXp,2);assert.equal(g.appreciation,10);assert.equal(g.economy.cash,144);
next(g,"club");g=reload(g);assert.equal(ML.settle(g,pending).points,0);
for(const id of ["club","audiencia","pasadizos","encuentro","passy","bastilla"]){assert.equal(g.activeQuest,id);report(g);assert.equal(ML.settle(g).points,1);next(g,id==="bastilla"?"club":({club:"audiencia",audiencia:"pasadizos",pasadizos:"encuentro",encuentro:"passy",passy:"bastilla"}[id]));g=reload(g);}
assert.equal(g.story.xp,8);assert.equal(g.story.totalXp,8);
for(let i=0;i<3;i++){for(const id of ["club","audiencia","pasadizos","encuentro","passy","bastilla"]){g.activeQuest=id;report(g);assert.equal(ML.settle(g).points,0);next(g,"club");}}assert.equal(g.story.xp,8);assert.equal(Object.keys(g.story.mainLearning.settled).length,7);
// Complete legacy monetary evidence proves precisely which historic types are closed.
g=fixture(3,"pasadizos");g.story={xp:14,totalXp:20};g.economy.rewards={"main:0:archivos":true,"main:1:club":true,"main:2:audiencia":true,"main:3:pasadizos":true};report(g);
ML.init(g);assert.equal(g.story.xp,14);assert.equal(g.story.totalXp,20);assert.deepEqual(Object.keys(g.story.mainLearning.settled).sort(),["archivos","audiencia","club"]);assert.equal(ML.settle(g).points,1);assert.equal(g.story.xp,15);
g=fixture(2,"audiencia");g.story={xp:9,totalXp:17};g.economy.rewards={};report(g);ML.init(g);assert(g.story.mainLearning.settled.archivos);assert(g.story.mainLearning.settled.club);assert(g.story.mainLearning.settled.prensa);assert(!g.story.mainLearning.settled.audiencia);assert.equal(ML.settle(g).points,1);assert.equal(g.story.totalXp,18);
// Older pending report with only vague or corrupt evidence is not a reward key.
g=fixture(0,"archivos");g.readyReport={id:"archivos",success:true,dice:[10],net:99,skill:"Empatía",difficulty:6};assert.equal(ML.settle(g).kind,"unverified");assert.equal(g.story.xp,0);
g=fixture(0,"constructor");g.readyReport={id:"constructor"};assert.equal(ML.settle(g).kind,"invalid");assert.equal(g.story.xp,0);
g=fixture(1,"prensa");g.economy.rewards={"main:0:archivos":true};report(g);assert.equal(ML.settle(g).points,1);
g=fixture(0,"archivos");g.story={xp:9,totalXp:17,mainLearning:{version:1,settled:{archivos:{kind:"credited",points:99}}}};report(g);ML.init(g);assert.equal(g.story.mainLearning.settled.archivos.kind,"legacyClosed");assert.equal(ML.settle(g).points,0);assert.equal(g.story.xp,9);assert.equal(g.story.totalXp,17);
g=fixture(Number.MAX_SAFE_INTEGER,"club");report(g);ML.init(g);assert.equal(Object.keys(g.story.mainLearning.settled).length,8);assert.equal(ML.settle(g).points,0);
// Actual combat engine and UI victory generate the explicit provenance. No artificial reward record/readyReport for combat.
g=fixture(4,"encuentro");g.scene="venue";g.venue="saintdenis";g.economy.rewards={"main:0:archivos":true,"main:1:club":true,"main:2:audiencia":true,"main:3:pasadizos":true};
window.VTM_MECHANICS.init(g);let menu;
UI.bind({getGame:()=>g,ask:(title,body,choices)=>menu={title,body,choices},log(){},advance:n=>g.clock.minutes+=n,refresh(){},save(){},exposure(){},faction(){}});
const choose=txt=>{const b=menu.choices.find(x=>x.label.includes(txt));assert(b,menu.title+" "+txt);assert(!b.disabled);b.action();};
UI.battleEntry("saintdenis");choose("Intervenir físicamente");c.queue=[.99,0];c.fallback=0;choose("Avanzar");assert(g.combat.active);choose("Siguiente turno");
c.queue=[.99,0,...Array(24).fill(.99),0,0];c.fallback=0;choose("Pelear sin armas");
assert.equal(g.combat.records.saintdenis,"won");assert.equal(g.story.xp,2);assert(g.readyReport.battleSource.credited);assert.equal(g.readyReport.battleSource.questIndex,4);
g=reload(g);assert.equal(ML.preview(g).kind,"battleCovered");assert.equal(ML.settle(g).kind,"invalid");g.scene="house";g.venue=null;assert.equal(ML.settle(g).kind,"battleCovered");assert.equal(g.story.xp,2);assert.equal(g.story.totalXp,2);assert.equal(ML.settle(g).points,0);
console.log("OK: one credit per real report type, false/invalid/open no award, failure learning, legacy exact/conservative, reload/duplicate, no double after actual combat UI.");
