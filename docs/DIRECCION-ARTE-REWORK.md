# Crónicas de París — Dirección artística / slice de exploración
Estado: investigación inicial y prototipo separado, NO producción. 26/12/2026.
## Auditoría
La versión vigente tiene canvas 960×600, HUD superior con 6 acciones, panel lateral muy largo con estadísticas y ambientación; el diálogo usa un retrato pixel de 144×176. Aunque las reglas y datos tienen mucho valor, las decisiones narrativas compiten con listas y el mapa carece de focalización dramática. No conservar pixel art: el usuario lo rechazó expresamente.
## Dirección
**Noir de cámara oblicua 2.5D, ciudad física y personajes pictóricos realistas.** Luz nocturna de cobre antiguo y azul petróleo, paleta tinta/rojo oscuro. Arquitectura Haussmann reconocible. Pavimento mojado, niebla, lámparas, siluetas, sombras de contacto, volumen. Sin gore. El HUD es parte de la dirección cinematográfica: reloj, condición, Mascarada y objetivos de una línea, no una hoja de sistema permanentemente abierta. Ficha/diario/mapa y comercio son pantallas completas contextuales.
Fuentes de referencia conceptual (sin copiar nombres, recursos, escenas ni tipografías):
- https://zaumstudio.com/ — Disco Elysium: identidad del entorno y profundidad de personaje; el estudio describe escenas 360° móviles y una experiencia adaptada a sesiones cortas.
- https://forums.larian.com/ubbthreads.php?Board=86&main=103930&type=thread&ubb=printthread — BG3: cinematografía y consecuencias de múltiples decisiones. 
No elegir 3D por moda: primero medir viabilidad del despliegue estático y móvil. El 2.5D permite rehacer escena por escena y mantener mapa lógico existente. Si resulta necesario, motor 3D con WebGL y geometría original puede reemplazar renderer manteniendo estado. Una imagen de fondo aislada no es un RPG terminado.
## Contrato de integración propuesto
- La simulación conserva coordenadas x/y y colisiones. Cada escena exporta id, mapa lógico, homografía/proyección visual, zonas navegables, oclusiones, props, iluminación y posiciones de NPC. Dibujar atrás/adelante según profundidad; el arte nunca decide colisiones.
- El renderer recibe estado de avatar/NPC, cámara, noche, riesgo y modo de accesibilidad; no modifica misiones ni saves. Diálogo recibe actor, retrato, texto, opciones, requisitos y resultado del dominio narrativo.
- Priorizar un slice real: bienvenida → creación → residencia → calle → diálogo → siguiente objetivo → guardar/reabrir. Ampliar a ocho distritos e interiores tras validar este conjunto.
- Prototipo de exploración separado en art-prototype/; sin acceso a localStorage de producción, acciones demostrativas no canon.
## Criterios
PC 1280×720 y móvil 390×844: área jugable principal, texto mínimo 16px, teclas/click/táctil, no recortar menú; modo luz/FX reducible, foco accesible. Presupuesto 1080p WebP/AVIF para fondos, texturas atlas y niveles de detalle, limitar dispositivo DPR <=2, medir tamaño y tiempos. Introducir animaciones por, al menos, cuatro direcciones, marcha/quietud/acción, oclusión y sombras. NPC retrato fiel no genérico.
## Próximo
Renderizar y revisar el slice. Confrontar el nuevo renderer con vtm-graphics y vtm-districts; migrar sin romper el guardado. Las fotos/ilustraciones generadas deben ser originales, no usar personajes/arte ajenos. No fusionar la rama visual directamente hasta integrar los contratos y pruebas del motor.
## Evidencia inicial
Se generaron dos recursos originales; escena 1672×941 (calle Haussmann mojada con foco ámbar, luces y neblina) y personaje 1024×1536 RGBA. Se revisaron visualmente como imágenes independientes. PNG originales preservados, optimización y verificación de alfa/composición en navegador pendientes. La calle muestra un París físicamente verosímil y contrasta la normalidad pública con el peligro sugerido; el siguiente slice introducirá indicios visuales de sociedad secreta, clan y lealtades como lenguaje diegético, mascarada y relaciones. Actor no corresponde todavía a personaje canónico: silueta de demostración.
El prototipo ofrece navegación libre limitada a polígono de calle, teclado/flechas y pointer, escalado por profundidad, marcador de destino, entrada interactiva, diálogo con 2 elecciones demostrativas, objetivo actualizado y efectos apagables. JS parseado, proyección inicial validada, QA browser y animación real de marcha pendientes. No usa saves ni código de producción, no pretende ser juego final.
