"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");const read=p=>fs.readFileSync(path.join(__dirname,"../"+p),"utf8");const c={window:{}};vm.runInNewContext(read("vtm-physics.js"),c);const P=c.window.VTM_PHYSICS;
const furniture=JSON.stringify(P.obstacles("house"));const starts=[{x:240,y:232},{x:38,y:253},{x:443,y:253},{x:240,y:278}];
const targets=[{x:240,y:98},{x:38,y:253},{x:443,y:253},{x:240,y:278},{x:89,y:176},{x:392,y:171}];
let total=0;for(const clan of ["Toreador","Ventrue","Tremere","Nosferatu","Brujah","Gangrel","Malkavian"]){for(const start of starts)for(const target of targets){const p=P.nearestFree("house",target.x,target.y,11),route=P.path("house",start,target);assert(route.length>0,clan);for(const point of route)assert(P.canStand("house",point.x,point.y));assert(Math.hypot(route.at(-1).x-p.x,route.at(-1).y-p.y)<17);if(target.y===98)assert(Math.hypot(route.at(-1).x-240,route.at(-1).y-98)<62);total++;}}
assert.equal(JSON.stringify(P.obstacles("house")),furniture);
console.log("OK:",total,"route reachability checks on shared house physics");