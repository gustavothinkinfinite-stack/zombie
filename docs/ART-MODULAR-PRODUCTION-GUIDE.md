# CRÓNICAS DE PARÍS — Guía de producción visual por módulos y rutas
**Estado:** documento de diseño; no altera código, geometría, guardados ni publicación. Elaborado después de la aprobación visual Passy P1A/P2. C14 exacto obtuvo QA 107/107 + Chromium según técnica, con promoción pendiente al momento de redactar. C15 recuperación crítica y C16 civiles continúan por sus propios gates. Los assets de Passy siguen dormantes y deben entrar sólo por autorización de integración separada.

## 1. La decisión de producción
No producir quince comercios ni catorce habitaciones a ciegas. El objetivo no es que todos los mapas tengan una pintura nueva, sino que cada recorrido jugable completo se perciba como un lugar coherente. Priorizamos una puerta real, calle transitable, recinto distinto, rol interactivo, NPC correcto y regreso físico verificable. No aumentar cobertura si un tramo central todavía tiene geometría contradictoria, entrada falsa o retorno fallido. Las composiciones antiguas que ya cumplen su función se conservan hasta un pase de medidas y QA.

**Familia común:** pictórico 2.5D noir parisino, materiales específicos, luz localizada, anatomía y escala consistentes. No reutilizar una habitación mediante sólo un cambio de color. Una nueva estancia debe diferenciarse de otra por al menos tres cosas: composición (eje, pasajes, proporciones), material dominante, fuente lumínica, elemento focal, mobiliario ligado a su acción. Evitar escenas de fantasía genérica, tronos o elementos de lore no corroborados.

## 2. Contrato de escala y lectura
| Elemento | Medida física / lógica | Presentación |
|---|---|---|
| Calle | 10 u/m; lienzo 480×300 = 48×30 m de planta, excepto límites de casco | No inferir distancia entre barrios a partir de este recorte. |
| Recinto | 36 u/m; ancho interior estándar 446 u = 12,39 m; profundidad 243 u = 6,75 m | Vista pictórica 2.5D; altura de muñeco aparente no equivale a altura métrica. |
| Adulto | Altura humana real de referencia ~1,7 m (17 u calle / 61 u interior si se dibujara vertical sin proyección); radio de colisión calle R5, interior R8 | R es holgura de colisión, no ancho literal; altura visual proyectada de adulto ~18–21 u calle / ~37–40 u interior en identidad actual. Revisar pies y sombra, no cambiar hitbox para agrandar dibujo. |
| Clearance | Calle 8 u (0,8 m), interior 11 u (0,31 m) de separación de centro a obstáculos en rutas probadas | Mantener obstáculos/espacio seguro, no introducir paso estrecho sin prueba. |
| Puertas | Interior 34 u (0,94 m) habitual; doble ceremonial propuesta 54 u (1,5 m). Gate Passy = 24 u (2,4 m). | La abertura, el umbral, escalón o pórtico deben corresponder a la ubicación interactiva, incluso hacia la cara oculta. |
| Pasillos | ≥36 u interior (1 m) habitual y más ancho en zonas de doble tránsito; 18–22 u acera (1,8–2,2 m) | Medir separación entre huellas, no el vacío aparente entre elevaciones de imágenes. |
| Escritorio / mesa | 72–96×28–40 u (2–2,67 m × 0,78–1,11 m), ajustar a tipo real | Objeto visual proyectado arriba del footprint, borde inferior a contacto. |
| Sillas / sofás | 22–32 u de ancho (0,61–0,89 m); sofá 72–98×30–34 u (2–2,72 × 0,83–0,94 m) | No usar un sofá enorme para rellenar vacío. Silla y mesa no deben bloquear acceso o testigo. |
| Biblioteca / mostrador | biblioteca 20–24 u de fondo (0,56–0,67 m), mostrador 28–40 u (0,78–1,11 m) | Módulos escalables por longitud sin estirar texturas ni patas. |
| Vehículos | Sedan Passy 47×18 u, limo 52×19 u; ruedas y silueta desde arriba | Muestrear envolvente completa en curva real; 103400 muestras por variante Passy sin salida de calzada. No trasladar coches a túnel interior. |

