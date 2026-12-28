"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=path.join(__dirname,".."),read=f=>fs.readFileSync(path.join(root,f),"utf8"),window={};
for(const f of ["vtm-data.js","vtm-urban-layout.js","vtm-npcs.js","vtm-arcs.js","vtm-mechanics.js","vtm-politics.js","vtm-conspiracy.js","vtm-city-life.js","vtm-story.js"])vm.runInNewContext(read(f),{window});
const A=window.VTM_ARCS,N=window.VTM_NPCS,D=window.VTM_DATA,POL=window.VTM_POLITICS,C=window.VTM_CONSPIRACY,L=window.VTM_CITY_LIFE;
assert.equal(A.presence("isabelle",{night:1,minutes:1250}),false);assert.equal(A.waitPlan("isabelle",{night:1,minutes:1250}).minutes,10);
assert.equal(A.presence("isabelle",{night:1,minutes:120}),true);assert.equal(A.waitPlan("isabelle",{night:1,minutes:120}).minutes,0);
assert.equal(A.waitPlan("isabelle",{night:1,minutes:210}).night,2);assert.equal(A.waitPlan("isabelle",{night:1,minutes:210}).nextNight,true);
const source=read("vtm-game.js");
function section(name){const start=source.indexOf(" function "+name+"("),end=source.indexOf("\n function ",start+10);assert.ok(start>=0&&end>start);return source.slice(start,end);}
let g={scene:"venue",venue:"stjuly",clock:{night:1,minutes:1215},character:{clan:"Toreador",willpower:4,backgrounds:{}},sideQuests:{},npcRelations:{isabelle:2},factions:{tremere:0,camarilla:0},access:{},exposure:0,appreciation:0};
let dialogs=[],calls={next:0,income:0,roll:0,minutes:0,meet:0,exp:0};
const ctx={A,N,D,ST:window.VTM_STORY,game:g,CITY:{tick:()=>{}},processReactiveNight:()=>{},M:{nextNight:()=>calls.next++},ECON:{nextNight:()=>{calls.income++;return 0;},creditOnce:()=>42},POL:{personal:()=>1},processContactNight:()=>{},processPoliticalNight:()=>{},log:()=>{},hud:()=>{},save:()=>{},meetNPC:()=>calls.meet++,notice:()=>{},askMenu:(title,body,options)=>dialogs.push({title,body,options}),advanceClock:m=>calls.minutes+=m,dicePool:()=>{calls.roll++;return {success:true,dice:[9],net:1};},exposure:n=>calls.exp+=n,increaseFaction:(id,n)=>g.factions[id]=(g.factions[id]||0)+n,addAppreciation:n=>g.appreciation+=n,clamp:(n,a,b)=>Math.max(a,Math.min(b,n))};
const code=["npcIsPresent","npcAtVenue","waitForNPC","offerPersonalQuest","resolvePersonalAtTarget","reportPersonal","completePersonal"].map(section).join("\n");
vm.runInNewContext(code,ctx);const npc=N.byLocation.stjuly;
ctx.npc=npc;vm.runInNewContext("waitForNPC(npc)",ctx);assert.equal(g.clock.minutes,1260);assert.equal(g.clock.night,1);assert.equal(calls.next,0);
vm.runInNewContext("waitForNPC(npc)",ctx);assert.equal(g.clock.night,1);assert.equal(calls.income,0);
g.clock.minutes=210;vm.runInNewContext("waitForNPC(npc)",ctx);assert.equal(g.clock.night,2);assert.equal(calls.next,1);assert.equal(calls.income,1);
vm.runInNewContext("waitForNPC(npc)",ctx);assert.equal(calls.next,1);
vm.runInNewContext("offerPersonalQuest(npc)",ctx);const accept=dialogs.at(-1).options[0].action;accept();const q=g.sideQuests.isabelle;accept();assert.equal(g.sideQuests.isabelle,q);
g.venue="passy";ctx.arc=A.personal.isabelle;vm.runInNewContext("resolvePersonalAtTarget(arc)",ctx);const investigate=dialogs.at(-1).options[0].action;investigate();investigate();assert.equal(calls.roll,1);assert.equal(q.status,"ready");
g.venue="stjuly";g.clock.minutes=200;const before=dialogs.length;vm.runInNewContext("reportPersonal(npc)",ctx);assert.equal(dialogs.length,before);g.clock.minutes=1260;
vm.runInNewContext("reportPersonal(npc)",ctx);const deliver=dialogs.at(-1).options[0].action;deliver();const standing=g.factions.tremere;deliver();accept();assert.equal(g.factions.tremere,standing);assert.equal(q.status,"done");
g={embraced:true,scene:"venue",venue:"stjuly",clock:{night:3,minutes:1200},character:{clan:"Tremere",willpower:4,backgrounds:{}},npcRelations:{isabelle:3},factions:{tremere:40},access:{elysee:true},mechanics:{blood:5}};
POL.init(g);g.politics.credits.isabelle=1;assert.ok(POL.availability(g,"isabelle","intel","credit").includes("horario"));g.clock.minutes=1260;g.combat={active:true};assert.match(POL.availability(g,"isabelle","intel","credit"),/combate/);g.combat.active=false;assert.equal(POL.availability(g,"isabelle","intel","credit"),null);POL.request(g,"isabelle","intel","debt");g.clock.minutes=200;assert.equal(POL.agenda(g)[0].canSettle,false);assert.ok(POL.agenda(g)[0].meeting.nextNight);g.clock.minutes=1260;assert.ok(POL.agenda(g)[0].canSettle);
g.embraced=false;g.politics.errands.isabelle={status:"active",attemptNight:0};assert.equal(POL.tasksAt(g,"hemeroteca").length,0);
g.embraced=true;g.conspiracy={started:true,chapter:2};g.clock.minutes=1200;C.bind({roll:()=>({success:true,dice:[9]}),log:()=>{},save:()=>{},refresh:()=>{},advance:()=>{},ask:()=>{}});
assert.match(C.investigate(g,"isabelle","witness").error,/horario/);Object.assign(g,window.VTM_URBAN_LAYOUT.rooms["venue:stjuly"].spawn);assert.match(C.investigate(g,"isabelle","document").error,/mesa de consulta/);Object.assign(g,window.VTM_URBAN_LAYOUT.rooms["venue:stjuly"].anchors.workfield);assert.equal(N.nearby(g)?.role,"workfield");assert.equal(C.investigate(g,"isabelle","document").success,true);assert.match(C.protect(g,"isabelle","protect").error,/horario/);g.clock.minutes=1260;assert.equal(C.protect(g,"isabelle","protect").success,true);
g={scene:"district",district:"passy",clock:{night:1,minutes:1400},x:0,y:0};const planned=L.plan(1,"passy")[0];g.clock.minutes=(planned.minute+1)%1440;L.tick(g);const active=L.active(g,"passy");assert.ok(active.length);{const e=active[0];g.x=e.x;g.y=e.y;let last;
 L.bind({ask:(_t,_b,o)=>last=o,log:()=>{},save:()=>{},refresh:()=>{}});
 let chosenTime=null;outer:for(let time=0;time<100;time++){for(let dx=-24;dx<=24;dx+=6)for(let dy=-24;dy<=24;dy+=6){g.x=e.x+dx;g.y=e.y+dy;if(L.nearEvent(g,27)?.id===e.id&&L.nearWalker(g,time,21)){chosenTime=time;break outer;}}}
 assert.notEqual(chosenTime,null);assert.equal(L.interact(g,chosenTime),true);const observed=last.find(o=>o.label.startsWith("Observar"));assert.ok(observed);assert.ok(last.some(o=>o.label.startsWith("Hablar")));observed.action();
 const record=last.find(o=>o.label.includes("Registrar la observación"));assert.ok(record);g.district="stjuly";record.action();assert.equal(g.cityLife.seen[e.id],undefined);g.district="passy";record.action();assert.equal(g.cityLife.seen[e.id],true);}
L.tick(g,true);g.clock.night=2;g.clock.minutes=1400;L.tick(g);const recent=L.recent(g,null,20);for(let i=1;i<recent.length;i++)assert.ok(recent[i-1].night>recent[i].night||(recent[i-1].night===recent[i].night&&recent[i-1].minute>=recent[i].minute));assert.match(L.bulletin(g),/Noche 2 ·/);
console.log("OK: horario nocturno, espera/ingresos únicos, encargos no repetibles, facción y testigos presentes, observación urbana contextual.");
