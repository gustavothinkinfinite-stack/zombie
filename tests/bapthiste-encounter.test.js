"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const window={};for(const f of ["vtm-data.js","vtm-save.js","vtm-mechanics.js","vtm-story.js","vtm-equipment.js","vtm-elizabeth.js","vtm-tactics.js"])vm.runInNewContext(fs.readFileSync(path.join(__dirname,"..",f),"utf8"),{window});
const D=window.VTM_DATA,S=window.VTM_SAVE,M=window.VTM_MECHANICS,ST=window.VTM_STORY,E=window.VTM_ELIZABETH,T=window.VTM_TACTICS;
const storage=new Map(),shim={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},key="cronicas-paris-ghoul-v1";
const yes={success:true,net:2,dice:[9,9]},no={success:false,net:0,dice:[1]};
let g;
function start(clan,disciplines,embraced=true){
 g={version:1,embraced,scene:"venue",venue:"bastilla",district:"bastilla",clock:{night:1,minutes:1230},character:{clan,backgrounds:{Recursos:2},willpower:5,humanity:7,virtues:{Autocontrol:3,Coraje:3},attr:{Destreza:3,Astucia:3,Fuerza:3,Resistencia:3},skills:{Pelea:3,Atletismo:3},disciplines},initialDisciplines:{status:embraced?"complete":null},mechanics:{blood:5,health:7,will:5},factions:{camarilla:0,brujah:0},access:{elysee:true},exposure:20,elizabeth:{status:"active",evidence:["john","apartment","mathieu","garage"],alert:2}};
 M.init(g);ST.init(g);T.init(g);E.init(g);
}
function save(){assert.ok(S.save(shim,key,g,D.clans));g=S.load(shim,key,D.clans).game;}
function night(){g.clock.night++;g.clock.minutes=1230;M.nextNight(g);save();}
start("Brujah",{},false);assert.equal(E.canConfront(g),null);assert.ok(E.prepareEncounter(g));assert.equal(g.mechanics.will,4);assert.equal(E.encounterBonus(g),1);save();
let r=E.resolveConfrontation(g,"documentos",yes);assert.ok(r.success);assert.equal(r.reward,3);assert.equal(r.bonus,1);assert.equal(g.elizabeth.alert,1);assert.equal(g.story.xp,3);
assert.equal(E.resolveConfrontation(g,"documentos",yes),null);assert.ok(E.canBattle(g));assert.ok(T.start(g,"bapthiste").error);assert.equal(E.encounterReward(g),0);save();night();assert.equal(E.encounterReward(g),0);assert.equal(E.canReport(g),true);
assert.equal(E.canBattle(g),null);assert.ok(T.start(g,"bapthiste").started);assert.equal(g.elizabeth.encounter.battleNight,g.clock.night);save();assert.ok(g.combat.active);
let calls=0;const result=T.action(g,"huida",()=>++calls===2?0:.99);assert.ok(result.ended);assert.equal(g.combat.records.bapthiste,"escaped");assert.ok(T.start(g,"bapthiste").error);assert.equal(g.story.xp,3);night();assert.equal(E.canBattle(g),null);
start("Toreador",{Auspex:2,Presencia:1});assert.ok(E.confrontationPaths(g).some(x=>x.id==="aura"));let blood=g.mechanics.blood;
r=E.resolveConfrontation(g,"aura",no);assert.equal(r.success,false);assert.equal(g.mechanics.blood,blood-1);assert.equal(g.elizabeth.alert,4);assert.equal(g.story.xp,0);save();assert.equal(E.resolveConfrontation(g,"presencia",yes),null);night();r=E.resolveConfrontation(g,"presencia",yes);assert.ok(r.success);assert.equal(r.reward,3);assert.equal(g.story.totalXp,3);
start("Gangrel",{Animalismo:1,Protean:1,Fortaleza:1});assert.equal(E.confrontationPaths(g).some(x=>x.id==="aura"),false);assert.ok(E.withdrawEncounter(g));assert.equal(E.canReport(g),true);save();assert.ok(E.canBattle(g));assert.equal(E.withdrawEncounter(g),false);night();assert.equal(E.canBattle(g),null);
// Legacy victory/reward, no retroactive award or change.
g.combat.records.bapthiste="won";g.combat.rewards={bapthiste:true};g.story.xp=8;g.story.totalXp=12;delete g.elizabeth.encounter;save();assert.equal(E.encounterReward(g),0);assert.equal(g.story.xp,8);assert.equal(E.canBattle(g),"El enfrentamiento ya se resolvió.");assert.equal(E.resolveConfrontation(g,"documentos",yes),null);
console.log("OK: Bapthiste ghoul/3 XP compartidos, Toreador Vitae y fracaso, Gangrel retirada, combate y legado por recargas.");