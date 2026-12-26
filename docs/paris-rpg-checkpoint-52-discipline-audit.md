# C52 — Auditoría de 55 círculos y siguiente corte de Disciplinas
**Referencia exacta:** develop/paris-rework @ 1dd0af19ba34f056dd7a7a5717ae8bc3fb2f788e; C50 congelado @ 2628a68ea039fe5eeac312f20ce7eb0f762abaf9. Fuentes: vtm-tactics.js y UI, vtm-world-powers.js y UI, mechanics, story, elizabeth, hunters-case, conspiracy, politics, city-consequences, hunters, stealth-chase, contacts, game, vitae. Auditoría y prueba independiente sólo, no código de juego. Nombres/efectos se refieren al registro del videojuego y no reproducen textos del libro. No certificar todos los poderes por número de entradas.
 
## Hallazgo central
11 disciplinas existen en sistema, 55 entradas. Todas tienen al menos un uso de juego en alguna superficie, pero muchos círculos son etiquetas distintas para un mismo token o un mismo skipAttack. En el motor TACT.cast real, con personaje de prueba y refugio vacío: 10 pasivas automáticamente útiles, 5 Celeridad bloqueadas fuera de encuentro, 7 círculos adicionales bloqueados por contexto y **33 círculos activables en refugio sin interlocutor/objeto**. Los 33 generan ventaja simbólica; 4 Ofuscación además producen reducción de exposición que UI aplica globalmente; una Taum3 también activa concentración personal diferenciada (preparación legítima, no debe prohibirse ciegamente). Por tanto 33 no equivalen a 33 bugs idénticos: señalar la descripción incumplida y el contexto indebido, no eliminar toda preparación personal.
- TACT exige personaje Vástago, nivel aprendido, salud>0, Vitae y un uso por círculo/noche (Celeridad por encuentro/round). Exige adversario para command, claws y Robo; Invocación verifica objetivo real y horario. Otras familias no exigen lugar ni objetivo; no hay coste de reloj fuera de combate salvo Invocación.
- WORLD: un menú genérico por disciplina, rank>=1, escena venue/shop/district, Vástago/salud/Vitae/no combate, 1 intento por lugar/noche; 8m; resistencia de mortal para mental/command/charm, exposición base por modo, cierre de recuerdo comercial al día siguiente. Tiene efectos materiales, pero no representa los cinco rangos; no contarlos como 5 poderes.
- Los otros módulos sí contienen vías narrativas de prueba concreta, coste, riesgo y consecuencia verificable: 12+ rutas de ST, ELI, HCASE, CONSP, POL, CIV, no duplicar. M.powerResult legado no tiene llamada UI encontrada en la revisión; no se cuenta como función real accesible.
- Caza usa Percepción+Callejeo, no un círculo directamente: pista especial puede consumirse como +1 dado, cobertura amortigua exposición, y ninguna de ellas elimina restricción de presa, dominio, límite o Bestia. No tratar un token como vía de alimentación propia. 
- C50 deliberadamente no tiene activaciones de Disciplina: sus dos capítulos admiten ghoul y Vástago sin Vitae con las mismas opciones ordinarias, y no usan niveles para obtener consentimiento. No prometer que ya aprovechan 11 disciplinas.

