# C52A · Capacidad de servicios comerciales

Base exacta: e5bb7a82bb32c7a631c73cf98784c3e803697ec7.

Los servicios de discreción y presentación comercial venden dos ventajas de cobertura y una de influencia, respectivamente. El motor limita cada tipo a tres. Antes, un servicio seguía habilitado aunque la reserva estuviese llena o sólo admitiera parte de lo ofrecido. La compra cobraba el precio completo, registraba una existencia consumida, avanzaba cinco minutos y guardaba la partida, aunque la recompensa se truncara.

La comprobación compartida `E.allowed` informa el espacio necesario sin cambiar los precios, descuentos, capacidad, stock, ni normas narrativas. `E.purchase` vuelve a comprobarla antes del cargo; el callback antiguo no puede cobrar después de que se ocupe el espacio. Al usar las ventajas existentes se habilita otra vez el servicio, si sigue disponible. La información de barrio conserva su valor al máximo de pistas: el dato nuevo sigue disponible, sin anunciar una ventaja que no se recibió.

RED: la prueba en las entradas reales `UI.buy` y `E.purchase`, sobre la fuente base, falla en «saturated service disabled»; el reproductor independiente había observado cobros completos en cobertura 2/3, 3/3 e influencia 3/3. GREEN: las cuatro familias de pruebas pasan, incluida la recuperación del espacio por modificadores, stock, guardado y rumor a 3/3.

Se amplía el probe Chromium RPG existente: comerciante físico de Floristería, acceso mediante Fondos, botón bloqueado y callback forzado sin cargo/guardado/roll, callback capturado antes de obtener cobertura con Recursos, uso de ventajas por capacidades de exploración, precio y tiempo exactos, compra única y recarga. El Café aporta la prueba de rumor con pista al máximo en viewport móvil. Se conservan todos los escenarios anteriores.
