"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=path.join(__dirname,".."),read=f=>fs.readFileSync(path.join(root,f),"utf8"),window={};
for(const f of ["vtm-data.js","vtm-arcs.js","vtm-urban-layout.js","vtm-npcs.js","vtm-story.js","vtm-save.js","vtm-elizabeth.js","vtm-hunters-case.js","vtm-principado.js","vtm-conspiracy.js"])vm.runInNewContext(read(f),{window});
const D=window.VTM_DATA,A=window.VTM_ARCS,S=window.VTM_STORY,V=window.VTM_SAVE,E=window.VTM_ELIZABETH,H=window.VTM_HUNTERS_CASE,P=window.VTM_PRINCIPADO,C=window.VTM_CONSPIRACY;
const storage=new Map(),shim={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},key="cronicas-paris-ghoul-v1";
const good={success:true,dice:[9,9],net:2},bad={success:false,dice:[1],net:0};
let g,success=true,body="",options=[],elapsed=0;
const bridge={getGame:()=>g,roll:()=>success?good:bad,ask:(_t,b,o)=>{body=b;options=o;},advance:n=>elapsed+=n,save:()=>{},refresh:()=>{},log:()=>{},faction:(id,n)=>{g.factions[id]=(g.factions[id]||0)+n;},exposure:n=>g.exposure+=n};
E.bind(bridge);H.bind(bridge);P.bind(bridge);C.bind(bridge);
function saveLoad(){assert.ok(V.save(shim,key,g,D.clans));g=V.load(shim,key,D.clans).game;}
function venue(id,role="workfield"){g.scene="venue";g.venue=id;g.district=id;Object.assign(g,window.VTM_URBAN_LAYOUT.rooms["venue:"+id]?.anchors?.[role]||{x:role==="npc"?240:130,y:role==="npc"?104:143});assert.equal(window.VTM_NPCS.nearby(g)?.role,role); }
function next(){g.clock.night++;g.clock.minutes=1380;saveLoad();}
const modes=[["council","sheriff","archive","protect","secure"],["shadows","lucien","warn","shadow","alert"],["rupture","etienne","archive","protect","secure"],["silence","sheriff","warn","shadow","alert"]];
for(const [ending,recipient,prelim,follow,operational] of modes){
 g={version:1,character:{name:"Ensayo",clan:"Toreador",disciplines:{},willpower:4,humanity:7,attr:{},skills:{},virtues:{Autocontrol:3},backgrounds:{}},embraced:false,clock:{night:1,minutes:1380},scene:"venue",venue:"passy",access:{elysee:true},factions:{},npcRelations:{},exposure:10,mechanics:{health:7,blood:0}};
 venue("passy");assert.match(E.nextObjective(g),/Passy/);assert.equal(E.start(g),true);
 venue("hemeroteca");assert.equal(E.attempt(g,"apartment",false).success,false);assert.equal(E.attempt(g,"apartment",true),null);next();assert.equal(E.attempt(g,"apartment",true).success,true);
 venue("saintdenis");assert.equal(E.attempt(g,"garage",true),null);assert.match(E.nextObjective(g),/Mathieu|Lucien|Erebos/);
 assert.equal(E.attempt(g,"mathieu",true).success,true);assert.match(E.nextObjective(g),/garaje/);assert.equal(E.attempt(g,"garage",true).success,true);
 venue("policia");assert.equal(E.attempt(g,"police",true).success,true);assert.match(E.nextObjective(g),/Passy/);
 venue("passy");assert.ok(E.report(g,recipient));assert.equal(E.report(g,"sheriff"),null);assert.equal(g.elizabeth.outcome,recipient);
 if(ending!=="council"){g.embraced=true;g.mechanics.blood=10;assert.ok(S.beginInitialDisciplines(g));assert.ok(S.editInitialDiscipline(g,"Auspex"));assert.ok(S.editInitialDiscipline(g,"Presencia"));assert.ok(S.editInitialDiscipline(g,"Celeridad"));assert.ok(S.commitInitialDisciplines(g));}else assert.equal(g.embraced,false);
 venue("elysee");assert.match(E.hearingReason(g),/Guardiana/);assert.equal(E.court(g,"inquiry"),false);venue("elysee","npc");g.clock.minutes=1190;assert.match(E.hearingReason(g),/horario/);g.clock.minutes=1380;assert.equal(E.hearingReason(g),null);
 assert.equal(E.court(g,ending==="council"?"custody":ending==="shadows"?"witness":"inquiry"),true);
 venue("tuneles");assert.equal(E.hunters(g),true);assert.match(H.nextObjective(g),/preliminares/);
 for(const source of H.scenes){venue(source.place);if(source.id==="refugio"){assert.equal(H.attempt(g,source.id,bad).success,false);assert.equal(H.attempt(g,source.id,good),null);next();}assert.equal(H.attempt(g,source.id,good).success,true);}
 assert.ok(H.compare(g,prelim));assert.equal(H.compare(g,"archive"),null);assert.match(H.nextObjective(g),/cruzadas/);
 for(const source of H.checks){venue(source.place);assert.ok(H.correlate(g,source.id,good).success);}
 assert.ok(H.concludeCorrelations(g,follow));assert.match(H.nextObjective(g),/operacionales/);
 for(const source of H.leads){venue(source.place);assert.ok(H.operationalAttempt(g,source.id,good).success);}
 const hunterEnd=H.concludeOperational(g,operational);assert.ok(hunterEnd);assert.match(hunterEnd.message,/informante/);assert.equal(H.concludeOperational(g,"secure"),null);assert.match(H.nextObjective(g),/sin verificarse/);
 assert.equal(P.start(g),true);for(const source of P.THREADS.slice(0,3)){venue(source.place,source.id==="stjuly"?"npc":"workfield");success=true;assert.equal(P.investigate(g,source.id).success,true);}
 assert.match(P.nextObjective(g),/Elíseo/);venue("elysee","npc");success=false;assert.equal(P.submit(g).success,false);assert.ok(P.submit(g).error);next();success=true;const xpBefore=S.init(g).xp;
 assert.equal(P.submit(g).success,true);assert.equal(S.init(g).xp,xpBefore+3);assert.ok(P.submit(g).error);assert.match(P.nextObjective(g),/investigación/);
 assert.equal(C.start(g).started,true);assert.ok(!C.journal(g).some(x=>x.includes("impostura")));
 for(const act of [1,2,3]){for(const lead of C.LEADS.filter(l=>l.act===act).slice(0,3)){venue(lead.place,act===2?"npc":"workfield");success=true;assert.ok(C.investigate(g,lead.id,act===2?"witness":"document").success);
  if(act===2&&((ending==="council"&&["ingrid","lucien"].includes(lead.id))||(ending==="shadows"&&lead.id==="ingrid")||(ending==="rupture"&&lead.id==="lucien")))assert.ok(C.protect(g,lead.id,"protect").success);
 }assert.ok(C.closeAct(g).advanced);}
 assert.equal(C.summary(g).revealed,true);assert.match(C.nextObjective(g),/Elíseo/);venue("elysee","npc");g.clock.minutes=1180;assert.match(C.finaleAvailable(g,ending),/horario/);g.clock.minutes=1380;
 if(ending!=="silence"){success=false;assert.equal(C.conclude(g,ending).success,false);assert.ok(C.conclude(g,ending).error);next();success=true;}
 const xp=S.init(g).xp;assert.equal(C.conclude(g,ending).ending,ending);assert.equal(S.init(g).xp,xp+8);saveLoad();assert.equal(C.summary(g).ending,ending);assert.ok(C.conclude(g,ending).error);assert.equal(S.init(g).xp,xp+8);assert.equal(E.summary(g).count,4);assert.equal(H.progress(g).operationalDecision,operational);console.log("OK recorrido divergente "+ending+" / "+recipient+" / "+(g.embraced?"Vástago":"Ghoul"));
}
// Acceso a Elíseo: partida antigua con una denegación sin fecha, reintento nocturno sin duplicar.
const source=read("vtm-game.js"),i=source.indexOf(" function elyseeGate("),j=source.indexOf("\n function ",i+10);assert.ok(i>=0&&j>i);
g={scene:"district",district:"elysee",clock:{night:4,minutes:1250},character:{backgrounds:{}},access:{},observed:{},npcFlags:{elyseeAttempted:true}};
let rolls=0,advanced=0,entries=0;
const ctx={game:g,D,M:{used:()=>false,mark:()=>{}},askMenu:(_t,b,o)=>{body=b;options=o;},save:()=>{},hud:()=>{},log:()=>{},notice:()=>{},advanceClock:n=>advanced+=n,enterVenue:()=>entries++,dicePool:()=>{rolls++;return success?good:bad;}};
vm.runInNewContext(source.slice(i,j)+"\nelyseeGate()",ctx);assert.ok(options.some(o=>o.disabled&&o.label.includes("ya intentada")));g.clock.night++;
success=false;vm.runInNewContext("elyseeGate()",ctx);const petition=options.find(o=>o.label.startsWith("Solicitar acceso mediante Carisma"));petition.action();petition.action();assert.equal(rolls,1);assert.equal(advanced,8);assert.equal(g.access.elysee,undefined);
g.clock.night++;success=true;vm.runInNewContext("elyseeGate()",ctx);options.find(o=>o.label.startsWith("Solicitar acceso mediante Carisma")).action();assert.equal(entries,1);assert.equal(g.access.elysee,true);
console.log("OK: campaña divergente, pasos recuperables y acceso por noche.");
