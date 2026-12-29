"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict"),window={};
for(const f of ["vtm-data.js","vtm-content.js","vtm-story.js","vtm-save.js","vtm-urban-layout.js","vtm-npcs.js","vtm-arcs.js","vtm-conspiracy.js","vtm-campaign-guide.js"])vm.runInNewContext(fs.readFileSync(f,"utf8"),{window});
const C=window.VTM_CONSPIRACY,G=window.VTM_CAMPAIGN_GUIDE,S=window.VTM_STORY,V=window.VTM_SAVE,D=window.VTM_DATA;
let g,menu,rolls=0,saves=0,elapsed=0,events=[];
C.bind({getGame:()=>g,ask:(title,body,opts)=>menu={title,body,opts},roll:()=>{rolls++;return {success:true,dice:[9,9],net:2}},log:x=>events.push(x),save:()=>saves++,refresh:()=>{},advance:n=>{elapsed+=n;g.clock.minutes=(g.clock.minutes+n)%1440},exposure:()=>{}});
const ids=(act)=>C.LEADS.filter(x=>x.act===act);
function fresh(embraced,chapter){
 g={version:1,character:{name:"QA",clan:"Toreador",disciplines:embraced?{Auspex:1,Presencia:1,Celeridad:1}:{},willpower:5,humanity:7},embraced,questIndex:2,appreciation:100,clock:{night:5,minutes:1220},scene:"house",x:240,y:155,access:{elysee:true},principado:{dossier:true},story:{xp:12,totalXp:20},mechanics:{health:7,blood:embraced?6:0,will:5},conspiracy:{started:true,chapter,revealed:false,clues:{},credits:{"act:1":true,"act:2":true,"clue:despacho":true}}};
 for(const act of [1,2,3])for(const l of ids(act).slice(act===1?1:0,3))g.conspiracy.clues[l.id]={confirmed:true};
 S.init(g);C.init(g);
}
function select(s){const opt=menu.opts.find(x=>x.label.includes(s));assert(opt,s);return opt;}
function position(lead){g.scene="venue";g.venue=lead.place;g.district=lead.place;Object.assign(g,window.VTM_URBAN_LAYOUT.rooms["venue:"+lead.place].anchors.workfield);assert.equal(window.VTM_NPCS.nearby(g)?.role,"workfield");}
function reload(){const memory={},db={setItem:(k,v)=>memory[k]=v,getItem:k=>memory[k]||null};assert(V.save(db,"qa",g,D.clans));g=V.load(db,"qa",D.clans).game;S.migrateProgress(g);C.init(g);}
function recoveryTarget(lead){const before=JSON.stringify(g),guide=G.derive(g),objective=C.nextObjective(g);assert.equal(JSON.stringify(g),before);assert.equal(guide.primary.id,"consp");assert.equal(guide.primary.place,lead.place);assert(objective.includes(lead.title));}
for(const embraced of [false,true]){
 fresh(embraced,3);reload();C.menu();const old=select("Comparar todas las pruebas");
 assert.equal(old.disabled,true,"missing independent previous act must disable closure");
 const before=JSON.stringify(g),s=saves,r=rolls,m=elapsed,eventCount=events.length;
 assert(C.closeAct(g).error);old.action();assert.equal(JSON.stringify(g),before);assert.equal(saves,s);assert.equal(rolls,r);assert.equal(elapsed,m);assert.equal(events.length,eventCount);assert.equal(C.canReadRevelation(g),false);
 const lead=ids(1)[0];recoveryTarget(lead);position(lead);C.menu();let action=select("Retomar examen · "+lead.title);assert(!action.disabled);action.action();assert.equal(C.count(g,1),3);assert.equal(g.story.xp,12,"credited prior source cannot reward again");assert.equal(rolls,r+1);assert.equal(elapsed,m+14);
 C.menu();const close=select("Comparar todas las pruebas");assert(!close.disabled);old.action();assert.equal(g.conspiracy.chapter,3,"obsolete disabled action remains inert");
 close.action();assert.equal(g.conspiracy.chapter,4);assert(C.canReadRevelation(g));assert.equal(g.story.xp,15);close.action();assert.equal(g.story.xp,15);reload();assert(C.canReadRevelation(g));assert.equal(g.embraced,embraced);
}
fresh(false,2);C.menu();assert(select("Concluir este acto").disabled);assert(C.closeAct(g).error);assert.equal(g.conspiracy.chapter,2);
fresh(false,4);recoveryTarget(ids(1)[0]);assert.equal(C.canReadRevelation(g),false);position(ids(1)[0]);C.menu();select("Retomar examen").action();assert.equal(C.count(g,1),3);
assert.match(C.nextObjective(g),/corroborar/i);C.menu();const pre=g.story.xp;select("Revisar el expediente y corroborar").action();assert(C.canReadRevelation(g));assert.equal(g.story.xp,pre);
console.log("C45A interrupted evidence chain: real campaign/menu guide, earlier-source recovery, no duplicate rewards, Ghoul/Vástago, saved Act IV corroboration PASS");
