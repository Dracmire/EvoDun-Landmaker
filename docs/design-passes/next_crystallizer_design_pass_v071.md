<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v71.md | created_at: 2026-10-31T06:39:36.706062Z -->

# v71 — Correcciones: héroe pegado como billboard de pantalla; el frontplane puede tener objetos altos

Correcciones del usuario [U, 03:38]:
1. En v70 puse todos los sprites a escala constante: **error**. El personaje lejano debe verse más pequeño (~una cabeza). El truco de "dos cámaras" es solo para el héroe: se ajusta la cámara y se **pega el héroe al centro como billboard** al final. NPC y mundo siguen la perspectiva.
2. La masa de copa en el frontplane es correcta: DQ3 la deja para decir que hay más árboles; la oclusión deja ver al héroe. Los pilares/estatuas pueden ser más altos que el héroe (medido en la cripta: ~2.3 H).

## Cambios [R]
- `rig.py` (respaldo `rig_v1.py`): el héroe ya no es un objeto del mundo; se dibuja **después** del render, en el centro, a tamaño fijo (12 % del alto), encima de todo (equivale a la oclusión que hará Unity). NPC en perspectiva (`sprite_const` desactivado). Hoja `sheet_rig2_all.png` (fila 1: pitch 25 × FOV 20/30/45/60 con NPC en carriles; fila 2: recorrido con clamp).
- Resultado a ojo: los NPC lejanos se achican y los cercanos crecen; el héroe queda siempre visible al centro, también dentro de la copa.

## Retracto de v69 / v70
- "Frontplane central ≤ héroe + 1 cabeza" aplicado a todo (copa, pilares) era una mala lectura mía. El frontplane admite objetos altos (copa, rocas, pilares); la visibilidad del héroe es del render/Unity.
- La "ganancia de altura ~1 cabeza" del usuario queda para confirmar: mi lectura actual es que se refiere al **relieve caminable** (cada cambio de nivel del suelo ≈ 1 cabeza; medido: peldaños de 0.2–0.25 H en la cueva), no a los objetos.
