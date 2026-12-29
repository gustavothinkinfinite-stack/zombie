"use strict";
/* v0.9: Disciplinas aplicadas a lugares y mortales, no sólo bonificaciones.
   Acciones originales del videojuego. No implementan todos los poderes canónicos de mesa. */
window.VTM_WORLD_POWERS=(()=>{
 const M=window.VTM_MECHANICS,E=window.VTM_ECONOMY,T=window.VTM_TACTICS,
  K=window.VTM_SHOPS,D=window.VTM_DATA;
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const RULES={
  Animalismo:{rank:1,label:"Animalismo I · consulta a fauna concreta",mode:"contextual"},
  Auspex:{rank:1,label:"Agudizar los sentidos e investigar el lugar",attr:"Percepción",skill:"Alerta",difficulty:6,
   cost:1,mode:"intel",text:"Tu percepción distingue detalles y rastros que los presentes no advierten."},
  Celeridad:{rank:1,label:"Activar desplazamiento sobrenatural esta noche",attr:"Destreza",skill:"Atletismo",difficulty:6,
   cost:1,mode:"speed",text:"Tus movimientos se vuelven más rápidos durante el resto de la noche."},
  Dementación:{rank:1,label:"Alterar las emociones del encargado",attr:"Manipulación",skill:"Empatía",difficulty:7,
   cost:1,mode:"mental",resist:true,kind:"terror",text:"La inquietud distrae al mortal de una conversación discreta."},
  Dominación:{rank:1,label:"Imponer una orden breve al encargado",attr:"Manipulación",skill:"Intimidación",difficulty:7,
   cost:1,mode:"command",resist:true,kind:"command",moral:1,text:"El encargado acepta una instrucción simple, pero puede recordar una mirada inquietante."},
  "Dominación III":{discipline:"Dominación",rank:3,label:"La Mente Olvidadiza · intervenir sobre una impresión sobrenatural anterior",attr:"Manipulación",skill:"Subterfugio",difficulty:7,
   cost:1,minutes:12,mode:"memory",resist:true,kind:"command",moral:1,text:"Alterás una impresión sobrenatural anterior de este encargado; no borrás lo ocurrido ni sus testimonios."},
  Fortaleza:{rank:1,label:"Resistencia física siempre activa",attr:null,skill:null,cost:0,mode:"passive",
   text:"Fortaleza mejora la absorción del daño sin necesitar una activación social."},
  Ofuscación:{rank:1,label:"Ocultar tu paso entre las sombras",attr:"Destreza",skill:"Sigilo",difficulty:7,
   cost:1,mode:"cover",text:"Preparás cobertura sobrenatural. En la calle se forma un velo local temporal; no borra registros ni exposición pasada."},
  Potencia:{rank:1,label:"Preparar un esfuerzo de fuerza sobrenatural",attr:"Fuerza",skill:"Atletismo",difficulty:7,
   cost:0,mode:"strength",text:"Preparás un esfuerzo físico sobrenatural. No se modifica una barrera por esta preparación."},
  Presencia:{rank:1,label:"Atraer la simpatía del encargado",attr:"Carisma",skill:"Expresión",difficulty:6,
   cost:1,mode:"charm",resist:true,kind:"social",text:"La persona te concede su atención y podría tratarte con más generosidad."},
  Protean:{rank:1,label:"Examinar la oscuridad con ojos de depredador",attr:"Percepción",skill:"Alerta",difficulty:6,
   cost:1,mode:"intel",text:"Ves señales imperceptibles en el fondo oscuro del establecimiento."},
  Taumaturgia:{rank:1,label:"Buscar resonancias de sangre en el lugar",attr:"Inteligencia",skill:"Ocultismo",difficulty:7,
   cost:2,mode:"ritual",text:"Una lectura ritual identifica indicios, no certezas sobre la conspiración."}
 };
 function init(g){
  let w=g.worldPowers&&typeof g.worldPowers==="object"?g.worldPowers:{};
  w.used=w.used&&typeof w.used==="object"?w.used:{};
  w.discounts=w.discounts&&typeof w.discounts==="object"?w.discounts:{};
  w.impressions=w.impressions&&typeof w.impressions==="object"&&!Array.isArray(w.impressions)?w.impressions:{};
  g.worldPowers=w;return w;
 }
 function context(g){
  if(!g||!g.character)return null;
  if(g.scene==="sidevenue"&&K?.byId?.[g.sidevenue])return {id:g.sidevenue,shop:K.byId[g.sidevenue],label:K.byId[g.sidevenue].name,kind:"shop"};
  if(g.scene==="venue"&&D.locations.some(x=>x.id===g.venue))return {id:g.venue,shop:null,label:D.locations.find(x=>x.id===g.venue).name,kind:"venue"};
  if(g.scene==="district"&&g.district&&D.locations.some(x=>x.id===g.district))return {id:g.district,shop:null,label:"Barrio de "+g.district,kind:"district"};
  return null;
 }
 const nightMinutes=g=>{const n=Number(g?.clock?.minutes);return Number.isFinite(n)?(n<360?n+1440:n):null;};
 function veilActive(g,options={}){
  const state=g?.worldPowers?.veil,mins=nightMinutes(g);
  return !!(g?.embraced&&g.scene==="district"&&!options.sprinting&&state&&state.night===g.clock?.night&&
   state.district===g.district&&mins!==null&&Number.isFinite(state.until)&&mins<state.until&&
   (g.character.disciplines?.["Ofuscación"]||0)>=1);
 }
 // Adaptación limitada: sólo el eco de una intervención sobrenatural previa,
 // nunca una denuncia, un hecho registrado o una referencia acreditada.
 const impressionDiscipline={command:"Dominación",mental:"Dementación"};
 const memoryKey=g=>g.clock.night+"|Dominación|3";
 // One ordinary local consultation using a neutral appearance, not a false identity.
 const maskKey=g=>g.clock.night+"|Ofuscación|3";
 function maskPlan(g,id){
  const ctx=context(g),shop=ctx?.shop,st=g?.localPlaces?.[id],n=g?.clock?.night,m=g?.clock?.minutes;
  const reason=!g?.embraced||window.VTM_STORY?.initialDisciplinesPending?.(g)||(g.character?.disciplines?.Ofuscación||0)<3?"Requiere Ofuscación III y el Abrazo confirmado.":
   g.combat?.active||g.mechanics?.health===0?"Primero recuperate y resolvé la situación actual.":
   ctx?.kind!=="shop"||ctx.id!==id||!shop?.keeper||K?.nearest?.(g)?.type!=="clerk"?"Acercate al encargado real del establecimiento.":
   !st?.met||st.decision||g.contactMemory?.[id]?.choice||g.localClues?.includes(id)?"La consulta ordinaria ya no está pendiente.":
   !Number.isInteger(n)||n<1||!Number.isInteger(m)||m<0||m>=1440||!(m>=1080||m<360)||(m<360?360-m:1800-m)<=9?"No quedan nueve minutos completos antes del alba.":
   !window.VTM_CITY_LIFE?.shopState?.(g,shop)?.open||!window.VTM_CITY_LIFE.shopState({...g,clock:{...g.clock,minutes:(m+9)%1440}},shop)?.open?"El encargado no atiende durante toda la consulta.":
   g.mechanics?.powerHistory!=null&&(typeof g.mechanics.powerHistory!=="object"||Array.isArray(g.mechanics.powerHistory))?"El registro de poderes requiere revisión; usá la consulta ordinaria.":
   g.mechanics?.powerHistory?.[maskKey(g)]?"Ya utilizaste este círculo esta noche.":
   memoryReady(g,id)?"Ya preparaste una intervención de memoria para esta consulta; no se acumulan.":
   !Number.isFinite(g.mechanics?.blood)||g.mechanics.blood<1?"Reserva de Vitae insuficiente.":null;
  return {shop:id,night:n,minute:m,reason,blood:1,minutes:9,attr:"Carisma",skill:"Etiqueta"};
 }
 function consumeMask(g,id,expected){
  const p=maskPlan(g,id);
  if(!expected||p.reason||p.shop!==expected.shop||p.night!==expected.night||p.minute!==expected.minute)return false;
  const m=g.mechanics;m.powerHistory=m.powerHistory||{};m.powerHistory[maskKey(g)]=true;m.blood-=p.blood;return true;
 }
 function memoryContact(g,id){
  const ctx=context(g),shop=ctx?.shop,st=g.localPlaces?.[id],n=g.clock?.night;
  if(!g?.embraced||g.initialDisciplines?.status==="pending"||g.mechanics?.health===0||g.combat?.active||(g.character?.disciplines?.Dominación||0)<3||!Number.isInteger(n)||n<2||ctx?.kind!=="shop"||ctx.id!==id||!shop?.keeper||K?.nearest?.(g)?.type!=="clerk"||!st?.met||st.decision||g.contactMemory?.[id]?.choice||g.localClues?.includes(id))return null;
  return shop;
 }
 function priorImpression(g,id,kind=null){
  const n=g.clock?.night,w=g.worldPowers,m=w?.impressions?.[id];
  for(const k of kind?[kind]:["command","mental"]){
   if(impressionDiscipline[k]&&m?.[k]===n-1&&w?.used?.[(n-1)+"|"+id+"|"+impressionDiscipline[k]]===true)return k;
  }
  return null;
 }
 function memoryReady(g,id){
  const m=g.worldPowers?.memory,n=g.clock?.night;
  return !!(memoryContact(g,id)&&m?.status==="ready"&&m.shop===id&&m.night===n&&m.priorNight===n-1&&m.keeper===K.byId[id].keeper&&typeof impressionDiscipline[m.kind]==="string"&&priorImpression(g,id,m.kind)&&g.mechanics?.powerHistory?.[memoryKey(g)]===true);
 }
 function consumeMemory(g,id){
  if(!memoryReady(g,id))return false;
  g.worldPowers.memory.status="consumed";return true;
 }
 function memoryReason(g,ctx){
  if(!memoryContact(g,ctx?.id))return "Acercate a un encargado conocido con una consulta ordinaria aún pendiente, sin pista previa.";
  if(!priorImpression(g,ctx.id))return "No hay una impresión sobrenatural acreditada de la noche anterior sobre este encargado.";
  if(!Number.isFinite(g.clock?.minutes)||g.clock.minutes<0||g.clock.minutes>=1440||!(g.clock.minutes<360?360-g.clock.minutes>=12:g.clock.minutes>=1080&&1800-g.clock.minutes>=12))return "No queda tiempo suficiente esta noche.";
  if(g.mechanics?.powerHistory?.[memoryKey(g)])return "Ya utilizaste este círculo esta noche.";
  if(["Dominación","Dementación"].some(name=>g.worldPowers?.used?.[g.clock.night+"|"+ctx.id+"|"+name]))return "Ya hubo otra intervención mental en este encargado esta noche.";
  return null;
 }
 function socialPressure(g,id,options={}){
  const memory=g?.worldPowers?.impressions?.[id],n=g?.clock?.night;
  if(!memory||!Number.isInteger(n))return 0;
  const fascination=memory.presence===n?-1:0;
  const mitigation=options.memory===true&&memoryReady(g,id)?g.worldPowers.memory.kind:null;
  const coercion=memory.command===n-1&&mitigation!=="command"?1:0;
  const unease=memory.mental===n-1&&mitigation!=="mental"?1:0;
  return clamp(fascination+coercion+unease,-1,2);
 }
 function key(g,ctx,name){return g.clock.night+"|"+ctx.id+"|"+name;}
 // The rank I world entry is guidance, not another roll or clue reward.
 // All actual consultation outcomes live in the existing Túneles scene.
 function animalConsultationGuide(g){
  const F=window.VTM_FAUNA;
  if(F?.context?.(g)&&window.VTM_STORY?.faunaView?.(g)?.state==="rest")return "Interactuá con la nota del desagüe y elegí Consultar a las ratas; se usa la misma situación de los Túneles.";
  if(g?.scene==="district"&&g.district==="tuneles"&&window.VTM_FAUNA_CAPABILITIES?.tunelesDrain===true)return "Acercate al desagüe de los Túneles. Si hay ratas a la vista, interactuá con la nota; también podés resolver la situación desde el recinto.";
  if(g?.scene==="venue"&&g.venue==="tuneles")return "Desde Trabajo de campo, elegí Resolver una situación del lugar según mi ficha y la consulta de Animalismo.";
  return "La consulta requiere fauna concreta. Visitá los Túneles: desagüe o situación del recinto. No se obtiene una referencia desde cualquier lugar.";
 }
 function available(g,name){
  const rule=RULES[name],ctx=context(g);
  if(!ctx||!rule)return "Sólo disponible al explorar lugares reales";
  if(!g.embraced||g.initialDisciplines?.status==="pending")return "Requiere el Abrazo y los círculos confirmados";
  if(g.mechanics?.health===0)return "Estás incapacitado; necesitás recuperarte.";
  if((g.character.disciplines?.[rule.discipline||name]||0)<rule.rank)return "Disciplina no adquirida";
  if(g.combat?.active)return "No disponible durante el combate";
  if(rule.mode==="passive")return "Ya está activa de forma permanente";
  if(rule.mode==="contextual")return animalConsultationGuide(g);
  // The same duration shown in the menu must fit within the current night.
  const minute=g.clock?.minutes,remaining=Number.isInteger(minute)&&minute>=0&&minute<1440?
   minute<360?360-minute:minute>=1080?1800-minute:0:0;
  if(remaining<(rule.minutes||8))return "No queda tiempo suficiente antes del alba.";
  if(rule.mode==="memory"){const reason=memoryReason(g,ctx);if(reason)return reason;}
  const role=ctx.kind==="shop"?K?.nearest?.(g)?.type:ctx.kind==="venue"?window.VTM_NPCS?.nearby?.(g)?.role:null;
  if(rule.resist&&ctx.kind!=="shop")return "Requiere un interlocutor mortal";
  if(rule.resist&&role!=="clerk")return "Acercate primero al encargado";
  if(["intel","ritual","strength"].includes(rule.mode)){
   if(rule.mode==="ritual"&&ctx.kind==="district")return "Necesitás una fuente de consulta ritual en un recinto, no la calle vacía.";
   if(ctx.kind==="venue"&&!["workfield","display"].includes(role))return "Acercate a una fuente de consulta u objeto del lugar.";
   if(ctx.kind==="shop"&&!["clue","shelf","clerk"].includes(role))return "Acercate a una zona de consulta o al encargado.";
  }
  if(rule.mode==="strength"&&!(ctx.kind==="venue"&&["tuneles","passy","saintdenis"].includes(ctx.id))&&!(ctx.kind==="shop"&&["almacen","taller"].includes(ctx.shop.kind)))return "No hay una barrera física que apartar aquí";
  if(rule.mode==="speed"&&g.worldPowers?.sprintNight===g.clock.night)return "Ya activaste Celeridad esta noche";
  if(g.worldPowers?.used?.[key(g,ctx,name)])return "Ya lo intentaste aquí esta noche";
  if((g.mechanics?.blood||0)<rule.cost)return "Reserva de Sangre insuficiente";
  return null;
 }
 // Riesgos base de la misma acción; la cobertura posterior puede reducirlos.
 function riskPreview(g,name){
  const r=RULES[name];if(!r||r.mode==="contextual")return null;
  const success=r.mode==="cover"?0:({strength:7,mental:5,command:8,memory:8,charm:2,ritual:4}[r.mode]||0);
  return {successRisk:success,failureRisk:r.resist?9:6,moral:!!r.moral};
 }
 function catalog(g){
  const ctx=context(g);
  if(!ctx||!g.embraced)return [];
  return Object.entries(RULES).filter(([name,rule])=>(g.character.disciplines?.[rule.discipline||name]||0)>0&&(!rule.discipline||(g.character.disciplines?.[rule.discipline]||0)>=rule.rank))
   .map(([name,rule])=>({name,...rule,...riskPreview(g,name),reason:available(g,name)}));
 }
 function use(g,name,roll,rng=Math.random){
  const ctx=context(g),rule=RULES[name],reason=available(g,name);
  if(reason)return {error:reason};
  if(!roll||!Array.isArray(roll.dice)||!Number.isFinite(roll.net))return {error:"No se recibió una tirada válida"};
  const w=init(g),m=M.init(g);
  w.used[key(g,ctx,name)]=true;
  m.blood-=rule.cost;
  if(rule.mode==="memory"){m.powerHistory=m.powerHistory||{};m.powerHistory[memoryKey(g)]=true;}
  let opponent=null,success=roll.net>0;
  if(rule.resist){
   // Prueba simplificada de resistencia de un mortal; no revela atributos de PNJ Vástagos.
   const toughness={oficina:4,taller:3,cafe:2,almacen:3,libros:2,galeria:3}[ctx.shop.kind]||2;
   const defense=T.dice(toughness,6,rng);
   opponent={dice:defense.dice,net:defense.net};
   success=roll.net>defense.net;
  }
  let reward="",exposure=success?0:6,humanity=null,discount=0,clue=null;
  if(success){
   if(rule.mode==="intel"||rule.mode==="ritual"){
    M.reward(g,"pista",1);
    if(ctx.shop){
     g.localClues=Array.isArray(g.localClues)?g.localClues:[];
     if(!g.localClues.includes(ctx.id))g.localClues.push(ctx.id);
     clue=ctx.shop.clue;
    }else if(ctx.kind==="venue"&&g.activeQuest==="archivos"&&["policia","stjuly","hemeroteca"].includes(ctx.id)&&!g.readyReport){
     if(!g.arc)g.arc={clues:[],visited:[]};
     if(!g.arc.clues.includes(ctx.id)){
      g.arc.clues.push(ctx.id);g.arc.findings=g.arc.findings||{};
      g.arc.findings[ctx.id]={quality:"partial",method:name,night:g.clock.night};
     }
     clue="Identificaste un indicio adicional para la investigación del periodista.";
    }else{
     clue="La escena ofrece detalles que podrás utilizar en una investigación futura.";
    }
   }
   if(rule.mode==="cover"){
    M.reward(g,"cobertura",1);exposure=0;
    if(ctx.kind==="district"&&nightMinutes(g)!==null){
     w.veil={night:g.clock.night,district:ctx.id,until:nightMinutes(g)+12+2*Math.min(5,g.character.disciplines[name]||1)};
    }
   }
   if(rule.mode==="strength"){M.reward(g,"preparacion",1);exposure=7;}
   if(rule.mode==="speed"){w.sprintNight=g.clock.night;M.reward(g,"preparacion",1);}
   if(rule.mode==="mental"){M.reward(g,"influencia",1);exposure=5;}
   if(rule.mode==="memory"){
    w.memory={shop:ctx.id,keeper:ctx.shop.keeper,kind:priorImpression(g,ctx.id),priorNight:g.clock.night-1,night:g.clock.night,status:"ready"};
    exposure=8;
   }
   if(rule.mode==="command"||rule.mode==="charm"){
     discount=rule.mode==="command"?0.12:0.15;
     w.discounts[ctx.id]={night:g.clock.night,value:discount,source:name};
     exposure=rule.mode==="command"?8:2;
   }
   if(ctx.shop&&["mental","command","charm"].includes(rule.mode)){
    const previous=w.impressions[ctx.id]&&typeof w.impressions[ctx.id]==="object"?w.impressions[ctx.id]:{};
    const key=rule.mode==="charm"?"presence":rule.mode;
    w.impressions[ctx.id]={...previous,[key]:g.clock.night};
   }
   if(rule.mode==="ritual")exposure=4;
  } else exposure=rule.resist?9:6;
  if(rule.moral&&(success||rule.mode==="memory")){
   const moral=window.VTM_STORY.moralTest(g,rule.moral,rng);
   humanity={degeneration:moral.degeneration,roll:moral.roll.dice,value:g.character.humanity};
  }
  return {name:rule.discipline||name,label:rule.label,success,cost:rule.cost,roll,defense:opponent,
   exposure,humanity,discount,clue,
   description:rule.mode==="memory"?(success?rule.text+" Una inquietud previa podrá pesar menos en una única consulta ordinaria de esta noche. No obtuviste una pista; tu intervención aún entraña riesgo.":"La intervención es resistida. Gastaste la Vitae; no cambió ninguna impresión ni referencia. Podés conversar normalmente."):success?rule.text+(rule.mode==="cover"&&ctx.kind==="district"?" El velo reduce temporalmente la capacidad de los observadores de detectarte; no borra informes.":rule.mode==="charm"?" La fascinación facilita una consulta a este comerciante durante esta noche.":rule.mode==="command"||rule.mode==="mental"?" La próxima noche puede quedar desconfianza en el comercio.":""):"El intento no alcanza su objetivo; la Sangre se gastó igualmente.",
   mode:rule.mode,place:ctx.id};
 }
 return {RULES,init,context,available,catalog,riskPreview,use,veilActive,socialPressure,memoryReady,consumeMemory,maskPlan,consumeMask};
})();