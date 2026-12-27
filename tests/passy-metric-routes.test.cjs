"use strict";
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),assert=require("node:assert/strict");
const context={window:{}};for(const file of ["vtm-urban-layout.js","vtm-physics.js","vtm-shops.js","vtm-districts.js","vtm-city-life.js"])vm.runInNewContext(fs.readFileSync(path.join(__dirname,"..",file),"utf8"),context);
const {VTM_PHYSICS:P,VTM_URBAN_LAYOUT:U,VTM_DISTRICTS:T,VTM_CITY_LIFE:CITY}=context.window,layout=U.byId.passy,scene=P.sceneFor({scene:"district",district:"passy"});
assert.equal(scene,"district:passy");assert.deepEqual(JSON.parse(JSON.stringify(P.sceneInfo(scene))),{unitsPerMeter:10,radius:5,clearance:8});
assert.equal(P.sceneFor({scene:"district",district:"hemeroteca"}),"district:hemeroteca");assert.equal(P.sceneFor({scene:"district",district:"stjuly"}),"district:stjuly");assert.equal(P.sceneFor({scene:"district",district:"saintdenis"}),"district");
const points={spawn:layout.spawn,...layout.anchors,...layout.exits,event1:layout.events[0],event2:layout.events[1],...layout.regional,civilWitness:layout.consequences.witness,patrol:layout.consequences.patrol};
assert.equal(Object.keys(points).length,17);let count=0;
function sampleRoute(from,to){const route=P.path(scene,from,to);assert.ok(route.length);let pos=from,samples=[];for(const q of route){for(let t=0;t<=1.00001;t+=.01){const p={x:pos.x+(q.x-pos.x)*Math.min(t,1),y:pos.y+(q.y-pos.y)*Math.min(t,1)};assert.ok(P.canStand(scene,p.x,p.y,8),JSON.stringify({from,to,p}));samples.push(p);}pos=q;}assert.equal(pos.x,to.x);assert.equal(pos.y,to.y);return samples;}
for(const [a,from] of Object.entries(points))for(const [b,to] of Object.entries(points))if(a!==b){sampleRoute(from,to);count++;}
assert.equal(count,272);const garden=sampleRoute(layout.spawn,layout.anchors.jardin);assert.ok(garden.some(p=>p.x>100&&p.x<111&&p.y>=182-1e-6&&p.y<=190+1e-6),"Garden must use 24u physical gate");
for(const [name,anchor] of Object.entries(layout.anchors)){const p=T.nearby({scene:"district",district:"passy",...anchor});assert.ok(p,name);assert.equal(p.type,name==="venue"?"venue":name==="map"?"map":name.startsWith("passy-")?"shop":"note",name);if(p.type==="note")assert.equal(p.detail.id,name);if(p.type==="shop")assert.equal(p.shop.id,name);}
for(const [dir,target] of Object.entries({east:"stjuly",south:"hemeroteca"})){const p=layout.exits[dir],near=T.nearby({district:"passy",...p});assert.equal(near.type,"neighbour");assert.equal(near.target,target);const arrival=T.arrival(dir,target,"passy");assert.ok(P.canStand(P.sceneFor({scene:"district",district:target}),arrival.x,arrival.y,8));const back=T.arrival(dir==="east"?"west":"north","passy",target);assert.equal(back.x,p.x);assert.equal(back.y,p.y);}
assert.equal(T.neighbour("passy","west"),null);assert.equal(T.neighbour("passy","north"),null);
const migrated=P.nearestFree(scene,100,80);assert.ok(!P.canStand(scene,100,80));assert.ok(P.canStand(scene,migrated.x,migrated.y,8));
console.log("PASSY metric: 272 directed collision-free routes, physical garden gate, 6 semantic anchors, 2 reciprocal crossings, migration");
