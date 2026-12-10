<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v172.md | created_at: 2026-11-09T01:10:22.598701Z -->

# Design pass v172 — Paso 0 de M4 (toma emparejada) revisado y pedido de construcción M4a (2026-11-08, ~23:00)

Etiquetas: [U] usuario · [R] revisor (yo) · [Ref] material de referencia · [Repo] código/docs en el repo · [CC] informe de CC.

## 1. Qué pasó
- [U] 22:07 pegó el informe del Paso 0 de M4 de CC (solo informe, sin tocar el repo; main 94b673b). #80 (docs, mío: copias de `MVP.md` y `BRUJULA.md` en v171) sigue abierto.

## 2. Qué verifiqué
VERIFICADO por mí [Repo, árbol de main 94b673b; Ref]:
- Constantes de Cam 6: FOV 30° (`render.js:72`), `heroFrac` 0,14 con `scale` y `dist` (`stage.js:15-18`), rango de `heroFrac` 0,08–0,25 (`fields.js:283`).
- Captura `south_pen_next_planes_on.png` (1220 × 767), a ojo con ampliación: héroe ≈ 106 px (13,8 %), franja de la península ≈ 117 px (1,1 H), banda oscura de arriba filas 0–150 (19,6 %). Coinciden con CC.
- Foto `r_20261030_050039_pond_peninsula.png` (462 × 327): luminancia, área de juego filas ≈ 51–297 con mi umbral (CC: 50–319), recortada a la derecha; el montículo es ancho a los pies del líder. Mi medición del mapa viejo ampliado ×3 (tile = 48 px): la península mide ≈ 1,0–1,35 tiles de ancho y ≈ 3,75 de largo; el lago ≈ 10,6 × 9 tiles.
NO VERIFICADO (cifras de CC que no repetí): héroe 36,5 px, M5a 13,5–14,5 %, M5b 3,6 H, M8b 1,7 H / 2,2 H, fy 0,59, sus tablas de salas de DAC (14, 44, 31, 8, 1 / 3 / 2), la causa de la banda oscura (borde norte del mapa viejo, margen de 24 tiles) y que `backdrop` sea solo del modo Floors.

## 3. Hallazgo
- La foto no es el mapa viejo a escala ×2: M5b da 1,1 H (visor) contra 3,6 H (foto), 3,3 veces; M8b da 0,5 H contra 1,7 H, 3,4 veces. Dos lecturas con la misma razón apuntan a una escala uniforme K ≈ 3,3 (1 tile viejo ≈ 3,3 héroes en el remake; el visor pone 1). Es la lectura M5d (K fuente → remake) de v85. Mi cautela: M8b depende del picado de la foto (desconocido); M5b no. Con mi medida del mapa viejo, K sale entre 2,7 y 3,6 según cómo se cuenten las rocas del borde.
- Si K se sostiene, un cambio de escala del script de datos (no una variante hecha a mano) arreglaría M5b y M8b y quizá M3a (la banda oscura es el borde norte del mapa; a 3,3 veces más tiles quedaría fuera de la distancia visible, estimada en ≈ 34 tiles). Se decide después de la tabla de M4a (M4b).
- Consecuencia posible para Forest: su ×2 (v53) podría tener el mismo problema; sin par no se sabe.

## 4. Decisiones [R] (ver `stage_m3_m4a_go.md`; [U] puede vetarlas)
1. Tolerancias en una tabla `BANDS` [R]: M5a ±25 %, fx / fy ±0,05 del cuadro, M5b ±25 % de la foto O la banda 3,5–4 H, M8b ±0,5 H.
2. Héroe de la fila = el de la cabeza; ventana [pradera sur, península], héroe en la península, yaw 0; dos tomas de Aurhea (la del juez y la de entrada, esta solo INFO), cuadro 1280 × 720 y fx = 0,50.
3. M4 (meta en cuadro) N/A para la foto (la meta es donde está el grupo); el monolito se anota como INFO.
4. M5b y M8b se miden y se reportan como falla, con las lecturas de K; sin variante de mapa a mano.
5. Forest queda FUERA de M4a (no hay par sin que [U] diga dónde están las capturas A, B y C); la elección A / B sigue abierta y no bloquea.
6. Tres salas de DAC: 14, 44 y 31, cada una como ventana de una sala, contra bandas.
7. Las composiciones con la foto NO se suben al repo (tercero; repo público); el script las escribe en una carpeta ignorada y yo las genero al revisar.
8. Herramienta de CC, opción 1: `tools/stage_readings.js` puro + `tools/ui/m4_pair.js`; sin tocar `src/`, `data/`, `build.py` ni `dist/`; sin `regress`.

## 5. Abierto
- [U]: pegar `stage_m3_m4a_go.md` a CC; mergear #80 (docs); veto o visto bueno a las decisiones; opcional: decir dónde están las capturas A, B y C de Forest en el mapa viejo (la elección A / B es suya).
- Después de M4a: decidir M4b (escala K del script de datos, si la tabla la sostiene), luego M5, M6, M2d, pasada completa de cierre de M2.
- Pendiente de [U]: repo público → privado (sigue público); GitHub Pages (sin respuesta); `stage-p2` al pulido.
