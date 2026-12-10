<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v186.md | created_at: 2026-11-09T23:11:21.765516Z -->

# Design pass v186 — revisión del PR #83 «CAPAS» (toma dorada 1) y pedido de cierre (2026-11-09, ~20:25)

Etiquetas: [U] usuario · [R] revisor (yo) · [Repo] código/docs en el repo · [CC] informe de CC.

## 1. Qué pasó
- [CC] implementó el prompt «CAPAS» (v185): PR #83 en borrador, rama `stage-m4c-capas`, cabeza `e5531b0`, 2 commits (`ba34d92` mecanismo, `e5531b0` toma y herramienta), 19 ficheros, +403 −30. Se paró tras el informe, como se pidió.
- [R] verifiqué por mi cuenta sobre `git archive` de la rama y de `main` (`307374f`).

## 2. Verificado por mí [R]
| Afirmación de CC | Resultado | Cómo |
|---|---|---|
| Neutro por defecto: hashes idénticos | CONFIRMADO en 22 estados de `m2_hashes` + `forest_a` / `forest_b` | `m2_hashes.js` y sonda de Forest sobre `main` y la rama (43 s y 38 s; 3 s y 4 s) |
| Tests de nodo en PASS | CONFIRMADO: 56 suites PASS, 0 FAIL (600 s con los hashes corriendo en paralelo) | `node tools/test_*.js` |
| Lecturas del visor por capa | CONFIRMADO: mi corrida de `m4c_golden.js` (37 s) reproduce sus cifras y el sha1 de `golden_door_viewer.png` | tabla de §3 |
| Ningún test cuenta los ejemplos de modo 3 | NO RE-EJECUTADO (cifra de CC); coherente: `test_modes_ui` 270 igual que antes | — |
| `regress` 365 imágenes 0 diferencias (dos veces), UI 373 PASS, `test_modes_ui` 270 PASS | NO RE-EJECUTADO | cifras de CC |
| Cinta ≈ 0 de coste por cuadro | PLAUSIBLE: mis 10 cuadros dan 41,7 ms sin y 30,7 con (ruido) | `m4c_golden.js` |
| Campos nuevos de `ui.js` (`window`, `heroAt`, `heroFrac`) | ACEPTADOS: opcionales, ausentes = como antes; CC los declaró. Nit: `ribbonList` se reinicia dentro del bloque de `volumes` | diff de `ui.js` |

## 3. Lo que vi frente a 17.17 [R] (lado a lado propio, `tools/ui/out/m4c/`, no al repo)
- R (fachada, puerta, antorcha) cae donde en el remake: fachada x 0,09-0,49 con el techo cortado; puerta (0,286, 0,40) 1,85 × 1,54 H vs 1,79 × 1,49; héroe 0,121 vs 0,12.
- VACÍO: 14,6 % del cuadro es color de fondo (0,3 / 7,1 / 19,5 / 31,5 % por cuartos de alto). A la derecha de x ≈ 0,67 no hay mapa (52 tiles, héroe en x 49,5). La herramienta de CC no lo midió: su lectura F solo mira las seis filas de arriba y la banda M3a; dice «cerrada». Hallazgo: el control de fallas no cubría el rasgo 3 en los lados.
- P: la roca en fx 0,62-0,70; en 17.17 en 0,81-0,91. La lectura de P no traía posición.
- Ruta: 1,57 H cerca del héroe vs 2,4 H; junto a la puerta 1,47 vs 1,5.
- Manchas: concordancia 0,524, IoU 0,355. La fachada es de valor claro y en el remake medio-oscuro; la copa verde plano queda más clara que su mediana: estructura de valor, no matiz.
- Tronco pálido sobre la copa; sombras de contacto anchas; etiquetas de texto de cada pieza.
- Los tres escalones del terreno hasta la meta (0,5 / 1 / 2 H) son relleno de B′ congelado.
- Defecto de uso: al abrir el ejemplo con un clic el encuadre no es el de la captura (la cámara la pone la herramienta con un pan a mano).
- Mapa de la ventana de `golden_door` (sondeo propio): valle a 0 H al sur; la meseta del POI A a 2 H en x 37-51, y 23-29; los tiles bloqueados de 2 H al oeste están detrás de un acantilado de ≥ 4,5 H, así que mover el héroe al oeste para ganar escena a su derecha no funciona sin más (la base de la fachada quedaría tapada).

## 4. Decisiones [R] del pedido de cierre (`claude/stage_m3_m4c_capas_b_go.md`)
D1 `heroScreen: [fx, fy]` como parámetro de composición del ejemplo (la maqueta general necesita saber dónde cae el héroe en el cuadro). D2 piezas `always` fuera de la ventana, con la altura del tile más cercano (el cierre lateral y el primer plano no dependen de lo ancho que sea el mapa de relleno). D3 campos de estilo opcionales (`color`, `shadow`, `label`): la estructura de valor es parte del encuadre y la imagen de comparación no debe llevar etiquetas. D4 `voidShare` como lectura de control (remake: 0 %). Datos: cerrar el borde este con masas, roca en su esquina, ruta que se estrecha, valores oscuros donde el remake los tiene. STOP: sin autorización de cambiar expectativas; el vacío no baja de ≈ 2 %; los hashes cambian.
- No verificado: las medidas de 17.17 en el prompt (P fx 0,81-0,91, fy ≥ 0,947) salen de la lectura de CC sobre recortes (±5 px); pedí que las revise. Que «≈ 13 tiles de escena a la derecha del grupo» es cuenta mía a ojo.

## 5. Estado y siguiente
- PR #83 sigue en borrador; no mergear hasta cerrar el pedido de ajuste y que [U] mire el ejemplo ya encuadrado.
- Después: yo verifico (hashes, `heroScreen`, `voidShare`, lado a lado) y [U] decide si la toma 1 pasa; luego prompt de la toma 2 (17.01, camino entre árboles, sin meta).
- Pendientes de [U]: aprobar / editar las 7 sugerencias de Ancla; «guardar» (Estado vigente: A013–A024, #81 y #82 mergeados, #83 en curso); repo público → privado (T02); Pages.

► A024 · R1.1 · PR #83 verificado (hashes idénticos, 56 suites, mis lecturas = las de CC): la toma 1 acierta la capa R pero deja 14,6 % del cuadro en vacío (rasgo 3 sin cerrar en los lados), la roca P fuera de sitio y la cámara fuera del ejemplo; el control de fallas no miraba el vacío lateral. Pedido de cierre: `heroScreen`, piezas `always` fuera de la ventana, estilo de placeholder y `voidShare`.
