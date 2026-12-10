<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v26.md | created_at: 2026-10-29T23:51:05.940153Z -->

# Design pass v26 — Descompresión del terreno (K): el espacio del personaje

Contexto: tras v25 el usuario señaló que el espacio del personaje en mis conversiones es muy escaso (sala del rey y torre = rutas sin espacio). Tesis: el mapa viejo está **comprimido** respecto al personaje (el personaje es grande para ser legible y se ahorraban recursos; edificios proporcionalmente "equivocados"; solo el final del SNES lo corrigió, p.ej. Chrono Trigger). En el remake la sala se expande y se vuelve hub propio. Propuesta del usuario: probar descompresión 1→8 y luego 1→16.

## Implementación (mock desechable)
`decomp.py`: K = celdas por tile viejo (K=1 = lo de v25). Horizontal ×K; masas altas ×min(K,3); alturas bajas (baranda, escalones, parterres, agua) absolutas; personajes y props pequeños (cofres, barriles, braseros, antorchas) NO escalan; arquitectura (pilares, arcos, banderas, árboles) escala. Cámara y encuadre en unidades de personaje idénticos para todos los K. Hojas: `sheet_decomp_tower.png`, `sheet_decomp_castle.png` (REMAKE | K=1,2,4,8,16).

## Resultados
VERIFICADO (visible en las hojas):
- K=1: cañón/corredor, sin espacio (el problema que señaló el usuario).
- K=2: la torre y la sala del trono empiezan a parecerse en espacio al remake (carpeta ancha, pilares con aire alrededor, el personaje rodeado de suelo).
- K=4, 8, 16: con la misma cámara el entorno del personaje es **suelo vacío**: la conversión mecánica no tiene nada que poner en tanto espacio. Cuanto mayor K, más hace falta **re-poblar** (props, plataformas, relieve, decorado) o la sala no se lee.
- Conclusión parcial: la descompresión es necesaria pero no suficiente; el contenido del espacio nuevo es otra capa de diseño (en el remake: plataformas con tesoros, mesas, braseros, banderas, tarima).

ESTIMACIÓN (medida a ojo en píxeles sobre las capturas; NO precisa, la perspectiva infla lo cercano):
- Torre: separación entre pilares ≈ 3 anchos de personaje (original) vs ≈ 10–15 (remake) → K ≈ 3–4.
- Sala del trono: ancho de alfombra ≈ 5 tiles (original) vs ≈ 10 anchos de personaje (remake) → K ≈ 2; sala completa ≥ 25 anchos vs ~9–10 tiles → K ≥ 2.5.
- Fachada de taberna: 7 tiles vs ≈ 10 (porche) → K ≈ 1.5.
- Rango estimado K ≈ 1.5–4 en estos 3 pares. K=8 y 16 quedan 2–5× por encima de lo medido.

NO VERIFICADO / abierto:
- Qué significa exactamente "1→8" para el usuario (¿celdas de una grilla fina por tile, o ancho de personajes?). Mis K usan mis unidades (personaje ≈ 0.7 de ancho, 2.4 de alto por celda), así que no son directamente comparables con una grilla en píxeles.
- Si la descompresión es isotrópica o mayor en Z (profundidad): sin medir.
- Un par por escenario; tres pares no bastan para fijar K.

## Siguiente (esperando acuerdo)
1. Aclarar la unidad de "1→8" y fijar K por tipo (sala, exterior, cueva) con más pares medidos.
2. Regla de re-población: qué se pone en el espacio ganado (plataformas laterales H1 de v25, props por concepto, escalones, backdrop) en función de K.
3. Repetir torre y castillo con K≈3 + re-población y comparar con el remake.
