"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict"),path=require("node:path"),window={};
const c=vm.createContext({window,TextEncoder});for(const f of ["vtm-save.js","vtm-portable-save.js"])vm.runInContext(fs.readFileSync(path.join(__dirname,"..",f),"utf8"),c);
const P=window.VTM_PORTABLE_SAVE,clans={Brujah:{}},g={version:1,character:{clan:"Brujah",name:"QA",attr:{Destreza:2},skills:{},virtues:{}},scene:"house",x:240,y:150,history:[]};
const store={_:{save:"original","save-backup":"backup"},getItem(k){return this._[k]??null},setItem(k,v){this._[k]=v}},before=JSON.stringify(store._);assert(P.inspect(JSON.stringify(g),clans).game);
for(const broken of [{...g,character:{...g.character,attr:[]}},{...g,story:[]},{...g,parkerDossier:{collected:{}}}]){
 assert.throws(()=>P.inspect(JSON.stringify(broken),clans));assert.throws(()=>P.commit(store,"save",broken,clans,()=>{assert.fail("bad preflight")}));assert.equal(JSON.stringify(store._),before);
}
assert.throws(()=>P.commit(store,"save",g,clans,clean=>({...clean,story:[]})));assert.equal(JSON.stringify(store._),before);console.log("Portable validates semantic V1 before preview and post-preflight, no storage writes on invalid");
