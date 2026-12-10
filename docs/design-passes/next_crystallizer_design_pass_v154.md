<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v154.md | created_at: 2026-11-07T20:33:42.898754Z -->

# Pase de diseño v154 (2026-11-07 17:32)

Pedido [U]: relayó el reporte de CC del Paso 0 de M2 (solo lectura).

## Verificado [Repo, origin/main ae4f121]
- `S.roomMap` se lee en `orient.js:18-19`, `planes.js:21`, `props.js:16,21`, `stage.js:47,50` y `ui.js:737`; `objects.js`, `volumes.js` y `border.js` no lo usan. Lo escribe `shape.js:249` (`spec.roomMap = RL.room`, solo con salas encendidas).
- Convención: `orient.js:18` filtra `r > 0` (0 = ninguna o vacío).
- Cargar imágenes hace `winExit` y vacía `stageRooms` (`ui.js:602-603`).
- El ejemplo «Your images (PNG + roles)» existe solo en los modos 1, 2 y 4 (`modes.js:30,52,91`), no en el 3.
- Las listas a mano están en `modes.js:69` (objects, con el landmark) y `:75` (volumes). `tools/ui/gen_maps.py` existe y `tools/ui/.cache/` está ignorado por git. Existen `test_objects`, `test_landmark`, `test_volumes` (nodo) y sus tres `*_ui`.

## No verificado
- Nada se ejecutó en el navegador: lo de PNG sale de leer código (reporte de CC).
- Estado abierto o cerrado de #70 (lo dice [U]: cerrado).

## Decisiones [R] (pendientes de objeción de [U])
- M2 en 4 partes: M2a accesor `E.stage.zoneMap` y M2b fuente PNG (un PR, dos commits), M2c selector, M2d retirar listas (último).
- Huella de zona de PNG = pieza conexa mayor, con contador de descartados; DAC no cambia.
- Orden de zonas por adyacencia desde la zona más baja (hipótesis; se calibra con la toma).
- Fixture generado por script, no PNG en el repo.
- Ids de zona del PNG mapeados a 1..N (0 = ninguna).
- P2 sigue parado; `stage-p2` viva para el pulido.

## Hecho
- `claude/stage_m3_m2ab_go.md` (pedido a CC) y brújula v154.

## Pendiente
- Decisión de [U] sobre el par de M3 (A / B / C, v153).
- Si el repo es público.
