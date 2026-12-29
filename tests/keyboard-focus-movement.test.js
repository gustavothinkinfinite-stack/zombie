"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const source=fs.readFileSync(require("node:path").join(__dirname,"../vtm-game.js"),"utf8");
const keyHandler=source.slice(source.indexOf('  window.addEventListener("keydown",e=>{'),source.indexOf('  window.addEventListener("blur",'));
const move=source.slice(source.indexOf(" function moveStep(dt){"),source.indexOf(" let caseSaveSeconds="));
assert(keyHandler.includes('window.addEventListener("keyup"')&&move.includes("game.x=pos.x"));
const listeners={},keys=new Set(),game={scene:"house",x:240,y:220,character:{attr:{Destreza:3}}},visible={classList:{contains:()=>false},textContent:"",setAttribute(){}};
let interactions=0,overlay=false;
const sandbox={game,keys,window:{addEventListener:(event,fn)=>listeners[event]=fn},$:(id)=>visible,overlayOpen:()=>overlay,walkTarget:null,walkRoute:[],touchMove:null,touchSprint:false,pilotStreet:()=>false,sprinting:()=>false,ST:{initialDisciplinesPending:()=>false},P:null,clamp:(x,a,b)=>Math.max(a,Math.min(b,x)),audioMotion(){},physicsScene:()=>game.scene,nearInteractive:()=>"",interact:()=>interactions++,stopWalking:()=>keys.clear(),console};
vm.createContext(sandbox);vm.runInContext(keyHandler+move,sandbox);
function down(key,tag="BUTTON",options={}){let prevented=false;listeners.keydown({key,target:{tagName:tag,isContentEditable:false},repeat:false,preventDefault(){prevented=true;},...options});return prevented;}
function up(key){listeners.keyup({key});}
function step(){sandbox.moveStep(0.1);}
function motion(key,tag="BUTTON"){const x=game.x,y=game.y;const prevented=down(key,tag);step();up(key);return {x:game.x-x,y:game.y-y,prevented};}
// After closing the sheet the real focus manager returns focus to characterBtn.
// Clicking Save also leaves focus on a button. Both should allow movement
// without clicking the map: actual runtime listener plus actual moveStep.
assert(motion("d").x>0,"focused toolbar button must not disable WASD");
assert(motion("ArrowLeft").x<0,"focused toolbar button must not disable arrow movement");
assert(motion("w").y<0);assert(motion("s").y>0);
assert(motion("a","CANVAS").x<0,"canvas focus still works");
down("e");up("e");assert.equal(interactions,1,"E explores even with toolbar focus");
assert.equal(down(" "),false);up(" ");assert.equal(interactions,1,"Space remains native button activation");
assert.equal(down("Enter"),false);up("Enter");
for(const tag of ["INPUT","SELECT","TEXTAREA"]){const p=motion("d",tag);assert.equal(p.x,0);assert.equal(p.prevented,false);}
for(const flag of ["ctrlKey","metaKey","altKey"]){const start=game.x;assert.equal(down("d","BUTTON",{[flag]:true}),false);step();up("d");assert.equal(game.x,start);}
overlay=true;assert.equal(motion("d").x,0,"overlay must not allow movement");overlay=false;
const before=game.x;down("d");step();up("d");const moved=game.x;step();assert(moved>before);assert.equal(game.x,moved);
console.log("OK: toolbar return keeps focus + real movement, E, native Space/Enter, text fields, modifiers and modal guards");
