"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const window={};for(const f of ["vtm-data.js","vtm-arcs.js","vtm-npcs.js","vtm-urban-layout.js","vtm-save.js","vtm-shops.js","vtm-mechanics.js","vtm-vitae.js","vtm-politics.js","vtm-court.js","vtm-city-life.js","vtm-city-consequences.js"])vm.runInNewContext(fs.readFileSync(path.join(__dirname,"..",f),"utf8"),{window});
const D=window.VTM_DATA,S=window.VTM_SAVE,M=window.VTM_MECHANICS,V=window.VTM_VITAE,P=window.VTM_POLITICS,C=window.VTM_COURT,L=window.VTM_CITY_LIFE,CIV=window.VTM_CITY_CONSEQUENCES;
const storage=new Map(),shim={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},key="cronicas-paris-ghoul-v1";
const yes={success:true,net:2,dice:[9,9]},no={success:false,net:0,dice:[1]};
let g,roll=yes,lastTime=0;
CIV.bind({getGame:()=>g,roll:()=>roll,advance:n=>{lastTime=n;g.clock.minutes+=n},save:()=>{},refresh:()=>{}});
function start(clan,disciplines,d="bastilla"){
 g={version:1,embraced:true,scene:"venue",venue:d,district:d,clock:{night:1,minutes:1230},character:{clan,backgrounds:{Recursos:2},willpower:5,virtues:{Autocontrol:3},disciplines},mechanics:{blood:4,health:7,will:5},factions:{camarilla:0,brujah:0},npcRelations:{lucien:2},access:{elysee:true},exposure:20,court:{recognized:true,permits:{[d]:20}}};
 M.init(g);V.init(g);P.init(g);CIV.init(g);return g;
}
function approachNpc(){const a=window.VTM_URBAN_LAYOUT.rooms["venue:"+g.venue]?.anchors?.npc||{x:240,y:104},id=window.VTM_NPCS.byLocation[g.venue].id;g.x=a.x;g.y=a.y;g.knownNpcs=[id];if(g.npcRelations[id]===undefined)g.npcRelations[id]=0;assert.equal(window.VTM_NPCS.nearby(g)?.role,"npc");}
function save(){assert.ok(S.save(shim,key,g,D.clans));g=S.load(shim,key,D.clans).game;}
function night(){g.clock.night++;g.clock.minutes=1230;M.nextNight(g);CIV.tick(g);save();}
function hunt(approach,r){const x=M.huntResult(g,r,approach);assert.ok(x);V.afterHunt(g,x,r);const c=C.hunting(g,g.venue,{success:r.success});CIV.recordHunt(g,x,r,c);assert.equal(CIV.recordHunt(g,x,r,c),false);save();}
function status(){return CIV.repressionStatus(g,g.district);}
function address(id,r){roll=r;return CIV.addressPressure(g,id,g.district,g.clock.night);}
start("Brujah",{Presencia:1});
hunt("prudent",yes);assert.equal(status().stage,"quiet");night();
hunt("prudent",yes);night();assert.equal(status().points,0);assert.equal(CIV.pressureChoices(g).length,0);
// Tres fuentes de presión de naturaleza diferente: una mala caza y una
// decisión imprudente, seguidas de una intervención ante un vínculo real.
start("Brujah",{Presencia:1});
hunt("reckless",no);assert.equal(status().stage,"warning");assert.equal(status().extraMinutes,0);night();
hunt("reckless",yes);assert.equal(status().stage,"warning");night();
assert.equal(status().stage,"pressure");assert.equal(status().extraMinutes,5);assert.ok(V.huntPreview(g).warnings.some(x=>x.includes("5 minutos")));
approachNpc();assert.ok(CIV.pressureChoices(g).some(o=>o.id==="audience"));const before=C.init(g).cases.length,blood=g.mechanics.blood;
assert.ok(address("presence",yes).success);assert.equal(g.mechanics.blood,blood-1);assert.equal(lastTime,20);assert.equal(status().stage,"warning");assert.equal(C.init(g).cases.length,before);assert.equal(address("audience",yes),null);
save();night();assert.equal(status().stage,"quiet");
// Nosferatu y acceso por obligación, sin fabricar poder ni borrar el caso.
start("Nosferatu",{Animalismo:1,Ofuscación:1},"tuneles");delete g.court.permits.tuneles;
hunt("reckless",yes);assert.equal(status().points,3);assert.ok(C.init(g).cases.some(x=>x.tradition==="dominio"));night();hunt("reckless",no);night();
assert.equal(status().stage,"pressure");assert.equal(CIV.pressureChoices(g).some(o=>o.id==="presence"),false);
const w=g.mechanics.will;assert.ok(w>=1);assert.equal(address("duty",no).success,false);assert.equal(g.mechanics.will,w-1);assert.equal(lastTime,30);assert.equal(status().points,6);save();night();
g.mechanics.will=3;assert.equal(address("duty",yes).success,true);save();night();assert.equal(C.init(g).cases.filter(x=>x.tradition==="dominio").length,1);assert.ok(status().points<4);
// Un tercero con Auspex puede intentar mediación pagando Vitae; la alerta
// política es local y no contamina el domicilio ni el historial antiguo.
start("Toreador",{Auspex:1},"stjuly");
CIV.recordPressure(g,"paris","operational-alert",2);assert.equal(CIV.repressionStatus(g,"paris").stage,"warning");assert.equal(status().points,0);
hunt("reckless",no);night();hunt("normal",no);night();assert.equal(status().stage,"pressure");
g.clock.minutes=1290;approachNpc();assert.ok(window.VTM_ARCS.presence("isabelle",g.clock));g.mechanics.blood=2;assert.equal(address("auspex",yes).success,true);assert.equal(g.mechanics.blood,1);assert.notEqual(status().stage,"pressure");
save();assert.equal(CIV.repressionStatus(g,"paris").stage,"quiet");const stable=JSON.stringify(g.cityConsequences.repression);CIV.tick(g);assert.equal(JSON.stringify(g.cityConsequences.repression),stable);
console.log("OK: tres arcos multinoches con guardados, costes, advertencias y dominio; prudencia no genera tensión y expedientes no se borran.");
