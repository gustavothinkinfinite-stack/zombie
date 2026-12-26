# Checkpoint 10 — equilibrio de progresión, Vitae y heridas

## Modelo reproducible
Ejecutar `node tests/progression-balance.test.js`. Se usa el motor real de tiradas (d10, éxito si resultado >= dificultad, cada 1 cancela un éxito), no una regla nueva. La DP exacta acumula neto de cada dado, limita Vitae en 2 prudente/3 habitual y calcula éxito y rendimiento esperado; no consume RNG ni ventajas al consultar el pronóstico.

| Dados efectivos (dif.7) | Éxito | Vitae habitual esperada | Vitae prudente esperada |
|---:|---:|---:|---:|
|1|40,0%|0,40|0,40|
|2|56,0%|0,72|0,72|
|3|65,2%|1,02|0,956|
|4|71,5%|1,288|1,134|
|5|76,2%|1,521|1,273|
|6|79,9%|1,720|1,385|
|7|82,9%|1,890|1,475|

El despertar cuesta 1 Vitae. Con penalidades de hambre (-2) y heridas (-1 o -3), los perfiles de dados bajos tienen riesgo de recuperación lenta; Ventrue está más expuesto porque sólo dispone de un lugar compatible por noche. La caza prudente reduce exposición esperada, pero sacrifica sangre por éxito alto y 10 minutos frente a habitual, de modo que no domina siempre. Urgente ahorra otros 10 minutos, a cambio de +5/+16 exposición y Conciencia. Noche estándar 20:15–06:00: 585 minutos antes de movimiento/acciones. Un intento habitual ocupa 25, una fuente de campaña 14; el jugador decide cuándo gastar tiempo.

Estrés: 100 semillas LCG por cada clan, 20 noches, salud7, sangre2 inicial, Voluntad4, Percepción2 + Callejeo2, una oportunidad en St. July incluso para Ventrue con preferencia compatible, sin aumentar dados por progreso ni simular viaje/guardias/Corte. Se ejecuta consumo nocturno, Frenesí, modificadores y caza real. En cada clan, 290 noches de 2000 con Vitae0 al despertar usando caza habitual sin inversión. Si se permite gasto elegido de Voluntad sólo con sangre<=2, bajan a 87/2000 (14,5%→4,35%). Es una comparación aislada en una habilidad sin modificador directo de clan; no prueba que las siete campañas tengan dificultad idéntica ni una garantía de recuperación. Los tests comprueban además diferencias de Frenesí Brujah, marcas Gangrel, apariencia/sigilo Nosferatu, tensión Malkavian, Ocultismo Tremere y restricción Ventrue; las debilidades de Toreador quedan en las pruebas previas de Vitae. 

## Ajustes implementados
* Menú de caza muestra dados efectivos y probabilidad de éxito. Usa clon del estado para no gastar fichas, poderes ni alterar save por revisar.
* Alternativa explícita de gastar 1 punto de Voluntad para sumar 1 dado; se cobra al confirmar el intento, no al consultar. Se preserva el coste adicional por fallo, Vitae máxima, restricción Ventrue, control de noche/lugar, efectos morales y de Corte. Verifica disponibilidad real antes de gastar. No autoexitos, comida gratis o evasión de consecuencias.
* M.huntResult ya valida la escena, combate y restricción Ventrue aunque se invoque directamente, igual a la UI.
* Fallo genérico de una Habilidad marcial antes desincronizaba Salud y el registro de daño del motor táctico. Ahora registra el daño efectivo (una herida, contundente o letal de arma de fuego), migra registro ausente como antes, no genera heridas estando ya incapacitado. Se conserva recuperación y valores existentes; no se recategorizan heridas viejas.
* No se ajustan costes de entrenamiento sólo por sospecha: el dossier principal ofrece entre 35 y 41 PX propios al cerrar los tres actos y final (9–12 pistas ×2, 3 actos ×3 y final ×8; no incluye otras misiones). Repetición de fuentes protegida. Cada clan tiene tres círculos iniciales; pasar de nivel 1 a 3 cuesta 15 PX, de 3 a 5 cuesta 35; nuevos poderes propios 10. Los rangos altos compiten con atributos/habilidades y acciones contextuales de diversos tipos. No se afirma equilibrio de combate completo sin sesiones con los 7 clanes. 
* Próximo: medición integrada de combate y trayectorias de progresión con personajes reales, fricción de viaje y partida móvil. Mantener opciones de reintento y pruebas de no duplicación, no alterar canon ni parámetros sin evidencia.

QA: prueba nueva y `hunting-approaches.test.js` ejecutadas con fuente real Node VM (secciones exactas del motor para el primero; archivos completos de mecánicas/vitae/story y corte). Sintaxis completa de los dos módulos verificada. Integración/browser por técnica; no publicar main ni modificar candidato.
