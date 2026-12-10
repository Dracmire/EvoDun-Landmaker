<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v54.md | created_at: 2026-10-30T19:31:59.940782Z -->

# v54 — Primera prueba de la receta sobre un MAPA 0 GENERADO (DAC del repo)

Paso 3 del scope aprobado (v51). Código: `claude/hd2d_gen_code.md`. Láminas: `sheet_gen_3steps.png`, `sheet_gen_a.png`, `sheet_gen_b.png`, `gen_chain_overview.png`.

## Fuente [Repo]
Mapa real `skeleton_heightmap_256.png`, DAC "balanced" (terrazas 3, minCore 100, rRadius 5, minPlateau 120), stake (200,62), fin (47,75). `E.roomChain` + `T.chainTypes` ejecutados en node, sin tocar el repo. Cadena de 21 cuartos. Tipos (roomtypes.js): CAKE = 1, DIORAMA = 2, ASCENSION = 3. Exportado: roomMap, terrazas, niveles, orden de la cadena.

## Ventana
Cuartos 10–15 de la cadena (66, 65, 61, 47, 35, 32), recorte x 84–168, y 78–140, reducida ×3 (1 H = 3 tiles DAC; B1: la cadena DAC es 4–15× más ancha que un mapa 2D-HD) -> 28×20 tiles; cuartos de ~8–13 H, dentro del rango medido de claros (7–11 tiles).

## Receta aplicada
1. Zonas = cuartos del DAC (silueta relajada: blur + umbral por cuarto).
2. Separadores = franja de bosque entre cuartos vecinos, salvo en las compuertas (inspirado en la banda oscura del zooning del remake). [R]
3. Altura por cuarto según su rol [R, hipótesis]: Diorama 0, Cake 0.4 H, Ascension 0.8 H; fuera de la cadena = altura del cuarto más cercano; rampa por compuerta; pared de tierra + sombra en el lado bajo.
4. Masa de copa fuera de la cadena (0.45/tile, 0.9–1.3), árboles hito en bordes, arbustos.

## Hallazgos
- **Las terrazas del DAC no aportan altura a la ventana:** 2277 de 2672 tiles de los 6 cuartos están en la terraza 1 y 395 en la 2; las medias por cuarto difieren ≤ 0.23 H aun con 1 H por terraza. La altura del DAC vive en sus reglas de enmarcado (Cake/Ascension/Diorama), que están aparcadas. Por eso la altura por cuarto sale de una regla de rol, no de los datos. [medido]
- **Los cuartos del DAC son contiguos:** sin separador, la ventana se lee como un solo claro grande (primer render, sin separadores). El mapa viejo y el remake separan sus zonas con banda de taludes/bosque y senderos; el DAC no lo trae. Los separadores son necesarios y es la parte que sale del zooning.
- Con separadores, el plano muestra cuartos distinguibles; en 2 de 4 tomas (cuarto 66 y 47) se leen paredes de nivel; en las otras dos casi no se ve diferencia.
- **Falla:** el mapa de alturas queda en bloques grandes (el bosque toma la altura del cuarto más cercano) y las compuertas son círculos suaves; las paredes solo se ven en algunos tramos; el héroe sale cortado en la toma de abajo; las rampas no se ven como ruta. La prueba demuestra el cableado (exportar -> ventana -> escala -> receta), no que la receta funcione sobre mapa generado. [evaluación a ojo, n=1 ventana]

## Para decidir [U]
- Qué altura por rol (Diorama 0 / Cake 0.4 / Ascension 0.8 H es mío, sin respaldo en el DAC ni en un mapa de referencia).
- Si la franja separadora es la forma correcta o hay que usar las terminaciones de Diorama [U v53: los bordes exteriores usan terminaciones de Diorama; pendiente].
- Una ventana con mayor diferencia de altura (el DAC trae más terrazas en otros tramos de la cadena) o forzar niveles por rol.

## Pendiente
- Separar rooms dentro de un valle por senderos (zooning, v53).
- Bordes exteriores con terminaciones de Diorama [U].
- Entrada de receta (R4) en hd2d_recipes.md cuando la prueba dé algo presentable.
