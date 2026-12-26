const vm=require("vm"),fs=require("fs"),assert=require("assert");
const read=f=>fs.readFileSync(f,"utf8");
const storage={_:{},getItem(k){return this._[k]??null},setItem(k,v){this._[k]=String(v)}},key="qa",clans={Brujah:{}};
const fixture=()=>({version:1,character:{clan:"Brujah"},embraced:false,scene:"venue",venue:"elysee",x:240,y:104,access:{elysee:true},mechanics:{health:7},clock:{night:3,minutes:1300},elizabeth:{status:"reported",evidence:["apartment","police","garage","elodie","john"],history:[]},parkerDossier:{collected:["EP-03","EP-04","EP-05","EP-06","EP-11","EP-12","EP-13"],linked:["porter","route","fabric","order"]},npcRelations:{john:0},history:[]});
function boot(initial){
 let current=initial,advances=0;
 const nodes={},made=[],node=id=>nodes[id]??={id,innerHTML:"",events:{},classList:{add(){},remove(){},contains(){return false}},addEventListener(k,f){this.events[k]=f},focus(){},parentNode:{insertBefore(){}}};
 const document={readyState:"loading",events:{},addEventListener(k,f){this.events[k]=f},getElementById:node,createElement(){const n=node("made"+Object.keys(nodes).length);made.push(n);return n},querySelectorAll(){return[]},body:{appendChild(){}}};
 const window={},c=vm.createContext({window,document,localStorage:storage});
 for(const f of ["vtm-save.js","vtm-arcs.js","vtm-npcs.js","vtm-parker-politics.js","vtm-parker-dossier.js"])vm.runInContext(read(f),c);
 window.VTM_PARKER_DOSSIER.bind({getGame:()=>current,advance:n=>{advances++;current.clock.minutes=(current.clock.minutes+n)%1440;window.VTM_SAVE.save(storage,key,current,clans)}});
 let first=true;document.getElementById=id=>{if(id==="ep-open"&&first){first=false;return null}return node(id)};
 document.events.DOMContentLoaded();const open=()=>made[0].events.click();open();
 return {window,open,markup:()=>node("ep-body").innerHTML,callback:()=>node("ep-hearing").events.click,close:()=>node("ep-close").events.click(),advances:()=>advances,replace:g=>{current=g}};
}
function blocked(modifier,pattern){
 const g=fixture();modifier(g);const a=boot(g);assert(pattern.test(a.markup()),a.markup().slice(-600));assert(/id="ep-hearing" disabled/.test(a.markup()));assert(a.markup().includes("Inventario del apartamento"));a.callback()();assert.equal(a.advances(),0);assert.equal(g.parkerDossier.verdict,undefined);assert.equal(g.npcRelations.john,0);
}
blocked(g=>g.scene="house",/Visitá el Elíseo/);
blocked(g=>g.access.elysee=false,/Necesitás autorización/);
blocked(g=>g.clock.minutes=19*60,/atiende de 20:00/);
blocked(g=>g.clock.minutes=3*60+50,/No queda tiempo/);
blocked(g=>{g.x=240;g.y=270},/Acercate a la Guardiana/);
blocked(g=>g.mechanics.health=0,/recuperate/);
blocked(g=>g.combat={active:true},/recuperate/);
blocked(g=>g.elizabeth.status="active",/Presentá el informe/);
blocked(g=>{g.elizabeth.evidence=["apartment"];g.parkerDossier.linked=["porter","fabric"]},/dos contrastes/);
for(const variant of [false,true]){
 const g=fixture();g.embraced=variant;if(variant){g.character.clan="Brujah"}
 const a=boot(g);assert(!/id="ep-hearing" disabled/.test(a.markup()));assert(a.markup().includes("20 min"));const cb=a.callback();cb();assert.equal(a.advances(),1);assert.equal(g.clock.minutes,1320);assert.equal(g.npcRelations.john,1);assert.equal(g.parkerPolitics.verdict,"strong");assert.equal(g.scene,"venue");assert.equal(g.x,240);assert.equal(g.y,104);assert.equal(g.elizabeth.court,"inquiry");cb();a.callback()();assert.equal(a.advances(),1);const again=a.window.VTM_SAVE.load(storage,key,clans).game;const reload=boot(again);assert(/id="ep-hearing" disabled/.test(reload.markup()));reload.callback()();assert.equal(reload.advances(),0);assert.equal(again.npcRelations.john,1);
}
let g=fixture(),a=boot(g),cb=a.callback();a.close();cb();assert.equal(a.advances(),0);a.open();cb=a.callback();g.clock.night++;cb();assert.equal(a.advances(),0);
a.open();cb=a.callback();a.replace(fixture());cb();assert.equal(a.advances(),0);
g=fixture();a=boot(g);cb=a.callback();g.x=130;g.y=143;cb();assert.equal(a.advances(),0);
g=fixture();g.clock.minutes=220;a=boot(g);assert(!/id="ep-hearing" disabled/.test(a.markup()));a.callback()();assert.equal(g.clock.minutes,240);
console.log("PASS 9 reasons / both character states / 4 stale callbacks / boundary 03:40 / persisted once");
