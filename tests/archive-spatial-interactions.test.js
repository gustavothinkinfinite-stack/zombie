"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const window={};for(const f of ["vtm-data.js","vtm-content.js","vtm-npcs.js","vtm-urban-layout.js","vtm-shops.js","vtm-physics.js","vtm-save.js","vtm-story.js","vtm-conspiracy.js","vtm-post-verdict.js"])vm.runInNewContext(fs.readFileSync(path.join(__dirname,"..",f),"utf8"),{window});
const D=window.VTM_DATA,C=window.VTM_CONTENT,N=window.VTM_NPCS,K=window.VTM_SHOPS,P=window.VTM_PHYSICS,ST=window.VTM_STORY,CONSP=window.VTM_CONSPIRACY,S=window.VTM_SAVE;
const storage=new Map(),shim={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},key="cronicas-paris-ghoul-v1";
const good={success:true,net:2,dice:[9,9]},bad={success:false,net:0,dice:[1]};
let roll=good,checks=[],ctx={D,C,N,K,P,ST,CONSP,POST:window.VTM_POST_VERDICT,game:null,visualTime:0,CITY:null,VITAE:null,H:null,REACT:null,REGION:null,ELI:null,HCASE:null,EQUIP:{OFFERS:{}},TACT:{ENEMIES:{}},POL:{tasksAt:()=>[]},SU:{},COURTUI:{},personalAtLocation:()=>[],questObj:()=>null,shopCaseChoices:()=>[],shopStatus:s=>ctx.game.localPlaces[s.id],log:()=>{},hud:()=>{},save:()=>{},advanceClock:n=>ctx.game.clock.minutes+=n,askMenu:(title,body,options)=>ctx.dialog={title,body,options},notice:()=>{},npcIsPresent:()=>true,meetNPC:()=>{},exitShop:()=>{ctx.game.scene="district";}};
CONSP.bind({getGame:()=>ctx.game,ask:ctx.askMenu,roll:(a,b,d)=>{checks.push([a,b,d]);return roll;},advance:ctx.advanceClock,save:()=>{},refresh:()=>{},log:()=>{}});
const file=fs.readFileSync(path.join(__dirname,"..","vtm-game.js"),"utf8");
const clips=[["function shopSocialReason(shop){"," function localAction("],["function shopInteract(){"," function civilFollowerMenu"],["function postVerdictAt(){"," function npcState"],["function venueInteract(){"," function reportQuest"]];
vm.createContext(ctx);vm.runInContext(clips.map(([a,b])=>{const i=file.indexOf(a),j=file.indexOf(b,i+1);assert.ok(i>=0&&j>i);return file.slice(i,j);}).join("\n"),ctx);
function save(){assert.ok(S.save(shim,key,ctx.game,D.clans));ctx.game=S.load(shim,key,D.clans).game;}
function init(){
 ctx.game={version:1,character:{clan:"Toreador",backgrounds:{},disciplines:{},willpower:4,humanity:7},embraced:false,scene:"sidevenue",sidevenue:"hemeroteca-libreria",x:240,y:250,clock:{night:1,minutes:1230},story:{xp:3,totalXp:3},localPlaces:{"hemeroteca-libreria":{entered:true,inspected:false}},flags:{},mechanics:{health:7,blood:0},principado:{dossier:true},access:{elysee:true},conspiracy:{started:false}};
}
function reach(scene,target,center,radius){scene=P.sceneFor(ctx.game)||scene;
 for(let r=0;r<=radius;r+=4)for(let i=0;i<16;i++){
  const angle=i*Math.PI/8,p={x:center.x+Math.cos(angle)*r,y:center.y+Math.sin(angle)*r};
  if(!P.canStand(scene,p.x,p.y)||!target({...ctx.game,...p}))continue;
  const route=P.path(scene,{x:ctx.game.x,y:ctx.game.y},p),end=route.at(-1);
  if(end&&target({...ctx.game,...end})&&P.canStand(scene,end.x,end.y)){Object.assign(ctx.game,end);return;}
 }
 assert.fail("No approach to semantic interaction");
}
function walkShelf(){reach("sidevenue",p=>K.nearest(p)?.type==="shelf",window.VTM_URBAN_LAYOUT.rooms["sidevenue:hemeroteca-libreria"].anchors.shelf,50);ctx.shopInteract();}
function enterVenue(){ctx.game.scene="venue";ctx.game.venue="hemeroteca";ctx.game.sidevenue=null;ctx.game.x=240;ctx.game.y=237;}
function walkRole(role,center,r=50){reach("venue",p=>N.nearby(p)?.role===role,center,r);ctx.venueInteract();}
function choose(prefix){const o=ctx.dialog.options.find(x=>x.label.startsWith(prefix));assert.ok(o,prefix);o.action();}
init();assert.equal(ST.archiveObservation(ctx.game,"shelf"),null);walkShelf();assert.equal(ST.archiveWalk(ctx.game).shelf,true);assert.equal(ctx.game.story.xp,3);assert.equal(ST.archiveWalkReady(ctx.game),false);save();
enterVenue();assert.equal(ST.archiveObservation(ctx.game,"display"),null);walkRole("display",window.VTM_URBAN_LAYOUT.rooms["venue:hemeroteca"].anchors.display);assert.equal(ST.archiveWalk(ctx.game).display,true);assert.equal(ctx.game.story.xp,3);save();
assert.ok(CONSP.start(ctx.game).started);assert.equal(ST.archiveWalkReady(ctx.game),false);assert.ok(CONSP.investigate(ctx.game,"prensa","archive-walk").error);
walkRole("workfield",window.VTM_URBAN_LAYOUT.rooms["venue:hemeroteca"].anchors.workfield);assert.ok(ST.archiveWalkReady(ctx.game));choose("Cotejar las ediciones observadas");assert.equal(checks.at(-1)[0],"Inteligencia");assert.equal(checks.at(-1)[1],"Academicismo");assert.equal(ctx.game.conspiracy.clues.prensa.method,"archive-walk");assert.equal(ctx.game.story.xp,5);assert.equal(CONSP.count(ctx.game,1),1);save();assert.equal(ST.archiveWalkReady(ctx.game),false);assert.ok(CONSP.investigate(ctx.game,"prensa","document").error);
// Failure consumes physical opportunity and the same night's source attempt.
init();ctx.game.localPlaces["hemeroteca-libreria"].inspected=true;assert.equal(ST.archiveWalk(ctx.game),null);walkShelf();enterVenue();walkRole("display",window.VTM_URBAN_LAYOUT.rooms["venue:hemeroteca"].anchors.display);assert.ok(CONSP.start(ctx.game).started);roll=bad;walkRole("workfield",window.VTM_URBAN_LAYOUT.rooms["venue:hemeroteca"].anchors.workfield);choose("Cotejar las ediciones observadas");assert.equal(ctx.game.story.xp,3);assert.equal(ctx.game.conspiracy.clues.prensa.confirmed,false);assert.equal(ST.archiveWalk(ctx.game).used,true);assert.ok(CONSP.investigate(ctx.game,"prensa","document").error);save();ctx.game.clock.night++;roll=good;assert.ok(CONSP.investigate(ctx.game,"prensa","document").success);assert.equal(ctx.game.story.xp,5);
// Already known evidence/old generic inspection cannot manufacture an arc.
delete ctx.game.story.archiveWalk;ctx.game.flags.inspect_hemeroteca=true;save();assert.equal(ST.archiveWalk(ctx.game),null);assert.equal(ST.archiveWalkReady(ctx.game),false);assert.equal(CONSP.count(ctx.game,1),1);
console.log("OK: semantic physical shelf/display/workfield via actual path and game handler, success/failure/legacy, unique evidence and XP.");
