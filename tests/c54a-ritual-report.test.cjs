"use strict";
const fs=require("node:fs"),vm=require("node:vm"),path=require("node:path"),assert=require("node:assert/strict");
const root=path.join(__dirname,".."),window={},c=vm.createContext({window});
for(const f of ["vtm-data.js","vtm-npcs.js","vtm-arcs.js","vtm-mechanics.js","vtm-story.js","vtm-equipment.js","vtm-economy.js","vtm-tactics.js","vtm-tactics-ui.js","vtm-vitae.js","vtm-save.js"])vm.runInContext(fs.readFileSync(path.join(root,f),"utf8"),c,{filename:f});
const D=window.VTM_DATA,T=window.VTM_TACTICS,UI=window.VTM_TACTICS_UI,M=window.VTM_MECHANICS,V=window.VTM_VITAE,ST=window.VTM_STORY,ECON=window.VTM_ECONOMY,SV=window.VTM_SAVE;
let g,dialog,saves=0,storage=new Map,io={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)};
const ask=(title,body,options)=>dialog={title,body,options},save=()=>{saves++;assert(SV.save(io,"qa",g,D.clans));},log=s=>g.history.push(s);
Object.assign(c,{D,ST,M,VITAE:V,ECON,CITY:null,processReactiveNight(){},processContactNight(){},processPoliticalNight(){},hud(){},askMenu:ask,save,log,SU:{training(){}},mentorBondMenu(){},requestQuest(){},offerEmbrace(){},reportQuest(){},questObj(){},addAppreciation(){throw Error("Unexpected appreciation")},dicePool(){throw Error("Unexpected roll")},exposure(){throw Error("Unexpected exposure")}});
const source=fs.readFileSync(path.join(root,"vtm-game.js"),"utf8"),a=source.indexOf(" function speak(){"),b=source.indexOf(" function mentorBondMenu()",a),d=source.indexOf(" function advanceClock(amount){"),e=source.indexOf(" function restUntilTomorrow()",d);assert(a>=0&&b>a&&d>=0&&e>d);
vm.runInContext(source.slice(d,e)+"\n"+source.slice(a,b),c,{filename:"vtm-game.js: exact advanceClock and speak; unrelated city callbacks stubbed"});
UI.bind({getGame:()=>g,ask,advance:n=>c.advanceClock(n),vitaeRitual:name=>V.ritual(g,name),refresh(){},save,log,actions(){},exposure(){throw Error("Unexpected exposure")}});
V.bind({getGame:()=>g,ask,save,refresh(){}});
function fixture({minute=1250,pending=0,clan="Tremere",embraced=true,scene="house",x=240,y=98,health=7}={}){
 g={version:1,character:{clan,name:"QA",attr:{Inteligencia:3,Percepción:3,Carisma:3},skills:{Ocultismo:3,Investigación:3},disciplines:embraced?{Taumaturgia:3}:{},backgrounds:{},virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:7,willpower:5},embraced,initialDisciplines:{status:embraced?"complete":"pending"},clock:{night:6,minutes:minute},scene,x,y,mechanics:{health,blood:embraced?8:0,will:5,lastNight:6},npcRelations:{},npcFlags:{},knownNpcs:[],access:{},history:[],story:{xp:8,totalXp:12},exposure:10,arc:{clues:[],visited:[]},factions:{tremere:3},flags:{},hasSpoken:true,appreciation:60,questIndex:1,readyReport:{id:"archivos",success:true},politics:{debts:[{id:"qa-existing",status:"open",remaining:2}]}};
 c.game=g;M.init(g);T.init(g);V.init(g);ECON.init(g);g.vitae.ritualWatch=pending;saves=0;storage.clear();assert(SV.save(io,"qa",g,D.clans));
}
const report=()=>{c.speak();return dialog.options.find(x=>/Presentar un informe ritual/i.test(x.label));};
const snapshot=()=>JSON.stringify({g,saves,raw:storage.get("qa")});
const rejected=fn=>{const before=snapshot();fn();assert.equal(snapshot(),before);};
function activate(){UI.powersMenu();dialog.options.find(x=>x.label.includes("Taumaturgia")).action();const p=dialog.options.find(x=>x.label.includes("Potencia de la Sangre"));assert(!p.disabled);p.action();}
const invariant=g=>JSON.stringify({blood:g.mechanics.blood,will:g.mechanics.will,health:g.mechanics.health,power:g.mechanics.power,tokens:g.mechanics.tokens,xp:g.story.xp,totalXp:g.story.totalXp,historyPower:g.mechanics.powerHistory,appreciation:g.appreciation,exposure:g.exposure,factions:g.factions,politics:g.politics,readyReport:g.readyReport,questIndex:g.questIndex,access:g.access,arc:g.arc,humanity:g.character.humanity,cash:g.economy.cash});
fixture();activate();assert.equal(g.vitae.ritualWatch,1);V.menu();assert.match(dialog.body,/Marcus von Württemberg/);assert.match(dialog.body,/10 min/);
let op=report();assert(op&&!op.disabled,"El Domitor debe permitir cumplir el informe ritual existente");assert(dialog.options.some(x=>x.label==="Informar del encargo concluido"),"Existing quest report must survive");
let before=invariant(g),minute=g.clock.minutes;op.action();assert.equal(g.vitae.ritualWatch,0);assert.equal(g.clock.minutes,minute+10);assert.equal(invariant(g),before);assert.match(dialog.body,/pendientes: 0/i);assert.equal(g.vitae.attempts["6:ritual-report"],true);
let restored=SV.load(io,"qa",D.clans).game;assert.equal(restored.vitae.ritualWatch,0);assert(restored.vitae.attempts["6:ritual-report"]);rejected(()=>op.action());assert(!report());
console.log("PASS Actual Taumaturgia creates one obligation; actual Marcus dialogue clears only it, exact duration and reload");
fixture({pending:3});op=report();before=invariant(g);op.action();assert.equal(g.vitae.ritualWatch,2);assert.equal(invariant(g),before);restored=SV.load(io,"qa",D.clans).game;g=c.game=restored;op=report();assert(op.disabled);assert.match(op.label,/esta noche/);rejected(()=>op.action());
g.clock.night++;g.clock.minutes=1250;M.nextNight(g);op=report();assert(!op.disabled);op.action();assert.equal(g.vitae.ritualWatch,1);assert.equal(g.vitae.attempts["7:ritual-report"],true);
console.log("PASS Multiple pending persist; once/night even after load; next night one more");
for(const m of [350,351,359,360,800,-1,1440]){
 fixture({pending:1,minute:m});op=report();assert(op.disabled);assert.match(op.label,/amanecer|noche/i);rejected(()=>op.action());assert(V.ritualReportPlan(g).reason);
}
for(const m of [349,1437]){
 fixture({pending:1,minute:m});op=report();assert(!op.disabled);before=invariant(g);op.action();assert.equal(g.clock.night,6);assert.equal(g.clock.minutes,(m+10)%1440);assert.equal(g.vitae.ritualWatch,0);assert.equal(invariant(g),before);
}
console.log("PASS Exact dawn rejected, prior minute and midnight success without extra night cost");
for(const options of [{pending:1,clan:"Toreador"},{pending:1,embraced:false},{pending:0},{pending:1,scene:"study"},{pending:1,x:240,y:260},{pending:1,health:0}]){
 fixture(options);op=report();if(op){assert(op.disabled);rejected(()=>op.action());}const plan=V.ritualReportPlan(g);assert(plan.reason);rejected(()=>V.completeRitualReport(g,plan));
}
console.log("PASS No pending, Ghoul, wrong clan, out of room, too far, incapacitated cannot discharge");
for(const change of [()=>g.clock.minutes++,()=>g.clock.night++,()=>g.scene="study",()=>g.x+=2,()=>g.x=430,()=>g.vitae.ritualWatch=2,()=>{fixture({pending:1});}]){
 fixture({pending:1});op=report();assert(!op.disabled);change();rejected(()=>op.action());assert(g.vitae.ritualWatch>0);
}
fixture({pending:1});op=report();g.combat.active={enemy:{health:2}};rejected(()=>op.action());
console.log("PASS Stale owner, night, minute, scene, position, pending count and combat reject without changes");
