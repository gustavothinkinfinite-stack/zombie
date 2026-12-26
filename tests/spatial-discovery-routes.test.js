"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const window={};for(const f of ["vtm-data.js","vtm-content.js","vtm-npcs.js","vtm-urban-layout.js","vtm-shops.js","vtm-districts.js","vtm-physics.js","vtm-case-interiors.js","vtm-case-actors.js","vtm-save.js","vtm-story.js"])vm.runInNewContext(fs.readFileSync(path.join(__dirname,"..",f),"utf8"),{window});
const D=window.VTM_DATA,C=window.VTM_CONTENT,T=window.VTM_DISTRICTS,P=window.VTM_PHYSICS,K=window.VTM_SHOPS,CI=window.VTM_CASE_INTERIORS,ACT=window.VTM_CASE_ACTORS,ST=window.VTM_STORY,S=window.VTM_SAVE;
const storage=new Map(),shim={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},key="cronicas-paris-ghoul-v1";
function reachable(scene,start,condition,center,radius=40){
 for(let radius2=0;radius2<=radius;radius2+=4)for(let i=0;i<16;i++){const angle=i/16*Math.PI*2,p={x:center.x+Math.cos(angle)*radius2,y:center.y+Math.sin(angle)*radius2};
  if(!P.canStand(scene,p.x,p.y)||!condition(p))continue;
  const route=P.path(scene,start,p),end=route.at(-1);
  if(end&&condition(end)&&P.canStand(scene,end.x,end.y))return end;
 }
 return null;
}
// Current logical geometry, including eight districts and 16 shops.
let count=0;
for(const d of T.defs){
 const layout=window.VTM_URBAN_LAYOUT?.byId?.[d.id],start=layout?.spawn||{x:240,y:195},scene=P.sceneFor({scene:"district",district:d.id}),check=(center,predicate,r=40)=>{const end=reachable(scene,start,p=>predicate(T.nearby({district:d.id,...p})),center,r);assert.ok(end,d.id+" "+JSON.stringify(center));count++;return end;};
 check(layout?.anchors?.venue||{x:240,y:122},x=>x?.type==="venue");
 check(layout?.anchors?.map||{x:83,y:263},x=>x?.type==="map");
 for(const s of K.byDistrict[d.id])check(s,x=>x?.type==="shop"&&x.shop.id===s.id);
 for(const note of d.details)check(note,x=>x?.type==="note"&&x.detail.id===note.id);
 for(const dir of ["north","south","west","east"])if(T.neighbour(d.id,dir)){
  check(layout?.exits?.[dir]||T.exits[dir],x=>x?.type==="neighbour"&&x.dir===dir);
  const a=T.arrival(dir,T.neighbour(d.id,dir),d.id);
  assert.ok(dir==="north"?a.y>150:dir==="south"?a.y<150:dir==="east"?a.x<240:a.x>240);
 }
}
// Venue/residence object approach circles, not centers of furniture.
for(const [scene,start,anchors] of [["house",{x:240,y:220},[{x:240,y:98,r:62},{x:240,y:269,r:45},{x:44,y:233,r:47},{x:436,y:233,r:47},...C.residenceObjects.house.map(o=>({...o,r:52}))]],["study",{x:240,y:260},C.residenceObjects.study.map(o=>({...o,r:52}))],["quarters",{x:240,y:260},C.residenceObjects.quarters.map(o=>({...o,r:52}))],["venue",{x:240,y:237},[{x:240,y:270,r:42},{x:130,y:143,r:55},{x:240,y:104,r:60},{x:350,y:146,r:55}]]]){
 for(const a of anchors){const pos=reachable(scene,start,p=>Math.hypot(p.x-a.x,p.y-a.y)<a.r,a,a.r);assert.ok(pos,scene+" "+JSON.stringify(a));count++;}
}
for(const id of ["case-apartment","case-garage","case-hideout"]){
 const scene=CI.byId(id);
 for(const a of scene.spots){const pos=reachable(id,scene.start,p=>CI.nearest({scene:id,...p})?.id===a.id,a,a.range);assert.ok(pos,id+"/"+a.id);count++;}
 const g={scene:id,clock:{night:1},elizabeth:{status:"active"}};for(const actor of ACT.ensure(g,id,P)){assert.ok(P.canStand(id,actor.state.x,actor.state.y));count++;}
}
// Actual district interaction dispatch, only when physically near the named points.
// Movement is through route endpoints in current collision model, not arbitrary jumps.
let game={version:1,character:{clan:"Toreador",backgrounds:{Contactos:2},disciplines:{},willpower:3,humanity:7},embraced:false,activeQuest:"archivos",questIndex:0,scene:"district",district:"hemeroteca",x:window.VTM_URBAN_LAYOUT.byId.hemeroteca.spawn.x,y:window.VTM_URBAN_LAYOUT.byId.hemeroteca.spawn.y,clock:{night:1,minutes:1230},arc:{clues:[],findings:{},outcome:null},districtNotes:{},story:{xp:4,totalXp:4}};
const source=fs.readFileSync(path.join(__dirname,"..","vtm-game.js"),"utf8"),start=source.indexOf("function districtInteract(){"),end=source.indexOf(" function locationAction",start);
assert.ok(start>=0&&end>start);let ctx={T,D,P,ST,game,log:()=>{},hud:()=>{},save:()=>{},askMenu:()=>{},advanceClock:n=>ctx.game.clock.minutes+=n,enterDistrict:(id,pos)=>{ctx.game.district=id;ctx.game.x=pos.x;ctx.game.y=pos.y;},civilFollowerMenu:()=>false,notice:()=>{},REACT:null,REGION:null,CHASE:null,CIV:null,CITY:null,HUNTERS:null,VITAE:null};
vm.createContext(ctx);vm.runInContext(source.slice(start,end),ctx);
function walk(center,predicate,radius=40){const p=reachable(P.sceneFor(ctx.game),{x:ctx.game.x,y:ctx.game.y},p=>predicate(T.nearby({...ctx.game,...p})),center,radius);assert.ok(p);Object.assign(ctx.game,p);ctx.districtInteract();}
function save(){assert.ok(S.save(shim,key,ctx.game,D.clans));ctx.game=S.load(shim,key,D.clans).game;}
assert.equal(ST.spatialNote(ctx.game,"hemeroteca","prensa"),null); // not near
walk(T.points("hemeroteca").find(x=>x.id==="prensa"),x=>x?.type==="note"&&x.detail.id==="prensa");assert.equal(ST.spatialDiscovery(ctx.game).stage,"streets");
walk(T.points("hemeroteca").find(x=>x.id==="biblioteca"),x=>x?.type==="note"&&x.detail.id==="biblioteca");assert.equal(ST.spatialDiscovery(ctx.game).stage,"crossing");save();
assert.equal(ST.spatialCrossing(ctx.game,"hemeroteca","policia","south"),false); // wrong physical position
walk(window.VTM_URBAN_LAYOUT.byId.hemeroteca.exits.south,x=>x?.type==="neighbour"&&x.dir==="south");assert.equal(ctx.game.district,"policia");assert.ok(ctx.game.y<150);assert.equal(ST.spatialDiscovery(ctx.game).stage,"archive");save();
walk(T.points("policia").find(x=>x.id==="expedientes"),x=>x?.type==="note"&&x.detail.id==="expedientes");assert.equal(ST.spatialDiscovery(ctx.game).stage,"ready");save();
ctx.game.scene="venue";ctx.game.venue="policia";assert.ok(ST.earlySourcePaths(ctx.game,"policia").some(p=>p.id==="spatial"));assert.equal(ctx.game.arc.clues.length,0);
assert.ok(ST.recordEarlySource(ctx.game,"policia","spatial",{success:true}).verified);assert.equal(ctx.game.arc.clues.length,1);assert.equal(ST.spatialDiscovery(ctx.game).stage,"used");assert.equal(ctx.game.story.xp,4);
save();assert.equal(ST.earlySourcePaths(ctx.game,"policia").length,0);
// Old notes are not treated as proof of a route and old clue is not lost.
delete ctx.game.story.spatialDiscovery;ctx.game.districtNotes={"hemeroteca:prensa":true,"hemeroteca:biblioteca":true,"policia:expedientes":true};save();assert.equal(ST.spatialDiscovery(ctx.game),null);assert.equal(ctx.game.arc.clues.length,1);
console.log("OK: "+count+" actual physical approaches; route discovery Hemeroteca→Archivo via south edge, save/legacy, no teleport or duplicated evidence.");