## Matriz de círculos (55/55)
Clave: **D** = efecto diferenciado real; **N** = vía narrativa/objetivo concreto existente; **G** = efecto genérico real sin distinción suficiente; **X** = descripción/objetivo no respaldado en menú táctico fuera de combate. Los costes son Vitae del registro TACT (no el coste de otra vía); 0 pasiva; salvo Celeridad y pasivas, límite por círculo/noche. Resistida dif6 de ataque y defensa en combate cuando se indica O. Una ficha real necesita rango correspondiente. 
| Disciplina / rango | Coste | Efecto real y contexto | Estado |
|---|---:|---|---|
| Animalismo1 Susurros | 1 | pista1 (Callejeo/caza indirecta); WORLD fauna/indicio, ST túneles y HCASE itinerario, POL vecinos | G/N/X en refugio |
| Animalismo2 Llamada | 1 | pista2, sin convocatoria ni fauna objetivo; sin ruta propia | G/X |
| Animalismo3 Reprimir Bestia | 1 | influencia1; combate O calma y skipAttack; no estado Bestia del objetivo | G/X |
| Animalismo4 Comunión | 2 | pista2 genérica; CONSP sendero vía concreta fauna, 20m dif7 | G/N/X |
| Animalismo5 Apartar Bestia | 2 | influencia1 y mismo skipAttack resistido que3; no transferencia/estado diferenciado | G/X |
| Auspex1 Sentidos | 1 | pista1; WORLD indicios, ST Hemeroteca y HCASE Refugio, POL/CIV consulta; caza indirecta | G/N; preparación no específica |
| Auspex2 Aura | 1 | influencia2; combate O lectura/preparación; ELI confrontación aura dif7 | G/N/X |
| Auspex3 Toque Espíritu | 1 | pista2; ELI apartamento/garaje y HCASE material en ancla concreta | G/N/X |
| Auspex4 Telepatía | 2 | influencia2 + preparación en combate O, no conversación/mente identificada | G/X |
| Auspex5 Proyección Psíquica | 3 | pista2, sin proyección, vulnerabilidad ni escena distante | G/X |
| Celeridad1 | 1 | combate 1 acción extra de ataque; iniciativa pasiva; WORLD marcha +35% resto noche rank1 | D |
| Celeridad2 | 1 | combate 2 extras; ST rescatar joven, 1 Vitae, riesgo visible, éxito/fallo | D/N |
| Celeridad3 | 1 | combate 3 extras; iniciativa hasta3, WORLD misma velocidad rank1 | D |
| Celeridad4 | 1 | combate 4 extras; no nuevo contexto de exploración | D |
| Celeridad5 | 1 | combate 5 extras (presupuesto, no garantiza impactos); 1 por round/encuentro | D, revisar balance no nerf ciego |
| Dementación1 Pasión | 1 | influencia1, combate O skipAttack; WORLD encargado mental resistido, impresión futura | G/N/X |
| Dementación2 Hechizar | 1 | influencia2, combate O mismo skipAttack; no percepción específica persistente | G/X |
| Dementación3 Ojos Caos | 1 | pista2; CONSP prensa compara versiones, dif6 16m, evidencia concreta | G/N/X |
| Dementación4 Voz Locura | 2 | influencia1 fuera combate, riesgo6, combate O skipAttack; no objetivo fuera | G/X |
| Dementación5 Locura Total | 2 | idéntico4 en efecto y coste, sin estado diferenciado | G/X |
| Dominación1 Orden | 1 | command O adversario, skipAttack; WORLD encargado, descuento/coste, impresión futura y Humanidad; ST confesión | D/N (limitaciones simplificadas) |
| Dominación2 Mesmerismo | 1 | mismo skipAttack que1, objetivo combate únicamente | G |
| Dominación3 Mente Olvidadiza | 1 | cobertura2 sin testigo/recuerdo; no modifica memoria concreta | G/X |
| Dominación4 Condicionamiento | 2 | influencia2 y O skipAttack; no relación/tiempo prolongado | G/X |
| Dominación5 Posesión | 3 | O mismo skipAttack de1/2, no cuerpo/mortal distinguido | G |
| Fortaleza1 | 0 | +1 absorción pasiva, incluye agravado; ST protección joven y curación ordinaria independiente | D/N |
| Fortaleza2 | 0 | +2 absorción | D |
| Fortaleza3 | 0 | +3 absorción | D |
| Fortaleza4 | 0 | +4 absorción | D |
| Fortaleza5 | 0 | +5 absorción | D |
| Ofuscación1 Capa | 1 | cobertura1; WORLD veil activo district, expira, no sprint, Hunters/Chase consultan; ST archivo | D/N; X si sin contexto |
| Ofuscación2 Presencia Invisible | 1 | cobertura2 y exposición−4 incluso refugio; no desplazamiento específico distinto | G/X |
| Ofuscación3 Máscara | 1 | influencia2, exposición−6; no aspecto/disfraz, combate O skipAttack | G/X |
| Ofuscación4 Desvanecimiento | 2 | cobertura3, exposición−8; no transición de persecución distinta | G/X |
| Ofuscación5 Encubrir Reunidos | 2 | cobertura2 exposición−10 sin grupo; CONSP amparo consentido reunión, 18m dif7, alivio local | N/X y G genérico |
| Potencia1 | 0 | +1 éxito daño no disparo, ST mostrar fuerza con riesgo, WORLD barrera sólo prep | D/N |
| Potencia2 | 0 | +2 daño, ST despejar conducto, éxito/fallo concreto | D/N |
| Potencia3 | 0 | +3 daño | D |
| Potencia4 | 0 | +4 daño | D |
| Potencia5 | 0 | +5 daño | D |
| Presencia1 Fascinación | 1 | influencia1 y O skipAttack; WORLD simpatía/consulta comercial, ST/POL/CIV/ELI diálogo con coste | N/G/X |
| Presencia2 Mirada Aterradora | 1 | influencia1 fuera, O terror skipAttack y risk6, sin intimidado fuera | G/X |
| Presencia3 Encantamiento | 1 | influencia2, O mismo skipAttack; no vínculo específico persistente | G/X |
| Presencia4 Invocación | 2 | objetivo vivo de venue, neutral conocido, horario10m, Carisma+Expresión dif6, referencia voluntaria una vez, sin premio automático | D/N |
| Presencia5 Majestad | 2 | influencia2/O skipAttack; CONSP reunión contener hostilidad, 18m dif7, alivio concreto | N/G/X |
| Protean1 Ojos Bestia | 1 | pista1; WORLD percepción y HCASE Refugio oscuridad | N/G/X |
| Protean2 Garras | 1 | combate solamente, claws=true; golpe agravado | D |
| Protean3 Fusión Tierra | 1 | cobertura3 incluso refugio, sin suelo elegible ni estado reposo | G/X |
| Protean4 Forma Bestia | 2 | combate solamente, misma claws=true que2, sin forma diferenciada | G (coste doble) |
| Protean5 Forma Niebla | 2 | cobertura3; sin transición de retirada; no objetivo fuera | G/X |
| Taumaturgia1 Sabor Sangre | 1 | pista1 genérica; WORLD ritual coste2, ST sello coste2; no muestra física exigida en TACT | N/G/X |
| Taumaturgia2 Furia Sangre | 1 | influencia2, O skipAttack; no manipulación de recurso vital de objetivo | G/X |
| Taumaturgia3 Potencia Sangre | 1 | concentración personal +2 dos tiradas compatibles/pista1, ST cotejo sello rank3 coste2 | D/N; legítimo auto, falta tiempo fuera |
| Taumaturgia4 Robo Vitae | 2 | O contra adversario activo: recupera hasta3 (neto máximo+1), skipAttack, único por target y noche, riesgo8; no inventa Vitae en vacío | D |
| Taumaturgia5 Caldero Sangre | 2 | fuera combate influencia1 riesgo8, dentro O skipAttack; no efecto sanguíneo propio | G/X |
 
