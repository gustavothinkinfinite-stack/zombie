# C42A · Caza y límite del amanecer

La caza de esta crónica transcurre en una noche que termina a las 06:00.
Antes de elegir, el juego calcula los minutos completos del enfoque (15, 25
o 35) más los cinco minutos de tensión sostenida, si corresponde. Si se
excede el límite, el enfoque aparece deshabilitado y explica la razón. Si
ninguno entra, se bloquea la acción. Acabar exactamente al amanecer sigue
siendo válido, como en las consultas políticas y de archivos.

La consulta es pura; la duración se comparte entre el motor, la vista
previa y las etiquetas. Se revalida antes de cualquier tirada de hambre,
gasto de Voluntad de enfoque o compromiso bajo Frenesí. El motor de
resolución también rechaza directamente un enfoque fuera de tiempo antes
de inicializar o alterar el estado. Se conserva el reloj nocturno y la
transición normal a la noche siguiente: una acción válida que termina a
las 06:00 se registra en la noche que empezó, y el despertar consume su
Vitae habitual una sola vez. No se cambian las reglas de moral, dominio,
restricciones de clan, exposición o testigos. El acceso de ghoul permanece
inalterado. Se mantiene también C42: el menú inactivo no guarda una copia
obsoleta de la partida.

## Verificación
* Regresión Node ejecutada por Quality: límites exactos con/sin presión,
  consulta congelada, madrugada y medianoche, opciones deshabilitadas,
  callback atrasado, bloqueo antes de tirada, Frenesí, Voluntad, moral,
  rechazo directo del motor sin inicialización y duraciones.
* Sonda Chromium: inicia partidas QA aisladas con posición válida de
  observación, hora y tensión conocidas. Las decisiones se ejecutan
  por la interfaz real; la aleatoriedad de dados se controla para
  reproducibilidad. Coteja sangre, Voluntad, registro, noche/minutos,
  rechazo sin cambio de principal ni respaldo y sin tirada, persistencia
  tras recarga y gasto nocturno no duplicado. Casos al límite en zona
  tranquila y con tensión, desenlace dentro de la noche, todos bloqueados,
  Frenesí y ausencia de caza para ghoul.

No añade contenido de caza ni instrucciones del mundo real; sólo
corrige coherencia temporal en las reglas de ficción existentes.
