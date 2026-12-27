"use strict";
const fs=require("fs"),vm=require("vm"),assert=require("assert"),window={};
let g=JSON.parse(fs.readFileSync(process.argv[2]||"stage.json","utf8"))[1];g.scene="paris";g.venue=null;
const elements=new Map(),listeners={};
function el(id=""){
 const e={events:{},classList:{contains:()=>false,add(){},remove(){}},focus(){},addEventListener(n,fn){this.events[n]=fn},parentNode:{insertBefore(){}},nextSibling:null};
 Object.defineProperty(e,"id",{get(){return id},set(v){id=v;elements.set(v,e)}});
 let html="";Object.defineProperty(e,"innerHTML",{get(){return html},set(v){html=v;for(const match of v.matchAll(/id="([^"]+)"/g))if(!elements.has(match[1]))el(match[1]);}});
 if(id)elements.set(id,e);return e;
}
el("journalBtn");el("play");
const document={readyState:"loading",getElementById:id=>elements.get(id)||null,createElement:()=>el(),body:{appendChild(){}},querySelectorAll:()=>[],addEventListener:(n,fn)=>listeners[n]=fn};
const ct=vm.createContext({window,document,localStorage:{getItem(){return null}}});
for(const f of ["vtm-arcs.js","vtm-npcs.js","vtm-politics.js","vtm-parker-politics.js","vtm-parker-dossier.js"])vm.runInContext(fs.readFileSync(f,"utf8"),ct);
window.VTM_PARKER_DOSSIER.bind({getGame:()=>g,save(){throw Error("read mutated save")},advance(){throw Error("read advanced")},refresh(){}});
listeners.DOMContentLoaded();elements.get("ep-open").events.click();
let html=elements.get("ep-body").innerHTML;assert(html.includes("La custodia se acuerda en persona"));assert(html.includes("Protección discreta de testigos"));assert(html.includes("Guardiana del Elíseo"));assert(html.includes("Garantía negociada con Lucien"));assert(!html.includes("data-protect"));assert(!g.parkerPolitics.protection);
g.parkerPolitics.protection="lucien";g.parkerPolitics.flags.testigos=true;const prior={...g.factions},exposure=g.exposure;elements.get("ep-open").events.click();html=elements.get("ep-body").innerHTML;assert(html.includes("Protección elegida: Garantía negociada con Lucien"));assert(!html.includes("data-protect"));assert.deepEqual(g.factions,prior);assert.equal(g.exposure,exposure);
console.log("C29A Dossier PASS: remote reading, directions, old decision remains visible, no mutation button/cost");