## Costes, riesgos y comprobación de abuso
Prueba reproducible Node en docs/qa/audit-discipline-context.js, módulos exactos mechanics/story/tactics/world. Fixture propio (no perfil real): cada rango adquirido por separado, refugio vacío, 10 Vitae, salud7; se comprueba cast y recast. Todos los activos de refugio consumen su Vitae y bloquean reintento del mismo círculo (no se afirma gasto infinito). El problema es el efecto gratuito de contexto/tiempo, acumulación de distintos círculos y reducción global sin objeto. Ejemplo Ofuscación5: −2 Vitae, cobertura2, exposición−10 devuelta a UI aunque no exista grupo. Dominación3 y Protean5 generan cobertura sin testigo/suelo; Presencia5 y Dementación5 influencia sin interlocutor. Auspex1 produce pista1 que mechanics.modifiers consume en Percepción+Callejeo, añadiendo un dado a la caza. No elude dieta/caso de dominio/Bestia de por sí.
Combate real TACT.start + cast con RNG controlado: Dominación1/2/5 misma marca skipAttack con costes 1/1/3; resistencia consume y no permite repetir; Protean2/4 misma flag claws con 1/2 Vitae; Taum4 neto +1 máximo y límite objetivo/noche; Celeridad5 5 extras de ataque y recast de round bloqueado. Estas son discrepancias concretas, no juicio sobre manual. TACT.read genera preparación pero TACT.action no consume tokens de preparación como bonus directo de ataque; un texto de lectura táctica debe indicar efecto verdadero.
Probabilidad matemática de enfrentada dif6, netos no negativos, éxito estricto atacante>defensor, sin buffs/heridas (distribución exacta del dado del juego): atacante pool4 vs defensa4/6/11 = 38.5/25.9/9.8%; pool6 =55.4/41.0/17.8%; pool8 =68.4/54.7/27.6%. Contra enemigo protegido Bapthiste, mismo skipAttack más coste no mejora probabilidad si la ficha y atributo son los mismos. No convertir rank alto en éxito automático, diferenciar utilidad y condiciones.
WORLD riesgo base: éxito mental5/command8/charm2/ritual4/strength7, cover reducción hasta10 según rango; fallo resistido9/otro6. Interacciones mentales comerciales guardan impresión al día siguiente; Dominación1 prueba Conciencia. TACT resistido riesgo4; terror6, Taum4/5 riesgo8; UI aplica ritual Tremere y exposición. No todos los costes están alineados entre superficies (Taum1 TACT1 vs WORLD2, narrativa sello2); no homogenizar sin contexto. 
Los 33 poderes libres fuera de combate no tienen advanceClock excepto Invocación (que ya está correctamente limitada). No aplicar un cargo a pasivas. Una preparación personal debe mostrar propósito/coste temporal y no pretender haber leído una mente ajena.

