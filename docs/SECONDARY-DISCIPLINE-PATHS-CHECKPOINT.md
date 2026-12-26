# Checkpoint 12 · rutas de Disciplinas en casos secundarios y reloj de ciudad
Se revisaron las cuatro cadenas comerciales (16 fuentes) y los ocho incidentes reactivos temporales. No se añadieron nuevos hechos de campaña, testigos centrales, culpables ni finales.

## 1. Fuentes comerciales
- Cinco fuentes con objeto/documento ya identificado en el texto ofrecen Auspex 3 (El Toque del Espíritu), Percepción + Investigación, dificultad 6, un Vitae. La pista original sigue siendo la misma: percepción sobrenatural no equivale a acusación.
- Seis fuentes con interlocutor existente ofrecen Presencia 1, Carisma + Empatía, dificultad mínima 7 (se conserva si la memoria vecinal elevó la dificultad). Un Vitae. El efecto no reescribe confianza, recuerdos ni voluntad ni concede nueva prueba por sí solo.
- Se exige el establecimiento real, Abrazo, rango, Vitae, orden de cadena, sin combate. Comparte el intento de la fuente con la vía ordinaria, incluso al fallar; el coste se conserva si fracasa, sin recompensas nuevas. Se registra método sólo en pistas efectivamente conseguidas; no se infiere método para pistas anteriores.
- Continúa disponible el examen ordinario (también para ghoul); los cierres y facciones originales son los mismos.

## 2. Oportunidades reactivas de los siete barrios
- Auspex 1 permite buscar indicios usando Percepción + Alerta en el punto de evidencia, dificultad 6. Celeridad 2 permite auxiliar en el punto de intervención antes de que llegue la respuesta oficial, Destreza + Atletismo dif.6. Ambos un Vitae, 7 minutos como la acción ordinaria. Celeridad deja +2 riesgo de Mascarada al usar un poder físico en público; no enseña a evitar testigos.
- Las rutas no aplican bonuses genéricos: actualizan los flags originales `evidence/helped` y memoria de autoridad/vecinos, que se usan directamente en el desenlace del caso. No pueden usarse tras cerrar/alejarse, fuera de ventana o si ya se intentó la vía normal.
- Ninguna Disciplina permite saltarse la corroboración, decidir automáticamente detenciones ni reabrir incidentes cerrados. Exámenes de pista y ayuda permanecen disponibles para ghoul.

## 3. Integridad de eventos temporales
- En Bastilla y siete distritos las fases se registraban en un historial limitado (28 o 12 entradas). Cuando una fase quedaba fuera del historial, el tick podía volver a emitirla aun siendo pasada. Ahora se guardan hitos independientes y se migran desde la etapa existente; no se repite notificación/rumor por recorte.
- Ventanas cerradas se respetan incluso si se invoca un diálogo anterior. Se refuerzan guardas de intimidación y de efecto para no volver a sumar exposición ni memoria con callbacks desactualizados.
- Se preserva el comportamiento autónomo de los incidentes y sus finales (incluyendo pérdida de oportunidad si no se investigó dentro del horario), sin forzar progreso de historia principal.

## Pruebas
`node tests/secondary-discipline-paths.test.js` aprobado con módulos reales en VM Node: gasto/fracaso/reload, orden y duplicados, ambos tipos de cadena, UI de distrito con gasto y riesgo, cierre de ventana, entrega de indicio y desenlace verificado, historial truncado y no repetición en Bastilla/siete barrios. Suite previa local-cases completa 7 escenarios aprobados; suites previas reactivas 9/8 pruebas funcionales aprobadas antes del chequeo de archivos index/main/workflow (sin esos archivos en VM, se deja ese chequeo para CI integrado). Sintaxis de cuatro archivos verificada. No se modificó arte/draw, main ni candidato.
