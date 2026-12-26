"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const read=p=>fs.readFileSync(path.join(__dirname,"../"+p),"utf8");
let imgs=[];class FakeImage{naturalWidth=1586;naturalHeight=992;set src(v){this.url=v;if(v.includes("ventrue-study-pilot")||v.includes("hemeroteca-venue-pilot")||v.includes("hemeroteca-libreria-pilot")||v.includes("passy-venue-pilot")||v.includes("policia-venue-pilot")||v.includes("bastilla-venue-pilot")){this.naturalWidth=960;this.naturalHeight=600;}imgs.push(this)}}
const context={window:{},Image:FakeImage};vm.runInNewContext(read("vtm-noir-interiors.js"),context);
const a=context.window.VTM_NOIR_INTERIORS,calls=[],c={drawImage(...a){calls.push(a.slice(1))},imageSmoothingEnabled:false};
assert.equal(a.draw(c,"Ventrue:quarters"),false);assert.equal(imgs.length,0);
for(const id of ["venue:bastilla","venue:policia","venue:passy","sidevenue:hemeroteca-libreria","venue:hemeroteca","Ventrue:study","Ventrue:house","Tremere:house","Nosferatu:house","Brujah:house","Gangrel:house","Malkavian:house","Toreador:house","Toreador:study","Toreador:quarters","venue:stjuly","venue:elysee","case-apartment","case-garage","case-hideout"]){
 assert.equal(a.draw(c,id),false);imgs.at(-1).onload();calls.length=0;assert(a.draw(c,id));assert(a.active());assert.equal(c.imageSmoothingEnabled,false);assert.equal(calls.reduce((v,r)=>v+r[6]*r[7],0),480*300);for(const r of calls)assert(r.every(Number.isFinite)&&r[2]>0&&r[3]>0&&r[6]>0&&r[7]>0&&r[4]+r[6]<=480&&r[5]+r[7]<=300);
}
a.clear();assert.equal(a.active(),false);assert.equal(imgs.length,20);
const title={textContent:"Pierre Duvalier"},visible={classList:{contains:()=>false}};
context.document={getElementById:id=>id==="dialogTitle"?title:visible};
vm.runInNewContext(read("vtm-noir-portraits.js"),context);const p=context.window.VTM_NOIR_PORTRAITS;
const cv={width:144,height:176,dataset:{},getContext:()=>({drawImage(){}})};
assert.equal(p.known("domitor-tremere"),"marcus");assert.equal(p.known("domitor-brujah"),"lucien");assert.equal(p.known("random"),null);assert.equal(p.known("ingrid"),"ingrid");assert.equal(p.known("john"),"john");assert.equal(p.known("guardiana"),"guardiana");for(const [id,name] of Object.entries({"domitor-ventrue":"wyndham","domitor-nosferatu":"erebos","domitor-gangrel":"gabriel","domitor-malkavian":"marianne",madeleine:"madeleine",claire:"claire",vasseur:"vasseur",bapthiste:"bapthiste",watchman:"watchman",archivista:"archivista"}))assert.equal(p.known(id),name);
p.paint(cv,{id:"domitor-toreador",name:"Pierre Duvalier"});const old=imgs.at(-1);
p.reset(cv);title.textContent="Isabelle Dubois";p.paint(cv,{id:"isabelle",name:"Isabelle Dubois"});old.onload();assert.equal(cv.dataset.noirPortrait,undefined);imgs.at(-1).onload();assert.equal(cv.dataset.noirPortrait,"isabelle");assert.equal(cv.width,432);
p.reset(cv);assert.equal(cv.width,144);assert.equal(cv.height,176);assert.equal(cv.dataset.noirPortrait,undefined);
assert.equal(p.paint(cv,{id:"unknown",name:"Unknown"}),false);
console.log("OK: twenty interior projections, lazy scope, fallback, eighteen distinct portrait identities and stale image guard");
