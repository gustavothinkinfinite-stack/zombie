"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const read=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8"),window={};
for(const f of ["vtm-data.js","vtm-content.js","vtm-mechanics.js","vtm-story.js","vtm-elizabeth.js"])vm.runInNewContext(read(f),{window});
const D=window.VTM_DATA,C=window.VTM_CONTENT,M=window.VTM_MECHANICS,E=window.VTM_ELIZABETH;
const source=read("vtm-game.js");
const section=(a,b)=>{const i=source.indexOf(" function "+a+"("),j=source.indexOf(" function "+b+"(",i+1);assert.ok(i>=0&&j>i);return source.slice(i,j);};
const textSets={};
let game,dialog,ok=true;
const ctx={D,C,ST:window.VTM_STORY,SU:{},mentorBondMenu:()=>{},offerEmbrace:()=>{},reportQuest:()=>{},requestQuest:()=>{},questObj:id=>D.quests.find(x=>x.id===id),log:()=>{},save:()=>{},addAppreciation:n=>game.appreciation+=n,askMenu:(title,body,choices)=>dialog={title,body,choices},dicePool:(a,s,d)=>{assert.equal(d,6);return{success:ok,dice:[ok?9:1],net:ok?1:0};}};
vm.createContext(ctx);vm.runInContext(section("speak","mentorBondMenu"),ctx);
const choose=prefix=>{const o=dialog.choices.find(x=>x.label.startsWith(prefix));assert.ok(o,prefix);assert.ok(!o.disabled);o.action();};
const clean=s=>{assert.equal(typeof s,"string");assert.ok(s.trim());assert.ok(!s.includes("\\n"));assert.doesNotMatch(s,/identidad secreta|verdad oculta|variable|fixture|motor de/i);};
for(const [clan,data] of Object.entries(D.clans)){
 game={character:{clan,name:"Ensayo"},clock:{night:1,minutes:1250},scene:"house",x:240,y:155,mechanics:{health:7},flags:{},appreciation:20,exposure:0,embraced:false};ctx.game=game;
 vm.runInContext("speak()",ctx);assert.equal(dialog.title,data.master);assert.equal(dialog.body,data.opening);clean(dialog.body);assert.equal(game.hasSpoken,true);
 const labels=dialog.choices.map(x=>x.label).join("|");assert.match(labels,/Solicitar un nuevo encargo/);assert.match(labels,/Saludar con el protocolo/);
 choose("Preguntar por la corte");clean(dialog.body);for(const name of ["Pierre Duvalier","Lord Thomas Wyndham","Etienne Moreau"])assert.ok(dialog.body.includes(name));
 choose("Comprendo");assert.equal(game.appreciation,21);vm.runInContext("speak()",ctx);choose("Preguntar por la corte");choose("Comprendo");assert.equal(game.appreciation,21);
 vm.runInContext("speak()",ctx);ok=true;choose("Saludar");assert.equal(game.appreciation,25);assert.equal(dialog.body,D.domitorDialogue[clan].greet);clean(dialog.body);
 game.flags.formalGreeting=false;vm.runInContext("speak()",ctx);ok=false;choose("Saludar");assert.equal(game.appreciation,23);assert.equal(dialog.body,D.domitorDialogue[clan].falter);clean(dialog.body);
 vm.runInContext("speak()",ctx);choose("Responder de forma");assert.equal(game.appreciation,19);assert.equal(dialog.body,D.domitorDialogue[clan].defy);
 for(const [key,value] of Object.entries({opening:data.opening,...D.domitorDialogue[clan]})){clean(value);(textSets[key]||=(new Set())).add(value);}
}
for(const values of Object.values(textSets))assert.equal(values.size,7);
assert.deepEqual(JSON.parse(JSON.stringify(D.quests.map(q=>[q.id,q.place,q.attr,q.skill,q.difficulty,q.praise,q.penalty]))),[
 ["archivos","hemeroteca","Inteligencia","Investigación",6,29,15],["prensa","hemeroteca","Manipulación","Subterfugio",6,26,10],["club","stjuly","Carisma","Etiqueta",6,22,9],["audiencia","elysee","Astucia","Política",7,30,14],["pasadizos","tuneles","Percepción","Callejeo",6,26,11],["encuentro","saintdenis","Destreza","Pelea",6,32,16],["passy","passy","Destreza","Sigilo",6,28,12],["bastilla","bastilla","Percepción","Empatía",6,27,11]]);
assert.deepEqual(JSON.parse(JSON.stringify(Object.entries(C.investigation.approaches).map(([k,a])=>[k,a.attr,a.skill,a.difficulty]))),[["persuade","Carisma","Empatía",7],["steal","Destreza","Sigilo",7],["threaten","Manipulación","Intimidación",6]]);
assert.match(C.investigation.approaches.persuade.success,/Dupont/);assert.match(C.investigation.approaches.threaten.failure,/Mascarada/);
for(const a of Object.values(C.investigation.sources))for(const k of ["hint","success","failure"])clean(a[k]);
const expectations={prudent:[35,1,8,2,false],normal:[25,2,12,3,false],reckless:[15,5,16,3,true]};
for(const [key,a] of Object.entries(expectations)){
 const fixture=()=>({embraced:true,scene:"paris",clock:{night:1,minutes:1260},character:{clan:"Toreador",willpower:4,disciplines:{},backgrounds:{}},mechanics:{blood:2,health:7,will:3}});
 for(const success of [true,false]){
  const g=fixture(),r=M.huntResult(g,{success,net:3},key);assert.ok(r);assert.equal(r.minutes,a[0]);assert.equal(r.exposure,a[success?1:2]);assert.equal(r.moral,a[4]);assert.equal(g.mechanics.blood,success?2+a[3]:2);assert.equal(g.mechanics.will,success?3:2);assert.equal(M.huntResult(g,{success:true,net:3},key),null);clean(r.description);assert.ok(r.description.includes("\n\n"));
 }
}
game={character:{clan:"Brujah",willpower:4},clock:{night:1},scene:"venue",venue:"passy"};
let body,choices,minutes=0;
E.bind({getGame:()=>game,ask:(_t,b,o)=>{body=b;choices=o;},advance:n=>minutes+=n,refresh:()=>{},log:()=>{},save:()=>{}});E.menu();
const start=choices.find(x=>x.label==="Aceptar el encargo del Sheriff");assert.ok(start);start.action();assert.equal(game.elizabeth.status,"active");assert.equal(minutes,10);assert.match(body,/Elizabeth Parker/);assert.match(body,/No te autorizo a destruir a ningún Vástago/);clean(body);start.action();assert.equal(minutes,10);
assert.equal(E.canAttempt(game,"garage"),"Necesitás localizar primero una referencia al garaje.");assert.equal(E.attempt(game,"police",false).success,false);assert.equal(E.attempt(game,"police",true),null);game.clock.night++;assert.equal(E.attempt(game,"police",true).success,true);assert.equal(game.elizabeth.evidence[0],"police");
console.log("OK: siete voces diferenciadas con opciones y efectos idénticos; caza 3×2, intento único; pistas y transición al caso Elizabeth sin spoilers.");
