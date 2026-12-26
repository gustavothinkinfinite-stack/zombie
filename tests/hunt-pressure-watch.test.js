const fs=require("fs"),vm=require("vm"),assert=require("assert"),window={};
const c=vm.createContext({window});for(const f of ["vtm-urban-layout.js","vtm-physics.js","vtm-city-consequences.js","vtm-city-life.js","vtm-hunters.js","vtm-save.js","vtm-court.js","vtm-vitae.js","vtm-mechanics.js"])vm.runInContext(fs.readFileSync(f,"utf8"),c);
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

// A single incident does not invent a watcher.
let g=fixture();next(g);assert.equal(H.source(g),null);assert.equal(H.ensure(g,P),null);
function hunt(g,approach="reckless",success=false){
 g.scene="venue";g.venue="bastilla";g.district=null;
 const recorded=C.recordHunt(g,{approach},{success},null);
 if(recorded&&!success){g.exposure+=16;C.exposure(g,16,"La caza nocturna puso en riesgo la Mascarada.");}
 g.scene="district";g.venue=null;g.district="bastilla";return recorded;
}
assert(hunt(g));assert(!hunt(g));assert(CITY.hunterWarning(g));
const beforeReports=g.cityConsequences.reports.length,beforeExposure=g.exposure;
g=restore(g);next(g);assert.equal(C.repressionStatus(g).stage,"pressure");
assert.equal(H.source(g).origin,"feeding-pressure");assert.equal(g.cityLife?.surveillanceEpisodes?.length||0,0);
let p=H.ensure(g,P);assert(p);assert.equal(p.mode,"watch");assert(!H.canFight(g,P));assert(!g.combat);
const id=p.source;g=restore(g);C.tick(g);assert.equal(H.ensure(g,P).source,id);
assert.equal(g.hunters.history.length,1);assert.equal(g.cityConsequences.reports.length,beforeReports);assert.equal(g.exposure,beforeExposure);
next(g);H.init(g);assert(!H.position(g));assert.equal(H.source(g),null);assert.equal(g.hunters.resolved[id],"expired");
// Responsibility before the new night reduces pressure, not testimony.
g=fixture();next(g);assert(hunt(g));const reports=g.cityConsequences.reports.length,heat=C.heat(g,"bastilla");
assert(C.addressPressure(g,"duty","bastilla",g.clock.night).success);assert.equal(C.repressionStatus(g).points,4);
// Use actual community resolution once, without deleting a witness.
assert(C.communityResolution(g,"bastilla","qa-resolved",0));assert(!C.communityResolution(g,"bastilla","qa-resolved",0));assert.equal(C.repressionStatus(g).points,2);
assert.equal(g.cityConsequences.reports.length,reports);assert.equal(C.heat(g,"bastilla"),heat);
g=restore(g);next(g);assert.equal(H.source(g),null);assert.equal(H.ensure(g,P),null);
// Existing voluntary branch has precedence. Avoidance is not a forged observation.
g=fixture();next(g);assert(hunt(g));assert.equal(CITY.resolveSurveillance(g,"observe").outcome,"noticed");next(g);
assert.equal(H.source(g).outcome,"noticed");assert.equal(H.ensure(g,P).source,(g.clock.night-1)+":bastilla");
g=fixture();next(g);assert(hunt(g));assert.equal(CITY.resolveSurveillance(g,"avoid").outcome,"avoided");next(g);
assert.equal(H.source(g).origin,"feeding-pressure");assert.equal(g.cityLife.surveillanceEpisodes.length,1);assert.equal(g.cityLife.surveillanceEpisodes[0].outcome,"avoided");
// Legacy bars and single-night records never imply prior feeding.
g=fixture();delete g.cityConsequences.repression.cells.bastilla.feedingNights;
delete g.cityConsequences.repression.cells.bastilla.feedingWatchNight;
C.recordPressure(g,"bastilla","legacy-other",5);next(g);
assert.equal(H.source(g),null);assert.equal(C.repressionStatus(g).points,8);
// Map hunting changes Paris pressure only; no invented district reports.
g=fixture();g.cityConsequences=null;g.scene="paris";g.district=null;g.venue=null;
assert(C.recordHunt(g,{approach:"reckless"},{success:false},null));
assert.equal(C.exposure(g,16,"caza"),null);next(g);assert(C.recordHunt(g,{approach:"reckless"},{success:false},null));next(g);
assert.equal(C.repressionStatus(g,"paris").stage,"pressure");assert.equal(g.cityConsequences.reports.length,0);
g.scene="district";g.district="bastilla";assert.equal(H.source(g),null);
// Prudent success without domain pressure is not an incident, and bounded history won't grow.
g=fixture();for(let i=0;i<12;i++){next(g);hunt(g,"prudent",true)}
assert.equal(H.source(g),null);assert(g.cityConsequences.repression.cells.bastilla.feedingNights.length<=2);assert.equal(C.repressionStatus(g).stage,"quiet");
console.log("C23B: repeated feeding consequence, prior warning, no identity/forced attack, persistence, no replay, voluntary decisions, relief, legacy and atlas verified");

const V=window.VTM_VITAE;
g=fixture();g.scene="paris";g.venue=null;g.district=null;
assert(V.huntPreview(g).costs.some(x=>/atlas.*sin atribuir un testigo/.test(x)));
g.scene="venue";g.venue="bastilla";assert(V.huntPreview(g).costs.some(x=>/silueta desconocida/.test(x)));
console.log("Preview de atlas/distrito diferenciada; sin inventar testigo");
