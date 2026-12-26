# Checkpoint 13 · investigación inmersiva en el expediente Elizabeth Parker
## Hallazgos
Los actores del apartamento/garaje ya estaban definidos y conversaban, pero salvo el vigilante su éxito apenas se registraba. Además, teléfonos y objetos daban como certeza observaciones no contrastadas (la agenda decía que ya había prueba aun tras fallo; el coche citaba a Mathieu aun sin haberlo entrevistado). Si una persona y un objeto quedaban al alcance, la persona interceptaba siempre la interacción.

## Escenas reales, con la misma prueba
- Madeleine: testimonio existente sobre visitas insistentes. Al hablar con ella exitosamente, podés comparar su declaración con notas del escritorio o teléfono mediante Percepción + Empatía dif.6. No es evidencia adicional ni identificación del asesino.
- Claire Renaud: su conversación en el apartamento habilita el contraste formal del informe en archivo policial, Inteligencia + Leyes dif.7. Mantiene la prueba original `police`.
- Vasseur: una conversación exitosa en el garaje habilita comparar su declaración con los registros o vehículo, Manipulación + Subterfugio dif.7. Se exige referencia previa al garaje, no se interpreta conversación como confesión.
- Auspex 3, El Toque del Espíritu: alternativa sobre objeto y cotejo real en escritorio/teléfono/vehículo/registro, Percepción + Ocultismo dif.6/7, coste 1 Vitae. No lee la identidad del asesino ni prueba poderes de terceros. Misma prueba del apartamento/garaje, tiempo 20 min, mismo intento de fuente por noche. El fracaso cuesta recurso y activa riesgo ya existente.
- Presencia 1: permite conversar con Madeleine, Vasseur o el vigilante mediante Carisma + Etiqueta y 1 Vitae; no cambia recuerdos ni impone confesión. Comparte intento con entrevista ordinaria. Sólo el resultado real de la conversación habilita el contraste correspondiente.
- El jugador sin Disciplina mantiene ruta convencional; la evidencia y XP de cada fuente se registran una sola vez, incluso después de reload, y el método real queda en campo opcional sin inferirlo en partidas viejas.
- El objeto muestra texto distinto según datos corroborados. La salida de servicio no implica ningún relato no verificado; el teléfono sin cotejar no afirma información. Si objeto y persona coinciden en el alcance, se presenta la elección explícita de hablar o examinar.
- Se conservan escenas, actores, contenido de prueba y decisiones posteriores existentes. No se modifica dibujo ni movimiento, ni se añade un culpable/secretos.

QA: `node tests/interior-investigation-routes.test.js` aprobado con archivos reales Node VM, incluyendo callback UI, elección y costo, diálogo no confiere evidencia automática, intento fallido→reload→otra noche→prueba, Claire/archivo, Vasseur/garaje con prerequisito, XP no duplicado, teléfono/escritorio antes de prueba y elección entre persona/objeto. Sintaxis de los tres archivos completa verificada. CI/browser tras integración. No tocar main/candidato.
