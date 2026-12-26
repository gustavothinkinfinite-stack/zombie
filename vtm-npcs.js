"use strict";
/* Crónicas de París — PNJ presentes en el material de campaña conocido.
 Los diálogos son contenido nuevo del videojuego; los secretos de la Senescal no se revelan.
 Los roles sin nombre propio son personajes funcionales provisionales. */
window.VTM_NPCS = Object.freeze({
 byLocation:{
  stjuly:{id:"isabelle",name:"Isabelle Dubois",clan:"Tremere",role:"Intermediaria Tremere en el St. July",color:"#996eac",skin:"#d2aca2",hair:"#37222d",mood:"precavida",
   greeting:"Isabelle analiza tu porte sin levantarse de la mesa. «El St. July recibe visitantes discretos. Las preguntas descuidadas suelen ser más caras que las respuestas.»",
   rumor:"La vida nocturna de París tiene reglas. No confundas un club concurrido con un lugar sin vigilancia. La corte escucha mucho más de lo que parece.",
   aid:"Isabelle te entrega el nombre de una persona de confianza que puede atestiguar tu identidad ante el personal del Elíseo.",
   rebuke:"«Esto no es un salón de apuestas. Elegí mejor tus palabras.»",
   check:{attr:"Carisma",skill:"Etiqueta",difficulty:6},aidKey:"courtReferral"},
  tuneles:{id:"ingrid",name:"Ingrid",clan:"Nosferatu",role:"Informante de la red de Erebos",color:"#586c61",skin:"#b3a894",hair:"#242927",mood:"observadora",
   greeting:"Una silueta emerge entre tuberías. «Erebos no acostumbra a recibir visitas sin motivo. Si venís a pedir, empezá por decir qué ofrecés.»",
   rumor:"La información viaja por debajo del pavimento. Lo que llega hasta aquí rara vez es gratuito. Hay movimientos extraños cerca de los archivos municipales.",
   aid:"Ingrid te facilita un contacto de superficie. No es una promesa de seguridad, pero te evitará perderte entre intermediarios.",
   rebuke:"«Si querés que confíe en vos, empezá por no actuar como un turista.»",
   check:{attr:"Percepción",skill:"Callejeo",difficulty:6},aidKey:"tunnelContact"},
  bastilla:{id:"lucien",name:"Lucien",clan:"Brujah",role:"Brujah leal a la Camarilla, cercano a los anarquistas",color:"#a26462",skin:"#c69986",hair:"#211d21",mood:"combativa",
   greeting:"Lucien deja de observar la calle. «París tiene demasiada gente jugando a la guerra. Antes de tomar partido, aprendé a reconocer quién paga las consecuencias.»",
   rumor:"Hay Brujah que confunden desafiar la autoridad con poner a todos en peligro. Yo no voy a permitir que nos utilicen para incendiar la ciudad.",
   aid:"Lucien te dice quién puede guiarte por Bastilla sin exponerte innecesariamente. «No malgastes ese favor.»",
   rebuke:"«No necesitaba otro fanfarrón en mis noches.»",
   check:{attr:"Carisma",skill:"Liderazgo",difficulty:6},aidKey:"brujahContact"},
  saintdenis:{id:"john",name:"John Winthrop",clan:"Ventrue",role:"Chiquillo de Lord Thomas Wyndham",color:"#607b94",skin:"#ccafa4",hair:"#332b27",mood:"tensa",
   greeting:"John vigila ambos extremos de la calle. «Esta noche conviene hacer preguntas cortas. Las imprudencias terminan en informes al Sheriff.»",
   rumor:"Un conflicto entre Vástagos puede convertirse rápidamente en un problema para toda la ciudad. Y la disciplina no siempre se aprecia hasta que falta.",
   aid:"John acepta transmitir una advertencia a un contacto del Sheriff. «No tomes esto como una recomendación permanente.»",
   rebuke:"«No pienso cubrir los errores de un desconocido.»",
   check:{attr:"Manipulación",skill:"Subterfugio",difficulty:7},aidKey:"sheriffWarning"},
  passy:{id:"marcus",name:"Marcus von Württemberg",clan:"Tremere",role:"Alto Regente Tremere en París",color:"#816c92",skin:"#c8a7a3",hair:"#c0b8af",mood:"severa",
   greeting:"El Alto Regente te contempla con frialdad. «La cortesía es una condición mínima, no una virtud extraordinaria. ¿Por qué perturbás mi trabajo?»",
   rumor:"La obediencia no sustituye al conocimiento. Quienes confunden una orden con un permiso para improvisar terminan respondiendo por sus errores.",
   aid:"El Regente permite que utilices una referencia administrativa menor de su casa. «Es un recurso, no una invitación a abusar.»",
   rebuke:"«Te convendría repasar la diferencia entre audacia y desobediencia.»",
   check:{attr:"Inteligencia",skill:"Ocultismo",difficulty:7},aidKey:"tremereReference"},
  hemeroteca:{id:"dupont",name:"Pierre Dupont",clan:"Humano",role:"Periodista que investiga incidentes nocturnos",color:"#807667",skin:"#d1a890",hair:"#3d3029",mood:"curiosa",
   greeting:"Pierre Dupont sostiene un fajo de recortes. «¿Venís por las fotografías o por las personas que intentan que deje de hacer preguntas?»",
   rumor:"La ciudad cuenta historias que nadie quiere firmar. Fotografías borrosas, sucesos nocturnos, testigos que se retractan. Alguien ordena ese caos, estoy seguro.",
   aid:"Pierre señala un nombre en el margen de sus apuntes. «No significa que confíe en vos. Significa que también necesito respuestas.»",
   rebuke:"«Si pensás asustarme para que abandone mi trabajo, no me conocés.»",
   check:{attr:"Carisma",skill:"Empatía",difficulty:6},aidKey:"pressContact"},
  policia:{id:"archivista",name:"Encargado del archivo policial",clan:"Humano",role:"Funcionario del archivo",color:"#64747b",skin:"#c2a69b",hair:"#34383a",mood:"formal",
   greeting:"El encargado ajusta los expedientes frente a él. «Podés consultar los registros permitidos. Los demás requieren autorización.»",
   rumor:"Varios informes nocturnos llegaron incompletos. No puedo asegurarte si es negligencia o una decisión deliberada.",
   aid:"El funcionario señala una referencia pública que permite solicitar una copia formal, sin acceder a material reservado.",
   rebuke:"«Aquí cada solicitud deja constancia. No lo olvides.»",
   check:{attr:"Inteligencia",skill:"Leyes",difficulty:6},aidKey:"policeReference"},
  elysee:{id:"guardiana",name:"Guardiana del Elíseo",clan:"Camarilla",role:"Responsable de protocolo y acceso",color:"#916778",skin:"#d7b1a1",hair:"#2c252e",mood:"protocolaria",
   greeting:"La Guardiana observa tu vestimenta, tu postura y la puerta tras vos. «Éste es un lugar de paz. No confundirás cortesía con familiaridad.»",
   rumor:"La corte atraviesa una temporada delicada. Las faltas de protocolo se recuerdan durante décadas; algunas, durante siglos.",
   aid:"La Guardiana te confirma qué formalidades debés cumplir antes de solicitar una audiencia. No concede privilegios por simple simpatía.",
   rebuke:"«El Elíseo no recompensa las exigencias de un invitado.»",
   check:{attr:"Carisma",skill:"Etiqueta",difficulty:7},aidKey:"courtProtocol"}
 },
 // Semántica única de interacción de venue, basada en las zonas existentes.
 // El futuro proveedor de anclas interiores podrá cambiar coordenadas sin
 // modificar capítulos, pistas ni las comprobaciones de proximidad.
 nearby(game){
   if(game?.scene!=="venue"||!this.byLocation?.[game.venue])return null;
   const room=window.VTM_URBAN_LAYOUT?.rooms?.["venue:"+game.venue];
   const anchors=room?["exit","workfield","npc","display"].map(role=>{const a=room.anchors?.[role]||(role==="exit"?room.door:null);return a?{role,x:a.x,y:a.y,r:a.r??a.range??(role==="exit"?24:30)}:null;}).filter(Boolean):[{role:"exit",x:240,y:270,r:42},{role:"workfield",x:130,y:143,r:55},{role:"npc",x:240,y:104,r:60},{role:"display",x:350,y:146,r:55}];
   for(const a of anchors){const d=Math.hypot(game.x-a.x,game.y-a.y);if(d<a.r)return {...a,d};}
   return null;
 },
 environments:{
  stjuly:{label:"Club St. July",accent:"#965b79",room:"#462c3d",object:"barra",description:"Música suave, madera oscura y una discreta vigilancia que nunca pierde de vista las puertas."},
  tuneles:{label:"Túneles Nosferatu",accent:"#658a7e",room:"#293a39",object:"terminal",description:"Goteos, cables e intercambios de información bajo la ciudad."},
  bastilla:{label:"Local de Bastilla",accent:"#a76857",room:"#493239",object:"carteles",description:"Carteles, mesas desgastadas y discusiones que cesan cuando alguien se acerca."},
  saintdenis:{label:"Saint-Denis",accent:"#788696",room:"#333943",object:"calle",description:"Las farolas iluminan una calle donde nadie confía del todo en el silencio."},
  passy:{label:"Residencia de Passy",accent:"#a38cb0",room:"#33293f",object:"grimorio",description:"Muebles sobrios, documentos sellados y una vigilancia casi académica."},
  hemeroteca:{label:"Hemeroteca",accent:"#a99a79",room:"#443b3e",object:"documentos",description:"El aire huele a papel viejo; los recortes de prensa ocupan cada rincón."},
  policia:{label:"Archivo policial",accent:"#849ba1",room:"#3b4449",object:"carpetas",description:"Archivadores ordenados, formularios y una luz demasiado blanca."},
  elysee:{label:"Elíseo",accent:"#c4a088",room:"#51353d",object:"estatua",description:"Mármol, tapices y la presencia invisible de las jerarquías de la Camarilla."}
 }
});