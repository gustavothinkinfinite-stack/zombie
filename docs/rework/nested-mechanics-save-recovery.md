# Recuperación de guardado v1 con estado mecánico inválido

Base de auditoría: ce0ea513856e888da8157edfd380a6dd65a76b82 (#104).

## RED
En una copia sintética el principal contiene JSON válido y un mapa
`mechanics.tokens` dañado (cadena en vez de objeto). El lector anterior
admite ese campo. Durante Continuar, el método real VTM_MECHANICS.init,
invocado por expandSave, intenta escribir un contador sobre la cadena y
lanza TypeError. El manejador ya había asignado game; un blur o
visibilitychange posterior utiliza el guardador real sobre ese estado
incompleto y copia el principal inválido al respaldo antes de escribir.
La prueba reproduce que se pierde la copia válida. No hubo un incidente
confirmado en información de un jugador; fue una prueba de corrupción.

## Corrección
El lector valida los dos mapas mutables de mecánicas (tokens/used).
Ausencia y null, que el motor normaliza en v1 antiguo, siguen permitidos.
No hay formato v1 conocido donde un booleano, número, cadena o lista
represente estos mapas; se rechazan esos valores en vez de reiniciar o
perder silenciosamente el contador de recursos.
Un mapa ilegible ya no puede pasar a la migración, y se usa el flujo de
recuperación existente con confirmación previa. No se resetea, fusiona ni
inventa un contador; se conserva la copia anterior exactamente.

Si una excepción de entrada imprevista aparece en otro módulo, se limpia
la referencia a la carga incompleta y se permanece en el menú con un
aviso visible y accesible. No se permite que los eventos del navegador
guarden ese estado huérfano. No cambia el formato, las reglas ni la
protección entre pestañas de #99, el aviso de #102 ni teclado #104.
Esto no declara validados exhaustivamente todos los formatos corruptos;
la defensa genérica evita contaminar las copias ante un fallo de entrada.

## Pruebas
RED/GREEN local usa lector/guardador reales, M.init real y manejadores
Continuar/blur/visibilitychange reales. Prueba daño, recuperación con
consentimiento, cancelación, 10 formas anidadas inválidas, legado
ausente/null, rechazo de importación antes del preflight, exportación
desde respaldo, excepción no clasificada (inyectada) sin escritura,
y nueva entrada válida. Regresiones guardado/teclado/aviso íntegras.
El probe existente de menú se amplía sin eliminar casos: PC y móvil
390×844, restauración real desde copia, cancelación sin escritura,
excepción de migración inyectada en página sintética, contador exacto
de escrituras (cero al cancelar o fallar la entrada, sólo principal al
recuperar), mensajes accesibles
y reintento. No hay Chromium disponible localmente; pendiente CI.
