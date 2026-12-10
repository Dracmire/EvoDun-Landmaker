<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v19.md | created_at: 2026-10-29T10:40:42.449064Z -->

# Cristalizador HD-2D — pasada v19: cadena completa (mock W) + revisión ácida

Pedido (07:22): "mucho mejor, podemos dejarlo por ahora; necesita control estricto de los vecinos o pierde framing; necesita una cámara con un Y más cerca de 90; dame tu evaluación (compara, evalúa, acid review); haz un mock-up de una cadena completa".

Throwaway: nada entra al repo. Datos = pipeline real del viewer (EvoDun-Landmaker main 88a621d) ejecutado headless en Node, escena Balanced (terrazas 3, roomsMinCore 100, rRadius 5, minPlateau 120), estaca [200,62], sub-objetivo [122,201], fin [47,75]. K1 = con sub-objetivo (30 salas de cadena, ruta de 781 tiles); K0 = sin (ruta de 495 tiles). Plan de Dioramas = corredor D32 (`dioChain:'corr'`).

## Supuesto sobre "Y más cerca de 90"
Lo interpreto como el pitch (elevación) de la cámara: el mock sube de 30 a 52 por defecto y deja hojas comparativas a 30/45/60/75. Si te referías al yaw (rotación Y de Unity), el mock ya rota en pasos de 90° por tramo; dímelo y lo cambio.

## Imágenes (las tiene el usuario en el chat)
- W1_cadena_completa_vista_general.png (pitch 62, toda la cadena, masa/veladura fuera de la cadena)
- W2_storyboard_mapa_viejo_con_planos.png (mapa viejo con la ruta, 24 planos y los cortes de cámara)
- W3_planos_00-11.png, W4_planos_12-23.png (hojas de contacto de los 24 planos, pitch 52, cámara girada para que el flujo vaya al fondo)
- W5/W6: mismo plano a pitch 30/45/60/75 (plano 05 = clúster de Ascensión; plano 14 = Quebrada 64 → Ascensión 57)
- W7 (plano 04, Arena 53 + puente), W8 (plano 12, Quebrada 64), W9 (plano 23, Cima 7 con la meta)

## Cómo está hecho (traducción estricta, sin reglas nuevas respecto a V)
- Terreno = tiles de salas de la cadena + roles del Diorama (huella, bolsillo, aterrizaje, puente). Todo lo demás = masa de muro (back/side/front por columna, como en las secciones Z/X).
- Cara de borde bloqueante (`roomKind` 1, sin gate) → muro fino; gate → boca con faroles y estandarte; la ruta real → camino.
- Cámara por tramo: la ruta se parte en 24 planos; cada plano gira el mapa en pasos de 90° para que el flujo vaya al fondo y se usa el volcado del plan con el yaw correspondiente (yaw por k: 0→0, 1→270, 2→180, 3→90), porque el bolsillo del Diorama depende de la cámara.

## VERIFICADO (con datos reales, Balanced K1 salvo que se diga)
1. **La traducción estricta escala del hub a la cadena entera.** Los 781 tiles de la ruta son terreno bajo la regla. De 46 cruces de borde de sala en la ruta, 45 respetan la regla de caras; el único que no es el puente de la Arena 53 (sala 53 → 49, no cadena): `roomKind` lo marca bloqueante y el planificador lo superpone. Hay que eximir explícitamente aterrizajes y puentes de la regla de muros (ya hecho en el mock). Pasos de altura en la ruta: máximo 1,56; solo 6 pasos > 0,5.
2. **Cámara fija: el flujo casi nunca va al fondo.** K1: 22 % de la ruta (169/781 tiles) va hacia el fondo, 52 % de lado, 26 % hacia la cámara. K0: 24 % / 48 % / 27 %.
3. **Cámara por sección: 14 cortes en 781 tiles** (12 de 90° y 2 de 180°; uno cada ~52 tiles; 15 tramos). Corrección: avisé "13 cortes, 4 de 180°" y estaba mal contado.
4. **Siete salas de la cadena se recorren con 2 o más rotaciones distintas** (61, 20, 27, 22, 36, 60, 64); tres son Dioramas (20, 22, 64). El plan del bolsillo depende del yaw (cambian 553, 1014 y 556 tiles de altura entre yaw 0 y 90, 180, 270; `role`, `roomKind` y `room` no cambian), así que un plan por sala solo puede servir a una de esas cámaras.
5. **Sala ≠ escena.** La ruta tiene 47 visitas a sala; 14 duran ≤ 5 tiles (mediana 14). Seis salas pasan de 1000 tiles (6, 7, 23, 59, 64, 82; la mayor, 5941) y contienen el 18 % de la ruta. Resultado visible: los planos 00 y 23 son praderas casi vacías.
6. **El enmarcado depende de lo que el mapa viejo no describe.** De 5748 caras de borde de salas de cadena: 40 % dan a masa no-cadena, 22 % a mar/vacío, 25 % a pared contra otra sala de cadena, 8 % son gates, 4 % abiertas. Solo el 8 % son puertas.
7. **Geometría de la masa frente al pitch (fórmula, no medida):** una masa de altura H oculta H/tan(pitch) tiles detrás. Con H = 3,8 (la del mock): 6,6 tiles a pitch 30, 3,8 a 45, 3,0 a 52, 2,2 a 60, 1,0 a 75. En W5 (60 y 75) se ve otra sala detrás de la masa: es el "pierde framing" del usuario.
8. **Variedad de Dioramas en K1:** 6 planificados (Arena 53 y 22; Quebrada 66, 20 y 64; Cima 7); 3 de los 9 Dioramas de la cadena no se pueden planificar y quedan como Ascensión (74: sin desplazamiento válido; 35 y 34: puertas adyacentes, separación 1 < 3). No sale Mirador ni Isla en K1. Bolsillo ≈ 3 × huella en los seis.
9. **Escalones entre tiles de cadena (7028 caras):** 54 % de 0,2 (anillos), 22 % de 1,6 (terraza), 7 % de 0,5, 3,5 % ≥ 3 (acantilados, máx. 9,5).
10. **Corrección a mi VERIFICADO #2 de v18 ("ninguna sala de la cadena tiene más de 3 vecinos por gate"):** depende del criterio. Con conteo crudo de caras gate hay 11 salas con ≥ 3 vecinos y el máximo es 4 (Arena 53 y Cake 59), pero esas cuartas conexiones son puertas de 1 cara. El resultado es igual en la vista de cadena sin plan Diorama y con él. Lo que sí se mantiene: el hub 61 tiene 3 salidas útiles (16, 11 y 8 caras).

