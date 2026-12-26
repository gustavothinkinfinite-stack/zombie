# C20 verificado — sonido ambiental original opt-in

Exacto b802e4468d57de12fa174cc48cf6ee254bda124d, S01 d1f8a0a8. Quality51980759867 120/120, Chromium51980759823 green. Cue opcional y fixture prologue window corregida sin alterar runtime.

- WebAudio real: gesto no confiable no activa; click explícito crea un contexto; menú pausa ambiente, pestaña oculta apaga, FX visual independiente; movimiento físico generó 3 source cues de paso.
- Volumen 29% y mute persistidos, reload no contexto/autoplay even opted-in. Mobile horizontal modal 5 targets ≥44, último y303/390, tap trusted; sin AudioContext fallback claro y jugable.
- CI 14.540s, 2.359.995B/76, p95 16.7ms, 58.50fps, pausa background.
- ZIP194 12.733.575B SHA 4f3916ea949796f8b028510d3181580d3bce4a0b027ac103306145d7c8596de4 reproducible/extraído, demo17924867588 diagnóstico17924772945, demo sin autoplay.

Efectos originales no musicales; CI certifica comportamiento/cues, no escucha subjetiva. Sin cambio de reglas o partida.
