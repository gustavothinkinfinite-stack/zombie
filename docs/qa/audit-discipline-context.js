const vm=require("vm"),fs=require("fs"),assert=require("assert"),window={};
const c=vm.createContext({window});for(const f of ["vtm-mechanics.js","vtm-story.js","vtm-tactics.js","vtm-world-powers.js"])vm.runInContext(fs.readFileSync(f,"utf8"),c);
const T=window.VTM_TACTICS,M=window.VTM_MECHANICS,W=window.VTM_WORLD_POWERS;
const counts={ranks:0,passive:0,speed:0,refuge:0,blocked:0,tokens:0,exposure:0,focus:0},rows=[];
function fixture(name,rank=5){return {character:{clan:"Toreador",attr:{Carisma:3,Manipulación:3,Percepción:3,Inteligencia:3,Resistencia:3,Fuerza:3,Destreza:3,Astucia:3},skills:{Empatía:3,Intimidación:3,Expresión:3,"Trato con Animales":3,Ocultismo:3},disciplines:{[name]:rank},backgrounds:{},virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:7,willpower:5},embraced:true,clock:{night:6,minutes:1300},scene:"house",x:240,y:155,mechanics:{health:7,blood:10,will:5},npcRelations:{},conspiracy:{ending:"silence"},history:[],story:{xp:0,totalXp:0}}}
for(const [name,defs] of Object.entries(T.POWERS))for(let idx=0;idx<defs.length;idx++){
 counts.ranks++;const g=fixture(name,idx+1);let label=defs[idx][0],effect=defs[idx][1],row={name,rank:idx+1,label,effect,cost:defs[idx][2]};
 if(["Fortaleza","Potencia"].includes(name)){counts.passive++;const r=T.cast(g,name,idx);assert(r.error);row.refuge="passive";rows.push(row);continue}
 if(name==="Celeridad"){counts.speed++;assert(T.cast(g,name,idx).error);row.refuge="combat only";rows.push(row);continue}
 const r=T.cast(g,name,idx,()=>.99);if(r.error){counts.blocked++;row.refuge="blocked";rows.push(row);continue}
 counts.refuge++;row.refuge="allowed";row.changed=r.changed;row.risk=r.risk;
 if(Object.values(g.mechanics.tokens||{}).some(x=>x>0))counts.tokens++;
 if(r.changed.exposure)counts.exposure++;
 if(r.changed.focus)counts.focus++;
 assert(T.cast(g,name,idx,()=>.99).error);assert.equal(g.mechanics.blood,10-r.cost);
 rows.push(row);
}
assert.equal(counts.ranks,55);
console.log(JSON.stringify(counts));for(const r of rows)console.log(JSON.stringify(r));
const cases=[["Dementación",4],["Presencia",4],["Dominación",2],["Protean",4],["Ofuscación",4]];
for(const [n,i] of cases){const g=fixture(n);const r=T.cast(g,n,i,()=>.99);assert(!r.error);console.log("CONFIRMED_REFUGE",n,i+1,JSON.stringify(r.changed))}
const v=fixture("Ofuscación");const r=T.cast(v,"Ofuscación",4);assert.equal(r.changed.exposure,-10);assert.equal(v.mechanics.tokens.cobertura,2);assert.equal(v.mechanics.blood,8);
const g=fixture("Auspex");const empty=T.cast(g,"Auspex",0);assert.equal(g.mechanics.tokens.pista,1);const boost=M.modifiers(g,"Percepción","Callejeo");assert.equal(boost.bonus,1);assert.equal(g.mechanics.tokens.pista,0);
console.log("CONFIRMED generic intel feeds hunt pool even without world target; not direct hunting route");

{
function combat(name,rank,place="passy"){const g=fixture(name,rank);g.scene="venue";g.venue=place;assert(T.start(g,place).started);return g;}
const low=()=>0, high=()=>.99;function winRng(n){let i=0;return()=>i++<n?high():low()}
let a=combat("Dominación",5),b=combat("Dominación",5),z=combat("Dominación",5);
for(const [g,i] of [[a,0],[b,1],[z,4]]){const r=T.cast(g,"Dominación",i,winRng(6));assert(r.opposed.success);assert.equal(g.combat.active.enemy.skipAttack,true);console.log("DOM",i+1,"cost",r.cost,"same skipAttack");}
let los=combat("Dominación",5);let r=T.cast(los,"Dominación",0,low);assert(r.resisted);assert.equal(los.mechanics.blood,9);assert(!los.combat.active.enemy.skipAttack);assert(T.cast(los,"Dominación",0,high).error);console.log("DOMATION resisted consumes and once/night");
a=combat("Protean",2);b=combat("Protean",4);r=T.cast(a,"Protean",1);let q=T.cast(b,"Protean",3);assert(r.changed.claws&&q.changed.claws);assert.equal(a.mechanics.claws,b.mechanics.claws);assert.equal(r.cost,1);assert.equal(q.cost,2);console.log("PROTEAN 2 vs4 same claws flag, cost doubled");
a=combat("Taumaturgia",4);a.mechanics.blood=5;r=T.cast(a,"Taumaturgia",3,winRng(6));assert(r.opposed.success);assert.equal(a.mechanics.blood,6);assert(a.combat.active.enemy.vitaeTransferUsed);assert(T.cast(a,"Taumaturgia",3,high).error);console.log("TAUM4 bounded net +1 once/night/target; genuine distinct effect");
a=combat("Celeridad",5);r=T.cast(a,"Celeridad",4);assert.equal(a.mechanics.battleSpeed,5);assert(T.cast(a,"Celeridad",4).error);assert.equal(a.mechanics.blood,9);console.log("CEL5 five real extra action budget per round, recast blocked");
const pdf=(n,d)=>{let p={0:1};for(let i=0;i<n;i++){const q={};for(const [k,v] of Object.entries(p))for(const [step,w] of [[-1,.1],[0,(d-2)/10],[1,(11-d)/10]])q[+k+step]=(q[+k+step]||0)+v*w;p=q;}return p};
function opposition(a,b){let p=0;for(const [x,p1] of Object.entries(pdf(a,6)))for(const [y,p2] of Object.entries(pdf(b,6)))if(Math.max(0,+x)>Math.max(0,+y))p+=p1*p2;return p;}
for(const n of [4,6,8])console.log("OPPOSED",n,[4,6,11].map(b=>[b,Math.round(opposition(n,b)*1000)/10]));

}