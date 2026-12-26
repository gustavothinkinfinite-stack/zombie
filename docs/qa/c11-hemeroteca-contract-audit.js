"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),read=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8"),window={};
for(const f of ["vtm-data.js","vtm-content.js","vtm-arcs.js","vtm-urban-layout.js","vtm-shops.js","vtm-districts.js","vtm-physics.js","vtm-npcs.js","vtm-story.js","vtm-reactive-districts.js"])vm.runInNewContext(read(f),{window});
const L=window.VTM_URBAN_LAYOUT.byId.hemeroteca,T=window.VTM_DISTRICTS,P=window.VTM_PHYSICS,N=window.VTM_NPCS,K=window.VTM_SHOPS,A=window.VTM_ARCS,S=window.VTM_STORY;const g={scene:"district",district:"hemeroteca",character:{clan:"Toreador",name:"QA",disciplines:{},backgrounds:{}},clock:{night:1,minutes:1140},activeQuest:"archivos",arc:{clues:[],outcome:null,findings:{}},mechanics:{health:7},story:{xp:0,totalXp:0}};
function at(anchor){Object.assign(g,{x:anchor.x,y:anchor.y});}
function reach(scene,from,to){assert.ok(P.canStand(scene,from.x,from.y),JSON.stringify(from));const route=P.path(scene,from,to);assert.ok(route.length,"unreachable "+JSON.stringify(to));assert.ok(route.every(p=>P.canStand(scene,p.x,p.y)),JSON.stringify(route));return route.at(-1);}
const scene=P.sceneFor(g);assert.equal(scene,"district:hemeroteca");let paths=0;
for(const [id,anchor] of Object.entries(L.anchors)){
 const end=reach(scene,L.spawn,anchor);at(end);const found=T.nearby(g);assert.ok(found,id);const actual=found.type==="note"?found.detail.id:found.type==="shop"?found.shop.id:found.type;assert.equal(actual,id);paths++;reach(scene,end,L.spawn);paths++;
}
assert.equal(T.neighbour("hemeroteca","west"),null);
for(const [dir,anchor] of Object.entries(L.exits)){
 const end=reach(scene,L.spawn,anchor);at(end);const hit=T.nearby(g);assert.equal(hit.dir,dir);assert.equal(hit.target,T.neighbour("hemeroteca",dir));
 const opp={north:"south",south:"north",east:"west",west:"east"}[dir],target=hit.target;
 const other=P.nearestFree(P.sceneFor({scene:"district",district:target}),...Object.values(T.arrival(dir,target,"hemeroteca")));
 const back=T.nearby({scene:"district",district:target,...other});assert.equal(back.dir,opp,dir+" return");assert.equal(back.target,"hemeroteca");
 const point=T.arrival(opp,"hemeroteca",target),returnAt=P.nearestFree(scene,point.x,point.y);assert.equal(T.nearby({...g,...returnAt}).dir,dir);reach(scene,returnAt,L.spawn);paths+=2;
}
assert.equal(paths,18);console.log("PASS: C11 Hemeroteca seis anclas públicas, ida/vuelta, tres cruces y retornos semánticos, camino libre.");
at(L.anchors.prensa);assert.ok(S.spatialNote(g,"hemeroteca","prensa"));assert.equal(S.spatialNote(g,"hemeroteca","prensa"),null);at(L.anchors.biblioteca);assert.ok(S.spatialNote(g,"hemeroteca","biblioteca"));assert.equal(g.story.spatialDiscovery.stage,"crossing");assert.equal(g.arc.clues.length,0);
at(L.exits.north);assert.equal(S.spatialCrossing(g,"hemeroteca","policia","south"),false);at(L.exits.south);assert.ok(S.spatialCrossing(g,"hemeroteca","policia","south"));g.district="policia";const note=T.byId.policia.details.find(d=>d.id==="expedientes");at(note);assert.ok(S.spatialNote(g,"policia","expedientes"));g.scene="venue";g.venue="policia";assert.ok(S.earlySourcePaths(g,"policia").some(p=>p.id==="spatial"));assert.equal(g.arc.clues.length,0);
console.log("PASS: C30 recorrido prensa+biblioteca+salida sur+fachada; no evidencia automática.");
g.scene="venue";g.venue="hemeroteca";let start={x:240,y:237};for(const role of ["exit","workfield","npc","display"]){
 let found;for(let y=50;y<294&&!found;y+=4)for(let x=24;x<457&&!found;x+=4){const p={x,y};if(P.canStand("venue",x,y)&&N.nearby({...g,...p})?.role===role){try{const e=reach("venue",start,p);if(N.nearby({...g,...e})?.role===role)found=e;}catch{}}}
 assert.ok(found,role);
}
assert.ok(A.presence("dupont",{minutes:19*60}));assert.ok(!A.presence("dupont",{minutes:2*60}));assert.equal(A.waitPlan("dupont",{night:1,minutes:125}).night,2);
g.scene="sidevenue";g.sidevenue="hemeroteca-libreria";for(const role of ["exit","clerk","clue","shelf"]){
 let found;for(let y=50;y<294&&!found;y+=4)for(let x=24;x<457&&!found;x+=4){const p={x,y};if(P.canStand("sidevenue",x,y)&&K.nearest({...g,...p})?.type===role){try{const e=reach("sidevenue",{x:240,y:250},p);if(K.nearest({...g,...e})?.type===role)found=e;}catch{}}}
 assert.ok(found,role);if(role==="shelf"){at(found);assert.ok(S.archiveObservation(g,"shelf"));assert.equal(S.archiveObservation(g,"shelf"),null);}
}
g.scene="venue";g.venue="hemeroteca";at({x:350,y:146});assert.equal(N.nearby(g)?.role,"display");assert.ok(S.archiveObservation(g,"display"));assert.equal(S.archiveObservation(g,"display"),null);at({x:130,y:143});g.conspiracy={started:true,chapter:1,clues:{}};assert.ok(S.archiveWalkReady(g));assert.ok(S.markArchiveWalk(g));assert.equal(S.archiveWalkReady(g),false);
console.log("PASS: interiores aún legacy, anclas N/K accesibles, Dupont límites 19–02, ruta librería/mueble/cotejo compartida.");

const REG=window.VTM_REACTIVE_DISTRICTS,city={scene:"district",district:"hemeroteca",clock:{night:1,minutes:21*60+50},character:{clan:"Toreador",name:"QA"},mechanics:{health:7}};
const seen=new Set();for(const minute of [21*60+50,22*60+30]){city.clock.minutes=minute;REG.tick(city);for(const p of REG.visible(city)){const end=reach(scene,L.spawn,p);city.x=end.x;city.y=end.y;assert.equal(T.nearby(city),null,p.id+" menu preempted");assert.equal(REG.near(city).id,p.id);seen.add(p.id);}}
assert.equal(seen.size,4);console.log("PASS: cuatro puntos reactivos Legajo alterado, ventanas de tiempo y prioridad de interacción sin interceptación por anclas físicas.");