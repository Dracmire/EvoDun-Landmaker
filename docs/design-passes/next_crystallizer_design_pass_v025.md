<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v25.md | created_at: 2026-10-29T23:38:03.510594Z -->

# Design pass v25 — Fase 2: conversor MAPA 0 → 2D-HD (mocks desechables)

Estado: mocks hechos; NADA va al repo ni a Unity. Dirección vigente: DAC aparcado; se aprende de un corpus de mapas 16-bit (DQ III SFC "Remix" de Paco + capturas del remake HD-2D).

## 1. Qué se construyó (VERIFICADO: corre y produce imágenes)
`convert.py` (+ `bills2.py`, `tavern.py`, `run_conv.py`, `sheets2.py`, motor `hd.py`). Entrada: grilla semántica `out/<mapa>/sem.npy` del piloto (castillo 41×46, cueva 89×48, torre 37×28). Salida: escena hd.py + render fijo (pitch 36–42°, fov 30) + vista general.

Modelo de capas (estilo SNES BG1–BG4+OBJ, ≥5 capas):
- L0 backdrop/cielo · L1 terreno caminable (altura Y) · L2 detalle (decals: AO junto a muros, damero, rubble) · L3 props (billboards) · L4 masa de muros (cercano + fondo) · FG primer plano (desenfoque tilt-shift).
- La hoja `sheet_layers_tower.png` muestra la construcción capa a capa: solo L1 = isla flotante; muros+backdrop son lo que lo convierte en "habitación".

## 2. Reglas implementadas (R1–R9)
- R1 **Des-cizallado**: prop alto conserva solo el footprint de su base; el resto de celdas vuelve a suelo. Pilar = base + altura. Resultado medido: torre 2 columnas de 7 celdas → 3 pilares/lado (6), 8 celdas recuperadas; castillo 6 pilares de 3 celdas → 6 bases, 12 celdas recuperadas.
- R1b Las filas WALL_FACE no se vuelven planta: son altura (el heightfield ya lo hace). La fachada sur de la torre (6 filas) colapsa a 1 celda de parapeta.
- R2 **Backdrop obligatorio y sala cerrada**: todo vacío a ≤9 celdas del suelo recibe masa (N alta, lados altos, S baja) con niebla por distancia; el cielo solo queda sobre el muro de fondo.
- R3 Borde sur bajo (0.9) + items de primer plano (stumps/bolos) desenfocados.
- R4 Escalones: dais del trono 3 niveles (0.9/0.6/0.3); dais de jefe en torre 2 niveles.
- R5 Props por concepto con **clase de verticalidad**: *erguido* (pilar, árbol, edificio → solo base) vs *plano* (cama, mesa vista desde arriba → conserva footprint). Sin esta distinción el des-cizallado rompe objetos planos.
- R6 PLANTER = parterre bajo (0.28) + arbustos; WATER = cuenca (-0.6); PIT = hoyo (-1.2).
- R7 Profundidad de masa limitada: N 3, lados 2, S 1 (torre: 226 celdas de muro → 66 útiles).
- R8 Cámara fija. R9 Decoración de muro (antorchas/banderas) por hash en muros N.

## 3. Taberna (mapa a mano desde la captura del usuario; alineación de tiles = estimación, NO VERIFICADA)
- A literal (cada celda extruida): losa 7×9 de altura única → "edificio cuadrado", confirma la tesis.
- B rediseño "footprint = base": cuerpo 7×3 (2 niveles, ventanas), tejadillo/awning sobre la puerta, porche elevado 1.0 (5×9) + 4 escalones (la captura muestra ~5), faroles, macetas, barandas, cartel, banderines. Mismo MAPA 0, mismas ocupaciones laterales (río, muro, árboles) → la envolvente es lo que el remake añade. Plan total crece (más profundidad), como dicen los devs ("distancias cambiadas").

## 4. Hallazgos de la comparación con el remake
VERIFICADOS (visibles en las hojas):
1. Castillo: carpeta + dais + pilares + parterres leen bien con reglas puramente mecánicas.
2. Torre: la conversión mecánica da un **cañón estrecho**; el remake es una sala mucho más ancha y abierta. 
3. Cueva: la conversión mecánica da **tubos/laberinto**; no hay regla de muros que produzca el "lago con isla" que hicieron los devs.
4. Muros N de 4.2 tapan la ruta en cueva (con 2.2 se ve); la altura de muro debe depender de la cámara/visibilidad de la ruta (R10 candidata).
5. La masa sur baja se ve como meseta plana enorme; el remake usa **barandilla baja + stumps**, no masa.

HIPÓTESIS (NO VERIFICADAS, 1 par visto):
- H1: WALL_TOP que flanquea un salón y da al vacío (laterales de la torre) pasa a **plataforma/saliente caminable con props** (montones de tesoro en el remake), no a muro. Candidata a R11.
- H2: separación entre pilares y conteo (3/lado, paso 3) en la torre: estimado, no leído.
- H3: conceptos asignados a mano en ANN (cama, trono, cofre, 'shrine' de la cueva) no vienen de la grilla.

## 5. Limitaciones
- Hand-annotation (conceptos por componente) sigue siendo necesaria; el vocabulario semántico v0 no distingue pilar/mesa/cama.
- Castillo: la sala del trono de la captura del remake es otra sala (no es par exacto del rip).
- hd.py = motor desechable; costes/efectos no son medidas de Unity.

## 6. Siguiente (esperando acuerdo)
- Probar R11 (ledges laterales → plataformas) y R10 (altura de muro por visibilidad) sobre torre.
- Más corpus: exterior de pueblo DQ III con capturas del remake; 2–3 mapas 16-bit sin par.
- Luego fase 3: contrato 2D-HD con rangos medidos (`claude/hd2d_contract_v1.md`).
