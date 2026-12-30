"use strict";
const fs=require("node:fs"),vm=require("node:vm"),path=require("node:path"),assert=require("node:assert/strict");
const root=path.resolve(__dirname,".."),window={},c=vm.createContext({window});
for(const f of ["vtm-data.js","vtm-content.js","vtm-mechanics.js","vtm-story.js","vtm-economy.js","vtm-main-learning.js"])vm.runInContext(fs.readFileSync(path.join(root,f),"utf8"),c,{filename:f});
const D=window.VTM_DATA,M=window.VTM_MECHANICS,ST=window.VTM_STORY,ECON=window.VTM_ECONOMY,ML=window.VTM_MAIN_LEARNING;
let game,dialog,saves=0,rolls=0;
Object.assign(c,{D,M,ST,ECON,SU:{training(){}},VITAE:null,visualTime:0,embraceFxUntil:0,askMenu:(title,body,options)=>dialog={title,body,options},notice(){},log(s){game.history.push(s);},hud(){},save(){saves++;},addAppreciation(n){game.appreciation=Math.max(0,Math.min(100,game.appreciation+n));saves++;},dicePool(){rolls++;return{success:true,dice:[10],net:1};},advanceClock(n){game.clock.minutes+=n;saves++;},diceProfile(){return{count:6};},favorDescription(){return "Referencia.";},exposure(n){game.exposure=(game.exposure||0)+n;},disciplineCeremony(){},domitorObjective(){return "Consultá la fuente.";},questObj:id=>D.quests.find(q=>q.id===id)});
const src=fs.readFileSync(path.join(root,"vtm-game.js"),"utf8");
function part(n){const a=src.indexOf(" function "+n+"("),b=src.indexOf("\n function ",a+10);assert(a>=0&&b>a,n);return src.slice(a,b);}
const names=["speak","requestQuest","reportQuest","endQuest","offerEmbrace","mentorBondMenu",...["domitorServiceReason","domitorServiceContext","domitorServiceOption"].filter(n=>src.includes(" function "+n+"("))];
vm.runInContext(names.map(part).join("\n"),c,{filename:"exact core Domitor interaction"});
const q=D.quests.find(x=>x.id==="archivos"),approach=window.VTM_CONTENT.investigation.approaches.persuade;assert(q&&approach);
function fixture({health=7,scene="house",x=240,y=155,mode="request",appreciation=mode==="embrace"?100:30}={}){
 game={version:1,character:{name:"QA",clan:"Toreador",disciplines:{},backgrounds:{Recursos:0},attr:{Carisma:3,Manipulación:3},skills:{Etiqueta:3,Subterfugio:3},virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:7,willpower:5},clock:{night:2,minutes:1250},scene,x,y,hasSpoken:true,embraced:false,appreciation,mechanics:{health,blood:0,will:5,lastNight:2},questIndex:0,activeQuest:mode==="report"?q.id:null,readyReport:mode==="report"?{id:q.id,success:true,praise:34,detail:"QA completado",dice:[10],net:1,skill:approach.skill,attribute:approach.attr,difficulty:approach.difficulty}:null,arc:{clues:[],outcome:mode==="report"?{approach:"persuade",success:true,dice:[10]}:null},access:{},factions:{},history:[],flags:{},story:{xp:3,totalXp:3}};
 M.init(game);ECON.init(game);ML.init(game);c.game=game;saves=rolls=0;dialog=null;return game;
}
const snapshot=()=>JSON.stringify({game,saves,rolls}),reject=fn=>{const before=snapshot();fn?.();assert.equal(snapshot(),before,"A rejected Domitor action must not mutate any state, roll or save");};
function choose(txt){return dialog?.options?.find(o=>o.label.includes(txt));}
const definitions=[
 ["request","requestQuest","Aceptar con respeto","Solicitar un nuevo encargo"],
 ["report","reportQuest","Informar con honestidad","Informar del encargo concluido"],
 ["report","reportQuest","Disimular las dificultades","Informar del encargo concluido"],
 ["embrace","offerEmbrace","Acepto el Abrazo","Solicitar el Abrazo"],
 ["embrace","offerEmbrace","Rechazo por ahora","Solicitar el Abrazo"]
];
for(const [mode,entry,label,outer] of definitions){
 for(const opts of [{scene:"study"},{y:260},{health:0}]){
  fixture({mode,...opts});reject(()=>c[entry]());reject(choose(label)?.action);
  fixture({mode,...opts});c.speak();const op=choose(outer);if(op){assert(op.disabled,"invalid context is visibly unavailable");reject(op.action);}
 }
 for(const change of [()=>game.clock.minutes++,()=>game.clock.night++,()=>game.x++,()=>game.y=260,()=>game.scene="study",()=>game.mechanics.health=0,()=>game.combat={active:{}},()=>fixture({mode}),()=>c[entry]()] ){
  fixture({mode});c[entry]();const op=choose(label);assert(op&&!op.disabled);change();reject(op.action);
 }
 fixture({mode});c.speak();const op=choose(outer);assert(op&&!op.disabled);game.clock.minutes++;reject(op.action);
}
fixture();c.requestQuest();const accepted=choose("Aceptar con respeto");accepted.action();assert.equal(game.activeQuest,q.id);assert.equal(game.appreciation,32);reject(accepted.action);
fixture({mode:"report"});const cash=game.economy.cash,xp=game.story.xp;c.reportQuest();const honor=choose("Informar con honestidad");honor.action();assert.equal(game.activeQuest,null);assert.equal(game.readyReport,null);assert.equal(game.questIndex,1);assert.equal(game.appreciation,64);assert.equal(game.economy.cash,cash+30);assert.equal(game.story.xp,xp+2);reject(honor.action);
fixture({mode:"report"});c.reportQuest();const conceal=choose("Disimular las dificultades");conceal.action();assert.equal(rolls,1);assert.equal(game.questIndex,1);reject(conceal.action);
fixture({mode:"embrace"});c.offerEmbrace();const decline=choose("Rechazo por ahora");decline.action();assert.equal(game.embraced,false);assert.equal(game.mechanics.blood,0);reject(decline.action);
c.offerEmbrace();const accept=choose("Acepto el Abrazo");accept.action();assert.equal(game.embraced,true);assert.equal(game.mechanics.blood,10);assert(ST.initialDisciplinesPending(game));reject(accept.action);
fixture();c.speak();const greeting=choose("Saludar con el protocolo");greeting.action();assert.equal(game.appreciation,34);assert.equal(rolls,1);reject(greeting.action);
fixture();c.speak();choose("Preguntar por la corte").action();const lesson=choose("Comprendo las reglas");game.clock.minutes++;reject(lesson.action);c.speak();choose("Preguntar por la corte").action();const newLesson=choose("Comprendo las reglas");newLesson.action();assert.equal(game.appreciation,31);reject(newLesson.action);
fixture({health:0});game.hasSpoken=false;c.speak();assert(!game.hasSpoken);assert.equal(saves,0);
function mentor(){fixture();game.embraced=true;game.character.disciplines={Auspex:1,Celeridad:1,Presencia:1};game.initialDisciplines={status:"complete"};game.mechanics.blood=8;assert(ST.mentorStatus(game).available);}
mentor();c.speak();choose("Hablar de tu vínculo").action();const staleMentor=choose("compromiso voluntario");game.x++;reject(staleMentor.action);c.speak();choose("Hablar de tu vínculo").action();const freshMentor=choose("compromiso voluntario");freshMentor.action();assert.equal(game.story.mentorBond.stage,"second");assert.equal(game.clock.minutes,1262);reject(freshMentor.action);game.clock.night++;game.clock.minutes=1250;c.speak();choose("Retomar el compromiso").action();const review=choose("Repasar el protocolo");review.action();assert.equal(game.story.mentorBond.stage,"done");assert.equal(game.clock.minutes,1275);assert.equal(rolls,1);reject(review.action);
console.log("PASS C58A: core Domitor service physical, healthy and current; request/report/Abrazo choices, exact rewards, no stale/replayed mutation");
