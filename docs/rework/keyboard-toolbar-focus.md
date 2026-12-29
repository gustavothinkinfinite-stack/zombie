# Atajos tras devolver el foco a un botón de juego

Base de auditoría: 12231733353c24d32badc7ca594314b91d561fd9 (#99).

El gestor accesible devuelve intencionadamente el foco a quien abrió una
ficha, diario o expediente. El probe de accesibilidad existente ya verifica
ese comportamiento con un navegador real. La escucha de teclado del juego,
sin embargo, descartaba todas las teclas cuando el control enfocado era un
botón o enlace. Así, después de cerrar la ficha o pulsar Guardar, WASD, flechas
y E dejaban de responder hasta volver a enfocar el mapa.

RED/GREEN local ejecuta el listener real y `moveStep` real en una escena
sintética: antes D no cambia la posición; después la modifica. No se altera
la gestión del foco, ni se fuerza el foco en el mapa; las teclas de movimiento
y los atajos sin activación nativa se conservan desde botón/enlace.
Espacio y Enter siguen activando el control enfocado; entradas de texto,
selecciones, modales y combinaciones del navegador conservan su protección.
El caso también se aplica al móvil con teclado externo.

El probe existente de diálogo se amplía (no se sustituye ni elimina ninguna
expectativa) para usar la UI real después de cerrar la ficha: E abre el
dialogo, Espacio abre la ficha, y WASD modifica la posición persistida tras
Guardar. La sonda se ejecutará en PC, horizontal táctil y vertical táctil.
No se dispone de Chromium local; la ejecución real de la ampliación queda
pendiente de un CI autorizado. No cambia el canon, el guardado ni la UI táctil.

Rebase para CI sobre C48A 92a96a518dfcd4680f9d4c7984ee9ea6cbcc9b7d:
se verifica además el recorrido real de Diario y Guardar, activación nativa
Enter/Espacio, tecla en un selector de apariencia sin interceptar ni mover,
y desplazamiento persistido desde cada uno de los tres botones. Las
protecciones y el aviso persistente de #102 se mantienen byte idénticos,
salvo el archivo de juego compartido donde sólo se cambia el keydown.
