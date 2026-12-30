"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const window={};for(const f of ["vtm-urban-layout.js","vtm-data.js","vtm-content.js","vtm-npcs.js","vtm-arcs.js","vtm-save.js","vtm-mechanics.js","vtm-story.js","vtm-economy.js"])vm.runInNewContext(fs.readFileSync(path.join(__dirname,"..",f),"utf8"),{window});
const D=window.VTM_DATA,C=window.VTM_CONTENT,A=window.VTM_ARCS,ST=window.VTM_STORY,SAVER=window.VTM_SAVE,M=window.VTM_MECHANICS,ECON=window.VTM_ECONOMY;
const storage=new Map(),shim={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},key="cronicas-paris-ghoul-v1";
const ctx={D,C,A,ST,M,ECON,window, V:{normalize:v=>v||{}}, VITAE:null, CITY:null, POL:{agenda:()=>[]},N:window.VTM_NPCS,questObj:id=>D.quests.find(q=>q.id===id),groupsA:Object.keys(D.attributes),groupsH:Object.keys(D.abilities),PRIORITY_BUDGET_ATTR:[7,5,3],PRIORITY_BUDGET_SKILL:[13,9,5],sum:o=>Object.values(o).reduce((a,b)=>a+b,0),clamp:(x,a,b)=>Math.max(a,Math.min(b,x)), Math:Object.create(Math),creator:null,game:null,notice:()=>{},hud:()=>{},confirmNewStory:()=>true,processReactiveNight:()=>{},processContactNight:()=>{},processPoliticalNight:()=>{},disciplineCeremony:()=>{},offerEmbrace:()=>{},npcIsPresent:id=>A.presence(id,ctx.game.clock),waitForNPC:()=>{const p=A.waitPlan("dupont",ctx.game.clock);ctx.game.clock.night=p.night;ctx.game.clock.minutes=p.target;},askMenu:(title,body,options)=>ctx.dialog={title,body,options},log:t=>ctx.game.history.unshift(t),addAppreciation:n=>ctx.game.appreciation=Math.max(0,Math.min(100,ctx.game.appreciation+n)),enterGame:()=>{ST.migrateProgress(ctx.game,D,C);M.init(ctx.game);ECON.init(ctx.game);ctx.save();},save:()=>SAVER.save(shim,key,ctx.game,D.clans),exposure:n=>ctx.game.exposure=Math.max(0,Math.min(100,ctx.game.exposure+n))};
ctx.Math.random=()=>.99;vm.createContext(ctx);
const source=fs.readFileSync(path.join(__dirname,"..","vtm-game.js"),"utf8");
const blocks=[[" function freshDraft"," function show"],[" function buildCharacter"," function save"],[" function startStory"," function formatClock"],[" function domitorServiceReason"," function mentorBondMenu"],[" function requestQuest"," // Panel de acciones"],[" function diceProfile"," function questAction"],[" function rememberClue"," function enterCaseInterior"],[" function reportQuest"," function offerEmbrace"],[" function domitorObjective"," function hud"],[" function advanceClock"," function npcIsPresent"]];
const code=blocks.map(([a,b])=>{const i=source.indexOf(a),j=source.indexOf(b,i+1);assert.ok(i>=0&&j>i,a);return source.slice(i,j);}).join("\n");
vm.runInContext(code,ctx);
function choose(prefix){const o=ctx.dialog.options.find(x=>x.label.startsWith(prefix));assert.ok(o,prefix+" missing "+ctx.dialog.options.map(x=>x.label));assert.ok(!o.disabled);o.action();}
function visit(id){ctx.game.scene="venue";ctx.game.venue=id;ctx.game.district=id;const role=id==="hemeroteca"?"npc":"workfield",anchor=window.VTM_URBAN_LAYOUT?.rooms?.["venue:"+id]?.anchors?.[role]||(role==="npc"?{x:240,y:104}:{x:130,y:143});ctx.game.x=anchor.x;ctx.game.y=anchor.y;assert.equal(window.VTM_NPCS.nearby(ctx.game)?.role,role);}
function reload(){ctx.save();ctx.game=SAVER.load(shim,key,D.clans).game;ST.migrateProgress(ctx.game,D,C);}
function night(){ctx.game.scene="quarters";ctx.restUntilTomorrow();choose("Descansar y avanzar");reload();}
function build(clan,mental){
 const c=ctx.freshDraft();ctx.creator=c;c.name="Ensayo "+clan;c.clan=clan;
 if(mental)c.attrRanks={"Físicos":2,"Sociales":1,"Mentales":0};
 for(const [group,keys] of Object.entries(D.attributes)){const delta=[7,5,3][c.attrRanks[group]],vals=delta===7?[3,4,3]:delta===5?[3,3,2]:[2,3,1];keys.forEach((k,i)=>c.attr[k]=vals[i]);}
 for(const [group,keys] of Object.entries(D.abilities)){let left=[13,9,5][c.skillRanks[group]];for(const k of keys){const x=Math.min(3,left);c.skills[k]=x;left-=x;}}
 c.backgrounds.Contactos=2;c.backgrounds.Recursos=3;c.free.backgrounds.Aliados=2;c.free.backgrounds.Fama=3;
 Object.keys(c.skills).slice(0,5).forEach(k=>c.free.skills[k]=1);
 c.virtues.Conciencia=3;c.virtues.Autocontrol=4;c.virtues.Coraje=3;
 assert.equal(ctx.validation(5),"");ctx.startStory();assert.equal(ctx.game.embraced,false);assert.equal(ctx.game.clock.night,1);assert.match(ctx.domitorObjective(),/Domitor/);
 ctx.game.hasSpoken=true;ctx.game.x=240;ctx.game.y=155;ctx.requestQuest();choose("Aceptar con respeto");assert.equal(ctx.game.activeQuest,"archivos");
}
for(const [clan,mental] of [["Toreador",true],["Brujah",false]]){
 build(clan,mental);
 // Night one, fail one source; retain partial and 12 min, not retry same night.
 visit("policia");ctx.Math.random=()=>0;let time=ctx.game.clock.minutes;
 ctx.researchLead(D.locations.find(x=>x.id==="policia"));assert.match(ctx.dialog.options[0].label,/dados.*%/);choose("Examinar la fuente");
 assert.equal(ctx.game.arc.clues.length,1);assert.equal(ctx.game.arc.findings.policia.quality,"partial");assert.equal(ctx.game.clock.minutes,time+12);assert.equal(ctx.game.exposure,9);
 ctx.researchLead(D.locations.find(x=>x.id==="policia"));assert.match(ctx.dialog.body,/esta noche/);reload();
 visit("stjuly");ctx.Math.random=()=>.99;ctx.researchLead(D.locations.find(x=>x.id==="stjuly"));choose("Consultar tus Contactos");assert.equal(ctx.game.arc.clues.length,2);assert.equal(ctx.game.arc.findings.stjuly.quality,"verified");
 // Out-of-hours Dupont gives clear appointment rather than bypass.
 visit("hemeroteca");ctx.game.clock.minutes=180;ctx.confrontDupont();assert.match(ctx.dialog.title,/no está presente/);assert.ok(ctx.dialog.options.some(o=>o.label==="Esperar al periodista"));assert.equal(ctx.game.arc.outcome,null);
 night();assert.equal(ctx.game.clock.night,2);visit("policia");assert.ok(ST.earlyObjectives(ctx.game).recheck.includes("policia"));ctx.researchLead(D.locations.find(x=>x.id==="policia"));choose("Volver a contrastar");assert.equal(ctx.game.arc.clues.length,2);assert.equal(ctx.game.arc.findings.policia.quality,"verified");assert.equal(ST.earlyObjectives(ctx.game).verified,2);reload();
 visit("hemeroteca");ctx.confrontDupont();assert.match(ctx.dialog.body,/2 verificadas/);assert.match(ctx.dialog.options[0].label,/dif. 6/);choose("Negociar con Pierre Dupont");assert.ok(ctx.game.readyReport.success);assert.equal(ctx.game.arc.outcome.approach,"persuade");assert.equal(ST.earlyObjectives(ctx.game),null);reload();
 ctx.game.scene="house";ctx.game.x=240;ctx.game.y=155;ctx.reportQuest();choose("Informar con honestidad");assert.equal(ctx.game.questIndex,1);assert.equal(ctx.game.activeQuest,null);assert.equal(ctx.game.story.lastMentorReport.choice,"honest");night();assert.equal(ctx.game.clock.night,3);assert.equal(ctx.game.embraced,false);assert.equal(ST.earlyObjectives(ctx.game),null);ctx.game.scene="house";ctx.game.x=240;ctx.game.y=155;ctx.requestQuest();choose("Aceptar con respeto");assert.notEqual(ctx.game.activeQuest,"archivos");
}
console.log("OK: creación real dos clanes, tres noches, dos rutas de investigación, fallo parcial, recontraste sin duplicación, horario, informe y siguiente encargo.");