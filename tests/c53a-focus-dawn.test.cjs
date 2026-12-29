"use strict";
const fs=require("node:fs"),vm=require("node:vm"),path=require("node:path"),assert=require("node:assert/strict");
const root=path.join(__dirname,".."),window={}, c=vm.createContext({window});
for(const f of ["vtm-data.js","vtm-npcs.js","vtm-arcs.js","vtm-mechanics.js","vtm-story.js","vtm-equipment.js","vtm-economy.js","vtm-tactics.js","vtm-tactics-ui.js","vtm-vitae.js","vtm-save.js"])vm.runInContext(fs.readFileSync(path.join(root,f),"utf8"),c,{filename:f});
const T=window.VTM_TACTICS,UI=window.VTM_TACTICS_UI,M=window.VTM_MECHANICS,V=window.VTM_VITAE,S=window.VTM_STORY,E=window.VTM_ECONOMY,SV=window.VTM_SAVE,D=window.VTM_DATA;
const source=fs.readFileSync(path.join(root,"vtm-game.js"),"utf8"),start=source.indexOf(" function advanceClock(amount){"),end=source.indexOf(" function restUntilTomorrow()",start),clock=source.slice(start,end);
assert(start>=0&&end>start);
let g,menu,saves,storage=new Map(),io={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)};
const save=()=>{saves++;assert(SV.save(io,"qa",g,D.clans));};
const log=s=>g.history.push(s);
Object.assign(c,{M,ST:S,ECON:E,CITY:null,processReactiveNight(){},processContactNight(){},processPoliticalNight(){},hud(){},save,log});
vm.runInContext(clock,c,{filename:"vtm-game.js:advanceClock (exact source; independent city/reactivity hooks stubbed)"});
UI.bind({getGame:()=>g,ask:(title,body,options)=>menu={title,body,options},advance:n=>c.advanceClock(n),vitaeRitual:name=>V.ritual(g,name),refresh(){},save,log,actions(){},exposure(){throw Error("Unexpected exposure")}});
function fixture(minute){
 g={version:1,character:{clan:"Tremere",name:"QA",attr:{Inteligencia:3,Percepción:3,Carisma:3},skills:{Ocultismo:3,Investigación:3},disciplines:{Taumaturgia:3},backgrounds:{Recursos:2},virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:7,willpower:5},embraced:true,initialDisciplines:{status:"complete"},clock:{night:6,minutes:minute},scene:"study",x:240,y:155,mechanics:{health:7,blood:8,will:5,lastNight:6},npcRelations:{},npcFlags:{},knownNpcs:[],access:{},history:[],story:{xp:8,totalXp:12},exposure:0,arc:{clues:[],visited:[]},factions:{}};
 c.game=g;M.init(g);T.init(g);V.init(g);E.init(g);saves=0;storage.clear();assert(SV.save(io,"qa",g,D.clans));
}
function open(){UI.powersMenu();menu.options.find(x=>x.label.includes("Taumaturgia")).action();return menu.options.find(x=>x.label.includes("Potencia de la Sangre"));}
function snapshot(){return {minute:g.clock.minutes,night:g.clock.night,blood:g.mechanics.blood,power:g.mechanics.power||null,pista:g.mechanics.tokens.pista,history:g.mechanics.powerHistory||{},ritualWatch:g.vitae.ritualWatch,cash:g.economy.cash,saves};}

for(const minute of [352,353,359,360,800,-1,1440]){
 fixture(minute);const p=open();assert(p.disabled,"Potencia de la Sangre no debe habilitarse si termina al amanecer o fuera de noche");assert.match(p.label,/amanecer|noche/i);
 const before=snapshot(),saved=storage.get("qa");
 p.action();assert.equal(menu.title,"No podés activar el poder");assert.match(menu.body,/amanecer|noche/i);assert.deepEqual(snapshot(),before);assert.equal(storage.get("qa"),saved);
 let rng=0;const r=T.cast(g,"Taumaturgia",2,()=>{rng++;return .99});assert(r.error);assert.equal(rng,0);assert.deepEqual(snapshot(),before);
}
console.log("PASS Dawn boundary and invalid time blocked before cost, ritual, clock, RNG and save");
for(const minute of [351,1437]){
 fixture(minute);const p=open(),before=snapshot();assert(!p.disabled);p.action();const after=snapshot(),restored=SV.load(io,"qa",D.clans).game;
 assert.equal(after.night,before.night);assert.equal(after.minute,(before.minute+8)%1440);assert.equal(after.blood,before.blood-1);assert.equal(after.power.charges,2);assert.equal(after.pista,before.pista+1);assert.equal(after.ritualWatch,1);assert.equal(after.history["6|Taumaturgia|3"],true);assert.equal(restored.mechanics.power.charges,2);assert.match(menu.body,/potencia tus próximas dos tiradas/);
}
console.log("PASS Exact 05:51 and midnight retain two charges, normal time/cost/pista/ritual, reload");
for(const [start,end] of [[351,353],[1250,1255]]){
 fixture(start);const old=open();assert(!old.disabled);c.advanceClock(end-start);const before=snapshot(),saved=storage.get("qa");
 old.action();assert.deepEqual(snapshot(),before);assert.equal(storage.get("qa"),saved);
 const current=open();if(end===1255){assert(!current.disabled);current.action();assert.equal(g.mechanics.blood,7);assert.equal(g.mechanics.power.charges,2);}
 else assert(current.disabled);
}
console.log("PASS Detached timed callback rejects moved minute (even if legal); fresh choice valid");
fixture(1250);const stale=open();g.scene="house";let before=snapshot();stale.action();assert.deepEqual(snapshot(),before);
fixture(1250);const oldOwner=open();fixture(1250);before=snapshot();oldOwner.action();assert.deepEqual(snapshot(),before);
console.log("PASS Context and owner guards retained");
