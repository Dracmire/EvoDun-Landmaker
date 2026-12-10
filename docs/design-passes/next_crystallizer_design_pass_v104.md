<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v104.md | created_at: 2026-11-03T16:07:34.698250Z -->

# v104 — Orden de los próximos PR: bordes antes que S3

Origen: [U] usuario, [R] yo, [Repo] código.

## Decisión [U, 3-nov]
Pregunta del usuario: "si S3 es muy grande, entonces bordes primero suena mejor, no?". Respuesta [R]: sí. Orden: S1b (PR) → S2a (PR) → **S2 bordes** → S3 transiciones.

## VERIFICADO [Repo, origin/stage-s2a]
- `carveStairs` (`src/shape.js:560–719`, ≈ 160 líneas) es código compartido por todos los modos.
- `shape.js:585`: la profundidad de rampa se limita en el propio código a 1–4 tiles (`Math.max(1, Math.min(4, Math.round(P.rampDepth …)))`). Un `P.rampDepth` mayor de 4 puesto desde el modo 3 se recorta; ampliar el límite exige un cambio en código compartido (R7: entrada opcional, ausente = idéntico).
- `shape.js:582–583`: el comentario dice "ramp style (user's decision): short and wide. The depth into the terrace is FIXED (P.rampDepth, default 2) and does not depend on the jump". Rampas visibles a Cam 6 a terH 4 (salto 2.24 tiles) necesitarían ≥ 2.24 / 0.466 = 4.8 tiles de avance: choca con esa decisión previa del usuario y con el tope de 4.
- `stairStyle` 0 (peldaños) y `tread` ya existen como parámetros de P (`controls.js:90`): el modo 3 podría probarlos desde el ejemplo sin tocar código compartido. NO VERIFICADO cómo se ve a Cam 6 (los contrahuellas de una escalera que sube hacia la cámara también quedan de espaldas; las huellas horizontales sí se ven).

## Corrección a mi estimación
"S3 es el PR más grande" era una estimación mía sin verificar. Lo comprobado: S3 necesita una decisión de diseño del usuario antes de dimensionarse (rampas largas, que contradicen una decisión previa, frente a peldaños) y toca código compartido. Los bordes no necesitan ninguna de las dos cosas.

## Para S3 (entradas)
- Medidas del usuario: 6 escalones de 0.15–0.2 por terraza (mejor medida) o 3 de 0.3 (simple).
- Regla de visibilidad: una rampa que sube hacia la cámara se lee solo si pendiente < tan(pitch) (0.466 a Cam 6).
- Posible sonda de bajo coste antes de dimensionar: paso 0 de solo lectura que pruebe `stairStyle` 0 en `dac_stage` a terH 4 con capturas.
- Los pies del héroe usan la altura del nivel del tile, no la superficie de la rampa.

## Siguiente
Con S1b y S2a en PR (CC sigue con las verificaciones), escribir el paso 0 de S2 bordes: etapa a resolución de tile común a Box/A/B, interruptor apagado por defecto (R2), alturas declaradas en H, 5 perfiles + 2 variantes de medio cuerpo, ISLA y QUEB primero (v98–v99).
