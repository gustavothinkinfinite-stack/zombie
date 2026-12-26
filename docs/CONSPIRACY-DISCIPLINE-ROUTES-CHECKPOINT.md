# RPG checkpoint 27 · Alternativas sobrenaturales de la conspiración

## Auditoría de 55 círculos (cobertura, no equivalencia a reglas de mesa)

Se cotejaron catálogo TACT.POWERS, implementación cast/soak/action, WORLD_POWERS, escenas ST, rutas EP/47, Caso 03 y Conspiración. Los cinco círculos de cada una de las once familias existen. El motor abstracto original concentra numerosos poderes en los mismos efectos; tener una entrada de catálogo o un bono no significa que todos sean representaciones fieles. Matriz de efectos reales (los números aluden a rangos, no a textos del manual):

| Disciplina | 1 | 2 | 3 | 4 | 5 | Contexto distinto ya disponible |
|---|---|---|---|---|---|---|
| Animalismo | pista | pista | calma/influencia | pista | calma/influencia | World consulta fauna, Caso03 itinerario, Lucien; **4 percepción prestada y contraste del sendero** |
| Auspex | pista | influencia/preparación en lucha | pista | influencia/preparación | pista | Vista/refugio, objeto EP47, informe Bapthiste (2), fuentes locales |
| Celeridad | 1 acción adicional | 2 | 3 | 4 | 5 | Turno y desplazamiento; escena Saint-Denis rango2 y eventos distritales |
| Dementación | influencia/controle abstracto | influencia/control | pista | terror | terror | Impronta social previa; **3 patrones editoriales en la conspiración** |
| Dominación | orden resistida | orden resistida | cobertura | influencia/control | orden resistida | Contexto mortal y desconfianza persistente; 3–5 todavía genéricos, no simulación plena de recuerdos/posesión |
| Fortaleza | absorción +1 | +2 | +3 | +4 | +5 | Pasiva real, incluido tipo de daño; protección de mortal en escena |
| Ofuscación | cobertura | cobertura/escape | influencia/control | cobertura/escape | cobertura | Velo real con radio observable, **5 protección compartida sólo con consentimiento** |
| Potencia | daño +1 | +2 | +3 | +4 | +5 | Pasiva real, obstáculos y acceso físico con contexto |
| Presencia | influencia/control | terror | influencia/control | influencia/control | influencia/control | Relación local/investigación, diálogo Bapthiste, **5 custodia por distensión de una reunión** |
| Protean | pista | garras | cobertura/escape | garras | cobertura/escape | Oscuridad refugio, Caso03; 3/4/5 aún no transforman el avatar/entorno de forma completa |
| Taumaturgia | pista | influencia/control | foco Vitae + pistas | transferencia resistida acotada | terror | Sello Passy y foco de tiradas, reserva real en 4; 1/2/5 abstractos |

Prioridad de este lote: cuatro vacíos de poderes de rango avanzado que no tenían efecto propio en la trama política de la conspiración. No se toca EP/47 C26.

## Rutas jugables
- Acto I, Hemeroteca, **Dementación 3**, detección de patrones en las ediciones: 1 Vitae, 16 min, Percepción/Investigación dificultad6. La percepción orienta el cotejo; el documento preexistente sigue siendo la prueba. Registra método propio y texto en dossier, no otra fuente ni acusación.
- Acto I, Túneles, **Animalismo 4**, percepción prestada: 2 Vitae, 20 min, Percepción/Trato con Animales dificultad7. Sólo permite contrastar el registro del entorno, no identificar pasajeros ni crear testimonios. Fallo presión+6.
- En fuentes ya confirmadas, **Ofuscación 5**: amparo sobrenatural compartido consentido (requiere confianza >=1, 2 Vitae, 18min). Éxito registra protección real y apoyo de facción existente, reduce presión3. No elimina pruebas, no da instrucciones reales. 
- **Presencia 5**, distensión de reunión (confianza >=1, 2 Vitae, 18min): éxito protección y respaldo, presión-2. No se presenta como imposición de un relato. Fracaso en ambas incrementa presión3, restringe intento y permite volver otra noche.
- Las rutas ordinarias documento/testigo/protección sobreviven sin poder. El mismo indicio comparte intento y XP original +2; el círculo usado comparte marcador nocturno con el cast general. No hay doble protección/facción ni XP, no se altera el requisito de las tres fuentes independientes ni se crea identidad. Disponibilidad visible junto al capítulo/actos anteriores y guardados compatibles.

## QA
`node tests/conspiracy-discipline-paths.test.js`, Node VM ocho módulos completos. Verifica catálogo 11x5, Malkavian intento fallido y uso de poder al día siguiente, Gangrel percepción sin testigo fabricado, Nosferatu protección con confianza, Toreador prohibición sin consentimiento/fallo y recuperación ordinaria, éxito Majestad, marcador compartido con cast, costes de Vitae, presión, XP único, guardado y ghoul ordinario/legado. Pendiente navegador integrado. La cobertura 55 en catálogo/efectos se conserva; no se afirma que toda Disciplina de mesa esté simulada con fidelidad.
