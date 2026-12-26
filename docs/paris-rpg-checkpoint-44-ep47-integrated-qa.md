# C44 — Paquete de aceptación integrado C41/C42
No modifica runtime ni workflow ni probes existentes. Recién ejecutar al integrar el lote C41/C42. Los cuatro formatos se crean desde cero en seis contextos Chromium descartables; jamás se toca un perfil real ni la web de producción.
 
## Comando
En checkout del candidato futuro que contenga C41/C42:

    node --test tests/ep47-save-migration.test.js tests/ep47-hearing-context.test.js
    npm install --no-save --no-package-lock playwright@1.55.0
    npx playwright install chromium
    python3 -m http.server 4173 --bind 127.0.0.1
    # otra terminal:
    node tools/browser-ep47-legacy-audience-probe.cjs

El probe genera browser-ep47-legacy-audience-probe.json (seis resultados, sin datos personales) y falla si hay pageerror. Nodo probado previamente C41/C42; sintaxis del nuevo probe validada. Chromium aún pendiente de candidato.

## Cuatro formas de partida v1 y seis rutas
| Formato | Ruta | UI real / evidencia |
|---|---|---|
| XXIV expediente independiente, personaje compatible | xxiv-confirm | abrir EP47, previsualización, rechazar deja principal y backup idénticos; aceptar sólo 4 documentos y 2 contrastes; recarga no repite; clave original intacta, sin dictamen, relación ni prestigio/PX |
| XXIV compatible | xxiv-rollback | cuota sintética falla al guardar sólo esta clave de prueba; estado original y backup permanecen exactos; opción vuelve a estar disponible; restaurar Storage normal y aceptar, recarga no repite |
| XXIV expediente de otro contexto | xxiv-unrelated | evidencia incompatible, no opción ni importación |
| XXV dictamen histórico | xxv-historical | abrir, conserva el dictamen, habilita Prefectura, no premio ni repetición, historial sólo una vez tras recarga |
| v1 principal semánticamente roto y copia válida | v1-backup | Continuar → rechazar confirmación preserva ambos bytes; confirmar recupera juego válido, conserva backup y XP; EP47 abre sin error |
| XXVI expediente contrastado, sin dictamen | xxvi-audience | lectura desde refugio, denegación sin autorización, fuera de horario, demasiado tarde y lejos del NPC; posición sintética habilita presentación; botón real +20 minutos, +1 relación/+3 prestigio, sin mover ni premio XP; recarga impide repetir |

xxvi-audience usa cuatro contrastes reales (porter, route, fabric, order), evidencia apartment/police/garage/elodie/john. Ubicación válida únicamente mediante rol npc de N.nearby; fixture de Elíseo actual x240 y145 (no promesa de compatibilidad con futura geometría; en ese caso adaptar ancla en fixture técnico, no runtime). El probe no pretende probar la marcha entre lugares: la QA geométrica ya tiene probes separados. Las pruebas unitarias existentes cubren Vástago, estado incapacitado, combate, vencimiento exacto 03:40, callback stale y restricciones de contraste; no duplicarlas en Chromium. 
### Dependencias de integración
- Mantener bridge.advance:advanceClock de C42, API VTM_SAVE y PP init de C41, overlays EP47 de técnica.
- El viejo tests/browser-smoke.cjs click remoto de EP47 era un comportamiento obsoleto; ajustar fixture al Elíseo autorizado, Guardiana presente y N.nearby npc, no desactivar la nueva regla. 
- El probe de cierre C10 es una continuación de un dictamen existente y sigue independiente. Integrar el nuevo probe en workflow sólo por técnica tras corte autorizado. No modificar la rama candidata aquí.
