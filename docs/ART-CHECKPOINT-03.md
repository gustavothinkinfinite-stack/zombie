# Lote 3 — Noche social e investigación

Rama arte, no publicar. Avance acumulado: cinco distritos y cuatro interiores rectificados al área de juego 480×300, preservando las posiciones, colisiones, transiciones y canon. Hemeroteca y Archivo Policial incorporados. Interiores de Toreador: Salón de retratos, Galería privada, habitaciones de servicio; Club St. July. No se sustituyen otros refugios todavía.

Cinco retratos originales por ID de personaje conocido: Duvalier (domitor-toreador), Isabelle, Dupont, Marcus (domitor-tremere) y Lucien (domitor-brujah). Atributos visuales interpretativos, no datos de canon nuevos. Personajes no cubiertos mantienen su fallback. El retrato tarda en cargar sin ocultar el original; invalidación de solicitudes impide mezclar dos NPC. Trajes distinguidos en figuras. Duvalier en salón adopta postura sedente para preservar su posición de interacción sobre el sillón (ajuste posterior a la captura; comprobar en browser).

Tensión: viñeta discreta a partir de exposición visible; no revela estados internos. Evita superponer decoración pixel antigua sobre placas pictóricas. FX respeta ajuste del juego.

Todos los PNG originales conservados; WebP runtime de interiores/distritos y retratos se cargan bajo demanda. Canvas interior cachea placa rectificada en 960×600. Capturas docs/art-qa-* se renderizaron con los módulos reales mediante NAPI Canvas, no son una maqueta; aún necesitan prueba navegable en candidato. Control visual revisado: interiores muebles y marcadores legibles; ambos distritos con jerarquía lumínica y pasos de calle. El recorte central de Hemeroteca y Policial preserva área lógica, no cambia mapa. Tests ejecutados: noir-backplate e interiores/portrait, ambos pasan; sintaxis módulos verificada. Próximo: E2E de entrada a interiores y diálogo, completar refugios otros clanes, el resto de distritos, animación y UI de escena.

Integración: vtm-game.js tiene tres zonas de edición: reset/pintar retrato NPC; interiorScale/pose en portrait; drawWorld suprime decoración antigua con placa activa y aplica viñeta. Merge por hunks con las otras ramas, reconstruir hashes cachebuster del index. UI horizontal de lote 2 conservada.
