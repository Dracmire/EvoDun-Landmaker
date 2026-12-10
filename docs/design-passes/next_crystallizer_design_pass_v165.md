<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v165.md | created_at: 2026-11-08T07:20:35.024076Z -->

# Design pass v165 — Decisión A aceptada y deuda «M6: relieve automático» (2026-11-08, ~04:25)

Etiquetas: [U] usuario · [R] revisor (yo) · [Ref] material de referencia · [Repo] código/docs en el repo · [CC] informe de CC.

## 1. Qué pasó
- [U] 04:18: «ok, A, hagámoslo por partes, pero déjalo como parte de tus notas y del plan, esta división, anota que debe normalizarse lo antes posible».
- Es la respuesta a la pregunta abierta desde v158: ¿qué prueba M3? Opción A = las reglas de render (rasgos 1–6: orientación, planos, cierre, marco lateral, meta, escala del héroe) sobre un mapa viejo con el relieve ANOTADO; la deducción automática del relieve desde el trazado (rasgos 7 y 8) no entra en M3.

## 2. Qué se acordó [U] y qué decido yo [R]
[U]:
1. M3 se hace por partes: render de reglas sobre mapas viejos anotados (M3a Forest, M3b Aurhea, M3c meta desde POI, M4 toma emparejada).
2. La división queda escrita en mis notas y en el plan, marcada como algo que hay que normalizar lo antes posible.

[R] (a vetar por [U]):
1. Se crea el paso **M6 «Relieve automático desde el trazado»** (rasgos 7 y 8: C5 ribete → tarima con escalera; C7 agua alrededor del POI → pocket) en la tabla MVP, justo después de M5 y ANTES de cualquier pulido y de las otras fuentes. Deja de ser «post-MVP».
2. M6 no depende de M5 (guardar/recargar); depende de M2 (fuente PNG, ya en main) y se apoya en M3b. Si M4 o M5 se retrasan, se puede adelantar.
3. La semilla de M6 es el script de color de M3b: máscara de agua, península, rocas y senda sacadas del mapa viejo (medido en Aurhea: 25×22 tiles, lago de 56 tiles, península de 2 tiles de ancho desde el sur hasta la fila 10). Con eso, en Aurhea solo quedan como hipótesis las ALTURAS.
4. Honestidad del informe: cada cierre de M3a/M3b/M4 dice en una línea que el Norte sigue a medias y que el juez de M4 mide las reglas, no la conversión automática.
5. M6 no empieza sin un Paso 0 de diseño (solo informe): cómo se deducen alturas desde un trazado plano, con la teoría DQ3 (v87) y el corpus C5/C7. Hoy es una hipótesis.

## 3. Qué cambió en los documentos
- `BRUJULA_modo3.md` (revisión v165): alcance de M3 pasa de «pendiente» a «ACEPTADO por [U] 04:18, opción A»; párrafo «DEUDA RECONOCIDA»; filas 7 y 8 de la tabla de rasgos con ⚠ DEUDA M6; fila M6 en la secuencia; «Después:» dice que M6 va antes; entrada nueva en el registro.
- `MVP_viewer_2dhd.md`: fila M6 en la tabla MVP; «Nota v165» bajo la tabla; en el pulido, la línea de C5 tachada y enviada a M6; riesgo nuevo «Norte a medias hasta M6».
- Sin tocar: CC no recibe nada nuevo de esto. Las copias del repo (`MVP.md`, `BRUJULA.md`) siguen desactualizadas respecto del Project (pendiente de sincronizar; un PR de docs corto con el delta de v165 cuando [U] quiera).

## 4. Qué NO verifiqué
- NO VERIFICADO: que la deducción automática de alturas sea viable con solo el trazado (por eso es un Paso 0 de diseño antes de M6).
- NO VERIFICADO: el tamaño de M6 (lo estimo mayor que M3c y menor que M2).

## 5. Abierto
- [U]: pegarle a CC `stage_m3_poi_goal_c3_go.md` (rama `stage-m3-canon`, luego Paso 0 de M2c); pendiente su informe.
- [U]: repo público o privado (y si el visor se sirve por GitHub Pages: sin respuesta aún).
- Siguiente pedido mío: M3b (Aurhea ↔ `pond_peninsula`, roles sacados del mapa viejo por script de color; POI en la punta de la península; alturas del agua y de la orilla como hipótesis [R]; juez = toma emparejada contra la foto del remake).
- Lo de siempre: sincronizar `MVP.md`/`BRUJULA.md` del repo, pasada completa de cierre de M2 (faltan M2c y M2d), A vs B de alturas en M4, `stage-p2` al pulido.
