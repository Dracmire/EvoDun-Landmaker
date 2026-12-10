<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v40.md | created_at: 2026-10-30T07:26:43.540414Z -->

# Design pass v40 — medidas de los 4 mapas Remix (lote 2) en tiles viejos (30-oct 04:30)

Método: cuadrícula de 16 px (1 tile SFC) sobre las imágenes, lectura a ojo, ±1 tile. Un sprite SFC mide 1 tile de alto: H_viejo = 1 tile. La relación a H del remake NO está medida para estos mapas (en el trono salió ≈ 1.5–1.7 H por tile viejo, v25–v28). Sin par de remake: no se mide conversión, solo rangos de entrada por tema y rol.

## Mapas
| Mapa | Tamaño | Medidas (tiles) |
|---|---|---|
| Aurheas Fountain | ≈ 25 × 22 | bolsa ≈ 22 de diámetro; estanque ≈ 10 × 9 con península en U de 2 de ancho; UNA entrada por el sur, camino de 5 de ancho que se angosta a 3; flores y arbustos en anillo a 1–2 del agua; árboles (~30, copa ≈ 2) en anillo a 6–8 del estanque, separados 2–3 |
| Forest | ≈ 26 × 23 | torre ≈ 5 × 9 con puerta al sur; prado central 7–9 de ancho; ~40 árboles sueltos (copa ≈ 2, separación 2–3, cobertura ≈ 25–30 % del área); parches de tierra 2–4; ruta sur → puerta ≈ 12 tiles casi recta |
| Elven Village | ≈ 37 × 47 | masas de copa densas impasables ≈ 55 % del área (a ojo); claros de 8–11 de ancho; recinto de estacas ≈ 7 × 8 con alfombra 3 × 6; estanque con arena ≈ 8 × 7 (agua ≈ 4 × 4); parche de tierra ≈ 7 × 8; líneas de acantilado separan mesetas |
| Rimuldar | ≈ 55 × 43 | isla ≈ 37 × 38 con foso de 1–2 de ancho; edificios 5–10 de lado; recinto de piedra ≈ 11 × 12; calles 3–6 de ancho; plazas empedradas 5–10; salas interiores ≈ 8–10; 2 puentes |

## Observaciones
- En el mapa viejo el bosque abierto y cerrado tienen claros de 7–11 tiles de ancho (≈ 7–11 H_viejo). Los claros y senderos de las capturas HD del bosque miden 4–6 H (v38). Son lugares distintos, sin par; si se confirmara, el bosque NO se descomprimiría (K ≤ 1 en H), a diferencia de salas interiores (K ≈ 1.5–2.5). HIPÓTESIS, sin verificar.
- La isla útil de Cam 6 (8–10 H, v38) coincide en orden de magnitud con los claros de 8–11 tiles de Elven Village; coincidencia sin probar.
- Aurheas (22 de profundidad), Forest (23) y Elven (47) superan 8–10 H: tendrían que partirse en 2–5 islas con reductor de visibilidad entre ellas.
- Enclosure: el bosque cerrado es ≈ 100 % de ruta a ≤ 6 tiles de una masa de copa o un acantilado; el bosque abierto no tiene muro, solo el anillo de árboles a 6–8 tiles.

## Rangos de entrada v0 para el kit (tiles viejos; propuesta, por verificar con más mapas)
- Pocket lago: 20–24 de diámetro; punto de interés 9–11; 1 entrada de 3–5 de ancho.
- Bosque abierto: prado 7–9; árboles copa 2, separación 2–3; landmark 5 × 9; trayecto recto 10–15.
- Bosque cerrado: claros 8–11; masas ≈ 55 %; recinto de estacas 7 × 8; separaciones por acantilado.
- Pueblo-isla: isla 35–40; calles 3–6; edificios 5–10; foso 1–2.

## NO verificado
Todo a ojo; porcentajes de cobertura estimados, no calculados por píxel; sin par de remake; sin relación tile → H del remake para estos mapas.

## Siguiente propuesto
Primera prueba a ciegas del pipeline en un mapa de bosque (Aurheas, el más chico): anotar MAPA 0 semántico, pasar por los pases de conversión con Cam 6 y el kit v0, comparar contra las capturas HD de bosque (v37, 4–6).
