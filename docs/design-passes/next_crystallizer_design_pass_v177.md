<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v177.md | created_at: 2026-11-09T04:42:19.130428Z -->

# Design pass v177 — Forest (Shrine of the Plains) reemplaza a Aurhea como escenario juez; muestras del video; toma dorada aprobada (2026-11-09, ~02:10)

Etiquetas: [U] usuario · [R] revisor (yo) · [Ref] material de referencia · [Repo] código/docs en el repo · [CC] informe de CC.

## 1. Qué dijo [U] (01:37)
- «¿No será mejor reemplazar Aurhea como escenario?»: hay varios escenarios del remake que son exactos y tienen múltiples tomas, incluidos otros bosques. Aurhea no tiene más capturas: se sacó del juego del remake (1 foto).
- Toma dorada: «me gusta la idea».
- Composición, no look: de acuerdo; «no estoy hablando del look en ningún caso, incluso con solo cubos apilados podríamos obtener un 2D-HD completo».
- Material nuevo: video de una guía del remake (PS5, «Ribera y Torre del Soñador», 67 min) con tomas sobre el mapa completo del Shrine of the Plains entre 15:25 y 17:25; ese mapa es nuestro «Forest» (`old/forest.png`). «Solo una prueba aceptable de muestras.»
- Nuevas instrucciones del Project: estado en un documento, marcas al vuelo `► A### · R# ·` y `◇ T## ·`, comandos «guardar», «commit» y «¿dónde estamos?».

