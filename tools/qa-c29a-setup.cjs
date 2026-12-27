"use strict";
const fs=require("fs"),vm=require("vm"),assert=require("assert"),window={},ct=vm.createContext({window});
for(const name of ["vtm-data.js","vtm-arcs.js","vtm-npcs.js","vtm-urban-layout.js","vtm-mechanics.js","vtm-story.js","vtm-elizabeth.js"])vm.runInContext(fs.readFileSync(name,"utf8"),ct);
const D=window.VTM_DATA,A=window.VTM_ARCS,N=window.VTM_NPCS,M=window.VTM_MECHANICS,ST=window.VTM_STORY,S=window.VTM_SAVE,E=window.VTM_ELIZABETH;
let g,menu;
const bridge={getGame:()=>g,ask:(title,body,choices)=>menu={title,body,choices},roll:()=>({success:true,net:4,dice:[10,10,10,10]}),advance:n=>{g.clock.minutes=(g.clock.minutes+n)%1440},log(){},refresh(){},save(){},exposure:n=>g.exposure+=n,faction:(id,n)=>g.factions[id]=(g.factions[id]||0)+n};
E.bind(bridge);
function scene(place,role="workfield"){g.scene="venue";g.venue=place;const a=window.VTM_URBAN_LAYOUT?.rooms?.["venue:"+place]?.anchors?.[role]||({workfield:{x:130,y:143},npc:{x:240,y:104}}[role]);g.x=a.x;g.y=a.y;assert.equal(N.nearby(g)?.role,role);}
function fresh(clan,embraced){g={version:1,character:{clan,name:"QA "+clan,attr:{Carisma:4,Manipulación:4,Percepción:2,Inteligencia:2,Destreza:2,Astucia:2,Resistencia:2},skills:{Empatía:3,Etiqueta:3,Política:3,Investigación:1,Callejeo:1},disciplines:{},virtues:{Conciencia:3,Autocontrol:3,Coraje:3},backgrounds:{},willpower:6,humanity:6,status:embraced?"Vástago":"Ghoul"},embraced,clock:{night:1,minutes:1320},mechanics:{health:7,blood:embraced?7:0,will:6},scene:"house",venue:null,knownNpcs:["john","archivista","ingrid","lucien"],npcRelations:{john:1,archivista:0,ingrid:0,lucien:0},access:{policeReference:true},factions:{camarilla:0,brujah:0,nosferatu:0,tremere:0},history:[],exposure:0,story:{xp:7,totalXp:7},combat:{records:{},serial:0},hasSpoken:true,appreciation:100,arc:{clues:["policia","stjuly"],outcome:"honest",findings:{policia:{quality:"verified"}}},questIndex:4};
M.init(g);ST.init(g);if(embraced){assert(ST.beginInitialDisciplines(g));let names=ST.clanPowers(g);for(const n of names)assert(ST.editInitialDiscipline(g,n,1));assert(ST.commitInitialDisciplines(g));assert(!ST.initialDisciplinesPending(g));if(clan==="Nosferatu"){assert(ST.mentorFirst(g,"responsibility"));g.clock.night++;M.nextNight(g);let m=ST.mentorSecond(g,"review",{success:true});assert(m?.success&&m.reference==="tunnelContact");}}
return g;}
function choose(text){const o=menu.choices.find(v=>v.label.includes(text));assert(o,menu.title+" "+text);assert(!o.disabled,o.label);o.action();}
function eMenu(text){E.menu();choose(text)}
function case2(clan,embraced,recipient){fresh(clan,embraced);scene("passy");eMenu("Aceptar el encargo");for(const id of ["apartment","police","mathieu","garage"]){let d=E.scenes.find(x=>x.id===id);scene(d.place);E.investigate(id);choose("Contrastar la pista");assert(g.elizabeth.evidence.includes(id));}scene("passy");eMenu("Presentar el informe");choose(E.endings[recipient].label);assert.equal(g.elizabeth.outcome,recipient);scene("tuneles");eMenu("Investigar la vigilancia humana");assert(g.elizabeth.hunters);return g;}
const states=[case2("Nosferatu",true,"sheriff"),case2("Toreador",true,"lucien"),case2("Gangrel",false,"etienne")];
assert(states[0].access.tunnelContact);assert(states[1].access.policeReference);assert(!states[2].embraced);
console.log("STAGE="+JSON.stringify(states));
