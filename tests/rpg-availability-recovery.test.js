"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),read=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8"),window={};
for(const f of ["vtm-data.js","vtm-content.js","vtm-npcs.js","vtm-arcs.js","vtm-save.js","vtm-mechanics.js","vtm-story.js","vtm-vitae.js","vtm-elizabeth.js","vtm-hunters-case.js"])vm.runInNewContext(read(f),{window});
const D=window.VTM_DATA,N=window.VTM_NPCS,A=window.VTM_ARCS,S=window.VTM_STORY,M=window.VTM_MECHANICS,E=window.VTM_ELIZABETH,H=window.VTM_HUNTERS_CASE,V=window.VTM_SAVE;
const fresh=(embraced=false)=>({version:1,embraced,character:{name:"Prueba",clan:"Toreador",willpower:4,humanity:7,disciplines:embraced?{Auspex:3}:{},virtues:{Autocontrol:3,Conciencia:3,Coraje:3},backgrounds:{},attr:{},skills:{}},clock:{night:1,minutes:1215},scene:"district",district:"passy",x:5,y:5,venue:null,arc:{clues:[],findings:{},outcome:null},mechanics:{health:7,blood:embraced?5:0,will:3},story:{xp:4,totalXp:4},access:{},factions:{},npcRelations:{},history:[]});
let g=fresh(),rolls=0,time=0,dialog,success=false;
const bridge={getGame:()=>g,ask:(title,body,choices)=>dialog={title,body,choices},advance:n=>{time+=n;g.clock.minutes+=n;},log:()=>{},refresh:()=>{},save:()=>{},exposure:()=>{},roll:()=>{rolls++;return{success,net:success?2:0,dice:success?[9,9]:[1]};},faction:()=>{}};
E.bind(bridge);H.bind(bridge);
const storage=new Map(),shim={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},key="cronicas-paris-ghoul-v1";
function reload(){assert.ok(V.save(shim,key,g,D.clans));g=V.load(shim,key,D.clans).game;}
const opt=p=>dialog.choices.find(x=>x.label.startsWith(p)),click=p=>{const o=opt(p);assert.ok(o,p);assert.ok(!o.disabled,p);o.action();};
function visit(place,role="workfield"){g.scene="venue";g.venue=place;g.district=place;let found;for(let y=0;y<=300&&!found;y+=5)for(let x=0;x<=480&&!found;x+=5){if(N.nearby({...g,x,y})?.role===role)found={x,y};}assert.ok(found,role);Object.assign(g,found);}
E.menu();assert.ok(opt("Aceptar el encargo").disabled);opt("Aceptar el encargo").action();assert.equal(g.elizabeth.status,"dormant");assert.equal(time,0);
visit("passy","exit");E.menu();assert.ok(opt("Aceptar el encargo").disabled);
visit("passy");E.menu();click("Aceptar el encargo");assert.equal(time,10);assert.equal(g.elizabeth.status,"active");
E.menu();assert.ok(opt("Reconstruir el altercado").disabled);assert.match(opt("Reconstruir el altercado").label,/22:00/);assert.match(E.canAttempt(g,"john"),/22:00/);assert.equal(E.attempt(g,"john",true),null);assert.equal(rolls,0);
g.clock.minutes=1320;visit("passy","npc");E.menu();assert.ok(opt("Reconstruir el altercado").disabled);assert.match(opt("Reconstruir el altercado").label,/zona de investigación/);
visit("passy");E.menu();click("Reconstruir el altercado");const old=opt("Contrastar la pista");assert.ok(old&&!old.disabled);visit("passy","exit");old.action();assert.equal(rolls,0);assert.equal(time,10);assert.equal(g.story.xp,4);
visit("passy");E.menu();click("Reconstruir el altercado");click("Contrastar la pista");assert.equal(rolls,1);assert.equal(g.elizabeth.evidence.length,0);assert.equal(g.story.xp,4);assert.equal(time,30);reload();assert.match(E.canAttempt(g,"john"),/esta noche/);
g.clock.night++;g.clock.minutes=1320;success=true;E.menu();click("Reconstruir el altercado");click("Contrastar la pista");assert.equal(rolls,2);assert.ok(g.elizabeth.evidence.includes("john"));assert.equal(g.story.xp,5);reload();assert.match(E.canAttempt(g,"john"),/contrastada/);
// An incapacitated PC can read but never roll/acquire evidence. Recovery, movement/retreat not intercepted.
g.mechanics.health=0;g.mechanics.damage={contundente:7,letal:0,agravado:0};visit("policia");
const before=JSON.stringify(g.elizabeth.evidence),xp=g.story.xp,n=rolls,priorTime=time;E.menu();assert.equal(dialog.choices.length,1);assert.match(dialog.body,/incapacitado/);E.investigate("police");assert.equal(dialog.choices.length,1);assert.equal(E.attempt(g,"police",true),null);assert.equal(g.story.xp,xp);assert.equal(rolls,n);assert.equal(time,priorTime);assert.equal(JSON.stringify(g.elizabeth.evidence),before);
g.activeQuest="archivos";assert.match(S.earlySourceReason(g,"policia"),/incapacitado/);assert.equal(S.recordEarlySource(g,"policia","direct",{success:true}),null);
assert.equal(S.resolve(g,"policia","formal",{success:true}),null);assert.equal(g.story.xp,xp);assert.equal(M.actionResult(g,M.actions.find(a=>a.skill==="Investigación"),{success:true}),null);
const code=read("vtm-game.js"),i=code.indexOf(" function questAction("),j=code.indexOf(" function enterDistrict(",i);assert.ok(j>i);
g.venue="saintdenis";g.activeQuest="encuentro";let notice="",called=0;
vm.runInNewContext(code.slice(i,j)+"\nquestAction(q,false)",{game:g,q:D.quests.find(q=>q.id==="encuentro"),notice:t=>notice=t,dicePool:()=>{called++;throw Error("must not roll");}});
assert.equal(called,0);assert.match(notice,/incapacitado/);assert.ok(!g.readyReport);
g.elizabeth.status="reported";g.elizabeth.hunters=true;visit("tuneles");H.menu();assert.equal(dialog.choices.length,1);assert.match(dialog.body,/incapacitado/);assert.equal(H.attempt(g,"refugio",{success:true}),null);assert.equal(rolls,n);assert.equal(time,priorTime);
// Actual retreat handler leaves the case at 0 Health, with no new clue or XP.
const extract=(a,b)=>code.slice(code.indexOf(" function "+a+"("),code.indexOf(" function "+b+"("));
g.scene="case-hideout";g.caseReturn={scene:"venue",venue:"bastilla",x:130,y:143};g.cityPos={x:46,y:267};
let retreatTime=0;
vm.runInNewContext(extract("leaveCaseInterior","caseAfterBattle")+"\nleaveCaseInterior()",{game:g,D,T:null,P:null,keys:new Set(),walkTarget:null,walkRoute:[],advanceClock:n=>retreatTime+=n,hud:()=>{},save:()=>{}});
assert.equal(g.scene,"venue");assert.equal(g.venue,"bastilla");assert.equal(g.mechanics.health,0);assert.equal(g.caseReturn,null);assert.equal(retreatTime,5);
g.scene="quarters";const night=g.clock.night;
vm.runInNewContext(extract("restUntilTomorrow","npcIsPresent")+"\nrestUntilTomorrow()",{game:g,ST:S,M,POL:{agenda:()=>[]},CITY:null,ECON:{nextNight:()=>0},processReactiveNight:()=>{},processContactNight:()=>{},processPoliticalNight:()=>{},log:()=>{},hud:()=>{},save:()=>{},notice:()=>{},askMenu:(title,body,choices)=>dialog={title,body,choices}});
click("Descansar y avanzar");assert.equal(g.clock.night,night+1);assert.equal(g.mechanics.health,1);reload();
visit("tuneles");H.menu();click("Examinar rastros");assert.equal(rolls,n+1);assert.ok(H.progress(g).found===1);reload();
g=fresh(true);g.mechanics.health=0;g.mechanics.damage={contundente:2,letal:5,agravado:0};g.scene="quarters";assert.equal(M.refugeRecoveryReason(g),null);assert.equal(M.refugeRecovery(g).healed,1);assert.equal(g.mechanics.health,1);assert.equal(g.mechanics.blood,4);reload();
console.log("OK: John Passy, horario/alcance, callbacks obsoletos, fallo→otra noche→éxito, XP único; Salud 0 consulta expedientes sin tirada, retiro/rest/reposición Vitae vigentes y reanudación tras guardar.");
