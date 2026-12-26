"use strict";
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),assert=require("node:assert/strict");
const root=path.join(__dirname,".."),read=f=>fs.readFileSync(path.join(root,f),"utf8"),window={};
const context=vm.createContext({window});
for(const f of ["vtm-data.js","vtm-mechanics.js","vtm-equipment.js","vtm-advanced-tactics.js","vtm-story.js","vtm-tactics.js","vtm-save.js"])vm.runInContext(read(f),context);
const D=window.VTM_DATA,T=window.VTM_TACTICS,S=window.VTM_SAVE,M=window.VTM_MECHANICS;
const fixture=(clan="Gangrel")=>({version:1,character:{name:"QA",clan,attr:{Destreza:3,Fuerza:3,Astucia:3,Carisma:4,Percepción:4,Manipulación:4,Resistencia:3},skills:{Pelea:3,Esquivar:2,Atletismo:2,Empatía:4,Expresión:4,"Trato con Animales":4,Intimidación:4},disciplines:{Animalismo:5,Dementación:5,Auspex:4,Dominación:1},backgrounds:{},virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:7,willpower:3},embraced:true,clock:{night:2,minutes:1200},scene:"venue",venue:"bastilla",mechanics:{health:7,blood:10,will:3},history:[],story:{xp:3,totalXp:8}});
const key="qa",storage={_:{},getItem(k){return this._[k]??null},setItem(k,v){this._[k]=v}};
function reload(g){assert(S.save(storage,key,g,D.clans));return S.load(storage,key,D.clans).game}
const low=()=>0,high=()=>.99;
function queue(values,defaultValue=0){let at=0;return()=>at<values.length?values[at++]:defaultValue}
function successRng(attacker=8){return queue([...Array(attacker).fill(.99)],0)}
function start(place,health,clan){const g=fixture(clan);assert(T.start(g,place).started);g.combat.active.enemy.health=health;return g}
function mark(g,k){return g.combat.active?.powerIntents?.[k]?.remaining||0}
const attackOne=()=>queue([.99,0,.99,.3,.3,.3,.3,.3,.99,.3,.3,.99,.99],0);
let g=start("bapthiste",3);
assert.match(T.catalog(g,"Animalismo")[2].description,/dos tiradas de ataque/);
let r=T.cast(g,"Animalismo",2,successRng());assert(r.opposed.success);assert.equal(r.cost,1);assert.equal(r.changed.beastRestraint,2);assert(!g.combat.active.enemy.skipAttack);assert.equal(g.mechanics.blood,9);assert.equal(g.story.xp,3);
assert(T.cast(g,"Animalismo",2,successRng()).error);assert(T.cast(g,"Animalismo",4,successRng()).error);assert(T.cast(g,"Auspex",3,successRng()).error);assert(T.cast(g,"Dominación",0,successRng()).error);assert.equal(g.mechanics.blood,9);
// Distance/movement and an existing skip don't count as an actual special attack.
let turn=T.action(g,"esquiva",low);assert.equal(turn.enemyRoll,null);assert.equal(mark(g,"beastRestraint"),2);
g.combat.active.enemy.skipAttack=true;turn=T.action(g,"esquiva",low);assert.equal(turn.enemyRoll,null);assert.equal(mark(g,"beastRestraint"),2);
turn=T.action(g,"esquiva",low);assert.equal(turn.enemyRoll.dice.length,7);assert.equal(mark(g,"beastRestraint"),1);assert(turn.log.some(x=>x.includes("Bestia contenida")));
g=reload(g);assert.equal(mark(g,"beastRestraint"),1);assert.match(T.status(g),/Bestia contenida: 1/);
turn=T.action(g,"esquiva",low);assert.equal(turn.enemyRoll.dice.length,7);assert.equal(mark(g,"beastRestraint"),0);
turn=T.action(g,"esquiva",low);assert.equal(turn.enemyRoll.dice.length,8);assert.equal(g.mechanics.health,7);assert.equal(g.story.xp,3);assert.equal(g.story.totalXp,8);
// Opposition failure and reverse stacking.
g=start("bapthiste",3);r=T.cast(g,"Animalismo",2,low);assert(r.resisted);assert.equal(r.risk,4);assert.equal(g.mechanics.blood,9);assert.equal(mark(g,"beastRestraint"),0);assert(!g.combat.active.enemy.skipAttack);assert(T.cast(g,"Animalismo",2,successRng()).error);
g=start("bapthiste",3);assert(T.cast(g,"Auspex",3,successRng()).opposed.success);const blood=g.mechanics.blood;assert(T.cast(g,"Animalismo",2,successRng()).error);assert.equal(g.mechanics.blood,blood);
g=start("bapthiste",3);assert(T.cast(g,"Animalismo",2,successRng()).opposed.success);g.clock.night++;g=reload(g);assert(!T.status(g).includes("Bestia contenida"));assert.equal(mark(g,"beastRestraint"),0);
g=start("bapthiste",3);assert(T.cast(g,"Animalismo",2,successRng()).opposed.success);g.combat.active.powerIntents.beastRestraint.encounter++;T.init(g);assert.equal(mark(g,"beastRestraint"),0);
g=start("bapthiste",3);assert(T.cast(g,"Animalismo",2,successRng()).opposed.success);g.combat.active.powerIntents.beastRestraint.remaining=99;T.init(g);assert.equal(mark(g,"beastRestraint"),0);
// Noneligible contexts: blocked, no cost or generic skip, other acquired circles remain usable.
g=start("saintdenis",3);let cat=T.catalog(g,"Animalismo")[2];assert(!cat.available);assert.match(cat.reason,/agresión especial/);r=T.cast(g,"Animalismo",2,successRng());assert(r.error);assert.equal(g.mechanics.blood,10);assert(!g.combat.active.enemy.skipAttack);assert.equal(mark(g,"beastRestraint"),0);
assert(T.cast(g,"Animalismo",4,successRng()).changed.calm); // Existing other circle remains the same.
g=start("bapthiste",7);r=T.cast(g,"Animalismo",2,successRng());assert(r.error);assert.equal(g.mechanics.blood,10);assert(!g.combat.active.enemy.skipAttack);
g=start("bapthiste",3);g.combat.active.enemy.name="fixture desconocido";r=T.cast(g,"Animalismo",2,successRng());assert(r.error);assert.equal(g.mechanics.blood,10);assert.equal(mark(g,"beastRestraint"),0);
g=start("bapthiste",3);assert(T.cast(g,"Animalismo",2,successRng()).opposed.success);const escape=T.action(g,"huida",high);assert(escape.ended);assert(!g.combat.active);g.clock.night++;assert(T.start(g,"bapthiste").started);assert.equal(mark(g,"beastRestraint"),0);
g=fixture();const before=g.mechanics.blood;assert(T.cast(g,"Animalismo",2,successRng()).error);assert.equal(g.mechanics.blood,before);
g=start("bapthiste",3);g.embraced=false;assert(T.cast(g,"Animalismo",2,successRng()).error);
g=start("bapthiste",3);g.character.disciplines.Animalismo=2;assert(T.cast(g,"Animalismo",2,successRng()).error);
g=start("bapthiste",3);g.mechanics.blood=0;assert(T.cast(g,"Animalismo",2,successRng()).error);
// Dementación II: one extra evasion (Bastilla evasive fixture), never a guaranteed hit or damage.
g=start("bastilla",3,"Malkavian");assert.match(T.catalog(g,"Dementación")[1].description,/una sola evasión adicional/);
r=T.cast(g,"Dementación",1,successRng());assert(r.opposed.success);assert.equal(r.changed.sensoryDistraction,1);assert(!g.combat.active.enemy.skipAttack);assert.equal(g.mechanics.blood,9);
assert(T.cast(g,"Dementación",0,successRng()).error);assert(T.cast(g,"Dementación",1,successRng()).error);assert(T.cast(g,"Auspex",1,successRng()).error);assert.equal(g.mechanics.blood,9);
T.action(g,"avanzar",low);assert.equal(mark(g,"sensoryDistraction"),1);
turn=T.action(g,"golpe",low);assert(!turn.playerRoll.success);assert.equal(mark(g,"sensoryDistraction"),1);
g=reload(g);assert.equal(mark(g,"sensoryDistraction"),1);assert.match(T.status(g),/una evasión especial pendiente/);
turn=T.action(g,"golpe",attackOne());assert(turn.playerRoll.success);assert(turn.log.some(x=>x.includes("anuló la evasión adicional")));assert.equal(turn.damageToEnemy,0);assert.equal(g.combat.active.enemy.health,3);assert.equal(mark(g,"sensoryDistraction"),0);
turn=T.action(g,"golpe",queue([.99,0,.99,.3,.3,.3,.3,.3,.99,.3,.3,...Array(5).fill(.99)],0));assert(turn.playerRoll.success);assert(turn.log.some(x=>x.includes("adversario esquivó")));assert.equal(g.combat.active.enemy.health,3);assert.equal(g.story.xp,3);
// Another failed resistance and legacy fallback.
g=start("bastilla",3,"Malkavian");r=T.cast(g,"Dementación",1,low);assert(r.resisted);assert.equal(g.mechanics.blood,9);assert.equal(mark(g,"sensoryDistraction"),0);assert(!g.combat.active.enemy.skipAttack);
g=start("bastilla",3,"Malkavian");assert(T.cast(g,"Auspex",1,successRng()).opposed.success);assert(T.cast(g,"Dementación",1,successRng()).error);assert.equal(g.mechanics.blood,9);
g=start("bastilla",3,"Malkavian");assert(T.cast(g,"Dementación",1,successRng()).opposed.success);g.clock.night++;T.init(g);assert.equal(mark(g,"sensoryDistraction"),0);
g=start("bastilla",6,"Malkavian");cat=T.catalog(g,"Dementación")[1];assert(!cat.available);assert.match(cat.reason,/evasión especial/);r=T.cast(g,"Dementación",1,successRng());assert(r.error);assert.equal(g.mechanics.blood,10);assert(!g.combat.active.enemy.skipAttack);assert.equal(mark(g,"sensoryDistraction"),0);assert(T.cast(g,"Dementación",0,successRng()).changed.social);
g=start("passy",3,"Malkavian");r=T.cast(g,"Dementación",1,successRng());assert(r.error);assert.equal(g.mechanics.blood,10);assert(!g.combat.active.enemy.skipAttack);
g=start("bastilla",3,"Malkavian");g.combat.active.enemy.name="fixture desconocido";r=T.cast(g,"Dementación",1,successRng());assert(r.error);assert.equal(g.mechanics.blood,10);
g=start("bastilla",3,"Malkavian");g.combat.active.place="street-vigilante:1:bastilla";assert(T.cast(g,"Dementación",1,successRng()).error);assert(T.cast(g,"Animalismo",2,successRng()).error);assert.equal(g.mechanics.blood,10);assert(!g.combat.active.enemy.skipAttack);
g=start("bastilla",3,"Malkavian");g.character.disciplines.Dementación=1;assert(T.cast(g,"Dementación",1,successRng()).error);assert.equal(g.mechanics.blood,10);
g=start("bastilla",3,"Malkavian");g.mechanics.blood=0;assert(T.cast(g,"Dementación",1,successRng()).error);assert.equal(g.mechanics.blood,0);
g=start("bastilla",3,"Malkavian");g.embraced=false;g.mechanics.blood=0;assert(T.cast(g,"Dementación",1,successRng()).error);assert.equal(g.mechanics.blood,0);
// Celeridad grants two actual attacks this turn; only the first eligible one consumes the status.
g=start("bastilla",3,"Malkavian");g.character.disciplines.Celeridad=1;
assert(T.cast(g,"Dementación",1,successRng()).opposed.success);T.action(g,"avanzar",low);
assert(T.cast(g,"Celeridad",0,high).changed.battleSpeed===1);
turn=T.action(g,"golpe",queue([.99,0,.99,...Array(6).fill(.3),.99,.3,.3,.99,.99,...Array(5).fill(0),.99,...Array(6).fill(.3),.99,.3,.3,...Array(5).fill(.99)],0));
assert.equal(turn.log.filter(x=>x.includes("anuló la evasión adicional")).length,1);assert(turn.log.some(x=>x.includes("Acción física adicional")));assert(turn.log.some(x=>x.includes("adversario esquivó")));assert.equal(mark(g,"sensoryDistraction"),0);
console.log("OK C25A: opposed special effects, two actual attacks and one extra evasion, normal attack/armor, persistence/expiry, no cumulative power/XP, ineligible target rejected without cost; other circles preserved.");
