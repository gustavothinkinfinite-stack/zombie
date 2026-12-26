"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=path.join(__dirname,".."),read=f=>fs.readFileSync(path.join(root,f),"utf8"),window={};
for(const f of ["vtm-data.js","vtm-mechanics.js","vtm-equipment.js","vtm-vitae.js","vtm-economy.js","vtm-story.js"])vm.runInNewContext(read(f),{window});
const D=window.VTM_DATA,ST=window.VTM_STORY,V=window.VTM_VITAE,EC=window.VTM_ECONOMY;
const source=read("vtm-game.js"),a=source.indexOf(" const ITEMS="),b=source.indexOf(" function show(",a),c=source.indexOf(" function buildCharacter("),d=source.indexOf("\n function ",c+10);
assert.ok(a>=0&&b>a&&c>=0&&d>c);
const ctx={D,ST,V:{normalize:()=>({})},groupsA:Object.keys(D.attributes),groupsH:Object.keys(D.abilities),sum:o=>Object.values(o).reduce((n,v)=>n+v,0),creator:null};
vm.runInNewContext(source.slice(a,b)+source.slice(c,d)+"\ncreator=freshDraft()",ctx);
let g=ctx.creator;
g.name="Personaje de prueba";
for(const [i,keys] of Object.values(D.attributes).entries()){let left=[7,5,3][i];for(const key of keys){const v=Math.min(left,4);g.attr[key]=1+v;left-=v;}}
for(const [i,keys] of Object.values(D.abilities).entries()){let left=[13,9,5][i];for(const key of keys){const v=Math.min(left,3);g.skills[key]=v;left-=v;}}
g.backgrounds.Recursos=3;g.backgrounds.Contactos=2;g.virtues={Conciencia:5,Autocontrol:4,Coraje:1};
g.free.humanity=1;g.free.skills.Medicina=5;g.free.skills.Lingüística=2; // 15
// Seleccionar una habilidad ya existente de 0 para evitar superarla.
assert.equal(vm.runInNewContext("freeSpent()",ctx),15);assert.equal(ST.creationBounds(g).length,0);
assert.equal(vm.runInNewContext("validation(5)",ctx),"");
const valid=JSON.parse(JSON.stringify(g));const built=vm.runInNewContext("buildCharacter()",ctx);assert.equal(built.humanity,10);assert.equal(built.skills.Medicina,5);assert.equal(Object.keys(built.disciplines).length,0);
g.free.virtues.Autocontrol=1;g.free.skills.Lingüística=1;assert.equal(vm.runInNewContext("freeSpent()",ctx),15);assert.ok(ST.creationBounds(g).some(x=>x.includes("Humanidad")));assert.match(vm.runInNewContext("validation(5)",ctx),/Humanidad/);
g=ctx.creator=JSON.parse(JSON.stringify(valid));g.free.humanity=0;g.free.skills.Medicina=2;g.free.attrs.Destreza=1;g.free.skills.Lingüística=3;assert.equal(vm.runInNewContext("freeSpent()",ctx),15);
g.attr.Destreza=5;g.attr.Fuerza=4;assert.equal(vm.runInNewContext("validation(1)",ctx),"");assert.match(vm.runInNewContext("validation(5)",ctx),/Destreza/);
// Retroceso y corrección sin pérdidas automáticas: el usuario reembolsará sus compras.
assert.equal(g.free.attrs.Destreza,1);g.free.attrs.Destreza=0;assert.equal(ST.creationBounds(g).length,0);
for(const clan of Object.keys(D.clans)){const game={character:{clan,disciplines:{},backgrounds:{}},scene:"house",clock:{night:1},embraced:false,appreciation:0};assert.deepEqual(Array.from(ST.clanPowers(game)),Array.from(D.clans[clan].disciplines));assert.ok(V.CANON[clan]);const before=JSON.stringify(game);assert.match(ST.noviceGuidance(game),/Domitor/);assert.equal(JSON.stringify(game),before);game.embraced=true;assert.match(ST.noviceGuidance(game),/tres círculos/);game.initialDisciplines={status:"complete"};game.mechanics={blood:2,health:7};assert.match(ST.noviceGuidance(game),/tres círculos/);game.character.disciplines=Object.fromEntries(ST.clanPowers(game).map(power=>[power,1]));assert.match(ST.noviceGuidance(game),/caza/);if(clan==="Ventrue")assert.match(ST.noviceGuidance(game),/selectiva/);}
const debt={character:{clan:"Toreador",disciplines:{Auspex:1,Celeridad:1,Presencia:1}},embraced:true,initialDisciplines:{status:"complete"},mechanics:{blood:5,health:7},clock:{night:8},politics:{debts:[{status:"open",dueNight:8}]}};
assert.match(ST.noviceGuidance(debt),/obligaciones/);assert.doesNotMatch(ST.noviceGuidance(debt),/Senescal/);
const economy={character:{backgrounds:{Recursos:3}},clock:{night:1}};const initial=EC.init(economy).cash;assert.equal(EC.nextNight(economy),0);economy.clock.night=2;assert.equal(EC.nextNight(economy),22);assert.equal(EC.nextNight(economy),0);economy.clock.night=10;assert.equal(EC.nextNight(economy),66);assert.equal(EC.init(economy).cash,initial+88);assert.equal(EC.creditOnce(economy,"test",14,"Trabajo"),14);assert.equal(EC.creditOnce(economy,"test",14,"Trabajo"),0);
console.log("OK: presupuesto y límites reales tras volver pasos, derivadas, siete clanes coherentes, orientación no destructiva e ingresos idempotentes.");
