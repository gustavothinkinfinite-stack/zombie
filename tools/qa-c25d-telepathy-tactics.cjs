"use strict";
const fs=require("fs"),vm=require("vm"),assert=require("assert");
const window={},ct=vm.createContext({window});
for(const path of ["vtm-mechanics.js","vtm-arcs.js","vtm-npcs.js","vtm-urban-layout.js","vtm-court.js","vtm-city-consequences.js","vtm-tactics.js"])vm.runInContext(fs.readFileSync(path,"utf8"),ct);
const C=window.VTM_CITY_CONSEQUENCES,M=window.VTM_MECHANICS;let game,menu,pass=true,rolls=[],saved=0;
const bridge={getGame:()=>game,ask:(title,body,choices)=>menu={title,body,choices},roll:(a,s,d)=>{rolls.push([a,s,d]);return {success:pass,dice:pass?[10]:[1]};},advance:n=>game.clock.minutes=(game.clock.minutes+n)%1440,log(){},refresh(){},save(){saved++;}};
C.bind(bridge);
function visit(place){game.scene="district";game.district=place;const w=C.visible(game).find(v=>v.id==="witness");assert(w,place);game.x=w.x;game.y=w.y;assert(C.near(game)?.id==="witness");}
function fixture(clan="Toreador",place="bastilla"){game={character:{clan,name:"QA",attr:{Carisma:3,Percepción:4,Astucia:3,Destreza:3,Resistencia:3},skills:{Empatía:3,Ocultismo:2,Alerta:2},disciplines:{Auspex:4},virtues:{Conciencia:3,Coraje:3,Autocontrol:3},backgrounds:{},willpower:6,humanity:6},embraced:true,initialDisciplines:{status:"done"},clock:{night:1,minutes:1320},mechanics:{health:7,blood:8,will:6,powerHistory:{}},knownNpcs:[],npcRelations:{},factions:{brujah:0,tremere:0,camarilla:0},access:{},court:{recognized:true,sanctions:{restrictedUntil:0},cases:[]},story:{xp:7,totalXp:7},combat:{records:{},serial:0},history:[],exposure:13,scene:"district",district:place,x:0,y:0};C.report(game,{kind:"supernatural",source:"qa:one",district:place,observed:true,heat:3});const other=place==="bastilla"?"policia":"bastilla";C.report(game,{kind:"supernatural",source:"qa:two",district:other,observed:true,heat:3});game.clock.night=2;C.tick(game);assert.equal(game.court.cases.length,1);visit(place);pass=true;rolls=[];saved=0;return game;}
const witness=()=>game.cityConsequences.witnesses[game.district+":1"];
function interact(){menu=null;return C.interact(game)}
const find=txt=>menu?.choices.find(o=>o.label.includes(txt));
function choose(txt){const o=find(txt);assert(o,menu?.title+" > "+txt);assert(!o.disabled);return o.action();}
function metrics(){return JSON.stringify({clock:game.clock,blood:game.mechanics.blood,witness:game.cityConsequences.witnesses,heat:game.cityConsequences.heat,report:game.cityConsequences.reports,court:game.court,xp:game.story.xp,exposure:game.exposure,rolls:rolls.length,saved});}
function reject(mutate){fixture();mutate();const before=metrics();interact();assert(!find("Pedir permiso para explorar"));assert.equal(metrics(),before);}

const T=window.VTM_TACTICS;
fixture();assert(T.powerContextReason(game,"Auspex",3).includes("consentimiento"));assert(T.cast(game,"Auspex",3).error);assert.equal(game.mechanics.blood,8);assert(T.catalog(game,"Auspex")[3].description.includes("En combate"));assert(T.start(game,"bastilla").started);const r=T.cast(game,"Auspex",3,()=>.99);assert(!r.error&&!r.resisted);assert.equal(game.mechanics.blood,6);assert(game.combat.active.powerIntents.readDefense);game.combat.active=null;visit("bastilla");interact();assert(!find("Pedir permiso"));assert(find("Escuchar al testigo"));
fixture();interact();choose("Pedir permiso");choose("Telepatía · explorar");assert(T.start(game,"bastilla").started);const before=game.mechanics.blood;assert(T.cast(game,"Auspex",3,()=>.99).error);assert.equal(game.mechanics.blood,before);
console.log("C25D TACT PASS: contextual guidance, existing opposed anticipation and shared nightly charge both directions");
