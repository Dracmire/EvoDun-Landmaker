<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v217.md | created_at: 2026-11-11T03:15:34.252669Z -->

# Design pass v217 — «commit» del documento de estado hecho (A053–A057, T12–T13); pedido del Commit 3 del trono (solo datos) (2026-11-11, ~00:20)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Ref] imagen de referencia · [Repo] código del repo.

## 1. Qué pidió [U] (00:06)
«ok, commit y continua»: guardar el estado y seguir con el siguiente paso del trono.

## 2. «Commit» del documento de estado (hecho)
- Registro: filas A053–A057 (A057 arriba); Tangentes: T12 y T13; Estado vigente reescrito (entrega actual, último avance A057, última tangente T13, siguiente paso, actualizado S2 · 2026-11-11); Preguntas abiertas: #88 (mergeado, cdeb8ea), addendum del Commit 2 (sin efecto) y lecturas de Luminati (hechas, A053) marcadas como resueltas; 4 preguntas nuevas (mergear #89; texto de `CLAUDE.md` con mi retoque; `planes.js` otra vez PARADA con el chequeo opcional de `AVOID.camPitch`; T13 como PR aparte); Bitácora S2 al día (fecha, resumen, avances, deriva).
- NO tocado: el Ancla y sus 7 sugerencias; el cambio de Ancla v2 sigue solo PROPUESTO; el Mapa de ramas (R1.2 sigue activa); ninguna fila del Registro se borró.

## 3. Pedido del Commit 3 (propuesto, NO pegado): `claude/stage_m3_trono_c3_go.md`
Lo que decidí YO (no hace falta que elijas; es reversible):
1. Alcance = solo DATOS del ejemplo `throne_aliahan` (`objects`, `ribbon`, `objectsOn: true`); `src/` no se toca. Si CC encuentra que hace falta tocarlo, PARA.
2. NO `z` ni tocar `objects.js` / `frame.js`: lo decidiste en A047 («el emblema es un fondo, cualquier reemplazo vale»). El plan viejo de v206 («luego `z` y el disco») quedó superado por esa decisión; el emblema es UNA tarjeta `banner` al pie del muro norte o ninguna.
3. Cintas (calcomanías, no cuentan en el 30 %): alfombra sobre los tiles `path` (nave x 10–23, y 4–23, eje 17; pasillo x 16–19, y 24–29, eje 18: está descentrado 1 tile, comprobado en `path.png`), ribete dorado de 1 tile en los dos bordes y 2 medallones (lectura mía a ojo ≈ (17, 8,8) y (17, 17,4); CC mide). Solo caras superiores: contrahuellas y bordes de piedra del estrado quedan color de terreno, declarado.
4. Billboards de personas y atrezo (rey en el trono, canciller junto a la alfombra, 2 armaduras, 2 macetas, 4 estandartes al pie del muro); los candelabros del remake salen de la regla `props` (12 lámparas), no a mano. Colores = valor, sin texto.
5. Presupuesto ≤ 30 % ASEGURADO en las 8 posiciones con `objects` + `props` juntos (hoy solo `props`: 2,9 %).
6. Prueba de CORREDOR de visión libre: ninguna pieza de `objects` con la base sobre un tile `path` entre el héroe y el trono (salvo el rey). Venía de v213 §5 como «solo si [U] lo aprueba»; la incluyo porque es una PRUEBA y no una función, y se quita borrando un punto del prompt. Los candelabros de `props` se reportan, no se aseveran.
7. Mutaciones nombradas por aserción (telón de 6 H rompe el tope; el canciller sobre `path` rompe el corredor; un tile menos de listón rompe la cobertura), con «falla o equivalente declarado».
8. Base: si #89 ya está mergeado, desde `main`; si no, rama apilada `stage-throne-dress` sobre `stage-throne-volumes`. Recomiendo mergear #89 antes (v216 §3.3).

## 4. Qué espero y riesgos [R]
- Las personas son tarjetas `pillar` estrechas, no sprites; no son colisión (el héroe las atraviesa): bloquearlas cambiaría el suelo caminable (PARADA). Declarado en el pedido.
- Los rótulos de las lámparas de `props` («lamp 1.2 H») se ven en las capturas y no se pueden quitar sin tocar `props.js` (PARADA): se declaran.
- Las cintas multiplican el test de visibilidad (≈ ×2,2 en el Paso 0): el dibujado de ≈ 400 ms puede subir; el pedido manda PARAR si pasa de 2× el del Commit 2.
- El carril del Commit 3 no corre `regress` ni la batería larga; la pasada de cierre la hago yo.

## 5. Para mi pasada de cierre (se suma a v213 §5, v214 §4, v215 §6 y v216 §5)
- Presupuesto de billboards por posición con mi propia medida (todo encendido, solo `objects`, solo `props`) y definición «cualquier cambio de píxel» frente a la de CC.
- Corredor: base de cada pieza contra la máscara `path` por posición; las posiciones del pasillo y del rellano.
- Cobertura de las cintas contra `path.png` (tiles de listón fuera de `path`, tiles de `path` visibles sin listón).
- Mutación sobre las pruebas nuevas (las 3 nombradas más las mías: quitar el rey, mover una armadura sobre la alfombra, subir un estandarte a 6 H).
- Hashes: otros ejemplos idénticos; `images` tras el trono como antes (T13).

## 6. Pendientes de [U]
Pegar el pedido del Commit 3 a CC (o esperar a mergear #89); mergear #89; texto de `CLAUDE.md` (con mi retoque); addendum de v213 §6 (ya sin efecto); torre del soñador y clip; subida continua al estrado; Ancla v2 y las 7 sugerencias; T02; M5; M6; M2d; T05 / T11; T13 (PR aparte).

► A058 · R1.2 · El Commit 3 del trono queda pedido como DATOS del ejemplo (cintas de alfombra, ribete y 2 medallones sobre la máscara `path`; rey, canciller, 2 armaduras, 2 macetas y 4 estandartes dentro del 30 % junto con `props`; emblema como una tarjeta o ninguno; prueba de corredor libre sobre la alfombra), sin `z` (A047) y sin tocar `src/`.
