"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const window={};for(const f of ["vtm-data.js","vtm-urban-layout.js","vtm-npcs.js","vtm-arcs.js","vtm-mechanics.js","vtm-tactics.js","vtm-shops.js","vtm-story.js","vtm-world-powers.js"])vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"..",f),"utf8"),{window});
const T=window.VTM_TACTICS,M=window.VTM_MECHANICS,W=window.VTM_WORLD_POWERS;
const rng=()=>.99;
const attrs=Object.fromEntries(["Carisma","Percepción","Manipulación","Destreza","Fuerza","Resistencia","Astucia","Inteligencia","Apariencia"].map(k=>[k,5]));
const skills=Object.fromEntries(["Intimidación","Expresión","Empatía","Trato con Animales","Subterfugio","Ocultismo","Investigación","Pelea","Atletismo"].map(k=>[k,5]));
function sample(name,level){return {embraced:true,clock:{night:3},character:{clan:"Tremere",willpower:5,attr:attrs,skills,disciplines:{[name]:level}},mechanics:{blood:6,health:7},scene:"venue",venue:"passy",combat:{active:{round:1,place:"test",enemy:{name:"Prueba",health:60,max:60,willpower:1,wits:1,dex:1,stamina:1,str:1,skill:1,damage:"contundente",style:"agresivo",ammo:0,armor:0},history:[]}}}}
const names=[...new Set(Object.values(window.VTM_DATA.clans).flatMap(c=>c.disciplines))];assert.equal(names.length,11);
const blockedCombat={Animalismo:[1,2,4],Auspex:[1,3,5],"Dementación":[3],"Dominación":[3],"Ofuscación":[1,3,5],Presencia:[3],Protean:[1,3,5],Taumaturgia:[1,3]};let verified=0,contextRejected=0;for(const name of names){
 assert.ok(M.powers[name]);assert.ok(W.RULES[name]);assert.equal(T.POWERS[name].length,5);
 for(let rank=1;rank<=5;rank++){
  const g=sample(name,rank);const cat=T.catalog(g,name);
  if(name==="Fortaleza"){assert.equal(cat[0].passive,true);assert.equal(T.soak(g,"agravado",5,rng).pool,rank);assert.ok(T.cast(g,name,0,rng).error);}
  else if(name==="Potencia"){
   assert.equal(cat[0].passive,true);assert.ok(T.cast(g,name,0,rng).error);
   const baseline=sample(name,0),normal=T.action(baseline,"golpe",rng),powered=T.action(g,"golpe",rng);
   assert.equal(powered.damageToEnemy-normal.damageToEnemy,rank);
  }
  else if(name==="Presencia"&&rank===4){
   assert.equal(cat.at(-1).available,false);assert.match(T.cast(g,name,3,rng).error,/audiencia/);assert.equal(g.mechanics.blood,6);
   delete g.combat.active;g.clock.minutes=1320;const work=window.VTM_URBAN_LAYOUT.rooms["venue:passy"]?.anchors.workfield||{x:130,y:143};g.x=work.x;g.y=work.y;g.knownNpcs=["marcus"];g.npcRelations={marcus:0};g.npcFlags={};g.access={};
   const r=T.cast(g,name,3,rng);assert.equal(r.success,true);assert.equal(r.level,4);assert.equal(r.changed.invocation,true);assert.equal(g.mechanics.invocation.npc,"marcus");assert.equal(g.mechanics.blood,4);assert.ok(T.cast(g,name,3,rng).error);
  }
  else if(name==="Animalismo"&&rank===3||name==="Dementación"&&rank===2){const i=rank-1,blood=g.mechanics.blood,history=JSON.stringify(g.mechanics.powerHistory||{});assert.equal(cat[i].available,false);assert.ok(T.cast(g,name,i,rng).error);assert.equal(g.mechanics.blood,blood);assert.equal(JSON.stringify(g.mechanics.powerHistory||{}),history);contextRejected++;delete g.combat.active;g.clock.minutes=1200;const place=name==="Animalismo"?"bapthiste":"bastilla";assert(T.start(g,place).started);g.combat.active.enemy.health=3;assert.equal(T.catalog(g,name)[i].available,true);let n=0;const r=T.cast(g,name,i,()=>n++<10?.99:.01);assert.equal(r.opposed.success,true);assert.equal(r.level,rank);assert.equal(r.cost,1);assert.equal(r.changed[name==="Animalismo"?"beastRestraint":"sensoryDistraction"],name==="Animalismo"?2:1);assert.ok(T.cast(g,name,i,rng).error);assert.equal(g.mechanics.blood,blood-1);}
  else if(blockedCombat[name]?.includes(rank)){const i=rank-1,blood=g.mechanics.blood,exposure=g.exposure,history=JSON.stringify(g.mechanics.powerHistory||{});assert.equal(cat[i].available,false,name+" "+rank);assert.ok(cat[i].reason);assert.ok(T.cast(g,name,i,rng).error);assert.equal(g.mechanics.blood,blood);assert.equal(g.exposure,exposure);assert.equal(JSON.stringify(g.mechanics.powerHistory||{}),history);contextRejected++;}
  else{
   const i=name==="Celeridad"?0:rank-1,r=T.cast(g,name,i,rng);
   assert.ok(!r.error,name+" "+rank+": "+r.error);
   assert.equal(r.level,rank);assert.ok(Object.keys(r.changed).length>0,name+" "+rank+" has no change");
   assert.ok(T.cast(g,name,i,rng).error,name+" repeat not blocked");
   if(name==="Celeridad")assert.equal(g.mechanics.battleSpeed,rank);
  }
  verified++;
 }
}
assert.equal(verified,55);assert.equal(contextRejected,19);
const focus=sample("Taumaturgia",3);delete focus.combat.active;focus.scene="study";focus.clock.minutes=1250;const activated=T.cast(focus,"Taumaturgia",2,rng);assert.ok(activated.changed.focus);assert.equal(focus.mechanics.blood,5);
M.modifiers(focus,"Inteligencia","Ocultismo");assert.equal(focus.mechanics.power.charges,1);
M.modifiers(focus,"Inteligencia","Investigación");assert.equal(focus.mechanics.power,null);
const drained=sample("Taumaturgia",4);delete drained.combat.active;assert.ok(T.cast(drained,"Taumaturgia",3,rng).error);assert.equal(drained.mechanics.blood,6);
const target=sample("Taumaturgia",4),transfer=T.cast(target,"Taumaturgia",3,rng);assert.equal(transfer.changed.restored,3);assert.equal(target.mechanics.blood,7);assert.equal(target.combat.active.enemy.skipAttack,true);target.clock.night++;assert.ok(T.cast(target,"Taumaturgia",3,rng).error);
const resisted=sample("Taumaturgia",4),fail=T.cast(resisted,"Taumaturgia",3,()=>.01);assert.equal(fail.resisted,true);assert.equal(resisted.mechanics.blood,4);assert.equal(resisted.combat.active.enemy.vitaeTransferUsed,undefined);
let contexts=0;for(const name of names){
 const g=sample(name,1);delete g.combat.active;g.clock.minutes=1320;
 const work=window.VTM_URBAN_LAYOUT.rooms["venue:passy"]?.anchors.workfield||{x:130,y:143};g.x=work.x;g.y=work.y;if(["Dementación","Dominación","Presencia"].includes(name)){g.scene="sidevenue";g.sidevenue="stjuly-cafe";const cafe=window.VTM_URBAN_LAYOUT.rooms["sidevenue:stjuly-cafe"];assert(cafe);g.x=cafe.anchors.clerk.x;g.y=cafe.anchors.clerk.y;assert.equal(window.VTM_SHOPS.nearest(g)?.type,"clerk");if(name==="Presencia"){const away={...g,...cafe.anchors.clue};assert.equal(window.VTM_SHOPS.nearest(away)?.type,"clue");assert.match(W.available(away,name),/Acercate primero al encargado/);}}
 const context=W.context(g);assert.ok(context,name+" context");
 if(name==="Fortaleza"){assert.match(W.available(g,name),/permanente/);contexts++;continue;}
 // C39A: rank I Animalismo is a real fauna consultation, not a generic WORLD roll.
 if(name==="Animalismo"){const before=JSON.stringify(g);assert.equal(W.RULES[name].mode,"contextual");assert.match(W.available(g,name),/fauna concreta.*Túneles/);assert.equal(W.riskPreview(g,name),null);const item=W.catalog(g).find(x=>x.name===name);assert.equal(item.mode,"contextual");assert.match(item.reason,/fauna concreta/);const rejected=W.use(g,name,{dice:[10,10,10,10,10],net:5,success:true},rng);assert.ok(rejected.error);assert.equal(JSON.stringify(g),before,"WORLD Animalismo must not consume or grant anything");contexts++;continue;}
 assert.equal(W.available(g,name),null,name+" world availability");
 const r=W.use(g,name,{dice:[10,10,10,10,10],net:5,success:true},rng);
 assert.ok(!r.error&&r.success,name+" contextual outcome "+r.error);
 assert.ok(W.available(g,name),name+" duplicate blocked");
 contexts++;
}
assert.equal(contexts,11);
console.log("OK: 11 Disciplinas, 55 rangos descritos, efectos válidos y gates contextuales; Taumaturgia foco/transferencia limitada y resistida.");
