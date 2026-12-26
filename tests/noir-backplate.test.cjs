"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const read=p=>fs.readFileSync(path.join(__dirname,"../"+p),"utf8");
let loads=0;class FakeImage{naturalWidth=960;naturalHeight=600;set src(v){loads++;this.onload();}}
const context={window:{},Image:FakeImage};vm.runInNewContext(read("vtm-noir-backplate.js"),context);
const art=context.window.VTM_NOIR_BACKPLATE,calls=[];
const c={imageSmoothingEnabled:false,drawImage(...args){calls.push(args.slice(1));}};
assert.equal(loads,0,"no premature load");
assert.equal(art.draw(c,"not-a-district"),false);
assert.equal(loads,0);
for(const id of ["stjuly","passy","bastilla","hemeroteca","policia","elysee","saintdenis","tuneles"]){
 calls.length=0;assert.equal(art.status(id),"ready");art.markDistrict(id);assert(art.active());
 assert.equal(art.draw(c,id),true);assert.equal(c.imageSmoothingEnabled,false);assert.equal(calls.length,1,"one pre-rectified plate draw");
 assert.equal(calls.reduce((area,r)=>area+r[6]*r[7],0),480*300);
 for(const r of calls){assert(r.every(Number.isFinite));assert(r[2]>0&&r[3]>0&&r[6]>0&&r[7]>0);assert(r[4]+r[6]<=480&&r[5]+r[7]<=300);}
}
assert.equal(loads,8);art.markDistrict("not-a-district");assert.equal(art.active(),false);assert.equal(loads,8);
let fallbackLoads=0;class LegacyImage{set src(v){fallbackLoads++;if(v.endsWith("passy-estates.webp")){this.onerror();return;}this.naturalWidth=1586;this.naturalHeight=992;this.onload();}}
const fallback={window:{},Image:LegacyImage};vm.runInNewContext(read("vtm-noir-backplate.js"),fallback);calls.length=0;assert(fallback.window.VTM_NOIR_BACKPLATE.draw(c,"passy"));assert.equal(fallbackLoads,2);assert(calls.length>1,"legacy rectified fallback");
const missing={window:{}};vm.runInNewContext(read("vtm-noir-backplate.js"),missing);
assert.equal(missing.window.VTM_NOIR_BACKPLATE.status(),"unavailable");assert.equal(missing.window.VTM_NOIR_BACKPLATE.draw(c,"stjuly"),false);
vm.runInNewContext(read("vtm-appearance.js"),context);
vm.runInNewContext(read("vtm-noir-actors.js"),context);
const actors=context.window.VTM_NOIR_ACTORS;
assert.equal(actors.draw({},0,0),false);
let stack=0,num=0;const grad={addColorStop(){}};const mock=new Proxy({},{
 get(_,k){if(k==="save")return()=>{stack++};if(k==="restore")return()=>{stack--};if(k==="createLinearGradient")return()=>grad;if(k==="fill")return()=>{num++};return()=>{};},
 set(){return true}
});
for(const facing of ["up","down","left","right"]){assert.equal(actors.draw(mock,240,160,{appearance:{skin:"oliva",hair:"plata",coat:"borgona",detail:"bufanda",hairstyle:"largo"},walking:true,facing,cycle:.3}),true);assert.equal(stack,0);}
assert.equal(actors.draw(mock,240,98,{master:true,clan:"Toreador",seated:true,scale:.98}),true);assert.equal(stack,0);for(const v of ["sedan","compact","van","service","taxi","limo"])assert.equal(actors.car(mock,240,160,-1,"#6a4b5e",v),true);assert.equal(stack,0);assert(num>20);
console.log("OK: district coverage/lazy scope/collision projection/fallback; 4 directional avatars and vehicle restores context");
