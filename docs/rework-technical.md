# Crónicas de París · Arquitectura y QA de reconstrucción

Base comprobada por lectura del repositorio: b990f0d6726e1dc903baa9578cca65dda84745d5. Rama técnica aislada. No cambios en main ni hosting.

## Inventario y riesgos
- HTML/CSS/JS sin build, scripts VTM_* clásicos (orden explícito, hashes SHA-256 en index.html). `vtm-game.js` ~164 kB: controla creación, migración, estado de partida, HUD, acciones, simulación y dibujado. `vtm-graphics.js` ~40 kB, caché de backplates. El nuevo render no debe depender de trasladar toda la lógica en una operación.
- Canvas backing 960×600 pero coordenadas lógicas **480×300**; drawWorld restablece transform cada frame. `vtm-physics.js` mantiene colisión y rutas. Una nueva cámara debe convertir inputs a este espacio o adaptar explicitamente ambos extremos con pruebas; no tocar x/y en archivos de partidas.
- `frame` aplica delta cap .045, movimiento, simulaciones de vigilancia/casos, reloj cada 30 s, draw y requestAnimationFrame. El HUD y guardado son efectos secundarios actuales; separar gradualmente. El tiempo se pausa en overlays/combate. Al reconstruir, no introducir doble reloj ni simulación duplicada.
- `vtm-save.js` ya preserva una copia válida, verifica lecturas posteriores, recupera con consentimiento. El parser antiguo revisa versión/clan, pero `expandSave` y `enterGame` consumen character.attr, scene.startsWith, history.slice y otros campos. Es insuficiente para importaciones externas. La recuperación es local al dispositivo.
- Opciones de usuario son locales. No incorporar cuentas, backend, analítica ni dependencias pesadas sin necesidad. No extraer datos reales de jugadores.

## Contrato de integración para arte/RPG
1. IDs existentes de escena, NPC, clan, lugar y expedientes son interfaces, no meros nombres visuales. Renderer recibe estado y coordenadas lógicas; no muta estado, reloj, secretos, progreso ni tiradas. Diseñar capa presentación original sin copiar assets protegidos. 2D/2.5D mejorable sin impedir transición posterior a WebGL.
2. Preservar el DOM/IDs que consume `vtm-game.js` o introducir adaptadores y pruebas equivalentes. Mantener info interactiva (acción cercana, rutas, estados, diálogo y HUD), teclado, touch, foco, contraste.
3. Ningún dato nuevo debe renombrar registros de guardado no migrados. `version:1`, clave `cronicas-paris-ghoul-v1` y su `-backup` permanecen. Cambios aditivos e idempotentes. No mostrar secretos de trama en una vista de resumen o una pantalla de inicio.
4. Simulación existente y editor visual separados, con módulos nuevos importados después de sus dependencias; documentar orden y revisar hashes en integración. Usar pruebas de runtime en Chromium en lugar de confiar solo en sintaxis.
5. Rendimiento: medir frame time p50/p95, carga inicial, memoria, 60 fps objetivo de escritorio y 30 fps razonable en móvil. No afirmar cumplimiento hasta ejecutar en viewport/dispositivo representativo. Cap de DPR y efectos adaptativos; fallback de lluvia/FX actual. No duplicar canvas o bucle de actualización.
6. Mantener hosting estático y misma URL hasta que candidata supere QA; servir preview en entorno aislado, sin acceso a partidas reales. No publicar automáticamente por cada commit de trabajo.

## Primera entrega técnica
`vtm-portable-save.js`: módulo independiente de exportación/inspección v1 JSON, límite 2 MiB, profundidad y número de nodos acotados, validación de campos mínimos para runtime, claves peligrosas rechazadas, conserva campos desconocidos. Lee mediante VTM_SAVE.load y marca si procede del respaldo. Exportación y previsualización no escriben en almacenamiento ni red. **No está cargado en index ni tiene botones:** primero integrar en UI coordinada con consentimiento explícito, descarga y preflight de migración real. No reemplazar guardado con la mera inspección, ya que chequeo mínimo no garantiza compatibilidad de todos los módulos. La prueba `tests/portable-save.test.js` cubre roundtrip, JSON v1 antiguo, rechazo de corrupción/estructura/claves/tamaño, exportación desde respaldo y ausencia de escrituras (ejecutada la misma lógica in-memory con Node, falta suite completa del repo).

## QA y lanzamiento (cuatro días)
- D1: auditoría, fixtures sintéticos/antiguos, módulos portabilidad y contrato. Baseline tests y navegador a verificar. 
- D2: integración de renderer y layout con adaptadores de coordenadas y assets; pruebas inicio/continuar/crear personaje/mover/entrar/diálogo; validar recuperación y rechazo de datos importados. Evitar dependencias externas; medir tamaño y latencias.
- D3: campaña y cambios RPG integrados; pruebas de noche/tiempo, exposición, persecución y combate, transición ghoul-vampiro, progresión y casos simultáneos, secretos bloqueados, guardar/reanudar con expediente y combate en curso. Snapshots comparativos en 1920/1280 y móvil horizontal/vertical. 
- D4: ejecución conjunta de regresiones y navegador real; sin scroll/input accidental, errores JS o 404; calidad visual revisada; carga y FPS medidos; identificar fallos; informe de avances reproducibles. Publicación solo por root conforme a autorización y después de validar rollback. `main` intacto, nunca borrar partidas.
- Release: verificar cache hashes con `node tools/refresh-cache.cjs --check`, suite existente de sintaxis/regresión y Chromium smoke; verificar URL pública y huellas del contenido servido antes de confirmar publicación. Rollback reversión de código; los campos nuevos del guardado deben ser opcionales para runtime anterior.

## Pendientes concretos
- Recuperar checkout completo local o descargar por GitHub; entorno de esta ejecución permite solo lectura de filesystem. No se ejecutó suite completa ni navegador en candidata; prueba aislada realizada con Node. 
- Integrar UI de exportar partida e importación solo tras confirmación y estrategia de recuperación a prueba de fallos, sin escribir sobre partida principal durante preflight.
- Implementar adaptador de render compartido según decisiones artísticas, y probar transición con participación de los demás frentes.
