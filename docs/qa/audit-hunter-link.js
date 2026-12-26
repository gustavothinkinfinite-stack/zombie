const fs=require("fs"),vm=require("vm"),assert=require("assert"),window={};
const c=vm.createContext({window});for(const f of ["vtm-urban-layout.js","vtm-physics.js","vtm-city-consequences.js","vtm-city-life.js","vtm-hunters.js","vtm-save.js","vtm-court.js"])vm.runInContext(fs.readFileSync(f,"utf8"),c);
const C=window.VTM_CITY_CONSEQUENCES,CITY=window.VTM_CITY_LIFE,H=window.VTM_HUNTERS,P=window.VTM_PHYSICS,S=window.VTM_SAVE;
const storage={_:{},getItem(k){return this._[k]??null},setItem(k,v){this._[k]=v}},clans={Toreador:{}},key="qa";
let game=null,elapsed=0;
function load(g){game=g;return g}
CITY.bind({roll:()=>({success:false,dice:[1,1],net:0}),exposure:n=>{game.exposure+=n;C.exposure(game,n,"Una investigación de vigilancia desconocida llamó la atención.")},advance:n=>{elapsed+=n;game.clock.minutes+=n;},log(){},save(){},refresh(){}});
C.bind({roll:()=>({success:true,dice:[9,8],net:2}),advance:n=>{elapsed+=n;game.clock.minutes+=n},log(){},save(){},refresh(){},ask(){}});
function fixture(){
 const g={version:1,character:{clan:"Toreador",willpower:5,disciplines:{},humanity:7},embraced:true,mechanics:{health:7,will:4,blood:1},clock:{night:2,minutes:1200},scene:"venue",venue:"bastilla",district:null,x:350,y:146,exposure:16,elizabeth:{hunters:false},court:{recognized:true},history:[]};
 // Same abstract failed hunt as the first audit: pressure and observed report.
 C.recordHunt(g,{approach:"reckless"},{success:false},null);C.exposure(g,16,"La caza nocturna puso en riesgo la Mascarada.");
 g.scene="district";g.venue=null;g.district="bastilla";const pos=P.nearestFree(P.sceneFor(g),240,195);g.x=pos.x;g.y=pos.y;return load(g)
}
function next(g){g.clock.night++;g.clock.minutes=1200;C.tick(g);CITY.tick(g);return g}
function restore(g){S.save(storage,key,g,clans);return load(S.load(storage,key,clans).game)}
let g=fixture();assert(CITY.hunterWarning(g));assert.equal(H.source(g),null);assert.equal(H.ensure(g,P),null);
next(g);assert(CITY.hunterWarning(g));assert.equal(H.source(g),null);assert.equal(H.ensure(g,P),null);let heat=C.heat(g,"bastilla");C.tick(g);assert.equal(C.heat(g,"bastilla"),heat);console.log("NO OPTIONAL INVESTIGATION: warning persists, no observer, report processed once");
g=fixture();elapsed=0;let o=CITY.resolveSurveillance(g,"avoid");assert.equal(o.outcome,"avoided");assert.equal(elapsed,5);g=restore(g);assert.equal(CITY.resolveSurveillance(g,"avoid"),null);next(g);assert.equal(H.source(g),null);assert.equal(H.ensure(g,P),null);console.log("AVOID: choice persists, no next-night observer");
g=fixture();elapsed=0;o=CITY.resolveSurveillance(g,"observe");assert.equal(o.outcome,"noticed");assert.equal(elapsed,8);assert.equal(g.exposure,21);g=restore(g);next(g);assert(H.source(g));const p=H.ensure(g,P);assert(p);assert.equal(p.mode,"watch");assert.equal(H.canFight(g,P),false);assert.equal(g.combat,undefined);const id=p.source;g=restore(g);assert.equal(H.ensure(g,P).source,id);assert(H.position(g));assert.equal(H.canFight(g,P),false);
next(g);H.init(g);assert(!H.position(g));assert(g.hunters.resolved[id]);console.log("OBSERVE FAIL: next-night neutral observer persists across save, cannot fight without conditions; expires later");
g=fixture();C.recordPressure(g,"bastilla","second-fictional-incident",3);next(g);assert.equal(C.repressionStatus(g).stage,"pressure");
const reports=g.cityConsequences.reports.length,heat0=C.heat(g,"bastilla"),case0=g.court.cases?.length||0;
elapsed=0;let r=C.addressPressure(g,"duty","bastilla",g.clock.night);assert(r.success);assert.equal(r.cost.will,1);assert.equal(r.cost.minutes,30);assert.equal(g.mechanics.will,3);assert.equal(elapsed,30);assert.equal(r.points,4);assert.equal(g.cityConsequences.reports.length,reports);assert.equal(C.heat(g,"bastilla"),heat0);assert.equal(g.court.cases?.length||0,case0);assert.equal(C.addressPressure(g,"duty","bastilla",g.clock.night),null);g=restore(g);assert.equal(C.addressPressure(g,"duty","bastilla",g.clock.night),null);
console.log("ACCOUNTABILITY: real cost, local pressure02, no deletion of witnesses or court, once/no replay");
