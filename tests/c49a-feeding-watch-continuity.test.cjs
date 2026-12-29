"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
const window={};const ctx=vm.createContext({window});for(const f of ["vtm-data.js","vtm-urban-layout.js","vtm-physics.js","vtm-city-consequences.js","vtm-city-life.js","vtm-hunters.js","vtm-save.js","vtm-court.js","vtm-vitae.js","vtm-mechanics.js"])vm.runInContext(fs.readFileSync(path.join(__dirname,"..",f),"utf8"),ctx);
const C=window.VTM_CITY_CONSEQUENCES,H=window.VTM_HUNTERS,M=window.VTM_MECHANICS,V=window.VTM_VITAE,P=window.VTM_PHYSICS,S=window.VTM_SAVE,D=window.VTM_DATA;
const map=new Map,storage={getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v)},key="qa";
const fail={success:false,net:0,dice:[1,1]},yes={success:true,net:2,dice:[9,9]};
function fixture(){return {version:1,character:{clan:"Toreador",name:"QA continuidad",willpower:5,humanity:7,disciplines:{Auspex:1,Celeridad:1,Presencia:1},virtues:{Conciencia:3,Autocontrol:5,Coraje:3}},embraced:true,initialDisciplines:{status:"complete"},clock:{night:1,minutes:1200},mechanics:{health:7,blood:6,will:5},scene:"district",district:"bastilla",x:240,y:195,exposure:0,court:{recognized:true,permits:{bastilla:40}},history:[],factions:{},access:{},elizabeth:{hunters:false}};}
function cell(g){return g.cityConsequences.repression.cells.bastilla;}
function next(g){g.clock.night++;g.clock.minutes=1200;M.nextNight(g);C.tick(g);H.init(g);return g;}
function hunt(g,roll=fail,approach="reckless"){
 g.scene="venue";g.venue="bastilla";g.x=350;g.y=146;
 const r=M.huntResult(g,roll,approach);assert.ok(r,"legitimate once per night");
 V.afterHunt(g,r,roll,()=>.99,{checked:true});const domain=window.VTM_COURT.hunting(g,g.venue,{success:roll.success});
 assert.equal(C.recordHunt(g,r,roll,domain),approach==="prudent"&&roll.success?false:true);
 assert.equal(C.recordHunt(g,r,roll,domain),false,"dedup same incident");
 if(r.exposure){g.exposure+=r.exposure;C.exposure(g,r.exposure,"La caza nocturna puso en riesgo la Mascarada.");}
 g.clock.minutes+=M.huntTiming(g,approach).minutes;C.tick(g);
 g.scene="district";g.venue=null;g.x=240;g.y=195;
 return g;
}
function restore(g){assert(S.save(storage,key,g,D.clans));return S.load(storage,key,D.clans).game;}
function watcher(g){return H.source(g)?.origin;}
const groups=[];const test=(n,f)=>groups.push([n,f]);
test("la advertencia corresponde a dos noches anteriores, no a una anterior y la actual",()=>{
 let g=fixture();hunt(g);next(g);assert.equal(watcher(g),undefined);hunt(g);
 assert.equal(watcher(g),undefined);assert.equal(cell(g).feedingWatchNight,0);assert(!g.cityConsequences.history.some(x=>x.id==="pressure:feeding-watch:bastilla:2"));
 next(g);assert.equal(watcher(g),"feeding-pressure");assert.equal(cell(g).feedingWatchNight,3);
});
test("tercer intento no borra al observador de dos noches precedentes",()=>{
 let g=fixture();hunt(g);next(g);hunt(g);next(g);assert.equal(watcher(g),"feeding-pressure");
 const id=H.ensure(g,P).source,serial=JSON.stringify(g.hunters.follower);
 hunt(g);assert.equal(cell(g).feedingWatchNight,3);assert.equal(watcher(g),"feeding-pressure","third incident cannot cancel tonight's actual consequence");
 assert.equal(H.ensure(g,P).source,id);assert.equal(JSON.stringify(g.hunters.follower),serial);assert(H.position(g));assert.deepEqual([...cell(g).feedingNights],[1,2,3]);
 g=restore(g);C.tick(g);assert.equal(watcher(g),"feeding-pressure");assert.equal(H.ensure(g,P).source,id);assert.equal(g.hunters.history.filter(v=>v.includes("una silueta apareció")).length,1);
 // Next night the legitimate new incident sustains a distinct episode, never replays old one.
 next(g);assert.equal(watcher(g),"feeding-pressure");assert.equal(g.hunters.resolved[id],"expired");assert.equal(H.ensure(g,P).source,"3:bastilla");assert.notEqual(H.ensure(g,P).source,id);
});
test("no inventa seguimiento desde una sola noche, presión antigua ni caza prudente",()=>{
 let g=fixture();hunt(g);next(g);assert.equal(watcher(g),undefined);
 C.recordPressure(g,"bastilla","qa-old",5);C.tick(g);assert.equal(watcher(g),undefined);
 let prudent=fixture();hunt(prudent,yes,"prudent");next(prudent);hunt(prudent,yes,"prudent");next(prudent);assert.equal(watcher(prudent),undefined);
 assert.deepEqual([...cell(prudent).feedingNights],[]);
});
test("historia acotada y no se infiere un incidente perdido del guardado",()=>{
 let g=fixture();hunt(g);next(g);hunt(g);next(g);hunt(g);
 const h=cell(g);h.feedingNights=[2,3]; // old lossy shape, no prior second night available
 g=restore(g);assert.equal(watcher(g),undefined);
 for(let i=0;i<5;i++){next(g);g.mechanics.blood=6;hunt(g);assert(cell(g).feedingNights.length<=3);}
});
let fails=0;for(const [name,fn] of groups){try{fn();console.log("PASS",name);}catch(e){fails++;console.error("FAIL",name,e.message);}}if(fails)process.exitCode=1;
