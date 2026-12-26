"use strict";
/* Aprendizaje del servicio al Domitor: un crédito por tipo de encargo, no por ciclo.
   Separado de aprecio, honorario, hechos de campaña y formación. */
window.VTM_MAIN_LEARNING=(()=>{
 const record=x=>!!x&&typeof x==="object"&&!Array.isArray(x);
 const quests=window.VTM_DATA.quests,ids=quests.map(q=>q.id),byId=Object.fromEntries(quests.map(q=>[q.id,q]));
 const standard=ids.filter(id=>!["archivos","prensa"].includes(id)),normal=["archivos",...standard];
 const credit=id=>id==="archivos"?2:1;
 const index=g=>Number.isSafeInteger(g?.questIndex)&&g.questIndex>=0?g.questIndex:null;
 const validNight=g=>Number.isSafeInteger(g?.clock?.night)&&g.clock.night>=1;
 function former(g){
  const n=index(g),out=new Set();if(n===null||n===0)return out;
  const evidence=new Map();let ambiguous=false;
  if(record(g.economy?.rewards))for(const [key,value]of Object.entries(g.economy.rewards)){
   const match=/^main:(0|[1-9]\d*):([a-z]+)$/.exec(key);
   if(value!==true||!match||!ids.includes(match[2]))continue;
   const at=Number(match[1]);if(!Number.isSafeInteger(at)||at>=n)continue;
   out.add(match[2]);if(evidence.has(at)&&evidence.get(at)!==match[2])ambiguous=true;evidence.set(at,match[2]);
  }
  // Si hay una prueba de cada informe anterior, no adivinar otros encargos.
  if(!ambiguous&&evidence.size===n)return out;
  // Legado sin comprobantes completos: unión finita de prefijos de las
  // secuencias históricas, sin inferir logros ni adjudicar PX de oficio.
  for(const order of [ids,normal])for(const id of order.slice(0,Math.min(n,order.length)))out.add(id);
  return out;
 }
 function settled(g){
  const saved=g?.story?.mainLearning,clean={};
  if(record(saved)&&saved.version===1&&record(saved.settled))for(const id of ids){
   const item=saved.settled[id];
   if(record(item)&&["credited","legacyClosed","battleCovered","unverified"].includes(item.kind)){
    // La existencia de una marca conocida impide repetir; no se ajusta el saldo.
    const kind=item.kind==="credited"&&item.points!==credit(id)?"legacyClosed":item.kind,points=kind==="credited"?credit(id):0;
    clean[id]={kind,points,...(Number.isSafeInteger(item.night)&&item.night>=1?{night:item.night}:{})};
   }
  }
  for(const id of former(g))if(!clean[id])clean[id]={kind:"legacyClosed",points:0};
  return clean;
 }
 function init(g){
  if(!g?.character||index(g)===null||!window.VTM_STORY?.init)return null;
  const st=window.VTM_STORY.init(g);
  st.mainLearning={version:1,settled:settled(g)};return st.mainLearning;
 }
 function diceValid(r){
  if(typeof r?.success!=="boolean"||!Array.isArray(r.dice)||r.dice.length<1||r.dice.length>31||
   !r.dice.every(v=>Number.isInteger(v)&&v>=1&&v<=10)||!Number.isInteger(r.difficulty)||r.difficulty<4||r.difficulty>10)return false;
  const net=Math.max(0,r.dice.filter(v=>v>=r.difficulty).length-r.dice.filter(v=>v===1).length);
  return r.net===net&&r.success===(net>0);
 }
 function realAttempt(g,r){
  const q=byId[r.id],n=index(g);
  if(r.battleSource!==undefined){
   const b=r.battleSource;
   if(!record(b)||b.questIndex!==n||b.place!==q.place||!Number.isSafeInteger(b.encounterId)||b.encounterId<1||
    typeof b.credited!=="boolean"||g.combat?.records?.[b.place]!=="won"||
    b.credited!==!!g.combat?.rewards?.[b.place]||r.success!==true||!Array.isArray(r.dice)||r.dice.length!==0)return null;
   return b.credited?"battleCovered":"credited";
  }
  if(!diceValid(r))return null;
  if(r.id==="archivos"){
   const a=g.arc?.outcome,p=window.VTM_CONTENT?.investigation?.approaches?.[a?.approach];
   if(!p||a.success!==r.success||!Array.isArray(a.dice)||a.dice.length!==r.dice.length||
    !a.dice.every((v,i)=>v===r.dice[i])||r.attribute!==p.attr||r.skill!==p.skill||
    r.difficulty!==p.difficulty&&!(a.approach==="persuade"&&r.difficulty===Math.max(4,p.difficulty-1)))return null;
   return "credited";
  }
  const standard=r.attribute===q.attr&&r.skill===q.skill&&[q.difficulty,Math.max(4,q.difficulty-1)].includes(r.difficulty);
  const discrete=r.attribute==="Astucia"&&r.skill==="Sigilo"&&[q.difficulty+1,Math.max(4,q.difficulty)].includes(r.difficulty);
  return standard||discrete?"credited":null;
 }
 function preview(g,r=g?.readyReport){
  const n=index(g);
  if(!g?.character||!validNight(g)||n===null||!record(r)||r!==g.readyReport||r.id!==g.activeQuest||!ids.includes(r.id))
   return {kind:"invalid",points:0};
  const prior=settled(g)[r.id];if(prior)return {kind:"already",points:0,previous:prior.kind};
  const kind=realAttempt(g,r)||"unverified";
  return {kind,points:kind==="credited"?credit(r.id):0};
 }
 function settle(g,r=g?.readyReport){
  if(g?.scene!=="house"||!g.hasSpoken||g.combat?.active)return {kind:"invalid",points:0};
  const result=preview(g,r);if(["invalid","already"].includes(result.kind))return result;
  const book=init(g);if(!book||book.settled[r.id])return {kind:"already",points:0};
  const st=g.story;book.settled[r.id]={kind:result.kind,points:result.points,night:g.clock.night};
  if(result.points){st.xp+=result.points;st.totalXp+=result.points;}
  return result;
 }
 function describe(g,r=g?.readyReport){
  const p=preview(g,r);
  if(p.points)return "Aprendizaje: +"+p.points+" PX al entregar este tipo de encargo por primera vez.";
  if(p.kind==="battleCovered")return "Ya ganaste la experiencia por este encuentro; el informe no suma otro premio.";
  if(p.kind==="already")return "Este tipo de encargo ya fue registrado; no otorga más PX.";
  if(p.kind==="unverified")return "El informe conserva su resultado, sin un intento comprobable para otorgar PX.";
  return "";
 }
 return Object.freeze({init,preview,settle,describe,version:"24A"});
})();