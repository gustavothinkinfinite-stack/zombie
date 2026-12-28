"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const window={VTM_STORY:{init:g=>g.story||(g.story={xp:0,totalXp:0})}};
for(const f of ["vtm-urban-layout.js","vtm-npcs.js","vtm-arcs.js","vtm-parker-politics.js","vtm-elizabeth.js","vtm-principado.js","vtm-conspiracy.js"])vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"..",f),"utf8"),{window});
const PP=window.VTM_PARKER_POLITICS,E=window.VTM_ELIZABETH,P=window.VTM_PRINCIPADO,C=window.VTM_CONSPIRACY;
const g={character:{clan:"Toreador"},clock:{night:5,minutes:1200},scene:"venue",venue:"stjuly",access:{elysee:true},elizabeth:{status:"active",evidence:["apartment","police","mathieu","garage"]},factions:{nosferatu:-10,camarilla:4,brujah:0},npcRelations:{},story:{xp:0,totalXp:0},exposure:20};
let dialog,good=true,checks=[],saves=0;
function visit(id,role="workfield"){g.venue=g.district=id;const a=window.VTM_URBAN_LAYOUT.rooms["venue:"+id]?.anchors?.[role]||{x:role==="npc"?240:130,y:role==="npc"?104:143};g.x=a.x;g.y=a.y;assert.equal(window.VTM_NPCS.nearby(g)?.role,role);}
const api={getGame:()=>g,ask:(title,body,options)=>dialog={title,body,options},save:()=>saves++,refresh:()=>{},log:()=>{},advance:n=>g.clock.minutes=(g.clock.minutes+n)%1440,
 roll:(a,b,d)=>{checks.push([a,b,d]);return {success:good,dice:good?[10,9]:[1,2],net:good?2:0}},exposure:n=>g.exposure+=n,faction:(id,n)=>{g.factions[id]=(g.factions[id]||0)+n}};
E.bind(api);P.bind(api);C.bind(api);
assert.equal(E.mediation(g,"summary").choice,"summary");assert.equal(g.npcRelations.etienne,1);assert.equal(E.mediation(g,"listen"),null);
assert.ok(PP.protect(g,"shelter"));assert.equal(g.factions.nosferatu,-8,"Do not erase hostile reputation");
visit("passy");assert.ok(E.report(g,"sheriff"));
assert.ok(PP.verdict(g,4));assert.equal(PP.prologueBonus(g,"policia"),0);
visit("policia");assert.equal(E.atPlace(g,"policia"),true);
E.menu();const follow=dialog.options.find(o=>o.label.startsWith("Los expedientes de la Prefectura"));assert.ok(follow&&!follow.disabled);follow.action();
good=false;dialog.options[0].action();assert.equal(PP.prologueBonus(g,"policia"),0);assert.match(PP.followupReason(g,"prefectura"),/esta noche/);
g.clock.night++;good=true;E.followupParker("prefectura");dialog.options[0].action();assert.equal(PP.prologueBonus(g,"policia"),1);assert.equal(PP.followup(g,"prefectura",{success:true}),null);
visit("tuneles");assert.ok(PP.followup(g,"testigos",{success:true},"garantias"));visit("elysee");assert.ok(PP.followup(g,"corte",{success:true},"ordinary"));
assert.equal(g.principado,undefined,"Followup never grants prologue evidence");
assert.ok(P.start(g));visit("policia");assert(P.investigate(g,"policia").success);assert.equal(checks.at(-1)[2],6);visit("tuneles","npc");assert(P.investigate(g,"tuneles").success);assert.equal(checks.at(-1)[2],6);
visit("hemeroteca");assert(P.investigate(g,"hemeroteca").success);assert.equal(P.count(g),3);visit("elysee","npc");assert.ok(P.submit(g).success);assert.equal(checks.at(-1)[2],6);
assert.ok(C.start(g).started);assert.equal(C.summary(g).revealed,false);
for(const ids of [["despacho","prensa","mensajes"],["lucien","isabelle","john"],["firma","imagen","interrogatorio"]]){
 for(const id of ids){visit(C.LEADS.find(x=>x.id===id).place);assert.ok(C.investigate(g,id).success);}
 assert.ok(C.closeAct(g).advanced);
}
g.venue="elysee";assert.match(C.finaleAvailable(g,"council"),/dos testigos/);assert.ok(C.finaleAvailable(g,"shadows"));
visit("tuneles");C.menu();assert.ok(dialog.options.some(o=>o.label.startsWith("Retomar examen · La red que escuchó")&&!o.disabled));assert.ok(C.investigate(g,"ingrid").success);
visit("tuneles","npc");good=false;assert.equal(C.protect(g,"ingrid","protect").success,false);assert.match(C.protect(g,"ingrid","protect").error,/esta noche/);assert.match(C.journal(g).join(" "),/Protección pendiente/);
g.clock.night++;good=true;C.menu();assert.ok(dialog.options.some(o=>o.label.startsWith("Proteger una fuente anterior · La red que escuchó")));assert.ok(C.protect(g,"ingrid","protect").protected);assert.match(C.protect(g,"ingrid","protect").error,/irreversible/);
visit("bastilla","npc");assert.ok(C.protect(g,"lucien","protect").protected);
g.conspiracy.pressure=78;g.venue="elysee";assert.ok(C.finaleAvailable(g,"council"));
g.scene="house";assert.ok(C.secureRecords(g).success);assert.equal(g.conspiracy.pressure,72);assert.ok(C.secureRecords(g).error);
g.scene="venue";g.venue="elysee";g.clock.minutes=1320;Object.assign(g,window.VTM_URBAN_LAYOUT.rooms["venue:elysee"].anchors.npc);assert.equal(window.VTM_NPCS.nearby(g)?.role,"npc");assert.equal(C.finaleAvailable(g,"council"),null);
const old=JSON.parse(JSON.stringify(g));assert.ok(C.conclude(g,"council").success);assert.equal(C.conclude(g,"council").error!=null,true);assert.equal(old.conspiracy.ending,null);
console.log("OK: EP/47 a prólogo y campaña real, decisiones persistentes, recuperación de rutas finales y custodia.");
