<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v76.md | created_at: 2026-10-31T07:50:46.686597Z -->

# v76 (31-oct-2026) — Corrección: el problema del pilar billboard es de integración, no de altura ni de clase

[U] 04:49: los árboles (todos billboard) se integraron bien y dieron cuerpo, bordes y perspectiva; los arbustos son bolitas y aun así integran mejor que el pilar billboard. Un billboard es un dibujo: si está fuera de tono, desentona (por eso Octopath pone banderas en primer plano: se mimetizan). Los volúmenes 3D se ven bien porque comparten el fondo de "barritas"; solo desentona el billboard.

Retracto de v75: el criterio por altura/posición (>1.5 H, landmark, eje Z) no era la causa. Además mi obelisco tenía paleta violeta-gris, gema cian y 3.9 unidades de alto (≈2.9 H, más alto que el volumen de 2.3 H): tres confusores.

Prueba [R]: nuevo billboard `pillarT` en `hd.py` (respaldo `hd_v_pre_pillarT.py`): paleta de piedra del volumen, barritas verticales, misma cara clara/oscura, contorno y niebla, 2.3 H. Lámina `sheet_obj_mock_T.png` (izq. pillarT, der. volumen). Resultado a ojo: integra casi tan bien como el volumen en tomas lejana y media; en la cercana se nota más plano. La hipótesis del usuario se sostiene.

Regla revisada [R, a confirmar]:
1. Todo billboard hereda del tema: paleta, barritas/gramática de cara, contorno y niebla del terreno; sin colores propios (nada de gemas cian).
2. Lo blando/orgánico/tela (árbol, arbusto, bandera, banner) se mimetiza solo: billboard.
3. Lo duro/arquitectónico (pilar, torre, estatua) puede ser billboard integrado; pasa a volumen solo donde se vea de cerca o flanqueando el camino, por la cara lateral.

Sigue abierto (geometría, independiente de lo anterior): con Cam 6 y héroe al 14 % la cima de un landmark alto sale del cuadro de lejos (v75 hallazgo 2).

## Regla 4 [U, 04:54]
El billboard y la textura del terreno necesitan el mismo nivel de detalle. Los árboles billboard se mimetizan porque son muchos; uno solo con el tronco plano sería evidente. Para mimetizar mejor, el detalle del piso debe ser igual o mejor que el del billboard: un árbol pixel-art de mayor resolución que el piso se vería completamente distinto. Es polish. El ajuste de billboards es un contrato con la gramática retro y con la textura, que necesita tratamiento aparte.
