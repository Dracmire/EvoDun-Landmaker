<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v153.md | created_at: 2026-11-07T18:53:28.605639Z -->

# Pase de diseño v153 (2026-11-07 15:51)

Pedido [U]: relayó el reporte de CC sobre M0 (PR #71); #69 mergeado, #70 y #65 cerrados.

## Verificado [Repo, git sobre origin/main ae4f121 y pr/71 f94f1e8]
- main = merge de #69 + dos subidas de [U] (`534ee28`, `abfdf8f`). #71 incluye main actual.
- #71: 41 R100 (39 imágenes + `MVP.md` + `BRUJULA.md`), 1 R087 (`refs/dq3/index.md`), 3 archivos nuevos (`refs/README.md`, `forest_plains/pair.md`, `.gitkeep`), 1 modificado (`03-stage/README.md`, una línea añadida al inicio). Nada fuera de `docs/crystallizers/03-stage/`.
- `refs/README.md`: 17 líneas, reglas 1–8. `pair.md` registra que el par no coincide del todo.

## Hallazgo: el par de M3 no está confirmado como el mismo lugar
- CC: el mapa del remake es mucho más grande (salidas N, E, S y corredor al norte) frente al viejo (salidas A y B); el bloque gris queda más abajo y al centro; los nombres difieren.
- [R], por vista de imágenes (NO VERIFICADO): `aurheas_fountain` ↔ `r_20261030_050039_pond_peninsula` coinciden en forma (lago con una lengua de tierra desde el sur; foto de pantalla, no captura limpia); `tower_scenario` ↔ pairs 192214 / 192307 plausible (mismo piso, pilares y muros en el original); `castle_scenario` ↔ pairs 192049 no coincide claramente (colores de piso distintos); `elven_village` y `rimuldar` sin contraparte vista.
- Consecuencia: la toma emparejada juzga bien solo un lugar idéntico.
- Opciones: A) Forest como corrida técnica, juez por rasgos; B) cambiar M3 a Aurhea; C) ambos (n = 2, Forest primero por tener ya el zoning de v53; Aurhea como juez real y prueba del pocket C7). Recomendación [R]: C. Pendiente decisión de [U].

## Hecho
- `claude/stage_m3_m2_step0_go.md`: STEP 0 de M2 (solo lectura; diseño antes del código).

## Pendiente
- Decisión de [U] sobre A / B / C; confirmar con su conocimiento del juego si Aurhea ↔ estanque es el mismo lugar.
- Corregir en `MVP.md` las rutas `claude/...` que en el repo no existen (`refs/dq3/index.md`): va en el próximo delta de docs.
- Si el repo es público (sin respuesta).
