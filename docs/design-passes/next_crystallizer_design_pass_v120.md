<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v120.md | created_at: 2026-11-04T17:16:04.681429Z -->

# next_crystallizer_design_pass_v120 — #57 mergeado; explicación de la semántica del borde (4-nov-2026)

## Estado
- PR #57 (S3) mergeado: main c705e38. Anclajes actuales en `src/ui.js`: `E.shape(pack` 791, `baseYaw` 705, `winExit` 133, viewer block 206.
- Rampa patch del slice (1 de 4, hacia fuera): ACEPTADA por el usuario; se corrige en un polish posterior.
- Lista de polish pendiente: (1) conexión patch por el estilo de escalones (S3b); (2) clave `viewer.stage.yaw` en el manifiesto (S5); (3) `preferFill` fija el eje x (vale para yaw 0/180).

## Decisión 3 (semántica del offset del borde): explicada al usuario
Pregunta: los perfiles (ISLA: agua −0.56 H; QUEBRADA: muro y caída) son offsets de altura según la distancia a la huella; "¿respecto a qué altura?".
- (a) respecto a la altura de la tile de huella más cercana (exterior reemplazado: altura de borde + offset). Marco siempre completo, como los mocks aprobados. Aplana el escenario exterior como una falda; saltos nuevos > 0.5 H: 627 (ISLA) / 616 (QUEB), máx 3.56 H / 5.92 H; total 677 / 659 frente a 1333 de la fuente.
- (b) respecto a la altura propia de cada tile. Conserva el relieve, pero ISLA queda en su anillo (744 tiles) y QUEB suma un desnivel constante a todo el exterior (9 084 tiles). Saltos nuevos 289–299, total ≈ 1620.
- (a′) = (a) con altura de borde suavizada (radio 6 tiles). Salto máx ISLA 2.0 H; la cuenta baja solo −16 % / −10 %; exige rejilla absoluta (79–92 niveles; 458–466 con relativa).
Recomendación [R]: (a), con el "de qué altura parte" aislado en una función (datum) para poder cambiar a (b) o (a′). Razones: es lo aprobado en los mocks; el diseño del usuario dice que fuera del borde de la incursión el mundo sigue como escenario bajo velo; la huella no se toca (0 tiles); en las cifras el exterior queda más llano que la fuente. Contra: sobrescribe el escenario real dentro del margen.
Cifras de CC; no verificadas por mí. Las hojas no las he visto.

## Siguiente
- GO de S2 (borrador con (a)) en `claude/stage_m3_s2_go.md`; el usuario lo pega si acepta (a).
- Siguiente nota: v121.
