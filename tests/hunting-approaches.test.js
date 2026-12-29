"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const window={};for(const file of ["vtm-mechanics.js","vtm-court.js","vtm-vitae.js"])vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"..",file),"utf8"),{window});
const M=window.VTM_MECHANICS,V=window.VTM_VITAE,C=window.VTM_COURT;
function sample(){return {embraced:true,scene:"venue",venue:"stjuly",clock:{night:8,minutes:1260},character:{clan:"Brujah",willpower:5,humanity:7},mechanics:{blood:2,will:5,used:{}},court:{recognized:false,permits:{}},elizabeth:{hunters:true}}}
const g=sample(),before=JSON.stringify(g),p=V.huntPreview(g);
assert.equal(JSON.stringify(g),before);assert.equal(p.allowed,true);assert.equal(p.requiresReview,true);assert.match(p.warnings.join(" "),/Bestia|Ventrue|seguimiento/);
assert.ok(C.huntingPreview(g,g.venue).hospitality);g.court.permits.stjuly=8;assert.equal(V.huntPreview(g).requiresReview,false);g.clock.night++;assert.equal(V.huntPreview(g).requiresReview,true);
g.character.clan="Ventrue";g.vitae={taste:"bastilla"};assert.equal(V.huntPreview(g).allowed,false);g.venue="bastilla";assert.equal(V.huntPreview(g).allowed,true);g.embraced=false;assert.equal(V.huntPreview(g).allowed,false);
for(const mode of ["prudent","normal","reckless"]){
 const a=M.HUNT_APPROACHES[mode],s=sample(),f=sample();
 const success=M.huntResult(s,{success:true,net:4},mode);
 assert.equal(success.exposure,a.successHeat);assert.equal(success.minutes,a.minutes);assert.equal(success.moral,a.moral);assert.equal(s.mechanics.blood,2+a.maxBlood);
 assert.equal(M.huntResult(s,{success:true,net:1},"normal"),null);
 assert.equal(V.huntPreview(s).allowed,false);assert.equal(s.mechanics.huntHistory.length,1);
 const failure=M.huntResult(f,{success:false,net:0},mode);
 assert.equal(failure.exposure,a.failureHeat);assert.equal(f.mechanics.will,4);assert.equal(f.mechanics.blood,2);
 assert.equal(M.huntResult(f,{success:true,net:3},"prudent"),null);
 f.clock.night++;assert.ok(M.huntResult(f,{success:true,net:3},mode));
 assert.equal(f.mechanics.huntHistory.length,2);
}
const baseline=M.huntResult(sample(),{success:true,net:3});
assert.equal(baseline.exposure,2);assert.equal(baseline.minutes,25);
const invalid=sample(),saved=JSON.stringify(invalid);assert.equal(M.huntResult(invalid,{success:true,net:3},"toString"),null);assert.equal(JSON.stringify(invalid),saved);
const engine=fs.readFileSync(path.resolve(__dirname,"..","vtm-game.js"),"utf8");
assert.match(engine,/VITAE\?\.huntPreview\(game\)/);
assert.match(engine,/M\.huntResult\(game,roll,approach\)/);
assert.match(engine,/COURT\.hunting\(game,game\.scene/);
assert.match(engine,/exposure\(result\.exposure,"La caza nocturna/);
assert.match(engine,/ST\.moralTest\(game,1\)/);
console.log("OK: caza contextual, costes diferenciados, restricciones, historial y motores de consecuencias");
