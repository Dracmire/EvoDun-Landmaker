<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v149.md | created_at: 2026-11-07T17:24:04.215234Z -->

# v149 — Consolidación, MVP y pulido del viewer 2D-HD (2026-11-07)

Brújula: plan nuevo M1–M5. Documento principal: `claude/MVP_viewer_2dhd.md`.

[U] 14:22: «ok, pero primero consolida lo que sí está bien; reflexiona cuál es el camino para terminar el viewer de 2D-HD; sepáralo en MVP y en un pase de pulido para después».

Hallazgo [Repo, main c851b8f]: el viewer ya carga «Your images (PNG + roles)» con los roles elevation / zone / edge / path / vegetation / POI (`src/fields.js`). Un mapa viejo anotado se puede expresar como PNG de roles sin un parser nuevo. Esto define M2: las reglas del modo 3 tienen que leer zonas de cualquier fuente.

Resumen: se conserva todo S1–P1 (es la regla del corpus); se retira el mock T como juez, las listas a mano de dac_stage y la verificación completa por PR; el MVP es M1 carril rápido, M2 modo 3 independiente de la fuente, M3 par Forest/Plains, M4 toma emparejada y gate, M5 guardar / recargar. Post-MVP: tarima C5, otras fuentes, sombra, zonas, S2b, exportación. Pulido: fluidez, ranuras, planos, calibración, pruebas.

Pendiente del usuario: OK del plan y los archivos del par (Drive privado).
