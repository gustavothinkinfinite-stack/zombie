# RPG checkpoint 21 · Los testigos de Saint-Denis

El encargo preexistente de Lucien «Testigos sin intimidación» antes consistía en una tirada y entregar un informe. Se amplió sin sustituir datos del mundo ni introducir culpables, identidades o hechos de la trama central. Es un arco opcional que puede jugarse de modo distinto con diversos personajes, no una tarea repetible para ganar recursos.

1. Bastilla: negociar con Lucien permite aceptar la misión existente.
2. Saint-Denis: diálogo contextual con cuatro vías compartiendo el mismo intento por noche. Empatía normal (14 min); Presencia 1, Auspex 1 o Animalismo 1 (1 Vitae, 20 minutos, atributos y habilidades distintos). Las facultades ayudan a abrir conversación o contrastar detalles; las pruebas proceden de vecinos, sin fabricar culpables. El fracaso consume el intento, coste y exposición original; añade reacción vecinal y +1 tensión ficticia. Se reintenta otra noche.
3. Bastilla: informe con el mismo sistema de favor (uno) o saldar deuda real con Lucien, según elección, con efectos sociales originales. No se cobra y compensa a la vez.
4. Desde la próxima noche, epílogo visible en libro político, diario y en Saint-Denis: escuchar a vecinos (25 min), asumir servicio local (20 min, 1 Voluntad), o cerrar sin nueva obligación. Éxito añade +1 confianza y reduce 2 tensión local una sola vez, nunca otorga un segundo favor, PX, dinero o elimina causas. Fallo permite volver otra noche; cierre voluntario sin penalización. El barrio recuerda el epílogo conciliatorio.
5. Los encargos activos/completados del formato previo conservan su recorrido original; no se convierten retroactivamente en nuevos deberes ni recompensas. Se mantiene la historia principal intacta.

Prueba `node tests/lucien-witness-arc.test.js`: VM Node de seis módulos reales, tres clanes. Brujah fracasa en vía Presencia, reintenta ordinaria, salda deuda, fracaso y recuperación de epílogo con recargas; Toreador Auspex cobra un único favor y cierra; Nosferatu Animalismo completa seguimiento. Verifica costes, intento compartido, recompensa sin duplicación, persistencia, reacción y legado. Pendiente integración/recorrido UI del candidato técnico. 
