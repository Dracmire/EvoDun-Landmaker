<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v221.md | created_at: 2026-11-11T05:17:28.800399Z -->

# Design pass v221 — [U] exige la lectura correcta: «con la cámara no se ve en línea recta con esa losa; el resultado final DEBE ser la composición detallada» (2026-11-11, ~02:20)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Ref] imagen de referencia · [Repo] código del repo.

## 1. Qué dijo [U] (02:07)
«Necesito la lectura correcta, incluso si acepto excusa, no cambia el hecho de que con la cámara no puedes ver en línea recta con esa losa. Ajústala; el resultado final DEBE ser la composición detallada, si no, no lo es.»

## 2. Lectura correcta de la sala
Sala del trono de Aliahan del original = rectángulo cuadrado, SIMÉTRICO, con la alfombra roja de la puerta al rey y la puerta en el muro a espaldas de la cámara. El Commit 1 de MAPA 1 añadió al sur un parapeto `p` (0,84 H), un pasillo y un rellano (y 24–31) que no están en el original; v220 ya había medido que además estaban descentrados 1 tile. Con la cámara al sur del héroe el parapeto es un oclusor: mi propuesta de v220 (parapeto como dos volúmenes bajos de 1 H) habría empeorado la oclusión; se retira. LA LECTURA: se recorta `map1.txt` a las filas 0–11 (17 × 12 tiles viejos; 34 × 24 de visor): el suelo caminable acaba en el borde sur de la nave y la puerta es el extremo sur de la alfombra.

## 3. Medidas (prototipo en memoria sobre el export de #90, `d41f4a3`; nada en el repo)
Sonda `proto_probe.js`: por posición del héroe, para cada tile de `path` con ≥ 200 px de cuadrilátero proyectado dentro del cuadro, fracción tapada por CUALQUIER oclusor (terreno incluido), leída del buffer de picking. Héroe en el eje x = 17:
| héroe | HOY: tiles > 25 % / alfombra visible | RECORTE 17 × 12: tiles > 25 % / visible / peor tile |
|---|---|---|
| (17, 23) | 27 / 78,5 % | 0 / 87,7 % / 25 % |
| (17, 21) | 26 / 79,5 % | 0 / 89,4 % / 24 % |
| (17, 18) | 18 / 79,0 % | 0 / 90,6 % / 23 % |
| (17, 13) | 0 / 91,5 % | 0 / 91,5 % / 14 % |
| (17, 8) | 0 / 93,1 % | 0 / 93,1 % / 13 % |
- Variante con UNA fila `W` añadida (13 filas): mismos números (0 tiles; 87,7 % a (17, 23)).
- Variantes que NO sirven: sur relleno con zona WALL plana o rebajada (v1/v4/v5: `orient` giró la cámara y la métrica se hundió: 73–113 tiles perdidos en v1; causa de la rotación NO diagnosticada) y sur relleno con suelo plano de zona PILLAR (v2: banda blanca de muro lejano en la captura a (17, 23) y falsos huecos en las filas 22–23 que desaparecían al recortar: eran del relleno, no del método).
- Laterales (pilares de por medio; igual HOY que con el recorte): (5, 10) 29 tiles > 25 %, (29, 10) 17; (5, 18) 16 → 9 y (29, 18) 12 → 4 con el recorte. Los pilares tapan el borde lejano de la alfombra: es del original, no de la losa.
- Asimetría sin explicar: el par x = 5 / 29 no da el mismo recuento (130 / 146 tiles en el cuadro; 9 / 4 perdidos); los pares (13, 21), (9, 25), (7, 27) dan casi el mismo % visible (90,3 / 90,3; 89,7 / 89,7; 89,4 / 89,3) pero difieren 5–16 tiles. Hipótesis: convención de la posición del héroe (esquina o centro del tile) o borde del cuadro. Pedida a CC su diagnóstico.
- Capturas: `cmp_slab_before_after.png` (HOY vs recorte a (17, 18)), `cmp_crop_y23.png` (recorte con y sin fila `W` a (17, 23)). A (17, 23) el recorte deja una cara verde oscura y debajo el color de vacío; con la fila `W` extra, una franja gris; ambas son lectura limpia de suelo, y CC decide con las capturas.

## 4. Orden a CC
`stage_m3_trono_c3_delta2_go.md` (reescrita; reemplaza a `stage_m3_trono_c3_delta_go.md`): recorte a 17 × 12, posiciones (17, 21) y (17, 23) en vez de pasillo y rellano, sin cinta `carpet passage`, prueba de simetría especular (0 tiles asimétricos + volúmenes con espejo + 2 mutaciones nombradas), prueba de línea de visión sobre el eje (≤ 30 % por cualquier oclusor, tabla por posición, mutación del bloque de 0,84 H), laterales REPORTADOS, los 3 puntos del delta anterior, hojas lado a lado remake / visor con lectura de lo que se ve igual y lo que no, hashes idénticos fuera de `throne_aliahan`, texto de `CLAUDE.md` propuesto sin aplicar. Carril rápido ≤ 25 min; PARA si hace falta tocar `src/` distinto de `modes.js` o el decodificador del pack.

## 5. Para mi verificación de cierre (cuando CC reporte)
- Reproducir la tabla del eje con mi sonda sobre el árbol de CC; las dos mutaciones; hashes OFF; contar tiles asimétricos.
- Ver con mis ojos `throne1/2/3` desde (17, 18), (17, 21), (17, 23): simétricas, sin losa, puerta = extremo sur de la alfombra; contrastar con la mitad SFC del par (regla de v220: medir contra la imagen original).
- Leer sus hojas del punto 7 y decidir si «la composición detallada» se cumple; lo que no coincida lo listo yo también.
- Diagnóstico del par x = 5 / 29.

## 6. Pendientes de [U]
Pegar el pedido a CC (o pedirme cambios); luego mergear #90; texto de `CLAUDE.md` de #89 (ya mergeado: aplicar) y de #90 / MAPA 1 v2; estandartes como tarjetas anchas (opcional); resto igual que v220 §5 (Ancla v2 y las 7 sugerencias, T02, M5, M6, M2d, T05 / T11, T13, T14).

► A062 · R1.2 · Lectura correcta de la sala del trono: rectángulo simétrico de 17 × 12 tiles viejos que acaba en el borde sur de la nave (la puerta es el extremo sur de la alfombra), sin parapeto, pasillo ni rellano; medido sobre el eje x = 17, la losa de HOY tapa > 25 % de 18–27 tiles de alfombra a (17, 18–23) (visible 79 %) y el recorte da 0 tiles y 87,7–93,1 %; mi propuesta de v220 (parapeto como volúmenes bajos) se retira por empeorar la oclusión.
