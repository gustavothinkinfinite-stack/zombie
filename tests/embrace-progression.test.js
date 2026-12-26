"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const window={};for(const f of ["vtm-data.js","vtm-story.js","vtm-save.js","vtm-vitae.js"])vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"..",f),"utf8"),{window});
const S=window.VTM_STORY,V=window.VTM_VITAE,Save=window.VTM_SAVE,D=window.VTM_DATA;
function sample(clan){return {version:1,embraced:true,character:{name:"Ensayo",clan,willpower:5,disciplineSpent:0,disciplines:{},humanity:7,attr:{Destreza:3},skills:{},virtues:{Conciencia:3}},clock:{night:4,minutes:1215},story:{xp:50},mechanics:{blood:10,will:5}}}
for(const [clan,info]of Object.entries(D.clans)){
 const g=sample(clan),[first,second,third]=info.disciplines,off=Object.values(D.clans).flatMap(x=>x.disciplines).find(x=>!info.disciplines.includes(x));
 assert.equal(S.initialDisciplinesPending(g),true);assert.equal(S.beginInitialDisciplines(g),true);assert.equal(S.editInitialDiscipline(g,off),false);
 assert.ok(S.editInitialDiscipline(g,first));assert.ok(S.editInitialDiscipline(g,second));assert.equal(S.commitInitialDisciplines(g),false);
 assert.equal(Object.keys(g.character.disciplines).length,0,"Draft must not grant abilities early");
 const previousXp=g.story.xp;assert.equal(S.improve(g,"Disciplina",first),null);assert.equal(g.story.xp,previousXp);
 assert.ok(S.editInitialDiscipline(g,second,-1));assert.ok(S.editInitialDiscipline(g,third));assert.ok(S.editInitialDiscipline(g,first));
 assert.equal(S.editInitialDiscipline(g,first),false);
 const store=new Map(),local={getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},key="cronicas-paris-ghoul-v1";
 assert.ok(Save.save(local,key,g,D.clans));const loaded=Save.load(local,key,D.clans).game;
 assert.equal(S.initialDisciplinesPending(loaded),true);assert.ok(S.commitInitialDisciplines(loaded));
 assert.equal(S.initialDisciplinesPending(loaded),false);assert.equal(Object.values(loaded.character.disciplines).reduce((a,b)=>a+b,0),3);
 assert.equal(S.commitInitialDisciplines(loaded),false);assert.equal(S.resetInitialDisciplines(loaded),false);assert.equal(S.beginInitialDisciplines(loaded),false);
 assert.equal(S.xpPrice(loaded.character,"Disciplina",off,true),null);assert.equal(S.improve(loaded,"Disciplina",off),null);assert.ok(S.improve(loaded,"Disciplina",second));
 assert.equal(loaded.character.disciplines[second],1);
 const ghoul=sample(clan);ghoul.embraced=false;assert.equal(S.initialDisciplinesPending(ghoul),false);assert.equal(S.beginInitialDisciplines(ghoul),false);assert.equal(S.xpPrice(ghoul.character,"Disciplina",first,false),null);
 V.init(loaded);loaded.clock.night++;V.nightly(loaded);assert.equal(loaded.mechanics.blood,9);V.nightly(loaded);assert.equal(loaded.mechanics.blood,9);
}
const legacy=sample("Toreador");legacy.character.disciplines={Auspex:1,Celeridad:1};
assert.equal(S.initialDisciplinesPending(legacy),true);assert.equal(S.disciplineDraft(legacy).draft.Auspex,1);
assert.equal(S.disciplineDraft(legacy).draft.Celeridad,1);assert.ok(S.editInitialDiscipline(legacy,"Presencia"));assert.ok(S.commitInitialDisciplines(legacy));
const complete=sample("Toreador");complete.character.disciplines={Auspex:3};assert.equal(S.initialDisciplinesPending(complete),false);assert.equal(S.disciplineDraft(complete),null);
const source=fs.readFileSync(path.resolve(__dirname,"..","vtm-game.js"),"utf8"),start=source.indexOf(" function disciplineCeremony("),end=source.indexOf(" function interact(",start);
const ceremonySource=source.slice(start,end);const actor=sample("Nosferatu");let dialog,saves=0;
S.beginInitialDisciplines(actor);
const ceremony=vm.runInNewContext(ceremonySource+"\n(disciplineCeremony)",{game:actor,ST:S,VITAE:V,TACT:{POWERS:{}},askMenu:(title,body,options)=>dialog={title,body,options},save:()=>saves++,hud:()=>{},notice:()=>{},log:()=>{}});
ceremony();assert.match(dialog.body,/borrador/);
dialog.options.find(o=>o.label.startsWith("Añadir 1 · Animalismo")).action();assert.equal(Object.keys(actor.character.disciplines).length,0);
dialog.options.find(o=>o.label.startsWith("Añadir 1 · Ofuscación")).action();
dialog.options.find(o=>o.label.startsWith("Añadir 1 · Potencia")).action();
const finish=dialog.options.find(o=>o.label.startsWith("Confirmar Disciplinas"));assert.equal(finish.disabled,false);finish.action();finish.action();
assert.equal(Object.values(actor.character.disciplines).reduce((a,b)=>a+b,0),3);assert.equal(saves,4);assert.equal(S.initialDisciplinesPending(actor),false);
console.log("OK: 7 clanes, elección ghoul/Abrazo, borrador persistente, exactos 3 círculos, no reembolso/repetición, aprendizaje limitado, noche Vitae idempotente.");
