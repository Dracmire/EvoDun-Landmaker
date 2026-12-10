<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v29.md | created_at: 2026-10-30T02:26:02.258734Z -->

# Design pass v29 — Pitch del remake por punto de fuga (con FOV aportado por el usuario)

Entrada (usuario, 23:24): FOV recomendado leído "50–60" (fuente no verificada, no dice si vertical). Video de comparaciones del remake (2:43–6:16): el revisor NO puede verlo (el shell no llega a YouTube; el fetch solo daría texto). Se pide arrastrar fotogramas.

## Método
En la captura de la sala del trono del remake (ref_77, 671×376), el borde de la alfombra del nivel inferior (filas y=250–374) se ensancha de 424 a 530 px: ≈0.85 px por fila. Las dos orillas son rectas paralelas en el mundo → convergen en un punto de fuga: y ≈ −249 px (horizonte 437 px sobre el centro de la imagen). Con FOV vertical φ: f = 188/tan(φ/2), tanθ = 437/f.

| FOV vertical | pitch θ implícito |
|---|---|
| 30° | 32° |
| 40° | 40° |
| 50° | 47° |
| 60° | 53° |

Con el FOV 50–60 del usuario: **pitch ≈ 47–53°** (MEDIDA con ±5° por la recta ajustada a 15 filas y por suponer bordes paralelos). Mis mocks usaban FOV 30 y pitch 36–42: perspectiva demasiado débil y cámara demasiado baja (el pitch 35–45° de hd2d_reference_captures era estimación visual).

## Consecuencias
- Foreshortening sen θ ≈ 0.73–0.80 (no 0.64). Con la medida burda r≈0.83 de v28, Kz/Kx ≈ 1.05–1.15: **casi isotrópico**, no 1.25–1.3. La predicción anisotrópica de v28 queda debilitada (esa r seguía siendo poco fiable).
- Hoja `sheet_throne_fov.png` (K=2.4, capa de altura): fov30/pitch40 | fov55/pitch50 | fov60/pitch53 | REMAKE. A ojo, fov55/pitch50 y fov60/pitch53 se parecen más al remake (convergencia de alfombra, techo del escenario más alto).
- Sale gratis una pauta de cámara para Unity: perspectiva FOV ~55° vertical (a confirmar), pitch ~50°.

## NO verificado
- Que "50–60" sea FOV vertical, ni que sirva para DQ III en particular.
- Pitch del resto de escenas (torre, taberna): solo se midió la sala del trono.
- El video completo (2:43–6:16).

## Siguiente
Con cámara ≈ fov55/pitch50, rehacer K por rol (sala, torre) y aplicar el pipeline v28 a la torre. Si el usuario arrastra fotogramas de la torre/taberna con alfombra o losas visibles, repetir la medida de punto de fuga.