## Propuesta técnica C21+ — corte pequeño con objetivos, no rediseño íntegro
**A. Contexto explícito del catálogo táctico y consistencia del resultado** (prioridad P0; primera iteración).
- Crear función pura de motivo/contexto compartida por catalog y cast, reutilizando powerContextReason e invocationContext sin alterar Invocación. TACT poder enfrentado sólo contra adversario actual con estado activo/health>0 en encuentro válido. No activar command/read/social/calm/terror en refugio vacío o mapa. Incluir restriction reason y remitir a acción contextual real (WORLD/escena) cuando exista. Para Celeridad, Potencia, Fortaleza y Taum4 conservar implementación existente, límites y coste. Taum3 preparatorio propio permitido y mostrar consumo/coste de tiempo fuera de pelea (propuesta 8m según WORLD, pendiente balance). Auspex1 preparación sensorial en un lugar válido sin objetivo puede ofrecerse como **preparación** claramente rotulada y no adjudicar prueba; si no hay rol/contexto de escena, no regalar pista para caza. 
- Para intel/cobertura/escape que prometen objeto, suelo, grupo o movimiento, distinguir una acción de escena/rol válida de mero token. No mostrar éxito de proyección, apariencia, transferencia, grupo cubierto o reposo sin titularidad/contexto. Si todavía no hay mecánica correspondiente, indicar «no disponible en esta escena; esta variante aún no tiene uso propio» y conservar alternativas ordinarias/de disciplina ya funcionales; no gastes Vitae por una descripción engañosa. Nunca bloquear ficha, nivel aprendido, entrenamiento ni guardado. 
- Ofuscación2–5: retirar reducción de exposición global *cuando no hubo una manifestación contextual verificada*. Mantener velo local actual y grupo Conspiracy consentido, no borrar informes ni ajustar retroactivamente exposición. El rango4/5 sólo recibe efecto local tras una interacción ficticia de juego respaldada, no texto genérico. No crear técnica de evasión real ni nueva ruta privada.
- En TACT.read, si se decide ofrecer lectura táctica real, proponer un marcador de encuentro y bono pequeño a siguiente acción pertinente, consumido en TACT.action; no almacenar token que sólo afecta futuros dados ordinarios sin avisar. Elegir una sola ruta de implementación tras prueba, no ampliar todas las familias a la vez. En esta iteración etiquetar el efecto actual con honestidad.
- No introducir clases de PNJ no corroboradas: Bapthiste es Vástago conocido; demás adversarios no asumir generación/identidad. WORLD mental exige encargado mortal y cercanía, conservar resistencia y consecuencias. Dismantling rank4/5 aún incompletos debe conservar combate válido pero no afirmar que realiza el nombre canónico.

