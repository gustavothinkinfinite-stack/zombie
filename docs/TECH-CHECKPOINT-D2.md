# D2 — recinto Saint-Denis medido

Base integrada C32A cb4701f22a06ef599a82a9a942d6d4236bc0536e. Arte selectivo d699f754125b0b4a3df3680695497239f514a2e2, sin activar prototipos vecinos. Sala 36u/m, clearance11, radio8, John a 300,102, horario existente 22–04; salida central 240,278 ancho44 hacia retorno D1. Workfield139,157; display380,208; objetos sólidos exactos. Nuevo WebP placa y recorte John; fuentes privadas no empaquetadas. Fallback mantiene geometría. No acceso nuevo al garaje, no cambio de acciones, historia o premios. Migración de coordenada antigua sólida a punto libre; mantiene reloj/XP/evidencia.

Pruebas: 30 rutas dirigidas y 11623 muestras independientes con P real, cuatro roles, dibujo exacto, horario y fallo de recurso. Nuevo recorrido navegador: entrada real desde calle D1, posición canónica y distancia conversación, John, workfield/display, retorno, horario ausente, migración, fallback, controles 5x44 en móvil. D1 comprueba espera hasta 22 y usa ancla real D2. Regresiones siguen comprobando provider ausente/fallback en escena desconocida. Suite 67 probes sin quitar ninguno.

CI full/manual únicamente: ampliar presupuesto de 18 a 35 minutos. Run 52052047637 job160945152813 empezó 03:41:42 y a 03:59:42 terminó con `page.reload: net::ERR_CONNECTION_REFUSED` + `The operation was canceled` al límite de 18min, después de los tres stale C31 sin XP y otros recorridos exitosos. Es coherente con cancelación que detiene servidor, no prueba funcional específica. No se cambian condiciones, shards, producción ni pruebas. El agregado obligatorio sharded sigue fail-closed.

Estado: candidato pendiente de Quality y Chromium exactos, sin publicación desde esta rama.
