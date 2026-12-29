"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
const window={};const ctx=vm.createContext({window});for(const f of ["vtm-data.js","vtm-urban-layout.js","vtm-npcs.js","vtm-arcs.js","vtm-mechanics.js","vtm-story.js","vtm-politics.js","vtm-politics-ui.js","vtm-city-consequences.js","vtm-save.js"])vm.runInContext(fs.readFileSync(path.join(__dirname,"..",f),"utf8"),ctx);
const P=window.VTM_POLITICS,U=window.VTM_POLITICS_UI,N=window.VTM_NPCS,C=window.VTM_CITY_CONSEQUENCES,D=window.VTM_DATA,S=window.VTM_SAVE;
const yes={success:true,net:2,dice:[9,9]},no={success:false,net:0,dice:[1]};
let game,dialog,metrics,roll;
function position(venue,role="workfield"){game.scene="venue";game.venue=venue;game.district=venue;const l=window.VTM_URBAN_LAYOUT.rooms["venue:"+venue],a=role==="exit"?l.door:l.anchors[role];Object.assign(game,{x:a.x,y:a.y});assert.equal(N.nearby(game)?.role,role);}
function fixture(){game={version:1,embraced:true,initialDisciplines:{status:"complete"},clock:{night:3,minutes:1250},scene:"venue",venue:"bastilla",district:"bastilla",character:{name:"QA",clan:"Brujah",disciplines:{Presencia:1,Auspex:1,Animalismo:1},humanity:7,willpower:5},mechanics:{health:7,blood:5,will:5},npcRelations:{lucien:1},factions:{},access:{},history:[],exposure:0};metrics={rolls:0,saves:0,refresh:0,elapsed:0,logs:0};roll=yes;position("bastilla","npc");assert.ok(P.accept(game,"lucien").ok);position("saintdenis");C.init(game);U.bind({getGame:()=>game,ask:(title,text,opts)=>dialog={title,text,opts},roll:()=>{metrics.rolls++;return roll;},advance:n=>{metrics.elapsed+=n;game.clock.minutes=(game.clock.minutes+n)%1440;},refresh:()=>metrics.refresh++,save:()=>metrics.saves++,log:()=>metrics.logs++});return game;}
function epilogue(){fixture();assert.ok(P.investigate(game,"lucien",yes).success);position("bastilla","npc");assert.equal(P.report(game,"lucien","credit").credited,1);position("saintdenis");game.clock.night++;C.recordPressure(game,"saintdenis","qa",4);return game;}
const ids=arr=>Array.from(arr,x=>x.id).sort();
const options=label=>dialog.opts.find(x=>x.label.startsWith(label));
function unchanged(fn,label){const before=JSON.stringify([game,metrics]);fn();assert.equal(JSON.stringify([game,metrics]),before,label);}
const groups=[];function test(n,fn){groups.push([n,fn]);}
test("Libro y motor no investigan desde entrada, lejos ni con 13 minutos",()=>{
 fixture();position("saintdenis","exit");assert.deepEqual(ids(P.investigationPaths(game,"lucien")),[]);
 assert.equal(P.agenda(game).find(r=>r.npc==="lucien").canAct,false);U.ledger();assert.equal(options("Investigar ahora"),undefined);
 for(const route of ["ordinary","presence","auspex","animalism"])unchanged(()=>assert(P.investigate(game,"lucien",yes,route).error),"far "+route);
 position("saintdenis");game.clock.minutes=347;assert.deepEqual(ids(P.investigationPaths(game,"lucien")),[]);
 unchanged(()=>assert(P.investigate(game,"lucien",yes,"ordinary").error),"13 minutes");
});
test("Duraciones 14/20, medianoche y rechazo de atajos o estado inválido",()=>{
 fixture();game.clock.minutes=346;assert.deepEqual(ids(P.investigationPaths(game,"lucien")),["ordinary"]);unchanged(()=>assert(P.investigate(game,"lucien",yes,"presence").error),"14 minutes vs 20");
 game.clock.minutes=340;assert.deepEqual(ids(P.investigationPaths(game,"lucien")),["animalism","auspex","ordinary","presence"]);assert.equal(P.investigate(game,"lucien",yes,"animalism").minutes,20);
 fixture();game.clock.minutes=1430;assert.equal(P.investigate(game,"lucien",yes,"presence").minutes,20);assert.equal(game.mechanics.blood,4);
 for(const modify of [g=>g.combat={active:true},g=>g.mechanics.health=0,g=>g.embraced=false,g=>g.initialDisciplines.status="pending",g=>g.clock.minutes=900]){fixture();modify(game);unchanged(()=>assert(P.investigate(game,"lucien",yes,"ordinary").error),"state");}
});
test("Callback real de investigación cancela minuto, posición y personaje caducados",()=>{
 for(const modify of [g=>g.clock.minutes++,g=>position("saintdenis","exit"),g=>g.clock.night++,g=>{game=JSON.parse(JSON.stringify(g))}]){fixture();U.investigate("lucien");const o=options("Presencia");assert(o);modify(game);unchanged(o.action,"stale");}
 fixture();game.politics.errands.lucien.chapter=undefined;U.investigate("lucien");assert.equal(metrics.rolls,0,"legacy also presents explicit ordinary choice");assert(options("Escuchar relatos"));options("Escuchar relatos").action();assert.equal(metrics.rolls,1);assert.equal(game.politics.errands.lucien.status,"ready");position("bastilla","npc");P.report(game,"lucien","credit");assert.equal(P.witnessAftermath(game),null);
});
test("Seguimiento físico: 25/20 exactos, responsabilidad y cierre libre",()=>{
 epilogue();position("saintdenis","exit");assert.deepEqual(ids(P.witnessAftermathChoices(game)),["close"]);unchanged(()=>assert.equal(P.resolveWitnessAftermath(game,"listen",yes),null),"door");
 U.witnessFollowup();assert.equal(options("Escuchar cómo"),undefined);assert(options("Dar por concluido"));const credits=P.init(game).credits.lucien,relation=game.npcRelations.lucien,points=C.repressionStatus(game).points;options("Dar por concluido").action();assert.equal(metrics.rolls,0);assert.equal(metrics.elapsed,0);assert.equal(P.witnessAftermath(game).status,"closed");assert.equal(game.npcRelations.lucien,relation);assert.equal(P.init(game).credits.lucien,credits);assert.equal(C.repressionStatus(game).points,points);
 epilogue();game.clock.minutes=336;assert.deepEqual(ids(P.witnessAftermathChoices(game)),["close","responsibility"]);unchanged(()=>assert.equal(P.resolveWitnessAftermath(game,"listen",yes),null),"24 minutes");
 game.clock.minutes=335;assert.deepEqual(ids(P.witnessAftermathChoices(game)),["close","listen","responsibility"]);assert.equal(P.resolveWitnessAftermath(game,"listen",yes).minutes,25);
 epilogue();game.clock.minutes=341;assert.deepEqual(ids(P.witnessAftermathChoices(game)),["close"]);game.clock.minutes=340;assert.equal(P.resolveWitnessAftermath(game,"responsibility",no).minutes,20);assert.equal(game.mechanics.will,4);assert.equal(P.resolveWitnessAftermath(game,"listen",yes),null);
});
test("Seguimiento stale no consume tirada/voluntad ni modifica historia",()=>{
 for(const modify of [g=>g.clock.minutes++,g=>position("saintdenis","exit"),g=>g.clock.night++,g=>{game=JSON.parse(JSON.stringify(g))},g=>g.mechanics.will=0]){epilogue();U.witnessFollowup();const o=options("Asumir la tarea");assert(o);modify(game);unchanged(o.action,"stale epilogue");}
 epilogue();const original=game.npcRelations.lucien;U.witnessFollowup();options("Escuchar cómo").action();assert.equal(metrics.rolls,1);assert.equal(metrics.elapsed,25);assert.equal(game.npcRelations.lucien,Math.min(3,original+1));assert.equal(P.init(game).credits.lucien,1);assert.equal(C.repressionStatus(game).points,2);assert.equal(P.witnessAftermath(game).status,"reconciled");const store=new Map,shim={getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)};assert(S.save(shim,"qa",game,D.clans));game=S.load(shim,"qa",D.clans).game;assert.equal(P.witnessAftermath(game).status,"reconciled");assert.equal(P.resolveWitnessAftermath(game,"listen",yes),null);
});
let fails=0;for(const [name,fn] of groups){try{fn();console.log("PASS",name);}catch(e){fails++;console.error("FAIL",name,e.message);}}if(fails)process.exitCode=1;
