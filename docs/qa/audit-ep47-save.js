const vm=require("vm"),fs=require("fs"),assert=require("assert");
const read=n=>fs.readFileSync(n,"utf8");
const storage={_:{},getItem(k){return this._[k]??null},setItem(k,v){this._[k]=String(v)}};
const key="cronicas-paris-ghoul-v1",oldkey="cronicas-paris-ep47-v1",clans={Brujah:{}};
function boot(dossier,politics,g){
 const els={},node=id=>els[id]??=( {id,innerHTML:"",events:{},style:{},classList:{add(){},remove(){},contains(){return false}},addEventListener(k,f){this.events[k]=f},focus(){},parentNode:{insertBefore(){}}});
 const document={readyState:"loading",events:{},addEventListener(k,f){this.events[k]=f},getElementById:node,createElement(){return node("created"+Object.keys(els).length)},querySelectorAll(){return[]},body:{appendChild(){}}};
 const window={},c={window,document,localStorage:storage};
 vm.createContext(c);vm.runInContext(read("vtm-save.js"),c);if(politics)vm.runInContext(read("vtm-parker-politics.js"),c);vm.runInContext(read(dossier),c);
 if(window.VTM_PARKER_DOSSIER)window.VTM_PARKER_DOSSIER.bind({getGame:()=>g,save:()=>window.VTM_SAVE.save(storage,key,g,clans)});
 // mount has an existing ep-open guard, supply null on its first lookup only
 const get=document.getElementById;let first=true;document.getElementById=id=>{if(id==="ep-open"&&first){first=false;return null}return get(id)};
 // mounted button uses initially unnamed node; re-index on append
 const created=[]; document.createElement=()=>{const n=node("created"+Object.keys(els).length);created.push(n);return n};
 document.events.DOMContentLoaded(); const b=created[0];b.events.click();return{window,els,hearing:()=>node("ep-hearing").events.click(),markup:()=>node("ep-body").innerHTML};
}
const lit=()=>({version:1,character:{clan:"Brujah"},scene:"house",clock:{night:3,minutes:180},access:{elysee:false},elizabeth:{status:"reported",evidence:["apartment","police","garage"],history:[]},parkerDossier:{collected:["EP-03","EP-04","EP-05","EP-06","EP-11","EP-12"],linked:["porter","route","fabric"]},npcRelations:{john:0},history:[]});
let g=lit(),a=boot("d11.js",true,g);
assert(!/id="ep-hearing" disabled/.test(a.markup()));a.hearing();assert.equal(g.parkerPolitics.processed,true);assert.equal(g.clock.minutes,180);assert.equal(g.scene,"house");assert.equal(g.npcRelations.john,1);
assert.equal(a.window.VTM_SAVE.load(storage,key,clans).game.parkerPolitics.verdict,"inquiry");console.log("REMOTE_EP47 confirmed actual callback, no time/location/auth");
g=lit();a=boot("d25.js",false,g);a.hearing();assert(g.parkerDossier.verdict);assert(!g.parkerPolitics);
const old=a.window.VTM_SAVE.load(storage,key,clans).game;const up=boot("d11.js",true,old);
assert(/id="ep-hearing" disabled/.test(up.markup()));assert.equal(up.window.VTM_PARKER_POLITICS.summary(old).verdict,null);assert.equal(up.window.VTM_PARKER_POLITICS.next(old).length,0);assert.equal(up.window.VTM_PARKER_POLITICS.closureStatus(old),null);console.log("F25→C11 historical actual verdict locked");
g=lit();delete g.parkerDossier;storage.setItem(key,JSON.stringify(g));storage.setItem(oldkey,JSON.stringify(lit().parkerDossier));
const legacy=boot("d24.js",false,g);assert(!/id="ep-hearing" disabled/.test(legacy.markup()));legacy.hearing();const saved=JSON.parse(storage.getItem(oldkey));assert(saved.verdict);
a=boot("d11.js",true,JSON.parse(storage.getItem(key)));assert(/id="ep-hearing" disabled/.test(a.markup()));assert.equal(a.window.VTM_PARKER_DOSSIER.getState().collected,undefined);console.log("F24 independent key remains unread by C11");
g=lit();a=boot("d11.js",true,g);a.window.VTM_SAVE.save(storage,key,g,clans);g.parkerDossier.collected={};storage.setItem(key,JSON.stringify(g));const corrupt=a.window.VTM_SAVE.load(storage,key,clans);assert(!corrupt.fromBackup);assert.throws(()=>boot("d11.js",true,corrupt.game),/includes is not a function/);console.log("SHALLOW_PARSE malformed JSON accepted, dossier render crashes despite valid backup");
