# Orden de taller — Arte de locaciones y juego
Corte de referencia C57A main 6d06ec420b14d2a49ce08d63c487da12b76b633e, 30/12/2026. Observación de Gustavo: todavía hay gráficos sin terminar, por ejemplo Taller de reparaciones. Directiva: terminar TODO el gráfico de locaciones antes de invertir en el gran pulido de interacciones, quests y disciplinas. Este documento es una orden de trabajo interna; no constituye declaración de obra terminada.
 
## Inventario estático inicial, pendiente corroboración real en Chromium
- Atlas: módulo `vtm-noir-city-map.js`, 1 imagen registrada. Los ocho barrios tienen mapas registrados en `vtm-noir-backplate.js` y layouts propios; verificar estado de carga, topología, tránsito, puertas, escala y vehículos/peatones. Saint-Denis comparte algunos sprites de vehículos de Bastilla/Policía, Elíseo los de Passy y Saint-July los de Bastilla; valorar identidad versus reutilización deliberada natural.
- Sedes principales: 8/8 claves `venue:*` registradas en `vtm-noir-interiors.js`. Que una referencia exista no demuestra carga, escala, circulación ni calidad.
- Residencias: 7 clanes × salón/despacho/habitación = 21 mapas registrados. Salones y Toreador despacho/habitación todavía incluyen rectificación de imágenes originales; valorar deformación, entradas y encuadre de NPC. No confundir con layouts directos recientes.
- Caso Elizabeth: apartamento, garaje y refugio = 3 mapas registrados rectificados; no alterar requisitos, pruebas ni culpabilidad de campaña.
- Comercios: 16, exclusivamente los siguientes. Hoy hay 7 mapas pintados registrados y 9 sin mapa propio. 6 encargados poseen cutout explícito y 10 no. La falta de cutout no demuestra que la escena sea inservible: el renderer articulado sigue como respaldo. Auditar retratos y personajes caminantes por separado. 
- La imagen estática registrada no garantiza que la rutina de render la use. En `vtm-shops.js`, para un comercio sin layout específico, `draw()` invoca `base` de muebles genéricos por tipo, y `vtm-physics.js` reutiliza los tres obstáculos de sidevenue. En particular, Saint-Denis Taller de reparaciones `saintdenis-reparaciones`, Hugo Perrin, no tiene layout, backplate ni cutout individual. Hay que reemplazar el placeholder, no solo cambiar el nombre.
 
| ID | Local | Encargado | Mapa específico registrado | Cutout específico registrado |
|---|---|---|---|---|
| passy-anticuario | Anticuario de Passy | Margot Bellier | Sí | No |
| passy-conserjeria | Conserjería nocturna | Émile Laurent | Sí | Sí |
| stjuly-floristeria | Floristería de madrugada | Camille Rivière | Sí | Sí |
| stjuly-cafe | Café des Lanternes | Nadia Morel | Sí | Sí |
| elysee-galeria | Galería Saint-Honoré | Anaïs Fournier | No | No |
| elysee-notaria | Estudio de documentos | Benoît Lemaire | No | No |
| hemeroteca-libreria | Librería de la Rue des Archives | Juliette Bernard | Sí | Sí |
| hemeroteca-encuadernacion | Taller de encuadernación | Paul Dufour | Sí | Sí |
| bastilla-bar | Le Verre Fêlé | Sofiane Petit | No | No |
| bastilla-estudio | Estudio de música | Zoé Martin | No | No |
| saintdenis-lavanderia | Lavandería Saint-Denis | Malik Benali | Sí | Sí |
| saintdenis-reparaciones | Taller de reparaciones | Hugo Perrin | No | No |
| policia-cafeteria | Cafetería del turno de noche | Claire Dubois | No | No |
| policia-copisteria | Copistería de expedientes | Thierry Caron | No | No |
| tuneles-almacen | Almacén subterráneo | Mireille Roche | No | No |
| tuneles-electronica | Reparación de aparatos usados | Rémi Garnier | No | No |
 
