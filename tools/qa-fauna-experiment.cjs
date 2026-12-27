"use strict";
const fs=require("fs"),vm=require("vm"),assert=require("assert"),window={};
const ct=vm.createContext({window});
for(const f of ["vtm-urban-layout.js","vtm-districts.js","vtm-story.js","tools/prototypes/vtm-fauna-experiment.js"])vm.runInContext(fs.readFileSync(f,"utf8"),ct);
const S=window.VTM_STORY,F=window.VTM_FAUNA_EXPERIMENT,T=window.VTM_DISTRICTS;
function fresh(rank=2,min=1350){return {scene:"district",district:"tuneles",x:294,y:180,clock:{night:2,minutes:min},embraced:true,character:{clan:"Nosferatu",humanity:7,disciplines:{Animalismo:rank,Ofuscación:2}},initialDisciplines:{status:"complete"},mechanics:{health:7,blood:5},story:{locations:{},xp:0,totalXp:0,history:[]}};}
const hit={dice:[8,9],net:2,success:true},miss={dice:[2,3],net:0,success:false};
let g=fresh();assert.match(F.callReason(g),/no está disponible/);assert.equal(F.view(g).state,"hidden");
window.VTM_FAUNA_CAPABILITIES={tunelesDrain:true};assert.equal(T.nearby(g).detail.id,"desague");assert.equal(F.view(g).state,"hidden");
assert.equal(F.callReason(g),null);const orig=JSON.stringify(g);F.callReason(g);F.view(g);F.consultReason(g);assert.equal(JSON.stringify(g),orig);
for(const [change,match] of [[q=>q.x=50,/Acercate/],[q=>q.embraced=false,/Abrazo/],[q=>q.character.disciplines.Animalismo=1,/Animalismo 2/],[q=>q.mechanics.health=0,/estado/],[q=>q.combat={active:true},/estado/],[q=>q.mechanics.blood=1,/Vitae/],[q=>q.clock.minutes=340,/tiempo/],[q=>q.story.locations.tuneles={success:true,night:1},/resuelta/],[q=>q.story.locations.tuneles={success:false,night:2},/intentada/]]){
 let q=fresh();change(q);const before=JSON.stringify(q);assert.match(F.callReason(q),match);assert.equal(F.invoke(q,hit),null);assert.equal(JSON.stringify(q),before);
}
assert.equal(F.invoke(g,{dice:[],net:1,success:false}),null);assert.equal(JSON.stringify(g),orig);
const success=F.invoke(g,hit);assert.equal(success.minutes,10);assert.equal(g.mechanics.blood,4);assert.equal(g.story.xp,0);assert.equal(g.access,undefined);assert.equal(F.view(g).state,"return");assert.match(F.consultReason(g),/vista/);
g.clock.minutes+=10;g=JSON.parse(JSON.stringify(g));assert.equal(F.view(g).state,"rest");assert.equal(F.consultReason(g),null);assert.match(F.callReason(g),/convocaste/);
g.x=50;assert.match(F.consultReason(g),/Acercate/);g.x=294;
const info=S.resolve(g,"tuneles",F.path().id,hit);assert.equal(info.experience,2);assert.equal(info.powerCost,1);assert.equal(g.mechanics.blood,3);assert.equal(g.access.tunnelContact,true);assert.equal(g.story.xp,2);assert.equal(S.resolve(g,"tuneles",F.path().id,hit),null);assert.equal(F.consultReason(g)!=null,true);
let fail=fresh();assert.equal(F.invoke(fail,miss).success,false);assert.equal(fail.mechanics.blood,4);fail.clock.minutes+=10;fail=JSON.parse(JSON.stringify(fail));assert.equal(F.view(fail).state,"hidden");assert.equal(F.invoke(fail,hit),null);assert.equal(fail.story.locations.tuneles,undefined);assert.equal(S.canAttempt(fail,"tuneles",F.path()),null);const alternative=S.resolve(fail,"tuneles","beasts",hit);assert.equal(alternative.experience,2);assert.equal(fail.story.xp,2);
let next=fresh();F.invoke(next,miss);next.clock.night++;assert.equal(F.callReason(next),null);assert.equal(F.view(next).state,"hidden");
let natural=fresh(1,1230);assert.equal(F.view(natural).state,"rest");assert.equal(F.consultReason(natural),null);assert.equal(F.invoke(natural,hit),null);const res=S.resolve(natural,"tuneles",F.path().id,miss);assert.equal(res.experience,0);assert.equal(F.consultReason(natural)!=null,true);natural.clock.night++;assert.equal(F.consultReason(natural),null);
let legacy=fresh();delete legacy.story;assert.equal(F.view(legacy).state,"hidden");assert.equal(F.callReason(legacy),null);assert.equal(legacy.story,undefined);F.invoke(legacy,hit);assert.equal(legacy.story.faunaDrain.night,2);
console.log("Animalismo II experiment: actual anchor/scene, 9 cost-free rejections, natural I, summons success/failure, reload, shared attempt, legacy, next-night and no direct rewards PASS");