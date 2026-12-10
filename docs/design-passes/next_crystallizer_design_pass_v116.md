<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v116.md | created_at: 2026-11-04T02:12:13.546684Z -->

# next_crystallizer_design_pass_v116 — revisión de S3 a–d y de las 3 preguntas de S2 (3-nov-2026)

Base: main 136d3e2. CC trabajó solo en lectura (sin commits ni PR). Las hojas de CC están en su máquina: no las he visto.

## Verificado por mí [Repo]
- `stageYaw` es solo clave de pack: `ui.js:701–704` (`baseYaw()`), `shape.js:282`; sin UI ni manifiesto (CLAUDE.md:183, 03-stage/README:246). Precedente: Shrine-Pier x4 declara 90.
- `P.stairStyle` por defecto 1 (rampa), `P.tread` por defecto 2, `P.rampDepth` 2; `tread` en `shape.js:562`.
- `dac_stage` en `modes.js:64` (`display` S2a, `roomSet`, `stageHero`).
- `P.pocketYaw = baseYaw()` e invalidación de S en `ui.js:781–782`.

## S3 (cifras de CC, NO verificadas por mí)
- a. Yaw fijo no sirve en general: 24–26 % de rampas toward con cualquier yaw en 50 ventanas (el mapa no tiene dirección preferente). Yaw por ventana sí: 28/50 (56 %) con < 10 % toward, 25/50 con 0 %, mediana 8 %. En `dac_stage`: yaw 180 → 4/4 away (hoy 4/4 toward).
- Reserva mía [R]: con cualquier yaw ≈ 50 % de rampas son laterales (167/335). Minimizar toward puede subir laterales; `cut` lateral se oculta (0/0.17/0.67), `fill` se ve (1.0).
- b. yaw 180: movimiento invertido, clamp simétrico, inversa 5e-14. Pendiente: pick 3/5 exactos a yaw 0 (¿oclusión?) y efecto sobre el borde S2.
- c. `fill` si no es más estrecho: 0 cambio en estrechadas/descartadas, ≤ 8 tiles de región principal. Entrada opcional R7.
- d. Tabla B conciliada: el 0.10 era cuantización (10 muestras). Diferencia real 0.05 en fila media (0.147 trazado vs 0.199 regla), causa no aislada; no cambia ninguna decisión. Referencia: trazado de rayos.

## S2 (3 preguntas, cifras de CC)
- Discontinuidades > 0.5 H en el exterior. Fuente: 1333. (a): ISLA 677 (627 nuevas), QUEB 659 (616 nuevas), saltos máx 3.56 H / 5.92 H (TH 0.8). (b): 1622 (289 nuevas) / 1631 (299). (a′) radio 6: 560 (526) / 585 (555), salto máx ISLA 2.0 H.
  Lectura mía: (a) deja el mundo exterior más llano que la fuente y que (b); mosaico no confirmado, solo lo dicen las hojas.
- K=4 rellena 136 tiles interiores: conservan su altura de fuente; 9 con salto > 0.5 H respecto a la huella. Decisión de render, la huella no se toca.
- Rejilla global 0.25·TH: ahorra 6–7 niveles en QUEB (≈ 11 %), 0 en ISLA. (a′) solo viable con rejilla absoluta (79–92 niveles; 458–466 con relativa).

## Recomendaciones
- D1 semántica del offset: inclinación (a), pendiente de las hojas. (a′) no se justifica por números.
- D2 orientación: campo de ejemplo `yaw`, dac_stage = 180. Decide el usuario (implica norte abajo en el visor). Auto-yaw por ventana queda para S6/Unity.
- D3 `fill` si no es más estrecho: sí.
- Orden: S3 antes que S2 (S3 no espera decisión; S2 nace conociendo el yaw). Ambos tocan `ui.js` y `modes.js`: PRs secuenciales.
- GO de S3 en `claude/stage_m3_s3_go.md`.

Siguiente nota: v117.
