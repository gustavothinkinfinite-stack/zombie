const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict"),window={};
const c=vm.createContext({window});for(const f of ["vtm-data.js","vtm-npcs.js","vtm-arcs.js","vtm-shops.js","vtm-mechanics.js","vtm-story.js","vtm-tactics.js","vtm-world-powers.js","vtm-tactics-ui.js","vtm-world-powers-ui.js","vtm-save.js"])vm.runInContext(fs.readFileSync(f,"utf8"),c);
const T=window.VTM_TACTICS,W=window.VTM_WORLD_POWERS,M=window.VTM_MECHANICS,S=window.VTM_SAVE,UI=window.VTM_TACTICS_UI,WUI=window.VTM_WORLD_POWERS_UI,clans=window.VTM_DATA.clans;
const storage={_:{},getItem(k){return this._[k]??null},setItem(k,v){this._[k]=v}},key="qa";
const low=()=>0,high=()=>.99;function win(n=6){let i=0;return()=>i++<n?high():low()}const json=x=>JSON.stringify(x);
function fixture(name,level=5){return {version:1,character:{clan:"Toreador",name:"QA",attr:{Carisma:3,Manipulación:3,Percepción:3,Inteligencia:3,Resistencia:3,Fuerza:3,Destreza:3,Astucia:3},skills:{Empatía:3,Intimidación:3,Expresión:3,"Trato con Animales":3,Ocultismo:3,Pelea:3,Esquivar:3,Atletismo:2,Alerta:3,Sigilo:3,Investigación:3,Callejeo:2},disciplines:{[name]:level},backgrounds:{},virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:7,willpower:5},embraced:true,clock:{night:6,minutes:1300},scene:"house",x:240,y:155,mechanics:{health:7,blood:10,will:5},npcRelations:{},npcFlags:{},knownNpcs:[],access:{},history:[],story:{xp:8,totalXp:12},exposure:50,arc:{clues:[],visited:[]}}}
function combat(name,level=5){const g=fixture(name,level);g.scene="venue";g.venue="passy";assert(T.start(g,"passy").started);return g}
let allowed=0,rejected=0;
for(const [name,defs] of Object.entries(T.POWERS))for(let i=0;i<defs.length;i++){
 const g=fixture(name,i+1),before=g.mechanics.blood;
 const result=T.cast(g,name,i,high);
 if(name==="Taumaturgia"&&i===2){assert(!result.error);assert.equal(result.minutes,8);assert.equal(g.mechanics.blood,9);assert.equal(g.mechanics.power.charges,2);allowed++}
 else{assert(result.error,name+" "+(i+1));assert.equal(g.mechanics.blood,before);assert.equal(g.mechanics.powerHistory,undefined);assert.equal(g.mechanics.tokens,undefined);assert.equal(g.exposure,50);rejected++}
}
assert.equal(allowed,1);assert.equal(rejected,54);
// Existing passives and Celerity remain material.
let g=combat("Celeridad",5),r=T.cast(g,"Celeridad",4);assert.equal(r.changed.battleSpeed,5);assert.equal(g.mechanics.blood,9);assert(T.cast(g,"Celeridad",4).error);
g=fixture("Fortaleza",3);assert.equal(T.soak(g,"agravado",4,high).pool,3);
g=combat("Dominación",2);r=T.cast(g,"Dominación",0,win());assert(r.opposed.success&&g.combat.active.enemy.skipAttack);assert.equal(g.mechanics.tokens,undefined);assert.equal(g.mechanics.blood,9);
g=combat("Dominación",2);r=T.cast(g,"Dominación",0,low);assert(r.resisted);assert.equal(g.mechanics.blood,9);assert(!g.combat.active.enemy.skipAttack);assert(T.cast(g,"Dominación",0,high).error);
g=combat("Presencia",5);g.combat.active.enemy.health=0;r=T.cast(g,"Presencia",4,high);assert(r.error);assert.equal(g.mechanics.blood,10);
g=combat("Protean",4);assert(T.cast(g,"Protean",1,high).changed.claws);assert.equal(g.mechanics.blood,9);assert(T.cast(g,"Protean",2).error);
g=combat("Taumaturgia",4);g.mechanics.blood=5;r=T.cast(g,"Taumaturgia",3,win());assert(r.opposed.success);assert.equal(g.mechanics.blood,6);assert(g.combat.active.enemy.vitaeTransferUsed);assert(T.cast(g,"Taumaturgia",3,high).error);
// Two reads, scope bound to encounter, consumed on actual relevant action, no token.
g=combat("Auspex",4);r=T.cast(g,"Auspex",1,win());assert(r.opposed.success);assert.equal(r.changed.readAttack,1);assert.equal(g.mechanics.tokens,undefined);let a=T.action(g,"golpe",high);assert(a.log.some(x=>x.includes("Lectura del adversario")));assert.equal(a.playerRoll.dice.length,7);assert.equal(g.combat.active?.powerIntents?.readAttack,undefined);
g=combat("Auspex",4);r=T.cast(g,"Auspex",3,win());assert(r.opposed.success);assert.equal(r.changed.readDefense,1);a=T.action(g,"esquiva",low);assert(a.log.some(x=>x.includes("Anticipación del ataque")));assert.equal(a.enemyRoll.dice.length,5);assert.equal(g.combat.active.powerIntents.readDefense,undefined);
g=combat("Auspex",4);r=T.cast(g,"Auspex",1,low);assert(r.resisted);assert.equal(g.combat.active.powerIntents,undefined);
// Abstract withdrawal; no global exposure/token, no stacking, reload preserves once.
g=combat("Ofuscación",4);r=T.cast(g,"Ofuscación",1,high);assert.equal(r.changed.retreatBonus,1);assert.equal(r.changed.exposure,undefined);assert.equal(g.mechanics.tokens,undefined);assert(T.cast(g,"Ofuscación",3,high).error);assert.equal(g.mechanics.blood,9);
assert(S.save(storage,key,g,clans));g=S.load(storage,key,clans).game;assert(T.cast(g,"Ofuscación",1,high).error);
a=T.action(g,"huida",low);assert(!a.ended);assert.equal(a.playerRoll.dice.length,6);assert(a.log.some(x=>x.includes("Retirada sobrenatural preparada +1")));assert.equal(g.combat.active.powerIntents.retreat2,undefined);
r=T.cast(g,"Ofuscación",3,high);assert.equal(r.changed.retreatBonus,2);a=T.action(g,"huida",low);assert.equal(a.playerRoll.dice.length,7);assert.equal(g.combat.active.powerIntents.retreat4,undefined);assert.equal(g.exposure,50);assert(T.cast(g,"Ofuscación",3,high).error);
// Voluntary invocation remains a real contextual use.
g=fixture("Presencia",4);g.scene="venue";g.venue="bastilla";g.x=240;g.y=104;g.knownNpcs=["lucien"];g.npcRelations={lucien:0};r=T.cast(g,"Presencia",3,high);assert(r.success);assert.equal(r.minutes,10);assert(T.invocationAudience(g,"lucien"));assert(T.consumeInvocation(g,"lucien"));assert(!T.consumeInvocation(g,"lucien"));
// Preparation UI actual callback: only 8m once, no heat; invalid place and rejection zero.
let game=fixture("Taumaturgia",3),menu=null,elapsed=0,heat=0;UI.bind({getGame:()=>game,ask:(title,body,options)=>menu={title,body,options},advance:n=>elapsed+=n,refresh(){},save(){},log(){},exposure:n=>heat+=n,actions(){}});
UI.powersMenu();menu.options.find(x=>x.label.includes("Taumaturgia")).action();const prep=menu.options.find(x=>x.label.includes("Potencia de la Sangre"));assert(!prep.disabled);assert.match(prep.label,/8 min/);prep.action();assert.equal(game.mechanics.blood,9);assert.equal(elapsed,8);assert.equal(heat,0);prep.action();assert.equal(elapsed,8);assert.equal(game.mechanics.blood,9);
game=fixture("Taumaturgia",3);game.scene="paris";assert(T.cast(game,"Taumaturgia",2).error);assert.equal(game.mechanics.blood,10);
// World direct context and actual UI: local veil retained, no global heat reduction.
game=fixture("Ofuscación",1);game.scene="district";game.district="policia";game.x=200;game.y=140;
assert.equal(W.available(game,"Ofuscación"),null);assert.equal(W.riskPreview(game,"Ofuscación").successRisk,0);
WUI.bind({getGame:()=>game,ask:(title,body,options)=>menu={title,body,options},roll:()=>T.dice(5,7,high),advance:n=>elapsed+=n,refresh(){},save(){},log(){},exposure:n=>heat+=n,actions(){}});
elapsed=0;heat=0;WUI.menu();menu.options.find(x=>x.label.includes("Ofuscación")).action();assert(W.veilActive(game));assert(!W.veilActive(game,{sprinting:true}));assert.equal(game.mechanics.blood,9);assert.equal(heat,0);assert.equal(elapsed,8);assert.equal(game.exposure,50);assert.equal(game.mechanics.tokens.cobertura,1);assert(W.available(game,"Ofuscación"));
assert(S.save(storage,key,game,clans));game=S.load(storage,key,clans).game;assert(W.veilActive(game));game.clock.minutes=1320;assert(!W.veilActive(game));
g=fixture("Auspex",1);g.activeQuest="archivos";g.scene="district";g.district="policia";r=W.use(g,"Auspex",T.dice(5,6,high));assert(r.success);assert.equal(g.arc.clues.length,0);assert.equal(g.mechanics.tokens.pista,1);
g=fixture("Auspex",1);g.scene="venue";g.venue="policia";g.activeQuest="archivos";g.x=240;g.y=270;assert(W.available(g,"Auspex"));assert(W.use(g,"Auspex",T.dice(5,6,high)).error);assert.equal(g.mechanics.blood,10);assert.equal(g.worldPowers,undefined);g.x=130;g.y=143;r=W.use(g,"Auspex",T.dice(5,6,high));assert(r.success);assert(g.arc.clues.includes("policia"));assert.equal(g.arc.findings.policia.quality,"partial");
const shop=Object.values(window.VTM_SHOPS.byId).find(s=>s.kind==="cafe");assert(shop);
g=fixture("Presencia",1);g.scene="sidevenue";g.sidevenue=shop.id;g.x=240;g.y=270;assert(W.available(g,"Presencia"));assert(W.use(g,"Presencia",T.dice(6,6,high),low).error);assert.equal(g.mechanics.blood,10);g.x=240;g.y=104;r=W.use(g,"Presencia",T.dice(6,6,high),low);assert(r.success);assert.equal(r.discount,.15);assert.equal(W.socialPressure(g,shop.id),-1);assert.equal(g.story.xp,8);
console.log("PASS 55 refuge gate (1 legitimate self/54 blocked-passive), live enemy/resist, read/withdrawal scoped and reload, Invocación, UI prep/veil clock/cost, world role+partial proof, commerce");
