"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const load=(files)=>{const window={},math=Object.create(Math);math.random=()=>0;for(const f of files)vm.runInNewContext(fs.readFileSync(path.join(__dirname,"..",f),"utf8"),{window,Math:math});return window;};
const base=["vtm-data.js","vtm-content.js","vtm-npcs.js","vtm-shops.js","vtm-save.js","vtm-mechanics.js","vtm-story.js","vtm-vitae.js","vtm-equipment.js","vtm-tactics.js"];
const good={success:true,dice:[10,10],net:2,count:2,modifiers:""},bad={success:false,dice:[1],net:0,count:1,modifiers:""};
function make(w,clan,disciplines,embraced=true){const g={version:1,embraced,scene:"sidevenue",sidevenue:"hemeroteca-libreria",x:240,y:104,clock:{night:1,minutes:1230},character:{clan,backgrounds:{Recursos:2},willpower:4,humanity:7,virtues:{Autocontrol:3,Coraje:3},attr:{Carisma:2,Manipulación:2,Percepción:2},skills:{Expresión:2,Intimidación:2,Alerta:2},disciplines},initialDisciplines:{status:embraced?"complete":null},mechanics:{blood:5,will:4,health:7},story:{xp:0,totalXp:0},access:{elysee:true},factions:{},npcRelations:{},exposure:0,arc:{clues:[],findings:{},outcome:null}};w.VTM_MECHANICS.init(g);w.VTM_VITAE.init(g);return g;}
function ui(w,g){let ctx={g,roll:good,asks:0,dialog:null,checks:0};ctx.api={getGame:()=>ctx.g,ask:(title,body,options)=>{ctx.dialog={title,body,options};ctx.asks++;},roll:()=>{ctx.checks++;return ctx.roll;},forecast:(_a,_s,d)=>({dice:2,chance:Math.round(w.VTM_MECHANICS.huntForecast(2,d,3).success*100)}),forecastInfo:(_a,_s,d)=>({dice:2,chance:Math.round(w.VTM_MECHANICS.huntForecast(2,d,3).success*100)}),exposure:n=>ctx.g.exposure+=n,advance:n=>ctx.g.clock.minutes+=n,refresh:()=>{},save:()=>{},log:()=>{},actions:()=>{},faction:()=>{}};return ctx;}
function choose(ctx,prefix){const o=ctx.dialog.options.find(x=>x.label.startsWith(prefix));assert.ok(o,prefix);assert.ok(!o.disabled,prefix);o.action();}
function option(ctx,prefix){const o=ctx.dialog.options.find(x=>x.label.startsWith(prefix));assert.ok(o,prefix);return o;}
// START world
{
 const w=load([...base,"vtm-world-powers.js","vtm-world-powers-ui.js","vtm-tactics-ui.js"]),ST=w.VTM_STORY,W=w.VTM_WORLD_POWERS,U=w.VTM_WORLD_POWERS_UI,TU=w.VTM_TACTICS_UI;
 let g=make(w,"Toreador",{Presencia:1,Auspex:1,Celeridad:1});const ctx=ui(w,g);U.bind(ctx.api);TU.bind(ctx.api);
 g.mechanics.blood=0;U.menu();assert.ok(option(ctx,"Presencia").disabled);assert.match(option(ctx,"Presencia").label,/Vitae|Sangre insuficiente/);assert.equal(ctx.checks,0);
 U.perform("Presencia");assert.equal(ctx.checks,0);assert.equal(g.mechanics.blood,0);
 g.mechanics.blood=5;g.x=40;g.y=250;U.menu();assert.match(option(ctx,"Presencia").label,/Acercate primero/);
 g.x=240;g.y=104;U.menu();const presence=option(ctx,"Presencia");assert.match(presence.label,/% inicial/);assert.match(presence.label,/resistencia/);assert.match(presence.label,/8 min/);assert.match(presence.label,/exposición base \+2\/\+9/);
 const baseline=g.mechanics.blood,time=g.clock.minutes;presence.action();assert.equal(g.mechanics.blood,baseline-1);assert.equal(g.clock.minutes,time+8);assert.equal(g.exposure,2);assert.match(ctx.dialog.body,/Vitae gastada 1/);const stale=presence.action;stale();assert.equal(g.mechanics.blood,baseline-1);
 ctx.roll=bad;U.menu();choose(ctx,"Auspex");assert.equal(g.mechanics.blood,baseline-2);assert.equal(g.exposure,8);assert.match(ctx.dialog.body,/Resultado: fallo/);
 g=make(w,"Brujah",{Celeridad:1,Potencia:1,Presencia:1,Auspex:2});const store=new Map(),shim={getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)};assert.ok(w.VTM_SAVE.save(shim,"qa",g,w.VTM_DATA.clans));g=w.VTM_SAVE.load(shim,"qa",w.VTM_DATA.clans).game;ctx.g=g;TU.powersMenu();assert.ok(option(ctx,"Auspex"));choose(ctx,"Auspex");assert.match(option(ctx,"Nivel 2").label,/activación/);g.mechanics.blood=0;TU.powersMenu();choose(ctx,"Celeridad");assert.ok(option(ctx,"Nivel 1").disabled);assert.match(option(ctx,"Nivel 1").label,/Sólo durante un combate|Vitae/);
 g=make(w,"Brujah",{},false);ctx.g=g;U.menu();assert.match(ctx.dialog.body,/ghouls/);
 console.log("OK: Vitae insuficiente, distancia, ghoul, éxito/fallo con coste real y legado fuera de clan.");
}
// END world
// START investigation
{
 const w=load([...base.filter(f=>!["vtm-equipment.js","vtm-tactics.js"].includes(f)),"vtm-elizabeth.js","vtm-conspiracy.js"]),ST=w.VTM_STORY,E=w.VTM_ELIZABETH,C=w.VTM_CONSPIRACY;
 let g=make(w,"Toreador",{},false);g.scene="venue";g.venue="policia";g.elizabeth={status:"active",evidence:[]};g.mechanics.blood=0;const ctx=ui(w,g);E.bind(ctx.api);C.bind(ctx.api);
 E.investigate("police");assert.match(option(ctx,"Contrastar la pista").label,/20 min/);assert.match(option(ctx,"Contrastar la pista").label,/exposición base 0\/\+3/);ctx.roll=bad;const time=g.clock.minutes;choose(ctx,"Contrastar la pista");assert.equal(g.clock.minutes,time+20);assert.equal(g.exposure,3);assert.equal(g.story.xp,0);assert.match(ctx.dialog.body,/Resultado: fallo/);
 g.clock.night++;ctx.roll=good;E.investigate("police");choose(ctx,"Contrastar la pista");assert.equal(g.story.xp,1);assert.equal(g.elizabeth.evidence.length,1);assert.match(ctx.dialog.body,/Resultado: éxito/);
 g.principado={dossier:true};g.venue="hemeroteca";C.start(g);g.conspiracy.pressure=75;C.menu();const doc=option(ctx,"Examinar pruebas · La edición desaparecida");assert.match(doc.label,/dif. 8/);assert.match(doc.label,/14 min/);assert.match(doc.label,/exposición base 0\/\+2/);assert.ok(!ctx.dialog.body.includes("La verdad del Senescal"));const before=JSON.stringify(g.story);assert.ok(ST.decisionLabel({label:"Prueba",blocked:"sin Vitae"}).includes("No disponible: sin Vitae"));assert.equal(JSON.stringify(g.story),before);
 console.log("OK: investigación sin Vitae, fracaso/éxito, coste real, presión y sin revelación prematura.");
}
// END investigation
// START hunt
{
 const w=load(base),g=make(w,"Toreador",{Auspex:1,Celeridad:1,Presencia:1}),ctx=ui(w,g);
 g.scene="venue";g.venue="hemeroteca";g.x=350;g.y=146;
 const context={window:w,game:g,M:w.VTM_MECHANICS,ST:w.VTM_STORY,VITAE:w.VTM_VITAE,CIV:null,COURT:{hunting:()=>null},SU:{},diceProfile:()=>({count:2}),dicePool:()=>ctx.roll,askMenu:ctx.api.ask,notice:()=>{},log:()=>{},hud:()=>{},save:()=>{},advanceClock:ctx.api.advance,exposure:ctx.api.exposure,traitsMenu:()=>{},traitsResult:()=>{}};
 const src=fs.readFileSync(path.join(__dirname,"..","vtm-game.js"),"utf8"),i=src.indexOf("function traitsHunt(focus=false)"),j=src.indexOf(" function traitsWill",i);
 vm.createContext(context);vm.runInContext(src.slice(i,j)+";traitsHunt();",context);
 assert.match(option(ctx,"Contener la Bestia").label,/35 min/);assert.match(option(ctx,"Contener la Bestia").label,/Vitae \+1–2/);assert.match(option(ctx,"Contener la Bestia").label,/exposición base \+1\/\+8/);
 const blood=g.mechanics.blood,time=g.clock.minutes;choose(ctx,"Contener la Bestia");assert.equal(g.mechanics.blood,blood+2);assert.equal(g.clock.minutes,time+35);assert.equal(g.exposure,1);
 g.clock.night++;ctx.roll=bad;vm.runInContext("traitsHunt();",context);const w0=g.mechanics.will;choose(ctx,"Contener la Bestia");assert.equal(g.mechanics.will,w0-1);assert.equal(g.mechanics.blood,blood+2);assert.equal(g.exposure,9);
 console.log("OK: caza preview coincide con Vitae/tiempo/exposición y coste de Voluntad al fallar.");
}
// END hunt
