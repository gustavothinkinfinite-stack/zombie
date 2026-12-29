"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const window={};for(const f of ["vtm-data.js","vtm-urban-layout.js","vtm-npcs.js","vtm-save.js","vtm-mechanics.js","vtm-politics.js","vtm-city-consequences.js","vtm-city-life.js"])vm.runInNewContext(fs.readFileSync(path.join(__dirname,"..",f),"utf8"),{window});
const D=window.VTM_DATA,S=window.VTM_SAVE,M=window.VTM_MECHANICS,P=window.VTM_POLITICS,CIV=window.VTM_CITY_CONSEQUENCES,L=window.VTM_CITY_LIFE;
const storage=new Map(),shim={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},key="cronicas-paris-ghoul-v1";
const yes={success:true,net:2,dice:[9,9]},no={success:false,net:0,dice:[1]};
let g;
function game(clan,disciplines){g={version:1,embraced:true,scene:"venue",venue:"bastilla",district:"bastilla",clock:{night:1,minutes:1230},character:{clan,backgrounds:{Recursos:2},willpower:5,virtues:{Autocontrol:3},disciplines},mechanics:{blood:5,health:7,will:5},factions:{camarilla:0,brujah:0},npcRelations:{lucien:1},access:{elysee:true},exposure:20};M.init(g);P.init(g);CIV.init(g);}
function visit(place){g.scene="venue";g.venue=place;g.district=place;const a=window.VTM_URBAN_LAYOUT.rooms["venue:"+place].anchors[place==="saintdenis"?"workfield":"npc"];g.x=a.x;g.y=a.y;}
function roundtrip(){assert.ok(S.save(shim,key,g,D.clans));g=S.load(shim,key,D.clans).game;}
function night(){g.clock.night++;g.clock.minutes=1230;M.nextNight(g);P.nextNight(g);CIV.tick(g);roundtrip();}
game("Brujah",{Presencia:1});assert.ok(P.request(g,"lucien","protection","debt").ok);assert.ok(P.accept(g,"lucien").ok);visit("saintdenis");
assert.ok(P.investigationPaths(g,"lucien").some(x=>x.id==="presence"));let b=g.mechanics.blood;
assert.equal(P.investigate(g,"lucien",no,"presence").success,false);assert.equal(g.mechanics.blood,b-1);assert.equal(P.investigate(g,"lucien",yes,"ordinary").error,"Ya investigaste este asunto esta noche");
night();assert.ok(P.investigate(g,"lucien",yes,"ordinary").success);visit("bastilla");
assert.ok(P.report(g,"lucien","settle").settled);assert.equal(P.activeDebt(g,"lucien"),null);assert.equal(P.init(g).credits.lucien,0);assert.equal(P.report(g,"lucien","credit").error,"No hay un encargo listo para informar aquí");
visit("saintdenis");assert.equal(P.witnessAftermath(g).available,false);CIV.recordPressure(g,"saintdenis","fiction",4);
night();assert.equal(P.witnessAftermath(g).available,true);let will=g.mechanics.will;assert.equal(P.resolveWitnessAftermath(g,"responsibility",no).status,"awaiting");assert.equal(g.mechanics.will,will-1);assert.equal(P.resolveWitnessAftermath(g,"listen",yes),null);
night();let relation=g.npcRelations.lucien;assert.ok(P.resolveWitnessAftermath(g,"listen",yes).success);assert.equal(g.npcRelations.lucien,Math.min(3,relation+1));assert.equal(P.init(g).credits.lucien,0);roundtrip();assert.equal(P.resolveWitnessAftermath(g,"listen",yes),null);g.scene="district";assert.ok(L.neighborhoodReaction(g).includes("regresaste"));
game("Toreador",{Auspex:1});assert.ok(P.accept(g,"lucien").ok);visit("saintdenis");b=g.mechanics.blood;assert.ok(P.investigate(g,"lucien",yes,"auspex").success);assert.equal(g.mechanics.blood,b-1);visit("bastilla");assert.equal(P.report(g,"lucien","credit").credited,1);night();visit("saintdenis");assert.equal(P.resolveWitnessAftermath(g,"close").status,"closed");roundtrip();assert.equal(P.witnessAftermath(g).available,false);assert.equal(P.init(g).credits.lucien,1);
game("Nosferatu",{Animalismo:1});assert.ok(P.accept(g,"lucien").ok);visit("saintdenis");assert.ok(P.investigate(g,"lucien",yes,"animalism").success);visit("bastilla");P.report(g,"lucien","credit");night();visit("saintdenis");assert.ok(P.resolveWitnessAftermath(g,"listen",yes).success);assert.equal(P.init(g).credits.lucien,1);
// Legacy already completed or active: no automatic extra reward or obligation.
game("Brujah",{});g.politics.errands.lucien={status:"done",attemptNight:0};assert.equal(P.witnessAftermath(g),null);assert.equal(P.canEarn(g,"lucien"),"Ya aceptaste este encargo");
g.politics.errands.lucien={status:"active",attemptNight:0};visit("saintdenis");assert.ok(P.investigate(g,"lucien",yes).success);visit("bastilla");assert.ok(P.report(g,"lucien","credit").ok);assert.equal(P.witnessAftermath(g),null);
console.log("OK: Lucien en tres clanes, deuda/crédito, fracaso, reintento, epílogo activo, cierre opcional, legado sin retroactividad.");