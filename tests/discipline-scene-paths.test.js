"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const window={};
for(const f of ["vtm-story.js","vtm-mechanics.js","vtm-tactics.js","vtm-story-ui.js"])vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"..",f),"utf8"),{window});
const S=window.VTM_STORY,M=window.VTM_MECHANICS,T=window.VTM_TACTICS;
function sample(name,level,blood){return {embraced:true,scene:"venue",venue:"saintdenis",clock:{night:6},character:{clan:"Gangrel",disciplines:{[name]:level},willpower:5,humanity:7,attr:{Resistencia:3}},mechanics:{blood,health:7,will:5},story:{xp:3},access:{}}}
const paths=[["saintdenis","fortitude","Fortaleza",1,0,"brujahContact"],["saintdenis","celerity","Celeridad",2,1,"brujahContact"],["tuneles","potenceAccess","Potencia",2,0,"tunnelContact"],["passy","thaumFocus","Taumaturgia",3,2,"tremereReference"]];
for(const [place,id,power,rank,cost,grant] of paths){
 const g=sample(power,rank,cost),lower=sample(power,rank-1,cost),p=S.scenes[place].paths.find(x=>x.id===id);
 assert.ok(S.canAttempt(lower,place,p));assert.equal(S.canAttempt(g,place,p),null);assert.equal(S.powerCost(p),cost);
 const ghoul=sample(power,rank,10);ghoul.embraced=false;assert.ok(S.canAttempt(ghoul,place,p));
 const r=S.resolve(g,place,id,{success:true});
 assert.equal(r.powerCost,cost);assert.equal(g.mechanics.blood,0);assert.equal(g.access[grant],true);assert.equal(g.story.xp,5);
 assert.equal(S.resolve(g,place,id,{success:true}),null);assert.equal(g.story.xp,5);
 const fail=sample(power,rank,cost);assert.equal(S.resolve(fail,place,id,{success:false}).success,false);assert.equal(fail.access[grant],undefined);
 assert.equal(S.resolve(fail,place,id,{success:true}),null);fail.clock.night++;
 if(cost>0)fail.mechanics.blood=cost;
 assert.ok(S.resolve(fail,place,id,{success:true}));
}
const g=sample("Fortaleza",2,0);const out=S.resolve(g,"saintdenis","fortitude",{success:false});assert.equal(out.injurySoak,true);assert.equal(T.soak(g,"contundente",out.injury,()=>.99).damage,0);
const uiGame=sample("Fortaleza",2,0);window.VTM_NPCS={byLocation:{}};window.VTM_CONTENT={investigation:{sources:{}}};
const uWin={VTM_STORY:S,VTM_MECHANICS:M,VTM_TACTICS:T,VTM_NPCS:{byLocation:{}},VTM_CONTENT:{investigation:{sources:{}}}};
vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"..","vtm-story-ui.js"),"utf8"),{window:uWin});let dialog,saved=0;
uWin.VTM_STORY_UI.bind({getGame:()=>uiGame,ask:(title,body,options)=>dialog={title,body,options},roll:()=>({success:false,dice:[1],net:0}),exposure:()=>{},log:()=>{},advance:()=>{},refresh:()=>{},save:()=>saved++});
uWin.VTM_STORY_UI.openScene({id:"saintdenis",name:"Saint-Denis"});
const selection=dialog.options.find(x=>x.label.startsWith("Proteger al joven"));assert.ok(selection&&!selection.disabled);selection.action();assert.match(dialog.body,/Fortaleza: absorción/);assert.equal(saved,1);
console.log("OK: cuatro rutas de escena reales — Fortaleza, Celeridad, Potencia y Taumaturgia; requisitos, coste, efectos y persistencia.");
