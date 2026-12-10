<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v218.md | created_at: 2026-11-11T04:36:50.992423Z -->

# Design pass v218 — revisión independiente del PR #90 (Commit 3 del trono: la vestimenta, solo datos) (2026-11-11, ~01:45)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Ref] imagen de referencia · [Repo] código del repo.

## 1. Qué hay que revisar [U] (00:55)
[CC] entrega el Commit 3 como PR #90 en borrador (`stage-throne-dress`, cabeza `d41f4a3`), apilado sobre #89 (`stage-throne-volumes`, `8f0d053`), porque #89 sigue en borrador. Solo cambia `src/modes.js` en `src/` (6 listones, 11 piezas, `objectsOn: true`, sin `z`) más prueba, README y 10 capturas. `CLAUDE.md` NO se tocó (texto propuesto).

## 2. Veredicto [R]
**Aceptado como Commit 3**, con 3 observaciones menores que no bloquean el merge y una petición opcional de 3 líneas (§7). No saltó ninguna PARADA del pedido: `src/` (salvo `modes.js` con datos), `objects.js`, `frame.js`, `props.js`, `planes.js`, `volumes.js` intactos; el suelo caminable no se movió; ningún otro ejemplo cambia de píxeles.

## 3. Lo que reproduje yo (árbol `pr90` = `d41f4a3`)
| Qué | Resultado |
|---|---|
| Build (`tools/build.py`) | idéntico byte a byte al de CC |
| Hashes modo 2 (21 estados) | idénticos a #89; sin errores |
| Hashes de los 11 ejemplos del modo 3 | idénticos a #89; frente a `main` solo `images` tras el trono (herencia de zoom, T13, conocido) |
| `test_throne_world_ui.js` | 33 PASS, 0 FAIL |
| Dibujado (3 pasadas, trono con todo ON / OFF) | 436/400/401 ms / 417/403/408 ms: las cintas no cuestan nada medible |

## 4. Presupuesto de billboards, con mi propia medida (% del panel que cambia al quitarlos; cintas mantenidas)
Dos umbrales: «cualquier cambio de píxel» / «> 8 por canal». Mis cifras salen algo mayores que las de CC (≤ 0,5 puntos), todas muy por debajo del 30 %.
| Posición | Todo (objects + props) | Solo `objects` | Solo `props` |
|---|---|---|---|
| eje 3 | 7,18 / 6,94 | 4,80 / 4,62 | 3,16 / 3,10 |
| eje 6 | 5,30 / 5,14 | 2,63 / 2,54 | 3,25 / 3,18 |
| pasillo | 4,14 / 3,98 | 2,06 / 1,96 | 2,61 / 2,53 |
| rellano | 3,13 / 3,02 | 1,39 / 1,33 | 2,10 / 2,05 |
| oeste 4 | 5,38 / 5,21 | 3,90 / 3,76 | 2,28 / 2,23 |
| este 4 | 6,28 / 6,09 | 4,13 / 4,00 | 2,96 / 2,88 |
| estrado | 8,72 / 8,46 | 6,83 / 6,64 | 4,36 / 4,27 |
| trono | **8,84** / 8,59 | 7,57 / 7,37 | 4,00 / 3,90 |
| (extra) x = 5 | 2,38 / 2,26 | 1,32 / 1,22 | 1,29 / 1,27 |
| (extra) x = 29 | 4,82 / 4,68 | 3,74 / 3,62 | 1,82 / 1,78 |

Peso por pieza (todo ON menos la pieza): el **emblema** pesa 1,7–2,1 % en las posiciones centrales (≈ un cuarto del presupuesto); todas las demás ≤ 0,62 % (maceta oeste 0,62; armaduras 0,12–0,58; estandartes 0,05–0,59; rey 0,13–0,46; canciller 0,13–0,48). La maceta este pesa 0 en 8 de las 10 posiciones (solo se ve desde este 4 y x = 29): desde el eje solo se ve la oeste. No tracé la causa (probable: base fuera del cuadro a la derecha, el héroe está al 52 % del ancho, y el pilar alto de ese lado delante).

