<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v42.md | created_at: 2026-10-30T08:19:35.124470Z -->

# v42 — Aurheas v2: kit de bosque aplicado (orilla suave, península, agua, parches, arbustos)

Script: scratchpad `rpg16/aurheas2.py` (importa el MAPA 0 de `aurheas.py`). Láminas: `conv/sheet_aurheas2_penin.png`, `conv/sheet_aurheas2_other.png`. Evaluación a ojo, n=1 mapa, NO VERIFICADO contra un Aurheas HD real.

## Cambios respecto de v41 (todas son piezas del kit, aplicadas como regla, no por imagen)
- R-F1b Orilla suave: sin borde de roca. Celdas de tierra a ≤1.5 celdas del agua → color "labio" (tierra clara) y a ≤2.6 mezcla; escalón de 0.3 con cara de tierra.
- R-F1c Estanque redondeado: máscara del agua suavizada (gaussiana) y umbral; ya no sigue la cuadrícula del mapa viejo.
- R-F1d Península ensanchada y abombada por sombreado: ancho 6 H en la base → ~2 H en la punta, tope redondeado; cresta clara y flancos oscuros (sin geometría de domo).
- R-W1 Agua: gradiente poco profundo→profundo por distancia a la orilla, banda especular hacia la orilla lejana, destellos esporádicos, ruido de baja frecuencia.
- R-G1 Parches de suelo: dos ruidos de baja frecuencia (claro/oscuro/amarillento) + flores ocasionales (celdas amarillas/rosas).
- R-U1 Estrato medio: arbustos (3 por árbol + 70 sueltos), fuera del agua, del camino y de la cresta de la península.
- R-F3b Fondo denso: 260 árboles aleatorios fuera del mapa, escala 1.2–2.0 (antes rejilla con jitter).
- Resolución: 4.88 celdas por H (antes 2.44). El mosaico de celdas bajó mucho.

## Resultado
Mejoró claramente contra v1 y contra la captura DQ3:
- El estanque y la península se leen como estanque y península (forma redondeada, orilla suave, profundidad de color).
- Con pitch 40 / FOV 40 la composición se parece mucho más a la captura DQ3 (orilla lejana a ~35%, estanque ocupando el ancho) que con Cam 6. Refuerza v34: Cam 6 comprime la profundidad de estanques. Cam 8 sigue postergada por decisión del usuario.
- Los parches y arbustos rompen el vacío de v1.

Sigue fallando frente a DQ3 / refs HD:
1. Sin volumen de la península (el domo es solo sombreado; DQ3 sobresale como cúpula).
2. El labio de tierra es una banda de ancho constante: se lee como camino alrededor del estanque. En DQ3 es irregular y a veces es pasto que cuelga sobre el agua.
3. Agua sin reflejos del cielo ni ondas finas; el brillo especular es una mancha suave.
4. Árboles cartoon planos, sin luz/sombra de copa ni rayos; el fondo sigue más claro y ralo que la masa HD.
5. Sin oclusores de primer plano, sin helechos/flores como billboards, el suelo aún muestra el mosaico de celdas de lejos.
6. Cam 6 (arriba) deja el estanque muy deformado en profundidad para este tipo de escena.

## Lectura para el contrato / siguientes pasos
- Piezas del kit "bosque" que sí aportan (mantener): orilla suave, agua con gradiente, parches de suelo, arbustos, fondo denso.
- Piezas que faltan: volumen de terreno (domo con altura real, ≈0.3–0.5 H), labio irregular, reflejo/ondas en agua, luz de copa, oclusores.
- Decisión pendiente (usuario): si el bosque debe mirarse con una cámara de más pitch que Cam 6 (pitch 40/FOV 40 = candidata Cam 8). Esta lámina es evidencia a favor, no una decisión.
