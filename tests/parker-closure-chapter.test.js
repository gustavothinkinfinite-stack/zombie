"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const window={};for(const f of ["vtm-data.js","vtm-arcs.js","vtm-urban-layout.js","vtm-npcs.js","vtm-save.js","vtm-story.js","vtm-mechanics.js","vtm-court.js","vtm-city-consequences.js","vtm-parker-politics.js","vtm-elizabeth.js"])vm.runInNewContext(fs.readFileSync(path.join(__dirname,"..",f),"utf8"),{window});
const D=window.VTM_DATA,S=window.VTM_SAVE,M=window.VTM_MECHANICS,ST=window.VTM_STORY,C=window.VTM_COURT,CIV=window.VTM_CITY_CONSEQUENCES,PP=window.VTM_PARKER_POLITICS,E=window.VTM_ELIZABETH;
const storage=new Map(),shim={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},key="cronicas-paris-ghoul-v1",yes={success:true,dice:[9,9],net:2},no={success:false,dice:[1],net:0};
let g,dialog,roll=yes;
const bridge={getGame:()=>g,ask:(title,body,options)=>dialog={title,body,options},roll:()=>roll,advance:n=>g.clock.minutes+=n,save:()=>{},refresh:()=>{},log:()=>{}};E.bind(bridge);
function choose(prefix){let o=dialog.options.find(x=>x.label.startsWith(prefix));assert.ok(o,prefix+" missing");o.action();}
function visit(id,minutes=1380){g.scene="venue";g.venue=id;g.district=id;g.clock.minutes=minutes;const a=window.VTM_URBAN_LAYOUT.rooms["venue:"+id]?.anchors?.workfield||{x:130,y:143};g.x=a.x;g.y=a.y;assert.equal(window.VTM_NPCS.nearby(g)?.role,"workfield");}
function save(){assert.ok(S.save(shim,key,g,D.clans));g=S.load(shim,key,D.clans).game;}
function night(){g.clock.night++;g.clock.minutes=1380;M.nextNight(g);CIV.tick(g);save();}
function start(route){
 g={version:1,embraced:false,scene:"venue",venue:"passy",district:"passy",clock:{night:1,minutes:1380},character:{clan:"Toreador",backgrounds:{Recursos:2},willpower:5,humanity:7,virtues:{Autocontrol:3,Coraje:3},disciplines:{}},mechanics:{blood:0,health:7,will:5},factions:{camarilla:0,brujah:0},npcRelations:{john:0},access:{elysee:true},exposure:20,story:{xp:8,totalXp:12},elizabeth:{status:"active",evidence:["john","apartment","mathieu","garage"],alert:2}};
 M.init(g);ST.init(g);CIV.init(g);visit("passy");assert.ok(E.report(g,"sheriff"));if(route==="testigos")assert.ok(PP.protect(g,"shelter"));assert.ok(PP.verdict(g,route==="corte"?4:2));visit(PP.routes[route].place);assert.ok(PP.followup(g,route,yes,({prefectura:"documental",testigos:"garantias",corte:"ordinary"})[route]).success);assert.equal(PP.closureStatus(g).stage,"route");save();
}
start("prefectura");const verdict=g.parkerPolitics.verdict,evidence=JSON.stringify(g.elizabeth.evidence),prestige=C.init(g).prestige;
roll=no;E.parkerClosureMenu();choose("Preservar la cadena documental");assert.equal(PP.closureStatus(g).stage,"route");assert.equal(PP.closureOptions(g).length,0);save();
night();roll=yes;E.parkerClosureMenu();choose("Preservar la cadena documental");assert.equal(PP.closureStatus(g).stage,"john");visit("saintdenis");assert.equal(PP.closureStatus(g).available,false);
night();visit("saintdenis",1230);assert.equal(PP.closureStatus(g).available,false);visit("saintdenis");E.parkerClosureMenu();choose("Explicar los límites");assert.equal(g.npcRelations.john,1);assert.equal(PP.closureStatus(g).stage,"court");
save();night();visit("elysee");E.parkerClosureMenu();choose("Comunicar el cierre limitado");assert.equal(PP.closureStatus(g).outcome,"formal");assert.equal(C.init(g).prestige,prestige+1);assert.equal(g.parkerPolitics.verdict,verdict);assert.equal(JSON.stringify(g.elizabeth.evidence),evidence);assert.equal(g.story.xp,8);assert.equal(PP.resolveClosure(g,"submit",yes),null);save();assert.equal(PP.closureStatus(g).stage,"done");
// A protection-first route reduces only the existing pressure, no automatic court outcome.
start("testigos");g.parkerPolitics.pressure=15;CIV.report(g,{district:"tuneles",source:"fixture",heat:20,observed:false}); // tensión policial observable del caso.
E.parkerClosureMenu();choose("Dar prioridad");night();visit("saintdenis");E.parkerClosureMenu();choose("Escuchar a John");assert.equal(g.npcRelations.john,0);night();visit("elysee");const heat=CIV.heat(g,"tuneles");E.parkerClosureMenu();choose("Comunicar el cierre limitado");assert.equal(CIV.heat(g,"tuneles"),Math.max(0,heat-4));assert.equal(PP.closureStatus(g).outcome,"witness");assert.equal(g.parkerPolitics.pressure,10);assert.equal(g.story.totalXp,12);
// Strong verdict / third path, choose private archive; old result remains.
start("corte");E.parkerClosureMenu();choose("Preservar la cadena documental");night();visit("saintdenis");E.parkerClosureMenu();choose("Explicar los límites");night();g.scene="study";E.parkerClosureMenu();choose("Conservar el registro");assert.equal(PP.closureStatus(g).outcome,"archive");assert.equal(g.parkerPolitics.verdict,"strong");assert.equal(g.elizabeth.status,"reported");assert.equal(g.story.xp,8);
delete g.parkerPolitics.closure;g.parkerPolitics.followups={};save();assert.equal(PP.closureStatus(g),null);assert.equal(g.parkerPolitics.verdict,"strong");assert.equal(g.story.xp,8);
console.log("OK: EP/47 tres rutas, tres escenas y horarios, fallo/reintento, archivo, preservación de dictamen/XP/evidencia y guardado legado.");