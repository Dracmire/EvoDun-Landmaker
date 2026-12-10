<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v220.md | created_at: 2026-11-11T05:03:54.057789Z -->

# Design pass v220 — [U] cuestiona la fidelidad de la sala: «reproducir el trono de Aliahan, mapa viejo simétrico»; auditoría de MAPA 1 contra la imagen original (2026-11-11, ~02:35)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Ref] imagen de referencia · [Repo] código del repo.

## 1. Qué dijo [U] (02:00)
Que la orden es reproducir el trono de Aliahan; que el bloque verde «interrumpe el flujo» y no lo pidió; que sospecha que se adaptó una sala de DAC; que el mapa viejo es una sala cuadrada con alfombra roja y simétrica, y el héroe camina de la puerta al rey sin obstrucciones; que mi respuesta anterior fue una excusa y pregunta si hay que abrir una ventana nueva.

## 2. Auditoría (con la imagen original, no con los PNG derivados)
- NO es una sala de DAC: `refs/dq3/throne_aliahan/map1.txt` está «read BY HAND from the SFC half» del par `p_20261029_192049` (commit 2f25b9e, #87); `derive_roles.py` lo expande ×2 a PNG de roles; el ejemplo `throne_aliahan` usa el pack `throne`. Lo único heredado de otro ejemplo es la plantilla de parámetros `forest('B', …)` (tech, escaleras) y las reglas genéricas (`orient`, `planes`, `props`).
- Medido por mí en la mitad SFC del par (671 px de ancho): sala x 90–550 (eje 320); alfombra de la nave x 230–410 (centro 320,5); alfombra de la puerta (filas 310, 350–370) centro 320,0. **La puerta del original está centrada en el eje.**
- MAPA 1 la pone en las columnas viejas 8–9 (x 16–19, centro 18) y el rellano `E` en 5–10 (x 10–21, centro 16): descentrados 1 tile de visor. Causa: la rejilla es de 17 tiles viejos y cada uno se expande a 2 × 2, así que un ancho par no se centra. El README del Commit 1 lo dice («arco 1,6 de ancho, 2 en la rejilla, descentrado 0,5, MEDIDO»; línea 46) y yo lo di por bueno en v217 («comprobado en `path.png`»): validé el PNG contra su propia rejilla, no contra el original. En v219 dije que no había comprobado si el original estaba descentrado, cuando el repo ya lo traía escrito.
- La parte sur (pasillo de 6 tiles, rellano, parapeto a 0,84 H «SUPUESTO») NO está en el original: ahí el original muestra el muro de ladrillo con el arco y otras salas más allá. Se añadió en el Commit 1 para dar entrada al héroe; luego la regla FRENTE de `planes` bajó el parapeto a −0,50 H fuera de las columnas del rellano (x 10–21) y de ahí las losas distintas a izquierda y derecha (6 contra 2 tiles a 0,84 H).
- Lo que SÍ está bien: el camino caminable de la puerta al trono es continuo y sin obstáculos (rejilla de `S.block`/`path`: pasillo x 16–19 → nave → alfombra → trono); el corredor de v218 §5 sigue vacío.
- #89 ya está mergeado en `main` (`2c4eb33`; lo vi al hacer `fetch`; lo hizo [U]). Mi recomendación se apoyaba en hashes, criterio del 25 % y pruebas, que no comparan la sala con el original.

## 3. Corrección pedida (propuesta mía; reversible)
`claude/stage_m3_trono_c3_delta2_go.md` (REEMPLAZA a `stage_m3_trono_c3_delta_go.md`, que se incluye dentro): MAPA 1 v2 simétrico respecto de x = 17,0 (arco de 4 tiles en x 15–18, rellano x 10–23), prueba de simetría especular de la forma final con 2 mutaciones nombradas, parapeto como 2 paredes bajas (volúmenes) en vez de losa, los 3 puntos del delta anterior. Sobre la rama de #90.

## 4. Para mi pasada de cierre (se suma a v213 §5 … v218 §10)
- REGLA NUEVA DE REVISIÓN: contrastar cada medida con la IMAGEN ORIGINAL del par y no con los PNG derivados; mirar simetría respecto del eje en todo lo que el original sea simétrico.
- Comprobar que `throne1/2/3` regeneradas se ven simétricas desde (17, 24), (17, 27) y (17, 31).

## 5. Pendientes de [U]
Pegar el pedido a CC (o pedirme cambios); luego mergear #90; texto de `CLAUDE.md` de #89 (ya mergeado: aplicar) y de #90 / MAPA 1 v2; estandartes como tarjetas anchas (opcional); resto igual que v219 §… (Ancla v2 y las 7 sugerencias, T02, M5, M6, M2d, T05 / T11, T13).

► A061 · R1.2 · Auditoría de MAPA 1 contra la imagen original: la puerta del original está centrada (centro 320,0 px frente a 320,5 de la alfombra y 320 de la sala) y MAPA 1 la descentró 1 tile por escribirse a resolución de tile viejo; la parte sur (pasillo, rellano, parapeto de 0,84 H) es añadido, y mi revisión previa validó contra el PNG derivado y no contra el original; corrección pedida: MAPA 1 v2 simétrico con prueba de simetría especular.
