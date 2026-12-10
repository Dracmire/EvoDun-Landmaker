<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v178.md | created_at: 2026-11-09T06:28:36.638066Z -->

# Design pass v178 — Las 7 capturas de Forest: ubicación, lecturas y correcciones a v177 (2026-11-09, ~04:00)

Etiquetas: [U] usuario · [R] revisor (yo) · [Ref] material de referencia · [Repo] código/docs en el repo · [CC] informe de CC.

## 1. Qué pasó
- [U] 03:14 dejó las 7 capturas pedidas en `docs/crystallizers/03-stage/refs/dq3/remake/` con nombre `Shrine of Plains - 15.57.png` … `17.17.png`. Creía que estaban «sin commit»: están en main desde el commit f435e0b («Add files via upload»). El repo sigue público (pendiente público → privado).
- [U] pegó por error en CC el prompt marcado OBSOLETO (`stage_m3_m4c_step0_go.md`, escrito para Aurhea); CC no hizo nada, bien hecho. El «commit 3» de #81 que CC no ve es el pedido `stage_m3_m4a_c3_go.md`, que aún no se le ha pegado.
- [R] error mío: usé la ruta abreviada `refs/dq3/remake/`; la ruta completa en el repo es `docs/crystallizers/03-stage/refs/dq3/remake/`. Desde ahora, rutas completas.

## 2. Lo que son las capturas [Ref]
Pantallazos de YouTube (≈ 1240 x 690): la barra del reproductor tapa el ≈ 12 % de abajo; `15.57` (1293 x 607) está recortada arriba y abajo. Las 7 traen el minimapa arriba a la derecha, que da el lugar.

Ubicación por el minimapa contra el mapa del remake (`r_20261030_141929_shrine_of_the_plains_map.png`) [R, a ojo]:
| captura | lugar | héroe / alto | camino en H | centro del grupo (fx, fy) | meta |
|---|---|---|---|---|---|
| 17.17 | acceso a la puerta, lado ESTE (camino E-O, junto a la media luna de talud) | 0,10 | 1,7 | 0,56 / 0,62 | santuario arriba-izquierda |
| 16.21 | lado ESTE, más lejos | 0,10–0,12 | 1,2 | 0,45 / 0,68 | no |
| 16.29 | acceso a la puerta, lado OESTE | oculto tras el árbol | — | — | santuario arriba-derecha |
| 16.13 | bifurcación SUR, frente al montículo con árbol | 0,12 | 1,5 | 0,52 / 0,65 | solo la antorcha |
| 17.09 | borde SUR | 0,09–0,10 | 1,5–2 | 0,47 / 0,51 | no |
| 15.57 | SUROESTE (recortada) | ≈ 0,13 (dudosa) | 1,2–1,5 | 0,44 / 0,49 | no |
| 17.01 | bosque NOROESTE (entre la cabaña y el santuario) | 0,11–0,12 | 1,2 | 0,46 / 0,72 | no |

## 3. Correcciones a v177 [R]
1. **Héroe ≈ 0,15 del alto: MAL.** Salió de un solo cuadro mío del video a otro zoom. Medido en las capturas del repo: 0,09–0,13 (mediana ≈ 0,11), bajo el `heroFrac` 0,14 de Aurhea y del visor. El zoom del remake cambia por zona (Aurhea 0,14; Forest ≈ 0,11). Para Forest, `heroFrac` 0,11.
2. **Camino ≈ 1,5–2 H → 1,2–1,7 H.** Aún más angosto que en Aurhea (3,6 H) y que las bandas de Octopath. La banda de M5b es por fuente.
3. **La equivalencia old/forest ↔ Shrine of the Plains es TOPOLÓGICA, no por tile.** El mapa del remake trae una red de caminos, un montículo central con talud y una cabaña / portal al noroeste que `old/forest.png` no tiene (el viejo: torre arriba, un camino al sur, árboles densos). Por eso la toma emparejada de Forest se hace por LUGAR-TIPO (acceso a la puerta, bifurcación, camino entre árboles) y no por tile; el juez compara composición, que es lo acordado.
4. **Un oclusor de primer plano puede TAPAR al héroe** (16.29: el grupo queda detrás del árbol). No es un defecto del encuadre del remake; mi aviso de «no debe tapar al héroe» pasa a lectura INFO.

## 4. Candidatas a toma dorada [R]
- **Toma 1: acceso a la puerta** (referencias 17.17 y 16.29, mismo lugar desde dos lados): las cuatro capas y la meta en cuadro.
- **Toma 2: camino entre árboles sin meta** (referencia 17.01, apoyo 15.57 / 17.09): prueba las reglas de exterior sin meta.
- 16.13 (bifurcación con montículo) queda como apoyo si el ejemplo Forest tiene un lugar parecido.

## 5. Prompt para CC
`stage_m3_m4c_forest_step0_go.md` (Paso 0 de M4c sobre Forest, SOLO INFORME): inventario del visor, ubicación de candidatos en el ejemplo Forest, medidas con la herramienta de #81 (heroFrac 0,11 y el (fx, fy) de la tabla), cajas de esquina y reparto. Orden: primero `stage_m3_m4a_c3_go.md` (commit 3 de #81), después este.

## 6. Marcas
► A004 · R1 · las 7 capturas de Forest ubicadas por minimapa en 5 lugares del mapa del remake; héroe 0,09–0,13 del alto (corrige el 0,15 de v177) y camino ≈ 1,2–1,7 H.
► A005 · R1 · old/forest ↔ Shrine of the Plains es equivalencia topológica, no por tile: la toma emparejada de Forest se hace por lugar-tipo (acceso a la puerta, camino entre árboles).
