<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v114.md | created_at: 2026-11-04T01:31:38.914914Z -->

# v114 — Prompt del PASO 0 de S2 (bordes) (3-nov, 22:29)

## Entrada [U]
"por que esperar?, ya no tengo prompts, no? bordes": quiere el PASO 0 de bordes ya. Estado: S1, S1b y S2a mergeados (main 136d3e2); CC trabaja en el informe de S3 a–d.

## Decisiones ya tomadas que recoge el prompt
- v98/v99: alturas de borde en H en un módulo nuevo (opción 1); terH y `T.dioProfile` intactos (R7). Lista: 5 perfiles + 2 de medio cuerpo; ISLA y QUEBRADA primero; RANK, selector Z/X/Hub, T y L fuera de S2 (otro PR si el usuario los quiere). Restricción [U]: Quebrada y Mirador no van a un Hub.
- v60/v62: los separadores internos entre salas no reciben el perfil; el borde es solo el exterior de la unión de salas.
- S2a: terH = 2 × tilesPerH; relieve de la ventana ≈ 4.9 H.

## Qué pide medir (A–G)
A. tiles disponibles alrededor de la huella, exterior frente a interior, regla dura (¿se puede subir terreno fuera de la huella? ARENA +2.5 TH y QUEBRADA +1.5 TH). B. maquinaria reutilizable (`E.pocket.addLevels`, `T.insertLevels`, backdrop), nº de niveles y coste, marca de no caminable para el héroe. C. perfiles en H (anillo 1/3 H, TH_borde 0.8 / 0.4 H como hipótesis, tilesPerH 2 / 2.5 / 3). D. legibilidad a Cam 6 y Cam 3 por lado de la ventana con el script de rayos de S3. E. cómo elegir el tipo sin RANK (control global, campo del ejemplo, manifiesto). F. solape con `T.dioProfile`. G. plan del PR con mutaciones nombradas.

## Supuestos míos [R], NO VERIFICADOS
- La pared trasera de la Quebrada y la orilla lejana de la Isla se ven a Cam 6; la caída del lado cámara queda oculta (misma regla de pendiente que las rampas).
- 1 anillo = 1/3 H y TH = 0.8 H vienen de mis mocks en Python (a ojo, n = 1); `profiles()` está en `claude/hd2d_borders_module_code.md` y va dentro del prompt porque CC no lee el Project.
- Riesgo: la regla dura del Pocket (`pocket.js:254`, "never higher") podría impedir subir terreno fuera de la huella. El prompt lo pregunta en A.c.

Archivo del prompt: `claude/stage_m3_s2_prompt.md`.
