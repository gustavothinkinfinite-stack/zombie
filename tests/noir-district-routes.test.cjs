"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),read=p=>fs.readFileSync(path.join(__dirname,"../"+p),"utf8");
const ctx={window:{}};vm.runInNewContext(read("vtm-physics.js"),ctx);vm.runInNewContext(read("vtm-districts.js"),ctx);const P=ctx.window.VTM_PHYSICS,T=ctx.window.VTM_DISTRICTS;
let routes=0;for(const d of T.defs){
 const start=P.nearestFree("district",240,165,11);
 const goals=[{x:240,y:126,type:"venue"},{x:83,y:263,type:"map"},...d.details.map(s=>({...s,type:"note"})),...Object.entries(T.exits).filter(([dir])=>T.neighbour(d.id,dir)).map(([dir,p])=>({...p,type:"neighbour",dir}))];
 for(const p of goals){const goal=P.nearestFree("district",p.x,p.y,11);assert(P.canStand("district",goal.x,goal.y,11));const route=P.path("district",start,goal);assert(route.length>0,d.id+":"+p.type);assert(route.every(r=>P.canStand("district",r.x,r.y,11)),d.id+" route collision");const end=route.at(-1);assert(Math.hypot(end.x-goal.x,end.y-goal.y)<=17,d.id+":"+p.type+" incomplete");const near=T.nearby({district:d.id,x:goal.x,y:goal.y});assert(near,d.id+":"+p.type+" trigger");routes++;}
}
let variants=[],people=0;ctx.window.VTM_NOIR_BACKPLATE={active:()=>true};ctx.window.VTM_NOIR_ACTORS={car(c,x,y,d,col,v){variants.push(v);return true},draw(){people++;return true}};vm.runInNewContext(read("vtm-city-life.js"),ctx);const CITY=ctx.window.VTM_CITY_LIFE;
const mock={save(){},restore(){},globalAlpha:1};
for(const [id,expected] of Object.entries({elysee:["limo","sedan"],tuneles:["service"],stjuly:["taxi","compact","sedan"],saintdenis:["service","van","compact"]})){
 variants=[];const g={scene:"district",district:id,x:240,y:165,clock:{night:1,minutes:1215}};for(let time=0;time<25;time+=3)CITY.districtDraw(mock,g,time,false);assert(variants.length>0,id);assert(variants.every(v=>expected.includes(v)),id+" invalid fleet");assert(expected.every(v=>variants.includes(v)),id+" missing variants");
}
assert(people>0);console.log("OK:",routes,"district navigation routes; four visual fleets and real walkers");
