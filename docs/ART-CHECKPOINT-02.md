# Hito arte: tres distritos y figuras vivas — 26/12
Integraciones reales en rama visual aislada: St. July, Passy y Bastilla, todos con imágenes originales 1586×992. El mapa lógico, colisiones, tiendas, NPC, salida, pose y estado permanecen en coordenadas 480×300. Rectificación por bandas para los dos nuevos distritos (la calle cambia anchura entre filas, sin alterar huellas). Imágenes originales PNG y versiones WebP a calidad 85 para navegador. Carga lazy por distrito y caché 960×600, con fallback legado. 
Tamaños fuente/optimizado aproximados en bytes: {"stjuly":{"original":2971716,"optimized":323172},"passy":{"original":2897634,"optimized":310896},"bastilla":{"original":3074820,"optimized":366771}}. Reducción de carga cercana al 89%, nunca cargar todos al inicio.

## Figuras
Protagonista y peatones de CITY activos usan renderer vectorial antialiased con cuatro direcciones, cabello, ropa, color y accesorios elegidos en VTM_APPEARANCE; no sustituye perfiles por un mismo retrato. Caminata articulada discreta, sombras y una marca dorada bajo el jugador. Los vehículos de decoración se atenúan cuando se solapan con personajes (no crean colisiones ni cambian rutas). Los demás NPC especiales/cazadores y retrato de diálogo aún requieren mejora; no se proclama conversión final. No se alteró ninguna regla, secreto, IA ni estado persistido.

## QA
Render real N-API Canvas 960×600 de la placa WebP, renderer de distrito, CITY.districtDraw y sprite de jugador: tres imágenes revisadas [St July](art-qa-stjuly.jpg), [Passy](art-qa-passy.jpg), [Bastilla](art-qa-bastilla.jpg). Antes de los renders definitivos se identificaron y corrigieron solapamientos de coche/peatón; aún se perciben leves transiciones de textura en el asfalto debido a rectificación. Los cinco distritos pendientes conservan fondo legado. Prueba de cobertura 144000 px, lazy scope, fallback, cuatro direcciones y restauración de contexto aprobada en harness Node con fuentes reales. No prueban UI de navegador, colisiones durante recorrido real ni fps; el candidato técnico debe ejecutarlo.

## Móvil
CSS de horizontal táctil ajusta canvas a 100dvh-64px, controles D-pad de 44px a derecha y barra de acciones desplazable. Estado permanece accesible debajo, no oculto. Pendiente comprobación browser táctil.

## Próxima prioridad
Retratos originales de interlocutores, interiores del club y residencia, representación visual de vigilancia/mascarada a partir de estado verdadero, otros distritos y señalización diegética. Evitar apariencia repetida de mapa: la topología existente exige mismas huellas, personalizar ambientes y materiales; en futura fase se podrán ampliar mapas con cambios coordinados de física y narrativa. Ninguna publicación en main.
