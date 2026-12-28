# PRINC · fuentes físicas y audiencia

Base exacta 13eb56b8b68fde5501ceb1e2a796425db66a3bd6. El defecto observado permitía corroborar fuentes desde una esquina y entregar el dossier desde la salida del Elíseo a 03:59, consumiendo 16 minutos más allá de la atención de Guardiana.
- Policía y Hemeroteca: mesa de consulta (workfield). No se impone interlocutor para lectura documental.
- St. July y Túneles: NPC real del recinto (Isabelle/Ingrid, identidad pública existente), horario completo de 12 min. Se conserva la vía ordinaria, no se inventa fuente ni nuevo resultado.
- Dossier: permiso, Guardiana (npc), 16 minutos completos; 03:44 inclusive, 03:45 no. No altera sanciones, dificultad, exposición, PX, intentos, fuentes ni resolución.
- Menú conserva lectura y ofrece instrucciones cuando la fuente local no está disponible. Callback captura dueño, noche, minuto, escena, distrito, venue, posición y role. Rechazos sin tirada/tiempo/save/XP. No teletransporte.
- Compatibilidad: mismas coordenadas semánticas N.nearby (layout pintado y fallback original), mismas claves v1. Fuentes/dossier previos conservados, sin premio retroactivo; Ghoul o Vástago sin umbral de clan.
- QA propia ejecutada en V8 cargando archivos reales, con bridge de tirada favorable/fallida y reloj controlado: 4 esquinas, 4 fuentes válidas, role/owner/minute/scene stale, horarios y límite exacto, fracaso+reintento persistido por VTM_SAVE v1, entrega desde exit rechazada, cierre histórico y XP único, ruta Vástago. Node reproducible `node tools/qa-principado-anchors.cjs`; no Chromium ejecutado.
- QA navegador sugerida: desde menú Documentos/Principado, iniciar expediente como Ghoul. Recorrer Policía/Hemeroteca workfield y StJuly NPC después de 21:00. Probar esquina/exit deshabilitados, espacio físico válido, Guardiana 03:45 rechaza y 03:44 permite. Para probar fallo/reintento, fixture sintético y tirada controlada, no datos reales. Confirmar guardado/recarga y dossier no reabierto.
