# C47 — Contrato de capítulos posteriores y balance de calendario
Diseño y simulación únicamente. No agregar módulos ni cambiar runtime hasta integración autorizada. Propuesta pequeña para reutilizar C45/C46 sin duplicar los sistemas de trama previos.

## 1. Separación de responsabilidades
**Un solo registro y motor nuevo, no quince subsistemas.** Posible VTM_POST_VERDICT: una tabla inmutable de capítulos declarativos y funciones puras para disponibilidad, resolución y resumen. Un puente a los controles que ya existen; no crear navegación, reloj, motor de dados, poder, relación, estado de combate o UI nuevos.
- Entrada opcional en diario cuando el sistema de conspiración confirma finale completado. Si final histórico válido sin detalles de revelación, redacción neutral; no forzar lectura, no deducir pistas.
- inspectLocationActions y meetNPC consultan el mismo motor por role/scene/venue; una única acción «Investigar · título del capítulo» cuando corresponde. Si hay varios capítulos en el mismo lugar, elegir dentro del menú existente, no añadir botón global por capítulo. Menú de diario sólo lee estado/orienta; no activa prueba a distancia.
- Refugio: reutilizar interacción del diario o área dossier para archivar; no otra ventana. Renderizar texto con los mecanismos de diálogo existentes (no HTML desde guardado).
- VTM_NPCS.nearby / proveedor semántico P/T/K determina rol y cercanía. No se fijan coordenadas en el capítulo. VTM_ARCS.presence y waitPlan horarios, VTM_GAME.advanceClock el reloj, diceProfile/dicePool los modificadores, VTM_MECHANICS y VTM_VITAE recursos, ST experiencia. No duplicar controles ni costos.
- Si una Disciplina realmente sirve según habilidad existente, el descriptor apunta a un adaptador contextual **ya validado** que publica coste, dominio y resultado, nunca grant genérico. Primer corte no requiere ninguna opción de poder; añadir sólo cuando pueda comprobarse contra el motor. Ghoul tiene rutas básicas completas.

## 2. Contrato declarativo propuesto (ilustrativo, no código activo)
chapter = { id, schema:1, activatedBy:"conspiracy-ending", title, introByEnding, sources:[source], closures:[closure] }
source = { id, place, availability:[role], npcId?, methods:[method], knownText, voiceByEnding? }
method = { id, label, role, attr?, skill?, difficulty?, minutes, cost:{vitae?,will?}, scope:"public"|"consented"|"document", success, failure, powerRef? }
closure = { id, place/roles, npcId?, needs:{sourceCount:2,sourceIds?,scope?}, method, effectKey?, resultText }
persisted chapter state = {schema:1,status:"active"|"done",sources:{sourceId:{method,scope,night,verified:true}}, attempts:{sourceId:night}, closure?:{id,night,kind}, rewardGranted:boolean, history:[bounded summaries]}
No estado dormant materializado hasta activar voluntariamente. Los registros desconocidos se preservan sin ejecutarse. IDs prefijados y declarados, por ejemplo revolution.R1, tunnels.T1. Nunca eval ni aceptar función/coste/dif enviados por la partida. Un capítulo añade sólo un descriptor y textos. Cada método produce la misma referencia de su fuente, no una nueva por descubrir otra vía. Cierre parcial/archivo incompleto es aplazamiento, no done.

API mínima:
- summary(game, chapterId): estado legible, fuentes conocidas y límites; sin mutación ni secretos.
- choices(game, context): opciones disponibles y razones, usando lugar/rol real; contexto construido por adaptador del juego, no confianza en UI.
- plan(game, chapterId, source/closure, method, context): requisitos y coste reales; muestra dificultad y duración, valida acceso, combate, salud, horario de NPC (sólo si método npc), cercanía, recursos, límite de noche, final histórico y compromiso de consentimiento. plan no consume ni tira.
- resolve(game, plan, roll, contextFresh): vuelve a construir plan, exige misma partida/noche/estado/rol y método; si válido, registra intento una vez y modifica únicamente campos del capítulo y efectos específicos permitidos. No sumar por intentar una opción antigua, no confiar en plan obsoleto. Éxito/fallo devuelve efecto/coste validado al puente.
- bridge aplica coste temporal y guardado como acción única. Si los efectos y coste de Vitae se aplican dentro de resolve, el puente no los deduce otra vez. La tirada sólo se hace después de confirmar plan fresco, para evitar quemar ventajas de la ficha al estar lejos. Cierre sin tirada permitido sólo si descriptor lo indica. Guardado con VTM_SAVE, no clave independiente ni sobrescribir backup inválido. 

