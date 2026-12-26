# QA Chromium · Cuaderno nocturno (no runtime)

Gate final **verde**: código exacto `ff3cd5463ab94666109f8db4e1c81465bf911e3d`, GitHub Actions run 51982621014, artifact 17925980926 (20 PNG + report JSON). Revisión visual adicional de capturas antes de congelar. [Run privado](https://github.com/gustavothinkinfinite-stack/zombie/actions/runs/51982621014). Las JPG adjuntas son capturas reales del prototipo en navegador, no mockup; se conservan PNG originales en artifact.

| Viewport | Target mínimo | Scroll EP47 interior | Selección índice | Scroll página |
|---|---:|---:|---|---|
| 1280×900 | 44px | 931 px | visible íntegra | 0 |
| 844×390 | 44px | 1768 px | visible íntegra | 0 |
| 568×320 | 44px | 2077 px | visible íntegra | 0 |
| 390×844 | 44px | 1938 px | visible íntegra | 0 |

En todos: cero overflow horizontal de página/rail/detalle/lista; foco keyboard 2px visible; tabs Home/End/flechas, Esc cierra muestra; filtros 7 total/5 abiertos/2 cerrados; sélection de dos crónicas, 2/2 referencias necesarias más opcional pendiente sin resultado secreto; expansión del texto de fuente verificada; Parker «Informe entregado» no cerrado; mesa EP/47 8 documentos (2 bloqueados) y 5 contrastes sin mostrar contenido no archivado; ficha 30 habilidades y disciplinas vacías; 0 requests HTTP, 0 errores JS. No se hace ninguna acción ni guarda partida. Estado real del juego no probado por esta muestra.

Primer gate detectó desborde de filtro 568 (169 disponibles/204 solicitados); se cambió a select compacto accesible. Segundo gate verde, pero revisión visual muestra texto comprimido y cabecera alta: se corrigieron altura natural y scroll separado del índice, cabecera compacta, tarjetas de resultado a ancho completo, recursos de Ficha en una fila landscape y acción de desarrollo al final. Tercer gate detectó caso Parker demasiado alto para índice de móvil pequeño: compactado sólo índice 568 a título/estado, conservando tipo en detalle y en etiqueta accesible. Cuarto gate refuerza que la tarjeta seleccionada se muestra completa en todos viewports y pasa. No se debilitó test de overflow.

Las fuentes y etiquetas son del fixture C19, no inferencias de culpabilidad. Contrato funcional por campos y callbacks del juego en ART-NOCTURNAL-NOTEBOOK-PROPOSAL.md. **No integrar ni publicar:** próxima etapa es adaptar sobre el motor actual, pasar gate de paridad histórico/actual y acciones reales (guardado, pausa, XP, EP47) con técnica/RPG cuando root lo autorice. El 200% zoom/lector de pantalla mediante hardware y revalidación de acciones reales siguen pendientes; no se afirma una certificación global de accesibilidad.
