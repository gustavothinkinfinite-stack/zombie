"use strict";
const fs=require("fs"),path=require("path"),vm=require("vm"),window={},rng={value:0},math=Object.create(Math);math.random=()=>rng.value;
const ctx=vm.createContext({window,console,Math:math,rng});
for(const file of ["vtm-data.js","vtm-urban-layout.js","vtm-npcs.js","vtm-arcs.js","vtm-story.js","vtm-mechanics.js","vtm-vitae.js","vtm-court.js","vtm-city-consequences.js","vtm-hunters.js","vtm-save.js"])vm.runInContext(fs.readFileSync(path.join(__dirname,"..",file),"utf8"),ctx);
const src=fs.readFileSync(path.join(__dirname,"..","vtm-game.js"),"utf8"),funcs=["traitsHunt","exposure"].map(n=>src.match(new RegExp("function "+n+"\\([\\s\\S]*?\\n }"))?.[0]);if(funcs.some(x=>!x))throw Error("Extraction missing");
vm.runInContext(funcs.join("\n")+"\n"+`const check=(x,m)=>{if(!x)throw Error(m)};
const D=window.VTM_DATA,M=window.VTM_MECHANICS,VITAE=window.VTM_VITAE,COURT=window.VTM_COURT,CIV=window.VTM_CITY_CONSEQUENCES,H=window.VTM_HUNTERS,originalST=window.VTM_STORY;
let game,menu,result,minutes=0,saves=0,rolls=0,moralCalls=0,moralResult=null,outcome=true,logs=[];
const ST={...originalST,moralTest:(...args)=>{moralCalls++;moralResult=originalST.moralTest(...args);return moralResult;}};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function log(s){logs.push(s)}function notice(){}function hud(){}function save(){saves++;}function askMenu(title,text,opts){menu={title,text,opts};}
function advanceClock(n){minutes+=n;game.clock.minutes=(game.clock.minutes+n)%1440;}
function increaseFaction(id,n){game.factions[id]=(game.factions[id]||0)+n;}
function traitsMenu(){menu={title:"Actions",opts:[]}}
function traitsResult(title,r,roll){result=r;}
function diceProfile(){return {count:3,modifiers:"QA"}}
function dicePool(){rolls++;return {success:outcome,net:outcome?2:0,dice:outcome?[8,8,2]:[1,2,3]};}
VITAE.bind({save,refresh:hud});
function fresh(blood=1){game={version:1,character:{name:"QA",clan:"Gangrel",attr:{Percepción:3},skills:{Callejeo:2},virtues:{Autocontrol:2,Conciencia:2,Coraje:2},willpower:4,disciplines:{Animalismo:2,Protean:1},backgrounds:{},humanity:7},clock:{night:3,minutes:1260},scene:"venue",venue:"bastilla",district:"bastilla",embraced:true,initialDisciplines:{status:"complete"},mechanics:{blood,will:4,health:7},flags:{},factions:{},exposure:0,history:[],story:{locations:{},history:[],xp:0,totalXp:0}};
 const a=window.VTM_URBAN_LAYOUT.rooms["venue:bastilla"].anchors.display;game.x=a.x;game.y=a.y;M.init(game);VITAE.init(game);CIV.init(game);COURT.init(game);check(!VITAE.huntAccess(game),"actual display access");}
function pick(text){const o=menu.opts.find(x=>x.label.includes(text));check(o&&!o.disabled,"option "+text);return o;}
function beginFrenzy(){const prior=game.mechanics.huntHistory?.length||0;rng.value=0;traitsHunt();pick("Caza habitual").action();check(menu.title==="La Bestia reclama su lugar"&&game.vitae.frenzy.active,"frenzy UI");check((game.mechanics.huntHistory?.length||0)===prior,"not committed");}
function roundtrip(){const map=new Map(),db={getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v)};check(window.VTM_SAVE.save(db,"qa",game,D.clans),"save");game=window.VTM_SAVE.load(db,"qa",D.clans).game;}

fresh(5);game.clock.minutes=335; // 05:35, exactly 25 minutes remaining
traitsHunt();
const opt=(name)=>menu.opts.find(x=>x.label.includes(name));
check(opt("Contener la Bestia").disabled===true,"35 min approach must not cross dawn");
check(!opt("Caza habitual").disabled&&!opt("Ceder a la urgencia").disabled,"25 and 15 min remain available");
let snapshot=JSON.stringify(game),saved=saves,r=rolls,mc=moralCalls,m=minutes;
opt("Contener la Bestia").action(); // simulate stale/forged callback despite disabled UI
check(JSON.stringify(game)===snapshot&&saves===saved&&rolls===r&&moralCalls===mc&&minutes===m,"blocked callback has no effects");
check(M.huntResult(game,{success:true,net:2},"prudent")===null&&JSON.stringify(game)===snapshot,"engine before init rejects crossing dawn");
opt("Caza habitual").action();
check(rolls===r+1&&minutes===m+25&&game.clock.minutes===360&&game.mechanics.blood===7&&game.exposure===2,"exactly dawn remains allowed consistent with Principado");

fresh(5);game.clock.minutes=335; const c=game.cityConsequences.repression.cells.bastilla;c.points=4;c.stage="pressure";
traitsHunt();
check(opt("Caza habitual").disabled===true&&opt("Caza habitual").label.includes("30 minutos"),"5 minutes pressure included");
check(!opt("Ceder a la urgencia").disabled,"reckless remains available");
r=rolls;m=minutes;outcome=false;opt("Ceder a la urgencia").action();
check(rolls===r+1&&minutes===m+20&&game.mechanics.blood===5&&game.mechanics.will===3&&game.exposure===16,"failure consumes same actual 15+5 mins");

fresh(1);outcome=true;game.clock.minutes=346;
snapshot=JSON.stringify(game);r=rolls;saved=saves;mc=moralCalls;traitsHunt();
check(menu.title==="La sed de sangre"&&menu.text.includes("amanecer")&&!menu.opts.some(o=>o.label.includes("Caza habitual")),"all routes impossible explicitly blocked");
check(JSON.stringify(game)===snapshot&&rolls===r&&saves===saved&&moralCalls===mc,"all blocked no hunger check or side effects");

fresh(1);game.clock.minutes=340;traitsHunt();snapshot=JSON.stringify(game);r=rolls;saved=saves;
opt("Caza habitual").action();
check(JSON.stringify(game)===snapshot&&rolls===r&&saves===saved,"impossible route never triggers frenzy");
rng.value=0;opt("Ceder a la urgencia").action();check(menu.title==="La Bestia reclama su lugar"&&game.vitae.frenzy.active,"remaining route still opens frenzy");
check(opt("Caza habitual").disabled===true&&!opt("Ceder a la urgencia").disabled,"frenzy menu revalidates dawn");
snapshot=JSON.stringify(game);r=rolls;mc=moralCalls;opt("Caza habitual").action();
check(JSON.stringify(game)===snapshot&&rolls===r&&moralCalls===mc,"frenzy late route no roll/cost/morality");
pick("Recuperar el control").action();check(game.mechanics.will===3&&!game.vitae.frenzy.active,"explicit control still available");
check(opt("Contener la Bestia").disabled===true,"calming does not create time");
r=rolls;m=minutes;mc=moralCalls;opt("Ceder a la urgencia").action();
check(rolls===r+1&&minutes===m+15&&moralCalls===mc+1,"valid risky route still works with a single moral test");

fresh(5);game.clock.minutes=335;traitsHunt();let focused=pick("Concentrarte con Voluntad");focused.action();const normal=pick("Caza habitual");
game.cityConsequences.repression.cells.bastilla.points=4;game.cityConsequences.repression.cells.bastilla.stage="pressure";
snapshot=JSON.stringify(game);r=rolls;saved=saves;normal.action();check(JSON.stringify(game)===snapshot&&rolls===r&&saves===saved,"pressure changed after focus menu: no cost or roll");

fresh(5);game.clock.minutes=1430;check(!M.huntTiming(game,"prudent").reason,"crossing midnight is ordinary nighttime");
game.clock.minutes=360;check(!!M.huntTiming(game,"reckless").reason,"daylight invalid");
const quiet=Object.freeze({clock:Object.freeze({minutes:345,night:1}),scene:"paris"});
check(M.huntTiming(quiet,"reckless").reason===null,"quiet 05:45 exact dawn allowed");
const late=Object.freeze({...quiet,clock:Object.freeze({minutes:346,night:1})});
check(M.huntResult(late,{success:true,net:3},"reckless")===null,"reject before init even with absent character and mechanics");
const pressure=Object.freeze({clock:Object.freeze({night:1,minutes:340}),scene:"venue",venue:"bastilla",cityConsequences:Object.freeze({repression:Object.freeze({cells:Object.freeze({bastilla:Object.freeze({points:4,stage:"pressure"})})})})});
check(M.huntTiming(pressure,"reckless").minutes===20&&!M.huntTiming(pressure,"reckless").reason,"pressure 05:40 exactly dawn allowed");
check(!!M.huntTiming({...pressure,clock:{minutes:341,night:1}},"reckless").reason,"pressure 05:41 denied");
check(!!M.huntTiming(quiet,"constructor").reason,"unknown approach rejected");
console.log("C42A real M/V/ST/CIV/COURT/H + exact game hunting and exposure callbacks; 7 scenarios + frozen-state boundary matrix PASS (clock advancement stub; no browser)");`,ctx);
