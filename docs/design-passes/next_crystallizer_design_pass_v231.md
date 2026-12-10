<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v231.md | created_at: 2026-11-11T17:19:05.784459Z -->

# Design pass v231 — Sombras como calcomanías, pase estructura / prop, POI primero y Paso 1 de M6 (2026-11-11, ~14:40)

Etiquetas: [U] usuario · [R] revisor (yo) · [Ref] material de referencia · [Repo] código o docs en el repo (main `e882c5c`) · [CC] informe de CC.

## 1. Lo que dice [U] (14:15)
1. **Sombras:** ¿por qué no calcomanías? Si los pilares fueran billboards, al caminar se notaría: son estructura dura. Los billboards sirven para lo que no se camina (el trono mismo, un fondo). Hace falta un pase que diga: esto es estructura → 3D; esto es prop → billboard.
2. **Prioridad del POI:** es algo muy viejo; no todas las salas tienen POI y hay que tenerlo en cuenta. Autoriza cambiarlo en el archivo.
3. Respuestas a mi plan: (1) «procede» (reconstruir el trono con las capas); (2) pregunta si el mapa ciego se hace a ciegas o si se necesitan las tomas del remake; (3) prefiere un dungeon como la torre del soñador, porque las tomas son distintas y no quiere «más de lo mismo» (un segundo salón del trono lo es).
4. **Idea para probar después:** si pudimos hacer la proyección vertical, ¿una horizontal? Fijar un área importante (la del POI) y una mecánica que expanda la sala hacia afuera manteniendo intacto el centro; mezclar las dos acercaría más al remake. → ◇ T17.

## 2. Verificación [R]
VERIFICADO [Repo]:
- `src/frame.js` (cintas): pinta la cara superior de TODO tile cuyo centro esté a ≤ `wH × tilesPerH / 2` de la polilínea; no exige el rol `path` (el comentario de `modes.js` 241 describe el uso del trono, no una restricción); solo comprueba que el tile esté a la vista (`ownGround`). Límites: color plano (`fillStyle` y trazo con el mismo color, de 0,7 px: con alfa los bordes se oscurecerían por doble pintado) y granularidad de tile (a `tilesPerH` 2, medio tile viejo). Por tanto la sombra como calcomanía es posible hoy con datos, en tiles.
- POI: `orient.js:29` y `props.js:32, 42` lo consideran solo en la ÚLTIMA zona de la ventana. CORRIJO v230 §2: «con puerta de entrada y de salida la puerta gana al POI» era impreciso. En la última zona la salida es nula, así que el orden nunca choca; lo real es que una zona INTERMEDIA con POI lo ignora y su eje y camino van de puerta a puerta. El cambio autorizado toca `orient.js` Y `props.js`, no solo uno.
- `old/tower_scenario.png` y `pairs/p_20261029_192214_tower_hall_orig_remake.png` existen en el repo (sala de torre; v202 §5). NO sé si son «la torre del soñador» de [U]; el video guía «Ribera y Torre del Soñador» (67 min, v177) es la fuente de tomas del remake que [U] mencionó.
NO VERIFICADO: que el color de una cinta admita alfa por la vía de datos de `ui.js` 853; cómo se ve; qué mapa viejo es el dungeon de [U].

## 3. Decisiones y cambios al plan [R]
- **Sombras = calcomanías en el suelo** (cintas), generadas por el pipeline con el sentido de luz medido en el original. Los pilares y muros siguen como volúmenes 3D.
- **Pase estructura / prop** (nueva pieza de T3): estructura = lo que se camina al lado o ocluye el camino (muros, pilares, estrado y escalones) → geometría 3D; prop = lo que no se rodea (trono, personajes, estandartes, fondo lejano) → billboard. Cada elemento detectado se clasifica con su razón; el Paso 1 entrega la tabla.
- **POI primero:** pedido de construcción pequeño y separado (`claude/stage_m6_orient_poi_go.md`), con la autorización de [U] acotada a `orient.js` y `props.js` y a la condición «zona con POI»; Paso 0 de ≤ 10 min que lista qué ejemplos cambiarían (si alguno cambia, PARA).
- **«¿A ciegas?»:** sí, por diseño. La generación usa solo el mapa viejo y la ficha del título; el remake no es entrada, es el juez después, lado a lado. El Paso 1 del trono NO es ciego del todo (CC ya vio MAPA 1 en el Paso 0): sirve para encontrar huecos; la validación es el mapa ciego. Sin tomas del remake del lugar, el mapa ciego se juzga contra el original y el ojo de [U]; el gate M4 sigue sobre los pares de Forest y Aurhea.
- **Mapa ciego (Paso 2):** cambia a un dungeon (la torre del soñador de [U]) en lugar de `castle_scenario` (otro salón del trono). Falta de [U]: qué mapa viejo es y en qué minutos del video están las tomas.
- Orden: Paso 1 (`claude/stage_m6_paso1_go.md`; prototipo en copia, ≤ 60 min) → informe → Paso 2 (dungeon) → exterior (elven_village).

## 4. Idea de [U] guardada (no se persigue ahora)
◇ T17 · Expansión horizontal: fijar el área del POI y expandir la sala hacia afuera sin tocar su centro (gemela horizontal de `exag`, la exageración vertical que crece con la distancia al héroe). Técnica emparentada [Ref, de mi conocimiento, no verificada en el repo]: inserción de costuras (seam carving al revés) con un mapa de importancia centrado en el POI. Probar cuando M6 esté en pie: las salas del remake son más anchas que el mapa viejo (el héroe mide 0,72 tile viejo).

## 5. Abierto
- [U]: pegar a CC el Paso 1 y, cuando quiera, el pedido de POI primero; decir qué mapa y qué tomas son la torre del soñador.
- Heredado: ratificar el criterio de oclusión del 35 %; prompt docs-only de `CLAUDE.md`; quitar el enlace de sesión del cuerpo de #90; ramas `stage-throne-volumes` y `stage-throne-dress`; política de atribución en commits y PR; Ancla v2 y sus 7 sugerencias; M2d, T02, T05/T11, T13, T14; DAC aparcado.

► A076 · R1.3 · Las cintas pintan cualquier tile (no exigen `path`): sombra de pilares como calcomanía es posible con datos; el POI cuenta solo en la última zona en `orient.js` y `props.js` (cambio autorizado por [U] en ambos); se añade el pase estructura (3D) / prop (billboard)
◇ T17 · expansión horizontal manteniendo intacto el centro del POI, como gemela de la exageración vertical
