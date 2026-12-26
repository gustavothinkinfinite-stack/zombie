# Checkpoint RPG 35 — dos correcciones de bloqueo espacial y Salud cero

Lote aislado posterior a C33; C34 sólo documentación. No modifica reglas de tiempo, exposición o recompensas P2/P4/P5, ni geometría, movimiento, coordenadas, arte, main ni despliegue.

## Corrección 1: la diligencia John en Passy
- El capítulo sitúa la diligencia en Passy; el John de Saint-Denis conserva su propia escena. No se identifica al Regente de Passy con John. El punto de investigación del interior representa la cita del expediente, no el PNJ habitual.
- Aceptar encargo en Passy requiere estar dentro y al alcance de la zona de trabajo. El expediente permanece legible en calles, refugio o mapa; razón visible en la entrada deshabilitada.
- John sólo puede contrastarse en Passy interior, ancla semántica `N.nearby(...).role==="workfield"`, horario **22–04**, existente en VTM_ARCS. Si está ausente, mensaje de próxima noche y hora, sin horas inventadas ni teleport. Puede buscar otra fuente sin necesidad de John. No se añade un nuevo mecanismo de espera ni se modifica el existente.
- Se revalida al confirmar la acción y en `E.attempt`; no hay tiradas, tiempo, evidencia ni PX por botón bloqueado o callback obsoleto. El fallo real conserva tiempo/coste e intento de una noche; éxito siguiente noche aporta 1 PX una sola vez.
- Si proveedor de anclas no existe, el módulo mantiene la compatibilidad de su uso independiente; el juego normal siempre carga VTM_NPCS y el guardado v1 normaliza posición. No cambia formato ni invalida evidencia anterior.
- La corrección no altera el resto de encuentros del mapa. La auditoría de accesibilidad física general de todas las fuentes Caso03 y otros actores queda pendiente de rediseño de anclas, tras el piloto.

## Corrección 2: incapacitación
- Con Salud 0, no se pueden completar encargo del Domitor, fuente inicial de Dupont, confrontación con Dupont, escena ambiental, investigación personal/local, ni pruebas y resoluciones de Elizabeth o Caso03. El intento se corta antes de tirada/consumo de ventajas, con explicación.
- Primeras ayudas de Medicina, tratamiento, convalecencia, descanso, movimiento, salida de interiores, inventario y lectura de expediente **no se bloquean**. La lógica de daño/combate no cambia. Una acción médica puede seguir siendo posible según su contexto. Caza ya se negaba en UI; ahora el motor bajo nivel niega también Salud 0.
- El expediente conserva todas las pruebas, intentos realizados, XP, relaciones y resultados de guardados anteriores. Consultarlo con Salud 0 no añade pruebas/PX ni tiradas. Se pueden retomar fuentes pendientes al recuperarse; no se crean bloqueos permanentes.

## QA ejecutada
`tests/rpg-availability-recovery.test.js`: Node split en dos procesos por límite de comando, 10 módulos completos según tramo y handlers exactos extraídos de vtm-game. Posición de zona encontrada por N.nearby, nunca fijada a coordenadas de piloto. Calle→entrada denegada→workfield, John ausente 20:25→presente 22:00, NPC distinto denegado, abandonar ancla antes de confirmar no consume nada, fallo→recarga→noche siguiente éxito único. Salud0 lectura ELI/HCASE, ST fuente/escena, M habilidad, encargo real sin tirada, salida de interior real (5 min), descanso real Ghoul 0→1 al día siguiente, caso03 reanudado, Vástago convalecencia 0→1 por 1 Vitae y guardado v1. Ambos tramos PASS.
`tests/editorial-dialogue-invariants.test.js` vuelve a pasar con módulos completos + speak exacto. Sintaxis de los cinco archivos. Pendientes CI y Chromium, integración C12+ explícita.
