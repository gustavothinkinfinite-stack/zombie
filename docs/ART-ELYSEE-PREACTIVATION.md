# Elíseo E1 — recinto ceremonial PREACTIVACIÓN
Prototipo aislado de recinto existente `venue:elysee`, no barrio nuevo, no cambio a calle, guardados ni lógica, no activación runtime ni publicación. Conserva antigua placa pictórica `interiors/elysee-venue.webp` para contexto legado. Se prepara nueva placa/directa únicamente cuando se registre contrato medido en un futuro candidato aprobado.

## Identidad, composición y protocolo
El salón anterior era suntuoso pero los sofás/mostrador grandes compartían geometría genérica y faltaba una estatua coherente con el rol real. La propuesta dibuja un salón parisino neoclásico de luz ceremonial, distinto del hogar de Passy (nogal/parqué/burdeos) y de Hemeroteca (archivo/madera): mármol claro mate, eje de pórfido, columnas estriadas, bronce viejo, bancos laterales enfrentados al eje y una estatua alegórica original sin símbolo de clan. Un vestíbulo de doble puerta, zona de espera a ambos lados, registro/protocolo lateral y eje central libre forman zonas reconocibles dentro de una sola estancia, sin inventar sala o salida adicional, trono o elevación.
- La inscripción ÉLISÉO se apoya en placa de bronce oscura integrada al muro, no un cartel flotante que tapa acciones. Umbral de doble puerta físicamente abierto y piso oscuro de contraste para SALIR. Marker de registro y estatua desplazados visualmente fuera del cuerpo del jugador.
- Guardiana del Elíseo: exacta identidad existente, cabello oscuro recogido, expresión severa, velvet burgundy bordado, cravat/broche. Cutout de pie original cotejado con retrato canónico ya existente; retrato no modificado. La etiqueta lleva borde sutil oscuro cuando la Guardiana está sobre mármol claro. La figura se selecciona sólo por ID exacto, groundAnchor y no sentado; la llamada real de venue usa master:true,seated:false (aprendizaje C18 Marcus). No sustituir otros NPC/domitores ni hacer aparecer Guardiana fuera de su estado/horario.

## Medidas y roles
36 u/m, R8, clearance11, bounds 446×243u = 12,39×6,75m, puerta doble 54u = 1,5m (misma interacción rango24). Spawn 240,247, puerta240,278, approach240,267. Cuatro columnas físicas de 20×20u (.56m); banco lateral 26×72u (.72×2m, orientado hacia eje), estatua/plinto44×36u (1,22×1m), escritorio protocolo85×34u (2,36×.94m), silla24×24u, consola57×24u. Alturas aparentes de columnas/estatua son proyección de elementos verticales sobre huellas, no alturas métricas del plano. Las columnas están en alas laterales, eje esencial despejado. QA browser futura debe verificar profundidad visual y circulación junto a bases/bancos, no correr a través de pilares ni parecer atravesarlos.

Roles actuales conservados: workfield (152,216,r30) registro/consulta documental; display (240,100,r30) estatua; npc (315,107,r32) Guardiana fija cuando se encuentre presente; salida. Marcadores opcionales en (184,183)/(264,82), únicamente dibujo. No solapamientos físicos. RPG confirmó Guardiana 20–04, autorización y tiempo mínimo >=20m para EP47 via rol npc (C42) intactos; Élodie caso Elizabeth sigue interacción semántica existente, no actor ni rol extra; C50 no añade Elíseo. No nuevo objeto que anticipe evidencia.

## Verificación y fuente
Precontrato `docs/elysee-venue-precontract.json` exacto, local grid2 cinco aproximaciones conectadas y huellas sin solapamiento; técnica P.path real confirmó 30/30 pares clearance11 (incluye conversación 315,129) y N roles exactos. Local Node draft verifica medidas, roles, markers, true direct source sólo cuando layout presente, legado sin layout intacto, exact identity Guardiana con flag master real, fallback mismo plan. N-API actual G.drawVenue, G.character, glifos, C10 avatar pintado/mascara, Guardiana cutout y atmósfera; assertions comprueban placa 960×600, actor exacto y avatar atlas 176×256. Captura alternativa con fuente bloqueada confirma fallback mismo contorno de 10 muebles, actor/roles siguen. Móvil reducción 522×326 y 368×230 legible; aún no E2E browser/mobile.

Placa nueva 960×600 WebP (~142KB), Guardiana WebP (~61KB); cinco fuentes originales de recinto en `art-prototype/interiors/venue-source/elysee/` y original de Guardiana en characters. `tools/compose-elysee-venue.cjs` lee JSON de layout y originales, rectifica al piso/doble puerta, reproceso bit-idéntico comprobado. Ningún asset externo/copias protegidas ni fuente runtime pesada. 
Propuesta de activación futura `docs/elysee-venue-activation-draft.json` tiene hunks mínimos (layout, directo sólo cuando medido, ID exacto, contraste etiqueta, pools físicos). No reemplazar módulos integrados wholesale. En futura integración verificar P/N/entrada/retorno/migration, NPC y workfield y estatua, horario/autorización real, fallback, movimiento junto a columnas, móvil y rendimiento; C18/C19/C20 y Túneles gates por separado. Excluir WebP dormantes y PNG fuente del demo hasta activar.
 
Evidencias:
- `docs/art-qa-elysee-ceremonial-runtime-preactivation.jpg`
- `docs/art-qa-elysee-ceremonial-layout-preactivation.jpg`
- `docs/art-qa-elysee-ceremonial-comparison-preactivation.jpg`
- `docs/art-qa-elysee-ceremonial-guardiana.jpg`
- `docs/art-qa-elysee-ceremonial-fallback-preactivation.jpg`
- `docs/art-qa-elysee-ceremonial-mobile-preactivation.jpg`
- `docs/art-qa-elysee-ceremonial-sources-preactivation.jpg`
Congelar para root. Nada se ha registrado ni publicado.
