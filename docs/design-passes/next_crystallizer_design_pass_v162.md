<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v162.md | created_at: 2026-11-08T06:11:19.526501Z -->

# Design pass v162 — Paso 0 «meta desde POI» revisado y pedido de construcción M3c (2026-11-08, ~03:30)

Etiquetas: [U] usuario · [R] revisor (yo) · [Ref] material de referencia · [Repo] código/docs en el PR · [CC] informe de CC.

## 1. Qué pasó
- [U] 03:08 pegó el informe del Paso 0 «meta desde POI» de CC (solo lectura). Al ejecutar el Paso 0 que yo propuse, queda aceptado el reordenamiento (M3c antes de M2c); [U] puede vetar las decisiones de abajo.

## 2. Qué verifiqué
VERIFICADO por mí [Repo, árbol de `pr/74` de41db8, código leído]:
- `orient.js:25-35`: el eje de una sala suelta es «parte baja → parte alta» (cuantiles 0,25 y 0,75 de la altura). Con la zona llana (el valle A, hMin = hMax = 0) `norm` da nulo y entra la rama degenerada: dirección principal de los tiles y signo «que `axis[1]` no sea negativo». La covarianza cruzada de un valle casi horizontal cambia de signo con unos tiles fundidos y el eje se invierte. Eso explica el yaw 270 → 90 y la meta de x = 47 a x = 8. No hay histéresis en `RATIO`, `yawOf` ni el desempate de X. Coincide con lo que dice CC.
- `props.js`: la meta solo existe con `o.last` y cae en la mitad de atrás del eje (coincide con CC).
- Sonda propia (node, árbol de `pr/74`, mismos datos y misma `E.shape` + `buildZones` que el test): el tile viejo (19, 11) es zona raw 4 y es caminable solo con la meseta N en la ventana, pero NO está en la huella (0 de 4 píxeles) en [4], [1, 5, 4] y [1, 6, 4]; en [1, 6] y [6] ni siquiera es caminable. Es la muesca de 2 tiles de la meseta N frente a la puerta. El tile (19, 12) es zona raw 6 (talud este): 4 de 4 píxeles caminables y en huella en [1, 6], [6] y [1, 6, 4], a 0,27 H en A y a 2 H en B. La puerta se alcanza desde el talud este, no desde la meseta N.
- Hallazgo propio: la ventana «ruta» de M3a era raw [1, 5, 4] (valle, talud principal, meseta N). Ese camino no pasa por el talud este, que es el que toca la puerta. El camino real a la puerta es valle → talud este.

NO VERIFICADO: las alturas, giros y metas «antes» y «después» de la tabla (e) de CC (las giros con POI estaban medidos hacia el tile de huella, no hacia el POI, y quedan superadas por la reubicación del POI A); el costo en líneas (35-40) de la opción 1.

## 3. Decisiones [R] (ver `stage_m3_poi_goal_go.md`)
1. Opción 1 con argmax del valor de `poi` (subsume la opción 2); umbral 0,5 (hipótesis). Solo en la última zona de la ventana o zona única.
2. Sin interruptor propio.
3. Opciones 3 (meta en `modes.js`) y 4 (marcadores del manifiesto): descartadas.
4. Estabilidad del eje del valle sin POI: fuera de este PR; solo se mide cuántas salas de DAC y ventanas de Forest caen en la rama degenerada.
5. POI A (19, 11) → (19, 12); ventana «ruta» = [1, 6]; [1, 5, 4] queda de control (debe quedar igual).
6. Verificación sin `regress` ni tests de ui/modes (`ui.js` y `modes.js` no cambian; `stage`, `orient` y `props` no están en la lista de código compartido), con prueba de diff de lo regenerado y tabla de hashes. Decisión del revisor, como permite `CLAUDE.md`.

## 4. Cambios en los documentos
`BRUJULA_modo3.md` (registro), `MVP_viewer_2dhd.md` (nota M3c antes de M3b y M4). Nuevo pedido: `stage_m3_poi_goal_go.md`.

## 5. Abierto
- [U]: merge del PR #74 (M3c sale de él si aún no está mergeado); veto o visto bueno a las decisiones 1-6.
- La estabilidad del eje en salas llanas sin POI queda sin decidir hasta tener la medición (punto 7 de la entrega).
- Fragilidad conocida: umbrales sin histéresis en `orient.js` (cualquier retoque mínimo de datos puede dar la vuelta a un eje cercano a un umbral); B valle estaba a unos 4° de la frontera de 45°.
- Lo de siempre: alcance de M3, Aurhea ↔ `pond_peninsula`, repo público o privado, copias de `MVP.md`/`BRUJULA.md` del repo, pasada completa de cierre de M2, `stage-p2`.
