"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const src=fs.readFileSync(path.join(__dirname,"../vtm-noir-backplate.js"),"utf8");
class FakeImage{naturalWidth=1586;naturalHeight=992;set src(v){this.onload();}}
const context={window:{},Image:FakeImage};vm.runInNewContext(src,context);
const art=context.window.VTM_NOIR_BACKPLATE,calls=[];
const c={imageSmoothingEnabled:false,drawImage(...args){calls.push(args.slice(1));}};
assert.equal(art.status(),"ready");
assert.equal(art.draw(c,"passy"),false);
assert.equal(art.draw(c,"stjuly"),true);
assert.equal(c.imageSmoothingEnabled,false);
assert.equal(calls.length,72);
assert.equal(calls.reduce((area,r)=>area+r[6]*r[7],0),480*300);
for(const r of calls){assert(r.every(Number.isFinite));assert(r[2]>0&&r[3]>0&&r[6]>0&&r[7]>0);}
const missing={window:{}};vm.runInNewContext(src,missing);
assert.equal(missing.window.VTM_NOIR_BACKPLATE.status(),"unavailable");
assert.equal(missing.window.VTM_NOIR_BACKPLATE.draw(c,"stjuly"),false);
console.log("OK: backplate geometry, scope, fallback and transform restoration");
