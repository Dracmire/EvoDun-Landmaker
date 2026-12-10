<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v273.md | created_at: 2026-11-12T21:32:54.877800Z -->

# Design pass v273 — [U]: «más que la cámara, es la verticalidad»; tomas = recortes de YouTube; 4d versión 2 (2026-11-12, ~19:00)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Repo] código en el repo (solo lectura).

## 1. Qué llegó (18:28)
[U] adjuntó tres capturas del visor (salón del trono de Aliahan) y dos ideas:
1. «Más que la cámara, es la verticalidad»: la primera captura es la cámara por defecto; las otras dos, el ajuste con más verticalidad: la cámara toma distancia y «el techo se ve más alto». No está seguro de que sea la solución, pero ya existe y es barato de probar.
2. Sus tomas del remake de DQ3 no son pantalla completa, son recortes de YouTube; pide una regla que muestre al menos la pantalla completa.
«Está bien en general» sobre el plan 4d (cámara) de v272.

## 2. VERIFICADO por [R]
- Captura 2 (panel de ajustes visible): `heroFrac` 0,09; `vScale` 1,6; `exag` 1,6; objetos, volúmenes, orientación por habitación y planos activados; encuadre «Hero (follow)». Captura 1: cámara por defecto, héroe 11,7 % del panel. Captura 3: héroe 11,1 %, «follow off»; los ajustes de verticalidad no se ven en la captura (se deducen de su forma: pilares y peldaños más altos). Frente a la captura 1, en las 2 y 3 los prismas laterales y los peldaños son visiblemente más altos y la zona del fondo (muro y trono) queda más alta en el encuadre.
- En el repo (`origin/main` = `e882c5c`, solo lectura): `vScale` rango 0,8–1,6 («las alturas alrededor del pivote se multiplican; el héroe no se estira»); `exag` rango 1–2 (una altura hH > 1 pasa a hH^e; «nunca sobre el terreno, el borde, el héroe ni una caída bajo el suelo»); `heroFrac` rango 0,08–0,25.
- Consecuencia: `exag` solo sube muros, volúmenes y objetos; `vScale` sube todas las alturas, incluidos los peldaños (0,355 H → ≈ 0,57 H con 1,6), que en el 4c ya eran más altos que los del remake (≈ 0,2 H según [CC], a ojo). Y `exag` 1,6 convierte 4–5,5 H en ≈ 8–13 H.
- Tamaños: tomas del repo 16:9 exactas (555 × 312, 694 × 391); fotogramas de [U] 1298 × 711 (1,83), 1238 × 651 (1,90), 1266 × 687 (1,84); el minimapa mide ≈ 13–14 % del ancho en 0143 (≈ 92 / 694) y en el fotograma de [U] (≈ 175 / 1266). Lectura: el ancho parece recortado igual en las dos y el recorte difiere en vertical; cuánto falta frente a la pantalla completa NO se puede saber sin un fotograma de pantalla completa.

## 3. Lectura de [R]
- La hipótesis de [U] es coherente con dos medidas de v272: el hexagrama de 0206 da ≈ 20° de inclinación (Cam 6: 25°), y a menor inclinación las caras verticales se ven más altas; y con la crítica («pilares gruesos», «mug shot»). Está CONFUNDIDA con el tamaño del héroe, el aspecto del lienzo y la posición de los pies, por eso el 4d fija primero esas tres cosas y prueba la verticalidad en una rejilla fija: V0 (1,0 / 1,0), V1 (vScale 1,0, exag 1,3), V2 (1,0 / 1,6), V3 (1,6 / 1,6, la prueba de [U]). `vScale` y `exag` se separan porque `vScale` también sube los peldaños.
- Regla «al menos la pantalla completa» (propuesta de [R]): el lienzo del render es 16:9 y, a la escala medida del héroe, su campo visible cubre al menos la ventana de la toma; sobre cada render se dibuja esa ventana. Como el recorte real se desconoce, cada toma se toma como la pantalla con una incertidumbre de hasta ≈ 7 % en el alto. Con un fotograma de pantalla completa se fija el factor.
- Si [U] ya pegó el 4d anterior en CC: no se pierde; su resultado sirve como V0 aproximado (ancho y héroe), pero no trae la rejilla de verticalidad.

## 4. Cambios al 4d (v2, `claude/stage_m6_paso4d_go.md`)
Sustituye a la versión de v272: añade C1 (ventana de la toma en el lienzo 16:9), (e) minimapa como regla, (f) verticalidad medida o «no medido», la rejilla V0–V3, los criterios (5) y (7) por variante, hojas de 5 paneles. Siguen igual: terreno del 4c intacto, `heroAt` intacto, Cam 6 intacta (FOV 30°, pitch 25° solo se reporta), PARADAS.

## 5. Pendiente
- [U]: pegar el 4d v2; si puede, un fotograma de pantalla completa del juego (sin recortar, con minimapa) para fijar el recorte; confirmar qué recortó exactamente.
- 4e (datos) sigue en el orden de v272 §6. «guardar»: el documento de estado sigue en A108/T19.

► A146 · R1.3 · hipótesis de [U]: el fallo es más de verticalidad que de cámara; el visor ya trae `vScale` (0,8–1,6), `exag` (1–2) y `heroFrac`; sus capturas del salón del trono (cámara por defecto frente a `vScale` 1,6, `exag` 1,6, `heroFrac` 0,09) muestran muros y pilares más altos; no está comprobado en las 8 escenas, es barato de probar
► A147 · R1.3 · [R]: `exag` solo sube muros, volúmenes y objetos y `vScale` sube también los peldaños (0,355 H → ≈ 0,57 H con 1,6); el 4d v2 prueba una rejilla fija (vScale, exag) = (1; 1), (1; 1,3), (1; 1,6), (1,6; 1,6) con la cámara medida (héroe, pies, yaw, lienzo 16:9) y el terreno del 4c intacto
► A148 · R1.3 · [U]: las tomas son recortes de YouTube, no pantalla completa; regla propuesta: el render cubre al menos la ventana de la toma en un lienzo 16:9; el minimapa mide ≈ 13–14 % del ancho en 0143 y en un fotograma de [U] y los fotogramas de [U] son más anchos que 16:9 (1,83–1,90): recorte sobre todo vertical, cuánto no se sabe sin un fotograma de pantalla completa
