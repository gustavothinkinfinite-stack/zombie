# Checkpoint arte — 26/12
- Portada real del juego conectada a la ilustración original de calle. CSS aislado; IDs y lógica de ingreso/creación intactos. No modificar main.
- El slice aislado pasó una simulación DOM/RAF con movimiento a entrada, apertura de diálogo, elección, actualización de objetivo, reinicio y FX.
- El renderer procedural de distrito en evaluación reproduce geometría y el fondo 2× sin modificar gameplay; al renderizar St July con canvas a 960×600 los elementos siguen demasiado cercanos a la apariencia rechazada. Se conserva como experimento separado, no es la propuesta final ni se activa.
- Entornos visuales de caza y vigilancia: aceras/ventanas habitadas, presencia humana perceptible, tensión de clima emocional basada en exposición, sospecha y testimonios; el HUD debe señalar consecuencias reales, no inventar sospecha ni asignar culpabilidad. Evitar representaciones gráficas de violencia. Articular con eventos del motor y las fases del caso 03. 
- Próximo paso: re-render pictórico de un distrito compatible con mapa lógico; comprobar composición, collision y ruta cada entrada, salida, mapa y tiendas. Integrar estado y prueba de navegador. 
