# Continuidad espacial y atlas — auditoría/precontrato, no activación

Corte de auditoría posterior a E1 (Elíseo). Referencia de integración C18 confirmada por técnica: `e92c461ada41c2799f56eab39015ec4bfc99375a`. Los prototipos T1 y E1 están congelados, no son cambios instalados. No se modifica runtime, atlas, hitboxes, relatos ni partidas. Esta documentación no certifica una futura ruta en navegador.

## Qué representa cada escala

| Espacio | Escala lógica | Dimensiones y lectura |
|---|---:|---|
| Atlas | **Simbólica** | 480×300u del mapa general; barrios, riberas, puentes y residencia no son distancias reales de París. No convertir a metros ni minutos. |
| Hemeroteca, Passy, Túneles T1 | 10u/m | Campo local 48×30m; radio corporal5u, clearance de ruta8u. Salida es umbral de viaje entre distritos, no intersección geográfica literal. |
| Recintos piloto (Hemeroteca, librería, Passy P2, estudio Ventrue, Elíseo E1) | 36u/m | 480×300u ≈13,33×8,33m; clearance de 11u. Puerta34u≈0,94m; Elíseo doble puerta54u≈1,5m. Escena cambia de escala al entrar; huella planimétrica ≠ altura aparente de sprite por proyección. |

Hemeroteca tiene calzada, aceras y acceso físico a biblioteca y comercios; Passy posee calle en L con jardín y portales de cara oculta finalmente dibujados con vestíbulo/escalón físico, no flechas sobre techo. Túneles T1 no es una calle: cinco pasajes secos conectados, cámara de bombas, canal no transitable, egress N/O y salida general S; sin autos ni lluvia. Elíseo E1 es **sólo el recinto**: la calle exterior sigue legado, no afirmar que ya se reconstruyó. Ventanas/luces, sombras y marcos no pueden cambiar el sitio donde pisan los actores.

## Conectividad local recíproca

Topología existente `T.neighbour`: 20 arcos, 10 enlaces no dirigidos (8 distritos conectados). No añadir ni quitar enlaces. N/E/S/O indican dirección del umbral local de salida, no coordenada global. No atravesar fachadas: las puertas vistas por arriba o por detrás deben mostrar escalón/portal auténtico. Tabla de conexiones de los cuatro distritos, más la red completa:

| Desde | Gate local | Hasta | Gate recíproco |
|---|---|---|---|
| Hemeroteca | N (318,62) | Passy | S (170,267) |
| Hemeroteca | E (441,178) | Bastilla | O legado |
| Hemeroteca | S (152,267) | Archivo Policial | N legado |
| Passy | E (441,170) | St. July | O legado |
| Túneles T1 | N (310,62) | Bastilla | S legado |
| Túneles T1 | O (39,160) | Archivo Policial | E legado |
| Elíseo calle | O legado | St. July | E legado |
| Elíseo calle | S legado | Saint-Denis | N legado |
| Bastilla | N legado | St. July | S legado |
| Bastilla | E legado | Saint-Denis | O legado |

Los cruces H↔Passy conservan 10u/m en ambos mapas; las llegadas legacy existentes permanecen por `T.arrival` (dirección del desplazamiento, no del gate de destino). C11 técnico corrigió las 20 direcciones. Gate mapa no es un vecino; T1 S(223,267) salida atlas, no nueva área. En interiores, se conserva ancla de puerta del establecimiento y regreso a su acera.

**Discordancia atlas/local:** Passy→StJuly es gate E aunque el centro simbólico StJuly está al oeste; Passy→Hemeroteca gate S aunque H está al norte. H→Bastilla E tiene componente Y dominante y StJuly→Bastilla S componente X dominante. No renumerar puertas, mover barrios, inventar pasajes ni negar conexiones. Atlas es carta ilustrada; señal local debe mostrar nombre del destino real y flecha física del gate. Distinguir en UI «salida hacia X» de brújula geográfica. Un futuro rediseño cartográfico que altere coordenadas exige consentimiento y migración.

QA física existente/preactivación: H calle 306 pares dirigidos; Passy 272; T1 272; recinto H 30; librería H 90; Passy P2 30; Elíseo E1 30. Son cortes independientes y algunos están en preactivación: no sumar como certificación de producción. Cada cruce prueba ida y retorno exactos, spawn libre, paso de peatón/cámara y navegación tactil. E1 no autoriza migrar calle.

## Dos defectos globales comprobados (C18)

1. **El Sena se atraviesa fuera de los puentes.** Atlas pictórico tiene agua visible en banda aproximada lógica y=173..208; tres tableros x=95..111,230..246,369..385. Física París sin obstáculos, desplazamiento manual no tiene máscara de río, ruta menú directa y P.path sin obstáculo fluvial. Los 20 pares sin dirección de centros entre ambas riberas (5×4) hacen segmento recto que sale al menos una vez del tablero de un puente. Ejemplo H→Túneles x≈217 a243,4 en bordes del agua; H→Policía x≈136,5→131,4. Es una incoherencia de ficción visual, no medición topográfica. Lista completa reproducible en `atlas-direct-crossings-audit.json`.
2. **Retorno al barrio equivocado tras cruce de vecinos.** Técnica confirmó fuente exacta C18: `enterDistrict` memoriza `cityPos` sólo desde scene paris; al entrar district→district no actualiza, `leaveDistrict` restaura el punto antiguo. Entrar Passy, caminar a Hemeroteca, volver al mapa reaparece Passy. Corregir un corte separado: misma entrada/salida local sin cruce conserva coordenada original válida; un cruce explícito actualiza retorno a entrada/centro **ya existente** del último barrio; nunca usar coordenadas calculadas de interior ni cambiar tiempo, registros o nombre. Guardado en último distrito preserva `game.district`. Migración sólo si retorno no corresponde al distrito o es ilegal; no reset general. Probar Passy→H→Policía→atlas; H→Passy→H y guardado a mitad; retorno estándar sin cruce. No modificar runtime aquí.

