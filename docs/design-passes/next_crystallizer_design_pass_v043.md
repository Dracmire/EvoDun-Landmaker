<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v43.md | created_at: 2026-10-30T08:32:53.538881Z -->

# v43 — Prueba a ciegas 2: Elven Village (bosque cerrado)

Script: scratchpad `rpg16/elven.py` (usa el kit de `aurheas2.py`). Láminas: `conv/sheet_elven_a.png` (claro del estanque y sendero entre copas), `conv/sheet_elven_b.png` (santuario); la primera pasada está en `conv/v1/`. Evaluación a ojo, n=1 mapa. El usuario pidió ignorar reflejos y efectos de agua, así que no se trabajaron.

## MAPA 0
Mapa de Paco "Elven Village" (37×46 tiles). Clases leídas AUTOMÁTICAMENTE por color/textura de cada tile (T copa densa, C acantilado/valla, W agua, s arena) + 3 correcciones manuales (parche de tierra inferior, rectángulo del santuario con alfombra, valla del santuario). La lectura automática es aproximada: confunde parte de los acantilados finos con tierra.

## Reglas (kit de v42, sin ajuste por imagen)
- T → masa de árboles: 1 candidato por tile, escala 1.4–1.9 con prob .75 (pasada 1) y 0.9–1.3 con prob .45 (pasada 2); suelo oscurecido.
- C → saliente de piedra 0.6 H; valla del santuario igual.
- W → estanque con gradiente; s → arena; R → alfombra roja; claros → parches + arbustos 5%.
- Fuera del mapa el bosque sigue (relleno 9 tiles). Niebla R-F5.

## Hallazgos
1. **La regla R-F2 (árbol = 1.6 → ~3.9 H, copa ~5 H) NO sirve para masas de copa.** Con un árbol por tile y esa escala la pantalla se vuelve una pared verde y el héroe desaparece (pasada 1). Para masas hay que usar unidad más chica (copa ≈ 2.5 H, escala ≈ 0.9–1.3) y menos densa (~0.45 por tile). Con eso el claro y el sendero se leen (pasada 2). El árbol suelto grande queda para árboles individuales/hito.
2. **Oclusión del héroe**: aún con la densidad corregida, árboles entre cámara y héroe lo tapan (sendero, tomas 3–4). El tutorial ya trae la solución (oclusores que se atenúan / máscara); hace falta como regla del contrato, no como detalle. NO VERIFICADO que ese método funcione en nuestro render.
3. **Densidad real de la referencia**: pasada 2 se ve como arboleda ralada, no como masa continua de las referencias HD (v37). Falta una capa de masa más baja y oscura (sotobosque denso, copas solapadas a distintas alturas) detrás de los árboles grandes. Hipótesis: la masa es 2 capas (suelo/sotobosque oscuro continuo + árboles de hito separados).
4. **Acantilados/valla**: los salientes de 0.6 H como bloques de 1 tile ancho se leen como "muretes"; el santuario sí se lee (valla + alfombra), pero la alfombra roja plana y saturada y la valla marrón uniforme son pobres frente al original. El contraste de nivel (R14) mejora cuando el borde tiene cara vertical visible.
5. **Cámara**: pitch 40/FOV 40 vuelve a ser más legible que Cam 6 en el bosque cerrado (más suelo visible por encima de las copas). Evidencia a favor de un Cam 8; la decisión queda postergada por el usuario.
6. Lectura automática del MAPA 0 por color funciona como primer paso para mapas de Paco; para el generador real esto no aplica (la planta viene del DAC/roles).

## Para el contrato de bosque (v0, a medir con más mapas)
- Dos tipos de árbol: **masa** (escala ~0.9–1.3, ~0.45/tile) y **hito** (escala 1.6).
- Capa de sotobosque oscuro continuo bajo la masa.
- Regla de oclusión del héroe (atenuar o recortar oclusores entre cámara y héroe).
- Saliente/valla con cara vertical visible y textura; alfombra/pavimentos con patrón.

## Siguiente
Pendiente confirmación. Candidatos: añadir sotobosque + oclusión al kit y repetir Elven; mapa Forest (torre); cueva y edificio.
