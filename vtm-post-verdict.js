"use strict";
/* Crónicas de París — capítulos posteriores al veredicto.
 * Registro declarativo, sin conocimiento de identidades ocultas ni cambios a casos anteriores.
 * Contiene Caso05 y Caso07; el mismo contrato admite futuros capítulos.
 */
window.VTM_POST_VERDICT=(()=>{
 const own=(o,k)=>Object.prototype.hasOwnProperty.call(o||{},k),record=x=>!!x&&typeof x==="object"&&!Array.isArray(x);
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const ENDINGS=["council","shadows","rupture","silence"];
 const chapters=Object.freeze({
  revolution:{
   id:"revolution",title:"Las cenizas de la Revolución",objective:"Contrastá dos fuentes distintas: Bastilla, Hemeroteca, St. July. La tercera es opcional.",intro:"En Bastilla circulan versiones distintas de un comunicado. Lucien puede ayudarte a delimitar qué palabras reconoce; todavía no sabés quién las hizo circular.",
   neutral:"Un comunicado público admite distintas interpretaciones. Podés contrastarlo sin abrir ningún expediente anterior.",
   contexts:{council:"Lucien: «Lo que se debate en una mesa no debería dictar lo que decimos en la calle».",shadows:"Isabelle: «Hay preguntas que se pueden formular sin entregar a quienes las plantean».",rupture:"Lucien: «Las palabras pueden volver a abrir una herida. No demos otra razón para que alguien se aproveche».",silence:"Dupont: «Hablemos de este papel. Lo que no querés publicar no me pertenece»."},
   sources:{
    quotationConsent:{place:"bastilla",label:"Alcance de la declaración · Bastilla",voice:"Lucien: «No me interesa quién grita más fuerte. Me interesa que nadie pueda ponerle mi voz a otras palabras».",methods:{
     listen:{role:"npc",npc:"lucien",label:"Escuchar y delimitar qué puede citarse",attr:"Carisma",skill:"Empatía",difficulty:6,minutes:20,scope:"consented",success:"«Eso sí podés decir que lo dije. Lo demás preguntáselo a otro». Lucien consiente citar únicamente el alcance de su declaración.",failure:"«No me convenciste. No te voy a prestar mi nombre todavía»."},
     public:{role:"npc",npc:"lucien",label:"Contrastar sólo lo que está a la vista",attr:"Inteligencia",skill:"Política",difficulty:6,minutes:20,scope:"public",success:"«Limitate a lo que podés comprobar». Delimitaste el asunto público sin atribuirle respaldo personal.",failure:"No hay acuerdo sobre qué afirmaciones son públicas. Conservás el derecho a consultar otras fuentes."}
    }},
    communiqueScope:{place:"hemeroteca",label:"Versiones del comunicado · Hemeroteca",voice:"Dos versiones del comunicado tratan el mismo asunto. Todavía no sabés quién las hizo circular ni por qué difieren.",methods:{
     compare:{role:"workfield",label:"Comparar los dos textos públicos",attr:"Inteligencia",skill:"Investigación",difficulty:6,minutes:20,scope:"document",success:"Los textos coinciden en el asunto, pero no en el alcance de la declaración. La diferencia no demuestra autoría.",failure:"Sin un cotejo más firme no conviene atribuir la diferencia a una modificación deliberada."},
     chaos:{role:"workfield",label:"Los Ojos del Caos · reconocer patrones en las versiones",attr:"Percepción",skill:"Investigación",difficulty:6,minutes:20,scope:"document",powerRef:{discipline:"Dementación",rank:3,cost:1},voice:"Las relaciones aparentes entre los textos orientan un cotejo material. La percepción no puede atribuir quién los difundió.",success:"Los patrones te permiten localizar una diferencia de alcance. La referencia queda corroborada por los propios textos; no identificaste autor, intención ni responsable.",failure:"Los patrones no sostienen una comparación defendible. Conservás las referencias previas y la posibilidad de consultar otra noche."},
     consult:{role:"npc",npc:"dupont",label:"Pedir a Dupont un cotejo profesional",attr:"Carisma",skill:"Empatía",difficulty:6,minutes:20,scope:"document",voice:"Dupont: «No me digas quién lo hizo: señalame dónde se apartan los textos».",success:"«Hasta acá coinciden. Más allá, no». Dupont corrobora una diferencia de alcance, no su causa.",failure:"Dupont prefiere no atribuir significado a una comparación incompleta."}
    }},
    meetingRegister:{place:"stjuly",label:"Constancia de reunión · St. July",voice:"Isabelle: «Una reunión puede tener fecha sin que todo el que pase por la puerta sepa de qué se habló. No confundas un registro con una confesión».",methods:{
     reference:{role:"npc",npc:"isabelle",label:"Solicitar una referencia sin lista de invitados",attr:"Carisma",skill:"Etiqueta",difficulty:6,minutes:20,scope:"document",success:"«La referencia consta. Nadie te autorizó a ampliar su significado». Verificaste la constancia de reunión, no quién asistió.",failure:"Isabelle no avala todavía tu interpretación. No contraés una deuda por esta consulta."},
     register:{role:"npc",npc:"isabelle",label:"Contrastar fecha y procedencia del registro",attr:"Inteligencia",skill:"Política",difficulty:7,minutes:25,scope:"document",success:"La constancia permite ubicar la reunión en el asunto consultado, sin identificar asistentes ni responsables.",failure:"No pudiste establecer aún la procedencia de la constancia."}
    }}
   },
   closures:{
    mediation:{place:"bastilla",role:"npc",npc:"lucien",label:"Proponer mediación limitada con Lucien",attr:"Carisma",skill:"Liderazgo",difficulty:7,minutes:20,needs:{scope:{id:"quotationConsent",value:"consented",reason:"Necesitás consentimiento explícito de Lucien; una declaración pública no lo sustituye."}},effect:"lucienTrust",voice:"Lucien: «No voy a firmar por nadie más. Sí puedo reconocer qué estamos discutiendo».",success:"Lucien reconoce el alcance acordado y acepta una mediación limitada. No habla en nombre de otras personas ni modifica el veredicto anterior.",failure:"Lucien no acepta aún esa formulación. Podés volver otra noche, consultar a Isabelle o reservar las pruebas."},
    consultation:{place:"stjuly",role:"npc",npc:"isabelle",label:"Solicitar consulta bajo reserva a Isabelle",attr:"Inteligencia",skill:"Política",difficulty:7,minutes:20,needs:{any:["communiqueScope","meetingRegister"]},effect:"limitedRequest",voice:"Isabelle: «Te ayudo a formular una pregunta. No confundas eso con una respuesta del Príncipe».",success:"Quedó registrada una consulta limitada sobre las referencias que verificaste. No obtuviste otro permiso, sentencia ni audiencia.",failure:"Isabelle pide una formulación más precisa. Conservás las referencias; podés volver otra noche o archivarlas."},
    archive:{place:"refuge",role:"refuge",label:"Conservar el comunicado en tu archivo privado",minutes:10,needs:{},effect:"privateArchive",voice:"Podés preservar tus conclusiones sin promover otra intervención.",success:"Conservaste las referencias verificadas y sus límites. No atribuiste responsabilidades ni reclamaste una nueva intervención.",failure:""}
   }
  },
  tunnels:{
   id:"tunnels",title:"Los secretos bajo París",objective:"Contrastá dos referencias distintas: Túneles, Archivo policial, Hemeroteca. La tercera es opcional.",
   intro:"Ingrid admite consultas sobre un fragmento incompleto. Falta determinar qué puede sostenerse de su procedencia, una constancia documental y una copia antigua, sin atribuir nombres.",
   neutral:"Hay un registro incompleto susceptible de cotejo. Consultarlo no obliga a abrir ningún expediente anterior.",
   contexts:{council:"Ingrid: «Una presentación ante la corte no vuelve públicos todos los archivos».",shadows:"Ingrid: «Si elegiste el acuerdo reservado, ya sabés la diferencia entre conservar y divulgar».",rupture:"Archivista: «Una diferencia política no modifica lo que consta aquí».",silence:"Dupont: «Miremos únicamente esta copia. Un archivo cerrado puede quedarse cerrado»."},
   sources:{
    fragmentScope:{place:"tuneles",label:"Alcance del fragmento · Túneles",voice:"Ingrid: «No estás comprando un nombre. Estás pidiendo permiso para mirar algo incompleto. Si distinguís esas dos cosas, podemos hablar».",methods:{
     consent:{role:"npc",npc:"ingrid",label:"Solicitar consulta limitada del fragmento",attr:"Carisma",skill:"Empatía",difficulty:7,minutes:20,scope:"consented",success:"«Podés citar que revisaste el fragmento, no dónde lo guardamos ni quién lo trajo». Ingrid autoriza únicamente una referencia limitada; el documento y su custodia siguen donde estaban.",failure:"«Todavía no sé qué harías con una respuesta. Volvé otra noche». No obtuviste autorización ni tomaste ningún documento."},
     public:{role:"workfield",label:"Contrastar una referencia no reservada",attr:"Inteligencia",skill:"Investigación",difficulty:6,minutes:25,scope:"public",voice:"En el área de consulta sólo hay una referencia de procedencia no reservada. No habilita acceso a la red privada.",success:"Contrastaste la referencia disponible a la vista, sin atribuirle consentimiento a Ingrid. No identifica una fuente ni traslada el fragmento.",failure:"El fragmento público no alcanza para establecer una referencia fiable."}
    }},
    custodyPayment:{place:"policia",label:"Constancia administrativa · Archivo policial",voice:"En el registro administrativo puede cotejarse una referencia de custodia o pago. No implica saber destinatario ni motivo.",methods:{
     compare:{role:"workfield",label:"Cotejar procedencia administrativa y fecha relativa",attr:"Inteligencia",skill:"Investigación",difficulty:7,minutes:25,scope:"document",success:"Consta una referencia administrativa y su procedencia documental. No consta aquí su destinatario ni su motivo.",failure:"No lograste contrastar la procedencia. No es prueba de que el archivo haya sido alterado."},
     request:{role:"npc",npc:"archivista",label:"Solicitar verificación formal limitada",attr:"Inteligencia",skill:"Leyes",difficulty:6,minutes:20,scope:"document",voice:"El archivista: «Puedo dejar constancia de que existe una referencia. No de que su interpretación sea correcta».",success:"La referencia administrativa quedó corroborada sin abrir material reservado ni atribuir responsabilidad.",failure:"El encargado no avala todavía la solicitud. Podés consultar otra vez otra noche."}
    }},
    archiveCopy:{place:"hemeroteca",label:"Copia incompleta · Hemeroteca",voice:"La copia conserva rasgos documentales, pero no permite completar sus partes faltantes.",methods:{
     compare:{role:"workfield",label:"Cotejar los márgenes de procedencia de la copia",attr:"Inteligencia",skill:"Investigación",difficulty:6,minutes:20,scope:"document",success:"Coinciden ciertos rasgos de procedencia; la copia sigue incompleta y no establece identidad ni responsabilidad.",failure:"El cotejo no alcanza para interpretar las partes faltantes."},
     touch:{role:"workfield",label:"El Toque del Espíritu · contrastar los rasgos materiales de la copia",attr:"Percepción",skill:"Ocultismo",difficulty:7,minutes:20,scope:"document",powerRef:{discipline:"Auspex",rank:3,cost:1},voice:"La impresión del ejemplar orienta el cotejo de los rasgos que todavía conserva. No completa lo ausente ni revela nombres.",success:"Las impresiones del objeto orientan una comparación de sus rasgos materiales; la copia permanece incompleta. La fuente documental queda contrastada sin atribuir propietario, custodio ni autor.",failure:"La impresión fragmentaria no permite corroborar la procedencia. No deducís una identidad ni perdés las referencias previas."},
     consult:{role:"npc",npc:"dupont",label:"Pedir una lectura del contexto archivístico",attr:"Carisma",skill:"Empatía",difficulty:6,minutes:20,scope:"document",voice:"Dupont: «Una copia incompleta vale por lo que conserva. Marcá hasta dónde llega tu certeza; lo demás queda en blanco».",success:"«Hasta acá coincide. Después, el papel no alcanza». Dupont confirma únicamente el límite documental.",failure:"Dupont no puede sostener una comparación concluyente. La copia conserva sus límites."}
    }}
   },
   closures:{
    custody:{place:"tuneles",role:"npc",npc:"ingrid",label:"Acordar custodia limitada con Ingrid",attr:"Carisma",skill:"Empatía",difficulty:7,minutes:20,needs:{scope:{id:"fragmentScope",value:"consented",reason:"Hace falta consentimiento explícito de Ingrid; la consulta pública no autoriza custodia."}},effect:"ingridTrust",voice:"Ingrid: «Lo que podés sostener está ahí. Lo que no, no lo vendas como promesa».",success:"Registraste los límites de consulta y la custodia acordada. Las referencias permanecen bajo sus condiciones; no trasladás documentos ni otorgás otra protección.",failure:"«Todavía no tengo garantías de cómo vas a presentar eso». Conservás las referencias y podés volver otra noche."},
    review:{place:"policia",role:"npc",npc:"archivista",label:"Solicitar revisión administrativa por escrito",attr:"Inteligencia",skill:"Leyes",difficulty:7,minutes:20,needs:{all:["custodyPayment"],reason:"Hace falta la constancia administrativa verificada y otra referencia."},effect:"limitedRequest",voice:"El archivista: «Puedo recibir las constancias, no certificar una historia que no se desprende de ellas».",success:"Quedó registrada una revisión administrativa limitada. No concede otro permiso, no identifica responsable ni cierra una causa anterior.",failure:"La documentación no permite aún esa formulación. Conservás las referencias; podés volver otra noche o archivarlas."},
    archive:{place:"refuge",role:"refuge",label:"Conservar los fragmentos en tu archivo privado",minutes:10,needs:{},effect:"privateArchive",voice:"Conservás sólo las referencias contrastadas y sus limitaciones, sin reclamar una conclusión.",success:"Conservaste las referencias y sus restricciones de consulta. No asignaste nombres a una responsabilidad ni trasladás documentos privados.",failure:""}
   }
  }
 });
 const getChapter=id=>own(chapters,id)?chapters[id]:null;
 const ending=g=>ENDINGS.includes(g?.conspiracy?.ending)?g.conspiracy.ending:null;
 const detailedEnding=g=>!!(g?.conspiracy?.started&&Number.isInteger(g.conspiracy.endedNight)&&g.conspiracy.endedNight>0);
 function state(g,id){
  const value=g?.postVerdict?.[id];
  if(!record(value)||value.schema!==1||!["active","done"].includes(value.status)||!record(value.sources)||!record(value.attempts))return null;
  return value;
 }
 function invalidState(g,id){return g?.postVerdict!=null&&(!record(g.postVerdict)||own(g.postVerdict,id)&&!state(g,id));}
 function verified(c,s){
  if(!s)return [];
  return Object.keys(c.sources).filter(id=>{
   const r=s.sources[id],m=r&&c.sources[id].methods[r.method];
   return record(r)&&own(c.sources[id].methods,r.method)&&r.verified===true&&r.scope===m.scope&&Number.isInteger(r.night)&&r.night>0;
  });
 }
 function summary(g,id){
  const c=getChapter(id);if(!c||!ending(g))return null;
  if(invalidState(g,id))return {id,title:c.title,status:"unavailable",message:"Este registro requiere revisión; se conserva sin modificarlo."};
  const s=state(g,id),done=verified(c,s),historical=detailedEnding(g),active=s?.status||"available";
  const context=historical?c.contexts[ending(g)]:c.neutral;
  const close=s?.status==="done"&&own(c.closures,s.closure?.id)?c.closures[s.closure.id]:null;
  return {id,title:c.title,status:active,context,objective:active==="available"?historical&&ending(g)!=="silence"?c.intro:c.neutral:active==="done"?close?.success||"El registro quedó cerrado.":c.objective,
   count:done.length,necessary:2,sources:Object.entries(c.sources).map(([key,src])=>({id:key,label:src.label,verified:done.includes(key),scope:done.includes(key)?s.sources[key].scope:null,known:done.includes(key)?src.methods[s.sources[key].method].success:null})),closure:close?.label||null};
 }
 function begin(g,id){
  const c=getChapter(id);if(!c||!ending(g)||invalidState(g,id)||state(g,id)||g?.combat?.active||g?.mechanics?.health===0||window.VTM_STORY?.initialDisciplinesPending?.(g))return false;
  g.postVerdict=g.postVerdict||{};g.postVerdict[id]={schema:1,status:"active",sources:{},attempts:{},rewardGranted:false};return true;
 }
 function context(g){
  if(["house","study","quarters"].includes(g?.scene))return {place:"refuge",role:"refuge",npc:null};
  if(g?.scene!=="venue")return {place:null,role:null,npc:null};
  const n=window.VTM_NPCS;
  return {place:g.venue,role:n?.nearby(g)?.role||null,npc:n?.byLocation?.[g.venue]?.id||null};
 }
 function descriptor(c,kind,id,method){
  if(kind==="source"&&own(c.sources,id)&&own(c.sources[id].methods,method))return {...c.sources[id].methods[method],place:c.sources[id].place,voice:c.sources[id].methods[method].voice||c.sources[id].voice};
  if(kind==="closure"&&own(c.closures,id)&&method===id)return c.closures[id];
  return null;
 }
 function remaining(npc,clock){
  const a=window.VTM_ARCS,h=a?.schedules?.[npc];
  if(!h||!a.presence(npc,clock))return -1;
  const min=((clock.minutes%1440)+1440)%1440,start=h.start*60,end=h.end*60,close=end<=start&&min>=start?end+1440:end;
  return close-min;
 }
 // Mismo registro de círculo por noche que las acciones sobrenaturales
 // existentes de Conspiración/TACT. No retrotrae efectos a guardados anteriores.
 const circleKey=(g,p)=>g.clock.night+"|"+p.discipline+"|"+p.rank;
 function powerReason(g,p){
  if(!p)return null;
  if(!g.embraced||window.VTM_STORY?.initialDisciplinesPending?.(g))return "Requiere el Abrazo y los círculos iniciales confirmados.";
  if((Number(g.character?.disciplines?.[p.discipline])||0)<p.rank)return "Necesitás "+p.discipline+" "+p.rank+".";
  if(!Number.isFinite(g.mechanics?.blood)||g.mechanics.blood<p.cost)return "Reserva de Vitae insuficiente.";
  const history=g.mechanics.powerHistory;
  if(history!=null&&!record(history))return "El registro de poderes requiere revisión; podés usar la vía ordinaria.";
  if(history?.[circleKey(g,p)])return "Ya utilizaste este círculo esta noche.";
  return null;
 }
 function why(g,c,s,kind,id,desc){
  if(invalidState(g,c.id)||!s||s.status!=="active"||!ending(g))return "El capítulo no está activo.";
  if(g.combat?.active||g.mechanics?.health===0||window.VTM_STORY?.initialDisciplinesPending?.(g))return "Primero resolvé tu situación y recuperate.";
  const m=g.clock?.minutes;
  if(!Number.isInteger(g.clock?.night)||g.clock.night<1||!Number.isInteger(m)||m<0||m>=1440||(m>=360&&m<1080))return "No hay una hora nocturna válida.";
  const now=m<720?m+1440:m;
  if(now+desc.minutes>1800)return "No quedan "+desc.minutes+" minutos completos antes del amanecer.";
  const found=context(g),proof=verified(c,s);
  if(found.place!==desc.place||found.role!==desc.role||desc.npc&&found.npc!==desc.npc)return "Acercate al interlocutor o al área de consulta correspondiente.";
  if(desc.npc){const left=remaining(desc.npc,g.clock);if(left<0)return "El interlocutor no está presente en este horario.";if(left<desc.minutes)return "No queda tiempo suficiente antes de que termine la atención.";}
  if(kind==="source"&&proof.includes(id))return "Referencia ya verificada.";
  const k=kind+":"+id;if(s.attempts[k]===g.clock.night)return "Ya intentaste esta vía esta noche.";
  const powerError=powerReason(g,desc.powerRef);if(powerError)return powerError;
  if(kind==="closure"){
   if(new Set(proof.map(x=>c.sources[x].place)).size<2)return "Necesitás dos referencias de lugares distintos; la tercera es opcional.";
   const need=desc.needs||{};
   if(need.scope&&(!proof.includes(need.scope.id)||s.sources[need.scope.id]?.scope!==need.scope.value))return need.scope.reason||"Hace falta una autorización específica de la fuente.";
   if(need.any&&!need.any.some(x=>proof.includes(x)))return need.reason||"Hace falta una referencia documental verificada.";
   if(need.all&&!need.all.every(x=>proof.includes(x)))return need.reason||"Hace falta la referencia indicada."
  }
  return null;
 }
 const planOwners=new WeakMap();
 function contextStamp(g){
  const here=context(g);
  return JSON.stringify([g.scene??null,g.venue??null,g.district??null,g.x??null,g.y??null,here.place,here.role,here.npc,ending(g)]);
 }
 function plan(g,id,kind,key,method){
  const c=getChapter(id);if(!c)return null;
  const desc=descriptor(c,kind,key,method);if(!desc)return null;
  const reason=why(g,c,state(g,id),kind,key,desc);
  const result={chapter:id,kind,key,method,night:g.clock?.night,minute:g.clock?.minutes,label:desc.label,reason,attr:desc.attr||null,skill:desc.skill||null,difficulty:desc.difficulty||null,minutes:desc.minutes,blood:desc.powerRef?.cost||0,power:desc.powerRef?{discipline:desc.powerRef.discipline,rank:desc.powerRef.rank}:null,voice:desc.voice,contextStamp:contextStamp(g)};
  planOwners.set(result,g);return result;
 }
 function choices(g,id){
  const c=getChapter(id),s=state(g,id);if(!c||s?.status!=="active"||invalidState(g,id))return [];
  const here=context(g),out=[];
  for(const [key,source] of Object.entries(c.sources)){
   if(source.place!==here.place)continue;
   for(const [method,o] of Object.entries(source.methods))if(o.role===here.role&&(!o.npc||o.npc===here.npc)&&(!o.powerRef||g.embraced))out.push(plan(g,id,"source",key,method));
  }
  for(const [key,o] of Object.entries(c.closures))if(o.place===here.place&&o.role===here.role&&(!o.npc||o.npc===here.npc))out.push(plan(g,id,"closure",key,key));
  return out;
 }
 function currentPlan(g,expected){
  if(!expected||planOwners.get(expected)!==g||expected.contextStamp!==contextStamp(g))return null;
  const fresh=plan(g,expected.chapter,expected.kind,expected.key,expected.method);
  if(!fresh||fresh.reason||fresh.night!==expected.night||fresh.minute!==expected.minute)return null;
  return fresh;
 }
 function resolve(g,expected,roll){
  const fresh=currentPlan(g,expected);
  if(!fresh||fresh.attr&&typeof roll?.success!=="boolean")return null;
  const c=getChapter(fresh.chapter),s=state(g,fresh.chapter),d=descriptor(c,fresh.kind,fresh.key,fresh.method),success=!fresh.attr||roll.success===true;
  // XP always uses the existing story module; do not finalize if its state service is unavailable.
  if(fresh.kind==="closure"&&success&&!window.VTM_STORY?.init)return null;
  s.attempts[fresh.kind+":"+fresh.key]=fresh.night;
  let blood=0;
  if(d.powerRef){
   const p=d.powerRef;
   g.mechanics.powerHistory=g.mechanics.powerHistory||{};
   g.mechanics.powerHistory[circleKey(g,p)]=true;
   g.mechanics.blood-=p.cost;blood=p.cost;
  }
  let xp=0,relation=0,relationName=null;
  if(success&&fresh.kind==="source")s.sources[fresh.key]={method:fresh.method,scope:d.scope,night:fresh.night,verified:true};
  if(success&&fresh.kind==="closure"){
   s.status="done";s.closure={id:fresh.key,night:fresh.night};
   const recipient=d.effect==="lucienTrust"?{id:"lucien",name:"Lucien"}:d.effect==="ingridTrust"?{id:"ingrid",name:"Ingrid"}:null;
   if(recipient){g.npcRelations=g.npcRelations||{};const before=clamp(Number(g.npcRelations[recipient.id])||0,-3,3);g.npcRelations[recipient.id]=clamp(before+1,-3,3);relation=g.npcRelations[recipient.id]-before;relationName=recipient.name;}
   if(!s.rewardGranted){const st=window.VTM_STORY.init(g);st.xp+=2;st.totalXp+=2;s.rewardGranted=true;xp=2;}
  }
  return {success,minutes:d.minutes,blood,message:success?d.success:d.failure,xp,relation,relationName,complete:s.status==="done"};
 }
 return Object.freeze({summary,begin,choices,plan,currentPlan,resolve,ids:Object.freeze(Object.keys(chapters))});
})();
