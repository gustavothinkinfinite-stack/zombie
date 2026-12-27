"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const window={};for(const f of ["vtm-urban-layout.js","vtm-npcs.js","vtm-arcs.js","vtm-hunters-case.js","vtm-save.js"])vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"..",f),"utf8"),{window});
const C=window.VTM_HUNTERS_CASE,S=window.VTM_SAVE;
function field(g,place){g.scene="venue";g.venue=place;g.district=place;Object.assign(g,window.VTM_URBAN_LAYOUT.rooms["venue:"+place].anchors.workfield);assert.equal(window.VTM_NPCS.nearby(g)?.role,"workfield");return g;}
const g={version:1,character:{clan:"Brujah"},clock:{night:8,minutes:1230},scene:"venue",venue:"tuneles",district:"tuneles",...window.VTM_URBAN_LAYOUT.rooms["venue:tuneles"].anchors.workfield,elizabeth:{hunters:true},conspiracy:{secret:"intacto"},parkerDossier:{proofs:["EP47"]},combat:{},story:{xp:20}};
const clone=x=>JSON.parse(JSON.stringify(x));
assert.equal(C.canOperational(g,"material").includes("Primero"),true);
for(const d of C.scenes){field(g,d.place);assert.ok(C.attempt(g,d.id,{success:true}));}
assert.ok(C.compare(g,"archive"));
for(const d of C.checks){field(g,d.place);assert.ok(C.correlate(g,d.id,{success:true}));}
assert.equal(C.progress(g).operationalOpen,false);
assert.ok(C.concludeCorrelations(g,"protect"));assert.equal(C.progress(g).operationalOpen,true);
field(g,"tuneles");assert.equal(C.operationalAttempt(g,"aviso",{success:true}),null);
assert.ok(C.operationalAttempt(g,"material",{success:false}));
assert.equal(C.operationalAttempt(g,"material",{success:true}),null);
g.clock.night++;assert.ok(C.operationalAttempt(g,"material",{success:true}));
g.combat.active=true;field(g,"saintdenis");assert.equal(C.operationalAttempt(g,"itinerario",{success:true}),null);delete g.combat.active;
assert.ok(C.operationalAttempt(g,"itinerario",{success:true}));assert.equal(C.concludeOperational(g,"alert"),null);
field(g,"policia");assert.ok(C.operationalAttempt(g,"aviso",{success:true}));
for(const choice of ["secure","alert"]){
 const p=clone(g),immutable=JSON.stringify([p.conspiracy,p.elizabeth,p.parkerDossier,p.story]);
 const result=C.concludeOperational(p,choice);assert.equal(result.exposure,choice==="alert"?4:0);
 assert.equal(C.concludeOperational(p,choice),null);
 assert.equal(JSON.stringify([p.conspiracy,p.elizabeth,p.parkerDossier,p.story]),immutable);
 assert.doesNotMatch(result.message,/Etienne|Moreau|Senescal|impostora/i);
 const items=new Map(),storage={getItem:k=>items.get(k)||null,setItem:(k,v)=>items.set(k,v)},key="cronicas-paris-ghoul-v1";
 assert.ok(S.save(storage,key,p,{Brujah:{}}));p.clock.night++;assert.ok(S.save(storage,key,p,{Brujah:{}}));items.set(key,"{corrupto");
 const restored=S.load(storage,key,{Brujah:{}});assert.ok(restored.fromBackup);assert.equal(C.progress(restored.game).operationalDecision,choice);assert.equal(C.concludeOperational(restored.game,choice),null);
}
const ui=clone(g);let last,saves=0,minutes=0,heat=0;
C.bind({getGame:()=>ui,ask:(title,body,options)=>{last={title,body,options}},save:()=>saves++,refresh:()=>{},log:()=>{},advance:n=>minutes+=n,exposure:n=>heat+=n});
C.menu();assert.match(last.body,/Investigación operacional: 3\/3/);
const decision=last.options.find(o=>o.label.startsWith("Compartir un aviso de seguridad restringido"));assert.ok(decision);decision.action();decision.action();
assert.equal(saves,1);assert.equal(minutes,10);assert.equal(heat,4);assert.equal(C.progress(ui).operationalDecision,"alert");
const corrupted=clone(g);corrupted.hunters.case03.operationalEvidence=["invalid","toString"];corrupted.hunters.case03.operationalDecision="secure";
assert.equal(C.progress(corrupted).operationalFound,0);assert.equal(C.progress(corrupted).operationalDecision,null);
console.log("OK: Caso 03 operativo — desbloqueos, reintentos, cierre, aislamiento y respaldo");
