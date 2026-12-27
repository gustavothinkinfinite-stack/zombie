# C39 — Auditoría de Disciplinas, siete clanes y rutas de Ghoul/Vástago
Base integración C38A 07d5c783835c9e289dcfbfa75144884f2479ced2. Solo diagnóstico con sonda, no runtime ni publicación. Fuente exclusiva módulos del videojuego del repositorio; ninguna transcripción de manual. No declarar 55 poderes canónicos acabados. Códigos: **R** función diferenciada real por rango (puede ser adaptación parcial), **S** escala de capacidad existente, **A** alias funcional de otro efecto, **B** sin acción jugable correspondiente. Esta clasificación evalúa implementación, no fidelidad oficial completa; contextualidad insuficiente marcada ⚠. Total a este corte: **30 R / 13 S / 10 A / 2 B = 55**; 11 disciplinas tienen alguna función distinta, no todas las capacidades están materializadas. S no es una falla por sí misma (fortaleza/potencia/velocidad son escalas intencionales).

## Desbloqueo y persistencia comunes
- Ghoul: asignación de atributos/habilidades/trasfondos/virtudes y 15 gratuitos, sin círculos iniciales y sin Vitae hasta Abrazo. Puede resolver Dupont mediante fuentes ordinarias, recibir/repetir encargos y jugar ELI/EP47/Caso03/PRINC/CONSP/POST sin obligarse a Abrazo; los finales narrativos usan sus propios requisitos, no patrimonio del clan. Corte formal de Vástagos y disciplinas no son obligatorios para avanzar. Esta ruta está documentada por pruebas anteriores; hoy se validó catálogo/precios/guardas de Ghoul y Vástago de siete clanes, no partida fresh Chromium.
- Abrazo opcional desde aprecio100, tres círculos distribuidos en dones del clan, ceremonia pendiente impide poderes; sigue vigente la ruta de rechazo. Aprendizaje: si propio, Domitor en casa y hablado; externo sólo uno ya conocido (no adquirir disciplina extra por comprar botón); rango0 10PX, siguientes 5×rango actual, máximo5. 1 Vitae y 25min (20 con orientación ganada), consolidar próxima noche en refugio +15min; XP comprometido y estado training guardados. Una sesión/noche, no duplicar, sin XP de practicar. 
- Vástago despierta con consumo de Vitae, posible Frenesí y debilidad; C38A normal/temeraria bajo Frenesí aplican Conciencia una vez al comprometer, no por hambre/postergar. Presión y Mascarada independientes de culpa; vigilancia humana real del juego surge por incidentes reiterados, no identidad nueva.
- **Táctico (T)**: combat activo, círculo real, Vitae y salud; activaciones enfrentadas de comando/social/terror/lectura/calma usan atributo/habilidad vs Voluntad/Astucia, fallo exposición4 y coste, éxito según efecto (terror6; Taumaturgia IV/V8 cuando corresponde), no daño automático extra. `mechanics.powerHistory[night|discipline|rank]` salvo Celeridad por turno; ventaja/intención del encuentro persiste y se consume. Claws/guard/speed se limpian al terminar combate.
- **WORLD (W)**: contexto venue/shop/district, 8min por defecto, llave noche|lugar|disciplina, Vitae, rol de consulta/encargado según caso; intel/ritual token pista y a veces referencia parcial o local, riesgo éxito0 y fallo6 salvo específico. Resistidos contra encargado, exposición/impresión/discount reales. ⚠ Algunos intel no comprueban material/actor genuino; no equivale a prueba canónica.
- **ST (SIT)**: escena local alternativa propia, 18min, poder/rango y Vitae, una tentativa lugar/noche y cierre irreversible; ruta ordinaria sigue. +2PX sólo éxito único de escena original, no recompensa extra por disciplina.
- **HCASE (H)**: actual C35A requiere workfield, 15min, una fuente por noche y prueba terminal, coste indicado, sin PX extra de poder; 2PX sólo decisiones/hitos originales. 
- **CONSP (C)**: dos métodos de fuente y custodia, círculo/noche compartido, fuente terminal/coste/tiempo, referencia +2PX si éxito único, fallo sube presión, custodia sólo tras consentimiento/confianza y no cambia testimonio. ⚠ C37 diagnóstico: ubicaciones de varias fuentes todavía aceptan distrito entero, no todas tienen anchor específico.
- **POST (P)**: tras desenlace registrado; 2/3 fuentes físicas (workfield o NPC y su hora); círculo/noche compartido; éxito fuente sin XP propio, cierre+2PX único. 
- **CIV**: presión ciudad y casos testigos; mediación física conocida/horario, una acción diaria local, costes explícitos; no borra testimonios, calor ni infracción probada salvo acciones existentes específicas. 

