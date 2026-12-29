"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict"),window={};
for(const p of ["vtm-data.js","vtm-arcs.js","vtm-story.js","vtm-court.js","vtm-court-ui.js","vtm-economy.js"])vm.runInNewContext(fs.readFileSync(p,"utf8"),{window});
const C=window.VTM_COURT,UI=window.VTM_COURT_UI,A=window.VTM_ARCS;
let g,menu,rolls=0,saves=0,elapsed=0,good=true;
UI.bind({getGame:()=>g,ask:(title,text,options)=>menu={title,text,options},roll:()=>{rolls++;g.mechanics.tokens.preparacion--;return {success:good,net:good?3:0,dice:good?[9,9,9]:[1,2,2]}},log(){},refresh(){},save:()=>saves++,advance:n=>{elapsed+=n;g.clock.minutes=(g.clock.minutes+n)%1440;}});
function fresh(minutes=1320,embraced=true){
 g={version:1,character:{name:"QA",clan:"Toreador",disciplines:{Auspex:1,Presencia:1,Celeridad:1},willpower:5,humanity:7},embraced,initialDisciplines:{status:"complete"},clock:{night:3,minutes},scene:"venue",venue:"elysee",access:{elysee:true},court:{recognized:true},story:{xp:10,totalXp:15,locations:{bastilla:{success:true},passy:{success:true},stjuly:{success:true}}},arc:{clues:[],visited:[]},mechanics:{health:7,blood:6,will:5,tokens:{preparacion:2}},factions:{camarilla:0,tremere:0,brujah:0},exposure:10};
 C.init(g);window.VTM_ECONOMY.init(g);
}
const opt=prefix=>menu.options.find(x=>x.label.includes(prefix)),enter=id=>{UI.page();opt("Disputas pendientes").action();opt(C.DISPUTES[id].title).action();};
const success={success:true,net:3,dice:[9,9,9]};
fresh(240);
assert.equal(A.presence("guardiana",g.clock),false);
let before=JSON.stringify(g);assert(C.arbitrate(g,"bastilla","mediate",success).error,"closed court arbitration must reject");assert.equal(JSON.stringify(g),before);
enter("bastilla");assert(opt("Mediar entre las partes").disabled);assert.match(opt("Mediar entre las partes").label,/horario/);
let n=rolls,s=saves,m=elapsed;before=JSON.stringify(g);const disabled=opt("Mediar entre las partes");disabled.action();assert.equal(rolls,n);assert.equal(saves,s);assert.equal(elapsed,m);assert.equal(JSON.stringify(g),before);
g.clock.minutes=1320;disabled.action();assert.equal(rolls,n,"disabled callback remains stale even if court reopens");

fresh(219);enter("bastilla");assert(opt("Mediar entre las partes").disabled);assert.match(opt("Mediar entre las partes").label,/22 minutos/);
g.clock.minutes=218;enter("bastilla");const close=opt("Mediar entre las partes");assert(!close.disabled);
g.clock.minutes=217;before=JSON.stringify(g);close.action();assert.equal(JSON.stringify(g),before);assert.equal(rolls,n,"changed minute invalidates old dialog");
g.clock.minutes=218;enter("bastilla");const prior=opt("Mediar entre las partes");const owner=g;g=JSON.parse(JSON.stringify(g));prior.action();assert.equal(rolls,n);assert.equal(owner.court.disputes.bastilla,undefined);
enter("bastilla");const valid=opt("Mediar entre las partes");valid.action();assert.equal(rolls,n+1);assert.equal(saves,s+1);assert.equal(elapsed,m+22);assert.equal(g.clock.minutes,240);assert.equal(g.court.disputes.bastilla.status,"settled");assert.equal(g.court.prestige,4);assert.equal(g.factions.brujah,4);assert.equal(g.access.brujahContact,true);assert.equal(g.mechanics.blood,6);
before=JSON.stringify(g);valid.action();assert.equal(JSON.stringify(g),before);assert.equal(rolls,n+1);

for(const [prop,value] of [["embraced",false],["combat",{active:{}}],["mechanics",{health:0,blood:6}],["initialDisciplines",{status:"pending"}]]){
 fresh();g[prop]=value;before=JSON.stringify(g);assert(C.arbitrate(g,"bastilla","mediate",success).error,prop);assert.equal(JSON.stringify(g),before);
}
fresh(1280);good=false;enter("passy");n=rolls;s=saves;m=elapsed;opt("Presentar un expediente contrastado").action();assert.equal(g.court.disputes.passy.attemptNight,3);assert.equal(g.court.disputes.passy.status,undefined);assert.equal(rolls,n+1);assert.equal(elapsed,m+22);assert.equal(saves,s+1);assert.equal(g.court.prestige,-1);
UI.dispute("passy");const rejected=opt("Presentar un expediente contrastado");assert(rejected.disabled);before=JSON.stringify(g);rejected.action();assert.equal(JSON.stringify(g),before);assert.equal(rolls,n+1);
g.clock.night++;good=true;enter("passy");opt("Presentar un expediente contrastado").action();assert.equal(g.court.disputes.passy.status,"settled");assert.equal(g.access.tremereReference,true);assert.equal(rolls,n+2);

fresh(1320);const open=C.addCase(g,"mascarada","qa",1,"Expediente QA");assert(C.trial(g,open.id,"testimony",success).ok);assert(C.audience(g,"territory",success,{place:"passy"}).success);
console.log("C46A real Court/UI arbitration: schedule/end window, stale guards, no rejected spending, valid/failure/retry, Ghoul/incapacity, other hearings preserved PASS");