## Revisión ácida
**Veredicto:** la dirección (traducir estrictamente el mapa viejo) está bien y ahora está probada a escala de cadena. Todavía no es HD-2D: es una maqueta 3D legible del mapa viejo. Lo que falta no es detalle visual sino tres cosas de diseño: cámara, unidad de escena y qué hay donde el mapa viejo no dice nada.
- **Sesgo de selección en V.** Los mocks V eran las mejores salas escogidas a mano (un hub y cinco Dioramas). Los 24 planos de W muestran la sala mediana: plazas grises con muros finos (Ascensión), praderas verdes (Cake) y huellas ocres con antorchas (Diorama). El nivel por plano no mejoró respecto a V; lo que se ganó es cobertura y verificabilidad.
- **"Amplificador" medio cierto.** Deriva del mapa viejo: alturas, muros, puertas, puentes, camino, tipo de Diorama. Es inventado: masas (62 % de los bordes), casas, árboles y utilería (densidad por hash). Donde el mapa viejo no tiene detalle (Cake 82, Cima 7) el traductor no tiene de dónde sacar interés.
- **Cámara.** Con pitch más alto el mapa viejo se lee mejor (los muros no tapan el suelo y se ven los vecinos), pero el fondo deja de enmarcar. Con cámara fija se conserva la gramática Z/X ya acordada (22 % Z, 52 % X, 26 % hacia la cámara); con cámara por tramo hay 14 cortes y el planificador necesitaría yaw por sala, que no puede cumplir una sala visitada con cámaras distintas.
- **Pitch.** Mi lectura (opinión, no verificada): 45–50 para Ascensión y Diorama (algo de fondo), 55–60 para Cake (se leen los anillos) y 60–65 para la vista general. Por encima de ~60 hay que subir la altura de masa (∝ tan(pitch)) o aceptar que el enmarcado lo dan bordes y niebla. Las referencias del catálogo (hd2d_reference_captures) dan 35–45 en puntos de interés y 50–60 en mapa del mundo.
- **Referencias.** Allí el suelo caminable es casi plano con 1–2 peldaños y el fondo es una fachada. Aquí 54 % de los pasos son de 0,2 y 22 % de 1,6; la relación entre esa unidad y el tamaño del sprite no está medida.

## NO VERIFICADO
- Calidad visual final: props, texturas, luces y sombras son marcadores.
- Jugabilidad en Unity: la pasabilidad se verificó por la regla de caras sobre la ruta, no jugando.
- Cuánta masa "se filtra" a cada pitch: está la fórmula y se ve en W5, pero no conté los tiles de otra sala visibles tras la masa por plano.
- Otros presets y K0 renderizado: solo Balanced K1 se renderizó; de K0 solo medí el reparto de rumbos.
- Escala de altura frente al sprite; coste de un yaw por sala en el planificador (cambio de CC, sin pedir).
- Mi interpretación de "Y más cerca de 90" como pitch.

## Decisiones que necesito del usuario
1. **Cámara:** (a) fija por mapa, aceptando 52 % de flujo lateral y 26 % hacia la cámara (barata, coherente con las referencias); o (b) por tramo (14 cortes, 2 de 180°, y yaw por sala en DAC). Mi voto, como opinión: (a) para el MVP y girar solo en Dioramas si hace falta.
2. **Pitch:** ¿uno solo (≈ 50) o por tipo de sala (Asc/Dio ≈ 45–50, Cake ≈ 55–60, vista general ≈ 62)?
3. **Unidad de sección:** ¿sección = tramo de ruta (las salas solo aportan terreno), fusionando visitas ≤ 5 tiles y partiendo salas > 1000? Es lo que hizo W.

## Reproducir (scripts en la carpeta de Drive)
`scene.js`, `dumpfull.js <K> <yaw>` (volcado completo del plan por yaw), `shots.py` (segmenta la ruta en planos), `mockW_chain.py shots|overview`, `sheets.py` (hojas y storyboard), `pitchsheet.py <plano>`, `chainstats.py`, `verify_chain.py`, `hd.py` (ahora con pitch/fov). Requiere el clone del repo en /home/claude/evodun-landmaker; salida en `out_w/`.
