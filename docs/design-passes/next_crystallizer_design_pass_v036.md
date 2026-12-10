<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v36.md | created_at: 2026-10-30T06:57:11.100226Z -->

# Design pass v36 — pipeline del usuario por temas y capas + evaluación (30-oct 03:56)

## Pipeline propuesto por el usuario
0. TEMA (bosque / caverna / edificio, los más comunes): define cómo se interpreta todo.
1. TOPOLOGÍA aplanada: chain por N rooms (DAC; solo se conserva la regla de Diorama/pocket), todo fuera de la cadena a altura 0. Cada Diorama enfoca su pocket según el tema: bosque = claro de pasto o estanque; caverna = pozos negros/abismo o agua; edificio = landmarks o jardines interiores.
2. ALTURA: marca superficies sobre el nivel base (pilares, des-aplanadores), landmarks (trono con tarima) y puentes. Altura estándar por room; tarimas y valles son estéticos; un cambio de altura es ilusión de perspectiva y las escaleras llevan como puente a otra zona. Posible uso de Voronoi de Unexplored 2 para rutas y ubicación de des-aplanadores.
3. CONVERSIÓN: descomprimir ×4 y ×8 (hubs ×8 y luego reducen), pase isométrico x,y → x,z; habitaciones con dirección Z o X; ajustar endpoints de Diorama; cortar lo que obstruye la cámara; cámara siempre con fondo; puentes para caminos faltantes; murallas por tema (árboles, quebradas) usando las terminaciones de Diorama en todos los bordes, sin pocket o con pocket como borde blando en hubs sin bordes duros; el mapa 2 se traduce con billboards estilo Paper Mario.
4. DETALLE + PROFUNDIDAD: agua en estanques, qué terrazas elevar, qué cuencas profundizar, más altura de base. Sin props, ahí termina.

## Evaluación del revisor
Aporta: tema como dimensión del kit (evita escenas homogéneas); muros por tema con código de Diorama existente (responde a B2 del v32); capas coherentes con L0–L5; aplanar y puentes coinciden con lo medido (piso casi plano, 1–3 escalones). El kit del v35 y las plantillas por rol caben como vocabulario del mapa 2.
Riesgos:
1. ESCALA (serio): la cadena DAC ya es 4–15× demasiado ancha frente a DQ (ancho local 25–44 tiles vs 2–4, v32 B1); descomprimir ×4–×8 lo empeora. Hay que reducir la cadena a escala de mapa viejo o definir la celda DAC como tile de mapa viejo. Además, ¿×8 es área o lineal? Lo medido lineal es 1.5–2.5; ×8 de área ≈ 2.8 por eje (lectura de v28).
2. BOSQUE sin datos: el corpus medido es castillo/torre/cueva (edificio y caverna); del bosque solo hay capturas de DQ XI sin medir.
3. VORONOI de Unexplored 2 suaviza bordes de terreno, no decide ubicación; la ubicación la da la gramática de ranuras; Voronoi sirve para variación orgánica dentro de ranuras (árboles, estalagmitas). Edificios: axial y simétrico.
Menores: partir la conversión en sub-pases, cada uno con su chequeo; el pase de profundidad solo modifica Z (nunca huella ni ruta) y eleva solo lo que ve la cámara.

## Orden de prueba propuesto
Etapa 1 ya existe en el viewer. Prueba a ciegas desde la etapa 2: entrada = mapas DQ3 (cueva y torre/castillo) + un bosque dibujado a mano desde capturas DQ XI; la cadena DAC entra después de resolver la escala.

## Abierto
Celda del DAC: ¿comparable a tile de mapa viejo o celda de grilla táctica? (pregunta al usuario). Cámara: Cam 6 (Cam 8 postergada).
