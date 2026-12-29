"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),window={};
const ctx=vm.createContext({window});
for(const f of ["vtm-data.js","vtm-mechanics.js","vtm-story.js","vtm-story-ui.js","vtm-save.js"])vm.runInContext(fs.readFileSync(f,"utf8"),ctx);
const ST=window.VTM_STORY,SU=window.VTM_STORY_UI,M=window.VTM_MECHANICS,D=window.VTM_DATA,SAVE=window.VTM_SAVE;
let g,menu,elapsed=0,saved=0;
SU.bind({getGame:()=>g,ask:(title,text,options)=>menu={title,text,options},advance:n=>{elapsed+=n;g.clock.minutes+=n},save:()=>saved++,log:()=>{},refresh:()=>{}});
function fresh(clan="Toreador",embraced=true){
 g={version:1,scene:"house",x:240,y:232,hasSpoken:true,embraced,clock:{night:2,minutes:1260},character:{name:"QA",clan,disciplines:{Auspex:1,Presencia:1,Celeridad:1},attr:{Destreza:3},skills:{Alerta:2},backgrounds:{},virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:7,willpower:5},initialDisciplines:{status:embraced?"complete":null},mechanics:{blood:6,will:5,health:7},story:{xp:25,totalXp:30},localClues:[]};
 M.init(g);ST.init(g);
}
const opt=(str)=>menu.options.find(x=>x.label.includes(str));
function category(){SU.training();opt("Mejorar Disciplina").action()}
function confirmation(){category();opt("Auspex 1 → 2").action();return opt("Comenzar sesión")}
fresh();category();
assert.equal(opt("Auspex 1 → 2").disabled,true,"remote mentored training must not be available from the exit");
assert.match(opt("Auspex 1 → 2").label,/Acercate/);
let snapshot=JSON.stringify(g);assert.equal(ST.startDisciplineTraining(g,"Auspex"),null);assert.equal(JSON.stringify(g),snapshot);
opt("Auspex 1 → 2").action();assert.equal(JSON.stringify(g),snapshot);

g.x=240;g.y=155;let confirm=confirmation();assert(confirm);assert.match(menu.text,/25 minutos/);
g.y=232;snapshot=JSON.stringify(g);confirm.action();assert.equal(JSON.stringify(g),snapshot);assert.equal(elapsed,0);assert.equal(saved,0);
g.y=155;confirm=confirmation();g.clock.minutes++;snapshot=JSON.stringify(g);confirm.action();assert.equal(JSON.stringify(g),snapshot);assert.equal(elapsed,0);
g.story.mentorBond={clan:"Toreador",stage:"done",trust:2,guidance:true};g.y=160;category();assert.equal(opt("Auspex 1 → 2").disabled,true,"same strict 62-unit radius as physical interaction");
g.y=159;confirm=confirmation();assert.match(menu.text,/20 minutos/);confirm.action();
assert.equal(elapsed,20);assert.equal(saved,1);assert.equal(g.story.xp,20);assert.equal(g.mechanics.blood,5);assert.equal(g.character.disciplines.Auspex,1);assert.equal(g.story.mentorBond.guidance,false);assert.equal(ST.trainingPlan(g).route,"domitor");
assert.equal(opt("Consolidar el círculo").disabled,true);
const old=JSON.stringify(g),db={getItem:k=>db[k]||null,setItem:(k,v)=>db[k]=v};assert.ok(SAVE.save(db,"qa",g,D.clans));g=SAVE.load(db,"qa",D.clans).game;assert.equal(ST.trainingPlan(g).name,"Auspex");
g.clock.night++;g.scene="quarters";SU.disciplineProgress();opt("Consolidar el círculo").action();assert.equal(g.character.disciplines.Auspex,2);assert.equal(g.story.xp,20);assert.equal(elapsed,35);

fresh("Gangrel");g.scene="study";assert.equal(ST.startDisciplineTraining(g,"Auspex").route,"practice","already known legacy non-clan power remains available from safe refuge");
fresh("Toreador",false);SU.training();assert(!opt("Mejorar Disciplina"));assert.equal(ST.startDisciplineTraining(g,"Auspex"),null);assert.equal(ST.improve(g,"Atributo","Destreza").value,4);
fresh();g.scene="house";g.y=155;g.hasSpoken=false;assert.equal(ST.startDisciplineTraining(g,"Auspex"),null);
console.log("C44A real Story/UI: mentored exit rejection, actual radius, stale location/time, guidance, exact spend, reload/consolidation, legacy and Ghoul PASS");