## Clanes (tres dones iniciales, restricciones reales)
| Clan | Dones | Debilidad funcional del juego |
|---|---|---|
| Brujah | Celeridad / Potencia / Presencia | Frenesí +2 dificultad; registros por noche. |
| Gangrel | Animalismo / Fortaleza / Protean | marcas bestiales por Frenesí, impacto social acumulado hasta −2; persiste. |
| Malkavian | Auspex / Dementación / Ofuscación | tensión≥2 penaliza Investigación/Informática/Academicismo; intuición Alerta/Empatía +1 una vez/noche, preview clona ficha. |
| Nosferatu | Animalismo / Ofuscación / Potencia | apariencia −2 en ciertos atributos sociales+Etiqueta/Expresión/Interpretación y Sigilo+1; Máscara C36A neutraliza solo apariencia en una consulta real, no Frenesí/hambre. |
| Toreador | Auspex / Celeridad / Presencia | una contemplación en StJuly/Elíseo, Autocontrol y posible 12min perdidos; registro por noche. |
| Tremere | Auspex / Dominación / Taumaturgia | Ocultismo +1 Passy; seguimiento ritual y vigilancia si manifestación visible; no inventar jerarquía nueva. |
| Ventrue | Dominación / Fortaleza / Presencia | alimentación selectiva en dominio elegido, bloquea otros lugares/atlas; elección persiste, no forzar. |
Sonda verifica los siete catálogos, aprendizaje inicial posible al Abrazo, Ghoul no aprende ni puede activar WORLD. No afirmar que todos los perfiles han jugado una partida de 9 actos.

