<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v70.md | created_at: 2026-10-31T06:26:09.082624Z -->

# v70 — Cámara que sigue al héroe (recentrado) + sprites a escala constante

Corrección [U, 03:23]: en mis tomas el héroe no estaba centrado; bajaba hacia la cámara al cambiar pitch o FOV (yo apuntaba la cámara a un punto `ahead` delante del héroe). En DQ3 el héroe tiene un punto de referencia fijo en pantalla; excepción: los bordes del mapa, donde el scroll se detiene y el héroe se aparta del centro (como Zelda). Si cambia el pitch, el héroe debe recentrarse.

## Implementación [R] (mock)
- `rig.py` `follow()`: el objetivo de la cámara es el centro del héroe (0.5 H sobre sus pies); distancia = H / (2·frac·tan(FOV/2)) para que el héroe ocupe `frac` del alto (12 %). El objetivo sigue la altura del héroe, no la del suelo.
- Clamp a los límites del mapa jugable (+2 tiles): lateral y del lado de la cámara; el lado lejano no se recorta (el fondo es parte de la escena).
- `hd.py`: opción `sprite_const` — héroes y NPC se dibujan a la escala del héroe (dos cámaras: sprites ortogonales, mundo en perspectiva, como se midió en DQ3 en v69). Respaldo `hd_v_pre_sprite.py`.
- Scripts `rig_try.py` (barrido), `rig_try3.py` (recorrido). Hojas `sheet_rig_all.png` (pitch 25 y 40 × FOV 20/30/45/60 + recorrido inicial), `sheet_rig_walk2.png` (recorrido por celdas libres).

## VERIFICADO (proyección calculada por la misma cámara del render)
- Héroe en (0.50, 0.50) de la pantalla en las 8 combinaciones pitch × FOV.
- En el recorrido: centrado mientras no hay clamp; con clamp se aparta (0.50, 0.57) o (0.73, 0.50) / (0.91, 0.71) en la primera prueba.

## Lectura a ojo
- Con el héroe fijo al centro, cambiar FOV ya no lo mueve: lo que cambia es cuánto mundo se ve detrás y cuánto se deforma el frente; los postes (mundo) cambian de tamaño con la profundidad, los sprites de los carriles no.
- **El recorrido muestra el problema del frontplane**: cerca del borde sur, la masa de copa entre el héroe y la cámara tapa al héroe (tomas 3–4). Es la regla de v69 sin aplicar (frontplane central ≤ héroe + ~1 cabeza). No es "oclusión de Unity": es geometría que el cristalizador pone en el frontplane.
- Falla de mi elección: en la primera prueba de recorrido usé puntos dentro de la masa de bosque; repetida con celdas libres.

## Siguiente
Pase frontplane / backplane (v69) sobre la ruta: limitar el frontplane central (incluida la masa de copa) a +1 cabeza y dejar que el backplane suba; repetir el recorrido.
