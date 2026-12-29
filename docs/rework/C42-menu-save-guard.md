# C42 — El menú no puede sobrescribir otra partida activa

## Incidencia
El guardado local tiene un principal y un respaldo válidos. Una pestaña que
regresaba al menú conservaba la partida anterior en memoria, por lo que el
evento de pérdida de foco o de documento oculto podía escribir esa partida de
nuevo, incluso después de que otra pestaña hubiera guardado progreso nuevo.

## Cambio acotado
El botón Menú continúa verificando la escritura y la recuperación del
guardado antes de abandonar la partida. Únicamente cuando ambas verificaciones
pasan, detiene el movimiento y libera la partida en memoria antes de mostrar
la bienvenida. Si falla la escritura o la lectura, conserva la partida activa
y no navega. Continuar sigue leyendo y migrando el último guardado mediante
el mecanismo existente. No se cambia el formato, el almacenamiento,
la copia de respaldo ni ningún contenido de campaña.

## Pruebas
- Casos Node con los manejadores reales del menú, blur y visibilitychange:
  escritura fallida, verificación fallida, salida correcta y conservación
  byte por byte del guardado principal y su respaldo tras la escritura externa.
- Sonda Chromium con dos pestañas del mismo contexto y origen: A carga una
  partida de prueba y vuelve al menú; B carga la misma partida y elige
  descansar una noche mediante la interfaz real (noche 4 → 5). Tras volver
  ambos al menú, las acciones de foco y documento oculto de A no pueden
  producir escrituras ni alterar el principal o respaldo. Continuar en A
  recupera noche 5 y su registro de descanso.
- La comprobación de documento oculto se fuerza de manera determinista
  dentro del navegador en caso de que Chromium headless mantenga las pestañas
  visibles, además de probar cambios de pestaña reales.

Alcance: menú inactivo. No se introduce resolución de conflictos entre
dos partidas activas simultáneamente.
