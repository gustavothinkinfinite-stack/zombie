# C54A · Cumplir obligaciones rituales Tremere

Base exacta: a3de52c7af0dc41de579a64aab08ea80e2dadb53.

El sistema ya registra «El uso de Taumaturgia requiere un informe ante la jerarquía de la Casa» (una obligación por noche, máximo seis). Sin embargo, el contador sólo aumentaba y podía consultarse; en el menú de la Sangre y la Bestia no había una vía de cumplimiento y Marcus von Württemberg no recibía informes rituales. Guardar y pasar noches conservaba el contador, hasta saturarlo.

Se incorpora exclusivamente el cumplimiento de una obligación existente: un Vástago Tremere que completó el Abrazo, está en condiciones de actuar y se acerca físicamente a su Domitor en el salón, puede presentar un informe por noche. Diez minutos de conversación, debe terminar antes del alba (05:49 sí, 05:50 no: no disparar el coste normal de despertar al entregar un informe), sin gasto de Vitae/Voluntad, tirada, PX, favores, deudas, confianza, exposición, Humanidad ni apertura de trama. El informe del encargo principal permanece separado.

El plan de lectura y la resolución comparten la comprobación; el menú captura personaje, noche, minuto, escena, recinto, distrito, posición y contador inicial. La opción anterior, el segundo informe de una noche, la ausencia de obligaciones, otro clan/Ghoul, incapacidad, combate o interlocutor fuera de alcance no cambian la partida. Se conserva el contador y su clave en el guardado existente, sin nueva estructura ni migración forzada. La consulta Sangre y Bestia indica las obligaciones y dónde cumplirlas.

RED: test del flujo real Taumaturgia→ritual→Sangre y Bestia y conversación de Marcus falla en la falta de orientación/acción en código anterior; el reproductor independiente verificó que seis obligaciones permanecían sin opciones de cumplimiento. GREEN: cinco grupos por entradas reales UI, `speak` y `advanceClock` exactos extraídos, restauración de guardado y comprobaciones de que no se modifican otras reservas/relaciones/historia de campaña. Ciudad y callbacks de otros menus son stubs únicamente en este test Node.

Extensión de Chromium de disciplinas: activación real, interacción con Marcus en el salón, tiempo/precio y persistencia, informe principal independiente, saturación por noche y día siguiente, 05:49/05:50/05:51/medianoche, movimiento real y callback obsoleto, ausencia de obligación, otros clanes/Ghoul. Los 102 probes existentes quedan conservados.
