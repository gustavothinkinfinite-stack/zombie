# C16 verificado — portada y civiles pintados

Candidato final 1dd0af19ba34f056dd7a7a5717ae8bc3fb2f788e. Quality 51975168239 (112/112) y Chromium 51975168236 green. Portada original c0925645, civiles 81b33e3. CSS inicial rechazado por QA: corregida distribución y mínimo heredado, sin ocultar controles ni relajar test.

- 4 viewports: 1280×720, 844×390, 568×320, 390×844. 5 acciones ≥44px, sin solapamiento ni scroll horizontal. En landscape último botón ≤363/390 y ≤305.047/320. Crear y fallback si WebP bloqueada.
- Hemeroteca: atlas man/woman/older real, 9 combinaciones pose/dirección observadas; avatar pintado real simultáneo. Librería civil pintado y avatar real; fallback civil mantiene avatar y fallback avatar mantiene civil. Juliette etiqueta x256,y46, cuerpo/ancla intactos.
- CI limitación simulada: 14.353s, 2.484.814B/73 requests, p95 16.8ms, 58.14fps, tab oculta pausada.
- ZIP reproducible y extraído: 186 archivos 12.376.750B SHA256 b55c5117bc3d3dba48d69e9e755a6ccee636a0ff73224b2696c277209be0ca87; artifact17922402870. Diagnóstico Chromium 17921659922.

Arte fuente archivado, demo excluye civilian-source y docs. Sin P1/P2 ni sonido.
