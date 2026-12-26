const fs=require("fs"),vm=require("vm"),assert=require("assert"),window={};
const c=vm.createContext({window,queue:[],fallback:.99});vm.runInContext("Math.random=()=>queue.length?queue.shift():fallback",c);
for(const f of ["vtm-mechanics.js","vtm-story.js","vtm-vitae.js","vtm-court.js","vtm-city-consequences.js","vtm-npcs.js","vtm-arcs.js","vtm-save.js"])vm.runInContext(fs.readFileSync(f,"utf8"),c);
const M=window.VTM_MECHANICS,V=window.VTM_VITAE,ST=window.VTM_STORY,C=window.VTM_COURT,CIV=window.VTM_CITY_CONSEQUENCES,S=window.VTM_SAVE;
const key="qa",clans=Object.fromEntries(["Brujah","Gangrel","Malkavian","Nosferatu","Toreador","Tremere","Ventrue"].map(x=>[x,{}])),storage={_:{},getItem(k){return this._[k]??null},setItem(k,v){this._[k]=v}};
let game=null,menu=null,last=null,elapsed=0,illustration=null,log=[];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
window.VTM_NOIR_SCENES={present:x=>illustration=x};
Object.assign(c,{M,VITAE:V,ST,COURT:C,CIV,clamp,askMenu:(title,body,choices)=>menu={title,body,choices},traitsMenu(){menu={title:"Acciones",choices:[]}},notice(){},log:x=>log.push(x),hud(){},save(){return S.save(storage,key,game,clans)},traitsResult:(_t,result,roll)=>last={result,roll},advanceClock:n=>{elapsed+=n;game.clock.minutes=(game.clock.minutes+n)%1440;CIV.tick(game)},increaseFaction:(id,n)=>game.factions[id]=(game.factions[id]||0)+n});
V.bind({save:()=>S.save(storage,key,game,clans),refresh(){}});
const main=fs.readFileSync("vtm-game.js","utf8");
function part(start){const a=main.indexOf(start),b=main.indexOf("\n function ",a+start.length);assert(a>=0&&b>a);return main.slice(a,b)}
const source=[" function traitsHunt("," function exposure("," function diceProfile("," function dicePool("].map(part).join("\n");vm.runInContext(source,c);
function fixture(clan="Gangrel",blood=1,permit=true){
 const place=clan==="Ventrue"?"stjuly":"bastilla";
 return {version:1,character:{clan,name:"QA",attr:{Percepción:3,Carisma:3,Manipulación:3,Apariencia:3},skills:{Callejeo:2},virtues:{Conciencia:3,Autocontrol:3,Coraje:3},backgrounds:{},disciplines:{Presencia:3},humanity:7,willpower:5},embraced:true,mechanics:{health:7,blood,will:5},clock:{night:2,minutes:1200},scene:"venue",venue:place,x:350,y:146,exposure:0,flags:{},factions:{camarilla:0},court:{recognized:permit,permits:permit?{[place]:10}:{}},elizabeth:{status:"active",hunters:false},story:{xp:8,totalXp:12,locations:{},history:[]},history:[]};
}
function open(g,random=.99,focus=false){game=g;c.game=g;c.fallback=random;c.queue=[];elapsed=0;last=null;illustration=null;vm.runInContext("traitsHunt("+focus+")",c)}
const choose=txt=>{const b=menu.choices.find(x=>x.label.includes(txt));assert(b,menu.title+" "+txt+" "+JSON.stringify(menu.choices.map(x=>x.label)));assert(!b.disabled);b.action();return b};
function reload(g){S.save(storage,key,g,clans);return S.load(storage,key,clans).game;}
function history(g){return g.mechanics.huntHistory||[]}
// Fail initial frenzy, postpone without commitment; save only frenzy episode.
let g=fixture();open(g,0,true);const pending=choose("Contener la Bestia");
assert.equal(menu.title,"La Bestia reclama su lugar");assert.match(menu.body,/Todavía no comprometiste/);assert(!menu.choices.some(x=>x.label.includes("Contener la Bestia")));assert.equal(g.vitae.marks,1);assert(g.vitae.frenzy.active);assert.equal(g.mechanics.blood,1);assert.equal(g.mechanics.will,5);assert.equal(elapsed,0);assert.equal(history(g).length,0);assert.equal(g.exposure,0);assert.equal(last,null);assert.equal(illustration,null);
const saved=S.load(storage,key,clans).game;assert(saved.vitae.frenzy.active);assert.equal(saved.mechanics.will,5);assert.equal(history(saved).length,0);
choose("Postergar la caza");pending.action();assert.equal(history(g).length,0);assert.equal(elapsed,0);
g=reload(g);open(g,.99);assert.equal(menu.title,"La Bestia reclama su lugar");assert.equal(g.vitae.marks,1);const calm=choose("Recuperar el control");assert.equal(g.mechanics.will,4);assert(!g.vitae.frenzy.active);assert.equal(menu.title,"La sed de sangre");assert.equal(history(g).length,0);assert.equal(elapsed,0);calm.action();assert.equal(g.mechanics.will,4);
choose("Contener la Bestia");assert(last.roll.success);assert.equal(last.result.approach,"prudent");assert.equal(elapsed,35);assert.equal(g.mechanics.blood,3);assert.equal(g.vitae.marks,1);assert.equal(g.exposure,1);assert.equal(g.character.humanity,7);assert.equal(illustration,"hunt_success");
assert.equal(history(g).length,1);g=reload(g);open(g,.99);assert(matchBlocked());function matchBlocked(){return menu.body.includes("Ya cazaste")}
// With focus elected, failed frenzy needs explicit second choice. Same attempt not two marks.
g=fixture();open(g,0,true);choose("Ceder a la urgencia");assert.equal(g.mechanics.will,5);assert.equal(elapsed,0);assert.equal(history(g).length,0);
const committed=choose("Continuar con la Bestia · Ceder");assert(last&&!last.roll.success);assert.equal(elapsed,15);assert.equal(g.mechanics.will,3);assert.equal(g.character.humanity,6);assert.equal(g.vitae.marks,1);assert.equal(g.vitae.strain,1);assert(g.vitae.frenzy.active);assert.equal(g.exposure,16);assert.equal(history(g).length,1);assert.equal(CIV.repressionStatus(g).points,3);assert.equal(g.cityConsequences.reports.length,1);assert(g.cityConsequences.reports[0].observed);assert.equal(illustration,"hunt_failed");
committed.action();assert.equal(history(g).length,1);assert.equal(g.mechanics.will,3);assert.equal(elapsed,15);g=reload(g);open(g,0);assert(matchBlocked());assert.equal(g.vitae.marks,1);
// Every clan keeps prudent after successful control, old appetite restrictions.
for(const clan of Object.keys(clans)){
 g=fixture(clan,2);open(g,.99);choose("Contener la Bestia");assert(last?.roll.success,clan);assert.equal(last.result.approach,"prudent");assert.equal(elapsed,35);assert.equal(g.mechanics.blood,4);assert.equal(g.character.humanity,7);assert.equal(g.vitae.frenzy.active,false);assert.equal(Object.keys(g.vitae.attempts).filter(k=>k.includes("hambre antes de cazar")).length,1);
}
// Legacy failed control retains recorded marks and can't repeat initial check.
g=fixture();game=g;c.game=g;V.frenzy(g,"hambre antes de cazar",()=>0);assert.equal(g.vitae.marks,1);V.afterHunt(g,{approach:"normal"},{success:false},()=>0);assert.equal(g.vitae.marks,1);
g.vitae.frenzy.active=false;const check=V.huntControl(g,()=>0);assert(check.checked&&check.reused&&!check.active);assert.equal(g.vitae.marks,1);
// No Will/previous calm: no free recovery, but ordinary non-prudent route remains.
g=fixture();game=g;c.game=g;V.frenzy(g,"hambre antes de cazar",()=>0);g.mechanics.will=0;open(g,.99,true);assert(menu.choices.find(x=>x.label.includes("Recuperar el control")).disabled);assert(menu.choices.find(x=>x.label.includes("Continuar con la Bestia · Caza habitual")).disabled);
choose("Continuar sin gastar Voluntad de enfoque");assert(!menu.choices.find(x=>x.label.includes("Continuar con la Bestia · Caza habitual")).disabled);choose("Continuar con la Bestia · Caza habitual");assert(last.roll.success);assert.equal(g.mechanics.will,0);assert.equal(elapsed,25);
// Stale callback cannot spend at a new time, place, character or menu.
g=fixture();open(g,.99);const stale=menu.choices.find(x=>x.label.includes("Contener la Bestia"));g.clock.minutes++;stale.action();assert.equal(history(g).length,0);assert.equal(elapsed,0);assert.equal(g.mechanics.will,5);
g=fixture();open(g,.99);const old=menu.choices.find(x=>x.label.includes("Contener la Bestia"));open(g,.99);old.action();assert.equal(history(g).length,0);choose("Contener la Bestia");assert.equal(history(g).length,1);assert.equal(elapsed,35);
// Known restrictions and ordinary prudent permission unchanged; exact context refusal.
g=fixture("Ventrue",3);g.venue="passy";open(g,.99);assert(menu.body.includes("Ventrue"));assert.equal(history(g).length,0);
g=fixture("Toreador",3);g.x=240;g.y=104;open(g,.99);assert(menu.body.includes("observación"));assert.equal(g.mechanics.blood,3);
console.log("PASS single Frenzy episode, postpone/reload/calm, committed focus+failure once, seven clans, legacy, zero Will, stale, physical/diet gates, preserved pressure/testigos");
