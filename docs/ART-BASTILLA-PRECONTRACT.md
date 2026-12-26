# Bastilla B1 · precontrato espacial sobre C23B

**Sólo preactivación.** Base exacta `6ba8f95ff4b839049979f8343be7288c59b15f40`. Captura de presión C23B muestra el cruce genérico, autos vectoriales, iconos de entrada sin vestíbulo y mobiliario sin escala. No tocar runtime, otra rama o datos. El barrio pertenece a una red de **8 distritos y 4 vecinos directos**, no ocho salidas.

## Geometría
Campo 480×300u a 10u/m (48×30m), R5, clearance8, avatar proyectado escala0.43 y civiles0.39 (no altura real planimétrica). Calzada de 6,4m: dos tramos E/O **desfasados 46u=4,6m**, encuentro en S/Z, enlace N desfasado hacia St.July y S hacia Túneles. La plaza abierta 16,6×6,6m está al sureste sobre acera, no es otro cruce simétrico; permite lectura de terrazas y consultas. Aceras principales 2,0–2,4m, paso de peatones sin pisar vehículos. O Hemeroteca (39,174), E Saint-Denis (441,128), N St.July (364,62), S Túneles (192,267), inversos existentes. Mapa (148,267) es retorno global, no una quinta calle/vecino. Spawn (148,216), separado de acciones.
- NO crear nuevo destino ni mover centro del atlas.
- La manzana NW (17,6×7,8m) tiene frente sur: venue existente discreto, graffiti real en muro, sin nombre nuevo ni señal de sociedad secreta.
- Al sur de la avenida oriental, plaza de 166×66u con patio de dos mesas/café, banco y macetero de huella exacta. Cuerpo de mesa + sillas (2,0×1,8m y 1,8×1,6m), banco 1,6×0,6m, macetero 1×1m, no muebles gigantes. Portales de Le Verre Fêlé y Estudio de música al norte de la fila al sur: deben mostrarse porche/vestíbulo y escalón real desde acera, no flecha sobre tejado.
- Puertas/roles confirmados por RPG: Lucien en venue NPC, workfield Caso02/Caso05, display de caza en venue o atlas (no inventar ancla de caza callejera), salida. Caso hideout sigue acceso semántico desde expediente. En calle, dos notas existentes `graffiti` y `bar`, dos comercios `bastilla-bar` (Sofiane Petit) y `bastilla-estudio` (Zoé Martin). Ningún nuevo actor, nombre, pista, refugio ni identidad de observador. Rótulos físicos sólo públicos.
- CITY conserva exactos dos eventos de Bastilla (terraza y persiana) en aproximaciones válidas; CIV witness/patrol anclados sin superar rangos T ni atribuir a personas identidad oculta.
- **REACT** C23B hardcodea scene, witness, suspect, officer en visible(); es necesario al activar usar `layout.reactive[id]` con los mismos cuatro IDs y sólo cambiar posición, conservar etapas, textos, flags, memoria, reloj y lógica de resolución. No confundir con REGIONAL (Bastilla usa REACT propio). El dibujo futuro hará agentes y civiles en estilo pictórico y groundAnchor con marcador de situación pública; no revelar identidad más allá de lo que visible() ya establece.

## Medidas y verificación física
JSON `docs/bastilla-layout-precontract.json`. Con P real C23B inyectado únicamente en memoria:
- 19 puntos (spawn, 6 anclas, 4 vecinos, 2 eventos, 2 CIV, 4 REACT), 342/342 pares dirigidos, exact endpoint, segmentos muestreados 5% clearance8; 0 choque.
- 1401 muestras de 4 líneas de peatón incluyendo desplazamiento lateral ±4u (radius4), 0 colisión.
- Tres rutas decorativas W→E, E→W, N→S con fillet del runtime, 46215 muestras de huella rotada máxima 47×19u (4,7×1,9m; 15 puntos por posición, step0,5u), 0 fuera de calzada. Vehículos nuevos de 3 variantes overhead compact/taxi/sedan coherentes, sin marcas comerciales, sólo estética.
- 10 exactos roles/gates T.nearby, 4 inversos correctos, cero eventos/CIV/REACT interceptados por T.nearby en sus centros. Técnica debe verificar rango/guardado real y retorno de mapas durante activación.
- `tools/probe-bastilla-precontract.cjs` usa fuente P/T/K layout C23B, sin modificaciones runtime. Preflight local real en memoria, no browser integración.

## Arte planificado
Texturas húmedas piedra/adoquín, ladrillo tiznado, estuco y metal; luces ámbar de café y granates apagados, neón muy discreto de música, graffiti abstracto sin texto inventado. Mantener contraste legible de acera/rodadura, árboles y mobiliario no falsamente bloqueantes. La escena nocturna no puede tapar vías de paso. Materiales y recortes de arquitectura se componen respetando huellas de JSON; no usar imagen de una cruz genérica ni deformar proporciones. Fallback futuro exacto de este layout (no Hemeroteca). 
No activar hasta revisión root, técnica y gate de corte; T1/E1/Cuaderno continúan congelados. `art-qa-bastilla-precontract.jpg` es diagrama, no escena final. `art-qa-bastilla-before-c23b.jpg` es captura real diagnóstico C23B.
