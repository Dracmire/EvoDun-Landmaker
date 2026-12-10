<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v180.md | created_at: 2026-11-09T07:11:25.530202Z -->

# Design pass v180 — El Ancla es una maqueta 2D-HD general; receta de alturas de [U]; Forest B (2026-11-09, ~04:30)

Etiquetas: [U] usuario · [R] revisor (yo) · [Repo] código/docs en el repo · [CC] informe de CC.

## 1. Qué dijo [U] (04:06)
1. Ok: el visor sí da volúmenes y ranuras de reemplazo, no arte.
2. No entiende mi problema: el 2D-HD original se armó poniendo modelos 3D que pasan por imágenes 2D, y desde ahí evolucionó; hoy no es titánico. Si lo fuera, nuestro método sería cuestionable.
3. No entendí: existen juegos 2D-HD, incluso indie, que no copian DQ3 y generan una visual 2D-HD sin falla; muchos tienen devlogs donde maquetaron ese modelo visual desde el principio con algo de trabajo. Lo que quiere es un LOOK 2D-HD; DQ3 es solo una forma de probarlo, igual que Octopath Traveler, Triangle Strategy o Wandering Sword. Para un DQ3 convertido perfectamente sería mejor la ingeniería inversa. Reproducir una escena al 100 % prueba que la maqueta puede hacerlo en general con otros juegos 2D-HD.
4. Ok (A y B de v179).
Preguntas abiertas: 1 «ajuste el ancla»; 2 B legible, nunca casi plana; 3, 4, 5 «??» (eran preguntas mías, no suyas: ya entregó las imágenes; no entiende la de la clase del oclusor); 6 la receta de alturas (abajo).

## 2. Lo que corrijo de mi lado [R]
- A006 y A007 estaban mal (ver fe de erratas de v179). Leí el «100 %» como meta de copia por tile y propuse bandas de DQ3 como criterio: eso es justo la ingeniería inversa que [U] descarta.
- Parte de la crítica de [U] a nuestro método es justa. La técnica (Cam 6, bloques, billboards) es simple y ya funciona. Lo que fue caro fue el andamiaje: medir contra UNA escena de DQ3 con lecturas y bandas de una sola foto, cámara reabierta, PR pequeños con verificación pesada. Cambio: primero la maqueta con cubos (la toma dorada), se mira con ojos; las lecturas quedan como control de fallas, no como juez de parecido con DQ3.
- Preguntas 3, 4 y 5 eran mías: las responde el Paso 0 de CC (lugar de la puerta), las 7 capturas ya entregadas (bandas) y yo (clase del oclusor: por rol, exterior → árbol / arbusto, sala → pilar; el pack solo cambia el arte). Se quitan de la lista de [U].

## 3. El Ancla ajustada (sugerencias en el documento, esperan a [U])
- Pregunta raíz: maqueta (modo 3 del visor) que produce por reglas una vista 2D-HD sin fallas, desde un mapa viejo o uno nuevo sin assets, con la cámara, el ángulo, la profundidad y la composición de un juego 2D-HD cualquiera, no solo DQ3.
- Dentro: modo 3, cámara y escala del héroe, orientación, planos y cierre, marco, meta, alturas (bloques a altura casi constante, escala vertical, objetos 3D en lugar de tiles); fuentes mapa viejo y DAC; referencias de prueba DQ3, después Octopath, Triangle Strategy y Wandering Sword.
- Fuera: el look; copiar DQ3 mapa por mapa (ingeniería inversa); exportar a Unity (D15); modos 1 y 2.
- Criterio, dos pruebas: CAPACIDAD (con cubos y datos a mano, la maqueta reproduce al 100 % la composición de una escena de referencia, primero DQ3, luego otro juego) y GENERACIÓN (las reglas la producen solas, sobre un mapa viejo sin anotar y un mapa nuevo, sin fallas).
- Las sugerencias de título, propósito y versión de v179 siguen abiertas.

## 4. Receta de alturas de [U] (respuesta a la pregunta 6)
Tiles → bloques extruidos con altura casi constante por nivel (aunque haya peldaños, la sala del trono no gana altura real); los tiles de pilar se reemplazan por objetos 3D calzados con el pitch y el ángulo; se sube el nivel con una escala vertical global (ejemplo 1 : 1,15) y una exageración creciente sobre la altura del héroe (1 H queda 1 : 1, lo más alto se estira más), con la base baja; ventanas y adornos siempre a la vista. Los números son ejemplos de [U].
- Esto reduce M6: ya no es «deducir niveles»; es un nivel constante + dos parámetros (`vScale`, `exag`). Los taludes de Forest vienen de la anotación de zonas (variante B).
- Lo que dice el repo [Repo, grep sobre main f435e0b]: NO hay una escala vertical única. `tilesPerH` vale en horizontal y vertical a la vez (`controls.js:134`); `stageUnits` fija `terH` = 2 × `tilesPerH` y `subH` = 0,22 × `terH` (`controls.js:143`); los muros y columnas de `planes.js` usan `wallH` / `colH` en H; `border.js` convierte perfiles en H a tiles con `tilesPerH`; los objetos usan `hH * tilesPerH` (`objects.js:34`). Habría que ponerla en un punto único solo para el modo 3. El pedido de Forest lleva ahora la sección G para que CC lo informe.
- Aritmética mía (v176): el cierre del fondo de Aurhea pide una masa que se vea de 3,06 H en el borde de la rejilla; con `vScale` 1,15 el dato sería 3,06 / 1,15 ≈ 2,7 H. El problema del cierre es COBERTURA (la pared de `planes` solo rodea la huella, R = 8), no altura: la escala vertical ayuda pero no lo resuelve sola.
- Cam 6 son pitch 25° y FOV 30° (no 25 : 25); no cambia.

## 5. Siguiente
Pegar en CC `stage_m3_m4a_c3_go.md` y después el Paso 0 de Forest (ahora con las decisiones nuevas y la sección G de alturas, variante B). [U] aprueba o edita el Ancla.

## 6. Marcas
► A008 · R1 · el objetivo es una maqueta 2D-HD general; DQ3, Octopath, Triangle Strategy y Wandering Sword son pruebas; reproducir una escena al 100 % prueba capacidad y no se busca copiar DQ3 (corrige A006).
► A009 · R1.1 · Forest usa la variante B (legible); la A, casi plana, queda descartada.
► A010 · R1.3 · receta de alturas de [U]: bloques a altura casi constante, objetos 3D en lugar de tiles, escala vertical ≈ 1:1,15 y exageración creciente sobre el héroe, referencias a la vista (corrige A007).
