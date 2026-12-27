"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=path.join(__dirname,".."),read=f=>fs.readFileSync(path.join(root,f),"utf8"),window={},c=vm.createContext({window});
for(const f of ["vtm-urban-layout.js","vtm-data.js","vtm-content.js","vtm-arcs.js","vtm-npcs.js","vtm-mechanics.js","vtm-story.js","vtm-save.js"])vm.runInContext(read(f),c);
const D=window.VTM_DATA,C=window.VTM_CONTENT,A=window.VTM_ARCS,N=window.VTM_NPCS,ST=window.VTM_STORY,M=window.VTM_MECHANICS,S=window.VTM_SAVE;
const source=read("vtm-game.js"),a=source.indexOf("  const early=ST.earlyObjectives?.(game);if(early){",source.indexOf(" function journalModal(")),b=source.indexOf("  if(ST.mentorGuidance",a);
assert(a>0&&b>a);
const journal=source.slice(a,b);
function part(name){const a=source.indexOf(" function "+name+"("),b=source.indexOf("\n function ",a+10);assert(a>=0&&b>a);return source.slice(a,b)}
let game,dialog,rolls=0,spent=0,logs=0,saves=0,meet=0,nights=0,closed=0,success=true;
const storage={_:{},getItem(k){return this._[k]??null},setItem(k,v){this._[k]=v}};
function fixture(venue="policia"){
 const g={version:1,character:{name:"QA",clan:"Toreador",attr:{Carisma:3,Percepción:3,Inteligencia:3},skills:{Investigación:2,Callejeo:2,Empatía:2},backgrounds:{Contactos:2},disciplines:{},virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:7,willpower:3},embraced:false,hasSpoken:true,questIndex:0,activeQuest:"archivos",readyReport:null,arc:{clues:[],outcome:null},clock:{night:1,minutes:1230},scene:"venue",venue,x:240,y:237,relations:{dupont:0},npcRelations:{},mechanics:{health:7,will:3,blood:0},story:{xp:0,totalXp:0},exposure:0,history:[]};
 game=c.game=g;rolls=spent=logs=saves=meet=nights=closed=0;success=true;return g;
}
const node=type=>({type,textContent:"",listeners:{},classList:{add(){closed++}},addEventListener(k,f){this.listeners[k]=f}});
const children=[],domRoot={appendChild:x=>children.push(x)};
Object.assign(c,{D,C,A,N,ST,M:{...M,nextNight:g=>{nights++;M.nextNight(g);}},root:domRoot,document:{createElement:node},$:()=>node("modal"),
 askMenu:(title,body,choices)=>dialog={title,body,choices},diceProfile:()=>({count:4}),dicePool:()=>{rolls++;return {success,dice:success?[10]:[1],net:success?1:0}},
 advanceClock:n=>{spent+=n;game.clock.minutes+=n},exposure:n=>game.exposure+=n,log:()=>logs++,save:()=>saves++,hud(){},clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),npcIsPresent:id=>A.presence(id,game.clock),CITY:null,processReactiveNight(){},processContactNight(){},processPoliticalNight(){},ECON:{nextNight:()=>0},meetNPC:()=>meet++});
