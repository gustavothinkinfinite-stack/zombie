/* O2 presentation only: structured facts already calculated by the game. */
(function(root){
 "use strict";
 const str=x=>typeof x==="string"&&x.trim()?x:"";
 const finite=x=>Number.isFinite(x);
 const signed=n=>n>0?"+"+n:String(n);
 const validRoll=r=>!!r&&Array.isArray(r.dice)&&r.dice.every(n=>Number.isInteger(n)&&n>=1&&n<=10)&&finite(r.net);
 function decision(spec){
  if(!spec||!str(spec.label))return null;
  const check=[str(spec.attr),str(spec.skill)].filter(Boolean).join(" + ");
  const lines=[];
  if(check)lines.push(check+(finite(spec.difficulty)?" · Dificultad "+spec.difficulty:""));
  const forecast=spec.forecast||{};
  if(finite(forecast.dice)&&finite(forecast.chance))lines.push(forecast.dice+" dados · "+forecast.chance+"% "+(spec.resisted?"éxito inicial":"éxito"));
  else if(str(spec.forecast))lines.push(spec.forecast);
  if(spec.resisted)lines.push("Resistencia del objetivo");
  const costs=[];
  if(finite(spec.minutes))costs.push(spec.minutes+" min");
  if(finite(spec.blood)&&spec.blood>0)costs.push(spec.blood+" Vitae");
  if(finite(spec.will)&&spec.will>0)costs.push(spec.will+" Voluntad");
  if(costs.length)lines.push(costs.join(" · "));
  if(finite(spec.successRisk)&&finite(spec.failureRisk))lines.push("Exposición base · éxito "+signed(spec.successRisk)+" / fallo "+signed(spec.failureRisk));
  if(str(spec.note))lines.push(spec.note);
  if(str(spec.blocked))lines.push("No disponible: "+spec.blocked);
  return {title:spec.label,lines};
 }
 function result(spec){
  if(!spec||!validRoll(spec.roll)||!str(spec.narrative)||!["success","failure","partial"].includes(spec.outcome))return null;
  const r=spec.roll,outcome=spec.outcome;
  const title=outcome==="partial"?"Referencia parcial":outcome==="success"?(spec.verified?"Fuente contrastada":"Resultado favorable"):"Resultado adverso";
  const check=[str(spec.attr),str(spec.skill)].filter(Boolean).join(" + ");
  const stats=[{label:"Éxitos netos",value:String(r.net)}];
  if(finite(spec.difficulty))stats.push({label:"Dificultad",value:String(spec.difficulty)});
  if(finite(spec.minutes))stats.push({label:"Tiempo de la acción",value:spec.minutes+" min"});
  if(finite(spec.exposureDelta))stats.push({label:"Exposición aplicada",value:signed(spec.exposureDelta)});
  if(finite(spec.riskBase)&&spec.riskBase!==spec.exposureDelta)stats.push({label:"Exposición base",value:signed(spec.riskBase)});
  return {outcome,title,check,stats,dice:[...r.dice],botch:r.botch===true,narrative:spec.narrative,modifiers:str(r.modifiers),next:str(spec.next)};
 }
 function element(doc,tag,cls,content){const e=doc.createElement(tag);if(cls)e.className=cls;if(content!==undefined)e.textContent=content;return e;}
 function presentChoice(button,spec){
  if(!button||!button.ownerDocument)return false;
  const m=decision(spec);if(!m||!m.lines.length)return false;
  const doc=button.ownerDocument,original=button.textContent;
  // The original full label remains in the DOM and is the accessible name.
  // Same button, callback, disabled state and tab order; no nested controls.
  const legacy=element(doc,"span","noir-roll-sr",original);legacy.setAttribute("aria-hidden","true");
  button.setAttribute("aria-label",original);button.classList.add("noir-roll-choice");
  const visual=element(doc,"span","noir-roll-choice-content");visual.setAttribute("aria-hidden","true");
  visual.appendChild(element(doc,"strong","noir-roll-choice-title",m.title));
  for(const row of m.lines)visual.appendChild(element(doc,"span","noir-roll-choice-line",row));
  button.replaceChildren(legacy,visual);return true;
 }
 function reset(doc){
  const detail=doc.getElementById("noirRollOriginal"),raw=doc.getElementById("dialogText");
  if(detail&&raw&&detail.contains(raw)){detail.parentElement.insertBefore(raw,detail);detail.remove();}
  doc.getElementById("noirRollResult")?.remove();
  doc.querySelector("#dialog .dialogue-shell")?.classList.remove("noir-roll-active","noir-roll-result-active");
 }
 function presentResult(doc,spec){
  const m=result(spec),raw=doc.getElementById("dialogText");if(!m||!raw||!raw.parentElement)return false;
  const section=element(doc,"section","noir-roll-result");section.id="noirRollResult";section.dataset.outcome=m.outcome;section.setAttribute("aria-label","Resultado de la tirada");
  const heading=element(doc,"div","noir-roll-outcome",m.title);section.appendChild(heading);
  if(m.botch)section.appendChild(element(doc,"span","noir-roll-botch","Pifia en la tirada"));
  section.appendChild(element(doc,"p","noir-roll-narrative",m.narrative));
  if(m.check)section.appendChild(element(doc,"p","noir-roll-check",m.check));
  const stats=element(doc,"dl","noir-roll-stats");
  for(const s of m.stats){const cell=element(doc,"div","noir-roll-stat");cell.append(element(doc,"dt","",s.label),element(doc,"dd","",s.value));stats.appendChild(cell);}
  section.appendChild(stats);
  const dice=element(doc,"p","noir-roll-dice-label","Dados · valores obtenidos");section.appendChild(dice);
  const values=element(doc,"ol","noir-roll-dice");values.setAttribute("aria-label","Dados obtenidos");for(const v of m.dice)values.appendChild(element(doc,"li","noir-roll-die",String(v)));section.appendChild(values);
  if(m.modifiers)section.appendChild(element(doc,"p","noir-roll-modifiers",m.modifiers));
  if(m.next)section.appendChild(element(doc,"p","noir-roll-next",m.next));
  raw.before(section);const details=element(doc,"details","noir-roll-original");details.id="noirRollOriginal";
  const summary=element(doc,"summary","","Texto íntegro y detalle original");summary.setAttribute("tabindex","0");details.appendChild(summary);raw.before(details);details.appendChild(raw);
  doc.querySelector("#dialog .dialogue-shell")?.classList.add("noir-roll-active","noir-roll-result-active");return true;
 }
 function resetScroll(doc){for(const e of doc.querySelectorAll("#dialog .dialogue-shell,#dialog .dialog-main,#dialogOptions"))e.scrollTop=0;}
 const api=Object.freeze({decision,result,presentChoice,presentResult,reset,resetScroll});
 if(typeof module!=="undefined"&&module.exports)module.exports=api;
 if(root)root.VTM_NOIR_ROLL=api;
})(typeof window!=="undefined"?window:null);
