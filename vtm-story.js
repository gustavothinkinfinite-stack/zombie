"use strict";
/* Crónicas de París v0.6 — escenas con alternativas condicionadas por la ficha.
   Contenido original del videojuego; inspirado en la tercera edición, no reproduce poderes canónicos. */
window.VTM_STORY=(()=>{
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 // Cada escena sólo concede la recompensa única una vez. Un fracaso deja reintentar en otra noche.
 const scenes={
  policia:{
   title:"El expediente que no debía existir",
   intro:"El archivista custodia registros nocturnos. Un número de expediente enlaza una desaparición con agentes influyentes de París.",
   paths:[
    {id:"formal",label:"Fundamentar una solicitud legal",attr:"Inteligencia",skill:"Leyes",min:2,diff:6,grant:"policeReference",faction:"camarilla",success:"El archivista comprueba la norma que citás y autoriza una consulta limitada.",failure:"Tu argumento legal es incompleto y el empleado anota tu nombre.",risk:4},
    {id:"system",label:"Cruzar registros informáticos",attr:"Inteligencia",skill:"Informática",min:2,diff:7,grant:"policeReference",success:"Un registro secundario confirma la existencia del expediente desaparecido.",failure:"El sistema registra una consulta inusual; podrían investigar la conexión.",risk:11},
    {id:"influence",label:"Solicitar el expediente a través de una institución",attr:"Manipulación",skill:"Política",background:"Influencia",minBackground:2,diff:6,grant:"policeReference",success:"Un funcionario conocido habilita el acceso administrativo sin preguntas.",failure:"La intervención institucional deja un rastro de favores.",risk:5},
    {id:"shadow",label:"Examinar el pasillo por si hay una copia",attr:"Percepción",skill:"Investigación",diff:8,success:"Encontrás una referencia marginal en un índice olvidado.",failure:"La vigilancia te obliga a abandonar el pasillo precipitadamente.",risk:6},
    {id:"unseen",label:"Pasar inadvertido mediante Ofuscación",attr:"Destreza",skill:"Sigilo",power:"Ofuscación",minPower:1,diff:6,grant:"policeReference",success:"La mirada del empleado se aparta mientras copiás la referencia.",failure:"Un movimiento rompe tu concentración; un testigo te reconoce.",risk:13}
   ]
  },
  stjuly:{
   title:"Susurros entre las mesas del St. July",
   intro:"Un mensajero vinculado a los Tremere ha dejado una referencia en manos de un camarero. La música tapa la conversación.",
   paths:[
    {id:"protocol",label:"Preguntar siguiendo el protocolo",attr:"Carisma",skill:"Etiqueta",min:2,diff:6,grant:"courtReferral",faction:"tremere",success:"El camarero acepta presentar discretamente tu nombre a un intermediario.",failure:"Tu insistencia llega a oídos de quienes custodian la barra.",risk:4},
    {id:"mask",label:"Escuchar haciéndote pasar por un cliente habitual",attr:"Manipulación",skill:"Subterfugio",min:2,diff:7,grant:"courtReferral",success:"Oís el apellido del remitente y reconocés una ruta hacia la corte.",failure:"Un cliente nota que escuchás más de lo que hablás.",risk:8},
    {id:"famous",label:"Aprovechar tu notoriedad en círculos sociales",attr:"Apariencia",skill:"Expresión",background:"Fama",minBackground:2,diff:6,success:"Los invitados te reciben y revelan un secreto social menor.",failure:"Un fotógrafo se interesa demasiado por tu aparición.",risk:10},
    {id:"read",label:"Observar quién evita al mensajero",attr:"Percepción",skill:"Empatía",diff:8,success:"Identificás al invitado que teme ser relacionado con los Tremere.",failure:"Confundís una discusión doméstica con un asunto secreto.",risk:3},
    {id:"aura",label:"Interpretar el ambiente mediante Auspex",attr:"Percepción",skill:"Empatía",power:"Auspex",minPower:1,diff:6,success:"Percibís la tensión de quien guarda una noticia comprometida.",failure:"La multitud de impresiones te confunde y llama la atención.",risk:6}
   ]
  },
  elysee:{
   title:"El favor escondido en la corte",
   intro:"En el Elíseo una pequeña disputa amenaza con convertirse en una ofensa formal. Nadie quiere perder prestigio.",
   paths:[
    {id:"courtesy",label:"Resolver la ofensa con Etiqueta",attr:"Carisma",skill:"Etiqueta",min:2,diff:6,grant:"courtProtocol",faction:"camarilla",success:"La Guardiana admite que conocés las reglas del Elíseo.",failure:"La intervención resulta inoportuna y ambas partes te recuerdan.",risk:3},
    {id:"politics",label:"Reconstruir las alianzas de ambos bandos",attr:"Astucia",skill:"Política",min:2,diff:6,grant:"courtProtocol",faction:"camarilla",success:"Señalás una solución que permite a los dos bandos salvar las apariencias.",failure:"Tus conclusiones provocan desconfianza entre los asistentes.",risk:5},
    {id:"allies",label:"Solicitar mediación de un aliado",attr:"Carisma",skill:"Liderazgo",background:"Aliados",minBackground:2,diff:7,success:"Tu aliado confirma los antecedentes de la disputa y calma la situación.",failure:"La mediación revela que tu respaldo no alcanza para esta corte.",risk:6},
    {id:"observe",label:"Escuchar antes de intervenir",attr:"Percepción",skill:"Empatía",diff:8,success:"Notás qué palabra podría agravar el conflicto y evitás pronunciarla.",failure:"Un comentario aparentemente inocente irrita a uno de los presentes.",risk:3},
    {id:"presence",label:"Calmar a los presentes con Presencia",attr:"Carisma",skill:"Liderazgo",power:"Presencia",minPower:1,diff:7,success:"La atención se concentra en vos y el enfrentamiento se apacigua.",failure:"El magnetismo sobrenatural resulta demasiado notorio.",risk:11}
   ]
  },
  saintdenis:{
   title:"La discusión a punto de estallar",
   intro:"Un joven mortal queda atrapado entre matones que esperan que alguien dé el primer golpe.",
   paths:[
    {id:"mediate",label:"Mediar sin recurrir a amenazas",attr:"Carisma",skill:"Empatía",min:2,diff:6,grant:"brujahContact",faction:"brujah",success:"Los matones se separan y el joven puede marcharse ileso.",failure:"Un agresor se burla de tu intervención y aumenta el tumulto.",risk:5},
    {id:"defend",label:"Interponerte y contener al agresor",attr:"Destreza",skill:"Pelea",min:2,diff:7,grant:"brujahContact",faction:"brujah",success:"Desarmás al agresor sin dañar al muchacho.",failure:"Recibís un golpe antes de contener la pelea.",risk:11,injury:1},
    {id:"street",label:"Convocar gente de confianza del barrio",attr:"Manipulación",skill:"Callejeo",background:"Contactos",minBackground:2,diff:6,success:"Conseguís testigos que acompañan al joven hasta una calle segura.",failure:"Los agresores identifican a tus conocidos.",risk:7},
    {id:"threat",label:"Amenazar con violencia para despejar la calle",attr:"Manipulación",skill:"Intimidación",diff:7,moral:1,success:"Los hostigadores huyen, pero los testigos recordarán tus amenazas.",failure:"La provocación deriva en una persecución.",risk:16,successRisk:9},
    {id:"fortitude",label:"Proteger al joven resistiendo el impacto",attr:"Resistencia",skill:"Pelea",power:"Fortaleza",minPower:1,powerCost:0,diff:7,grant:"brujahContact",faction:"brujah",success:"Tu resistencia permite separar al joven del altercado. El muchacho queda a salvo sin necesidad de intimidar al grupo.",failure:"La discusión estalla y recibís el impacto mientras intentás protegerlo.",risk:8,injury:2,injurySoak:true},
    {id:"celerity",label:"Llegar antes de que la discusión estalle",attr:"Destreza",skill:"Atletismo",power:"Celeridad",minPower:2,powerCost:1,diff:6,grant:"brujahContact",faction:"brujah",success:"La rapidez sobrenatural cambia el desenlace: el joven sale de la situación, pero tu velocidad llama la atención.",failure:"El instante se pierde y los presentes recuerdan tu movimiento inexplicablemente rápido.",risk:17,successRisk:8},
    {id:"potence",label:"Mostrar fuerza sobrenatural con Potencia",attr:"Fuerza",skill:"Pelea",power:"Potencia",minPower:1,diff:6,moral:1,success:"El grupo retrocede al ver tu fuerza inhumana.",failure:"Perdés control de la escena y ponés en riesgo la Mascarada.",risk:20,successRisk:12}
   ]
  },
  tuneles:{
   title:"Un rumor enterrado bajo París",
   intro:"Un informante de Ingrid teme que alguien haya descubierto una entrada a la red Nosferatu.",
   paths:[
    {id:"streets",label:"Reconstruir el itinerario del informante",attr:"Astucia",skill:"Callejeo",min:2,diff:6,grant:"tunnelContact",faction:"nosferatu",success:"Descubrís la ruta segura y podés advertir a la red.",failure:"Tu consulta alerta a otro grupo que también busca al informante.",risk:7},
    {id:"terminal",label:"Comparar las grabaciones de un terminal",attr:"Inteligencia",skill:"Informática",min:2,diff:7,grant:"tunnelContact",faction:"nosferatu",success:"Las horas de ingreso confirman la presencia de un desconocido.",failure:"El terminal deja constancia de un acceso no autorizado.",risk:5},
    {id:"contacts",label:"Preguntar a tus Contactos subterraneos",attr:"Percepción",skill:"Investigación",background:"Contactos",minBackground:2,diff:6,grant:"tunnelContact",success:"La red comparte un nombre comprometido con el incidente.",failure:"Tu contacto no confía en el propósito de la consulta.",risk:4},
    {id:"track",label:"Examinar huellas junto al conducto",attr:"Percepción",skill:"Alerta",diff:8,success:"Encontrás marcas recientes cerca de un acceso oculto.",failure:"La humedad borró las huellas y perdés tiempo.",risk:2},
    {id:"potenceAccess",label:"Despejar el acceso deteriorado del conducto",attr:"Fuerza",skill:"Atletismo",power:"Potencia",minPower:2,powerCost:0,diff:7,grant:"tunnelContact",faction:"nosferatu",success:"La fuerza sobrenatural deja a la vista rastros físicos junto al conducto. Podés avisar a la red Nosferatu sin identificar al desconocido.",failure:"El acceso sigue cerrado y tu esfuerzo deja señales llamativas.",risk:12,successRisk:5},
    {id:"beasts",label:"Consultar a las ratas mediante Animalismo",attr:"Carisma",skill:"Trato con Animales",power:"Animalismo",minPower:1,diff:6,grant:"tunnelContact",success:"Una inquietud en las ratas indica por dónde pasó el intruso.",failure:"Los animales se dispersan antes de ofrecer una pista clara.",risk:5}
   ]
  },
  passy:{
   title:"El símbolo en la biblioteca de Passy",
   intro:"Un sello de correspondencia está junto a una referencia ritual. Tocarlo sin permiso podría tener consecuencias.",
   paths:[
    {id:"occult",label:"Interpretar el sello sin tocarlo",attr:"Inteligencia",skill:"Ocultismo",min:2,diff:6,grant:"tremereReference",faction:"tremere",success:"Reconocés el valor del sello y comunicás un dato preciso al regente.",failure:"Interpretás un símbolo secundario como si fuera central.",risk:6,terror:true},
    {id:"tools",label:"Examinar las herramientas del custodio",attr:"Inteligencia",skill:"Pericias",min:2,diff:7,success:"Deducís cómo conservar el objeto sin dañar el lacre.",failure:"Una marca accidental obliga al custodio a revisar el depósito.",risk:8},
    {id:"formal",label:"Solicitar autorización por Etiqueta",attr:"Carisma",skill:"Etiqueta",min:2,diff:6,grant:"tremereReference",success:"La documentación llega por vía correcta y sin violar el sello.",failure:"Tu petición queda a consideración de un superior ausente.",risk:3},
    {id:"watch",label:"Observar las señales del archivo",attr:"Percepción",skill:"Alerta",diff:8,success:"Advertís que alguien ha colocado un libro donde no corresponde.",failure:"Confundís una sombra con movimiento en la biblioteca.",risk:2},
    {id:"thaumFocus",label:"Concentrar la Vitae en el cotejo del sello",attr:"Inteligencia",skill:"Ocultismo",power:"Taumaturgia",minPower:3,powerCost:2,diff:7,grant:"tremereReference",faction:"tremere",success:"Al concentrar la Vitae distinguís una anomalía coherente con la referencia ritual. El Regente acepta el cotejo; no establece la autoría del sello.",failure:"La concentración no aclara la anomalía y deja una manifestación que exige explicaciones.",risk:13,successRisk:5,terror:true},
    {id:"thaum",label:"Percibir la resonancia de sangre",attr:"Inteligencia",skill:"Ocultismo",power:"Taumaturgia",minPower:1,diff:7,grant:"tremereReference",success:"Detectás una anomalía que cambia la interpretación del sello.",failure:"El intento deja un signo sobrenatural ante otros Vástagos.",risk:12,successRisk:4,terror:true}
   ]
  },
  bastilla:{
   title:"Los nombres en la lista de Bastilla",
   intro:"Lucien quiere conocer quién está usando a los Brujah para fomentar un enfrentamiento innecesario.",
   paths:[
    {id:"lead",label:"Convencer a los presentes de hablar",attr:"Carisma",skill:"Liderazgo",min:2,diff:6,grant:"brujahContact",faction:"brujah",success:"Un testigo confirma quién provocó la discusión original.",failure:"Nadie desea arriesgarse por vos.",risk:4},
    {id:"street",label:"Investigar entre vecinos del barrio",attr:"Astucia",skill:"Callejeo",min:2,diff:6,grant:"brujahContact",success:"Una descripción coincide con la de un provocador conocido.",failure:"Te señalan como alguien que hace preguntas para la Camarilla.",risk:6},
    {id:"ally",label:"Pedir a un aliado que contraste nombres",attr:"Manipulación",skill:"Política",background:"Aliados",minBackground:2,diff:7,success:"El aliado separa los rumores de las personas realmente implicadas.",failure:"La colaboración se demora y otras facciones se enteran.",risk:6},
    {id:"observe",label:"Leer el comportamiento de la multitud",attr:"Percepción",skill:"Empatía",diff:8,success:"Reconocés quién teme que la verdad salga a la luz.",failure:"Una discusión banal te distrae de los hechos.",risk:3},
    {id:"domination",label:"Forzar una confesión usando Dominación",attr:"Manipulación",skill:"Intimidación",power:"Dominación",minPower:1,diff:7,moral:1,success:"La confesión llega de forma inquietantemente automática.",failure:"El testigo se resiste y advierte que algo no es natural.",risk:13,successRisk:6}
   ]
  },
  hemeroteca:{
   title:"El recorte que Pierre Dupont escondió",
   intro:"Los números de archivo no coinciden con las fotografías públicas. Dupont conserva una copia en un lugar reservado.",
   paths:[
    {id:"research",label:"Contrastar el índice de publicaciones",attr:"Inteligencia",skill:"Investigación",min:2,diff:6,grant:"pressContact",success:"Hallás una fecha imposible de explicar con el informe publicado.",failure:"Una consulta repetida despierta sospechas entre los archiveros.",risk:5},
    {id:"press",label:"Rastrear los archivos digitales",attr:"Inteligencia",skill:"Informática",min:2,diff:7,grant:"pressContact",success:"Una copia de seguridad revela quién alteró la referencia.",failure:"La sesión expira y un encargado revisa los accesos.",risk:6},
    {id:"contacts",label:"Consultar a una fuente periodística",attr:"Carisma",skill:"Expresión",background:"Contactos",minBackground:2,diff:6,success:"Una fuente confirma que Dupont ha recibido amenazas.",failure:"El informante no quiere ser relacionado con vos.",risk:4},
    {id:"observe",label:"Examinar la sala en busca de contradicciones",attr:"Percepción",skill:"Alerta",diff:8,success:"Percibís un detalle que alguien intentó borrar de un recorte.",failure:"El archivero interpreta tu recorrido como una intrusión.",risk:6},
    {id:"auspex",label:"Agudizar los sentidos con Auspex",attr:"Percepción",skill:"Investigación",power:"Auspex",minPower:1,diff:6,success:"Reconocés una alteración reciente que nadie había advertido.",failure:"Tus sentidos se saturan en la biblioteca abarrotada.",risk:4}
   ]
  }
 };
 function init(g){
  if(!g.story||typeof g.story!=="object")g.story={};
  g.story.locations=g.story.locations||{};
  g.story.history=Array.isArray(g.story.history)?g.story.history:[];
  g.story.xp=Number.isFinite(g.story.xp)?Math.max(0,Math.floor(g.story.xp)):0;
  g.story.totalXp=Number.isFinite(g.story.totalXp)?Math.max(g.story.xp,g.story.totalXp):g.story.xp;
  g.story.virtueChecks=g.story.virtueChecks||{};
  g.character.humanity=clamp(Number.isFinite(g.character.humanity)?g.character.humanity:7,0,10);
  return g.story;
 }
 // Migración de progreso v1: conserva datos observados, no deduce pruebas ni recompensa.
 function migrateProgress(g,data=window.VTM_DATA,content=window.VTM_CONTENT){
  if(!g?.character||!data)return g;
  const record=x=>x&&typeof x==="object"&&!Array.isArray(x);
  const c=g.character;
  for(const [name,defs,base] of [["attr",Object.values(data.attributes||{}).flat(),1],["skills",Object.values(data.abilities||{}).flat(),0],["backgrounds",data.backgrounds||[],0],["virtues",data.virtues||[],1]]){
   if(!record(c[name]))c[name]={};
   for(const key of defs)if(!Number.isInteger(c[name][key])||c[name][key]<base)c[name][key]=base;
  }
  if(!record(c.disciplines))c.disciplines={};
  for(const [name,rank] of Object.entries(c.disciplines))if(!Number.isInteger(rank)||rank<0){if(!record(g.progressMigration))g.progressMigration={};if(!record(g.progressMigration.invalidDisciplines))g.progressMigration.invalidDisciplines={};g.progressMigration.invalidDisciplines[name]=rank;delete c.disciplines[name];}
  if(!Number.isFinite(c.willpower)||c.willpower<1)c.willpower=Math.max(1,c.virtues.Coraje||1);
  if(!Number.isFinite(c.humanity))c.humanity=7;
  if(typeof c.name!=="string"||!c.name.trim())c.name="Protagonista";
  for(const [name,value] of [["concept","Investigador"],["nature","Superviviente"],["demeanor","Protector"]])if(typeof c[name]!=="string"||!c[name])c[name]=value;
  if(!record(g.relations))g.relations={};if(!Number.isFinite(g.relations.dupont))g.relations.dupont=0;
  if(!record(g.clock))g.clock={night:1,minutes:1215};
  g.clock.night=Math.max(1,Math.floor(Number.isFinite(Number(g.clock.night))?Number(g.clock.night):1));
  g.clock.minutes=clamp(Math.floor(Number.isFinite(Number(g.clock.minutes))?Number(g.clock.minutes):1215),0,1439);
  g.history=Array.isArray(g.history)?g.history.filter(x=>typeof x==="string").slice(0,35):[];
  g.questIndex=Math.max(0,Math.floor(Number.isFinite(Number(g.questIndex))?Number(g.questIndex):0));g.appreciation=clamp(Number(g.appreciation)||0,0,100);
  if(!record(g.arc))g.arc={clues:[],outcome:null,visited:[]};
  const arc=g.arc,valid=new Set(Object.keys(content?.investigation?.sources||{}));
  const old=Array.isArray(arc.clues)?arc.clues:[];
  if(valid.size){
   const unknown=old.filter(id=>typeof id==="string"&&!valid.has(id));
   if(unknown.length)arc.legacyClues=[...new Set([...(Array.isArray(arc.legacyClues)?arc.legacyClues:[]),...unknown])];
   arc.clues=[...new Set(old.filter(id=>valid.has(id)))];
  }else arc.clues=[...new Set(old.filter(id=>typeof id==="string"))];
  arc.visited=Array.isArray(arc.visited)?arc.visited:[];
  if(!record(arc.findings))arc.findings={};
  const quests=new Map((data.quests||[]).map(q=>[q.id,q]));
  const remember=(key,value)=>{if(!record(g.progressMigration))g.progressMigration={};if(g.progressMigration[key]===undefined)g.progressMigration[key]=value;};
  if(g.activeQuest!==null&&g.activeQuest!==undefined&&!quests.has(g.activeQuest)){remember("unknownQuest",g.activeQuest);g.activeQuest=null;}
  if(g.activeQuest===undefined&&record(g.readyReport)&&quests.has(g.readyReport.id))g.activeQuest=g.readyReport.id;
  if(g.activeQuest===null&&g.questIndex===0&&g.readyReport?.id==="archivos"&&record(arc.outcome)&&!g.economy?.rewards?.["main:0:archivos"])g.activeQuest="archivos";
  if(g.activeQuest===undefined)g.activeQuest=null;
  if(record(g.readyReport)&&(!quests.has(g.readyReport.id)||g.readyReport.id!==g.activeQuest)){
   remember("detachedReport",g.readyReport);g.readyReport=null;
  }
  if(!record(g.readyReport))g.readyReport=null;
  if(g.readyReport){
   const q=quests.get(g.readyReport.id),r=g.readyReport;
   if(!Number.isFinite(r.praise))r.praise=typeof r.success==="boolean"?(r.success?q.praise:-q.penalty):0;
   if(typeof r.detail!=="string")r.detail="El informe anterior está registrado, sin detalle adicional conservado.";
  }
  if(g.activeQuest==="archivos"&&!g.readyReport&&arc.outcome){
   const outcome=arc.outcome,approach=record(outcome)?content?.investigation?.approaches?.[outcome.approach]:null;
   const favors={persuade:[34,-14],steal:[39,-17],threaten:[24,-27]};
   if(approach&&favors[outcome.approach]&&typeof outcome.success==="boolean"){
    const dice=Array.isArray(outcome.dice)?outcome.dice.filter(Number.isFinite):[];
    g.readyReport={id:"archivos",success:outcome.success,praise:favors[outcome.approach][outcome.success?0:1],
     detail:typeof outcome.detail==="string"?outcome.detail:(outcome.success?approach.success:approach.failure),
     dice,net:Number.isFinite(outcome.net)?outcome.net:null,
     skill:approach.skill,attribute:approach.attr,difficulty:Number.isFinite(outcome.difficulty)?outcome.difficulty:null,legacyRestored:true};
   }else{
    // Una decisión antigua ilegible no autoriza adjudicar resultado ni aprecio.
    remember("unresolvedDupontOutcome",arc.outcome);arc.outcome=null;
   }
  }
  if(g.embraced){const learned=Object.values(c.disciplines).reduce((n,v)=>n+(Number.isInteger(v)&&v>=0?v:0),0);if(g.initialDisciplines?.status==="pending"&&learned>=3&&g.disciplineSpent>=3)g.initialDisciplines={status:"complete",clan:c.clan};else if(g.initialDisciplines?.status==="complete"&&learned<3)disciplineDraft(g);}
  return g;
 }
 const powerCost=path=>path.power?(Number.isInteger(path.powerCost)&&path.powerCost>=0?path.powerCost:path.power==="Taumaturgia"?2:1):0;
 function qualifications(g,path){
  if(path.min&&((g.character.skills?.[path.skill]||0)<path.min))return "Requiere "+path.skill+" "+path.min;
  if(path.background&&(g.character.backgrounds?.[path.background]||0)<path.minBackground)return "Requiere "+path.background+" "+path.minBackground;
  if(path.power&&(!g.embraced||g.initialDisciplines?.status==="pending"||(g.character.disciplines?.[path.power]||0)<(path.minPower||1)))return "Requiere "+path.power+" y el Abrazo";
  if(path.power&&g.mechanics?.health===0)return "Estás incapacitado; necesitás recuperarte.";
  if(powerCost(path)>0&&(g.mechanics?.blood||0)<powerCost(path))return "Sangre insuficiente";
  return null;
 }
 function incapacityReason(g){return g?.mechanics?.health===0?"Estás incapacitado. Regresá al refugio o buscá atención antes de investigar.":null;}
 function canAttempt(g,place,path){
  if(incapacityReason(g))return incapacityReason(g);
  init(g);
  const status=g.story.locations[place];
  if(!scenes[place]||!path)return "Escena inexistente";
  if(status?.success)return "Escena resuelta";
  if(status?.night===g.clock.night)return "Ya intentaste resolverla esta noche";
  return qualifications(g,path);
 }
 function resolve(g,place,id,roll){
  init(g);
  const scene=scenes[place],path=scene?.paths.find(p=>p.id===id);
  if(!path||canAttempt(g,place,path))return null;
  const cost=powerCost(path);
  if(cost>0)g.mechanics.blood-=cost;
  const good=!!roll.success;
  g.story.locations[place]={night:g.clock.night,success:good,method:id};
  const xp=good?2:0;
  if(xp){g.story.xp+=xp;g.story.totalXp+=xp;}
  if(good&&path.grant){g.access=g.access||{};g.access[path.grant]=true;}
  const out={success:good,text:good?path.success:path.failure,
   exposure:good?(path.successRisk||0):(path.risk||4),
   faction:good?path.faction:null,trust:good?1:-1,
   injury:!good?(path.injury||0):0,injurySoak:!!path.injurySoak,powerCost:cost,experience:xp,
   moral:good?(path.moral||0):0,terror:!!path.terror,
   path,place};
  g.story.history.unshift({night:g.clock.night,place,method:id,success:good});
  g.story.history=g.story.history.slice(0,24);
  return out;
 }
 // Initial allocation is separate from learned powers until confirmed.
 // Keep the clan catalog tied to the actual game data.
 const clanDisciplines=Object.freeze({
  Brujah:["Celeridad","Potencia","Presencia"],Gangrel:["Animalismo","Fortaleza","Protean"],
  Malkavian:["Auspex","Dementación","Ofuscación"],Nosferatu:["Animalismo","Ofuscación","Potencia"],
  Toreador:["Auspex","Celeridad","Presencia"],Tremere:["Auspex","Dominación","Taumaturgia"],
  Ventrue:["Dominación","Fortaleza","Presencia"]
 });
 const clanPowers=g=>window.VTM_DATA?.clans?.[g?.character?.clan]?.disciplines||clanDisciplines[g?.character?.clan]||[];
 function disciplineDraft(g){
  if(!g?.embraced)return null;
  const names=clanPowers(g),existing=g.character?.disciplines||{};
  if(!names.length)return null;
  const progress=g.initialDisciplines;
  const learned=Object.values(existing).reduce((n,v)=>n+(Number.isInteger(v)&&v>=0?v:0),0);
  if(progress?.status==="complete"&&learned>=3)return null;
  if(progress?.status!=="pending"&&learned>=3)return null;
  if(progress?.status==="pending"&&learned>=3&&g.disciplineSpent>=3){g.initialDisciplines={status:"complete",clan:g.character.clan};return null;}
  if(!progress||progress.status!=="pending"){
   const draft={};let remaining=3;
   for(const name of names){const rank=Math.min(remaining,3,Math.max(0,Math.floor(Number(existing[name])||0)));if(rank)draft[name]=rank;remaining-=rank;}
   g.initialDisciplines={status:"pending",draft,clan:g.character.clan};
  }
  const draft=g.initialDisciplines.draft&&typeof g.initialDisciplines.draft==="object"?g.initialDisciplines.draft:{};
  const clean={};let remaining=3;
  for(const name of names){const rank=Math.min(remaining,3,Math.max(0,Math.floor(Number(draft[name])||0)));if(rank)clean[name]=rank;remaining-=rank;}
  g.initialDisciplines.draft=clean;g.initialDisciplines.clan=g.character.clan;
  return g.initialDisciplines;
 }
 function initialDisciplinesPending(g){
  if(!g?.embraced)return false;
  const learned=Object.values(g.character?.disciplines||{}).reduce((n,v)=>n+(Number.isInteger(v)&&v>=0?v:0),0);
  if(g.initialDisciplines?.status==="complete")return learned<3;
  return g.initialDisciplines?.status==="pending"||learned<3;
 }
 function beginInitialDisciplines(g){
  if(!g?.embraced||g.initialDisciplines?.status==="complete"&&!initialDisciplinesPending(g))return false;
  if(g.initialDisciplines?.status==="pending")return true;
  return !!disciplineDraft(g);
 }
 function editInitialDiscipline(g,name,delta=1){
  const state=disciplineDraft(g),names=clanPowers(g);
  if(!state||!names.includes(name)||![-1,1].includes(delta))return false;
  const draft=state.draft,next=(draft[name]||0)+delta,total=Object.values(draft).reduce((a,b)=>a+b,0);
  if(next<0||next>3||total+delta>3)return false;
  if(next)draft[name]=next;else delete draft[name];return true;
 }
 function resetInitialDisciplines(g){
  const state=disciplineDraft(g);if(!state)return false;state.draft={};return true;
 }
 function commitInitialDisciplines(g){
  const state=disciplineDraft(g);if(!state||Object.values(state.draft).reduce((a,b)=>a+b,0)!==3)return false;
  const names=clanPowers(g),existing=g.character.disciplines||{};
  // Preserve unrelated learned powers present in a legacy save; never
  // manufacture a new out-of-clan acquisition from an initial draft.
  g.character.disciplines={...Object.fromEntries(Object.entries(existing).filter(([name])=>!names.includes(name))),...state.draft};
  g.disciplineSpent=3;g.initialDisciplines={status:"complete",clan:g.character.clan};return true;
 }
 // Valida el total final de creación, incluso tras volver a un paso anterior.
 // Sólo actúa sobre la ficha nueva, no modifica partidas antiguas.
 function creationBounds(draft){
  if(!draft?.free)return ["Faltan los puntos gratuitos."];
  const errors=[];
  for(const [base,purchases,label,min] of [["attr","attrs","Atributo",1],["skills","skills","Habilidad",0],["backgrounds","backgrounds","Trasfondo",0],["virtues","virtues","Virtud",1]]){
   const ranks=draft[base]||{},extra=draft.free[purchases]||{};
   for(const [name,value] of Object.entries(ranks)){
    const n=Number(value),add=Number(extra[name]||0);
    if(!Number.isInteger(n)||!Number.isInteger(add)||n<min||add<0||n+add>5)errors.push(label+" "+name+" (máximo 5)");
   }
   for(const name of Object.keys(extra))if(!(name in ranks)&&Number(extra[name])!==0)errors.push("Compra no válida: "+name);
  }
  const virtue=name=>(Number(draft.virtues?.[name])||0)+(Number(draft.free.virtues?.[name])||0);
  const humanity=virtue("Conciencia")+virtue("Autocontrol")+(Number(draft.free.humanity)||0);
  const will=virtue("Coraje")+(Number(draft.free.will)||0);
  if(!Number.isInteger(draft.free.humanity)||draft.free.humanity<0||humanity>10)errors.push("Humanidad (máximo 10)");
  if(!Number.isInteger(draft.free.will)||draft.free.will<0||will>10)errors.push("Voluntad (máximo 10)");
  return errors;
 }
 function noviceGuidance(g){
  if(!g?.character)return "";
  if(initialDisciplinesPending(g))return "Completá los tres círculos de tu clan antes de usar poderes. Podés editar el borrador antes de confirmarlo.";
  if(g.combat?.active)return "Leé la iniciativa y las heridas. Retirarse es una opción; no todas las escenas requieren combatir.";
  if(g.embraced&&Number(g.mechanics?.blood)<=2){
   const taste=g.character.clan==="Ventrue"?" Respetá tu presa selectiva.":"";
   return "La reserva es escasa: consultá las opciones de caza y su probabilidad antes de usar Vitae."+taste+" Concentrarte con Voluntad puede ayudarte, pero cuesta un punto.";
  }
  if((g.mechanics?.health??7)<=3)return g.embraced?"Las heridas penalizan tus tiradas. En el refugio podés regenerar una herida ordinaria con Vitae; también existen botiquines.":"Las heridas penalizan tus tiradas. Volvé al refugio para descansar o consultá Medicina y suministros.";
  const debts=Array.isArray(g.politics?.debts)?g.politics.debts:[];
  if(g.embraced&&debts.some(d=>d.status==="open"&&(d.overdue||d.dueNight<=g.clock?.night)))return "Hay obligaciones vencidas o por vencer. El libro de favores indica el acreedor y las vías para saldar la deuda antes de descansar.";
  if(g.readyReport)return "Ya tenés algo que informar. Regresá a tu Domitor para presentar el encargo; no hace falta repetir las pruebas.";
  if(!g.hasSpoken&&!g.embraced&&g.scene==="house")return "Acercate al Domitor y usá E, el botón de interactuar o los controles táctiles. Hablar no equivale a aceptar todas sus propuestas.";
  if(!g.embraced&&g.appreciation>=100)return "El Abrazo es una decisión, no una obligación. Tu ficha seguirá siendo útil si preferís continuar como ghoul.";
  if(g.activeQuest)return "Podés consultar el diario, examinar pistas y hablar con otros personajes. Una tirada fallida no equivale a prueba; algunas fuentes se pueden retomar en otra noche.";
  if(g.embraced)return "El reloj, la Mascarada y tus favores cambian al actuar. Consultá los costes antes de usar una Disciplina; ganar una ventaja no prueba una acusación.";
  return "Tu Domitor ofrece encargos, pero explorar y ayudar a otros personajes también tiene consecuencias. Atributo + Habilidad determina tus tiradas.";
 }
 function xpPrice(character,category,name,embraced){
  const obj=category==="Atributo"?character.attr:category==="Habilidad"?character.skills:
   category==="Disciplina"?character.disciplines:category==="Virtud"?character.virtues:null;
  const cur=obj?obj[name]||0:category==="Humanidad"?character.humanity:category==="Voluntad"?character.willpower:0;
  if(cur>= (category==="Humanidad"||category==="Voluntad"?10:5))return null;
  if(category==="Disciplina"){
   if(!embraced)return null;
   const knownNames=new Set(Object.values(clanDisciplines).flat());
   const allowed=(window.VTM_DATA?.clans?.[character.clan]?.disciplines||clanDisciplines[character.clan]||[]).includes(name);
   if(!knownNames.has(name)||(!allowed&&!(Number(character.disciplines?.[name])>0)))return null;
   return cur===0?10:cur*5;
  }
  if(category==="Atributo")return cur*4;
  if(category==="Habilidad")return cur===0?3:cur*2;
  if(category==="Virtud")return cur*2;
  if(category==="Humanidad")return cur*2;
  if(category==="Voluntad")return cur;
  return null;
 }
 // Agenda nocturna opcional: comprometer tiempo y Voluntad para una acción
 // concreta, nunca experiencia ni una ventaja transferible. Caduca al alba.
 function nightMinutesRemaining(g){
  const m=Number(g?.clock?.minutes);if(!Number.isFinite(m))return 0;
  return Math.max(0,(m>=1080?1800:360)-m);
 }
 function nightIntent(g){
  const p=g?.story?.nightIntent;
  return p&&p.night===g?.clock?.night&&typeof p.key==="string"?p:null;
 }
 function nightChoices(g){
  if(!g?.character||!g.clock||!["house","study","quarters"].includes(g.scene)||g.combat?.active||!(g.mechanics?.health>0)||initialDisciplinesPending(g)||!(g.mechanics?.will>=1)||nightIntent(g)||nightMinutesRemaining(g)<30)return[];
  const out=[];
  if(g.activeQuest==="archivos"&&!g.readyReport&&!g.arc?.outcome){
   const src=window.VTM_CONTENT?.investigation?.sources||{};
   for(const id of Array.isArray(g.arc?.clues)?g.arc.clues:[]){const f=g.arc.findings?.[id];if(f?.quality!=="verified"&&f?.night!==g.clock.night&&src[id])
    out.push({key:"source:"+id,label:"Preparar el contraste de "+src[id].name,minutes:25,will:1,description:"Un dado adicional en el próximo intento de esta fuente, sólo esta noche."});}
  }
  if(g.parkerPolitics?.processed){
   const c=window.VTM_PARKER_POLITICS?.closureStatus?.(g);
   if(c&&["john","court"].includes(c.stage)&&g.clock.night>=g.parkerPolitics.closure.dueNight&&!c.attempted)
    out.push({key:"parker:"+c.stage,label:c.stage==="john"?"Preparar la explicación a John":"Preparar la presentación ante la Guardiana",minutes:20,will:1,description:"Un dado adicional en la conversación o presentación prevista. No modifica el dictamen."});
  }
  if(g.conspiracy?.started&&!g.conspiracy.ending){
   const C=window.VTM_CONSPIRACY;
   for(const lead of C?.LEADS||[]){
    if(!g.conspiracy.clues?.[lead.id]?.confirmed||g.conspiracy.credits?.["witness:"+lead.id]||["protected","pressured"].includes(g.conspiracy.witnessDecisions?.[lead.id]?.status)||g.conspiracy.witnessDecisions?.[lead.id]?.night===g.clock.night)continue;
    if(!lead.faction)continue;
    out.push({key:"witness:"+lead.id,label:"Preparar garantías para "+lead.title,minutes:25,will:1,description:"Un dado adicional en la protección ordinaria de esa fuente. No compra su consentimiento."});
   }
  }
  return out;
 }
 function selectNightIntent(g,key){
  const p=nightChoices(g).find(x=>x.key===key);if(!p)return null;
  const s=init(g);g.mechanics.will-=p.will;
  s.nightIntent={night:g.clock.night,key,label:p.label,used:false,minutes:p.minutes,will:p.will};
  s.history.unshift({night:g.clock.night,planning:p.label});
  return p;
 }
 function nightBonus(g,key){const p=nightIntent(g);return p?.key===key&&!p.used?1:0;}
 function consumeNightBonus(g,key){
  const p=nightIntent(g);if(p?.key!==key||p.used)return 0;
  p.used=true;return 1;
 }
 function nightSnapshot(g){
  return {night:g.clock.night,blood:Number(g.mechanics?.blood)||0,will:Number(g.mechanics?.will)||0,health:Number(g.mechanics?.health)||0,exposure:Number(g.exposure)||0,xp:Number(g.story?.xp)||0,
   overdue:(Array.isArray(g.politics?.debts)?g.politics.debts:[]).filter(d=>d.status==="open"&&d.overdue).length,
   unused:nightIntent(g)&&!nightIntent(g).used?nightIntent(g).label:null};
 }
 function nightTransition(g,before){
  if(!before||g.clock.night<=before.night)return null;
  const after=nightSnapshot(g),fields=[["blood","Vitae"],["will","Voluntad"],["health","Salud"],["exposure","Exposición"],["xp","PX"]],changes=[];
  for(const [k,label] of fields)if((k!=="blood"||g.embraced)&&before[k]!==after[k])changes.push(label+" "+before[k]+"→"+after[k]);
  if(after.overdue>before.overdue)changes.push("Nuevas obligaciones vencidas: "+(after.overdue-before.overdue));
  if(before.unused)changes.push("Tu preparación caducó sin utilizarse: "+before.unused);
  const message="Noche "+g.clock.night+" · "+(changes.length?changes.join(" · "):"sin cambios nuevos en las reservas registradas.");
  const s=init(g);s.nightReport={night:g.clock.night,message};return message;
 }
 // Formato común de decisiones RPG: indica costes reales antes de tirar,
 // distingue probabilidad inicial de éxito final cuando existe resistencia y
 // conserva la razón concreta de bloqueo. No realiza tiradas ni gasta nada.
 function decisionLabel(spec){
  const d=spec||{},parts=[String(d.label||"Acción")];
  if(d.attr&&d.skill)parts.push(d.attr+" + "+d.skill+(Number.isFinite(d.difficulty)?" (dif. "+d.difficulty+")":""));
  if(d.forecast&&Number.isFinite(d.forecast.dice)&&Number.isFinite(d.forecast.chance))parts.push(d.forecast.dice+" dados · "+d.forecast.chance+"%"+(d.resisted?" inicial":" éxito"));
  else if(typeof d.forecast==="string"&&d.forecast)parts.push(d.forecast);
  if(d.resisted)parts.push("resistencia del objetivo");
  if(d.passive)parts.push("pasiva · sin activación");
  else{
   if(Number.isFinite(d.minutes))parts.push(d.minutes+" min");
   if(Number.isFinite(d.blood)&&d.blood>0)parts.push(d.blood+" Vitae");
   if(Number.isFinite(d.will)&&d.will>0)parts.push(d.will+" Voluntad");
   if(Number.isFinite(d.gainMax))parts.push("Vitae +1–"+d.gainMax+" si resulta");
  }
  if(Number.isFinite(d.successRisk)&&Number.isFinite(d.failureRisk)){
   const signed=n=>n>0?"+"+n:String(n);
   parts.push("exposición base "+signed(d.successRisk)+"/"+signed(d.failureRisk));
  }
  if(d.moral)parts.push("Conciencia");
  if(d.note)parts.push(d.note);
  if(d.blocked)parts.push("No disponible: "+d.blocked);
  return parts.join(" · ");
 }
 function decisionOutcome(result){
  const r=result||{},parts=[];
  if(typeof r.success==="boolean")parts.push(r.success?"Resultado: éxito":"Resultado: fallo");
  if(Number.isFinite(r.minutes))parts.push("Tiempo "+r.minutes+" min");
  if(Number.isFinite(r.cost)&&r.cost>0)parts.push("Vitae gastada "+r.cost);
  if(Number.isFinite(r.willSpent)&&r.willSpent>0)parts.push("Voluntad gastada "+r.willSpent);
  if(Number.isFinite(r.exposure)&&r.exposure!==0)parts.push("Exposición base "+(r.exposure>0?"+":"")+r.exposure);
  return parts.join(" · ");
 }
 // Recorrido de lectura: los objetos sólo orientan, jamás sustituyen la prueba.
 function archiveWalk(g){
  const p=g?.story?.archiveWalk;
  return p&&typeof p==="object"&&!Array.isArray(p)?p:null;
 }
 function archiveObservation(g,role){
  if(!g?.character||g.combat?.active)return null;
  const atShop=g.scene==="sidevenue"&&g.sidevenue==="hemeroteca-libreria"&&role==="shelf"&&window.VTM_SHOPS?.nearest?.(g)?.type==="shelf";
  const atVenue=g.scene==="venue"&&g.venue==="hemeroteca"&&role==="display"&&window.VTM_NPCS?.nearby?.(g)?.role==="display";
  if(!atShop&&!atVenue)return null;
  const s=init(g),p=archiveWalk(g)|| (s.archiveWalk={shelf:false,display:false,used:false});
  const key=atShop?"shelf":"display";if(p[key])return null;p[key]=true;p[key+"Night"]=g.clock.night;
  if(p.shelf&&p.display)return {minutes:4,text:"Las referencias de los estantes y el mueble de consulta sugieren que vale la pena comparar las ediciones. Cuando investigues ese asunto, acercate a la mesa de trabajo de la Hemeroteca. Todavía no hay una prueba."};
  return {minutes:4,text:atShop?"La librería conserva ejemplares de distintas ediciones. Podés comparar su contexto con el mueble de consulta de la Hemeroteca, sin retirar nada.":"El material de consulta reúne ediciones de fechas distintas. Una visita a la librería del barrio puede ayudarte a orientar el cotejo. No hay una contradicción demostrada aún."};
 }
 function archiveWalkReady(g){
  const p=archiveWalk(g);
  return !!(p?.shelf&&p.display&&!p.used&&g.conspiracy?.started&&!g.conspiracy.ending&&g.conspiracy.chapter>=1&&!g.conspiracy.clues?.prensa?.confirmed&&g.scene==="venue"&&g.venue==="hemeroteca"&&window.VTM_NPCS?.nearby?.(g)?.role==="workfield"&&!g.combat?.active&&g.mechanics?.health!==0&&!initialDisciplinesPending(g));
 }
 function markArchiveWalk(g){
  if(!archiveWalkReady(g))return false;
  const p=archiveWalk(g);p.used=true;p.usedNight=g.clock.night;return true;
 }
 function archiveGuidance(g){
  const p=archiveWalk(g);if(!p||p.used||g.conspiracy?.ending||g.conspiracy?.clues?.prensa?.confirmed)return "";
  if(p.shelf&&p.display)return "Observaciones de las ediciones reunidas. Buscá la mesa de trabajo de la Hemeroteca cuando el asunto de la prensa esté abierto.";
  return p.shelf?"Observación de la librería registrada; falta el mueble de consulta de la Hemeroteca.":"Observación de la Hemeroteca registrada; falta la estantería de la librería.";
 }
 // Orientación física opcional del primer caso. Sólo los puntos públicos
 // existentes del barrio y un cruce por su salida real pueden abrir la vía.
 function spatialDiscovery(g){
  const v=g?.story?.spatialDiscovery;
  return v&&typeof v==="object"&&!Array.isArray(v)&&["streets","crossing","archive","ready","used"].includes(v.stage)?v:null;
 }
 function spatialNote(g,district,id){
  if(g?.scene!=="district"||g.district!==district||g.activeQuest!=="archivos"||g.readyReport||g.arc?.outcome||g.combat?.active)return null;
  const near=window.VTM_DISTRICTS?.nearby?.(g);if(near?.type!=="note"||near.detail?.id!==id)return null;
  const s=init(g);let p=spatialDiscovery(g);
  if(district==="hemeroteca"&&["prensa","biblioteca"].includes(id)){
   if(!p)p=s.spatialDiscovery={stage:"streets",seen:{},startedNight:g.clock.night};
   if(p.stage!=="streets")return null;
   p.seen=p.seen||{};if(p.seen[id])return null;p.seen[id]=true;
   if(p.seen.prensa&&p.seen.biblioteca){p.stage="crossing";return "Las dos observaciones públicas orientan tu búsqueda. El Archivo Policial queda al sur: seguí la salida real del barrio y observá su fachada.";}
   return "La observación aporta contexto, no una prueba. Podés recorrer el otro rincón del barrio antes de visitar el Archivo Policial.";
  }
  if(district==="policia"&&id==="expedientes"&&p?.stage==="archive"){
   p.stage="ready";p.readyNight=g.clock.night;
   return "Reconociste el entorno del archivo desde la calle. Podrás usar esta orientación para solicitar un contraste del registro cuando entres; no has obtenido todavía una prueba.";
  }
  return null;
 }
 function spatialCrossing(g,from,target,dir){
  const p=spatialDiscovery(g);if(!p||p.stage!=="crossing"||g.scene!=="district"||g.district!==from||from!=="hemeroteca"||target!=="policia"||dir!=="south"||window.VTM_DISTRICTS?.neighbour?.(from,dir)!==target||g.activeQuest!=="archivos"||g.readyReport||g.arc?.outcome)return false;
  const near=window.VTM_DISTRICTS?.nearby?.(g);if(near?.type!=="neighbour"||near.dir!==dir||near.target!==target)return false;
  p.stage="archive";p.crossedNight=g.clock.night;return true;
 }
 function spatialGuidance(g){
  const p=spatialDiscovery(g);if(!p||g.activeQuest!=="archivos"||g.arc?.outcome||g.readyReport)return "";
  return p.stage==="streets"?"Orientación opcional: observá prensa y biblioteca del barrio de Hemeroteca.":p.stage==="crossing"?"Orientación opcional: cruzá a pie hacia el sur, al Archivo Policial.":p.stage==="archive"?"Orientación opcional: observá las ventanas del archivo desde la calle.":p.stage==="ready"?"Orientación del archivo lista. En el edificio se habilita un enfoque por Percepción + Investigación.":"Orientación del archivo utilizada; el resultado está en el expediente.";
 }
 // El primer expediente distingue reunir de contrastar. No crea nuevas
 // fuentes ni recompensa reintentos. Los horarios se consultan, no se alteran.
 function earlySourceReason(g,id){
  if(incapacityReason(g))return incapacityReason(g);
  const src=window.VTM_CONTENT?.investigation?.sources?.[id],a=g?.arc;
  if(!src||!a||g.activeQuest!=="archivos"||g.readyReport||a.outcome)return "No hay una investigación inicial activa.";
  if(g.scene!=="venue"||g.venue!==id||g.combat?.active)return "Entrá al lugar indicado.";
  const f=a.findings?.[id];
  if(f?.quality==="verified")return "La fuente ya está contrastada.";
  if(f?.night===g.clock.night&&a.clues?.includes(id))return "Ya consultaste esta fuente esta noche.";
  return null;
 }
 // La lectura de objetivos permanece independiente de la posición.
 // N.nearby ya selecciona geometría métrica por recinto o su fallback legacy;
 // si existe una planta nueva incompleta, no habilitar un ancla antigua oculta.
 function earlyAnchorReason(g,id,role){
  if(g?.scene!=="venue"||g.venue!==id)return "Entrá en "+(window.VTM_DATA?.locations?.find(l=>l.id===id)?.name||"el lugar indicado")+".";
  if(incapacityReason(g))return incapacityReason(g);
  if(g.combat?.active||initialDisciplinesPending(g))return "Primero resolvé tus acciones pendientes.";
  if(!Number.isFinite(g.x)||!Number.isFinite(g.y)||window.VTM_NPCS?.nearby?.(g)?.role!==role)
   return role==="npc"?"Acercate a Pierre Dupont en la Hemeroteca (E · Hablar). El horario y las pistas se pueden consultar desde el Diario.":"Acercate al punto de investigación de este recinto (E · Examinar archivos / Investigar el encargo).";
  return null;
 }
 function earlySourceActionReason(g,id){return earlySourceReason(g,id)||earlyAnchorReason(g,id,"workfield");}
 function dupontConversationReason(g){
  if(g?.activeQuest!=="archivos"||g.readyReport||g.arc?.outcome)return "La confrontación no está pendiente.";
  if((g.arc?.clues?.length||0)<2)return "Reuní al menos dos referencias antes de conversar con Dupont.";
  return earlyAnchorReason(g,"hemeroteca","npc");
 }
 function earlySourcePaths(g,id){
  if(earlySourceReason(g,id))return[];
  const src=window.VTM_CONTENT.investigation.sources[id],recheck=g.arc.clues.includes(id);
  const options=[{id:"direct",label:recheck?"Volver a contrastar la referencia":"Examinar la fuente",attr:src.attr,skill:src.skill,difficulty:src.difficulty,minutes:recheck?15:12}];
  if(id==="policia"&&spatialDiscovery(g)?.stage==="ready")options.push({id:"spatial",label:"Consultar el registro usando la orientación del barrio",attr:"Percepción",skill:"Investigación",difficulty:6,minutes:recheck?15:12});
  if((g.character.backgrounds?.Contactos||0)>=2)options.push({id:"contacts",label:"Consultar tus Contactos",attr:"Carisma",skill:"Callejeo",difficulty:6,minutes:recheck?20:15});
  return options;
 }
 function recordEarlySource(g,id,method,roll){
  if(!earlySourcePaths(g,id).some(o=>o.id===method)||typeof roll?.success!=="boolean")return null;
  const a=g.arc,src=window.VTM_CONTENT.investigation.sources[id],first=!a.clues.includes(id),option=earlySourcePaths(g,id).find(o=>o.id===method);
  a.findings=a.findings&&typeof a.findings==="object"&&!Array.isArray(a.findings)?a.findings:{};
  a.findings[id]={quality:roll.success?"verified":a.findings[id]?.quality==="legacy"?"legacy":"partial",method,night:g.clock.night};
  if(first)a.clues.push(id);
  if(method==="spatial"){const p=spatialDiscovery(g);p.stage="used";p.usedNight=g.clock.night;}
  return {first,verified:roll.success,minutes:option.minutes,risk:roll.success?0:9,description:roll.success?src.success:src.failure};
 }
 function earlyObjectives(g){
  if(!g||g.questIndex>0||g.arc?.outcome)return null;
  if(!g.hasSpoken)return {primary:"Hablá con tu Domitor en la residencia.",optional:"Podés examinar el despacho o tus habitaciones antes de aceptar encargos."};
  if(g.readyReport)return {primary:"Regresá con tu Domitor; informá el resultado, favorable o no.",optional:"Descansá en el refugio si necesitás recuperar tiempo o Salud."};
  if(g.activeQuest!=="archivos")return {primary:"Pedí el primer encargo cuando estés listo.",optional:"Podés conocer París sin aceptar todavía."};
  const a=g.arc||{},clues=a.clues||[],src=window.VTM_CONTENT?.investigation?.sources||{},verified=clues.filter(id=>a.findings?.[id]?.quality==="verified").length;
  const pending=Object.entries(src).filter(([id])=>!clues.includes(id)).map(([id,q])=>({id,label:q.name,pool:(g.character.attr?.[q.attr]||1)+(g.character.skills?.[q.skill]||0)})).sort((x,y)=>y.pool-x.pool);
  const recheck=clues.filter(id=>a.findings?.[id]?.quality!=="verified"&&a.findings?.[id]?.night!==g.clock.night);
  const plan=window.VTM_ARCS?.waitPlan?.("dupont",g.clock);
  const availability=plan&&!plan.present?" Dupont no atiende ahora; estará en la hemeroteca noche "+plan.night+" a las "+String(Math.floor(plan.target/60)).padStart(2,"0")+":00.":"";
  return {primary:clues.length<2?"Reuní "+(2-clues.length)+" fuente(s) más del expediente.":"Conversá con Pierre Dupont en la hemeroteca."+availability,
   optional:verified>=2?"Dos fuentes contrastadas: la negociación está mejor respaldada. Podés reunir la tercera si querés.":recheck.length?"Podés contrastar una referencia pendiente sin duplicar pistas: "+recheck.map(id=>src[id]?.name||id).join(", ")+".":pending.length?"Según tus rasgos base, "+pending[0].label+" tiene "+pending[0].pool+" dados antes de modificadores. Una pista parcial es útil, pero no equivale a evidencia contrastada.":"Podés volver otra noche para contrastar referencias parciales.",
   verified,total:clues.length,available:pending,recheck,canDupont:clues.length>=2&&(!plan||plan.present)};
 }
 // Un vínculo personal con el Domitor después del Abrazo, separado de los
 // favores políticos formales. Escenas originales del juego; no atribuyen
 // designios nuevos a los personajes ni cambian acontecimientos de campaña.
 const MENTOR_GROUPS={
  Brujah:{group:"solidarity",theme:"La responsabilidad ante tu clan",question:"¿Qué vale más cuando otros te miran: defender a los tuyos o sostener una versión que pueda comprobarse?",service:"Acompañar una conversación responsable con los tuyos",attr:"Carisma",skill:"Empatía",reference:"brujahContact"},
  Gangrel:{group:"solidarity",theme:"La responsabilidad en solitario",question:"¿Cómo conservás tu libertad sin convertir los efectos de tus decisiones en problema de otros?",service:"Revisar las consecuencias de tu propia actuación",attr:"Percepción",skill:"Supervivencia"},
  Nosferatu:{group:"solidarity",theme:"La confianza en la red",question:"¿Qué estás dispuesto a deber a quienes te ayudaron sin exigir que revelen sus secretos?",service:"Ordenar las referencias de tus contactos",attr:"Inteligencia",skill:"Investigación",reference:"tunnelContact"},
  Toreador:{group:"court",theme:"El lugar que ocupás en la corte",question:"¿Cómo defenderás tu criterio sin olvidar la responsabilidad de quien te presentó?",service:"Repasar el protocolo de presentación",attr:"Carisma",skill:"Etiqueta",reference:"courtProtocol"},
  Ventrue:{group:"court",theme:"Autoridad y responsabilidad",question:"¿Aceptarás responder por tus propios errores, aun cuando cuestionar una orden sea incómodo?",service:"Preparar una explicación conforme al protocolo",attr:"Manipulación",skill:"Política",reference:"sheriffWarning"},
  Tremere:{group:"knowledge",theme:"Disciplina ante el conocimiento",question:"¿Podés distinguir lo que sabés de lo que sólo deseás demostrar?",service:"Contrastar las anotaciones sin alterar su contenido",attr:"Inteligencia",skill:"Ocultismo",reference:"tremereReference"},
  Malkavian:{group:"knowledge",theme:"Percepción y certeza",question:"¿Cómo distinguirás una impresión profunda de un hecho que otros también puedan comprobar?",service:"Ordenar lo observado y lo imaginado",attr:"Percepción",skill:"Investigación"}
 };
 function mentorBond(g){
  return g?.story?.mentorBond&&typeof g.story.mentorBond==="object"&&!Array.isArray(g.story.mentorBond)?g.story.mentorBond:null;
 }
 function mentorStatus(g){
  const config=MENTOR_GROUPS[g?.character?.clan];if(!config||!g?.embraced||initialDisciplinesPending(g))return null;
  const b=mentorBond(g),night=g.clock?.night||1;
  if(b&&b.clan!==g.character.clan)return null;
  const available=g.scene==="house"&&g.hasSpoken&&!g.combat?.active&&g.mechanics?.health!==0;
  const stage=b?.stage||"first";
  return {stage,config,trust:b?.trust||0,commitment:b?.commitment||null,
   choice:b?.choice||null,due:b?.dueNight||null,
   available:!!(available&&stage!=="done"&&(stage==="first"||night>=b.dueNight)&&b?.attemptNight!==night)};
 }
 function mentorContext(g){
  const report=g.story?.lastMentorReport,known=g.arc?.outcome,pressure=window.VTM_CITY_CONSEQUENCES?.repressionStatus?.(g,"paris");
  const notes=[];
  if(report?.choice==="honest")notes.push("Tu último informe al Domitor fue honesto"+(report.success?" y favorable.":"; reconociste las dificultades."));
  if(report?.choice==="conceal")notes.push("En el último informe elegiste disimular las dificultades. El mentor no conoce por ello hechos que no le hayas contado.");
  if(known)notes.push("Ya tomaste una decisión sobre el caso Dupont. No estás obligado a revelar sus detalles otra vez.");
  if(pressure?.stage==="pressure"||Number(g.exposure)>=60)notes.push("La presión pública acumulada obliga a hablar de responsabilidad, no de identidades sin confirmar.");
  return notes.join("\n");
 }
 function recordMentorReport(g,choice,success){
  if(!["honest","conceal"].includes(choice))return;
  const s=init(g);s.lastMentorReport={choice,success:!!success,night:g.clock.night};
 }
 function mentorFirst(g,choice){
  const status=mentorStatus(g);if(!status?.available||status.stage!=="first"||!["responsibility","independence"].includes(choice))return null;
  const s=init(g),n=g.clock.night;
  const commit=choice==="responsibility";
  const b=s.mentorBond={clan:g.character.clan,stage:"second",startedNight:n,dueNight:n+1,choice,commitment:commit?"pending":null,trust:commit?1:0,attemptNight:n};
  // No se crea una deuda formal de favor sin consentimiento. La obligación
  // personal existe sólo si el jugador la acepta y no vence automáticamente.
  const message=commit?"«Volvé cuando hayas tenido tiempo de pensar en lo que me prometés». Tu Domitor acepta tu palabra. Podés regresar desde la próxima noche; no contrajiste un favor de la Corte.":
   "«Entonces que sean tus actos los que hablen». Tu Domitor acepta que conserves tu independencia. Podés retomar la conversación otra noche, si así lo decidís.";
  s.history.unshift({night:n,mentor:message});
  return {stage:b.stage,message,minutes:12};
 }
 function mentorSecondOptions(g){
  const status=mentorStatus(g);if(!status?.available||status.stage!=="second")return[];
  const options=[{id:"review",label:status.config.service,attr:status.config.attr,skill:status.config.skill,difficulty:6,minutes:25,will:0}];
  if((Number(g.mechanics?.will)||0)>=1)options.push({id:"focus",label:"Asumir el deber con determinación · 1 Voluntad",attr:status.config.attr,skill:status.config.skill,difficulty:6,minutes:25,will:1,bonus:1});
  options.push({id:"decline",label:status.commitment==="pending"?"Renunciar a la obligación personal":"Cerrar la conversación, conservar tu independencia",minutes:5,will:0});
  return options;
 }
 function mentorSecond(g,choice,roll){
  const option=mentorSecondOptions(g).find(x=>x.id===choice),status=mentorStatus(g);
  if(!option||!status?.available||(choice!=="decline"&&typeof roll?.success!=="boolean"))return null;
  const b=mentorBond(g),s=init(g),n=g.clock.night;b.attemptNight=n;
  if(option.will)g.mechanics.will-=option.will;
  let message,reference=null;
  if(choice==="decline"){
   b.stage="done";b.outcome="independent";b.trust=b.commitment==="pending"?0:b.trust;b.commitment=b.commitment==="pending"?"released":null;
   message="«Entonces dejémoslo aquí». Tu Domitor acepta cerrar la conversación. Conservás tus vínculos y no le debés un nuevo favor.";
  }else if(roll.success){
   b.stage="done";b.outcome="trusted";b.trust=Math.min(2,b.trust+1);if(b.commitment==="pending")b.commitment="fulfilled";
   // Sólo referencias ya estructuradas y vinculadas a los mentores conocidos.
   if(status.config.reference&&!g.access?.[status.config.reference]){g.access=g.access||{};g.access[status.config.reference]=true;reference=status.config.reference;}
   b.guidance=true;
   const words=status.config.group==="court"?"La autoridad exige responsabilidad, no obediencia ciega.":status.config.group==="knowledge"?"Saber qué ignorás es parte de la disciplina.":"Quien responde por sus actos no se esconde detrás de su clan.";
   message="Tu Domitor sostiene tu mirada. «"+words+"»\n\nLa confianza entre ambos se fortalece. No asumiste otro compromiso.";
  }else{
   b.trust=Math.max(-1,b.trust-1);
   message="Tu Domitor guarda silencio antes de responder. «Aún no me has convencido». Podés volver otra noche o dar por terminado el compromiso. Conservás lo que ya habías ganado.";
  }
  if(b.stage==="done")b.finishedNight=n;
  s.history.unshift({night:n,mentor:message});
  return {message,reference,trust:b.trust,outcome:b.outcome||null,minutes:option.minutes,success:choice==="decline"?null:roll.success};
 }
 function mentorGuidance(g){
  const status=mentorStatus(g),b=mentorBond(g);if(!status||!b)return "";
  return b.stage==="done"?"Vínculo con el Domitor: "+(b.outcome==="trusted"?"confianza "+b.trust:"independencia acordada")+".":b.stage==="second"?"Vínculo con el Domitor: "+(b.commitment==="pending"?"obligación personal pendiente":"conversación pendiente")+" · desde noche "+b.dueNight+".":"";
 }
 // Desarrollo de Disciplinas: una sesión supervisada/privada y consolidación
 // posterior. Los PX se comprometen una sola vez; el círculo no existe hasta
 // concluir. Las partidas antiguas mantienen todos sus círculos y PX.
 function trainingPlan(g){
  const t=g?.story?.disciplineTraining;
  if(!t||t.status!=="pending"||!Number.isInteger(t.cost)||t.cost<1||!Number.isInteger(t.from)||t.from<0||t.from>=5||
   !Number.isInteger(t.startedNight)||!Number.isInteger(t.dueNight)||t.dueNight!==t.startedNight+1||
   !["domitor","practice"].includes(t.route)||typeof t.name!=="string"||typeof t.clan!=="string")return null;
  const expected=xpPrice({clan:t.clan,disciplines:{[t.name]:t.from}},"Disciplina",t.name,true);
  return expected===t.cost?t:null;
 }
 // El mismo alcance físico que la conversación del Domitor en el salón.
 function domitorNearby(g){
  return g?.scene==="house"&&Number.isFinite(g.x)&&Number.isFinite(g.y)&&Math.hypot(g.x-240,g.y-98)<62;
 }
 function disciplineTrainingReason(g,name){
  if(!g?.embraced)return "El ghoul aún no aprende Disciplinas.";
  if(initialDisciplinesPending(g))return "Completá los tres círculos iniciales.";
  if(g.combat?.active||!(g.mechanics?.health>0))return "Necesitás estar a salvo y en condiciones de practicar.";
  if(trainingPlan(g))return "Ya hay una Disciplina en aprendizaje.";
  if(g.story?.lastDisciplineTrainingNight===g.clock?.night)return "Ya empezaste una sesión de Disciplina esta noche.";
  const price=xpPrice(g.character,"Disciplina",name,true);
  if(!price)return "Disciplina no disponible o rango máximo.";
  if((Number(g.story?.xp)||0)<price)return "No tenés suficientes PX.";
  if((Number(g.mechanics?.blood)||0)<1)return "Necesitás 1 Vitae para la sesión.";
  const own=clanPowers(g).includes(name);
  if(own&&(g.scene!=="house"||!g.hasSpoken))return "Regresá a la residencia y hablá con tu Domitor.";
  if(own&&!domitorNearby(g))return "Acercate al Domitor para iniciar la sesión supervisada.";
  if(!own&&!(["house","study","quarters"].includes(g.scene)))return "La práctica de una Disciplina ya conocida requiere el refugio.";
  return null;
 }
 function startDisciplineTraining(g,name){
  if(disciplineTrainingReason(g,name))return null;
  const c=g.character,s=init(g),from=Number(c.disciplines?.[name])||0,cost=xpPrice(c,"Disciplina",name,true);
  s.xp-=cost;g.mechanics.blood--;s.lastDisciplineTrainingNight=g.clock.night;
  s.disciplineTraining={status:"pending",name,clan:c.clan,from,cost,route:clanPowers(g).includes(name)?"domitor":"practice",startedNight:g.clock.night,dueNight:g.clock.night+1};
  s.history.unshift({night:g.clock.night,training:"Sesión de "+name+" (en aprendizaje)",price:cost});
  const b=mentorBond(g),guidance=s.disciplineTraining.route==="domitor"&&b?.guidance===true;
  if(guidance)b.guidance=false;
  return {...s.disciplineTraining,minutes:guidance?20:25,guidance};
 }
 function finishTrainingReason(g){
  const t=trainingPlan(g);if(!t)return "No hay aprendizaje pendiente.";
  if(!g.embraced||initialDisciplinesPending(g)||g.combat?.active||!(g.mechanics?.health>0))return "Primero recuperate y completá tus dones iniciales.";
  if(g.clock.night<t.dueNight)return "La práctica se consolida desde la noche "+t.dueNight+".";
  if(!["house","study","quarters"].includes(g.scene))return "Regresá al refugio para consolidar el aprendizaje.";
  if(g.character.clan!==t.clan||(Number(g.character.disciplines?.[t.name])||0)!==t.from)return "El aprendizaje no coincide con tu ficha actual. Podés anularlo.";
  return null;
 }
 function finishDisciplineTraining(g){
  if(finishTrainingReason(g))return null;
  const t=trainingPlan(g),s=init(g);g.character.disciplines[t.name]=t.from+1;
  s.disciplineTraining={...t,status:"done",finishedNight:g.clock.night};
  s.history.unshift({night:g.clock.night,training:"Disciplina "+t.name+" (consolidada)",price:0});
  return {name:t.name,value:t.from+1,remaining:s.xp,minutes:15};
 }
 function cancelDisciplineTraining(g){
  const t=trainingPlan(g);if(!t||g.combat?.active)return null;
  const s=init(g);s.xp+=t.cost;
  s.disciplineTraining={...t,status:"cancelled",cancelledNight:g.clock.night};
  s.history.unshift({night:g.clock.night,training:"Aprendizaje cancelado de "+t.name,price:-t.cost});
  return {name:t.name,refund:t.cost,remaining:s.xp};
 }
 function developmentGuidance(g){
  const p=trainingPlan(g);return p?"Aprendizaje: "+p.name+" "+p.from+"→"+(p.from+1)+" · "+p.cost+" PX comprometidos · "+(g.clock.night>=p.dueNight?"volvé al refugio para consolidar.":"disponible desde noche "+p.dueNight+"."):"";
 }
 function improve(g,category,name){
  const s=init(g),c=g.character,price=xpPrice(c,category,name,g.embraced);
  const target={Atributo:c.attr,Habilidad:c.skills,Virtud:c.virtues,Disciplina:c.disciplines}[category];
  if(g.initialDisciplines?.status==="pending"||(category==="Disciplina"&&trainingPlan(g)))return null;
  if(price===null||!price||s.xp<price)return null;
  if(target){
   if(!(name in target) && category!=="Disciplina")return null;
   target[name]=(target[name]||0)+1;
   if(category==="Virtud"){
    if(name==="Coraje")c.willpower=Math.max(c.willpower,c.virtues.Coraje);
    if(name==="Conciencia"||name==="Autocontrol")c.humanity=Math.min(10,c.humanity+1);
   }
  }else if(category==="Humanidad")c.humanity++;
  else if(category==="Voluntad")c.willpower++;
  else return null;
  s.xp-=price;
  s.history.unshift({night:g.clock.night,training:category+" "+name,price});
  return {cost:price,remaining:s.xp,value:target?target[name]:category==="Humanidad"?c.humanity:c.willpower};
 }
 function virtueRoll(g,name,difficulty=6,rng=Math.random){
  const count=clamp(g.character.virtues?.[name]||1,1,5);
  const dice=Array.from({length:count},()=>Math.floor(rng()*10)+1);
  const hits=dice.filter(x=>x>=difficulty).length,ones=dice.filter(x=>x===1).length;
  return {dice,net:Math.max(0,hits-ones),success:hits>ones,trait:name,difficulty};
 }
 function moralTest(g,severity=1,rng=Math.random){
  init(g);
  const roll=virtueRoll(g,"Conciencia",Math.min(9,6+severity),rng);
  if(!roll.success)g.character.humanity=clamp(g.character.humanity-1,0,10);
  return {roll,degeneration:!roll.success,humanity:g.character.humanity};
 }
 function frenzyTest(g,rng=Math.random){
  if(!g.embraced||(g.mechanics?.blood||0)>2)return null;
  const roll=virtueRoll(g,"Autocontrol",7,rng);
  if(!roll.success){
   g.story.frenzyNight=g.clock.night;
   g.mechanics.will=Math.max(0,g.mechanics.will-1);
  }
  return {roll,frenzy:!roll.success};
 }
 function fearTest(g,rng=Math.random){
  const roll=virtueRoll(g,"Coraje",6,rng);
  if(!roll.success)g.mechanics.will=Math.max(0,g.mechanics.will-1);
  return {roll,afraid:!roll.success};
 }
 function faunaView(g,options){return window.VTM_FAUNA?.view(g,options)||{state:"hidden",progress:0};}
 return {faunaView,scenes,init,migrateProgress,qualifications,incapacityReason,canAttempt,resolve,powerCost,creationBounds,noviceGuidance,xpPrice,improve,trainingPlan,domitorNearby,disciplineTrainingReason,startDisciplineTraining,finishTrainingReason,finishDisciplineTraining,cancelDisciplineTraining,developmentGuidance,nightMinutesRemaining,nightIntent,nightChoices,selectNightIntent,nightBonus,consumeNightBonus,nightSnapshot,nightTransition,decisionLabel,decisionOutcome,archiveWalk,archiveObservation,archiveWalkReady,markArchiveWalk,archiveGuidance,spatialDiscovery,spatialNote,spatialCrossing,spatialGuidance,earlySourceReason,earlyAnchorReason,earlySourceActionReason,dupontConversationReason,earlySourcePaths,recordEarlySource,earlyObjectives,mentorStatus,mentorContext,recordMentorReport,mentorFirst,mentorSecondOptions,mentorSecond,mentorGuidance,virtueRoll,moralTest,frenzyTest,fearTest,clanPowers,disciplineDraft,initialDisciplinesPending,beginInitialDisciplines,editInitialDiscipline,resetInitialDisciplines,commitInitialDisciplines};
})();