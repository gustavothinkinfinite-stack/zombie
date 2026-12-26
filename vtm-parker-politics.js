"use strict";
/* Fase XXVI: consecuencias de Parker. Estado en la partida; sin revelaciones sobre Etienne. */
window.VTM_PARKER_POLITICS=(()=>{
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const choices={
  shelter:{label:"Protección discreta de testigos",description:"Reduce la vulnerabilidad de las declaraciones y facilita el contacto Nosferatu.",relations:{nosferatu:2,camarilla:1},risk:-12},
  sheriff:{label:"Custodia bajo autoridad del Sheriff",description:"Asegura testigos ante la corte, pero Lucien cuestiona la independencia.",relations:{camarilla:3,brujah:-1},risk:-8},
  lucien:{label:"Garantía negociada con Lucien",description:"La protección Brujah reduce las represalias indiscriminadas, pero Wyndham exige explicaciones.",relations:{brujah:3,camarilla:-1},risk:-6}
 };
 const consequences={
  inquiry:{title:"Nuevas diligencias",text:"La Prefectura debe revisar sus declaraciones. La investigación policial queda disponible como seguimiento.",unlock:"prefectura"},
  strong:{title:"Impugnación documentada",text:"Las contradicciones impiden sostener la acusación original sin nuevas pruebas; el Príncipe autoriza verificar a Mercier.",unlock:"prefectura"},
  protection:{title:"Testimonios bajo protección",text:"Se conserva la posibilidad de ratificar los testimonios sin exponer sus domicilios.",unlock:"testigos"}
 };
 function init(g){if(!g)return null;let s=g.parkerPolitics;if(!s||typeof s!=="object"||Array.isArray(s))s=g.parkerPolitics={};
  s.protection=choices[s.protection]?s.protection:null;s.processed=!!s.processed;s.verdict=s.verdict||null;
  s.flags=s.flags&&typeof s.flags==="object"?s.flags:{};s.followups=s.followups&&typeof s.followups==="object"&&!Array.isArray(s.followups)?s.followups:{};s.history=Array.isArray(s.history)?s.history.slice(-30):[];
  s.pressure=clamp(Number(s.pressure)||0,0,100);return s;}
 function log(g,t){const s=init(g);s.history.unshift("Noche "+(g.clock?.night||1)+": "+t);s.history=s.history.slice(0,30);}
 function protect(g,key){
  const s=init(g);if(!choices[key]||s.protection||!["active","reported","open"].includes(g?.elizabeth?.status))return false;
  s.protection=key;s.flags.testigos=true;
  const v=choices[key];g.factions=g.factions||{};
  for(const [f,n] of Object.entries(v.relations))if(Number.isFinite(g.factions[f]))g.factions[f]=clamp(g.factions[f]+n,-100,100);
  if(Number.isFinite(g.exposure))g.exposure=clamp(g.exposure+v.risk,0,100);
  log(g,v.label+".");return true;
 }
 function verdict(g,links){
  const s=init(g);if(s.processed||g?.elizabeth?.status!=="reported"||links<2)return null;
  s.processed=true;s.verdict=links>=4?"strong":"inquiry";s.flags.prefectura=true;
  if(s.protection)s.flags.testigos=true;
  const c=window.VTM_COURT?.init?.(g);if(c){c.prestige=clamp(c.prestige+(links>=4?3:1),-30,50);c.history.unshift({night:g.clock?.night||1,summary:"EP/47: "+consequences[s.verdict].title+". Examen político, no condena automática."});}
  log(g,"Audiencia EP/47: "+consequences[s.verdict].title+".");
  return consequences[s.verdict];
 }
 const routes=Object.freeze({
  prefectura:Object.freeze({id:"prefectura",place:"policia",title:"Los expedientes de la Prefectura",attr:"Inteligencia",skill:"Investigación",difficulty:7,
   description:"Solicitá el cotejo de la procedencia de la nota de alteración y los registros. No atribuye la orden a una persona.",
   success:"La Prefectura acepta la consulta comparativa. La cadena de custodia del nuevo traslado puede examinarse con una referencia registrada.",failure:"No se autoriza aún la consulta comparativa. Podés volver otra noche.",
   benefit:"Prólogo: hoja de traslado en la comisaría, dificultad −1."}),
  testigos:Object.freeze({id:"testigos",place:"tuneles",title:"La red de testigos",attr:"Carisma",skill:"Empatía",difficulty:7,
   description:"Ratificá las garantías de custodia con la red de Ingrid sin exponer domicilios ni publicar nombres.",
   success:"La red acepta coordinar una consulta prudente sobre rutas y horarios. Su colaboración facilita contrastar el itinerario sin atribuir identidades.",failure:"La red necesita comprobar las garantías. Conservás los testimonios y podés intentarlo otra noche.",
   benefit:"Prólogo: ruta en túneles, dificultad −1."}),
  corte:Object.freeze({id:"corte",place:"elysee",title:"Los cuchillos del Elíseo",attr:"Carisma",skill:"Etiqueta",difficulty:7,
   description:"Solicitá a la Guardiana que aclare el procedimiento para una presentación independiente ante Duvalier.",
   success:"La Guardiana explica cómo registrar nuevas referencias sin mezclar la situación de John con otra pesquisa. La prohibición de acceso de John no se levanta.",failure:"La Guardiana pide que vuelvas a formular la consulta otra noche.",
   benefit:"Prólogo: presentación del dossier al Elíseo, dificultad −1."})
 });
 function unlocked(g,id){
  const s=init(g);
  return !!(s&&g?.elizabeth?.status==="reported"&&(
   id==="prefectura"?s.flags.prefectura===true:id==="testigos"?s.flags.testigos===true:id==="corte"?s.verdict==="strong":false));
 }
 function followupReason(g,id){
  const s=init(g),r=routes[id];
  if(!r||!unlocked(g,id))return "Esta línea todavía no está habilitada.";
  if(s.followups[id]?.done===true)return "Seguimiento contrastado.";
  if(g.combat?.active)return "Primero resolvé el combate.";
  const place=g.scene==="venue"?g.venue:g.scene==="district"?g.district:null;
  if(place!==r.place)return "Visitá el lugar indicado.";
  if(id==="corte"&&!(g.scene==="venue"&&g.access?.elysee))return "Necesitás ingresar al Elíseo con autorización.";
  if(s.followups[id]?.night===g.clock?.night)return "Ya intentaste este seguimiento esta noche.";
  return null;
 }
 function followup(g,id,roll){
  if(followupReason(g,id)||typeof roll?.success!=="boolean")return null;
  const s=init(g),r=routes[id],done=roll.success;
  s.followups[id]={done,night:g.clock.night};
  log(g,r.title+" — "+(done?"seguimiento corroborado.":"consulta inconclusa."));
  return {success:done,message:done?r.success:r.failure,benefit:done?r.benefit:"",exposure:done?0:3};
 }
 function prologueBonus(g,place){
  const f=g?.parkerPolitics?.followups;
  const id=place==="policia"?"prefectura":place==="tuneles"?"testigos":place==="elysee"?"corte":null;
  return id&&f?.[id]?.done===true?1:0;
 }
 function next(g){
  const s=init(g),paths=[];
  for(const r of Object.values(routes)){
   // Keep pending legacy recommendations visible even if the report is not ready.
   if(r.id==="prefectura"&&!s.flags.prefectura||r.id==="testigos"&&!s.flags.testigos||r.id==="corte"&&s.verdict!=="strong")continue;
   paths.push({...r,done:s.followups[r.id]?.done===true,reason:followupReason(g,r.id)});
  }
  return paths;
 }
 function summary(g){const s=init(g);return {protection:s.protection,verdict:s.verdict,pressure:s.pressure,paths:next(g),history:s.history};}
 return Object.freeze({init,protect,verdict,summary,choices,next,routes,followupReason,followup,prologueBonus});
})();