## Matriz de los 55 círculos
| Disciplina/rango | Estado | Uso jugable actual, etapa, coste/requisito y consecuencia |
|---|---|---|
| Animalismo I | R⚠ | T1 ratas visibles 18–22 o convocadas, consulta 1V/18min, Carisma+Trato Animales dif6, comparte SIT Túneles; éxito referencia/contacto y XP único, fallo riesgo5. W intel genérico 1V/8min (gap abajo), H itinerario operacional 1V/15min sin fauna explícita ⚠. |
| II | R | T1 La llamada, 1V/10min dif7, rank/Salud/obra física y tiempo para posterior consulta I, una vez/noche, fracaso gasta sin cerrar SIT. Fauna visible/estado persists, FX opcional sólo visual. No clue/XP directo. |
| III | R | T Bapthiste con agresión especial Bestia y salud≤3; 1V enfrentado, anula dado adicional en sus próximas dos tiradas, no cancela ataque; adversario válido y estado/consumo. |
| IV | R⚠ | C sendero, 2V/20min Percepción+Trato Animales dif7, fuente única y +2PX mismo premio, fallo presión+6. Contexto de fauna no plenamente físico, no proyección animada ni identidad. |
| V | A | T 2V enfrentado calma/interrumpe próxima acción. No transferencia de Bestia/pérdida persistente; etiqueta no poder literal. |
| Auspex I | R | W sentidos 1V/8min token/partial; SIT StJuly/Hemeroteca 1V/18min; H refugio 1V/15min, Percepción+Alerta dif6; CIV ante vínculo conocido, 1V/20min, conversación real −2 tensión si éxito. |
| II | R | T 1V enfrentado lectura, +1 dado próximo ataque, consumo y no stack; no leer memorias. |
| III | R | H material 1V/15min, POST copia incompleta 1V/20min dif7 con objeto workfield, misma prueba; no propietario/autor revelado. |
| IV | R | T 2V lectura defensa −1 ataque enfrentado y consumo; CIV testigo real permiso (5min), Telepatía 2V/5min y aclaración compartida10min, oposición/consentimiento, mismo relato, no prueba automática. |
| V | B | Proyección, catálogo bloqueado contextual: no actor/cuerpo vulnerable/escena remota implementada. No inventar teleport. |
| Celeridad I | R | T 1V acción física extra por turno; W 1V/8min sprintNight +35% en movimiento, prep token, éxito/fallo, caduca noche. |
| II | S | T dos acciones extra (1V), SIT Saint-Denis acción rápida rank2/1V/18min, riesgo de exposición; una escena única. |
| III | S | T tres extra 1V. |
| IV | S | T cuatro extra 1V. |
| V | S | T cinco extra 1V. |
| Dementación I | R | W 1V/8min encargado, Manipulación+Empatía dif7 enfrentado, influencia y impresión próxima noche, exposición5/9. T 1V interrupción. |
| II | R | T Bastilla evasivo salud≤mitad, 1V enfrentado, elimina una evasión especial posterior a ataque exitoso; no daño garantizado. |
| III | R | C prensa 1V/16min Percepción+Investigación dif6, mismo indicio, fallo presión4; POST Hemeroteca comunicado 1V/20min workfield, sin autoría. |
| IV | A | T 2V terror enfrentado, skip próximo ataque, exposición6 éxito; no episodio duradero. |
| V | A | T 2V terror enfrentado, mismo skip; no desorientación persistente distinta. |
| Dominación I | R | W 1V/8min orden al encargado, Manipulación+Intimidación dif7 resistencia, descuento12%, exposición8/9, prueba moral éxito e impresión; SIT Bastilla confesión (moral, fallo riesgo), T interrupción. ⚠ no hacerla prueba verificada automáticamente. |
| II | A | T 1V comando enfrentado, skip siguiente ataque; no instrucción elaborada independiente. |
| III | R | W 1V/12min Manipulación+Subterfugio dif7 enfrentado, impresión previa del mismo encargado y consulta pendiente; Conciencia y exposición8/9, mitiga sólo una futura consulta real, conserva informes/pista, no altera culpa. |
| IV | A | T 2V social enfrentado, skip próximo ataque; no obediencia duradera. |
| V | A | T 3V comando enfrentado skip, sin posesión real. |
| Fortaleza I | R | T absorción pasiva +1 dado, sin Vitae; SIT Saint-Denis protege al joven 0V/18min, absorbe daño si fallo. |
| II | S | +2 dados pasivos, rank. |
| III | S | +3 dados pasivos. |
| IV | S | +4 dados pasivos. |
| V | S | +5 dados pasivos. |
| Ofuscación I | R | W 1V/8min Destreza+Sigilo dif7, cobertura y velo local temporal distrito 12+2×rank min, no borra exposición; SIT Policía copia discreta 1V/18min. |
| II | R | T 1V prepara retirada +1 dado, encuentro concreto, consumo. |
| III | R | C36A encargado real y horario, 1V/9min Carisma+Etiqueta misma consulta y dificultad reputacional, sólo neutraliza −2 apariencia Nosferatu; fallo +4exposición, contacto y decisión persistentes, no duplica pista/PX, sin stack memoria III. |
| IV | S | T 2V retirada +2 dados, misma mecánica II sin acumular. |
| V | R | C protección de testigo consentida/consulta previa, 2V/18min, dif7, reduce presión3 si éxito, fallo presión3, mismo testimonio, círculo compartido. |
| Potencia I | R | T daño fuerza +1 éxito pasivo, SIT Saint-Denis fuerza, coste por powerCost general 1V/18min, W preparación 0V riesgo7/fallo6, no barrera nueva. |
| II | S | +2 éxitos pasivos, SIT despejar conducto Túneles rango2 0V, 18min y riesgo, misma recompensa única. |
| III | S | +3 pasivos. |
| IV | S | +4 pasivos. |
| V | S | +5 pasivos. |
| Presencia I | R | W 1V/8min Carisma+Expresión dif6 oposición, descuento15% e impresión/exposición2/9; CIV conversación real 1V/20min Carisma+Empatía dif7 reduce3 sólo éxito; SIT Elíseo. |
| II | A | T terror 1V enfrentado skip, exposición6, no miedo persistente distinto. |
| III | R | CIV Lucien/Isabelle neutral conocido, 1V/10min petición de cita; siguiente noche audiencia25min, mismo límite presión, no privilegio/confianza gratis. |
| IV | R | T Invocación 2V, NPC conocido elegible y horario, posibilidad de negativa; cita/reference no automática, solicitud real posterior, marcador. |
| V | R | C Majestad custodia consentida, 2V/18min Carisma+Liderazgo dif7, presión−2/fracaso+3, no impone voluntad/testimonio; T interrupción genérica. |
| Protean I | R | W 1V/8min ojos oscuridad token; H refugio 1V/15min Percepción+Alerta dif6, misma evidencia. |
| II | R | T 1V garras, daño agravado en ataque compatible, persiste encuentro. |
| III | B | Fusión bloqueada: terreno y reposo adecuados no tienen transición real; no inventar descanso universal. |
| IV | A | T 2V mismas garras; no forma corporal distinta ni locomoción. |
| V | R | T niebla acción turno retirada 2V, Resistencia+Supervivencia dif7, fallo encuentro continúa, no victoria ni XP automático, misma salida existente. |
| Taumaturgia I | R⚠ | W ritual 2V/8min Ocultismo dif7 token/partial y exp4/6; SIT Passy resonancia1/rango, coste2, sello existente no muestra de sangre visible. Adaptación no literal de muestra. |
| II | A | T 1V social enfrentado skip, sin manipulación de reserva de otro ser. |
| III | R | T concentración propia fuera combate refugio/workfield 1V/8min, +2 a dos tiradas compatibles y token; SIT Passy rango3 coste2, cotejo sello. |
| IV | R | T 2V transferencia abstracta enfrentada, recupera hasta3 Vitae, objetivo marcado una vez y skip, exp8/4; no simulación de agresión real. |
| V | A | T 2V terror enfrentado skip, exp8/4; no efecto sanguíneo persistente distinto. |

