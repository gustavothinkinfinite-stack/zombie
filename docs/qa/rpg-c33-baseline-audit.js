"use strict";
// Diagnostic for C33 baseline. NOT part of CI: observed FAIL conditions document current gaps.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const read=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8"),window={};
for(const f of ["vtm-data.js","vtm-content.js","vtm-arcs.js","vtm-save.js","vtm-mechanics.js","vtm-tactics.js","vtm-world-powers.js","vtm-elizabeth.js","vtm-hunters-case.js"])vm.runInNewContext(read(f),{window});
const D=window.VTM_DATA,M=window.VTM_MECHANICS,A=window.VTM_ARCS,T=window.VTM_TACTICS,W=window.VTM_WORLD_POWERS,E=window.VTM_ELIZABETH,H=window.VTM_HUNTERS_CASE,S=window.VTM_SAVE;
const fresh=(clan="Toreador",embraced=true)=>({version:1,embraced,character:{clan,name:"Auditoría",willpower:4,humanity:7,disciplines:{},attr:{Inteligencia:3,Manipulación:3,Carisma:3,Percepción:3,Destreza:3},skills:{Investigación:3,Etiqueta:3,Empatía:3,Subterfugio:3},backgrounds:{},virtues:{Conciencia:3,Autocontrol:3,Coraje:3}},clock:{night:1,minutes:1215},scene:"venue",venue:"passy",district:"passy",access:{},relations:{dupont:0},npcRelations:{},factions:{},mechanics:{blood:10,health:7,will:4},exposure:0,arc:{clues:[],findings:{},outcome:null},history:[]});
const storage=new Map(),shim={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},key="cronicas-paris-ghoul-v1";
function reload(g){assert.ok(S.save(shim,key,g,D.clans));const loaded=S.load(shim,key,D.clans).game;assert.equal(JSON.stringify(loaded),JSON.stringify(g));return loaded;}
let cases=0;const names=new Set();assert.equal(Object.keys(D.clans).length,7);
for(const [clan,p] of Object.entries(D.clans))for(const name of p.disciplines)for(let level=1;level<=5;level++){
 const g=fresh(clan);g.character.disciplines[name]=level;names.add(name);assert.equal(T.POWERS[name].length,5);
 const powers=T.catalog(g,name);assert.equal(powers.at(-1).level,level);assert.ok(W.RULES[name]);assert.ok(M.powers[name]);assert.equal(T.catalog({...g,embraced:false},name).length,0);assert.equal(T.catalog({...g,initialDisciplines:{status:"pending"}},name).length,0);
 reload(g);cases++;
}
assert.equal(names.size,11);assert.equal(cases,105);
console.log("PASS: 7 clanes, 21 pertenencias, 105 combinaciones de clan/rango; 11 registros W/M/T, 55 entradas T; ghoul y ceremonia pendientes no acceden; ida/vuelta V1 exacta.");
for(const [id,s] of Object.entries(A.schedules)){
 assert.ok(A.presence(id,{minutes:s.start*60}));assert.ok(!A.presence(id,{minutes:s.end*60}));assert.equal(A.waitPlan(id,{night:2,minutes:s.end*60}).night,3);assert.ok(A.waitPlan(id,{night:2,minutes:s.start*60}).present);
}
console.log("PASS: límites entrada/salida de los 8 horarios y retorno al próximo turno.");
let g=fresh("Brujah",false),dialog,elapsed=0,rolls=0;
const bridge={getGame:()=>g,ask:(title,body,choices)=>dialog={title,body,choices},advance:n=>elapsed+=n,log:()=>{},save:()=>{},refresh:()=>{},exposure:n=>g.exposure+=n,roll:()=>{rolls++;return{success:true,net:2,dice:[9,9]}},faction:()=>{}};
E.bind(bridge);H.bind(bridge);const click=p=>{const o=dialog.choices.find(x=>x.label.startsWith(p));assert.ok(o,p);assert.ok(!o.disabled,p);o.action();};
// GAP1: John is absent at 20:15 and player is outdoors, yet actual dossier UI executes.
g.scene="district";g.district="passy";g.venue=null;g.x=2;g.y=2;assert.equal(A.presence("john",g.clock),false);E.menu();click("Aceptar el encargo");g.clock.minutes=1215;E.menu();click("Reconstruir el altercado");click("Contrastar la pista");assert.equal(g.elizabeth.evidence.includes("john"),true);assert.equal(rolls,1);assert.equal(elapsed,30);g=reload(g);
console.log("GAP P1: diálogo John Winthrop 20:15, ausente hasta 22:00, a distancia de edificio en district; menú permite confirmar testimonio; 30 min (aceptación+prueba), persiste.");
// GAP2 and 3: actual normal quest handler lacks world time and physical consequences, even at health zero.
const code=read("vtm-game.js"),i=code.indexOf(" function questAction("),j=code.indexOf(" function enterDistrict(",i);assert.ok(j>i);
let context;
const executeQuest=(health,success,hard)=>{const owner=fresh("Brujah",false);owner.venue="saintdenis";owner.district="saintdenis";owner.activeQuest="encuentro";owner.mechanics.health=health;let time=0,risk=0,called=0,body="";
 context={game:owner,ST:{init:()=>({locations:{}})},dicePool:()=>{called++;return{success,dice:[success?9:1],net:success?1:0}},askMenu:(_title,b)=>body=b,log:()=>{},hud:()=>{},save:()=>{},advanceClock:n=>time+=n,exposure:n=>risk+=n};
 vm.runInNewContext(code.slice(i,j)+"\nquestAction(q,hard)",{...context,q:D.quests.find(x=>x.id==="encuentro"),hard});return{owner,time,risk,called,body};};
