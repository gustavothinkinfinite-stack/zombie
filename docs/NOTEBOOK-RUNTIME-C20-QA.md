# Cuaderno nocturno C20 · QA aislado real

**Gate Node + Chromium: verde** en código exacto `f3362ed04e808806c7adf1ff3a846025e458b75d`, base C20 `b802e4468d57de12fa174cc48cf6ee254bda124d`. Run 51984903535, artifact 17926062388 ([run privado](https://github.com/gustavothinkinfinite-stack/zombie/actions/runs/51984903535)). Capturas JPG reales del navegador en `docs/notebook-runtime-qa`, PNG originales y report.json en artifact; no maqueta, no producción. Rama aislada nunca ha publicado.

| Prueba | Resultado |
|---|---|
| Node DOM (jsdom, sólo QA) | 7/7 nodos sintéticos con identidad y orden, callbacks intactos, owner congelado sin mutación, filtros/estado, fuente pendiente nunca revela texto secreto, restauración legacy. |
| Paridad navegador C20 real | 52 nodos originales, 17 grupos, misma identidad y texto en Registro completo y Vista original; save exacto sin cambios por UI; callback original agenda abre flujo real. |
| Dos crónicas por UI real | revolución: 2 fuentes, mediación, +2 PX, Lucien +1; túneles: 2 fuentes independientes, archivo, +2 PX; sin reactivar cierre. Espera real NPC antes de consulta. Ending y pruebas previas intactos, +4 PX total sólo una vez; recarga no duplica. |
| Ficha / EP47 | botones originales abren y cierran módulos originales, sin cambiar controles ni funciones. |
| Muestra real casos | índice 9 conocidos (6 abiertos/pendientes, 3 cerrados incl desenlace registrado); filtro y selección conservados; 2/2 necesarias +1 opcional. Fuente verificada expandible con texto íntegro; fuente no verificada sin detalle. Capítulo disponible no revela sus fuentes; caso Parker informado no se trata como cerrado. |
| Teclado | Flechas/Home/End tabs, foco 2px visible, Escape cierra y retorna foco al botón del juego. |

### Dimensiones reales
| Viewport | Target mínimo | Anchos card/panel/índice cliente = scroll | Scroll interno en expediente abierto | Selección visible |
|---|---:|---|---:|---|
| 1280×900 |44|1158 / 822 / 311 px|0 (cabe)|sí|
| 844×390 |44|830 / 589 / 226 px|307 px|sí|
| 568×320 |44|554 / 386 / 153 px|480 px|sí|
| 390×844 |44|376 / 376 / 358 px|245 px|sí|

Sin desborde horizontal, ni desplazamiento externo al scrollear detalle. Las capturas de landscape muestran contenido desplazado al abrir referencia, no la cabecera perdida: barra superior/tab e índice permanecen. Diario real ahora tiene grupos temáticos y acciones sin concatenación global, y conserva todo el registro. El prototipo integrado usa 3 tabs (Diario/Expedientes/Registro completo) y no reemplaza todavía Ficha ni mesa EP47. 

Primer intento Node con linkedom falló por su implementación incompleta de setter select.value; se cambió únicamente dependencia QA a jsdom (DOM estándar) y pasó. Ninguna modificación a lógica de runtime para salvar ese fallo. 

### Aún pendiente antes de integrar
- Técnica debe aplicar selectivamente `vtm-notebook.js`, `vtm-notebook.css`, hunks de `journalModal`/`postVerdictJournal` y dos referencias index (recalcular hash cache al integrar sobre candidato actual). No arrastrar base C20 sobre C21/C22, no mezclar workflow de prototipo. 
- Gate global de todos los probes y casos de legado, early, ghoul/vástago, investigación avanzada, guardados corruptos, EP47 real, guardias/foco; pruebas viejas que buscan el texto completo de Diario deben entrar `#nbTab-archive`; para acciones de crónicas seleccionar `#nbTab-cases` y el caso correspondiente en `#notebookCaseIndex button[data-case-id="chapter:..."]`. No eliminar ni debilitar aserciones. Seguimiento de botón alternativo «Vista original» preserva los nodos exactos y sus listeners.
- Este gate usa una partida sintética y el juego real local, no prueba los datos del usuario ni la totalidad de acciones/niveles de accesibilidad. No activar hasta autorización root.
