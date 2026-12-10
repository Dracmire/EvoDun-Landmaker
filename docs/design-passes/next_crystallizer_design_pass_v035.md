<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v35.md | created_at: 2026-10-30T06:02:30.464714Z -->

# Design pass v35 — kit + ensamblador por ranuras (diseño en papel, 30-oct 03:01)

Contexto: el usuario pide ver el diseño del kit (opción híbrida del revisor: el generador da topología y roles; cada sala se arma con kit y plantillas por rol). Cámara: Cam 6 existente (Cam 8 postergada). NADA se ejecutó; es diseño.

## Unidad
Alturas de héroe (H). Altura local estándar de elementos verticales 3–4 H (medida, v27 HSTD ≈ 8.3 celdas). Celdas del mapa viejo → celdas 2D-HD: K 1.5–2.5 según rol (medido en DQ3).

## Kit cerrado (8 familias)
1. Piso: base, camino/alfombra con borde contrastado (R14), cubeta agua −0.6, foso −1.2 (R6).
2. Niveles: peldaño, estrado 3 niveles, escalera 1–3 tramos, jardinera 0.28 (R4).
3. Recinto: muro fondo (prof. 3), laterales (2), borde sur bajo 0.9 (R2, R3, R7).
4. Decoración de muro: estandarte, ventana, mapa, antorchero (R9).
5. Altura L5: pilar, pilastra, poste estandarte, columna doble, estatua; 3–6 H (R13).
6. Umbral: puerta en muro, arco, reja con pilares y antorchas (v32 B7).
7. Props: concepto + billboard (R5).
8. Primer plano: barandas, macetas, tocones (R3).
Capa de render aparte (no pieza): luz, bruma, DoF, viñeta (v33 T7).

## Ensamblador por ranuras
Entrada: sala {huella, rol, escala de héroe, puertas, eje de ruta, conceptos}. Pasos: K por rol → cerrar recinto → piezas L5 en ranuras (flancos de eje, flancos de puerta, esquinas, cambios de nivel) → cambios de nivel en ruta/POI → props por concepto y densidad del rol → primer plano → capa de render. Nada se coloca libre: solo se llenan ranuras.

## Plantillas por rol
| Rol | Tamaño | Ranuras |
|---|---|---|
| Hub | 4–8 anchos de héroe (medido v32) | estrado al fondo, 2 pares de pilares en el eje, 2 estandartes, 3 puertas, primer plano en 2 esquinas |
| Ruta | angosta, patas rectas largas (v32 B4) | pilares cada N tramos, 1 cambio de nivel, antorchas |
| Umbral | 1 puerta, 3–4 H de ancho | reja/arco con 2 pilares, cambio de régimen de escala interior (T2 del v33) |
| Bolsillo | 3–5 H | POI al fondo en el eje, cerrado por roca |
Rangos de tamaño: medidos en DQ3. Conteos de ranuras: PROPUESTA, sin verificar.

## Prueba a ciegas (por correr, no corrida)
2–3 mapas 16-bit no vistos + 1 cadena DAC, sin ajuste manual. Criterios: reglas R1–R14 por script; métricas del paso A (v32) dentro de rangos DQ; comparación visual con la versión hecha a mano. Pasa → las reglas llevan al destino; falla → se ve qué pieza falta o si conviene plantillas autoradas.

## NO verificado / abierto
- Si 8 familias y 4 plantillas bastan para variedad.
- Cuántas plantillas por rol evitan la repetición visible.
- Entrada con roles: la prueba usa mapas DQ3 que ya la traen; el generador sigue sin producirla (paso E).
- El usuario tiene una idea propia pendiente de contar; puede cambiar entrada o ensamblador.
