<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v161.md | created_at: 2026-11-08T05:42:06.068789Z -->

# Design pass v161 — Revisión del PR #74 completo (M3a entregado) y hallazgo «las reglas no leen `poi`» (2026-11-08, ~03:00)

Etiquetas: [U] usuario · [R] revisor (yo) · [Ref] material de referencia · [Repo] código/docs en el PR · [CC] informe de CC.

## 1. Qué pasó
- [CC] entregó M3a como PR #74 en borrador: 4 commits (8c89e07 datos, d135794 1b, 6d87595 fuente integrada y ejemplos, de41db8 capturas y arreglo de test). Sus dudas: ejemplo por defecto A/B, terrazas además de subs, puerta quitada del POI, párrafo en `CLAUDE.md`. Informe pegado por [U] 02:37.

## 2. Qué verifiqué
VERIFICADO por mí [Repo, `pr/74` de41db8; árbol extraído a mano, sin tocar el repo]:
- `src/stage.js`, `orient.js`, `planes.js`, `props.js`, `shape.js` sin cambios. `src/ui.js` +21 líneas (`forestPack`, `zoneEx`/`zonePack`, `winEnter` con terrazas y subs, `winExit` con la mutación `skipShapeRestore`, `sc.subs` en el ejemplo de ventana) y `src/modes.js` 4 líneas (dos fuentes, dos ejemplos). `data/packs.js` regenerado por `tools/build.py` (`EVO_FOREST_PNG`). Cambio de test: `win: !!x.roomSet` → `!!x.stageHero` en `test_window_session_ui.js` (equivalente para los ejemplos que existían).
- `node tools/test_forest_roles.js`: 17 PASS en 2 s. Coinciden con el informe de CC: 6 zonas conexas {1: 680, 2: 376, 3: 140, 4: 624, 5: 440, 6: 132 px}; alturas A {0, 0,267, 0,533, 3,333 H; 4 niveles} y B {0, 2, 4, 6, 10,88 H; 5 niveles}; peor descarte sin torre 7,4 % (A) y 17,3 % (B) en las ventanas que ofrecen los ejemplos; 21,2 % en B solo en la ventana de las seis zonas (INFO).
- Hashes de canvas con `tools/ui/m2_hashes.js` y `EVO_ROOT` (main e3ff74c vs el PR): 22 claves, 0 diferencias, 38 s cada uno.
- Capturas: las 12 integradas vs las 12 de archivo difieren en 0,04–0,9 % de los píxeles y solo en el raster de los rótulos «lamp 1.2 H» (misma geometría, héroe y ranuras). La A se lee casi plana salvo la torre; la B muestra relieve, con la meseta SO a 6 H tapando la vista en la ruta.

NO VERIFICADO (cifras de CC que no repetí): regress 365 imágenes / 0 diferencias (940 s), `test_modes_ui` 269 PASS (741 s), `test_window_session_ui` 30 PASS (854 s; el primer intento, 26 PASS y 4 FAIL, fue un test sin actualizar), grupo leak + zones + forest 31 PASS (363 s). Esos tiempos son con 4 trabajos en paralelo.

## 3. Hallazgo [R]: las reglas del modo 3 no leen `poi`
- En la tabla (g) de CC, al normalizar las zonas la meta del valle A pasa de x = 47 a x = 8 y la del B de x = 8 a x = 50; en las capturas, el yaw del valle A pasa de 270 a 90. Mover el POI A de la torre a (19, 11) no cambió nada: «ninguna regla del modo 3 lee `poi`».
- Consecuencia: en un mapa viejo el eje (rasgo 1) y la meta (rasgo 5) salen de la geometría de la sala, no del lugar al que va el juego (puerta de la torre, salida B). Para M3a (juicio por rasgos) basta; para M4 (toma emparejada contra el remake) y para M3b (la fuente en el agua, pocket C7) no.
- Propuesta [R], pendiente de [U]: un Paso 0 «meta desde POI» (solo informe) antes de M3b y M4. Reordena el plan: regla 3 de la brújula, decisión de [U]. Pedido: `stage_m3_poi_goal_step0_go.md`.

## 4. Decisiones sobre las dudas de CC (aceptadas por [R])
Ejemplo por defecto: ninguno (alturas A/B se eligen en M4); terrazas además de subs: sí; POI de la puerta quitado: sí; párrafo de `CLAUDE.md`: sí; B 21,2 % en una ventana que no ofrece ningún ejemplo: INFO (la parada del 20 % vale para las ventanas ofrecidas). Proceso: la primera corrida de `test_window_session_ui` costó 952 s por un test que dependía de `roomSet`; el `git grep` previo debe incluir propiedades de ejemplo, no solo ids. Total de verificación de M3a ≈ 1.800 s de pared (M2: 86 min).

## 5. Abierto
- [U] merge del PR #74 (y que lo mire: A vs B en `M3a_A_vs_B_integrada.png`).
- [U] decide si el Paso 0 «meta desde POI» va antes de M2c (mi recomendación: sí, es núcleo; M2c es comodidad).
- Tiempos medidos de M3a para la tabla de `CLAUDE.md` (docs PR pendiente): regress 940 s, `test_modes_ui` 741 s, `test_window_session_ui` 854 s, leak + zones + forest 363 s (con 4 en paralelo).
- Pendientes de [U] de antes: aceptar el alcance de M3 (reglas de render sobre un mapa viejo anotado); confirmar Aurhea's Fountain ↔ `pond_peninsula`; repo público o privado; sincronizar `MVP.md`/`BRUJULA.md` del repo; pasada completa de cierre de M2 (faltan M2c y M2d); `stage-p2` al pulido.
- Pulido anotado por CC: el centro de sala de la meseta N cae al pie de la rampa de la torre (el héroe empieza ahí), no en la llanura.
