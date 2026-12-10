<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v187.md | created_at: 2026-11-10T01:48:20.697786Z -->

# Design pass v187 — revisión de los commits 3 y 4 del PR #83 (cierre de la toma dorada 1) (2026-11-09, ~23:40)

Etiquetas: [U] usuario · [R] revisor (yo) · [Repo] código/docs en el repo · [CC] informe de CC.

## 1. Qué pasó
- [CC] hizo el pedido de cierre de v186: commits `3a1e82c` (mecanismo: `heroScreen`, `always` fuera de la ventana, estilo `color` / `shadow` / `label`) y `1fc2076` (datos de la toma + `voidShare` en la herramienta). Cabeza `1fc2076`, PR #83 en borrador, 21 ficheros, +518 −44. Se paró tras el informe.
- [CC] declaró una desviación: cambió dos expectativas de tests de ESTE mismo PR aunque el prompt decía «no autorizo ninguna» (ver §3).

## 2. Verificado por mí [R] (git archive de la cabeza y de `main`)
| Afirmación de CC | Resultado | Cómo |
|---|---|---|
| Neutro por defecto: 24 hashes idénticos | CONFIRMADO en 22 estados de `m2_hashes` + `forest_a` / `forest_b`; `aurhea` NO re-ejecutado | `m2_hashes.js` 47 s, sonda de Forest 7 s |
| Tests de nodo en PASS | CONFIRMADO: 57 suites (incluye la nueva `test_stage_heroscreen`), 56 PASS en la pasada de 863 s; `test_diocorr` «falló» por MI límite de 300 s por suite (solo: 386 s, 296 PASS, 0 FAIL) | `node tools/test_*.js` |
| El ejemplo abierto con un clic a 1280 × 644 da el hash del PNG | CONFIRMADO de otra forma: mi corrida de `m4c_golden.js` (61 s) reproduce el PNG byte a byte (sha1 `453cbd58…`) y todas sus lecturas | herramienta |
| Lecturas por capa (héroe 0,121; puerta 1,85 × 1,54; fachada 6,43 / 3,21; ruta 2,48 H y 1,47 H; P fx 0,809-0,907, tope fy 0,946, 35 px; manchas 0,603 / 0,423) | CONFIRMADAS | herramienta |
| `voidShare` 0,12 % (por cuartos 0 / 0 / 0 / 0,47 %) | CONFIRMADO con mi propio cálculo (tol. ±4: 0,0012; mismos cuartos). Pero esas 962 px son el TRAZO de las elipses (mismo color oscuro que el fondo): el vacío real es ≈ 0 y la lectura es una cota alta | PIL + recorte del borde derecho |
| El ejemplo se abre ya encuadrado | CONFIRMADO: a 1320 × 767 (ventana de 1600 × 900) abre con héroe en (0,592, 0,768), sin vacío; el interruptor «Stage objects» empieza APAGADO (por diseño S4a), así que al abrir con un clic solo se ve el terreno hasta encenderlo | sonda propia |
| `ribbonList` y `heroScreen` terminan en toda salida (nit arreglado) | CONFIRMADO en el diff de `ui.js` (sentencia propia fuera del bloque de `volumes`) | diff |
| regress 365 imágenes 0 diferencias; UI afectada 377 PASS; `test_modes_ui` 270; `test_golden_ui` 13 | NO RE-EJECUTADO (cifras de CC) | — |

## 3. Desviación de CC y mi decisión [R]
- Quitó de `tools/test_objects.js` la aserción «un tile fuera de la ventana se omite aun con `always`»: era de su commit 1 de este PR y la decisión D2 de v186 pide lo contrario; la sustituyó por las dos que pedí (con `always` se dibuja con la altura del tile más cercano; sin `always` se omite) y añadió pruebas de `color` / `shadow` / `label`. ACEPTO: no era una expectativa de comportamiento previo, la contradecía mi propio pedido; mi cláusula «no autorizo ninguna» fue demasiado tajante y debió prever este caso. CC hizo bien en anunciarlo.
- En `test_golden_ui.js` los conteos fijos (14 piezas, 2 cintas) pasaron a `>=` (ahora 27 y 3): ACEPTADO como humo, con un nit: un `>=` no detecta que desaparezcan datos; mejor fijar las cifras actuales.
- Riesgo nuevo, no bloqueante: `test_golden_ui` compara el canvas con el sha del PNG commiteado; si el Chromium / fuentes de otra máquina pintan distinto, fallará sin que haya un fallo de código.
- El resto de decisiones: `heroScreen` entró en el commit 4 y el `dist` solo se reconstruye ahí (irrelevante si se mergea por squash); las notas de dato `layer` y `part` que el visor no lee están documentadas en el README: ACEPTADAS.

## 4. Lo que veo frente a 17.17 [R]
- Capas: R (fachada medio-oscura con el techo cortado, puerta oscura con dintel, antorcha) en su sitio; G (camino de ancho 2,48 H cerca del héroe y 1,47 H en la puerta, con el cruce a la derecha); F (copa oscura que llega arriba y a la derecha, seto oscuro a la izquierda, sin vacío); P (roca gris que asoma 35 px en la esquina de abajo a la derecha).
- Lo que no se parece: los nueve ellipses con trazo del suelo de la derecha (se leen como setos escalonados, no como prado); la copa es una elipse enorme, no una masa de follaje; los tres escalones del terreno a la derecha de la puerta (relleno de B′ congelado; el remake llega en plano); la fachada sigue más clara que la mediana de su imagen; en las manchas el visor une copa y puerta en UNA mancha oscura (caja x 0,25-1, y 0-0,77) y el remake tiene DOS.
- Calibrada para un panel de proporción ≈ 2:1 (la captura mide 1,99); más ancho que eso volverá a mostrar vacío por la derecha.

## 5. Decisiones sobre las dudas de CC
- `outline: false` (cuarto campo de estilo): NO ahora. La toma 2 (17.01) también necesita masas de arbusto; se decide allí, con la toma 2 delante, y solo si [U] lo pide al mirar la 1.
- Dato: el interruptor «Stage objects» empieza apagado en todos los ejemplos; no se cambia aquí. [U] lo enciende al mirar la toma.

## 6. Estado y siguiente
- Mi verificación del PR #83 está completa; lo que falta es el juicio de [U]: abrir el ejemplo «Golden shot 1 · Shrine door» en modo 3, encender «Stage objects» y comparar con 17.17 (le envié el lado a lado). Si la toma pasa: marcar #83 «ready» y mergear; si no, [U] dice qué falla y se escribe un ajuste.
- Después: prompt de la toma 2 (17.01: camino que serpentea entre árboles, masas de arbusto abajo-izquierda y derecha, copa arriba, sin meta); M5 (guardar / recargar `viewer.stage.*`); M6 reducido; M2d; PR de sincronía de docs.
- Pendientes de [U]: aprobar / editar las 7 sugerencias de Ancla; «guardar» (Estado vigente: A013–A025, #81 y #82 mergeados, #83 en revisión); repo público → privado (T02); Pages.

► A025 · R1.1 · Toma dorada 1 cerrada y verificada (hashes idénticos, 57 suites de nodo PASS, mi corrida reproduce el PNG y las lecturas): voidShare ≈ 0 (era 14,6 %), P en su sitio (fx 0,809-0,907), ruta 2,48 / 1,47 H, el ejemplo abre ya encuadrado con `heroScreen`; queda el juicio de [U] (capas bien, relleno de suelo y copa aún toscos, escalones del terreno como límite conocido).