## Fase A: cierre integral del arte
1. Audit real del corte exacto: crear save sintético por escena a través de Continuar, capturar canvas real para 57 locaciones (1 atlas+8 barrios+8 sedes+16 comercios+21 estancias+3 caso), detectar mapa cargado/activo versus fallback, NPC/cutout que realmente dibuja y errores. Un screenshot no equivale a ruta E2E; complementar con pruebas de entrada y salida.
2. Prototipo **Taller de reparaciones**, con mapa original 960×600, arte diferente del estudio de música, lavandería o electrónica; mecanizado, herramientas, despiece motor, iluminación nocturna, proporción y puerta visible. Mapa planimétrico alineado a límites de muebles, ambos recursos con identidad y licencias originales. Cutout de Hugo Perrin y anclaje de pies, si el arte queda aprobado. No mover el portal de calle ni cambiar texto, relaciones, costes o guardado.
3. Nueve comercios sin mapa: Taller primero, luego locales restantes en lotes pequeños. Un espacio único por función, no duplicar esquemas por color. Incluir NPC/encargado y los retratos que corresponden; nunca recolorear para ocultar placeholder repetido.
4. Inspeccionar 8 barrios, 8 sedes, 21 residencial, 3 caso y atlas con capturas, buscar fallos aunque ya tengan mapa. Revisar civiles, PNJ de interacciones, animal/fauna, vehículos y sombras; sprites de puertas/actores y poses coherentes, sin congelar NPC caminante. Etiquetar resultado por escena: pendiente, arte candidato, pruebas y revisión, visual aprobado.
5. Gate individual y de conjunto: captura antes/después en desktop, móvil vertical/horizontal; sin elementos hundidos, flotantes, estirados, iconos que impidan leer; escala 36u/m en interior espacial, lógica base 480×300, puerta física ±11u de centro libre; acceso desde calle y retorno exacto salvo migración documentada; rutas BFS/A* transitables hasta cada ancla/objeto y salida por UI; puntos de interacción colocalizados con PNJ/objetos, sin atravesar muebles; fallback explícito para recurso 404 y migración de save legado sin tiempo ni coste. QA completa Node/Chromium, recursos integridad/caché y demo exacta. Revisión estética con captura real, no números de tests como sustituto de arte. Ninguna promoción sin gate raíz. No tocar partidas reales.
6. Cierre gráfico: inventario con las 57 escenas revisadas y pendientes resueltos o explícitamente clasificados por limitación de alcance; no declarar terminado mientras los comercios tengan fallback intencional como presentación normal, o haya roturas/placeholder conocidos. Diferenciar backup fallback útil de arte final.
 
## Fase B: pulido profundo posterior al cierre visual
Inventario exhaustivo con escena, capítulo/quest, NPC, disciplina, rango, requisito real, contacto/consentimiento in-game, costo, duración, objetivo/alcance, resultado, fallo, estado y consecuencia; indicar "no probado" hasta prueba reproducible. Conservar condición Ghoul/Vástago, Mascarada, Sangre/Bestia, facciones, canon y secretos. Revisar todos los poderes y la progresión, no inventar capacidades.
- Quest/expedientes: rutas de obtención de pistas físicas, estados de encargo, conversación, investigación, entrega y recompensas una única vez; voces coherentes, pistas alternativas, consecuencias al fallar; no inventar culpabilidad.
- Interacciones: toda acción con interlocutor presente, alcance/horario/permiso/estado físico coherentes, no diálogos remotos ni cambio de personaje por callback stale; puertos, accesos, rechazos legibles, rutas accesibles PC/móvil.
- Disciplinas: tabla por clan/poder/rango, coste Vitae/Voluntad/tiempo, contexto, objetivo, inmunidad/limitaciones, éxito/fallo, efecto persistente, Mascarada; usar sólo fuentes ya verificadas del proyecto, no copiar manuales. Rechazos inválidos sin gasto, roll, XP, tiempo ni save.
- Guardar/cargar: save v1, import/export/rescate, continuidad tras recarga y tiempo nocturno, recursos y consecuencias coherentes; protección de guardado anterior, no recompensas duplicadas. Probar regresiones de partidas nuevas, avanzadas y legadas sin datos reales.
- Matriz: para cada acción (validez/ausencia/repetición, input válido, falta de requisito, contexto stale, restricciones, éxito/fallo, amanecer si corresponde) registrar expected/observed, captura o test exacto, evidencia, defecto reproducible y estado. Calidad automatizada, Chromium con controles reales y smoke producción antes del cierre. Revisar escalas, diálogo y narrativa en mesa y no afirmar AAA o campaña completa por un primer hito.
 
**Prioridad:** no expandir mecánicas por sistema mientras queden locaciones gráficas sin completar. Los cambios de mecánica ya en validación son independientes y no se confunden con cierre de arte.