## 5. Corredor, bases y cintas
- **Bases (estático):** las 11 sobre tiles caminables; ninguna sobre un tile bloqueado; ninguna con `z`. Rey, canciller, armaduras, estandartes y emblema en la banda norte (1,05 H), macetas en el suelo (0 H).
- **Corredor:** vacío (ninguna pieza salvo el rey sobre `path` entre la fila del héroe y y = 8) en las 8 posiciones y en x = 5 / x = 29. Los candelabros de `props` en el corredor: 0 desde el estrado y el trono, 6–11 desde las demás posiciones (reportados, no aseverados). Tres piezas SÍ están sobre tiles `path`, pero al norte del trono, detrás del objetivo: estandartes centrales (13, 4) y (20, 4) y el emblema (17, 4). El corredor las excluye por definición («entre el héroe y el trono»); hay que decirlo en el texto de `CLAUDE.md`.
- **Reparto de tiles (datos):** 304 de 304 tiles de `path` cubiertos, 0 tiles de listón fuera de `path` (también por mutante, §6).
- **Cobertura DIBUJADA (mi medida, píxeles de la tapa del tile en el buffer de picking que cambian al quitar las cintas, sin billboards):** de los píxeles visibles de `path`, quedan pintados **94,1–98,0 %** según la posición. El resto (2–6 %) son (a) franjas en el borde del cuadro, donde el centro del tile cae fuera del panel (p. ej. con el héroe en el estrado, la fila y = 14 entera, 14 tiles, ≈ 9 400 px; en el eje 3, la fila y = 25 del pasillo, 4 tiles de 1 284 px cada uno) y (b) rendijas detrás de los bloques del terreno que flanquean el pasillo (con el héroe en el eje 3: la fila y = 22, x 10–15 y 20–22, deja ≈ 278 de ≈ 1 300 px por tile a la vista). Causa: `frame.js` (M4c-1) solo pinta un tile si su **centro** pasa `ownGround`; es herencia, no defecto del commit. Consecuencia: la aserción «≥ 99 % de los tiles `path` con centro visible están pintados» (266/266, 277/277, …) es casi una tautología con esa regla; no mide esas franjas. Sangrado real de las cintas sobre tapas fuera de `path`: ninguno (solo el halo antialias de 1 px en las juntas). Anotado como ◇ T14.

## 6. Mutantes sobre las pruebas nuevas (cambios en los DATOS de `modes.js`, árbol aparte por mutante; cada uno corrió el `test_throne_world_ui.js` completo)
| # | Cambio en los datos | Resultado |
|---|---|---|
| m1 | canciller (24,5; 7,5) → (22,5; 7,5), sobre la alfombra | MUERE: corredor |
| m2 | maceta oeste 0,8 × 0,6 H → 6 × 6 H (sigue habiendo 11 piezas) | MUERE: presupuesto 50,2 % |
| m3 | serpentina de la nave una fila corta (y 4–22) | MUERE: cobertura 290/304 y dibujada 1 737/1 755 |
| m4 | `z: 1` en un estandarte | MUERE: declaración |
| m5 | `props: false` en el ejemplo | MUERE: declaración (2 aserciones) |
| m6 | quitar `objectsOn: true` | MUERE: declaración y cobertura dibujada (0 de 1 755) |
| m8 | emblema 2,4 → 9 × 9 H | MUERE: presupuesto 36,7 % |
| m9 | ribete oeste en x = 9,5 (fuera de `path`) | MUERE: cobertura (20 tiles fuera de `path`) |
| m10 | maceta oeste sobre un tile de pilar (6,5; 20,5) | MUERE: bases (10 de 11) |
| m13 | armadura este sobre la alfombra (20,5; 12,5) | MUERE: corredor y bases |
| m14 | un estandarte a 6 H | SOBREVIVE: presupuesto 8,26 %, ninguna regla limita alturas → equivalente por regla |
| m15 | el rey a (12,5; 12,4), en medio de la alfombra | **SOBREVIVE: agujero real** (nada fija el rey sobre el POI y el corredor lo excluye por nombre) |

Las 3 mutaciones de CC (telón 6 × 6 H → 49,8 %; canciller en (17,5; 14,5) rompe 6 de 8; un tile menos 303/304) las reproduje sin tocarlas. 10 de 12 míos mueren; 1 equivalente declarado; 1 agujero.

