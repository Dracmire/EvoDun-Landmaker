<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v223.md | created_at: 2026-11-11T06:01:56.680936Z -->

# Design pass v223 — [U] pasa el informe de CC del commit `14615c2` (delta2) y pide revisarlo antes de pegar la adenda (2026-11-11, ~03:20)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Ref] imagen de referencia · [Repo] código del repo.

## 1. Qué hizo [CC] (según su informe)
Commit `14615c2` en `stage-throne-dress` (PR #90, borrador): `map1.txt` recortado a 17 × 13 tiles viejos (filas 0–11 + UNA fila `W` que `planes` rebaja como frente; sin parapeto, pasadizo, rellano ni muro sur), 576 tiles caminables, `path` 280, 5 cintas, muros O / E con `d: 20`, prueba de simetría, de línea de visión (≤ 30 % en 5 puntos del eje) y rey sobre el POI; 38 PASS; fuera la base «estricta» del Commit 2; hojas remake | visor con lectura de composición.

## 2. Mi reproducción (árbol exportado de `14615c2`, scratchpad `pr90b` y `wt14615`)
| Qué | Resultado |
|---|---|
| Build | `tools/build.py` no cambia nada (`git status` limpio); `derive_roles.py --check` ok |
| Pruebas de nodo | `test_throne_pack` 11, `test_planes` 19, `test_props` 17, `test_objects` 18, `test_controls` 115, `test_modes` 6 modos: todo en verde |
| `test_throne_world_ui` | 38 PASS, 199 s |
| Hashes (`ex_hash87`, 28 entradas, #90 frente a `14615c2`) | idénticos salvo «after throne → images» (herencia de zoom, T13 ya conocido); CC dice «idénticos a `main`»: matiz |
| Simetría (mi sonda) | #90: 56 tiles asimétricos (block 32, path 24, height 56, zone 32); `14615c2`: 0 en todos |
| Línea de visión (mi sonda, mismo método) | eje (17, 23 / 21 / 18 / 13 / 8): 0 tiles > 25 %, peor 25 / 24 / 23 / 14 / 13 %, alfombra visible 87,7 / 89,7 / 90,6 / 91,5 / 93,1 % |
| Par x = 5 / 29 | confirmado: con `heroScreen` 0,50 sale espejo (137 / 137 tiles; 25 / 25 tiles > 25 % en (5, 10) / (29, 10)) |
Veredicto: aceptado como delta2.

## 3. Hallazgos nuevos (míos)
- Caminata de 33 fotogramas sobre `14615c2` (héroe (17, 23) → (17, 7), pasos de 0,5): cámara estable, sin saltos, alfombra 86,7–93,5 %; a y = 22,5 y 21,5: 20 y 14 tiles > 25 %, peor 29 % (filas y 4–5, contrahuellas del estrado: son del original). El 30 % de la prueba pasa con 1 punto de margen: 35 % y caminata con pasos de 0,5 en la adenda.
- El final del borde sur ya NO es un abismo: la fila `W` rebajada de CC se ve como el muro sur del original (en la mitad SFC, el muro de ladrillo con el arco de 1,6 tiles centrado; queda fuera del cuadro); mi propuesta de «suelo plano + cinta de puerta» (v222) se retira.
- Nuevo defecto lateral: con el héroe pegado al muro oeste/este ((5, 18), (5, 22) y espejo) el extremo sur del volumen del muro (`d: 20`) sale como un prisma blanco aislado; antes el muro seguía hasta y = 33. Mi arreglo (`d: 22`) quita el prisma y no toca el eje, PERO rompe la aserción S4b de los muros (hasta 99,5 % de suelo caminable tapado) y mueve el recuento de volumen de 236 a 244: descartado; queda REPORTADO (aspecto de `volumes.js`, fuera de este commit).
- Texto desfasado (para CC): `modes.js` dice «17 x 12 (34 x 24)» y la rejilla es 17 x 13; el comentario OCCLUSION CRITERION menciona la base «estricta» que ya no existe; README del trono con líneas de v1 (624 caminables, fila del parapeto, tabla «two bases» con pasadizo y rellano).
- El criterio del usuario (Commit 2, 25 %) queda sustituido por 30 % (delta2) y 35 % (adenda) en el eje; a (17, 23) CC reporta 1 tile con 26,3 % por un pilar: el usuario lo aceptó al entregar delta2.
- La lectura de CC de la composición (estrado estrecho de remake, 3 + 2 escalones, Cam 6 25° frente a 33–35° del remake, 6 candelabros al borde frente a 8 lámparas de `props` a 1,5 tiles del eje con rótulo, estandartes en el suelo, trono = torre de `props`, suelo verde, medallones como discos) coincide con lo que veo a ojo; la mitad SFC (muro sur con arco y candelabros, estrado plano con ala morada, pilares en 3 pares) confirma pilares y alfombra.

## 4. Orden a CC
`stage_m3_trono_c3_delta2b_go.md` reescrita: caminata con pasos de 0,5 y criterio 35 %, limpieza de texto, observación del prisma sin cambio. Sin código fuera de pruebas y comentarios.

## 5. Pendientes de [U]
Pegar la adenda a CC; luego mergear #90; `CLAUDE.md` de #89 (ya mergeado: aplicar) y de #90 / MAPA 1 v2 (texto de CC + línea del 35 %); T15 (¿dónde probar el aspecto 2D-HD?); resto igual que v222 §4.

► A064 · R1.2 · `14615c2` aceptado como delta2: reproduje build, hashes (salvo T13), 38 PASS, simetría 56 → 0 y línea de visión en el eje (0 tiles > 25 %); la caminata a pasos de 0,5 sube el peor tile a 29 % (contrahuellas del estrado), y el extremo de los muros laterales sale como prisma blanco (el arreglo `d: 22` rompe la S4b de los muros: descartado).
