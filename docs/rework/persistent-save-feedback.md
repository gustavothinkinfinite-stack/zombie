# Aviso persistente de progreso no guardado

Base de auditoría: 68ecd777f01c6503095a0862a61d7a138ec67889 (P6).

## RED reproducible
`restUntilTomorrow` ejecuta `save()` y enseguida muestra su aviso narrativo.
Con almacenamiento que rechaza la escritura, la noche avanza de 4 a 5 en
memoria y tanto el guardado principal como su respaldo se conservan en
disco, pero el aviso de error se sustituye por «Comienza una nueva noche».
El jugador puede cerrar el navegador creyendo que su progreso se guardó.
La prueba ejecuta los manejadores y el módulo VTM_SAVE reales con
almacenamiento sintético. No representa pérdida de datos de un jugador real.

## Corrección acotada
Se conserva cada mensaje narrativo y toda la lógica previa de guardado.
Un aviso separado, de alto contraste y persistente, indica que los cambios
no están guardados. El aviso de conflicto mantiene la distinción entre
otra versión y almacenamiento denegado, sin repetir el anuncio accesible
en cada autoguardado fallido. El aviso no expira junto con el toast de la
historia; desaparece sólo tras un guardado confirmado. En móvil es sticky,
también al descansar desde un botón situado debajo del mapa. El aviso
no cambia el layout cuando no existe problema. No añade claves, modifica
el formato, altera las reglas de guardado ni descarta progreso.

## Evidencia
- RED/GREEN local con descanso real y escrituras denegadas: estado principal
  igual al anterior; versión en memoria adelanta una noche; feedback narrativo
  permanece; el aviso sigue visible y el guardado posterior verificado lo borra.
- Conflicto entre pestañas mantiene ambas copias. Cancelación/rechazo de
  partida nueva y preflight no borran aviso; importación legítima archiva
  las copias previas y sólo se limpia al guardado verificado posterior;
  recuperación real desde respaldo válido mantiene copia.
- Se conserva la sonda Chromium #99 y se añade su tramo de fallo de cuota
  real, recuperación del guardado, persistencia del aviso después de varios
  segundos y visibilidad dentro del viewport en PC y móvil 390×844.
  Chromium local no disponible: ejecución de la ampliación pendiente de CI.
