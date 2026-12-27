"use strict";
const fs=require("fs"),vm=require("vm"),assert=require("assert"),window={};
const ct=vm.createContext({window});
for(const f of ["vtm-data.js","vtm-content.js","vtm-npcs.js","vtm-arcs.js","vtm-mechanics.js","vtm-urban-layout.js","vtm-districts.js","vtm-story.js","vtm-fauna.js","vtm-story-ui.js"])vm.runInContext(fs.readFileSync(f,"utf8"),ct);
const S=window.VTM_STORY,F=window.VTM_FAUNA,SU=window.VTM_STORY_UI,T=window.VTM_DISTRICTS,D=window.VTM_DATA;
function fresh(rank=2,min=1350){return {scene:"district",district:"tuneles",x:294,y:180,clock:{night:2,minutes:min},embraced:true,character:{clan:"Nosferatu",humanity:7,willpower:4,disciplines:{Animalismo:rank,Ofuscación:2}},initialDisciplines:{status:"complete"},mechanics:{health:7,blood:5},story:{locations:{},xp:0,totalXp:0,history:[]}};}
const hit={dice:[8,9],net:2,success:true},miss={dice:[2,3],net:0,success:false};
let g=fresh(),roll=hit,rolls=0,save=0,questions=[],time=100,exposure=0,logs=[];
SU.bind({getGame:()=>g,roll:(a,s,d)=>{rolls++;assert.equal(a,"Carisma");assert.equal(s,"Trato con Animales");assert.ok(d===6||d===7);return roll;},advance:n=>{g.clock.minutes=(g.clock.minutes+n)%1440;},save:()=>save++,ask:(title,text,opts)=>questions.push({title,text,opts}),refresh(){},log:s=>logs.push(s),exposure:n=>exposure+=n,faction(){},visualTime:()=>time});
function choose(opts,term){const o=opts.find(x=>x.label.includes(term));assert.ok(o,term);return o;}
function opts(){return SU.faunaOptions(g).options;}
assert.equal(opts().length,0);assert.equal(S.faunaView(g).state,"hidden");
window.VTM_FAUNA_CAPABILITIES={tunelesDrain:true};assert.equal(T.nearby(g).detail.id,"desague");assert.equal(S.faunaView(g).state,"hidden");assert.equal(F.callReason(g),null);
const origin=JSON.stringify(g);opts();F.callReason(g);S.faunaView(g);F.consultReason(g);assert.equal(JSON.stringify(g),origin);
for(const [change,match] of [[q=>q.x=50,/Acercate/],[q=>q.embraced=false,/Abrazo/],[q=>q.character.disciplines.Animalismo=1,/Animalismo 2/],[q=>q.mechanics.health=0,/estado/],[q=>q.combat={active:true},/estado/],[q=>q.mechanics.blood=1,/Vitae/],[q=>q.clock.minutes=332,/tiempo/],[q=>q.story.locations.tuneles={success:true,night:1},/resuelta/],[q=>q.story.locations.tuneles={success:false,night:2},/intentada/]]){
 let q=fresh();change(q);const before=JSON.stringify(q);assert.match(F.callReason(q),match);assert.equal(F.invoke(q,hit),null);assert.equal(JSON.stringify(q),before);
}
assert.equal(F.invoke(g,{dice:[],net:1,success:false}),null);assert.equal(JSON.stringify(g),origin);
const stale=choose(opts(),"Convocar");g.x=50;stale.action();assert.equal(rolls,0);g=fresh();stale.action();assert.equal(rolls,0);
let call=choose(opts(),"Convocar");call.action();assert.equal(rolls,1);assert.equal(g.clock.minutes,1360);assert.equal(g.mechanics.blood,4);assert.equal(g.story.xp,0);assert.equal(g.access,undefined);assert.equal(save,1);assert.equal(S.faunaView(g).state,"rest");assert.equal(S.faunaView(g,{fx:false,time}).state,"rest");
assert.equal(S.faunaView(g,{fx:true,time:100}).state,"return");assert.ok(Math.abs(S.faunaView(g,{fx:true,time:100.4}).progress-.5)<1e-6);assert.equal(S.faunaView(g,{fx:true,time:100.81}).state,"rest");call.action();assert.equal(rolls,1);
assert.equal(questions.at(-1).text.includes("\\n"),false);assert.ok(questions.at(-1).text.includes("\nVitae gastada"));
let consult=choose(questions.at(-1).opts,"Consultar");g.x=50;consult.action();assert.equal(rolls,1);g.x=294;g=JSON.parse(JSON.stringify(g));consult.action();assert.equal(rolls,1);assert.equal(S.faunaView(g,{fx:true,time:100}).state,"rest");consult=choose(opts(),"Consultar");consult.action();
assert.equal(rolls,2);assert.equal(g.clock.minutes,1378);assert.equal(g.mechanics.blood,3);assert.equal(g.access.tunnelContact,true);assert.equal(g.story.xp,2);assert.equal(g.story.locations.tuneles.method,"beasts");assert.equal(g.npcRelations.ingrid,1);assert.equal(save,2);assert.equal(opts().length,0);
g.scene="venue";g.venue="tuneles";SU.openScene(D.locations.find(l=>l.id==="tuneles"));assert.ok(choose(questions.at(-1).opts,"Consultar").disabled);choose(questions.at(-1).opts,"Consultar").action();assert.equal(rolls,2);assert.equal(g.story.xp,2);
g=fresh();roll=miss;choose(opts(),"Convocar").action();assert.equal(g.mechanics.blood,4);assert.equal(g.story.locations.tuneles,undefined);assert.equal(g.story.xp,0);assert.equal(S.faunaView(g,{fx:true,time:100}).state,"scatter");assert.equal(S.faunaView(g,{fx:false,time:100}).state,"hidden");assert.equal(S.faunaView(g,{fx:true,time:101}).state,"hidden");
g=JSON.parse(JSON.stringify(g));assert.ok(choose(opts(),"Convocar").disabled);const priorRolls=rolls;choose(opts(),"Convocar").action();assert.equal(rolls,priorRolls);g.scene="venue";g.venue="tuneles";roll=hit;SU.openScene(D.locations.find(l=>l.id==="tuneles"));assert.equal(choose(questions.at(-1).opts,"Consultar").disabled,false);choose(questions.at(-1).opts,"Consultar").action();assert.equal(g.story.xp,2);assert.equal(g.mechanics.blood,3);
g=fresh(1,1230);roll=miss;assert.equal(opts().length,1);choose(opts(),"Consultar").action();assert.equal(g.story.xp,0);assert.equal(g.mechanics.blood,4);assert.equal(exposure,5);assert.equal(opts().length,0);g.clock.night++;assert.equal(opts().length,1);roll=hit;choose(opts(),"Consultar").action();assert.equal(g.story.xp,2);
g=fresh();delete g.story;assert.equal(F.callReason(g),null);assert.equal(g.story,undefined);choose(opts(),"Convocar").action();assert.ok(g.story.faunaDrain);g.clock.night++;assert.equal(F.callReason(g),null);assert.equal(S.faunaView(g).state,"hidden");
g=fresh();g.story.faunaDrain={night:2,at:1300,success:"yes"};assert.equal(S.faunaView(g).state,"hidden");assert.match(F.consultReason(g),/vista/);
console.log("C31A bridge: actual SU/ST/T; shared UI effects, stale owner/position, clock, nine rejects, FX 0.8s and reload, failure interior, natural I, legacy and no duplicate reward PASS");