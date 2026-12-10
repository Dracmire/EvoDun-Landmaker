<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v185.md | created_at: 2026-11-09T18:21:50.137639Z -->

# Design pass v185 — #82 mergeado y prompt del PR «CAPAS» (toma dorada 1) (2026-11-09, ~15:45)

Etiquetas: [U] usuario · [R] revisor (yo) · [Repo] código/docs en el repo · [CC] informe de CC.

## 1. Qué pasó
- [U] mergeó #82 «ALTURA» (15:16): `main` = `307374f` (B′ + sliders `vScale` / `exag` + exención con nombre de `exag`). Nada pendiente de #82.
- [R] escribí el prompt del siguiente PR: `claude/stage_m3_m4c_capas_go.md` (rama `stage-m4c-capas`, commits 1 y 2; CC se PARA tras el informe; la toma 2 va aparte).

## 2. Qué dice el prompt (decisiones de diseño [R]; [U] las aprueba al pegar)
| # | Decisión | Por qué |
|---|---|---|
| 1 | Las cuatro capas del encuadre (P primer plano, G guía, R ruta y meta, F fondo) se ponen A MANO como DATO en un ejemplo nuevo (`golden_door`, id sin «forest» para no entrar en el filtro de `test_forest_ui`) | Es la prueba de capacidad del Ancla: reproducir una escena del remake en composición con cubos y datos a mano; las reglas la generarán después |
| 2 | Mecanismo mínimo, neutro por defecto: dos campos opcionales en `objects` (`wH`, `always`) y una lista nueva `ribbon` (cinta de tiles a ras de suelo) en un módulo nuevo `src/frame.js`, con UNA línea guardada en `drawOverlays` | Hoy un objeto no puede ser ancho (fachada, masa de follaje) ni cortar el borde de abajo (la regla S4a `ownGround` lo descarta), y la ruta no se dibuja nunca (`props.compute` solo devuelve la lista de tiles) |
| 3 | La puerta y la fachada van como objetos sobre el tile de la meta (POI A, 2,0 H), NO sobre la plataforma de 4 H de B′; la torre del terreno (6,88 H) queda detrás como masa de fondo | En B′ la puerta del terreno está +4 H sobre la meta y no se alcanza caminando. Es una mentira de composición DECLARADA; si no funciona, CC se para y decido yo con [U] (salida posible: ejemplo «terreno sin torre») |
| 4 | Herramienta de toma emparejada `tools/ui/m4c_golden.js`: panel con la proporción del área válida de la captura (sin la barra de YouTube), lecturas del visor por capa, mis lecturas del remake como NÚMEROS en el repo, comparación por MANCHAS (rejilla 40 × 22, claro / oscuro respecto de la mediana propia). El lado a lado y las manchas SOLO en `tools/ui/out/` | Material de terceros no entra al repo; las lecturas y manchas son control de fallas (como M4a), el juez es [U] mirando el lado a lado |
| 5 | Autorización por adelantado: si una expectativa que solo CUENTA los ejemplos del modo 3 falla por añadir el ejemplo, CC la cambia y lo anuncia con cifra vieja y nueva. Cualquier otra expectativa que cambie: STOP | `test_modes_ui` y otros cuentan ejemplos; el cambio es mecánico. Lo autoriza [U] al pegar el prompt |
| 6 | STOP si: no se ve la fachada / puerta en cuadro desde el talud E; `objects.js` / `render.js` exigen más que lo dicho; cambia el hash de algún estado existente; `E.frame.draw` multiplica por más de 2 el tiempo de cuadro; algo exige tocar `shape.js`, `rooms.js`, `planes.js`, `props.js`, `orient.js`, cámaras de modos 1 y 2 o datos de Forest | Neutro = idéntico (21 hashes de `m2_hashes` + `forest_a` / `forest_b` / `aurhea`); `render.js` y `ui.js` son compartidos ⇒ `regress` obligatorio |

## 3. Lo que NO verifiqué [R]
- Las medidas de 17.17 que van en el prompt (héroe ≈ 0,11; puerta ≈ 1,8-1,9 H; fachada ≥ 3,3 H; ruta ≈ 2 H → 1,3 H; puerta a ≈ 0,3 / 0,3 del área válida) son a ojo (±15 %); el prompt pide a CC que mida él y las use solo para contrastar.
- Las firmas de `E.frame.ribbonTiles` / `E.frame.draw` son una propuesta mía a partir de la lectura de `objects.js`; CC puede ajustarlas si las del repo difieren (el prompt lo permite si no cambia nada por defecto).
- Que la ventana [valle, talud E] contenga el POI A y el tile (46, 28) lo sé de #82 (`m4c_shots.js`); CC lo comprueba en el commit 2.

## 4. Estado y siguiente
- Se envía el prompt a [U]. CC hace commits 1 y 2 y se para con un informe de seis puntos (lecturas, manchas, segundos, hashes, comparación capa por capa, dudas). Yo verifico entonces: hashes por mi cuenta, `ribbonTiles` en nodo, y miro el lado a lado.
- Después: prompt de la toma 2 (17.01, camino entre árboles sin meta) tras ver la toma 1; M5, M6 (reducido), M2d y el PR de sincronía de docs siguen en la cola.
- Pendientes de [U]: aprobar / editar las 7 sugerencias de Ancla; «guardar» para reescribir el Estado vigente (A013–A023, #81 y #82 mergeados); repo público → privado (T02); Pages.

► A023 · R1.1 · Prompt del PR «CAPAS» listo: la toma dorada 1 se hace con las cuatro capas puestas a mano como dato (`wH` / `always` en objetos + cinta `ribbon` en `src/frame.js`, todo neutro por defecto), puerta y fachada sobre la meta (2 H) con la torre del terreno detrás como fondo; CC se para tras la toma 1.
