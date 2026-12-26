# Checkpoint 17 · ciudad viva en seis noches
## Problemas observados
La memoria civil abría una sola comprobación de Mascarada en toda la partida, aunque después aparecieran referencias sobrenaturales independientes. Escuchar testigos modificaba confianza y el flag de declaración, pero no incidía en decisiones posteriores. El tope de 96 avisos podía borrar avisos que aún no habían sido procesados. Cualquier contacto cordial de cualquier distrito habilitaba el servicio local.
## Cambios deliberados
- Cada pareja nueva de referencias potencialmente sobrenaturales, observadas e independientes, **procesadas** por el paso de la noche, puede abrir una nueva comprobación preliminar. Cada fuente tiene marca duradera y se asocia a un expediente; no se condena por barra de sospecha ni se vuelve a utilizar una referencia ya computada. El marcador único de partidas anteriores no permite asociar fuentes que no quedaron identificadas: sus avisos procesados se marcan como históricos para no generar consecuencias retroactivas.
- Avisos pendientes y referencias sobrenaturales todavía sin valorar se conservan; se acota sólo el historial procesado. Una recarga ni el HUD no duplican causas.
- Un testigo reciente, del distrito real, puede aportar relato si se supera su conversación. Se prioriza el que pertenece a una causa abierta y aún no fue escuchado. Sólo si su fuente coincide con ese expediente específico y su confianza es positiva, la defensa por testimonio recibe +1 de respaldo. El relato no reduce el grado de prueba, no identifica culpable, no elimina denuncias, no borra la Mascarada y no asegura archivo: siguen importando tirada y umbral. La interfaz de la Corte muestra apoyo real y resultado.
- La interacción local respeta barrio y combate al ejecutar el callback; contactos comerciales cordiales habilitan ayuda sólo en su distrito, se mantienen redes de facción que ya podían ofrecer colaboración. Se conservan los costes, la caza, restricciones de dominio y las sanciones previas.
## Flujo de QA reproducible
`node tests/city-six-nights.test.js` aprobado con **todos los módulos reales cargados conjuntamente** en VM Node, guardado principal/respaldo v1, reloj y seis noches: 
1. Dos manifestaciones potenciales en distintos distritos, deuda con Ingrid, primera presentación, ayuda comercial.
2. Procesado y causa preliminar única; escuchar testigo de Bastilla da respaldo sólo a su causa (archivo con 2 éxitos +1 respaldo, caso ajeno con 2 éxitos queda amonestado); permiso temporal, favor diferido cobrado una vez.
3. Caza con permiso sin expediente de dominio adicional, dos referencias nuevas.
4. Segunda causa por fuentes nuevas, sin usar testimonio viejo; otro testigo local.
5. Deuda vencida penalizada, compensación sin restaurar reputación, causa segunda resuelta.
6. Permiso vencido, efectos de ciudad/actividad nocturna y favores persistidos; recarga sin repetir eventos o expedientes.
Casos extra: marcador de versión vieja no genera nuevos cargos retroactivos; luego puede abrir causa por referencias nuevas. 100 avisos pendientes de una noche no se pierden antes del procesamiento. La suite previa de memoria civil conserva 9 escenarios funcionales aprobados; mock de addCase ahora devuelve el expediente igual al contrato real, chequeo de archivos index/main/worldUI queda para CI. Sintaxis completa. Sin alterar gráficos, main ni ramas candidatas.
