"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const window={};const context=vm.createContext({window});for(const f of ["vtm-data.js","vtm-npcs.js","vtm-arcs.js","vtm-mechanics.js","vtm-story.js","vtm-tactics.js","vtm-shops.js","vtm-urban-layout.js","vtm-world-powers.js","vtm-world-powers-ui.js"])vm.runInContext(fs.readFileSync(path.join(__dirname,"..",f),"utf8"),context);
const W=window.VTM_WORLD_POWERS,U=window.VTM_WORLD_POWERS_UI;
let game,dialog,metrics;const proof={net:8,dice:Array(8).fill(10),success:true};
function fixture(name="Auspex",minutes=1300,kind="district"){
 game={embraced:true,initialDisciplines:{status:"complete"},clock:{night:2,minutes},character:{clan:"Toreador",disciplines:{[name]:3},humanity:7,willpower:5,virtues:{Conciencia:3,Autocontrol:3,Coraje:3}},mechanics:{blood:8,will:5,health:7},scene:kind,district:"policia",venue:"policia",x:200,y:180,arc:{clues:[],visited:[]},activeQuest:"archivos"};
 if(kind==="venue")Object.assign(game,window.VTM_URBAN_LAYOUT.rooms["venue:policia"].anchors.workfield);
 if(kind==="sidevenue"){game.sidevenue="hemeroteca-libreria";Object.assign(game,window.VTM_URBAN_LAYOUT.rooms["sidevenue:hemeroteca-libreria"].anchors.clerk);game.localPlaces={[game.sidevenue]:{met:true}};}
 metrics={roll:0,advance:0,save:0,refresh:0,exposure:0,observed:0};
 U.bind({getGame:()=>game,ask:(t,b,o)=>dialog=o,roll:()=>{metrics.roll++;return proof},advance:n=>{metrics.advance+=n;game.clock.minutes=(game.clock.minutes+n)%1440},save:()=>metrics.save++,refresh:()=>metrics.refresh++,log:()=>{},exposure:n=>metrics.exposure+=n,observedPower:()=>metrics.observed++,actions:()=>{}});
 return game;
}
function option(name){U.menu();return dialog.find(x=>x.label.includes(name));}
function unchanged(fn,label){const before=JSON.stringify([game,metrics]);fn();assert.equal(JSON.stringify([game,metrics]),before,label);}
const groups=[];
function test(name,fn){groups.push([name,fn]);}
test("tiempo insuficiente y luz no gastan ni lanzan dados",()=>{
 for(const name of ["Auspex","Celeridad","Ofuscación","Protean","Taumaturgia","Potencia","Presencia","Dominación","Dementación"]){
  const kind=["Presencia","Dominación","Dementación"].includes(name)?"sidevenue":["Taumaturgia","Potencia"].includes(name)?"venue":"district";
  for(const minute of [353,360,1079]){fixture(name,minute,kind);if(name==="Potencia"){game.venue="passy";Object.assign(game,window.VTM_URBAN_LAYOUT.rooms["venue:passy"].anchors.workfield);}assert.match(W.available(game,name),/tiempo|alba/i,name+" "+minute);const o=option(name);assert(o?.disabled);unchanged(o.action,name);unchanged(()=>assert(W.use(game,name,proof).error),name+" direct");}
 }
});
test("callback caduca al cambiar minuto o recinto con mismo id",()=>{
 for(const change of [g=>g.clock.minutes++,g=>{g.scene="venue";Object.assign(g,window.VTM_URBAN_LAYOUT.rooms["venue:policia"].anchors.workfield);},g=>g.clock.night++,g=>{game=JSON.parse(JSON.stringify(g))}]){
  fixture();const o=option("Auspex");assert(!o.disabled);change(game);unchanged(o.action,"captured");
 }
});
test("ocho minutos exactos y tránsito medianoche conservan efectos",()=>{
 for(const minute of [352,1436,1300]){fixture("Auspex",minute);const o=option("Auspex");assert(!o.disabled);o.action();assert.equal(metrics.roll,1);assert.equal(metrics.advance,8);assert.equal(metrics.save,1);assert.equal(game.mechanics.blood,7);assert.equal(game.mechanics.tokens.pista,1);assert.equal(game.arc.clues.length,0);unchanged(o.action,"duplicate");}
 fixture("Auspex",1300,"venue");const o=option("Auspex");assert(!o.disabled);o.action();assert(game.arc.clues.includes("policia"));assert.equal(game.mechanics.blood,7);
});
test("orientación fauna, pasivos y Ghoul conservados",()=>{
 fixture("Fortaleza",355);assert.match(W.available(game,"Fortaleza"),/permanente/);
 fixture("Animalismo",355);assert.match(W.available(game,"Animalismo"),/fauna concreta/);
 fixture("Auspex",1300);game.embraced=false;assert.match(W.available(game,"Auspex"),/Abrazo/);
});
let bad=0;for(const [name,fn] of groups){try{fn();console.log("PASS",name);}catch(e){bad++;console.error("FAIL",name,e.message);}}if(bad)process.exitCode=1;