## 3. Matriz de riesgos de integración y migración
| Riesgo | Mitigación / prueba necesaria |
|---|---|
| Guardado v1 sin capítulos | No crear estado ni efecto en load. Activación sólo explícita, final real, sin copiar flags anteriores; v1 mínimo y finales legacy. |
| Objeto capítulo semánticamente inválido | validar tipo/IDs de campos reconocidos, conservar copia/backup; si dato extraño no descartar a ciegas ni ejecutar recompensas. Extender VTM_SAVE sólo cuando módulo esté integrado y probado; no tocar ahora. |
| Otro capítulo o vieja versión con IDs no reconocidos | preservar namespace ajeno; no reutilizar IDs existentes Lucien/Ingrid, LEADS ni flags de Caso03; no inferir consentimiento de scope desconocido. |
| Recompensa multiplicada tras reload/callback/cambio de método | sourceId único, intento por noche (no por método), cierre definitivo y rewardGranted guardados; prueba snapshot antes/después, reintento, rollback. No llamar otra vez a ST award o POL credit. |
| Duplicación de deuda/relación o alivio de presión | efecto por allowlist de capítulo y cierre, no hooks genéricos a servicios; límites existentes +1 relación, no inventar bonos; no reabrir casos ni cambiar veredicto. |
| Acciones remotas/teletransporte, arte cambia ancla | contexto fresco de proveedor semántico; diary vista sólo; llegada, salida y rutas a cargo de técnica/arte; no hardcode. Si NPC ausente, método público sólo si realmente accesible, o otro lugar. |
| Modal obsoleto y cambio de noche/personaje | token de render/estado y revalidación; sin efecto ni tirada fuera de contexto, no gastar por un menú que ya no corresponde. |
| Texto revela identidad/archivo sellado | summary sólo campos derivados de fuentes verificadas y final conocido. Probar silence y legacy sin revelación, no mostrar raw history/payload. |
| Ghoul excluido por un requisito vampírico | dos métodos ordinarios o dos fuentes alternativas, Vástago sin Vitae conserva vías ordinarias; sin boons obligatorios o Abrazo forzado. |
| Carga de archivo malformado y recuperación | usar validación/confirmación C41; no nueva clave localStorage, no recuperar decisiones de otro personaje; export/import técnico debe pasar por parser, no alterar backup. |
| Contabilidad temporal doble | método devuelve duración única; puente advanceClock aplica una sola vez y persiste; no guardar dictamen antes de coste, ni sumar coste si se deniega acción. |

