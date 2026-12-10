<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v208.md | created_at: 2026-11-10T20:31:22.818413Z -->

# Design pass v208 — [U] cierra D-e, D-f, D-g y D-i con «procede»; pedido del Commit 1 del trono (2026-11-10, ~17:40)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC.

## 1. Qué decidió [U] (17:29: «procede»)
Asume mis recomendaciones de v207: (D-e) nave ancha caminable, franja como plan B; (D-f) mapa a mano «MAPA 1» (imagen de roles, sin billboards); (D-g) emblema como fondo, sin `z` ni cambios en `src/objects.js`; (D-i) una línea en `src/ui.js` para fijar `pre` desde el ejemplo (patrón de `subs`, `ui.js:198`), y el ejemplo con `tilesPerH` 1,5, `subs` 8, `terraces` 2, `pre` 0.

## 2. Pedido (propuesto, NO pegado): `claude/stage_m3_trono_c1_go.md`
- Commit 1 = el mundo de la sala SIN capas: MAPA 1 como datos versionados (fuente de verdad + script determinista + README con MEDIDO / SUPUESTO), pack de roles como Forest, zonas `[ENT, NAVE]` con estrado, tramo de alfombra y suelo lateral en una sola zona (si no, `orient` da `X` yaw 270), 6 pilares como celdas bloqueadas sueltas (sin volúmenes), muros como terreno, línea de `pre` en `ui.js`, ejemplo declarado (mapa y reglas encendidas: `orient`, `planes`, `props`; `volumes` y `objects` vacíos hasta los commits 2 y 3).
- Pruebas: unitarias del pack y del ejemplo, caminata (regla 4) con subida entrada → nave → estrado (3 + 2 subniveles de 0,21 H contra 0,94 H del remake; si el visor talla escaleras o no deja subir, PARADA), tabla de hashes de los otros ejemplos, `regress --sample 1/4`.
- Paradas: tocar `shape.js`, `rooms.js`, `planes.js`, `props.js`, `orient.js`, `contract.js` o cámaras de los modos 1–2; apagar una regla; el héroe no sube al estrado; zona no 4-conectada o yaw malo; otro ejemplo cambia de píxeles.
- Abiertos de [CC] que el pedido le manda resolver: zona de entrada con 20 tiles descartados y un trozo de 2 × 2; subida sin escalera (límite de 2 subniveles).

## 3. Pendientes de [U]
- Pegar el Commit 1 a CC; después, juzgar mirando (nave ancha contra pilares, estrado, vacío del fondo). Torre del soñador y su clip; subida continua al estrado; 7 sugerencias del Ancla y cambio de Ancla propuesto; «guardar» (A013–A047); T02; Pages #82; M5; M6; M2d; pasada de cierre completa (la corro yo).

► A047 · R1.2 · [U] cierra D-e, D-f, D-g y D-i con «procede»: nave ancha caminable, mapa a mano (MAPA 1), emblema como fondo sin `z`, una línea de `pre` en `ui.js` y ejemplo con `tilesPerH` 1,5 / `subs` 8 / `terraces` 2; el Commit 1 (mundo sin capas, con caminata y hashes) queda listo para pegar.
