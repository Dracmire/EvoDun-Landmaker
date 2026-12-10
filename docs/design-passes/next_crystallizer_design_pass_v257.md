<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v257.md | created_at: 2026-11-12T13:14:34.907790Z -->

# Design pass v257 — corrección de rumbo: zonas primero, el rojo solo decora bordes (2026-11-12, 10:45)

## 1. Qué dijo [U] (10:13)
- [R] se salió de la metodología (la de las capas azul / verde / rojo era buena); el enfoque de fuerza bruta con CC es demasiado costoso; mejor investigar cómo lo hacen los sistemas de diseño de niveles.
- Solo hay dos áreas reales: verde (transitable) y azul (fondo o no transitable). El rojo es decorativo, pero obstructivo, anclado a bordes o fondos que el usuario no puede alcanzar ni sobrepasar.
- Fake height = definir zonas no transitables y presentarlas como elevación. Con las zonas verdes, azules y de tránsito bien definidas está resuelto ≈ 60 %.
- e202 nunca saldría bien con la concepción topológica actual (sala plana; el remake tiene terraza y escalera).
- [R] juzgó mal los billboards flotantes de CC: [R] dio un área y CC los dejó fuera de lugar; no eran un hallazgo.

## 2. Investigación rápida [R] (fuentes con poca profundidad; no son una receta)
- Godot (foro, alturas en top-down 2D): lo más simple es marcar como no transitable el espacio bajo la pasarela; las escaleras como conectores entre zonas; las zonas elevadas en capa aparte. https://forum.godotengine.org/t/how-to-create-different-height-levels-in-a-top-down-2d-game/47906
- 16 bits (pokecrystal, tiles con prioridad): los tiles que tapan al sprite son los que el diseñador marca para tapar (hierba alta, carteles), con partes transparentes por donde se ve el sprite: es una decisión de diseño por tile, no una regla automática de bordes. https://github.com/pret/pokecrystal/wiki/Allow-map-tiles-to-appear-above-sprites-(so-NPCs-can-walk-behind-tiles)-with-PRIORITY-colors
- HD-2D (Octopath II, entrevista de Unreal): personajes 2D, fondos casi todo 3D, cámara fija al viajar; la entrevista no cubre oclusión ni construcción de mapas. https://www.unrealengine.com/developer-interviews/octopath-traveler-ii-builds-a-bigger-bolder-world-in-its-stunning-hd-2d-style
- Conclusión: confirman el modelo de [U]; no dan una regla para generar el rojo por borde.

## 3. Rumbo nuevo [R]
1. Topología primero: zonas G (transitable, con niveles y conectores / escaleras), B (no transitable, presentada como elevación, muro o fondo) y T (tránsito entre zonas). Sin rojo todavía.
2. El rojo solo se ancla en tiles B contiguos a G, en primer plano por profundidad (sin `always`), fuera de la distancia mínima del héroe a X y Z y del corredor de tránsito, con tope, y cuenta para D1.
3. Nada más con CC hasta tener la topología (zonas, niveles, conectores) del piso y por qué falla en e202.
4. Calibrar fuera del piso que se juzga (protocolo ciego).

► A107 · R1.3 · [U] corrige el rumbo: solo hay verde (transitable) y azul (fondo / no transitable); el rojo es decorativo obstructivo anclado a bordes o fondos inalcanzables; fake height = zonas no transitables presentadas como elevación; resolver zonas y tránsito primero (≈ 60 %)
