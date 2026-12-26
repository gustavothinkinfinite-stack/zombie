"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
let img,shown=null,hidden=false;const title={textContent:"La sed de sangre"},text={before(v){shown=v}},dialog={classList:{contains:()=>hidden}};
const document={getElementById(id){return ({dialog,dialogTitle:title,dialogText:text,noirSceneIllustration:shown})[id]},createElement(){img={remove(){shown=null}};return img}};
const ctx={window:{},document};vm.runInNewContext(fs.readFileSync(path.join(__dirname,"../vtm-noir-scenes.js"),"utf8"),ctx);const m=ctx.window.VTM_NOIR_SCENES;
assert(m.present("hunt_success"));const old=img;assert(old.src.endsWith("hunt-success.webp"));m.clear();old.onload();assert.equal(shown,null);
assert(m.present("hunt_failed"));img.onload();assert(shown.src.endsWith("hunt-failed.webp"));m.clear();assert.equal(shown,null);
hidden=true;assert.equal(m.present("hunt_success"),false);hidden=false;title.textContent="Otra escena";assert.equal(m.present("hunt_failed"),false);
console.log("OK: hunt illustration actual outcome, stale image and hidden dialog guard");
