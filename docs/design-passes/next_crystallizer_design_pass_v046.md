<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v46.md | created_at: 2026-10-30T09:08:00.448477Z -->

# v46 — Cadena de cuartos de bosque, pases 0–4 (primera prueba de punta a punta, escala de héroe)

Script: scratchpad `rpg16/chain.py`. Láminas: `conv/sheet_chain_overview.png`, `conv/sheet_chain_a.png`, `conv/sheet_chain_b.png`. Evaluación a ojo, n=1 cadena construida a mano (NO generada por el DAC ni por el generador). NO VERIFICADO contra una referencia HD de una cadena equivalente.

## Qué se hizo
- P0 tema bosque. P1 topología en grilla de tiles (1 tile = 1 H): ruta (3.6 H de ancho, con ondulación) → hub (elipse 16×13 H con estanque y arena) → ruta curva → pocket (elipse 13×11 H) unido por una rampa; todo lo demás = masa de copa a altura 0.
- P2 alturas: pocket +0.9 H con rampa lineal de 4.5 H; estanque −0.3; landmark: estatua en el pocket.
- P3 descompresión = relajación: silueta de la cadena suavizada (blur + umbral) a 4.88 celdas/H, perfil de altura relajado y cuantizado en bandas de 0.15, campo de distancia al borde del claro y del agua para labio, sotobosque oscuro en el borde y color.
- P4 detalle: parches de suelo, arbustos en claros, masa de copa (0.45/tile, escala 0.9–1.3), 3 árboles hito (1.6), sombras de copa, oclusores de primer plano. Sin efectos de agua.

## Resultado
Lo que funciona:
- La vista general lee como mapa de bosque con camino sinuoso: ruta → claro con estanque → pocket arriba. La cadena aplanada con masa de copa fuera de ella da el efecto de islas de espacio caminable separadas por follaje.
- La relajación de silueta evita bordes de tile; el estanque, los claros y el sendero tienen contorno orgánico (el estanque quedó algo poligonal por el anillo de arena, mejorable).
- Anchos medidos en H (ruta 3.6, hub ~16, pocket ~13) se sienten coherentes con los 4–6 H del bosque HD de v37.

Lo que falla / lo que no se pudo ver:
1. **Oclusión del héroe sigue sin resolverse**: en la toma del hub el héroe queda tapado por un oclusor y en la ruta por la copa. Mi colocación de oclusores en el borde de la toma es burda. Hace falta una regla real (atenuar o recortar árboles entre cámara y héroe).
2. **La elevación del pocket casi no se percibe desde las cámaras de suelo**: la rampa y la meseta de 0.9 H se ven como un suelo más claro, sin cara de acantilado visible; con la cámara desde el sur y árboles al costado no se ve el borde. Con una sola prueba no puedo decir si 0.9 H es poco o si el problema es el encuadre.
3. **Dos de las tres composiciones salen peores que Aurheas v3**: Aurheas tenía un motivo claro (estanque + península) y la cadena solo tiene corredores y claros genéricos. La falta de un landmark fuerte y de un estrato medio visible se nota más.
4. El camino de la ruta 1 se ve como una franja amarillenta (el color GR_Y del ruido); es un artefacto de parches, no una regla.
5. Sombras, árboles planos y mosaico de celdas: igual que en v44.

## Lectura
- La idea del pipeline (cadena aplanada → relajación → masa de copa alrededor) se sostiene en la vista general, que es la que importa para legibilidad de la cadena. Desde el suelo, los pases de altura y de oclusión son los que fallan.
- Siguiente en esta línea (no hecho): (a) regla de oclusión; (b) probar alturas del pocket de 1.5–2 H con cara de acantilado; (c) un landmark por cuarto; (d) construir la cadena desde roles (hub/route/threshold/pocket) del generador en vez de a mano.
