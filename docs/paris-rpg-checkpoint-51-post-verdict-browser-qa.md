# C51 — Probe Chromium integrado Caso05 → Caso07
Sólo QA documental/script, C50 runtime congelado. No datos de Gustavo. Una partida sintética ghoul posterior a un final silencio, semilla determinista de tiradas únicamente dentro de contexto Chromium nuevo; no motor directo para activar/obtener prueba/decidir. 
- Diary abre Caso05 de modo voluntario. Posición de fixture en Bastilla, 18:30; E real muestra ausencia de Lucien, click Esperar hasta su llegada → 19:00 misma noche; click título → consentimiento R1 (+20m, sin XP).
- Hemeroteca role workfield → comparar textos R2 (+20m sin XP); posición se calcula en cada candidato por N.nearby y P.canStand(P.sceneFor(game),...), no asume coords anteriores. Esto simula posición, no demuestra caminata entre lugares.
- Bastilla/NPC mediación vía UI (+20m, +1 relación Lucien, +2PX una vez); recarga, diario cerrado, sin botón abrir caso terminado.
- Abrir Caso07 por diario, Caso05 se conserva byte por byte; Archivo policial/NPC verificación T2 y Hemeroteca/workfield copia T3 (cada 20m, sin XP). En la misma sala, nueva fuente separada; no reutilizar R2.
- Refugio/diario: conservar archivo privado, +10m y +2PX, sin relación Ingrid ni Vitae. Recarga, no repetir cierre/activación, +4PX totales, estado anterior de conspiración y Elizabeth preservado y pruebas de ambos capítulos independientes. Screenshot final, JSON 2 cierres y resultado, falla en pageerror.
Ejecutar cuando candidato contenga C49/C50:
    node --test tests/post-verdict-revolution.test.js tests/post-verdict-tunnels.test.js
    npm install --no-save --no-package-lock playwright@1.55.0
    npx playwright install chromium
    python3 -m http.server 4173 --bind 127.0.0.1
    # otra terminal
    node tools/browser-post-verdict-probe.cjs
Pruebas Node previas PASS; sintaxis del probe validada. **No ejecutado Chromium todavía**, requiere integración futura. El script no modifica workflow ni runtime; técnica añade probe al corte autorizado. No duplicar matriz Node de 3 pares por capítulo, 4 finales×2 estados, fallos, consentimiento y stale, ya existente. Si cambia diseño físico, mantener scan de rol y ajustar únicamente fixture. No usar ganchos directos para activar o resolver.
