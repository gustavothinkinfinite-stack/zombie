"use strict";
/* Fase XXVI: consecuencias de Parker. Estado en la partida; sin revelaciones sobre Etienne. */
window.VTM_PARKER_POLITICS=(()=>{
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const choices={
  shelter:{label:"Protección discreta de testigos",description:"Reduce la vulnerabilidad de las declaraciones y facilita el contacto Nosferatu.",relations:{nosferatu:2,camarilla:1},risk:-12},
  sheriff:{label:"Custodia bajo autoridad del Sheriff",description:"Solicitá resguardo institucional para las declaraciones, sin sentencia. Lucien puede cuestionar la independencia.",relations:{camarilla:3,brujah:-1},risk:-8},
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
  s.pressure=clamp(Number(s.pressure)||0,0,100);
  migrateHistoricalVerdict(g,s);return s;}
 // Fase XXV ya registraba el dictamen, pero aún no existían los seguimientos políticos.
 // Sólo reconstruir acceso desde el dictamen textual y la marca histórica; nunca volver a premiarlo.
 function migrateHistoricalVerdict(g,s){
  if(s.processed||g.elizabeth?.status!=="reported"||g.elizabeth.court!=="inquiry")return;
  const d=g.parkerDossier,links=d?.linked,docs=d?.collected,evidence=g.elizabeth.evidence;
  if(!Array.isArray(links)||!Array.isArray(docs)||!Array.isArray(evidence)||typeof d.verdict!=="string")return;
  const requires={"EP-03":"apartment","EP-04":"police","EP-05":"apartment","EP-06":"apartment","EP-09":"mathieu","EP-11":"elodie","EP-12":"john","EP-13":"garage"};
  const issueDocs={porter:["EP-04","EP-05"],route:["EP-05","EP-06"],fabric:["EP-03","EP-11","EP-12"],order:["EP-04","EP-05","EP-13"],network:["EP-09","EP-11","EP-13"]};
  const valid=Object.keys(issueDocs).filter(id=>links.includes(id)&&issueDocs[id].every(doc=>docs.includes(doc)&&evidence.includes(requires[doc])));
  const inquiry="Duvalier autoriza nuevas diligencias y suspende cualquier conclusión definitiva contra John.";
  const strong="Duvalier ordena revisar la acusación contra John y abrir una investigación reservada sobre las alteraciones del expediente.";
  const kind=d.verdict.startsWith(strong)&&valid.length>=4?"strong":d.verdict.startsWith(inquiry)&&valid.length>=2?"inquiry":null;
  if(!kind)return;
  s.processed=true;s.verdict=kind;s.flags.prefectura=true;
  if(s.protection)s.flags.testigos=true;
  s.history.unshift("Se conservaron las diligencias autorizadas en la audiencia histórica EP/47.");
  s.history=s.history.slice(0,30);
 }
 function log(g,t){const s=init(g);s.history.unshift("Noche "+(g.clock?.night||1)+": "+t);s.history=s.history.slice(0,30);}
 function protect(g,key){
  const s=init(g);if(!choices[key]||s.protection||!["active","reported","open"].includes(g?.elizabeth?.status))return false;
  s.protection=key;s.flags.testigos=true;
  const v=choices[key];g.factions=g.factions||{};
  for(const [f,n] of Object.entries(v.relations))if(Number.isFinite(g.factions[f]))g.factions[f]=clamp(g.factions[f]+n,-100,100);
  if(Number.isFinite(g.exposure))g.exposure=clamp(g.exposure+v.risk,0,100);
  log(g,v.label+".");return true;
 }
 // La elección nueva se solicita a un contacto real. El expediente sólo
 // muestra las alternativas; no concede por sí solo protección ni favores.
 const protectionRoutes=Object.freeze({
  shelter:Object.freeze({id:"shelter",place:"tuneles",npc:"ingrid",reference:"tunnelContact",attr:"Carisma",skill:"Empatía",difficulty:7,minutes:20}),
  sheriff:Object.freeze({id:"sheriff",place:"elysee",npc:"guardiana",attr:"Carisma",skill:"Etiqueta",difficulty:7,minutes:20}),
  lucien:Object.freeze({id:"lucien",place:"bastilla",npc:"lucien",reference:"brujahContact",attr:"Carisma",skill:"Empatía",difficulty:7,minutes:20})
 });
 function protectionReason(g,id){
  const route=protectionRoutes[id],s=init(g),ev=g?.elizabeth?.evidence;
  if(!route||!s||!["active","reported"].includes(g?.elizabeth?.status))return "Primero abrí el expediente Parker.";
  if(s.protection)return "Ya quedó registrada una protección.";
  if(!Array.isArray(ev)||ev.length<2||!ev.some(k=>["john","mathieu","elodie","police"].includes(k)))return "Reuní referencias del expediente y al menos una fuente testimonial antes de solicitar garantías.";
  if(g.mechanics?.health===0||g.combat?.active||window.VTM_STORY?.initialDisciplinesPending?.(g))return "Recuperate o completá tus acciones pendientes.";
  if(!Number.isInteger(g.clock?.night)||!Number.isFinite(g.clock?.minutes))return "No se conoce el horario actual.";
  if(s.protectionAttemptNight===g.clock.night)return "Ya solicitaste garantías esta noche; podés intentar otra vía mañana.";
  const N=window.VTM_NPCS,A=window.VTM_ARCS,npc=N?.byLocation?.[route.place];
  if(g.scene!=="venue"||g.venue!==route.place||npc?.id!==route.npc||N.nearby?.(g)?.role!=="npc")return "Acercate a "+(npc?.name||"la persona indicada")+" en el recinto de "+route.place+".";
  if(!A?.presence?.(route.npc,g.clock)||!A.presence(route.npc,{minutes:(g.clock.minutes+route.minutes)%1440}))return "La persona no dispone de veinte minutos en este horario.";
  if(id==="sheriff")return g.access?.elysee?null:"Necesitás autorización para entrar al Elíseo.";
  const trust=window.VTM_POLITICS?.trust?.(g,route.npc);
  if(!g.knownNpcs?.includes(route.npc)||!Number.isFinite(trust)||trust<0)return "Necesitás conocer a este contacto y que esté dispuesto a conversar.";
  if(trust>=1||g.access?.[route.reference]||id==="lucien"&&g.elizabeth?.outcome==="lucien")return null;
  return "Necesitás un vínculo de confianza, una referencia previa o el informe entregado a este contacto.";
 }
 function protectionOptions(g){
  if(!g||!["active","reported"].includes(g.elizabeth?.status)||init(g).protection)return [];
  return Object.values(protectionRoutes).map(r=>({...r,label:choices[r.id].label,description:choices[r.id].description,relations:choices[r.id].relations,risk:choices[r.id].risk,reason:protectionReason(g,r.id)}));
 }
 function attemptProtection(g,id,roll){
  if(protectionReason(g,id)||typeof roll?.success!=="boolean")return null;
  const s=init(g),r=protectionRoutes[id];s.protectionAttemptNight=g.clock.night;
  if(!roll.success){
   const message="No se acordaron garantías verificables en esta conversación. No hay nueva protección, favor ni cambio político. Podés intentarlo otra noche.";
   log(g,message);return {success:false,id,minutes:r.minutes,message};
  }
  if(!protect(g,id))return null;
  const message=id==="shelter"?"Ingrid acepta coordinar garantías limitadas para quienes ya declararon. No entrega domicilios, nombres ni otra prueba.":
   id==="lucien"?"Lucien acepta respaldar garantías limitadas para las declaraciones del expediente. No afirma que ningún grupo sea culpable.":
   "La Guardiana registra la solicitud de resguardo bajo la autoridad del Sheriff. No dicta sentencia ni levanta sanciones.";
  return {success:true,id,minutes:r.minutes,message:message+" La protección queda elegida; las pruebas existentes y las causas de Corte se conservan."};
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
 // Las diligencias Prefectura/testigos tienen dos vías de la misma fuente.
 // La mesa documental no presupone una conversación ni autoriza información reservada.
 const followupMethods=Object.freeze({
  prefectura:Object.freeze([
   Object.freeze({id:"documental",role:"workfield",label:"Cotejar las referencias en la mesa de consulta",attr:"Inteligencia",skill:"Investigación",difficulty:7,minutes:15,
    success:"Contrastás la procedencia de la nota y los registros consultables. La referencia queda preparada para la futura consulta documental, sin atribuir la orden a nadie.",failure:"Los documentos todavía no permiten sostener el cotejo. Conservás las referencias y podés volver otra noche."}),
   Object.freeze({id:"archivista",role:"npc",npc:"archivista",reference:"policeReference",label:"Solicitar el cotejo formal al archivista",attr:"Carisma",skill:"Etiqueta",difficulty:7,minutes:15})
  ]),
  testigos:Object.freeze([
   Object.freeze({id:"garantias",role:"workfield",label:"Cotejar las garantías ya registradas en la mesa de trabajo",attr:"Inteligencia",skill:"Investigación",difficulty:7,minutes:15,
    success:"Cotejás las garantías anotadas y las referencias permitidas de rutas y horarios. La documentación orienta la próxima consulta; no identificaste personas ni obtuviste otra declaración.",failure:"Las referencias anotadas no bastan para ordenar la consulta. No perdés las garantías anteriores."}),
   Object.freeze({id:"ingrid",role:"npc",npc:"ingrid",reference:"tunnelContact",label:"Ratificar las garantías con Ingrid",attr:"Carisma",skill:"Empatía",difficulty:7,minutes:15})
  ])
 });
 function followupBaseReason(g,id){
  const s=init(g),r=routes[id];
  if(!r||!unlocked(g,id))return "Esta línea todavía no está habilitada.";
  if(s.followups[id]?.done===true)return "Seguimiento contrastado.";
  if(g.combat?.active)return "Primero resolvé el combate.";
  const place=g.scene==="venue"?g.venue:g.scene==="district"?g.district:null;
  if(place!==r.place)return "Visitá el lugar indicado.";
  if(id==="corte"&&!(g.scene==="venue"&&g.access?.elysee))return "Necesitás ingresar al Elíseo con autorización.";
  if(s.followups[id]?.night===g.clock?.night)return "Ya intentaste este seguimiento esta noche.";
  if(followupMethods[id]){
   if(g.mechanics?.health===0||window.VTM_STORY?.initialDisciplinesPending?.(g))return "Recuperate o completá tus acciones pendientes.";
   if(g.scene!=="venue")return "Entrá al recinto; la lectura del expediente sigue disponible.";
   const n=g.clock?.night,m=g.clock?.minutes;
   if(!Number.isInteger(n)||!Number.isFinite(m)||m<0||m>=1440||!(m<360?360-m>=15:m>=1080&&1800-m>=15))return "No queda tiempo para un cotejo completo esta noche.";
  }
  return null;
 }
 function followupMethodReason(g,id,method){
  const reason=followupBaseReason(g,id);if(reason)return reason;
  if(!followupMethods[id]?.includes(method))return "Método de contraste desconocido.";
  const N=window.VTM_NPCS,A=window.VTM_ARCS,npc=N?.byLocation?.[routes[id].place];
  if(N?.nearby?.(g)?.role!==method.role)return method.role==="npc"?"Acercate al interlocutor indicado.":"Acercate al área de trabajo del recinto.";
  if(method.role!=="npc")return null;
  const trust=method.npc==="ingrid"?window.VTM_POLITICS?.trust?.(g,method.npc):Number(g.npcRelations?.[method.npc])||0;
  if(npc?.id!==method.npc||!g.knownNpcs?.includes(method.npc)||!Number.isFinite(trust)||trust<0)return "Necesitás conocer a este contacto y que esté dispuesto a hablar.";
  if(!(g.access?.[method.reference]||trust>=1||method.npc==="ingrid"&&g.parkerPolitics?.protection==="shelter"))return "Necesitás una referencia anterior o un vínculo de confianza; también podés cotejar documentos.";
  if(!A?.presence?.(method.npc,g.clock)||!A.presence(method.npc,{minutes:(g.clock.minutes+method.minutes)%1440}))return "La persona no dispone de quince minutos en este horario.";
  return null;
 }
 function followupOptions(g,id){
  const r=routes[id];if(!r)return [];
  if(!followupMethods[id])return [{...r,id:"ordinary",label:"Proceder al seguimiento",minutes:15,reason:followupBaseReason(g,id)}];
  return followupMethods[id].map(m=>({...m,reason:followupMethodReason(g,id,m)}));
 }
 function followupReason(g,id,methodId=null){
  const reason=followupBaseReason(g,id);if(reason||!followupMethods[id])return reason;
  const options=followupOptions(g,id);
  if(methodId!==null){const m=options.find(o=>o.id===methodId);return m?m.reason:"Método de contraste desconocido.";}
  if(options.some(o=>!o.reason))return null;
  const role=window.VTM_NPCS?.nearby?.(g)?.role,matched=options.find(o=>o.role===role);
  return matched?.reason||"Acercate a la mesa de trabajo o al interlocutor dentro del recinto.";
 }
 function followup(g,id,roll,methodId=null){
  if(typeof roll?.success!=="boolean")return null;
  const method=followupOptions(g,id).find(o=>!o.reason&&(methodId===null||o.id===methodId));
  if(!method)return null;
  const s=init(g),r=routes[id],done=roll.success;
  s.followups[id]={done,night:g.clock.night,...(followupMethods[id]?{method:method.id}:{})};
  log(g,r.title+(followupMethods[id]?" · "+method.label:"")+" — "+(done?"seguimiento corroborado.":"consulta inconclusa."));
  return {success:done,message:done?method.success||r.success:method.failure||r.failure,benefit:done?r.benefit:"",exposure:done?0:3,minutes:method.minutes};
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
 // Epílogo del EP/47: el dictamen documental precede al cierre de responsabilidad.
 // Nunca declara inocencia, levanta sanciones o atribuye el homicidio.
 const closurePlaces={prefectura:"policia",testigos:"tuneles",corte:"elysee"};
 function closureStatus(g){
  const s=init(g);if(!s?.processed||g?.elizabeth?.status!=="reported")return null;
  const completed=Object.keys(closurePlaces).filter(id=>s.followups?.[id]?.done===true);
  if(!completed.length)return null;
  const c=s.closure&&typeof s.closure==="object"&&!Array.isArray(s.closure)?s.closure:null;
  if(c&&(!["john","court","done"].includes(c.stage)||!completed.includes(c.route)||!["document","witness"].includes(c.mode)))return null;
  const stage=c?.stage||"route",night=g.clock.night,venue=g.scene==="venue"?g.venue:null,free=!g.combat?.active&&g.mechanics?.health!==0&&!window.VTM_STORY?.initialDisciplinesPending?.(g);
  let place=stage==="route"?null:stage==="john"?"saintdenis":stage==="court"?"elysee":null;
  if(stage==="route")place=completed.map(id=>closurePlaces[id]).includes(venue)?venue:closurePlaces[completed[0]];
  const schedule=stage==="john"?"john":stage==="court"||stage==="route"&&place==="elysee"?"guardiana":null;
  const meeting=schedule?window.VTM_ARCS?.waitPlan?.(schedule,g.clock)||null:null;
  const present=!schedule||(window.VTM_ARCS?.presence?.(schedule,g.clock)??true);
  const available=stage!=="done"&&free&&(!c||night>=c.dueNight)&&((stage==="court"&&["house","study","quarters"].includes(g.scene))||(venue===place&&present&&(place!=="elysee"||g.access?.elysee)));
  return {stage,route:c?.route||null,mode:c?.mode||null,place,meeting,available,completed,attempted:c?.attemptNight===night||s.closureAttemptNight===night,
   outcome:c?.outcome||null,objective:stage==="route"?"Volvé a una diligencia EP/47 corroborada para abrir el cierre: "+completed.map(id=>routes[id].title).join(", ")+".":stage==="john"?"Desde la noche "+c.dueNight+", hablá con John Winthrop en Saint-Denis.":stage==="court"?"Desde la noche "+c.dueNight+", presentá el cierre limitado ante la Guardiana o conservá tu registro en el refugio.":"Cierre EP/47 registrado: "+(c.outcome==="formal"?"revisión comunicada a la corte.":c.outcome==="witness"?"garantías limitadas comunicadas.":"registro conservado sin nueva presentación.")};
 }
 function closureOptions(g){
  const s=init(g),status=closureStatus(g);if(!status?.available||status.attempted)return[];
  if(status.stage==="route"){
   const id=status.completed.find(id=>closurePlaces[id]===g.venue);if(!id)return[];
   const r=routes[id];
   return [{id:"document",route:id,label:"Preservar la cadena documental",attr:r.attr,skill:r.skill,difficulty:r.difficulty,minutes:20},
    {id:"witness",route:id,label:"Dar prioridad a la responsabilidad hacia los testigos",attr:"Carisma",skill:"Empatía",difficulty:7,minutes:20}];
  }
  if(status.stage==="john")return [{id:"explain",label:"Explicar los límites de las pruebas",attr:"Carisma",skill:"Empatía",difficulty:6,minutes:18},
   {id:"listen",label:"Escuchar a John sin prometer una exoneración",minutes:12}];
  if(status.stage==="court"){
   if(["house","study","quarters"].includes(g.scene))return [{id:"archive",label:"Conservar el registro sin otra presentación",minutes:10}];
   const c=s.closure,attr=c.mode==="witness"?"Carisma":"Inteligencia",skill=c.mode==="witness"?"Etiqueta":"Política";
   return [{id:"submit",label:"Comunicar el cierre limitado a la Guardiana",attr,skill,difficulty:c.john==="explained"?6:7,minutes:20},
    {id:"archive",label:"No solicitar otra intervención; conservar el registro",minutes:10}];
  }
  return [];
 }
 function resolveClosure(g,id,roll){
  const status=closureStatus(g),o=closureOptions(g).find(x=>x.id===id);if(!status||!o||o.attr&&typeof roll?.success!=="boolean")return null;
  const s=init(g),n=g.clock.night;let message="",success=!o.attr||roll.success;
  if(status.stage==="route"){
   s.closureAttemptNight=n;
   if(success){
    s.closure={stage:"john",route:o.route,mode:id,dueNight:n+1,attemptNight:n};
    message=id==="document"?"Conservaste el orden de los documentos ya comprobados. El expediente no añade un nuevo autor ni establece culpabilidad. La próxima noche podés hablar con John.":"Registraste los compromisos de quienes aportaron testimonios. No creás una fuente nueva ni divulgás nombres. La próxima noche podés hablar con John.";
   }else message="La revisión no permite aún distinguir todas las garantías de la documentación. Podés volver otra noche; no perdés ninguna referencia.";
  }else if(status.stage==="john"){
   const c=s.closure;c.attemptNight=n;
   if(success){
    c.john=id==="explain"?"explained":"heard";c.stage="court";c.dueNight=n+1;
    if(id==="explain"){g.npcRelations=g.npcRelations||{};g.npcRelations.john=clamp((Number(g.npcRelations.john)||0)+1,-3,3);}
    message=id==="explain"?"John reconoce que distinguiste las contradicciones de una absolución automática. Su sanción del Elíseo y la investigación permanecen independientes.":"John cuenta lo que le preocupa. Escuchás sin ofrecer una conclusión que la corte todavía no ha formulado; no cambia su situación.";
   }else message="John todavía teme que tus palabras cambien según quién escuche. Conservás el expediente; podés volver otra noche o limitarte a escucharlo.";
  }else{
   const c=s.closure;c.attemptNight=n;
   if(success){
    c.stage="done";c.closedNight=n;c.outcome=id==="archive"?"archive":c.mode==="document"?"formal":"witness";
    if(c.outcome==="formal"){const court=window.VTM_COURT?.init?.(g);if(court)court.prestige=clamp(court.prestige+1,-30,50);}
    if(c.outcome==="witness"){s.pressure=clamp(s.pressure-5,0,100);window.VTM_CITY_CONSEQUENCES?.communityResolution?.(g,closurePlaces[c.route],"parker-closure",4);}
    message=c.outcome==="formal"?"La Guardiana reconoce el cuidado de la presentación. El dictamen anterior, las sanciones y las causas quedan intactos.":c.outcome==="witness"?"La Guardiana registra tus garantías limitadas; disminuye la tensión documental. No concede inmunidad ni modifica una causa.":"Conservaste el registro para futuras consultas. No reclamaste un nuevo dictamen ni una recompensa.";
    message+=" El cierre no altera la pesquisa independiente del Principado.";
   }else message="La Guardiana solicita otra formulación de las garantías. No cambia el dictamen anterior; podés volver otra noche o conservar tu registro.";
  }
  log(g,message);return {success,message,minutes:o.minutes,state:closureStatus(g)?.stage};
 }
 function summary(g){const s=init(g);return {protection:s.protection,verdict:s.verdict,pressure:s.pressure,paths:next(g),closure:closureStatus(g),history:s.history};}
 return Object.freeze({init,protect,protectionRoutes,protectionReason,protectionOptions,attemptProtection,verdict,summary,choices,next,routes,followupOptions,followupReason,followup,prologueBonus,closureStatus,closureOptions,resolveClosure});
})();
