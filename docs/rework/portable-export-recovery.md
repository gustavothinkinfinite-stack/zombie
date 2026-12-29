# Recuperar un respaldo descargable cuando el principal no es portátil

Base original de auditoría: P4, `fd0855ff390d44bbe22702312992296fef8b96b9`.
Candidato local sobre P5 corregido: `8691b553385e9c17eb43945b320739570463e2f5`.
No se usaron partidas reales ni se modificó producción. El cargador local
V1 admite estructuras históricas parciales; el formato portátil exige,
entre otros campos, ficha y escena completas y reloj numérico. Ambos
contratos son útiles y se conservan.

## Defecto reproducido
Con un principal que el cargador local acepta pero que no satisface el
formato portátil, y un respaldo completo exportable, la acción DESCARGAR
PARTIDA intentaba serializar únicamente el principal y fallaba. No se
podía descargar la copia recuperable, aunque ya estaba disponible en el
mismo almacenamiento. La prueba utiliza un reloj con valor no numérico,
un dato histórico ausente y un nombre no aceptado por el validador
portátil para demostrar la diferencia de contratos. Son fixtures
sintéticos, no evidencia de corrupción en una partida de usuario.

## Corrección
Mantener la selección primaria habitual. Si no puede serializarse y el
cargador no seleccionó ya el respaldo, probar el secundario con el mismo
cargador/validador local y la misma serialización portátil. Si ambos
fallan, conservar el mensaje original. Si el secundario es válido,
devolver el indicador ya existente `fromBackup` para que la interfaz
diga claramente "Respaldo recuperable descargado." No se escribe,
borra, recupera ni modifica ningún dato al exportar. No cambia el
contrato de importación, el esquema ni las reglas narrativas.

## Verificación
- RED en la base exacta con el nuevo test Node; GREEN con el cambio.
- Prueba el módulo real y el callback real del botón DESCARGAR PARTIDA,
  verificando archivo, estado visible y conservación byte por byte de
  ambos registros. También conserva errores si ninguno es exportable.
- Regresiones anteriores de guardado, formas críticas y portabilidad.
- Sonda Chromium registrada en el contrato completo/fragmentado: 98 pruebas
  (33/33/32), sin eliminar ninguna de las 97 anteriores. Se incluyen sus
  diagnósticos; la sonda aún no se ejecutó en navegador local.

Riesgo distinto pendiente: dos pestañas simultáneamente activas pueden
competir por el principal (C42 sólo protege menú inactivo). No se
modifica ese comportamiento ni se prometen fusiones o sincronización.