## 2. Decisión [R] de acuerdo con [U]: el juez pasa a Forest
- Es volver al plan original: la fila M4 del MVP dice «el gate corre sobre el par de M3» = Forest (old/forest.png ↔ mapa del santuario) más 2 salas de DAC. Aurhea entró después (M3b) como caso con agua y península.
- Regla 7 de la brújula: «el parecido se juzga en muchas salas y en más de una fuente». Aurhea es n = 1 foto; Forest tiene decenas de tomas posibles y ya es ejemplo del visor (M3a: ejemplos Forest A / B).
- Aurhea no se borra: queda como caso SECUNDARIO (único con agua y península: semilla del rasgo 8 / M6). La herramienta de #81 y las cifras que medí en él siguen valiendo (cierre con Cam 6: masa de 3,06 H en el borde de la rejilla, 4,24 H sobre la orilla lejana).
- M4b-1 (ensanchar la península de Aurhea, receta P3a) sale de la ruta crítica; vuelve cuando Aurhea sea el caso de M6.
- Sigue válido `stage_m3_m4a_c3_go.md` (corrige afirmaciones erróneas de #81: K, M1). **`stage_m3_m4c_step0_go.md` queda OBSOLETO** (está escrito para Aurhea); se reescribe para Forest.

## 3. Muestras del video [Ref] (15:25 a 17:25, 1080p, visto por el navegador integrado; NO se guardó ninguna imagen)
Sondeo cada 8 s (16 puntos) y vistas más grandes de 3 tomas. Descartado: 15:25 (diálogo de nivel), 15:41 (vista aérea del mundo, no es el mapa) y 17:33 en adelante (tutorial). El nombre del área aparece a 15:33 («Templo de las Llanuras»).

| t | Qué se ve | Interés |
|---|---|---|
| 15:33 | entrada: cartel del área; grupo pequeño en bosque oscuro, vista lejana | rótulo encima: no sirve |
| 15:49 / 15:57 | claro con una roca grande; grupo junto a ella; árboles amarillos al fondo (15:49 con diálogo; 15:57 limpio, con minimapa) | sirve 15:57 |
| 16:13 | camino de tierra que se bifurca, roca, flores; héroe en el cruce (aviso «Hablar») | sirve |
| 16:21 | santuario arriba-izquierda (arco, antorcha); talud de tierra con un árbol grande encima; cruce en T; roca delante | la de mejor composición |
| 16:29 / 16:37 | santuario arriba-derecha; árbol enorme y desenfocado a la izquierda (≈ 30 % del ancho); roca abajo-izquierda | oclusor de primer plano |
| 17:01 | camino con una jarra y una roca; arbusto de primer plano | sirve |
| 17:09 | camino sinuoso hacia arriba-derecha; roca a la derecha | sirve |
| 17:17 | santuario arriba-izquierda; árbol en un montículo con talud; grupo en fila en el borde de abajo; roca delante | sirve |
| 17:25 | piedra redonda al fondo (¿puerta?) con flores; grupo a la derecha | dudosa |

Lo que muestran (a ojo; n ≈ 10 tomas útiles de un mismo mapa y un mismo video):
1. **Las cuatro capas están en todas las tomas limpias**: primer plano (árbol desenfocado, roca, arbusto), guía (camino de tierra rojiza que sube hacia el santuario), meta (el santuario con su antorcha) y fondo poblado hasta arriba.
2. **Héroe ≈ 0,15 del alto del cuadro** (16:21: ≈ 70 de 450 px): coincide con `heroFrac` 0,14.
3. **El héroe NO está siempre en el mismo punto del cuadro** (centro en 16:21 y 16:29; borde inferior en 17:17): `fx` y `fy` son por toma. En Aurhea eran un solo punto (0,5 / 0,59).
4. **El camino es más angosto que en Aurhea y las salas**: ≈ 1,5–2 H en 16:13 y 16:21. La banda de M5b (3,5–4 H, Octopath) no vale para un bosque: cada fuente necesita su banda y se mide de las tomas, no se hereda. Esto debilita la tabla `BANDS` [R], que salió de una sola foto.
5. **Relieve visible**: taludes de tierra rojiza con pasto arriba alrededor de montículos con árbol (16:21, 17:17): es el rasgo 7 («ribete → tarima») sobre el mapa viejo.

## 4. Qué falta para la toma dorada de Forest
- [U]: capturar 7 cuadros y dejarlos en `refs/dq3/remake/`: **15:57, 16:13, 16:21, 16:29, 17:01, 17:09 y 17:17** (limpios, sin diálogo). Desde aquí no puedo bajarlos: el navegador integrado corre en tu computador y yo solo los veo.
- [R]: con los cuadros en el repo, ubicar cada toma en el mapa viejo (tile del héroe y yaw; con el minimapa y el mapa del santuario) y anotar solo números por toma (`photo_readings`: M5a, fx, fy, ancho de ruta, etc.). Es el pendiente «capturas A / B / C de Forest», ahora con 7 tomas.
- [CC]: Paso 0 de M4c reescrito para Forest (inventario de qué puede dibujar el visor, medidas) y después la toma dorada: colocación a mano (datos, sin reglas) de las cuatro capas sobre 2 tomas, comparación por manchas de claro / oscuro, no por textura.

## 5. Orden nuevo [R]
commit 3 de #81 (Aurhea como caso + herramienta; se mergea) → capturas de Forest [U] → ubicación de tomas [R] → Paso 0 de M4c sobre Forest [CC] → toma dorada [CC] → M4c-a / b / c (reglas que reproducen la toma dorada) → M5 → M6 … M4b-1 y Aurhea pasan a secundarios.

## 6. Nuevas instrucciones del Project (estado)
- El documento de estado («Estado de investigación — [Metodología]») está **sin llenar**: es la plantilla (Ancla v1 con corchetes, rama R1 sin definir, filas de ejemplo A001 y T01). No se edita el Ancla sin aprobación de [U]: no escribí nada. IDs: continúo en **A002** y **T02** para no reutilizar los de ejemplo (dime si prefieres reiniciar en A001).
- Borrador de Ancla v1, SIN aplicar, para aprobación:
  - Pregunta raíz: ¿pueden unas reglas convertir un mapa viejo (16-bit) en una escena 2D-HD cuya composición se parezca a su remake en la toma emparejada, y correr también sobre salas generadas (DAC)?
  - Propósito: que el visor sea «la casa» de los cristalizadores de EvoDun (se miran muchos modelos; 1 de cada ~100 va a Unity).
  - Alcance (dentro): composición del modo 3: orientación, planos, cierre del fondo, marco, meta, escala del héroe y relieve automático (M6); juez = toma emparejada.
  - Alcance (fuera): el look (luz, DoF, texturas, color: se juzga en Unity); exportar a Unity (D15); los modos 1 y 2.
  - Criterio de terminado: un mapa viejo CRUDO convertido por reglas se parece a su remake en composición en varias tomas y más de una fuente (regla 7), y las mismas reglas corren en DAC.
- Mapa de ramas propuesto, SIN aplicar: R1 modo 3 (Stage) · R1.1 juez / toma emparejada (Forest) · R1.2 Marco (M4c) · R1.3 relieve automático (M6) · R1.4 guardar y recargar (M5).
- Las notas `claude/next_crystallizer_design_pass_vNNN.md` siguen como bitácora fina; el documento de estado sería el resumen vivo («guardar» y «commit» cuando [U] los pida).

## 7. Marcas
► A002 · R1 · Forest (Shrine of the Plains) reemplaza a Aurhea como escenario juez: ~10 tomas útiles del remake en el video (15:25–17:25) contra 1 foto.
► A003 · R1 · «parecerse al remake» = composición (capas, cierre, ancho de ruta, escala), no look; toma dorada antes de las reglas ([U] 01:37).

## 8. Fe de erratas (v178, 2026-11-09)
- §3 punto 2 («Héroe ≈ 0,15 del alto»): MAL. Medido en las 7 capturas del repo: 0,09–0,13 (mediana ≈ 0,11). Para Forest, `heroFrac` 0,11.
- §3 punto 4 («camino ≈ 1,5–2 H»): corregido a 1,2–1,7 H.
- §3 punto 3 («`fx` y `fy` son por toma»): se mantiene; los valores por toma están en v178 §2.
- Las capturas SÍ están en main (f435e0b); ruta completa: `docs/crystallizers/03-stage/refs/dq3/remake/`.
Ver `claude/next_crystallizer_design_pass_v178.md`.
