# C53A · Potencia de la Sangre y final de la noche

Base exacta: 104c80d56ec65e59db0fb482e875c9cc59f96e01.

La concentración personal de Taumaturgia III requiere ocho minutos en refugio o zona de trabajo. Otorga dos cargas compatibles, una ventaja de pista, consume una Vitae y registra la obligación ritual habitual. El avance real reinicia la preparación al amanecer: comenzar a las 05:52 o 05:53 entregaba el mensaje de dos cargas, pero la partida ya estaba en la siguiente noche, sin ninguna carga. Con el coste del despertar adicional se perdían dos Vitae y se registraba la obligación. No se trata de un cambio a la hora límite de otros poderes que sí conservan sus resultados al llegar el alba.

La misma comprobación de contexto que utiliza catálogo y ejecución exige tiempo nocturno estrictamente superior a ocho minutos; el motivo explica por qué no se permite terminar al alba. Se valida antes de gastar Vitae, registrar uso o ejecutar consecuencias. El callback capturado de esa concentración también comprueba el minuto, además del personaje, noche, escenario y recinto originales; una opción vieja no ejecuta otra situación. No cambia ninguna otra disciplina, el coste, las dos cargas, la ventaja de pista, las obligaciones ni el cambio normal de noche.

RED: la nueva prueba UI falla en el límite 05:52 con el código anterior; el reproductor conserva la función de reloj extraída exactamente del código, con los hooks no relacionados de la ciudad sustituidos por stubs, y usa los módulos reales de Vitae, mecánicas y guardado. GREEN: rechazo 05:52/05:53/05:59 y hora inválida sin coste o guardado, 05:51→05:59 y 23:57→00:05 conservan dos cargas tras recarga, botón anterior rechazado tras cambio de minuto incluso si el minuto nuevo permite una selección fresca. Prueba de cobertura general conserva las mismas aserciones y añade únicamente hora nocturna explícita a su fixture de concentración.

El probe Chromium de disciplinas existente incluye esos límites, acciones reales de Trasfondos que avanzan el reloj, recarga, cambio de habitación y menú antiguo sin RNG ni escritura. No sustituye ningún probe anterior.
