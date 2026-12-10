<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v141.md | created_at: 2026-11-06T05:53:42.803090Z -->

# v141 — Resultado del paso 0 (spike mock T, PR #65 @7685ecc) (2026-11-06)

Brújula: paso 0 cerrado, rasgos 1–5.

## Lo que vi (capturas del PR, comparadas por mí con el mock T) [R]
- **Z14, técnica Box, declarado a mano:** se lee como el mock Z. Columnas grises a los lados, bloques altos al fondo, escalera en el eje, antorchas a ambos lados y landmark al fondo. Es la primera vez que el visor se parece al mock.
- **Z14, técnica B, mismas listas:** las columnas 1×1 DESAPARECEN (el contorno curvo las suaviza) y el muro de fondo se lee como bandas de terraza. Se parece al modo 2. Con la mismas listas, la técnica cambia el resultado: **B es lo que da el «aspecto DAC»**.
- **Z14 sin nada (técnica B):** = el modo 3 de hoy, igual a DAC.
- **X44:** parcial. El muro de caverna se ve en Box, pero falta lo que hacía al mock X: el frente que cae al agua (no hay herramienta), la sala toca el borde del mapa (hubo que rodar a yaw 270) y el void se pinta como fondo plano.

## Diferencias que quedan respecto al mock [R]
1. Técnica: B borra el marco; Box lo conserva (mock T era de bloques).
2. Encuadre: el mock muestra la sala entera; Cam 6 sigue al héroe de cerca (heroFrac 0.14). v15 [U]: «la cámara se aleja en momentos clave / en el Hub».
3. Piso con 5 terrazas (real_chain5) y muchos escalones chicos; el mock usaba 3 terrazas.
4. Faltan herramientas: frente bajo / caída (rasgo 2), void como pared o caída (rasgo 3), meta elevada sin tocar lo caminable (rasgo 5: sigue como landmark).
5. Color y tema (rojo palacio): arte, fuera del cristalizador.

## Veredicto
**Rama A (composición), con condiciones.** El visor PUEDE verse como el mock T si: (a) usa Box (o una técnica de bordes rectos) en el modo 3, y (b) la composición por sala se declara. Lo hecho a mano en el spike es lo que 1A–3A deben convertir en regla.

## Decisiones para el usuario
- D1: técnica por defecto del modo 3 = Box (hoy B). Recomendado.
- D2: encuadre por sección (vista de sala entera, además del seguimiento cercano) dentro de 1A. Recomendado.
- D3: terrazas 5 vs 3 del ejemplo: dejar para S6 (calibración) o probar ya. Recomiendo dejarlo para S6.

## Cambios a la brújula (si el usuario aprueba)
- Paso 0 ✅. Nuevo paso 0.5: técnica Box en el modo 3 (cambio de la tabla de modos, barato).
- 1A = dirección por sala + yaw por sala + encuadre por sección.
- 2A añade herramientas: frente bajo / caída y void como pared o caída.
- #65 queda como referencia en borrador; no se mergea.
