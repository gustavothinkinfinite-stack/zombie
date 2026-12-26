# RPG checkpoint 22 · El enfrentamiento con Bapthiste

Se conserva el encuentro canónico de Elizabeth Parker: Bapthiste, sus contradicciones y la custodia de Wyndham no equivalen a una condena de Duvalier. No se inventa identidad, culpabilidad ni nuevos hechos.

- En Bastilla, con garaje y cuatro pruebas, la conversación puede realizarse documentalmente (Investigación) o negociando (Política). Vástagos con Auspex 2 o Presencia 1 disponen de alternativas con Empatía/Etiqueta, consumiendo 1 Vitae al intentar. La percepción emocional no es culpabilidad; la Presencia no fuerza confesión.
- Preparación documental opcional (15 min, 1 Voluntad), un único +1 dado en la siguiente conversación de la misma noche, visible antes de confirmar. La UI muestra reserva de dados y probabilidad calculada a partir de la distribución exacta del mismo sistema d10. El encuentro tarda 30 min; fracaso aumenta alerta y exposición existentes, éxito reduce alerta y conserva la evidencia. El informe puede entregarse sin captura.
- Elección de retirada previa (8 min, sin PX), expediente intacto. La conversación, retirada o combate disponible sólo una vez por noche; la acción física mantiene reglas, daño, retirada táctica y rescate existentes. La preparación no duplica beneficios al recargar. El combate previo ahora enlaza directamente con la conversación de Bapthiste, en lugar del menú genérico.
- El encuentro completo comparte una única recompensa máxima de 3 PX, por primera resolución social exitosa o victoria física; posteriores acciones no duplican XP. No se elimina la posibilidad de capturarlo físicamente otra noche, pero esa elección no mejora XP ni sustituye el juicio. Viejas victorias con recompensa conservan los valores. No se otorga recompensa retroactiva por antigua conversación.
- Custodia o abandonar al sospechoso sólo se ejecutan una vez; los antiguos callbacks no pueden alterar dos veces la facción ni el desenlace.
- Sin parámetros de ataque nuevos ni consejos reales de violencia. Ajustes de economía de experiencia exclusivamente en este encuentro, no una afirmación de balance global.

## QA
`node tests/bapthiste-encounter.test.js` VM de siete módulos reales. Ghoul preparación, éxito, +3 XP, bloqueo de doble acción, combate al día siguiente, retirada táctica efectiva, recargas; Toreador fracaso y coste Vitae, nueva vía, XP; Gangrel sin poderes sociales, retirada previa, informe aún disponible; legado de victoria conserva XP. Ajuste del test de horario NPC de QA técnico C07 sincronizado sin cambiar reglas. Pendiente verificación exacta UI/candidato.
