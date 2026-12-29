"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const window={};for(const f of ["vtm-data.js","vtm-save.js","vtm-mechanics.js","vtm-story.js","vtm-equipment.js","vtm-tactics.js","vtm-elizabeth.js"])vm.runInNewContext(fs.readFileSync(path.join(__dirname,"..",f),"utf8"),{window});
const D=window.VTM_DATA,S=window.VTM_SAVE,M=window.VTM_MECHANICS,ST=window.VTM_STORY,T=window.VTM_TACTICS,E=window.VTM_ELIZABETH;
const storage=new Map(),shim={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},key="cronicas-paris-ghoul-v1";
let g;
function start(clan,disciplines,embraced=true){g={version:1,embraced,scene:"house",x:240,y:155,hasSpoken:true,clock:{night:1,minutes:1230},character:{clan,backgrounds:{Recursos:2},willpower:5,humanity:7,virtues:{Autocontrol:3,Coraje:3},attr:{Destreza:3,Astucia:3,Fuerza:3,Resistencia:3},skills:{Pelea:3,Atletismo:3},disciplines},initialDisciplines:{status:embraced?"complete":null},mechanics:{blood:7,health:7,will:5},factions:{camarilla:0,brujah:0},access:{elysee:true},exposure:20,story:{xp:25,totalXp:30}};M.init(g);ST.init(g);}
function save(){assert.ok(S.save(shim,key,g,D.clans));g=S.load(shim,key,D.clans).game;}
function night(){g.clock.night++;g.clock.minutes=1230;M.nextNight(g);save();}
start("Toreador",{Auspex:1,Presencia:1,Celeridad:1});g.scene="paris";assert.match(ST.disciplineTrainingReason(g,"Auspex"),/residencia/);g.scene="house";
const before=g.story.xp,total=g.story.totalXp,blood=g.mechanics.blood;
assert.equal(ST.startDisciplineTraining(g,"Auspex").cost,5);assert.equal(g.story.xp,before-5);assert.equal(g.mechanics.blood,blood-1);assert.equal(g.character.disciplines.Auspex,1);assert.equal(ST.startDisciplineTraining(g,"Presencia"),null);assert.equal(ST.finishDisciplineTraining(g),null);assert.equal(ST.improve(g,"Disciplina","Auspex"),null);
save();night();g.scene="street";assert.equal(ST.finishDisciplineTraining(g),null);g.scene="quarters";assert.ok(ST.finishDisciplineTraining(g));assert.equal(g.character.disciplines.Auspex,2);assert.equal(g.story.xp,before-5);assert.equal(g.story.totalXp,total);assert.equal(ST.finishDisciplineTraining(g),null);
g.scene="venue";g.venue="bastilla";g.elizabeth={status:"active",evidence:["john","apartment","mathieu","garage"]};assert.ok(E.confrontationPaths(g).some(x=>x.id==="aura"));
start("Brujah",{Celeridad:1,Potencia:1,Presencia:1});const celerity=ST.scenes.saintdenis.paths.find(p=>p.id==="celerity");assert.ok(celerity);assert.match(ST.qualifications(g,celerity),/Requiere Celeridad/);assert.ok(ST.startDisciplineTraining(g,"Celeridad"));assert.ok(ST.cancelDisciplineTraining(g));assert.equal(g.story.xp,25);assert.equal(g.mechanics.blood,6);assert.equal(ST.cancelDisciplineTraining(g),null);assert.equal(ST.startDisciplineTraining(g,"Celeridad"),null);night();g.scene="house";assert.ok(ST.startDisciplineTraining(g,"Celeridad"));night();g.scene="study";assert.ok(ST.finishDisciplineTraining(g));assert.equal(g.character.disciplines.Celeridad,2);assert.equal(ST.qualifications(g,celerity),null);assert.equal(g.story.xp,20);
// Known legacy out-of-clan remains trainable in refuge; acquisition of a new off-clan power is not.
start("Gangrel",{Animalismo:1,Fortaleza:1,Protean:1,Auspex:1});g.scene="quarters";assert.equal(ST.disciplineTrainingReason(g,"Dominación"),"Disciplina no disponible o rango máximo.");assert.equal(ST.startDisciplineTraining(g,"Auspex").route,"practice");save();night();assert.ok(ST.finishDisciplineTraining(g));assert.equal(g.character.disciplines.Auspex,2);
start("Brujah",{},false);assert.match(ST.disciplineTrainingReason(g,"Celeridad"),/ghoul/);assert.equal(ST.startDisciplineTraining(g,"Celeridad"),null);assert.equal(ST.improve(g,"Atributo","Destreza").value,4);
start("Brujah",{Celeridad:1});g.initialDisciplines.status="pending";assert.match(ST.disciplineTrainingReason(g,"Celeridad"),/iniciales/);assert.equal(ST.startDisciplineTraining(g,"Celeridad"),null);
// Old saves retain ranks and XP; no automatic plan.
start("Toreador",{Auspex:3,Celeridad:2,Presencia:2});delete g.story.disciplineTraining;save();assert.equal(ST.trainingPlan(g),null);assert.equal(g.story.xp,25);assert.equal(g.character.disciplines.Auspex,3);
console.log("OK: ghoul y tres builds, aprendizaje adquirido y contextual, Vitae/PX, noche, cancelación, compatibilidad legado.");
