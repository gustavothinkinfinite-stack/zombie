"use strict";
const vm=require("vm"),fs=require("fs"),path=require("path"),assert=require("node:assert/strict");
const dir=path.resolve(process.argv[2]||path.join(__dirname,"..")),window={},c=vm.createContext({window});
for(const f of ["vtm-data.js","vtm-mechanics.js","vtm-vitae.js"])vm.runInContext(fs.readFileSync(path.join(dir,f),"utf8"),c,{filename:f});
const M=window.VTM_MECHANICS,V=window.VTM_VITAE;
let g,saves,dialog,logs;
const fixture=(minute,scene="house")=>{g={character:{clan:"Toreador",willpower:5,backgrounds:{}},clock:{night:6,minutes:minute},scene,embraced:true,initialDisciplines:{status:"complete"},mechanics:{blood:5,health:3,will:3,damage:{contundente:3,letal:0,agravado:1},lastNight:6},history:[]};M.init(g);V.init(g);saves=0;logs=[];c.game=g;return g;};
Object.assign(c,{M,ST:{},CITY:null,ECON:{nextNight:()=>0},processReactiveNight(){},processPoliticalNight(){},processContactNight(){},log:m=>logs.push(m),hud(){},save(){saves++;},askMenu:(title,body,opts)=>dialog={title,body,opts},notice:m=>logs.push(m),traitsMenu(){}});
const src=fs.readFileSync(path.join(dir,"vtm-game.js"),"utf8");
const clock=src.slice(src.indexOf(" function advanceClock(amount){"),src.indexOf(" function restUntilTomorrow()"));
const start=src.indexOf('   if(game.embraced&&["house","study","quarters"].includes(game.scene)){',src.indexOf(" function traitsMenu()")),end=src.indexOf('   choices.push({label:"Gastar Voluntad',start);
assert(start>0&&end>start);
vm.runInContext(clock+"\nfunction recoveryChoice(){const choices=[];"+src.slice(start,end)+"return choices[0];}",c,{filename:"actual vtm-game.js clock and refuge menu block"});
function confirm(){const op=c.recoveryChoice();assert(op&&!op.disabled);op.action();return dialog.opts.find(x=>x.label==="Consumir 1 Vitae y descansar");}
function state(){return {night:g.clock.night,minute:g.clock.minutes,blood:g.mechanics.blood,health:g.mechanics.health,damage:g.mechanics.damage,used:g.mechanics.used,will:g.mechanics.will,saves,logs};}

const reject=fn=>{const before=JSON.stringify({g,saves});fn();assert.equal(JSON.stringify({g,saves}),before);};
for(const minute of [343,350,359,360,800,-1,1440]){
 fixture(minute);const op=c.recoveryChoice();assert(op.disabled);assert.match(op.label,/amanecer|nocturno/);reject(()=>op.action());reject(()=>M.refugeRecovery(g));
}
fixture(342);let op=confirm();assert.match(dialog.body,/despertar consume otro punto/);op.action();assert.equal(g.clock.night,7);assert.equal(g.clock.minutes,1200);assert.equal(g.mechanics.blood,3);assert.equal(g.mechanics.health,4);assert.equal(g.mechanics.damage.agravado,1);reject(()=>op.action());
fixture(1437);op=confirm();op.action();assert.equal(g.clock.night,6);assert.equal(g.clock.minutes,15);assert.equal(g.mechanics.blood,4);assert.equal(g.mechanics.health,4);assert(M.refugeRecoveryReason(g));reject(()=>op.action());
for(const update of [()=>fixture(1260),()=>g.clock.night++,()=>g.clock.minutes++,()=>g.scene="study",()=>g.venue="elsewhere",()=>g.district="elsewhere",()=>g.x=99,()=>g.y=99]){
 fixture(1250);op=confirm();update();reject(()=>op.action());
}
fixture(1250);g.mechanics.health=0;g.mechanics.damage={contundente:4,letal:2,agravado:1};confirm().action();assert.equal(g.mechanics.health,1);assert.equal(g.mechanics.damage.letal,1);assert.equal(g.mechanics.damage.agravado,1);
fixture(1250);g.mechanics.damage={contundente:0,letal:0,agravado:4};assert(c.recoveryChoice().disabled);
fixture(1250);g.embraced=false;assert(!c.recoveryChoice());reject(()=>M.refugeRecovery(g));
fixture(1250);g.mechanics.blood=1;op=confirm();op.action();assert.equal(g.mechanics.blood,0);assert.equal(g.mechanics.health,4);
console.log("PASS C55A: real refuge menu/confirm + advanceClock; night/dawn/stale, incapacity, ordinary vs aggravated, once/night, Ghoul and last Vitae");
