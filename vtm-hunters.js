"use strict";
/* XXVII-B: un observador civil sin identidad confirmada.
 * No usa ni modifica la persecución policial; sin ataques automáticos.
 */
window.VTM_HUNTERS=(()=>{
 const districts=new Set(["passy","stjuly","elysee","hemeroteca","bastilla","saintdenis","policia","tuneles"]);
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),routes=new WeakMap();
 function source(g){
  const n=Math.floor(Number(g?.clock?.night)||0);
  if(g?.scene!=="district"||!districts.has(g.district)||n<2||
   (Number.isInteger(g?.hunters?.cooldownUntilNight)&&n<=g.hunters.cooldownUntilNight))return null;
  const voluntary=Array.isArray(g.cityLife?.surveillanceEpisodes)?g.cityLife.surveillanceEpisodes.find(e=>e&&e.night===n-1&&e.district===g.district&&e.choice==="observe"&&e.outcome==="noticed"):null;
  return voluntary||window.VTM_CITY_CONSEQUENCES?.feedingWatchSource?.(g)||null;
 }
 function init(g){
  if(!g||typeof g!=="object")return null;
  const s=g.hunters&&typeof g.hunters==="object"&&!Array.isArray(g.hunters)?g.hunters:(g.hunters={});
  if(!s.resolved||typeof s.resolved!=="object"||Array.isArray(s.resolved))s.resolved={};
  s.history=Array.isArray(s.history)?s.history.filter(v=>typeof v==="string").slice(-12):[];
  // Una preocupación nueva sólo nace de un episodio reconocido durante juego.
  // No se interpreta un seguidor o una resolución antigua como evidencia.
  const n=g.clock?.night,old=s.concerns&&typeof s.concerns==="object"&&!Array.isArray(s.concerns)?s.concerns:{};
  s.concerns=Object.fromEntries(Object.entries(old).filter(([id,v])=>validConcern(v,id,n)&&v.night>=n-6).slice(-12));
  const p=s.follower;
  if(p){
   if(!districts.has(p.district)||!Number.isInteger(p.night)||p.night<2||
    p.source!==(p.night-1)+":"+p.district||s.resolved[p.source]||
    !Number.isFinite(p.x)||!Number.isFinite(p.y)||!["watch","tail"].includes(p.mode)){
    // Un seguidor incompleto de un guardado antiguo no debe bloquear el episodio válido.
    s.follower=null;routes.delete(g);
   }
   else if(Number.isInteger(g.clock?.night)&&p.night!==g.clock.night){
    // Un seguidor de otra noche no puede bloquear episodios nuevos ni reaparecer.
    if(typeof p.source==="string"&&p.source&&!s.resolved[p.source])s.resolved[p.source]="expired";
    s.follower=null;routes.delete(g);
   }
   else{
    p.x=clamp(p.x,24,456);p.y=clamp(p.y,51,285);
    p.alert=clamp(Number(p.alert)||0,0,100);p.lost=clamp(Number(p.lost)||0,0,60);
    p.elapsed=clamp(Number(p.elapsed)||0,0,70);
   }
  }
  return s;
 }
 function validConcern(v,id,now){
  return !!(v&&v.origin==="feeding-pressure"&&districts.has(v.district)&&Number.isInteger(v.night)&&v.night>=2&&v.night<=now&&id===(v.night-1)+":"+v.district&&v.source===id&&Number.isInteger(v.lastSupportNight)&&v.lastSupportNight>=0&&v.lastSupportNight<=now&&["pending","helped"].includes(v.status));
 }
 function markConcern(g,p){
  if(p.origin!=="feeding-pressure"||source(g)?.origin!=="feeding-pressure")return;
  const s=init(g);if(s.concerns[p.source])return;
  s.concerns[p.source]={source:p.source,district:p.district,night:p.night,origin:"feeding-pressure",status:"pending",lastSupportNight:0};
  s.history.push("Noche "+g.clock.night+": te inquietó el seguimiento sin identificar. Podés comentar lo ocurrido con un vínculo local de confianza.");
  s.history=s.history.slice(-12);return true;
 }
 function concern(g,d=g?.venue||g?.district){
  const n=g?.clock?.night,s=g?.hunters;
  if(!Number.isInteger(n)||!districts.has(d)||!s?.concerns)return null;
  return Object.entries(s.concerns).filter(([id,v])=>validConcern(v,id,n)&&v.district===d&&v.status==="pending"&&n<=v.night+1&&v.lastSupportNight!==n).map(([,v])=>v).sort((a,b)=>b.night-a.night)[0]||null;
 }
 function support(g,id,success){
  const n=g.clock?.night,v=concern(g,g.venue);
  if(g.scene!=="venue"||window.VTM_NPCS?.nearby?.(g)?.role!=="npc"||!v||v.source!==id||typeof success!=="boolean")return null;
  // init() can normalize the record container; reacquire the real entry.
  const s=init(g),item=s.concerns[id];if(!item||item.status!=="pending")return null;
  item.lastSupportNight=n;
  if(success){
   item.status="helped";item.supportNight=n;
   if(s.follower?.source===id&&s.follower.night===n&&s.follower.mode==="tail"&&!s.resolved[id])
    finish(g,"supported","El episodio de vigilancia quedó concluido tras pedir apoyo local. No se identificó al desconocido.");
  }
  const message=success?"Tu vínculo escucha lo ocurrido y acepta orientarte sobre la inquietud del barrio. No implica que conozca al observador ni que pueda acusar a nadie.":"Tu vínculo no alcanza a ofrecer una orientación útil por ahora. Lo ocurrido sigue registrado; podés retomarlo en otra noche o elegir otra vía.";
  s.history.push("Noche "+n+": "+message);s.history=s.history.slice(-12);
  return {success,message,source:id};
 }
 function physicalScene(g,physics){return physics.sceneFor?.(g)||"district";}
 function sight(physics,scene,x1,y1,x2,y2){
  // Preserve public legacy 5-argument helper; runtime passes explicit district geometry.
  if(typeof scene!=="string"){y2=x2;x2=y1;y1=x1;x1=scene;scene="district";}
  const length=Math.hypot(x2-x1,y2-y1);
  for(let d=2;d<length;d+=3){
   const t=d/length;
   if(!physics.canStand(scene,x1+(x2-x1)*t,y1+(y2-y1)*t,3))return false;
  }
  return true;
 }
 function ensure(g,physics){
  const episode=source(g);if(!episode||!physics)return null;
  const s=init(g),id=episode.night+":"+episode.district;
  if(s.resolved[id])return null;
  const scene=physicalScene(g,physics);
  if(s.follower){if(s.follower.source!==id||s.follower.night!==g.clock.night)return null;if(physics.sceneInfo?.(scene)?.unitsPerMeter===10&&!physics.canStand(scene,s.follower.x,s.follower.y)){const safe=physics.nearestFree(scene,s.follower.x,s.follower.y);s.follower.x=safe.x;s.follower.y=safe.y;routes.delete(g);}return s.follower;}
  const possible=[[320,225],[80,169],[420,260],[240,260]]
   .map(([x,y])=>physics.nearestFree(scene,x,y))
   .filter(p=>physics.canStand(scene,p.x,p.y)&&Math.hypot(g.x-p.x,g.y-p.y)>=75)
   .sort((a,b)=>Math.hypot(g.x-b.x,g.y-b.y)-Math.hypot(g.x-a.x,g.y-a.y));
  if(!possible.length)return null;
  const p=possible[0];
  s.follower={district:g.district,night:g.clock.night,source:id,origin:episode.origin==="feeding-pressure"?"feeding-pressure":"voluntary",x:p.x,y:p.y,mode:"watch",alert:0,lost:0,elapsed:0};
  s.history.push("Noche "+g.clock.night+": una silueta apareció en "+g.district+".");
  s.history=s.history.slice(-12);
  return s.follower;
 }
 function position(g){
  const p=g?.hunters?.follower;
  if(!p||g.scene!=="district"||p.district!==g.district||p.night!==g.clock?.night||
   p.source!==(p.night-1)+":"+p.district||g.hunters?.resolved?.[p.source]||
   !Number.isFinite(p.x)||!Number.isFinite(p.y)||!["watch","tail"].includes(p.mode))return null;
  // Un guardado inconsistente o una noche de respiro no debe dibujar ni
  // permitir confrontar un observador sin un episodio de vigilancia vigente.
  const episode=source(g);
  return episode&&p.source===episode.night+":"+episode.district?
   {x:p.x,y:p.y,mode:p.mode}:null;
 }
 function finish(g,type,message){
  const s=init(g),p=s?.follower;if(!p)return[];
  s.resolved[p.source]=type;if(s.concerns[p.source])s.concerns[p.source].outcome=type;s.follower=null;routes.delete(g);
  s.history.push("Noche "+g.clock.night+": "+message);s.history=s.history.slice(-12);
  return [{type,text:message}];
 }
 function follow(g,p,physics,dt){
  const scene=physicalScene(g,physics);
  let route=routes.get(g);
  if(!route||route.delay<=0||route.source!==p.source||route.points.length===0||Math.hypot(g.x-route.x,g.y-route.y)>28){
   route={source:p.source,delay:.8,x:g.x,y:g.y,points:physics.path(scene,{x:p.x,y:p.y},{x:g.x,y:g.y}).slice(0,85)};
   routes.set(g,route);
  }else route.delay-=dt;
  const next=route.points[0];if(!next)return;
  const dist=Math.hypot(next.x-p.x,next.y-p.y);
  if(dist<4){route.points.shift();return;}
  const speed=physics.sceneInfo?.(scene)?.unitsPerMeter===10?20:48,t=Math.min(speed*dt,dist)/dist;
  const moved=physics.slide(scene,p.x,p.y,(next.x-p.x)*t,(next.y-p.y)*t);
  if(moved.moved){p.x=moved.x;p.y=moved.y;}else route.delay=0;
 }
 function step(g,dt,physics,options={}){
  if(!g||g.scene!=="district"||!physics||g.combat?.active)return[];
  // Al cambiar la noche, caducar el seguimiento anterior incluso sin un nuevo indicio.
  if(g.hunters)init(g);
  const p=ensure(g,physics);if(!p)return[];
  const time=clamp(Number(dt)||0,0,.07);if(time===0)return[];
  p.elapsed+=time;
  if(p.elapsed>=55)return finish(g,"vanished","La silueta desapareció sin dejar pruebas de sus intenciones.");
  const dist=Math.hypot(g.x-p.x,g.y-p.y),hidden=!!g.stealthChase?.crouched;
  const seen=sight(physics,physicalScene(g,physics),p.x,p.y,g.x,g.y);
  const veil=window.VTM_WORLD_POWERS?.veilActive?.(g,{sprinting:!!options.sprinting});
  const observable=seen&&dist<=((hidden?45:100)+(options.sprinting&&!hidden?28:0))*(veil ? 0.45 : 1);
  if(observable){p.alert=clamp(p.alert+time*(options.moving?40:18),0,100);p.lost=0;}
  else{p.alert=clamp(p.alert-time*25,0,100);if(p.mode==="tail")p.lost+=time;}
  const events=[];
  if(p.mode==="watch"&&p.alert>=45){
   p.mode="tail";p.lost=0;const canDiscuss=markConcern(g,p);
   events.push({type:"follow",text:"Una silueta sin insignias parece seguirte. Su identidad sigue sin confirmar."+(canDiscuss?" Podés retirarte o comentar lo ocurrido con un vínculo local en su horario.":" Podés retirarte o decidir si querés hablar.")});
  }
  if(p.mode==="tail"){
   if(!observable&&p.lost>=4)return events.concat(finish(g,"escaped","Perdiste a quien parecía seguirte. No conocés su identidad."));
   if(observable)follow(g,p,physics,time);
   // La cercanía no permite reconocer a alguien a través de una pared.
   if(observable&&Math.hypot(g.x-p.x,g.y-p.y)<22)
    return events.concat(finish(g,"near","El desconocido se acercó, observó tu rostro y se retiró sin agredirte."));
  }
  return events;
 }
 function canConfront(g,physics){
  const p=position(g);
  return !!(p&&p.mode==="tail"&&physics&&!g.combat?.active&&
   !g.hunters?.resolved?.[g.hunters.follower.source]&&Math.hypot(g.x-p.x,g.y-p.y)<=65&&
   sight(physics,physicalScene(g,physics),g.x,g.y,p.x,p.y));
 }
 function decide(g,physics,choice,success=false){
  if(!["withdraw","dialogue","defend"].includes(choice)||!canConfront(g,physics))return [];
  // El forcejeo es una elección arriesgada, nunca una ejecución automática.
  // Al dejar al jugador con al menos un nivel de Salud, no bloquea la partida.
  if(choice==="defend"&&!(Number(g.mechanics?.health)>=2))return [];
  const events=choice==="withdraw"?
   finish(g,"withdrew","Te apartaste sin confrontar a la silueta. Su identidad sigue siendo desconocida."):
   choice==="defend"?
    finish(g,success?"broke_free":"shaken",success?
     "Empujaste al desconocido y abriste paso para escapar. Su identidad sigue sin confirmar.":
     "El forcejeo salió mal: recibiste un golpe antes de lograr separarte. No sabés quién te seguía."):
    finish(g,success?"spoken":"refused",success?
     "El desconocido responde con evasivas y se retira. No obtuviste una identidad verificable.":
     "El desconocido evita responder y se aleja. No obtuviste información verificable.");
  // Una confrontación voluntaria da una noche de respiro; no altera a la policía.
  if(events.length){
   const s=init(g),night=Math.floor(Number(g.clock?.night)||0);
   if(night>0)s.cooldownUntilNight=Math.max(
    Number.isInteger(s.cooldownUntilNight)?s.cooldownUntilNight:0,night+1);
  }
  return events;
 }
 // Hostilidad manifiesta, tras vigilancia previa; identidad aún desconocida.
 function canFight(g,physics){
  const p=g?.hunters?.follower;
  return !!(canConfront(g,physics)&&g.elizabeth?.hunters===true&&
   Number(g.exposure)>=75&&Number(p?.alert)>=45&&Number(g.mechanics?.health)>=2);
 }
 function finishFight(g,place){
  const p=g?.hunters?.follower;
  if(!p||place!=="street-vigilante:"+p.source||g.combat?.active)return [];
  const result=g.combat?.records?.[place];
  if(!["won","lost","escaped"].includes(result)||g.hunters?.resolved?.[p.source])return [];
  const descriptions={
   won:"Neutralizaste al agresor y escapaste. No sabés si pertenece a una célula organizada.",
   lost:"Te auxiliaron tras la pelea. El agresor desapareció sin identificarse.",
   escaped:"Escapaste sin poder identificar a quien te perseguía."
  };
  const events=finish(g,"fight_"+result,descriptions[result]);
  if(events.length){
   const s=init(g);
   s.cooldownUntilNight=Math.max(Number(s.cooldownUntilNight)||0,(Number(g.clock?.night)||0)+1);
  }
  return events;
 }
 function draw(ctx,g,time=0){
  const p=position(g);if(!p||!ctx)return;
  // Neutral silhouette: only position()/mode already visible to the player. No faction or identity information.
  const layout=window.VTM_URBAN_LAYOUT?.byId?.[g.district];const noir=(!!layout||window.VTM_NOIR_BACKPLATE?.active())&&window.VTM_NOIR_ACTORS?.draw(ctx,p.x,p.y,{npc:{skin:"#8b8178",hair:"#30313a",color:"#292e38"},walking:p.mode==="tail",facing:"down",cycle:time,time,scale:layout?.actorScale||.65,groundAnchor:!!layout});
  if(!noir){ctx.fillStyle="#141820aa";ctx.fillRect(p.x-9,p.y+9,18,4);
  ctx.fillStyle="#44434a";ctx.fillRect(p.x-6,p.y-11,12,19);
  ctx.fillStyle="#9f978e";ctx.fillRect(p.x-4,p.y-17,8,7);
  ctx.fillStyle="#34323b";ctx.fillRect(p.x-7,p.y-24,14,7);}
  if(noir&&p.mode==="tail"){ctx.save();ctx.fillStyle="#b9a58d";ctx.font="8px Georgia";ctx.textAlign="center";ctx.fillText("¿SEGUIMIENTO?",p.x,p.y-23);ctx.restore();return;}
  if(p.mode==="tail"){ctx.fillStyle="#d6c0ac";ctx.font="bold 8px monospace";ctx.textAlign="center";ctx.fillText("¿SEGUIMIENTO?",p.x,p.y-30);}
 }
 function summary(g){const p=position(g),s=g?.hunters;return {active:!!p,mode:p?.mode||"sin seguimiento",history:Array.isArray(s?.history)?s.history.slice(-5):[]};}
 return Object.freeze({source,init,ensure,position,sight,step,canConfront,canFight,finishFight,decide,concern,support,draw,summary,version:"27C.2"});
})();