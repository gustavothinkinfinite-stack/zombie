"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),ctx={window:{}};
for(const f of ["vtm-urban-layout.js","vtm-physics.js","vtm-content.js"])vm.runInNewContext(fs.readFileSync(path.join(__dirname,"..",f),"utf8"),ctx);
const U=ctx.window.VTM_URBAN_LAYOUT,P=ctx.window.VTM_PHYSICS,C=ctx.window.VTM_CONTENT,room=U.rooms["Ventrue:study"],scene=P.sceneFor({scene:"study",character:{clan:"Ventrue"}});
assert.equal(scene,"room:Ventrue:study");assert.equal(P.sceneInfo(scene).unitsPerMeter,36);assert.equal(P.sceneInfo(scene).radius,8);assert.equal(P.sceneInfo(scene).clearance,11);
assert.equal(P.sceneFor({scene:"study",character:{clan:"Toreador"}}),"study");assert.equal(P.sceneFor({scene:"quarters",character:{clan:"Ventrue"}}),"quarters");
const points={spawn:room.spawn,...room.anchors,door:room.door},safe=Object.fromEntries(Object.entries(points).map(([id,p])=>[id,P.nearestFree(scene,p.x,p.y,11)]));
for(const id of ["dossier","cabinet","map"])assert.ok(Math.hypot(safe[id].x-points[id].x,safe[id].y-points[id].y)<52);
assert.ok(Math.hypot(safe.map.x-room.door.x,safe.map.y-room.door.y)>24,"map and exit must not overlap");assert.ok(Math.hypot(room.spawn.x-room.door.x,room.spawn.y-room.door.y)<24);
let n=0;for(const [a,p]of Object.entries(safe))for(const [b,q]of Object.entries(safe)){if(a===b)continue;let route=P.path(scene,p,q),origin=p;for(const s of route){for(let t=0;t<=1.0001;t+=.05)assert.ok(P.canStand(scene,origin.x+(s.x-origin.x)*t,origin.y+(s.y-origin.y)*t,11),a+" -> "+b);origin=s;}assert.ok(Math.hypot(origin.x-q.x,origin.y-q.y)<1);n++;}
const old=P.nearestFree(scene,240,190);assert.ok(!P.canStand(scene,240,190));assert.ok(P.canStand(scene,old.x,old.y));const items=U.roomObjects("study","Ventrue",C.residenceObjects.study);assert.deepEqual(items.map(o=>o.id),C.residenceObjects.study.map(o=>o.id));assert.equal(items.find(o=>o.id==="map").y,221);assert.equal(C.residenceObjects.study.find(o=>o.id==="map").y,212);console.log("METRIC ROOM",n,"physical directed routes, map/door separated, old position recovered and legacy unchanged");
