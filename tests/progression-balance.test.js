"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=path.join(__dirname,".."),read=f=>fs.readFileSync(path.join(root,f),"utf8"),source=read("vtm-game.js");
const window={};for(const f of ["vtm-mechanics.js","vtm-vitae.js","vtm-story.js","vtm-npcs.js"])vm.runInNewContext(read(f),{window});
const M=window.VTM_MECHANICS,VITAE=window.VTM_VITAE,ST=window.VTM_STORY;
const exact=M.huntForecast(1,7,3);assert.ok(Math.abs(exact.success-.4)<1e-10);assert.ok(Math.abs(exact.expectedBlood-.4)<1e-10);
assert.ok(Math.abs(M.huntForecast(2,7,3).expectedBlood-.72)<1e-10);
assert.ok(M.huntForecast(3,7,3).expectedBlood>1);assert.ok(M.huntForecast(3,7,2).expectedBlood<1);
for(let n=1;n<=10;n++){let a=M.huntForecast(n,7,3),b=M.huntForecast(n+1,7,3);assert.ok(b.success>a.success&&b.expectedBlood>a.expectedBlood);}
function section(begin,end){const a=source.indexOf(begin),b=source.indexOf(end,a+begin.length);assert.ok(a>=0&&b>a);return source.slice(a,b);}
const code=section(" function diceProfile(","\n function ")
 + "\n"+section(" function dicePool(","\n function ")
 + "\n"+section(" function traitsHunt(","\n function ");
