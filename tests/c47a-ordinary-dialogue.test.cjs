"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
const window={};vm.runInNewContext(fs.readFileSync(path.join(__dirname,"../vtm-city-consequences.js"),"utf8"),{window});
const C=window.VTM_CITY_CONSEQUENCES;
let active,dialogs,counts,result;
function fixture(kind="witness",embraced=true,minute=1300) {
 const g={scene:"district",district:"bastilla",x:kind==="witness"?177:320,y:225,clock:{night:2,minutes:minute},embraced,mechanics:{health:7,blood:5,will:3},character:{humanity:7},factions:{},history:[]};
 C.init(g);g.cityConsequences.heat.bastilla=kind==="patrol"?30:10;
 g.cityConsequences.witnesses["bastilla:1"]={district:"bastilla",firstNight:1,trust:0,speaks:false,seenSources:["example"]};
 active=g;dialogs=[];counts={roll:0,save:0,refresh:0,advance:0,log:0};result=true;
 C.bind({getGame:()=>active,ask:(t,m,o)=>dialogs.push(o),roll:()=>{counts.roll++;return {success:result,dice:[result?9:1]};},advance:m=>{counts.advance+=m;g.clock.minutes=(g.clock.minutes+m)%1440;},save:()=>counts.save++,refresh:()=>counts.refresh++,log:()=>counts.log++});
 return g;
}
function option(g,kind){assert.ok(C.interact(g));return dialogs.at(-1).find(x=>x.label.includes(kind==="witness"?"Escuchar al testigo":"Explicar tu presencia"));}
function unchanged(g,action,label){const snapshot=JSON.stringify(g),before=JSON.stringify(counts);action();assert.equal(JSON.stringify(counts),before,label+" no roll/cost/save");assert.equal(JSON.stringify(g),snapshot,label+" no change");}
const tests=[];
function test(name,fn){tests.push([name,fn]);}
test("acciones físicas caducadas por distancia, escena, tiempo, noche, personaje",()=>{
 for(const kind of ["witness","patrol"])for(const [label,change] of [["distancia",g=>g.x=800],["escena",g=>{g.scene="venue";g.venue="bastilla";}],["minuto",g=>g.clock.minutes++],["noche",g=>g.clock.night++],["personaje",g=>active={...g}],["incapacidad",g=>g.mechanics.health=0],["combate",g=>g.combat={active:true}]]){const g=fixture(kind),o=option(g,kind);assert.ok(o);change(g);unchanged(g,o.action,kind+" "+label);}
});
test("no sustituir testigo ni aceptar patrulla ausente",()=>{
 let g=fixture(),o=option(g,"witness");g.cityConsequences.witnesses["bastilla:2"]={district:"bastilla",firstNight:2,trust:0,speaks:false,seenSources:["other"]};unchanged(g,o.action,"identidad");
 g=fixture("patrol");o=option(g,"patrol");g.cityConsequences.heat.bastilla=19;unchanged(g,o.action,"patrulla ausente");
});
test("sin opción si no quedan diez minutos o hay incapacidad",()=>{
 for(const kind of ["witness","patrol"]){let g=fixture(kind,true,351);assert.equal(option(g,kind),undefined);g=fixture(kind);g.mechanics.health=0;assert.equal(option(g,kind),undefined);}
});
test("Ghoul y Vástago conservan declaración legítima, coste y fallo originales",()=>{
 for(const embraced of [false,true])for(const kind of ["witness","patrol"])for(const success of [false,true]){const g=fixture(kind,embraced,350),o=option(g,kind);assert.ok(o);result=success;o.action();assert.equal(counts.roll,1);assert.equal(counts.advance,10);assert.equal(counts.save,1);assert.equal(g.mechanics.blood,5);assert.equal(g.mechanics.will,3);if(kind==="witness"){assert.equal(g.cityConsequences.witnesses["bastilla:1"].speaks,success);assert.equal(g.cityConsequences.witnesses["bastilla:1"].trust,success?1:-1);}else assert.equal(g.cityConsequences.heat.bastilla,success?15:37);unchanged(g,o.action,"repetido");}
});
let failed=0;for(const [name,fn] of tests){try{fn();console.log("PASS",name);}catch(e){failed++;console.error("FAIL",name,e.message);}}if(failed)process.exitCode=1;
