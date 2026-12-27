/* O1 Rumbo nocturno: presentación pura del estado público, sin acciones ni persistencia. */
(function(root){
 "use strict";
 const REF_IDS=["policia","stjuly","hemeroteca"];
 const refuge=g=>["house","study","quarters"].includes(g.scene);
 function derive(g={},facts={}){
  const arc=g.arc||{},ids=Array.isArray(arc.clues)?[...new Set(arc.clues.filter(id=>REF_IDS.includes(id)))]:[];
  const quality=id=>arc.findings?.[id]?.quality;
  const progress=g.activeQuest==="archivos"?{collected:ids.length,required:2,verified:ids.filter(id=>quality(id)==="verified").length,partial:ids.filter(id=>quality(id)==="partial").length,unclassified:ids.filter(id=>!["verified","partial"].includes(quality(id))).length}:null;
  const role=facts.role||null,near=Boolean(facts.near),here=g.scene==="venue"?g.venue:g.scene==="district"?g.district:null;
  const name=id=>facts.locations?.[id]||"el lugar indicado";
  let phase="explorar",next="Explorá París",detail="Elegí tu próximo paso en el Diario.",link="journal",target=null;
  function routeTo(id){
   target=id;
   if(g.scene==="paris")return "Destinos → "+name(id)+" → caminá y entrá.";
   if(g.scene==="district"&&here===id)return "Acercate al acceso del lugar y entrá.";
   if(g.scene==="venue"&&here===id)return "Acercate al punto indicado del recinto.";
   if(g.scene==="house")return "Salí a París por la puerta y elegí Destinos.";
   if(g.scene==="study"||g.scene==="quarters")return "Regresá al salón y salí a París.";
   return "Regresá a las calles o al mapa y elegí "+name(id)+".";
  }
  function home(){
   target="residencia";
   if(g.scene==="house")return "Acercate al Domitor e interactuá.";
   if(g.scene==="study"||g.scene==="quarters")return "Regresá al salón del Domitor.";
   if(g.scene==="paris")return "Elegí la residencia en Destinos y caminá.";
   return "Regresá a las calles y volvé a la residencia.";
  }
  if(facts.incapacitated){phase="recuperar";next="Recuperá Salud";detail="Estás incapacitado. Regresá al refugio o buscá atención antes de investigar.";link="actions";}
  else if(facts.combat){phase="combate";next="Resolvé el combate";detail="Consultá las acciones de combate existentes.";link=null;}
  else if(facts.ceremony){phase="ceremonia";next="Elegí 3 círculos";detail="Completá los tres círculos iniciales del clan antes de usar poderes.";link="sheet";}
  else if(g.readyReport){phase="informe";next="Informá al Domitor";detail=home()+" No repitas las pruebas.";}
  else if(!g.hasSpoken&&!g.embraced&&!facts.campaign){phase="introduccion";next="Hablá con tu Domitor";detail=home()+" Clic o toque para acercarte; interactuá cuando estés cerca.";}
  else if(g.activeQuest==="archivos"){
   phase="referencias";
   if(ids.length>=2){
    next="Hablá con Dupont";detail=routeTo("hemeroteca");
    if(facts.wait&&!facts.wait.present){
     const w=facts.wait,time=String(Math.floor(w.target/60)%24).padStart(2,"0")+":"+String(w.target%60).padStart(2,"0");
     next="Dupont · "+time;detail+=" No atiende ahora; volverá la noche "+w.night+" a las "+time+".";
    }else if(g.scene==="venue"&&here==="hemeroteca"){
     next=role==="npc"?"Conversá con Dupont":"Acercate a Dupont";detail=role==="npc"?"Interactuá para hablar de tus referencias.":"Acercate al interlocutor, no al punto de archivo.";
    }
    detail+=" Podés contrastar las referencias parciales; no son pruebas verificadas.";
   }else{
    const missing=REF_IDS.filter(id=>!ids.includes(id)),retry=ids.filter(id=>quality(id)!=="verified"&&arc.findings?.[id]?.night!==g.clock?.night),sameNight=ids.filter(id=>quality(id)!=="verified"&&arc.findings?.[id]?.night===g.clock?.night);
    const local=g.scene==="venue"&&(missing.includes(here)||retry.includes(here));
    next=local?(role==="workfield"?"Consultá la fuente":"Buscá el archivo"):"Reuní referencias";
    detail=local?(role==="workfield"?"Interactuá con el punto de investigación; elegí el enfoque.":"Acercate al punto de investigación del recinto (examinar archivos)."):"Fuentes pendientes: "+missing.map(name).join(", ")+".";
    if(!local){if(g.scene==="paris")detail+=" Elegí Destinos y caminá.";else if(refuge(g))detail+=" Salí a París y elegí Destinos.";else if(g.scene==="district"&&missing.includes(here))detail+=" Entrá al lugar del barrio actual.";else detail+=" Regresá a las calles o al mapa.";}
    if(retry.length)detail+=" Podés contrastar nuevamente: "+retry.map(name).join(", ")+".";
    if(sameNight.length)detail+=" La referencia de "+sameNight.map(name).join(", ")+" podrá contrastarse otra noche.";
   }
  }else if(g.activeQuest){phase="encargo";next=g.scene==="venue"&&here===facts.questPlace?(role==="workfield"?"Realizá el encargo":"Buscá el archivo"):"Seguí el encargo";detail=facts.questPlace?routeTo(facts.questPlace):"Consultá el encargo en Diario.";if(g.scene==="venue"&&here===facts.questPlace&&role==="workfield")detail="Interactuá con el punto de investigación y elegí cómo proceder.";}
  else if(facts.campaign?.primary&&!facts.training){
   const q=facts.campaign.primary;phase="cronica";next=q.title;detail=q.detail+" "+q.menu+".";
   if(q.place&&q.place!=="refuge")detail+=" "+routeTo(q.place);
   else if(q.place==="refuge")detail+=" Regresá al refugio.";
   if(q.role==="workfield")detail+=" Buscá la zona de investigación.";else if(q.role==="npc")detail+=" Acercate al interlocutor.";
   if(facts.campaign.optional)detail+=" "+facts.campaign.optional;
   link="journal";
  }
  else if(!g.embraced&&Number(g.appreciation)>=100){phase="abrazo-disponible";next="Abrazo opcional";detail=home()+" Podés solicitar el Abrazo o seguir como ghoul; no es obligatorio.";}
  else if(facts.training){phase="aprendizaje";const t=facts.training;next=(g.clock?.night||0)>=t.dueNight?"Consolidá el círculo":"Aprendizaje pendiente";detail=(g.clock?.night||0)>=t.dueNight?"Regresá al refugio y consultá el aprendizaje en Diario.":"Podrás consolidar "+t.name+" desde la noche "+t.dueNight+". Consultá Diario.";link="journal";}
  else if(!g.embraced||g.questIndex===0){phase="encargo";next="Pedí otro encargo";detail=home()+" También podés explorar sin aceptarlo.";}
  const progressText=progress?progress.collected+"/"+progress.required+" ref. · "+progress.verified+" contr.":"";
  const progressDetail=progress?"Referencias reunidas "+progress.collected+" de "+progress.required+"; contrastadas "+progress.verified+"; parciales "+progress.partial+"; sin contraste confirmado "+progress.unclassified+".":"";
  return {phase,next,detail,progress,progressText,progressDetail,link,target,context:{role,near},accessible:[next,progressDetail,detail].filter(Boolean).map(x=>x.replace(/[.]+$/,"")).join(". ")+"."};
 }
 function render(doc,m){
  const node=doc.getElementById("noirRumbo"),title=doc.getElementById("noirRumboNext"),progress=doc.getElementById("noirRumboProgress"),accessible=doc.getElementById("noirRumboAccessible");
  if(!node||!title||!progress||!accessible)return false;
  node.hidden=false;
  if(title.textContent!==m.next)title.textContent=m.next;
  if(progress.textContent!==m.progressText)progress.textContent=m.progressText;
  progress.hidden=!m.progressText;node.dataset.phase=m.phase;node.title=m.accessible;
  if(accessible.textContent!==m.accessible)accessible.textContent=m.accessible;
  // Este texto ya estaba en el panel de misión. No elimina detalle del Diario.
  const detail=doc.getElementById("noirRumboDetail"),leads=doc.getElementById("leadsStatus");
  const full=[m.detail,m.progressDetail].filter(Boolean).join(" ");if(detail&&detail.textContent!==full)detail.textContent=full;
  if(leads&&m.progress&&leads.textContent!==m.progressDetail)leads.textContent=m.progressDetail;
  return true;
 }
 const api=Object.freeze({derive,render});
 if(typeof module!=="undefined"&&module.exports)module.exports=api;
 if(root)root.VTM_NOIR_RUMBO=api;
})(typeof window!=="undefined"?window:null);