**B. Dos alternativas concretas C50** (siguiente iteración sólo después de A y root/candidato):
- Caso05 Hemeroteca workfield, Dementación3 Los Ojos del Caos: patrón inconsistente en las dos versiones públicas. Percepción+Investigación dif6, 20m, 1 Vitae. Misma fuente communiqueScope, no prueba segunda, identidad/autor nunca. Ya existe analogía concreta en CONSP prensa, no copiar estado/bono.
- Caso07 Hemeroteca workfield, Auspex3 El Toque del Espíritu: cotejo de impresiones del objeto disponible y su material, no lectura mental ni propietario inventado. Percepción+Ocultismo dif7, 20m, 1 Vitae. Misma fuente archiveCopy; no transportar objeto ni identificar agente. Si objeto/copia no es una ancla de consulta autorizada, no se ofrece. 
- Extender descriptor de VTM_POST_VERDICT con powerRef {discipline,minRank,cost} e intención explícita; plan actual comprueba embraced, ST.initialDisciplinesPending, salud, contexto físico, Vitae antes de tirar, coste/tiempo en label; resolve revalida, deduce 1 incluso en fallo, mismo attempts key por fuente, sin XP/pista automática ni premio de otro caso. No crear otro módulo/menú. Ghoul, Vástago sin Vitae, build sin poder conservan todas las vías ordinarias. Si la manifestación es pública, no inventar riesgo gratis: optar por uso no manifiesto de percepción o usar riesgo ya descrito por el motor. 
- No implementar de golpe Forma Niebla/Fusión, Condicionamiento, Posesión o Proyección: requieren estados y escenarios físicos/narrativos propios. Próximo corte posterior: seleccionar **uno** (por ejemplo, Protean5 retirada de un encuentro ficticio con contexto válido y una decisión/estado real del combate; no igual a cobertura3 sin desplazamiento). Pruebas de balance de rank2/4 antes de proponer efecto propio de Forma Bestia; no inventar anatomía o estadísticas arbitrarias.

### QA de aceptación prevista para A/B
1. Barrido 55 rangos con refugio vacío, mapa, distrito, venue/NPC ausente, objeto elegible/no elegible y combate sano. Sólo autos legítimos o verdaderas acciones de contexto se habilitan. Sin objetivo, motivo claro, no tirada ni Vitae/minutos/tokens/exposición. Verificar no se oculta pasiva funcional.
2. Actual combate: mismo enemigo identificado, revalidación ronda/estado/HP, éxito/fallo enfrentado, costes iguales y rechazo de segundo intento nocturno. Investigar rank alto con efecto idéntico no afirmar diferenciación. Pasivas mantienen matemática C52.
3. WORLD: encargado presente/ausente o lejos, tipo shop válido, rango/gasto 1/2, fallo resistido e impresión siguiente noche; velo local presenciado por HUNTERS/CHASE sólo cuando estado existente, no descenso global sin contexto. Test antiguo velo guardado/refrescar y expiración natural.
4. C50 dos métodos nuevos: con rango insuficiente, Vitae0, ghoul, ausencia/ancla incorrecta, objeto no autorizado o intento anterior no habilitar; build elegible éxito/fallo real con 1 Vitae y 20m, recarga conserva intento/prueba, no repetir por forma ordinaria la misma noche ni sumar segunda referencia. Cierre +2PX sólo una vez y ningún crédito político/identidad/nuevo permiso. 
5. Migración: no resetear disciplinas ni xp, tokens/heat ya ganados permanecen; m.powerHistory/used existentes conservan uso; estados legacy de velo/invocación mantienen vigencia sólo bajo sus reglas actuales. Nuevo schema sólo si crea marcador real, sin eliminar guardados viejos; no reinterpretar una marca genérica como prueba/consentimiento de caso. Permitir cancelación de entrenamiento, descanso y rutas ordinarias. C41/C48 parser no cambia salvo nueva estructura justificada y pruebas backup/portable. 
6. Browser futuro: opciones visibles con motivo contextual, relojes y feedback real, sin duplicar pruebas de viaje/historia. No considerar certificado hasta CI y revisión de juego. 