Calle medida mantiene marcha 2,2 m/s y sprint 4 m/s; este documento no vuelve a ajustar velocidad ni combate. Guía de referencia histórica: `docs/ART-SCALE-GUIDE.md`, C11/C12/C13/C14 y Passy P1/P1A/P2.

## 3. Biblioteca modular original: reutilizar materia, no copiar habitaciones
Cada fuente original se conserva editable en el repositorio, junto al contrato JSON y script de composición. Runtime recibe placa WebP 960×600 rectificada, una imagen directa por lugar, atlases de personajes necesarios y efectos existentes. No cargar PNG editables. Evitar art que no se usa. Las plantas y texturas que pueden reaprovecharse no se convierten en "prefab" arbitrario: el contrato de huella gobierna cada instancia.

| Familia modular | Componentes reusables | Aplicación legítima / variación |
|---|---|---|
| Institucional documental | estantería baja/alta, mesas de consulta, cajas, papel, imprenta, archivador metálico, lámpara escritorio, granito/limestone | Hemeroteca: papel viejo y madera. Archivo policial: archivos metálicos, luz blanca, mostrador oficial y lectura formal, no alfombra burdeos. Copistería/encuadernación: máquinas y trabajo manual, otra composición. |
| Residencial aristocrática | nogal, parquet, terciopelo, latón, sofá a escala, escritorio, sillón, vitrina | Passy residencial académico: pergamino, grimorio, registro. Ventrue estudio formal más frío. Anticuario presenta vitrinas y objetos en espacio estrecho, no una sala del regente. |
| Social nocturno | barra medida, mesas bajitas, banqueta, terciopelo, vidrio, cortinas, puerta de servicio, cajas registradoras | St. July: circulación clara barra–salida, luces ciruela y vigilancia pública. Bastilla: tablones, ladrillo, rojo oxidado, conversación y cartelería original, menos solemnidad. Cafés pequeños: reutilizar mobiliario, no club a menor escala. |
| Industrial / subterránea | hormigón, hierro pintado, ladrillo húmedo, armario, mesa técnica, bomba/terminal, cableado, cajas, canal físico | Saint-Denis: taller/galpón con puerta de carga y recorrido de vehículos. Túneles: camino seco con canal y galería técnica bloqueados, luz verde fría, goteos, no lluvia bajo tierra. Reparaciones/lavandería/almacén/electrónica: máquinas específicas según uso, no mismo mostrador universal. |
| Ceremonial | mármol mate, bronce, piedra tallada, columna, banco lateral, consola y escritorio protocolo | Elíseo: eje procesional plano, estatua, recepción lateral, Guardiana. No copiar Passy ni inventar altar/estrado/trono. Galería/notaría cercanas tienen escala comercial y funciones distintas. |

**Regla de reutilización:** reutilizar mapas de material, atlases anónimos, sombras, molduras de baja visibilidad y módulos de mobiliario compatibles. Una fachada/vestíbulo con acceso específico, personaje identificado, objeto de caso singular, plano físico y composición deben ser propios del recinto. La misma Juliette nunca representa otra comerciante. Las variantes anónimas C14A se utilizan sólo para personas sin identidad fija, nunca para sugerir afiliación, evidencia o culpabilidad.

### Luz y estado
1. Baked base localiza luz en lámparas, ventana, puerta, cartel, maquinaria o canal reales. Mantener penumbra legible.
2. Efectos runtime amortiguan/reflejan fuentes físicas y siguen reloj, estado público y opción FX existente. No animar ruido/grano aleatorio por píxel.
3. Una figura humana debe distinguirse a 18–21 u de altura calle y 37–40 u recinto; pie anclado, sombra bajo planta, no etiqueta que tape rostro.
4. La presión pública puede modificar intensidad ambiente, ocupación o giro visual existente, pero jamás revelar identidad oculta de cazador/testigo, pruebas o secreto. Goteos/condensación en túneles y lluvia sólo en escena exterior.
5. Evitar destellos o overlays constantes. Una sola señal destacada por decisión; HUD no obstruye entrada, puerta, conversación ni movimiento. Mantener contraste y control táctil.