for(const hard of [false,true]){const r=executeQuest(7,false,hard);assert.equal(r.called,1);assert.equal(r.time,0);assert.equal(r.risk,0);assert.equal(r.owner.mechanics.health,7);assert.equal(r.owner.readyReport.success,false);assert.match(r.body,/testigos y consecuencias/);reload(r.owner);}
console.log("GAP P2: encuentro Saint-Denis, fracaso ordinario/discreto: texto afirma testigos y consecuencias; 0 min, 0 exposición, Salud intacta, solo informe/aprecio futuro.");
const incap=executeQuest(0,true,false);assert.equal(incap.owner.readyReport.success,true);assert.equal(incap.called,1);assert.equal(incap.owner.mechanics.health,0);
g=fresh("Brujah",false);g.mechanics.health=0;g.elizabeth={status:"active"};g.venue="policia";elapsed=0;E.menu();click("Contrastar el informe");click("Contrastar la pista");assert.equal(g.elizabeth.evidence.includes("police"),true);assert.equal(elapsed,20);reload(g);
console.log("GAP P3: Salud 0 no impide completar encargo ni prueba Elizabeth; el estado incapacitado incluso puede ganar evidencia. Sus disciplinas/caza sí están bloqueadas.");
// GAP4: high-level target-dependent powers activate with no NPC, entity or resistance.
g=fresh("Toreador");g.scene="quarters";g.venue=null;g.character.disciplines={Presencia:4};assert.ok(T.catalog(g,"Presencia").find(x=>x.level===4).available);const result=T.cast(g,"Presencia",3,()=>.9);assert.ok(result.changed.influencia);assert.equal(result.opposed,null);assert.equal(g.mechanics.blood,8);assert.equal(g.mechanics.tokens.influencia,2);reload(g);
console.log("GAP P4: Invocación (Presencia 4), habitaciones privadas, sin objetivo; cobra 2 Vitae, da +2 influencia, no llama a nadie ni desbloquea conversación.");
// GAP5: ten required clues + three conclusions; two alternate arcs provide same state and access, risk only.
function hunterArc(choices){let g=fresh("Gangrel");g.elizabeth={status:"reported",hunters:true};const good={success:true,net:2,dice:[9,9]},out=[];
 for(const d of H.scenes){g.scene="venue";g.venue=d.place;assert.ok(H.attempt(g,d.id,good));}
 out.push(H.compare(g,choices[0]));assert.ok(out[0]);for(const d of H.checks){g.venue=d.place;assert.ok(H.correlate(g,d.id,good));}
 out.push(H.concludeCorrelations(g,choices[1]));assert.ok(out[1]);g.venue="tuneles";g.clock.night++;g=reload(g);
 for(const d of H.leads){g.venue=d.place;assert.ok(H.operationalAttempt(g,d.id,good));}
 out.push(H.concludeOperational(g,choices[2]));assert.ok(out[2]);g=reload(g);
 return{g,exposure:out.reduce((n,x)=>n+x.exposure,0),p:H.progress(g),objective:H.nextObjective(g)};}
const quiet=hunterArc(["archive","protect","secure"]),loud=hunterArc(["warn","shadow","alert"]);
assert.equal(quiet.exposure,0);assert.equal(loud.exposure,12);for(const k of ["found","crosschecked","operationalFound","operationalOpen"])assert.equal(quiet.p[k],loud.p[k]);assert.equal(quiet.objective,loud.objective);assert.equal(quiet.g.mechanics.blood,loud.g.mechanics.blood);assert.equal(quiet.g.mechanics.will,loud.g.mechanics.will);assert.equal(quiet.g.mechanics.health,loud.g.mechanics.health);
console.log("GAP P5: Caso03 3+4+3 fuentes y 3 decisiones completadas, rutas A/B guardadas; mismas fuentes/siguiente objetivo, exposición adicional ruta B +12, no contrapartida intrínseca en este módulo; revisar consumidores externos.");
