<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v121.md | created_at: 2026-11-04T17:29:10.429975Z -->

# next_crystallizer_design_pass_v121 — decisión: semántica (a) para el borde (4-nov-2026)

## Decisión [U]
- El usuario elige (a): offset relativo a la altura de la tile de huella más cercana (exterior reemplazado). Vio las hojas de CC.
- Motivo [U]: aplanar el exterior fuera de la cadena de rooms estaba previsto desde el origen del diseño ("esto está bien").
- Descartadas por ahora: (b) relativo a la altura propia del tile; (a′) altura de borde suavizada. La función `datum` del módulo queda aislada para poder cambiarlas después.

## Siguiente
- GO de S2 emitido: `claude/stage_m3_s2_go.md` (rama stage-s2, parte de main c705e38). Alcance: ISLA + QUEBRADA; ARENA, CIMA y las mitades en S2b; MIRADOR completo sin definir.
- Al volver el informe de CC: revisar con diff propio, sonda de fugas por carga de imágenes/manifiesto (lección de S3) y comprobación del yaw 180 (lado hacia la cámara).
- Polish pendiente: patch por escalones (S3b); `viewer.stage.yaw` (S5); eje fijo de `preferFill`.

Siguiente nota: v122.
