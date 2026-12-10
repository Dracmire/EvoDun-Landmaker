<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v48.md | created_at: 2026-10-30T16:34:35.551898Z -->

# v48 — Test de mapas de altura sobre la cadena R2 (simple / idea del usuario / adhoc) + errata de unidades

Script `chain_h.py` (código en `claude/hd2d_heights_code.md`). Láminas: `conv/sheet_height3b.png` (3 filas × 4 tomas) y `conv/sheet_height3b_pocket.png` (pocket de cerca). Evaluación a ojo, n=1 cadena; métrica "caras %" = porcentaje de píxeles de la toma que son caras verticales de altura ≥ 0.15 H (cuenta escalones, acantilados y pilares juntos; es una medida burda).

## 0. ERRATA (importante)
`hd.render` mide la altura en CELDAS. Hasta v46 yo escribía alturas como si fueran H. Con 4.88 celdas por H, todo estaba 4.88× más bajo: cúpula de Aurheas 0.07 H (no 0.36), pocket de R2 0.18 H (no 0.9), agua −0.06 H. Una primera corrida de este test con las alturas mal puestas dio caras de 0–2.3 % y ninguna diferencia legible; corregida la unidad subieron a 5–8 %. Consecuencias:
- El diagnóstico de v46/v47 ("falla la altura porque no hay cara visible") estaba incompleto: la causa principal era la unidad. NO verificado cuánto del problema restante es encuadre.
- R1 (Aurheas v3) quedó con una cúpula casi plana. Hay que repetirla con altura real antes de seguir llamándola "la mejor".
- Todas las alturas de R1/R2 en `hd2d_recipes.md` quedaron marcadas como celdas.

## 1. Las tres variantes (misma topología, silueta, suelo, árboles y tomas; solo cambia la altura)
- **Simple**: pocket +1.8 H como losa, escalera de 6 peldaños de 0.3 H.
- **Usuario** (idea v36): altura estándar por cuarto + des-aplanadores: pilares de 3.5 H en las esquinas del cambio de nivel, tarima de 3 escalones bajo la estatua, cuenca del estanque profundizada en bandas.
- **Adhoc** (relajación por distancia): perfil empinado al sur, suave al norte y lados, piso del bosque +0.6 H, ondulación, cuenco hacia el estanque.

Caras visibles (llegada Cam 6 / llegada pitch 40 / hub / ruta 1): simple 5.5 / 7.9 / 0.0 / 0.0; usuario 6.2 / 7.9 / 4.4 / 0.1; adhoc 4.6 / 6.9 / 1.7 / 0.5.

## 2. Qué se ve (a ojo)
- **Simple**: la escalera se lee claramente como escalera (peldaños con cara visible). El resto del pocket queda tapado por copas; desde la llegada no se ve que sea una losa elevada.
- **Usuario**: es la que mejor transmite "hay un nivel arriba". El par de pilares enmarca el final de la escalera y la tarima da un hito claro bajo la estatua (en la toma de cerca se lee como un portal con altar). La cuenca profundizada del estanque se ve con bordes escalonados azules: da sensación de profundidad. Fallas: los pilares con la cara marrón parecen barriles de madera, no roca; el pilar del hub (25, 47.2) quedó pegado a la ruta y se ve como una caja grande fuera de lugar (error de colocación mío).
- **Adhoc**: es la más "natural" y la que menos se lee como nivel. El perfil suave se convierte en una rampa de bandas finas que no se distingue del suelo; el piso elevado del bosque (+0.6 H) solo produce líneas finas sueltas en el hub y la ruta (artefacto, sin ganancia visible). Los lados y el fondo del pocket, que es donde el perfil suave debía lucirse, quedan detrás de los árboles: no verificable en estas tomas.

## 3. Lectura
1. Altura suave por relajación y lectura de nivel compiten: lo que hace natural al terreno (pendiente suave) es lo que lo hace ilegible como nivel. Coincide con v28 #5 ("un nivel bajo no se lee sin borde contrastado"). La relajación sirve para silueta y bordes de transición; el cambio de nivel que importa necesita una cara dura hacia la cámara.
2. Los elementos verticales (pilares/estatua/tarima) aportan más que el perfil: son lo que "des-aplana" (v28 #3-4). Hace falta que sean de material coherente con el tema (roca/tronco/raíz, no madera), y que se coloquen por regla (flancos del eje de la escalera y esquinas del cambio de nivel), no a mano.
3. La escalera discreta se lee mejor que la rampa en bandas.
4. Cuenca profundizada con bordes escalonados da profundidad sin efectos.

## 4. Candidatos a adoptar de forma permanente (hipótesis, n=1)
- Escalera de peldaños discretos (~0.3 H) en los accesos a otro nivel. [de simple/usuario]
- Par de des-aplanadores a los flancos del umbral y en las esquinas del cambio de nivel (altura 3–4 H). [usuario, v36/v28]
- Tarima de escalones bajo el landmark. [usuario]
- Cuenca del estanque profundizada en bandas. [usuario]
- Relajación para silueta, labio y bordes suaves (todas las variantes la comparten). [adhoc/R1/R2]
- Cambio de nivel con cara dura frontal; el perfil suave solo para lados y fondo. [lectura de este test]

A no adoptar por ahora:
- Piso elevado del bosque +0.6 H (adhoc): sin ganancia y con artefactos.
- Pilares con material de madera; pilar suelto junto al camino (colocación).

## 5. Límites del test
- Solo hay un cambio de nivel principal (la llegada al pocket); las tomas de hub y ruta casi no muestran altura.
- Los costados y el fondo del pocket no se ven; no se evaluó el perfil suave donde sí lucía.
- La métrica mezcla escalones, acantilados y pilares.
- Pilares y tarima los coloqué yo por coordenadas, no por regla.
- La única referencia de HD-2D sigue siendo las capturas ya medidas; no hay captura de "llegada a un nivel elevado en bosque" comparable.

## 6. Siguiente propuesto
(a) Repetir R1 (Aurheas) con la cúpula a altura real. (b) Segunda ronda de altura: simple vs "usuario" con pilares de roca, regla de colocación y la cara dura frontal del pocket, más una toma lateral que muestre el costado. (c) Buscar una captura de referencia con un cambio de nivel en bosque.
