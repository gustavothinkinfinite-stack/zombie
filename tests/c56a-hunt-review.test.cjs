"use strict";
const vm=require("vm"),fs=require("fs"),path=require("path"),assert=require("node:assert/strict");
const root=path.resolve(process.argv[2]||path.join(__dirname,"..")),window={},c=vm.createContext({window});
for(const f of ["vtm-data.js","vtm-mechanics.js","vtm-vitae.js","vtm-hunters-case.js"])vm.runInContext(fs.readFileSync(path.join(root,f),"utf8"),c,{filename:f});
const M=window.VTM_MECHANICS,V=window.VTM_VITAE,H=window.VTM_HUNTERS_CASE;
let g,saves,rolls,dialog,logs;
function fixture(minute){
 g={character:{clan:"Toreador",willpower:5,backgrounds:{},humanity:7},clock:{night:6,minutes:minute},scene:"house",embraced:true,initialDisciplines:{status:"complete"},mechanics:{blood:5,will:3,health:7,lastNight:6,huntHistory:[{night:5,place:"stjuly",success:false,approach:"normal"}]},elizabeth:{hunters:true},history:[]};
 M.init(g);V.init(g);let s=H.init(g);s.startedNight=4;s.evidence=["refugio"];saves=rolls=0;logs=[];c.game=g;return g;
}
Object.assign(c,{M,ST:{},CITY:null,ECON:{nextNight:()=>0},processReactiveNight(){},processPoliticalNight(){},processContactNight(){},log:m=>logs.push(m),hud(){},save(){saves++;}});
const src=fs.readFileSync(path.join(root,"vtm-game.js"),"utf8");vm.runInContext(src.slice(src.indexOf(" function advanceClock(amount){"),src.indexOf(" function restUntilTomorrow()")),c,{filename:"actual advanceClock"});
H.bind({getGame:()=>g,ask:(title,body,options)=>dialog={title,body,options},roll:()=>{rolls++;return{success:true,dice:[9],net:1}},advance:n=>c.advanceClock(n),save:()=>saves++,refresh(){},log:m=>logs.push(m)});
function state(){return {clock:g.clock,blood:g.mechanics.blood,will:g.mechanics.will,tokens:g.mechanics.tokens,case:H.progress(g),review:g.hunters.case03.huntReview,saves,rolls};}
function button(text){H.menu();return dialog.options.find(x=>x.label.includes(text));}

const rejected=fn=>{const before=JSON.stringify({g,saves,rolls});fn();assert.equal(JSON.stringify({g,saves,rolls}),before);};
for(const minute of [345,359,360,800,-1,1440]){
 fixture(minute);const op=button("Revisar el incidente");assert(op.disabled);assert.match(op.label,/alba/);rejected(()=>op.action());rejected(()=>H.reviewHunt(g,"review",{success:true}));
}
for(const minute of [344,1437,1250]){
 fixture(minute);const op=button("Revisar el incidente");assert(op&&!op.disabled);const before=JSON.parse(JSON.stringify(state()));op.action();
 assert.equal(g.clock.night,6);assert.equal(g.clock.minutes,(minute+15)%1440);assert.equal(g.mechanics.blood,before.blood);assert.equal(g.mechanics.will,before.will);assert.equal(g.mechanics.tokens.pista,before.tokens.pista+1);assert.equal(rolls,1);assert.equal(g.hunters.case03.huntReview.complete,true);assert.equal(JSON.stringify(g.hunters.case03.evidence),JSON.stringify(["refugio"]));rejected(()=>op.action());
 const restored=JSON.parse(JSON.stringify(g));assert.equal(H.huntReviewStatus(restored).complete,true);assert.equal(H.reviewHunt(restored,"review",{success:true}),null);
}
fixture(359);let op=button("Dejar pendiente");assert(op&&!op.disabled);op.action();assert.equal(g.clock.minutes,359);assert.equal(g.clock.night,6);assert.equal(rolls,0);assert.equal(g.hunters.case03.huntReview.complete,false);assert(!H.huntReviewStatus(g).ready);
g.clock.night++;g.clock.minutes=1250;assert(H.huntReviewStatus(g).ready);
for(const change of [()=>fixture(1250),()=>g.clock.minutes++,()=>g.clock.night++,()=>g.scene="study",()=>g.venue="elsewhere",()=>g.district="elsewhere",()=>g.x=20,()=>g.y=20,()=>g.hunters.case03=JSON.parse(JSON.stringify(g.hunters.case03)),()=>g.mechanics.huntHistory.push({night:5,place:"tuneles",success:false,approach:"normal"}),()=>g.mechanics.health=0,()=>g.combat={active:{}}]){
 fixture(1250);op=button("Revisar el incidente");change();rejected(()=>op.action());
}
fixture(1250);g.scene="venue";assert(!button("Revisar el incidente"));fixture(1250);g.mechanics.health=0;assert(!button("Revisar el incidente"));
fixture(1250);H.bind({getGame:()=>g,ask:(title,body,options)=>dialog={title,body,options},roll:()=>{rolls++;return{success:false,dice:[1],net:0}},advance:n=>c.advanceClock(n),save:()=>saves++,refresh(){},log:m=>logs.push(m)});
op=button("Revisar el incidente");op.action();assert.equal(g.clock.minutes,1265);assert.equal(g.mechanics.tokens.pista,0);assert.equal(g.hunters.case03.huntReview.complete,false);assert(!H.huntReviewStatus(g).ready);g.clock.night++;assert(H.huntReviewStatus(g).ready);
console.log("PASS C56A: actual Case03 review gate+clock, strict pre-dawn/no spend, midnight, no invented evidence, retry/reload/defer, stale incident and context");
