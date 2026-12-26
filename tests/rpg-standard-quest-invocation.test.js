"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),read=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8");
const window={},random=Object.create(Math);let rng=.99;random.random=()=>rng;
for(const f of ["vtm-data.js","vtm-content.js","vtm-npcs.js","vtm-arcs.js","vtm-save.js","vtm-mechanics.js","vtm-story.js","vtm-tactics.js","vtm-tactics-ui.js","vtm-post-verdict.js"])vm.runInNewContext(read(f),{window,Math:random});
const D=window.VTM_DATA,A=window.VTM_ARCS,N=window.VTM_NPCS,S=window.VTM_STORY,M=window.VTM_MECHANICS,T=window.VTM_TACTICS,U=window.VTM_TACTICS_UI,SV=window.VTM_SAVE;
const fresh=clan=>({version:1,embraced:true,character:{name:"Prueba",clan,willpower:4,humanity:7,disciplines:{Presencia:4},attr:{Carisma:3,Destreza:3,Astucia:3},skills:{Expresión:2,Pelea:2,Sigilo:2},backgrounds:{},virtues:{Conciencia:3,Autocontrol:3,Coraje:3}},scene:"venue",venue:"saintdenis",district:"saintdenis",clock:{night:2,minutes:1320},mechanics:{blood:6,health:7,will:3},factions:{},npcRelations:{},npcFlags:{},knownNpcs:[],relations:{dupont:0},sideQuests:{},access:{},history:[],story:{xp:5,totalXp:5,locations:{}},exposure:0,activeQuest:"encuentro"});
let g,dialog,minutes=0,rolls=0,good=true;
const storage=new Map(),shim={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},key="cronicas-paris-ghoul-v1";
function reload(){assert.ok(SV.save(shim,key,g,D.clans));g=SV.load(shim,key,D.clans).game;}
const code=read("vtm-game.js"),extract=(a,b)=>{const i=code.indexOf(" function "+a+"("),j=code.indexOf(" function "+b+"(",i);assert.ok(i>=0&&j>i,a);return code.slice(i,j);};
const option=p=>dialog.choices.find(x=>x.label.startsWith(p)),click=p=>{const o=option(p);assert.ok(o,p);assert.ok(!o.disabled,p);o.action();};
const ask=(title,body,choices)=>dialog={title,body,choices},advance=n=>{minutes+=n;g.clock.minutes+=n;};
const gameCtx={game:null,S,ST:S,M,TACT:T,D,A,N,window,POST:window.VTM_POST_VERDICT,CIV:null,CONSP:null,ELI:null,POL:{PLAYERS:{}},VITAE:null,notice:()=>{},log:()=>{},hud:()=>{},save:()=>{},askMenu:ask,exposure:n=>g.exposure+=n,advanceClock:advance,dicePool:(a,s,d)=>{rolls++;return{success:good,dice:[good?9:1],net:good?1:0};},clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),npcAtVenue:npc=>g.scene==="venue"&&N.byLocation[g.venue]?.id===npc.id&&A.presence(npc.id,g.clock)};
vm.createContext(gameCtx);
vm.runInContext(extract("diceProfile","dicePool")+extract("standardQuestPlan","enterDistrict")+extract("resolveStandardQuest","exposure")+extract("postVerdictAt","inspectLocationActions")+extract("npcState","elyseeGate"),gameCtx);
const set=owner=>{g=owner;gameCtx.game=g;};const q=D.quests.find(x=>x.id==="encuentro");
gameCtx.q=q;const openQuest=()=>vm.runInContext("resolveStandardQuest(q)",gameCtx);
for(const clan of ["Toreador","Ventrue"])for(const hard of [false,true])for(const success of [true,false]){
 set(fresh(clan));good=success;minutes=0;rolls=0;openQuest();const first=option(hard?"Intentar una":"Proceder");
 assert.match(first.label,/20 min/);assert.match(first.label,hard?/exposición base 0\/\+5/:/exposición base 0\/\+9/);assert.match(first.label,/% éxito/);
 first.action();first.action();assert.equal(rolls,1);assert.equal(minutes,20);assert.equal(g.exposure,success?0:hard?5:9);assert.equal(g.readyReport.success,success);assert.equal(g.readyReport.praise,success?32+(hard?6:0):-(16+(hard?3:0)));assert.equal(g.mechanics.health,7);assert.equal(g.story.xp,5);assert.match(dialog.body,/Tiempo 20 min/);reload();
}
set(fresh("Toreador"));g.story.locations.saintdenis={success:true};openQuest();assert.match(option("Proceder").label,/dif\. 5/);const stale=option("Proceder").action;g.clock.night++;minutes=0;rolls=0;stale();assert.equal(rolls,0);assert.equal(minutes,0);assert.ok(!g.readyReport);
console.log("OK: encargo estándar, 2 clanes × 2 enfoques × 2 resultados, preview exacta, tiempo/riesgo único, aprecio previsto intacto, callback obsoleto, v1.");
function visit(place,role){g.scene="venue";g.venue=place;g.district=place;for(let y=0;y<=300;y+=5)for(let x=0;x<=480;x+=5)if(N.nearby({...g,x,y})?.role===role){g.x=x;g.y=y;return;}throw Error(role);}
U.bind({getGame:()=>g,ask,advance,exposure:n=>g.exposure+=n,log:()=>{},refresh:()=>{},save:()=>{},actions:()=>{}});
function power(){U.powersMenu();click("Presencia");return option("Nivel 4");}
for(const [clan,place,id] of [["Toreador","passy","marcus"],["Ventrue","stjuly","isabelle"]]){
 set(fresh(clan));g.knownNpcs=[id];g.npcRelations[id]=0;g.npcFlags[id]={impression:true};g.scene="quarters";g.venue=null;minutes=0;
 assert.ok(power().disabled);assert.ok(T.cast(g,"Presencia",3).error);assert.equal(g.mechanics.blood,6);assert.equal(g.mechanics.invocation,undefined);
 visit(place,"exit");assert.ok(power().disabled);visit(place,"workfield");g.knownNpcs=[];assert.ok(power().disabled);g.knownNpcs=[id];
 g.mechanics.blood=1;assert.ok(power().disabled);assert.ok(T.cast(g,"Presencia",3).error);assert.equal(g.mechanics.blood,1);g.mechanics.blood=6;
 g.clock.minutes=18*60;assert.ok(power().disabled);g.clock.minutes=1320;const before=power();assert.ok(!before.disabled);assert.match(before.label,/2 Vitae/);assert.match(before.label,/10 min/);assert.match(before.label,/% éxito/);assert.match(before.label,/audiencia voluntaria/);
 g.scene="quarters";g.venue=null;before.action();assert.equal(g.mechanics.blood,6);assert.equal(minutes,0);
 visit(place,"workfield");rng=.01;clickAfterPower();assert.match(dialog.body,/rechaza la convocatoria/);assert.equal(g.mechanics.blood,4);assert.equal(minutes,10);assert.equal(g.mechanics.invocation.status,"declined");assert.equal(g.mechanics.tokens?.influencia||0,0);assert.ok(!T.invocationAudience(g,id));reload();gameCtx.game=g;
 g.clock.night++;g.clock.minutes=1320;visit(place,"workfield");rng=.99;clickAfterPower();assert.equal(g.mechanics.blood,2);assert.equal(minutes,20);assert.equal(g.mechanics.invocation.status,"accepted");assert.equal(g.mechanics.tokens?.influencia||0,0);assert.equal(g.npcRelations[id],0);assert.equal(g.access[N.byLocation[place].aidKey],undefined);assert.ok(!T.invocationAudience(g,id));
 reload();gameCtx.game=g;visit(place,"npc");assert.ok(T.invocationAudience(g,id));gameCtx.npc=N.byLocation[place];vm.runInContext("meetNPC(npc)",gameCtx);const consent=option("Solicitar una referencia en la audiencia");assert.ok(consent&&!consent.disabled);visit(place,"exit");consent.action();assert.equal(g.access[N.byLocation[place].aidKey],undefined);visit(place,"npc");vm.runInContext("meetNPC(npc)",gameCtx);click("Solicitar una referencia en la audiencia");assert.equal(g.access[N.byLocation[place].aidKey],true);assert.equal(g.mechanics.invocation.status,"used");assert.equal(g.npcRelations[id],0);assert.ok(!T.invocationAudience(g,id));reload();assert.ok(!T.invocationAudience(g,id));assert.equal(g.story.xp,5);
}
function clickAfterPower(){const o=power();assert.ok(o&&!o.disabled);o.action();}
const legacy=fresh("Ventrue");legacy.mechanics.powerHistory={"2|Presencia|4":true};set(legacy);visit("stjuly","workfield");g.knownNpcs=["isabelle"];assert.ok(power().disabled);assert.equal(g.mechanics.invocation,undefined);
console.log("OK: Invocación Toreador/Ventrue, escena y contacto neutral/horario, falta Vitae, stale callback, rechazo y aceptación, 2 Vitae +10min, audiencia sin influencia/XP, reference sólo al conversar, v1 y no repetición.");
