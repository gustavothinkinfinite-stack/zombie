"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict"),W={};
for(const p of ["vtm-urban-layout.js","vtm-atlas-nav.js","vtm-physics.js","vtm-shops.js","vtm-districts.js","vtm-city-life.js","vtm-noir-atmosphere.js"])new Function("window",fs.readFileSync(p,"utf8"))(W);
const L=W.VTM_URBAN_LAYOUT.byId.tuneles,P=W.VTM_PHYSICS,T=W.VTM_DISTRICTS,CITY=W.VTM_CITY_LIFE,scene=P.sceneFor({scene:"district",district:"tuneles"});
assert.equal(scene,"district:tuneles");assert.equal(P.sceneInfo(scene).unitsPerMeter,10);assert.equal(L.vehiclePolicy,"none");assert.equal(L.cars.length,0);assert.equal(W.VTM_URBAN_LAYOUT.rooms["venue:tuneles"].unitScale,36);
const pts=[L.spawn,...Object.values(L.anchors),...Object.values(L.exits),...L.events,...Object.values(L.consequences),...Object.values(L.regional)];assert.equal(pts.length,17);
let pairs=0,samples=0;
for(let i=0;i<pts.length;i++)for(let j=0;j<pts.length;j++){if(i===j)continue;let a=pts[i],goal=pts[j];assert(P.canStand(scene,a.x,a.y,8));const route=P.path(scene,a,goal);assert(route.length);for(const q of route){const n=Math.max(1,Math.ceil(Math.hypot(q.x-a.x,q.y-a.y)/.5));for(let t=0;t<=n;t++){assert(P.canStand(scene,a.x+(q.x-a.x)*t/n,a.y+(q.y-a.y)*t/n,8));samples++}a=q;}assert(Math.hypot(a.x-goal.x,a.y-goal.y)<.001);pairs++;}
assert.equal(pairs,272);let walker=0;for(const r of L.walkers)for(let p=r.lo;p<=r.hi;p+=.5)for(const off of [-4,0,4]){assert(P.canStand(scene,r.vertical?r.x+off:p,r.vertical?p:r.y+off,4));walker++;}
assert.equal(walker,1716);
for(const [id,a] of Object.entries(L.anchors)){const hit=T.nearby({district:"tuneles",x:a.x,y:a.y});if(id==="venue"||id==="map")assert.equal(hit.type,id);else if(id.startsWith("tuneles-"))assert.equal(hit.shop.id,id);else assert.equal(hit.detail.id,id);}
for(const [dir,id,back] of [["north","bastilla","south"],["west","policia","east"]]){const a=L.exits[dir];assert.equal(T.nearby({district:"tuneles",x:a.x,y:a.y}).target,id);assert.equal(T.neighbour(id,back),"tuneles");}
assert.deepEqual(Object.keys(L.exits).sort(),["north","west"]);
for(const p of [...L.events,...Object.values(L.consequences),...Object.values(L.regional)])assert.equal(T.nearby({district:"tuneles",x:p.x,y:p.y}),null);
let car=0,civil=0,layoutCalls=0;W.VTM_NOIR_ACTORS={car(){car++;return true},draw(){civil++;return true}};W.VTM_NOIR_CIVILIANS={draw(){civil++;return true}};W.VTM_NOIR_GLYPHS={marker:()=>true};W.VTM_URBAN_LAYOUT={...W.VTM_URBAN_LAYOUT,pathPosition(){layoutCalls++;throw Error("No cars underground");}};
const c=new Proxy({globalAlpha:1},{get(o,k){if(k in o)return o[k];return ()=>{};},set(o,k,v){o[k]=v;return true}});
for(let h of [1200,1350,60,180])CITY.districtDraw(c,{scene:"district",district:"tuneles",clock:{night:2,minutes:h},x:L.spawn.x,y:L.spawn.y,character:{clan:"Toreador"}},12,true);
assert.equal(car,0);assert.equal(layoutCalls,0);assert(civil>0);
let rainLines=0,groundFills=0;const atm=new Proxy({globalAlpha:1,createRadialGradient(){return {addColorStop(){}}},lineTo(){rainLines++},fillRect(){groundFills++}},{get(o,k){return k in o?o[k]:()=>{}},set(o,k,v){o[k]=v;return true}});const weather={scene:"district",district:"tuneles",clock:{night:2,minutes:1250},x:L.spawn.x,y:L.spawn.y};
assert(W.VTM_NOIR_ATMOSPHERE.draw(atm,weather,3,true));assert.equal(rainLines,0);assert(W.VTM_NOIR_ATMOSPHERE.ground(atm,weather,3,true));assert(groundFills>0);
let rects=[];const draw=new Proxy({fillRect(x,y,w,h){rects.push([x,y,w,h])}},{get(o,k){return k in o?o[k]:()=>{}},set(o,k,v){o[k]=v;return true}});assert(W.VTM_URBAN_LAYOUT.drawFallback(draw,"tuneles"));for(const p of L.passages)assert(rects.some(r=>r[0]===p.x&&r[1]===p.y&&r[2]===p.w&&r[3]===p.h));
console.log("TUNELES metric "+JSON.stringify({pairs,samples,walker,roles:8,noCars:true,noRain:true,legacyVenue:true,fallback:true}));
