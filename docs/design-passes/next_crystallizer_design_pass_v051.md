<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v51.md | created_at: 2026-10-30T17:34:21.515851Z -->

# v51 — Viabilidad: Octopath vs DQ3 HD-2D vs nuestro cristalizador

## Datos verificados (fuentes)
- DQ3 HD-2D: layout de edificios igual al original, pero escala del mapa y distancias cambiadas; lo más difícil fue la escala (muy denso = estrecho; muy grande = pierde ritmo). Primer HD-2D con mapamundi caminable. (PlayStation Blog)
- DQ3 HD-2D: sin pixel art en fondos (solo personajes y monstruos); se diferenciaron a propósito de los HD-2D anteriores, incluido Octopath II. (Siliconera)
- Octopath II: fondos casi totalmente 3D; mapas a más resolución con aspecto pixel "orgánico"; cámara fija al viajar; destinos visibles en una pantalla cuando se puede. (Unreal Engine)
- Triangle Strategy (SRPG HD-2D): en tácticos la cámara rota 360°, mapas observables desde todos lados (costó muchos recursos). (Nintendo Everything)
- HD-2D = sprites pixel + entorno 3D + luz puntual con sombras + post (tilt-shift, DOF, bloom, niebla). (Wikipedia)

## Corrección de premisa [R]
- Octopath NO es remake: no tiene mapa retro que respetar; imita la gramática retro.
- DQ3 SÍ tiene mapa fuente: conserva topología, reescala, agrega relieve. Nuestro trabajo (mapa viejo -> mapa nuevo) es el caso DQ3, no Octopath.

## Qué se puede y no se puede sacar de DQ3 [R]
- NO: el look (terreno esculpido, vegetación 3D, luz, DOF) = arte; fuera del cristalizador (geometría base + contrato de piezas; Unity después).
- SÍ: reglas estructurales: topología conservada (P1), escala reajustada (descompresión de escala), relieve en bordes como paredes de tierra hacia abajo (estanque v50; cortes del sendero en Shrine, observado en 3 capturas, NO VERIFICADO), landmark como pieza propia.
- En las capturas de Shrine no se ve nada que un heightfield con paredes no represente (NO VERIFICADO).

## Síntesis propuesta [R]
- MAPA 0 generado con gramática tipo Octopath (cámara fija, destino visible, una superficie por celda, kit).
- MAPA 1 por conversión tipo DQ3 (conservar topología, reescalar, relieve en bordes), solo geometría.

## Riesgo real de viabilidad [R]
- Las reglas salen de mapas a mano (n=1, a ojo) y no se han probado sobre un MAPA 0 generado, que es la necesidad de EvoDun (incursiones = mucho material).
- La opción (a) con semantic landmarks quedó de lado desde v41.
- Deriva: varias pasadas en vestido (arbustos, flores, sombras, niebla) = arte, no cristalizador.

## Propuesta de scope [R] (pendiente de decisión del usuario)
1. Congelar el vestido al nivel actual.
2. Cerrar bosque con una prueba: Shrine of the Plains (sendero hundido + taludes + estanque hundido).
3. Correr la misma receta sobre un MAPA 0 generado antes de cueva/edificio.
4. Hecho (MVP) = un tema que pasa en mapa viejo Y en mapa generado.
