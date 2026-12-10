<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v49.md | created_at: 2026-10-30T16:55:03.273118Z -->

# v49 — Correcciones del usuario sobre la altura, Aurheas con altura real, y Forest en 3 pasos

Código: `claude/hd2d_forest_code.md`. Láminas: `conv/sheet_aurheas4_dome.png`, `conv/sheet_forest_3steps.png`, `conv/sheet_forest_render.png`. Evaluación a ojo, n=1 por mapa.

## 1. Correcciones del usuario (reglas nuevas, [U])
1. **Un elemento vertical (des-aplanador) no puede interrumpir la visual del landmark.** Su huella vertical, como su sombra, no puede ocultar nada. La solución es espacio: expandir lo necesario para acomodar el des-aplanador y su sombra. Pilares a los flancos del umbral, pegados al landmark, quedan descartados (v48).
2. **Expandir**: pasillo ×1.5 y hub ×2–2.2 (a probar sobre la cadena R2; NO hecho todavía).
3. **Los escalones grandes no se ven naturales**: el pasto no se deforma así. Si hay un cambio de nivel hace falta una textura de transición (como el labio del mini estanque).
4. **Pregunta del usuario: ¿el mapa original contiene todo eso o es sobreconstrucción?** Respuesta (verificada mirando los mapas): no lo contiene.
   - Aurheas: suelo plano, agua con borde de roca, un camino. Cero altura.
   - Forest: plano; solo la torre tiene volumen; tierra y sombras de arboleda a nivel del suelo.
   - Elven Village: acantilados/salientes y un santuario vallado; sin pocket elevado ni escaleras.
   - La cadena R2 no viene de un mapa viejo (la armé yo) y la escalera con pilares y tarima fue mi construcción. Es sobreconstrucción respecto de los mapas viejos.

## 2. Aurheas con altura real (cúpula en H, suave, sin bandas)
Cambios: cúpula en celdas (DOME_H × 4.88), sin cuantizar; el motor ya no dibuja contorno en los escalones menores que `minface`; el héroe se apoya en la altura del terreno; agua −0.10 H.
Resultado (a ojo): con 0.35 H la cúpula casi no se distingue; con 0.7–1.1 H se lee como montículo, sobre todo porque el héroe sube con él. La captura de DQ3 sigue siendo más "abombada" (sombra lateral oscura, borde con pasto que cuelga) que mi versión; mi sombreado lateral es débil. NO verificado qué altura iguala a DQ3.

## 3. Forest (torre) en 3 pasos
Pasos mostrados: (1) mapa viejo → (2) mapa nuevo con bordes en planta (silueta de tierra relajada, huella de la torre, puerta + umbral, copa de cada árbol) → (3) mapa de alturas.
MAPA 0 leído de la imagen: 47 árboles (blobs oliva → centroides), sombras de arboleda (verde oscuro), tierra (marrón); torre y puerta anotadas a mano.
Reglas aplicadas: árbol viejo → árbol hito escala 1.2; silueta de tierra relajada (blur + umbral) con labio de transición; torre = landmark extruido 3.5 H; hueco de puerta + umbral de 0.15 H; lecho de tierra −0.1 H; resto plano; masa de árboles fuera del mapa.
Mapa de alturas resultante: plano salvo la torre, el umbral y dos lechos de tierra. Es lo correcto según el mapa viejo (no hay más relieve que justificar).

Fallas:
- **La torre extruida como bloque lisa es mala**: un muro de 3.5 H sin ventanas, techo ni puerta visible domina la toma como un acantilado liso. El remake crea un modelo nuevo para los landmarks; un bloque no sirve. Hace falta una pieza de arte/billboard para landmarks y la altura de la torre debe leerse por su modelo, no por Y.
- **La puerta no se distingue** (solo se ve el umbral de piedra).
- **El héroe quedó tapado** por los árboles de primer plano en las tomas de la torre (otra vez la oclusión; los oclusores los pongo a ojo).
- Los círculos de copa en el plano se solapan mucho (radio 1.8 H); probablemente demasiado grandes para escala 1.2.
- Árboles, tierra con labio y sombras de arboleda se ven bien.

## 4. Elementos candidatos a regla (hipótesis, n=1–3)
- Relieve solo donde el mapa viejo lo justifica (landmarks, cornisas, lechos); el resto, plano. [Forest/Aurheas]
- Cambios de nivel con transición (labio/textura) y sin escalones grandes en pasto. [usuario]
- Des-aplanadores con espacio propio, sin tapar el eje de visión del landmark. [usuario]
- Landmarks como modelo, no como bloque extruido. [Forest]

## 5. Pendiente
- Probar el pasillo ×1.5 y el hub ×2–2.2 con la cadena R2.
- Una pieza de landmark para la torre (modelo con puerta, ventanas y techo) y repetir Forest.
- Regla de oclusión del héroe.
