const vm=require("vm"),fs=require("fs"),assert=require("assert"),window={};
const c=vm.createContext({window});
for(const f of ["vtm-save.js","vtm-mechanics.js","vtm-equipment.js","vtm-advanced-tactics.js","vtm-tactics.js","vtm-story.js","vtm-elizabeth.js","vtm-case-interiors.js","vtm-case-actors.js"])vm.runInContext(fs.readFileSync(f,"utf8"),c);
const S=window.VTM_SAVE,E=window.VTM_ELIZABETH,T=window.VTM_TACTICS,ST=window.VTM_STORY,CI=window.VTM_CASE_INTERIORS,ACT=window.VTM_CASE_ACTORS;
const storage={_:{},getItem(k){return this._[k]??null},setItem(k,v){this._[k]=String(v)}},clans={Brujah:{}},key="fixture";
let g={version:1,character:{clan:"Brujah",attr:{Fuerza:4,Destreza:4,Resistencia:4,Astucia:3},skills:{Pelea:4,Esquivar:3,Atletismo:2},willpower:5,humanity:7,disciplines:{Potencia:2,Celeridad:1,Fortaleza:2},backgrounds:{},virtues:{}},embraced:true,scene:"case-hideout",district:"bastilla",x:240,y:148,mechanics:{health:7,will:5,blood:7},clock:{night:4,minutes:1280},elizabeth:{status:"active",evidence:["apartment","mathieu","garage","police"]},story:{xp:6,totalXp:6},factions:{camarilla:0},history:[]};
ACT.ensure(g,g.scene,null);assert(ACT.list(g).some(x=>x.id==="bapthiste"));assert(T.start(g,"bapthiste").started);
let result;for(let i=0;i<10;i++){result=T.action(g,i===0?"avanzar":"golpe",()=>0.99);if(result.ended)break;}
assert(result.victory,JSON.stringify(result));assert.equal(g.combat.records.bapthiste,"won");assert.equal(g.combat.active,null);assert.equal(E.encounterReward(g),3);assert.equal(g.story.xp,9);S.save(storage,key,g,clans);
const snapshot=storage.getItem(key);
const funcs=fs.readFileSync("capture-functions.js","utf8");
for(const branch of [0,1]){
 let game=S.parse(snapshot,clans),menu=null,logs=[],saved=0;
 // Exact game handlers, minimal UI/host dependencies. No synthetic win flag.
 const ctx=vm.createContext({game,ELI:E,CI,ACT,askMenu:(title,body,choices)=>menu={title,body,choices},increaseFaction:(id,n)=>{game.factions[id]+=n},log:m=>logs.push(m),hud(){},save(){saved++;return S.save(storage,key,game,clans)},notice:m=>logs.push(m),TACTUI:{},advanceClock(){}});
 vm.runInContext(funcs,ctx);
 assert(!ACT.list(game).some(x=>x.id==="bapthiste"));assert.equal(CI.nearest(game).id,"bapthiste");
 vm.runInContext("caseInteriorInteract()",ctx);
 if(menu.title==="Elegir interacción")menu.choices.find(x=>x.label.startsWith("Examinar")).action();
 assert.equal(menu.title,"Bapthiste ha sido reducido");
 const decision=menu.choices[branch].action;decision();assert.equal(game.elizabeth.bapthisteOutcome,branch?"escaped":"captured");assert.equal(game.factions.camarilla,branch?0:3);assert.equal(game.elizabeth.alert,branch?1:0);assert.equal(game.story.xp,9);assert.equal(saved,1);decision();assert.equal(saved,1);
 game=S.load(storage,key,clans).game;ctx.game=game;assert.equal(E.encounterReward(game),0);assert.equal(game.story.xp,9);assert(E.canReport(game));vm.runInContext("caseInteriorInteract()",ctx);assert.equal(menu.title,"Refugio de Bapthiste");assert.equal(game.factions.camarilla,branch?0:3);
 console.log("PASS",branch?"retirada":"custodia","victoria real, recarga intermedia, decisión una vez y reporte habilitado");
}
