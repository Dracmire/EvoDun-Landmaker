<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v160.md | created_at: 2026-11-08T03:42:49.869137Z -->

# Design pass v160 — Revisión del PR #74 (M3a, commit 1) y respuesta a las 3 dudas de CC (2026-11-08, ~01:00)

Etiquetas: [U] usuario · [R] revisor (yo) · [Ref] material de referencia · [Repo] código/docs en main o en el PR · [CC] informe de CC.

## 1. Qué pidió [U]
- Pegó el informe de CC del commit 1 de M3a (PR #74): CC paró por la condición «la regla de la huella descarta más del 20 % de una zona» y pregunta tres cosas (huella, árboles, `masks.water`). [U] 00:36

## 2. Qué verifiqué
VERIFICADO [Repo, `pr/74` 8c89e07 sobre main e3ff74c, leído 2026-11-08]:
- 1 commit, 25 archivos, +722, `src/` sin tocar. PNG de datos de 180–363 bytes; 12 capturas + imagen de capas + `m3a_shots.json`.
- `derive_roles.py`: determinista (KMeans con `random_state=0`), `assert` de la rejilla v53 cruda antes de derivar (0 diferencias), `--check`, `--overlay`; la torre se fuerza a zona 4 (7 tiles eran talud); sendas → zona más cercana.
- `tools/test_forest_roles.js`: lee los PNG por `E.decodePng` → `E.imageChannels` → `E.packFromRoles` (el mismo camino de «Your images»); tablas congeladas de alturas en H y de descartes.
- Capturas vistas por mí: la variante A es casi plana en valle y ruta (escalones de 0,27–0,53 H; solo la torre se destaca); la B se lee bien, pero la meseta SO a 6 H cierra la vista en la ruta. En `A_mesetaN` y `B_mesetaN` el héroe está sobre la torre (heroH 2,67 y 9,76). En la ventana de ruta la zona 1 sale «Hub» con muro 0, columnas 0 y meta false: en una ventana de varias zonas no corren planos ni meta (por confirmar con CC si es la regla o un efecto).
- Mi cálculo con la rejilla de v53 (tras sendas → zona y torre → 4; 4-conexo): talud = 174 tiles en piezas [110, 33, 9, 9, 4, 2, 2, 2, 2, 1]; valle 151, meseta NO 94, SO 25, N 154, una pieza cada una. Los 279 px descartados del talud (≈ 70 tiles) = 33 de la pieza este + 31 de fragmentos + ≈ 6 por el grafo de caminado. O sea: el 40 % no viene de un fallo de la regla sino de que el talud, en el dato, son dos zonas y ocho migajas.
- (19, 11) es zona 4, caminable, delante de la puerta; (19, 6) y (19, 10) están dentro de la torre.

NO VERIFICADO: los números de CC que no recalculé (descartes del visor por ventana, alturas en H, 34 troncos visibles vs ≈ 47); por qué el héroe cae sobre la torre (probable: rampa a los niveles bajos de la torre + centro de sala); tiempos de verificación (el commit 1 no corrió `regress` ni pasada completa).

## 3. Decisiones [R] (ver `stage_m3_m3a_c2_go.md`)
1. Huella: `stage.js` no se toca. Zona = componente conexo, T = 10 tiles (hipótesis [R]); los menores se funden con el vecino de más borde. La torre se cuenta aparte como descarte esperado.
2. Árboles: NO bloqueados en M3a (retiro mi default [R]); fragmentan el valle (−28 %) y el talud (−67 %) y no hacen falta para los rasgos 1–6. `trees_blocked.png` queda como dato (`vegetation`) para el pulido.
3. `masks.water`: no (semántica equivocada; riesgo con la lógica de agua/pocket de M3b). Un rol «bloqueado» propio, si hace falta, es otro PR después de M4.
4. `subs` en `ui.js`: sí; dos ejemplos del modo 3 (A: 2 terrazas × 6; B: 6 × 3).
5. POI A de la torre a (19, 11).

## 4. Cambios en los documentos
`BRUJULA_modo3.md` (entrada del registro, revisión v160) y `MVP_viewer_2dhd.md` (fila M3). Nuevo pedido: `stage_m3_m3a_c2_go.md`.

## 5. Abierto
- [U] mira A vs B en las capturas (A casi plana, B legible) y elige el de por defecto cuando llegue el commit 2.
- Pendientes de [U]: aceptar el alcance de M3 (reglas de render sobre un mapa viejo anotado, no la conversión automática); confirmar Aurhea's Fountain ↔ `pond_peninsula`; repo público o privado; sincronizar las copias de `MVP.md`/`BRUJULA.md` del repo.
- Pasada completa del cierre de M2: no corrida (faltan M2c y M2d).
- `stage-p2` en el pase de pulido.
