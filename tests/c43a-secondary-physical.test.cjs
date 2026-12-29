"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict"),window={};
const ctx=vm.createContext({window,console,assert});
for(const f of ["vtm-urban-layout.js","vtm-shops.js","vtm-local-cases.js"])vm.runInContext(fs.readFileSync(f,"utf8"),ctx);
const source=fs.readFileSync("vtm-game.js","utf8");
const extract=n=>{const match=source.match(new RegExp("function "+n+"\\([\\s\\S]*?\\n }"));assert(match,n);return match[0]};
vm.runInContext([extract("investigateLocalCase"),extract("shopCaseChoices")].join("\n")+`
const K=window.VTM_SHOPS,CASES=window.VTM_LOCAL_CASES;
const H=null,T=null;
let game,rolls=0,spent=0,saves=0,success=true,exposed=0;
function notice(){}function log(){}function hud(){}function save(){saves++}function askMenu(){}function exposure(n){exposed+=n}
function advanceClock(n){spent+=n;game.clock.minutes+=n}
function dicePool(){rolls++;return {success,dice:[success?9:1]}}
function fresh(id){
 game={scene:"sidevenue",sidevenue:id,clock:{night:2,minutes:1280},embraced:true,character:{disciplines:{Auspex:3,Presencia:1}},mechanics:{blood:5,health:7},localClues:[]};
 return K.byId[id];
}
function place(role){
 const a=window.VTM_URBAN_LAYOUT.rooms["sidevenue:"+game.sidevenue]?.anchors[role]||{clerk:{x:240,y:104},clue:{x:130,y:143},shelf:{x:350,y:146}}[role];
 Object.assign(game,{x:a.x,y:a.y});assert.equal(K.nearest(game)?.type,role);
}
const routeFor=shop=>CASES.alternatives.find(x=>x.shop===shop.id);
const choose=shop=>shopCaseChoices(shop).find(x=>x.label.includes(routeFor(shop).label));
function blocked(shop){
 const snap=JSON.stringify(game),n=rolls,s=spent,sv=saves,e=exposed;
 assert(CASES.alternativeReason(game,shop,routeFor(shop)),"wrong physical source must reject");
 assert(CASES.useAlternative(game,shop,routeFor(shop),{success:true})===null);
 investigateLocalCase(shop,routeFor(shop));
 assert.equal(JSON.stringify(game),snap);assert.equal(rolls,n);assert.equal(spent,s);assert.equal(saves,sv);assert.equal(exposed,e);
}
let shop=fresh("passy-conserjeria");place("shelf");blocked(shop);assert(choose(shop).disabled);
place("clerk");let old=choose(shop);assert.equal(old.disabled,false);
place("shelf");let n=rolls;old.action();assert.equal(rolls,n);assert.equal(game.mechanics.blood,5);
place("clerk");old=choose(shop);game.clock.minutes++;old.action();assert.equal(rolls,n);
choose(shop).action();assert.equal(rolls,n+1);assert.equal(game.mechanics.blood,4);assert.equal(CASES.progress(game,"entregas").count,1);assert.equal(game.localCases.entregas.methods[shop.id],"Presencia");

shop=fresh("passy-anticuario");place("clerk");blocked(shop);assert(choose(shop).disabled);
place("clue");old=choose(shop);assert.equal(old.disabled,false);const previous=game;game=JSON.parse(JSON.stringify(game));n=rolls;old.action();assert.equal(rolls,n);assert.equal(previous.mechanics.blood,5);
place("shelf");success=false;choose(shop).action();assert.equal(rolls,n+1);assert.equal(game.mechanics.blood,4);assert.equal(CASES.progress(game,"objetos").count,0);
assert(choose(shop).disabled);
game.clock.night++;success=true;place("clue");choose(shop).action();assert.equal(CASES.progress(game,"objetos").count,1);assert.equal(game.mechanics.blood,3);
assert.equal(game.localCases.objetos.methods[shop.id],"Auspex");
assert.equal(spent,24);assert.equal(exposed,3);
for(const route of CASES.alternatives){
 const id=route.shop;shop=fresh(id);const def=CASES.definitions.find(d=>d.steps.includes(id));
 game.localClues=def.steps.slice(0,def.steps.indexOf(id));
 const role=route.discipline==="Auspex"?"clue":"clerk";
 place(role);assert.equal(CASES.alternativeReason(game,shop,route),null,id);
 place(role==="clerk"?"shelf":"clerk");assert(CASES.alternativeReason(game,shop,route),id);
}
console.log("C43A real shop anchors, actual GAME menu/alternative callbacks, physical scopes, no mutation on rejection, stale and valid results PASS");
`,ctx);
