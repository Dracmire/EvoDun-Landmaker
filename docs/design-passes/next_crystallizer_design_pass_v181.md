<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v181.md | created_at: 2026-11-09T07:42:19.390735Z -->

# Design pass v181 — Commit 3 de #81 (M4a) verificado; los sliders de altura (2026-11-09, ~05:00)

Etiquetas: [U] usuario · [R] revisor (yo) · [Repo] código/docs en el repo · [CC] informe de CC.

## 1. Qué dijo [U] (04:40)
La receta de alturas se prueba con SLIDERS: uno para la altura y otro para la exageración sobre la altura del héroe, moviéndolos hasta encontrar el encuadre correcto; sus números (1:1,15) son solo ejemplos. Además terminó el primer M4a: CC entregó el commit 3 de #81.

## 2. Commit 3 de #81 (1836761, `stage-m4`, borrador, 3 commits) — VERIFICADO por mí
- Diff contra 6164838: 7 archivos (`CLAUDE.md`, README del modo 3, `photo_readings.json`, `readings.md`, `stage_readings.js`, `test_stage_readings.js`, `m4_pair.js`); NINGÚN archivo fuera de `tools/`, `docs/crystallizers/03-stage/` y `CLAUDE.md` (`src/`, `data/`, `dist/`, `index.html` intactos).
- Tests de nodo: `test_stage_readings` 14, `test_stage_cam` 60, `test_aurhea_planes` 5 PASS.
- `m4_pair.js --no-compose` (23 s) regenera los 5 PNG, `readings.md` y `photo_readings.json` BYTE A BYTE iguales a lo subido.
- Lago de la foto: medida propia con la máscara de CC (azul / cian, cierre de 41 px por filas, 36,5 px por héroe): 455 px = 12,5 H en las filas 186–206 y 405 px = 11,1 H con la orilla dentro del cuadro; el visor da 11,0 H: PASA, 12,0 ± 0,5 H es una cota inferior (toca el borde recortado).
- Barrido de picado: 40° es el mínimo con M8b (cabeza) en la banda de la foto; los valores coinciden con los míos (v173) dentro de ±0,02 (M3a hasta 0,6 puntos, por cómo converge el pan).
- K desaparece como «escala»: lago 1,09 ± 0,05; la ruta (3,69 ± 0,41) queda rotulada «NOT a scale».
- NO VERIFICADO por mí: `test_aurhea_ui` 7 (6 s, cifra de CC).
- Detalle cosmético: `readings.md` línea 37 imprime «0 ( H)» cuando M1 por plataformas da 0 (lista vacía); no bloquea.

## 3. Dudas de CC, respuestas [R]
1. Tolerancia del lago ±25 %: se queda.
2. M1 por plataformas en el juez de Aurhea (n = 0, FALLA): se queda como FALLA. Es un hallazgo de datos real (la península de 2 tiles no cabe un 3 × 3), igual que M5b; Aurhea es caso secundario y M4b-1 queda para cuando sea el caso de M6. No se cambia la lectura para que pase.
3. Las bandas 1–3 de M1 salen de UNA foto: «FALLA» en las salas de DAC significa «fuera de la banda de una foto», no un defecto. Con el Norte nuevo (v180) las lecturas son control de fallas, no juez de parecido con DQ3. No se tocan ahora.
→ M4a CERRADO. #81 listo para mergear (sigue en borrador: [U] lo marca listo y lo mergea).

## 4. Sliders de altura (decisión [U])
Dos controles en el panel Stage: altura (escala vertical) y exageración sobre 1 H. Nacen en neutro (1,0 y 1,0) para no cambiar ningún resultado ni hash con ellos quietos. [U] los mueve hasta dar con el encuadre; sus números son ejemplos. El Paso 0 de Forest (sección G) pide a CC solo el informe de dónde y cómo (punto único de aplicación, `controls.js` / `modes.js` / `viewer.stage.*`, hashes).

## 5. Siguiente
[U] mergea #81. Pega el Paso 0 de Forest (ya con los sliders). Aprueba o edita el Ancla v1 en el documento de estado.

## 6. Marcas
► A011 · R1.3 · la receta de alturas se calibra con dos sliders (altura y exageración sobre el héroe, en neutro por defecto) hasta dar con el encuadre; los números de [U] son ejemplos.
► A012 · R1.1 · M4a cerrado: el commit 3 de #81 reproduce byte a byte, el lago de la foto mide 12,0 ± 0,5 H contra 11,0 H del visor (K no es una escala), 40° es el picado mínimo de M8b y M1 por plataformas falla en Aurhea por datos.
