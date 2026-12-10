<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v126.md | created_at: 2026-11-05T06:14:12.049146Z -->

# next_crystallizer_design_pass_v126 — explicación del orden S4 → S5 → S6 → S2b (5-nov-2026)

[U] pidió (03:13) que explique el orden propuesto en v123. CC sigue verificando #59.

## Origen del orden
- S4, S5 y S6 son el orden ORIGINAL de la tabla de PRs (v89 §3, v91 §5): S4 objetos + landmark (alturas en H, leer `h` del pack, transición del landmark); S5 tratamiento JSON (guardar → recargar → vista byte a byte igual); S6 toma emparejada (captura + lecturas automáticas M1, M5a, M5b, M8b; corre el gate de v89 §2.7).
- Lo único que cambié [R] es dónde va S2b (los tipos de borde restantes: ARENA, CIMA, QUEBRADA½, MIRADOR½): al final, después de S6. Antes de S3 la secuencia no tenía S2b: nació al partir S2 en S2 (ISLA + QUEBRADA) y S2b.

## Razones [R]
1. S4 antes que S5: el tratamiento JSON guarda lo que el viewer muestra. Si S5 va antes, hay que reabrir su formato al llegar los objetos.
2. S5 antes que S6: la toma emparejada se apoya en poder reproducir una vista exacta desde un archivo (criterio de aceptación de S5).
3. S6 antes que S2b: S6 es donde se miden por primera vez las constantes que hoy son hipótesis (TERRACE_H = 2 H, tilesPerH, TH del borde = 0.8 H). Cada tipo de borde nuevo añade otra hipótesis de TH. Con ISLA y QUEBRADA ya hay dos para calibrar; calibrar antes de añadir más evita rehacer cuatro tipos.
4. Coste de S2b [CC, cifras de CC, no verificadas por mí]: 90–120 niveles nuevos por tipo y 200–275 ms por frame. MIRADOR completo ni siquiera está definido en la referencia.

## Contra el orden [R]
- El usuario vería los bordes restantes más tarde.
- Si prefiere ver más tipos de borde primero, S2b puede ir antes de S4 sin romper dependencias; el riesgo es rehacer TH tras S6.

## Pendiente
- El usuario elige el orden. Hasta entonces, no se emite ningún GO nuevo; polish-1 (#59) sigue su revisión.

Siguiente nota: v127.
