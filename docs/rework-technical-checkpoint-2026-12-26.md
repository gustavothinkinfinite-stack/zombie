# Checkpoint técnico 26/12 — Portabilidad y rendimiento

## Implementado y comprobado
- Botones de menú principal: Descargar partida JSON; importar con vista previa/confirmación; descargar partida anterior.
- Las importaciones nunca escriben automáticamente. El motor aplica la misma expansión/migración del formato v1 a un objeto temporal, con el guardado inhibido. Luego archiva las dos entradas previas, verifica la copia y sólo escribe el principal si ambas entradas coinciden con el snapshot. La copia secundaria permanece intocada; los fallos de cuota preservan el progreso previo y se informan. Tras importación válida se recarga al menú y se carga explícitamente mediante Continuar.
- No nube/red; no elimina guardados; misma clave y versión. Archivo previo descargable, no histórico ilimitado. Los archivos malformados, HTML, claves de contaminación de prototipo, límites de tamaño/profundidad y datos incompletos se rechazan.
- **QA commit 1cb7f49**: suite completa 49/49, sintaxis/cache SHA correctas [Calidad](https://github.com/gustavothinkinfinite-stack/zombie/actions/runs/51949956204); [Chromium real local](https://github.com/gustavothinkinfinite-stack/zombie/actions/runs/51949956256) 21 escenarios, incluido rechazo de importación sin pérdida, aceptación con respaldo anterior conservado, descarga y continuar. [Artefacto diagnóstico](https://github.com/gustavothinkinfinite-stack/zombie/actions/runs/51949956256/artifacts/17912397584). No se ejecutó en público: PR #1 borrador con base develop/paris-rework.
- Playwright fijado a Ubuntu 24.04 en flujos Chromium local y futuro de producción porque ubuntu-latest pasó a 26.04; la primera ejecución falló al instalar Chromium, la segunda instaló y pasó.
- Se detectó y corrige que el bucle simulaba persecuciones, encuentros y dibujado tras salir al menú, porque sólo el reloj estaba condicionado a vista de juego. El nuevo guard de frame pausa toda simulación y render si menú/tab oculta, limpia input al salir/ocultar, y reanuda sin delta acumulado. Prueba VM nueva frame-pause. Verificar CI después de integrar.

## Próximos hitos
- El proyecto es de meses; 30/12 es primer avance, no final forzado. Integrar vertical slice con equipo artístico y RPG, preservando las mismas coordenadas y contratos, y verificar su navegación/fidelidad/compatibilidad.
- Queda ampliar perfiles de rendimiento real por viewport/dispositivo y soportar guardado persistente en distintas pestañas con controles explícitos. La importación actual advierte cerrar otras pestañas y verifica snapshot; no garantiza exclusión entre pestañas que usen versión antigua.
- Resolver conflictos de `vtm-game.js` por función (save/setup/frame vs traitsHunt y reglas), revisar hash de index tras combinar. Ejecutar Quality y Chromium sobre la **integración**, no sólo cada rama.

