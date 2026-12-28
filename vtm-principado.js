"use strict";
/* PRÓLOGO · CONSPIRACIÓN DEL PRINCIPADO DE PARÍS
 * Primer vínculo investigativo entre archivos mortales, prensa y política vampírica.
 * No contiene la identidad ni la verdadera situación de la Senescal.
 * La verdad de la campaña no se obtiene por puntuación ni se revela de inmediato.
 */
window.VTM_PRINCIPADO=(()=>{
 const THREADS=Object.freeze([
  {id:"policia",name:"La hoja de traslado",place:"policia",attr:"Inteligencia",skill:"Investigación",difficulty:7,
   premise:"En el archivo policial hay constancia de un traslado nocturno que no coincide con la copia administrativa.",
   success:"La hoja conserva dos horarios incompatibles y la marca de una oficina que no firmó la recepción.",
   fail:"La solicitud queda anotada y todavía no conseguís una copia fiable.",
   context:"Archivo policial de París"},
  {id:"hemeroteca",name:"Una fecha borrada",place:"hemeroteca",attr:"Percepción",skill:"Investigación",difficulty:6,
   premise:"Algunas crónicas de la vida pública parisina cambiaron de fecha entre su primera edición y los ejemplares archivados.",
   success:"Identificás una rectificación posterior que remite al mismo intervalo nocturno que figura en otros registros.",
   fail:"Los ejemplares no bastan para distinguir una corrección rutinaria de una alteración deliberada.",
   context:"Hemeroteca"},
  {id:"stjuly",name:"Una correspondencia extraviada",place:"stjuly",attr:"Carisma",skill:"Etiqueta",difficulty:7,
   premise:"Un empleado del St. July recuerda que una correspondencia oficial nunca recibió confirmación de entrega.",
   success:"El registro del local permite reconstruir el recorrido de una nota sin conocer todavía a su destinatario final.",
   fail:"El personal no quiere hablar de visitantes reservados sin referencias suficientes.",
   context:"Club St. July"},
  {id:"tuneles",name:"Una ruta entre barrios",place:"tuneles",attr:"Astucia",skill:"Callejeo",difficulty:7,
   premise:"Circula el rumor de que ciertos mensajeros evitaron las vías oficiales aquella noche.",
   success:"Un informante describe una ruta concreta y un horario verificable, sin identificar a los pasajeros.",
   fail:"Los testimonios son contradictorios y todavía no podés distinguir una ruta real de un rumor.",
   context:"Acceso a los túneles"}
 ]);
 const incapacitated=g=>g?.mechanics?.health===0;
 const incapacityText="Estás incapacitado. Podés consultar el expediente, pero necesitás recuperarte antes de actuar.";
 let bridge=null;
 const byId=Object.fromEntries(THREADS.map(t=>[t.id,t]));
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 function bind(api){bridge=api;}
 function init(g){
  if(!g||!g.character||!g.clock)return null;
  let s=g.principado;
  if(!s||typeof s!=="object"||Array.isArray(s))s=g.principado={};
  s.accepted=!!s.accepted;
  s.dossier=!!s.dossier;if(s.dossier){s.accepted=true;s.dossierRewarded=true;}
  s.threads=s.threads&&typeof s.threads==="object"&&!Array.isArray(s.threads)?s.threads:{};
  s.attempts=s.attempts&&typeof s.attempts==="object"&&!Array.isArray(s.attempts)?s.attempts:{};
  s.history=Array.isArray(s.history)?s.history.filter(x=>typeof x==="string").slice(-20):[];
  s.informedNight=clamp(Math.floor(Number(s.informedNight)||0),0,100000);
  for(const t of THREADS){
   const old=s.threads[t.id];s.threads[t.id]=old&&typeof old==="object"&&!Array.isArray(old)?old:{};
   s.threads[t.id].confirmed=!!s.threads[t.id].confirmed;
   s.threads[t.id].night=Math.max(0,Math.floor(Number(s.threads[t.id].night)||0));
  }
  return s;
 }
 const dialogueSources={stjuly:"isabelle",tuneles:"ingrid"};
 function timeReason(g,minutes,npc){
  const m=g?.clock?.minutes;
  if(!Number.isInteger(m)||m<0||m>=1440||(m>=360&&m<1080))return "No hay tiempo nocturno válido para esta consulta.";
  const now=m<720?m+1440:m;
  if(now+minutes>1800)return "No queda tiempo suficiente antes del amanecer.";
  if(npc){
   const A=window.VTM_ARCS,h=A?.schedules?.[npc];
   if(!h||!A.presence(npc,g.clock))return "El interlocutor no atiende en este horario.";
   const end=(h.end<=h.start?h.end+24:h.end)*60;
   if(now+minutes>end)return "No quedan "+minutes+" minutos completos de atención.";
  }
  return null;
 }
 function physicalReason(g,place,role,npc,minutes){
  const N=window.VTM_NPCS;
  if(g?.scene!=="venue"||g.venue!==place||N?.nearby?.(g)?.role!==role||npc&&N?.byLocation?.[place]?.id!==npc)
   return role==="npc"?"Acercate al interlocutor de "+(N?.environments?.[place]?.label||place)+".":"Acercate a la mesa de consulta de "+(N?.environments?.[place]?.label||place)+".";
  return timeReason(g,minutes,npc);
 }
 function sourceReason(g,t){
  if(!t)return "Fuente desconocida.";
  const npc=dialogueSources[t.id];
  return physicalReason(g,t.place,npc?"npc":"workfield",npc,12);
 }
 function present(g,t){return !sourceReason(g,t);}
 function audienceReason(g){
  if(!g.access?.elysee)return "Necesitás permiso de acceso al Elíseo.";
  return physicalReason(g,"elysee","npc","guardiana",16);
 }
 function capture(g){return {owner:g,night:g.clock.night,minute:g.clock.minutes,scene:g.scene,district:g.district,venue:g.venue,x:g.x,y:g.y,role:window.VTM_NPCS?.nearby?.(g)?.role||null};}
 function current(g,t){
  if(!t)return true;
  const now=capture(g);
  return (!bridge?.getGame||bridge.getGame()===g)&&Object.keys(t).every(k=>t[k]===now[k]);
 }
 function invoke(g,t,fn){
  if(!current(g,t)){return {error:"La situación cambió. Volvé a elegir la acción."};}
  return fn();
 }
 function count(g){return THREADS.filter(t=>init(g).threads[t.id].confirmed).length;}
 function record(g,message){const s=init(g);s.history.unshift("Noche "+g.clock.night+": "+message);s.history=s.history.slice(0,20);bridge?.log?.(message);}
 function start(g){
  if(incapacitated(g))return false;
  const s=init(g);if(s.accepted||g.combat?.active)return false;
  s.accepted=true;record(g,"Comenzaste a contrastar documentos incongruentes del Principado, sin acusar todavía a nadie.");
  bridge?.save?.();bridge?.refresh?.();return true;
 }
 const sourceDifficulty=(g,t)=>Math.max(4,t.difficulty-(window.VTM_PARKER_POLITICS?.prologueBonus?.(g,t.place)||0));
 const submissionDifficulty=g=>Math.max(4,7-(window.VTM_PARKER_POLITICS?.prologueBonus?.(g,"elysee")||0));
 const guardianaMeeting=g=>window.VTM_ARCS?.waitPlan?.("guardiana",g.clock)||null;
 function investigate(g,id,token){
  if(!current(g,token))return {error:"La situación cambió. Volvé a elegir la acción."};
  if(incapacitated(g))return {error:incapacityText};
  const s=init(g),t=byId[id];
  if(!s.accepted||!t||s.threads[id].confirmed||g.combat?.active)return {error:"No podés seguir esa pista aquí."};
  const reason=sourceReason(g,t);if(reason)return {error:reason};
  const marker=g.clock.night+":"+id;
  if(s.attempts[marker])return {error:"Ya investigaste esa fuente esta noche."};
  s.attempts[marker]=true;
  const difficulty=sourceDifficulty(g,t),roll=bridge?.roll?.(t.attr,t.skill,difficulty)||{success:false,dice:[]};
  const found=!!roll.success;
  let message=found?t.success:t.fail;
  if(found){
   s.threads[id]={confirmed:true,night:g.clock.night};
   const story=window.VTM_STORY?.init?.(g);
   if(story&&!g.principado.credited)g.principado.credited={};
   if(story&&!g.principado.credited[id]){
    story.xp+=1;story.totalXp+=1;s.credited[id]=true;
    message+="\nExperiencia por contraste documental: +1 PX.";
   }
  }else{
   bridge?.exposure?.(3,"La consulta documental suscitó preguntas entre empleados mortales.");
  }
  record(g,t.name+": "+(found?"pista corroborada.":"sin corroboración."));
  bridge?.advance?.(12);bridge?.save?.();bridge?.refresh?.();
  bridge?.ask?.(found?"Referencia corroborada":"Fuente inconclusa",
    message+"\n\n"+t.attr+" + "+t.skill+" (dif. "+difficulty+"): ["+(roll.dice||[]).join(", ")+"]"+
    "\nLa prueba de una coincidencia no identifica por sí sola al responsable.",
    [{label:"Seguir investigando",action:menu}],"DOSSIER DEL PRINCIPADO");
  return {success:found,thread:id,found:count(g)};
 }
 function submit(g,token){
  if(!current(g,token))return {error:"La situación cambió. Volvé a elegir la acción."};
  if(incapacitated(g))return {error:incapacityText};
  const s=init(g);
  if(!s.accepted||s.dossier)return {error:"No hay un nuevo dossier pendiente."};
  if(count(g)<3)return {error:"Necesitás al menos tres fuentes independientes."};
  if(!(g.scene==="venue"&&g.venue==="elysee"&&g.access?.elysee)||g.combat?.active)
   return {error:"El informe sólo puede entregarse en el Elíseo con permiso de acceso."};
  const reason=audienceReason(g);if(reason)return {error:reason};
  if(s.informedNight===g.clock.night)return {error:"Ya solicitaste una revisión esta noche."};
  s.informedNight=g.clock.night;
  const roll=bridge?.roll?.("Carisma","Etiqueta",submissionDifficulty(g))||{success:false,dice:[]};
  let awarded=0;
  const earnedBefore=!!s.dossierRewarded;
  if(roll.success){
   s.dossier=true;
   record(g,"La Guardiana recibió tu dossier de incongruencias. No formuló acusaciones ni adelantó conclusiones.");
   const story=window.VTM_STORY?.init?.(g);
   if(story&&!earnedBefore){story.xp+=3;story.totalXp+=3;s.dossierRewarded=true;awarded=3;}
  }else record(g,"La Guardiana solicita revisar la presentación del dossier antes de registrarlo.");
  bridge?.advance?.(16);bridge?.save?.();bridge?.refresh?.();
  const text=roll.success?
   "La Guardiana recibe las referencias y exige una verificación independiente. Nadie queda acusado. En la corte empiezan a circular preguntas nuevas.\n\nPrólogo completado."+(awarded?" +"+awarded+" PX.":""):
   "La documentación es prometedora, pero su exposición ante la corte aún es confusa. Podés mejorar tu presentación en otra noche.";
  bridge?.ask?.(roll.success?"El dossier fue recibido":"Presentación aplazada",
   text,[{label:"Continuar",action:()=>{}}],"PRINCIPADO DE PARÍS");
  return {success:!!roll.success};
 }
 function nextObjective(g){
  const s=init(g);if(s.dossier)return "Dossier entregado: podés abrir la investigación de la conspiración del Principado.";
  if(!s.accepted)return "Abrí el expediente de coincidencias documentales, si querés iniciar esta investigación independiente.";
  const missing=3-count(g);if(missing>0)return "Necesitás "+missing+" fuente(s) más; revisá "+THREADS.filter(t=>!s.threads[t.id].confirmed).map(t=>t.context).join(", ")+ ".";
  const meeting=guardianaMeeting(g);return "Entregá el dossier en el Elíseo con permiso"+(meeting&&!meeting.present?" · Guardiana: noche "+meeting.night+" a las "+String(Math.floor(meeting.target/60)).padStart(2,"0")+":00":"")+". Acercate a la Guardiana y reservá 16 minutos de atención. Si la presentación falla, intentá otra noche.";
 }
 function summary(g){
  const s=init(g);
  return {accepted:s.accepted,dossier:s.dossier,
   found:count(g),total:THREADS.length,
   threads:THREADS.map(t=>({id:t.id,name:t.name,confirmed:s.threads[t.id].confirmed,context:t.context})),
   history:s.history.slice(0,6)};
 }
 function menu(){
  const g=bridge?.getGame?.();if(!g)return;
  const s=init(g),progress=summary(g);
  const options=[],token=capture(g);
  if(!s.accepted)options.push({label:"Comenzar a contrastar registros de París",action:()=>invoke(g,token,()=>{start(g);menu();})});
  else for(const t of THREADS){
   const key=g.clock.night+":"+t.id;
   if(!s.threads[t.id].confirmed&&(g.venue===t.place||g.district===t.place))
    options.push({label:"Investigar: "+t.name+" · "+t.attr+" + "+t.skill+" (dif. "+sourceDifficulty(g,t)+")"+(sourceDifficulty(g,t)<t.difficulty?" · referencia EP/47":"")+(sourceReason(g,t)?" · "+sourceReason(g,t):""),
      detail:s.attempts[key]?"Ya intentaste esta fuente esta noche.":sourceReason(g,t),disabled:!!s.attempts[key]||!!sourceReason(g,t),action:()=>invoke(g,token,()=>investigate(g,t.id,token))});
  }
  if(!s.dossier&&count(g)>=3&&g.scene==="venue"&&g.venue==="elysee"&&g.access?.elysee)
   options.push({label:"Presentar el dossier a la Guardiana · Carisma + Etiqueta (dif. "+submissionDifficulty(g)+")"+(submissionDifficulty(g)<7?" · referencia EP/47":"")+(audienceReason(g)?" · "+audienceReason(g):""),
    detail:s.informedNight===g.clock.night?"Ya presentaste una solicitud esta noche.":audienceReason(g),disabled:s.informedNight===g.clock.night||!!audienceReason(g),action:()=>invoke(g,token,()=>submit(g,token))});
  options.push({label:"Cerrar",action:()=>{}});
  const report=THREADS.map(t=>(s.threads[t.id].confirmed?"✓ ":"○ ")+t.name+
   " · "+t.context+"\n"+(s.threads[t.id].confirmed?t.success:t.premise+"\n"+(dialogueSources[t.id]?"Consultá al interlocutor en horario.":"Consultá los documentos en la mesa."))).join("\n\n");
  bridge?.ask?.("Crónica del Principado · El expediente de las coincidencias",
   "Prólogo de investigación documental. Las fechas y firmas discrepantes podrían no tener un origen común: no hay todavía una acusación fundamentada.\n\n"+
   "Fuentes corroboradas: "+progress.found+"/"+progress.total+
   " · dossier: "+(s.dossier?"entregado":"sin presentar")+
   "\n\n"+report+"\n\n"+nextObjective(g)+(incapacitated(g)?"\n\n"+incapacityText:""),
   incapacitated(g)?[{label:"Cerrar",action:()=>{}}]:options,"CONSPIRACIÓN · PRÓLOGO");
 }
 return Object.freeze({THREADS,bind,init,present,start,count,investigate,submit,summary,nextObjective,menu,sourceDifficulty,submissionDifficulty,sourceReason,audienceReason,version:"20.3"});
})();