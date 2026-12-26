/* Último Refugio: Crónicas de París | datos de reglas y ambientación
 * Referencia: Vampiro: La Mascarada 3.ª edición, pp. 103, 104, 106, 130-134.
 * La etapa ghoul, el aprecio y las misiones son adaptaciones propias del videojuego.
 */
window.VTM_DATA = Object.freeze({
 clans: {
   Brujah:{master:"Lucien",title:"Intermediario Brujah de la Camarilla",sire:"Lucien",newNPC:false,accent:"#ad6465",disciplines:["Celeridad","Potencia","Presencia"],opening:"Vení. No me interesa que me des la razón. Me interesa que cuando todo se complique, no abandones a los tuyos.",voice:"directa",area:"Bastilla"},
   Gangrel:{master:"Gabriel Forestier",title:"Vigilante de los límites de París",newNPC:true,accent:"#90ad7b",disciplines:["Animalismo","Fortaleza","Protean"],opening:"Escuchá un momento. París hace ruido, pero no todo ese ruido importa. Aprendé a distinguir lo que merece tu atención.",voice:"reservada",area:"Bois de Vincennes"},
   Malkavian:{master:"Marianne Delacroix",title:"Oráculo de las noches parisinas",newNPC:true,accent:"#b6a7cd",disciplines:["Auspex","Dementación","Ofuscación"],opening:"¿Oís ese silencio entre las palabras? No lo llenes todavía. A veces una pregunta bien hecha vale más que diez respuestas.",voice:"inquietante",area:"Montmartre"},
   Nosferatu:{master:"Erebos",title:"Referente de la red Nosferatu",newNPC:false,accent:"#8fa198",disciplines:["Animalismo","Ofuscación","Potencia"],opening:"Cerrá la puerta. Acá no nos sobran las confianzas. Si me traés información que pueda comprobar, vamos a entendernos.",voice:"desconfiada",area:"Red subterránea"},
   Toreador:{master:"Pierre Duvalier",title:"Príncipe Toreador de París",newNPC:false,accent:"#c1a48c",disciplines:["Auspex","Celeridad","Presencia"],opening:"Acercate. París es una ciudad que recuerda cada gesto, incluso aquellos que uno quisiera olvidar. Aprendé a elegir los tuyos.",voice:"cortesana",area:"Elíseo"},
   Tremere:{master:"Marcus von Württemberg",title:"Alto Regente Tremere en París",newNPC:false,accent:"#b28fba",disciplines:["Auspex","Dominación","Taumaturgia"],opening:"Tomá asiento. Quiero que distingas una observación de una conclusión. La precisión que exijo empieza por ahí.",voice:"rigurosa",area:"Passy"},
   Ventrue:{master:"Lord Thomas Wyndham",title:"Sheriff del Principado de París",newNPC:false,accent:"#92add0",disciplines:["Dominación","Fortaleza","Presencia"],opening:"Adelante. El Principado depende de gente capaz de cumplir su palabra aun cuando nadie la observa. Espero que seas una de esas personas.",voice:"formal",area:"Residencia del Sheriff"}
 },
 // Voz del personaje: sólo presentación, sin efectos ni requisitos.
 domitorDialogue:{
  "Brujah": {
    "brief": "La corte habla de orden. Acordate de quién paga cuando ese orden se rompe.",
    "greet": "Bien. Hasta para discutir con alguien conviene saber cómo escucha.",
    "falter": "No confundas franqueza con desprecio. Probá otra vez cuando sepas a quién tenés enfrente.",
    "defy": "Si tenés algo que decir, decilo. La insolencia sola no va a sacar a nadie de un problema.",
    "assign": "Necesito que salgas ahí fuera y me traigas hechos, no excusas.",
    "report": "Contame qué pasó. No adornes lo que salió mal."
  },
  "Gangrel": {
    "brief": "Incluso lejos del bosque hay territorios. No des por hecho que podés atravesarlos como si fueran tuyos.",
    "greet": "Aprendiste a acercarte sin provocar. Eso sirve aquí y fuera de estas paredes.",
    "falter": "Te adelantaste. Antes de hablar, mirá cómo responde quien está frente a vos.",
    "defy": "No necesito que me obedezcas por miedo. Necesito que entiendas cuándo tu orgullo te pone en peligro.",
    "assign": "Hay algo que merece tu atención en la ciudad. Volvé con una respuesta que hayas comprobado.",
    "report": "Decime qué viste con tus propios ojos y qué te contaron."
  },
  "Malkavian": {
    "brief": "En la corte, escuchá también lo que nadie se anima a decir. No confundas una sospecha con una certeza.",
    "greet": "Ah. Escuchaste antes de hablar. Hay gente que tarda siglos en aprenderlo.",
    "falter": "Las palabras correctas, en el momento equivocado. Volvé a escuchar.",
    "defy": "Podés discutir conmigo. Pero ¿estás discutiendo con lo que dije o con lo que imaginaste?",
    "assign": "Hay piezas que no encajan. Salí y averiguá cuáles son de verdad.",
    "report": "Separá lo que sabés de lo que creés saber."
  },
  "Nosferatu": {
    "brief": "Los nombres de la corte pesan. Y saber quién habla con quién suele pesar más que un título.",
    "greet": "Bien. Dejaste que el otro termine de hablar. No es poca cosa.",
    "falter": "Demasiado ruido para tan poco. Observá antes de intentar impresionar a nadie.",
    "defy": "Yo no negocio con palabras vacías. Traeme algo que pueda usar y después discutimos.",
    "assign": "Hay información dando vueltas. Averiguá qué parte merece que la tomemos en serio.",
    "report": "¿Qué encontraste? Si algo es sólo un rumor, quiero saberlo."
  },
  "Toreador": {
    "brief": "En el Elíseo, la cortesía permite que viejos enemigos compartan una sala. No la confundas con amistad.",
    "greet": "Muy bien. Has conseguido que una cortesía parezca natural; no todos tienen ese talento.",
    "falter": "La intención era aceptable. La forma, me temo, todavía requiere atención.",
    "defy": "Una réplica elegante podría impresionarme. Una insolencia, en cambio, desperdicia la ocasión.",
    "assign": "Tengo un asunto que exige tanta delicadeza como resolución. Confío en que sabrás distinguirlas.",
    "report": "Te escucho. Prefiero una verdad incómoda a una historia hermosa."
  },
  "Tremere": {
    "brief": "La jerarquía de la Casa y la de la corte tienen sus propias obligaciones. Aprendé a reconocer quién tiene autoridad en cada asunto.",
    "greet": "Correcto. Has atendido las formas. Ahora necesito la misma precisión en tus actos.",
    "falter": "Insuficiente. Observá el protocolo y corregí tu presentación.",
    "defy": "Una objeción fundada merece respuesta. Una provocación no constituye un argumento.",
    "assign": "Te encomiendo una tarea. Necesito que compruebes cada conclusión antes de presentármela.",
    "report": "Presentá los resultados. Indicá también aquello que no pudiste confirmar."
  },
  "Ventrue": {
    "brief": "En la corte cada cargo tiene responsabilidades. No confundas el acceso a un salón con el derecho a hacer cuanto quieras.",
    "greet": "Adecuado. El respeto al cargo empieza por la conducta, no por las palabras.",
    "falter": "Una presentación deficiente compromete más que tu reputación. Prestá atención al protocolo.",
    "defy": "Si tenés una objeción, expresala con claridad. No voy a confundir una falta de respeto con firmeza.",
    "assign": "Tengo un asunto que requiere discreción. Cumplí el encargo y rendí cuentas de tus actos.",
    "report": "Informame de los hechos, incluidas las complicaciones."
  }
},
 attributes:{
   Físicos:["Fuerza","Destreza","Resistencia"],
   Sociales:["Carisma","Manipulación","Apariencia"],
   Mentales:["Percepción","Inteligencia","Astucia"]
 },
 abilities:{
   Talentos:["Alerta","Atletismo","Callejeo","Empatía","Esquivar","Expresión","Intimidación","Liderazgo","Pelea","Subterfugio"],
   Técnicas:["Armas Cuerpo a Cuerpo","Armas de Fuego","Conducir","Etiqueta","Interpretación","Pericias","Seguridad","Sigilo","Supervivencia","Trato con Animales"],
   Conocimientos:["Academicismo","Ciencias","Finanzas","Informática","Investigación","Leyes","Lingüística","Medicina","Ocultismo","Política"]
 },
 backgrounds:["Aliados","Contactos","Criados","Fama","Influencia","Recursos"],
 virtues:["Conciencia","Autocontrol","Coraje"],
 archetypes:["Ansioso de Emociones","Arquitecto","Autócrata","Bellaco","Bizarro","Bravucón","Bufón","Celebrante","Competidor","Confabulador","Conformista","Director","Fanático","Hosco","Juez","Mártir","Masoquista","Monstruo","Niño","Pedagogo","Penitente","Perfeccionista","Pervertido","Protector","Rebelde","Solitario","Superviviente","Tradicionalista","Visionario","Vividor"],
 locations:[
   {id:"hemeroteca",name:"Hemeroteca de París",kind:"Investigación",x:230,y:115,w:168,h:105,detail:"Pierre Dupont investiga sucesos nocturnos"},
   {id:"stjuly",name:"Club St. July",kind:"Favores",x:515,y:112,w:158,h:116,detail:"Punto de encuentro bajo influencia Tremere"},
   {id:"elysee",name:"Elíseo",kind:"Política",x:805,y:130,w:145,h:119,detail:"La corte de Pierre Duvalier"},
   {id:"saintdenis",name:"Calles de Saint-Denis",kind:"Combate",x:820,y:398,w:155,h:118,detail:"Un conflicto que amenaza la Mascarada"},
   {id:"tuneles",name:"Acceso a los túneles",kind:"Investigación",x:475,y:422,w:173,h:115,detail:"Informantes vinculados a Erebos"},
   {id:"policia",name:"Archivo policial",kind:"Investigación",x:180,y:408,w:177,h:114,detail:"Expedientes sobre hechos inexplicables"},
   {id:"passy",name:"Casa de Passy",kind:"Favores",x:690,y:280,w:138,h:92,detail:"Influencia del clan Tremere"},
   {id:"bastilla",name:"Bastilla",kind:"Política",x:325,y:265,w:141,h:89,detail:"Terreno de encuentros y fricciones Brujah"}
 ],
 quests:[
   {id:"archivos",title:"Los documentos de Pierre Dupont",kind:"Investigación",place:"hemeroteca",summary:"Pierre Dupont reúne pruebas sobre sucesos nocturnos. Contrastá al menos dos fuentes entre el archivo policial, el St. July y la hemeroteca; después ocupate de sus documentos.",skill:"Investigación",attr:"Inteligencia",difficulty:6,praise:29,penalty:15,normal:"Las pruebas están a salvo sin comprometer la Mascarada.",fail:"La prensa recibió nuevas sospechas sobre hechos sobrenaturales."},
   {id:"prensa",title:"El periodista indiscreto",kind:"Investigación",place:"hemeroteca",summary:"Descubrí qué sabe Pierre Dupont sobre incidentes nocturnos.",skill:"Subterfugio",attr:"Manipulación",difficulty:6,praise:26,penalty:10,normal:"Pierre Dupont dejó escapar un detalle relevante sin sospechar tu propósito.",fail:"Pierre Dupont percibe contradicciones y se vuelve más cauteloso."},
   {id:"club",title:"Un favor en el St. July",kind:"Favores",place:"stjuly",summary:"Entregá un mensaje cifrado en el St. July. Su remitente debe permanecer en secreto.",skill:"Etiqueta",attr:"Carisma",difficulty:6,praise:22,penalty:9,normal:"El mensaje cambia de manos discretamente.",fail:"Tu llegada genera preguntas incómodas."},
   {id:"audiencia",title:"Una audiencia delicada",kind:"Política",place:"elysee",summary:"Resolvé una ofensa menor antes de que escale en la corte.",skill:"Política",attr:"Astucia",difficulty:7,praise:30,penalty:14,normal:"Tus palabras evitan una confrontación entre miembros de la corte.",fail:"La disputa crece y el incidente llega a oídos del príncipe."},
   {id:"pasadizos",title:"Ecos bajo la ciudad",kind:"Investigación",place:"tuneles",summary:"Obtené información de un intermediario Nosferatu.",skill:"Callejeo",attr:"Percepción",difficulty:6,praise:26,penalty:11,normal:"Una pista valiosa emerge de los pasadizos.",fail:"Tu pregunta llega a quienes no deberían escucharla."},
   {id:"encuentro",title:"El altercado de Saint-Denis",kind:"Combate",place:"saintdenis",summary:"Desactivá una amenaza sin exponer la Mascarada.",skill:"Pelea",attr:"Destreza",difficulty:6,praise:32,penalty:16,normal:"Reducís al agresor sin atraer la atención pública.",fail:"El enfrentamiento deja testigos y consecuencias."},
   {id:"passy",title:"Una encomienda en Passy",kind:"Favores",place:"passy",summary:"Recuperá discretamente un objeto destinado al regente Tremere.",skill:"Sigilo",attr:"Destreza",difficulty:6,praise:28,penalty:12,normal:"La encomienda está a salvo y nadie percibe el intercambio.",fail:"Un guardia interrumpe la operación."},
   {id:"bastilla",title:"Lealtades en disputa",kind:"Política",place:"bastilla",summary:"Averiguá quién intenta enfrentar a los Brujah con la Camarilla.",skill:"Empatía",attr:"Percepción",difficulty:6,praise:27,penalty:11,normal:"Identificás a un agitador sin implicarte en la disputa.",fail:"Tus sospechas provocan hostilidad."}
 ],
 lore:{
  prince:"Pierre Duvalier",sheriff:"Lord Thomas Wyndham",seneschal:"Etienne Moreau",
  tremere:"Marcus von Württemberg",tremereLieutenant:"Isabelle Dubois",nosferatu:"Erebos",
  nosferatuAgent:"Ingrid",bruja:"Lucien",journalist:"Pierre Dupont",
  sheriffChilde:"John Winthrop",club:"St. July",
  note:"Se respetan nombres y jerarquías conocidas; la verdad oculta sobre la Senescal no se revela al jugador."
 }
});