<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v88.md | created_at: 2026-10-31T19:33:02.710055Z -->

# Design pass v88 — Último mock: escenarios (sala del trono + caverna) con el contrato vigente

Script: `scen_mock.py` (subido como `claude/hd2d_scen_code.md`). Cam 6 (pitch 25 / FOV 30), héroe al 14 % del alto con seguimiento, 1 H = 4.88 celdas. Entrada: mapa viejo DQ3 (trono: MAPA 0 a mano desde la captura SFC, 18×12 tiles; caverna: `out/cave/sem.npy` del Remix de Paco, tramo inferior). Hojas: `sheet_scen_throne.png`, `sheet_scen_cave.png`.

## Qué se aplicó [R]
- Nivel por teoría DQ3 [U 16:22]: base plana + tarimas exageradas (tarima baja, dais, trono: 3 niveles de 2 celdas ≈ 0.4 H, paso ≤ 1 cabeza), escalón delantero, ribete dorado en cantos y bordes de alfombra.
- Escala: trono KX = 5, KZ = 3 celdas/tile (≈1.0 H por tile en X, 0.6 H en Z; hipótesis, el remake mide menos fondo); caverna 6 celdas/tile (pasillo de 3 tiles = 3.7 H, dentro del rango de ruta 3.5–4 H).
- Objetos declarados: pilares y estalagmitas = volumen 3D; banderas, estatuas, braseros, trono, NPC, antorchas = billboards a altura declarada en H. Pilares puestos flanqueando el dais (donde cambia el nivel), no en las posiciones del mapa viejo.
- Cierre de fondo: muro 3.4 H en el trono; roca que sube con la distancia (borde bajo 1 H → 4.5 H) en la caverna, en terrazas de 1 cabeza.

## Resultado (VERIFICADO = visible en las hojas)
- Trono: lee como sala del trono (dais en niveles, pilares en volumen, banderas, estatuas, fondo cerrado). Falta respecto al remake: densidad de decoración en el suelo (candelabros dorados, macetas, patrón del piso), pilares más altos (3.2 H, el remake llega al borde del cuadro), escalinata frontal de varios peldaños, la alfombra queda muy ancha y vacía en primer plano.
- Caverna: la conversión mecánica da **laberinto de tubos con roca en capas** (confirma v25). Con borde bajo la ruta se ve; el fondo cierra. No tiene la lectura del remake (charco de luz, roca orgánica, azul/naranja, cristales). Estalagmitas como cajas: no integran.
- Hero 14 % por construcción; no se midió M1–M10 completo sobre estos mocks.

## NO VERIFICADO / abierto
- KZ = 3 es elección mía (sin medir anisotropía). Caverna comparada con g1/g3, que no son el mismo mapa.
- Luz real, textura de piso y de roca: del viewer/Unity.
- Hallazgo para el viewer: la altura del muro cercano a la ruta debe salir de visibilidad (R10), no ser constante.
