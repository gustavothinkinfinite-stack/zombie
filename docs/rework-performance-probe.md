# Probe de rendimiento y resize

`node tools/browser-rework-probe.cjs` se ejecuta únicamente sobre 127.0.0.1:4173 en Chromium headless, con perfil de prueba y ficha sintética. No observa jugadores ni usa producción.

- En un St. July activo, alterna escritorio 1280×720, móvil horizontal 844×390 y vertical 390×844, sin reiniciar la partida. Verifica clic y toque transformados desde 480×300 lógico según tamaño visible del lienzo; guarda en partida aislada y confirma que el personaje se acerca al destino.
- Registra intervalos de requestAnimationFrame durante 10 segundos por viewport (30 en total), mediana, p95 y frames observados/s, recursos y bytes de transferencia. No confundir hardware real con CI ni usar como benchmark absoluto.
- El reporte `browser-rework-probe.json` está previsto en artefactos del workflow Chromium local. Evaluar comparación antes/después de integración; no impone FPS mínimo arbitrario.
- La referencia a16ca65 aprobó 51/51 regresiones y navegador real. [Calidad](https://github.com/gustavothinkinfinite-stack/zombie/actions/runs/51950348236) y [Chromium](https://github.com/gustavothinkinfinite-stack/zombie/actions/runs/51950348299). Probe nuevo requiere ejecución.
