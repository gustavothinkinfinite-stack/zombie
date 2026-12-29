"use strict";
/* V0.9: poderes contextuales de exploración, conversaciones y comercio. */
window.VTM_WORLD_POWERS_UI=(()=>{
 const W=window.VTM_WORLD_POWERS;
 let bridge=null;
 function bind(api){bridge=api;}
 function menu(){
  const game=bridge?.getGame();
  if(!game)return;
  if(!game.embraced){
   bridge.ask("Disciplinas de exploración","Los ghouls todavía no pueden utilizar estas técnicas. Sólo estarán disponibles después del Abrazo.",
    [{label:"Regresar",action:bridge.actions}],"SANGRE Y PODER");return;
  }
  const ctx=W.context(game);
  if(!ctx){bridge.ask("Sin objetivo sobrenatural",
    "Necesitás estar dentro de un establecimiento, en un lugar de investigación o recorriendo un barrio para aplicar estos poderes.",
    [{label:"Regresar",action:bridge.actions}],"DISCIPLINAS");return;}
  const night=game.clock.night,minute=game.clock.minutes,catalog=W.catalog(game),guidance=catalog.filter(rule=>rule.mode==="contextual").map(rule=>rule.label+": "+rule.reason),opts=catalog.filter(rule=>rule.mode!=="contextual").map(rule=>({
   label:window.VTM_STORY?.decisionLabel?.({label:(rule.discipline?rule.name:rule.name+" "+(game.character.disciplines[rule.name]||0))+" · "+rule.label,attr:rule.attr,skill:rule.skill,difficulty:rule.difficulty,forecast:!rule.reason&&rule.attr?bridge.forecast?.(rule.attr,rule.skill,rule.difficulty):null,resisted:!!rule.resist,minutes:rule.minutes||8,blood:rule.cost,successRisk:rule.successRisk,failureRisk:rule.failureRisk,moral:rule.moral,passive:rule.mode==="passive",blocked:rule.mode==="passive"?null:rule.reason})||rule.name+" · "+rule.label+" · "+rule.cost+" Sangre"+(rule.reason?" · "+rule.reason:""),
   disabled:!!rule.reason,action:()=>{const now=bridge.getGame(),current=W.context(now);if(now===game&&now.clock.night===night&&now.clock.minutes===minute&&current?.kind===ctx.kind&&current.id===ctx.id)perform(rule.name);}
  }));
  opts.push({label:"Volver a acciones sin usar Vitae",action:bridge.actions});
  opts.push({label:"Cerrar",action:()=>{}});
  bridge.ask("Los poderes en "+ctx.label,
   "Cada opción muestra sus requisitos y coste real. Éxito/fallo indican exposición base antes de cobertura; si hay resistencia, el porcentaje es sólo la tirada inicial. Los poderes mentales requieren acercarte al encargado mortal; los pasivos no consumen activación. Podés seguir usando habilidades normales sin Vitae.\n\n"+
   "Sangre disponible: "+game.mechanics.blood+"/10."+(guidance.length?"\n\n"+guidance.join("\n"):""),
   opts,"DISCIPLINAS EN EL MUNDO");
 }
 function perform(name){
  const game=bridge?.getGame(),rule=W.RULES[name];
  if(!game||!rule||W.available(game,name))return;
  const roll=bridge.roll(rule.attr,rule.skill,rule.difficulty);
  const result=W.use(game,name,roll);
  if(result.error)return;
  if(result.exposure)bridge.exposure(result.exposure,"Consecuencias de "+name+" en "+result.place+".");
  bridge.observedPower?.(result.name||name,result);
  bridge.log(name+": "+(result.success?"intervención lograda":"efecto fallido")+". Sangre gastada: "+result.cost+".");
  const minutes=rule.minutes||8;
  bridge.advance(minutes);bridge.refresh();bridge.save();
  const outcome=window.VTM_STORY?.decisionOutcome?.({...result,minutes});
  let detail=result.description+(outcome?"\n\n"+outcome:"")+"\n\n"+rule.attr+" + "+rule.skill+" (dif. "+rule.difficulty+
   "): ["+result.roll.dice.join(", ")+"] · "+result.roll.net+" éxitos.";
  if(result.defense)detail+="\nResistencia mortal: ["+result.defense.dice.join(", ")+"] · "+result.defense.net+" éxitos.";
  if(result.clue)detail+="\n\nIndicio: "+result.clue;
  if(result.discount)detail+="\nTrato favorable en este comercio esta noche: "+Math.round(result.discount*100)+" % adicional.";
  if(result.humanity)detail+="\nConciencia: ["+result.humanity.roll.join(", ")+"] · "+
    (result.humanity.degeneration?"Humanidad reducida a "+result.humanity.value+".":"Conservás tu Humanidad.");
  detail+="\n\nSangre restante: "+game.mechanics.blood+"/10.";
  bridge.ask(result.success?"Efecto sobrenatural":"Poder resistido o fallido",detail,
    [{label:"Intentar otro poder",action:menu},{label:"Continuar",action:()=>{}}],"ACCIONES SOBRENATURALES");
 }
 return {bind,menu,perform};
})();