"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),read=p=>fs.readFileSync(path.join(__dirname,"../"+p),"utf8");
const ctx={window:{}};vm.runInNewContext(read("vtm-data.js"),ctx);vm.runInNewContext(read("vtm-physics.js"),ctx);
const D=ctx.window.VTM_DATA,P=ctx.window.VTM_PHYSICS,centers=D.locations.map(l=>({id:l.id,x:(l.x+l.w/2)/2.1,y:(l.y+l.h/2)/2}));
for(const p of centers){assert(P.canStand("paris",p.x,p.y));const best=centers.map(v=>({...v,d:Math.hypot(v.x-p.x,v.y-p.y)})).sort((a,b)=>a.d-b.d)[0];assert.equal(best.id,p.id);assert(best.d<43);for(const start of [{x:46,y:269},...centers]){const route=P.path("paris",start,p);assert(route.length>0);const q=route.at(-1);assert(Math.hypot(q.x-p.x,q.y-p.y)<18);}}
assert(P.canStand("paris",46,269));
for(const x of [102,238,376]){const n={x,y:163},s={x,y:220};assert(P.canStand("paris",n.x,n.y));assert(P.canStand("paris",s.x,s.y));assert(P.path("paris",n,s).length>0);}
let loads=0,draws=0,dashes=[],saves=0;class FakeImage{naturalWidth=960;naturalHeight=600;set src(v){assert(v.endsWith("paris-atlas.webp"));loads++;this.onload()}}
ctx.Image=FakeImage;vm.runInNewContext(read("vtm-noir-city-map.js"),ctx);const A=ctx.window.VTM_NOIR_CITY_MAP;
assert.equal(loads,0);const c=new Proxy({}, {get(o,k){if(k==="save")return()=>saves++;if(k==="restore")return()=>saves--;if(k==="drawImage")return()=>draws++;if(k==="setLineDash")return a=>dashes.push(a.slice());return()=>{}},set(){return true}});
assert(A.draw(c));assert.equal(loads,1);assert(A.active());const g={scene:"paris",x:46,y:269},travel={target:centers[0],route:[centers[1]]},before=JSON.stringify([g,travel]);assert(A.route(c,g,travel));assert.equal(dashes.length,2);assert.equal(JSON.stringify([g,travel]),before);assert.equal(A.route(c,{scene:"district",x:46,y:269},travel),false);assert(A.token(c,g.x,g.y,{facing:"up"}));assert.equal(saves,0);
const bad={window:{},Image:class{set src(v){this.onerror();}}};vm.runInNewContext(read("vtm-noir-city-map.js"),bad);assert.equal(bad.window.VTM_NOIR_CITY_MAP.draw(c),false);assert.equal(bad.window.VTM_NOIR_CITY_MAP.status(),"failed");
let snapshots=0;ctx.document={createElement(){return {width:0,height:0,getContext:()=>({drawImage(){snapshots++}})}}};vm.runInNewContext(read("vtm-noir-transitions.js"),ctx);const T=ctx.window.VTM_NOIR_TRANSITIONS,cv={width:960,height:600};
assert.equal(T.begin(cv,{scene:"paris"},0,true,true),false);
assert(T.begin(cv,{scene:"district",district:"passy"},1,true,false));assert.equal(snapshots,1);assert(T.active());assert(T.end(c,1.1,true));
assert(T.begin(cv,{scene:"district",district:"passy"},1.12,true,true));assert.equal(snapshots,2);assert(T.end(c,1.2,true));assert.equal(T.end(c,1.5,true),false);assert(!T.active());
assert.equal(T.begin(cv,{scene:"paris"},2,false,true),false);assert.equal(snapshots,2);
assert.equal(saves,0);console.log("OK: 8 exact destinations × 9 origins, residence and 3 bridge axes; atlas load/fallback, real travel thread, token, snapshot transition and FX bypass");
