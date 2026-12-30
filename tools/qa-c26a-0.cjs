"use strict";
const fs=require("fs"),vm=require("vm"),assert=require("assert"),path=require("path");
const root=path.resolve(__dirname,".."),read=f=>fs.readFileSync(path.join(root,f),"utf8"),window={};
const context=vm.createContext({window,rng:.99});
vm.runInContext("Math.random=()=>rng",context);
for(const f of ["vtm-data.js","vtm-content.js","vtm-arcs.js","vtm-mechanics.js","vtm-economy.js","vtm-story.js","vtm-save.js","vtm-main-learning.js","vtm-npcs.js"])vm.runInContext(read(f),context);
const D=window.VTM_DATA,C=window.VTM_CONTENT,A=window.VTM_ARCS,M=window.VTM_MECHANICS,V={init(){},observeBeauty(){},weakness(){return {bonus:0,description:""}}},ST=window.VTM_STORY,ECON=window.VTM_ECONOMY,S=window.VTM_SAVE;
const store={data:{},getItem(k){return this.data[k]??null},setItem(k,v){this.data[k]=v},removeItem(k){delete this.data[k]}};
const key="qa-new-player",source=read("vtm-game.js");
function part(name){const a=source.indexOf(" function "+name+"("),b=source.indexOf("\n function ",a+10);assert(a>=0&&b>a,name);return source.slice(a,b)}
const names=["buildCharacter","confirmNewStory","startStory","addAppreciation","domitorObjective","speak","domitorServiceReason","domitorServiceContext","domitorServiceOption","requestQuest","rememberClue","researchLead","confrontDupont","reportQuest","endQuest","offerEmbrace","disciplineCeremony","diceProfile","dicePool","decisionForecast","standardQuestPlan","resolveStandardQuest","questAction","advanceClock","restUntilTomorrow","elyseeGate","observeObject","enterVenue"];
const creation=source.slice(source.indexOf(" const ITEMS="),source.indexOf(" function show("));
let menu,events=[],g,confirmed=true,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function save(){g=context.game;S.save(store,key,g,D.clans);}
Object.assign(context,{D,C,A,M,ST,V:{normalize:()=>({})},VITAE:V,ECON,SAVER:S,SAVE_KEY:key,localStorage:store,groupsA:Object.keys(D.attributes),groupsH:Object.keys(D.abilities),sum:o=>Object.values(o).reduce((n,v)=>n+v,0),creator:null,game:null,clamp,
askMenu:(title,body,choices)=>menu={title,body,choices},notice(){},hud(){},save,log:x=>{events.push(x);context.game.history.unshift(x);},enterGame(){g=context.game;M.init(g);V.init(g);ST.init(g);ECON.init(g);window.VTM_MAIN_LEARNING.init(g);save();},questObj:id=>D.quests.find(q=>q.id===id),npcIsPresent:id=>A.presence(id,context.game.clock),
exposure:n=>{context.game.exposure=clamp(context.game.exposure+n,0,100);},CITY:null,processReactiveNight(){},processContactNight(){},processPoliticalNight(){},POL:{agenda:()=>[]},SU:{training(){}},TACT:{POWERS:Object.fromEntries(Object.values(D.clans).flatMap(c=>c.disciplines).map(x=>[x,Array.from({length:5},()=>["p","e",1])]))},mentorBondMenu(){},visualTime:0,embraceFxUntil:0,pilotRoom:()=>null,P:null,walkTarget:null,walkRoute:[],increaseFaction:(id,n)=>context.game.factions[id]+=n});
window.confirm=()=>confirmed;
vm.runInContext(creation+names.map(part).join("\n")+"\n",context);
const call=x=>vm.runInContext(x,context);
function choose(txt){const p=menu.choices.find(x=>x.label.includes(txt));assert(p,menu.title+" > "+txt+" "+menu.choices.map(x=>x.label).join("|"));assert(!p.disabled,p.label);p.action();return p}
function fresh(clan,poor=false){
 store.data={};events=[];context.creator=call("freshDraft()");const c=context.creator;c.name="QA "+clan;c.clan=clan;
 // Legal focused build, no advanced save injection.
 const primary=clan==="Tremere"||clan==="Malkavian"?2:clan==="Toreador"||clan==="Ventrue"?1:0;
 const order=[primary,...[0,1,2].filter(i=>i!==primary)];for(const [i,keys] of Object.values(D.attributes).entries()){c.attrRanks[Object.keys(D.attributes)[i]]=order.indexOf(i);let left=[7,5,3][order.indexOf(i)];for(const k of keys){let v=Math.min(left,4);c.attr[k]+=v;left-=v;}}
 for(const [i,keys] of Object.values(D.abilities).entries()){let left=[13,9,5][i];for(const k of keys){let v=Math.min(left,3);c.skills[k]=v;left-=v;}}
 c.backgrounds.Recursos=poor?0:3;c.backgrounds.Aliados=poor?3:0;c.backgrounds.Contactos=2;c.virtues={Conciencia:4,Autocontrol:3,Coraje:3};c.free.will=5;c.free.skills.Investigación=5;
 // Investigación starts 0 in this distribution (last group).
 assert.equal(call("freeSpent()"),15);assert.equal(call("validation(5)"),"");call("startStory()");g=context.game;
 assert.equal(g.clock.night,1);assert.equal(g.clock.minutes,1215);assert.equal(g.appreciation,0);assert(!g.hasSpoken);assert(!g.embraced);assert.equal(g.mechanics.blood,0);assert.equal(g.mechanics.health,7);assert.equal(g.economy.cash,poor?30:144);assert.match(call("domitorObjective()"),/Domitor/);assert.match(ST.noviceGuidance(g),/E,/);g.x=240;g.y=155;return g;
}
function reload(){save();g=context.game=S.load(store,key,D.clans).game;return g;}
function enter(id){ // Boundary harness, no claim of walking or canvas interaction.
 g.scene="paris";g.venue=null;
 if(id==="elysee"&&!g.access.elysee){call("elyseeGate()");choose("Mostrar el documento");}else call("enterVenue(D.locations.find(x=>x.id==="+JSON.stringify(id)+"))");g.x=id==="hemeroteca"?240:130;g.y=id==="hemeroteca"?104:143;
}
function leave(){call("advanceClock(5)");g.scene="house";g.venue=null;g.x=240;g.y=155;}
function rest(){call("restUntilTomorrow()");choose("Descansar y avanzar");}
function askQuest(){call("speak()");choose("Solicitar un nuevo encargo");choose("Aceptar con respeto");}
function report(){leave();call("speak()");choose("Informar del encargo concluido");choose("Informar con honestidad");}
function sourceVisit(id,rng){enter(id);context.rng=rng;call("researchLead("+JSON.stringify({id})+")");const opt=choose("Examinar la fuente");opt.action();assert.equal(g.arc.findings[id].night,g.clock.night);leave();}
function mainQuestSuccess(){askQuest();const q=D.quests.find(x=>x.id===g.activeQuest);enter(q.place);context.rng=.99;call("resolveStandardQuest(questObj(game.activeQuest))");choose("Proceder");report();}

g=fresh("Toreador");context.rng=.99;const invitation=Object.values(C.residenceObjects).flat().find(x=>x.id==="invitation");call("observeObject("+JSON.stringify(invitation)+")");
askQuest();sourceVisit("policia",.99);sourceVisit("stjuly",.99);enter("hemeroteca");call("confrontDupont()");choose("dif. 6");report();assert.equal(g.questIndex,1);assert.equal(g.story.xp,2);assert(!g.embraced);g=reload(g);
console.log("STAGE="+JSON.stringify(g));
