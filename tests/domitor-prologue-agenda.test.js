"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const base=path.resolve(__dirname,".."),source=fs.readFileSync(path.join(base,"vtm-game.js"),"utf8");
const window={};for(const f of ["vtm-data.js","vtm-content.js","vtm-arcs.js","vtm-npcs.js","vtm-mechanics.js","vtm-politics.js","vtm-story.js"])vm.runInNewContext(fs.readFileSync(path.join(base,f),"utf8"),{window});
const snippets=[["domitorObjective","hud"],["domitorServiceReason","mentorBondMenu"],["requestQuest","traitsResult"],["rememberClue","researchLead"],["researchLead","confrontDupont"],["confrontDupont","enterCaseInterior"],["reportQuest","endQuest"],["endQuest","offerEmbrace"],["offerEmbrace","disciplineCeremony"]];
const functions=snippets.map(([a,b])=>source.slice(source.indexOf(" function "+a+"("),source.indexOf(" function "+b+"("))).join("\n");
const D=window.VTM_DATA,C=window.VTM_CONTENT,owner={character:{clan:"Toreador",name:"Test",disciplines:{},backgrounds:{Contactos:2}},clock:{night:1,minutes:1230},hasSpoken:true,x:240,y:155,mechanics:{health:7,blood:0},questIndex:0,embraced:false,appreciation:0,activeQuest:null,readyReport:null,arc:{clues:[],outcome:null},relations:{dupont:0},npcRelations:{},exposure:0,scene:"house"};
let dialog,credits=0,rolls=0,award=0,lastDifficulty=0,nextSuccess=true;
const api=vm.runInNewContext(functions+"\n({domitorObjective,requestQuest,researchLead,confrontDupont,reportQuest,offerEmbrace})",{
 game:owner,D,C,window,ST:window.VTM_STORY,askMenu:(title,body,options)=>{dialog={title,body,options}},notice:()=>{},log:()=>{},hud:()=>{},save:()=>{},
 addAppreciation:n=>{owner.appreciation+=n;award+=n},dicePool:(_a,_s,d)=>{rolls++;lastDifficulty=d;return{success:nextSuccess,dice:nextSuccess?[10]:[1],net:nextSuccess?1:0}},
 clamp:(v,a,b)=>Math.min(b,Math.max(a,v)),exposure:n=>owner.exposure+=n,ECON:{creditOnce:()=>{credits++;return 30}},
 advanceClock:n=>owner.clock.minutes+=n,diceProfile:()=>({count:3}),npcIsPresent:id=>window.VTM_ARCS.presence(id,owner.clock),
 visualTime:0,embraceFxUntil:0,M:{...window.VTM_MECHANICS,init:()=>owner.mechanics||(owner.mechanics={})},VITAE:{init:()=>{}},disciplineCeremony:()=>{}
});
api.requestQuest();assert.match(dialog.body,/dos de las tres fuentes/);
const accept=dialog.options[0].action;accept();accept();assert.equal(owner.appreciation,2);assert.equal(owner.activeQuest,"archivos");assert.match(api.domitorObjective(),/2 fuente/);
owner.scene="venue";owner.venue="policia";owner.x=130;owner.y=143;api.researchLead({id:"policia"});const sourceA=dialog.options[0].action;sourceA();sourceA();assert.equal(rolls,1);assert.equal(owner.arc.findings.policia.quality,"verified");assert.match(api.domitorObjective(),/1 fuente/);
owner.venue="stjuly";owner.x=130;owner.y=143;api.researchLead({id:"stjuly"});const sourceB=dialog.options[1].action;sourceB();assert.equal(owner.arc.findings.stjuly.quality,"verified");assert.equal(owner.arc.findings.stjuly.method,"contacts");assert.match(api.domitorObjective(),/Pierre Dupont/);
owner.venue="hemeroteca";owner.x=240;owner.y=104;api.confrontDupont();assert.match(dialog.options[0].label,/dif\. 6/);const negotiate=dialog.options[0].action;negotiate();negotiate();assert.equal(lastDifficulty,6);assert.equal(rolls,3);assert.equal(owner.relations.dupont,3);assert.equal(owner.readyReport.id,"archivos");assert.match(api.domitorObjective(),/informe/);
owner.scene="house";owner.x=240;owner.y=155;api.reportQuest();const report=dialog.options[0].action;report();report();assert.equal(owner.questIndex,1);assert.equal(owner.appreciation,36);assert.equal(credits,1);assert.equal(owner.readyReport,null);
owner.appreciation=100;api.offerEmbrace();const embrace=dialog.options[0].action;embrace();owner.character.disciplines={Auspex:3};embrace();assert.equal(owner.embraced,true);assert.equal(owner.character.disciplines.Auspex,3);
// Partida antigua: una pista anterior sin clasificación permite continuar, no inventa certeza.
owner.embraced=false;owner.activeQuest="archivos";owner.arc={clues:["policia"],outcome:null};owner.readyReport=null;owner.scene="venue";owner.venue="stjuly";owner.x=130;owner.y=143;nextSuccess=false;
const startExposure=owner.exposure;api.researchLead({id:"stjuly"});const partial=dialog.options[0].action;partial();partial();
assert.equal(owner.arc.findings.stjuly.quality,"partial");assert.equal(owner.exposure,startExposure+9);assert.equal(owner.arc.clues.length,2);
owner.venue="hemeroteca";owner.x=240;owner.y=104;api.confrontDupont();assert.match(dialog.options[0].label,/dif\. 7/);
const P=window.VTM_POLITICS,political={embraced:true,scene:"venue",venue:"tuneles",clock:{night:8},politics:{credits:{ingrid:1},debts:[{npc:"ingrid",dueNight:8,status:"open"}],errands:{ingrid:{status:"ready"},lucien:{status:"active",attemptNight:8}}}};
const before=JSON.stringify(political),agenda=P.agenda(political);assert.equal(JSON.stringify(political),before);
assert.equal(agenda[0].kind,"debt");assert.equal(agenda[0].status,"vence esta noche");assert.equal(agenda[0].canSettle,true);assert.equal(agenda.find(x=>x.npc==="ingrid"&&x.kind==="errand").canAct,true);assert.equal(agenda.find(x=>x.npc==="lucien").status,"ya intentado esta noche");
political.clock.night++;assert.equal(P.agenda(political)[0].overdue,true);
console.log("OK: prólogo Dupont de inicio a entrega, guardas idempotentes, calidad de evidencias, Abrazo no duplicado, agenda política verificable.");
