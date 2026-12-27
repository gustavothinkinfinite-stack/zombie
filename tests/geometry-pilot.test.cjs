"use strict";
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),assert=require("node:assert/strict");
const context={window:{}};for(const file of ["vtm-urban-layout.js","vtm-physics.js"])vm.runInNewContext(fs.readFileSync(path.join(__dirname,"..",file),"utf8"),context);
const P=context.window.VTM_PHYSICS,scene=P.sceneFor({scene:"district",district:"hemeroteca"}),layout=context.window.VTM_URBAN_LAYOUT.byId.hemeroteca,p={spawn:layout.spawn,...layout.anchors,...layout.exits,event1:layout.events[0],event2:layout.events[1],...layout.regional,civilWitness:layout.consequences.witness,patrol:layout.consequences.patrol};
assert.equal(scene,"district:hemeroteca");assert.equal(P.sceneFor({scene:"district",district:"stjuly"}),"district:stjuly");assert.equal(P.sceneFor({scene:"district",district:"saintdenis"}),"district");assert.equal(P.sceneInfo("district").radius,8);assert.equal(P.sceneInfo(scene).clearance,8);
let n=0;for(const [a,from] of Object.entries(p))for(const [b,to] of Object.entries(p)){if(a===b)continue;const route=P.path(scene,from,to);assert.ok(route.length,a+" -> "+b);let pos=from;for(const q of route){for(let t=0;t<=1.00001;t+=.05)assert.ok(P.canStand(scene,pos.x+(q.x-pos.x)*t,pos.y+(q.y-pos.y)*t,8),a+" -> "+b+" colliding route");pos=q;}assert.equal(pos.x,to.x);assert.equal(pos.y,to.y);n++;}
for(const [x0,y0,x1,y1] of [[55,136,260,136],[206,219,446,219],[360,60,360,128],[194,224,194,277]])for(let t=0;t<=1.00001;t+=.01)assert.ok(P.canStand(scene,x0+(x1-x0)*t,y0+(y1-y0)*t,4));
const migrated=P.nearestFree(scene,100,80);assert.ok(P.canStand(scene,migrated.x,migrated.y,8));assert.ok(!P.canStand(scene,100,80));
console.log("Pilot geometry",n,"directed routes; walker paths and old position migration pass");
