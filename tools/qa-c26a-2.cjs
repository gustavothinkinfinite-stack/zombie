"use strict";const fs=require("fs"),vm=require("vm"),assert=require("assert");const window={};const ctx=vm.createContext({window});let menu,g=JSON.parse(fs.readFileSync(process.argv[2]||"stage.json","utf8"));const read=f=>fs.readFileSync(f,"utf8");function load(f){vm.runInContext(read(f),ctx)};for(const f of ["vtm-arcs.js","vtm-npcs.js","vtm-story.js","vtm-mechanics.js","vtm-economy.js"])load(f);
const A=window.VTM_ARCS,N=window.VTM_NPCS,ST=window.VTM_STORY,M=window.VTM_MECHANICS,ECON=window.VTM_ECONOMY;let rng=.99;
const bridge={getGame:()=>g,ask:(title,body,choices)=>menu={title,body,choices},roll:(a,s,d)=>{let count=Math.max(1,(g.character.attr[a]||1)+(g.character.skills[s]||0)+M.modifiers(g,a,s).bonus);let dice=Array(count).fill(Math.floor(rng*10)+1);return {dice,success:dice.filter(x=>x>=d).length>dice.filter(x=>x===1).length}},advance:n=>{g.clock.minutes=(g.clock.minutes+n)%1440;if(g.clock.minutes>=360&&g.clock.minutes<1080){g.clock.minutes=1200;g.clock.night++;M.nextNight(g);ECON.nextNight(g)}},save(){},refresh(){},log(){},exposure:n=>g.exposure=Math.min(100,g.exposure+n),faction:(k,n)=>g.factions[k]+=n};
function choose(txt){const p=menu.choices.find(x=>x.label.includes(txt));assert(p,menu.title+" > "+txt);assert(!p.disabled,p.label);p.action();}
function visit(id,role="workfield"){g.scene="venue";g.venue=id;g.x=role==="npc"?240:130;g.y=role==="npc"?104:143;assert.equal(N.nearby(g)?.role,role);}
function questMenu(mod,txt){mod.menu();choose(txt)}
function reload(){g=JSON.parse(JSON.stringify(g));}
function emit(){console.log("STAGE="+JSON.stringify(g));}
load("vtm-hunters-case.js");const H=window.VTM_HUNTERS_CASE;H.bind(bridge);
for(const d of H.scenes){visit(d.place);questMenu(H,d.title);}
questMenu(H,"Resguardar el informe preliminar");
for(const d of H.checks){visit(d.place);questMenu(H,d.title);}
questMenu(H,"Proteger a los testigos");
for(const d of H.leads){visit(d.place);questMenu(H,d.title);}
questMenu(H,"Resguardar el expediente operativo");assert(H.progress(g).operationalDecision==="secure");reload();assert(H.progress(g).operationalDecision==="secure");emit();