<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v78.md | created_at: 2026-10-31T08:01:53.125141Z -->

# v78 (31-oct-2026) — Deformación de cámara y landmark en dos objetos

[U] 05:00: hace falta algo que deforme un poco. Idea 1: fisheye. Idea 2: dos objetos por landmark; el completo es un billboard y el fragmento es con lo que el jugador interactúa. Revisar repos de parallax y efectos de cámara.

## Revisión online [Ref]
- World bending / "rolling log" (notslot.com, 2020): vertex shader que desplaza Y del vértice según una potencia de la distancia en Z a la cámara; el terreno lejano cae, se ve horizonte y cielo; parámetro Amount 0.005–0.1; límites: malla densa, culling de frustum (hay que ampliar la matriz de culling), desajuste en el editor. Variante planeta: curva también en X. Equivalente en el asset Curved World (Unity) y en shaders "Animal Crossing".
- Cámaras combinadas (gamedeveloper.com): una ortográfica para el plano de juego y dos perspectivas (cerca/lejos) para capas de parallax, con FOV = 2·atan(ortho/distancia) para que el plano z=0 se mueva igual. Útil para capas de fondo, no para la altura de un landmark.
- Triangle Strategy (theouterhaven.net): el reto fue la rotación de 360°; el artículo no menciona distorsión ni efectos de profundidad.
- No encontré repos de HD-2D con landmarks en LOD ni con fisheye.

## Prueba [R] `lm_bend.py` -> `sheet_landmark_bend.png` (héroe a 14 H de la torre de 4 H, escala 14 %)
Implementado en `hd.py` (respaldo `hd_v_pre_bend.py`): `BEND` en H/H², lo lejano cae con el cuadrado de la distancia al objetivo; aplica a terreno y billboards.
1. Sin deformar: la cima queda cortada.
2. Bend 0.008: sube la parte visible de la torre y aparece el fondo en capas.
3. Bend 0.016: asoma el cielo y el horizonte; se ve más torre pero aún no completa.
4. Dos objetos: billboard completo reducido a 2.3 H a 14 H; cabe, pero queda pequeño; el volumen real queda para la lectura cercana.
- Efecto colateral: bend alto muestra cielo/horizonte, que el usuario dijo que solo existen en escenas construidas para mostrarlos.
- Fisheye: no probado. Razonamiento [R]: un barril radial deja el centro igual, así que la cima de un landmark central no se recupera; ayudaría a los bordes. Falta confirmarlo con una prueba.

## Decisión pendiente [U]
Combinación propuesta [R]: bend suave (≈0.008) para toda la ruta + impostor billboard del landmark a ≥ 9 H que cambia al volumen/fragmento a < 9 H.

## Fisheye probado [R] 05:10 (`lm_fish.py` -> `sheet_landmark_fish.png`)
Barril radial k = 0.5 y 1.0 sobre la toma a 14 H (escala 14 % y 11 %). Resultado: el centro no cambia y la cima de la torre sigue cortada; los bordes se estiran (copas y muros) y quedan franjas negras por muestrear fuera del cuadro. Descartado para el problema del landmark.

## Riesgos de bend [U 05:10]
En largas distancias el piso y los objetos pueden desincronizarse; solo sirve a distancias cortas. En el mock el bend afecta terreno y billboards con la misma función, así que no se desincronizan; en Unity depende de aplicar el mismo shader a sprites, colliders y selección. Duda del usuario: que no se implemente en el viewer.
