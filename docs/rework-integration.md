# Integración segura de tres frentes

Comparación contra base b990f0d (26/12): arte cambia index.html, vtm-districts.js y nuevos módulos/PNG; RPG cambia vtm-game.js (traitsHunt), hunters, mecánicas, corte, tácticas y Vitae; técnica cambia vtm-game.js (save/portablePreflight, setup, frame, stopWalking) e index.html (controles/scripts), pruebas y runners. Los dos archivos comunes **index.html y vtm-game.js** requieren reconciliación por hunks, no reemplazar cualquiera de las ramas completa.

## Orden
1. Capturar SHAs actuales de las tres ramas y rama develop/paris-rework; comparar contra base común. Congelar esos SHAs para una integración reproducible. No mezclar si se están modificando sin revisión. No tocar main.
2. Crear rama QA temporal desde develop/paris-rework. Usar merges reales o aplicar deltas auditablemente. Integrar primero lógica RPG y tests; luego técnica, conservando traitsHunt y los cambios RPG; después arte y DOM. Si se aplica por archivos, conservar base+ambos deltas, no restaurar archivo completo antiguo. Verificar cambios en las dos funciones de UI y los controles de importación.
3. Integrar recursos de arte por bytes originales (PNG del prototipo usados por backplate); conservar nombres de archivos y dimensiones. Revisar orden de scripts art->districts, save->portable-save->portable-ui->game. Mantener IDs base hasta adaptadores aprobados.
4. Ejecutar `node tools/refresh-cache.cjs --write`, luego `node tools/verify-rework.cjs`. Esta puerta comprueba hashes y existencia/orden de entrypoints, IDs únicos, controles esenciales, referencias literales a assets locales y 52 rutas de ocho distritos canónicos sobre 480×300. Se verificaron las 52 rutas contra módulos reales de rama arte con Node.
5. Ejecutar todos los tests y Chromium smoke en la rama integrada. Validar imagen de St. July, fallback si falla el PNG, posición de NPC/colisiones, entrada/interacción, resize (mapa a distintas resoluciones), teclado/touch y reanudación tras ocultar pestaña. Medir 30+ s de frame time en escena pesada: mediana/p95 y carga de assets. No inferir FPS por la prueba unitaria.
6. Abrir PR borrador desde QA/integración (no main) para Quality + Chromium. Si falla, revisar log/artefactos; no marcar aprobado ni fusionar. La publicación se decide por root después de revisión visual/funcional, con rollback antes de main.

## Regresión conocida de pruebas
La prueba de menú extraía su callback y no incluía stopWalking nuevo. Se amplió el stub, conservando requisitos de que save y load correctos precedan el cierre y comprobando limpieza de controles. No se relajan aserciones. El navegador del commit 2aecc66 pasó; calidad detectó sólo esta carencia del stub. La cuarta ejecución valida el nuevo contrato y el stub.
