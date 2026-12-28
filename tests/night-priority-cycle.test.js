"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const load=(files)=>{const window={};for(const f of files)vm.runInNewContext(fs.readFileSync(path.join(__dirname,"..",f),"utf8"),{window});return window;};
const base=["vtm-data.js","vtm-content.js","vtm-arcs.js","vtm-save.js","vtm-mechanics.js","vtm-vitae.js","vtm-story.js"];
const yes={success:true,dice:[9,9],net:2},no={success:false,dice:[1],net:0};
function make(w,clan,disciplines,embraced){
 const D=w.VTM_DATA,S=w.VTM_SAVE,M=w.VTM_MECHANICS,ST=w.VTM_STORY,V=w.VTM_VITAE;
 const storage=new Map(),shim={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},key="cronicas-paris-ghoul-v1";
 let g={version:1,embraced,hasSpoken:true,scene:"house",clock:{night:1,minutes:1230},character:{clan,backgrounds:{Recursos:2},willpower:5,humanity:7,virtues:{Autocontrol:3,Coraje:3},disciplines},initialDisciplines:{status:embraced?"complete":null},mechanics:{blood:embraced?7:0,health:6,will:4,damage:{contundente:1,letal:0,agravado:0}},factions:{camarilla:0,brujah:0,nosferatu:0},npcRelations:{},access:{elysee:true},exposure:20,story:{xp:10,totalXp:20},arc:{clues:[],findings:{},outcome:null},questIndex:0};
 M.init(g);V.init(g);ST.init(g);
 return {get g(){return g;},save(){assert.ok(S.save(shim,key,g,D.clans));g=S.load(shim,key,D.clans).game;},visit(id){g.scene="venue";g.venue=id;g.district=id;g.clock.minutes=1380;},rest(){g.scene="house";const before=ST.nightSnapshot(g);M.ghoulRest(g);g.clock.night++;g.clock.minutes=1230;M.nextNight(g);w.VTM_CONSPIRACY?.tick(g);w.VTM_POLITICS?.nextNight(g);const msg=ST.nightTransition(g,before);assert.ok(msg);this.save();return msg;},choose(key){const p=ST.selectNightIntent(g,key);if(p)g.clock.minutes+=p.minutes;return p;}};
}
// START ghoul
{
 const w=load(base),ST=w.VTM_STORY,M=w.VTM_MECHANICS,r=make(w,"Brujah",{},false);
 r.g.activeQuest="archivos";r.visit("policia");assert.ok(ST.recordEarlySource(r.g,"policia","direct",no));r.g.scene="house";
 assert.equal(ST.nightChoices(r.g).length,0);assert.match(r.rest(),/Salud 6→7/);assert.equal(r.g.clock.night,2);
 const will=r.g.mechanics.will;assert.ok(r.choose("source:policia"));assert.equal(r.g.mechanics.will,will-1);assert.equal(ST.selectNightIntent(r.g,"source:policia"),null);r.save();
 r.visit("policia");assert.equal(ST.nightBonus(r.g,"source:policia"),1);assert.equal(ST.consumeNightBonus(r.g,"source:policia"),1);assert.equal(ST.consumeNightBonus(r.g,"source:policia"),0);assert.ok(ST.recordEarlySource(r.g,"policia","direct",yes));assert.equal(r.g.arc.clues.length,1);
 r.rest();assert.equal(r.g.clock.night,3);assert.equal(ST.nightIntent(r.g),null);r.visit("stjuly");assert.ok(ST.recordEarlySource(r.g,"stjuly","direct",no));r.rest();assert.equal(r.g.clock.night,4);assert.ok(ST.nightChoices(r.g).some(p=>p.key==="source:stjuly"));assert.equal(r.g.story.xp,10);
 console.log("OK: ghoul, cuatro noches, recontraste, descanso y preparación específica.");
}
// END ghoul
// START parker
{
 const w=load([...base,"vtm-court.js","vtm-parker-politics.js","vtm-elizabeth.js"]),ST=w.VTM_STORY,M=w.VTM_MECHANICS,P=w.VTM_PARKER_POLITICS,E=w.VTM_ELIZABETH,r=make(w,"Toreador",{Auspex:1,Celeridad:1,Presencia:1},true);
 r.g.elizabeth={status:"reported",evidence:["john","apartment","mathieu","garage"]};r.g.parkerPolitics={processed:true,verdict:"inquiry",flags:{prefectura:true},followups:{prefectura:{done:true,night:1}}};
 let dialog,extra=[];E.bind({getGame:()=>r.g,ask:(t,b,o)=>dialog=o,roll:(a,b,c,d)=>{extra.push(d||0);return yes;},advance:n=>r.g.clock.minutes+=n,refresh:()=>{},save:()=>{},log:()=>{}});
 r.visit("policia");assert.ok(P.resolveClosure(r.g,"document",yes));r.rest();assert.equal(r.g.clock.night,2);assert.ok(r.choose("parker:john"));r.save();r.visit("saintdenis");E.parkerClosureMenu();dialog.find(o=>o.label.startsWith("Explicar")).action();assert.equal(extra.at(-1),1);assert.equal(ST.nightIntent(r.g).used,true);r.rest();assert.equal(r.g.clock.night,3);
 assert.ok(r.choose("parker:court"));assert.match(r.rest(),/caducó sin utilizarse/);assert.equal(r.g.clock.night,4);assert.match(r.g.story.nightReport.message,/Vitae/);assert.equal(ST.nightIntent(r.g),null);r.visit("elysee");E.parkerClosureMenu();dialog.find(o=>o.label.startsWith("Comunicar")).action();assert.equal(extra.at(-1),0);assert.equal(P.closureStatus(r.g).outcome,"formal");assert.equal(r.g.story.xp,10);
 console.log("OK: Toreador, cuatro noches, preparación John, decisión de descansar y coste Vitae, final EP47.");
}
// END parker
// START politics
{
 const w=load([...base,"vtm-urban-layout.js","vtm-npcs.js","vtm-politics.js","vtm-conspiracy.js"]),ST=w.VTM_STORY,M=w.VTM_MECHANICS,C=w.VTM_CONSPIRACY,P=w.VTM_POLITICS,r=make(w,"Nosferatu",{Animalismo:1,Ofuscación:1,Potencia:1},true);
 r.g.principado={dossier:true};C.start(r.g);r.g.conspiracy.chapter=2;r.g.conspiracy.clues.ingrid={confirmed:true,night:1,method:"witness"};r.g.conspiracy.witnesses.ingrid={trust:1,protected:false,contacts:["ingrid"]};r.g.npcRelations.ingrid=2;
 function atIngrid(){r.visit("tuneles");Object.assign(r.g,w.VTM_URBAN_LAYOUT.rooms["venue:tuneles"].anchors.npc);assert.equal(w.VTM_NPCS.nearby(r.g)?.role,"npc");assert.equal(w.VTM_NPCS.byLocation[r.g.venue].id,"ingrid");}
 let extra=[],roll=no;C.bind({getGame:()=>r.g,roll:(a,b,c,d)=>{extra.push(d||0);return roll;},advance:n=>r.g.clock.minutes+=n,save:()=>{},refresh:()=>{},log:()=>{}});
 r.visit("tuneles");assert.ok(P.request(r.g,"ingrid","cover","debt").ok);r.g.scene="house";assert.ok(r.choose("witness:ingrid"));atIngrid();assert.equal(C.protect(r.g,"ingrid","protect").success,false);assert.equal(extra.at(-1),1);assert.equal(ST.nightIntent(r.g).used,true);
 r.rest();assert.equal(r.g.clock.night,2);assert.ok(r.choose("witness:ingrid"));atIngrid();roll=yes;assert.ok(C.protect(r.g,"ingrid","protect").protected);assert.equal(extra.at(-1),1);assert.ok(C.protect(r.g,"ingrid","protect").error);r.rest();
 assert.equal(r.g.clock.night,3);assert.equal(ST.nightChoices(r.g).length,0);r.visit("paris");r.g.scene="paris";r.g.venue=null;let before=r.g.mechanics.blood;assert.ok(M.huntResult(r.g,yes,"prudent"));assert.ok(r.g.mechanics.blood>=before);r.rest();assert.equal(r.g.clock.night,4);assert.equal(P.activeDebt(r.g,"ingrid").overdue,false);r.g.scene="house";delete r.g.story.nightIntent;delete r.g.story.nightReport;r.save();assert.equal(ST.nightIntent(r.g),null);assert.equal(r.g.story.xp,10);
 console.log("OK: Nosferatu, cuatro noches, favor real, protección con fracaso/reintento, caza y legado.");
}
// END politics