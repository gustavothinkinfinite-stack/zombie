"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),ctx={window:{}};
for(const f of ["vtm-urban-layout.js","vtm-physics.js","vtm-npcs.js"])vm.runInNewContext(fs.readFileSync(path.join(__dirname,"..",f),"utf8"),ctx);
const U=ctx.window.VTM_URBAN_LAYOUT,P=ctx.window.VTM_PHYSICS,N=ctx.window.VTM_NPCS,room=U.rooms["venue:hemeroteca"],g={scene:"venue",venue:"hemeroteca"},scene=P.sceneFor(g);
assert.equal(scene,"room:venue:hemeroteca");assert.equal(P.sceneInfo(scene).unitsPerMeter,36);assert.equal(P.sceneFor({scene:"venue",venue:"tuneles"}),"venue");assert.equal(P.sceneFor({scene:"venue",venue:"stjuly"}),"room:venue:stjuly");
const points={spawn:room.spawn,...room.anchors,exit:room.door};assert.equal(N.nearby({...g,...points.spawn}),null);for(const [k,p] of Object.entries(points)){assert.ok(P.canStand(scene,p.x,p.y,11));if(k!=="spawn")assert.equal(N.nearby({...g,...p}).role,k);}
let n=0;for(const [a,p]of Object.entries(points))for(const [b,q]of Object.entries(points)){if(a===b)continue;let route=P.path(scene,p,q),origin=p;for(const s of route){for(let t=0;t<=1.0001;t+=.05)assert.ok(P.canStand(scene,origin.x+(s.x-origin.x)*t,origin.y+(s.y-origin.y)*t,11),a+" -> "+b);origin=s;}assert.equal(origin.x,q.x);assert.equal(origin.y,q.y);n++;}
const old=P.nearestFree(scene,240,145);assert.ok(!P.canStand(scene,240,145));assert.ok(P.canStand(scene,old.x,old.y));console.log("HEMEROTECA VENUE",n,"actual routes and semantic roles; legacy untouched");
