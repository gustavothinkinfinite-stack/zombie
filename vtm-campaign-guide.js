"use strict";
/* Campaign guidance only; no unlocks, rewards, movement or stored state. */
window.VTM_CAMPAIGN_GUIDE=(()=>{
 const MENU={eli:"Acciones → Expediente Elizabeth Parker",hunters:"Acciones → Caso 03 · Los cazadores de la noche",princip:"Acciones → Conspiración del Principado · investigar coincidencias",consp:"Acciones → Campaña principal · La conspiración del Principado de París",post:"Diario → capítulos",ep:"Acciones → Expediente Elizabeth Parker / EP/47",dossier:"EP/47 · expediente documental"};
 const POST_PLACE={quotationConsent:"bastilla",communiqueScope:"hemeroteca",meetingRegister:"stjuly",fragmentScope:"tuneles",custodyPayment:"policia",archiveCopy:"hemeroteca"};
 const allowedPlace=id=>["passy","stjuly","elysee","hemeroteca","bastilla","saintdenis","policia","tuneles","refuge"].includes(id)?id:null;
 const safe=(fn,otherwise=null)=>{try{return fn()??otherwise;}catch{return otherwise;}};
 function derive(g){
  if(!g?.character||!g.embraced&&!g.arc?.outcome&&!(g.questIndex>0))return null;
  // Existing summary methods may normalize their argument. Isolate those operations from gameplay.
  const x=safe(()=>JSON.parse(JSON.stringify(g)));if(!x)return null;
  const E=window.VTM_ELIZABETH,H=window.VTM_HUNTERS_CASE,P=window.VTM_PRINCIPADO,C=window.VTM_CONSPIRACY,POST=window.VTM_POST_VERDICT,EP=window.VTM_PARKER_POLITICS;
  const e=safe(()=>E?.summary(x)),h=safe(()=>H?.progress(x)),p=safe(()=>P?.summary(x)),c=safe(()=>C?.summary(x)),ep=safe(()=>EP?.summary(x)),posts=safe(()=>POST?.ids.map(id=>POST.summary(x,id)).filter(Boolean),[]);
  const choices=[],closed=[];
  const add=(id,title,detail,menu,place=null,role=null,active=false)=>choices.push({id,title,detail,menu:MENU[menu],place:allowedPlace(place),role,active});
  if(e?.status==="active"){
   const ready=safe(()=>E.canReport(x),false),known=x.elizabeth?.evidence||[],missing=E.scenes.filter(s=>!known.includes(s.id)&&(!s.any||s.any.some(k=>known.includes(k))));
   const next=!known.includes("garage")?(missing.find(s=>s.id==="garage")||missing.find(s=>["mathieu","lucien","erebos"].includes(s.id))):missing[0];
   add("eli","Investigá el expediente Parker",e.objective,"eli",ready?"passy":next?.place,ready||next?.id==="john"?"workfield":"investigación",true);
  }else if(e?.status==="reported"){
   closed.push("Informe Parker entregado");
   if(!e.hunters)add("eli-watch","Examiná la vigilancia humana","Visitá los Túneles para examinar los indicios registrados, sin atribuir identidades.","eli","tuneles","workfield",true);
   if(!e.court)add("eli-court","Presentá la petición al Elíseo","Solicitá atención de la Guardiana con permiso; respetá su horario.","eli","elysee","npc",true);
  }else if(e?.status==="dormant")add("eli-start","Abrí el expediente Parker","Recibí el encargo en la Casa de Passy. Podés hacerlo como ghoul o Vástago.","eli","passy","workfield");
  if(h?.unlocked){
   if(h.operationalDecision)closed.push("Caso 03 · expediente operativo cerrado; identidades no establecidas");
   else{
    const place=!h.ready?h.next?.[0]?.place:!h.decision?null:h.crosschecked<h.checksTotal?h.nextChecks?.[0]?.place:!h.followupDecision?null:h.nextLeads?.[0]?.place;
    add("hunters","Continuá el Caso 03",H.nextObjective(x),"hunters",place,place?"investigación":null,!!h.started);
   }
  }
  if(ep?.closure?.stage==="done")closed.push("Cierre EP/47 registrado");
  else if(ep?.closure)add("ep-close","Retomá el cierre EP/47",ep.closure.objective,"ep",ep.closure.place,ep.closure.stage==="route"?"investigación":"npc",true);
  else if(ep?.verdict){
   const pending=ep.paths?.find(a=>!a.done);
   if(pending)add("ep-followup","Contrastá una diligencia EP/47",pending.title+" · "+pending.description,"ep",pending.place,"investigación",true);
  }
  if(e?.status==="reported"&&!ep?.verdict&&!x.parkerDossier?.verdict&&window.VTM_PARKER_DOSSIER){
   const links=safe(()=>window.VTM_PARKER_DOSSIER.validatedLinks(x).length,0),ready=links>=2;
   add("ep-dossier",ready?"Presentá el expediente EP/47":"Contrastá el expediente EP/47",ready?(safe(()=>window.VTM_PARKER_DOSSIER.hearingReason(x))||"La presentación física está disponible en el Elíseo."):"Reuní al menos dos contrastes documentales sustentados; leer el expediente no requiere desplazarte.","dossier",ready?"elysee":null,ready?"npc":null,!!x.parkerDossier?.collected?.length);
  }
  if(p?.dossier)closed.push("Dossier documental presentado");
  else if(p){
   const ready=p.found>=3,thread=p.threads?.find(t=>!t.confirmed);
   add("princip",p.accepted?"Contrastá las coincidencias del Principado":"Abrí la pesquisa documental del Principado",P.nextObjective(x),"princip",p.accepted?(ready?"elysee":thread?.id):null,ready?"npc":"investigación",!!p.accepted);
  }
  if(c?.started&&!c.ending){
   const objective=c.objective;
   let place=null,role=null;
   if(c.chapter===4&&c.revealed){place="elysee";role="npc";}
   else if(c.chapter<4&&c.counts?.[c.chapter-1]<C.ACTS[c.chapter]?.threshold){
    // Existing objective already lists currently available places. No extra secret titles.
    const lead=C.LEADS.find(l=>l.act===c.chapter&&objective.includes(l.title+" ("+l.place+")"));place=lead?.place;role="investigación";
   }
   add("consp","Principado · acto "+c.chapter,objective,"consp",place,role,true);
  }else if(c?.ending)closed.push("Desenlace del Principado registrado");
  else if(p?.dossier)add("consp-start","Abrí la conspiración del Principado",c?.objective||"El dossier está entregado. Abrí la campaña principal.","consp",null,null,true);
  for(const post of posts){
   if(post.status==="done"){closed.push(post.title+" · cerrado");continue;}
   if(post.status==="unavailable")continue;
   const remaining=post.sources?.find(s=>!s.verified),place=post.status==="active"&&post.count<post.necessary?POST_PLACE[remaining?.id]:null;
   const detail=post.status==="active"&&post.count>=post.necessary?"Ya reuniste las referencias necesarias. Elegí un cierre disponible o conservá el registro desde el refugio.":post.objective;
   add("post:"+post.id,post.status==="active"?"Continuá "+post.title:"Abrí "+post.title,detail,"post",place,place?"investigación":null,post.status==="active");
  }
  // Preserve independent routes and do not mandate causal sequencing.
  const rank=id=>id.startsWith("post:")?0:id==="consp"?1:id==="hunters"?2:id==="eli"?3:id.startsWith("ep-")?4:id.startsWith("eli-")?5:id==="princip"?6:7;
  choices.sort((a,b)=>Number(b.active)-Number(a.active)||rank(a.id)-rank(b.id));
  const primary=choices[0]||null;
  const optional=!g.embraced&&Number(g.appreciation)>=100?"El Abrazo sigue siendo opcional; podés continuar como ghoul.":null;
  if(!primary&&!closed.length)return null;
  return {primary:primary||{id:"complete",title:"Crónicas registradas",detail:"Los expedientes disponibles están cerrados. París conserva tus decisiones; podés explorar o continuar encargos independientes.",menu:"Diario",place:null,role:null,active:false},alternatives:choices.slice(1).map(({id,title,menu,place})=>({id,title,menu,place})),closed,optional};
 }
 return Object.freeze({derive});
})();