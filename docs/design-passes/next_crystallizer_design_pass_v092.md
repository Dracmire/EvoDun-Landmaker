<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v92.md | created_at: 2026-11-02T05:43:21.741606Z -->

# v92 (02-nov-2026) — Revisión del plan del paso 0 de S1 (CC) y "go"

Entrada: plan del paso 0 de CC (02:41). Son sondas de solo lectura en headless; no escribió código ni creó ramas.
Comprobé en `main` 88a621d [Repo, VERIFICADO]:
- Pocket con una sola sala: `shape.js:251`, `spec.rooms.length === 1`.
- La rueda limita el zoom a 0.5–4× (`ui.js:277`).
- El prototipo de Diorama ya fija `st.zoom` directamente fuera de ese rango (`ui.js:103–104`). Es el precedente para el seguimiento.

## Hallazgos de CC (VERIFICADO por CC con sondas; yo solo comprobé los tres de arriba)
- `real_chain5` tal como se dibuja en el modo 2 no es neutro:
  - 43 niveles con Cake, Ascensión y Pocket por `dacAuto`;
  - Dioramas movidos (`dioChain` M2);
  - el resto del mapa aplanado en gris por la vista de cadena.
- En neutro tiene 15 niveles. Eso es el terreno del modo 3.
- La ventana de varias salas funciona fuera del modo 2.
- La cadena de `real_chain5` tiene 16 salas distintas.
- Ventanas medidas:
  - `first6` no sirve: salas de 5941 y 2471 tiles, y 9 diferencias de altura por rampas de parche.
  - `mid6` y `low6`: 0 diferencias.
- El Pocket con varias salas se ignora en silencio (`S.pocket` = false, sin error).
- Comprobación analítica de la cámara: near/hero 1.394 y far/hero 0.602 (referencia 1.39/0.60).
- Zoom objetivo 5.9×, por encima del límite de la rueda.
- Frame de `low6` con B en Cam 6: 60–83 ms, medido con la suite de verify corriendo en paralelo.
- Fuga existente: `O.typeTint` y `O.dioOutline` solo los fija el ejemplo del modo 2; los demás modos heredan el valor del último ejemplo del modo 2.
- PR G está empujado pero sin PR abierto; su verificación sigue corriendo.

## Decisiones (recomendación [R]; el usuario confirma)
1. **Rama.** S1 se apila sobre `dac-v2-pr-g`.
   - Necesita la espera del pick asíncrono que añade PR G, y así se evitan conflictos en `ui.js`.
   - Cuando termine el verify de PR G, CC abre ese PR con los resultados y el usuario lo mergea.
   - Después, S1 se rebasa sobre `main`.
2. **Ventana.** `low6` = [17, 10, 20, 27, 6, 5], en el orden de la cadena.
   - Tipos: C, D, C, A, D, A. Termina en el objetivo final.
   - CC cuenta las salidas por sala. Si ninguna tiene 3 o más, lo reporta; no cambia la ventana por su cuenta.
3. **Héroe: base en los pies** (la alternativa B de CC). Corrijo mi criterio de ±1 px sobre la altura dibujada; era demasiado estricto.
   - `rig.py` hace esto mismo: el punto 3D del centro (pies + 0.5 H) va al centro de la pantalla y el sprite se dibuja desde los pies.
   - Un héroe flotando 5 px se ve mal. La base en los pies coincide con los props y con el pivote de sprite típico en Unity.
   - Aceptación nueva:
     - el punto 3D del centro proyecta al centro de la pantalla ±1 px;
     - la altura dibujada es heroFrac × alto del panel ±2 %. Mi cálculo: la diferencia de profundidad entre pies y centro da un factor de 0.984.
4. **Clamp** contra `S.sliceBox` (la caja de salas sin margen), como propone CC. Equivale a los límites de la zona jugable de `rig.py`. El lado lejano no se limita.
5. **terH = 1 en S1.**
   - Con 2 tiles por H, un escalón de terraza mide 0.5 H y el relieve total de 5 terrazas es 2 H.
   - Probablemente es bajo frente a las referencias: muro de fondo 2.4 H y verticales 3–6 H [Ref Octopath v84].
   - Queda junto a D1 (`tilesPerH`) como calibración por toma emparejada. No se decide ahora.

## Correcciones mías [R]
- **R4 no aplica al héroe.** El héroe se dibuja siempre encima, sin prueba de pick. La oclusión del héroe es de Unity [U]; ocultarlo sería lo contrario de lo que hace un juego, y se ahorra el pick por frame. R4 sigue valiendo para billboards y landmark (S4).
- **Suspender el seguimiento no debe mover la cámara.** Al arrastrar o girar la rueda, la cámara parte de la vista actual (foco congelado + deltas manuales). No vuelve al encuadre de ajuste.

## Abierto (no S1)
- Diorama en el modo 3: Pocket y altura M2 necesitan Pocket con varias salas. Es un PR posterior.
- La fuga de tint/outline en los ejemplos legacy: anotarla como limitación conocida. Corregirla cambiaría píxeles legacy en ese estado.
- `terH` en H y `tilesPerH`: calibración por toma (S6).
- Tiempos de S1: medir sin la suite de verify en paralelo.

`claude/stage_m3_s1_prompt.md`: el bloque CURRENT pasa a ser el GO de S1.
