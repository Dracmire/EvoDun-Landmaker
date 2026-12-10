<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v203.md | created_at: 2026-11-10T19:14:39.223126Z -->

# Design pass v203 — clip DQ3 de Aliahan leído: referencia de movimiento de la sala del trono (2026-11-10, ~16:50)

> ⚠ Corrección (v204, 16:30): en §2 «es la misma sala del par y del rip (el menú de mapa muestra el salón en cruz)» queda SIN verificar en lo del rip y del menú (el rip es otra versión de la sala). La identidad con el par se apoya en el plano de entrada (parapeto con arco, guardias a los lados de la alfombra, candelabros, macetas en plintos, pilares con estandartes), no en el menú. Las lecturas del héroe, el paralaje y el estrado no cambian.

Etiquetas: [U] usuario · [R] revisor (yo) · [Ref] visto en una referencia.

## 1. Qué trajo [U] (16:06)
- «Mis disculpas, aquí está el clip de DQ3, en Aliahan: https://www.youtube.com/watch?v=zF8nT2FyU7c, creo que es desde 00:00 a 00:23 o algo así.» Corrige el malentendido de v202 (el clip anterior era DQ2).

## 2. Qué hice
- Abrí el video en el navegador integrado y leí 25 fotogramas de 0–23 s, a ojo (±0,03). Detalle y tabla: `claude/ANALISIS_movimiento_trono_dq3_aliahan.md`. No guardé píxeles (material de terceros).
- Verificado [Ref]: es la misma sala del par `192049` y del rip: el menú de mapa del propio clip («Aliahan Castle - 2F») muestra el salón en cruz con la alfombra y el emblema, y el muro del fondo con el águila aparece en el cuadro. Título: «Dragon Quest III HD-2D Aliahan Castle All Collectible Locations - 100% Guide» (Skyrux, 290,2 s, 1920 × 1080).

## 3. Hallazgos (todos a ojo)
1. En 0–23 s el recorrido es: mapa (2–3 s) → plano de entrada quieto (3,5–4,5 s) → ≈ 1 s de avance por la alfombra con desvío a la izquierda (4,6–5,5 s) → ala izquierda y la hierba (6–11 s) → mapa → plano de entrada otra vez (17 s) → ala derecha y sala lateral (19–23 s). El héroe NO sube hasta el estrado: hay 3 paradas en el eje (el mismo plano quieto) y 3 mientras avanza.
2. Héroe casi centrado: x ≈ 0,50, y ≈ 0,47–0,59; alto ≈ 0,10 del cuadro (DQ2: 0,84–0,89; no hay regla común).
3. Plano de entrada: trono y estrado en y ≈ 0,13, guardias a ±0,14 del eje, parapeto almenado con arco en y ≈ 0,76, 3–4 pares de candelabros que convergen, 2 pilares cercanos con capitel; el águila NO está en el cuadro.
4. El águila entra por arriba cuando el trono baja de y ≈ 0,13 a ≈ 0,33 (héroe a ≈ 2–3 H del estrado): traslación, no cambio de cámara. Control de aceptación.
5. Paralaje: entre 4,5 y 5,5 s los guardias bajan Δy ≈ 0,46 y el trono Δy ≈ 0,21 (razón ≈ 2,2).
6. Estrado de dos tramos (alfombra con 2 contrahuellas, luego el estrado del trono) y, al ir por la izquierda, capiteles de pilares cercanos cortados por el borde (capa P).
7. Pilar cercano ≈ 5 H [H, ±1 H] (el diseño v88 usaba 3,2 H y el muro 3,4 H): a verificar en el Paso 0 contra el par.

## 4. Cambios al plan
- Paso 0 v3 (`claude/stage_m3_trono_paso0_go.md`): la referencia de movimiento pasa a ser este clip; pregunta 3 con dos niveles de terreno; pregunta 6 con `heroFrac` ≈ 0,10 y `heroScreen` ≈ (0,50, 0,48). Propuesto, NO pegado; si [U] ya lo pegó, el delta es solo esos tres puntos.
- La tabla de movimiento (regla 11) se compara contra este clip; el de DQ2 queda como segunda lectura.
- Falta una subida continua hasta el estrado (≥ 5 paradas en el eje): no está en 0–23 s. Opciones de [U]: capturas suyas; o que yo muestree el resto del video (290 s) a ojo solo para localizar otra subida.

## 5. Pendientes de [U] (nada ejecutado)
- Pegar el Paso 0 v3 a CC; confirmar rip como fuente, el águila como control, la torre del soñador (¿`tower_scenario`?) y su clip; decidir si hay que buscar otra subida en el video.
- 7 sugerencias del Ancla y el cambio de Ancla propuesto; «guardar» (A013–A042); T02; Pages #82; M5; M6; M2d; pasada de cierre completa (la corro yo).

► A042 · R1.2 · En el clip DQ3 de Aliahan (0–23 s) el héroe va casi centrado (x ≈ 0,50, y ≈ 0,47–0,59, alto ≈ 0,10), el plano de entrada deja el águila fuera del cuadro y esta asoma por arriba cuando el trono baja de y ≈ 0,13 a ≈ 0,33, con paralaje cercano / lejano ≈ 2,2; falta una subida continua al estrado.
