# T-H2 · Salón del Sheriff Ventrue — umbrales y pies (PREACTIVACIÓN)
Base exacta aba185cd8688ba0752d366d979fc9b11a790d8d3. Main 16e302fc difiere de esta base sólo .htaccess + workflow (ver comparación), no se toca ninguna rama activa.
## Evidencia y alcance
Las dos aperturas laterales **ya existían en la placa original** art-prototype/interiors/ventrue-house.webp: pasillo y carpetas a cada lado, detalle de veta/iluminación; el mapeo legacy comprimía sus segmentos de fuente x45..120 y x1498..1545 a sólo 7u cada uno. Los pies jugador se dibujaban +17.43u del punto físico. No inventar aperturas ni redibujar el salón. 
Propuesta: restaurar el detalle de las dos franjas inferiores de la placa original, a partir de y211, sin sobreescribir muebles (la huella mesa termina y210, la del aparador y211), sitial/Domitor/ventanas y acceso central intactos. Mapeo de recorte exacto en draft: x0,45,120,531→x0,17,68,153 a la izquierda; x1076,1498,1545,1586→329,426,463,480 a la derecha. Se amplía el segmento completo con marco para que el hueco de paso se lea en la escala de un acceso de aprox. 36u de la habitación R6 (referencia 1m a 36u/m; el salón legacy **no declara escala métrica**, no se cambia su física). Se reutiliza material original, dos patches cacheados una vez y dos drawImage por frame. No cambia ruta ni centro/radio semántico E (44,233 y436,233, r47), marker visible centrado x44/436 y253; salida París exacta. GroundAnchor sólo jugador Ventrue house, Toreador/garage previos preservados. Domitor sentado, muebles, objetos, textos y callbacks intactos. No nuevo asset runtime.
## QA
Renderer NAPI real, plate+avatar listos. Capturas before/after y crop de umbrales originales, móvil 522x326 y 368x230/fallback. Pixel diff en fondo+NPC sin avatar: 91505 píxeles distintos, **0** fuera de las dos franjas y>=422, x<306/x>=658 (960x600). Los otros seis clanes conservan PNG byte a byte: Toreador, Tremere, Nosferatu, Brujah, Gangrel, Malkavian. Física y objetos idénticos. 56/56 rutas P exactas y 35529 muestras .5u clearance11, cero choque; 72/72 centro/borde/paso de salida roles correctos, click fresh del Domitor termina (249.18440237676216,154.17310878027087) y el hint permanece hablar; París exacto. Fallback WebP bloqueado usa SVG anterior y rutas/roles intactos, no se reemplaza el fallback. No afirmar prueba Chromium real o modificación de save; antes activar gate real desde Ventrue fresh, hablar al Domitor/encargo, 2 objetos, puertas despacho/quarters y retornos, París, reload/fallback y 4 viewports. Regresión otros 6 clanes.
## Activación (sólo root/tech)
Tres reemplazos selectivos en vtm-noir-interiors.js threshold, vtm-graphics.js guard Ventrue y vtm-game.js groundAnchor player Ventrue. No P/C/no cambia data/IDs/guardas. Este commit contiene únicamente docs/QA/repro y draft; no aplica hunks. 
## Hashes SHA256
- basePlate: f7d2e64e5907536dc69610aada4507c5b0149c5d0c03958c3ff4d8d007e0e058
- interiorsBefore: 714292582792e263ddfe393ff856047bc5cef7f334f0cf1af4b8818ab1ea57b6
- interiorsAfter: 8dd79608e42331947a3bfc88b22c3a276fd0d0bb92da5f33d7b5a1e6de1efa10
- graphicsBefore: cefdf30bd4f3b7f56cfecdb16ce5831216b9f5d335e723b7df89beab38d73699
- graphicsAfter: 413ac602016b72529470f7751982b0fb583569aac28eb279ebbf930944907e4a
- gameBefore: a0ba61e31ce46dd209fe6c9bde2af8d8780718c571f8605e3cb64182c0781cd0
- gameAfter: 3ceac2d0866379da40c8469931efd1b5f180c10adda175f2ce5826edd60ba7b9
QA archivos (bytes originales subidos): 
d18864cd5972bd8598e726d70197919bfd4941af66bd20c5e7075f28ec069edf  /tmp/ventrue-TH2-before-after.jpg
23b8495f40083e48d96860bd8b7054877816d0ed725adcef31950c8f3bfd3689  /tmp/ventrue-TH2-crops.jpg
d1b5d61736d3adbd3a8339f2eb8923b16619ecebe65678b80ad10730964d3d02  /tmp/ventrue-TH2-mobile.jpg
93099523789711aef2065a276b8be5e7bda90b57ec336c5dc32324dfbf5639fb  /tmp/ventrue-TH2-small-fallback.jpg

## Reproducción
node tools/prepare-ventrue-salon-th2-payload.cjs | node tools/render-ventrue-salon-th2-preactivation.cjs
La composición se genera en memoria del renderer; QA /tmp/ventrue-TH2-*.