const clans=["Brujah","Gangrel","Malkavian","Nosferatu","Toreador","Tremere","Ventrue"];
function fixture(clan,n=3){return {embraced:true,clock:{night:2,minutes:1215},scene:"venue",venue:"stjuly",character:{clan,attr:{Percepción:2,Inteligencia:2},skills:{Callejeo:n-2,Investigación:2},virtues:{Autocontrol:3,Conciencia:3,Coraje:3},willpower:4,humanity:6,backgrounds:{Recursos:1},disciplines:{}},factions:{},access:{},mechanics:{blood:0,health:7,will:3},vitae:{taste:"stjuly"}};}
let g=fixture("Ventrue");g.x=350;g.y=146;g.character.disciplines={Dominación:1,Fortaleza:1,Presencia:1};g.initialDisciplines={status:"complete"};M.init(g);VITAE.init(g);
let choices=[],output="",minutes=0,roll=null,exposure=0,illustration=null,huntRecords=0;
const ctx={game:g,M,VITAE,ST,window:{VTM_NOIR_SCENES:{present:key=>illustration=key}},COURT:{hunting:()=>null},CIV:{repressionStatus:()=>({extraMinutes:3}),recordHunt:()=>huntRecords++},Math:Object.create(Math),askMenu:(_t,b,o)=>{output=b;choices=o;},notice:()=>{},traitsMenu:()=>{},log:()=>{},exposure:n=>exposure+=n,advanceClock:n=>minutes+=n,hud:()=>{},save:()=>{},traitsResult:(_t,_r,d)=>roll=d};
window.VTM_CITY_CONSEQUENCES=ctx.CIV; // Shared pressure provider for the engine and extracted UI callback.
ctx.Math.random=()=>.91;
vm.runInNewContext(code+"\ntraitsHunt()",ctx);assert.match(output,/1 dados · probabilidad de éxito 40%/);const snapshot=JSON.stringify(g);
choices.find(x=>x.label.startsWith("Concentrarte")).action();assert.equal(JSON.stringify(g),snapshot);assert.match(output,/2 dados · probabilidad de éxito 56%/);
choices.find(x=>x.label.startsWith("Caza habitual")).action();assert.equal(g.mechanics.blood,2);assert.equal(g.mechanics.will,2);assert.equal(roll.count,2);assert.equal(minutes,28);assert.equal(huntRecords,1);assert.equal(illustration,"hunt_success");
vm.runInNewContext("traitsHunt()",ctx);assert.ok(!choices.some(x=>x.label.startsWith("Concentrarte")));assert.equal(g.mechanics.blood,2);
g.venue="passy";vm.runInNewContext("traitsHunt()",ctx);assert.ok(!choices.some(x=>x.label.startsWith("Concentrarte")));assert.match(output,/Ventrue/);assert.equal(M.huntResult(g,{success:true,net:3},"normal"),null);
g=fixture("Toreador");g.mechanics.damage={contundente:0,letal:0,agravado:0};const weapon=M.actions.find(a=>a.skill==="Pelea");M.actionResult(g,weapon,{success:false});assert.equal(g.mechanics.health,6);assert.equal(g.mechanics.damage.contundente,1);assert.equal(M.actionResult(g,weapon,{success:false}),null);
M.reward(g,"salud");assert.equal(g.mechanics.health,7);assert.equal(g.mechanics.damage.contundente,0);
// Todos los clanes comparten presupuesto inicial y curva de XP para poderes propios; fuera de clan no aparece de la nada.
for(const clan of clans){const game=fixture(clan);const own=ST.clanDisciplines?.[clan]||({Brujah:["Celeridad","Potencia","Presencia"],Gangrel:["Animalismo","Fortaleza","Protean"],Malkavian:["Auspex","Dementación","Ofuscación"],Nosferatu:["Animalismo","Ofuscación","Potencia"],Toreador:["Auspex","Celeridad","Presencia"],Tremere:["Auspex","Dominación","Taumaturgia"],Ventrue:["Dominación","Fortaleza","Presencia"]})[clan];
 for(const name of own){assert.equal(ST.xpPrice(game.character,"Disciplina",name,false),null);assert.equal(ST.xpPrice(game.character,"Disciplina",name,true),10);game.character.disciplines[name]=3;assert.equal(ST.xpPrice(game.character,"Disciplina",name,true),15);}
}
// Diferencias efectivas: el estrés de esta simulación no prueba todos los dominios.
const bruiser=fixture("Brujah"),ordinary=fixture("Toreador");bruiser.mechanics.blood=5;ordinary.mechanics.blood=5;
assert.equal(VITAE.frenzy(bruiser,"prueba",()=>.61).roll.difficulty,8);assert.equal(VITAE.frenzy(ordinary,"prueba",()=>.61).roll.difficulty,6);
const gangrel=fixture("Gangrel");VITAE.frenzy(gangrel,"prueba",()=>0);assert.equal(gangrel.vitae.marks,1);
assert.equal(VITAE.weakness(gangrel,"Carisma","Etiqueta").bonus,-3); // marca + frenesí
const nosferatu=fixture("Nosferatu");assert.equal(VITAE.weakness(nosferatu,"Apariencia","Etiqueta").bonus,-2);assert.equal(VITAE.weakness(nosferatu,"Destreza","Sigilo").bonus,1);
const malkavian=fixture("Malkavian");malkavian.vitae.strain=2;assert.equal(VITAE.weakness(malkavian,"Inteligencia","Investigación").bonus,-1);
const tremere=fixture("Tremere");tremere.venue="passy";assert.equal(VITAE.weakness(tremere,"Inteligencia","Ocultismo").bonus,1);
// Reproducible stress model, isolated from narrative and travel. One fixed opportunity nightly for all clans.
function simulate(clan,focus,seed){const game=fixture(clan,4);game.mechanics.blood=2;game.clock.night=1;M.init(game);VITAE.init(game);let zero=0,spent=0,turns=0,heat=0,r=seed>>>0;
 const rng=()=>{r=(Math.imul(1664525,r)+1013904223)>>>0;return r/4294967296;};
 for(let n=1;n<=20;n++){game.clock.night=n;M.nextNight(game);if(game.mechanics.blood===0)zero++;
  if(game.mechanics.blood>=10)continue;let extra=focus&&game.mechanics.blood<=2&&game.mechanics.will>0?1:0;if(extra){game.mechanics.will--;spent++;}
  if(game.mechanics.blood<=2)VITAE.frenzy(game,"hambre antes de cazar",rng);
  const base=Math.max(1,game.character.attr.Percepción+game.character.skills.Callejeo+M.modifiers(game,"Percepción","Callejeo").bonus+VITAE.weakness(game,"Percepción","Callejeo").bonus);
  const dice=Array.from({length:base+extra},()=>Math.floor(rng()*10)+1),net=Math.max(0,dice.filter(d=>d>=7).length-dice.filter(d=>d===1).length);
  assert.equal(VITAE.feedingRestriction(game),null);const result=M.huntResult(game,{success:net>0,net},"normal");assert.ok(result);turns++;heat+=result.exposure;
 }
 return {zero,spent,turns,heat,blood:game.mechanics.blood};
}
for(const clan of clans){let base=0,trained=0;for(let seed=1;seed<=100;seed++){base+=simulate(clan,false,seed).zero;trained+=simulate(clan,true,seed).zero;}console.log(clan+": noches sin Vitae, 20 x 100 réplicas, normal "+base+"; Voluntad al estar escaso "+trained);}
console.log("OK: previsión exacta, elección de voluntad, restricciones, recuperación y progresión.");
