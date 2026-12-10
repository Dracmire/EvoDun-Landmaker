<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v44.md | created_at: 2026-10-30T08:38:03.479699Z -->

# v44 — Aurheas v3: cierre de la prueba (sin reflejos ni efectos de agua)

Script: scratchpad `rpg16/aurheas2.py` (la versión v2 queda en `aurheas2_v2.py`). Láminas: `conv/sheet_aurheas3_penin.png`, `conv/sheet_aurheas3_other.png`. Evaluación a ojo, n=1 mapa, NO VERIFICADO contra un Aurheas HD real. Por decisión del usuario se quitó el brillo especular y los destellos del agua; queda solo el gradiente de profundidad.

## Cambios sobre v42
- Labio irregular: ancho variable por ruido, y donde el ruido es alto el pasto cuelga sobre el agua (labio casi ausente).
- Península con volumen: 3 bandas de altura (0 / 0.12 / 0.24 / 0.36 H), forma de cúpula en escalones.
- Sombras de árbol en el suelo (elipse oscura, unión de máscaras ×0.78, sin acumular).
- Fondo más denso: 520 árboles de fondo (antes 260).
- Oclusores de primer plano: 2 árboles grandes en los bordes inferiores de cada toma (regla de encuadre).

## Resultado
- Se lee como bosque con estanque y península; labio y cúpula ya no parecen camino ni losa. La toma con pitch 40 / FOV 40 es la más cercana a la captura DQ3.
- Los oclusores y el fondo denso dan el marco que faltaba; las sombras de copa asientan los árboles.
- Aún lejos de HD-2D: la cúpula es escalonada (bandas), los árboles son siluetas planas sin luz propia, el suelo conserva un mosaico leve de celdas, y hay una línea fina de arista de banda visible en una toma.
- Una advertencia de método: la sombra multiplicativa por árbol, con fondo denso, oscurecía el suelo casi a negro; hay que unir máscaras (corregido).

## Lo que cuenta para el contrato de bosque
Piezas que sí aportan (mantener): orilla suave con labio irregular, agua con gradiente, parches de suelo, arbustos, fondo denso, sombras de copa, oclusores de primer plano. Pendientes: luz propia de copas, cúpula suave (no escalonada), suelo sin mosaico, regla de oclusión del héroe (ver v43).
