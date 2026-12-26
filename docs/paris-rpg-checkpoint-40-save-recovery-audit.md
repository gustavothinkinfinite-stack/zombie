# C40 — Auditoría histórica de persistencia (sin cambios jugables)
Fuentes exactas: fase XXIV 75759ca, XXV f82cef34, XXVI db99493, C08 0a4eb59e, C10 e7868ed1, C11 c7465768. Fixtures sintéticos, no datos de Gustavo. Las pruebas siguientes son diagnósticos de defectos existentes y se ejecutan fuera de la suite de aceptación. DOM mínimo con callbacks reales, no un navegador completo. 

## Hallazgos reproducidos
1. **P1 — Migración XXV→XXVI/C11: dictamen ya emitido bloquea seguimiento.** El callback XXV real registra el dictamen e.court y relación John; al recargar C11, el botón está deshabilitado por el dictamen previo, PP no procesa ni habilita Prefectura, y no inicia cierre. Conservar decisión histórica, migrar flags de recorrido y nivel documental, no duplicar prestigio ni relación. No cambiar sanciones ni inferir un autor.
2. **P1 — Fase XXIV: progreso EP47 separado no se importa.** El callback histórico guarda el dictamen en cronicas-paris-ep47-v1; C11 lee sólo el campo de partida. El archivo anterior permanece pero el jugador ve expediente vacío. Importación conservadora, sólo claves/valores válidos y coincidencia con evidencia de la partida; no fusionar entre personajes indistinguibles ni otorgar efectos retroactivos. Conservar clave anterior y permitir revisión explícita si asociación incierta.
3. **P2 — Audiencia EP47 remota y sin coste.** Con informe registrado y tres contradicciones válidas, el callback C11 habilita dictamen desde refugio a 03:00, sin autorización de Elíseo, sin avance de reloj, +1 relación. Persiste tras guardar. Asegurar acceso/contexto político coherente (corte autorizada, horario y alternativa documental diferida si no puede acudir), previsualización de coste, lectura libre, revalidación justo al aceptar. Este comportamiento pertenece al diseño existente, no a una pérdida de guardado; corregir como incoherencia espacial/política en el rediseño.
4. **P1 resiliencia condicional — JSON v1 semánticamente incorrecto.** El validador acepta un objeto en lugar de array de documentos, selecciona principal dañado y no consulta respaldo válido; render EP47 provoca TypeError. Fixture sintético de corrupción, no evidencia de que una versión haya producido esa forma. Validar estructuras críticas sin excluir v1 con campos opcionales ausentes; conservar original y backup; recuperación explícita, no sobreescribir con normalización destructiva.

## Matriz de verificación
| Tramo | Estado y evidencia |
|---|---|
| Caza XXVI→C11 | Ejecutado: M original +2 Vitae, persistencia y límite diario intactos en C11. No se crea retrospectivamente historial de enfoque. |
| Turno noche | Ejecutado: desde la caza original, noche siguiente Vitae 6→5, Voluntad 3→4, Recursos2 +16; recargar y ejecutar mantenimiento nuevamente no duplica. |
| Formación/Abrazo | CI previo C09 Chromium probó formación y mentor; C03 Abrazo borrador 2/3, confirmar y no repetir Vitae. Revisión C11: pending guarda clan/rango/coste/noche; final exige dueNight y mismo rango; cancelar una vez. No nueva prueba duplicada. |
| Juicio | C06 Chromium probó apoyo de testigo y archivo de causa. EP47 no debe equivaler a ese juicio. |
| Captura | C11 revisión estática: escenario conserva actor/objeto de cierre y recompensa única; falta E2E específico de recarga entre victoria y decisión, no se declara aprobado. |
| EP47 | C10 Chromium dictamen formal/archivo; tres brechas históricas/contextuales nuevas reproducidas aquí. |
| Geometría | C11 Chromium 103 aproximaciones/20 cruces y C39 auditoría 18 rutas. Pendiente fixture semántico salida de interior legado y recinto C13; no se presume fallo. |

## Ejecución reproducible
Guardar los módulos de cada revisión en directorio temporal. `audit-ep47-save.js` requiere vtm-save.js, vtm-parker-politics.js y d11.js (vtm-parker-dossier.js de C11), d24.js, d25.js (respectivas fases). `audit-hunt-night-save.js` requiere old_ y new_ prefijos para vtm-save.js, vtm-vitae.js, vtm-mechanics.js, vtm-economy.js (XXVI y C11). Ejecutar Node desde directorio temporal; ambos scripts usan sólo archivos exactos y almacenamiento en RAM. El resultado esperable incluye cuatro hallazgos y un positivo. Al corregir, crear pruebas de aceptación nuevas; estos diagnósticos quedan fijados a revisiones históricas.