### Roles visuales y accesos
- `workfield`: lugar de documentos/acción real. `display`: objeto visible e inspeccionable. `npc`: persona, no mesa de documentos. `exit`: puerta física independiente, retorno al ancla de origen. `clerk/clue/shelf`: comercio. Mantener IDs, horarios y reglas existentes. Los marcadores se pueden desplazar sobre el mueble con metadata `marker`, nunca su alcance real.
- Si una cara de edificio está oculta por el techo, el acceso se representa con vestíbulo/umbral/peldaño visible o apertura física con receso de techo, P1A ejemplo. No inventar puerta falsa por estética.
- Distribuir acercamientos a ambos lados cuando la acción lo requiera. El jugador no debe tocar mueble con su centro ni atravesar pared o sofá.
- Para el arte de un personaje identificado, conservar retrato canónico, rasgos y vestimenta conocida; fuente de cutout de pie o sentado propia. El diálogo no adopta rostro de otra identidad.
- Nada en la decoración debe resolver por sí solo una prueba no obtenida: libro cerrado, expedientes genéricos, máquina/terminal sin texto revelador; el estado de diálogo autoriza información.

## 4. Inventario de barrios y siguiente corte
Topología T.neighbour (coordenadas lógicas 3×3, hueco sureste). Ver diagrama. Cada conexión es real y reversible; las flechas no constituyen camino narrativo obligatorio.

| Barrio | Vecinos exactos | Estado visual / dirección próxima | Recinto y rol conocido |
|---|---|---|---|
| Hemeroteca | N Passy, E Bastilla, S Archivo policial | calle doble T medida C11, venue C13, librería C14 QA verde. Mantener. Taller encuadernación pendiente cuando toque caso papeles. | Dupont, documentos, librería Juliette. |
| Passy | E St. July, S Hemeroteca | P1A calle L, jardín y puerta norte preparada; P2 residencia aprobada, dormante. Siguiente activación por separado luego de C16+. | Marcus, documentos independientes de John, grimorio. Anticuario y conserjería aún legacy. |
| St. July | W Passy, E Elíseo, S Bastilla | placa pictórica existente; volumen boulevard/T con entrada de club real y pasaje de servicio, no cruce copiado. | Isabelle, barra, referencias documentales/testimonio. Floristería y café. |
| Archivo policial | N Hemeroteca, E Túneles | placa pictórica existente; L institucional con mostrador real, entrada pública y oficina de documentos, no mansión. | Encargado/archivo, registro, Claire según estado del expediente. Cafetería/copistería. |
| Túneles | N Bastilla, W Archivo policial | placa pictórica previa, separar calle de acceso de verdadero recinto industrial; no coches dentro. Propuesta A. | Ingrid, terminal, registros, presencia/roles públicos por estado. Almacén/electrónica. |
| Saint-Denis | N Elíseo, W Bastilla | placa industrial previa; calle de carga con muelles, taller, flujo real de vehículos. Auditar primero garaje de caso ya pictórico. | John en su ubicación/estado correcto; acciones de vehículos y expedientes. Lavandería/reparaciones. |
| Elíseo | W St. July, S Saint-Denis | pictórico previa; plaza/entrada ceremonial, no misma cruz. Venue pictórico legacy: alternativa B sólo medir/recomponer si QA justifica. | Guardiana, estatua, protocolo/audiencias. Galería/notaría. |
| Bastilla | N St.July, E Saint-Denis, S Túneles, W Hemeroteca | único cruce pleno legítimo; esquina irregular/plaza de bares, no repetir planta y props. Auditar refugio de caso ya pictórico. | Lucien, carteles/conversaciones. Bar/estudio música. |

## 5. Rutas prioritarias por jugabilidad existente
Se **prioriza recurrencia de roles en código**, no una estimación de tráfico real ni un orden obligatorio. Revisión de branch RPG exacta `99c9009ab980175bdfa1e56b9dc379aa281b381a` (archivos de fuente e IDs abajo). Los contenidos no son prueba de que una partida completa con todas las migraciones esté aprobada; E2E lo demuestra.