## 7. Observaciones y mis decisiones sobre las desviaciones de CC
1. **Texto viejo:** el comentario DECLARATION de `modes.js` dice «el emblema = una tarjeta `banner`»; el dato es `pillar` (explicado en el comentario siguiente). Corrección de una palabra.
2. **Agujero m15:** falta una aserción «la base del rey está en el POI (máscara `poi`, tiles x 16–17, y 6–7)».
3. **Aserción dinámica:** renombrarla («tiles `path` con el centro visible»: lo que mide) y reportar la cuota de píxeles (94–98 %), o dejarlo como está con una frase en el README. No bloquea.
4. Decisiones mías sobre lo que CC declaró: serpentinas de 1 tile = lo pedido; emblema como `pillar` (un `banner` pinta poste y bandera descentrada) = ACEPTADO; rey en (16,5; 7,4) con el landmark de `props` en el tile del trono = aceptado; personas sin colisión = aceptado (bloquearlas cambia el suelo caminable); rótulos «lamp 1.2 H» siguen (`props.js` PARADA) = aceptado, declarado.
5. **Composición contra el remake [Ref] (axis 6):** alfombra, ribete, medallones, estrado y rey leen bien frente a la composición del remake (par `p_20261029_192049`). Diferencias visibles: los 4 estandartes son postes finos con bandera pequeña, el remake los cuelga anchos y rojos; podrían ser tarjetas `pillar` rojas de ≈ 0,9 H de ancho (solo datos). Los candelabros de `props` (12, con rótulo) dominan el centro más que los 4 del remake. La zona del trono está cargada (landmark de `props` + rey + emblema + 2 lámparas). Hipótesis, no defecto.
6. **Texto propuesto para `CLAUDE.md` (mi retoque):** igual al de CC, más: el 8,21 % es «% de los píxeles del panel que cambian al quitar los billboards» (mi medida 8,84 % en el trono, tope 30 %); el corredor excluye al rey y los estandartes centrales y el emblema están sobre alfombra al norte del trono; «304 de 304» es reparto de tiles, el 94–98 % de los píxeles visibles de la alfombra queda pintado (franjas de borde y rendijas tras bloques, `frame.js`).

## 8. Lo que CC no corrió (carril rápido) y qué hice yo
`regress`, `test_window_session_ui`, `test_modes_ui`, `test_modes_leak_ui`, verificador. Como `objectsOn: true` es nuevo en un ejemplo, la fuga de estado entre ejemplos era el riesgo natural: corrí `test_modes_leak_ui` y `test_modes_ui` (§9).

## 9. Pruebas extra mías sobre `pr90`
| Prueba | Resultado |
|---|---|
| `test_modes_leak_ui` (fuga de estado entre ejemplos; `objectsOn: true` es nuevo) | 6 PASS, 0 FAIL (370 s) |
| `test_modes_ui` | 270 PASS, 0 FAIL, sin errores de página (755 s) |
| `test_golden_throne_ui` (el trono de degeneración, intacto) | 10 PASS, 0 FAIL (18 s) |
| `test_stage_objects_ui` | PASS hasta el primer tramo; aborta con ENOENT en `tools/ui/.cache/maps/height.png` (caché no generada en este árbol; tampoco existe en el árbol de #89): entorno, no el PR; no lo repetí |

No corrí `regress` ni `test_window_session_ui`: quedan para la pasada de cierre.

## 10. Para mi pasada de cierre (se suma a v213 §5, v214 §4, v215 §6, v216 §5, v217 §5)
- `regress` completo y `test_window_session_ui` sobre la cabeza final del trono.
- La maceta este: si el usuario la quiere visible desde el eje, moverla 1 tile hacia dentro es solo datos; no lo hago sin pedírtelo.

## 11. Pendientes de [U]
Mergear #89 y luego #90 (apilado: mergear primero #89; si se borra su rama al mergearla, GitHub suele reapuntar #90 a `main`; si no, cambiar la base a mano); texto de `CLAUDE.md` de #89 y de #90 (con mis retoques); petición opcional a CC del §7 (puntos 1–3, ver `claude/stage_m3_trono_c3_delta_go.md`); estandartes como tarjetas anchas (opcional); torre del soñador/clip; subida continua al estrado; Ancla v2 y las 7 sugerencias; T02; M5; M6; M2d; T05/T11; T13 (PR aparte).

► A059 · R1.2 · El PR #90 queda aceptado como Commit 3: reproducido (build, hashes, 33 PASS), presupuesto ≤ 8,84 % (tope 30 %), corredor vacío, 304/304 tiles de `path` con cinta, y 10 de 12 mutantes de datos mueren; hallazgos menores: el 94–98 % de los píxeles visibles de la alfombra se pinta (franjas de borde y rendijas tras bloques por `frame.js`), un agujero de prueba (nada fija el rey sobre el POI) y un comentario viejo (emblema `banner` vs `pillar`).

◇ T14 · `frame.js` solo pinta un tile de cinta si su centro pasa `ownGround`: franjas en el borde del cuadro y rendijas tras bloques quedan color de terreno (2–6 % de los píxeles visibles de la alfombra en las 10 posiciones); arreglo posible = pintar el polígono recortado a los píxeles visibles (toca `frame.js`, hoy PARADA).
