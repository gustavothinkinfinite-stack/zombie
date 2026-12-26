"use strict";
// Build the stdin payload from retained originals and the exact precontract.
// Usage: node tools/prepare-bastilla-payload.cjs compose|render | node tools/compose-bastilla-urban.cjs or render-bastilla-preactivation.cjs.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const base=path.resolve(__dirname,".."),read=p=>fs.readFileSync(path.join(base,p),"utf8"),b64=p=>fs.readFileSync(path.join(base,p)).toString("base64");
const layout=JSON.parse(read("docs/bastilla-layout-precontract.json")),d=JSON.parse(read("docs/bastilla-activation-draft.json"));
let payload;
if(process.argv[2]==="compose"){
 const files={materials:"materials.png",north:"north.png",secondary:"north-secondary.png",sw:"southwest.png",shops:"south-shops.png",props:"props.png",tables:"tables.png",cars:"vehicles.png"},images={};
 for(const [k,p] of Object.entries(files))images[k]=b64("art-prototype/urban-source/bastilla/"+p);payload={layout,images};
}else if(process.argv[2]==="render"){
 const replace=(s,h)=>{assert.equal(s.split(h.old).length,2,"expected exact one hunk");return s.replace(h.old,h.new)};
 const marker="const byId=freeze({hemeroteca:{",fallback='  if(id==="passy"){';
 let urban=replace(read("vtm-urban-layout.js"),{old:marker,new:"const byId=freeze({bastilla:"+JSON.stringify(layout)+",hemeroteca:{"});urban=replace(urban,{old:fallback,new:d.fallbackConditional+"\n"+fallback});
 let back=replace(read("vtm-noir-backplate.js"),d.backplateReplace),cars=read("vtm-urban-cars.js"),react=read("vtm-reactive-city.js");
 for(const h of d.carsReplacements)cars=replace(cars,h);for(const h of d.reactiveReplacements)react=replace(react,h);
 const sources={urban,back,cars,react};for(const [k,p] of Object.entries({physics:"vtm-physics.js",appearance:"vtm-appearance.js",avatar:"vtm-painted-avatar.js",glyphs:"vtm-noir-glyphs.js",actors:"vtm-noir-actors.js",civilians:"vtm-noir-civilians.js",atmosphere:"vtm-noir-atmosphere.js",shops:"vtm-shops.js",districts:"vtm-districts.js",city:"vtm-city-life.js",consequences:"vtm-city-consequences.js",hunters:"vtm-hunters.js"}))sources[k]=read(p);
 const assets={};for(const p of [...d.runtimeAssets,"art-prototype/characters/avatar-rig/corto.webp","art-prototype/characters/avatar-rig/corto-mask.png","art-prototype/civilians/civilian-man.webp","art-prototype/civilians/civilian-woman.webp","art-prototype/civilians/civilian-older.webp"])assets[p]=b64(p);
 payload={layout,sources,assets};
}else throw Error("choose compose or render");
process.stdout.write(JSON.stringify(payload)+"\n");
