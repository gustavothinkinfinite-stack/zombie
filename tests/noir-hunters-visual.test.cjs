"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
let calls=[],labels=[];const context={window:{VTM_NOIR_BACKPLATE:{active:()=>true},VTM_NOIR_ACTORS:{draw:(c,x,y,o)=>{calls.push({x,y,o});return true}}}};vm.runInNewContext(fs.readFileSync(path.join(__dirname,"../vtm-hunters.js"),"utf8"),context);
const h=context.window.VTM_HUNTERS,c={save(){},restore(){},fillText(t){labels.push(t)}};
const g={scene:"district",district:"stjuly",clock:{night:2},cityLife:{surveillanceEpisodes:[{night:1,district:"stjuly",choice:"observe",outcome:"noticed"}]},hunters:{resolved:{},follower:{district:"stjuly",night:2,source:"1:stjuly",x:120,y:170,mode:"watch"}}};
h.draw(c,g,1);assert.equal(calls.length,1);assert.equal(labels.length,0);assert.equal(calls[0].o.npc.id,undefined);assert.equal(calls[0].o.walking,false);
g.hunters.follower.mode="tail";h.draw(c,g,2);assert.equal(labels[0],"¿SEGUIMIENTO?");assert(calls[1].o.walking);
g.hunters.resolved["1:stjuly"]="expired";h.draw(c,g,2);assert.equal(calls.length,2);
console.log("OK: watcher presentation uses actual position/mode without revealing unknown identity");