vm.runInContext(["rememberClue","researchLead","confrontDupont","waitForNPC"].map(part).join("\n")+"\nfunction journalEarly(){"+journal+"}",c);
const call=x=>vm.runInContext(x,c);
const open=id=>call("researchLead({id:"+JSON.stringify(id)+"})");
const choose=label=>{const option=dialog.choices.find(x=>x.label.includes(label));assert(option,dialog.title+" "+label);option.action();return option};
function snapshot(){return JSON.stringify([game,rolls,spent,logs,saves,meet,nights]);}
function render(){children.length=0;call("journalEarly()");return children.slice();}
const button=(rows,t)=>rows.find(x=>x.type==="button"&&x.textContent.includes(t));
const contains=(rows,t)=>rows.some(x=>x.type==="p"&&x.textContent.includes(t));
function move(venue,role){
 game.venue=venue;
 const room=window.VTM_URBAN_LAYOUT?.rooms?.["venue:"+venue],p=room?.anchors?.[role]||{workfield:{x:130,y:143},npc:{x:240,y:104},exit:{x:240,y:270},display:{x:350,y:146}}[role];
 assert(p);game.x=p.x;game.y=p.y;assert.equal(N.nearby(game)?.role,role);
}
let g=fixture("policia");assert.equal(ST.earlySourceReason(g,"policia"),null);assert(ST.earlySourceActionReason(g,"policia"));
let before=snapshot();let rows=render();assert(contains(rows,"Acercate al punto"));assert(!button(rows,"Consultar la fuente"));assert.equal(snapshot(),before);
open("policia");assert.match(dialog.body,/Acercate/);assert.equal(snapshot(),before);
move("policia","workfield");assert.equal(ST.earlySourceActionReason(g,"policia"),null);rows=render();const launch=button(rows,"Consultar la fuente");assert(launch);
move("policia","exit");before=snapshot();launch.listeners.click();assert.equal(snapshot(),before);assert.equal(closed,0);
move("policia","workfield");rows=render();button(rows,"Consultar la fuente").listeners.click();assert.equal(closed,1);
const old=dialog.choices[0];move("policia","display");before=snapshot();old.action();assert.equal(snapshot(),before);
move("policia","workfield");open("policia");const wrongTime=dialog.choices[0];g.clock.minutes++;before=snapshot();wrongTime.action();assert.equal(snapshot(),before);
open("policia");const live=choose("Examinar la fuente");assert.equal(rolls,1);assert.equal(spent,12);assert.equal(g.arc.findings.policia.quality,"verified");before=snapshot();live.action();assert.equal(snapshot(),before);
// Stale menu survives neither ownership replacement nor a same-night reload.
g=fixture("policia");move("policia","workfield");open("policia");const replaced=dialog.choices[0];assert(S.save(storage,"owner",g,D.clans));g=game=c.game=S.load(storage,"owner",D.clans).game;before=snapshot();replaced.action();assert.equal(snapshot(),before);
// Prevent a pilot room missing a role from silently granting its legacy position.
const original=window.VTM_URBAN_LAYOUT;window.VTM_URBAN_LAYOUT={...original,rooms:{...original.rooms,"venue:policia":{anchors:{npc:{x:300,y:100,r:25}}}}};
g=fixture("policia");g.x=130;g.y=143;assert(ST.earlySourceActionReason(g,"policia"));window.VTM_URBAN_LAYOUT=original;
// Preserve the legacy role as a synthetic provider only; retry in the new measured S1 room.
const {["venue:stjuly"]:measuredS1,...legacyRooms}=original.rooms;assert(measuredS1);window.VTM_URBAN_LAYOUT={...original,rooms:legacyRooms};
g=fixture("stjuly");assert(!window.VTM_URBAN_LAYOUT.rooms?.["venue:stjuly"]);move("stjuly","workfield");success=false;open("stjuly");choose("Examinar la fuente");assert.equal(g.arc.findings.stjuly.quality,"partial");assert.equal(g.exposure,9);assert.equal(spent,12);
window.VTM_URBAN_LAYOUT=original;assert(window.VTM_URBAN_LAYOUT.rooms["venue:stjuly"]);
g.clock.night++;g.clock.minutes=1230;
assert(S.save(storage,"qa",g,D.clans));g=game=c.game=S.load(storage,"qa",D.clans).game;
move("stjuly","workfield");success=true;open("stjuly");choose("Volver a contrastar");assert.equal(g.arc.clues.length,1);assert.equal(g.arc.findings.stjuly.quality,"verified");
move("policia","workfield");open("policia");choose("Consultar tus Contactos");assert.equal(g.arc.clues.length,2);assert(!g.embraced);
// Hemeroteca real metric room: old workfield position must not stand in for NPC.
assert(window.VTM_URBAN_LAYOUT.rooms["venue:hemeroteca"]);
move("hemeroteca","workfield");before=snapshot();rows=render();assert(contains(rows,"horario 19:00–02:00"));assert(contains(rows,"Acercate a Pierre Dupont"));assert(!button(rows,"Hablar con Dupont"));call("confrontDupont()");assert.match(dialog.body,/Acercate a Pierre Dupont/);assert.equal(snapshot(),before);
move("hemeroteca","npc");rows=render();const talk=button(rows,"Hablar con Dupont");assert(talk);move("hemeroteca","exit");before=snapshot();talk.listeners.click();assert.equal(snapshot(),before);
move("hemeroteca","npc");call("confrontDupont()");const negotiation=dialog.choices[0];move("hemeroteca","workfield");before=snapshot();negotiation.action();assert.equal(snapshot(),before);
// Correct anchor but no NPC present: only wait at role, not from exit/other night.
move("hemeroteca","npc");g.clock.minutes=180;call("confrontDupont()");assert.match(dialog.title,/no está presente/);const wait=dialog.choices[0];move("hemeroteca","exit");before=snapshot();wait.action();assert.equal(snapshot(),before);call("waitForNPC(N.byLocation.hemeroteca)");assert.equal(snapshot(),before);
move("hemeroteca","npc");call("confrontDupont()");const prior=dialog.choices[0];g.clock.minutes=181;before=snapshot();prior.action();assert.equal(snapshot(),before);
g.clock.minutes=180;call("confrontDupont()");choose("Esperar al periodista");assert.equal(g.clock.night,3);assert.equal(g.clock.minutes,1140);assert.equal(nights,1);assert.equal(meet,1);
call("confrontDupont()");const good=choose("Negociar con Pierre Dupont");assert(g.readyReport);assert.equal(g.readyReport.difficulty,6);assert.equal(g.arc.outcome.success,true);assert.equal(g.clock.minutes,1160);assert(!g.embraced);before=snapshot();good.action();assert.equal(snapshot(),before);
// Diario en cualquier sitio conserva texto de hora y fuentes, no un botón de ejecución lejano.
g=fixture("policia");g.scene="house";rows=render();assert(contains(rows,"Fuentes por consultar"));assert(!button(rows,"Consultar la fuente"));
console.log("OK C24B: diary read-only anywhere, real metric/legacy anchors, stale click/choice/time/reload, no action costs away, scheduled wait and normal ghoul prologue.");
