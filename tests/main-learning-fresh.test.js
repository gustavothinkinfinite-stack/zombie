"use strict";
const fs=require("fs"),vm=require("vm"),assert=require("assert"),path=require("path");
const root=path.resolve(__dirname,".."),read=f=>fs.readFileSync(path.join(root,f),"utf8"),window={};
const context=vm.createContext({window,rng:.99});
vm.runInContext("Math.random=()=>rng",context);
for(const f of ["vtm-urban-layout.js","vtm-data.js","vtm-content.js","vtm-npcs.js","vtm-arcs.js","vtm-mechanics.js","vtm-vitae.js","vtm-economy.js","vtm-story.js","vtm-save.js","vtm-main-learning.js"])vm.runInContext(read(f),context);
const D=window.VTM_DATA,C=window.VTM_CONTENT,A=window.VTM_ARCS,M=window.VTM_MECHANICS,V=window.VTM_VITAE,ST=window.VTM_STORY,ECON=window.VTM_ECONOMY,S=window.VTM_SAVE;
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
 if(id==="elysee"&&!g.access.elysee){call("elyseeGate()");choose("Mostrar el documento");}else call("enterVenue(D.locations.find(x=>x.id==="+JSON.stringify(id)+"))");
 const role=id==="hemeroteca"?"npc":"workfield",anchor=window.VTM_URBAN_LAYOUT?.rooms?.["venue:"+id]?.anchors?.[role]||(role==="npc"?{x:240,y:104}:{x:130,y:143});g.x=anchor.x;g.y=anchor.y;assert.equal(window.VTM_NPCS.nearby(g)?.role,role);
}
function leave(){call("advanceClock(5)");g.scene="house";g.venue=null;g.x=240;g.y=155;}
function rest(){call("restUntilTomorrow()");choose("Descansar y avanzar");}
function askQuest(){call("speak()");choose("Solicitar un nuevo encargo");choose("Aceptar con respeto");}
function report(){leave();call("speak()");choose("Informar del encargo concluido");choose("Informar con honestidad");}
function sourceVisit(id,rng){enter(id);context.rng=rng;call("researchLead("+JSON.stringify({id})+")");const opt=choose("Examinar la fuente");opt.action();assert.equal(g.arc.findings[id].night,g.clock.night);leave();}
function mainQuestSuccess(){askQuest();const q=D.quests.find(x=>x.id===g.activeQuest);enter(q.place);context.rng=.99;call("resolveStandardQuest(questObj(game.activeQuest))");choose("Proceder");report();}
for(const clan of Object.keys(D.clans)){
 g=fresh(clan);context.rng=.99;
 const invitation=Object.values(C.residenceObjects).flat().find(x=>x.id==="invitation");assert(invitation);call("observeObject("+JSON.stringify(invitation)+")");assert(g.observed.invitation);call("speak()");choose("Saludar con el protocolo");assert.equal(g.appreciation,4);call("speak()");choose("Preguntar por la corte");choose("Comprendo las reglas");assert.equal(g.appreciation,5);
 askQuest();assert.equal(g.activeQuest,"archivos");assert.equal(g.appreciation,7);assert.match(call("domitorObjective()"),/2 fuente/);
 sourceVisit("policia",.99);assert.equal(g.arc.clues.length,1);g=reload();sourceVisit("stjuly",.99);assert.equal(g.arc.clues.length,2);
 enter("hemeroteca");context.rng=.99;assert(A.presence("dupont",g.clock));call("confrontDupont()");choose("dif. 6");assert(g.readyReport);report();assert.equal(g.questIndex,1);assert.equal(g.appreciation,41);assert.equal(g.economy.cash,174);assert.equal(g.clock.night,1);assert.equal(g.story.xp,2);
 mainQuestSuccess();assert.equal(g.questIndex,2);assert.equal(g.appreciation,65);assert.equal(g.story.xp,3); // 22+2
 mainQuestSuccess();assert.equal(g.questIndex,3);assert(g.access.elysee);assert.equal(g.appreciation,97);assert.equal(g.story.xp,4); //30+2
 mainQuestSuccess();assert.equal(g.appreciation,100);assert(!g.embraced);assert.equal(g.story.xp,5);assert.equal(g.story.totalXp,5);
 call("speak()");choose("Solicitar el Abrazo");choose("Rechazo por ahora");assert(!g.embraced);assert.equal(g.mechanics.blood,0);
 call("speak()");choose("Solicitar el Abrazo");choose("Acepto el Abrazo");assert(g.embraced);assert(ST.initialDisciplinesPending(g));assert.equal(g.mechanics.blood,10);
 for(const p of D.clans[clan].disciplines)choose("Añadir 1 · "+p);choose("Confirmar Disciplinas");assert(!ST.initialDisciplinesPending(g));assert.equal(Object.values(g.character.disciplines).reduce((a,b)=>a+b,0),3);
 g=reload();assert.equal(g.story.xp,5);assert.equal(g.story.totalXp,5);const cash=g.economy.cash,blood=g.mechanics.blood,n=g.clock.night;rest();assert.equal(g.clock.night,n+1);assert.equal(g.mechanics.blood,blood-1);assert.equal(g.economy.cash,cash+22);M.nextNight(g);assert.equal(g.mechanics.blood,blood-1);
 g.x=240;g.y=155; // La sesión supervisada se inicia junto al Domitor.
 const chosenPower=D.clans[clan].disciplines[0];const training=ST.startDisciplineTraining(g,chosenPower);assert(training);assert.equal(g.story.xp,0);assert.equal(g.story.totalXp,5);assert.equal(g.mechanics.blood,blood-2);assert.equal(ST.finishDisciplineTraining(g),null);g=reload();rest();assert(ST.finishDisciplineTraining(g));assert.equal(g.character.disciplines[chosenPower],2);assert.equal(g.story.totalXp,5);console.log(clan,"fresh to embrace + learning",g.questIndex,"night",g.clock.night,"xp",g.story.xp);
 if(clan==="Ventrue"){for(let i=0;i<5;i++)rest();assert.equal(g.mechanics.blood,2);assert.match(ST.noviceGuidance(g),/selectiva/);g.scene="paris";assert.match(V.huntPreview(g).blocked,/Restricción|restricción/);enter("bastilla");assert(V.huntPreview(g).allowed);assert(V.huntPreview(g).warnings.some(x=>/Autocontrol/.test(x)&&/postergar/.test(x)));console.log("Ventrue: 7 rests and training lead from 10 to 2 Vitae, selective prey still matters");}
}
// All failed early sources/confrontation, then legitimate subsequent quests.
g=fresh("Gangrel");context.rng=0;askQuest();sourceVisit("policia",0);sourceVisit("stjuly",0);assert.equal(g.arc.clues.length,2);assert.equal(g.exposure,18);assert(g.arc.findings.policia.quality==="partial");assert.match(call("domitorObjective()"),/Dupont/);
rest();g=reload();enter("policia");context.rng=.99;call("researchLead({id:'policia'})");choose("Volver a contrastar");assert.equal(g.arc.clues.length,2);assert.equal(g.arc.findings.policia.quality,"verified");leave();
enter("hemeroteca");context.rng=0;call("confrontDupont()");choose("dif. 7");assert(!g.readyReport.success);report();assert.equal(g.questIndex,1);assert.equal(g.appreciation,0);assert.equal(g.economy.cash,176);assert(g.arc.outcome);assert.equal(g.mechanics.blood,0);assert.equal(g.story.xp,2);
mainQuestSuccess();assert.equal(g.questIndex,2);assert(g.appreciation>0);console.log("FAIL branch stays playable, partial→retry, report no soft lock",g.appreciation,g.exposure);

