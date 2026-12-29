"use strict";
/* CRÓNICAS DE PARÍS · FASE XVIII — LA CIUDAD RECUERDA
 * Escala reactiva persistente: testigos, atención policial, reputación,
 * Mascarada e información. Adaptación del videojuego, no tabla reglística oficial.
 * Rumores y sospechas NO equivalen a una condena de la Camarilla.
 */
window.VTM_CITY_CONSEQUENCES=(()=>{
 const DISTRICTS=["passy","stjuly","elysee","hemeroteca","bastilla","saintdenis","policia","tuneles"];
 const valid=new Set(DISTRICTS);
 const cap=(v,a,b)=>Math.max(a,Math.min(b,v));
 const sanitizeText=s=>String(s||"").slice(0,220);
 const WALK={x:320,y:225},WITNESS={x:177,y:225};
 const DISCIPLINES=new Set(["Dominación","Dementación","Taumaturgia","Potencia","Celeridad","Protean"]);
 let bridge=null;
 function bind(api){bridge=api;}
 function district(g){
  const s=g?.scene,id=s==="district"?g.district:s==="venue"?g.venue:
    s==="sidevenue"?window.VTM_SHOPS?.byId?.[g.sidevenue]?.district:
    s?.startsWith("case-")?window.VTM_CASE_INTERIORS?.byId?.(s)?.district:null;
  return valid.has(id)?id:null;
 }
 function state(g){
  if(!g||typeof g!=="object")return null;
  let s=g.cityConsequences;
  if(!s||typeof s!=="object"||Array.isArray(s))s=g.cityConsequences={};
  s.heat=s.heat&&typeof s.heat==="object"&&!Array.isArray(s.heat)?s.heat:{};
  for(const id of DISTRICTS)s.heat[id]=cap(Number(s.heat[id])||0,0,100);
  const reports=Array.isArray(s.reports)?s.reports.filter(v=>v&&valid.has(v.district)&&typeof v.id==="string"):[];
  const kept=new Set(reports.filter(r=>r.processed).slice(-96));
  s.reports=reports.filter(r=>!r.processed||kept.has(r)||(r.kind==="supernatural"&&r.observed&&!s.courtReviewed?.[r.id]));
  s.known=s.known&&typeof s.known==="object"&&!Array.isArray(s.known)?s.known:{};
  s.attempts=s.attempts&&typeof s.attempts==="object"&&!Array.isArray(s.attempts)?s.attempts:{};
  s.seen=s.seen&&typeof s.seen==="object"&&!Array.isArray(s.seen)?s.seen:{};
  s.witnesses=s.witnesses&&typeof s.witnesses==="object"&&!Array.isArray(s.witnesses)?s.witnesses:{};
  s.history=Array.isArray(s.history)?s.history.slice(-60):[];
  s.lastNight=Math.max(1,Math.floor(Number(s.lastNight)||g.clock?.night||1));
  s.lastCaseSync=Number(s.lastCaseSync)||0;
  s.courtCases=s.courtCases&&typeof s.courtCases==="object"&&!Array.isArray(s.courtCases)?s.courtCases:{};
  if(!s.courtReviewed||typeof s.courtReviewed!=="object"||Array.isArray(s.courtReviewed)){
   s.courtReviewed={};
   // El marcador anterior no conservaba fuentes por expediente. Ningún aviso ya
   // procesado en esa versión debe crear una sanción retroactiva al actualizar.
   if(s.known["court:evidence"])for(const r of s.reports)if(r.processed&&r.observed&&r.kind==="supernatural")s.courtReviewed[r.id]=true;
  }
  pressureState(g,s);
  s.courtSerial=Object.keys(s.courtCases).reduce((n,key)=>Math.max(n,Number(key.split(":").at(-1))||0),Math.max(0,Math.floor(Number(s.courtSerial)||0)));
  return s;
 }
 // Ficción RPG: tensión social de medio plazo, separada del expediente policial
 // y de la identidad de los observadores. Nunca inicia combate ni revela secretos.
 const PRESSURE_PLACES=["paris",...DISTRICTS];
 const LINKS={passy:"marcus",stjuly:"isabelle",bastilla:"lucien",tuneles:"ingrid",saintdenis:"john",elysee:"guardiana"};
 function pressureState(g,s){
  const now=Math.max(1,Number(g.clock?.night)||1);
  if(!s.repression||typeof s.repression!=="object"||Array.isArray(s.repression))s.repression={};
  const p=s.repression;
  if(!p.cells||typeof p.cells!=="object"||Array.isArray(p.cells))p.cells={};
  for(const d of PRESSURE_PLACES){
   let c=p.cells[d];if(!c||typeof c!=="object"||Array.isArray(c))c=p.cells[d]={};
   c.points=cap(Math.floor(Number(c.points)||0),0,8);
   c.warningNight=Math.max(0,Math.min(now,Math.floor(Number(c.warningNight)||0)));
   c.lastIncident=Math.max(0,Math.min(now,Math.floor(Number(c.lastIncident)||0)));
   c.lastAction=Math.max(0,Math.min(now,Math.floor(Number(c.lastAction)||0)));
   c.lastTick=Math.max(1,Math.min(now,Math.floor(Number(c.lastTick)||now)));
   c.stage=["quiet","warning","pressure"].includes(c.stage)?c.stage:"quiet";
   // No se infiere una cacería de una barra antigua: sólo nuevos incidentes registrados.
   // Conservá las dos noches previas que acreditan un episodio y, si existe,
   // el incidente de la noche actual. Una nueva caza no cancela el seguimiento.
   c.feedingNights=Array.isArray(c.feedingNights)?[...new Set(c.feedingNights.filter(n=>Number.isInteger(n)&&n>=1&&n<=now&&n>=now-3))].sort((a,b)=>a-b).slice(-3):[];
   c.feedingWatchNight=Number.isInteger(c.feedingWatchNight)&&c.feedingWatchNight===now?now:0;
   if(c.points<2){c.stage="quiet";c.warningNight=0;}
  }
  p.sources=p.sources&&typeof p.sources==="object"&&!Array.isArray(p.sources)?p.sources:{};
  return p;
 }
 function pressurePlace(g){return district(g)||(g?.scene==="paris"?"paris":null);}
 // Consulta puramente visual; puede usarse en el render sin inicializar datos.
 function repressionStatus(g,d=pressurePlace(g)){
  const cell=g?.cityConsequences?.repression?.cells?.[d];
  const points=cap(Math.floor(Number(cell?.points)||0),0,8),stage=points<2?"quiet":cell?.stage==="pressure"?"pressure":"warning";
  return {place:d,points,stage,label:stage==="pressure"?"Tensión sostenida":stage==="warning"?"Advertencia local":"Sin advertencias recientes",extraMinutes:stage==="pressure"?5:0};
 }
 function recordPressure(g,d,source,points){
  if(!g?.embraced||!PRESSURE_PLACES.includes(d)||!source||!(points>0))return false;
  const s=state(g),p=s.repression,c=p.cells[d],n=g.clock.night,key=n+":"+d+":"+source;
  if(p.sources[key])return false;
  p.sources[key]=true;c.points=cap(c.points+points,0,8);c.lastIncident=n;
  if(c.points>=2&&c.stage==="quiet"){
   c.stage="warning";c.warningNight=n;
   push(s,"pressure:warning:"+d+":"+n,n,"Advertencia en "+d+": la tensión nocturna aumenta. No hay una identidad confirmada ni una condena.");
  }
  return true;
 }
 function recordHunt(g,result,roll,domainCase){
  if(!result||typeof roll?.success!=="boolean")return false;
  // El riesgo político es adicional y local. El uso de permisos no es prueba
  // de inocencia ni elimina otros incidentes. Una caza prudente correcta no suma.
  const d=pressurePlace(g);
  const points=(roll.success?(result.approach==="reckless"?2:0):(result.approach==="reckless"?3:2))+(domainCase?1:0);
  const recorded=recordPressure(g,d,"hunt",points);
  if(recorded&&valid.has(d)&&(!roll.success||result.approach==="reckless")){
   const c=state(g).repression.cells[d];c.feedingNights=[...new Set([...c.feedingNights,g.clock.night])].slice(-3);
  }
  return recorded;
 }
 // The current night's incident is evidence for a later night, not the
 // second previous incident required for today's observed consequence.
 function priorFeedingPair(c,n){
  return Number.isInteger(n)&&n>=2&&Array.isArray(c?.feedingNights)&&c.feedingNights.includes(n-1)&&
   c.feedingNights.some(previous=>Number.isInteger(previous)&&previous>=Math.max(1,n-3)&&previous<n-1);
 }
 function pressureTick(g,s,notes){
  const n=g.clock.night,p=s.repression;
  for(const d of PRESSURE_PLACES){
   const c=p.cells[d];
   if(n>c.lastTick){
    const quiet=Math.max(0,n-Math.max(c.lastTick,c.lastIncident+1));
    if(quiet>0)c.points=cap(c.points-quiet,0,8);
    c.lastTick=n;
   }
   if(c.points<2){c.stage="quiet";c.warningNight=0;continue;}
   if(c.stage==="pressure"&&c.points<4)c.stage="warning";
   if(c.stage==="warning"&&c.points>=4&&n>c.warningNight){
    c.stage="pressure";
    const msg="La tensión en "+d+" se consolidó: los vínculos piden una explicación y los asuntos nocturnos requieren más tiempo. No se ha confirmado quién vigila.";
    if(push(s,"pressure:stage:"+d+":"+n,n,msg))notes.push(msg);
   }
   if(valid.has(d)&&c.stage==="pressure"&&c.points>=4&&c.warningNight<n&&priorFeedingPair(c,n)&&!c.feedingWatchNight){
    c.feedingWatchNight=n;
    const msg="Las noticias de los incidentes recientes de "+d+" han dejado inquietud. Podría haber una silueta desconocida esta noche; no hay identificación ni acusación probada.";
    if(push(s,"pressure:feeding-watch:"+d+":"+n,n,msg))notes.push(msg);
   }
  }
 }
 // Lectura sin mutar; la noche ya registró la consecuencia, aun si después baja la tensión.
 function feedingWatchSource(g){
  const d=g?.district,n=g?.clock?.night,c=g?.cityConsequences?.repression?.cells?.[d];
  if(g?.scene!=="district"||!valid.has(d)||c?.feedingWatchNight!==n||!priorFeedingPair(c,n))return null;
  return {night:n-1,district:d,origin:"feeding-pressure"};
 }
 function communityResolution(g,d,source,heatRelief=0){
  if(!PRESSURE_PLACES.includes(d)||!g||!source)return false;
  const s=state(g),p=s.repression,key="community:"+d+":"+source;
  if(p.sources[key])return false;p.sources[key]=true;
  const c=p.cells[d];if(g.embraced)c.points=Math.max(0,c.points-2);
  if(valid.has(d)&&heatRelief>0)s.heat[d]=Math.max(0,s.heat[d]-Math.min(4,heatRelief));
  if(c.points<4)c.stage=c.points<2?"quiet":"warning";
  push(s,key,g.clock.night,"La escucha posterior al encargo redujo la inquietud en "+d+", sin cambiar las causas de Corte.");return true;
 }
 // Encantamiento se limita a una invitación voluntaria para una conversación
 // futura. Comparte el límite nocturno del círculo; no concede una referencia.
 const ENCHANT_CONTACTS=Object.freeze({bastilla:"lucien",stjuly:"isabelle"});
 const enchantKey=g=>g.clock.night+"|Presencia|3";
 function activeInvitation(g){
  const v=g?.mechanics?.enchantment,n=g?.clock?.night;
  return !!(v&&v.status==="accepted"&&Number.isInteger(v.night)&&v.night>=1&&v.validNight===v.night+1&&ENCHANT_CONTACTS[v.place]===v.npc&&g.mechanics?.powerHistory?.[v.night+"|Presencia|3"]===true&&(n===v.night||n===v.validNight));
 }
 function enchantContact(g,place,minutes){
  const id=ENCHANT_CONTACTS[place],N=window.VTM_NPCS,A=window.VTM_ARCS,P=window.VTM_POLITICS,npc=N?.byLocation?.[place],trust=id&&typeof P?.trust==="function"?P.trust(g,id):null;
  if(!id||g.scene!=="venue"||g.venue!==place||npc?.id!==id||!g.knownNpcs?.includes(id)||N?.nearby?.(g)?.role!=="npc"||!Number.isFinite(trust)||trust<0)return null;
  if(!Number.isInteger(g.clock?.night)||!Number.isFinite(g.clock?.minutes)||!A?.presence?.(id,g.clock)||!A.presence(id,{minutes:(g.clock.minutes+minutes)%1440}))return null;
  if(g.court?.sanctions?.restrictedUntil>=g.clock.night)return null;
  return {id,name:npc.name,trust};
 }
 function enchantmentPlan(g,place){
  const c=enchantContact(g,place,10);
  if(!c||c.trust!==0||(g.character?.disciplines?.Presencia||0)<3||g.mechanics?.powerHistory?.[enchantKey(g)]||activeInvitation(g))return null;
  const inv=g.mechanics?.invocation;
  if(inv?.status==="accepted"&&inv.night===g.clock.night)return null;
  return {id:"enchantment",label:"Encantamiento · pedir una audiencia para mañana a "+c.name+" · Carisma + Empatía (dif. 7) · 10 min · 1 Vitae",contact:c.id,attr:"Carisma",skill:"Empatía",difficulty:7,blood:1,minutes:10};
 }
 function invitedAudience(g,place){
  const v=g.mechanics?.enchantment,c=enchantContact(g,place,25);
  if(!activeInvitation(g)||!c||v.place!==place||v.npc!==c.id||v.validNight!==g.clock.night||(g.character?.disciplines?.Presencia||0)<3)return null;
  return {id:"invited-audience",label:"Cumplir la audiencia acordada con "+c.name+" · Carisma + Etiqueta (dif. 6) · 25 min",contact:c.id,attr:"Carisma",skill:"Etiqueta",difficulty:6,minutes:25,reduce:3};
 }
 function enchantmentNote(g){
  if(!activeInvitation(g)){
   const d=pressurePlace(g),id=ENCHANT_CONTACTS[d];
   if(id&&g.embraced&&(g.character?.disciplines?.Presencia||0)>=3)return "\n\nEncantamiento: ante tensión local, acercate a "+window.VTM_NPCS?.byLocation?.[d]?.name+" en su horario. Debe conocerte y mantener una posición neutral; la conversación futura no concede privilegios.";
   return "";
  }
  const v=g.mechanics.enchantment,name=window.VTM_NPCS?.byLocation?.[v.place]?.name;
  return name?"\n\nAudiencia acordada con "+name+" en "+v.place+", sólo la noche "+v.validNight+" y en su horario, si persiste la tensión. Aceptar la cita no significa que apruebe tu explicación.":"";
 }
 // Apoyo narrativo a un seguimiento observado de presión alimentaria.
 // No es un testimonio sobre la identidad del observador ni otra causa.
 function watchHelp(g,d){
  const q=window.VTM_HUNTERS?.concern?.(g,d),id=LINKS[d],N=window.VTM_NPCS,A=window.VTM_ARCS,npc=N?.byLocation?.[d];
  if(!q||!id||id==="guardiana"||g.scene!=="venue"||g.venue!==d||npc?.id!==id||!g.knownNpcs?.includes(id)||N?.nearby?.(g)?.role!=="npc"||!(window.VTM_POLITICS?.trust?.(g,id)>=1)||!A?.presence?.(id,g.clock)||!A.presence(id,{minutes:(g.clock.minutes+20)%1440}))return null;
  return {id:"watch-help",source:q.source,label:"Relatar la vigilancia y pedir orientación a "+npc.name+" · Carisma + Empatía (dif. 7) · 20 min",attr:"Carisma",skill:"Empatía",difficulty:7,minutes:20,reduce:2};
 }
 // The local liaison must actually be present. Atlas pressure has no physical interlocutor.
 function remainingNight(g){
  const m=g?.clock?.minutes;
  return Number.isInteger(m)&&m>=0&&m<1440?(m>=1080?1800-m:m<360?360-m:0):0;
 }
 function localLiaison(g,d,minutes,minTrust=0){
  const id=LINKS[d],N=window.VTM_NPCS,A=window.VTM_ARCS,P=window.VTM_POLITICS,npc=N?.byLocation?.[d];
  if(!id||!npc||npc.id!==id||g.scene!=="venue"||g.venue!==d||!g.knownNpcs?.includes(id)||N?.nearby?.(g)?.role!=="npc"||remainingNight(g)<=minutes)return null;
  if(d==="elysee"&&(!g.access?.elysee||g.court?.sanctions?.restrictedUntil>=g.clock.night))return null;
  const trust=P?.trust?.(g,id);
  if(!Number.isFinite(trust)||trust<minTrust||!A?.presence?.(id,g.clock)||!A.presence(id,{minutes:(g.clock.minutes+minutes)%1440}))return null;
  return {id,name:npc.name,trust};
 }
 function pressureChoices(g){
  const d=pressurePlace(g),s=state(g),n=g.clock.night,c=s.repression.cells[d];
  if(!g.embraced||!c||c.points<2||c.lastAction===n||g.combat?.active||!(g.mechanics?.health>0)||window.VTM_STORY?.initialDisciplinesPending?.(g))return[];
  const options=[{id:"duty",label:"Aceptar una tarea de responsabilidad local · 30 min · 1 Voluntad",attr:"Carisma",skill:"Etiqueta",difficulty:7,will:1,minutes:30,reduce:2}];
  const contact=localLiaison(g,d,25,1),listener=localLiaison(g,d,20);
  const support=watchHelp(g,d);if(support)options.push(support);
  const invited=invitedAudience(g,d);if(invited)options.push(invited);
  if(!invited&&contact)
   options.push({id:"audience",contact:contact.id,label:"Dar una explicación a "+contact.name+" · Carisma + Etiqueta (dif. 6) · 25 min",attr:"Carisma",skill:"Etiqueta",difficulty:6,minutes:25,reduce:3});
  if(listener&&(g.character?.disciplines?.Auspex||0)>=1)
   options.push({id:"auspex",contact:listener.id,label:"Auspex I · percibir la inquietud y conversar con "+listener.name+" · Percepción + Alerta (dif. 7) · 20 min · 1 Vitae",attr:"Percepción",skill:"Alerta",difficulty:7,blood:1,minutes:20,reduce:2});
  if(listener&&(g.character?.disciplines?.Presencia||0)>=1)
   options.push({id:"presence",contact:listener.id,label:"Presencia I · buscar la atención de "+listener.name+" y explicar lo ocurrido · Carisma + Empatía (dif. 7) · 20 min · 1 Vitae",attr:"Carisma",skill:"Empatía",difficulty:7,blood:1,minutes:20,reduce:3});
  const enchant=enchantmentPlan(g,d);if(enchant)options.push(enchant);
  return options.filter(o=>remainingNight(g)>o.minutes&&(Number(g.mechanics?.will)||0)>=(o.will||0)&&(Number(g.mechanics?.blood)||0)>=(o.blood||0));
 }
 function addressPressure(g,id,place,night,expected=null){
  if(pressurePlace(g)!==place||g.clock.night!==night||(bridge?.getGame&&bridge.getGame()!==g))return null;
  if(expected&&(g.clock.minutes!==expected.minute||g.scene!==expected.scene))return null;
  const o=pressureChoices(g).find(o=>o.id===id);if(!o)return null;
  if(expected&&((expected.contact||null)!==(o.contact||null)||(expected.source||null)!==(o.source||null)))return null;
  const s=state(g),c=s.repression.cells[place],m=g.mechanics;
  if(o.id==="enchantment"){
   if(bridge?.getGame&&bridge.getGame()!==g)return null;
   m.powerHistory=m.powerHistory||{};m.powerHistory[enchantKey(g)]=true;m.blood-=o.blood;
   const roll=bridge?.roll?.(o.attr,o.skill,o.difficulty)||{success:false,dice:[]},name=window.VTM_NPCS.byLocation[place].name;
   if(roll.success)m.enchantment={status:"accepted",npc:o.contact,place,night,validNight:night+1};
   const msg=roll.success?name+" acepta escucharte la próxima noche. «Te concedo una conversación, no un veredicto. Volvé en mi horario». Todavía no disminuye la tensión.":name+" declina la cita. «No es el momento de hablar». Gastaste la Vitae; no hubo audiencia ni cambio de confianza. Podés intentar otra vía ordinaria.";
   push(s,"pressure:enchantment:"+place+":"+night,night,msg);bridge?.log?.(msg);bridge?.advance?.(o.minutes);bridge?.refresh?.();bridge?.save?.();
   bridge?.ask?.("Encantamiento · respuesta a la solicitud",msg+"\nDados: "+(roll.dice||[]).join(", "),[{label:"Continuar",action:()=>{}}],"CONSECUENCIAS · "+place.toUpperCase());
   return {success:!!roll.success,place,points:c.points,invitation:!!roll.success,cost:{blood:o.blood,will:0,minutes:o.minutes}};
  }
  if(o.id==="invited-audience"){
   if(bridge?.getGame&&bridge.getGame()!==g)return null;
   m.enchantment.status="consumed";
  }
  const previousAction=c.lastAction;
  c.lastAction=night;m.will=Math.max(0,(Number(m.will)||0)-(o.will||0));m.blood=Math.max(0,(Number(m.blood)||0)-(o.blood||0));
  const roll=bridge?.roll?.(o.attr,o.skill,o.difficulty)||{success:false,dice:[]};
  const supportResult=id==="watch-help"?window.VTM_HUNTERS?.support?.(g,o.source,!!roll.success):null;
  if(id==="watch-help"&&!supportResult){c.lastAction=previousAction;return null;}
  if(roll.success){c.points=cap(c.points-o.reduce,0,8);if(c.points<4)c.stage=c.points<2?"quiet":"warning";}
  const liaison=["audience","auspex","presence"].includes(id)?window.VTM_NPCS?.byLocation?.[place]?.name:null;
  const dialogue=liaison?(roll.success?liaison+" escucha tu explicación y acepta continuar el diálogo. No borra testimonios ni decide culpabilidades. ":liaison+" no encuentra suficiente fundamento en tu explicación. La conversación termina sin un acuerdo. "):"";
  const msg=(supportResult?supportResult.message+" ":"")+dialogue+(roll.success?"Tu intervención redujo la tensión del lugar en "+o.reduce+" puntos. Los testimonios, infracciones y hechos previos permanecen registrados.":"La tensión no se ha resuelto. El coste de la intervención permanece; podrás volver a intentar otra noche.");
  push(s,"pressure:address:"+place+":"+night,night,msg);bridge?.log?.(msg);bridge?.advance?.(o.minutes);bridge?.refresh?.();bridge?.save?.();
  bridge?.ask?.("Responsabilidad nocturna",msg+"\nDados: "+(roll.dice||[]).join(", "),[{label:"Continuar",action:()=>{}}],"CONSECUENCIAS · "+place.toUpperCase());
  return {success:roll.success,place,points:c.points,cost:{blood:o.blood||0,will:o.will||0,minutes:o.minutes}};
 }
 function init(g){return state(g);}
 function push(s,id,night,text){
  if(s.history.some(v=>v.id===id))return false;
  s.history.push({id,night,text:sanitizeText(text)});
  s.history=s.history.slice(-60);return true;
 }
 function witness(s,d,night,source){
  const key=d+":"+night;
  if(!s.witnesses[key])s.witnesses[key]={district:d,firstNight:night,trust:0,speaks:false,seenSources:[]};
  const w=s.witnesses[key];
  if(!w.seenSources.includes(source))w.seenSources.push(source);
  return w;
 }
 function report(g,{kind="ordinary",reason="",heat=5,source="",observed=false,district:input=null}={}){
  const s=state(g),d=input||district(g);if(!s||!valid.has(d))return null;
  const night=g.clock.night;
  const key=night+":"+d+":"+String(source||kind).slice(0,70);
  if(s.known[key])return null; // Idempotente frente a hud(), recargas y callbacks repetidos.
  s.known[key]=true;
  const delta=cap(Math.round(heat),0,22);
  s.heat[d]=cap(s.heat[d]+delta,0,100);
  const id="report:"+key;
  const r={id,night,district:d,kind,reason:sanitizeText(reason),observed:!!observed,
    due:night+1,processed:false};
  s.reports.push(r);
  if(observed)witness(s,d,night,key);
  push(s,key,night,"En "+d+" se registró "+(kind==="supernatural"?"un indicio inusual":"una denuncia potencial")+
    (observed?" con testigo.":"."));
  return r;
 }
 function exposure(g,delta,reason){
  if(delta<=0)return null;
  const d=district(g);if(!d)return null;
  const source="exposure:"+sanitizeText(reason).toLowerCase().replace(/\s+/g,"-").slice(0,48);
  return report(g,{kind:"ordinary",reason,heat:cap(Math.ceil(delta*.9),2,13),
    source,observed:delta>=7,district:d});
 }
 function power(g,name,result){
  if(!g?.embraced||!DISCIPLINES.has(name)||!result||!district(g))return null;
  // Un poder discreto no equivale, por sí solo, a una violación de la Mascarada.
  const visible= ["Dominación","Dementación","Taumaturgia","Potencia","Celeridad","Protean"].includes(name);
  if(!visible)return null;
  return report(g,{kind:"supernatural",heat:name==="Taumaturgia"||name==="Potencia"?14:10,
    source:"power:"+name+":"+(result.place||district(g)),observed:true,
    reason:"Uso potencialmente visible de "+name+"; requiere confirmación."});
 }
 function syncCases(g){
  const s=state(g);if(!s)return[];
  const added=[];
  const flags=[];
  const r=g.reactiveCity?.case;
  if(r?.flags&&r?.night)flags.push({d:"bastilla",night:r.night,flags:r.flags,label:"Robo de Bastilla"});
  const collection=g.reactiveDistricts?.cases||{};
  for(const [d,c]of Object.entries(collection))
   if(valid.has(d)&&c?.flags)flags.push({d,night:c.night||g.clock.night,flags:c.flags,label:"Incidente de "+d});
  for(const c of flags){
   for(const [key,kind,heat] of [["intimidated","intimidation",9],["hidden","concealment",7],["concealed","concealment",7]]){
    if(!c.flags[key])continue;
    const id="incident:"+c.d+":"+c.night+":"+key;
    // La consecuencia de un hecho anterior se registra una sola vez,
    // aunque el caso conserve sus flags durante muchas noches.
    if(s.known["global:"+id])continue;
    const found=report(g,{kind,reason:c.label+": testigos o indicios alterados",
      source:id,heat,district:c.d,observed:true});
    if(found){s.known["global:"+id]=true;added.push(found);}
   }
   if(c.flags.reported){
    const id="resolved:"+c.d+":"+c.night;
    if(!s.known[id]){
     s.known[id]=true;s.heat[c.d]=cap(s.heat[c.d]-7,0,100);
     push(s,id,g.clock.night,"La colaboración documental redujo la sospecha policial en "+c.d+".");
    }
   }
  }
  return added;
 }
 function tick(g){
  const s=state(g);if(!s)return[];
  const night=g.clock.night,notes=[];
  syncCases(g);
  if(night>s.lastNight){
   const elapsed=Math.min(30,night-s.lastNight);
   for(const id of DISTRICTS)s.heat[id]=cap(s.heat[id]-elapsed*4,0,100);
   s.lastNight=night;
  }
  for(const r of s.reports){
   if(r.processed||r.due>night)continue;
   r.processed=true;
   if(r.observed){
    s.heat[r.district]=cap(s.heat[r.district]+(r.kind==="supernatural"?8:3),0,100);
    const id="notice:"+r.id;
    const msg="Un testigo de "+r.district+" compartió información "+(r.kind==="supernatural"?"inusual":"sobre una conducta sospechosa")+".";
    if(push(s,id,night,msg))notes.push(msg);
   }
  }
  if(g.embraced){
   // Sólo testimonios sobrenaturales independientes y corroborados abren un
   // expediente preliminar; no se dicta una condena por la barra de sospecha.
   const corroborated=s.reports.filter(r=>r.processed&&r.observed&&r.kind==="supernatural"&&!s.courtReviewed[r.id]);
   const pending=[...new Map(corroborated.map(r=>[r.id,r])).values()];
   const COURT=window.VTM_COURT;
   while(pending.length>=2&&COURT?.addCase){
    const group=pending.splice(0,2),source="city-consequences:corroborated:"+Math.max(1,s.courtSerial+1);
    const record=COURT.addCase(g,"mascarada",source,1,
     "Se recibieron dos referencias sobre posibles manifestaciones sobrenaturales en lugares públicos. Es necesaria una audiencia y verificación.");
    if(!record)break;
    s.courtSerial++;s.courtCases[source]={night,reports:group.map(r=>({id:r.id,district:r.district,night:r.night}))};
    for(const r of group)s.courtReviewed[r.id]=true;
    const msg="La corte inició una comprobación preliminar sobre dos testimonios nuevos relacionados con la Mascarada.";
    if(push(s,"court:"+s.courtSerial,night,msg))notes.push(msg);
   }
  }
  pressureTick(g,s,notes);
  return notes;
 }
 function witnessSupport(g,record){
  const state=g?.cityConsequences,group=state?.courtCases?.[record?.source];
  if(!group||record?.tradition!=="mascarada"||!Array.isArray(group.reports))return 0;
  return group.reports.some(r=>{const w=state.witnesses?.[r.district+":"+r.night];const key=typeof r.id==="string"?r.id.slice("report:".length):"";return w?.speaks===true&&(Number(w.trust)||0)>=1&&Array.isArray(w.seenSources)&&w.seenSources.includes(key);})?1:0;
 }
 function localWitness(g,d){
  const s=state(g);if(!d)return null;
  const priority=w=>!w.speaks&&Object.entries(s.courtCases).some(([source,group])=>g.court?.cases?.some(r=>r.source===source&&r.status==="open")&&group.reports?.some(r=>r.district===w.district&&r.night===w.firstNight))?1:0;
  return Object.values(s.witnesses).filter(w=>w.district===d&&w.firstNight>=g.clock.night-2&&w.firstNight<=g.clock.night).sort((a,b)=>priority(b)-priority(a)||b.firstNight-a.firstNight)[0]||null;
 }
 function heat(g,d){return state(g)?.heat[valid.has(d)?d:district(g)]||0;}
 function visible(g){
  const d=district(g);
  if(g?.scene!=="district"||!d)return[];
  const s=state(g),out=[],level=heat(g,d),anchors=window.VTM_URBAN_LAYOUT?.byId?.[d]?.consequences,patrolAnchor=anchors?.patrol||WALK,witnessAnchor=anchors?.witness||WITNESS;
  if(level>=20){
   const patrol=window.VTM_STEALTH_CHASE?.position(g);
   out.push({id:"patrol",x:patrol?.x??patrolAnchor.x,y:patrol?.y??patrolAnchor.y,
    title:level>=55?"Patrulla investigadora":"Patrulla nocturna"});
  }
  const witness=localWitness(g,d);if(witness)
   out.push({id:"witness",x:witnessAnchor.x,y:witnessAnchor.y,title:witness.speaks?"Testigo · relato escuchado":"Testigo del barrio"});
  return out;
 }
 function near(g,range=30){
  const sorted=visible(g).map(v=>({...v,d:Math.hypot(g.x-v.x,g.y-v.y)}))
   .filter(v=>v.d<range).sort((a,b)=>a.d-b.d);
  return sorted[0]||null;
 }
 function attempt(g,kind,attr,skill,difficulty,expectedDistrict){
  const s=state(g),d=district(g),key=g.clock.night+":"+d+":"+kind;
  if(!d||expectedDistrict!==d||g.combat?.active||!["clarify","rumor","contact","witness"].includes(kind)||s.attempts[key])return null;
  if(kind==="witness"&&(g.scene!=="district"||!localWitness(g,d)))return null;
  s.attempts[key]=true;
  const roll=bridge?.roll?.(attr,skill,difficulty)||{success:false,dice:[]};
  let message;
  if(kind==="clarify"){
   if(roll.success){s.heat[d]=cap(s.heat[d]-15,0,100);message="La patrulla contrasta tus explicaciones y reduce la vigilancia, sin cerrar otros expedientes.";}
   else{s.heat[d]=cap(s.heat[d]+7,0,100);message="Tus respuestas son contradictorias; la patrulla toma nota de tu presencia.";}
  }else if(kind==="rumor"){
   if(roll.success){s.heat[d]=cap(s.heat[d]-9,0,100);message="La versión de los hechos queda corregida entre los vecinos. No desaparecen testimonios oficiales.";}
   else{s.heat[d]=cap(s.heat[d]+4,0,100);message="Los vecinos desconfían de la explicación y aumenta la atención.";}
  }else if(kind==="contact"){
   if(roll.success){s.heat[d]=cap(s.heat[d]-11,0,100);message="Un contacto ayuda a ordenar información verificable sin borrar las pruebas.";}
   else{message="El contacto no consigue información suficiente para intervenir esta noche.";}
  }else if(kind==="witness"){
   const w=localWitness(g,d);
   if(roll.success){w.trust=cap(w.trust+1,-3,3);w.speaks=true;message="El testigo relata circunstancias sin añadir acusaciones no comprobadas. Si este relato corresponde a una causa abierta de la Corte, puede apoyar tu declaración; no elimina evidencia.";
   }else{w.trust=cap(w.trust-1,-3,3);message="El testigo evita dar detalles y pide que no lo presiones.";}
  }
  push(s,"attempt:"+key,g.clock.night,message);
  bridge?.log?.(message);bridge?.advance?.(10);bridge?.refresh?.();bridge?.save?.();
  bridge?.ask?.("Ecos de la noche",message+"\n\nDados: "+roll.dice.join(", ")+".",
    [{label:"Continuar",action:()=>{}}],"PARÍS REACTIVO · CONSECUENCIAS");
  return {success:!!roll.success,kind,message};
 }
 // Auspex IV conserva su uso táctico. Aquí sólo se aplica con autorización
 // explícita a un recuerdo ya disponible para el diálogo ordinario.
 const telepathyKey=g=>g.clock.night+"|Auspex|4";
 function witnessContext(g,d,minutes){
  if(!g?.embraced||g.scene!=="district"||district(g)!==d||g.combat?.active||!(g.mechanics?.health>0)||window.VTM_STORY?.initialDisciplinesPending?.(g)||(g.character?.disciplines?.Auspex||0)<4)return null;
  const n=g.clock?.night,m=g.clock?.minutes;
  if(!Number.isInteger(n)||!Number.isFinite(m)||m<0||m>=1440)return null;
  const left=m<360?360-m:m>=1080?1800-m:0;
  if(left<minutes||near(g)?.id!=="witness")return null;
  const s=state(g),w=localWitness(g,d);
  if(!w||w.speaks||!Number.isFinite(w.trust)||w.trust<0||!Number.isInteger(w.firstNight)||s.witnesses[d+":"+w.firstNight]!==w||!Array.isArray(w.seenSources)||!w.seenSources.length||s.attempts[n+":"+d+":witness"])return null;
  return {id:d+":"+w.firstNight,d,night:n,w,s};
 }
 function telepathyOptions(g,d){
  const owner=g,night=g.clock?.night,ctx=witnessContext(g,d,0);
  if(!ctx)return [];
  const st=g.mechanics?.telepathyWitness,matching=st?.night===night&&st.id===ctx.id,authorized=matching&&ctx.s.attempts[night+":"+ctx.id+":telepathy-consent"]===true;
  if(st?.night===night&&!matching&&["consented","clarify"].includes(st.status))return [];
  const current=()=>!bridge?.getGame||bridge.getGame()===owner;
  const option=(label,fn)=>({label,action:()=>{if(current()&&g.clock.night===night)return fn(g,d,ctx.id,night);}});
  if(authorized&&st.status==="clarify"&&g.mechanics?.powerHistory?.[telepathyKey(g)]===true&&witnessContext(g,d,10))
   return [option("Aclarar juntos el recuerdo · Percepción + Empatía (dif. 6) · 10 min",clarifyWitness)];
  if(authorized&&st.status==="consented"&&!g.mechanics?.powerHistory?.[telepathyKey(g)]&&(g.mechanics?.blood||0)>=2&&witnessContext(g,d,15))
   return [option("Telepatía · explorar el recuerdo autorizado · Percepción + Empatía (dif. 7) · 2 Vitae · 5 min",useWitnessTelepathy)];
  if(!ctx.s.attempts[night+":"+ctx.id+":telepathy-consent"]&&!g.mechanics?.powerHistory?.[telepathyKey(g)]&&(g.mechanics?.blood||0)>=2&&witnessContext(g,d,20))
   return [option("Pedir permiso para explorar juntos un recuerdo · Carisma + Empatía (dif. 6) · 5 min · sin Vitae",consentWitness)];
  return [];
 }
 function currentWitness(g,d,id,night,minutes){
  if(bridge?.getGame&&bridge.getGame()!==g)return null;
  const ctx=witnessContext(g,d,minutes);
  return ctx&&ctx.id===id&&ctx.night===night?ctx:null;
 }
 function consentWitness(g,d,id,night){
  const ctx=currentWitness(g,d,id,night,20);
  const pending=g.mechanics?.telepathyWitness;
  if(!ctx||pending?.night===night&&pending.id!==id&&["consented","clarify"].includes(pending.status)||ctx.s.attempts[night+":"+id+":telepathy-consent"]||g.mechanics?.powerHistory?.[telepathyKey(g)]||(g.mechanics?.blood||0)<2)return null;
  ctx.s.attempts[night+":"+id+":telepathy-consent"]=true;
  const roll=bridge?.roll?.("Carisma","Empatía",6)||{success:false,dice:[]};
  g.mechanics.telepathyWitness={id,night,status:roll.success?"consented":"declined"};
  const msg=roll.success?"«Sí, podemos explorar ese recuerdo juntos, sólo lo que ya estaba dispuesto a relatar. Si no me siento cómodo, paramos». El testigo acepta una exploración mental limitada, todavía sin revelar ningún detalle.":"«Prefiero no hacer eso». El testigo declina explorar mentalmente el recuerdo. Respetás su decisión; podés hablar de manera ordinaria si aún quiere conversar.";
  bridge?.log?.(msg);bridge?.advance?.(5);bridge?.refresh?.();bridge?.save?.();
  bridge?.ask?.("Permiso del testigo",msg+"\nDados: "+roll.dice.join(", "),[...telepathyOptions(g,d),{label:"Volver a la conversación",action:()=>{if((!bridge?.getGame||bridge.getGame()===g)&&near(g)?.id==="witness")interact(g);}},{label:"Despedirte",action:()=>{}}],"MEMORIA DE PARÍS");
  return {accepted:!!roll.success,minutes:5,blood:0};
 }
 function useWitnessTelepathy(g,d,id,night){
  const ctx=currentWitness(g,d,id,night,15),m=g.mechanics,st=m?.telepathyWitness;
  if(!ctx||st?.id!==id||st.night!==night||st.status!=="consented"||!ctx.s.attempts[night+":"+id+":telepathy-consent"]||m.powerHistory?.[telepathyKey(g)]||(m.blood||0)<2)return null;
  m.powerHistory=m.powerHistory||{};m.powerHistory[telepathyKey(g)]=true;m.blood-=2;
  const roll=bridge?.roll?.("Percepción","Empatía",7)||{success:false,dice:[]};
  st.status=roll.success?"clarify":"failed";
  const msg=roll.success?"La percepción sobrenatural acompaña un recuerdo impreciso que el testigo aceptó revisar. No obtuviste una prueba. Podés aclarar juntos ese mismo relato, o dejarlo aquí.":"La impresión es demasiado fragmentaria para orientar una aclaración. La Vitae se gastó; no hay un relato corroborado ni una acusación. Podés conversar de manera ordinaria.";
  bridge?.log?.(msg);bridge?.advance?.(5);bridge?.refresh?.();bridge?.save?.();
  bridge?.ask?.("Telepatía · recuerdo autorizado",msg+"\nDados: "+roll.dice.join(", "),[...telepathyOptions(g,d),{label:"Volver a la conversación",action:()=>{if((!bridge?.getGame||bridge.getGame()===g)&&near(g)?.id==="witness")interact(g);}},{label:"Despedirte",action:()=>{}}],"MEMORIA DE PARÍS");
  return {success:!!roll.success,minutes:5,blood:2};
 }
 function clarifyWitness(g,d,id,night){
  const ctx=currentWitness(g,d,id,night,10),m=g.mechanics,st=m?.telepathyWitness;
  if(!ctx||st?.id!==id||st.night!==night||st.status!=="clarify"||!ctx.s.attempts[night+":"+id+":telepathy-consent"]||m.powerHistory?.[telepathyKey(g)]!==true)return null;
  st.status="consumed";
  return attempt(g,"witness","Percepción","Empatía",6,d);
 }
 // Una conversación física no puede desplazarse a otro interlocutor ni a otra noche.
 function ordinaryDialogue(g,d,kind){
  if((bridge?.getGame&&bridge.getGame()!==g)||g.scene!=="district"||district(g)!==d||
     g.combat?.active||!(g.mechanics?.health>0)||window.VTM_STORY?.initialDisciplinesPending?.(g)||
     remainingNight(g)<10||near(g)?.id!==kind)return null;
  const witness=kind==="witness"?localWitness(g,d):null;
  if(kind==="witness"&&!witness)return null;
  return {night:g.clock.night,minute:g.clock.minutes,witness};
 }
 function ordinaryOption(g,d,kind,label,action,attr,skill,difficulty){
  const expected=ordinaryDialogue(g,d,kind);
  if(!expected)return null;
  return {label,action:()=>{
   const current=ordinaryDialogue(g,d,kind);
   if(!current||current.night!==expected.night||current.minute!==expected.minute||current.witness!==expected.witness)return null;
   return attempt(g,action,attr,skill,difficulty,d);
  }};
 }
 function reactTo(g,p){
  const d=district(g),s=state(g),base=g.clock.night+":"+d+":";
  const opts=[];
  if(p.id==="patrol"){
   if(!s.attempts[base+"clarify"]){const option=ordinaryOption(g,d,"patrol","Explicar tu presencia · Carisma + Etiqueta (dif. 7)","clarify","Carisma","Etiqueta",7);if(option)opts.push(option);}
   opts.push({label:"Retirarte sin enfrentarte a la patrulla",action:()=>{}});
   bridge?.ask?.(p.title,"El agente conoce algunas denuncias locales, pero no su significado sobrenatural. Estar bajo observación no constituye una condena.",
     opts,"POLICÍA · "+d.toUpperCase());return;
  }
  if(p.id==="witness"){
   opts.push(...telepathyOptions(g,d));
   if(!s.attempts[base+"witness"]){const option=ordinaryOption(g,d,"witness","Escuchar al testigo · Carisma + Empatía (dif. 6)","witness","Carisma","Empatía",6);if(option)opts.push(option);}
   opts.push({label:"Dejarlo continuar su camino",action:()=>{}});
   bridge?.ask?.("Testigo de "+d,"Una persona recuerda algo ocurrido en el barrio. Puede corroborar circunstancias sin conocer la existencia de Vástagos.",opts,"MEMORIA DE PARÍS");
  }
 }
 function interact(g){const p=near(g);if(!p)return false;reactTo(g,p);return true;}
 function options(g){
  const d=district(g),s=state(g);
  const place=pressurePlace(g),night=g.clock.night,scene=g.scene,minute=g.clock.minutes;
  const pressure=pressureChoices(g).map(o=>({label:o.label,action:()=>addressPressure(g,o.id,place,night,{scene,minute,contact:o.contact||null,source:o.source||null})}));
  if(!d)return pressure;
  const key=g.clock.night+":"+d+":",out=[];
  if(heat(g,d)>0&&!s.attempts[key+"rumor"])
   out.push({label:"Aclarar los rumores del barrio · Manipulación + Subterfugio (dif. 7)",
     action:()=>attempt(g,"rumor","Manipulación","Subterfugio",7,d)});
  const trust=Object.entries(g.contactMemory||{}).some(([id,c])=>window.VTM_SHOPS?.byId?.[id]?.district===d&&(Number(c.trust)||0)>=1);
  const ally=(Number(g.factions?.nosferatu)||0)>=10||(Number(g.factions?.brujah)||0)>=10;
  if(heat(g,d)>=12&&(trust||ally)&&!s.attempts[key+"contact"])
   out.push({label:"Consultar un contacto discreto · Inteligencia + Investigación (dif. 7)",
     action:()=>attempt(g,"contact","Inteligencia","Investigación",7,d)});
  return [...out,...pressure];
 }
 function summary(g){
  const s=state(g),d=district(g),total=DISTRICTS.reduce((n,id)=>n+s.heat[id],0);
  const worst=[...DISTRICTS].sort((a,b)=>s.heat[b]-s.heat[a])[0];
  return {district:d,local:d?s.heat[d]:0,total,worst,high:s.heat[worst],
   pending:s.reports.filter(r=>!r.processed).length,
   witnesses:Object.keys(s.witnesses).length,
   knownCases:Object.keys(s.courtCases).length+(s.known["court:evidence"]?1:0),
   logs:s.history.slice(-10).map(x=>x.text)};
 }
 function bulletin(g){
  const s=state(g);
  const concern=window.VTM_HUNTERS?.concern?.(g,pressurePlace(g));
  const watchNote=concern?"\n\nSeguimiento sin identificar: podés relatar lo ocurrido a un vínculo local conocido y de confianza, en su horario. No hay una acusación ni identidad confirmadas.":"";
  return "LA CIUDAD RECUERDA\n\n"+DISTRICTS.map(d=>d+": vigilancia "+s.heat[d]+"/100").join("\n")+
   "\n\nTestimonios: "+Object.keys(s.witnesses).length+
   " · avisos pendientes: "+s.reports.filter(r=>!r.processed).length+" · testimonios de casos: "+Object.keys(s.courtCases).filter(source=>witnessSupport(g,{source,tradition:"mascarada"})).length+
   "\n\nTensión nocturna:\n"+PRESSURE_PLACES.map(d=>{const p=repressionStatus(g,d);return d+": "+p.label+" · "+p.points+"/8";}).join("\n")+
   "\n\nÚltimas novedades:\n"+(s.history.slice(-8).reverse().map(x=>"• "+x.text).join("\n")||"Sin incidentes registrados.")+
   "\n\nLos rumores no equivalen a una infracción probada de la Mascarada. Las explicaciones y mediaciones con Disciplinas requieren acercarte a un vínculo local conocido en su horario. En lugares sin vínculo disponible podés asumir una responsabilidad local si disponés de Voluntad y tiempo."+watchNote+enchantmentNote(g);
 }
 function menu(){
  const g=bridge?.getGame?.();if(!g)return;
  bridge.ask("Mascarada y vigilancia policial",bulletin(g),
   [...options(g),{label:"Cerrar",action:()=>{}}],"FASE XVIII · LA CIUDAD RECUERDA");
 }
 function draw(c,g,time=0){
  for(const p of visible(g)){
   if(p.id==="patrol"&&window.VTM_STEALTH_CHASE?.position(g))continue;
   const x=p.x,y=p.y,police=p.id==="patrol",layout=window.VTM_URBAN_LAYOUT?.byId?.[g.district];
   if(layout&&window.VTM_NOIR_ACTORS?.draw(c,x,y,{npc:{skin:"#b99b87",hair:"#33343c",color:police?"#3c5b77":"#6b5a69"},scale:layout.actorScale,groundAnchor:true,facing:"down",walking:false,time})){window.VTM_NOIR_GLYPHS?.marker(c,x,y-24,"!");continue;}
   c.fillStyle="#11121c99";c.fillRect(x-8,y+9,16,4);
   c.fillStyle=police?"#3c5b77":"#6b5a69";c.fillRect(x-6,y-7,12,17);
   c.fillStyle="#c3a18e";c.fillRect(x-4,y-14,8,7);
   c.fillStyle=police?"#a1c1d7":"#cbb697";c.fillRect(x-7,y-28+Math.sin(time*2),14,5);
  }
 }
 return Object.freeze({DISTRICTS,bind,init,state,district,report,exposure,power,recordPressure,recordHunt,feedingWatchSource,repressionStatus,communityResolution,pressureChoices,addressPressure,activeInvitation,syncCases,tick,witnessSupport,heat,visible,near,interact,options,summary,bulletin,menu,draw,version:"18.0"});
})();