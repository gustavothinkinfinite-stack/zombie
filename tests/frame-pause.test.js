"use strict";
const assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs"),path=require("node:path");
const source=fs.readFileSync(path.join(__dirname,"..","vtm-game.js"),"utf8");
const start=source.indexOf(" function frame(time){"),end=source.indexOf("\n function sheetModal(){",start);
assert.ok(start>=0&&end>start);
const frame=source.slice(source.indexOf(" function physicsScene("),source.indexOf(" function overlayOpen(){"))+"\n"+source.slice(source.indexOf(" let audioView="),end);
const calls={move:0,draw:0,save:0,raf:0,chase:0,hunters:0,actors:0};
const ctx=vm.createContext({
 game:{scene:"district",walking:false},lastTime:0,visualTime:0,document:{hidden:false},
 hidden:false,$:()=>({classList:{contains:()=>ctx.hidden,add:()=>{}}}),
 moveStep:()=>calls.move++,drawWorld:()=>calls.draw++,save:()=>calls.save++,
 window:{requestAnimationFrame:()=>calls.raf++},CITY:false,P:{},CHASE:{step:()=>{calls.chase++;return[];}},
 HUNTERS:{step:()=>{calls.hunters++;return[];}},ACT:null,CI:null,overlayOpen:()=>false,
 cityRealSeconds:0,chaseSaveSeconds:0,caseSaveSeconds:0,toastTimer:0,keys:new Set(),touchSprint:false
});
vm.runInContext(frame,ctx);ctx.hidden=true;ctx.frame(5000);
assert.deepEqual(calls,{move:0,draw:0,save:0,raf:1,chase:0,hunters:0,actors:0});
ctx.hidden=false;ctx.document.hidden=true;ctx.frame(6000);
assert.equal(calls.move,0);assert.equal(calls.draw,0);assert.equal(calls.chase,0);assert.equal(calls.hunters,0);
ctx.document.hidden=false;ctx.frame(6016);
assert.equal(calls.move,1);assert.equal(calls.draw,1);assert.equal(calls.chase,1);assert.equal(calls.hunters,1);
assert.ok(Math.abs(ctx.visualTime-.016)<1e-9,"No accumulated delta after resuming");
ctx.game=null;ctx.frame(7000);
assert.equal(calls.draw,1);assert.equal(calls.raf,4);
console.log("OK: menus and hidden tab pause all frame simulation and rendering; resume without elapsed-time jump");
