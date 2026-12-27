"use strict";
const fs=require("fs"),vm=require("vm"),assert=require("assert"),window={};
const ct=vm.createContext({window});
for(const f of ["vtm-arcs.js","vtm-npcs.js","vtm-urban-layout.js","vtm-story.js","vtm-politics.js","vtm-city-consequences.js"])vm.runInContext(fs.readFileSync(f,"utf8"),ct);
const C=window.VTM_CITY_CONSEQUENCES,N=window.VTM_NPCS,A=window.VTM_ARCS,P=window.VTM_POLITICS;
let game,success=true,rolls=[],saves=0,menu;
C.bind({getGame:()=>game,roll:(a,s,d)=>{rolls.push([a,s,d]);return {success,dice:success?[10]:[2]}},advance:n=>game.clock.minutes=(game.clock.minutes+n)%1440,ask:(title,text,opts)=>menu={title,text,opts},refresh(){},log(){},save(){saves++}});
function fixture(place="bastilla",clan="Toreador",trust=1){
 game={character:{clan,disciplines:clan==="Toreador"?{Auspex:1,Presencia:2}:{Presencia:1,Dominación:2},humanity:7},embraced:true,initialDisciplines:{status:"complete"},mechanics:{health:7,will:4,blood:6},clock:{night:2,minutes:1390},scene:"district",district:place,knownNpcs:[],npcRelations:{},factions:{},access:{elysee:true},court:{cases:[]},story:{locations:{},xp:0,totalXp:0,history:[]}};
 const id=N.byLocation[place]?.id;if(id){game.knownNpcs.push(id);game.npcRelations[id]=trust;}
 C.init(game);C.recordHunt(game,{approach:"reckless"},{success:false});game.clock.night++;C.recordHunt(game,{approach:"reckless"},{success:false});
 C.report(game,{kind:"supernatural",reason:"fixture",source:"qa-c32a",heat:12,observed:true,district:place});return game;
}
function venue(place,role="npc"){
 game.scene="venue";game.venue=place;
 const a=window.VTM_URBAN_LAYOUT?.rooms?.["venue:"+place]?.anchors?.[role]||({npc:{x:240,y:104},workfield:{x:130,y:143},display:{x:350,y:146}}[role]);game.x=a.x;game.y=a.y;assert.equal(N.nearby(game)?.role,role);
}
const ids=()=>C.pressureChoices(game).map(o=>o.id);
const local=()=>C.repressionStatus(game).points;
function historic(){let s=C.state(game);return JSON.stringify({heat:s.heat,w:s.witnesses,reports:s.reports,cases:game.court.cases,xp:game.story.xp,access:game.access,relations:game.npcRelations});}
const method=id=>C.pressureChoices(game).find(o=>o.id===id);
const pick=prefix=>C.options(game).find(o=>o.label.startsWith(prefix));
function reject(id,place=game.venue||game.district,night=game.clock.night){const before=JSON.stringify(game),r=rolls.length,z=saves;assert.equal(C.addressPressure(game,id,place,night),null);assert.equal(JSON.stringify(game),before);assert.equal(rolls.length,r);assert.equal(saves,z);}
fixture();assert.equal(local(),6);assert.deepEqual([...ids()],["duty"]);reject("presence");reject("auspex");reject("audience");
venue("bastilla","workfield");assert.deepEqual([...ids()],["duty"]);reject("audience");
venue("bastilla");assert.ok(A.presence("lucien",game.clock));assert.equal(P.trust(game,"lucien"),1);assert.deepEqual([...ids()],["duty","audience","auspex","presence"]);
let stale=pick("Dar una explicación");assert.ok(stale);venue("bastilla","display");stale.action();assert.equal(rolls.length,0);venue("bastilla");game.clock.minutes++;stale.action();assert.equal(rolls.length,0);game.clock.minutes--;
const staleOwner=pick("Dar una explicación");game=JSON.parse(JSON.stringify(game));staleOwner.action();assert.equal(rolls.length,0);
let old=historic(),time=game.clock.minutes;const result=pick("Auspex I").action();assert.equal(result.success,true);assert.equal(result.points,4);assert.equal(game.clock.minutes,time+20);assert.equal(game.mechanics.blood,5);assert.equal(historic(),old);assert.equal(ids().length,0);
game=JSON.parse(JSON.stringify(game));assert.equal(ids().length,0);reject("presence");game.clock.night++;assert.ok(ids().includes("audience"));
fixture("saintdenis","Ventrue",0);venue("saintdenis");assert.deepEqual([...ids()],["duty","presence"]);assert.equal(P.trust(game,"john"),0);
game.clock.minutes=1250;assert.deepEqual([...ids()],["duty"]);reject("presence");game.clock.minutes=220;assert.deepEqual([...ids()],["duty"]);reject("presence"); // 03:40 +20 reaches end of John's shift
game.clock.minutes=200;assert.ok(ids().includes("presence"));game.knownNpcs=[];reject("presence");game.knownNpcs=["john"];game.npcRelations.john=-1;reject("presence");game.npcRelations.john=0;
old=historic();time=game.clock.minutes;success=false;const fail=pick("Presencia I").action();assert.equal(fail.success,false);assert.equal(fail.points,6);assert.equal(game.clock.minutes,time+20);assert.equal(game.mechanics.blood,5);assert.equal(historic(),old);assert.equal(ids().length,0);game=JSON.parse(JSON.stringify(game));assert.equal(ids().length,0);game.clock.night++;game.clock.minutes=1380;success=true;assert.ok(ids().includes("presence"));
fixture("bastilla","Toreador",1);venue("bastilla");old=historic();const audience=pick("Dar una explicación").action();assert.equal(audience.points,3);assert.equal(game.mechanics.blood,6);assert.equal(historic(),old);
fixture();game.scene="paris";C.recordPressure(game,"paris","qa-global",4);assert.deepEqual([...ids()],["duty"]);reject("presence","paris");reject("auspex","paris");const duty=C.addressPressure(game,"duty","paris",game.clock.night);assert.equal(duty.points,2);assert.equal(game.mechanics.will,3);assert.equal(game.mechanics.blood,6);
fixture("policia");venue("policia");assert.deepEqual([...ids()],["duty"]);reject("auspex","policia");
fixture("elysee");venue("elysee");game.access.elysee=false;assert.deepEqual([...ids()],["duty"]);game.access.elysee=true;assert.ok(ids().includes("audience"));game.court.sanctions={restrictedUntil:game.clock.night};assert.deepEqual([...ids()],["duty"]);
fixture();venue("bastilla");game.mechanics.health=0;assert.equal(ids().length,0);reject("audience");game.mechanics.health=7;game.clock.minutes=350;assert.equal(ids().length,0);reject("duty");
fixture("bastilla","Toreador",0);venue("bastilla");game.character.disciplines.Presencia=3;assert.ok(ids().includes("enchantment"));const invite=pick("Encantamiento").action();assert.equal(invite.invitation,true);assert.equal(invite.points,6);assert.equal(game.mechanics.blood,5);game.clock.night++;game.clock.minutes=1380;assert.ok(ids().includes("invited-audience"));assert.ok(!ids().includes("audience"));const invited=pick("Cumplir la audiencia").action();assert.equal(invited.points,3);assert.equal(game.mechanics.enchantment.status,"consumed");
console.log("C32A: actual two-night hunt-pressure, current NPC anchor/schedule/trust, stale owner/minute/role, atlas duty, 2 clans, success/failure/recarga, old reports/heat/witnesses/cases preserved PASS");