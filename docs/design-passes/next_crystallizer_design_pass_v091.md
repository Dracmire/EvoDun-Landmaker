<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v91.md | created_at: 2026-11-02T05:26:06.099824Z -->

# v91 (02-nov-2026) — Lectura del viewer en GitHub: cómo entra el 2D-HD como modo 3 sin romper 1 y 2

Pedido [U] 02:22: revisar GitHub, leer el viewer actual. El 2D-HD se convierte en el 3er modo (1 Terrain, 2 DAC). No hace falta resolver todo ahora, pero no se puede romper.

Leído por mí [Repo, VERIFICADO], `main` 88a621d (28-oct), más el diff de `dac-v2-pr-g`:
- `src/modes.js` (completo)
- `src/ui.js`: presets de cámara, `applyScenario`, `applyExample`, `enterMode`, `dacChainOn`, slices
- `src/render.js`: `makePersp`
- `src/contract.js`: cabecera y props
- `CLAUDE.md`: diseño acordado, limitaciones, pendientes y reglas de trabajo
- `docs/ui-modes.md`: §6 y §9
- `docs/crystallizers/03-stage/README.md`: estado

## 1. Sí: modo 3 = Stage [Repo]
- `modes.js` numera 1 Terrain, 2 Room types (DAC), 3 Stage, 4 Curves, 5 Floors (archivado) y 6 Macroform.
- El modo 3 hoy:
  - Banner "IN REDESIGN: frozen".
  - Ejemplos `x4_stage` y `diorama31_stage`.
  - Cámara `stage` (Cam 6) y técnica B.
- La capa de modos solo muestra u oculta controles y fija parámetros. Nunca cambia una forma, un render ni un cristalizador (cabecera de `modes.js`).
- Cada etapa de un cristalizador es un interruptor del pipeline común, apagado por defecto. Apagado, los píxeles son idénticos (`verify.sh regress`). Es la regla con la que se cerró el cristalizador 2 (CLAUDE.md, pendiente 5).

## 2. Corrección de mis pasadas v89 y v90 [R]
| Lo que propuse | Qué dice el repo | Queda |
|---|---|---|
| v89 §2.4: campo de escena sub-tile (≥ 4 celdas/H) | el viewer es 1 píxel = 1 tile, con niveles por ranking de altura; Cake y Pocket son etapas de geometría a resolución de tile comunes a Box/A/B | **descartado**. Los pases de geometría del Stage van a resolución de tile, como Cake. Con `tilesPerH` 2, un tile = 0.5 H, suficiente para bordes y separadores |
| v90 ruta (ii): renderer propio del modo 3 | contradice la regla de la capa de modos | **descartado** |
| v89/v90: flags locales para apagar Cake y Ascensión en el modo 3 | `applyScenario` ya los apaga en cada ejemplo; `applyDacRule` solo actúa en el modo 2; el Pocket sale del flag del ejemplo | **no hace falta flag nuevo**; desaparece el riesgo de clave de caché por esa vía |
| v89: ventana de N salas de "la cadena" | la cadena DAC v2 solo se calcula en el modo 2 (`dacChainOn` exige `modeId === 'rooms'`). El slice sí admite varias salas (`spec.rooms` = lista; Ctrl/Shift-click en los chips) | ventana = lista explícita de ids en el ejemplo, en el orden de la cadena del modo 2. Traer la cadena viva al modo 3 es un PR aparte con pruebas de clave (riesgo tipo E0) |
| v89 S3: transiciones nuevas (escalera frontal/lateral, rampa…) | ya existen las compuertas → rampa corta y ancha o escalones (`stairStyle`, `rampDepth`, `stairW`), iguales en Box/A/B; "los bordes del terreno no se tocan" [U en CLAUDE.md] | S3 = parametrizar las rampas existentes en H más una regla de orientación; solo se añade un estilo nuevo si la toma lo pide, como opción |
| v89 S4: billboards en profundidad | los props del contract ya se proyectan con `cam.p` (escalan con la profundidad), se ordenan por profundidad y solo se dibujan si el pick buffer ve su base | el héroe y los billboards usan ese mecanismo. Defecto conocido: oclusión parcial de la parte alta |
| v89: ejemplo DAC sin tocar la generación | el preset Stage fija terrazas 7 y spread 1.5 (pivote `middle`) | `dac_stage` no usa el preset: mismos parámetros que `real_chain5` del modo 2 (balanced, 5 terrazas, spread 1), terreno idéntico. Es el principio del viewer: los mismos datos, otra expresión |

## 3. Puntos de contacto reales (lo que S1 toca de código compartido)
- **`makePersp`**: el pivote es el punto del suelo a la altura de foco hF, el centro de las alturas de encuadre. D = f/sc se mide a ese pivote. Para que el héroe mida exactamente `heroFrac`, el pivote tiene que ser el centro del héroe. Se resuelve con una entrada opcional (p. ej. `view.focus`); si falta, la cámara es la de hoy, byte a byte.
- **Zoom y pan**: `st.zoom` (sc = fitSc × zoom) y `panFor`. No crean una cámara nueva. El banco de cámaras es fijo [U] y el seguimiento solo automatiza el pan y el zoom de Cam 6.
- **Pocket**: encuadra UN fragmento (`S.sliceBox`, `S.fitH`). Con una ventana de varias salas no está verificado. Si no lo soporta, S1 deja el Pocket apagado.
- **Frame**: el modo 3 va siempre monolítico. Las rebanadas se excluyen con perspectiva y con contract (`ui.js` 762/772).

## 4. Reglas de integración para todos los PR del Stage [R, desde el repo]
- R1. El modo 3 es su fila en `modes.js`.
- R2. Cada pase es un interruptor del pipeline común, apagado por defecto; apagado, regress da 0 diferencias.
- R3. La geometría va a resolución de tile, común a Box/A/B, como Cake y Pocket. Sin renderer propio.
- R4. Los placeholders (héroe, billboards, landmark) se dibujan como los props del contract.
- R5. Mismos datos DAC que el modo 2; Cake y Ascensión ya están apagados fuera del modo 2.
- R6. S1 no toca `dacChainOn`, `chainSig` ni claves del modo 2.
- R7. El código compartido solo cambia con entradas opcionales cuya ausencia da el comportamiento de hoy.
- R8. Sin export (D15).

## 5. Secuencia revisada
| PR | Contenido |
|---|---|
| S1 | base: ejemplo `dac_stage`, ventana por lista, `tilesPerH`, héroe, Cam 6 con seguimiento (foco opcional) |
| S2 | bordes y separadores como etapa de geometría a resolución de tile (interruptor, apagado = idéntico) |
| S3 | transiciones = rampas y escalones existentes en H + regla de orientación; chequeo de gradiente con `E.route` |
| S4 | objetos = props del contract con alturas en H y `h` del pack; landmark con transición |
| S5 | tratamiento JSON |
| S6 | toma emparejada |
| Después | cadena viva en el modo 3 (PR propio con pruebas de clave); volúmenes 3D como etapa de geometría |

## 6. VERIFICADO / NO VERIFICADO
- **VERIFICADO** (leído en main 88a621d): todo lo marcado [Repo] arriba.
- **NO VERIFICADO**: que el Pocket soporte una ventana de varias salas; que el slice de varias salas funcione fuera del modo 2 (el código lo admite, pero no lo ejecuté); los costes. No ejecuté el viewer.
- El prompt S1 rev v91 reemplaza los bloques v89/v90 (`claude/stage_m3_s1_prompt.md`).
