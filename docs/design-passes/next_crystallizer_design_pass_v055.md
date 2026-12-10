<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v55.md | created_at: 2026-10-30T19:43:34.286638Z -->

# v55 — Reglas de borde: la original (Diorama y las otras del repo) probadas sobre la ventana generada y comparadas con la mía

Pedido [U]: "no hemos podido comprobar las reglas de Diorama usadas como borde: revisa la regla original, pruébala, compárala con lo tuyo; ¿hay otras reglas de bordes? aplícalas también". Código en `claude/hd2d_gen_code.md` (gen_window.py, MODE). Láminas: `sheet_border_a1/a2.png` (toma a nivel del héroe), `sheet_border_b1/b2.png` (vista general), `sheet_border_T.png`.

## Regla original (código C# del usuario, `reference/SingleRoomMeshGeneratorV16.4.cs`) [Repo, leído]
- Tipo por cuarto: Cake (≥ 2 terrazas, cakeLayers > 0, borde de terraza), Diorama (no Cake y ≥ 3 vecinos por transiciones), Ascensión (el resto).
- Offsets de muro (parámetro `outlineOffset` según tipo): Cake −5, Diorama −20, Ascensión +0.5 (unidades de mundo; inspector: −50 / −200 / 0.5 con tileSize 4, no verificado cuál rige).
- Ascensión: `BuildTightPlatformWalls`: el borde de la huella (Chaikin ×1) extruido con offset 0.05, altura `bowlHeight` = 70 = 3.5 terrazas: muro APRETADO pegado a la huella.
- Cake y Diorama: `BuildPocketWall`: casco convexo de los tiles del cuarto, Chaikin ×3, empujado hacia afuera por `outlineOffset`, extruido 0 → bowlHeight: muro SUELTO tipo cuenco. El offset de Diorama (el mayor) deja el muro lejos de la huella: ese espacio es el pocket.
- Pocket del visor (`src/pocket.js`): disco R = 3r centrado 2r hacia la cámara, Voronoi ponderado con 9 semillas; arquetipos de enmarcado: Cerro (frente −1..−3 por distancia, lados −1, fondo +1..+3), Lago, Cascada, Isla, Caída. Regla dura: nada delante más alto que el borde de la huella que lo enfrenta.
- Interpretación mía de "[U] v36: murallas por tema usando las terminaciones de Diorama en todos los bordes, sin pocket o con pocket como borde blando en hubs sin bordes duros": muro (terminación) = borde duro; pocket = borde blando. NO verificada.

## Otras reglas de borde en el repo [Repo]
1. Ascensión: muro apretado. 2. Cake: anillos SDF (3 de 1 tile, paso 0.3 terH; siempre se corta un lado para la cámara). 3. Diorama: muro suelto + pocket (5 arquetipos). 4. Técnica C, pase de muros t3 (`src/wallc.js`): banda de bloques por estratos (buttress 0.20 / step 0.55 / recess 0.25, K = 3 por terraza, profundidad 0.35·H) construida sobre el piso bajo frente a cada pared (look Unexplored 2). 5. Bordes de terreno A (escalonado) y B (suave). 6. Backdrop / velo (el mundo sigue como escenario). Y las mías: masa de copa, labio de orilla, banda de taludes (zooning v53).

## Prueba
Misma base (ventana generada de 6 cuartos, v54), todos los cuartos a altura 0 para aislar el borde; el borde se aplica a la unión de los cuartos. Pitch 40 / FOV 40 + vista general. Unidades en H (1 terH = 1 H, hipótesis). Variantes: M mía (masa de copa), A Ascensión (muro 2 H), T pase de muros t3 (2 H, 3 estratos), D Diorama-Cerro (casco convexo + Chaikin ×3 + offset 2 tiles + bandas de 0.4 H + muro), L Diorama-Lago (anillo de agua −0.5 H abierto al frente + muro), C Cake (3 anillos × 0.3 H).

## Resultados (a ojo, n = 1 ventana)
| Variante | Lectura | Problemas |
|---|---|---|
| M mía | borde blando, natural; poca definición del recinto | los árboles tapan al héroe; el marco depende de los árboles |
| A tight (original) | recinto fuerte | pared lisa de 2 H, se lee como valla/bloque (igual que la torre); tapa la visual |
| T muro t3 | pared irregular con estratos y contrafuertes: se lee como quebrada; el mejor "muro" | requiere profundidad (0.7 tile) y alturas ≥ 2 H para lucir |
| D Diorama Cerro (original) | da profundidad: frente más bajo, fondo más alto | las bandas escalonadas se leen como terrazas/escaleras (lo que el usuario llama no natural sobre pasto); el pocket a 2 tiles es muy delgado |
| L Diorama Lago | agua + muro detrás: enmarca el claro y es natural; encaja con "pocket como borde blando" | el anillo entra por los separadores entre cuartos (agua dentro del claro) |
| C Cake anillos | casi invisible a escala de héroe (0.3 H) | no sirve como borde exterior |

## Lecciones [R]
- Las reglas de muro originales están pensadas para isométrica y para cuartos aislados; a escala de héroe el muro apretado (A) es una valla.
- El muro funciona mejor como banda irregular (T) que como extrusión lisa; el pocket funciona mejor como agua (L) que como bandas (D) en bosque.
- Los separadores entre cuartos reciben el mismo tratamiento que el borde exterior: o se trata aparte, o el anillo entra al claro.
- Candidatas por tema (hipótesis): bosque = M + L; quebrada/cueva = T; castillo/edificio = A con modelo/textura.

## Pendiente
- Combinar: borde exterior distinto del separador interior.
- Offset de Diorama a escala original (−20 / −200, tamaño de pocket) en vez de 2 tiles.
- Probar sobre el mapa viejo Forest/Aurheas (misma regla, otra base).
