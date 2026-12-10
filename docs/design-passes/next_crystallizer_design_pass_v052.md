<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v52.md | created_at: 2026-10-30T18:00:16.599831Z -->

# v52 — Dos adiciones del usuario + Forest con relieve de bordes (Shrine of the Plains)

## Adiciones del usuario [U]
1. Octopath también cierra un CONTRATO CON LA TEXTURA: vestir un objeto 3D con pixel art es más difícil que crear una textura apropiada; requiere planificación y los juegos con 2D en entorno 3D hacen ajustes. Aplica a EvoDun. Referente: Paper Mario.
   -> El contrato de piezas incluye textura por pieza (densidad de texel por H, orientación, qué cara lleva qué textura), no solo geometría.
2. Semantic landmarks necesitan la traducción mapa viejo -> mapa nuevo: en la secuencia de creación van ANTES de numeric world, y nosotros reemplazamos numeric world por mapa viejo, porque el mapa viejo ya trae sus landmarks. Si el AOK funciona, Shrine of the Plains y Pier pueden traducirse como "mapa viejo".

## Observación mapa viejo (Forest/Paco) vs remake (Shrine of the Plains) [R, a ojo, NO medido]
- Se conserva: torre al norte-centro con puerta al sur y camino de tierra saliendo; marcador B al oeste con parche de tierra; masas de bosque en bordes.
- Remake agrega: red de caminos que se cruzan, 4 salidas, masas de bosque oscuro con borde irregular, escala mayor respecto de la torre.
- Capturas del remake: taludes de tierra marrón en el borde donde el bosque queda más alto que el claro.

## Prueba (forest2.py sobre forest.py)
Parámetros: DIRT_H (tierra), DARK_H (zonas oscuras del mapa viejo = bosque), pared de tierra en el borde (EARTH), sombra de pared en el lado bajo, base de árboles a la altura del terreno, minface .2.
- A: tierra hundida -0.35 H -> se lee como pozo (claro pequeño), pared solo visible en el lado lejano.
- B: bosque elevado +0.35 H con pared de tierra -> se lee como terreno más alto; la pared es una línea fina a esa escala.
- C: ambos (-0.25 / +0.25): el más cercano a las capturas, pero a ojo, n=1.
- El relieve ya sale del mapa viejo (zonas oscuras), sin inventar.
- Fallas: torre sigue siendo un bloque liso (sin props, aceptado); la pared del lado cercano a la cámara no se ve (la cara queda oculta); a 0.25-0.35 H el efecto es sutil.

## Scope (aprobado por el usuario)
1. Congelar vestido. 2. Cerrar bosque (este paso). 3. Receta sobre MAPA 0 generado. 4. MVP = pasa en mapa viejo y generado.
