# Checkpoint 20 · Consecuencias de ciudad a medio plazo

Adaptación RPG original sobre los sistemas existentes. No crea identidades de cazadores, nuevas facciones, ni hechos centrales de campaña. La tensión se distingue del calor policial, la posible violación de la Mascarada, los permisos y las decisiones de Corte. No altera guardados previos: un guardado sin registros nuevos arranca tranquilo, sin reprocesar cacerías antiguas.

## Cambios jugables
- Cada ubicación urbana, incluyendo París general, tiene una tensión persistente de 0–8. Caza prudente/habitual correcta no suma por sí misma; caza imprudente correcta +2; fallo +2 o +3 imprudente; causa de dominio registrada +1. El mismo evento no suma dos veces. Un aviso restringido del Caso 03 añade dos a París general; custodia no.
- La advertencia se registra al llegar a 2; sólo en una noche posterior y con 4+ pasa a tensión sostenida, que vuelve visible el malestar y la vigilancia sin confirmar. No genera combate obligatorio ni una sentencia. Deja disponible el sistema ya existente de observación y seguimiento; ser advertido al observar añade un punto. No identifica al observador.
- En tensión sostenida el lugar añade 5 minutos por intento de caza, anticipados tanto en advertencias como en cada botón. No cambia restricciones del Ventrue, permisos vigentes, probabilidad o reserva máxima. Cada noche tranquila posterior a la primera de respiro reduce un punto. El coste es RPG/abstracto.
- En Menú Acciones > Mascarada y vigilancia policial aparece el estado por lugar y las alternativas locales. También en conversación con los vínculos políticos presentes. Una única intervención por noche y lugar: responsabilidad local (30 minutos/1 Voluntad); audiencia ante vínculo presente y confianza >=1 (25 minutos, dificultad6); Auspex 1 (20 min/1 Vitae, percepción empática para mediar); Presencia 1 (20 min/1 Vitae, responsabilidad social). El fallo conserva coste; el éxito reduce 2–3 puntos, jamás borra evidencias ni expedientes, nunca da PX/favores o identidad.
- Guardados v1, rutas previas y costes originales conservados. Estado visual puro `CIV.repressionStatus(g,d)` para arte: quiet/warning/pressure, texto, puntos, extraMinutes. Sin inicialización ni acceso a datos secretos.
- Deliberadamente sin nuevos procedimientos realistas, ni ataques automáticos, ni ventajas por manipular testigos.

## Validación
`node tests/repression-arcs.test.js`: VM Node de nueve módulos reales y guardado v1, tres clanes/arcos multi-noches. Brujah prudente vs imprudente, Nosferatu sin licencia preserva expediente y afronta fallo/recuperación, Toreador usa Auspex y alerta política diferenciada. Verifica coste, caducidad, idempotencia, etapa previa, no doble acción, no borrar causas y recarga. Se mantiene pendiente la verificación del recorrido UI real sobre candidato integrado con artes y técnico.

