<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v13.md | created_at: 2026-10-29T08:08:58.605622Z -->

# HD-2D zona de interés: v13, HD-2D = piso plano + billboards; repos revisados (2026-10-29 05:07)

Sigue a `claude/next_crystallizer_design_pass_v12.md`.

## Planteo del usuario
- Es más simple: en los repos vistos, la mayoría usa HD-2D como un piso plano con billboards.
- Su intento anterior materializaba el mundo como vóxeles (la solución más simple a HD-2D), pero con eso no se podían usar diorama / ascensión / cake, porque exigía un mundo más natural; terminó siendo un generador 3D y nunca llegó a 2D-HD. Las otras iteraciones no fueron buenas por lo mismo.
- Convertir el mapa a plano no lo deja igual: el mapa plano se ve como un bosque, o dos, junto a un estanque o lago abajo y montañas o cerros arriba, y 2D-HD no lo favorece. La transformación usa las texturas viejas con perspectiva: un pilar de piedra que era un prop del mapa pasa a ser un billboard parado.
- La cámara no cambia en Y (altura); solo cambian Z y X, así que todo puede ser billboard; los pilares no son 3D sino 2D parados (estilo Paper Mario).

## Repos revisados (solo lectura, para ideas; no se adopta nada)
1. GSansigolo/SimpleHD2D (Godot 4.1, clonado y leído; 26 MB). Sin archivo de licencia en la raíz (derechos reservados por defecto: solo leer).
   - Mundo: un GridMap con una MeshLibrary de bloques: piso (BoxMesh), muro, puerta, alfombra y escaleras (PrismMesh), celdas de 1x1x1. Un solo nivel de castillo, hecho a mano; sin terreno natural ni generación.
   - Personaje: Sprite3D con hoja de 3x3 cuadros (un cuadro por dirección y animación); el .tscn no fija `billboard` (en Godot el valor por defecto es desactivado: tarjeta plana).
   - Cámara: SpringArm3D inclinado 30 grados en X, longitud 6 (zoom de 0 a 6), Camera3D en perspectiva; rotación de yaw en pasos de 90 grados con tween.
   - Luz y entorno: DirectionalLight3D con sombra (opacidad 0,72, blur 3,66), cielo panorámico, tonemap, SSIL, glow (bloom 0,05) y un recurso CameraAttributesPractical (probablemente la profundidad de campo; no lo leí).
2. DanTrz/TileMapLayer3D (plugin de Godot, MIT; solo la ficha, sin clonar): pinta tiles 2D en una rejilla 3D en los tres ejes, autotile de 47 piezas, exporta mallas; no describe billboards.
3. "HD-2D in Unity (Tech Demo)" (itch.io): ejecutable sin código fuente ni licencia abierta; no sirve para leer.
Otros hallazgos de búsqueda, no leídos: "Hybrid 2D 3D Sprite" (activo de Godot), hilos de foros sobre sprites 2D en mundo 3D estilo Paper Mario.

## Lo que implica (lectura del revisor; estimación)
- La construcción es un piso de bloques plano + props como Sprite3D + cámara fija inclinada + luz con sombras + posproceso: coincide con lo que dice el usuario.
- El vocabulario de piezas es pequeño: piso, muro, puerta, escalera (prisma), prop-billboard.
- El traductor del mapa viejo debería ser: casilla de suelo -> quad de piso con textura; casilla de prop (pilar, árbol, casa) -> billboard; borde bloqueado entre plataformas -> muro / cara de acantilado; puerta -> escalera. Falta decidir qué hace con "bosque", "estanque" y "montañas" del mapa viejo: según el usuario, 2D-HD no los favorece; habría que convertirlos en billboards o en telón de fondo.

## Pendiente
1. ¿Mock del traductor como piso plano + billboards (estilo Paper Mario) a partir del mapa viejo de la v12?
2. ¿Dónde guardar las capturas (privado)?