## Precontrato de movilidad atlas

`atlas-bridge-graph-precontract.json` conserva 9 destinos (8 barrios + residencia), sus centros actuales y 30 nodos totales/35 enlaces bidireccionales. Bulevar norte y124, paseo ribera norte y170, sur y212, pasos aproximados por calles representadas. Tres conexiones fluviales verticales x103/238/376 y170→212. Los puntos de destino son marcadores simbólicos; no afirmar que la pintura representa un tejado caminable. Los tramos secos necesitan un QA adicional de lectura visual por píxel para la implementación real. `art-atlas-bridge-graph.svg` editable y comparación JPEG sobre el atlas existente ilustran rutas y entradas.

Dijkstra medido: 72 pares dirigidos, 40 entre riberas, todas cruzan exactamente un puente, 0 enlaces por agua fuera de los tableros. Longitud 109–546,25u atlas, estiramiento máximo 1,90 respecto de segmento directo; no son metros. Reproducir con `node docs/probe-atlas-bridge-graph.cjs`. No ejecutar ni reemplazar lógica en el juego. 

Contrato futuro:
- Mantener `D.locations` x/y/w/h, centros exactos, hitbox interacción44u (residencia42u), nombres, continuidad de zoom y entrada. El mapa no cambia la topología semántica del barrio.
- Menú, click y ruta automática deben consumir el mismo grafo; camino de click sobre agua se ajusta a borde/pasarela accesible, sin warp. Manual teclado/touch no puede cruzar agua salvo por tableros. Banda y173..208 y x bandas son mediciones aproximadas de pintura: ajustar máscara con captura verificada y margen de radio antes de producción. Radio del token visible ≈5,9u; no reutilizar ciegamente clearance8u ni grid12 en puentes de 16u. Usar grafo/corredor de mapa y validar no quedar atrapado.
- Mantener guardado/restauración, cambios de escena y fuentes de tiempo intactas; conservar posición existente legal y sólo migrar coordenada sobre agua fuera de puente al punto legal más cercano, sin recompensas/efectos. No invalidar los nueve destinos. Separar QA de viajes locales y atlas.
- Gate: 72 pares del grafo; todos los puentes por control manual, click y menú desde ambas orillas; rutas reales y fallback, navegación touch escritorio/844×390/568×320, saves a mitad, retorno tras múltiples cruces, no desplazamiento en pausa. Revisar mapa y ruta visible; pruebas de que no se cruza la fachada y se lee el marcador.

## Orden de próximos cortes por recorridos reales

El corte técnico de continuidad atlas/retorno es independiente y puede entrar después de las gates C18/C19/C20 y revisión de T1/E1; no activar por acumulación. Prioridad de arte por canales de investigación, no por contar placas:

1. Prólogo (residencia→Hemeroteca/Archivo Policial/St.July): H ya piloto, cerrar continuidad de enlaces, luego calle/archivo de Policía y calle/recinto St.July. Dupont/archivista/Isabelle conservan horarios y roles workfield, display y npc. No confundir acceso a documentos con puerta a vivienda.
2. Caso02: Passy John workfield separado de Marcus→case-apartment H→Saint-Denis Mathieu/garage→Bastilla hideout. C18 Passy recinto y calle son base; priorizar Saint-Denis industrial con acceso a garage; no duplicar local o introducir informante nuevo. Bastilla sí tiene cruce cuatro brazos real: transformar en plaza/tejido diferenciado, mantener 4 enlaces.
3. Conspiración/Caso03/Caso07: T1 industrial ya preactivado; tras gate, recinto Túneles de consulta documental y NPC Ingrid (20–05), display neutro; no añadir refugio/actor no existente. Conecta Bastilla/Lucien, Túneles/Ingrid, H, Policía, St.July. E1 ceremonial con Guardiana 20–04, protocolo/estatua, control de autorización y tiempo de audiencia (reglas RPG). Después medir calle Elíseo W/S, no confundir sala de corte con calle. Caso05 futuro ya usa Bastilla/Lucien, H/Dupont y St.July/Isabelle; preservar IDs.
4. Comercios de cuatro rutas principales y habitaciones restantes sólo cuando aportan recorrido/decisión. Reutilizar módulos de paredes, puertas, luces y mobiliario con diferente composición; no producir 16 escenarios idénticos ni convertir todos juntos.

La siguiente decisión corresponde al coordinador tras QA. Congelados T1 `4f9edf91`, E1 `665e7baf`; no tocar arte runtime durante este expediente.