// First-night gate failure, then legitimate invitation from residence, not a synthetic access flag.
g=fresh("Toreador");g.scene="paris";context.rng=0;call("elyseeGate()");choose("Solicitar acceso mediante Carisma");assert(!g.access.elysee);call("elyseeGate()");assert(menu.choices.some(x=>x.disabled&&x.label.includes("ya intentada")));g.scene="house";const inv=Object.values(C.residenceObjects).flat().find(x=>x.id==="invitation");call("observeObject("+JSON.stringify(inv)+")");g.scene="paris";call("elyseeGate()");choose("Mostrar el documento");assert(g.access.elysee);assert.equal(g.venue,"elysee");console.log("Access denied remains recoverable by real residence observation (same night)");

// With no Recursos, first-night main and rest do not require purchases.
g=fresh("Brujah",true);askQuest();sourceVisit("policia",.99);sourceVisit("stjuly",.99);enter("hemeroteca");context.rng=.99;call("confrontDupont()");choose("dif. 6");report();assert.equal(g.economy.cash,60);assert.equal(g.story.xp,2);rest();assert.equal(g.economy.cash,60);assert(!g.embraced);assert.equal(g.mechanics.blood,0);console.log("Recursos0: first quest cost0 EUR, +30 report, no stipend/ghoul Vitae debit");

