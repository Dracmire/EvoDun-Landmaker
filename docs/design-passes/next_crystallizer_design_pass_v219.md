<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v219.md | created_at: 2026-11-11T04:50:25.095382Z -->

# Design pass v219 — pregunta de [U]: «¿merge #89?» y «¿por qué hay una plataforma verde sobre la alfombra que rompe la simetría?» (2026-11-11, ~02:05)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Ref] imagen de referencia · [Repo] código del repo.

## 1. Qué preguntó [U] (01:46)
(a) «espera, merge 89 ?»; (b) en las capturas del PR #90 hay una plataforma verde «encima» de la alfombra que rompe la simetría: ¿por qué está ahí?

## 2. (b) La plataforma verde: qué es y por qué (medido en `pr90`, ejemplo `throne_aliahan`)
- NO es del Commit 3 (cintas, personas, atrezo): viene del mundo (Commits 1–2). No está «sobre» la alfombra: está delante de ella, al sur. Son los tiles BLOQUEADOS del parapeto de la entrada de MAPA 1 (letra `p`, zona WALL, sub-nivel 4 = 0,84 H; filas y 24–29, a cada lado del pasillo x 16–19). Con el héroe en la boca del pasillo (17, 24) (eje 6, pasillo, rellano) quedan entre la cámara y las últimas filas de la nave (y 22–23) y las tapan; de ahí las «rendijas» de v218 §5.
- La asimetría NO está en el mapa: `derive_roles.py` pone 0,84 H en todos los `p`. Medido: en las filas y 24–27 solo 0,84 H en x 10–15 (izquierda, 6 tiles) y x 20–21 (derecha, 2 tiles); el resto de esas filas está en −0,50 H (x 2–9 y x 22–31); filas y 28–29: 0,84 H en todo el ancho. Los tiles a −0,50 H llevan en `S.levelMeta` `{deco: true, plane: 'front'}`: los baja la regla `planes` (FRENTE): «los tiles de la banda de frente que están POR ENCIMA del suelo caminable más bajo se bajan a ese suelo − `frontDrop`», POR COLUMNA, y solo en las columnas donde la sala termina antes (la nave acaba en y = 23). En x 10–21 la sala sigue hacia el sur (el rellano `E`, y 30–31) y esos tiles no son «frente»: se quedan a 0,84 H.
- Por qué se ve asimétrico: el rellano `E` del mapa (columnas viejas 5–10 → x 10–21) no está centrado en el pasillo `GG` (columnas 8–9 → x 16–19): 3 tiles viejos a la izquierda, 1 a la derecha. La lectura a mano de MAPA 1 ya traía el pasillo descentrado 1 tile respecto de la nave (eje 18 contra 17); la regla de frente copia el ancho del rellano. No comprobé si el original de SFC tiene la puerta descentrada: es la lectura del par.
- Importancia: solo se ve desde las posiciones que miran desde el pasillo o el rellano (3 de las 8); desde la nave y el estrado no aparece. El marco del remake [Ref] no incluye esa zona.

## 3. Opciones (solo datos; decide [U])
A. Dejarlo: declarado.
B. Parapeto sur como volúmenes (recomendada si molesta): dos volúmenes bajos sobre los tiles ya bloqueados (x 2–15 y x 20–31, y 24–29), hH ≈ 0,84–1,05 H sobre el suelo: tapa el escalón −0,50/0,84 con una tapa plana y simétrica respecto del pasillo; no mueve el suelo caminable; criterio del 25 % del pasillo y del rellano a re-medir (un parapeto bajo no debería tapar nada). Efecto: `volumes` 9 → 11 (la aserción de declaración y el hash del ejemplo cambian, declarados).
C. Centrar el rellano `E` en el pasillo (cambia MAPA 1: cols 6–11; es tu lectura a mano del par: no lo recomiendo sin que lo decidas).
Ninguna arregla el descentrado de 1 tile entre la nave (eje 17) y el pasillo (eje 18).

## 4. (a) ¿Mergear #89?
Sí, lo recomiendo; no tengo reparos nuevos. #89 (`8f0d053`, 2 commits, 16 archivos) está en borrador, `mergeable: clean`, base `main`; es lo que revisé en v216 (hashes idénticos a main, alfombra con 0 baldosas > 25 % en las 8 posiciones, `planes.js` con la excepción única). Lo único pendiente es el texto de `CLAUDE.md` de #89 (el de CC con mi retoque: la cifra del 25 % es «píxeles perdidos a causa de un volumen o una columna», no «cualquier cambio de píxel»); lo aprueba [U] al mergear. La plataforma de (b) no es motivo para esperar: viene de Commits 1–2 ya aceptados y se arregla después con datos. #90 está apilado sobre #89: mergear #89 primero. NO toqué GitHub: no mergeé nada.

► A060 · R1.2 · La «plataforma verde» es el parapeto bloqueado `p` de la entrada de MAPA 1: la regla `planes` (FRENTE) lo deja a 0,84 H solo en las columnas x 10–21 (donde está el rellano, descentrado respecto del pasillo) y lo baja a −0,50 H en el resto de las filas y 24–27, y de ahí sale la asimetría que se ve desde el pasillo; no es del Commit 3 y se arregla con datos (parapeto sur como 2 volúmenes bajos).
