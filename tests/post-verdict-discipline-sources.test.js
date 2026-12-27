const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict"),window={};
const c=vm.createContext({window});for(const f of ["vtm-urban-layout.js","vtm-npcs.js","vtm-arcs.js","vtm-story.js","vtm-save.js","vtm-post-verdict.js"])vm.runInContext(fs.readFileSync(f,"utf8"),c);
const P=window.VTM_POST_VERDICT,S=window.VTM_SAVE,key="qa",clans={Toreador:{}},copy=x=>JSON.parse(JSON.stringify(x));
const storage={_:{},getItem(k){return this._[k]??null},setItem(k,v){this._[k]=v}};
const specs=[{chapter:"revolution",source:"communiqueScope",method:"chaos",power:"Dementación",skill:"Investigación",difficulty:6},{chapter:"tunnels",source:"archiveCopy",method:"touch",power:"Auspex",skill:"Ocultismo",difficulty:7}];
function fixture(embraced=true,level=3,blood=4){
 return {version:1,character:{clan:"Toreador",name:"QA",attr:{Percepción:3,Inteligencia:3},skills:{Investigación:3,Ocultismo:3},virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:7,willpower:5,disciplines:embraced?{"Dementación":level,Auspex:level,Presencia:1}:{},backgrounds:{}},embraced,clock:{night:6,minutes:1300},scene:"venue",venue:"hemeroteca",x:102,y:162,mechanics:{health:7,blood:embraced?blood:0,will:5},conspiracy:{started:true,ending:"silence",endedNight:4,history:["dato reservado previo"]},elizabeth:{status:"reported",evidence:["apartment"],bapthisteOutcome:"captured"},hunters:{case03:{stage:"done"}},politics:{credits:{ingrid:1}},npcRelations:{lucien:0,ingrid:0},access:{},exposure:5,story:{xp:8,totalXp:12,locations:{},history:[]},history:[]}
}
const snapshot=g=>copy({conspiracy:g.conspiracy,elizabeth:g.elizabeth,hunters:g.hunters,politics:g.politics,npcRelations:g.npcRelations,access:g.access,exposure:g.exposure,story:g.story,mechanics:g.mechanics});
function activate(g,s){assert(P.begin(g,s.chapter));return P.plan(g,s.chapter,"source",s.source,s.method)}
for(const s of specs){
 // Physical, resource and character restrictions.
 for(const [change,why] of [
  [g=>{g.x=240;g.y=270},/Acercate/],
  [g=>{g.scene="house"},/Acercate/],
  [g=>{g.venue="policia"},/Acercate/],
  [g=>{g.mechanics.health=0},/recuperate/],
  [g=>{g.combat={active:{}}},/recuperate/],
  [g=>{g.initialDisciplines={status:"pending"}},/recuperate/],
  [g=>{g.character.disciplines[s.power]=2},/Necesitás/],
  [g=>{g.mechanics.blood=0},/Vitae insuficiente/],
  [g=>{g.mechanics.powerHistory={[g.clock.night+"|"+s.power+"|3"]:true}},/círculo esta noche/]
 ]){
  const g=fixture();activate(g,s);change(g);const before=snapshot(g),state=copy(g.postVerdict);const p=P.plan(g,s.chapter,"source",s.source,s.method);assert.match(p.reason,why);assert.equal(P.resolve(g,p,{success:true}),null);assert.deepEqual(snapshot(g),before);assert.deepEqual(copy(g.postVerdict),state);
 }
 let gh=fixture(false);activate(gh,s);const ordinary=P.choices(gh,s.chapter);assert(ordinary.some(o=>o.method==="compare"&&!o.reason));assert(!ordinary.some(o=>o.method===s.method));assert.match(P.plan(gh,s.chapter,"source",s.source,s.method).reason,/Abrazo/);
 // Successful concrete method, same proof (not a transferable object), no XP.
 let g=fixture();const old=snapshot(g);let p=activate(g,s);assert.equal(p.reason,null);assert.equal(p.blood,1);assert.equal(p.minutes,20);assert.equal(p.skill,s.skill);assert.equal(p.difficulty,s.difficulty);assert.equal(p.power.discipline,s.power);assert.equal(p.power.rank,3);
 let r=P.resolve(g,p,{success:true});assert(r.success);assert.equal(r.blood,1);assert.equal(r.minutes,20);assert.equal(r.xp,0);assert.equal(g.mechanics.blood,3);assert(g.mechanics.powerHistory["6|"+s.power+"|3"]);assert.equal(P.summary(g,s.chapter).count,1);assert.equal(g.postVerdict[s.chapter].sources[s.source].method,s.method);assert.equal(g.postVerdict[s.chapter].sources[s.source].scope,"document");
 const after=snapshot(g);delete after.mechanics;delete old.mechanics;assert.deepEqual(after,old);
 assert.equal(P.resolve(g,p,{success:true}),null);assert.match(P.plan(g,s.chapter,"source",s.source,"compare").reason,/ya verificada/);
 assert(S.save(storage,key,g,clans));g=S.load(storage,key,clans).game;assert.equal(P.summary(g,s.chapter).count,1);assert.equal(g.mechanics.blood,3);assert(P.plan(g,s.chapter,"source",s.source,s.method).reason);assert.equal(g.story.xp,8);
 // Failure shares source and circle attempt; next night ordinary still available.
 g=fixture();p=activate(g,s);r=P.resolve(g,p,{success:false});assert(!r.success);assert.equal(r.blood,1);assert.equal(g.mechanics.blood,3);assert.equal(P.summary(g,s.chapter).count,0);assert.match(P.plan(g,s.chapter,"source",s.source,"compare").reason,/intentaste/);
 assert(S.save(storage,key,g,clans));g=S.load(storage,key,clans).game;assert(P.plan(g,s.chapter,"source",s.source,s.method).reason);g.clock.night++;p=P.plan(g,s.chapter,"source",s.source,"compare");assert.equal(p.reason,null);r=P.resolve(g,p,{success:true});assert.equal(r.blood,0);assert.equal(g.mechanics.blood,3);assert.equal(P.summary(g,s.chapter).count,1);assert.equal(g.story.xp,8);
 // Legacy existing ordinary evidence gets no new method, benefit or history marker.
 g=fixture();P.begin(g,s.chapter);p=P.plan(g,s.chapter,"source",s.source,"compare");P.resolve(g,p,{success:true});const legacy=copy(g.postVerdict[s.chapter]);assert(!g.mechanics.powerHistory);assert(P.plan(g,s.chapter,"source",s.source,s.method).reason);assert.deepEqual(copy(g.postVerdict[s.chapter]),legacy);assert.equal(g.mechanics.blood,4);
 // Callback stale after clock changes or no longer physical.
 g=fixture();p=activate(g,s);g.clock.minutes++;assert.equal(P.resolve(g,p,{success:true}),null);assert.equal(g.mechanics.blood,4);g.clock.minutes=1300;g.x=240;g.y=270;assert.equal(P.resolve(g,p,{success:true}),null);assert.equal(g.mechanics.blood,4);
}
// Both independent powers use actual hook, one test closes after using one.
let game=fixture(),menu=null,dice=0,time=0;P.begin(game,"revolution");P.begin(game,"tunnels");
const txt=fs.readFileSync("vtm-game.js","utf8"),a=txt.indexOf(" function postVerdictAt("),b=txt.indexOf(" function inspectLocationActions(",a);
const bridge=vm.createContext({game,POST:P,askMenu:(title,body,choices)=>menu={title,body,choices},dicePool:()=>{dice++;return {success:true,dice:[9,8],net:2}},log(){},advanceClock:n=>{time+=n;game.clock.minutes+=n;S.save(storage,key,game,clans)}});
vm.runInContext(txt.slice(a,b),bridge);vm.runInContext('postVerdictMenu("revolution")',bridge);let option=menu.choices.find(x=>x.label.includes("Los Ojos del Caos"));assert.match(option.label,/20 min.*1 Vitae/);assert(!option.disabled);const stale=option.action;vm.runInContext('postVerdictMenu("tunnels")',bridge);stale();assert.equal(dice,0);assert.equal(time,0);assert.equal(game.mechanics.blood,4);
option=menu.choices.find(x=>x.label.includes("El Toque del Espíritu"));assert.match(option.label,/20 min.*1 Vitae/);option.action();assert.equal(dice,1);assert.equal(time,20);assert.equal(game.mechanics.blood,3);assert.match(menu.body,/Vitae gastada: 1/);option.action();assert.equal(dice,1);assert.equal(time,20);
vm.runInContext('postVerdictMenu("revolution")',bridge);option=menu.choices.find(x=>x.label.includes("Los Ojos del Caos"));option.action();assert.equal(time,40);assert.equal(game.mechanics.blood,2);assert.equal(P.summary(game,"revolution").count,1);assert.equal(P.summary(game,"tunnels").count,1);assert.equal(game.story.xp,8);
const reloaded=S.load(storage,key,clans).game;assert(reloaded.mechanics.powerHistory["6|Dementación|3"]&&reloaded.mechanics.powerHistory["6|Auspex|3"]);
reloaded.scene="venue";reloaded.venue="stjuly";const stJulyNpc=window.VTM_URBAN_LAYOUT.rooms["venue:stjuly"].anchors.npc;reloaded.x=stJulyNpc.x;reloaded.y=stJulyNpc.y;let plan=P.plan(reloaded,"revolution","source","meetingRegister","reference");assert(P.resolve(reloaded,plan,{success:true}).success);
reloaded.scene="house";reloaded.venue=null;plan=P.plan(reloaded,"revolution","closure","archive","archive");assert(P.resolve(reloaded,plan,null).success);assert.equal(reloaded.story.xp,10);assert.equal(P.resolve(reloaded,plan,null),null);assert.equal(reloaded.story.xp,10);assert.equal(P.summary(reloaded,"tunnels").count,1);assert.equal(reloaded.mechanics.blood,2);
console.log("PASS both source-specific powers; 18 rejection contexts; ghoul/ordinary, success/failure shared source+circle, old state/recarga, UI one cost/time, interchapter isolation and one closure reward");
