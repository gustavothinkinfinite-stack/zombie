"use strict";
/* Integración de escenas narrativas y progreso con el motor Canvas v0.6. */
window.VTM_STORY_UI=(()=>{
 const S=window.VTM_STORY,M=window.VTM_MECHANICS,D=window.VTM_DATA,N=window.VTM_NPCS,C=window.VTM_CONTENT;
 let api=null;
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 function bind(callbacks){api=callbacks;}
 function game(){return api?.getGame();}
 function openScene(location){
  const g=game(),scene=S.scenes[location.id];
  if(!g||!scene)return;
  S.init(g);
  const state=g.story.locations[location.id];
  const options=scene.paths.map(path=>{
   const reason=S.canAttempt(g,location.id,path);
   const ability=path.min?path.skill+" "+path.min:path.background?
    path.background+" "+path.minBackground:path.power?path.power+" "+path.minPower:"Libre";
   const rank=path.power?(g.character.disciplines[path.power]||0):0;
   const difficulty=Math.max(4,path.diff-(rank>=3?1:0));
   return {label:path.label+" · "+ability+" · "+path.attr+" + "+path.skill+
    " (dif. "+difficulty+")"+(path.power?" · "+S.powerCost(path)+" Sangre":"")+(path.moral?" · riesgo moral":"")+
    (reason?" · "+reason:""),disabled:!!reason,
    action:()=>attempt(location,path,difficulty)};
  });
  options.push({label:"Dejar el asunto por ahora",action:()=>{}});
  api.ask(scene.title,scene.intro+"\n\nCada estrategia depende de tu ficha y produce consecuencias distintas. Una tentativa por noche; la resolución exitosa queda guardada y no repite recompensas.\n\n"+
   (state?.success?"Asunto ya resuelto.":state?.night===g.clock.night?"Ya actuaste aquí esta noche.":"Decidí cómo intervenir.")+
   "\n\nHumanidad: "+g.character.humanity+"/10 · Experiencia: "+g.story.xp+" PX.",
   options,"DECISIONES DEL PERSONAJE");
 }
 function attempt(location,path,difficulty,guard=null){
  const g=game();if(!g||(guard&&!guard())||S.canAttempt(g,location.id,path))return;
  const roll=api.roll(path.attr,path.skill,difficulty);
  if(guard&&!guard())return;
  const result=S.resolve(g,location.id,path.id,roll);
  if(!result)return;
  let consequence="";
  if(result.injury){
   const T=window.VTM_TACTICS;
   if(result.injurySoak&&T){const absorbed=T.soak(g,"contundente",result.injury);if(absorbed.damage)T.deal(g,absorbed.damage,"contundente");
    consequence+="\nFortaleza: absorción "+absorbed.soaked+"; daño recibido "+absorbed.damage+".";
   }else{M.init(g).health=Math.max(0,g.mechanics.health-result.injury);
    consequence+="\nDaño: perdés "+result.injury+" punto de Salud.";}

  }
  if(result.powerCost)consequence+="\nSangre gastada: "+result.powerCost+".";
  if(result.terror){
   // Inquietud ante indicios ocultistas no equivale automáticamente a Rötschreck.
   const fear=S.fearTest(g);
   consequence+="\nCoraje ["+fear.roll.dice.join(", ")+"]: "+(fear.afraid?"el miedo te hace perder Voluntad.":"resistís la inquietud.");
  }
  if(result.moral){
   const moral=S.moralTest(g,result.moral);
   consequence+="\nConciencia ["+moral.roll.dice.join(", ")+"]: "+(moral.degeneration?
     "perdés 1 punto de Humanidad.":"no perdés Humanidad, aunque tu acción deja huella.");
  }
  if(result.exposure)api.exposure(result.exposure,"Consecuencias de "+location.name+".");
  if(result.faction)api.faction(result.faction,5,"Interviniste en "+location.name+".");
  const npc=N.byLocation[location.id];
  if(npc){
   g.npcRelations=g.npcRelations||{};
   g.npcRelations[npc.id]=clamp((g.npcRelations[npc.id]||0)+result.trust,-3,3);
  }
  if(result.success){
   if(g.activeQuest==="archivos"&&!g.readyReport&&C.investigation.sources[location.id]&&
     !g.arc.clues.includes(location.id)){
    g.arc.clues.push(location.id);
    consequence+="\nConseguiste una pista para el caso Dupont ("+g.arc.clues.length+"/2).";
   }
   for(const sq of Object.values(g.sideQuests||{})){
    if(sq.status==="active" && window.VTM_ARCS.personal[sq.id]?.target===location.id)sq.prepared=true;
   }
  }
  api.log(location.name+" · "+path.label+": "+(result.success?"resuelto":"fracaso")+".");
  api.advance(18);api.refresh();api.save();
  api.ask(result.success?"Un avance en la investigación":"Nuevas complicaciones",
   result.text+"\n\n"+path.attr+" + "+path.skill+" (dif. "+difficulty+") · ["+roll.dice.join(", ")+
   "] · "+roll.net+" éxitos."+(roll.modifiers?"\nModificadores: "+roll.modifiers+".":"")+
   consequence+(result.experience?"\nExperiencia ganada: +"+result.experience+" PX.":"")+
   (result.success?"\nLa resolución queda registrada permanentemente.":"\nPodés regresar otra noche e intentar otra estrategia.")+
   "\n\nHumanidad "+g.character.humanity+"/10 · Salud "+M.init(g).health+"/7 · PX "+g.story.xp+".",
   [{label:"Continuar",action:()=>{}}],"RESULTADO PERSISTENTE");
 }
 function faunaOptions(g){
  const F=window.VTM_FAUNA;
  if(!F?.context(g))return {text:"",options:[]};
  const observed=S.faunaView(g),rank=g.character?.disciplines?.Animalismo||0,status=g.story?.locations?.tuneles;
  const text=observed.state==="rest"?"Tres ratas pequeñas se mueven junto al desagüe.": "El desagüe está silencioso; no hay ratas a la vista.";
  if(status?.success||status?.night===g.clock.night||!g.embraced||rank<1)return {text,options:[]};
  const owner=g,n=g.clock.night,m=g.clock.minutes;
  const current=()=>game()===owner&&g.clock.night===n&&g.clock.minutes===m&&F.context(g);
  const loc=D.locations.find(l=>l.id==="tuneles"),path=F.path(),options=[];
  if(!loc||!path)return {text,options};
  if(observed.state==="rest"){
   const reason=F.consultReason(g),difficulty=Math.max(4,path.diff-(rank>=3?1:0)),guard=()=>current()&&!F.consultReason(g);
   options.push({label:"Consultar a las ratas · Animalismo I · "+path.attr+" + "+path.skill+" (dif. "+difficulty+") · "+S.powerCost(path)+" Vitae · 18 min"+(reason?" · "+reason:""),disabled:!!reason,action:()=>{if(guard())attempt(loc,path,difficulty,guard);}});
  }else if(rank>=2){
   const reason=F.callReason(g);
   options.push({label:"Convocar a las ratas · Animalismo II · Carisma + Trato con Animales (dif. 7) · 1 Vitae · 10 min"+(reason?" · "+reason:""),disabled:!!reason,action:()=>{
    if(!current()||F.callReason(g))return;
    const roll=api.roll("Carisma","Trato con Animales",7);
    if(!current()||F.callReason(g))return;
    const result=F.invoke(g,roll);if(!result)return;
    api.log("Animalismo II · "+(result.success?"Acudieron algunas ratas.":"La llamada quedó sin respuesta."));
    api.advance(result.minutes);api.refresh();api.save();
    if(game()===owner&&g.clock.night===n)F.markVisual(g,api.visualTime?.());
    const follow=faunaOptions(g);
    api.ask("La llamada de la sangre",result.text+"\n\nCarisma + Trato con Animales (dif. 7) · ["+roll.dice.join(", ")+"] · "+roll.net+" éxitos.\nVitae gastada: 1 · 10 minutos. La convocatoria no concede una pista ni resuelve el asunto.",[...follow.options,{label:"Continuar el recorrido",action:()=>{}}],"ANIMALISMO II");
   }});
  }
  return {text,options};
 }
 function training(){
  const g=game();if(!g)return;S.init(g);
  if(S.initialDisciplinesPending(g)){api.ask("Primeros dones de la sangre","Antes de invertir PX, completá la asignación inicial de tus tres círculos. Volvé al juego para retomar la ceremonia.",[{label:"Continuar",action:()=>{}}],"PROGRESIÓN");return;}
  const categories=["Atributo","Habilidad","Virtud","Humanidad","Voluntad"];
  if(g.embraced)categories.push("Disciplina");
  api.ask("Experiencia y aprendizaje","Puntos de experiencia disponibles: "+g.story.xp+
   " · Obtenidos: "+g.story.totalXp+".\nLos rasgos crecen mediante experiencia ganada en escenas y encargos. Los cambios quedan guardados."+(S.developmentGuidance(g)?"\n\n"+S.developmentGuidance(g):"")+(g.embraced?"\nLas Disciplinas requieren práctica y consolidación en otra noche; los demás rasgos se mejoran directamente.":""),
   (S.trainingPlan(g)?[{label:"Continuar aprendizaje de Disciplina",action:disciplineProgress}]:[]).concat(categories.map(cat=>({label:"Mejorar "+cat,action:()=>trainingCategory(cat)})))
    .concat([{label:"Cerrar",action:()=>{}}]),"PROGRESIÓN");
 }
 function trainingCategory(category){
  const g=game(),c=g.character;
  if(category==="Disciplina"&&S.trainingPlan(g))return disciplineProgress();
  const entries=category==="Atributo"?Object.keys(c.attr):category==="Habilidad"?Object.keys(c.skills):
   category==="Virtud"?Object.keys(c.virtues):category==="Disciplina"?[...new Set([...D.clans[c.clan].disciplines,...Object.keys(c.disciplines||{}).filter(n=>c.disciplines[n]>0)])]:
   [category];
  const values={Atributo:c.attr,Habilidad:c.skills,Virtud:c.virtues,Disciplina:c.disciplines};
  const options=entries.map(name=>{
   const current=values[category]?values[category][name]||0:category==="Humanidad"?c.humanity:c.willpower;
   const price=S.xpPrice(c,category,name,g.embraced);
   const reason=category==="Disciplina"?S.disciplineTrainingReason(g,name):null;
   const known=category==="Disciplina"?window.VTM_TACTICS?.POWERS?.[name]?.[current]?.[0]:null;
   return {label:name+" "+current+" → "+(current+1)+(price===null?" · máximo":" · "+price+" PX")+(known?" · "+known:"")+(reason?" · "+reason:""),
    disabled:!price||g.story.xp<price||!!reason,action:()=>category==="Disciplina"?startDiscipline(name):improve(category,name)};
  });
  options.push({label:"Regresar",action:training});
  api.ask("Mejorar "+category,"Experiencia actual: "+g.story.xp+" PX. Sólo se habilitan los rasgos que podés pagar.",
   options,"APRENDIZAJE");
 }
 function startDiscipline(name){
  const g=game(),reason=S.disciplineTrainingReason(g,name);if(reason)return;
  const price=S.xpPrice(g.character,"Disciplina",name,true),rank=(g.character.disciplines?.[name]||0)+1,night=g.clock.night,minute=g.clock.minutes,scene=g.scene;
  const power=window.VTM_TACTICS?.POWERS?.[name]?.[rank-1];
  const own=S.clanPowers(g).includes(name);
  api.ask("Aprender "+name+" "+rank,
   (own?"Tu Domitor te orientará en este don de tu clan.":"Practicás un don previamente aprendido, sin adquirir una Disciplina externa nueva.")+
   "\nSesión: "+(g.story?.mentorBond?.guidance&&own?"20":"25")+" minutos y 1 Vitae. Comprometés "+price+" PX ahora; el círculo se consolida en el refugio desde la noche siguiente. No hay PX nuevos por practicar."+
   (power?"\nPróximo don: "+power[0]+". "+power[3]:""),
   [{label:"Comenzar sesión de aprendizaje",action:()=>{if(game()!==g||g.clock.night!==night||g.clock.minutes!==minute||g.scene!==scene)return;const t=S.startDisciplineTraining(g,name);if(!t)return;api.log("Iniciaste el aprendizaje de "+name+(t.guidance?" con la orientación ganada de tu Domitor.":"."));api.advance(t.minutes);api.refresh();api.save();disciplineProgress();}},{label:"Volver",action:()=>trainingCategory("Disciplina")}],"DESARROLLO DE LA SANGRE");
 }
 function disciplineProgress(){
  const g=game(),t=S.trainingPlan(g);
  if(!t)return training();
  const reason=S.finishTrainingReason(g),opts=[];
  opts.push({label:"Consolidar el círculo · 15 min"+(reason?" · "+reason:""),disabled:!!reason,action:()=>{
   if(game()!==g)return;const out=S.finishDisciplineTraining(g);if(!out)return;
   api.log("Consolidaste "+out.name+" "+out.value+".");api.advance(out.minutes);api.refresh();api.save();
   api.ask("Círculo aprendido",out.name+" sube a "+out.value+". Ya podés utilizar las acciones de ese rango. Verificá la ficha y las escenas correspondientes.",[{label:"Continuar",action:()=>{}}],"DESARROLLO");
  }});
  opts.push({label:"Cancelar aprendizaje y recuperar "+t.cost+" PX (no la Vitae)",action:()=>{
   if(game()!==g)return;const out=S.cancelDisciplineTraining(g);if(!out)return;api.log("Cancelaste el aprendizaje; recuperaste "+out.refund+" PX.");api.refresh();api.save();training();
  }});
  opts.push({label:"Volver al juego",action:()=>{}});
  api.ask("Aprendizaje en curso",S.developmentGuidance(g)+"\nLos dones actuales no cambian hasta consolidar el círculo. La Vitae utilizada no se devuelve.",opts,"PROGRESIÓN · DISCIPLINAS");
 }
 function improve(category,name){
  const g=game(),result=S.improve(g,category,name);
  if(!result)return;
  if(category==="Voluntad"||(category==="Virtud"&&name==="Coraje")){
   M.init(g).will=Math.min(g.character.willpower,g.mechanics.will+1);
  }
  api.log("Aumentaste "+category+" · "+name+" a "+result.value+" (−"+result.cost+" PX).");
  api.refresh();api.save();
  api.ask("Aprendizaje completado",name+" sube a "+result.value+". Gastaste "+result.cost+
   " PX; quedan "+result.remaining+" PX.",
   [{label:"Seguir aprendiendo",action:()=>trainingCategory(category)},{label:"Continuar",action:()=>{}}],
   "PROGRESIÓN");
 }
 function checkHunger(){
  const g=game();if(!g||!g.embraced)return null;
  const outcome=S.frenzyTest(g);
  if(outcome?.frenzy){
   api.exposure(8,"La Bestia se impuso durante una caza desesperada.");
   api.log("Autocontrol fallido: la Bestia domina tus instintos temporalmente.");
  }else if(outcome)api.log("Autocontrol: resististe el impulso de la Bestia.");
  return outcome;
 }
 function summary(){
  const g=game();return g?"Humanidad "+g.character.humanity+"/10 · Experiencia "+S.init(g).xp+" PX":"";
 }
 return {bind,openScene,faunaOptions,training,disciplineProgress,checkHunger,summary};
})();