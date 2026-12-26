# RPG checkpoint 23 · Desarrollo personal y aprendizaje de Disciplinas

Adaptación de progresión con las tarifas de PX YA existentes. No introduce reglas copiadas del manual, no ajusta costes por impresión ni altera fichas anteriores.

- La hoja «Mejorar rasgos con experiencia» mantiene las categorías de Atributo/Habilidad/Virtud/Humanidad/Voluntad y sus mismas compras. Domitor añade acceso directo a aprendizaje, y el diario muestra plan pendiente, coste comprometido y noche de consolidación con botón.
- Después del Abrazo y los tres primeros círculos, una Disciplina de clan se estudia junto al Domitor en la residencia (vínculo ya establecido). Un don ajeno previamente aprendido por partidas antiguas puede practicarlo en el refugio; no se abre adquisición nueva fuera del clan ni se inventa mentor.
- La ficha especifica disponibilidad, valor actual y siguiente, precio exacto, habilidad del próximo círculo e impedimento. Primera sesión 25 minutos, 1 Vitae y PX exactos reservados. No sube el círculo todavía. Sólo una sesión por noche y un plan pendiente. Siguiente noche, refugio seguro, 15 minutos para consolidar: círculo real y acciones previamente desarrolladas desbloqueadas. No hay PX de entrenamiento.
- Cancelar devuelve exactamente los PX comprometidos una vez, nunca la Vitae, ni tiempo. No puede repetir sesión esa noche. Viejas partidas conservan PX/rangos y no se crea plan automático. Los planes válidos sobreviven recarga. Los requisitos detectan ficha incompatible y permiten cancelar sin aplicar niveles. No cambia coste de caza, reserva máxima, ni reglas de clan existentes.
- El API interno de mejora simple sigue compatible para pruebas anteriores, pero el flujo jugable UI de Disciplinas utiliza exclusivamente aprendizaje. No es un servidor de autoridad/antitrampas.

## QA
`node tests/discipline-training-progression.test.js` VM Node de siete módulos reales y save/load v1. Toreador aprende Auspex2 y desbloquea vía emocional del encuentro Bapthiste; Brujah aprende Celeridad2 y desbloquea alternativa previamente inaccesible de Saint-Denis; Gangrel conserva y aumenta Auspex legado, bloquea nueva Dominación ajena. Ghoul conserva mejoras de atributos pero no accede a Disciplina, ceremonia pendiente bloquea. Prueba coste 5 PX/1 Vitae, noche, recarga de borrador, consolidación, cancelación e idempotencia. Pendiente QA UI de candidato técnico. 
