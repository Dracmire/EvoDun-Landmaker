<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v130.md | created_at: 2026-11-05T16:46:02.529887Z -->

# next_crystallizer_design_pass_v130 — PASO 0 de S4: revisión y GO de S4a (5-nov-2026)

Base de CC: origin/main ebfe5ae (#59 y #60 mergeados). CC midió en Chromium 1243 con scripts en scratch; repo sin cambios.

## VERIFICADO por mí
- `h` del landmark no lo lee `src/`: solo `contract.js` (LAND_H fijos) y `shape.js:282` (copia `landmarks`); los `.h` de pocket.js son de pisos. En `data/shrine_pier_x4.json` valen 5.6 (shrine) y 1.4 (pier); `tools/derive_shrine_pier_x4.py` los usa como elevación del terreno de la plataforma (`np.where(r <= b['solid'], b['h'], out)`). La premisa "leer h del pack" de v89 (fila C3) era un error mío; CC tiene razón.
- Definición de Z/X/Hub en v60: Z = flujo de la cadena en profundidad, X = lateral, Hub = >= 3 puertas reales o sala casi isótropa (aspecto PCA < 1.35) con giro >= 60°. Vive en scripts de mock (`gen_window.py room_dirs`), no en el repo; P3 no está implementado. Por eso CC no encuentra las "salas Z".
- v28: los des-aplanadores (L5) se colocan donde enmarcan (flancos del eje, esquinas de cambios de nivel, fondo); 3–6 alturas de héroe des-aplanan, ~1 no.

## Cifras de CC (no repetidas por mí)
- dac_stage sin objetos (0 árboles, 0 landmarks, 0 markers, sin contract ni objetivo); x4_stage con contract, 123 árboles, 2 landmarks; diorama31_stage sin objetos.
- Héroe 105.7 px por 1 H (13.8 %); segmento vertical de 1 H con cam.p, 97.3 px (0.92).
- De 20 tiles laterales de las 4 transiciones, solo 2 no son caminables.
- 431 px sobre los pies del héroe (≈ 4.08 H con la convención del héroe; ≈ 4.43 H con la vertical).
- Redibujar 40 billboards 0.086 ms; reconstruir la forma 0.97–2.16 s; insertar 25 tiles 1.2–2.4 ms y +5 niveles.
- Razones near/far del héroe 1.393 / 0.602 (idénticas a S1); billboard de 1 H 135.6 px cerca / 58.6 px lejos.

## Decisiones propuestas [R] (el usuario las aprueba o cambia)
1. Origen: lista declarada en `dac_stage` con el formato futuro `billboards {kind, x, y, hH}` del tratamiento; las reglas por sala (P3) después.
2. Altura de billboards = convención del héroe (sprite + depthScale); volúmenes = geometría real.
3. `h` del pack: ignorado; cada objeto declara `hH`.
4. Volúmenes en S4b: solo sobre tiles no caminables o exteriores, con 2 tiles de margen lateral junto a las transiciones; no en S4a.
5. Objetos altos pueden salir del cuadro (silueta cortada [Ref DQ3]); heroFrac 0.14 sin cambios.
6. Salas Z: definición de v60; no implementar P3 ahora.
7. Parámetros del landmark siguen siendo hipótesis (S4c).

## Siguiente
- GO S4a en `claude/stage_m3_s4a_go.md` (billboards en H, interruptor `objects`, orden común héroe + objetos, visibilidad de base, pruebas con mutaciones, pasada completa con shards).
- S4b (volúmenes) y S4c (landmark en transición) tras ver S4a.

Siguiente nota: v131.
