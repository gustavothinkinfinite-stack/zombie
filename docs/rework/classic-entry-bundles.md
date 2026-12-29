# Entrada agrupada de scripts clásicos

Base técnica: 1f20f21c70611a60799c3d4aa5c96ee90c4ff4b0.
No se modifican reglas, fuentes JavaScript originales, arte ni partidas.

En validación pública, los 121 hashes pasaron, incluso tras separar la
verificación del navegador y dejar enfriar el tráfico. Chromium recibió
HTTP 429 en distintos módulos JS al abrir la portada. Es consistente con
una ráfaga/limitación de solicitudes, sin afirmar un umbral concreto del
proveedor. La página anterior tenía 76 scripts clásicos y 9 hojas CSS.

La entrada nueva conserva ocho scripts clásicos bloqueantes en el mismo
orden: cinco paquetes contiguos estáticos, dos módulos opcionales directos
(vtm-urban-layout.js y vtm-noir-roll.js, mantienen los fallbacks reales)
y el motor vtm-game.js directo al final. Las nueve hojas CSS no cambian. Son 17 solicitudes JS/CSS
iniciales en vez de 85 (-80%), no hay cargador asíncrono, eval, import
dinámico, minificación, cambios a CSP ni ráfaga de fuentes de respaldo.
Las fuentes originales son las mismas 76 y siguen versionadas en GitHub.

## Contrato de construcción
- entry-bundles.json declara el orden de cada fuente y del motor.
- node tools/refresh-cache.cjs --write reconstruye primero los paquetes
  deterministas a partir de las fuentes y renueva después sus URLs SHA-256.
- --check falla si falta un paquete, hay bytes obsoletos, el manifiesto
  no coincide con los scripts reales del HTML o la caché no corresponde.
- Los paquetes incluyen cada fuente sin modificar sus bytes y con su
  SHA-256 completo en el encabezado de bloque.
- El contrato AST de Quality comprueba que las fuentes agrupadas sólo
  contengan directivas, asignaciones a window o IIFE a nivel superior.
  No admite declaraciones globales que cambiarían de alcance, currentScript,
  document.write, arguments, eval ni import dinámico. Usa el parser que
  acompaña al Node de Quality sin añadir dependencias de ejecución. Falla
  si el auditor no está disponible; no omite este control.
- Cada fuente se ejecuta en función propia con su directiva y this=window.
  Un fallo síncrono se reporta al canal global de error (reportError o
  excepción diferida compatible) y no impide ejecutar la siguiente fuente
  independiente, como ocurría con scripts separados. No convierte la
  excepción en aprobación: el smoke prueba que Chromium emite pageerror
  y continúa detectando cualquier error real del juego.
- Las pruebas antiguas de orden consultan la secuencia declarada, validada
  contra los scripts reales cargados y sus bytes; no se agregan etiquetas
  ficticias para hacer aprobar las comprobaciones.

## Evidencia y límites
VM aislada ejecuta módulos originales y paquetes reales: los mismos 74
exports de ventana antes del motor; los mismos registros DOMContentLoaded
y visibilitychange; misma recuperación de partida V1, exportación portátil
y callbacks verdaderos de respaldo visual al fallar Image. Pruebas RED/GREEN
de fuente editada, bundle editado, cache, manifiesto duplicado/reordenado/
incompleto y script extra. Chromium real: smoke mantiene todos sus pasos
anteriores, añade aserción de 8 scripts y 17 JS/CSS exactos sin solicitudes
de fuentes individuales, hashes reales y reporte de error aislado.
El demo incluye los 244 archivos previos (sólo cambia index.html) más cinco
paquetes y manifiesto. Integridad en producción conserva 121 huellas
originales y suma cinco paquetes, no reduce comprobaciones.
El navegador local no pudo arrancar por ausencia del binario; descarga de
Playwright bloqueada. Los pasos reales esperan los gates de CI exactos.
