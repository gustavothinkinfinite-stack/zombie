"use strict";
/* V0.7: combate por turnos y poderes por círculo.
   Adaptación interactiva de Vampiro 3.ª edición: iniciativa, ataque, daño y absorción.
   Los efectos concretos se simplifican para el prototipo, nunca sustituyen la ficha de mesa. */
window.VTM_TACTICS=(()=>{
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const EQ=window.VTM_EQUIPMENT,ADV=window.VTM_ADVANCED_TACTICS||null;
 const ENEMIES=Object.freeze({
  bapthiste:{name:"Bapthiste, Brujah rebelde",health:9,dex:4,wits:4,str:4,stamina:4,skill:3,willpower:7,armor:0,ammo:0,style:"agresivo",damage:"contundente",reward:3},
  saintdenis:{name:"Matón de Saint-Denis",health:6,dex:3,wits:2,str:3,stamina:2,skill:2,willpower:2,armor:0,ammo:0,style:"agresivo",damage:"contundente",reward:2},
  bastilla:{name:"Provocador de Bastilla",health:6,dex:3,wits:3,str:2,stamina:2,skill:2,willpower:3,armor:0,ammo:0,style:"evasivo",damage:"contundente",reward:2},
  passy:{name:"Custodio armado de Passy",health:7,dex:3,wits:2,str:2,stamina:3,skill:3,willpower:4,armor:1,ammo:4,style:"armado",damage:"letal",reward:3}
 });
 // Poderes de 1 a 5. Celeridad, Potencia y Fortaleza mantienen además efecto pasivo.
 const POWERS=Object.freeze({
  Animalismo:[
   ["Susurros Salvajes","intel",1,"Sos capaz de obtener indicios del comportamiento de animales cercanos."],
   ["La Llamada","intel",1,"La fauna de los alrededores acude y revela rutas poco transitadas."],
   ["Reprimir a la Bestia","calm",1,"Calmás por un momento los impulsos violentos de una criatura."],
   ["Comunión de Espíritus","intel",2,"Proyectás tu percepción por un animal y reconocés sus alrededores."],
   ["Apartar a la Bestia","calm",2,"Intentás desplazar temporalmente la furia predatoria." ]],
  Auspex:[
   ["Sentidos Agudizados","intel",1,"Percibís detalles ocultos a los sentidos mortales."],
   ["Percepción del Aura","read",1,"Interpretás señales emocionales de una criatura cercana."],
   ["El Toque del Espíritu","intel",1,"Un objeto revela rastros de su propietario anterior."],
   ["Telepatía","read",2,"Percibís pensamientos superficiales en un intercambio breve."],
   ["Proyección Psíquica","intel",3,"Tu conciencia contempla una zona distante, dejando el cuerpo vulnerable."]],
  Celeridad:[
   ["Celeridad 1","speed",1,"Gastás un punto de Sangre para realizar una acción física adicional durante el turno."],
   ["Celeridad 2","speed",1,"Podés realizar dos acciones físicas adicionales al activar Celeridad."],
   ["Celeridad 3","speed",1,"Podés realizar tres acciones físicas adicionales al activar Celeridad."],
   ["Celeridad 4","speed",1,"Podés realizar cuatro acciones físicas adicionales al activar Celeridad."],
   ["Celeridad 5","speed",1,"Podés realizar cinco acciones físicas adicionales al activar Celeridad."]],
  Dementación:[
   ["Pasión","social",1,"Intensificás la emoción dominante de un interlocutor."],
   ["Hechizar","social",1,"La víctima se distrae ante percepciones perturbadoras."],
   ["Los Ojos del Caos","intel",1,"Descubrís patrones desordenados que ocultan indicios."],
   ["La Voz de la Locura","terror",2,"Sembrás una conmoción emocional muy difícil de ocultar."],
   ["Locura Total","terror",2,"Provocás un episodio de desorientación de consecuencias impredecibles."]],
  Dominación:[
   ["Orden","command",1,"Una instrucción breve impone una vacilación a un mortal que te mira."],
   ["Mesmerismo","command",1,"Una instrucción más elaborada domina un encuentro breve."],
   ["La Mente Olvidadiza","cover",1,"Alterás el recuerdo inmediato de un testigo."],
   ["Condicionamiento","social",2,"Moldeás progresivamente la obediencia en una relación previa."],
   ["Posesión","command",3,"Intentás dirigir temporalmente el cuerpo de un mortal." ]],
  Fortaleza:[
   ["Fortaleza 1","passive",0,"Recibís un dado permanente de absorción adicional."],
   ["Fortaleza 2","passive",0,"Recibís dos dados permanentes de absorción adicional."],
   ["Fortaleza 3","passive",0,"Recibís tres dados permanentes de absorción adicional."],
   ["Fortaleza 4","passive",0,"Recibís cuatro dados permanentes de absorción adicional."],
   ["Fortaleza 5","passive",0,"Recibís cinco dados permanentes de absorción adicional."]],
  Ofuscación:[
   ["Capa de Sombras","cover",1,"Permanecés inmóvil en un lugar poco visible."],
   ["Presencia Invisible","escape",1,"Pasás inadvertido mientras evitás llamar la atención."],
   ["Máscara de las Mil Caras","social",1,"Alterás la impresión que otros reciben de tu aspecto."],
   ["Desvanecimiento del Ojo Mental","escape",2,"Desaparecés de la percepción ordinaria de un perseguidor."],
   ["Encubrir a los Reunidos","cover",2,"Extendés el disimulo sobrenatural a tus acompañantes."]],
  Potencia:[
   ["Potencia 1","passive",0,"Sumás un éxito automático de fuerza en el daño."],
   ["Potencia 2","passive",0,"Sumás dos éxitos automáticos de fuerza en el daño."],
   ["Potencia 3","passive",0,"Sumás tres éxitos automáticos de fuerza en el daño."],
   ["Potencia 4","passive",0,"Sumás cuatro éxitos automáticos de fuerza en el daño."],
   ["Potencia 5","passive",0,"Sumás cinco éxitos automáticos de fuerza en el daño."]],
  Presencia:[
   ["Fascinación","social",1,"Tu carisma provoca interés inmediato."],
   ["Mirada Aterradora","terror",1,"Intimidás con una presencia sobrenatural."],
   ["Encantamiento","social",1,"Un interlocutor siente una simpatía difícil de explicar."],
   ["Invocación","invocation",2,"Convocás a un contacto conocido que todavía no te ha concedido su referencia. Puede aceptar o rechazar la audiencia; no lo obliga a servirte."],
   ["Majestad","social",2,"Tu porte exige respeto y paraliza una confrontación." ]],
  Protean:[
   ["Ojos de la Bestia","intel",1,"Distinguís formas y movimientos en la oscuridad."],
   ["Garras de la Bestia","claws",1,"Tus manos desarrollan garras capaces de causar daño agravado."],
   ["Fusión con la Tierra","escape",1,"Desaparecés dentro de la tierra cuando el entorno lo permite."],
   ["Forma de la Bestia","claws",2,"Adoptás la fuerza y los instintos de una bestia."],
   ["Forma de Niebla","escape",2,"Te deslizás sin cuerpo sólido para evitar un peligro."]],
  Taumaturgia:[
   ["Sabor de la Sangre","intel",1,"Interpretás una muestra de vitae para descubrir indicios."],
   ["Furia de la Sangre","social",1,"Manipulás el impulso sanguíneo de otro ser, con riesgo para la Mascarada."],
   ["Potencia de la Sangre","blood",1,"Tu vitae se concentra temporalmente en una manifestación de poder."],
   ["Robo de Vitae","blood",2,"Una transferencia de vitae puede recuperar parte de tu reserva."],
   ["Caldero de Sangre","terror",2,"Invocás un efecto sanguíneo muy peligroso y evidente."]]
 });
 const keys=Object.keys(POWERS);
 const dice=(count,difficulty=6,rng=Math.random)=>{
  const values=Array.from({length:Math.max(1,Math.min(30,Math.round(count)||1))},()=>Math.floor(rng()*10)+1);
  const successes=values.filter(v=>v>=difficulty).length,ones=values.filter(v=>v===1).length;
  return {dice:values,net:Math.max(0,successes-ones),success:successes>ones,botch:successes===0&&ones>0};
 };
 const rank=(g,k)=>Math.max(0,Number(g.character?.attr?.[k])||1);
 const skill=(g,k)=>Math.max(0,Number(g.character?.skills?.[k])||0);
 const power=(g,k)=>Math.max(0,Number(g.character?.disciplines?.[k])||0);
 function init(g){
  g.combat=g.combat||{};
  g.combat.records=g.combat.records||{};
  g.combat.serial=Math.max(0,Math.floor(Number(g.combat.serial)||0));
  if(EQ)EQ.init(g);
  if(g.combat.active?.enemy){const enemy=g.combat.active.enemy,def=ENEMIES[g.combat.active.place];if(def)for(const key of ["willpower","armor","style","ammo"])if(enemy[key]===undefined)enemy[key]=def[key];}
  const m=g.mechanics||{};
  const oldHealthOnly=!m.damage;
  m.damage=m.damage||{contundente:0,letal:0,agravado:0};
  if(oldHealthOnly&&Number.isFinite(m.health)&&m.health<7)m.damage.contundente=Math.max(0,7-m.health);
  for(const k of ["contundente","letal","agravado"])m.damage[k]=clamp(Number(m.damage[k])||0,0,7);
  // La Salud del guardado es autoritativa. Conservar severidad registrada hasta
  // la pérdida efectiva y tratar el faltante histórico sin categoría como contundente.
  m.health=clamp(Number.isFinite(m.health)?m.health:7,0,7);
  let remaining=7-m.health;
  for(const kind of ["agravado","letal","contundente"]){m.damage[kind]=Math.min(m.damage[kind],remaining);remaining-=m.damage[kind];}
  m.damage.contundente+=remaining;
  const active=g.combat.active;
  if(active){
   if(!Number.isInteger(active.encounterId)||active.encounterId<1){
    active.encounterId=++g.combat.serial;
    const old=g.clock?.night+"|celerity|"+active.round;
    if(m.powerHistory?.[old])m.powerHistory[g.clock?.night+"|celerity|"+active.encounterId+"|"+active.round]=true;
   }else g.combat.serial=Math.max(g.combat.serial,active.encounterId);
  }
  m.guard=clamp(Number(m.guard)||0,0,4);
  m.battleSpeed=clamp(Number(m.battleSpeed)||0,0,6);
  m.claws=!!m.claws;
  g.mechanics=m;
  // Sólo estos estados nuevos se depuran; las intenciones legacy no se reescriben.
  if(active?.powerIntents)for(const key of ["beastRestraint","sensoryDistraction"]){if(Object.prototype.hasOwnProperty.call(active.powerIntents,key)&&!specialRemaining(g,key))delete active.powerIntents[key];}
  return g.combat;
 }
 function wounds(g){
  const hp=init(g)&&g.mechanics.health;
  return hp<=0?-5:hp<=1?-2:hp<=3?-2:hp<=5?-1:0;
 }
 function status(g){
  const m=g.mechanics;init(g);
  return "Salud "+m.health+"/7 · contundente "+m.damage.contundente+
   " · letal "+m.damage.letal+" · agravado "+m.damage.agravado+
   (g.embraced?" · Sangre "+m.blood+"/10":"")+
   (g.combat.active?" · enemigo "+g.combat.active.enemy.health+"/"+g.combat.active.enemy.max:"")+
   (specialRemaining(g,"beastRestraint")?" · Bestia contenida: "+specialRemaining(g,"beastRestraint")+" ataques especiales pendientes":"")+
   (specialRemaining(g,"sensoryDistraction")?" · percepción perturbada: una evasión especial pendiente":"")+
   (EQ?" · "+EQ.summary(g):"");
 }
 function deal(g,damage,type){
  init(g);const m=g.mechanics,amount=clamp(Math.floor(damage),0,m.health);
  m.damage[type]=(m.damage[type]||0)+amount;
  m.health=clamp(m.health-amount,0,7);
  return {amount,health:m.health,type};
 }
 function soak(g,type,raw,rng=Math.random){
  init(g);
  const isVampire=!!g.embraced,fort=isVampire?power(g,"Fortaleza"):0;
  // Fortaleza puede absorber agravado. Los mortales no absorben daño letal con Resistencia.
  const armor=type==="agravado"?0:EQ?.init(g).armor?EQ.ITEMS.chaleco.soak:0;
  const pool=(type==="agravado"?fort:type==="letal"?(isVampire?rank(g,"Resistencia")+fort:0):rank(g,"Resistencia")+fort)+armor;
  const rolled=pool>0?dice(pool,6,rng):{dice:[],net:0};
  let rest=Math.max(0,raw-rolled.net-g.mechanics.guard);
  g.mechanics.guard=0;
  if(type==="contundente"&&isVampire)rest=Math.max(0,Math.floor(rest/2));
  return {soaked:raw-rest,damage:rest,dice:rolled.dice,pool};
 }
 function start(g,place){
  init(g);const e=ENEMIES[place];
  if(!e)return {error:"Aquí no hay un encuentro de combate definido."};
  if(g.combat.active)return {error:"Ya participás en un combate."};
  if(g.combat.records[place]==="won")return {error:"Ya neutralizaste la amenaza de este lugar."};
  if(g.mechanics.health<=0)return {error:"Estás incapacitado; necesitás recuperarte."};
  if(place==="bapthiste"&&window.VTM_ELIZABETH?.canBattle){const reason=window.VTM_ELIZABETH.canBattle(g);if(reason)return {error:reason};if(!window.VTM_ELIZABETH.markBattle(g))return {error:"El encuentro ya no está disponible."};}
  g.mechanics.guard=0;g.mechanics.battleSpeed=0;g.mechanics.claws=false;
  g.combat.active={place,encounterId:++g.combat.serial,round:1,enemy:{name:e.name,health:e.health,max:e.health,dex:e.dex,wits:e.wits,str:e.str,stamina:e.stamina,skill:e.skill,damage:e.damage,willpower:e.willpower,armor:e.armor,ammo:e.ammo,style:e.style},history:[],ended:false,tactical:ADV?{distance:1}:undefined};
  ADV?.init(g);
  return {started:true,enemy:e.name};
 }
 // Encuentro independiente, identificado por episodio; sin recompensas de lugar.
 function startStreet(g){
  if(!window.VTM_HUNTERS?.canFight(g,window.VTM_PHYSICS))
   return {error:"No existe una amenaza civil que justifique este combate."};
  init(g);
  if(g.combat.active)return {error:"Ya hay un combate activo."};
  if(g.mechanics.health<=0)return {error:"Estás incapacitado; necesitás recuperarte."};
  const place="street-vigilante:"+g.hunters.follower.source;
  if(g.combat.records[place])return {error:"Este encuentro ya se resolvió."};
  const enemy={name:"Vigilante hostil sin identificar",health:5,max:5,
   dex:3,wits:2,str:2,stamina:2,skill:2,willpower:3,armor:0,ammo:0,
   style:"evasivo",damage:"contundente"};
  g.mechanics.guard=0;g.mechanics.battleSpeed=0;g.mechanics.claws=false;
  g.combat.active={place,encounterId:++g.combat.serial,round:1,enemy,history:[],ended:false,
   tactical:ADV?{distance:1}:undefined};
  ADV?.init(g);
  return {started:true,enemy:enemy.name,place};
 }
 function action(g,choice,rng=Math.random){
  if(choice==="niebla"){const reason=mistReason(g);if(reason)return {error:reason};}
  init(g);
  const encounter=g.combat.active;if(!encounter||encounter.ended)return {error:"No hay combate activo."};
  if(g.mechanics.health<=0){
   g.combat.records[encounter.place]="lost";g.combat.active=null;g.mechanics.guard=0;g.mechanics.battleSpeed=0;g.mechanics.claws=false;
   return {ended:true,defeat:true,place:encounter.place,round:encounter.round,choice,playerInit:0,enemyInit:0,damageToPlayer:0,log:["La Salud estaba agotada; el encuentro termina por incapacidad."]};
  }
  const e=encounter.enemy;
  const valid=["golpe","arma","disparo","esquiva","huida","niebla","recargar",...(ADV?.MOVES||[])].includes(choice);
  if(!valid)return {error:"Acción no admitida."};
  const invalid=ADV?.valid(g,choice);if(invalid)return {error:invalid};
  if(EQ&&choice!=="recargar"){const reason=EQ.moveAllowed(g,choice);if(reason)return {error:reason};}
  if(choice==="recargar"&&(!EQ||EQ.init(g).equipped!=="pistola"||EQ.init(g).ammo<=0||EQ.init(g).magazine>=6))return {error:"No podés recargar ahora."};
  const log=[],playerInit=rank(g,"Destreza")+rank(g,"Astucia")+Math.floor(rng()*10)+1+
   (g.embraced?Math.min(3,power(g,"Celeridad")):0);
  const enemyInit=e.dex+e.wits+Math.floor(rng()*10)+1;
  const outcome={playerInit,enemyInit,round:encounter.round,choice,log,playerRoll:null,enemyRoll:null,ended:false};
  let done=false,dodging=choice==="esquiva";
  const escape=()=>{encounter.ended=true;g.combat.records[encounter.place]="escaped";done=true;outcome.ended=true;};
  const player=()=>{
   if(choice==="niebla"){
    // Una acción de turno real: sin bonificaciones de retirada, distancia ni Celeridad.
    const m=g.mechanics,key=mistKey(g);m.powerHistory=m.powerHistory||{};m.powerHistory[key]=true;m.blood-=2;
    outcome.vitaeSpent=2;
    const t=dice(rank(g,"Resistencia")+skill(g,"Supervivencia")+wounds(g),7,rng);
    outcome.playerRoll=t;
    log.push(t.success?"Tu forma se vuelve bruma. Abandonás el encuentro sin vencer al adversario. (−2 Vitae)":"La transformación no se sostiene. Gastaste 2 Vitae y seguís en el encuentro.");
    if(t.success)escape();
    return;
   }
   if(choice==="huida"){
    const veil=Math.max(takeIntent(g,"retreat2"),takeIntent(g,"retreat4"));
    if(veil)log.push("Retirada sobrenatural preparada +"+veil+" dado(s), consumida en este intento.");
    const t=dice(rank(g,"Destreza")+skill(g,"Atletismo")+wounds(g)+(ADV?.init(g)?.distance||0)+
      (g.embraced?power(g,"Celeridad"):0)+veil,7,rng);
    outcome.playerRoll=t;log.push(t.success?"Escapaste antes de quedar rodeado.":"Tu intento de retirada fracasó.");
    if(t.success)escape();
    return;
   }
   if(dodging){log.push("Adoptás una postura defensiva.");return;}
   if(ADV?.move(g,choice,log,rng))return;
   if(choice==="recargar"){const r=EQ.reload(g);log.push(r.ok?"Recargaste "+r.loaded+" cartucho(s); quedan "+r.reserve+" en reserva.":r.error);return;}
   const st=choice==="golpe"?"Pelea":choice==="arma"?"Armas Cuerpo a Cuerpo":"Armas de Fuego";
   if(choice==="disparo"){if(!EQ?.useAmmo(g)){log.push("No queda munición.");return;}log.push("Disparaste un cartucho.");}
   const readBonus=takeIntent(g,"readAttack");if(readBonus)log.push("Lectura del adversario +"+readBonus+" dado, consumida.");
   const p=dice(rank(g,"Destreza")+skill(g,st)+wounds(g)+
    (g.embraced&&g.mechanics.battleSpeed>0?1:0)+(ADV?.outgoing(g,choice)||0)+readBonus,choice==="disparo"?7:6,rng);
   outcome.playerRoll=p;
   if(!p.success){log.push("Tu ataque falló ("+p.dice.join(", ")+").");return;}
   const weapon=EQ?.ITEMS[EQ.init(g).equipped];
   const type=g.embraced&&g.mechanics.claws&&choice==="golpe"?"agravado":choice==="disparo"?"letal":choice==="arma"?weapon?.damage||"contundente":"contundente";
   const extra=type==="agravado"?1:choice==="arma"?weapon?.bonus||0:0;
   const dmg=dice(choice==="disparo"?(weapon?.bonus||3)+1+Math.max(0,p.net-1):rank(g,"Fuerza")+Math.max(0,p.net-1)+extra,6,rng);
   const potency=g.embraced&&choice!=="disparo"?power(g,"Potencia"):0;
   const raw=Math.max(0,dmg.net+potency);
   if(e.style==="evasivo"&&e.health<=Math.ceil(e.max/2)){
    if(consumeSpecial(g,"sensoryDistraction"))log.push("La percepción sobrenaturalmente perturbada anuló la evasión adicional de este intercambio. La absorción normal sigue vigente.");
    else if(dice(e.dex+2,7,rng).net>=p.net){log.push("El adversario esquivó el ataque.");return;}
   }
   const armor=type==="agravado"?0:e.stamina+(e.armor||0);
   const absorbed=dice(armor,6,rng);
   const net=Math.max(0,raw-absorbed.net);
   e.health=clamp(e.health-net,0,e.max);
   log.push("Ataque "+st+": "+p.net+" éxitos; daño "+raw+", absorción "+absorbed.net+
    ", "+net+" "+type+" ("+e.health+" Salud enemiga).");
   outcome.damageToEnemy=net;
   if(e.health===0){
    encounter.ended=true;g.combat.records[encounter.place]="won";done=true;outcome.ended=true;
    outcome.victory=true;log.push("La amenaza quedó neutralizada.");
   }
  };
  const npc=()=>{
   if(done)return;
   if(e.skipAttack){e.skipAttack=false;log.push("El adversario pierde su acción por un poder sobrenatural.");return;}
   if(ADV?.enemyMove(g,e,log))return;
   const anticipated=takeIntent(g,"readDefense");if(anticipated)log.push("Anticipación del ataque: −"+anticipated+" dado del adversario, consumida.");
   const aggressive=e.style==="agresivo"&&e.health<=3,restrained=aggressive&&consumeSpecial(g,"beastRestraint");
   if(restrained)log.push("La Bestia contenida no concede su dado de agresión adicional; el adversario realiza su ataque normal.");
   const attack=dice(Math.max(1,e.dex+e.skill+(aggressive&&!restrained?1:0)-(ADV?.incoming(g,choice)||0)-anticipated),6,rng);outcome.enemyRoll=attack;
   if(e.style==="armado"&&e.ammo>0){e.ammo--;log.push("El custodio disparó ("+e.ammo+" cartuchos restantes).");}
   else if(e.style==="armado"&&e.ammo<=0){e.damage="contundente";log.push("El custodio agotó su munición y combate a golpes.");}
   if(!attack.success){log.push("El adversario falló su ataque.");return;}
   const dodge=dodging?dice(rank(g,"Destreza")+skill(g,"Esquivar")+wounds(g),6,rng):{net:0,dice:[]};
   if(dodge.net>=attack.net&&dodge.net>0){log.push("Evitaste el ataque por Esquivar.");return;}
   const dmg=dice(e.str+Math.max(0,attack.net-1)+(e.damage==="letal"?1:0),6,rng);
   const absorb=soak(g,e.damage,dmg.net,rng);
   const actual=absorb.damage>0?deal(g,absorb.damage,e.damage).amount:0;
   log.push("El enemigo causó "+dmg.net+" de daño "+e.damage+"; absorción "+absorb.soaked+
    "; daño sufrido (pérdida efectiva de Salud) "+actual+".");
   outcome.damageToPlayer=actual;
   if(g.mechanics.health<=0){
    done=true;encounter.ended=true;g.combat.records[encounter.place]="lost";outcome.ended=true;outcome.defeat=true;
    log.push("Quedaste incapacitado. El combate terminó.");
   }
  };
  // La defensa se declara antes del ataque enemigo. Iniciativa determina quién ejecuta primero.
  if(playerInit>=enemyInit){player();npc();}
  else{npc();if(!done)player();}
  // En el manual, las acciones extra de Celeridad suceden al final del turno.
  const extra=(choice==="golpe"||choice==="arma"||choice==="disparo")?g.mechanics.battleSpeed:0;
  for(let i=0;i<extra&&!done;i++){log.push("Acción física adicional "+(i+1)+" por Celeridad.");player();}
  g.mechanics.battleSpeed=0;
  if(g.mechanics.claws&&choice==="golpe")g.mechanics.claws=false;
  ADV?.after(g,choice);
  encounter.history.push({round:encounter.round,choice,log:[...log]});
  encounter.history=encounter.history.slice(-10);
  if(!outcome.ended)encounter.round++;
  else{outcome.place=encounter.place;g.combat.active=null;g.mechanics.guard=0;g.mechanics.battleSpeed=0;g.mechanics.claws=false;}
  return outcome;
 }
 function recover(g,amount,type="contundente"){
  init(g);const m=g.mechanics;
  const healed=Math.min(7-m.health,Math.max(0,Math.floor(amount)));
  if(!healed)return 0;
  m.health+=healed;
  let remaining=healed;
  for(const t of [type,"contundente","letal","agravado"]){
   const reduce=Math.min(m.damage[t]||0,remaining);
   m.damage[t]-=reduce;remaining-=reduce;
  }
  return healed;
 }
 function known(g,name){
  return keys.includes(name)&&g.embraced&&g.initialDisciplines?.status!=="pending"&&power(g,name)>0;
 }
 // Sólo convoca una audiencia con un contacto conocido y neutral del lugar.
 // La autorización es específica para esa conversación, no una ventaja general.
 const invocationFactions={ingrid:"nosferatu",lucien:"brujah",isabelle:"tremere",marcus:"tremere",john:"camarilla"};
 function invocationTrust(g,npc){const faction=invocationFactions[npc.id],standing=faction?(g.factions?.[faction]||0):0;return (g.npcRelations?.[npc.id]||0)+(standing>=20?1:standing<=-20?-1:0);}
 function invocationContext(g){
  const N=window.VTM_NPCS,A=window.VTM_ARCS,npc=N?.byLocation?.[g?.venue];
  const deny=reason=>({reason,npc:null});
  if(!g?.embraced||g.initialDisciplines?.status==="pending"||power(g,"Presencia")<4)return deny("Requiere Presencia 4 después del Abrazo.");
  if(window.VTM_CITY_CONSEQUENCES?.activeInvitation?.(g))return deny("Ya acordaste una audiencia de responsabilidad mediante Encantamiento. No se acumulan convocatorias.");
  if(g.mechanics?.health===0)return deny("Estás incapacitado.");
  if(g?.combat?.active)return deny("Invocación requiere una audiencia, no un adversario en combate.");
  if(g?.scene!=="venue"||!npc||!invocationFactions[npc.id])return deny("Entrá en un lugar con un contacto elegible (Isabelle, Ingrid, Lucien, John o Marcus).");
  if(!g.knownNpcs?.includes(npc.id))return deny("Primero conocé a "+npc.name+" mediante una conversación ordinaria.");
  if(!["workfield","npc"].includes(N.nearby?.(g)?.role))return deny("Acercate a la zona de trabajo o al interlocutor.");
  if(!A?.presence?.(npc.id,g.clock)||!A.presence(npc.id,{minutes:(g.clock.minutes+10)%1440}))return deny(npc.name+" no puede atender durante los próximos diez minutos. Regresá en su horario.");
  if(g.npcFlags?.[npc.id]?.aid||g.access?.[npc.aidKey])return deny("Este contacto ya te concedió su referencia; no hay otra que pedir mediante Invocación.");
  const trust=invocationTrust(g,npc);
  if(trust<0)return deny(npc.name+" desconfía de vos. La convocatoria no fuerza una relación hostil.");
  if(trust>=1)return deny(npc.name+" ya confía en vos. Podés solicitar su referencia sin gastar Vitae.");
  return {reason:null,npc,minutes:10,difficulty:6,dice:Math.max(1,Math.min(30,Math.round(rank(g,"Carisma")+skill(g,"Expresión")+(g.mechanics?.health<=5?(g.mechanics.health<=3?-2:-1):0))))};
 }
 function invocationAudience(g,id){
  const ticket=g?.mechanics?.invocation,N=window.VTM_NPCS,A=window.VTM_ARCS,npc=N?.byLocation?.[g?.venue];
  return !!(g?.embraced&&g.initialDisciplines?.status!=="pending"&&power(g,"Presencia")>=4&&g.mechanics?.health>0&&!g.combat?.active&&g.scene==="venue"&&ticket?.status==="accepted"&&ticket.night===g.clock.night&&ticket.venue===g.venue&&ticket.npc===id&&npc?.id===id&&N.nearby?.(g)?.role==="npc"&&A?.presence?.(id,g.clock)&&invocationTrust(g,npc)>=0&&!g.npcFlags?.[id]?.aid&&!g.access?.[npc.aidKey]);
 }
 function consumeInvocation(g,id){if(!invocationAudience(g,id))return false;g.mechanics.invocation.status="used";return true;}
 function activeEnemy(g){
  const fight=g?.combat?.active;
  return !!(fight&&!fight.ended&&fight.enemy&&Number.isFinite(fight.enemy.health)&&fight.enemy.health>0);
 }
 // Estados sobrenaturales ligados a este encuentro, no ventajas globales.
 const INTENTS=Object.freeze({readAttack:{discipline:"Auspex",rank:2,bonus:1},readDefense:{discipline:"Auspex",rank:4,bonus:1},
  retreat2:{discipline:"Ofuscación",rank:2,bonus:1},retreat4:{discipline:"Ofuscación",rank:4,bonus:2}});
 function intent(g,key){
  const spec=INTENTS[key],fight=g?.combat?.active,value=fight?.powerIntents?.[key];
  return spec&&activeEnemy(g)&&g.embraced&&power(g,spec.discipline)>=spec.rank&&value?.night===g.clock.night&&value?.encounter===fight.encounterId?spec.bonus:0;
 }
 function markIntent(g,key){
  const fight=g.combat.active;fight.powerIntents=fight.powerIntents&&typeof fight.powerIntents==="object"&&!Array.isArray(fight.powerIntents)?fight.powerIntents:{};
  fight.powerIntents[key]={night:g.clock.night,encounter:fight.encounterId};
 }
 function takeIntent(g,key){const n=intent(g,key),pending=g.combat.active?.powerIntents;if(pending&&Object.prototype.hasOwnProperty.call(pending,key))delete pending[key];return n;}
 const mistKey=g=>g.clock.night+"|Protean|5";
 function mistReason(g){
  if(!g?.embraced||g.initialDisciplines?.status==="pending"||power(g,"Protean")<5)return "Requiere Protean V y haber completado el Abrazo.";
  if(g.mechanics?.health===0)return "Estás incapacitado; necesitás recuperarte.";
  if(!Number.isInteger(g.clock?.night))return "No se conoce la noche actual.";
  const a=g.combat?.active;
  if(!activeEnemy(g)||!(ENEMIES[a?.place]||typeof a?.place==="string"&&a.place.startsWith("street-vigilante:")))return "Requiere un encuentro activo con retirada ya disponible.";
  if(g.mechanics?.powerHistory?.[mistKey(g)])return "Ya utilizaste Forma de Niebla esta noche.";
  if((g.mechanics?.blood||0)<2)return "Reserva de Vitae insuficiente.";
  return ADV?.valid(g,"huida")||EQ?.moveAllowed(g,"huida")||null;
 }
 function retreatIntent(g){return Math.max(intent(g,"retreat2"),intent(g,"retreat4"));}
 // Los dos contextos representan efectos concretos de este combate ficticio.
 const SPECIAL=Object.freeze({beastRestraint:{discipline:"Animalismo",rank:3,place:"bapthiste",max:2},sensoryDistraction:{discipline:"Dementación",rank:2,place:"bastilla",max:1}});
 function specialTarget(g,key){
  const spec=SPECIAL[key],f=g?.combat?.active,e=f?.enemy;
  if(!spec||!activeEnemy(g)||f.place!==spec.place||e.name!==ENEMIES[spec.place]?.name||!Number.isFinite(e.max)||e.health>e.max)return false;
  return key==="beastRestraint"?e.style==="agresivo"&&e.health<=3:e.style==="evasivo"&&Number.isFinite(e.max)&&e.health<=Math.ceil(e.max/2);
 }
 function specialKey(g,name,index){
  if(name==="Animalismo"&&index===2&&specialTarget(g,"beastRestraint"))return "beastRestraint";
  if(name==="Dementación"&&index===1&&specialTarget(g,"sensoryDistraction"))return "sensoryDistraction";
  return null;
 }
 function specialRemaining(g,key){
  const spec=SPECIAL[key],f=g?.combat?.active,v=f?.powerIntents?.[key];
  return spec&&specialTarget(g,key)&&known(g,spec.discipline)&&power(g,spec.discipline)>=spec.rank&&
   Number.isInteger(v?.remaining)&&v.remaining>=1&&v.remaining<=spec.max&&v?.night===g.clock?.night&&v.encounter===f.encounterId&&v.place===spec.place?v.remaining:0;
 }
 function markSpecial(g,key){
  markIntent(g,key);const f=g.combat.active;f.powerIntents[key].remaining=SPECIAL[key].max;f.powerIntents[key].place=f.place;
 }
 function consumeSpecial(g,key){
  const remaining=specialRemaining(g,key);if(!remaining)return false;
  const state=g.combat.active.powerIntents[key];if(remaining===1)delete g.combat.active.powerIntents[key];else state.remaining=remaining-1;
  return true;
 }
 function powerDescription(g,name,index,description){
  if(name==="Presencia"&&index===2)return "Pedí una audiencia para la próxima noche a un contacto reconocido neutral (Lucien o Isabelle) ante tensión local. 1 Vitae, Carisma + Empatía, dif. 7, 10 min. La respuesta puede ser negativa; no concede confianza ni reduce la tensión. Usá Mascarada y vigilancia.";
  if(name==="Auspex"&&index===1)return "Una lectura enfrentada te prepara para el próximo ataque de este encuentro (+1 dado); no revela identidad ni prueba.";
  if(name==="Auspex"&&index===3)return "En combate anticipa un ataque enfrentado (−1 dado). Ante un testigo real, podés solicitar permiso para revisar juntos su recuerdo y aclarar su relato. Ambas vías comparten el uso nocturno; no extraen secretos."
  if(name==="Ofuscación"&&(index===1||index===3))return "Preparás una retirada sobrenatural de este encuentro: +"+(index===1?1:2)+" dado(s) en el próximo intento de retirada. No borra exposición ni garantiza el resultado.";
  if(name==="Dominación"&&index===4)return "En esta adaptación de combate sólo interrumpe la próxima acción de un adversario que no resista. No representa posesión de su cuerpo.";
  if(name==="Dominación"&&index===3)return "En combate se limita a una interrupción resistida. No crea obediencia permanente ni modifica relaciones.";
  if(name==="Protean"&&index===4)return "Forma de Niebla: retirada sobrenatural como acción completa del turno. 2 Vitae, Resistencia + Supervivencia (dif. 7), sin bonificación de Celeridad/Ofuscación. Fallar deja el encuentro activo; no otorga victoria.";
  if(name==="Protean"&&index===3)return "En este encuentro se representa como una manifestación parcial de garras; no hay transformación corporal independiente.";
  if(name==="Animalismo"&&index===2)return specialKey(g,name,index)?
   "Contra el adversario de esta escena, una intervención enfrentada elimina el dado de agresión adicional en sus próximas dos tiradas de ataque. No cancela su acción ni altera tu Bestia.":
   "Sólo disponible cuando un adversario ficticio confirmado manifiesta su agresión especial de Bestia. No actúa sobre mortales ni desconocidos y no transfiere la Bestia.";
  if(name==="Animalismo"&&index===4)return "Una intervención enfrentada puede interrumpir la próxima acción del adversario; no transfiere la Bestia ni altera un estado permanente.";
  if(name==="Dementación"&&index===1)return specialKey(g,name,index)?
   "Contra este adversario evasivo, una intervención enfrentada anula una sola evasión adicional tras un ataque exitoso. No garantiza el impacto ni elimina la absorción.":
   "Requiere al adversario de esta escena con su evasión especial activa. No provoca una interrupción genérica ni altera una mente de forma permanente.";
  if(name==="Dementación"&&index>=3)return "Provoca una interrupción enfrentada del adversario presente. No crea un episodio persistente ni influencia fuera del encuentro.";
  if(name==="Taumaturgia"&&[1,4].includes(index))return "Manifestación enfrentada que puede interrumpir al adversario presente; no extrae Vitae ni modifica su reserva.";
  if(name==="Taumaturgia"&&index===2)return "Concentración personal: 1 Vitae, 8 minutos en el refugio o una zona de trabajo. Potencia dos tiradas compatibles, sin producir una prueba ni borrar exposición.";
  return description;
 }
 function powerContextReason(g,name,index){
  const effect=POWERS[name]?.[index]?.[1],fight=g.combat?.active;
  if(name==="Presencia"&&index===2)return "Encantamiento requiere un contacto reconocido en su horario y un asunto de responsabilidad local. Usá Mascarada y vigilancia en Bastilla o St. July.";
  if(effect==="invocation")return invocationContext(g).reason;
  if(name==="Taumaturgia"&&index===2){
   if(fight)return "La concentración personal requiere estar fuera de combate.";
   const refuge=["house","study","quarters"].includes(g.scene),work=g.scene==="venue"&&window.VTM_NPCS?.nearby?.(g)?.role==="workfield";
   if(!refuge&&!work)return "Regresá al refugio o acercate a una zona de trabajo para concentrar la Vitae.";
   // Unlike lasting world effects, preparation charges expire on the dawn transition.
   // Finishing at exactly 06:00 would pay for two charges that disappear immediately.
   const minute=g.clock?.minutes,remaining=Number.isInteger(minute)&&minute>=0&&minute<1440?
    minute<360?360-minute:minute>=1080?1800-minute:0:0;
   return remaining<=8?"La concentración necesita ocho minutos y terminar antes del amanecer para conservar sus dos cargas.":null;
  }
  if(name==="Animalismo"&&index===0)return "Consultá fauna concreta en los Túneles: nota del desagüe o situación del recinto. Esta ficha no crea una pista.";
  if(effect==="intel")return "Necesitás una fuente contextual: usá Disciplinas aplicadas a lugares o la acción de investigación pertinente. Este catálogo no crea pistas por sí solo.";
  if(name==="Ofuscación"&&[0,2,4].includes(index))return index===4?"Necesitás una reunión con acompañantes que hayan aceptado tu amparo; usá la escena de protección cuando esté disponible.":index===2?"Máscara de las Mil Caras: en un comercio y ante su encargado, elegí la consulta social si aún está pendiente. 1 Vitae y 9 min, misma referencia y consecuencias; no sustituye identidades.":"Usá la acción de exploración para preparar un velo local.";
  if(name==="Dominación"&&index===2)return "Necesitás un testigo concreto y una escena de memoria; no se genera cobertura sin ese contexto.";
  if(name==="Protean"&&index===4)return mistReason(g)||"Elegí Retirarte en forma de niebla como acción del turno; no es una activación previa.";
  if(name==="Protean"&&index===2)return "Requiere un terreno y reposo apropiados; todavía no hay transición de Fusión en esta escena.";
  if(name==="Auspex"&&index===3&&!activeEnemy(g))return "Acercate a un testigo real y pedí permiso para revisar juntos su recuerdo. La Telepatía no se activa sin su consentimiento.";
  if(!activeEnemy(g))return "Necesitás un adversario activo en combate. Para conversaciones y escenarios, usá las acciones contextuales disponibles.";
  if(name==="Animalismo"&&index===2&&!specialKey(g,name,index))return "El adversario de esta escena no presenta la agresión especial de Bestia requerida.";
  if(name==="Dementación"&&index===1&&!specialKey(g,name,index))return "No hay una evasión especial activa de un adversario elegible."
  if(name==="Ofuscación"&&[1,3].includes(index)&&retreatIntent(g))return "Ya preparaste una retirada sobrenatural en este encuentro.";
  if(name==="Auspex"&&index===1&&intent(g,"readAttack")||name==="Auspex"&&index===3&&intent(g,"readDefense"))return "La lectura anterior sigue preparada para este encuentro.";
  if(name==="Taumaturgia"&&index===3&&fight?.enemy?.vitaeTransferUsed)return "Este objetivo ya fue afectado por una transferencia de Vitae.";
  const special=specialKey(g,name,index),beast=specialRemaining(g,"beastRestraint"),distraction=specialRemaining(g,"sensoryDistraction");
  const pureInterrupt=["calm","social","terror","command"].includes(effect),interrupts=pureInterrupt||name==="Taumaturgia"&&index===3;
  // El adversario sólo tiene una interrupción pendiente. No cobrar otro poder
  // que produciría exactamente el mismo estado; la transferencia de Vitae y
  // las intervenciones especiales conservan sus propias condiciones.
  if(!special&&pureInterrupt&&fight.enemy.skipAttack)return "Ya hay una interrupción pendiente. Resolvé primero el siguiente intercambio.";
  if(special&&(fight.enemy.skipAttack||beast||distraction||special==="beastRestraint"&&intent(g,"readDefense")||special==="sensoryDistraction"&&intent(g,"readAttack")))return "Ya hay un efecto incompatible preparado para este encuentro. Resolvé primero el intercambio correspondiente.";
  if(!special&&((beast||distraction)&&interrupts||beast&&name==="Auspex"&&index===3||distraction&&name==="Auspex"&&index===1))return "La intervención especial pendiente no se acumula con otra interrupción o lectura de la misma acción.";
  return null;
 }
 function catalog(g,name){
  init(g);
  if(!known(g,name))return [];
  if(name==="Fortaleza"||name==="Potencia"){
   const level=Math.min(5,power(g,name)),label=name+" "+level,description=POWERS[name][level-1][3];
   return [{name,level,label,effect:"passive",cost:0,description,available:false,used:true,passive:true}];
  }
  if(name==="Celeridad"){
   const level=Math.min(5,power(g,name)),label="Celeridad "+level,description=POWERS[name][level-1][3];
   const k=g.clock.night+"|celerity|"+(g.combat.active?.encounterId||0)+"|"+(g.combat.active?.round||0);
   return [{name,level,label,effect:"speed",cost:1,description,available:activeEnemy(g)&&(g.mechanics?.blood||0)>0&&g.mechanics.health>0,reason:g.mechanics.health<=0?"Estás incapacitado.":!activeEnemy(g)?"Sólo durante un combate con adversario activo.":null,
      used:!!g.mechanics?.powerHistory?.[k]}];
  }
  return POWERS[name].slice(0,Math.min(5,power(g,name))).map(([label,effect,cost,description],i)=>({
   name,level:i+1,label,effect,cost,description:powerDescription(g,name,i,description),minutes:name==="Taumaturgia"&&i===2?8:null,invocation:effect==="invocation"?invocationContext(g):null,
   turnAction:name==="Protean"&&i===4?"niebla":null,
   available:g.mechanics.health>0&&(g.mechanics?.blood||0)>=cost&&!(name==="Protean"&&i===4?mistReason(g):powerContextReason(g,name,i)),
   reason:g.mechanics.health<=0?"Estás incapacitado.":name==="Protean"&&i===4?mistReason(g):powerContextReason(g,name,i),
   used:!!g.mechanics?.powerHistory?.[g.clock.night+"|"+name+"|"+(i+1)]
  }));
 }
 // Tirada enfrentada contra la voluntad concreta del adversario presente.
 function resist(g,enemy,effect,rng=Math.random){
  const table={command:["Manipulación","Intimidación"],terror:["Carisma","Intimidación"],
   social:["Carisma","Expresión"],read:["Percepción","Empatía"],calm:["Carisma","Trato con Animales"],blood:["Inteligencia","Ocultismo"]};
  const [attribute,ability]=table[effect]||["Manipulación","Subterfugio"];
  const attacker=dice(rank(g,attribute)+skill(g,ability)+wounds(g),6,rng);
  const defender=dice(Math.max(1,enemy.willpower||2)+Math.max(1,enemy.wits||2),6,rng);
  return {success:attacker.net>defender.net,attacker,defender,attribute,ability};
 }
 function cast(g,name,index,rng=Math.random){
  init(g);
  if(!known(g,name))return {error:"No adquiriste esa Disciplina."};
  if(name==="Fortaleza"||name==="Potencia")return {error:"Esta Disciplina es pasiva: sus círculos ya funcionan automáticamente."};
  if(g.mechanics.health<=0)return {error:"Estás incapacitado; necesitás recuperarte antes de activar poderes."};
  if(name==="Celeridad"){
   if(!activeEnemy(g))return {error:"Celeridad requiere un adversario activo durante un turno de combate."};
   const m=g.mechanics,level=Math.min(5,power(g,name)),day=g.clock.night+"|celerity|"+g.combat.active.encounterId+"|"+g.combat.active.round;
   if(m.powerHistory?.[day])return {error:"Ya utilizaste Celeridad este turno."};
   if((m.blood||0)<1)return {error:"Reserva de Sangre insuficiente."};
   m.powerHistory=m.powerHistory||{};m.powerHistory[day]=true;m.blood--;m.battleSpeed=level;
   return {name,label:"Celeridad "+level,level,cost:1,effect:"speed",risk:0,
      description:"Preparaste "+level+" acciones físicas adicionales para este turno.",
      changed:{battleSpeed:level}};
  }
  if(!Number.isInteger(index)||index<0||index>=5)return {error:"Poder desconocido."};
  const [label,effect,cost,description]=POWERS[name][index]||[];
  if(!label||index>=power(g,name))return {error:"No tenés suficientes círculos para ese poder."};
  const m=g.mechanics,day=g.clock.night+"|"+name+"|"+(index+1);
  if(m.powerHistory?.[day])return {error:"Ya utilizaste este poder esta noche."};
  if((m.blood||0)<cost)return {error:"Reserva de Sangre insuficiente."};
  const fight=g.combat.active;
  const contextReason=powerContextReason(g,name,index);
  if(contextReason)return {error:contextReason};
  m.powerHistory=m.powerHistory||{};m.powerHistory[day]=true;m.blood-=cost;
  if(effect==="invocation"){
   const context=invocationContext(g),roll=dice(context.dice,context.difficulty,rng),accepted=roll.success;
   m.invocation={night:g.clock.night,venue:g.venue,npc:context.npc.id,status:accepted?"accepted":"declined"};
   return {name,label,level:index+1,cost,effect,risk:0,minutes:context.minutes,success:accepted,roll,target:context.npc.name,changed:{invocation:accepted},description:accepted?context.npc.name+" acepta una audiencia. Acercate a esa persona para pedir su referencia esta noche. No te ha concedido aún ningún favor.":context.npc.name+" rechaza la convocatoria. Gastaste la Vitae; no cambia su relación ni se obtiene una referencia."};
  }
  let opposed=null;
  if(fight&&(["command","terror","social","read","calm"].includes(effect)||(name==="Taumaturgia"&&index===3))){
   opposed=resist(g,fight.enemy,name==="Taumaturgia"&&index===3?"blood":effect,rng);
   if(!opposed.success)return {name,label,level:index+1,cost,effect,risk:4,
    description:"El adversario resistió tu poder. Gastaste la Sangre y la acción sobrenatural dejó huellas.",
    changed:{},resisted:true,opposed};
  }
  const magnitude=index+1,risk=(name==="Taumaturgia"&&index>=3?8:effect==="terror"?6:0);
  const special=specialKey(g,name,index);
  let message=powerDescription(g,name,index,description),changed={};
  const addToken=(kind,n=1)=>{m.tokens=m.tokens||{};m.tokens[kind]=clamp((m.tokens[kind]||0)+n,0,3);};
  if(effect==="claws"){m.claws=true;changed.claws=true;}
  if(name==="Ofuscación"&&[1,3].includes(index)){
   const key=index===1?"retreat2":"retreat4";markIntent(g,key);changed.retreatBonus=INTENTS[key].bonus;
  }
  if(name==="Auspex"&&[1,3].includes(index)){
   const key=index===1?"readAttack":"readDefense";markIntent(g,key);changed[key]=INTENTS[key].bonus;
  }
  if(effect==="blood"&&name==="Taumaturgia"&&index===2){
   // Concentración de vitae: da una ventaja material sin inventar sangre.
   m.power={name:"Taumaturgia",bonus:2,charges:2};
   addToken("pista",1);changed.pista=true;changed.focus=true;
   message="La concentración personal de Vitae potencia tus próximas dos tiradas compatibles y te concede una ventaja de pista. No obtuviste una prueba.";
  }
  if(effect==="blood"&&name==="Taumaturgia"&&index===3){
   // Transferencia abstracta, resistida y limitada a un objetivo/encuentro.
   const restored=Math.min(3,10-m.blood);m.blood+=restored;
   fight.enemy.vitaeTransferUsed=true;fight.enemy.skipAttack=true;
   changed.blood=m.blood;changed.restored=restored;changed.command=true;
   message="La resistencia adversaria cede: recuperás "+restored+" puntos de Vitae y el adversario pierde su próxima acción. La transferencia no puede repetirse sobre este objetivo.";
  }
  if(effect==="command"&&fight){fight.enemy.skipAttack=true;changed.command=true;}
  if(special){markSpecial(g,special);changed[special]=SPECIAL[special].max;}
  else{
   if(effect==="social"&&fight){fight.enemy.skipAttack=true;changed.social=true;}
   if(effect==="calm"&&fight){fight.enemy.skipAttack=true;changed.calm=true;}
  }
  if(effect==="terror"&&fight){fight.enemy.skipAttack=true;changed.terror=true;}
  return {name,label,level:magnitude,cost,effect,risk,minutes:name==="Taumaturgia"&&index===2?8:null,description:message,changed,opposed};
 }
 return {ENEMIES,POWERS,init,dice,wounds,status,deal,soak,start,startStreet,action,recover,catalog,cast,resist,powerContextReason,invocationContext,invocationAudience,consumeInvocation,mistReason};
})();