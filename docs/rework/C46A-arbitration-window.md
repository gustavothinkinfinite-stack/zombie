# C46A · Arbitrajes dentro del horario de la corte

Las peticiones y defensas de la corte ya verifican atención de la Guardiana. El arbitraje político permitía resolver disputas sin comprobar su presencia, incluso a las 04:00 (fin del horario), durante combate o incapacitado; la interfaz también tiraba antes de verificar la validez del arbitraje. 

La disponibilidad del arbitraje se consulta antes de tirar y compartir su resultado. Requiere Vástago reconocido en el Elíseo, capaz de comparecer, con los 22 minutos de atención ya establecidos disponibles íntegramente. El límite exacto de cierre sigue la semántica de otras audiencias: termina a las 04:00, no después. Los botones explican el motivo del bloqueo, guardan partida/noche/minuto y revalidan antes de resolver. Las disputas pueden consultarse sin actuar. Sin cambios a reputación, prueba, dificultad, precio, Vitae, referencias, juicios, peticiones, formato de guardado o canon.

QA RED/GREEN Node de Court y Court UI: cierre, minuto límite, invalidación de callback, incapacidad, resultado válido, fallo/reintento, reserva y otras vías. El helper Chromium del probe de corte existente prueba horarios 04:00 y 03:39, 03:38 válido, acción real que avanza 12 min para invalidar callback, resultado/recarga, fallo y reintento otro día, acceso Ghoul bloqueado. No se añade ni elimina ningún probe del contrato.