## Prioridades, no runtime
1. **P1 reproducido: Animalismo I genérico WORLD fuera de contexto.** Sonda: Nosferatu I, esquina Hemeroteca sin actor/animal, S.faunaView hidden, W.available null; W.use éxito 1V concede token pista; save/load conserva token, M.modifiers Investigación lo consume +1. En workfield real Hemeroteca durante archivos, sin fauna, W.use agrega referencia parcial de Dupont. No XP/premio nuevo, pero rompe coherencia de fuente y puede acelerar investigación. C31A tiene fauna T1 legítima. Futuro: limitar ruta genérica a fuente/animal real acreditado y usar el bridge I existente sin duplicar premios; mantener antiguas referencias válidas y ordinarias Ghoul. HCASE itinerario y C comunión requieren contrato ambiental específico, no se inventa animal para habilitarlos ni se eliminan a ciegas.
2. **P1 coherencia de contexto y uso compartido**: W por lugar/noche, T/POST/CONSP por círculo/noche, SIT por escena, H por fuente; no todos comparten marca de círculo en rutas solapadas. Revisar antes de añadir poderes, no afirmar exploit sin sonda específica. Propiedades de uso históricas conservadas.
3. **P2 alias vs nombre**: 10 rank labels T comparten skip/claws sin efecto literal. No declarar implementadas Posesión/transformación/transferencia Bestia, ni sumar otra interrupción. Mejorar una capacidad sólo con objetivo/estado ya existentes y coste/no stack real.
4. **P2 dos bloqueados**: Proyección y Fusión requieren cuerpo/terreno/reposo y estado propio; no forzar desarrollo sin resolver reloj/escena; mostrar honestamente reserva.
5. **P2 prueba humana y legibilidad**: gates de navegador existentes para varios casos y poderes, no exhaustivo 55 rangos. QA futura: al menos una acción por disciplina y varias rutas ordinarias de Ghoul/Vástago, tiempo y coste visibles, persistencia/rechazos/efectos; sin spoilers.

### Sonda reproducible
`node docs/rework/C39-probe.cjs` en raíz exacta. V8 con módulos reales D/ST/M/V/TACT/W/F/C31A capability/N/layout/K/H/SAVE, fixture sintético, no navegador ni datos usuario. PASS: P1 y siete catálogos/guards. Diagnóstico de comportamiento actual; ajustar expectativas si se autoriza un arreglo futuro, no integrar como test regresión de un candidato corregido.