1. **Cerrar investigación central.** `vtm-content.js` fuentes: `policia`, `stjuly`, `hemeroteca`. Hemeroteca piloto casi cerrado, St.July y archivo son siguientes candidatos a medir. Camino jugable comprobable: mapa → barrio → venue → registrar rol correcto → salida → mapa/vecino. Art diario de St.July existente, evaluar si necesita sólo geometría y ajustes. Archivo policial tiene más recurrencia que locales ambientales.
2. **Trama subterránea y ciudad reactiva.** `vtm-arcs.js`: Ingrid (Túneles→Policía), Lucien (Bastilla→Saint-Denis), Isabelle (St.July→Passy). `vtm-hunters-case.js` roles/lugares de búsqueda `tuneles`, `saintdenis`, `policia`; el diseño muestra señales públicas, no identidad de perseguidores. Propuesta A diferencia Túneles. Después cazar/alimentar, testigos y retorno sin romper navegación.
3. **Residencia y corte.** Activar Passy P1A/P2 tras gate, luego Elíseo si recorrido de audiencia/protocolo lo justifica. `vtm-conspiracy.js`: acto 1 en `policia/hemeroteca/stjuly/tuneles`, acto 2 en `tuneles/bastilla/stjuly/saintdenis`, acto 3 en `passy/hemeroteca/policia/stjuly`; el flujo de corte/audiencia usa Elíseo. No pintar revelaciones.
4. **Elizabeth Parker / interiores de caso.** `vtm-elizabeth.js` lugares Passy, Hemeroteca, Policía, Elíseo, Saint-Denis, Bastilla, Túneles. `vtm-case-interiors.js`: `case-apartment` Hemeroteca, `case-garage` Saint-Denis, `case-hideout` Bastilla, geometrías propias y pintura anterior. Auditar medida y posiciones reales de cada objeto antes de redibujar; reutilizar si ya encaja. No revelar trama visualmente.
5. **Recorrer expedientes secundarios por cadena, no por lote gráfico.** Las cuatro cadenas de `vtm-local-cases.js` tienen exactamente cuatro establecimientos. Orden siguiente se elige por continuidad narrativa y evidencia QA, no por color de la habitación.

| Cadena existente | IDs de comercio, en orden de definición |
|---|---|
| Entregas | passy-conserjeria → stjuly-floristeria → saintdenis-lavanderia → tuneles-almacen |
| Papeles | hemeroteca-libreria → hemeroteca-encuadernacion → policia-copisteria → elysee-notaria |
| Vehículos | stjuly-cafe → saintdenis-reparaciones → policia-cafeteria → bastilla-bar |
| Objetos | passy-anticuario → elysee-galeria → bastilla-estudio → tuneles-electronica |

Inventario por tipo: 3 cafés/bares (StJuly café, Bastilla bar, Policía cafetería); 2 comercios de exposición (Passy anticuario, Elíseo galería); 3 oficinas (Passy conserjería, Elíseo notaría, Policía copistería); 1 librería ya medida; 1 floristería; 1 almacén; 5 talleres (Hemeroteca encuadernación, Bastilla estudio, SaintDenis lavandería/reparaciones, Túneles electrónica). Los módulos de mostrador/estante/cabina de trabajo se ajustan a actividad y escala. No hay motivo para producir los quince restantes sin probar la próxima cadena.

**Residencias de clanes:** siete salones pintados C08, entrada real y 14 transiciones estudio/cuarto comprobadas; estudio Ventrue medido C12, dos recintos Toreador pictóricos anteriores; otros 11 recintos asociados permanecen legacy/art pendiente. Priorizar sólo los que aparezcan en inicio o retorno de una ruta probada; mantener creación y siete identidades de clan.

## 6. Dos conceptos contrastantes (propuestas preliminares, no contratos activos)
Ver `art-concepts-tunnels-elysee.svg`, JPEG y `art-concepts-geometry.json`. Planos editables, no assets runtime. Misma escala 36u/m, mismos roles; local BFS rejilla 2u con clearance11 confirma conectividad de las cinco aproximaciones por recinto y ninguna huella de mobiliario se solapa. No equivale a aprobación P.path, navegador o migración.

