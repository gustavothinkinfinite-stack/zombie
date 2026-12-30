"use strict";
/* Crónicas de París — motor de rasgos jugables v0.5.
   Adaptación para videojuego de la ficha de Vampiro 3.ª edición.
   No sustituye la descripción formal de los poderes del manual. */
window.VTM_MECHANICS=(()=>{
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const A=[
  ["Alerta","Percepción","Detectar a quien te vigila","pista","urban",6],
  ["Atletismo","Destreza","Cruzar un paso vigilado","cobertura","urban",6],
  ["Callejeo","Astucia","Buscar rumores de los bajos fondos","pista","urban",6],
  ["Empatía","Percepción","Leer las emociones de un testigo","influencia","social",6],
  ["Esquivar","Destreza","Evitar una emboscada","cobertura","urban",6],
  ["Expresión","Apariencia","Conmover a los presentes con tu discurso","influencia","social",6],
  ["Intimidación","Manipulación","Disuadir a un hostigador","preparacion","urban",7],
  ["Liderazgo","Carisma","Coordinar discretamente a tus colaboradores","influencia","social",7],
  ["Pelea","Fuerza","Contener a un agresor sin armas","preparacion","urban",7],
  ["Subterfugio","Manipulación","Ocultar tu identidad y tus intenciones","cobertura","social",6],
  ["Armas Cuerpo a Cuerpo","Destreza","Desarmar a una amenaza","preparacion","urban",7],
  ["Armas de Fuego","Destreza","Resolver una amenaza armada","preparacion","urban",8],
  ["Conducir","Destreza","Preparar una ruta de escape","cobertura","urban",6],
  ["Etiqueta","Carisma","Seguir el protocolo de un encuentro","influencia","social",6],
  ["Interpretación","Apariencia","Representar un papel para pasar inadvertido","influencia","social",7],
  ["Pericias","Inteligencia","Preparar herramientas y equipo","preparacion","house",6],
  ["Seguridad","Astucia","Estudiar cerraduras y alarmas","cobertura","study",7],
  ["Sigilo","Destreza","Moverte sin dejar testigos","cobertura","urban",6],
  ["Supervivencia","Resistencia","Tratar las lesiones y soportar la noche","salud","urban",6],
  ["Trato con Animales","Carisma","Seguir el comportamiento de un animal","pista","urban",6],
  ["Academicismo","Inteligencia","Contrastar una referencia histórica","pista","study",6],
  ["Ciencias","Inteligencia","Examinar los indicios materiales","pista","study",7],
  ["Finanzas","Inteligencia","Rastrear un pago sospechoso","pista","study",7],
  ["Informática","Inteligencia","Cruzar registros informáticos","pista","study",7],
  ["Investigación","Percepción","Reconstruir una secuencia de hechos","pista","study",6],
  ["Leyes","Inteligencia","Estudiar la legalidad de un expediente","influencia","study",7],
  ["Lingüística","Inteligencia","Interpretar un mensaje extranjero","pista","study",7],
  ["Medicina","Inteligencia","Aplicar primeros auxilios","salud","urban",6],
  ["Ocultismo","Inteligencia","Interpretar símbolos ocultos","pista","study",7],
  ["Política","Astucia","Identificar lealtades en la corte","influencia","social",7]
 ].map(([skill,attr,label,reward,scene,difficulty])=>({skill,attr,label,reward,scene,difficulty}));
 const B={
  Aliados:{attr:"Carisma",skill:"Liderazgo",reward:"influencia",message:"Un aliado mortal acepta ayudarte en una gestión delicada."},
  Contactos:{attr:"Percepción",skill:"Callejeo",reward:"pista",message:"Una fuente discreta comparte un dato que no figura en los registros."},
  Criados:{attr:"Carisma",skill:"Liderazgo",reward:"cobertura",message:"Un servidor de confianza se encarga de las tareas comprometedoras."},
  Fama:{attr:"Apariencia",skill:"Expresión",reward:"influencia",message:"Alguien te reconoce y decide escucharte; también puede recordarte."},
  Influencia:{attr:"Manipulación",skill:"Política",reward:"influencia",message:"Tu posición facilita una gestión en instituciones mortales."},
  Recursos:{attr:"Inteligencia",skill:"Finanzas",reward:"cobertura",message:"Tus recursos financian un intermediario y evitan exposición personal."}
 };
 const POWERS={
  Animalismo:{skills:["Trato con Animales","Supervivencia","Alerta"],reward:"pista",text:"Los animales te muestran rastros inadvertidos."},
  Auspex:{skills:["Alerta","Empatía","Investigación","Ocultismo"],reward:"pista",text:"Tus sentidos perciben detalles invisibles para otros."},
  Celeridad:{skills:["Atletismo","Esquivar","Pelea","Sigilo"],reward:"preparacion",text:"Los movimientos de los demás parecen ralentizarse."},
  Dementación:{skills:["Empatía","Intimidación","Subterfugio"],reward:"influencia",risk:5,text:"Las emociones ajenas cambian de forma inquietante."},
  Dominación:{skills:["Subterfugio","Intimidación","Liderazgo"],reward:"influencia",text:"Tu voluntad se impone durante un encuentro limitado."},
  Fortaleza:{skills:["Supervivencia","Esquivar","Pelea"],reward:"cobertura",text:"Tu cuerpo soporta golpes que derrotarían a un mortal."},
  Ofuscación:{skills:["Sigilo","Seguridad","Subterfugio"],reward:"cobertura",text:"Los testigos dejan de reparar en tu presencia."},
  Potencia:{skills:["Pelea","Atletismo","Armas Cuerpo a Cuerpo"],reward:"preparacion",text:"Tu fuerza se vuelve sobrenatural."},
  Presencia:{skills:["Etiqueta","Expresión","Empatía","Liderazgo"],reward:"influencia",text:"Tu magnetismo altera la disposición de los presentes."},
  Protean:{skills:["Supervivencia","Sigilo","Alerta","Trato con Animales"],reward:"cobertura",text:"Los instintos del depredador guían tus sentidos."},
  Taumaturgia:{skills:["Ocultismo","Investigación","Ciencias"],reward:"pista",risk:6,cost:2,text:"La sangre responde a un principio oculto, poniendo en peligro la Mascarada."}
 };
 const PASSIVE={
  Aliados:["Liderazgo","Política","Intimidación"],
  Contactos:["Investigación","Callejeo","Alerta","Informática"],
  Criados:["Pericias","Seguridad","Medicina"],
  Fama:["Expresión","Etiqueta","Interpretación"],
  Influencia:["Leyes","Política","Finanzas"],
  Recursos:["Finanzas","Conducir","Seguridad"]
 };
 const APPLIES={
  pista:["Investigación","Alerta","Callejeo","Ocultismo","Informática","Ciencias","Lingüística","Academicismo","Finanzas"],
  cobertura:["Sigilo","Subterfugio","Esquivar","Seguridad","Conducir","Atletismo"],
  influencia:["Empatía","Etiqueta","Liderazgo","Expresión","Intimidación","Política","Leyes","Interpretación"],
  preparacion:["Pelea","Armas Cuerpo a Cuerpo","Armas de Fuego","Pericias","Supervivencia","Medicina","Atletismo"]
 };
 function init(game){
  let m=game.mechanics||{};
  m.used=m.used||{};
  m.tokens=m.tokens||{pista:0,cobertura:0,influencia:0,preparacion:0};
  for(const name of Object.keys(APPLIES))m.tokens[name]=clamp(+m.tokens[name]||0,0,3);
  m.health=clamp(Number.isFinite(m.health)?m.health:7,0,7);
  m.will=clamp(Number.isFinite(m.will)?m.will:game.character.willpower,0,game.character.willpower);
  m.blood=game.embraced?clamp(Number.isFinite(m.blood)?m.blood:10,0,10):0;
  m.lastNight=m.lastNight||game.clock.night;
  if(!game.embraced)m.power=null;
  game.mechanics=m;return m;
 }
 function mark(game,key){init(game).used[game.clock.night+"|"+key]=true;}
 function used(game,key){return !!init(game).used[game.clock.night+"|"+key];}
 function allowed(game,action){
  if(game?.mechanics?.health===0&&action.skill!=="Medicina")return false;
  const s=game.scene;
  if(action.scene==="urban")return s==="paris"||s==="venue";
  if(action.scene==="social")return s==="venue"||s==="house";
  if(action.scene==="study")return s==="venue"||s==="study";
  return ["house","study","quarters"].includes(s);
 }
 function reward(game,name,n=1){
  const m=init(game);
  if(name==="salud"){
   const healed=clamp(Math.floor(n),0,7-m.health);m.health+=healed;
   if(m.damage){
    let left=healed;
    for(const kind of ["contundente","letal","agravado"]){
     const take=Math.min(m.damage[kind]||0,left);
     m.damage[kind]-=take;left-=take;
    }
   }
  }
  else m.tokens[name]=clamp((m.tokens[name]||0)+n,0,3);
 }
 function modifiers(game,attr,skill){
  const m=init(game),b=game.character.backgrounds||{};
  let passive=0,extra=0;
  const details=[];
  for(const [name,skills] of Object.entries(PASSIVE)){
   if(!skills.includes(skill))continue;
   const bonus=(b[name]||0)>=4?2:(b[name]||0)>=2?1:0;
   if(bonus>passive){passive=bonus;details[0]=name+" +"+bonus;}
  }
  for(const [name,skills] of Object.entries(APPLIES)){
   if(skills.includes(skill)&&m.tokens[name]>0){m.tokens[name]--;extra++;details.push("ventaja "+name+" +1");break;}
  }
  if(m.power&&POWERS[m.power.name]?.skills.includes(skill)){
   extra+=m.power.bonus;details.push(m.power.name+" +"+m.power.bonus);
   m.power.charges--;if(m.power.charges<=0)m.power=null;
  }
  if(m.health===0){extra-=3;details.push("incapacitado -3");}
  else if(m.health<=3){extra--;details.push("heridas -1");}
  if(game.embraced&&m.blood===0){extra-=2;details.push("hambre -2");}
  return {bonus:passive+extra,description:details.join("; ")||"sin modificadores"};
 }
 function actionResult(game,action,roll){
  if(game?.mechanics?.health===0&&action.skill!=="Medicina")return null;
  const m=init(game),key="ability:"+(game.scene==="venue"?game.venue:game.scene)+":"+action.skill;
  if(used(game,key))return null;
  mark(game,key);
  let exposure=0,description="";
  if(roll.success){
   reward(game,action.reward);
   description="Conseguís el objetivo. Ganás "+(action.reward==="salud"?"1 nivel de Salud":"1 ventaja de "+action.reward)+" para próximas decisiones.";
   if(action.skill==="Armas de Fuego")exposure=3;
  }else{
   exposure=action.skill==="Armas de Fuego"?14:4;
   if(["Pelea","Armas Cuerpo a Cuerpo","Armas de Fuego"].includes(action.skill)&&m.tokens.cobertura===0){
    const before=m.health;m.health=clamp(before-1,0,7);
    // Conserva la categoría ya registrada por combate; no inventa una herida al estar incapacitado.
    if(before>m.health){if(!m.damage)m.damage={contundente:7-before,letal:0,agravado:0};const kind=action.skill==="Armas de Fuego"?"letal":"contundente";m.damage[kind]=clamp((Number(m.damage[kind])||0)+1,0,7);}
   }
   else if(["Pelea","Armas Cuerpo a Cuerpo","Armas de Fuego"].includes(action.skill))m.tokens.cobertura--;
   description="El intento fracasa. Dejás rastros y un combate puede causarte heridas.";
  }
  return {exposure,description};
 }
 function backgroundResult(game,name,success){
  const m=init(game),rank=game.character.backgrounds[name]||0;
  if(rank<1||used(game,"background:"+name))return null;
  mark(game,"background:"+name);
  if(success)reward(game,B[name].reward,Math.max(1,Math.ceil(rank/2)));
  if(success&&name==="Recursos"&&rank>=3)reward(game,"pista");
  if(success&&name==="Criados"&&rank>=3)reward(game,"preparacion");
  return {exposure:!success?5:name==="Fama"?3:0,description:success?B[name].message:"La gestión no prospera y deja un rastro."};
 }
 function powerResult(game,name){
  const m=init(game),level=game.character.disciplines?.[name]||0,p=POWERS[name];
  const cost=p?.cost||1;
  if(!game.embraced||game.initialDisciplines?.status==="pending"||m.health<=0||!level||!p||m.blood<cost||used(game,"power:"+name))return null;
  mark(game,"power:"+name);m.blood-=cost;
  m.power={name,bonus:Math.min(3,level),charges:Math.max(1,level)};
  reward(game,p.reward,Math.min(2,level));
  return {exposure:p.risk||0,description:p.text+" Tenés "+m.power.charges+" tirada(s) compatibles potenciadas.",cost};
 }
 // Opciones de juego abstractas, no recetas de conducta real. El modo normal
 // conserva exactamente las constantes del prototipo anterior.
 const HUNT_APPROACHES=Object.freeze({
  prudent:Object.freeze({label:"Contener la Bestia",minutes:35,successHeat:1,failureHeat:8,maxBlood:2,difficulty:7,moral:false}),
  normal:Object.freeze({label:"Caza habitual",minutes:25,successHeat:2,failureHeat:12,maxBlood:3,difficulty:7,moral:false}),
  reckless:Object.freeze({label:"Ceder a la urgencia de la Bestia",minutes:15,successHeat:5,failureHeat:16,maxBlood:3,difficulty:7,moral:true})
 });
 // Duración completa del intento, incluyendo la presión local, sin alterar estado.
 // Igual que las consultas del Principado: acabar exactamente al alba es válido.
 function huntTiming(g,approach){
  if(!Object.prototype.hasOwnProperty.call(HUNT_APPROACHES,approach))return {minutes:0,extraMinutes:0,reason:"Enfoque de caza desconocido."};
  const a=HUNT_APPROACHES[approach],m=g?.clock?.minutes;
  const extraMinutes=window.VTM_CITY_CONSEQUENCES?.repressionStatus?.(g)?.extraMinutes||0;
  const minutes=a.minutes+extraMinutes;
  if(!Number.isInteger(m)||m<0||m>=1440||(m>=360&&m<1080))return {minutes,extraMinutes,reason:"No hay tiempo nocturno válido para cazar."};
  const now=m<360?m+1440:m;
  return {minutes,extraMinutes,reason:now+minutes>1800?"No quedan "+minutes+" minutos completos antes del amanecer.":null};
 }
 // Distribución exacta del motor de dados, sin RNG ni consumo de ventajas.
 function huntForecast(pool,difficulty,maxBlood){
  const n=clamp(Math.floor(Number(pool)||1),1,40),diff=clamp(Math.floor(Number(difficulty)||7),2,10),cap=clamp(Math.floor(Number(maxBlood)||3),1,3);
  let distribution=new Map([[0,1]]);
  const weights=[[-1,.1],[0,(diff-2)/10],[1,(11-diff)/10]];
  for(let i=0;i<n;i++){const next=new Map();for(const [net,p] of distribution)for(const [delta,w] of weights)next.set(net+delta,(next.get(net+delta)||0)+p*w);distribution=next;}
  let success=0,expectedBlood=0;for(const [net,p] of distribution)if(net>0){success+=p;expectedBlood+=Math.min(cap,net)*p;}
  return {success,expectedBlood};
 }
 function huntResult(game,roll,approach="normal"){
  if(!Object.prototype.hasOwnProperty.call(HUNT_APPROACHES,approach)||typeof roll?.success!=="boolean")return null;
  const a=HUNT_APPROACHES[approach],underFrenzy=game?.vitae?.frenzy?.active===true;
  // A conscious commitment while the Beast is active has the same single moral check as recklessness.
  // Hunger or resisting/postponing the impulse alone does not trigger it.
  if(underFrenzy&&approach==="prudent")return null;
  if(huntTiming(game,approach).reason)return null;
  const moral=a.moral||underFrenzy;
  const m=init(game),key="hunt:"+(game.venue||game.scene);
  if(!game.embraced||m.health===0||!["paris","venue"].includes(game.scene)||game.combat?.active||used(game,key)||m.blood===10||window.VTM_VITAE?.feedingRestriction?.(game))return null;
  mark(game,key);
  m.huntHistory=Array.isArray(m.huntHistory)?m.huntHistory.filter(x=>x&&typeof x==="object").slice(-23):[];
  m.huntHistory.push({night:game.clock.night,place:game.venue||game.scene,approach,success:roll.success,underFrenzy});
  if(roll.success){m.blood=clamp(m.blood+Math.max(1,Math.min(a.maxBlood,Number(roll.net)||1)),0,10);return {exposure:a.successHeat,minutes:a.minutes,approach,moral,underFrenzy,description:"La sed afloja. La persona sobrevive y la Bestia deja de reclamar por un instante.\n\nRecuperás Vitae; el riesgo para la Mascarada no desaparece."};}
  m.will=clamp(m.will-1,0,game.character.willpower);
  return {exposure:a.failureHeat,minutes:a.minutes,approach,moral,underFrenzy,description:"El encuentro se interrumpe. La persona se aleja; otras miradas han advertido algo extraño. Seguís teniendo sed.\n\nPerdés 1 Voluntad."};
 }
 // La convalecencia sólo trata heridas ordinarias; no crea Vitae, PX ni ventajas.
 function refugeRecoveryReason(game){
  const m=game?.mechanics||{};
  if(!game?.embraced)return "Sólo los Vástagos pueden usar Vitae para regenerarse.";
  if(game.initialDisciplines?.status==="pending")return "Primero completá el Abrazo.";
  if(!["house","study","quarters"].includes(game.scene)||game.combat?.active)return "Necesitás estar en el refugio, fuera de combate.";
  if((m.blood||0)<1)return "Necesitás al menos un punto de Vitae.";
  if((Number.isFinite(m.health)?m.health:7)>=7)return "No hay heridas.";
  if(m.damage&&!(Number(m.damage.contundente)>0||Number(m.damage.letal)>0))return "No hay daño ordinario que regenerar.";
  if(m.used?.[game.clock.night+"|refuge-recovery"])return "Ya te regeneraste en el refugio esta noche.";
  const minute=game.clock?.minutes;
  if(!Number.isInteger(minute)||minute<0||minute>=1440||(minute>=360&&minute<1080))return "No hay tiempo nocturno válido para regenerarte.";
  const now=minute<360?minute+1440:minute;
  if(now+18>1800)return "No quedan 18 minutos completos antes del amanecer.";
  return null;
 }
 function refugeRecovery(game){
  const error=refugeRecoveryReason(game);if(error)return {error};
  const m=init(game);
  if(!m.damage)m.damage={contundente:7-m.health,letal:0,agravado:0};
  const kind=(m.damage.letal||0)>0?"letal":"contundente";
  if(!(m.damage[kind]>0))return {error:"Las heridas registradas requieren atención especializada."};
  mark(game,"refuge-recovery");m.blood--;m.health=Math.min(7,m.health+1);m.damage[kind]--;
  return {ok:true,healed:1,kind,cost:1,minutes:18};
 }
 function ghoulRest(game){
  if(!game||game.embraced||!["house","study","quarters"].includes(game.scene)||game.combat?.active||used(game,"ghoul-rest"))return 0;
  const m=init(game);
  if(m.health>=7)return 0;
  if(!m.damage)m.damage={contundente:7-m.health,letal:0,agravado:0};
  if(!(m.damage.contundente>0))return 0;
  mark(game,"ghoul-rest");m.damage.contundente--;m.health++;return 1;
 }
 function nextNight(game){
  const m=init(game);
  if(m.lastNight!==game.clock.night){m.lastNight=game.clock.night;m.will=Math.min(game.character.willpower,m.will+1);m.power=null;}
  // Fase XX: sólo consume vitae si la noche realmente cambió (idempotente).
  window.VTM_VITAE?.nightly(game);
 }
 function summary(game){
  const m=init(game),t=m.tokens;
  return "Salud "+m.health+"/7 · Voluntad "+m.will+"/"+game.character.willpower+
   (game.embraced?" · Sangre "+m.blood+"/10":" · Ghoul sin poderes")+
   " · Ventajas: pistas "+t.pista+", cobertura "+t.cobertura+", influencia "+t.influencia+", preparación "+t.preparacion+
   (m.power?" · "+m.power.name+" ("+m.power.charges+" tiradas)":"");
 }
 return {actions:A,backgrounds:B,powers:POWERS,init,used,allowed,modifiers,actionResult,backgroundResult,powerResult,huntResult,huntTiming,huntForecast,HUNT_APPROACHES,refugeRecoveryReason,refugeRecovery,ghoulRest,nextNight,summary,reward,mark};
})();