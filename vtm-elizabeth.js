"use strict";
/* Crónicas de París — caso Elizabeth Parker / Bapthiste.
   Contenido narrativo original de la campaña, sin revelar el secreto de Etienne.
   Nunca modifica el estado de las cuatro investigaciones ambientales previas. */
window.VTM_ELIZABETH=(()=>{
 const scenes=[
  {id:"john",place:"passy",label:"Reconstruir el altercado con John Winthrop",
   attr:"Percepción",skill:"Empatía",diff:6,
   intro:"John tarda un momento en responder. «Desde aquella noche no puedo entrar al Elíseo. Pero mi expulsión no explica lo que le pasó a Elizabeth».\n\nContrastá su recuerdo de Bapthiste con testigos independientes.",
   success:"John reconstruye el momento en que Bapthiste se acercó a Elizabeth. Su relato ofrece un punto de partida para buscar testigos del mechón de cabello.",
   failure:"John vuelve una y otra vez a su expulsión. El conflicto queda confirmado; su relato todavía no puede contrastarse."},
  {id:"apartment",place:"hemeroteca",label:"Examinar el apartamento de Elizabeth",
   attr:"Percepción",skill:"Investigación",diff:6,
   intro:"Desde el barrio de la hemeroteca llegás al domicilio de Elizabeth. Era una mortal que no conocía el mundo de los Vástagos.",
   success:"Una nota y mensajes conservados muestran que Elizabeth temía la insistencia de Bapthiste. Un recibo apunta a un viaje nocturno.",
   failure:"Percibís que Elizabeth tenía miedo de alguien insistente, pero los documentos no permiten identificar con seguridad a esa persona."},
  {id:"police",place:"policia",label:"Contrastar el informe con Claire Renaud",
   attr:"Inteligencia",skill:"Investigación",diff:7,
   intro:"Claire Renaud no aparta la mirada del informe. «Una denuncia anónima nos llevó hasta un vehículo relacionado con John. Quiero resolver este homicidio, no satisfacer a quien me envió esa denuncia».",
   success:"La inspectora confirma que el cabello apareció tras una pista anónima demasiado específica. El hallazgo sugiere contacto; por sí solo, no determina quién cometió el crimen.",
   failure:"«Hubo una denuncia y encontramos cabello». Claire cierra el informe. No te permite revisar todavía la cadena documental."},
  {id:"elodie",place:"elysee",label:"Pedir testimonio a Élodie Charpentier",
   attr:"Carisma",skill:"Etiqueta",diff:7,
   intro:"El personal del Elíseo protege el protocolo. Élodie recuerda movimientos bruscos durante el conflicto; la sanción impuesta a John permanece vigente.",
   success:"Élodie recuerda cabello entre los dedos de Bapthiste después de que se aproximara a Elizabeth. No afirma haber presenciado el asesinato.",
   failure:"Élodie confirma el incidente, pero se niega a formalizar su recuerdo sin una petición adecuada."},
  {id:"mathieu",place:"saintdenis",label:"Hablar con Mathieu Lefèvre, el conductor",
   attr:"Carisma",skill:"Empatía",diff:6,
   intro:"Mathieu, un conductor mortal, teme por su hija. Trasladó a Elizabeth antes de su muerte y recuerda un automóvil que la esperaba.",
   success:"Mathieu identifica parte de la matrícula y describe a un hombre de cabello corto: la pista permite localizar a Adrien Vasseur.",
   failure:"Mathieu confirma el trayecto, pero no confía en vos lo suficiente para compartir la matrícula. Alguien lo ha amenazado."},
  {id:"lucien",place:"bastilla",label:"Negociar información con Lucien",
   attr:"Manipulación",skill:"Política",diff:7,
   intro:"«Si Bapthiste tiene algo que responder, que responda él. Los Brujah no van a pagar en su lugar». Lucien quiere hechos comprobables y discreción.",
   success:"Lucien acepta que Adrien Vasseur trabaja para Bapthiste y te da una referencia sobre un garaje. «No confundas esto con permiso para perseguir a todo mi clan».",
   failure:"Lucien reconoce el peligro político del caso, pero no acepta entregar nombres sin mayores garantías."},
  {id:"erebos",place:"tuneles",label:"Consultar los movimientos en la red Nosferatu",
   attr:"Percepción",skill:"Callejeo",diff:7,
   intro:"Los informantes de Erebos conocen rutas y vehículos nocturnos. Su información no se regala y puede crear una deuda.",
   success:"Un registro de entradas vincula el vehículo descrito por Mathieu con un garaje utilizado por colaboradores de Bapthiste.",
   failure:"Conseguís una referencia a movimientos extraños de coches, pero nadie entrega una identificación sin algo a cambio."},
  {id:"garage",place:"saintdenis",label:"Registrar el garaje de Adrien Vasseur",
   attr:"Inteligencia",skill:"Investigación",diff:8,any:["mathieu","lucien","erebos"],
   intro:"El garaje de Vasseur presenta registros de alquiler, comunicaciones y gastos. El intermediario conserva documentos para protegerse.",
   success:"Los registros relacionan el vehículo y los pagos de Vasseur con fechas clave del asesinato y con contactos de Bapthiste. La evidencia requiere corroboración.",
   failure:"Localizás el garaje y confirmás su uso por Vasseur, pero no asegurás aún documentos suficientemente completos. El riesgo de vigilancia aumenta."}
 ];
 const byId=Object.fromEntries(scenes.map(s=>[s.id,s]));
 const valid=new Set(scenes.map(s=>s.id));
 const endings={
  sheriff:{label:"Entregar las pruebas a Wyndham",text:"El Sheriff recibe un informe sobre Elizabeth, el cabello y Vasseur. La acusación pasa a la autoridad del Principado; John no queda absuelto automáticamente."},
  lucien:{label:"Compartir el expediente con Lucien",text:"Lucien recibe pruebas limitadas y propone una actuación que no convierta a todos los Brujah en acusados. La corte todavía debe conocer el caso."},
  etienne:{label:"Solicitar mediación de Etienne Moreau",text:"La Senescal ofrece llevar el asunto a la corte y solicita conocer las pruebas. Parece una solución institucional razonable, aunque crea una dependencia política."}
 };
 let api=null;
 const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
 function bind(callbacks){api=callbacks;}
 function get(){return api?.getGame?.()||null;}
 function init(g){
  if(!g.elizabeth||typeof g.elizabeth!=="object"||Array.isArray(g.elizabeth))g.elizabeth={};
  const s=g.elizabeth;
  if(!["dormant","active","reported"].includes(s.status))s.status="dormant";
  s.evidence=Array.isArray(s.evidence)?[...new Set(s.evidence.filter(id=>valid.has(id)))]:[];
  s.attempts=s.attempts&&typeof s.attempts==="object"&&!Array.isArray(s.attempts)?s.attempts:{};
  s.methods=s.methods&&typeof s.methods==="object"&&!Array.isArray(s.methods)?s.methods:{};
  s.alert=clamp(Number.isFinite(s.alert)?s.alert:0,0,6);
  s.history=Array.isArray(s.history)?s.history.slice(-20):[];
  s.outcome=endings[s.outcome]?s.outcome:null;
  s.interviewedEtienne=!!s.interviewedEtienne;
  s.mediationChoice=["listen","summary"].includes(s.mediationChoice)?s.mediationChoice:null;
  s.confrontation=s.confrontation||null;
  s.confrontNight=Math.max(0,Math.floor(Number(s.confrontNight)||0));
  s.encounter=s.encounter&&typeof s.encounter==="object"&&!Array.isArray(s.encounter)?s.encounter:{};
  s.court=s.court||null;
  s.hunters=!!s.hunters;
  s.startedNight=Math.max(0,Math.floor(Number(s.startedNight)||0));
  return s;
 }
 const has=(s,id)=>s.evidence.includes(id);
 const localPlace=g=>g.scene==="venue"?g.venue:g.scene==="district"?g.district:(window.VTM_CASE_INTERIORS?.byId(g.scene)?.district||null);
 const incapacity=g=>g?.mechanics?.health===0?"Estás incapacitado. Conservás el expediente; buscá atención antes de investigar.":null;
 // John atiende esta diligencia en Passy, no sustituye a Marcus en el ancla de PNJ.
 // El proveedor de anclas (N.nearby) es compartido con la interacción y admite nuevos interiores.
 function johnReason(g){
  if(g?.scene!=="venue"||g.venue!=="passy")return "Entrá en la Casa de Passy y acercate a la zona de investigación para hablar con John.";
  if(window.VTM_NPCS?.nearby&&window.VTM_NPCS.nearby(g)?.role!=="workfield")return "Acercate a la zona de investigación (E · Trabajo de campo); John atiende esta diligencia allí, no en el puesto del Regente.";
  const schedule=window.VTM_ARCS?.waitPlan?.("john",g.clock);
  if(schedule&&!schedule.present)return "John no atiende ahora. Volvé la noche "+schedule.night+" a las "+String(Math.floor(schedule.target/60)).padStart(2,"0")+":00; podés investigar otra fuente mientras tanto.";
  return null;
 }
 function assignmentReason(g){
  if(incapacity(g))return incapacity(g);
  if(g.scene!=="venue"||g.venue!=="passy")return "Entrá en la Casa de Passy para recibir el encargo.";
  if(window.VTM_NPCS?.nearby&&window.VTM_NPCS.nearby(g)?.role!=="workfield")return "Acercate a la zona de investigación (E · Trabajo de campo).";
  return null;
 }
 function canAttempt(g,id){
  const s=init(g),d=byId[id];
  if(!d)return "Pista inexistente.";
  if(s.status==="dormant")return "Recibí primero el encargo en Passy.";
  if(incapacity(g))return incapacity(g);
  if(has(s,id))return "Prueba ya contrastada.";
  if(d.any&&!d.any.some(k=>has(s,k)))return "Necesitás localizar primero una referencia al garaje.";
  if(s.attempts[id]===g.clock.night)return "Ya investigaste esta pista esta noche.";
  if(id==="john")return johnReason(g);
  return null;
 }
 function start(g){
  const s=init(g);if(s.status!=="dormant"||assignmentReason(g))return false;
  s.status="active";s.startedNight=g.clock.night;
  s.history.push("Noche "+g.clock.night+": Wyndham solicita investigar sin prejuzgar a John Winthrop.");
  return true;
 }
 function attempt(g,id,success,method="ordinary"){
  const reason=canAttempt(g,id);if(reason)return null;
  const s=init(g),d=byId[id],ok=!!success;
  s.attempts[id]=g.clock.night;
  if(ok){s.evidence.push(id);s.methods[id]=method;s.history.push("Noche "+g.clock.night+": prueba contrastada — "+d.label+".");}
  else {s.alert=clamp(s.alert+1,0,6);s.history.push("Noche "+g.clock.night+": pista incompleta — "+d.label+".");}
  s.history=s.history.slice(-20);
  return {success:ok,text:ok?d.success:d.failure,alert:s.alert,clue:d.label};
 }
 function canConfront(g){
  const s=init(g);
  if(s.status==="dormant"||!has(s,"garage")||s.evidence.length<4)return "Necesitás el garaje y al menos cuatro pruebas contrastadas.";
  if(s.confrontation?.success)return "La confrontación ya produjo una ventaja verificable.";
  if(g.combat?.records?.bapthiste==="won")return "El enfrentamiento físico ya terminó; resolvé su custodia.";
  if(s.encounter.battleNight===g.clock.night||s.encounter.withdrawNight===g.clock.night)return "El encuentro se cerró esta noche; volvé otra noche.";
  if(g.combat?.active||g.mechanics?.health===0||window.VTM_STORY?.initialDisciplinesPending?.(g))return "No podés afrontar esta conversación ahora.";
  if(s.confrontNight===g.clock.night)return "Ya intentaste confrontarlo esta noche.";
  return null;
 }
 function confront(g,success,method){
  if(canConfront(g))return null;
  const s=init(g);s.confrontNight=g.clock.night;
  if(success){
   s.confrontation={success:true,method,night:g.clock.night};
   s.alert=clamp(s.alert-1,0,6);
   s.history.push("Noche "+g.clock.night+": Bapthiste confrontado; su versión mostró contradicciones.");
  } else {
   s.alert=clamp(s.alert+2,0,6);
   s.history.push("Noche "+g.clock.night+": Bapthiste evitó responder y aumentó su cautela.");
  }
  s.history=s.history.slice(-20);
  return {success:!!success,alert:s.alert};
 }
 // Preparación/alternativas y recompensa única del mismo enfrentamiento.
 function encounterPlace(g){return localPlace(g)==="bastilla";}
 function canBattle(g){
  const s=init(g);if(!encounterPlace(g)||s.status==="dormant"||!has(s,"garage"))return "El refugio todavía no está disponible.";
  if(g.combat?.records?.bapthiste==="won"||s.bapthisteOutcome)return "El enfrentamiento ya se resolvió.";
  if(s.encounter.battleNight===g.clock.night||s.encounter.withdrawNight===g.clock.night||s.confrontNight===g.clock.night)return "El encuentro ya tuvo una resolución esta noche.";
  if(g.combat?.active||!(g.mechanics?.health>0)||window.VTM_STORY?.initialDisciplinesPending?.(g))return "Primero recuperate y resolvé tus acciones pendientes.";
  return null;
 }
 function markBattle(g){if(canBattle(g))return false;init(g).encounter.battleNight=g.clock.night;return true;}
 function withdrawEncounter(g){
  const s=init(g);if(!encounterPlace(g)||s.status==="dormant"||!has(s,"garage")||g.combat?.active||s.bapthisteOutcome||s.encounter.withdrawNight===g.clock.night||s.encounter.battleNight===g.clock.night||s.confrontNight===g.clock.night)return false;
  s.encounter.withdrawNight=g.clock.night;
  s.history.push("Noche "+g.clock.night+": pospusiste el enfrentamiento. Conservás el expediente y podés informar sin capturarlo.");
  s.history=s.history.slice(-20);return true;
 }
 function prepareEncounter(g){
  const s=init(g),m=g.mechanics;
  if(!encounterPlace(g)||canConfront(g)||s.encounter.preparedNight===g.clock.night||!(m?.will>=1))return false;
  m.will--;s.encounter.preparedNight=g.clock.night;
  s.encounter.preparedUsed=false;
  s.history.push("Noche "+g.clock.night+": contrastaste las referencias antes de la conversación.");s.history=s.history.slice(-20);return true;
 }
 function encounterBonus(g){const s=init(g);return s.encounter.preparedNight===g.clock.night&&!s.encounter.preparedUsed?1:0;}
 function confrontationPaths(g){
  if(!encounterPlace(g)||canConfront(g))return[];
  const out=[{id:"documentos",label:"Exponer contradicciones",attr:"Inteligencia",skill:"Investigación",diff:7,cost:0},
   {id:"negociación",label:"Proponer una negociación documentada",attr:"Manipulación",skill:"Política",diff:8,cost:0}];
  if(g.embraced&&g.mechanics?.blood>=1){
   if(g.character?.disciplines?.Auspex>=2)out.push({id:"aura",label:"Percepción del Aura · interpretar la reacción emocional",attr:"Percepción",skill:"Empatía",diff:7,cost:1});
   if(g.character?.disciplines?.Presencia>=1)out.push({id:"presencia",label:"Presencia · facilitar una conversación difícil",attr:"Carisma",skill:"Etiqueta",diff:7,cost:1});
  }
  return out;
 }
 function encounterReward(g){
  if(!g.combat)g.combat={};g.combat.rewards=g.combat.rewards||{};
  if(g.combat.rewards.bapthiste)return 0;
  const story=window.VTM_STORY?.init(g);if(!story)return 0;
  g.combat.rewards.bapthiste=true;story.xp+=3;story.totalXp+=3;return 3;
 }
 function resolveConfrontation(g,id,roll){
  const path=confrontationPaths(g).find(x=>x.id===id);if(!path||typeof roll?.success!=="boolean")return null;
  const s=init(g),bonus=encounterBonus(g);
  if(path.cost)g.mechanics.blood-=path.cost;
  if(bonus)s.encounter.preparedUsed=true;
  const result=confront(g,roll.success,id);if(!result)return null;
  result.reward=result.success?encounterReward(g):0;result.cost=path.cost;result.bonus=bonus;
  return result;
 }
 function canReport(g){
  const s=init(g);
  return s.status==="active"&&has(s,"garage")&&s.evidence.length>=4;
 }
 function report(g,mode){
  const s=init(g);
  if(!canReport(g)||!endings[mode]||incapacity(g))return null;
  s.status="reported";s.outcome=mode;
  s.history.push("Noche "+g.clock.night+": el expediente fue presentado mediante "+endings[mode].label.toLowerCase()+".");
  s.history=s.history.slice(-20);
  return endings[mode];
 }
 function court(g,choice){
  if(hearingReason(g))return false;
  const s=init(g);
  if(s.status!=="reported"||s.court||incapacity(g)||!["custody","inquiry","witness"].includes(choice))return false;
  s.court=choice;
  s.history.push("Noche "+g.clock.night+": audiencia en la corte; se solicita "+({custody:"custodia del sospechoso",inquiry:"investigación imparcial",witness:"protección de testigos"})[choice]+".");
  s.history=s.history.slice(-20);return true;
 }
 function hunters(g){
  const s=init(g);
  if(s.status!=="reported"||s.hunters||incapacity(g))return false;
  s.hunters=true;
  s.history.push("Noche "+g.clock.night+": detectada vigilancia humana cerca de un refugio de Bapthiste.");
  s.history=s.history.slice(-20);return true;
 }
 function mediation(g,choice){
  const s=init(g);
  if(s.status==="dormant"||incapacity(g)||s.evidence.length<2||s.interviewedEtienne||localPlace(g)!=="stjuly"||!["listen","summary"].includes(choice))return null;
  s.interviewedEtienne=true;s.mediationChoice=choice;
  if(choice==="summary"){g.npcRelations=g.npcRelations||{};g.npcRelations.etienne=clamp((g.npcRelations.etienne||0)+1,-3,3);}
  const message=choice==="summary"?"La Senescal recibe un resumen limitado y reconoce tu disposición a colaborar. Conservás las pruebas originales; no has demostrado culpabilidad ni identidad alguna.":"Escuchás la propuesta, pero no revelás nuevas pruebas ni comprometés su custodia. Podrás elegir a quién presentar el informe.";
  s.history.push("Noche "+g.clock.night+": "+message);s.history=s.history.slice(-20);
  return {choice,message};
 }
 function hearingReason(g){
  if(incapacity(g))return incapacity(g);
  const s=g?.elizabeth;if(s?.status!=="reported"||s.court)return "No hay una petición pendiente de este expediente.";
  if(g.scene!=="venue"||g.venue!=="elysee"||!g.access?.elysee||g.combat?.active)return "Necesitás entrar al Elíseo con permiso, fuera de combate.";
  const N=window.VTM_NPCS,A=window.VTM_ARCS,h=A?.schedules?.guardiana,m=g.clock?.minutes;
  if(N?.nearby?.(g)?.role!=="npc"||N?.byLocation?.elysee?.id!=="guardiana")return "Acercate a la Guardiana en el Elíseo.";
  if(!h||!Number.isInteger(m)||m<0||m>=1440||!A.presence("guardiana",g.clock))return "La Guardiana no atiende en este horario.";
  const now=m<720?m+1440:m,end=(h.end<=h.start?h.end+24:h.end)*60;
  if(end-now<20)return "No quedan 20 minutos completos de atención. Volvé en el horario de la Guardiana.";
  return null;
 }
 function hearingContext(g){
  if(hearingReason(g))return null;
  return {owner:g,night:g.clock.night,minute:g.clock.minutes,scene:g.scene,district:g.district,venue:g.venue,x:g.x,y:g.y,role:window.VTM_NPCS.nearby(g).role};
 }
 function hearingCurrent(g,t){
  const now=g&&hearingContext(g);
  return !!(t&&now&&get()===g&&Object.keys(t).every(k=>t[k]===now[k]));
 }
 function nextObjective(g){
  const s=init(g);
  if(s.status==="dormant")return "Buscá el encargo en Passy; podés investigar como ghoul o Vástago.";
  if(s.status==="active"){
   if(canReport(g))return "Tenés suficientes referencias: informá en Passy. Confrontar a Bapthiste es opcional y no equivale a capturarlo.";
   if(!has(s,"garage"))return dGarageHint(s);
   return "Reuní "+Math.max(0,4-s.evidence.length)+" fuente(s) más antes de entregar el informe en Passy.";
  }
  const options=[];
  if(!s.court){const meeting=window.VTM_ARCS?.waitPlan?.("guardiana",g.clock);options.push("Presentá tu petición en el Elíseo con permiso, junto a la Guardiana y con 20 minutos de atención"+(meeting&&!meeting.present?" (Guardiana: noche "+meeting.night+" a las "+String(Math.floor(meeting.target/60)).padStart(2,"0")+":00)":""));}
  if(!s.hunters)options.push("Visitá los túneles para examinar indicios de vigilancia humana");else{const h=window.VTM_HUNTERS_CASE?.progress?.(g);options.push(h?.operationalDecision?"Caso 03: expediente operativo cerrado, sin identidad establecida":h?.started?"Retomá el objetivo pendiente del Caso 03":"Abrí Caso 03 para contrastar la vigilancia, sin identificar responsables por una sola pista");}
  return options.join(". ")+". También podés consultar las diligencias EP/47 y el expediente documental independiente.";
 }
 function dGarageHint(s){return ["mathieu","lucien","erebos"].some(id=>has(s,id))?"Visitá el garaje de Vasseur en Saint-Denis y contrastá los registros. Necesitás cuatro pruebas en total.":"Primero localizá una referencia al garaje: Mathieu (Saint-Denis), Lucien (Bastilla) o la red de Erebos (túneles).";}
 function summary(g){
  const s=init(g);
  const next=scenes.filter(d=>!has(s,d.id)).filter(d=>!d.any||d.any.some(k=>has(s,k))).map(d=>d.place+" — "+d.label);
  return {status:s.status,objective:nextObjective(g),count:s.evidence.length,total:scenes.length,alert:s.alert,outcome:s.outcome,bapthisteOutcome:s.bapthisteOutcome||null,clues:s.evidence.map(id=>byId[id].label),next:next.slice(0,4),court:s.court,hunters:s.hunters,mediationChoice:s.mediationChoice,history:[...s.history]};
 }
 function refresh(message){
  if(message)api?.log?.(message);
  api?.refresh?.();api?.save?.();
 }
 function detail(g){
  const s=init(g),d=summary(g);
  if(s.status==="dormant")return "Lord Thomas Wyndham puede encargar una investigación sobre Elizabeth Parker. Buscá a su gente en Passy. No se han abierto todavía las diligencias.";
  return "Pruebas: "+d.count+"/"+d.total+" · Alerta de Bapthiste: "+d.alert+"/6 · "+
   (s.status==="reported"?"Informe entregado a "+(({sheriff:"Wyndham",lucien:"Lucien",etienne:"Etienne Moreau"})[s.outcome]||"un interlocutor no identificado en el guardado")+".":"Investigación activa.")+
   "\n\nPruebas verificadas:\n"+(d.clues.map(x=>"• "+x).join("\n")||"Todavía ninguna.")+
   "\n\nSiguiente objetivo: "+d.objective+"\n\nOtras fuentes:\n"+(d.next.map(x=>"• "+x).join("\n")||"Sin nuevas pistas por ahora.")+
   (canReport(g)?"\n\nYa podés presentar el informe desde Passy.":"")+
   (s.status==="reported"?"\n\nRevisá EP/47 para preparar la audiencia documental; si descubriste vigilancia en los túneles, podés continuar con el Caso 03. El expediente de coincidencias del Principado es una pesquisa independiente.":"")+
   (s.mediationChoice?"\nMediación: "+(s.mediationChoice==="summary"?"compartiste un resumen limitado.":"conservaste las pruebas bajo tu control."):"")+
   (s.court?"\nPetición ante la corte: "+({custody:"custodia",inquiry:"investigación independiente",witness:"protección de testigos"})[s.court]+". No equivale a una sentencia.":"");
 }
 const interiorRoutes=Object.freeze([
  Object.freeze({id:"police",place:"policia",spots:["police-file"],method:"claire",actor:"claire",attr:"Inteligencia",skill:"Leyes",diff:7,label:"Solicitar contraste formal según lo conversado con Claire"}),
  Object.freeze({id:"apartment",room:"case-apartment",spots:["desk","phone"],method:"madeleine",actor:"madeleine",attr:"Percepción",skill:"Empatía",diff:6,label:"Cruzar el relato de Madeleine con las notas"}),
  Object.freeze({id:"apartment",room:"case-apartment",spots:["desk","phone"],method:"auspex-apartment",discipline:"Auspex",rank:3,cost:1,attr:"Percepción",skill:"Ocultismo",diff:6,label:"El Toque del Espíritu · contrastar un objeto y las notas"}),
  Object.freeze({id:"garage",room:"case-garage",spots:["ledger","car"],method:"vasseur",actor:"vasseur",attr:"Manipulación",skill:"Subterfugio",diff:7,label:"Contrastar la declaración de Vasseur con los registros"}),
  Object.freeze({id:"garage",room:"case-garage",spots:["ledger","car"],method:"auspex-garage",discipline:"Auspex",rank:3,cost:1,attr:"Percepción",skill:"Ocultismo",diff:7,label:"El Toque del Espíritu · contrastar rastros con los registros"})
 ]);
 function interiorRouteReason(g,route,spot){
  if(!interiorRoutes.includes(route)||(route.place?localPlace(g)!==route.place:g.scene!==route.room)||!route.spots.includes(spot)||g.combat?.active)return "La fuente no está aquí.";
  const reason=canAttempt(g,route.id);if(reason)return reason;
  if(route.actor&&!g.caseActors?.[route.actor]?.interviewed)return "Primero necesitás hablar con ese testigo.";
  if(route.discipline&&(!g.embraced||g.initialDisciplines?.status==="pending"||(g.character?.disciplines?.[route.discipline]||0)<route.rank))return "No conocés el poder.";
  if(route.discipline&&g.mechanics?.health===0)return "Estás incapacitado; necesitás recuperarte.";
  if(route.cost&&(g.mechanics?.blood||0)<route.cost)return "No queda Vitae suficiente.";
  return null;
 }
 function interiorAttempt(g,route,spot,roll){
  if(interiorRouteReason(g,route,spot)||typeof roll?.success!=="boolean")return null;
  const r=attempt(g,route.id,roll.success,route.method);if(!r)return null;
  if(route.cost)g.mechanics.blood-=route.cost;
  return {...r,cost:route.cost||0,method:route.method};
 }
 function interiorChoices(g,spot){
  return interiorRoutes.filter(r=>(r.place?localPlace(g)===r.place:r.room===g.scene)&&r.spots.includes(spot)&&
   (r.actor?!!g.caseActors?.[r.actor]?.interviewed:g.embraced&&(g.character?.disciplines?.[r.discipline]||0)>=r.rank)).map(r=>{
    const error=interiorRouteReason(g,r,spot);
    return {label:r.label+" · "+r.attr+" + "+r.skill+" (dif. "+r.diff+")"+(r.cost?" · "+r.cost+" Vitae":"")+(error?" · "+error:""),disabled:!!error,action:()=>{
     if(interiorRouteReason(g,r,spot))return;
     const roll=api.roll(r.attr,r.skill,r.diff),result=interiorAttempt(g,r,spot,roll);
     if(!result)return;
     if(!result.success)api.exposure(3,"El contraste incompleto llamó la atención.");
     if(result.success){const story=window.VTM_STORY?.init(g);if(story){story.xp+=1;story.totalXp+=1;}}
     api.advance(20);refresh((result.success?"Prueba incorporada: ":"Investigación inconclusa: ")+byId[r.id].label);
     api.ask(result.success?"Una fuente contrastada":"La fuente aún no basta",result.text+"\n\n"+(r.cost?"Gastaste "+r.cost+" Vitae. La percepción sobrenatural no identifica al asesino por sí sola.":"El testimonio se compara con los datos disponibles; no es una prueba independiente.")+"\nDados: "+roll.dice.join(", ")+".",[{label:"Seguir investigando",action:()=>{}}],"ELIZABETH PARKER · CONTRASTE");
    }};
   });
 }
 // El contraste convencional puede hacerse en la mesa del apartamento o con
 // las referencias documentales de Hemeroteca, nunca desde cualquier punto.
 function apartmentReason(g){
  if(g.scene==="case-apartment"){
   const spot=window.VTM_CASE_INTERIORS?.nearest?.(g);
   return spot?.id==="desk"?null:"Acercate a la agenda y correspondencia del apartamento.";
  }
  if(g.scene==="venue"&&g.venue==="hemeroteca"){
   return window.VTM_NPCS?.nearby?.(g)?.role==="workfield"?null:"Acercate al área de consulta documental de Hemeroteca.";
  }
  return "Entrá al apartamento o al área de consulta documental de Hemeroteca.";
 }
 function ordinaryReason(g,id){return canAttempt(g,id)||(id==="apartment"?apartmentReason(g):null);}
 function investigate(id){
  const g=get(),d=byId[id];if(!g||!d)return;
  const reason=ordinaryReason(g,id);if(reason){api.ask(d.label,reason,[{label:"Volver al expediente",action:menu}],"ELIZABETH PARKER · CONSULTA");return;}
  api.ask(d.label,id==="apartment"&&g.scene==="venue"?"Contrastás las referencias documentales de Hemeroteca sobre la agenda y correspondencia del apartamento.\n\nEl contraste consume tiempo aun si falla. Exposición base: éxito 0, fallo +3. Podés aplazarlo o usar otra vía disponible.":d.intro+"\n\nEl contraste consume tiempo aun si falla. Exposición base: éxito 0, fallo +3. Podés aplazarlo o usar otra vía disponible.",[
   {label:window.VTM_STORY?.decisionLabel?.({label:"Contrastar la pista",attr:d.attr,skill:d.skill,difficulty:d.diff,forecast:api.forecastInfo?.(d.attr,d.skill,d.diff),minutes:20,successRisk:0,failureRisk:3})||"Contrastar la pista",action:()=>{
    if(get()!==g||ordinaryReason(g,id)||localPlace(g)!==d.place||g.combat?.active)return;
    const roll=api.roll(d.attr,d.skill,d.diff);
    const result=attempt(g,id,roll.success);
    if(!result)return;
    if(!result.success)api.exposure(3,"El rastro de la investigación llama la atención.");
    if(result.success){const story=window.VTM_STORY?.init(g);if(story){story.xp+=1;story.totalXp+=1;}}
    api.advance(20);refresh((result.success?"Prueba incorporada: ":"Investigación incompleta: ")+d.label);
    api.ask(result.success?"Un hallazgo verificable":"La pista sigue abierta",
      result.text+"\n\n"+(window.VTM_STORY?.decisionOutcome?.({success:result.success,minutes:20,exposure:result.success?0:3})||"")+"\nDados: "+roll.dice.join(", ")+".\nPodés continuar por otra vía o reintentar en una noche posterior.",
      [{label:"Volver al expediente",action:menu}],"ELIZABETH PARKER · INVESTIGACIÓN");
   }},...(id==="police"?interiorChoices(g,"police-file"):[]),{label:"No intervenir todavía",action:menu}
  ],"ELIZABETH PARKER · ESCENA");
 }
 function meeting(){
  const g=get(),s=init(g);if(s.interviewedEtienne)return;
  api.ask("Etienne Moreau — Una propuesta prudente",
   "La Senescal desea evitar una disputa entre Wyndham y los Brujah. Ofrece mediar, pero quiere conocer qué habéis averiguado. La propuesta podría resolver la crisis política, pero compartir el expediente también implica ceder control sobre las pruebas.",
   [{label:"Escuchar su propuesta sin entregar pruebas",action:()=>{const r=mediation(g,"listen");if(!r)return;api.advance(10);refresh(r.message);menu();}},
    {label:"Compartir un resumen limitado del expediente",action:()=>{const r=mediation(g,"summary");if(!r)return;api.advance(10);refresh(r.message);menu();}},
    {label:"Posponer la reunión",action:menu}],"POLÍTICA · ST. JULY");
 }
 function confrontation(){
  const g=get(),reason=canConfront(g);if(reason||!encounterPlace(g))return;
  const n=g.clock.night,bonus=encounterBonus(g),paths=confrontationPaths(g);
  const opts=[];
  for(const p of paths){
   const forecast=api.forecast?.(p.attr,p.skill,p.diff,bonus);
   opts.push({label:p.label+" · "+p.attr+" + "+p.skill+" (dif. "+p.diff+")"+(p.cost?" · "+p.cost+" Vitae":"")+(forecast?" · "+forecast:""),action:()=>{if(get()===g&&g.clock.night===n)handleConfront(p.id);}});
  }
  if(g.mechanics?.will>=1&&init(g).encounter.preparedNight!==n)opts.push({label:"Ordenar referencias antes de hablar · 15 min · 1 Voluntad · +1 dado",action:()=>{if(get()===g&&g.clock.night===n&&prepareEncounter(g)){api.advance(15);refresh("Preparación documental completada.");confrontation();}}});
  opts.push({label:"Seguir reuniendo pruebas",action:menu});
  api.ask("Bapthiste — Confrontación",
   "Bapthiste sostiene que el Sheriff actúa por interés propio. Si confrontás sus palabras con los documentos, tal vez deba ceder en su versión; de todos modos, su custodia corresponde al Principado.\n\nCada intento consume 30 minutos; un fallo eleva la cautela y la exposición. Recompensa del encuentro: hasta 3 PX, una sola vez por conversación o combate."+ (bonus?"\nPreparación disponible: +1 dado al siguiente intento de esta noche.":""),
   opts,"CONFRONTACIÓN BRUJAH");
 }
 function handleConfront(id){
  const g=get(),path=confrontationPaths(g).find(x=>x.id===id);if(!path)return;
  const roll=api.roll(path.attr,path.skill,path.diff,encounterBonus(g)),result=resolveConfrontation(g,id,roll);if(!result)return;
  if(!result.success)api.exposure(5,"La conversación con Bapthiste pone en riesgo la discreción.");
  api.advance(30);refresh(result.success?"Bapthiste no consigue sostener su versión.":"Bapthiste queda advertido de la investigación.");
  api.ask("La respuesta de Bapthiste",result.success?
   "Bapthiste pierde credibilidad ante posibles mediadores. Su alerta baja un punto. No ha sido capturado ni identificado como responsable definitivo."+(result.reward?" Experiencia del encuentro +"+result.reward+" PX.":""):
   "Bapthiste retuerce las acusaciones y corta el contacto. Aumenta la presión sobre los testigos y las pruebas. Podés presentar el expediente o regresar otra noche.",
   [{label:"Volver al expediente",action:menu}],"RESULTADO · "+roll.dice.join(", "));
 }
 function submit(){
  const g=get();
  if(!canReport(g)||localPlace(g)!=="passy"||g.combat?.active)return;
  api.ask("¿A quién entregar las pruebas?",
   "Reuniste suficientes indicios para presentar el informe. Elegir quién recibirá el caso altera las relaciones políticas, pero no modifica quién organizó el crimen.",
   Object.entries(endings).map(([key,e])=>({label:e.label,action:()=>{
    if(localPlace(g)!=="passy"||g.combat?.active||!report(g,key))return;
    if(key==="sheriff")api.faction("camarilla",5,"Informe documentado sobre Elizabeth.");
    if(key==="lucien")api.faction("brujah",5,"Acuerdo de colaboración con Lucien.");
    api.advance(25);refresh("Expediente Elizabeth Parker: informe presentado.");
    api.ask("El precio de la verdad",e.text+"\n\nLa corte puede reclamar el caso; Bapthiste continúa sujeto a las decisiones de los Vástagos.",
    [{label:"Consultar el expediente",action:menu}],"RESOLUCIÓN POLÍTICA");
   }})).concat([{label:"Conservar las pruebas por ahora",action:menu}]),"DECISIÓN IRREVERSIBLE");
 }
 function hearing(g,token){
  if(!hearingCurrent(g,token))return;
  const choiceToken=hearingContext(g);
  api.ask("Audiencia ante Pierre Duvalier",
   "El Príncipe escucha el informe. Wyndham tiene un conflicto de intereses por John, Lucien defiende la responsabilidad individual y Etienne pide prudencia. El Príncipe conserva la autoridad para decidir.",
   [{label:"Solicitar custodia formal de Bapthiste",action:()=>finishCourt(g,"custody",choiceToken)},
    {label:"Solicitar investigación independiente",action:()=>finishCourt(g,"inquiry",choiceToken)},
    {label:"Solicitar protección de los testigos mortales",action:()=>finishCourt(g,"witness",choiceToken)},
    {label:"Pedir aplazamiento",action:menu}],"CORTE DEL PRINCIPADO");
 }
 function finishCourt(g,choice,token){
  if(!hearingCurrent(g,token)||!court(g,choice))return;
  api.advance(20);refresh("La corte recibió una petición sobre el caso Elizabeth.");
  const consequence=({custody:"La custodia exige detener y entregar al sospechoso conforme a la autoridad; no autoriza una ejecución.",inquiry:"La corte debe valorar las contradicciones documentales. Podés preparar la impugnación mediante EP/47.",witness:"La solicitud no protege por sí sola a los mortales. Podés elegir garantías de custodia mediante EP/47 y después ratificarlas."})[choice];
  api.ask("La decisión queda en manos del Príncipe",
   "Pierre Duvalier toma nota y ordena evaluar la solicitud. "+consequence+" La sentencia y la suerte de Bapthiste no se imponen automáticamente; la política del Principado continúa.",
   [{label:"Volver al expediente",action:menu}],"CONSECUENCIA POLÍTICA");
 }
 function watchHunters(){
  const g=get();if(localPlace(g)!=="tuneles"||g.combat?.active||!hunters(g))return;
  const roll=api.roll("Percepción","Alerta",7);
  api.advance(15);refresh("Indicios de vigilancia humana cerca del refugio.");
  api.ask("Los hombres que cazan monstruos",roll.success?
   "Detectás un vehículo de vigilancia y observadores mortales con información precisa sobre un refugio de Bapthiste. No conocés quién les facilitó los datos.":
   "Encontrás rastros de una vigilancia reciente. Los movimientos parecen humanos y deliberados, pero no identificás a los responsables.",
   [{label:"Registrar el descubrimiento",action:menu}],"NUEVA AMENAZA · "+roll.dice.join(", "));
 }
 function protectionMenu(id){
  const g=get(),P=window.VTM_PARKER_POLITICS,r=P?.protectionOptions?.(g)?.find(o=>o.id===id);
  if(!g||!r||r.reason)return;
  const n=g.clock.night,relations=Object.entries(r.relations).map(([f,x])=>(window.VTM_ARCS?.factions?.[f]?.name||f)+" "+(x>0?"+":"")+x).join(", ");
  const forecast=api.forecast?.(r.attr,r.skill,r.difficulty,0);
  api.ask(r.label,r.description+"\n\nTirada: "+r.attr+" + "+r.skill+" (dif. "+r.difficulty+")"+(forecast?" · "+forecast:"")+". Cada intento toma "+r.minutes+" minutos. Si se acepta, la protección será definitiva: relaciones "+relations+"; exposición "+r.risk+". No se borran declaraciones ni expedientes. Si no se acepta, sólo transcurre el tiempo; podés volver otra noche.",
   [{label:"Solicitar garantías de protección",action:()=>{
    if(get()!==g||g.clock.night!==n||P.protectionReason(g,id))return;
    const result=P.attemptProtection(g,id,api.roll(r.attr,r.skill,r.difficulty));if(!result)return;
    api.advance(result.minutes);refresh(result.message);
    api.ask(result.success?"Garantías acordadas":"Solicitud pendiente",result.message,[{label:"Volver al expediente",action:menu}],"EP/47 · PROTECCIÓN DE TESTIGOS");
   }},{label:"No comprometerte todavía",action:menu}],"EP/47 · ELECCIÓN DE CUSTODIA");
 }
 function followupParker(id){
  const g=get(),P=window.VTM_PARKER_POLITICS,r=P?.routes?.[id];
  if(!g||!r||P.followupReason(g,id))return;
  const night=g.clock.night,opts=[];
  for(const m of P.followupOptions(g,id)){
   const label=m.id==="ordinary"?m.label:"Proceder al seguimiento · "+m.label+" · "+m.attr+" + "+m.skill+" (dif. "+m.difficulty+") · "+m.minutes+" min"+(m.reason?" · "+m.reason:"");
   opts.push({label,disabled:!!m.reason,action:()=>{
    if(get()!==g||g.clock.night!==night||!P.followupOptions(g,id).some(o=>o.id===m.id&&!o.reason))return;
    const roll=api.roll(m.attr,m.skill,m.difficulty),result=P.followup(g,id,roll,m.id);if(!result)return;
    if(result.exposure)api.exposure(result.exposure,"La consulta de seguimiento llamó la atención.");
    api.advance(result.minutes);refresh(result.message);
    api.ask(result.success?"Seguimiento corroborado":"Consulta pendiente",result.message+(result.benefit?"\n\n"+result.benefit:""),
     [{label:"Volver a Elizabeth Parker",action:menu}],"EP/47 · SEGUIMIENTO");
   }});
  }
  opts.push({label:"Aplazar el seguimiento",action:menu});
  api.ask(r.title,r.description+"\n\nUna diligencia consume quince minutos; fallar añade exposición +3. Los métodos comparten la tentativa y la misma referencia; no se obtienen dos beneficios.\n"+r.benefit,opts,"EP/47 · DILIGENCIAS");
 }
 function parkerClosureMenu(){
  const g=get(),P=window.VTM_PARKER_POLITICS,status=P?.closureStatus(g);if(!status)return;
  const s=g.parkerPolitics,night=g.clock.night,opts=[];
  const bodies={route:"Una diligencia ya corroborada no termina la responsabilidad hacia sus fuentes. Elegí cómo cerrar esta línea del EP/47: conservar la cadena de documentos o registrar las garantías de quienes declararon. Ninguna opción fabrica otro indicio.",
   john:"John Winthrop escucha que el expediente ha avanzado. Las contradicciones no borran su sanción del Elíseo ni prueban automáticamente su inocencia. Podés explicarle los límites del dossier o escuchar su posición.",
   court:"El informe conserva su dictamen original. La Guardiana puede recibir el cierre administrativo y sus garantías, o podés conservar tu registro en el refugio. No se solicita otra sentencia ni se modifica la investigación del homicidio."};
  for(const o of P.closureOptions(g)){
   const target="parker:"+status.stage,bonus=o.attr?(window.VTM_STORY?.nightBonus?.(g,target)||0):0;
   const forecast=o.attr?api.forecast?.(o.attr,o.skill,o.difficulty,bonus):null;
   opts.push({label:o.label+(o.attr?" · "+o.attr+" + "+o.skill+" (dif. "+o.difficulty+")":"")+" · "+o.minutes+" min"+(forecast?" · "+forecast:""),action:()=>{
    if(get()!==g||g.clock.night!==night||g.parkerPolitics!==s||!P.closureOptions(g).some(x=>x.id===o.id))return;
    const r=P.resolveClosure(g,o.id,o.attr?api.roll(o.attr,o.skill,o.difficulty,window.VTM_STORY?.consumeNightBonus?.(g,target)||0):null);if(!r)return;
    api.advance(r.minutes);refresh(r.message);
    api.ask("EP/47 · Consecuencias",r.message,[{label:"Volver al expediente",action:menu}],"CIERRE DE LA INVESTIGACIÓN");
   }});
  }
  opts.push({label:"Dejarlo pendiente",action:menu});
  api.ask("EP/47 · Lo que queda del expediente",status.stage==="done"?status.objective:(bodies[status.stage]||"")+"\n\n"+status.objective+(status.meeting&&!status.meeting.present?" Próxima atención noche "+status.meeting.night+" a las "+String(Math.floor(status.meeting.target/60)).padStart(2,"0")+":00.":""),
   opts,"EP/47 · CIERRE DE LA PRIMERA PARTE");
 }
 // The three case entrances are currently semantic links within their district.
 // No physical exterior doorway exists yet: do not fabricate coordinates.
 function portalReason(g,id){
  const p=window.VTM_CASE_INTERIORS?.byId?.(id),s=g?.elizabeth;
  if(!p||!["case-apartment","case-garage","case-hideout"].includes(id))return "Entrada de caso desconocida.";
  if(!["active","reported"].includes(s?.status))return "Recibí primero el encargo de Elizabeth.";
  if(g.combat?.active||incapacity(g)||window.VTM_STORY?.initialDisciplinesPending?.(g))return "Primero recuperate o completá tus acciones pendientes.";
  if(!["district","venue"].includes(g.scene)||localPlace(g)!==p.district)return "Regresá al barrio indicado para entrar al lugar.";
  if(!Number.isFinite(g.x)||!Number.isFinite(g.y))return "No se conoce tu ubicación actual.";
  const n=g.clock?.night,m=g.clock?.minutes,left=Number.isInteger(m)&&m>=0&&m<1440?(m<360?360-m:m>=1080?1800-m:0):0;
  if(!Number.isInteger(n)||n<1||left<=8)return "No quedan ocho minutos completos antes del alba.";
  const evidence=Array.isArray(s.evidence)?s.evidence:[];
  if(id==="case-garage"&&!["mathieu","lucien","erebos"].some(k=>evidence.includes(k)))return "Requiere una referencia al garaje.";
  if(id==="case-hideout"&&!(evidence.includes("garage")&&evidence.length>=4))return "Requiere el garaje y cuatro pruebas contrastadas.";
  return null;
 }
 function portalContext(g,id){
  if(portalReason(g,id))return null;
  return Object.freeze({owner:g,id,night:g.clock.night,minute:g.clock.minutes,scene:g.scene,district:g.district,venue:g.venue,x:g.x,y:g.y,status:g.elizabeth.status,evidence:(Array.isArray(g.elizabeth.evidence)?g.elizabeth.evidence:[]).join("|")});
 }
 function portalContextReason(g,id,token){
  const reason=portalReason(g,id);if(reason)return reason;
  if(!token||token.owner!==g||token.id!==id||token.night!==g.clock.night||token.minute!==g.clock.minutes||token.scene!==g.scene||token.district!==g.district||token.venue!==g.venue||token.x!==g.x||token.y!==g.y||token.status!==g.elizabeth.status||token.evidence!==(Array.isArray(g.elizabeth.evidence)?g.elizabeth.evidence:[]).join("|"))return "La entrada quedó desactualizada. Volvé a abrir el expediente desde este lugar.";
  return null;
 }
 function menu(){
  const g=get();if(!g||!api)return;
  const s=init(g),place=localPlace(g);
  const options=[];
  if(incapacity(g)){api.ask("Expediente: Elizabeth Parker",detail(g)+"\n\n"+incapacity(g),[{label:"Cerrar expediente",action:()=>{}}],"CRÓNICAS DE PARÍS · CONSULTA");return;}
  if(s.status==="dormant"){
   if(place==="passy"){const reason=assignmentReason(g);options.push({label:"Aceptar el encargo del Sheriff"+(reason?" · "+reason:""),disabled:!!reason,action:()=>{
    if(!start(g))return;
    api.advance(10);refresh("Wyndham encargó esclarecer el asesinato de Elizabeth Parker.");
    api.ask("Un encargo delicado",
     "«Elizabeth Parker está muerta. John Winthrop está bajo sospecha y Bapthiste obtuvo cabello de ella durante el incidente del Elíseo. Quiero hechos, no una acusación conveniente. No te autorizo a destruir a ningún Vástago».\n\nInvestigá imparcialmente y regresá con pruebas.",
     [{label:"Comenzar la investigación",action:menu}],"ELIZABETH PARKER · NUEVO CASO");
   }});}
  } else {
   if(!window.VTM_CASE_INTERIORS?.byId(g.scene)){
    const portals={hemeroteca:["case-apartment","Entrar al apartamento de Elizabeth"],saintdenis:["case-garage","Entrar al garaje de Vasseur"],bastilla:["case-hideout","Entrar al refugio de Bapthiste"]};
    const entry=portals[place];
    if(entry){
      const reason=portalReason(g,entry[0]),token=portalContext(g,entry[0]);
      options.push({label:entry[1]+" · 8 min"+(reason?" · "+reason:""),disabled:!!reason,action:()=>{if(get()===g&&!portalContextReason(g,entry[0],token))api?.enterInterior?.(entry[0],token);}});
    }
   }
   for(const d of (window.VTM_CASE_INTERIORS?.byId(g.scene)?[]:scenes.filter(item=>item.place===place))){
    const reason=ordinaryReason(g,d.id);
    options.push({label:d.label+(reason?" · "+reason:""),disabled:!!reason,action:()=>investigate(d.id)});
   }
   if(place==="stjuly"&&s.evidence.length>=2&&!s.interviewedEtienne)options.push({label:"Hablar con Etienne Moreau",action:meeting});
   if(place==="bastilla"&&s.status!=="dormant")options.push({label:"Confrontar a Bapthiste"+(canConfront(g)?" · "+canConfront(g):""),disabled:!!canConfront(g),action:confrontation});
   if(place==="passy"&&s.status==="active")options.push({label:"Presentar el informe al Principado"+(canReport(g)?"":" · Requiere cuatro pruebas y el garaje"),disabled:!canReport(g),action:submit});
   if(place==="elysee"&&s.status==="reported"&&!s.court){const reason=hearingReason(g),token=hearingContext(g);options.push({label:"Intervenir en la audiencia ante Pierre Duvalier · 20 min"+(reason?" · "+reason:""),disabled:!!reason,action:()=>hearing(g,token)});}
   if(place==="tuneles"&&s.status==="reported"&&!s.hunters)options.push({label:"Investigar la vigilancia humana",action:watchHunters});
  }
  for(const path of window.VTM_PARKER_POLITICS?.protectionOptions?.(g)||[]){
   if(path.place===place)options.push({label:path.label+" · "+path.attr+" + "+path.skill+" (dif. "+path.difficulty+") · "+path.minutes+" min"+(path.reason?" · "+path.reason:""),disabled:!!path.reason,action:()=>{if(get()===g)protectionMenu(path.id);}});
  }
  if(s.status==="reported"){
   for(const path of window.VTM_PARKER_POLITICS?.next?.(g)||[]){
    if(path.place===place&&!path.done)options.push({label:path.title+(path.reason?" · "+path.reason:""),disabled:!!path.reason,action:()=>followupParker(path.id)});
   }
   const closure=window.VTM_PARKER_POLITICS?.closureStatus?.(g);
   if(closure&&closure.stage!=="done")options.push({label:"EP/47 · Lo que queda del expediente",action:parkerClosureMenu});
   if(s.hunters&&window.VTM_HUNTERS_CASE?.menu)options.push({label:"Abrir Caso 03 · Los cazadores de la noche",action:window.VTM_HUNTERS_CASE.menu});
   if(window.VTM_PRINCIPADO?.menu)options.push({label:"Consultar la investigación documental del Principado",action:window.VTM_PRINCIPADO.menu});
  }
  options.push({label:"Cerrar expediente",action:()=>{}});
  api.ask("Expediente: Elizabeth Parker",detail(g)+
    (place?"\n\nUbicación actual: "+place+".":"\n\nAcercate a un lugar del mapa y entrá en él para buscar indicios."),
    options,"CRÓNICAS DE PARÍS · CASO PRINCIPAL");
 }
 function atPlace(g,id){
  const s=init(g);
  return s.status==="dormant"?id==="passy":
   scenes.some(d=>d.place===id&&!has(s,d.id))||
   (id==="stjuly"&&s.evidence.length>=2&&!s.interviewedEtienne)||
   (id==="bastilla"&&s.status!=="dormant")||
   (id==="passy"&&s.status==="active")||
   (id==="elysee"&&s.status==="reported"&&!s.court)||
   (id==="tuneles"&&s.status==="reported"&&!s.hunters)||
   (!!window.VTM_PARKER_POLITICS?.protectionOptions?.(g)?.some(path=>path.place===id))||
   (s.status==="reported"&&!!window.VTM_PARKER_POLITICS?.next?.(g)?.some(path=>path.place===id&&!path.done))||
   (s.status==="reported"&&window.VTM_PARKER_POLITICS?.closureStatus?.(g)?.place===id);
 }
 return Object.freeze({bind,init,summary,portalReason,portalContext,portalContextReason,nextObjective,hearingReason,johnReason,assignmentReason,start,canAttempt,attempt,interiorRoutes,interiorRouteReason,interiorAttempt,interiorChoices,canConfront,confront,confrontationPaths,resolveConfrontation,encounterBonus,encounterReward,prepareEncounter,canBattle,markBattle,withdrawEncounter,canReport,report,court,hunters,mediation,followupParker,parkerClosureMenu,atPlace,menu,scenes,endings,investigate,confrontation});
})();