"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const window={};for(const f of ["vtm-data.js","vtm-mechanics.js","vtm-tactics.js","vtm-shops.js","vtm-story.js","vtm-world-powers.js","vtm-contacts.js","vtm-stealth-chase.js","vtm-hunters.js","vtm-hunters-case.js"])vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"..",f),"utf8"),{window});
const W=window.VTM_WORLD_POWERS,C=window.VTM_CONTACTS,S=window.VTM_STEALTH_CHASE,H=window.VTM_HUNTERS,X=window.VTM_HUNTERS_CASE;
const proof={dice:[10,10,10,10,10,10],net:6,success:true},rng=()=>.99;
function sample(disciplines){return {embraced:true,scene:"district",district:"stjuly",clock:{night:8,minutes:1320},character:{clan:"Malkavian",disciplines,willpower:5,humanity:7},mechanics:{blood:8,will:5,used:{}},combat:{},elizabeth:{hunters:true},x:250,y:180,cityConsequences:{heat:{stjuly:35}},cityLife:{surveillanceEpisodes:[{night:7,district:"stjuly",choice:"observe",outcome:"noticed"}]}}}
const clone=o=>JSON.parse(JSON.stringify(o));
const physics={canStand:()=>true,nearestFree:(_s,x,y)=>({x,y}),path:()=>[],slide:(_s,x,y)=>({x,y,moved:false})};
const g=sample({"Ofuscación":1});assert.ok(W.use(g,"Ofuscación",proof,rng).success);
assert.ok(W.veilActive(g));assert.equal(W.veilActive(g,{sprinting:true}),false);
const vanilla=clone(g);delete vanilla.worldPowers.veil;
for(const curr of [g,vanilla]){
 curr.stealthChase={patrols:{stjuly:{x:320,y:180,alert:20,mode:"watch",night:8}}};
 curr.hunters={follower:{x:320,y:180,alert:20,mode:"watch",night:8,district:"stjuly",source:"7:stjuly",elapsed:0},resolved:{}};
 S.step(curr,.07,physics,{moving:true});H.step(curr,.07,physics,{moving:true});
}
assert.ok(g.stealthChase.patrols.stjuly.alert<20);assert.ok(vanilla.stealthChase.patrols.stjuly.alert>20);
assert.ok(g.hunters.follower.alert<20);assert.ok(vanilla.hunters.follower.alert>20);
assert.ok(W.veilActive(clone(g)));g.clock.minutes=1340;assert.equal(W.veilActive(g),false);
const social=sample({Presencia:1,"Dominación":1,"Dementación":1});
social.scene="sidevenue";social.sidevenue="stjuly-cafe";social.x=240;social.y=104;
const shop=window.VTM_SHOPS.byId[social.sidevenue],natural=C.inquiryDifficulty(social,shop);
assert.ok(W.use(social,"Presencia",proof,rng).success);assert.equal(C.inquiryDifficulty(social,shop),natural-1);
assert.ok(W.use(social,"Dominación",proof,rng).success);assert.ok(W.use(social,"Dementación",proof,rng).success);
social.clock.night++;assert.equal(C.inquiryDifficulty(social,shop),natural+2);assert.deepEqual(social.contactMemory||{},{});social.clock.night++;assert.equal(C.inquiryDifficulty(social,shop),natural);
for(const name of ["vtm-urban-layout.js","vtm-npcs.js","vtm-arcs.js"])vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"..",name),"utf8"),{window});
const caseGame=sample({Auspex:3,Protean:1,Animalismo:1});function field(place){caseGame.scene="venue";caseGame.venue=place;caseGame.district=place;Object.assign(caseGame,window.VTM_URBAN_LAYOUT.rooms["venue:"+place].anchors.workfield);assert.equal(window.VTM_NPCS.nearby(caseGame)?.role,"workfield");}field("tuneles");
const protean=X.disciplineAlternatives[0],auspex=X.disciplineAlternatives[1];
assert.ok(X.useAlternative(caseGame,protean,{success:false}));assert.equal(caseGame.mechanics.blood,7);
assert.equal(X.useAlternative(caseGame,auspex,{success:true}),null);assert.equal(caseGame.mechanics.blood,7);
caseGame.clock.night++;assert.ok(X.useAlternative(caseGame,auspex,{success:true}));assert.equal(caseGame.mechanics.blood,6);assert.equal(X.progress(caseGame).found,1);
assert.equal(X.attempt(caseGame,"refugio",{success:true}),null);
for(const d of X.scenes.filter(d=>d.id!=="refugio")){field(d.place);assert.ok(X.attempt(caseGame,d.id,{success:true}));}assert.ok(X.compare(caseGame,"archive"));
for(const d of X.checks){field(d.place);assert.ok(X.correlate(caseGame,d.id,{success:true}));}assert.ok(X.concludeCorrelations(caseGame,"protect"));
field("tuneles");assert.ok(X.useAlternative(caseGame,X.disciplineAlternatives[2],{success:true}));
field("saintdenis");assert.ok(X.useAlternative(caseGame,X.disciplineAlternatives[3],{success:true}));assert.equal(X.progress(caseGame).operationalFound,2);assert.equal(caseGame.mechanics.blood,4);
assert.equal(X.progress(caseGame).operationalDecision,null);assert.equal(X.concludeOperational(caseGame,"secure"),null);
console.log("OK: Ofuscación altera detección policial y humana; Presencia/Dominación/Dementación afectan diálogo; Auspex/Protean/Animalismo abren rutas de caso sin saltar pruebas.");
