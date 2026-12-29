"use strict";
/* CRÓNICAS DE PARÍS · Fase XX: vitae, Bestia y debilidades del clan.
 * Inspiración en Vampiro: La Mascarada, tercera edición. Reglas abreviadas
 * originales para este videojuego: NO son reproducción literal del manual.
 * No genera una historia oculta ni revela el secreto del Senescal.
 */
window.VTM_VITAE=(()=>{
 const CLANS=["Brujah","Gangrel","Malkavian","Nosferatu","Toreador","Tremere","Ventrue"];
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const CHOICES=[
  {id:"stjuly",label:"Ambientes sociales nocturnos",places:["stjuly"],detail:"Acostumbrado a alimentarte en ambientes sociales nocturnos."},
  {id:"elysee",label:"Círculos selectos y reuniones privadas",places:["elysee"],detail:"Sólo podés beber de presas vinculadas con círculos sociales muy definidos."},
  {id:"bastilla",label:"Vida nocturna de Bastilla",places:["bastilla"],detail:"Tu paladar reconoce un tipo de presa que encontrás en Bastilla."},
  {id:"passy",label:"Reuniones discretas de Passy",places:["passy"],detail:"Sólo tolerás sangre de personas de un ambiente muy particular."}
 ];
 const CANON={
  Brujah:"La Bestia responde con más facilidad a las provocaciones. La dificultad de las pruebas de Frenesí aumenta.",
  Gangrel:"La pérdida de control deja cambios físicos bestiales duraderos. Cuanto más se acumulan, más difícil es disimular la apariencia.",
  Malkavian:"La percepción queda atravesada por una inquietud persistente; momentos de presión alteran la concentración.",
  Nosferatu:"La apariencia inhumana dificulta los encuentros sociales directos, pero la experiencia de ocultarse favorece el sigilo.",
  Toreador:"El personaje puede perderse contemplando algo hermoso cuando una situación exige reaccionar.",
  Tremere:"Los rituales exigen disciplina y responsabilidades ante la estructura del clan; la magia evidente genera vigilancia.",
  Ventrue:"La sangre aceptable es muy específica: no todas las presas sirven para alimentarse."
 };
 let bridge=null;
 function bind(api){bridge=api;}
 function init(g){
  if(!g||!g.clock||!g.character)return null;
  let s=g.vitae;
  if(!s||typeof s!=="object"||Array.isArray(s))s=g.vitae={};
  s.lastNight=Math.max(1,Math.floor(Number(s.lastNight)||g.clock.night));
  s.frenzy=s.frenzy&&typeof s.frenzy==="object"&&!Array.isArray(s.frenzy)?s.frenzy:{active:false,untilNight:0};
  s.frenzy.active=!!s.frenzy.active;
  s.frenzy.untilNight=Math.max(0,Math.floor(Number(s.frenzy.untilNight)||0));
  s.terror=s.terror&&typeof s.terror==="object"&&!Array.isArray(s.terror)?s.terror:{active:false};
  s.terror.active=!!s.terror.active;
  s.terror.untilNight=Math.max(0,Math.floor(Number(s.terror.untilNight)||0));
  s.clan=CLANS.includes(g.character.clan)?g.character.clan:"Toreador";
  s.marks=clamp(Math.floor(Number(s.marks)||0),0,6);
  s.strain=clamp(Math.floor(Number(s.strain)||0),0,3);
  s.ritualWatch=clamp(Math.floor(Number(s.ritualWatch)||0),0,6);
  s.entrancedNight=Math.max(0,Math.floor(Number(s.entrancedNight)||0));
  s.omensNight=Math.max(0,Math.floor(Number(s.omensNight)||0));
  s.attempts=s.attempts&&typeof s.attempts==="object"&&!Array.isArray(s.attempts)?s.attempts:{};
  s.history=Array.isArray(s.history)?s.history.filter(x=>typeof x==="string").slice(-32):[];
  s.taste=CHOICES.some(x=>x.id===s.taste)?s.taste:
    CHOICES[clamp((Number(g.character.backgrounds?.Recursos)||0)-1,0,CHOICES.length-1)].id;
  return s;
 }
 const m=g=>g.mechanics||{};
 const record=(g,msg)=>{
  const s=init(g);
  s.history.unshift("Noche "+g.clock.night+": "+msg);
  s.history=s.history.slice(0,32);
  bridge?.log?.(msg);
 };
 function nightly(g){
  const s=init(g);if(!s)return[];
  const notes=[],elapsed=clamp(g.clock.night-s.lastNight,0,30);
  if(!elapsed)return notes;
  if(g.embraced){
   const before=m(g).blood||0;
   m(g).blood=clamp(before-elapsed,0,10);
   const consumed=before-m(g).blood;
   if(consumed>0){notes.push("El despertar consumió "+consumed+" punto(s) de vitae.");}
   if(m(g).blood<=2){notes.push("La escasez de Sangre intensifica la presión de la Bestia.");}
   s.strain=Math.max(0,s.strain-1);
   if(s.frenzy.untilNight<g.clock.night)s.frenzy.active=false;
   if(s.terror.untilNight<g.clock.night)s.terror.active=false;
  }
  s.lastNight=g.clock.night;
  for(const note of notes)record(g,note);
  return notes;
 }
 function rollVirtue(g,which,difficulty,rng=Math.random){
  const dice=Math.max(1,Math.min(5,Number(g.character.virtues?.[which])||1));
  const results=Array.from({length:dice},()=>Math.floor(rng()*10)+1);
  const hits=results.filter(x=>x>=difficulty).length,ones=results.filter(x=>x===1).length;
  return {dice:results,net:Math.max(0,hits-ones),success:hits>ones,difficulty,virtue:which};
 }
 function frenzy(g,reason="provocación",rng=Math.random){
  if(!g?.embraced)return null;
  const s=init(g),key=g.clock.night+":frenzy:"+String(reason).slice(0,30);
  if(s.attempts[key])return null;
  s.attempts[key]=true;
  const difficulty=clamp((m(g).blood<=2?8:6)+(s.clan==="Brujah"?2:0),4,10);
  const roll=rollVirtue(g,"Autocontrol",difficulty,rng);
  if(!roll.success){
   s.frenzy={active:true,untilNight:g.clock.night};
   if(s.clan==="Gangrel")s.marks=clamp(s.marks+1,0,6);
   s.strain=clamp(s.strain+1,0,3);
   record(g,"La Bestia supera tu Autocontrol ("+reason+")."+(s.clan==="Gangrel"?" Queda una nueva marca bestial.":""));
  }else record(g,"Resististe el impulso de Frenesí ("+reason+").");
  bridge?.save?.();bridge?.refresh?.();
  return {roll,frenzy:!roll.success,marks:s.marks};
 }
 function terror(g,source="fuego",rng=Math.random){
  if(!g?.embraced)return null;
  const s=init(g),key=g.clock.night+":terror:"+source.slice(0,32);
  if(s.attempts[key])return null;
  s.attempts[key]=true;
  const roll=rollVirtue(g,"Coraje",source==="sol"?8:7,rng);
  if(!roll.success){s.terror={active:true,untilNight:g.clock.night};s.strain=clamp(s.strain+1,0,3);record(g,"Una reacción de terror sobrenatural te obliga a replegarte.");}
  else record(g,"Resististe el temor sobrenatural.");
  bridge?.save?.();bridge?.refresh?.();
  return {roll,afraid:!roll.success};
 }
 function calm(g){
  const s=init(g);if(!g.embraced)return {error:"Todavía no sos Vástago."};
  if(!s.frenzy.active&&!s.terror.active)return {error:"No hay pérdida de control que resistir."};
  if((m(g).will||0)<1)return {error:"No queda Voluntad disponible."};
  const key=g.clock.night+":calm";
  if(s.attempts[key])return {error:"Ya intentaste dominar la Bestia esta noche."};
  s.attempts[key]=true;m(g).will--;
  s.frenzy.active=false;s.terror.active=false;
  record(g,"Gastaste Voluntad para recuperar el control, sin borrar sus consecuencias anteriores.");
  bridge?.save?.();bridge?.refresh?.();
  return {success:true,will:m(g).will};
 }
 // Información previa a la elección. Usa solo estado y reglas del motor actual.
 // Evita init(): abrir un aviso nunca importa, consume ni cambia un guardado.
 // La caza del juego es una decisión sobrenatural abstracta: las señales
 // describen reserva, permisos y tensión, nunca personas reales ni tácticas.
 function huntSignal(g){
  if(!g?.embraced)return null;
  const blood=Math.max(0,Math.min(10,Number(g.mechanics?.blood)||0)),d=g.scene==="district"?g.district:g.scene==="venue"?g.venue:g.scene==="paris"?"paris":null;
  if(!d)return null;
  const pressure=window.VTM_CITY_CONSEQUENCES?.repressionStatus?.(g,d);
  const label=blood<=2?"La Bestia · sed intensa":blood<=5?"La sed se hace presente":"Reserva de Vitae";
  const parts=["Vitae "+blood+"/10."];
  if(g.vitae?.frenzy?.active)parts.push("La Bestia está activa: para elegir una caza prudente primero necesitás recuperar el control.");
  else if(blood<=2)parts.push("El hambre amenaza con imponerse a tu voluntad. Podrías entrar en Frenesí.");
  if(pressure?.stage==="pressure")parts.push("La inquietud del lugar no ha cedido. Cazar ahora llevará más tiempo.");
  else if(pressure?.stage==="warning")parts.push("Los rumores del barrio todavía no están confirmados.");
  if(g.scene==="paris")parts.push("Desde el atlas la tensión es general; no señala a ningún testigo ni distrito concreto.");
  if(g.scene==="district")parts.push("Desde la calle podés observar el barrio. Para iniciar la caza, consultá el entorno dentro del edificio o regresá al mapa de París.");
  if(g.scene==="venue")parts.push("Observá el entorno para consultar las opciones de caza. Esta acción no se dirige al interlocutor.");
  return {label,message:parts.join(" "),district:d};
 }
 // La prueba inicial es una transición previa al compromiso de cazar.
 // Los intentos legacy de esta noche también cuentan: no se rehacen tiradas
 // ni se reinterpretan marcas ya registradas al recargar.
 function huntControl(g,rng=Math.random){
  if(!g?.embraced)return {checked:false,active:false};
  const s=init(g),key=g.clock.night+":frenzy:hambre antes de cazar";
  if(s.frenzy.active)return {checked:true,active:true,reused:true};
  if(m(g).blood>2)return {checked:false,active:false};
  if(s.attempts[key])return {checked:true,active:s.frenzy.active,reused:true};
  const marksBefore=s.marks,strainBefore=s.strain;
  const result=frenzy(g,"hambre antes de cazar",rng);
  return {checked:!!result,active:s.frenzy.active,roll:result?.roll||null,marksAdded:s.marks-marksBefore,strainAdded:s.strain-strainBefore};
 }
 function huntCalmReason(g){
  if(!g?.embraced||!g.vitae?.frenzy?.active)return "No hay Frenesí que resistir.";
  if((m(g).will||0)<1)return "No queda Voluntad disponible.";
  if(g.vitae?.attempts?.[g.clock.night+":calm"])return "Ya recuperaste el control una vez esta noche.";
  return null;
 }
 function huntAccess(g){
  if(!g?.embraced)return "Sólo un Vástago puede iniciar la caza.";
  if(g.combat?.active||g.mechanics?.health===0||window.VTM_STORY?.initialDisciplinesPending?.(g))return "Primero recuperate o completá tus acciones pendientes.";
  if(!["paris","venue"].includes(g.scene))return "Consultá el entorno del edificio o regresá al mapa general.";
  if(g.scene==="venue"&&window.VTM_NPCS?.nearby&&window.VTM_NPCS.nearby(g)?.role!=="display")return "Acercate al punto de observación del entorno (E · Observar el entorno). No es el interlocutor.";
  const p=huntPreview(g);
  return p.allowed?null:p.blocked;
 }
 function huntPreview(g){
  const blood=Math.max(0,Math.min(10,Number.isFinite(g?.mechanics?.blood)?g.mechanics.blood:(g?.embraced?10:0)));
  const will=Math.max(0,Number(g?.mechanics?.will)||0);
  const place=g?.scene==="venue"?g.venue:null;
  const night=g?.clock?.night,key=night+"|hunt:"+(g?.venue||g?.scene);
  const context=window.VTM_COURT?.huntingPreview?.(g,place)||{};
  const warnings=[],costs=[];
  let blocked=null;
  if(!g?.embraced)blocked="Como ghoul todavía no tenés acceso a esta acción de caza.";
  else if(!["paris","venue"].includes(g.scene))blocked="Debés estar en una zona urbana o local nocturno.";
  else if(blood>=10)blocked="Tu reserva de sangre está completa.";
  else if(g?.mechanics?.used?.[key])blocked="Ya cazaste en este lugar esta noche.";
  if(g?.embraced&&g.character?.clan==="Ventrue"){
   const taste=CHOICES.find(x=>x.id===g.vitae?.taste)||CHOICES[clamp((Number(g.character.backgrounds?.Recursos)||0)-1,0,CHOICES.length-1)];
   if(!taste.places.includes(place)&&!blocked)blocked="Tu restricción Ventrue exige una presa de "+taste.label+".";
  }
  if(g?.embraced){
   if(blood<=2&&!g.vitae?.frenzy?.active){
    if(g.vitae?.attempts?.[night+":frenzy:hambre antes de cazar"])warnings.push("Sangre escasa: ya afrontaste la prueba de Autocontrol de esta noche.");
    else warnings.push("Sangre escasa: antes de comprometer la caza se comprobará tu Autocontrol. Si perdés el control, podrás resistir, postergar o elegir otra forma de caza.");
   }
   if(g?.vitae?.frenzy?.active)warnings.push("La Bestia domina tus impulsos. Para elegir una caza prudente primero necesitás recuperar el control. Continuar bajo Frenesí exige una prueba de Conciencia al comprometer la caza, incluso con el enfoque habitual.");
   if(context.requiresReview){
    warnings.push("Dominio de "+context.domain+": no tenés permiso de caza vigente. Un éxito puede abrir una investigación, no una condena automática.");
    if(context.hospitality)warnings.push("La Corte aún no te reconoce: también puede verificar tu presentación ante el dominio.");
   }else if(context.permit)warnings.push("Tenés permiso de caza vigente en este dominio. La Mascarada sigue importando.");
   const tension=window.VTM_CITY_CONSEQUENCES?.repressionStatus?.(g);
   if(tension?.stage==="pressure")warnings.push("Tensión sostenida en este lugar: cada intento consume "+tension.extraMinutes+" minutos adicionales. Podés abordar la tensión en La ciudad recuerda, sin alterar permisos ni expedientes.");
   costs.push("Cada enfoque consume el único intento de caza del lugar por esta noche.");
   if(g.scene==="paris")costs.push("Caza desde el atlas: suma exposición y tensión general de París cuando corresponde, sin atribuir un testigo ni vigilancia a un barrio concreto.");
   else costs.push("Caza en un local: la exposición puede producir avisos y testigos del barrio. Si los incidentes se repiten en varias noches y la tensión no cede, puede aparecer una silueta desconocida; no es una identidad comprobada.");
   if(g.elizabeth?.hunters===true)warnings.push("Ya investigaste vigilancia humana: si aumenta la exposición, las señales de seguimiento pueden intensificarse. No prueba identidades.");
  }
  const approaches=Object.entries(window.VTM_MECHANICS?.HUNT_APPROACHES||{}).map(([id,a])=>({id,...a,reason:window.VTM_MECHANICS.huntTiming(g,id).reason}));
  if(!blocked&&approaches.length&&approaches.every(a=>a.reason))blocked="No queda tiempo para completar ningún enfoque de caza antes del amanecer.";
  return {allowed:!blocked,blocked,blood,will,place,domain:context.domain||null,requiresReview:!!context.requiresReview,warnings,costs,
   approaches};
 }
 function feedingRestriction(g){
  if(!g?.embraced||g.character?.clan!=="Ventrue")return null;
  const s=init(g),choice=CHOICES.find(x=>x.id===s.taste);
  const where=g.scene==="venue"?g.venue:null;
  if(!choice.places.includes(where))return "Restricción Ventrue: tu tipo de presa sólo aparece en "+choice.label+
    ". Debés visitar el lugar correspondiente para alimentarte.";
  return null;
 }
 function setTaste(g,id){
  if(g.character?.clan!=="Ventrue"||!CHOICES.some(x=>x.id===id))return false;
  const s=init(g),key="tasteLocked";
  if(s[key])return false;
  s.taste=id;s[key]=true;
  record(g,"La restricción de alimentación Ventrue quedó definida: "+CHOICES.find(x=>x.id===id).label+".");
  bridge?.save?.();return true;
 }
 function afterHunt(g,result,roll,rng=Math.random,episode=null){
  if(!g?.embraced)return null;
  const s=init(g);
  if(result&&roll?.success){
   s.frenzy.active=false;
   if(s.clan==="Ventrue")s.tasteLocked=true;
   record(g,"Te alimentaste y la presión inmediata de la Bestia disminuyó.");
  }else if(!roll?.success&&m(g).blood<=2&&!s.frenzy.active&&!episode?.checked&&!s.attempts[g.clock.night+":frenzy:hambre antes de cazar"])return frenzy(g,"hambre tras caza fallida",rng);
  return null;
 }
 function weakness(g,attr,skill){
  if(!g?.embraced)return {bonus:0,description:""};
  const s=init(g),clan=s.clan;
  let bonus=0,description=[];
  const social=["Carisma","Manipulación","Apariencia"].includes(attr);
  if(clan==="Nosferatu"&&social&&["Etiqueta","Expresión","Interpretación"].includes(skill)){
   bonus-=2;description.push("apariencia Nosferatu -2");
  }
  if(clan==="Nosferatu"&&skill==="Sigilo"){bonus++;description.push("experiencia subterránea +1");}
  if(clan==="Gangrel"&&s.marks>0&&social){bonus-=Math.min(2,Math.ceil(s.marks/2));description.push("marcas bestiales");}
  if(clan==="Malkavian"&&s.strain>=2&&["Investigación","Informática","Academicismo"].includes(skill)){
   bonus--;description.push("percepción alterada -1");
  }
  if(clan==="Malkavian"&&["Alerta","Empatía"].includes(skill)&&s.omensNight!==g.clock.night){
   bonus++;s.omensNight=g.clock.night;description.push("intuición extraña +1");
  }
  if(clan==="Tremere"&&skill==="Ocultismo"&&g.scene==="venue"&&g.venue==="passy"){
   bonus++;description.push("formación de la Casa Tremere +1");
  }
  if(s.frenzy.active&&social){bonus-=2;description.push("Frenesí -2");}
  if(s.terror.active&&skill!=="Atletismo"&&skill!=="Esquivar"){bonus--;description.push("temor sobrenatural -1");}
  return {bonus,description:description.join("; ")};
 }
 function observeBeauty(g,rng=Math.random){
  if(!g?.embraced||g.character.clan!=="Toreador")return null;
  if(!["stjuly","elysee"].includes(g.venue)||g.scene!=="venue")return null;
  const s=init(g);if(s.entrancedNight===g.clock.night)return null;
  s.entrancedNight=g.clock.night;
  const roll=rollVirtue(g,"Autocontrol",6,rng);
  if(!roll.success){s.strain=clamp(s.strain+1,0,3);record(g,"Una obra extraordinaria reclama tu atención y te hace perder tiempo.");return {lost:12,roll};}
  return {lost:0,roll};
 }
 function ritual(g,name){
  if(!g?.embraced||g.character.clan!=="Tremere"||name!=="Taumaturgia")return null;
  const s=init(g),key=g.clock.night+":ritual-watch";
  if(s.attempts[key])return null;
  s.attempts[key]=true;s.ritualWatch=clamp(s.ritualWatch+1,0,6);
  record(g,"El uso de Taumaturgia requiere un informe ante la jerarquía de la Casa.");
  return {watch:s.ritualWatch};
 }
 // Existing Tremere obligation, settled explicitly with the physical Domitor.
 // This plan is read-only; the same gate protects menu and execution.
 function ritualReportPlan(g){
  const minutes=10,night=g?.clock?.night,minute=g?.clock?.minutes;
  const pending=clamp(Number(g?.vitae?.ritualWatch)||0,0,6);
  const remaining=Number.isInteger(minute)&&minute>=0&&minute<1440?
   minute<360?360-minute:minute>=1080?1800-minute:0:0;
  const reason=!g?.embraced||g.character?.clan!=="Tremere"?"Sólo un Vástago Tremere puede presentar estos informes.":
   window.VTM_STORY?.initialDisciplinesPending?.(g)?"Completá primero tus dones iniciales.":
   !(pending>=1)?"No tenés informes rituales pendientes.":
   g.combat?.active||!(g.mechanics?.health>0)?"Primero recuperate y resolvé la situación actual.":
   !g.hasSpoken||!window.VTM_STORY?.domitorNearby?.(g)?"Acercate a Marcus von Württemberg en el salón de tu refugio.":
   !Number.isInteger(night)||night<1||remaining<=minutes?"Necesitás diez minutos completos y terminar antes del amanecer.":
   g.vitae?.attempts?.[night+":ritual-report"]?"Ya presentaste un informe ritual esta noche.":null;
  return {reason,minutes,pending,night,minute,scene:g?.scene,venue:g?.venue,district:g?.district,x:g?.x,y:g?.y};
 }
 function completeRitualReport(g,expected){
  const current=ritualReportPlan(g);
  if(current.reason||!expected||expected.reason||
    ["night","minute","scene","venue","district","x","y","pending"].some(k=>current[k]!==expected[k]))return null;
  const s=init(g);s.attempts[current.night+":ritual-report"]=true;s.ritualWatch=Math.max(0,s.ritualWatch-1);
  record(g,"Presentaste un informe ritual ante tu Domitor. Quedan "+s.ritualWatch+" pendientes.");
  return {minutes:current.minutes,pending:s.ritualWatch};
 }
 function summary(g){
  const s=init(g);if(!s)return "Sin estado vampírico.";
  if(!g.embraced)return "Ghoul: las restricciones vampíricas se activan tras el Abrazo.";
  const state=[];
  if(s.frenzy.active)state.push("Frenesí activo");
  if(s.terror.active)state.push("Rötschreck activo");
  if(m(g).blood<=2)state.push("Hambre intensa");
  if(s.marks&&s.clan==="Gangrel")state.push("marcas bestiales "+s.marks);
  if(s.ritualWatch&&s.clan==="Tremere")state.push("informes rituales "+s.ritualWatch);
  if(s.clan==="Ventrue")state.push("presa: "+CHOICES.find(x=>x.id===s.taste).label);
  return s.clan+": "+(state.join(" · ")||"estabilidad aparente");
 }
 function menu(){
  const g=bridge?.getGame?.();if(!g)return;
  const s=init(g),choices=[];
  if(g.embraced&&(s.frenzy.active||s.terror.active))
   choices.push({label:"Gastar 1 Voluntad para recuperar el control",disabled:(m(g).will||0)<1||!!s.attempts[g.clock.night+":calm"],action:()=>{
    const result=calm(g);
    bridge?.ask?.("La Bestia",result.error||"Recuperaste el control. Voluntad restante: "+result.will,
    [{label:"Continuar",action:()=>{}}],"FASE XX · VOLUNTAD");
   }});
  if(g.embraced&&s.clan==="Ventrue"&&!s.tasteLocked)
   for(const choice of CHOICES)
    choices.push({label:"Definir mi presa selectiva · "+choice.label,action:()=>{
     setTaste(g,choice.id);menu();
    }});
  choices.push({label:"Cerrar",action:()=>{}});
  bridge?.ask?.("La Sangre y la Bestia",
   "Estado: "+summary(g)+"\nSangre "+(m(g).blood||0)+"/10 · Voluntad "+(m(g).will||0)+"/"+g.character.willpower+
   " · Humanidad "+g.character.humanity+"/10.\n\nDebilidad del clan: "+CANON[s.clan]+
   (g.embraced&&s.clan==="Tremere"?"\n\nInformes rituales pendientes: "+s.ritualWatch+"."+(s.ritualWatch>0?
    " Acercate a tu Domitor Marcus von Württemberg en el salón del refugio para presentar uno por noche (10 min, antes del amanecer)."+(ritualReportPlan(g).reason?" "+ritualReportPlan(g).reason:""):""):"")+
   "\n\nÚltimos hechos:\n"+(s.history.slice(0,5).map(x=>"• "+x).join("\n")||"Sin acontecimientos."),
   choices,"FASE XX · SISTEMA VAMPÍRICO");
 }
 return Object.freeze({CLANS,CHOICES,CANON,bind,init,nightly,frenzy,terror,calm,
  feedingRestriction,huntPreview,huntSignal,huntAccess,huntControl,huntCalmReason,setTaste,afterHunt,weakness,observeBeauty,ritual,ritualReportPlan,completeRitualReport,summary,menu,version:"20.1"});
})();