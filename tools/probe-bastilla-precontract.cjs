"use strict";
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const base=path.resolve(__dirname,".."),l=JSON.parse(fs.readFileSync(path.join(base,"docs/bastilla-layout-precontract.json"),"utf8")),W={};
const load=p=>new Function("window",fs.readFileSync(path.join(base,p),"utf8"))(W);
load("vtm-urban-layout.js");W.VTM_URBAN_LAYOUT={...W.VTM_URBAN_LAYOUT,byId:{...W.VTM_URBAN_LAYOUT.byId,bastilla:l}};
for(const p of ["vtm-physics.js","vtm-shops.js","vtm-districts.js","vtm-city-life.js"])load(p);
const P=W.VTM_PHYSICS,T=W.VTM_DISTRICTS,scene=P.sceneFor({scene:"district",district:"bastilla"});
assert.equal(scene,"district:bastilla");assert.equal(P.sceneInfo(scene).unitsPerMeter,10);
const pts=[["spawn",l.spawn],...Object.entries(l.anchors),...Object.entries(l.exits),...l.events.map((p,i)=>["event"+i,p]),...Object.entries(l.consequences),...Object.entries(l.reactive)];assert.equal(pts.length,19);
let paths=0;for(const [a,p] of pts){assert(P.canStand(scene,p.x,p.y,8),a);for(const [b,q] of pts){if(a===b)continue;const route=P.path(scene,p,q);assert(route?.length,a+" → "+b);let old=p;for(const z of route){for(let i=0;i<=20;i++){const t=i/20;assert(P.canStand(scene,old.x+(z.x-old.x)*t,old.y+(z.y-old.y)*t,8),a+" → "+b+" clearance");}old=z;}assert(Math.hypot(old.x-q.x,old.y-q.y)<.01,a+" → "+b+" exact arrival");paths++;}}
let pedestrians=0;for(const route of l.walkers)for(let p=route.lo;p<=route.hi;p++)for(const off of [-4,0,4]){const x=route.vertical?route.x+off:p,y=route.vertical?p:route.y+off;assert(P.canStand(scene,x,y,4));pedestrians++;}
const roles={venue:"venue",graffiti:"note",bar:"note","bastilla-bar":"shop","bastilla-estudio":"shop",map:"map"};
for(const [k,a] of Object.entries(l.anchors)){const hit=T.nearby({district:"bastilla",x:a.x,y:a.y});assert.equal(hit?.type,roles[k]);if(hit.type==="note")assert.equal(hit.detail.id,k);if(hit.type==="shop")assert.equal(hit.shop.id,k);}
const neighbours={west:"hemeroteca",east:"saintdenis",north:"stjuly",south:"tuneles"},opp={north:"south",south:"north",east:"west",west:"east"};
for(const [dir,a] of Object.entries(l.exits)){const hit=T.nearby({district:"bastilla",x:a.x,y:a.y});assert.equal(hit?.type,"neighbour");assert.equal(hit.target,neighbours[dir]);assert.equal(T.neighbour(hit.target,opp[dir]),"bastilla");}
for(const p of [...l.events,...Object.values(l.consequences),...Object.values(l.reactive)])assert.equal(T.nearby({district:"bastilla",x:p.x,y:p.y}),null,"public event not shadowed by T role");
const roadContains=(x,y)=>x<0||x>480||y<0||y>300||l.roads.some(r=>x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h);
let carSamples=0;for(const route of l.cars){const total=W.VTM_URBAN_LAYOUT.pathPosition(route,0).total;for(let t=0;t<total;t+=.5){const p=W.VTM_URBAN_LAYOUT.pathPosition(route,t),a=p.angle;for(const f of [-23.5,-12,0,12,23.5])for(const w of [-9.5,0,9.5]){const x=p.x+f*Math.cos(a)-w*Math.sin(a),y=p.y+f*Math.sin(a)+w*Math.cos(a);assert(roadContains(x,y),"car footprint outside road");carSamples++;}}}
assert.equal(paths,342);assert.equal(pedestrians,1401);assert.equal(carSamples,46215);
console.log("Bastilla preflight: "+paths+" routes, "+pedestrians+" walker samples, "+carSamples+" vehicle footprint samples; 10 exact T roles/gates, no event overlap, all 4 reciprocal.");
