"use strict";
/* Contextual Animalismo at the existing T1 drain. Explicit integration gate; no network authority. */
window.VTM_FAUNA=(()=>{
 const S=window.VTM_STORY;
 const CALL_MIN=10,CONSULT_MIN=18;
 const transient=new WeakMap(), FX_SECONDS=.8;
 const capability=()=>window.VTM_FAUNA_CAPABILITIES?.tunelesDrain===true&&!!window.VTM_URBAN_LAYOUT?.byId?.tuneles?.anchors?.desague;
 const clock=g=>{const m=g?.clock?.minutes;return Number.isInteger(m)&&m>=0&&m<1440&&(m>=1080||m<360)?(m<360?m+1440:m):null;};
 const inDistrict=g=>g?.scene==="district"&&g.district==="tuneles";
 const record=g=>{const r=g?.story?.faunaDrain;return r&&r.night===g?.clock?.night&&Number.isInteger(r.night)&&r.night>0&&Number.isInteger(r.at)&&r.at>=1080&&r.at<1800&&typeof r.success==="boolean"?r:null;};
 const hidden=()=>({state:"hidden",progress:0});
 function stableView(g){
  const t=clock(g);if(!capability()||!inDistrict(g)||t===null)return hidden();
  const r=record(g),end=r?.at+CALL_MIN;
  if(r&&Number.isInteger(r.at)&&r.at<=t&&r.at>=1080&&r.at<1800){
   if(t<end)return hidden();
   return r.success?{state:"rest",progress:1}:hidden();
  }
  // Ambient observation, not a clue. Before 22:00 the small drain colony is visible.
  return t<1320?{state:"rest",progress:1}:hidden();
 }
 function view(g,options={}){
  const stable=stableView(g);if(options.fx!==true||!Number.isFinite(options.time)||!capability()||!inDistrict(g))return stable;
  const fx=transient.get(g);if(!fx||fx.night!==g.clock?.night||fx.record!==record(g))return stable;
  const p=(options.time-fx.time)/FX_SECONDS;
  return p>=0&&p<1?{state:fx.record.success?"return":"scatter",progress:p}:stable;
 }
 function markVisual(g,time){
  const r=record(g);if(r&&Number.isFinite(time)&&inDistrict(g))transient.set(g,{night:g.clock.night,record:r,time});
 }
 function context(g){
  if(!capability()||!inDistrict(g))return false;
  const near=window.VTM_DISTRICTS?.nearby?.(g);
  return near?.type==="note"&&near.detail?.id==="desague";
 }
 function physical(g,minutes,rank){
  const t=clock(g);
  if(!capability())return "La fauna del desagüe aún no está disponible.";
  if(!inDistrict(g))return "Acercate al desagüe de los Túneles.";
  const near=window.VTM_DISTRICTS?.nearby?.(g);
  if(near?.type!=="note"||near.detail?.id!=="desague")return "Acercate al desagüe de los Túneles.";
  if(!g.embraced||S.initialDisciplinesPending(g)||(g.character?.disciplines?.Animalismo||0)<rank)return "Requiere Animalismo "+rank+" y el Abrazo confirmado.";
  if(g.combat?.active||g.mechanics?.health===0)return "No podés intervenir en este estado.";
  if(t===null||1800-t<=minutes)return "No queda tiempo suficiente antes del alba.";
  if(!Number.isInteger(g.clock?.night)||g.clock.night<1)return "Noche inválida.";
  const status=g.story?.locations?.tuneles;
  if(status?.success||status?.night===g.clock.night)return "La situación de los Túneles ya está resuelta o intentada esta noche.";
  return null;
 }
 const path=()=>S.scenes.tuneles.paths.find(p=>p.id==="beasts");
 function callReason(g){
  return physical(g,CALL_MIN+CONSULT_MIN,2)||(
   record(g)?"Ya convocaste a las ratas esta noche.":view(g).state!=="hidden"?"Las ratas ya están a la vista.":
   (g.mechanics?.blood||0)<1+S.powerCost(path())?"Necesitás 1 Vitae para la llamada y reservar el coste de la consulta.":null);
 }
 function consultReason(g){
  return physical(g,CONSULT_MIN,1)||(view(g).state!=="rest"?"No hay ratas a la vista.":S.qualifications(g,path()));
 }
 function invoke(g,roll){
  if(callReason(g)||!roll||!Array.isArray(roll.dice)||!Number.isFinite(roll.net)||typeof roll.success!=="boolean"||roll.success!==(roll.net>0))return null;
  // Only one invocation per night. Payment and state are synchronous; the future UI advances time exactly once and saves.
  const at=clock(g);g.mechanics.blood-=1;S.init(g).faunaDrain={night:g.clock.night,at,success:roll.success};
  return {minutes:CALL_MIN,cost:1,success:roll.success,text:roll.success?"Las ratas aparecen junto al desagüe. Podés intentar la consulta habitual.":"Las ratas se alejan. La consulta sigue disponible por las vías habituales del recinto; la llamada se agota por esta noche."};
 }
 // The actual consultation must reuse SU.attempt and S.resolve, not this preparation.
 // Capture owner/night/minute/role in future UI and revalidate immediately before any dice.
 return Object.freeze({view,markVisual,context,callReason,consultReason,invoke,path,CALL_MIN,CONSULT_MIN});
})();