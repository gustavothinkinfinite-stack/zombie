# Inmersión vampírica · checkpoint 2 (26/12)
Caza real mediante menú de decisión, no texto aislado. Tres enfoques abstractos de juego:
- Contener la Bestia: 35 min, sangre 1–2, exposición base +1/+8.
- Habitual: 25 min, sangre 1–3, exposición +2/+12 (misma mecánica antigua).
- Ceder a la urgencia de la Bestia: 15 min, sangre 1–3, exposición +5/+16; una prueba de Conciencia de la implementación previa (no pérdida automática).
Todos consumen el mismo intento por lugar/noche. No se puede saltar restricción Ventrue o cazar como ghoul. Si hambre baja, se conserva la prueba de Frenesí existente. Si éxito en dominio sin permiso, se conserva apertura prudente de expediente de Corte, sin condena automática. Exposición va a los mecanismos existentes de testigos, calor, Corte y señales de vigilancia; la cobertura puede reducirla. Historial de 24 eventos máximo en mechanics.huntHistory, junto al guardado v1 existente. No instrucciones de conducta real; es una abstracción de decisiones ficticias. 
QA: prueba nueva Node sobre módulos reales: sin mutación al abrir preview, vigencia, hambre, identidad ghoul/Ventrue, diferencias de enfoques, intento único, cambio noche, historial, fallos/restricciones. Verificación de ganchos de UI por texto; falta prueba E2E y integración global. 
**Integración:** cambios de vtm-game.js confinados a función traitsHunt(), aplicar ese bloque si otra rama modifica el archivo; recalcular SHA-256 de vtm-hunters-case.js, vtm-game.js, vtm-mechanics.js, vtm-court.js y vtm-vitae.js en index.html mediante pipeline técnico. No publicar hasta integrar, probar navegador y revisar todos los nuevos valores de equilibrio.
## Próxima inmersión transversal
- La Corte ya tiene permisos/Tradiciones, expedientes y arbitraje. Hacer visible rango, deudas, plazos, riesgos y opciones según escena. No confundir cargos en investigación con condena.
- Los favores ya tienen créditos, obligaciones, vencimiento y consecuencias por reputación. Añadir hoja de agenda contextual, no sustituir regla ni generar favor gratis.
- Los cazadores existentes reaccionan por contexto: calor/exposición y episodio previo, nunca todo testigo = cazador. Verificar que caza fallida dispara índices existentes y caso 03 respeta investigación.
- Disciplinas: auditoría de catálogos por clan/poder/rango/efecto/contexto, identificar ramas y pruebas de uso. No prometer cobertura total antes de verificar. Convertir capacidades inertes en opciones legítimas del contexto original, con costes y efectos persistentes cuando corresponda.
