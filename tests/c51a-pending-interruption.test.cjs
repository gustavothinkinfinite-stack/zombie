"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
const window={},ctx=vm.createContext({window,rng:()=>.99});vm.runInContext("Math.random=()=>rng()",ctx);
for(const f of ["vtm-data.js","vtm-mechanics.js","vtm-story.js","vtm-equipment.js","vtm-advanced-tactics.js","vtm-tactics.js","vtm-tactics-ui.js","vtm-save.js"])vm.runInContext(fs.readFileSync(path.join(__dirname,"..",f),"utf8"),ctx);
const T=window.VTM_TACTICS,U=window.VTM_TACTICS_UI,D=window.VTM_DATA,S=window.VTM_SAVE;
const attrs=()=>Object.fromEntries(Object.values(D.attributes).flat().map(n=>[n,5])),skills=()=>Object.fromEntries(Object.values(D.abilities).flat().map(n=>[n,5]));
const win=()=>{let n=0;return()=>n++<10?.99:.01;},low=()=>.01;
let game,dialog,metrics,rngCalls;
function fixture(disciplines={Dominación:1,Presencia:2},place="bastilla",clan="Ventrue"){
 game={version:1,embraced:true,initialDisciplines:{status:"complete"},clock:{night:3,minutes:1250},scene:"venue",venue:place,character:{name:"QA",clan,attr:attrs(),skills:skills(),disciplines,willpower:5,humanity:7},mechanics:{health:7,blood:6,will:5},factions:{},access:{},history:[],exposure:0};
 assert(T.start(game,place).started);metrics={save:0,exposure:0,advance:0,refresh:0,log:0};rngCalls=0;
 U.bind({getGame:()=>game,ask:(title,text,opts)=>dialog={title,text,opts},log:()=>metrics.log++,refresh:()=>metrics.refresh++,save:()=>metrics.save++,advance:n=>{metrics.advance+=n;game.clock.minutes=(game.clock.minutes+n)%1440;},exposure:n=>{metrics.exposure+=n;game.exposure+=n}});
 return game;
}
function randomize(rng=win()){rngCalls=0;ctx.rng=()=>{rngCalls++;return rng();};}
function option(name,rank){U.powersMenu();const choice=dialog.opts.find(x=>x.label.startsWith(name+" ·"));assert(choice);choice.action();return dialog.opts.find(x=>x.label.startsWith("Nivel "+rank+" ·"));}
function order(){const o=option("Dominación",1);assert(!o.disabled);randomize();o.action();assert.equal(game.combat.active.enemy.skipAttack,true);assert.equal(game.mechanics.blood,5);assert.equal(metrics.save,1);}
function stable(fn,label){const before=JSON.stringify([game,metrics,rngCalls]);fn();assert.equal(JSON.stringify([game,metrics,rngCalls]),before,label);}
const groups=[],test=(n,f)=>groups.push([n,f]);
test("Dos interrupciones puras no pueden competir por el mismo efecto",()=>{
 fixture();order();const p=option("Presencia",2);assert.equal(p.disabled,true);assert.match(p.label,/interrupción pendiente/);
 randomize();stable(p.action,"forced disabled callback");let n=0;stable(()=>{const r=T.cast(game,"Presencia",1,()=>{n++;return .99;});assert(r.error);},"direct blocked");assert.equal(n,0);assert.equal(game.mechanics.powerHistory["3|Presencia|2"],undefined);
});
test("Callback capturado antes de Orden no puede gastar tras su éxito",()=>{
 fixture();const stale=option("Presencia",2);assert(!stale.disabled);order();randomize();stable(stale.action,"detached callback");
});
test("Tras una interrupción efectiva, siguiente poder es legítimo; el fallo previo no bloquea",()=>{
 fixture();order();const store=new Map,shim={getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)};
 assert(S.save(shim,"qa",game,D.clans));game=S.load(shim,"qa",D.clans).game;assert.equal(game.combat.active.enemy.skipAttack,true);assert(option("Presencia",2).disabled);
 U.battleMenu();randomize(low);dialog.opts.find(x=>x.label.startsWith("Defender y esquivar")).action();assert.equal(game.combat.active.enemy.skipAttack,false);assert.equal(game.combat.active.round,2);assert.match(dialog.text,/pierde su acción por un poder sobrenatural/);
 const p=option("Presencia",2);assert(!p.disabled);randomize();p.action();assert.equal(game.mechanics.blood,4);assert.equal(game.combat.active.enemy.skipAttack,true);assert.equal(game.mechanics.powerHistory["3|Presencia|2"],true);assert.equal(metrics.exposure,6);
 fixture();randomize(low);option("Dominación",1).action();assert(!game.combat.active.enemy.skipAttack);assert.equal(game.mechanics.blood,5);assert(!option("Presencia",2).disabled);
});
test("Transferencia, especiales y lectura independiente conservan condiciones",()=>{
 fixture({Dominación:1,Taumaturgia:4,Auspex:2},"bastilla","Tremere");order();const transfer=T.catalog(game,"Taumaturgia")[3];assert(transfer.available);let r=T.cast(game,"Taumaturgia",3,win());assert(r.opposed.success&&r.changed.restored===3);assert.equal(game.mechanics.blood,6);assert(game.combat.active.enemy.vitaeTransferUsed);assert(game.combat.active.enemy.skipAttack);
 r=T.cast(game,"Auspex",1,win());assert(r.opposed.success&&r.changed.readAttack===1);assert(game.combat.active.enemy.skipAttack);
 for(const [discipline,rank,place] of [["Animalismo",3,"bapthiste"],["Dementación",2,"bastilla"]]){
  fixture({Dominación:1,[discipline]:rank},place,discipline==="Animalismo"?"Nosferatu":"Malkavian");game.combat.active.enemy.health=3;order();const c=T.catalog(game,discipline)[rank-1];assert(!c.available);assert.match(c.reason,/incompatible/);randomize();stable(()=>assert(T.cast(game,discipline,rank-1,()=>{throw Error("unexpected roll");}).error),"special existing gate");
 }
});
let fails=0;for(const [name,fn] of groups){try{fn();console.log("PASS",name);}catch(e){fails++;console.error("FAIL",name,e.message);}}if(fails)process.exitCode=1;
