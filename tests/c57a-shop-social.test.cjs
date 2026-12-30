"use strict";
const vm=require("vm"),fs=require("fs"),path=require("path"),assert=require("node:assert/strict");
const root=path.resolve(process.argv[2]||path.join(__dirname,"..")),window={},c=vm.createContext({window});
for(const f of ["vtm-data.js","vtm-arcs.js","vtm-urban-layout.js","vtm-shops.js","vtm-mechanics.js","vtm-economy.js","vtm-contacts.js"])vm.runInContext(fs.readFileSync(path.join(root,f),"utf8"),c,{filename:f});
const K=window.VTM_SHOPS,H=window.VTM_CONTACTS,M=window.VTM_MECHANICS,ECON=window.VTM_ECONOMY,A=window.VTM_ARCS,shop=K.byId["hemeroteca-libreria"];
assert(shop);
let g,dialog,saves,rolls;
function fixture(health=7,follow=false){
 const a=window.VTM_URBAN_LAYOUT.rooms["sidevenue:"+shop.id].anchors.clerk;
 g={character:{clan:"Toreador",willpower:5,backgrounds:{Recursos:0},disciplines:{}},clock:{night:6,minutes:1250},scene:"sidevenue",district:shop.district,sidevenue:shop.id,x:a.x,y:a.y,embraced:true,initialDisciplines:{status:"complete"},mechanics:{health,blood:5,will:3},exposure:30,localClues:[],localPlaces:{[shop.id]:{entered:true,met:true,decision:follow?"help":null}},factions:{[shop.faction]:0},history:[],contactMemory:{},contactIntroductions:{},contactLeads:[]};
 M.init(g);ECON.init(g);
 if(follow){H.remember(g,shop,"help");g.clock.night++;H.tick(g);}
 saves=rolls=0;c.game=g;assert.equal(K.nearest(g).type,"clerk");return g;
}
Object.assign(c,{K,H,M,ECON,A,CITY:null,WORLD:null,REACT:null,REGION:null,ECONUI:{market(){}},WORLDUI:{menu(){}},CASES:null,ST:{},visualTime:0,clamp:(n,a,b)=>Math.min(b,Math.max(a,n)),notice(){},shopCaseChoices:()=>[],log(){},hud(){},save(){saves++;},updateFactionHud(){},advanceClock(n){g.clock.minutes+=n;saves++;},exposure(n){g.exposure+=n;},dicePool(){rolls++;return{success:true,dice:[9],net:1};},askMenu:(title,body,options)=>{dialog={title,body,options};}});
const src=fs.readFileSync(path.join(root,"vtm-game.js"),"utf8");
const s1=src.slice(src.indexOf(" function shopStatus(shop){"),src.indexOf(" function resolveLocalCase("));
const s2=src.slice(src.indexOf(" function shopInteract(){"),src.indexOf(" function civilFollowerMenu(){"));
const s3=src.slice(src.indexOf(" function increaseFaction("),src.indexOf(" function updateFactionHud()"));
vm.runInContext([s1,s2,s3].join("\n"),c,{filename:"actual shop interaction + localAction + faction function"});
function open(t){c.shopInteract();return dialog.options.find(x=>x.label.includes(t));}
function state(){return {scene:g.scene,health:g.mechanics.health,minute:g.clock.minutes,cash:g.economy.cash,standing:g.factions[shop.faction],decision:g.localPlaces[shop.id].decision,contact:g.contactMemory[shop.id],exposure:g.exposure,localClues:g.localClues,saves,rolls};}

const rejected=fn=>{const before=JSON.stringify({g,saves,rolls});fn();assert.equal(JSON.stringify({g,saves,rolls}),before);};
for(const t of ["Ofrecer ayuda","Preguntar con discreción","Presionar al encargado"]){
 fixture(0);const op=open(t);assert(op.disabled);assert.match(op.label,/incapacitado/);rejected(()=>op.action());rejected(()=>c.localAction(shop,"help"));assert(!g.localPlaces[shop.id].decision);
}
for(const t of ["Pedir discreción","Solicitar una presentación","Escuchar qué se comenta"]){
 fixture(0,true);const op=open(t);assert(op.disabled);rejected(()=>op.action());
}
for(const change of [()=>fixture(),()=>g.clock.minutes++,()=>g.clock.night++,()=>g.scene="district",()=>g.sidevenue="passy-anticuario",()=>g.x+=1,()=>g.y+=1,()=>g.district="passy",()=>g.mechanics.health=0,()=>g.combat={active:{}},()=>g.localPlaces[shop.id]={...g.localPlaces[shop.id]},()=>c.shopInteract()]){
 fixture();const op=open("Ofrecer ayuda");assert(op&&!op.disabled);change();rejected(()=>op.action());
}
fixture(7,true);let op=open("Pedir discreción");g.scene="district";g.sidevenue=null;rejected(()=>op.action());assert.equal(g.contactMemory[shop.id].followup,"ready");assert.equal(g.exposure,30);
fixture();op=open("Ofrecer ayuda");op.action();assert.equal(g.economy.cash,44);assert.equal(g.factions[shop.faction],2);assert.equal(g.clock.minutes,1259);assert.equal(g.contactMemory[shop.id].followup,"pending");rejected(()=>op.action());
fixture();op=open("Presionar al encargado");op.action();assert.equal(g.exposure,37);assert.equal(g.factions[shop.faction],-2);assert.equal(g.localClues[0],shop.id);assert.equal(g.contactMemory[shop.id].trust,-2);assert.equal(g.clock.minutes,1259);
fixture();op=open("Preguntar con discreción");op.action();assert.equal(rolls,1);assert.equal(g.localClues[0],shop.id);assert.equal(g.clock.minutes,1259);assert.equal(g.contactMemory[shop.id].trust,1);
fixture(7,true);op=open("Pedir discreción");op.action();assert.equal(g.exposure,24);assert.equal(g.contactMemory[shop.id].followup,"settled");rejected(()=>op.action());op=open("Escuchar qué se comenta");op.action();assert.equal(g.contactMemory[shop.id].newsHeard,1);rejected(()=>op.action());
fixture();g.embraced=false;op=open("Ofrecer ayuda");op.action();assert.equal(g.economy.cash,44);
console.log("PASS C57A: actual physical clerk menu; incapacity guards initial/followup/news, stale contexts, valid help/inquiry/pressure/followup/news and Ghoul unchanged");
