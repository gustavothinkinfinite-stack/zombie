"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const window={};for(const f of ["vtm-data.js","vtm-save.js","vtm-shops.js","vtm-mechanics.js","vtm-equipment.js","vtm-vitae.js","vtm-economy.js","vtm-politics.js","vtm-court.js","vtm-contacts.js","vtm-city-life.js","vtm-city-consequences.js"])vm.runInNewContext(fs.readFileSync(path.join(__dirname,"..",f),"utf8"),{window});
const D=window.VTM_DATA,S=window.VTM_SAVE,M=window.VTM_MECHANICS,V=window.VTM_VITAE,EC=window.VTM_ECONOMY,P=window.VTM_POLITICS,C=window.VTM_COURT,H=window.VTM_CONTACTS,L=window.VTM_CITY_LIFE,CIV=window.VTM_CITY_CONSEQUENCES,K=window.VTM_SHOPS;
const storage=new Map(),shim={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},key="cronicas-paris-ghoul-v1";
let g={version:1,embraced:true,scene:"district",district:"bastilla",x:177,y:225,clock:{night:1,minutes:1230},character:{clan:"Toreador",backgrounds:{Recursos:2},willpower:4,virtues:{Autocontrol:3},disciplines:{}},mechanics:{blood:5,health:7,will:4},factions:{camarilla:0,nosferatu:12,brujah:0},access:{elysee:true},npcRelations:{ingrid:2},localPlaces:{"bastilla-bar":{decision:"help"}},exposure:20};
const good={success:true,net:3,dice:[9,9,9]},medium={success:true,net:2,dice:[9,9]},bad={success:false,net:0,dice:[1]};
let dialogue=null;
CIV.bind({getGame:()=>g,roll:()=>good,ask:(_t,_b,o)=>dialogue=o,advance:n=>g.clock.minutes+=n,refresh:()=>{},save:()=>{}});
function venue(id){g.scene="venue";g.venue=id;g.district=id;}
function district(id){g.scene="district";g.district=id;g.x=177;g.y=225;g.venue=null;}
function roundtrip(){assert.ok(S.save(shim,key,g,D.clans));g=S.load(shim,key,D.clans).game;}
function next(){L.tick(g,true);g.clock.night++;g.clock.minutes=1215;M.nextNight(g);EC.nextNight(g);P.nextNight(g);H.tick(g);CIV.tick(g);L.tick(g);roundtrip();}
M.init(g);V.init(g);EC.init(g);P.init(g);CIV.init(g);H.remember(g,K.byId["bastilla-bar"],"help");
CIV.power(g,"Celeridad",{place:"bastilla"});district("saintdenis");CIV.power(g,"Potencia",{place:"saintdenis"});
venue("tuneles");assert.ok(P.request(g,"ingrid","cover","debt").ok);
venue("elysee");assert.ok(C.audience(g,"present",good).success);
next();assert.equal(g.clock.night,2);assert.equal(g.mechanics.blood,4);
const first=C.hearable(g).find(x=>x.source.startsWith("city-consequences:"));assert.ok(first);assert.equal(CIV.witnessSupport(g,first),0);
district("bastilla");assert.ok(CIV.interact(g));dialogue.find(o=>o.label.includes("Escuchar")).action();assert.equal(CIV.witnessSupport(g,first),1);roundtrip();assert.equal(CIV.witnessSupport(g,first),1);
venue("elysee");const unrelated=C.addCase(g,"mascarada","unrelated",1,"Otra referencia");
assert.equal(CIV.witnessSupport(g,unrelated),0);assert.equal(C.trial(g,first.id,"testimony",medium).verdict,"dismissed");assert.equal(C.trial(g,unrelated.id,"testimony",medium).verdict,"warning");
assert.ok(C.audience(g,"territory",good,{place:"bastilla"}).success);assert.equal(C.huntingPreview(g,"bastilla").permit,true);
assert.ok(H.followup(g,K.byId["bastilla-bar"]));H.resolve(g,K.byId["bastilla-bar"],"cover");assert.equal(H.followup(g,K.byId["bastilla-bar"]),null);
next();assert.equal(g.clock.night,3);venue("bastilla");const count=C.init(g).cases.length;assert.ok(M.huntResult(g,{success:true,net:2},"normal"));assert.equal(C.hunting(g,"bastilla",{success:true}),null);assert.equal(C.init(g).cases.length,count);
district("passy");CIV.power(g,"Dementación",{place:"passy"});district("tuneles");CIV.power(g,"Taumaturgia",{place:"tuneles"});
next();assert.equal(g.clock.night,4);const second=C.hearable(g).find(x=>x.source.startsWith("city-consequences:"));assert.ok(second);assert.notEqual(second.id,first.id);assert.equal(CIV.witnessSupport(g,second),0);
district("passy");CIV.interact(g);dialogue.find(o=>o.label.includes("Escuchar")).action();assert.equal(CIV.witnessSupport(g,second),1);
assert.equal(P.activeDebt(g,"ingrid").overdue,false);
next();assert.equal(g.clock.night,5);assert.equal(P.activeDebt(g,"ingrid").overdue,true);const overdueRelation=g.npcRelations.ingrid;
venue("tuneles");assert.ok(P.compensation(g,"ingrid","service",good).success);assert.equal(g.npcRelations.ingrid,overdueRelation);assert.equal(P.activeDebt(g,"ingrid"),null);roundtrip();
venue("elysee");assert.equal(C.trial(g,second.id,"testimony",medium).verdict,"dismissed");assert.equal(CIV.summary(g).knownCases,2);
next();assert.equal(g.clock.night,6);venue("bastilla");assert.equal(C.huntingPreview(g,"bastilla").permit,false);assert.equal(H.followup(g,K.byId["bastilla-bar"]),null);
assert.equal(C.hearable(g).filter(x=>x.source.startsWith("city-consequences:")).length,0);
assert.ok(L.recent(g).some(e=>e.night>=5));const after=JSON.stringify(g.cityConsequences.courtCases);CIV.tick(g);assert.equal(JSON.stringify(g.cityConsequences.courtCases),after);
// A legacy court flag must not retroactively create duplicate charges.
const old={version:1,character:{clan:"Toreador"},embraced:true,scene:"district",district:"passy",clock:{night:8},cityConsequences:{known:{"court:evidence":true},reports:[{id:"report:old1",district:"passy",night:5,due:6,observed:true,processed:true,kind:"supernatural"},{id:"report:old2",district:"passy",night:6,due:7,observed:true,processed:true,kind:"supernatural"}]}};
CIV.tick(old);assert.equal(CIV.summary(old).knownCases,1);assert.equal(C.hearable(old).length,0);
CIV.power(old,"Potencia",{place:"passy"});old.district="tuneles";CIV.power(old,"Celeridad",{place:"tuneles"});old.clock.night++;CIV.tick(old);assert.equal(C.hearable(old).length,1);assert.equal(CIV.summary(old).knownCases,2);
const many={scene:"district",district:"passy",clock:{night:1},embraced:false,character:{clan:"Brujah"}};
for(let i=0;i<100;i++)CIV.report(many,{source:"unique:"+i,heat:1,observed:true});assert.equal(CIV.summary(many).pending,100);many.clock.night++;CIV.tick(many);assert.equal(CIV.summary(many).pending,0);assert.equal(CIV.summary(many).witnesses,1);
console.log("OK: seis noches, dos causas independientes, apoyo de testigo local, deuda, permiso y recargas; avisos legados sin duplicados.");
