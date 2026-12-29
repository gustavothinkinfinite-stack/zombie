"use strict";
/* Crónicas de París 1.0 — diálogos políticos, libro de deudas y favores.
   Las decisiones respetan las ubicaciones reales de los PNJ. */
window.VTM_POLITICS_UI=(()=>{
 const P=window.VTM_POLITICS,D=window.VTM_DATA,N=window.VTM_NPCS;
 let bridge=null;
 function bind(api){bridge=api;}
 function g(){return bridge?.getGame();}
 function dialog(title,message,options,label="CORTE DE PARÍS"){bridge.ask(title,message,options,label);}
 function persist(){bridge.refresh();bridge.save();}
 function ledger(){
  const game=g();if(!game)return;
  const data=P.init(game),rep=P.respect(game);
  const credits=Object.entries(P.PLAYERS).map(([id,n])=>{
   const debt=P.activeDebt(game,id),task=data.errands[id],known=game.knownNpcs?.includes(id);
   return n.name+": "+data.credits[id]+" favor(es)"+(debt?" · deuda hasta noche "+debt.dueNight+(debt.overdue?" (VENCIDA)":""):"")+
    (task?" · encargo "+(task.status==="active"?"en curso":task.status==="ready"?"listo para entregar":"terminado"):"")+
    (known?" · conocido":"");
  }).join("\n");
  const recent=data.history.slice(0,8).map(h=>"Noche "+h.night+": "+(P.PLAYERS[h.npc]?.name||"Corte")+" — "+h.reason).join("\n");
  const agenda=P.agenda(game),placeName=id=>D.locations.find(x=>x.id===id)?.name||id;
  const night=game.clock.night,minute=game.clock.minutes,scene=game.scene,venue=game.venue,current=()=>g()===game&&game.clock.night===night&&game.clock.minutes===minute&&game.scene===scene&&game.venue===venue;
  const options=[];
  for(const row of agenda){
   if(row.kind==="debt"&&row.canSettle)options.push({label:"Saldar ahora la deuda con "+row.name,action:()=>settle(row.npc)});
   if(row.kind==="debt"&&row.canCompensate)options.push({label:"Proponer compensación a "+row.name,action:()=>compensationMenu(row.npc)});
   if(row.kind==="followup"&&row.canAct)options.push({label:row.closeOnly?"Consultar el cierre del compromiso en Saint-Denis":"Volver a escuchar a los vecinos de Saint-Denis",action:()=>{if(current())witnessFollowup();}});
   if(row.kind==="errand"&&row.canAct){
    if(row.ready)options.push({label:"Informar del encargo a "+row.name,action:()=>npcMenu(row.npc)});
    else options.push({label:"Investigar ahora: "+row.title,action:()=>{if(row.npc!=="lucien"||current())investigate(row.npc);}});
   }
  }
  options.push({label:"Cerrar el libro",action:()=>{}});
  const schedule=row=>row.meeting&&!row.meeting.present?" · próxima atención noche "+row.meeting.night+" a las "+String(Math.floor(row.meeting.target/60)).padStart(2,"0")+":00":"";
  const upcoming=agenda.map(row=>(row.kind==="debt"?row.name+" · "+row.status+" · noche "+row.dueNight+" · "+placeName(row.place)+" · "+row.task:row.title+" · "+row.status+" · "+placeName(row.place))+schedule(row)+(row.guidance?" · "+row.guidance:"")).join("\n");
  dialog("Libro de favores y deudas",
   "Prestigio social local: "+rep.rank+" ("+rep.score+"). No equivale a un cargo formal de la Camarilla.\n\n"+
   "Prioridades de la noche:\n"+(upcoming||"No tenés obligaciones activas.")+"\n\n"+credits+"\n\nMovimientos recientes:\n"+(recent||"No se han establecido compromisos.")+
   "\n\nLas deudas no saldadas durante tres noches acaban deteriorando la confianza y la reputación.",
   options,"OBLIGACIONES DEL PRINCIPADO");
 }
 function npcMenu(id){
  const game=g(),n=P.PLAYERS[id];
  if(!game||!n)return;
  if(game.scene!=="venue"||game.venue!==n.place)return;
  if(!P.present(game,id)){const when=P.meetingPlan(game,id);return dialog(n.name,"El interlocutor no está atendiendo. Volvé al lugar durante su horario"+(when?" (noche "+when.night+" a las "+String(Math.floor(when.target/60)).padStart(2,"0")+":00)":"")+". Podés esperar en el lugar o explorar otros asuntos.",[{label:"Consultar obligaciones",action:ledger}]);}
  const data=P.init(game),trust=P.trust(game,id),debt=P.activeDebt(game,id),task=data.errands[id];
  const options=[];
  if(!task){
   const blocked=P.canEarn(game,id);
   options.push({label:"Ofrecer un servicio a cambio de un favor"+(blocked?" · "+blocked:""),
     disabled:!!blocked,action:()=>accept(id)});
  }else if(task.status==="active")options.push({label:"Recordar el servicio pendiente: "+n.errand.title,
    action:()=>dialog(n.errand.title,n.errand.mission+"\n\nDestino: "+(D.locations.find(x=>x.id===n.errand.target)?.name||n.errand.target),
      [{label:"Comprendido",action:()=>{}}],"ENCARGO POLÍTICO")});
  else if(task.status==="ready"){
   options.push({label:"Entregar el servicio y cobrar un favor",action:()=>report(id,"credit")});
   if(debt)options.push({label:"Entregar el servicio para saldar tu deuda",action:()=>report(id,"settle")});
  }
  if(id==="lucien"&&P.witnessAftermath(game))options.push({label:"Preguntar cómo quedaron los testigos",action:()=>dialog("Después de los testimonios",P.witnessAftermath(game).message,[{label:"Volver a negociar",action:()=>npcMenu(id)}])});
  options.push({label:"Pedir protección, información o mediación",action:()=>requestMenu(id)});
  if(debt&&data.credits[id]>0)options.push({label:"Saldar una deuda con un favor ganado",action:()=>settle(id)});
  if(debt&&data.credits[id]===0&&task?.status!=="ready"){const blocked=P.compensationReason(game,id);options.push({label:"Proponer un servicio compensatorio"+(blocked?" · "+blocked:""),disabled:!!blocked,action:()=>compensationMenu(id)});}
  options.push({label:"Consultar tus obligaciones con "+n.name,action:ledger});
  options.push({label:"Despedirte",action:()=>{}});
  dialog("Negociar con "+n.name,
   "Relación: "+trust+" · Reputación con "+(window.VTM_ARCS.factions[n.faction]?.name||n.faction)+
   ": "+(game.factions[n.faction]||0)+" · Favores a cobrar: "+data.credits[id]+
   (debt?"\nDeuda abierta por "+P.SERVICES[debt.service]?.label+
    " · vencimiento noche "+debt.dueNight+(debt.overdue?" · VENCIDA":""):"\nNo le debés ningún servicio.")+
   "\n\nLas promesas son personales: cada personaje registra sus propias deudas, y una reputación mala puede cerrar opciones.",
   options,"NEGOCIACIÓN VAMPÍRICA");
 }
 function accept(id){
  const game=g(),result=P.accept(game,id);
  if(result.error)return;
  bridge.log("Nuevo compromiso con "+P.PLAYERS[id].name+": "+result.title+".");
  persist();
  dialog("Servicio aceptado",result.mission+
   "\n\nBuscá pruebas en "+(D.locations.find(x=>x.id===result.target)?.name||result.target)+
   ". Después regresá con "+P.PLAYERS[id].name+".",
   [{label:"Empezar la investigación",action:()=>{}}],"ENCARGO A CAMBIO DE FAVOR");
 }
 function investigate(id,path=null){
  const game=g(),n=P.PLAYERS[id],task=P.tasksAt(game,game.venue).find(t=>t.id===id);
  if(!task||task.blocked)return;
  const paths=P.investigationPaths(game,id),time=game.clock.night,minute=game.clock.minutes,place=game.venue,scene=game.scene;
  if(!path&&id==="lucien"){
   return dialog(task.title,"Los vecinos de Saint-Denis hablan en voz baja. Uno recuerda el altercado; otro duda de las versiones que circulan. Nadie quiere repetir acusaciones sin fundamento. El objetivo de Lucien es corroborar la secuencia, no decidir culpabilidades. Cada vía comparte un intento por noche.",
    [...paths.map(o=>({label:o.label+" · "+o.attr+" + "+o.skill+" (dif. "+o.difficulty+") · "+o.minutes+" min"+(o.cost?" · "+o.cost+" Vitae":""),action:()=>{if(g()===game&&game.clock.night===time&&game.clock.minutes===minute&&game.scene===scene&&game.venue===place&&P.investigationPaths(game,id).some(x=>x.id===o.id))investigate(id,o.id);}})),{label:"Dejarlo para otra noche",action:()=>{}}],"TESTIGOS SIN INTIMIDACIÓN");
  }
  const selected=paths.find(o=>o.id===(path||"ordinary"));if(!selected)return;
  const roll=bridge.roll(selected.attr,selected.skill,selected.difficulty);
  const result=P.investigate(game,id,roll,selected.id);
  if(result.error)return;
  bridge.log((result.success?"Se resolvió":"Falló")+" la investigación para "+n.name+".");
  bridge.advance(result.minutes||14);persist();
  dialog(result.success?"Pruebas recuperadas":"Investigación sin resultados",
   result.description+"\n\nTirada "+selected.attr+" + "+selected.skill+" (dif. "+selected.difficulty+") ["+
   roll.dice.join(", ")+"] · "+roll.net+" éxitos."+(result.cost?" · Vitae gastada "+result.cost:"")+
   (result.success?"\n\nRegresá con "+n.name+" para entregar el servicio.":"\n\nPodés volver a intentarlo otra noche. La consulta elevó tu exposición."),
   [{label:"Continuar",action:()=>{}}],"INVESTIGACIÓN POLÍTICA");
 }
 function witnessFollowup(){
  const game=g(),state=P.witnessAftermath(game);if(!state?.available)return;
  const night=game.clock.night,minute=game.clock.minutes,scene=game.scene,venue=game.venue;
  dialog("Los testigos de Saint-Denis","Volviste después de entregar el informe. Una persona recuerda que la escuchaste; otra todavía teme que sus palabras se conviertan en una acusación. No estás obligado a continuar. Podés dedicar tiempo a recomponer el vínculo sin obtener nuevos favores. Escuchar requiere 25 minutos; asumir una tarea, 20 minutos y 1 Voluntad. "+(P.witnessWorkReason(game,20)||""),
   [...P.witnessAftermathChoices(game).map(o=>({label:o.label,action:()=>{
    if(g()!==game||game.clock.night!==night||game.clock.minutes!==minute||game.scene!==scene||game.venue!==venue||!P.witnessAftermathChoices(game).some(x=>x.id===o.id))return;
    const r=P.resolveWitnessAftermath(game,o.id,o.id==="close"?null:bridge.roll(o.attr,o.skill,o.difficulty));if(!r)return;
    bridge.log(r.message);if(r.minutes)bridge.advance(r.minutes);persist();
    dialog("La ciudad recuerda",r.message,[{label:"Continuar",action:()=>{}}],"EPÍLOGO · SAINT-DENIS");
   }})),{label:"Volver más tarde",action:()=>{}}],"SERVICIO COMPLETADO · CONSECUENCIAS");
 }
 function report(id,mode){
  const game=g(),result=P.report(game,id,mode);
  if(result.error)return;
  bridge.log(result.description);
  bridge.advance(8);persist();
  dialog("Obligación cumplida",result.description+
   "\n\nTu vínculo con "+P.PLAYERS[id].name+" mejora, al igual que la reputación en su facción.",
   [{label:"Continuar en la corte",action:()=>npcMenu(id)}],"CRÉDITO Y DEUDA");
 }
 function settle(id){
  const game=g(),result=P.settle(game,id);
  if(result.error)return;
  bridge.log(result.description);bridge.advance(4);persist();
  dialog("Deuda saldada",result.description,
   [{label:"Regresar",action:()=>npcMenu(id)}],"OBLIGACIONES CUMPLIDAS");
 }
 function compensationMenu(id){
  const game=g(),n=P.PLAYERS[id],error=P.compensationReason(game,id);
  if(error)return dialog("Compensación pendiente",error,[{label:"Regresar",action:()=>npcMenu(id)}]);
  const actions=[
   {id:"account",label:"Exponer cuentas y asumir tu obligación",attr:"Carisma",skill:"Etiqueta",diff:7},
   {id:"service",label:"Organizar un servicio acotado",attr:n.errand.attr,skill:n.errand.skill,diff:n.errand.difficulty}
  ];
  dialog("El precio de una promesa","No te quedan favores con "+n.name+". Podés dedicar tiempo de la noche a compensar tu obligación sin reclamar nuevos créditos. No se modifica la fecha original ni se borra el incumplimiento. Una propuesta por noche, 30 minutos.",
   [...actions.map(a=>({label:a.label+" · "+a.attr+" + "+a.skill+" (dif. "+a.diff+")",action:()=>{
    if(P.compensationReason(game,id))return;
    const roll=bridge.roll(a.attr,a.skill,a.diff),r=P.compensation(game,id,a.id,roll);
    if(r.error)return;
    bridge.log(r.description);bridge.advance(r.minutes);persist();
    dialog(r.success?"Obligación compensada":"Propuesta insuficiente",r.description+"\n\nTirada: ["+roll.dice.join(", ")+"]",
     [{label:"Regresar",action:()=>npcMenu(id)}],"OBLIGACIÓN PERSONAL");
   }})),{label:"Volver a negociar",action:()=>npcMenu(id)}],"CONSECUENCIAS · FAVORES");
 }
 function requestMenu(id){
  const game=g(),n=P.PLAYERS[id],credits=P.init(game).credits[id];
  const options=[];
  for(const service of n.services){
   const rules=P.SERVICES[service];
   const creditBlock=P.availability(game,id,service,"credit");
   const debtBlock=P.availability(game,id,service,"debt");
   options.push({label:rules.label+" · cobrar 1 favor"+(creditBlock?" · "+creditBlock:""),
    disabled:!!creditBlock,action:()=>request(id,service,"credit")});
   options.push({label:rules.label+" · contraer una deuda"+(debtBlock?" · "+debtBlock:""),
    disabled:!!debtBlock,action:()=>request(id,service,"debt")});
  }
  options.push({label:"Regresar a "+n.name,action:()=>npcMenu(id)});
  dialog("Favores de "+n.name,
   "Favores ganados con "+n.name+": "+credits+
   ". Consumir un favor no genera una deuda. Pedir un servicio a crédito sí: tendrás tres noches para saldar la obligación y puede perjudicarte incumplirla.\n\n"+
   n.services.map(s=>P.SERVICES[s].label+": "+P.SERVICES[s].description).join("\n"),
   options,"INTERCAMBIO DE FAVORES");
 }
 function request(id,service,mode){
  const game=g(),out=P.request(game,id,service,mode);
  if(out.error)return;
  bridge.log(P.PLAYERS[id].name+" prestó un favor: "+P.SERVICES[service].label+".");
  bridge.advance(8);persist();
  dialog("El precio de la influencia",out.description+
   "\n\n"+(mode==="credit"?"Gastaste un favor que tenías a cobrar.":"Ahora debés un favor a "+P.PLAYERS[id].name+
   ". Cumplí su encargo o saldá la deuda antes de la noche "+out.debt.dueNight+".")+
   (out.exposure?"\nTu exposición cambió "+out.exposure+".":"")+
   (out.access?"\nConseguiste una referencia reconocible: "+out.access+".":""),
   [{label:"Continuar la conversación",action:()=>npcMenu(id)}],"COMPROMISO POLÍTICO");
 }
 return {bind,ledger,npcMenu,investigate,witnessFollowup,accept,report,settle,compensationMenu,requestMenu};
})();