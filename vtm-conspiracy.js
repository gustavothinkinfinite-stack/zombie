"use strict";
/* CRÓNICAS DE PARÍS · FASE XXI — LA CONSPIRACIÓN DEL PRINCIPADO
 * Campaña de investigación en tres actos y audiencia final, con resultados
 * permanentes. Los secretos se muestran sólo tras corroborar pruebas.
 * Los datos del senescal se mantienen separados de los diálogos iniciales.
 * Un jugador puede comenzar como ghoul: no requiere un Abrazo forzoso.
 */
window.VTM_CONSPIRACY=(()=>{
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const LEADS=Object.freeze([
  // Acto I: cadena de custodia documental
  {id:"despacho",act:1,place:"policia",title:"El registro de custodia",attr:"Inteligencia",skill:"Investigación",altAttr:"Carisma",altSkill:"Empatía",dif:7,witness:"archivista",
   lead:"La cadena de custodia de un traslado anterior a la reciente reorganización presenta un vacío nocturno.",
   proof:"Un asiento duplicado confirma que alguien rectificó el horario y sustituyó la firma de recepción.",
   social:"El archivero admite haber recibido instrucciones para conservar ambas versiones y teme perder su empleo."},
  {id:"prensa",act:1,place:"hemeroteca",title:"La edición desaparecida",attr:"Percepción",skill:"Investigación",altAttr:"Manipulación",altSkill:"Subterfugio",dif:7,witness:"redactor",
   lead:"Un reportaje sobre una recepción oficial fue retirado antes de circular por París.",
   proof:"La edición anterior contiene una fotografía y una fecha que no coinciden con la crónica posterior.",
   social:"Un redactor recuerda quién ordenó retirar la edición, aunque evita pronunciar nombres ante desconocidos."},
  {id:"mensajes",act:1,place:"stjuly",title:"El segundo destinatario",attr:"Inteligencia",skill:"Investigación",altAttr:"Carisma",altSkill:"Etiqueta",dif:7,witness:"camarero",
   lead:"El registro del St. July conserva dos justificantes para un único despacho cerrado.",
   proof:"Un segundo acuse de recibo lleva un sello que nunca pasó por el circuito de la corte.",
   social:"El empleado relata la llegada de un mensajero fuera de horario y acepta conservar su testimonio."},
  {id:"sendero",act:1,place:"tuneles",title:"El paso oculto",attr:"Astucia",skill:"Callejeo",altAttr:"Percepción",altSkill:"Empatía",dif:7,witness:"vigilante",
   lead:"Una ruta subterránea coincide con las horas que faltan en los registros.",
   proof:"Una marca de acceso y un registro de mantenimiento confirman que un pasajero cruzó por una entrada privada.",
   social:"Un vigilante subterráneo confirma una presencia inesperada, pero no pudo reconocerla."},
  // Acto II: testimonios y conflictos de lealtad
  {id:"ingrid",act:2,place:"tuneles",title:"La red que escuchó",attr:"Astucia",skill:"Callejeo",altAttr:"Carisma",altSkill:"Empatía",dif:7,witness:"ingrid",faction:"nosferatu",
   lead:"Ingrid dispone de una secuencia de movimientos que evita acusar a personas sin pruebas.",
   proof:"Las fechas de tres rutas y una ausencia en la red encajan con un desplazamiento encubierto.",
   social:"Ingrid contrasta tus versiones con testigos de los túneles. Si cuidás sus fuentes, podría respaldarte."},
  {id:"lucien",act:2,place:"bastilla",title:"Las provocaciones de Bastilla",attr:"Astucia",skill:"Política",altAttr:"Carisma",altSkill:"Liderazgo",dif:7,witness:"lucien",faction:"brujah",
   lead:"Lucien cree que alguien explota las tensiones Brujah para apartar la atención de asuntos de la corte.",
   proof:"Los incidentes obedecen a un calendario demasiado preciso como para ser una reacción espontánea.",
   social:"Lucien accede a comparar los disturbios con tus fechas sin revelar a sus informantes."},
  {id:"isabelle",act:2,place:"stjuly",title:"La firma del intermediario",attr:"Inteligencia",skill:"Ocultismo",altAttr:"Carisma",altSkill:"Etiqueta",dif:8,witness:"isabelle",faction:"tremere",
   lead:"Isabelle Dubois puede determinar si un sello menor fue confeccionado por manos autorizadas.",
   proof:"El lacre es auténtico, pero fue reaplicado sobre un sobre más reciente que el supuesto despacho.",
   social:"Isabelle reconoce una irregularidad técnica y promete conservar una copia con cadena de custodia."},
  {id:"john",act:2,place:"saintdenis",title:"La advertencia del Sheriff",attr:"Astucia",skill:"Política",altAttr:"Manipulación",altSkill:"Subterfugio",dif:7,witness:"john",faction:"camarilla",
   lead:"John Winthrop conoce los límites de las atribuciones del Sheriff y teme una acusación sin respaldo.",
   proof:"Una orden secundaria no pasó por el despacho del Sheriff, pese a invocar sus competencias.",
   social:"John acepta elevar una irregularidad verificable a Lord Thomas Wyndham si evitás divulgar nombres."},
  // Acto III: pruebas de identidad, no mera sospecha política
  {id:"firma",act:3,place:"passy",title:"La firma anterior",attr:"Inteligencia",skill:"Ocultismo",altAttr:"Inteligencia",altSkill:"Investigación",dif:8,witness:"custodio",faction:"tremere",
   lead:"Una pieza sellada conserva una firma fechada antes de la interrupción de comunicaciones.",
   proof:"La firma original y la actual proceden de manos diferentes. El sello fue rehecho cuidadosamente.",
   social:"El custodio confirma el orden de los sellos, aunque se niega a interpretar su significado."},
  {id:"imagen",act:3,place:"hemeroteca",title:"Dos semblantes en una fecha",attr:"Percepción",skill:"Investigación",altAttr:"Carisma",altSkill:"Expresión",dif:8,witness:"redactor",
   lead:"Una fotografía original y una copia retocada muestran una divergencia que podría ser relevante.",
   proof:"La copia ocultó cambios identificables en los rasgos y en la cronología del personaje retratado.",
   social:"Una editora identifica a quien ordenó la rectificación y ofrece conservar los negativos."},
  {id:"interrogatorio",act:3,place:"policia",title:"El último traslado",attr:"Inteligencia",skill:"Leyes",altAttr:"Manipulación",altSkill:"Subterfugio",dif:8,witness:"archivista",
   lead:"Un expediente de traslado incluye una anotación marginal que nunca llegó al informe oficial.",
   proof:"El registro consigna una captura no autorizada y un cierre administrativo anterior al supuesto regreso.",
   social:"Una funcionaria describe el modo en que se sustituyó la orden y teme que alguien destruya su copia."},
  {id:"testamento",act:3,place:"stjuly",title:"El documento sin dueño",attr:"Inteligencia",skill:"Investigación",altAttr:"Carisma",altSkill:"Etiqueta",dif:8,witness:"camarero",
   lead:"Un sobre entregado al club quedó cerrado cuando debería haber sido reclamado por su firmante.",
   proof:"El documento contiene datos reservados previos a la desaparición que el ocupante actual del cargo contradice.",
   social:"El camarero conserva el comprobante de una entrega realizada por alguien que se presentaba como otro."}
 ]);
 const BY_ID=Object.fromEntries(LEADS.map(x=>[x.id,x]));
 const ACTS=Object.freeze({
  1:{name:"I · Una ausencia en los archivos",intro:"Las fechas de los documentos coinciden con una interrupción de comunicaciones. Hay que comprobar si se trata de un error aislado.",threshold:3},
  2:{name:"II · La ciudad de los testigos",intro:"Los archivos son insuficientes sin quienes vivieron aquella noche. Ingrid, Lucien, Isabelle y el entorno del Sheriff desconfían de las acusaciones precipitadas.",threshold:3},
  3:{name:"III · La identidad detrás del sello",intro:"La cadena de indicios apunta a una sustitución posible. Comprobá el origen de las firmas, la fotografía y el último traslado antes de informar a la corte.",threshold:3},
  4:{name:"IV · La noche del veredicto",intro:"La investigación ha alcanzado su punto crítico. Sólo ahora la prueba sostenida permite formular una acusación concreta ante el Principado.",threshold:0}
 });
 const ENDINGS=Object.freeze({
  council:{name:"La verdad ante el Príncipe",kind:"camarilla",requireSupport:2,
   text:"La Guardiana acepta los testimonios protegidos y el Príncipe Pierre Duvalier recibe una acusación fundada. Lord Thomas Wyndham abre un cerco sobre las rutas implicadas. La impostura deja de ser un rumor; las autoridades del Principado deberán actuar. La ciudad evita una caza indiscriminada, pero la batalla política apenas comienza."},
  shadows:{name:"La verdad en manos de los informantes",kind:"nosferatu",requireSupport:2,
   text:"Entregás las pruebas a una alianza discreta de testigos y custodios. Erebos recibe un resumen contrastado sin entregar la identidad de las fuentes. La operación contra la usurpación avanza en silencio, mientras los Vástagos comunes siguen ignorando la magnitud del peligro."},
  rupture:{name:"Las puertas de la rebelión",kind:"brujah",requireSupport:1,
   text:"Hacés llegar la verdad a los sectores enfrentados con el Principado. Las facciones interpretan las pruebas como una ocasión para disputarse París. La conspiración queda expuesta, pero la ciudad entra en una crisis de alianzas y la protección de los mortales pasa a ser incierta."},
  silence:{name:"El expediente sellado",kind:"none",requireSupport:0,
   text:"Elegís ocultar el expediente. Los testigos quedan fuera del alcance inmediato de la corte, pero la autoridad suplantada conserva poder para seguir manipulando París. Conocés la verdad y cargás con el precio político de no utilizarla."}
 });
 const SECRETS=Object.freeze({
  identity:"Las firmas, la cronología y los testigos permiten concluir que quien ocupa el cargo de Senescal como Etienne Moreau no es la misma persona que lo ocupaba antes. El senescal original fue secuestrado y asesinado, y una antigua anarquista de sexta generación ha asumido su identidad para destruir la Camarilla desde dentro. La prueba identifica una usurpación; no autoriza por sí sola una ejecución.",
  report:"La impostura del Senescal Etienne Moreau constituye el eje de la conspiración, pero sus vínculos con cada incidente secundario todavía requieren pruebas específicas."
 });
 let bridge=null;
 const has=(g,id)=>!!init(g)?.clues[id]?.confirmed;
 const witnessPresent=(g,lead)=>window.VTM_ARCS?.presence?.(lead?.witness,g.clock)??true;
 const witnessMeeting=(g,lead)=>window.VTM_ARCS?.waitPlan?.(lead?.witness,g.clock)||null;
 const at=(g,place)=>g.scene==="venue"&&g.venue===place||g.scene==="district"&&g.district===place;
 function bind(api){bridge=api;}
 function init(g){
  if(!g||!g.character||!g.clock)return null;
  const s=g.conspiracy&&typeof g.conspiracy==="object"&&!Array.isArray(g.conspiracy)?g.conspiracy:g.conspiracy={};
  s.started=!!s.started;
  s.chapter=clamp(Math.floor(Number(s.chapter)||1),1,4);
  s.lastNight=Math.max(1,Math.floor(Number(s.lastNight)||g.clock.night));
  s.pressure=clamp(Number(s.pressure)||0,0,100);
  s.clues=s.clues&&typeof s.clues==="object"&&!Array.isArray(s.clues)?s.clues:{};
  s.attempts=s.attempts&&typeof s.attempts==="object"&&!Array.isArray(s.attempts)?s.attempts:{};
  s.witnesses=s.witnesses&&typeof s.witnesses==="object"&&!Array.isArray(s.witnesses)?s.witnesses:{};
  s.support=s.support&&typeof s.support==="object"&&!Array.isArray(s.support)?s.support:{};
  s.credits=s.credits&&typeof s.credits==="object"&&!Array.isArray(s.credits)?s.credits:{};
  s.witnessDecisions=s.witnessDecisions&&typeof s.witnessDecisions==="object"&&!Array.isArray(s.witnessDecisions)?s.witnessDecisions:{};
  s.reunions=s.reunions&&typeof s.reunions==="object"&&!Array.isArray(s.reunions)?s.reunions:{};
  s.aftertalks=s.aftertalks&&typeof s.aftertalks==="object"&&!Array.isArray(s.aftertalks)?s.aftertalks:{};
  s.history=Array.isArray(s.history)?s.history.filter(x=>typeof x==="string").slice(-42):[];
  s.revealed=s.revealed===true;
  s.ending=ENDINGS[s.ending]?s.ending:null;
  s.endedNight=clamp(Math.floor(Number(s.endedNight)||0),0,100000);
  for(const lead of LEADS){
   if(!s.clues[lead.id]||typeof s.clues[lead.id]!=="object")s.clues[lead.id]={confirmed:false};
   s.clues[lead.id].confirmed=s.clues[lead.id].confirmed===true;
  }
  if(s.ending){s.started=true;s.chapter=4;}
  else if(LEADS.some(lead=>s.clues[lead.id]?.confirmed))s.started=true;
  return s;
 }
 function secured(g){return Object.values(init(g).witnesses).filter(w=>w?.protected).length;}
 function supporters(g){return Object.entries(init(g).support).filter(([,v])=>v>=1).map(([id])=>id);}
 function count(g,act){return LEADS.filter(x=>x.act===act&&has(g,x.id)).length;}
 function proofAct(g,act){const verified=LEADS.filter(x=>x.act===act&&has(g,x.id));return verified.length>=ACTS[act].threshold&&new Set(verified.map(x=>x.place)).size>=ACTS[act].threshold;}
 function proofComplete(g){return [1,2,3].every(act=>proofAct(g,act));}
 function pendingProofAct(g){const chapter=init(g)?.chapter;return [1,2,3].find(act=>act<=chapter&&!proofAct(g,act))||null;}
 function priorProofReason(g,act){
  const earlier=pendingProofAct(g);
  return earlier&&earlier<act?"Faltan pruebas independientes del acto "+earlier+". Retomá sus fuentes antes de cerrar este capítulo.":null;
 }
 function canReadRevelation(g){const s=init(g);return !!(s?.revealed&&s.chapter===4&&proofComplete(g));}
 function record(g,message){const s=init(g);s.history.unshift("Noche "+g.clock.night+": "+message);s.history=s.history.slice(0,42);bridge?.log?.(message);}
 function award(g,key,points){
  const s=init(g);
  if(s.credits[key])return 0;
  s.credits[key]=true;
  const story=window.VTM_STORY?.init?.(g);
  if(story){story.xp+=points;story.totalXp+=points;}
  return points;
 }
 const incapacitated=g=>g?.mechanics?.health===0;
 const incapacityText="Estás incapacitado. Podés consultar el expediente, pero necesitás recuperarte antes de actuar.";
 function allowed(g){
  if(!g?.principado?.dossier)return "El prólogo documental debe entregarse primero a la Guardiana del Elíseo.";
  if(!g.access?.elysee)return "Debés conservar el permiso de acceso al Elíseo.";
  return null;
 }
 function start(g){
  if(incapacitated(g))return {error:incapacityText};
  const s=init(g),reason=allowed(g);
  if(reason)return {error:reason};
  if(s.started)return {error:"La investigación ya está abierta."};
  s.started=true;s.chapter=1;
  record(g,"Se abrió un expediente reservado para contrastar nuevas fuentes sin señalar todavía a ningún culpable.");
  bridge?.save?.();bridge?.refresh?.();
  return {started:true};
 }
 function tick(g){
  const s=init(g);if(!s||!s.started||s.ending)return[];
  const elapsed=clamp(g.clock.night-s.lastNight,0,30);
  if(!elapsed)return[];
  s.lastNight=g.clock.night;
  const notes=[];
  const exposure=Number(g.exposure)||0;
  const increase=clamp(Math.floor(exposure/25),0,4);
  s.pressure=clamp(s.pressure+increase*elapsed-(exposure<20?elapsed:0),0,100);
  // Los rumores dañan testimonios sin destruir pistas conseguidas ni softlockear.
  if(s.pressure>=70){
   for(const w of Object.values(s.witnesses)){
    if(!w.protected&&w.trust>0)w.trust=Math.max(0,w.trust-1);
   }
   notes.push("La presión aumenta entre los testigos; conviene proteger sus declaraciones.");
  }
  for(const message of notes)record(g,message);
  return notes;
 }
 // Los contactos tienen memoria: una conversación posterior no repite la recompensa ni reescribe el testimonio.
 const NPC_VOICES=Object.freeze({
  ingrid:{name:"Ingrid",tone:"No prometas por mis informantes. Lo que viste vos no es todo lo que vieron ellos.",repair:"Podemos hablar de nuevo si respetás el límite de lo que puedo decir.",after:"Las rutas siguen abiertas, pero no esperes que mis fuentes se expongan innecesariamente."},
  lucien:{name:"Lucien",tone:"No confundas la bronca de Bastilla con una prueba. Si tenés fechas, mostralas.",repair:"No me pidas confianza a cambio de amenazas. Mostrame que sabés escuchar.",after:"Lo que pase con París no me autoriza a poner una palabra en boca de otro Brujah."},
  isabelle:{name:"Isabelle Dubois",tone:"Un sello auténtico no vuelve auténtico todo lo que lleva dentro. Separá las dos afirmaciones.",repair:"La precisión vale más que tu insistencia. Respeto lo que podemos comprobar.",after:"El expediente no se convierte en certeza sobre cada incidente sólo porque tenga un desenlace."},
  john:{name:"John Winthrop",tone:"No invoques a un cargo de la corte como prueba de que una orden es legítima.",repair:"Necesito garantías, no otra acusación. Revisemos lo que realmente consta.",after:"Mi función no cambia porque hayas tomado una decisión. Las responsabilidades todavía requieren pruebas."}
 });
 function witnessReaction(g,id){
  const s=init(g),lead=BY_ID[id],voice=NPC_VOICES[lead?.witness],w=s?.witnesses[lead?.witness];
  if(!s?.started||!lead||!voice||!has(g,id))return null;
  const d=s.witnessDecisions[id],recorded=s.reunions[id];
  const trust=Number(w?.trust)||0;
  const mood=trust>=2?"receptivo":trust<0?"receloso":"reservado";
  const after=!!s.ending&&g.clock.night>s.endedNight;
  const eligible=!s.ending&&!!d&&g.clock.night>d.night&&!recorded;
  const aftermathEligible=after&&!s.aftertalks[id];
  const here=at(g,lead.place)&&!g.combat?.active&&witnessPresent(g,lead)&&!witnessContextReason(g,lead,after?8:10);
  const available=here&&eligible,aftermath=here&&aftermathEligible;
  return {name:voice.name,mood,text:after?voice.after:trust<0?voice.repair:voice.tone,
   available,aftermath,eligible,aftermathEligible,meeting:witnessMeeting(g,lead),approach:d?.status==="pressured"?"repair":"respect"};
 }
 function publicReaction(g,district){
  const s=g?.conspiracy,night=Number(g?.clock?.night)||1;
  if(!s?.started)return {text:"",difficulty:0};
  const pressured=LEADS.some(lead=>lead.place===district&&s.clues?.[lead.id]?.confirmed&&s.witnessDecisions?.[lead.id]?.status==="pressured"&&Number(s.witnessDecisions[lead.id].night)<night);
  if(pressured)return {text:"Circulan rumores de una conversación áspera que dejó a alguien del barrio incómodo. Nadie identifica el asunto ni puede verificar las versiones.",difficulty:1};
  if(s.ending==="rupture"&&s.revealed===true&&s.chapter===4&&[1,2,3].every(act=>LEADS.filter(x=>x.act===act&&s.clues?.[x.id]?.confirmed===true).length>=3)&&Number(s.endedNight)>0&&Number(s.endedNight)<night&&["bastilla","elysee","saintdenis"].includes(district))
   return {text:"Se comenta que hubo desacuerdos entre personas influyentes. Las conversaciones son más reservadas; nadie puede explicar qué ocurre.",difficulty:1};
  return {text:"",difficulty:0};
 }
 function witnessConversation(g,id,choice,token){
  if(!witnessCurrent(g,id,choice,token))return {error:"La conversación quedó desactualizada."};
  if(incapacitated(g))return {error:incapacityText};
  const s=init(g),r=witnessReaction(g,id),lead=BY_ID[id];
  if(!r||!(r.available&&["reassure","listen"].includes(choice)||r.aftermath&&choice==="aftermath"))
   return {error:"No hay una conversación nueva disponible con esta fuente aquí."};
  if(choice==="aftermath"){
   s.aftertalks[id]={night:g.clock.night,ending:s.ending};
   const message=r.name+": "+r.text+" Tu decisión sigue registrada. No hay nueva prueba ni recompensa.";
   record(g,message);bridge?.advance?.(8);bridge?.save?.();bridge?.refresh?.();
   bridge?.ask?.(r.name,message,[{label:"Volver al expediente",action:menu}],"CAMPAÑA · CONSECUENCIAS");
   return {success:true,choice};
  }
  const roll=choice==="reassure"?bridge?.roll?.("Carisma","Empatía",r.mood==="receloso"?8:6)||{success:false,dice:[]}:null;
  const w=s.witnesses[lead.witness]||{trust:0,protected:false,contacts:[]};
  if(choice==="reassure"&&roll.success)w.trust=clamp((Number(w.trust)||0)+1,-3,3);
  // No se borra intimidación previa ni se consigue protección, apoyo o una prueba adicional.
  s.witnesses[lead.witness]=w;
  s.reunions[id]={night:g.clock.night,choice,success:!!roll?.success};
  const message=r.name+": "+r.text+" "+(choice==="listen"?"Aceptaste sus límites y registraste su posición.":roll.success?"Reconoce tu intención de recuperar la confianza. El testimonio y la decisión anterior no cambian.":"Aún no acepta tus garantías. Su decisión anterior permanece.");
  record(g,message);bridge?.advance?.(10);bridge?.save?.();bridge?.refresh?.();
  bridge?.ask?.(r.name,message,[{label:"Volver al expediente",action:menu}],"CAMPAÑA · MEMORIA DE TESTIGOS");
  return {success:choice==="listen"||!!roll?.success,choice,trust:w.trust};
 }
 // Poderes como alternativas de escena completa, con costes y límites
 // compartidos. No crean fuentes ni identidades que no existían en la campaña.
 const supernaturalPaths=Object.freeze([
  {id:"chaos",lead:"prensa",discipline:"Dementación",rank:3,cost:1,attr:"Percepción",skill:"Investigación",difficulty:6,minutes:16,label:"Los Ojos del Caos · reconocer patrones en las ediciones",
   text:"Las conexiones que percibís orientan el cotejo de las ediciones originales. La divergencia queda comprobada por sus documentos, no por una visión aislada.",failure:"Los patrones no producen un contraste documental defendible."},
  {id:"communion",lead:"sendero",discipline:"Animalismo",rank:4,cost:2,attr:"Percepción",skill:"Trato con Animales",difficulty:7,minutes:20,label:"Comunión de Espíritus · percibir el entorno desde la fauna",
   text:"La percepción prestada permite reconocer un entorno que contrastás con el registro de mantenimiento. No identifica personas ni añade una ruta nueva.",failure:"La percepción fragmentaria no permite corroborar la referencia."}
 ]);
 const circleKey=(g,p)=>g.clock.night+"|"+p.discipline+"|"+p.rank;
 function circleAvailable(g,p){return !g.mechanics?.powerHistory?.[circleKey(g,p)];}
 function spendCircle(g,p){const m=g.mechanics;m.powerHistory=m.powerHistory||{};m.powerHistory[circleKey(g,p)]=true;m.blood-=p.cost;}
 // Los documentos tienen un punto material de consulta: la misma ancla usada por la escena.
 function documentReason(g,lead,minutes=14){
  if(!lead)return "Fuente desconocida.";
  if(g?.scene!=="venue"||g.venue!==lead.place||window.VTM_NPCS?.nearby?.(g)?.role!=="workfield")
   return "Acercate a la mesa de consulta del recinto de "+lead.place+".";
  const m=g.clock?.minutes;
  if(!Number.isInteger(m)||m<0||m>=1440||(m>=360&&m<1080))return "No hay tiempo nocturno para consultar esta fuente.";
  const now=m<720?m+1440:m;
  if(now+minutes>1800)return "No quedan "+minutes+" minutos completos antes del amanecer.";
  return null;
 }
 function documentContext(g,id,method){
  return {owner:g,id,method,night:g.clock.night,minute:g.clock.minutes,scene:g.scene,district:g.district,venue:g.venue,x:g.x,y:g.y,role:window.VTM_NPCS?.nearby?.(g)?.role||null,permit:!!g.access?.elysee};
 }
 function documentCurrent(g,id,method,t){
  if(!t)return true;
  const now=documentContext(g,id,method);
  return bridge?.getGame?.()===g&&Object.keys(t).every(k=>t[k]===now[k]);
 }
 // La percepción de la fauna y la corroboración del registro son dos acciones distintas.
 const communionPower=supernaturalPaths.find(p=>p.id==="communion");
 const communionLead=BY_ID.sendero;
 const communionId="sendero";
 const nightMinute=g=>{const m=g?.clock?.minutes;return Number.isInteger(m)&&m>=0&&m<1440&&(m>=1080||m<360)?(m<360?m+1440:m):null;};
 function communionBase(g){
  const s=g?.conspiracy;
  if(!s?.started||s.ending||s.clues?.sendero?.confirmed||s.chapter<1)return "Esta fuente no está pendiente.";
  if(!g.access?.elysee)return "Necesitás conservar el permiso de la investigación.";
  if(!g.embraced||(g.character?.disciplines?.Animalismo||0)<4||!(g.mechanics?.health>0)||g.combat?.active||window.VTM_STORY?.initialDisciplinesPending?.(g))return "Requiere Animalismo IV y estar en condiciones de actuar.";
  if(!Number.isInteger(g.clock?.night)||g.clock.night<1||nightMinute(g)===null)return "No hay una noche válida.";
  return null;
 }
 function communionStartReason(g){
  const base=communionBase(g);if(base)return base;
  const F=window.VTM_FAUNA;
  if(!F?.context(g)||F.view(g).state!=="rest")return "Acercate al desagüe de los Túneles cuando haya ratas a la vista.";
  if(g.conspiracy.attempts?.[g.clock.night+":sendero"]||!circleAvailable(g,communionPower))return "Ya trabajaste esta fuente o usaste este círculo esta noche.";
  if((g.mechanics.blood||0)<2)return "Necesitás 2 Vitae.";
  if(1800-nightMinute(g)<32)return "Necesitás al menos 32 minutos: 20 de investigación y 12 de acceso al recinto, más el recorrido.";
  return null;
 }
 function communionPending(g){
  const p=g?.conspiracy?.communion;
  return p&&g.access?.elysee===true&&g.conspiracy?.started&&!g.conspiracy?.ending&&p.night===g.clock?.night&&p.source===communionId&&p.method==="communion"&&p.spent===2&&Number.isInteger(p.at)&&p.at>=1080&&p.at<=1768&&g.conspiracy?.attempts?.[p.night+":sendero"]===true&&g.mechanics?.powerHistory?.[circleKey(g,communionPower)]===true&&!g.conspiracy?.clues?.sendero?.confirmed?p:null;
 }
 function communionFinishReason(g){
  const base=communionBase(g);if(base)return base;
  const p=communionPending(g);if(!p)return "No hay una percepción de fauna pendiente de esta noche.";
  if(nightMinute(g)<p.at+22)return "Primero completá la percepción y el acceso al recinto.";
  return documentReason(g,communionLead,10);
 }
 function communionCurrent(g,method,token){
  if(!g||!token||typeof token!=="object"||Array.isArray(token)||bridge?.getGame?.()!==g)return false;
  const now=documentContext(g,communionId,method),keys=Object.keys(now);
  return Object.keys(token).length===keys.length&&keys.every(k=>Object.prototype.hasOwnProperty.call(token,k)&&token[k]===now[k]);
 }
 function beginCommunion(g,token){
  if(!communionCurrent(g,"communion-start",token))return {error:"La percepción quedó desactualizada."};
  const reason=communionStartReason(g);if(reason)return {error:reason};
  const s=init(g),night=g.clock.night,at=nightMinute(g),p=communionPower;
  s.attempts[night+":sendero"]=true;
  spendCircle(g,p);
  const difficulty=clamp(p.difficulty+(s.pressure>=75?1:0),4,10),roll=bridge?.roll?.(p.attr,p.skill,difficulty)||{success:false,dice:[]};
  if(roll.success){
   s.communion={night,at,source:communionId,method:"communion",spent:2};
   record(g,"Comunión · percepción obtenida; falta cotejar el registro de mantenimiento.");
   bridge?.advance?.(10);bridge?.save?.();bridge?.refresh?.();
   bridge?.ask?.("Una percepción, aún no una prueba","Reconocés el entorno desde la fauna. Acercate a la mesa de consulta de los Túneles esta misma noche para contrastar el registro (10 min restantes, sin otro coste). Si no llegás, no recuperarás la Vitae.",[{label:"Continuar",action:()=>{}}],"CONSPIRACIÓN · ANIMALISMO IV");
   return {success:true,pending:true,cost:2,minutes:10};
  }
  s.pressure=clamp(s.pressure+6,0,100);
  record(g,"Comunión · intento inconcluso.");
  bridge?.advance?.(20);bridge?.save?.();bridge?.refresh?.();
  bridge?.ask?.("Percepción inconclusa",p.failure+" El coste de 2 Vitae y 20 minutos permanece. Podés volver otra noche.",[{label:"Continuar",action:()=>{}}],"CONSPIRACIÓN · ANIMALISMO IV");
  return {success:false,cost:2,minutes:20};
 }
 function finishCommunion(g,token){
  if(!communionCurrent(g,"communion-finish",token))return {error:"El cotejo quedó desactualizado."};
  const reason=communionFinishReason(g);if(reason)return {error:reason};
  const s=init(g),night=g.clock.night;
  s.clues.sendero={confirmed:true,night,method:"discipline:communion",quality:2};
  delete s.communion;
  const px=award(g,"clue:sendero",2);
  record(g,communionLead.title+" · Animalismo: contraste corroborado.");
  bridge?.advance?.(10);bridge?.save?.();bridge?.refresh?.();
  bridge?.ask?.("Prueba incorporada",communionPower.text+" Referencia documental corroborada."+(px?" +"+px+" PX.":""),[{label:"Revisar las pistas",action:menu}],"CONSPIRACIÓN · ANIMALISMO IV");
  return {success:true,id:communionId,method:"discipline:communion",px,cost:0,minutes:10};
 }
 function communionOption(g,phase){
  if(phase==="start"){
   if(!g?.conspiracy?.started||g.conspiracy.ending||g.conspiracy.clues?.sendero?.confirmed||!g.embraced||(g.character?.disciplines?.Animalismo||0)<4||!window.VTM_FAUNA?.context(g))return null;
   const reason=communionStartReason(g),token=documentContext(g,communionId,"communion-start");
   return {label:"Comunión de Espíritus · Animalismo IV · 2 Vitae · 20 min en dos fases (+ acceso/recorrido)"+(reason?" · "+reason:""),disabled:!!reason,action:()=>beginCommunion(g,token)};
  }
  if(!communionPending(g)||g.scene!=="venue"||g.venue!=="tuneles"||window.VTM_NPCS?.nearby?.(g)?.role!=="workfield")return null;
  const reason=communionFinishReason(g),token=documentContext(g,communionId,"communion-finish");
  return {label:"Cotejar el registro tras la comunión · 10 min restantes · sin Vitae adicional"+(reason?" · "+reason:""),disabled:!!reason,action:()=>finishCommunion(g,token)};
 }
 function disciplinePaths(g,id){
  const s=init(g),lead=BY_ID[id];
  if(!s.started||s.ending||!lead||lead.act>Math.min(s.chapter,3)||!at(g,lead.place)||has(g,id)||s.attempts[g.clock.night+":"+id]||!g.embraced||g.combat?.active||!(g.mechanics?.health>0)||window.VTM_STORY?.initialDisciplinesPending?.(g))return[];
  return supernaturalPaths.filter(p=>p.id!=="communion"&&p.lead===id&&(p.id!=="chaos"||!documentReason(g,lead,p.minutes))&&(g.character?.disciplines?.[p.discipline]||0)>=p.rank&&(g.mechanics?.blood||0)>=p.cost&&circleAvailable(g,p));
 }
 function investigateDiscipline(g,id,pathId,token){
  if(pathId==="communion")return {error:"La comunión requiere fauna presente y cotejo físico del registro."};
  if(pathId==="chaos"&&!documentCurrent(g,id,pathId,token))return {error:"La consulta quedó desactualizada."};
  const p=disciplinePaths(g,id).find(x=>x.id===pathId);if(!p)return {error:"El poder o la fuente no están disponibles."};
  const s=init(g),lead=BY_ID[id],night=g.clock.night;
  s.attempts[night+":"+id]=true;
  spendCircle(g,p);
  const difficulty=clamp(p.difficulty+(s.pressure>=75?1:0),4,10);
  const roll=bridge?.roll?.(p.attr,p.skill,difficulty)||{success:false,dice:[]};
  let px=0,message;
  if(roll.success){
   s.clues[id]={confirmed:true,night,method:"discipline:"+p.id,quality:2};
   px=award(g,"clue:"+id,2);
   message=p.text+" Referencia documental corroborada."+(px?" +"+px+" PX.":"");
  }else{
   s.pressure=clamp(s.pressure+(p.id==="communion"?6:4),0,100);
   message=p.failure+" El coste de Vitae permanece. Podés usar otra vía otra noche.";
  }
  record(g,lead.title+" · "+p.discipline+": "+(roll.success?"contraste corroborado.":"intento inconcluso."));
  bridge?.advance?.(p.minutes);bridge?.save?.();bridge?.refresh?.();
  bridge?.ask?.(roll.success?"Prueba incorporada":"Percepción inconclusa",message+"\nVitae gastada: "+p.cost+" · Dados: "+(roll.dice||[]).join(", "),
   [{label:"Revisar las pistas",action:menu}],"CONSPIRACIÓN · "+p.discipline.toUpperCase());
  return {success:roll.success,id,method:"discipline:"+p.id,px,cost:p.cost};
 }
 function clueText(g,lead){
  const method=init(g).clues[lead.id]?.method;
  if(method==="witness")return lead.social;
  if(method==="archive-walk"&&lead.id==="prensa")return "Las observaciones de ambos lugares orientaron el cotejo de las ediciones. La fotografía y la fecha discrepantes quedaron corroboradas por los ejemplares, no por rumores.";
  return supernaturalPaths.find(p=>method==="discipline:"+p.id&&p.lead===lead.id)?.text||lead.proof;
 }
 function investigate(g,id,method="document",token){
  if((method==="document"||method==="archive-walk")&&!documentCurrent(g,id,method,token))return {error:"La consulta quedó desactualizada."};
  if(incapacitated(g))return {error:incapacityText};
  const s=init(g),lead=BY_ID[id];
  if(!s.started||s.ending||!lead||lead.act>Math.min(s.chapter,3)||g.combat?.active)return {error:"La fuente no está disponible en este capítulo."};
  if(!at(g,lead.place))return {error:"Tenés que visitar "+lead.place+" para contrastar esta pista."};
  if(has(g,id))return {error:"Esta prueba ya está incorporada al dossier."};
  if(!["document","witness","archive-walk"].includes(method))return {error:"Método desconocido."};
  const physical=method==="archive-walk";
  if(method==="document"){const reason=documentReason(g,lead,14);if(reason)return {error:reason};}
  if(physical){if(id!=="prensa")return {error:"Método de archivo no disponible para esta fuente."};const reason=archiveWalkReason(g);if(reason)return {error:reason};}
  if(method==="witness"){if(!witnessCurrent(g,id,method,token))return {error:"La entrevista quedó desactualizada."};const reason=witnessContextReason(g,lead,14);if(reason)return {error:reason};}
  if(method==="witness"&&!witnessPresent(g,lead))return {error:"El testigo no está atendiendo en este horario. Podés examinar documentos si están disponibles."};
  const key=g.clock.night+":"+id;if(s.attempts[key])return {error:"Ya trabajaste esta pista esta noche."};
  if(physical&&!window.VTM_STORY.markArchiveWalk(g))return {error:"La orientación física no está disponible."};
  s.attempts[key]=true;
  const alt=method==="witness",difficulty=clamp(lead.dif+(alt?0:0)+(s.pressure>=75?1:0),4,10);
  const roll=bridge?.roll?.(physical?"Inteligencia":alt?lead.altAttr:lead.attr,physical?"Academicismo":alt?lead.altSkill:lead.skill,difficulty)||{success:false,dice:[]};
  if(!roll.success){
   const delta=alt?7:4;s.pressure=clamp(s.pressure+delta,0,100);
   record(g,lead.title+": la fuente todavía no puede sostener la afirmación.");
   bridge?.exposure?.(alt?4:2,"Una consulta delicada produjo nuevas sospechas.");
   bridge?.advance?.(physical?18:14);bridge?.save?.();bridge?.refresh?.();
   bridge?.ask?.("Fuente inconclusa",
    "No hay una declaración verificable. Podés regresar otra noche y cambiar de método. Tirada: ["+(roll.dice||[]).join(", ")+"].",
    [{label:"Revisar el expediente",action:menu}],"FASE XXI · INVESTIGACIÓN");
   return {success:false,id};
  }
  s.clues[id]={confirmed:true,night:g.clock.night,method,quality:alt?1:2};
  if(alt){
   const w=s.witnesses[lead.witness]||{trust:0,protected:false,contacts:[]};
   w.trust=clamp(w.trust+1,-3,3);
   if(!Array.isArray(w.contacts))w.contacts=[];
   if(!w.contacts.includes(id))w.contacts.push(id);
   s.witnesses[lead.witness]=w;
  }
  const px=award(g,"clue:"+id,2);
  const text=physical?clueText(g,lead):alt?lead.social:lead.proof;
  record(g,lead.title+": "+(alt?"declaración confirmada.":physical?"ediciones cotejadas tras recorrido físico.":"documento contrastado."));
  bridge?.advance?.(physical?18:14);bridge?.save?.();bridge?.refresh?.();
  bridge?.ask?.("Prueba incorporada",
   text+"\n\nReferencia "+(alt?"testimonial":"documental")+" registrada. "+
   (px?"Experiencia +"+px+" PX. ":"")+
   "No constituye por sí sola una acusación formal.",
   [{label:"Revisar las pistas",action:menu}],"FASE XXI · DOSSIER");
  return {success:true,id,method,px};
 }
 // Sólo identidades ya representadas físicamente; no asociar alias de testigos a otros NPC.
 const physicalWitnesses=new Set(["despacho","interrogatorio","ingrid","lucien","isabelle","john"]);
 function witnessContextReason(g,lead,minutes){
  if(!physicalWitnesses.has(lead?.id))return null;
  const N=window.VTM_NPCS,A=window.VTM_ARCS,h=A?.schedules?.[lead.witness],m=g.clock?.minutes;
  if(!g.access?.elysee)return "Necesitás conservar el permiso de acceso a la investigación del Principado.";
  if(g.scene!=="venue"||g.venue!==lead.place||N?.byLocation?.[lead.place]?.id!==lead.witness||N?.nearby?.(g)?.role!=="npc")return "Acercate al testigo en el recinto indicado.";
  if(!h||!Number.isInteger(m)||m<0||m>=1440||!A.presence(lead.witness,g.clock))return "El testigo no atiende en este horario.";
  const now=m<720?m+1440:m,end=(h.end<=h.start?h.end+24:h.end)*60;
  if(end-now<minutes)return "No quedan "+minutes+" minutos completos de atención.";
  return null;
 }
 function witnessAction(g,id,method,fn){
  const token=physicalWitnesses.has(id)?documentContext(g,id,method):null;
  return ()=>{if(!token||documentCurrent(g,id,method,token))return fn(token);};
 }
 function witnessCurrent(g,id,method,token){return !physicalWitnesses.has(id)||documentCurrent(g,id,method,token);}
 function witnessDecisionReason(g,id,minutes=12){
  const s=init(g),d=s.witnessDecisions[id];
  const physical=witnessContextReason(g,BY_ID[id],minutes);if(physical)return physical;
  if(BY_ID[id]&&!witnessPresent(g,BY_ID[id]))return "El testigo no está atendiendo en este horario.";
  // An old irreversible marker cannot be reinterpreted as a failed attempt.
  if(s.credits["witness:"+id]||["protected","pressured"].includes(d?.status))return "Ya tomaste una decisión irreversible sobre esta fuente.";
  if(d?.night===g.clock.night)return "El testigo ya recibió una propuesta esta noche.";
  return null;
 }
 const witnessPowers=Object.freeze([
  {id:"group-veil",discipline:"Ofuscación",rank:5,cost:2,attr:"Astucia",skill:"Sigilo",difficulty:7,minutes:18,label:"Encubrir a los Reunidos · amparo sobrenatural consentido",relief:3},
  {id:"majesty",discipline:"Presencia",rank:5,cost:2,attr:"Carisma",skill:"Liderazgo",difficulty:7,minutes:18,label:"Majestad · contener la hostilidad de la reunión",relief:2}
 ]);
 function protectionPowers(g,id){
  const s=init(g),lead=BY_ID[id];
  if(!lead||!has(g,id)||!at(g,lead.place)||s.ending||!g.embraced||g.combat?.active||!(g.mechanics?.health>0)||window.VTM_STORY?.initialDisciplinesPending?.(g)||witnessDecisionReason(g,id,18)||(Number(s.witnesses[lead.witness]?.trust)||0)<1)return[];
  return witnessPowers.filter(p=>(g.character?.disciplines?.[p.discipline]||0)>=p.rank&&(g.mechanics?.blood||0)>=p.cost&&circleAvailable(g,p));
 }
 function protectDiscipline(g,id,pathId,token){
  if(!witnessCurrent(g,id,pathId,token))return {error:"La protección quedó desactualizada."};
  const p=protectionPowers(g,id).find(x=>x.id===pathId);if(!p)return {error:"No hay poder disponible o consentimiento suficiente."};
  const s=init(g),lead=BY_ID[id],night=g.clock.night,w=s.witnesses[lead.witness];
  spendCircle(g,p);
  const roll=bridge?.roll?.(p.attr,p.skill,p.difficulty)||{success:false,dice:[]};
  s.witnessDecisions[id]={status:roll.success?"protected":"retry",night,method:"discipline:"+p.id};
  let msg;
  if(roll.success){
   s.credits["witness:"+id]=true;w.protected=true;w.trust=clamp(w.trust+1,-3,3);
   s.pressure=clamp(s.pressure-p.relief,0,100);
   if(lead.faction){
    s.support[lead.faction]=Math.max(1,s.support[lead.faction]||0);
    g.npcRelations=g.npcRelations||{};g.npcRelations[lead.witness]=clamp((g.npcRelations[lead.witness]||0)+1,-3,3);
    bridge?.faction?.(lead.faction,2,"Custodia sobrenatural aceptada por una fuente.");
   }
   msg=p.id==="group-veil"?"El amparo sobrenatural de la escena permite que la fuente acepte una custodia compartida. Su testimonio original no cambia.":"La hostilidad disminuye y la fuente acepta voluntariamente sostener su declaración bajo custodia. No estás imponiéndole un relato.";
  }else{s.pressure=clamp(s.pressure+3,0,100);msg="La manifestación no ofrece garantías suficientes. La fuente conserva su decisión; podés intentar otra vía otra noche.";}
  record(g,lead.title+" · "+p.discipline+": "+msg);
  bridge?.advance?.(p.minutes);bridge?.save?.();bridge?.refresh?.();
  bridge?.ask?.("El destino de una fuente",msg+"\nVitae gastada: "+p.cost+". No se agregan pruebas ni se borran testimonios.",[{label:"Continuar",action:menu}],"CONSPIRACIÓN · TESTIGOS");
  return {success:roll.success,protected:w.protected===true,id,method:p.id,cost:p.cost};
 }
 function protect(g,id,choice,token){
  if(!witnessCurrent(g,id,choice,token))return {error:"La propuesta quedó desactualizada."};
  if(incapacitated(g))return {error:incapacityText};
  const s=init(g),lead=BY_ID[id];
  if(!lead||!has(g,id)||!at(g,lead.place)||!["protect","pressure"].includes(choice)||s.ending||g.combat?.active)
   return {error:"No podés intervenir sobre este testimonio aquí."};
  const key="witness:"+id,reason=witnessDecisionReason(g,id);if(reason)return {error:reason};
  const trust=Number(s.witnesses[lead.witness]?.trust)||0;
  const roll=bridge?.roll?.(choice==="protect"?"Carisma":"Manipulación",
   choice==="protect"?"Empatía":"Intimidación",choice==="protect"?clamp(6+(trust<0?1:trust>=2?-1:0),5,7):7,choice==="protect"?(window.VTM_STORY?.consumeNightBonus?.(g,"witness:"+id)||0):0)||{success:false,dice:[]};
  const terminal=choice==="pressure"||roll.success;
  if(terminal)s.credits[key]=true;
  s.witnessDecisions[id]={status:choice==="pressure"?"pressured":roll.success?"protected":"retry",night:g.clock.night};
  let w=s.witnesses[lead.witness]||{trust:0,protected:false,contacts:[]};
  w.trust=clamp(w.trust+(choice==="protect"?(roll.success?2:0):-2),-3,3);
  if(choice==="protect"&&roll.success)w.protected=true;
  s.witnesses[lead.witness]=w;
  let message;
  if(choice==="protect"){
   message=roll.success?"La fuente acepta custodia discreta y se compromete a sostener lo que vio.":"El testigo todavía no confía en una protección que no puede comprobar. Podés volver a ofrecer garantías otra noche.";
   if(roll.success&&lead.faction){
    s.support[lead.faction]=Math.max(1,s.support[lead.faction]||0);
    g.npcRelations=g.npcRelations||{};
    g.npcRelations[lead.witness]=clamp((g.npcRelations[lead.witness]||0)+1,-3,3);
    bridge?.faction?.(lead.faction,2,"Protegiste una fuente vinculada con su organización.");
   }
  }else{
   s.pressure=clamp(s.pressure+15,0,100);
   message="La fuente siente la presión. Aunque la versión se mantiene registrada, su colaboración futura se deteriora y la ciudad comienza a desconfiar.";
   bridge?.exposure?.(8,"Una fuente vinculada al Principado denunció amenazas.");
  }
  record(g,message);bridge?.advance?.(12);bridge?.save?.();bridge?.refresh?.();
  bridge?.ask?.("El destino de una fuente",message+
   "\nResultado ["+(roll.dice||[]).join(", ")+"] · "+(roll.success?"éxito":"fracaso")+".",
   [{label:"Continuar",action:menu}],"FASE XXI · TESTIGOS");
  return {success:!!roll.success,choice,id,protected:!!w.protected};
 }
 function secureRecords(g){
  if(incapacitated(g))return {error:incapacityText};
  const s=init(g),key=g.clock.night+":safe-records";
  if(!s.started||s.ending||!["house","study","quarters"].includes(g.scene)||!LEADS.some(x=>has(g,x.id))||
     s.pressure<1||s.attempts[key])return {error:"Esta noche no hay una nueva reorganización del expediente disponible."};
  s.attempts[key]=true;
  const roll=bridge?.roll?.("Inteligencia","Investigación",6)||{success:false,dice:[]};
  const previous=s.pressure;
  if(roll.success)s.pressure=clamp(s.pressure-6,0,100);
  const message=roll.success?"Reorganizaste la custodia del expediente en el refugio. Separaste referencias y contactos sin publicar nuevos datos. La presión disminuye; las pruebas se conservan.":
   "La reorganización no aporta una custodia más fiable. Conservás las pruebas, sin reducir la presión.";
  record(g,message);bridge?.advance?.(20);bridge?.save?.();bridge?.refresh?.();
  bridge?.ask?.("Custodia del expediente",message+"\n\nPresión "+previous+" → "+s.pressure+".",
   [{label:"Volver al expediente",action:menu}],"CAMPAÑA · CUSTODIA");
  return {success:!!roll.success,pressure:s.pressure};
 }
 function closeAct(g){
  if(incapacitated(g))return {error:incapacityText};
  const s=init(g),act=s.chapter,info=ACTS[act];
  if(!s.started||s.ending||act>=4)return {error:"No hay acto pendiente de cerrar."};
  if(count(g,act)<info.threshold)return {error:"Necesitás tres pruebas independientes en este acto."};
  if(!proofAct(g,act))return {error:"Las pruebas deben proceder de tres lugares diferentes."};
  const earlier=priorProofReason(g,act);if(earlier)return {error:earlier};
  const complete=act===3;
  s.chapter=act+1;
  const px=award(g,"act:"+act,3);
  if(complete){
   s.revealed=true;
   record(g,"Las pruebas de identidad revelaron la sustitución del Senescal. Sólo una decisión consciente permitirá usar esta verdad.");
   bridge?.ask?.("La verdad del Senescal",SECRETS.identity+
     "\n\nEsta revelación queda en tu diario. Ahora debés decidir qué hacer con la evidencia y a quién exponés.",
     [{label:"Preparar la decisión final",action:menu}],"FASE XXI · REVELACIÓN");
  }else{
   record(g,"El informe del acto "+act+" quedó contrastado. Comienza una nueva línea de investigación.");
   bridge?.ask?.("El siguiente capítulo",
    "Corroboraste "+count(g,act)+" referencias en lugares independientes. "+
    ACTS[s.chapter].intro+(px?"\n\nExperiencia de investigación +"+px+" PX.":"\n\nEl avance ya estaba acreditado."),
    [{label:"Ver nuevas fuentes",action:menu}],"FASE XXI · CAPÍTULO "+s.chapter);
  }
  bridge?.save?.();bridge?.refresh?.();
  return {advanced:true,chapter:s.chapter,revealed:s.revealed};
 }
 function recheckFinale(g){
  const s=init(g);if(!s.started||s.ending||s.chapter!==4||canReadRevelation(g)||!proofComplete(g))return {error:"Aún faltan fuentes independientes."};
  s.revealed=true;record(g,"Se contrastó el expediente conservado de los tres actos. La revelación queda documentada sin repetir recompensas.");
  bridge?.save?.();bridge?.refresh?.();bridge?.ask?.("Revelación corroborada",SECRETS.identity,[{label:"Preparar la decisión final",action:menu}],"CAMPAÑA · REVISIÓN DE PRUEBAS");return {revealed:true};
 }
 // A public petition is subject to an adjudicated restriction and a real meeting.
 // Open inquiries/rumors and the exposure meter alone are not a sentence.
 function publicAudienceReason(g){
  const n=g.clock?.night,until=Number(g.court?.sanctions?.restrictedUntil)||0;
  if(g.embraced&&g.court?.recognized===true&&until>0&&until>=n)
   return "Hay una censura de la corte vigente hasta la noche "+until+". Podés solicitar su reconsideración en Corte del príncipe o volver una vez vencida; los demás desenlaces siguen disponibles.";
  if(window.VTM_NPCS?.nearby?.(g)?.role!=="npc"||window.VTM_NPCS?.byLocation?.elysee?.id!=="guardiana")
   return "Acercate a la Guardiana en el Elíseo para presentar públicamente el expediente.";
  const h=window.VTM_ARCS?.schedules?.guardiana,m=g.clock?.minutes;
  if(!h||!Number.isInteger(m)||m<0||m>=1440)return "No se conoce el horario de una presentación completa.";
  const start=h.start*60,end=h.end*60,closing=end<=start&&m>=start?end+1440:end;
  if(closing-m<24)return "No quedan 24 minutos de atención para la presentación pública. Volvé en el horario de la Guardiana.";
  return null;
 }
 function finaleAvailable(g,choice){
  if(incapacitated(g))return incapacityText;
  const s=init(g),ending=ENDINGS[choice];
  if(!s.started||s.chapter!==4||!canReadRevelation(g)||s.ending)return "Todavía no alcanzaste la decisión final.";
  if(!ending)return "Desenlace desconocido.";
  if(!(g.scene==="venue"&&g.venue==="elysee"&&g.access?.elysee)||g.combat?.active)return "La decisión final exige llegar al Elíseo y acceder a la corte, fuera de combate.";
  if(!(window.VTM_ARCS?.presence?.("guardiana",g.clock)??true))return "La Guardiana no atiende en este horario.";
  if(count(g,3)<3||count(g,2)<3||count(g,1)<3)return "Faltan pruebas independientes para sostener la revelación.";
  if(choice==="council"&&(secured(g)<2||s.pressure>=75))return "Para exponer el caso ante el Príncipe necesitás dos testigos protegidos y una presión del expediente controlada.";
  if(choice==="council"){const reason=publicAudienceReason(g);if(reason)return reason;}
  if(choice==="shadows"&&(!s.support.nosferatu||secured(g)<1))return "Para operar con Erebos necesitás una fuente Nosferatu respaldada y un testigo protegido.";
  if(choice==="rupture"&&!s.support.brujah)return "Para negociar con los rebeldes necesitás haber respaldado a un testigo Brujah.";
  return null;
 }
 function conclude(g,choice){
  if(bridge?.getGame&&bridge.getGame()!==g)return {error:"La partida activa cambió."};
  const problem=finaleAvailable(g,choice);if(problem)return {error:problem};
  const s=init(g),ending=ENDINGS[choice];
  const key=g.clock.night+":final:"+choice;
  if(s.attempts[key])return {error:"Ya defendiste esta posición esta noche."};
  // Ocultar la evidencia es una decisión explícita. El resto exige una prueba.
  let roll=null;
  if(choice!=="silence"){
   s.attempts[key]=true;
   const checks=choice==="council"?["Carisma","Política",7]:
    choice==="shadows"?["Inteligencia","Subterfugio",7]:["Manipulación","Callejeo",7];
   roll=bridge?.roll?.(...checks)||{success:false,dice:[]};
   if(!roll.success){
    s.pressure=clamp(s.pressure+8,0,100);
    record(g,"La propuesta política fracasó. Las pruebas permanecen intactas y podrás intentarlo otra noche.");
    bridge?.advance?.(18);bridge?.save?.();bridge?.refresh?.();
    bridge?.ask?.("La negociación no prosperó",
     "La corte o los intermediarios todavía no aceptan la salida propuesta. Conservás todas las pruebas. "+
     "Dado(s): ["+(roll.dice||[]).join(", ")+"].",
     [{label:"Reconsiderar la decisión",action:menu}],"FASE XXI · CLÍMAX");
    return {success:false,choice};
   }
  }
  s.ending=choice;s.endedNight=g.clock.night;s.pressure=clamp(s.pressure+(choice==="rupture"?20:choice==="silence"?8:-7),0,100);
  const deltas={council:{camarilla:12,nosferatu:3},shadows:{nosferatu:12,camarilla:3},
    rupture:{brujah:12,camarilla:-12},silence:{camarilla:-6,nosferatu:-4}};
  for(const [f,d]of Object.entries(deltas[choice])){
   g.factions=g.factions||{};g.factions[f]=clamp((g.factions[f]||0)+d,-100,100);
  }
  if(choice==="council")window.VTM_COURT?.addCase?.(g,"dominio","conspiracy:identity",3,
   "Un dossier corroborado impugna la identidad de quien ocupa el cargo de Senescal. Corresponde investigar antes de resolver responsabilidades.");
  if(choice==="rupture")bridge?.exposure?.(10,"La confrontación entre facciones elevó las sospechas nocturnas.");
  const px=award(g,"ending:"+choice,8);
  record(g,"Crónica resuelta: "+ending.name+".");
  bridge?.advance?.(24);bridge?.save?.();bridge?.refresh?.();
  bridge?.ask?.(ending.name,ending.text+"\n\nLa verdad fue descubierta: "+SECRETS.report+
    "\n\nExperiencia final +"+px+" PX. Las relaciones y las consecuencias de París siguen activas.",
   [{label:"Volver a París",action:()=>{}}],"FASE XXI · FINAL DE CAMPAÑA");
  return {success:true,ending:choice,px};
 }
 function nextObjective(g){
  if(communionPending(g)&&!g.conspiracy.ending)return "Falta cotejar el registro de mantenimiento en la mesa de consulta de los Túneles esta noche (10 min).";
  const s=init(g);if(!s.started)return allowed(g)||"Podés abrir la investigación del Principado.";if(s.ending)return "Desenlace registrado; las otras misiones y relaciones siguen activas.";
  const pending=pendingProofAct(g);
  if(pending&&pending<s.chapter)return "Retomá las fuentes independientes pendientes del acto "+pending+": "+LEADS.filter(x=>x.act===pending&&!has(g,x.id)).map(x=>x.title+" ("+x.place+")").join("; ")+".";
  if(s.chapter<4){const missing=ACTS[s.chapter].threshold-count(g,s.chapter);return missing>0?"Contrastá "+missing+" fuente(s) más del acto "+s.chapter+": "+LEADS.filter(x=>x.act===s.chapter&&!has(g,x.id)).map(x=>x.title+" ("+x.place+")").join("; ")+".":"Ya podés cerrar el acto "+s.chapter+" desde el expediente.";}
  if(!canReadRevelation(g))return "Ya reuniste las referencias independientes. Revisá el expediente para corroborar la revelación, sin repetir recompensas.";
  const meeting=window.VTM_ARCS?.waitPlan?.("guardiana",g.clock);return "Regresá al Elíseo con permiso para elegir desenlace"+(meeting&&!meeting.present?" · próxima atención de la Guardiana noche "+meeting.night+" a las "+String(Math.floor(meeting.target/60)).padStart(2,"0")+":00":"")+". Protegé testigos si querés presentar el caso públicamente; otros destinos tienen requisitos distintos.";
 }
 function summary(g){
  const s=init(g);if(!s)return null;
  return {started:s.started,objective:nextObjective(g),chapter:s.chapter,chapterName:ACTS[s.chapter].name,
   counts:[1,2,3].map(n=>count(g,n)),total:LEADS.length,
   verified:LEADS.filter(x=>has(g,x.id)).length,pressure:s.pressure,protected:secured(g),
   support:supporters(g),revealed:canReadRevelation(g),ending:s.ending,
   history:s.history.slice(0,10)};
 }
 function journal(g){
  const s=init(g),p=summary(g);if(!s?.started)return [];
  const out=["Conspiración: "+p.chapterName+" · referencias "+p.verified+"/12 · presión "+p.pressure+"/100.",p.objective];
  for(const a of [1,2,3])out.push("Acto "+a+": "+p.counts[a-1]+"/4 pruebas reunidas.");
  out.push("Testigos protegidos: "+p.protected+" · apoyos: "+(p.support.join(", ")||"ninguno")+".");
  if(!s.ending){const pending=LEADS.filter(x=>x.act<=Math.min(s.chapter,3)&&!has(g,x.id));if(pending.length)out.push("Fuentes aún revisables: "+pending.map(x=>x.title+" ("+x.place+")").join("; ")+".");const retry=LEADS.filter(x=>s.witnessDecisions[x.id]?.status==="retry"&&!s.credits["witness:"+x.id]);if(retry.length)out.push("Protección pendiente: "+retry.map(x=>x.title).join(", ")+". Volvé otra noche.");}
  for(const lead of LEADS){const r=witnessReaction(g,lead.id);if(r&&(r.eligible||r.aftermathEligible))out.push(r.name+" ("+lead.place+"): conversación pendiente · "+r.mood+(r.meeting&&!r.meeting.present?" · próxima atención noche "+r.meeting.night+" a las "+String(Math.floor(r.meeting.target/60)).padStart(2,"0")+":00":"")+".");}
  if(canReadRevelation(g))out.push("Revelación comprobada: "+SECRETS.report);
  if(s.ending)out.push(canReadRevelation(g)?"Desenlace: "+ENDINGS[s.ending].name+". "+ENDINGS[s.ending].text:"Un desenlace anterior está registrado; el guardado no conserva suficientes referencias para mostrar su contenido.");
  out.push(...p.history);
  return out;
 }
 function investigationLabel(g,lead,method,label){
  const alt=method==="witness",difficulty=clamp(lead.dif+(init(g).pressure>=75?1:0),4,10),attr=alt?lead.altAttr:lead.attr,skill=alt?lead.altSkill:lead.skill;
  const blocked=alt?(witnessContextReason(g,lead,14)||(!witnessPresent(g,lead)?"Testigo fuera de horario; el examen documental sigue disponible.":null)):method==="document"?documentReason(g,lead,14):null;
  return window.VTM_STORY?.decisionLabel?.({label,attr,skill,difficulty,minutes:14,successRisk:0,failureRisk:alt?4:2,forecast:blocked?null:bridge?.forecast?.(attr,skill,difficulty,0),blocked})||label+" ("+attr+" + "+skill+")"+(blocked?" · "+blocked:"");
 }
 function protectionLabel(g,lead,label,choice){
  const trust=Number(init(g).witnesses[lead.witness]?.trust)||0,attr=choice==="protect"?"Carisma":"Manipulación",skill=choice==="protect"?"Empatía":"Intimidación",difficulty=choice==="protect"?clamp(6+(trust<0?1:trust>=2?-1:0),5,7):7;
  const bonus=choice==="protect"?(window.VTM_STORY?.nightBonus?.(g,"witness:"+lead.id)||0):0;
  return window.VTM_STORY?.decisionLabel?.({label,attr,skill,difficulty,minutes:12,forecast:bridge?.forecast?.(attr,skill,difficulty,bonus),note:choice==="pressure"?"Exp. base +8 · presión +15 y rechazo":"garantía voluntaria"+(bonus?" · preparación +1 dado":"")})||label;
 }
 function archiveWalkReason(g){
  if(!window.VTM_STORY?.archiveWalkReady?.(g))return "Necesitás acercarte a la mesa de trabajo después de observar ambos lugares.";
  if(g.conspiracy?.attempts?.[g.clock.night+":prensa"])return "Ya trabajaste esta pista esta noche.";
  return documentReason(g,BY_ID.prensa,18);
 }
 function archiveWalkAction(g){
  const token=documentContext(g,"prensa","archive-walk");
  return ()=>investigate(g,"prensa","archive-walk",token);
 }
 function documentAction(g,id){const token=documentContext(g,id,"document");return ()=>investigate(g,id,"document",token);}
 function menu(){
  const g=bridge?.getGame?.();if(!g)return;
  const s=init(g),p=summary(g),opts=[];
  const prereq=allowed(g);
  if(!s.started){
   if(!prereq&&!incapacitated(g))opts.push({label:"Abrir investigación reservada del Principado",action:()=>{start(g);menu();}});
   opts.push({label:"Volver",action:()=>{}});
   bridge?.ask?.("La conspiración del Principado",incapacitated(g)?incapacityText:prereq||
    "El prólogo está entregado. Podés iniciar una investigación formal y separada, que no interferirá con tus otros encargos.",
    opts,"FASE XXI · CAMPAÑA");return;
  }
  const chapter=ACTS[s.chapter];
  let body=chapter.intro+"\n\n"+chapter.name+
   "\nPruebas por acto: "+p.counts.join(" / ")+" · testigos protegidos "+p.protected+
   " · presión "+p.pressure+"/100 · apoyos: "+(p.support.join(", ")||"ninguno")+".\n\n";
  if(communionPending(g)&&!s.ending)body+="Percepción de fauna pendiente: cotejá el registro en la mesa de consulta de los Túneles esta noche (10 min).\n\n";
  if(s.ending){
   body=canReadRevelation(g)?ENDINGS[s.ending].text+"\n\n"+SECRETS.report+"\n\nTu final está registrado. Las otras misiones de París siguen activas.":"Tu final anterior sigue registrado. No quedan suficientes referencias en este guardado para reconstruir la revelación. Las otras misiones de París siguen activas.";
  }else if(s.chapter<=3){
   for(const lead of LEADS.filter(x=>x.act===s.chapter)){
    const proved=has(g,lead.id);
    body+=(proved?"✓ ":"○ ")+lead.title+" · "+lead.place+"\n"+
     (proved?clueText(g,lead):lead.lead)+"\n\n";
    const meeting=witnessMeeting(g,lead);if(meeting&&!meeting.present)body+="Testigo disponible desde noche "+meeting.night+" a las "+String(Math.floor(meeting.target/60)).padStart(2,"0")+":00. El examen documental sigue disponible.\n\n";
    if(!proved&&at(g,lead.place)&&!s.attempts[g.clock.night+":"+lead.id]){
     opts.push({label:investigationLabel(g,lead,"document","Examinar pruebas · "+lead.title),
      disabled:!!documentReason(g,lead,14),action:documentAction(g,lead.id)});
     opts.push({label:investigationLabel(g,lead,"witness","Entrevistar testigo · "+lead.title),disabled:!witnessPresent(g,lead)||!!witnessContextReason(g,lead,14),
      action:witnessAction(g,lead.id,"witness",token=>investigate(g,lead.id,"witness",token))});
    }
    if(proved&&at(g,lead.place)&&witnessContextReason(g,lead,12))body+="Para hablar con la fuente: "+witnessContextReason(g,lead,12)+"\n";
    if(proved&&at(g,lead.place)&&!witnessDecisionReason(g,lead.id)){
     opts.push({label:protectionLabel(g,lead,"Proteger una fuente · "+lead.title,"protect"),action:witnessAction(g,lead.id,"protect",token=>protect(g,lead.id,"protect",token))});
     opts.push({label:protectionLabel(g,lead,"Presionar a la fuente · "+lead.title,"pressure"),action:witnessAction(g,lead.id,"pressure",token=>protect(g,lead.id,"pressure",token))});
    }
   }
   if(count(g,s.chapter)>=chapter.threshold){
    const act=s.chapter,reason=priorProofReason(g,act);
    opts.push({label:(act===3?"Comparar todas las pruebas de identidad":"Concluir este acto y abrir el siguiente")+(reason?" · "+reason:""),disabled:!!reason,
     action:()=>{if(!reason&&bridge?.getGame?.()===g&&init(g).chapter===act)closeAct(g);}});
   }
  }else{
   if(canReadRevelation(g))body+=SECRETS.identity+"\n\n";else{
    body+="El expediente anterior no conserva todas las referencias necesarias para formular una acusación. Volvé a las fuentes pendientes.\n\n";
    if(proofComplete(g))opts.push({label:"Revisar el expediente y corroborar la revelación",action:()=>recheckFinale(g)});
   }
   for(const [id,ending]of Object.entries(ENDINGS)){
    const reason=finaleAvailable(g,id);
    opts.push({label:ending.name+(id==="council"?" · 24 min (fallo: 18 min)":"")+(reason?" · "+reason:""),disabled:!!reason,
      action:()=>{if(bridge?.getGame?.()===g)return conclude(g,id);}});
   }
  }
  if(!s.ending){
   const revisitable=LEADS.filter(x=>x.act<s.chapter);
   if(revisitable.length){
    body+="\n\nFuentes de actos anteriores: podés regresar por pruebas no contrastadas o por protección de testigos. No se repiten recompensas.\n";
    for(const lead of revisitable){
     const proved=has(g,lead.id),decision=s.witnessDecisions[lead.id],here=at(g,lead.place);
     const meeting=witnessMeeting(g,lead);if(here&&meeting&&!meeting.present)body+="Testigo de "+lead.title+": vuelve noche "+meeting.night+" a las "+String(Math.floor(meeting.target/60)).padStart(2,"0")+":00.\n";
     if(!proved){
      body+="○ "+lead.title+" · "+lead.place+" · pendiente\n";
      if(here&&!s.attempts[g.clock.night+":"+lead.id]){
       opts.push({label:investigationLabel(g,lead,"document","Retomar examen · "+lead.title),disabled:!!documentReason(g,lead,14),action:documentAction(g,lead.id)});
       opts.push({label:investigationLabel(g,lead,"witness","Retomar entrevista · "+lead.title),disabled:!witnessPresent(g,lead)||!!witnessContextReason(g,lead,14),action:witnessAction(g,lead.id,"witness",token=>investigate(g,lead.id,"witness",token))});
      }
     }else if(!s.credits["witness:"+lead.id]){
      body+="✓ "+lead.title+" · "+lead.place+" · "+(decision?.status==="retry"?"protección pendiente de nuevo intento":"testigo disponible para proteger")+"\n";
     }
     if(proved&&here&&witnessContextReason(g,lead,12))body+="Para hablar con la fuente: "+witnessContextReason(g,lead,12)+"\n";
     if(proved&&here&&!witnessDecisionReason(g,lead.id)){
      opts.push({label:protectionLabel(g,lead,"Proteger una fuente anterior · "+lead.title,"protect"),action:witnessAction(g,lead.id,"protect",token=>protect(g,lead.id,"protect",token))});
      opts.push({label:protectionLabel(g,lead,"Presionar a una fuente anterior · "+lead.title,"pressure"),action:witnessAction(g,lead.id,"pressure",token=>protect(g,lead.id,"pressure",token))});
     }
    }
   }
   if(["house","study","quarters"].includes(g.scene)&&LEADS.some(x=>has(g,x.id))&&s.pressure>0&&!s.attempts[g.clock.night+":safe-records"])
    opts.push({label:"Resguardar el expediente · Investigación (20 min, una vez esta noche)",action:()=>secureRecords(g)});
   if(s.chapter===4)body+="\nAntes de elegir final: regresá al Elíseo con permiso. Para una presentación pública necesitás dos testigos protegidos y presión inferior a 75; podés volver a las fuentes si faltan garantías.";
  }
  for(const lead of LEADS){const r=witnessReaction(g,lead.id);if(!r)continue;if(r.available||r.aftermath){body+="\n"+r.name+" · "+r.mood+": "+r.text+"\n";if(r.aftermath)opts.push({label:"Hablar sobre las consecuencias · "+r.name,action:witnessAction(g,lead.id,"aftermath",token=>witnessConversation(g,lead.id,"aftermath",token))});else{opts.push({label:"Escuchar sin exigir nada · "+r.name,action:witnessAction(g,lead.id,"listen",token=>witnessConversation(g,lead.id,"listen",token))});opts.push({label:"Ofrecer garantías · "+r.name+" (Empatía)",action:witnessAction(g,lead.id,"reassure",token=>witnessConversation(g,lead.id,"reassure",token))});}}}
  if(!s.ending)for(const lead of LEADS.filter(x=>x.act<=Math.min(s.chapter,3))){
   const night=g.clock.night;
   for(const p of disciplinePaths(g,lead.id)){const token=p.id==="chaos"?documentContext(g,lead.id,p.id):null;opts.push({label:window.VTM_STORY?.decisionLabel?.({label:p.label+" · "+p.discipline+" "+p.rank,attr:p.attr,skill:p.skill,difficulty:clamp(p.difficulty+(s.pressure>=75?1:0),4,10),minutes:p.minutes,blood:p.cost,forecast:bridge?.forecast?.(p.attr,p.skill,clamp(p.difficulty+(s.pressure>=75?1:0),4,10),0)})||p.label,action:()=>{if(bridge.getGame()===g&&g.clock.night===night)investigateDiscipline(g,lead.id,p.id,token);}});}
   for(const p of protectionPowers(g,lead.id))opts.push({label:window.VTM_STORY?.decisionLabel?.({label:p.label+" · "+lead.title,attr:p.attr,skill:p.skill,difficulty:p.difficulty,minutes:p.minutes,blood:p.cost,forecast:bridge?.forecast?.(p.attr,p.skill,p.difficulty,0),note:"requiere confianza · protección voluntaria"})||p.label,action:witnessAction(g,lead.id,p.id,token=>{if(bridge.getGame()===g&&g.clock.night===night)protectDiscipline(g,lead.id,p.id,token);})});
  }
  opts.push({label:"Cerrar",action:()=>{}});
  bridge?.ask?.(s.ending?"El destino del Principado":"Crónicas de París · "+chapter.name,body+(incapacitated(g)?"\n\n"+incapacityText:""),
    incapacitated(g)?[{label:"Cerrar",action:()=>{}}]:opts,"FASE XXI · LA CONSPIRACIÓN");
 }
 return Object.freeze({LEADS,ACTS,ENDINGS,bind,init,start,tick,count,secured,supporters,
  investigate,documentReason,archiveWalkReason,archiveWalkAction,communionOption,communionStartReason,communionFinishReason,communionPending,beginCommunion,finishCommunion,disciplinePaths,investigateDiscipline,protect,protectionPowers,protectDiscipline,nextObjective,witnessDecisionReason,witnessReaction,witnessConversation,publicReaction,secureRecords,closeAct,proofComplete,pendingProofAct,canReadRevelation,recheckFinale,finaleAvailable,conclude,summary,journal,menu,version:"21.1"});
})();