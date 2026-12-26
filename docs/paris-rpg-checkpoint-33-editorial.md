# Checkpoint RPG 33 — Voz narrativa y claridad editorial

## Alcance
Revisión editorial de la primera experiencia, no una nueva mecánica ni un cambio de geometría. Conserva nombres, cargos y datos de campaña ya presentes en los archivos; las nuevas frases son guion original del juego, no citas del manual. No se adjudican identidades ocultas ni se modifican resultados.

- Siete Domitores: apertura individual, perspectiva de corte, aprobación/reprobación del saludo, respuesta al desafío, introducción a encargo y pregunta al recibir informe. 7 × 7 voces diferentes. Pierre Duvalier mantiene cortesía y prestigio; Wyndham, cargo y deber; Marcus, rigor; Erebos, información; Lucien, camaradas; Gabriel, observación; Marianne, intuición y contraste. La parte de la corte que identifica cargos permanece común, separada del diálogo.
- Encargo inicial: la instrucción refleja exactamente el requisito real de dos de tres fuentes, sin exigir policial y St. July obligatoriamente. Opciones, dificultad, aprecio, XP, tiempo, selección de siguiente encargo y acceso no cambiaron.
- Fuentes de Dupont y tres posibles desenlaces: escenas breves, información parcial separada de la certeza, voz de Dupont en negociación. Informe abre con la voz del Domitor; tirada, hechos y efectos se mantienen aparte. Segundo servicio St. July conserva mensaje cifrado y remitente secreto.
- Caza: narración de hambre y resultado separada de Vitae, Voluntad, probabilidad, tiempo, Mascarada, dominio y condiciones existentes. No describe tácticas reales. Las 3 alternativas, costes, límites, prohibición Ventrue y resultado no cambian.
- Inicio del caso Elizabeth: Wyndham encomienda hechos, no acusación; se mantiene la prohibición de destruir a un Vástago. John, Claire y Lucien reciben voces distintas, idénticos hechos y límites de evidencia. Se respeta el orden de revelación de pruebas.

## QA
1. Sintaxis seis archivos de juego y comprobación de escapes literales.
2. Node ejecutó nuevo `tests/editorial-dialogue-invariants.test.js` con módulos datos/contenido/mecánicas/Elizabeth completos y función `speak` exacta extraída de vtm-game.js. Siete personajes, opciones y aprecio (+1 único, +4/−2 saludo, −4 desafío), 7 diálogos únicos por categoría; tabla de 8 encargos y 3 enfoques de Dupont; caza 3×2 éxito/fallo con tiempos, reserva, exposición y voluntad exactos, no segundo intento; transición Elizabeth 10 minutos y prueba incompleta/reintento siguiente noche. PASS.
3. Node ejecutó prueba existente `tests/domitor-prologue-agenda.test.js` con seis módulos completos y funciones exactas extraídas de vtm-game.js. Primer encargo→fuentes→Dupont→informe→Abrazo, favor, exposición y guardas idempotentes preservadas. PASS.
4. Pendiente CI completo y inspección real Chromium en candidato autorizado C12+. No se han verificado aún diseño geométrico ni producción. El cambio no debe sustituir los hunks de geometría/guardado de técnica ni el trabajo de arte.
