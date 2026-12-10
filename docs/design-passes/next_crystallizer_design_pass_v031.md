<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v31.md | created_at: 2026-10-30T03:19:13.144923Z -->

# Design pass v31 — Plan actualizado (aportes del usuario 30-oct 00:18)

## Aportes
1. Falta un paso: **comparar el mapa RPG viejo con nuestro mapa DAC** para ver qué nos faltaba (puntos ciegos).
2. Antes de validar, ampliar referentes: solo usamos DQ III. Wandering Sword y Octopath Traveler son referentes de 2D-HD; Secret of Mana (SNES → remake 3D) muestra cómo se llena el espacio de 2D a 3D; DQ XI incluye un modo 2D de 16 bits dentro del juego 3D.

## Lectura del revisor
- DQ XI 2D/3D es el mejor dataset posible: **el mismo mapa en ambas versiones**, sin rediseño por remake de por medio. Sirve para medir F por rol, des-cizallado, L5 y re-población sin el ruido de "los devs cambiaron la sala".
- Secret of Mana SNES vs remake 3D: par de remake, como DQ III, pero desde un juego de acción (otra densidad de mapa).
- Octopath / Wandering Sword: no tienen original 16-bit, así que no son pares. Sirven como referencia de destino: rangos de cámara, altura estándar, densidad de L5, cierre de fondo. Se usan para el contrato, no para medir F.
- El revisor no puede ver video ni bajar imágenes de la web: necesita capturas arrastradas por el usuario.

## Plan revisado
- **Paso A — MAPA 0 viejo vs DAC (ahora, con datos que ya tenemos)**: mismas métricas del piloto (ancho local, % caminable, cierre N/S, ventanas SNES, simetría, densidad de props/conceptos, rol de sala, mezcla de tamaños de sala) sobre DQ III (castillo, cueva, torre) y la cadena DAC (K1). Salida: tabla de diferencias + lista de puntos ciegos.
- **Paso B — Corpus ampliado** (capturas del usuario):
  - DQ XI: 3–5 escenas en modo 2D y la misma en 3D (pueblo, castillo/sala del trono, mazmorra, campo).
  - Secret of Mana: 2–3 pares SNES / remake.
  - Octopath (ya hay capturas) y Wandering Sword: 3–5 escenas cada uno como destino.
- **Paso C — Contrato 2D-HD v1** con medidas de todos los pares y rangos de destino.
- **Paso D — Validación** (torre/cueva como ruta/bolsillo, prueba a ciegas, reglas de re-población).
- **Paso E — Puente a EvoDun** (el generador emite MAPA 0 con roles y conceptos).