**A. Túneles — cámara seca de servicio.** Canal lateral bloqueado de 48 u (1,33 m) y galería de tuberías 38 u (1,06 m) delimitan una banda central transitable. Mesa de registros a izquierda (2,58×0,94m) y terminal a derecha. Bomba aislada, almacenamiento realmente bloqueado. Ingrid en espacio independiente y puerta sur de 0,94m. Hormigón húmedo, hierro envejecido, verde grisáceo, luz técnica fría y escasos focos cálidos. Diseño longitudinal industrial, no vía urbana. Iluminación localizada y vapor discreto sin lluvia. Contrato final requiere comprobar acceso y puerta desde barrio, roles y estado público; no se añade salida subterránea secreta.

**B. Elíseo — salón axial de protocolo.** Doble puerta sur propuesta 54 u (1,5m), eje central plano de mármol/incrustación, estatua sobre plinto 44×36 u (1,22×1m); columnas ~0,56m de huella, bancos laterales, escritorio de registro a izquierda (2,36×0,94m), Guardiana en punto independiente. Luz cálida sobre piedra y bronce, contraste de sombra fría; circulación deliberadamente ceremonial y abierta, no estudio de Passy. No trono, altar ni elevación de combate nueva. Propuesta sólo si la sala pictórica actual no pasa medición/lectura.

## 7. Pipeline de implementación y QA por lote (orden obligatorio)
1. **Elegir un tramo de ruta** (no un listado de 10 locales): objetivo, puerta, vecino, role IDs, horario y retorno actual. Verificar código e identidad canónica con RPG.
2. **Contrato ya probado:** plano con huellas/puntos/clearance, rutas P.path reales, envolvente de coches si hay calle, colisiones, puertas y origen/retorno. No dibujar pasillos que no existen. Los casos/rooms mantienen IDs. Reservar presupuesto de transición entre exteriores/interiores.
3. **Composición dueña del plano:** fuente de terreno y módulos originales; composer lee JSON único, sin duplicar la geometría a mano. Escala visual proyectada separada de plantas. Guardar PNG/cutout/texture editables + script; WebP directo de 960×600, mapa de elementos, referencia antes/después. Preservar arte aprobado previo.
4. **Runtime aislado:** carga perezosa del lugar/actor, fallback con exactamente misma geometría, no cross legacy si layout medido. Cache de placa y atlases, efectos sin asignar canvases por frame. Presupuesto guía: placa ~80–180KB, cutout identificado ~50–80KB, sólo assets visibles cargados; C14/C14A/Passy demostraron estos órdenes. No eliminar fuentes de repo; excluir originales y dormantes del demo.
5. **QA visual real:** mostrar actor pintado con máscara y pie en planta, NPC exacto, iconos separados del cuerpo, entrada y retorno física, objeto interactivo y estado de horario real. Antes/después, overlays de huellas, prueba de contraste y cámara. Fallback distinguido explícitamente, no presentarlo como resultado final.
6. **QA técnica:** todos los pares dirigidos de aproximación; recorrido real continuo sin teletransportar estado, cruces y retornos inversos, save migration y fallback bloqueado, roles y testigos/horario, móvil 844×390/568×320 y vertical, teclado/foco sin recorte ni scroll obstructivo. Evaluar p95 y carga en lab throttle, no prometer rendimiento de hardware no probado. Integration green exact SHA y root gate; no publicar por la rama artística.
7. **Revisión crítica:** si falla escala, puerta, orientación, navegación, identidad o lectura, corregir antes de ampliar cobertura. La única ampliación siguiente se decide por la ruta de mayor valor todavía no cerrada.

## 8. Fuentes consultadas (repositorio privado, no referencias a arte externo)
RPG snapshot `99c9009ab980175bdfa1e56b9dc379aa281b381a`: `vtm-content.js`, `vtm-npcs.js`, `vtm-arcs.js`, `vtm-districts.js`, `vtm-shops.js`, `vtm-local-cases.js`, `vtm-elizabeth.js`, `vtm-case-interiors.js`, `vtm-conspiracy.js`, `vtm-hunters-case.js`. Evidencia de geometría y arte: C11 a C14A; Passy P1A/P2 `6264eb6157d17c1500bc566e5cadd2b86d283da6`. No se agregaron imágenes protegidas ni lore externo. Estado de QA de rutas debe cotejarse con integración exacta antes del próximo corte.
