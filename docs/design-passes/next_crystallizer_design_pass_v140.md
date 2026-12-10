<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v140.md | created_at: 2026-11-06T05:49:55.922938Z -->

# v140 — #64 ajuste 921d2cc verificado (2026-11-06)

Brújula: cierre de #64 (rasgo 5 parcial); siguiente = paso 0 (spike mock T).

VERIFICADO por mí (copia de pr64 @921d2cc, merge limpio con main 02d3154):
- test_objects 8/8, test_landmark 16/16, test_dist_modules 8/8; build.py reproduce dist.
- test_stage_landmark_ui 28/28, incluida la mutación pieceIgnoreHidden (el letrero se dibuja y el caso (b) falla).
- Diff de objects.js: cada pieza pasa por ownGround (respeta ignoreHidden), offsets ±0.5 H × tilesPerH, alfa < 0.004 = 0.

Aceptado de CC sin repetir: test_stage_objects_ui 31/31; escaneo completo de márgenes (mínimo 0.051 / 0.041 / 0.034 a tilesPerH 2 / 2.5 / 3, ninguna cima fuera); 3 de 6 candidatos muestran las 3 piezas; capturas (solo cambian d2H y base_detail_3H).

Veredicto: mergear #64. Luego pegar el spike (`claude/stage_m3_spike_mockt_go.md`).
