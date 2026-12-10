<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v256.md | created_at: 2026-11-12T13:05:12.488683Z -->

# Design pass v256 — [U] rechaza las hojas del 3g; contaminación del protocolo ciego (2026-11-12, 10:20)

## 1. Qué dijo [U] (10:04)
- Las imágenes del 3g son inútiles: pantalla llena de pilares falsos que superan la regla de billboards; mal posicionados; obstruyen la cámara (basta medir la distancia del héroe a X y Z o a sus bordes más cercanos para ver que ahí no debía haber nada); las zonas de flujo de tránsito quedan obstruidas (no se puede ir en Z ni en X); en c156 hay bloques flotando arriba a la derecha que no calzan con el primer plano, y si son fondo hay un problema de orden de capas.
- Pregunta: «¿no era esta una prueba ciega?»

## 2. Reconocido por [R]
- «c156 se parece» (v255) era una lectura errónea: [R] no vio el desorden de capas ni el bloqueo del tránsito.
- D1: [R] propuso (A095) medirla sin la capa roja; CC en el 3g reportó solo «billboards sin rojo» (≤ 3,9 %) y omitió «con rojo», que se había pedido. [U] ve que el rojo supera la regla: D1 debe medirse CON el rojo (a confirmar).
- Orden de capas: CC usó `always:true` porque sin él los billboards no se dibujaban (el visor los oculta tras el terreno vecino); `always` los pinta por encima de todo, también los lejanos. Causa probable de los bloques flotando al fondo (sin verificar).
- Protocolo ciego: la prueba ciega fue el primer intento (Paso 2, Parte B). Desde el 3a [R] dio a CC las tomas del piso 2 (rama del PR #92) y las capas de [R]; en el 3g [R] pidió medir s, h y w en 0149/0153/0156/0202. Los parámetros están ajustados en el mismo piso que se juzga, así que «se parece» ya no prueba Generación; [R] no lo advirtió al proponer el 3g.

## 3. Restricciones nuevas para cualquier rojo
1. Solo primer plano por profundidad (más cerca de la cámara que el héroe / el tramo visible); lo lejano es fondo, no rojo.
2. Nada dentro de la distancia mínima del héroe a X y Z ni sobre el corredor de tránsito (se debe poder avanzar en X y en Z sin que el rojo lo oculte).
3. Con tope de billboards: la regla D1 cuenta el rojo.
4. Ajuste de parámetros en otro piso o fuente; el piso 2 solo para juzgar.

## 4. Pendiente
- [U] decide si se vuelve al protocolo ciego (calibrar en otro piso, juzgar en el 2).
- El 3g queda sin valor como evidencia de parecido; los datos del borde real (5 de 114 en el corte) sí valen.

► A105 · R1.3 · [U] rechaza el 3g: pilares falsos que superan la regla de billboards, mal ubicados (obstruyen cámara y tránsito X/Z), flotando al fondo; el rojo debe ser solo primer plano, fuera del corredor del héroe, y contar para D1
► A106 · R1.3 · Contaminación del protocolo ciego: desde el 3a CC recibe las tomas del piso 2 y en el 3g mide s, h, w en ellas; «se parece» ya no prueba Generación
