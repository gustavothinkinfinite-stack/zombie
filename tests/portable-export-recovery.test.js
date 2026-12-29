"use strict";
const assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs"),path=require("node:path");
const root=path.join(__dirname,".."),clans={Toreador:{}},key="cronicas-paris-ghoul-v1",backupKey=key+"-backup";
const nodes=new Map(),downloads=[],blobs=[];
function node(id){
 if(!nodes.has(id))nodes.set(id,{id,dataset:{},textContent:"",events:{},addEventListener(name,fn){this.events[name]=fn;},click(){this.events.click?.();}});
 return nodes.get(id);
}
const document={getElementById:node,body:{append(){}} ,createElement(){return {hidden:false,click(){downloads.push(this.download);},remove(){}}}};
const context=vm.createContext({window:{},document,TextEncoder,Blob,URL:{createObjectURL(blob){blobs.push(blob);return "blob:qa";},revokeObjectURL(){}},setTimeout(){}});
for(const script of ["vtm-save.js","vtm-portable-save.js","vtm-portable-ui.js"])vm.runInContext(fs.readFileSync(path.join(root,script),"utf8"),context,{filename:script});
const S=context.window.VTM_SAVE,P=context.window.VTM_PORTABLE_SAVE,UI=context.window.VTM_PORTABLE_UI;
const old={version:1,character:{name:"QA respaldo",clan:"Toreador",attr:{Fuerza:2},skills:{Pelea:1},virtues:{Conciencia:3}},scene:"house",x:240,y:220,history:["Historia anterior"],clock:{night:2,minutes:1215},extra:{future:true}};
const newer={...old,character:{...old.character,name:"QA principal"},clock:{night:3,minutes:1215}};
const oldRaw=JSON.stringify(old),newRaw=JSON.stringify(newer);
let writes=0;const map=new Map([[key,newRaw],[backupKey,oldRaw]]);
const storage={getItem:k=>map.get(k)??null,setItem(){writes++;throw Error("export must not write")},removeItem(){writes++;throw Error("export must not delete")}};
function exactSnapshot(run){const before=JSON.stringify([...map]);try{return run();}finally{assert.equal(JSON.stringify([...map]),before);assert.equal(writes,0);}}
let result=exactSnapshot(()=>P.exportStored(storage,key,clans));
assert.equal(result.fromBackup,false);assert.equal(JSON.stringify(P.inspect(result.text,clans).game),newRaw);
// S.parse deliberately accepts sparse historical local v1 and does not inspect
// nested clock scalar types. Portable export is stricter; do not tighten
// S.parse or overwrite the original. Preserve the other fully valid copy.
for(const malformed of [
 {...newer,clock:{night:3,minutes:"desconocido"}},
 {...newer,history:undefined},
 {...newer,character:{...newer.character,name:"QA <A>"}}
]){
 const raw=JSON.stringify(malformed);map.set(key,raw);
 assert.equal(S.load(storage,key,clans).fromBackup,false,"local loader still selects primary");
 assert.throws(()=>P.serialize(malformed,clans),"primary is not portable");
 result=exactSnapshot(()=>P.exportStored(storage,key,clans));
 assert.equal(result.fromBackup,true,"fully exportable backup must remain accessible");
 assert.equal(JSON.stringify(P.inspect(result.text,clans).game),oldRaw);
}
map.set(key,"{invalid");result=exactSnapshot(()=>P.exportStored(storage,key,clans));
assert.equal(result.fromBackup,true);
map.set(key,JSON.stringify({...newer,clock:{night:3,minutes:"desconocido"}}));
const badClock=map.get(key);
map.set(backupKey,JSON.stringify({...old,history:undefined}));
assert.throws(()=>exactSnapshot(()=>P.exportStored(storage,key,clans)),/Reloj de partida no válido/,"if neither is portable keep the primary error");
assert.equal(map.get(key),badClock);assert.equal(writes,0);
map.set(backupKey,oldRaw);
const inaccessible={...storage,getItem:k=>{if(k===backupKey)throw Error("bookkeeping inaccessible");return map.get(k)??null;}};
assert.throws(()=>P.exportStored(inaccessible,key,clans),/Reloj de partida no válido/);
assert.equal(writes,0);
// Exercise the actual click handler: backup success status and generated download.
UI.bind({clans,key,storage,preflight(){throw Error("unused")},onImported(){throw Error("unused")}});
exactSnapshot(()=>node("portable-save-export").click());
assert.deepEqual(downloads,["cronicas-paris-partida.json"]);
assert.equal(node("portable-save-status").textContent,"Respaldo recuperable descargado.");
(async()=>{assert.equal(JSON.stringify(P.inspect(await blobs[0].text(),clans).game),oldRaw);console.log("PASS exact local/portable mismatch, fallback export, raw copies and zero writes, UI download and accurate status");})().catch(e=>{console.error(e);process.exitCode=1});
