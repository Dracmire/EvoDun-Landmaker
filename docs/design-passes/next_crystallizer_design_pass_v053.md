<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v53.md | created_at: 2026-10-30T19:16:18.751600Z -->

# v53 — Zooning del remake como segmentador del mapa viejo

## Idea del usuario [U]
El mapa de zona del remake (Shrine of the Plains) contiene el "zooning" (lo que nos falta). Aplicarlo como segmentador sobre el mapa viejo debería convertirlo en algo con "rooms", y las rooms podrían tener altura. DAC ya tiene su segmentación de rooms, pero no sabemos aplicarla a un mapa viejo.

## Método [R] (código en hd2d_zoning_code.md)
1. Mapa de zona del remake: k-means de color (7) sobre el área del mapa, mediana para limpiar ruido. Clases: oscuro (talud/bolsa), sendero (claro, solo componentes grandes), resto = componentes conexos grandes (valle + 3 mesetas).
2. Alineación remake -> viejo: thin-plate spline con 11 anclas: 4 esquinas, 4 esquinas de torre, puerta, marcador B, sendero sur. Las anclas no son rígidas: la puerta y B del remake no tienen la misma posición relativa que en el viejo (B está más arriba que la puerta en el remake y a la misma fila en el viejo), por eso TPS y no afín.
3. Muestreo de la clase del remake por celda del mapa viejo (8x por tile), mediana 9x9.
4. Alturas por zona (HIPÓTESIS, no verificada): meseta 0.6 H, talud/bolsa oscura 0.3 H, valle y sendero 0. Pared de tierra donde hay discontinuidad de altura (>0.10 H), sombra en el lado bajo; torre 3.5 H; base de árboles a la altura del terreno.

## Resultado
- El mapa viejo queda con 5 zonas: valle sur (donde está el sendero inferior), mesetas NO y SO, meseta N con la torre, y banda de taludes entre la meseta N y el valle (B cae dentro de esa banda).
- La puerta de la torre queda en el borde de la meseta N sobre la banda de taludes: el camino del remake baja de la torre al valle (lectura mía, a ojo).
- Discrepancia: el claro de pasto claro del viejo (alrededor de B) queda clasificado como talud oscuro; el viejo no distingue ahí un talud.
- Render con alturas por zona: ruidoso (líneas diagonales de pared por el suavizado de alturas); el relieve se ve, pero no es presentable. Falla de mi implementación (escalones del suavizado), no del zooning.

## Lecciones [R]
- Un segmentador externo da rooms a un mapa viejo si hay anclas de landmarks en ambos; sin anclas no hay alineación.
- Con n=1 mapa de remake no se puede decir cuánto generaliza.
- Falta: etiquetar rooms por separado (hoy el valle es una sola zona; los componentes del remake dentro del valle no se separan por senderos) y conectar con DAC.

## Pendiente
- Separar rooms dentro del valle usando los senderos como conectores (rooms = componentes del valle sin senderos).
- Limpiar render de paredes (usar caras por zona, no gradiente de altura suavizada).
- Receta sobre MAPA 0 generado (paso 3 del scope).