## 4. Comparación de costes reales
Código de referencia RPG C11/C42:
- EP47 ELI investigar, 20 min y +1 PX por nueva prueba; informe 25m, petición corte 20m, confrontación 30m, mediación 10m. Preparación 15m; recompensa única encuentro +3 PX.
- Prólogo ST fuente ordinaria 12–15m, Contactos 15–20m; preparación nocturna 25m/1 Voluntad.
- HCASE Caso03: fuentes 15m, decisiones de apoyo 10/15m. EP47 cierre 18–20m, archivo 10m. Mentor: 12/25m. Recuperación y entrenamiento funcionan aparte.
- Cruces: enterDistrict desde mapa 5m/entre barrios 3m, salir a mapa 3m; enterVenue 12m (+ posible debilidad Toreador existente), salir venue 5m. Reloj avanza por actividad y cada 30s reales cuando no overlay.
C45/C46 proponen 20–25m por contraste y 20m cierre activo, archivo 10m. Son comparables a ELI y EP47, pero **más caros que** prólogo/Caso03. Recomendación primer corte: 20m estándar, sólo 25m para vía profunda alternativa, 15m si se permite consulta orientativa sin prueba plena; no cobro adicional por diálogo de entrada o lectura. No cobrar Vitae/Voluntad en acciones ordinarias, no añadir penalización propia al ghoul. Disciplina opcional paga únicamente coste real existente. 
XP inicial +2 una sola vez por cierre de dos fuentes frente a +1 por prueba ELI; no concede extra por tercera fuente o por ruta social exitosa. Esto limita farm, pero 2 fuentes +20m de cierre exige más tiempo que dos pruebas ELI. Propuesta mantener +2 por capítulo, **sin** otra recompensa XP por cierre, no restar al jugador por elegir archivo. Si se necesita ajuste, evaluar con instrumento de métricas/simulaciones, no premiar por repetir. Aclarar en UI que dos referencias posibilitan cerrar y una tercera es opcional. 
Riesgo principal del tiempo no es dificultad de fichas: el horario. Ofrecer alternativas sin NPC cuando area pública admisible y cierre privado para que no tenga que pagar una noche artificial por esperar a un interlocutor. No auto-esperar. Si quedan menos minutos que la acción antes del cierre de NPC, razón explícita (modelo C42).

## 5. Simulaciones reproducibles, no prueba humana
Archivo docs/qa/sim-post-verdict-calendar.js: importa VTM_ARCS de la revisión exacta C42, usa presencia y plan de espera reales, simula los tres pares por capítulo con cierre activo, tres horas iniciales (20:15/23:45/02:45), 2 escenarios de transición por desplazamiento y 2 resultados (todo éxito o primer intento fallido/reintento siguiente noche): 72 calendarios. Para simplificar se usa primera entrada 17m (mapa+venue) y 25m por cambio de recinto vía mapa (5+3+5+12), más sensibilidad +15m por visita (marcha/obras/debilidad). No usa topología futura, no incluye caza, deuda, sucesos, heridas ni tiempo real, no calcula geometría física. Se ensayan rutas sociales activas; el cierre archivo reduce 10m de acción pero requeriría regreso al refugio no modelado. El número de noches no implica gameplay continuo ni se presenta como playtest.
Resultados ejecutados Node:
- 20:15, éxito: seis pares terminan misma noche, 102–177 min activos incluyendo transición/sensibilidad; sin espera de NPC. Base R1+R2 132m, R1+R3 102m, R2+R3 107m, tres pares T 132m. 
- 23:45 y 02:45: 1–2 noches según par/tiempo de marcha, 102–177 min activos, posible espera calendario de hasta 998/1033 min respectivamente (incluye día omitido, no minutos jugables). Esto señala que no hay que auto-esperar ni obligar al tercer dato.
- Primer intento fallido en cualquier escenario: 2–3 noches, 122–197m activos. Ghoul 0 Vitae, Vástago coste de despertar máximo 1–2 Vitae si dispone de ella, no coste extra por investigación. Modelo no incluye ingreso de Recursos ni regeneración; no prometer que el personaje real termine con un número exacto de recursos.
- Probabilidad de una tirada con dados d10, unos restan y éxito neto positivo, sin modificadores: pools 3/4/5/6/8 dif6 = 74.0/80.1/84.4/87.6/92.1%, dif7 = 65.2/71.5/76.2/79.9/85.4%. No representa todos modificadores, heridas, ventajas ni sistema experimental. Una vía ordinaria dif6 y ruta de consentimiento dif7 son viables con build moderada; al fracaso no quita prueba previa. No forzar tres tiradas dif7 ni aumentar penalización por ser ghoul. 
Conclusión: coste de acción razonable; preservar opción de archivo y consulta pública para horarios, sin gastar Vitae obligatoria, XP único pequeño y 2/3 suficiente. Validación de balance de juego real y QA Chromium pendientes del corte, no prototipo jugado por personas.
