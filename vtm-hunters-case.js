"use strict";
/* Crónicas de París · XXVII-D: Caso 03, primera investigación.
 * Ninguna evidencia revela al informante ni identifica automáticamente a cazadores.
 * Estado opcional en game.hunters.case03; formato de guardado v1 intacto.
 */
window.VTM_HUNTERS_CASE=(()=>{
 const scenes=Object.freeze([
  Object.freeze({id:"refugio",place:"tuneles",title:"Examinar rastros de un refugio abandonado",
   attr:"Percepción",skill:"Investigación",diff:7,
   intro:"Hay rumores de que el antiguo ocupante de un refugio dejó de aparecer. Nadie puede confirmar todavía una desaparición.",
   success:"Hallás marcas de desmontaje reciente y fotografías de accesos tomadas desde la calle. No prueban quién entró ni qué ocurrió con el ocupante.",
   failure:"El refugio parece alterado, pero la oscuridad y los daños impiden distinguir rastros fiables."}),
  Object.freeze({id:"vehiculo",place:"saintdenis",title:"Rastrear el automóvil que vigila las calles",
   attr:"Percepción",skill:"Callejeo",diff:7,
   intro:"Un comerciante recuerda un vehículo detenido varias noches cerca de distintos accesos. Su relato requiere comprobación.",
   success:"Contrastás horarios y parte de una matrícula; el vehículo cambió de ubicación siguiendo las entradas de varios edificios. No identificás a sus ocupantes.",
   failure:"Varias matrículas y vehículos se parecen al descrito. No conseguís una referencia segura."}),
  Object.freeze({id:"registro",place:"policia",title:"Comparar avisos y movimientos policiales",
   attr:"Inteligencia",skill:"Investigación",diff:8,
   intro:"Los avisos de vigilancia mezclan denuncias, patrullajes habituales y anotaciones sin firma. No todos están relacionados.",
   success:"Dos entradas sin firmar comparten horarios con el vehículo y los accesos fotografiados. Su procedencia no consta y la policía no está identificada como responsable.",
   failure:"La documentación disponible carece de firmas y fechas suficientes para confirmar coincidencias."})
 ]);
 const byId=Object.freeze(Object.fromEntries(scenes.map(s=>[s.id,s])));

 // Las personas de interés no son sospechosos confirmados. Cada hipótesis
 // necesita dos comprobaciones independientes de la investigación inicial.
 const people=Object.freeze([
  Object.freeze({id:"mercier",name:"Julien Mercier",role:"nombre vinculado a la reserva de un vehículo; no hay prueba de quién conducía"}),
  Object.freeze({id:"perrin",name:"Madeleine Perrin",role:"nombre que figura en un circuito de entrega de documentos; no se conoce el contenido ni el destinatario final"})
 ]);
 const checks=Object.freeze([
  Object.freeze({id:"alquiler",person:"mercier",place:"saintdenis",title:"Comprobar la reserva del automóvil",
   attr:"Inteligencia",skill:"Investigación",diff:7,
   success:"La reserva de un vehículo comparable figura a nombre de Julien Mercier. El registro no identifica a quien lo conducía.",
   failure:"La oficina de alquiler no puede distinguir la reserva de otros vehículos del mismo modelo."}),
  Object.freeze({id:"porteria",person:"mercier",place:"stjuly",title:"Contrastar la descripción con un portero",
   attr:"Carisma",skill:"Empatía",diff:7,
   success:"Un portero recuerda el vehículo en horarios similares, pero no reconoce al conductor. El testimonio vincula recorridos, no a Mercier con los hechos.",
   failure:"El portero duda de la hora y no puede sostener su descripción."}),
  Object.freeze({id:"copias",person:"perrin",place:"hemeroteca",title:"Comprobar la ruta de los sobres duplicados",
   attr:"Inteligencia",skill:"Investigación",diff:8,
   success:"Un recibo de copias muestra una recogida a nombre de Madeleine Perrin. Nada demuestra que conociera el contenido de los sobres.",
   failure:"Los folios están incompletos y la identidad de quien retiró las copias sigue incierta."}),
  Object.freeze({id:"mensajeria",person:"perrin",place:"policia",title:"Contrastar el registro de mensajería",
   attr:"Percepción",skill:"Investigación",diff:7,
   success:"Una anotación de mensajería confirma la franja horaria de la recogida. No consta una orden policial ni una relación con una célula.",
   failure:"La anotación carece de hora verificable; no demuestra una entrega relacionada."})
 ]);
 const byCheck=Object.freeze(Object.fromEntries(checks.map(d=>[d.id,d])));

 // Tercer tramo: confirmar una red operativa por fuentes independientes.
 const leads=Object.freeze([
  Object.freeze({id:"material",place:"tuneles",title:"Contrastar el material de vigilancia",attr:"Inteligencia",skill:"Investigación",diff:7,
   success:"El material especializado hallado concuerda con las fotografías de varios accesos. Prueba preparación coordinada, no quién la dirigía.",failure:"El estado del material impide comprobar su procedencia o uso."}),
  Object.freeze({id:"itinerario",place:"saintdenis",title:"Verificar itinerarios de observación",attr:"Percepción",skill:"Callejeo",diff:7,
   success:"Los accesos y horarios coinciden con una lista incompleta de personas vigiladas. Las anotaciones distinguen objetivos de observadores, pero no dan identidades verificables.",failure:"El itinerario no puede distinguirse de movimientos habituales."}),
  Object.freeze({id:"aviso",place:"policia",title:"Contrastar los avisos sin firma",attr:"Inteligencia",skill:"Investigación",diff:8,
   success:"Los avisos cruzados y los registros de entrega muestran que la red recibió información anónima. No permiten identificar al informante ni establecer sus motivos.",failure:"La documentación incompleta no permite rastrear la procedencia del aviso."})
 ]);
 const byLead=Object.freeze(Object.fromEntries(leads.map(d=>[d.id,d])));
 let api=null;
 const bind=bridge=>{api=bridge;};
 const night=g=>Math.max(1,Math.floor(Number(g?.clock?.night)||1));
 const unlocked=g=>g?.elizabeth?.hunters===true;
 const localPlace=g=>g?.scene==="district"?g.district:g?.scene==="venue"?g.venue:null;
 const incapacity=g=>g?.mechanics?.health===0?"Estás incapacitado. Podés leer el expediente; retomá la investigación tras recuperarte.":null;
 function localRelief(g,place,key){
  const C=window.VTM_CITY_CONSEQUENCES,before=C?.repressionStatus?.(g,place)?.points||0,heat=C?.heat?.(g,place)||0;
  if(!C?.communityResolution||(!before&&!heat))return false;
  C.communityResolution(g,place,key,4);
  return (C.repressionStatus?.(g,place)?.points||0)<before||(C.heat?.(g,place)||0)<heat;
 }
 const field=(g,place)=>g.scene==="venue"&&g.venue===place&&(!window.VTM_NPCS?.nearby||window.VTM_NPCS.nearby(g)?.role==="workfield");
 function supportReason(g,state,place){
  if(!state||!Number.isInteger(state.dueNight)||state.status!=="pending")return "No hay un compromiso pendiente.";
  if(incapacity(g))return incapacity(g);
  if(g.combat?.active)return "Primero terminá el encuentro.";
  if(night(g)<state.dueNight)return "Disponible desde la noche "+state.dueNight+".";
  if(state.attemptNight===night(g))return "Ya intentaste este contacto esta noche.";
  if(!field(g,place))return "Acercate a la zona de investigación del lugar indicado.";
  return null;
 }
 function read(g){
  const s=g?.hunters?.case03;
  return s&&typeof s==="object"&&!Array.isArray(s)?s:null;
 }
 function init(g){
  if(!unlocked(g))return null;
  if(!g.hunters||typeof g.hunters!=="object"||Array.isArray(g.hunters))g.hunters={};
  let s=read(g);
  if(!s)s=g.hunters.case03={startedNight:night(g),evidence:[],attempts:{},history:[],decision:null,decisionNight:null};
  s.evidence=Array.isArray(s.evidence)?[...new Set(s.evidence.filter(id=>byId[id]))]:[];
  s.initialMethods=s.initialMethods&&typeof s.initialMethods==="object"&&!Array.isArray(s.initialMethods)?s.initialMethods:{};
  if(!s.attempts||typeof s.attempts!=="object"||Array.isArray(s.attempts))s.attempts={};
  s.history=Array.isArray(s.history)?s.history.filter(x=>typeof x==="string").slice(-16):[];
  if(!["archive","warn"].includes(s.decision))s.decision=null;
  s.correlations=Array.isArray(s.correlations)?
   [...new Set(s.correlations.filter(id=>byCheck[id]))]:[];
  if(!s.correlationAttempts||typeof s.correlationAttempts!=="object"||Array.isArray(s.correlationAttempts))
   s.correlationAttempts={};
  if(!["protect","shadow"].includes(s.followupDecision))s.followupDecision=null;
  s.operationalEvidence=Array.isArray(s.operationalEvidence)?
   [...new Set(s.operationalEvidence.filter(id=>leads.some(d=>d.id===id)))]:[];
  if(!s.operationalAttempts||typeof s.operationalAttempts!=="object"||Array.isArray(s.operationalAttempts))s.operationalAttempts={};
  if(!["secure","alert"].includes(s.operationalDecision))s.operationalDecision=null;
  const knownNights=[s.decisionNight,s.followupNight,s.operationalNight,...Object.values(s.attempts),...Object.values(s.correlationAttempts),...Object.values(s.operationalAttempts)].filter(n=>Number.isInteger(n)&&n>=1);
  if(!Number.isInteger(s.startedNight)||s.startedNight<1)s.startedNight=knownNights.length?Math.min(...knownNights):night(g);
  // Los hitos sin las fuentes de su etapa no deben bloquear las pesquisas antiguas.
  const preserve=(key)=>{if(!s.legacyPhases||typeof s.legacyPhases!=="object")s.legacyPhases={};if(!s.legacyPhases[key])s.legacyPhases[key]=s[key];s[key]=null;};
  if(s.decision&&s.evidence.length<scenes.length)preserve("decision");
  if(s.followupDecision&&(!s.decision||s.correlations.length<checks.length))preserve("followupDecision");
  if(s.operationalDecision&&(!s.followupDecision||s.operationalEvidence.length<leads.length))preserve("operationalDecision");
  return s;
 }
 function progress(g){
  const s=read(g);
  const evidence=Array.isArray(s?.evidence)?scenes.filter(d=>s.evidence.includes(d.id)).map(d=>d.id):[];
  const correlations=Array.isArray(s?.correlations)?
   checks.filter(d=>s.correlations.includes(d.id)).map(d=>d.id):[];
  const suspects=people.map(person=>{
   const confirmed=checks.filter(d=>d.person===person.id&&correlations.includes(d.id)).length;
   const identified=correlations.includes(person.id==="mercier"?"alquiler":"copias");
   return{id:person.id,
    name:identified?person.name:person.id==="mercier"?"Persona vinculada al vehículo":"Persona vinculada a los sobres",
    role:identified?person.role:"Identidad todavía no establecida mediante documentos",
    confirmed,total:2,status:confirmed===2?"dos fuentes contrastadas":confirmed===1?"una fuente: falta contraste":"sin corroborar"};
  });
  const operationalEvidence=Array.isArray(s?.operationalEvidence)?
   leads.filter(d=>s.operationalEvidence.includes(d.id)).map(d=>d.id):[];
  const operationalOpen=unlocked(g)&&evidence.length===scenes.length&&["archive","warn"].includes(s?.decision)&&
   correlations.length===checks.length&&["protect","shadow"].includes(s?.followupDecision);
  return{unlocked:unlocked(g),started:!!s,found:evidence.length,total:scenes.length,
   operationalOpen,operationalFound:operationalOpen?operationalEvidence.length:0,operationalTotal:leads.length,
   operationalDecision:operationalOpen&&operationalEvidence.length===leads.length&&["secure","alert"].includes(s?.operationalDecision)?s.operationalDecision:null,
   nextLeads:operationalOpen?leads.filter(d=>!operationalEvidence.includes(d.id)).map(d=>({place:d.place,title:d.title})):[],
   crosschecked:correlations.length,checksTotal:checks.length,suspects,
   followupDecision:["protect","shadow"].includes(s?.followupDecision)?s.followupDecision:null,
   nextChecks:checks.filter(d=>!correlations.includes(d.id)).map(d=>({place:d.place,title:d.title})),
   evidence:evidence.map(id=>byId[id].title),ready:evidence.length===scenes.length,
   decision:["archive","warn"].includes(s?.decision)?s.decision:null,
   next:scenes.filter(d=>!evidence.includes(d.id)).map(d=>({place:d.place,title:d.title})),
   history:Array.isArray(s?.history)?s.history.slice(-8):[]};
 }
 function nextObjective(g){
  const p=progress(g);if(!p.unlocked)return "Primero examiná la vigilancia humana en los túneles del expediente Elizabeth Parker.";
  const format=items=>items.map(x=>x.title+" ("+x.place+")").join("; ");
  if(!p.ready)return "Contrastá las fuentes preliminares: "+format(p.next)+". Entrá al recinto y acercate a Trabajo de campo; algunos aliados pueden ayudarte en su horario.";
  if(!p.decision)return "Revisá el informe preliminar y decidí si resguardarlo o comunicar una advertencia.";
  if(p.crosschecked<p.checksTotal)return "Contrastá las referencias cruzadas: "+format(p.nextChecks)+". Acercate a Trabajo de campo de cada recinto.";
  if(!p.followupDecision)return "Elegí cómo tratar a los testigos; las personas de interés no son culpables confirmados.";
  if(p.operationalFound<p.operationalTotal)return "Contrastá las fuentes operacionales: "+format(p.nextLeads)+". Acercate a Trabajo de campo de cada recinto.";
  if(!p.operationalDecision)return "Decidí el destino del expediente operativo; aún no conocés al informante ni a los responsables.";
  return "Expediente operativo cerrado. Las identidades y el origen de las filtraciones siguen sin verificarse.";
 }
 function sourceTimeReason(g,minutes){
  const m=g?.clock?.minutes,left=Number.isInteger(m)&&m>=0&&m<1440?(m<360?360-m:m>=1080?1800-m:0):0;
  return left<=minutes?"No quedan "+minutes+" minutos completos antes del alba. Podés continuar otra noche.":null;
 }
 function ordinaryFieldReason(g,place){
  if(window.VTM_STORY?.initialDisciplinesPending?.(g))return "Completá primero tus dones iniciales.";
  if(g.scene!=="venue"||g.venue!==place||window.VTM_NPCS?.nearby?.(g)?.role!=="workfield")return "Entrá al recinto indicado y acercate a la zona de investigación (Trabajo de campo).";
  return sourceTimeReason(g,15);
 }
 function initialStatusReason(g,id){
  if(incapacity(g))return incapacity(g);
  const d=byId[id];
  if(!d)return "No existe esa línea de investigación.";
  if(!unlocked(g))return "Todavía no tenés indicios de vigilancia humana sobre el refugio.";
  if(g?.combat?.active)return "Primero debés terminar el combate.";
  if(localPlace(g)!==d.place)return "Debés trasladarte al lugar indicado.";
  const s=read(g);
  if(s?.decision)return "El informe preliminar ya está registrado.";
  if(s?.evidence?.includes(id))return "Esta fuente ya está contrastada.";
  if(s?.attempts?.[id]===night(g))return "Ya examinaste esta fuente esta noche.";
  return null;
 }
 function canAttempt(g,id){return initialStatusReason(g,id)||ordinaryFieldReason(g,byId[id].place);}
 function attempt(g,id,roll,method="ordinary"){
  const path=typeof method==="string"&&method.startsWith("ally:")?alliedPaths.find(p=>p.source===id&&"ally:"+p.id===method):null;
  const reason=typeof method==="string"&&method.startsWith("ally:")?(path?alliedReason(g,path):"No existe esta diligencia."):canAttempt(g,id);
  if(reason||typeof roll?.success!=="boolean")return null;
  const s=init(g),d=byId[id],n=night(g);
  s.attempts[id]=n;
  if(roll.success){s.evidence.push(id);s.initialMethods[id]=method;}
  const message=roll.success?d.success:d.failure;
  s.history.push("Noche "+n+": "+d.title+" — "+(roll.success?"indicio corroborado.":"información insuficiente."));
  s.history=s.history.slice(-16);
  return{success:roll.success,message,found:s.evidence.length,total:scenes.length,
   ready:s.evidence.length===scenes.length};
 }
 // Diligencias aliadas para las mismas fuentes preliminares. Una referencia
 // permite pedir una consulta, no acredita una pista ni exonera a nadie.
 const alliedPaths=Object.freeze([
  Object.freeze({id:"archivista",source:"registro",place:"policia",npc:"archivista",reference:"policeReference",attr:"Carisma",skill:"Etiqueta",difficulty:7,minutes:20,label:"Solicitar cotejo formal de los avisos con el archivista"}),
  Object.freeze({id:"john",source:"vehiculo",place:"saintdenis",npc:"john",reference:"sheriffWarning",attr:"Carisma",skill:"Empatía",difficulty:7,minutes:20,label:"Revisar las coincidencias del vehículo con John y la referencia de Mathieu"})
 ]);
 function alliedReason(g,path){
  if(!alliedPaths.includes(path))return "No existe esta diligencia.";
  if(window.VTM_STORY?.initialDisciplinesPending?.(g))return "Completá primero tus dones iniciales.";
  const reason=initialStatusReason(g,path.source);if(reason)return reason;
  const time=sourceTimeReason(g,path.minutes);if(time)return time;
  const N=window.VTM_NPCS,A=window.VTM_ARCS,npc=N?.byLocation?.[path.place];
  if(g.scene!=="venue"||g.venue!==path.place||npc?.id!==path.npc||N?.nearby?.(g)?.role!=="npc")return "Acercate al interlocutor en el recinto.";
  if(!g.knownNpcs?.includes(path.npc)||!g.access?.[path.reference])return "Necesitás conocer al contacto y disponer de su referencia anterior.";
  if(path.id==="john"&&!g.elizabeth?.evidence?.includes("mathieu"))return "Antes necesitás el testimonio ya contrastado de Mathieu en el expediente Parker.";
  const trust=path.id==="john"?window.VTM_POLITICS?.trust?.(g,path.npc):Number(g.npcRelations?.[path.npc])||0;
  if(!Number.isFinite(trust)||trust<0)return "El contacto no está dispuesto a colaborar en este momento.";
  if(!A?.presence?.(path.npc,g.clock)||!A.presence(path.npc,{minutes:(g.clock.minutes+path.minutes)%1440}))return "El interlocutor no dispone de veinte minutos en este horario.";
  return null;
 }
 function alliedAttempt(g,path,roll){
  if(alliedReason(g,path)||typeof roll?.success!=="boolean")return null;
  const result=attempt(g,path.source,roll,"ally:"+path.id);if(!result)return null;
  const pre=path.id==="archivista"?"El encargado permite cotejar avisos accesibles y sus horarios. No certifica ninguna acusación.":"John te ayuda a ordenar las fechas de las referencias anteriores. No afirma haber visto el vehículo ni que los dos casos tengan el mismo responsable.";
  const text=roll.success?pre+" "+result.message:pre+" No lograste una comparación verificable; conservás la referencia anterior y podés usar otra vía en una noche posterior.";
  return {...result,message:text+" Fuentes preliminares: "+result.found+"/"+result.total+".",minutes:path.minutes};
 }
 // La experiencia se acredita por el cierre nuevo de un hito, no por cada
 // fuente ni por consultar el expediente. No reconstruye premios históricos.
 function milestoneXp(g,s,id,legacyKey){
  if(s.legacyPhases?.[legacyKey])return 0;
  const ledger=s.milestoneCredits&&typeof s.milestoneCredits==="object"&&!Array.isArray(s.milestoneCredits)?s.milestoneCredits:(s.milestoneCredits={});
  if(ledger[id])return 0;
  const story=window.VTM_STORY?.init?.(g);if(!story)return 0;
  ledger[id]=true;story.xp+=2;story.totalXp+=2;return 2;
 }
 const xpNote=r=>r?.xp?"\n\nExperiencia por cerrar esta etapa: +"+r.xp+" PX.":"";
 function compare(g,decision){
  if(incapacity(g))return null;
  const p=progress(g);
  if(!p.unlocked||!p.started||!p.ready||p.decision||
     !["archive","warn"].includes(decision)||g.combat?.active)return null;
  const s=init(g);
  s.decision=decision;s.decisionNight=night(g);
  if(decision==="warn")s.warningSupport={dueNight:night(g)+1,status:"pending"};
  const message=decision==="archive"?
   "Archivaste las tres fuentes bajo reserva. Los indicios son compatibles con una vigilancia humana coordinada, pero no prueban la identidad, los objetivos ni la fuente de la información.":
   "Compartiste una advertencia sin nombres con contactos de confianza. Los indicios apuntan a vigilancia humana coordinada, pero avisar puede atraer nuevas miradas; nadie ha identificado a los responsables.";
  s.history.push("Noche "+night(g)+": informe preliminar "+(decision==="archive"?"resguardado.":"comunicado con prudencia."));
  s.history=s.history.slice(-16);
  return{message,exposure:decision==="warn"?3:0,decision,xp:milestoneXp(g,s,"preliminary","decision")};
 }

 function atPlace(g,place){
  return !!(unlocked(g)&&(scenes.some(d=>d.place===place)||
   (read(g)?.decision&&checks.some(d=>d.place===place))||
   (progress(g).operationalOpen&&leads.some(d=>d.place===place))));
 }
 function canCorrelate(g,id){
  if(incapacity(g))return incapacity(g);
  const d=byCheck[id],state=read(g);
  if(!d)return "Referencia inexistente.";
  if(!unlocked(g))return "Primero debés investigar la vigilancia humana sobre Bapthiste.";
  if(!progress(g).ready||!state?.decision)return "Primero debés contrastar tres fuentes y decidir cómo manejar el informe preliminar.";
  if(g?.combat?.active)return "Debés resolver el combate antes de investigar.";
  if(localPlace(g)!==d.place)return "Debés acudir al lugar de la comprobación.";
  if(state.followupDecision)return "El balance de personas de interés ya fue registrado.";
  if(state.correlations?.includes(id))return "Este contraste ya está registrado.";
  if(state.correlationAttempts?.[id]===night(g))return "Ya intentaste este contraste esta noche.";
  return ordinaryFieldReason(g,d.place);
 }
 function correlate(g,id,roll){
  if(canCorrelate(g,id)||typeof roll?.success!=="boolean")return null;
  const s=init(g),d=byCheck[id],n=night(g);
  s.correlationAttempts[id]=n;
  if(roll.success)s.correlations.push(id);
  const p=progress(g);
  s.history.push("Noche "+n+": "+d.title+" — "+(roll.success?"contraste anotado.":"sin corroborar."));
  s.history=s.history.slice(-16);
  return{success:roll.success,message:roll.success?d.success:d.failure,
   found:p.crosschecked,total:checks.length,suspects:p.suspects};
 }
 function concludeCorrelations(g,choice){
  if(incapacity(g))return null;
  const p=progress(g),s=read(g);
  if(!unlocked(g)||!p.ready||!p.decision||p.crosschecked!==checks.length||
   p.followupDecision||g?.combat?.active||!["protect","shadow"].includes(choice))return null;
  init(g);
  s.followupDecision=choice;s.followupNight=night(g);
  s.witnessSupport={mode:choice,dueNight:night(g)+1,status:"pending"};
  const message=choice==="protect"?
   "Decidiste advertir de forma discreta a los testigos y mantener ambas fichas bajo reserva. Las fuentes muestran movimientos vinculados, pero no permiten acusar a Mercier ni a Perrin de cazar Vástagos.":
   "Decidiste observar a distancia los próximos movimientos de ambos contactos. El seguimiento añade exposición, aunque ninguna de las pruebas demuestra que Mercier o Perrin sean integrantes de la célula.";
  s.history.push("Noche "+night(g)+": "+(choice==="protect"?"testigos prevenidos;":"observación discreta decidida;")+" identidades sin confirmar.");
  s.history=s.history.slice(-16);
  return{choice,message,exposure:choice==="shadow"?5:0,xp:milestoneXp(g,s,"correlations","followupDecision")};
 }
 // Apoyos de decisiones nuevas; nunca se deducen de un guardado antiguo.
 function warningRouteReason(g){
  const s=read(g);if(s?.decision!=="warn")return "No hubo un aviso preliminar en esta decisión.";
  const reason=supportReason(g,s.warningSupport,"stjuly");
  return reason||canCorrelate(g,"porteria");
 }
 function warningRoute(g,roll){
  if(warningRouteReason(g)||typeof roll?.success!=="boolean")return null;
  const s=read(g),r=correlate(g,"porteria",roll);if(!r)return null;
  s.warningSupport.attemptNight=night(g);if(roll.success)s.warningSupport.status="used";
  return {...r,minutes:15,message:(roll.success?"El aviso previo permitió retomar la conversación con el portero. ":"El portero todavía no puede confirmar el relato. ")+r.message};
 }
 const witnessPlans={protect:{place:"stjuly",label:"Escuchar al portero tras la advertencia (apoyo voluntario y alivio local)",attr:"Carisma",skill:"Empatía",difficulty:6,minutes:15},shadow:{place:"saintdenis",label:"Contrastar las notas de observación (un cotejo alternativo)",attr:"Percepción",skill:"Alerta",difficulty:7,minutes:15}};
 function witnessPlan(g){
  const s=read(g),state=s?.witnessSupport,p=witnessPlans[state?.mode];
  if(!p||s.operationalDecision||state.mode!==s.followupDecision||state.status!=="pending")return null;
  return {...p,mode:state.mode,reason:supportReason(g,state,p.place),dueNight:state.dueNight};
 }
 function witnessFollowThrough(g,roll){
  const plan=witnessPlan(g),s=read(g);if(!plan||plan.reason||typeof roll?.success!=="boolean")return null;
  const state=s.witnessSupport;state.attemptNight=night(g);
  if(roll.success){state.status="ready";state.readyNight=night(g);}
  const relief=roll.success&&plan.mode==="protect"?localRelief(g,"stjuly","case03-protect"):false;
  const message=plan.mode==="protect"?(roll.success?"El portero acepta seguir colaborando sin exponerse. Sus observaciones previas podrán acompañar el contraste del itinerario en Saint-Denis. Todavía no demuestran quién conduce.":"El portero no se siente preparado para participar. Conservás las fuentes y podés hablar otra noche."):(roll.success?"Ordenaste las observaciones ya disponibles. Podés cotejarlas con el material o el itinerario en una consulta documental; aún no corroboran ninguno.":"Las observaciones siguen siendo ambiguas. Podés contrastarlas otra noche o usar la investigación ordinaria.");
  s.history.push("Noche "+night(g)+": "+message);s.history=s.history.slice(-16);
  return {success:roll.success,mode:plan.mode,minutes:plan.minutes,exposure:roll.success?0:3,relief,message};
 }
 const supportPaths=Object.freeze([
  {mode:"protect",id:"itinerario",label:"Contrastar el itinerario con el relato voluntario del portero",attr:"Carisma",skill:"Empatía",difficulty:6},
  {mode:"shadow",id:"itinerario",label:"Cotejar las anotaciones de observación con el itinerario",attr:"Inteligencia",skill:"Investigación",difficulty:6},
  {mode:"shadow",id:"material",label:"Cotejar las anotaciones con el material recuperado",attr:"Percepción",skill:"Alerta",difficulty:6}
 ]);
 function supportPathReason(g,p){
  const s=read(g),state=s?.witnessSupport,d=byLead[p?.id];
  if(!supportPaths.includes(p)||!state||state.mode!==p.mode||state.status!=="ready"||s.followupDecision!==p.mode)return "No hay un apoyo de esta decisión disponible.";
  if(!field(g,d.place))return "Acercate a la zona de investigación del lugar.";
  return canOperational(g,p.id);
 }
 function witnessSupportPaths(g){
  const s=read(g),state=s?.witnessSupport;
  if(state?.status!=="ready"||s.operationalDecision)return [];
  return supportPaths.filter(p=>p.mode===state.mode&&localPlace(g)===byLead[p.id].place).map(p=>({...p,reason:supportPathReason(g,p)}));
 }
 function useWitnessSupport(g,id,roll){
  const s=read(g),p=supportPaths.find(x=>x.id===id&&x.mode===s?.witnessSupport?.mode);
  if(!p||supportPathReason(g,p)||typeof roll?.success!=="boolean")return null;
  const r=operationalAttempt(g,id,roll);if(!r)return null;
  if(roll.success)s.witnessSupport.status="used";
  return {...r,minutes:15,message:r.message+(roll.success?" El apoyo se utilizó en esta fuente; no constituye una segunda prueba.":" El expediente permanece abierto y el apoyo no se pierde.")};
 }
 function aftermath(g){
  const state=read(g),n=night(g);
  if(!["protect","shadow"].includes(state?.followupDecision)||!Number.isInteger(state.followupNight)||
   n<=state.followupNight||n>state.followupNight+2)return "";
  return state.followupDecision==="protect"?
   "Al regresar, algunos testigos procuran no exponerse. Tu advertencia fue recibida, aunque no aportó nombres nuevos.":
   "Al regresar, el automóvil observado ya no ocupa el mismo lugar. No sabés si la vigilancia se trasladó o si eran movimientos ajenos al caso.";
 }

 // Una revisión de seguridad personal separa un incidente propio de evidencia sobre terceros.
 function huntReviewIncident(g){
  const s=read(g),n=night(g),events=g.mechanics?.huntHistory;
  if(!unlocked(g)||!s?.evidence?.length||!Array.isArray(events))return null;
  return events.slice().reverse().find(e=>Number.isInteger(e?.night)&&e.night<n&&e.night>=s.startedNight&&(e.success===false||e.approach==="reckless"))||null;
 }
 function huntReviewStatus(g){
  const last=huntReviewIncident(g),s=read(g),n=night(g);
  if(!last)return null;
  const here=["house","study","quarters"].includes(g.scene)&&!g.combat?.active&&!incapacity(g);
  return {night:last.night,complete:!!s.huntReview?.complete,ready:here&&!s.huntReview?.complete&&s.huntReview?.attemptNight!==n,here,reviewReason:sourceTimeReason(g,15),
   text:"Una caza de la noche "+last.night+" elevó el riesgo. Todavía no existe prueba de conexión con la vigilancia investigada."};
 }
 function reviewHunt(g,choice,roll){
  const status=huntReviewStatus(g);
  if(!status?.ready||!["review","defer"].includes(choice)||choice==="review"&&(status.reviewReason||typeof roll?.success!=="boolean"))return null;
  const s=init(g),n=night(g);
  if(choice==="defer"){
   s.huntReview={attemptNight:n,incidentNight:status.night,complete:false,choice};
   return {choice,success:true,minutes:0,message:"Decidiste dedicar la noche a otros asuntos. El expediente no cambia."};
  }
  s.huntReview={attemptNight:n,incidentNight:status.night,complete:!!roll.success,choice};
  const message=roll.success?"Separaste el relato de tu caza de los indicios independientes del expediente. Preparaste una nota de investigación para otra prueba: la conexión sigue sin demostrarse.":
    "Las notas personales no bastan para una comparación fiable. Conservás el expediente y podés revisar otra noche.";
  if(roll.success)window.VTM_MECHANICS?.reward?.(g,"pista",1);
  s.history.push("Noche "+n+": revisión de incidente propio — "+(roll.success?"notas separadas":"inconclusa")+".");
  s.history=s.history.slice(-16);
  return {choice,success:!!roll.success,minutes:15,message};
 }
 function canOperational(g,id){
  if(incapacity(g))return incapacity(g);
  const d=leads.find(x=>x.id===id),p=progress(g),s=read(g);
  if(!d)return "Fuente operacional inexistente.";
  if(!p.operationalOpen)return "Primero debés completar el balance de personas de interés.";
  if(g?.combat?.active)return "Debés resolver el combate antes de investigar.";
  if(localPlace(g)!==d.place)return "Debés acudir al lugar indicado.";
  if(p.operationalDecision)return "El informe operacional ya está cerrado.";
  if(s?.operationalEvidence?.includes(id))return "Esta fuente ya está contrastada.";
  if(s?.operationalAttempts?.[id]===night(g))return "Ya intentaste esta fuente esta noche.";
  return ordinaryFieldReason(g,d.place);
 }
 function operationalAttempt(g,id,roll){
  if(canOperational(g,id)||typeof roll?.success!=="boolean")return null;
  const s=init(g),d=byLead[id],n=night(g);
  s.operationalAttempts[id]=n;
  if(roll.success)s.operationalEvidence.push(id);
  s.history.push("Noche "+n+": "+d.title+" — "+(roll.success?"contraste operacional anotado.":"sin corroborar."));
  s.history=s.history.slice(-16);
  return{success:roll.success,message:roll.success?d.success:d.failure,found:s.operationalEvidence.length,total:leads.length};
 }
 function concludeOperational(g,choice){
  if(incapacity(g))return null;
  const p=progress(g);
  if(!p.operationalOpen||p.operationalFound!==leads.length||p.operationalDecision||g?.combat?.active||!["secure","alert"].includes(choice))return null;
  const s=init(g);s.operationalDecision=choice;s.operationalNight=night(g);
  if(choice==="alert")s.closureSupport={dueNight:night(g)+1,status:"pending"};
  const message=choice==="secure"?
   "Cerraste el expediente operativo con custodia discreta. Las fuentes independientes documentan una red de vigilancia vinculada a la caza de Vástagos y avisos anónimos. No identifican a sus miembros ni al informante.":
   "Distribuiste un aviso de seguridad restringido. Las fuentes independientes documentan una red de vigilancia vinculada a la caza de Vástagos y avisos anónimos; alertar a los contactos deja un rastro. No identifican al informante ni permiten acusar a Mercier o Perrin.";
  s.history.push("Noche "+night(g)+": expediente operativo cerrado; "+(choice==="secure"?"custodia discreta.":"aviso restringido."));
  s.history=s.history.slice(-16);
  return{choice,message,exposure:choice==="alert"?4:0,xp:milestoneXp(g,s,"operational","operationalDecision")};
 }
 // Respuesta local tras el aviso final, sin alterar el expediente ni la identidad de nadie.
 function closurePlan(g){
  const s=read(g),state=s?.closureSupport;if(s?.operationalDecision!=="alert"||state?.status!=="pending")return null;
  return {place:"saintdenis",label:"Escuchar la respuesta al aviso de seguridad (alivio local)",attr:"Carisma",skill:"Etiqueta",difficulty:6,minutes:15,dueNight:state.dueNight,reason:supportReason(g,state,"saintdenis")};
 }
 function closureFollowThrough(g,roll){
  const plan=closurePlan(g),s=read(g);if(!plan||plan.reason||typeof roll?.success!=="boolean")return null;
  const state=s.closureSupport;state.attemptNight=night(g);if(roll.success)state.status="used";
  const relief=roll.success?localRelief(g,"saintdenis","case03-alert"):false;
  const message=roll.success?"Los contactos reciben el aviso limitado y aceptan mantener el asunto bajo reserva. La inquietud local puede disminuir. El expediente sigue cerrado; no hay identidades nuevas.":"Aún no hay una respuesta que permita calmar la inquietud. El expediente permanece cerrado; podés volver otra noche.";
  s.history.push("Noche "+night(g)+": "+message);s.history=s.history.slice(-16);
  return {success:roll.success,minutes:plan.minutes,exposure:roll.success?0:3,relief,message};
 }
 function routeSummary(g){
  const s=read(g),out=[];
  if(s?.warningSupport?.status==="pending"&&!s.followupDecision&&!s.correlations?.includes("porteria"))out.push("Aviso inicial: conversación voluntaria con el portero, desde noche "+s.warningSupport.dueNight+" en St. July.");
  const w=s?.witnessSupport;if(w&&!s.operationalDecision){if(w.status==="pending")out.push((w.mode==="protect"?"Protección: escuchar al portero en St. July":"Observación: ordenar notas en Saint-Denis")+" desde noche "+w.dueNight+".");if(w.status==="ready"&&supportPaths.some(p=>p.mode===w.mode&&!s.operationalEvidence?.includes(p.id)))out.push(w.mode==="protect"?"El relato voluntario puede apoyar el próximo contraste del itinerario en Saint-Denis.":"Las notas pueden ayudar en un contraste del material o el itinerario. Elegí uno.");}
  if(s?.closureSupport?.status==="pending")out.push("Respuesta al aviso final: Saint-Denis desde noche "+s.closureSupport.dueNight+".");
  return out.join("\n");
 }
 // Alternativas a la investigación convencional. La tirada comprueba los
 // mismos indicios, no crea fuentes adicionales ni acredita culpabilidades.
 const disciplineAlternatives=Object.freeze([
  {stage:"initial",id:"refugio",discipline:"Protean",rank:1,cost:1,attr:"Percepción",skill:"Alerta",diff:6,label:"Examinar las zonas oscuras con Ojos de la Bestia"},
  {stage:"initial",id:"refugio",discipline:"Auspex",rank:1,cost:1,attr:"Percepción",skill:"Alerta",diff:6,label:"Distinguir rastros con Sentidos Agudizados"},
  {stage:"operational",id:"material",discipline:"Auspex",rank:3,cost:1,attr:"Percepción",skill:"Investigación",diff:6,label:"Examinar el material con El Toque del Espíritu"},
  {stage:"operational",id:"itinerario",discipline:"Animalismo",rank:1,cost:1,attr:"Carisma",skill:"Trato con Animales",diff:7,label:"Consultar la fauna para contrastar el itinerario"}
 ]);
 function alternativeReason(g,d){
  if(!disciplineAlternatives.includes(d)||!g?.embraced||g.initialDisciplines?.status==="pending"||!(g.character?.disciplines?.[d.discipline]>=d.rank))return "Disciplina o rango no adquirido.";
  if(g.mechanics?.health===0)return "Estás incapacitado; necesitás recuperarte.";
  if(!Number.isFinite(g.mechanics?.blood)||g.mechanics.blood<d.cost)return "Sangre insuficiente.";
  return d.stage==="initial"?canAttempt(g,d.id):canOperational(g,d.id);
 }
 function useAlternative(g,d,roll){
  if(alternativeReason(g,d)||typeof roll?.success!=="boolean")return null;
  const result=d.stage==="initial"?attempt(g,d.id,roll,"discipline:"+d.discipline):operationalAttempt(g,d.id,roll);
  if(!result)return null;
  g.mechanics.blood-=d.cost;
  const stage=d.stage==="initial"?"inicial":"operacional";
  const s=init(g);
  s.history.push("Noche "+night(g)+": "+d.discipline+" aplicado al contraste "+stage+"; coste "+d.cost+" Sangre.");
  s.history=s.history.slice(-16);
  return {...result,discipline:d.discipline,cost:d.cost,stage};
 }
 function menu(){
  const g=api?.getGame?.();
  if(!g||!api)return;
  if(!unlocked(g)){
   api.ask("Caso 03 · Los cazadores de la noche",
    "Aún no identificaste una vigilancia humana vinculada con el refugio de Bapthiste. Proseguí ese expediente antes de iniciar nuevas pesquisas.",
    [{label:"Cerrar",action:()=>{}}],"EXPEDIENTE BLOQUEADO");return;
  }
  const wasOpen=!!read(g);init(g);
  if(!wasOpen){api.log?.("Abierto el Caso 03: examinar quién vigila las calles sin prejuzgar identidades.");api.save?.();}
  const p=progress(g),place=localPlace(g),options=[];
  const methodLabels={ordinary:"contraste ordinario","ally:archivista":"consulta formal con el archivista","ally:john":"cotejo con John y la referencia anterior","discipline:Auspex":"contraste mediante Auspex","discipline:Protean":"contraste mediante Protean"};
  const methods=read(g).evidence.filter(id=>Object.prototype.hasOwnProperty.call(methodLabels,read(g).initialMethods?.[id])).map(id=>byId[id].title+": "+methodLabels[read(g).initialMethods[id]]);
  const owner=g,n=night(g),minute=g.clock.minutes,scene=g.scene,current=()=>api.getGame()===owner&&night(owner)===n&&g.clock.minutes===minute&&g.scene===scene&&localPlace(g)===place;
  function presentResult(label,r){if(!r)return;if(r.exposure)api.exposure?.(r.exposure,"Una diligencia posterior del Caso 03 dejó un rastro.");api.advance?.(r.minutes);api.log?.(r.message);api.refresh?.();api.save?.();api.ask(label,r.message+(r.relief?"\n\nLa tensión local disminuyó; no se borraron informes ni testimonios.":""),[{label:"Volver al expediente",action:menu}],"CASO 03 · CONSECUENCIAS");}
  const follow=(plan,getPlan,apply)=>{if(!plan||plan.place!==place)return;options.push({label:plan.label+" · "+plan.attr+" + "+plan.skill+" (dif. "+plan.difficulty+") · "+plan.minutes+" min · fallo exposición +3"+(plan.reason?" · "+plan.reason:""),disabled:!!plan.reason,action:()=>{if(!current())return;const now=getPlan(owner);if(!now||now.reason)return;presentResult(plan.label,apply(owner,api.roll(plan.attr,plan.skill,plan.difficulty)));}});};
  follow(witnessPlan(g),witnessPlan,witnessFollowThrough);follow(closurePlan(g),closurePlan,closureFollowThrough);
  if(read(g)?.warningSupport?.status==="pending"&&!p.followupDecision&&place==="stjuly"&&!read(g).correlations.includes("porteria")){
   const reason=warningRouteReason(g),label="Retomar la conversación con el portero tras el aviso";options.push({label:label+" · Carisma + Etiqueta (dif. 6) · 15 min"+(reason?" · "+reason:""),disabled:!!reason,action:()=>{if(!current()||warningRouteReason(g))return;presentResult(label,warningRoute(g,api.roll("Carisma","Etiqueta",6)));}});
  }
  for(const s of witnessSupportPaths(g))options.push({label:s.label+" · "+s.attr+" + "+s.skill+" (dif. "+s.difficulty+") · 15 min"+(s.reason?" · "+s.reason:""),disabled:!!s.reason,action:()=>{const p=supportPaths.find(x=>x.mode===s.mode&&x.id===s.id);if(!current()||supportPathReason(g,p))return;presentResult(s.label,useWitnessSupport(g,s.id,api.roll(s.attr,s.skill,s.difficulty)));}});
  for(const path of alliedPaths){
   if(path.place!==place||read(g)?.evidence?.includes(path.source)||p.decision)continue;
   const reason=alliedReason(g,path);
   options.push({label:path.label+" · "+path.attr+" + "+path.skill+" (dif. "+path.difficulty+") · "+path.minutes+" min"+(reason?" · "+reason:""),disabled:!!reason,action:()=>{if(!current()||alliedReason(g,path))return;presentResult(path.label,alliedAttempt(g,path,api.roll(path.attr,path.skill,path.difficulty)));}});
  }
  for(const d of scenes.filter(x=>x.place===place)){
   const reason=canAttempt(g,d.id);
   options.push({label:d.title+(reason?" · "+reason:""),disabled:!!reason,action:()=>{
    if(!current()||canAttempt(g,d.id))return;
    const roll=api.roll(d.attr,d.skill,d.diff);
    const result=attempt(g,d.id,roll);
    if(!result)return;
    api.advance?.(15);api.log?.("Caso 03: "+(result.success?"contrastaste ":"no pudiste contrastar ")+d.title+".");
    api.refresh?.();api.save?.();
    api.ask(d.title,d.intro+"\n\n"+result.message+
     "\n\n"+result.found+"/"+result.total+" fuentes contrastadas. Ninguna identifica por sí sola a los responsables.",
     [{label:"Revisar expediente",action:menu}], "CASO 03 · FUENTE "+(result.success?"CONTRASTADA":"SIN CORROBORAR"));
   }});
  }
  if(p.decision){
   for(const d of checks.filter(x=>x.place===place)){
    const reason=canCorrelate(g,d.id);
    options.push({label:d.title+(reason?" · "+reason:""),disabled:!!reason,action:()=>{
     if(!current()||canCorrelate(g,d.id))return;
     const roll=api.roll(d.attr,d.skill,d.diff);
     const result=correlate(g,d.id,roll);
     if(!result)return;
     api.advance?.(15);
     api.log?.("Caso 03: "+(result.success?"contraste corroborado — ":"contraste inconcluso — ")+d.title+".");
     api.refresh?.();api.save?.();
     api.ask(d.title,result.message+
      "\n\nComprobaciones: "+result.found+"/"+result.total+
      ". No constituye una acusación ni identifica a la fuente de las filtraciones.",
      [{label:"Volver al expediente",action:menu}],
      "CASO 03 · "+(result.success?"CORROBORACIÓN PARCIAL":"SIN CONFIRMACIÓN"));
    }});
   }
   if(p.crosschecked===checks.length&&!p.followupDecision){
    for(const [id,label]of [["protect","Proteger a los testigos sin formular acusaciones"],
      ["shadow","Observar los próximos movimientos sin confrontar"]]){
     options.push({label:label+(id==="protect"?" · apoyo voluntario desde mañana, sin exposición adicional":" · cotejo documental desde mañana, exposición +5"),action:()=>{
      if(!current())return;const result=concludeCorrelations(g,id);if(!result)return;
      if(result.exposure)api.exposure?.(result.exposure,"Seguir a personas de interés atrajo miradas.");
      api.advance?.(10);api.log?.("Caso 03: "+result.message);api.refresh?.();api.save?.();
      api.ask("Balance de personas de interés",result.message+xpNote(result)+
       "\n\nLa identidad de los cazadores y el origen de los avisos siguen sin verificarse.",
       [{label:"Cerrar",action:()=>{}}],"CASO 03 · SIN ACUSACIÓN");
     }});
    }
   }
  }
  if(p.ready&&!p.decision){
   for(const [id,label]of [["archive","Resguardar el informe preliminar"],["warn","Compartir una advertencia discreta"]]){
    options.push({label:label+(id==="warn"?" · abre conversación alternativa mañana, exposición +3":" · sin exposición"),action:()=>{
     if(!current())return;const result=compare(g,id);if(!result)return;
     if(result.exposure)api.exposure?.(result.exposure,"Una advertencia sobre vigilancia humana dejó rastros.");
     api.advance?.(10);api.log?.("Caso 03: "+result.message);api.refresh?.();api.save?.();
     api.ask("Informe preliminar",result.message+xpNote(result)+
      "\n\nLa investigación sobre la identidad de la célula y el origen de las filtraciones continúa pendiente.",
      [{label:"Cerrar",action:()=>{}}],"CASO 03 · BALANCE PROVISIONAL");
    }});
   }
  }
  if(p.operationalOpen){
   for(const d of leads.filter(x=>x.place===place)){
    const reason=canOperational(g,d.id);
    options.push({label:d.title+(reason?" · "+reason:""),disabled:!!reason,action:()=>{
     if(!current()||canOperational(g,d.id))return;
     const result=operationalAttempt(g,d.id,api.roll(d.attr,d.skill,d.diff));if(!result)return;
     api.advance?.(15);api.log?.("Caso 03: "+d.title+".");api.refresh?.();api.save?.();
     api.ask(d.title,result.message+"\n\nFuentes operacionales: "+result.found+"/"+result.total,
      [{label:"Volver al expediente",action:menu}],"CASO 03 · INVESTIGACIÓN OPERACIONAL");
    }});
   }
   if(p.operationalFound===leads.length&&!p.operationalDecision){
    for(const [id,label] of [["secure","Resguardar el expediente operativo"],["alert","Compartir un aviso de seguridad restringido"]]){
     options.push({label:label+(id==="alert"?" · respuesta local desde mañana, exposición +4":" · sin exposición"),action:()=>{
      if(!current())return;const result=concludeOperational(g,id);if(!result)return;
      if(result.exposure)api.exposure?.(result.exposure,"El aviso de seguridad dejó un rastro.");
      api.advance?.(10);api.log?.("Caso 03: "+result.message);api.refresh?.();api.save?.();
      api.ask("Cierre operativo",result.message+xpNote(result),[{label:"Cerrar",action:()=>{}}],"CASO 03 · INFORME OPERACIONAL");
     }});
    }
   }
  }
  for(const d of disciplineAlternatives){
   if(!g.embraced||!(g.character?.disciplines?.[d.discipline]>=d.rank))continue;
   const source=d.stage==="initial"?byId[d.id]:byLead[d.id];
   if(source?.place!==place||(d.stage==="operational"&&!p.operationalOpen))continue;
   const reason=alternativeReason(g,d);
   options.push({label:d.label+" · "+d.discipline+" "+d.rank+" · "+d.cost+" Sangre"+(reason?" · "+reason:""),disabled:!!reason,action:()=>{
    if(!current()||alternativeReason(g,d))return;
    const result=useAlternative(g,d,api.roll(d.attr,d.skill,d.diff));if(!result)return;
    api.advance?.(15);api.log?.("Caso 03 · "+d.discipline+": "+(result.success?"indicio corroborado":"intento sin corroborar"));
    api.refresh?.();api.save?.();
    api.ask(d.label,result.message+"\n\nSangre gastada: "+result.cost+". Las fuentes siguen siendo independientes y la identidad de los responsables no se revela.",
     [{label:"Volver al expediente",action:menu}],"CASO 03 · CONTRASTE SOBRENATURAL");
   }});
  }
  const review=huntReviewStatus(g);
  if(review?.ready){
   const incident=huntReviewIncident(g),caseState=read(g),venue=g.venue,district=g.district,x=g.x,y=g.y;
   for(const [choice,label] of [["review","Revisar el incidente de caza en privado · Investigación (15 min)"],["defer","Dejar pendiente la revisión hasta mañana"]]){
    const reason=choice==="review"?review.reviewReason:null;
    options.push({label:label+(reason?" · "+reason:""),disabled:!!reason,action:()=>{
     if(!current()||read(g)!==caseState||huntReviewIncident(g)!==incident||g.venue!==venue||g.district!==district||g.x!==x||g.y!==y)return;
     const now=huntReviewStatus(g);
     if(!now?.ready||choice==="review"&&now.reviewReason)return;
     const result=reviewHunt(g,choice,choice==="review"?api.roll("Inteligencia","Investigación",7):null);if(!result)return;
     if(result.minutes)api.advance?.(result.minutes);api.log?.(result.message);api.refresh?.();api.save?.();
     api.ask("Precaución ante la vigilancia",result.message,[{label:"Volver al expediente",action:menu}],"CASO 03 · INCIDENTE PROPIO SIN CORRELACIÓN");
    }});
   }
  }
  options.push({label:"Cerrar expediente",action:()=>{}});
  api.ask("Caso 03 · Los cazadores de la noche",
   "Se investiga un refugio aparentemente abandonado, un vehículo de vigilancia y registros sin firma. La desaparición de su ocupante, la identidad de los observadores y la procedencia de los avisos no están demostradas."+
   "\n\nFuentes contrastadas: "+p.found+"/"+p.total+
   (p.decision?" · Informe preliminar "+(p.decision==="archive"?"resguardado.":"comunicado discretamente."):"")+
   (methods.length?"\nVías de contraste: "+methods.join("; ")+".":"")+
   "\n"+(p.next.length?"Por contrastar: "+p.next.map(d=>d.title+" ("+d.place+")").join("; "):
    "Las fuentes permiten redactar una valoración cautelosa, no identificar culpables.")+
   (p.decision?"\n\nPersonas de interés (sin acusación): "+
    p.suspects.map(x=>x.name+" — "+x.role+"; "+x.status).join(". ")+
    "\nComprobaciones cruzadas: "+p.crosschecked+"/"+p.checksTotal+
    (p.followupDecision?" · Decisión posterior: "+(p.followupDecision==="protect"?"proteger testigos":"observar sin confrontar"):
     "\nPor contrastar: "+p.nextChecks.map(x=>x.title+" ("+x.place+")").join("; ")):"")+
   (p.operationalOpen?"\n\nInvestigación operacional: "+p.operationalFound+"/"+p.operationalTotal+
    (p.operationalDecision?" · Expediente operativo cerrado; identidades e informante no establecidos.":" · Fuentes pendientes: "+p.nextLeads.map(x=>x.title+" ("+x.place+")").join("; ")):"")+
   "\n\nSiguiente objetivo: "+nextObjective(g)+(routeSummary(g)?"\n\nConsecuencias opcionales:\n"+routeSummary(g):"")+(incapacity(g)?"\n\n"+incapacity(g):"")+(aftermath(g)?"\n\n"+aftermath(g):"")+(review&&!review.complete?"\n\n"+review.text+" La revisión queda disponible en tu refugio.":""),
   incapacity(g)?[{label:"Cerrar expediente",action:()=>{}}]:options,"CRÓNICAS DE PARÍS · CASO 03");
 }
 return Object.freeze({scenes,byId,people,checks,bind,unlocked,localPlace,atPlace,read,init,progress,nextObjective,canAttempt,attempt,alliedPaths,alliedReason,alliedAttempt,compare,canCorrelate,correlate,concludeCorrelations,aftermath,leads,canOperational,operationalAttempt,concludeOperational,huntReviewStatus,reviewHunt,warningRouteReason,warningRoute,witnessPlan,witnessFollowThrough,witnessSupportPaths,useWitnessSupport,closurePlan,closureFollowThrough,routeSummary,disciplineAlternatives,alternativeReason,useAlternative,menu,version:"27D.4"});
})();