# Guardado de pestañas activas: protección de la versión más reciente

Base exacta de la auditoría: `638f5470bdc8f894e21eb4a705b9329ac92840ec`.
C42 ya protege una pestaña en el menú; este caso utiliza dos pestañas
simultáneamente activas, con estados distintos en memoria.

## RED observado en módulos exactos
Los manejadores reales Continuar/Guardar/blur/visibilitychange y el
guardador real operan sobre almacenamiento compartido en RAM. Ambas
pestañas empiezan en noche 4. B guarda una partida en noche 5.
Los manejadores de A (aún activa en noche 4) devuelven el principal a
noche 4; después sustituyen el respaldo también por noche 4. Cinco
escrituras observadas y la noche 5 desaparece de las dos copias.
Se trata de una partida QA sintética, no de un incidente confirmado
en los datos de un jugador.

## Cambio acotado
La sesión local conserva el valor JSON original del principal que leyó
al continuar o antes de confirmar una partida nueva; nunca lo añade al
archivo. El guardado observado compara ese valor antes de escribir
el respaldo o el principal. Actualiza la observación sólo tras escritura
verificada. Si se detecta otra versión, no realiza escrituras y avisa.
La escritura normal/migración/recuperación siguen usando las reglas
previas; el contrato de lectura sin observación y guardado existente
se conserva para otros usos. La importación portátil no cambia.

La sesión obsoleta permanece en memoria. Menú permite abandonarla sólo
si hay copia guardada recuperable y el jugador confirma explícitamente
que se perderán los cambios locales sin guardar; revalida la copia
después de la confirmación. Si esta deja de ser recuperable, no navega.
Continuar vuelve a leer la versión vigente. No se fusionan estados ni
se elige silenciosamente cuál debe ganar.

Es una protección optimista local, no una transacción atómica entre
procesos: el navegador no ofrece compare-and-swap de localStorage.
Las revalidaciones reducen la ventana de carrera, pero no garantizan
resolver escrituras exactamente simultáneas. No hay sincronización
entre dispositivos, cambios de esquema, claves nuevas ni cambios al canon.

## Verificación
- RED/GREEN sobre los manejadores reales: ambas copias quedan intactas,
  cero escrituras en pestaña obsoleta; cancelación conserva memoria;
  salida confirmada y Continuar lee noche 5; nueva sesión puede guardar
  noche 6; no descartar si la copia desaparece durante la confirmación.
- Guardado normal de perfil vacío, recuperación de respaldo válido,
  confirmación de nueva partida con escritura concurrente, importación
  portátil legítima (archivado intacto, no se revierte con pestaña vieja),
  exportación y lectura posterior verificadas. Se prueba también
  revalidación antes del principal ante una escritura intercalada.
- Pruebas de guardado/creación previas adaptadas sólo para proporcionar
  observación/indicador inicial a las funciones extraídas; mismas
  expectativas y resultados. Sin cambios a expectativas de C42/#97.
- Sonda Chromium preparada PC y 390×844; carga fixture, B descansa de
  verdad por UI, ambas pestañas activas, eventos de ciclo de vida,
  mensaje, cancelación/aceptación del menú y recuperación. Pendiente
  registro/ejecución en el siguiente candidato autorizado; navegador
  local no disponible en esta auditoría.
