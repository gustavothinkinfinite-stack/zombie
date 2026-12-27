"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const load=(files)=>{const window={};for(const f of files)vm.runInNewContext(fs.readFileSync(path.join(__dirname,"..",f),"utf8"),{window});return window;};
const base=["vtm-data.js","vtm-content.js","vtm-npcs.js","vtm-urban-layout.js","vtm-shops.js","vtm-districts.js","vtm-physics.js","vtm-save.js","vtm-mechanics.js","vtm-vitae.js","vtm-story.js"];
const src=fs.readFileSync(path.join(__dirname,"..","vtm-game.js"),"utf8");
function block(a,b){const i=src.indexOf(a),j=src.indexOf(b,i+1);assert.ok(i>=0&&j>i,a);return src.slice(i,j);}
const good={success:true,dice:[9,9],net:2,count:2,modifiers:""};
const bad={success:false,dice:[1],net:0,count:1,modifiers:""};
function fixture(w,clan="Toreador",embraced=true){
 const g={version:1,character:{clan,backgrounds:{Recursos:2},disciplines:embraced?Object.fromEntries(w.VTM_DATA.clans[clan].disciplines.map(n=>[n,1])):{},willpower:5,humanity:7,virtues:{Autocontrol:3,Coraje:3}},initialDisciplines:{status:embraced?"complete":null},embraced,scene:"district",district:"hemeroteca",x:240,y:195,clock:{night:1,minutes:1230},mechanics:{blood:4,will:5,health:7},access:{},exposure:20,arc:{visited:[],clues:[],outcome:null},story:{},districtNotes:{},factions:{},npcRelations:{},cityPos:{x:200,y:155},flags:{}};
 w.VTM_MECHANICS.init(g);w.VTM_VITAE.init(g);w.VTM_STORY.init(g);return g;
}
function harness(w){
 const P=w.VTM_PHYSICS,ST=w.VTM_STORY,S=w.VTM_SAVE,M=w.VTM_MECHANICS,V=w.VTM_VITAE,T=w.VTM_DISTRICTS,N=w.VTM_NPCS,D=w.VTM_DATA;
 const storage=new Map(),shim={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},key="cronicas-paris-ghoul-v1";
 let roll=good;
 const ctx={window:w,D,T,N,P,ST,M,VITAE:V,game:fixture(w),CITY:w.VTM_CITY_LIFE||null,CIV:w.VTM_CITY_CONSEQUENCES||null,C: w.VTM_CONTENT,REACT:null,REGION:null,CHASE:null,visualTime:0,walkTarget:null,walkRoute:[],keys:new Set(),npcIsPresent:()=>true,meetNPC:()=>{},inspectLocationActions:()=>{},civilFollowerMenu:()=>false,log:()=>{},hud:()=>{},save:()=>{},notice:()=>{},askMenu:(title,body,options)=>ctx.dialog={title,body,options},advanceClock:n=>ctx.game.clock.minutes+=n,exposure:n=>ctx.game.exposure=Math.max(0,Math.min(100,ctx.game.exposure+n)),diceProfile:()=>({count:2}),dicePool:()=>roll,traitsMenu:()=>{},traitsResult:(t,r)=>ctx.result=r,COURT:{hunting:()=>null},SU:{checkHunger:()=>{}}};
 ctx.physicsScene=()=>P.sceneFor(ctx.game);ctx.pilotRoom=()=>w.VTM_URBAN_LAYOUT?.rooms?.["venue:"+ctx.game.venue]||null;
 function choose(prefix){const o=ctx.dialog.options.find(o=>o.label.startsWith(prefix));assert.ok(o,prefix);assert.ok(!o.disabled,prefix);o.action();}
 function reach(scene,predicate,center,radius=50){if(["district","venue"].includes(scene))scene=P.sceneFor(ctx.game);for(let r=0;r<=radius;r+=4)for(let i=0;i<16;i++){const a=i*Math.PI/8,p={x:center.x+Math.cos(a)*r,y:center.y+Math.sin(a)*r};if(!P.canStand(scene,p.x,p.y)||!predicate({...ctx.game,...p}))continue;const path=P.path(scene,{x:ctx.game.x,y:ctx.game.y},p),end=path.at(-1);if(end&&predicate({...ctx.game,...end})&&P.canStand(scene,end.x,end.y)){Object.assign(ctx.game,end);return;}}assert.fail("No approach");}
 function save(){assert.ok(S.save(shim,key,ctx.game,D.clans));ctx.game=S.load(shim,key,D.clans).game;}
 return {ctx,choose,reach,save,roll:r=>roll=r};
}
// START hunt
{
 const w=load([...base,"vtm-city-consequences.js"]),{ctx,choose,reach,save}=harness(w);
 w.VTM_CITY_CONSEQUENCES.init(ctx.game);
 vm.createContext(ctx);vm.runInContext(block("function districtInteract(){"," function locationAction")+block("function enterVenue(location){"," function venueInteract")+block("function venueInteract(){"," function reportQuest")+block("function traitsHunt(focus=false){"," function traitsWill"),ctx);
 reach("district",p=>w.VTM_DISTRICTS.nearby(p)?.type==="venue",w.VTM_URBAN_LAYOUT.byId.hemeroteca.anchors.venue);const returnPos={x:ctx.game.x,y:ctx.game.y};ctx.districtInteract();assert.equal(ctx.game.scene,"venue");assert.match(w.VTM_VITAE.huntAccess(ctx.game),/Acercate/);const b=ctx.game.mechanics.blood;
 ctx.traitsHunt();assert.match(ctx.dialog.body,/Acercate/);assert.equal(ctx.game.mechanics.blood,b);
 reach("venue",p=>w.VTM_NPCS.nearby(p)?.role==="display",w.VTM_URBAN_LAYOUT.rooms["venue:hemeroteca"].anchors.display);assert.equal(w.VTM_VITAE.huntAccess(ctx.game),null);ctx.venueInteract();assert.match(ctx.dialog.body,/Vitae/);choose("Consultar la caza del lugar");choose("Contener la Bestia");assert.equal(ctx.game.mechanics.blood,b+2);assert.match(w.VTM_VITAE.huntAccess(ctx.game),/esta noche/);save();
 reach("venue",p=>w.VTM_NPCS.nearby(p)?.role==="exit",w.VTM_URBAN_LAYOUT.rooms["venue:hemeroteca"].door);ctx.venueInteract();assert.equal(ctx.game.scene,"district");assert.equal(ctx.game.district,"hemeroteca");assert.ok(Math.hypot(ctx.game.x-returnPos.x,ctx.game.y-returnPos.y)<20);assert.ok(w.VTM_PHYSICS.canStand(w.VTM_PHYSICS.sceneFor(ctx.game),ctx.game.x,ctx.game.y));
 ctx.game=fixture(w,"Ventrue");ctx.game.scene="venue";ctx.game.venue="tuneles";{const a=w.VTM_URBAN_LAYOUT.rooms["venue:tuneles"].anchors.display;ctx.game.x=a.x;ctx.game.y=a.y;}assert.match(w.VTM_VITAE.huntAccess(ctx.game),/Ventrue/);
 ctx.game=fixture(w,"Brujah",false);assert.equal(w.VTM_VITAE.huntSignal(ctx.game),null);assert.match(w.VTM_VITAE.huntAccess(ctx.game),/Vástago/);
 console.log("OK: caza por rol display, rechazo fuera de alcance/Ventrue/ghoul, guardado y retorno real a puerta.");
}
// END hunt
// START surveillance
{
 const w=load([...base,"vtm-city-consequences.js","vtm-city-life.js","vtm-hunters.js"]),{ctx,choose,reach,save,roll}=harness(w);
 w.VTM_CITY_CONSEQUENCES.init(ctx.game);ctx.game.cityConsequences.heat.hemeroteca=75;ctx.game.exposure=75;
 w.VTM_CITY_LIFE.bind({getGame:()=>ctx.game,ask:ctx.askMenu,roll:()=>bad,exposure:ctx.exposure,log:()=>{},refresh:()=>{},save:()=>{},advance:ctx.advanceClock});
 vm.createContext(ctx);vm.runInContext(block("function districtInteract(){"," function locationAction"),ctx);
 reach("district",p=>w.VTM_DISTRICTS.nearby(p)?.detail?.id==="prensa",w.VTM_URBAN_LAYOUT.byId.hemeroteca.anchors.prensa);const before=ctx.game.clock.minutes;ctx.districtInteract();assert.match(ctx.dialog.body,/identidad/);choose("Investigar la señal desconocida");assert.equal(ctx.game.clock.minutes,before+8);assert.equal(w.VTM_CITY_LIFE.surveillanceEpisode(ctx.game).outcome,"noticed");assert.equal(ctx.game.cityConsequences.repression.cells.hemeroteca.points,1);save();
 ctx.districtInteract();assert.equal(ctx.dialog.options.some(o=>o.label.startsWith("Investigar la señal")),false);
 ctx.game.clock.night++;ctx.game.clock.minutes=1230;w.VTM_CITY_CONSEQUENCES.tick(ctx.game);assert.ok(w.VTM_HUNTERS.source(ctx.game));assert.equal(w.VTM_HUNTERS.summary(ctx.game).active,false);save();
 // Second decision at another location: withdrawal records no identity or movement.
 ctx.game.scene="district";ctx.game.district="bastilla";ctx.game.x=240;ctx.game.y=195;ctx.game.cityConsequences.heat.bastilla=75;
 reach("district",p=>w.VTM_DISTRICTS.nearby(p)?.detail?.id==="graffiti",{x:115,y:157});const pos={x:ctx.game.x,y:ctx.game.y};ctx.districtInteract();choose("Retirarte sin intervenir");assert.equal(w.VTM_CITY_LIFE.surveillanceEpisode(ctx.game).outcome,"avoided");assert.equal(ctx.game.x,pos.x);assert.equal(ctx.game.y,pos.y);save();assert.equal(w.VTM_CITY_LIFE.surveillanceEpisode(ctx.game).outcome,"avoided");
 console.log("OK: señales físicas, investigación fallida, episodio persistente, retirada sin teleport y sin identidad.");
}
// END surveillance