"use strict";
const fs=require("fs"),vm=require("vm"),assert=require("assert");
const window={};const ctx=vm.createContext({window,rng:.99});vm.runInContext("Math.random=()=>rng",ctx);
for(const f of ["vtm-data.js","vtm-mechanics.js","vtm-story.js","vtm-equipment.js","vtm-advanced-tactics.js","vtm-tactics.js","vtm-tactics-ui.js"])vm.runInContext(fs.readFileSync(f,"utf8"),ctx);
const E=window.VTM_TACTICS,UI=window.VTM_TACTICS_UI,ST=window.VTM_STORY,M=window.VTM_MECHANICS;
const fresh=()=>({character:{name:"QA Protean",clan:"Gangrel",attr:{Fuerza:2,Destreza:4,Resistencia:3,Astucia:4,Carisma:2,Manipulación:2,Percepción:2},skills:{Supervivencia:3,Atletismo:1,Pelea:1,Esquivar:1},disciplines:{Protean:5,Celeridad:3,Ofuscación:4},virtues:{Conciencia:3,Autocontrol:3,Coraje:3},backgrounds:{},humanity:6,will:5},scene:"district",district:"bastilla",venue:null,clock:{night:1,minutes:1215},embraced:true,initialDisciplines:{status:"done"},mechanics:{blood:10,health:7,powerHistory:{}},combat:{records:{},serial:0},story:{xp:7,totalXp:7},access:{},factions:{},history:[],sideQuests:{},exposure:0});
let game=fresh(),menu,events=[],saveCount=0;
const bridge={getGame:()=>game,ask:(title,body,choices)=>menu={title,body,choices},refresh(){},save(){saveCount++},advance:n=>game.clock.minutes+=n,log:x=>events.push(x),exposure:n=>game.exposure+=n,faction(){},vitaeFrenzy(){return null}};
UI.bind(bridge);
function option(txt){const o=menu.choices.find(x=>x.label.includes(txt));assert(o,menu.title+" "+txt);return o;}
function choose(txt){let o=option(txt);assert(!o.disabled,o.label);o.action();return o;}
function start(){game=fresh();E.init(game);assert(E.start(game,"bastilla").started);game.combat.active.tactical.distance=0;UI.battleMenu();}
function snapshot(){return JSON.stringify(game)}
function rejected(mutate){start();mutate();const before=snapshot(),r=E.action(game,"niebla",()=>.99);assert(r.error);assert.equal(snapshot(),before);}
rejected(()=>game.embraced=false);rejected(()=>game.initialDisciplines.status="pending");rejected(()=>game.character.disciplines.Protean=4);rejected(()=>game.mechanics.blood=1);rejected(()=>game.mechanics.health=0);rejected(()=>game.combat.active=null);rejected(()=>game.combat.active.place="unknown");rejected(()=>game.mechanics.powerHistory["1|Protean|5"]=true);
start();const before=snapshot();assert(E.cast(game,"Protean",4).error);assert.equal(snapshot(),before);assert.equal(E.catalog(game,"Protean")[4].turnAction,"niebla");assert(E.catalog(game,"Protean")[4].available);
assert(!E.cast(game,"Ofuscación",3,()=>.99).error);game.mechanics.battleSpeed=3;let blood=game.mechanics.blood,xp=game.story.xp;
let result=E.action(game,"niebla",()=>.99);assert(result.ended&&!result.victory);assert.equal(result.playerRoll.dice.length,6);assert.equal(game.mechanics.blood,blood-2);assert.equal(game.combat.records.bastilla,"escaped");assert.equal(game.story.xp,xp);assert(!game.combat.rewards?.bastilla);assert(!game.combat.active);assert.equal(game.mechanics.battleSpeed,0);
game=JSON.parse(JSON.stringify(game));assert(E.action(game,"niebla").error);assert.equal(game.mechanics.blood,blood-2);
start();let i=0;const failure=E.action(game,"niebla",()=>{const n=i++;return n===0?.99:n<8?.01:n===8?.99:.4});assert(failure.playerRoll&&!failure.playerRoll.success);assert.equal(failure.playerRoll.dice.length,6);assert(failure.enemyRoll||failure.defeat);assert.equal(game.mechanics.blood,8);assert(!failure.victory);assert(!failure.ended&&game.combat.active.round===2);
if(game.combat.active){const saved=JSON.parse(JSON.stringify(game));game=saved;const before=snapshot();assert(E.action(game,"niebla").error);assert.equal(snapshot(),before);assert(E.action(game,"huida",()=>.99).playerRoll);}
start();game.activeQuest=window.VTM_DATA.quests.find(q=>q.place==="bastilla")?.id;const s=game.clock.minutes;const stale=option("Retirarte en forma de niebla");choose("Retirarte en forma de niebla");assert.equal(menu.title,"Huida lograda");assert.equal(game.clock.minutes,s+7);assert.equal(game.mechanics.blood,8);assert.equal(game.combat.records.bastilla,"escaped");assert.equal(game.story.xp,7);assert(!game.readyReport);assert(!game.combat.rewards?.bastilla);const after=snapshot();stale.action();assert.equal(snapshot(),after);
start();delete game.mechanics.powerHistory;delete game.combat.active.encounterId;delete game.combat.serial;assert(E.action(game,"niebla",()=>.99).ended);assert(game.mechanics.powerHistory["1|Protean|5"]);assert.equal(game.mechanics.blood,8);
start();UI.powersMenu();choose("Protean");const mist=option("Forma de Niebla");assert(!mist.disabled);mist.action();assert.equal(menu.title,"Huida lograda");assert.equal(game.mechanics.blood,8);assert.equal(game.story.xp,7);
console.log("C25B PASS: gates, cost/turn, success/failed enemy response, no stack, reload, no rewards, UI battle + catalogue");
