<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v234.md | created_at: 2026-11-11T19:36:19.964544Z -->

# Design pass v234 — Revisión del Paso 1b de M6 (luz, cerramiento, pilares) (2026-11-11, ~17:10)

Etiquetas: [U] usuario · [R] revisor (yo) · [Repo] código o docs en el repo (main `e882c5c`) · [CC] informe de CC.

## 1. Qué entregó CC [CC]
Paso 1b en la misma copia desechable, mismo protocolo de ciego; nada en el repo, sin commit ni PR, sin pie de atribución; ~35 min; 0 PARADAS. Resultados:
1. **Luz.** Con otra fórmula (franja de 1,1 tiles a cada lado de la base, sin lo que esté a ≤ 1 tile de un muro; suelo 59,9): izquierda 57,6–59,0, derecha 42,6–47,7. Sombra a la derecha (+x) en los 4 pilares. Cinta opaca `#2e5a47`, sin alfa, desplazada (+2,3; −1,2) tiles de visor, radio 1,6.
2. **Pilares cortados.** Plantilla del pilar oeste (29 × 53 px): los dos `Q` salen en x = 2,97 y 13,99 con 14 px visibles; se infiere que la sala sigue 1 fila vieja al norte. Rejilla 34 × 26, la misma del aceptado; alfombra en y 4–23, igual.
3. **Cerramiento.** Barrido de H en {3,47; 4; 5; 6; 8; 10}: la menor con vacío 0 % en las 8 posiciones es **6 H** (congelada antes de mirar el 8 H del aceptado). En x = 5 / x = 29 el vacío no llega a 0 (12,31 / 5,69 %): está al sur de la rejilla.
4. **Pilares.** (a) Están más LEJOS del eje: ±11 de visor (centros 6 y 28) contra ±10 del aceptado (7 y 27); el «más hacia el eje» de la PARADA 3 del Paso 1 era un error. (b) El peor tile en (9,18) y (25,18) es de rol `path`: (18,4) con 42,6 % y (15,4) con 40,5 %, medido con la `__los` de `test_throne_world_ui.js`. Causa atribuida: la elevación del POI (regla D, el trono un subnivel sobre el estrado). (c) Con los pilares en ±5 sale idéntico: los pilares no causan el peor tile.

## 2. Qué verifiqué [R] (≈ 15 min; contra el README del trono y mi corrida del trono aceptado, sin ejecutar nada de CC)
VERIFICADO:
- **Luz: coincidencia de dos mediciones independientes** (la mía: cajas a ojo, −15 niveles; la de CC: otra fórmula, −11 a −16). Sentido +x en los 4 pilares. La PARADA 1 del Paso 1 queda cerrada.
- **La rejilla y el encuadre de CC reproducen los del aceptado.** El vacío de CC sin volúmenes (3,47 H) en (9,18), (25,18), x = 5 y x = 29 es 2,77 / 1,90 / 19,23 / 13,83 %; mi corrida del aceptado, con volúmenes apagados, da 2,773 / 1,903 / 19,234 / 13,834 %. Idéntico al decimal. (En el estrado y el trono CC da 9,37 / 11,59 contra 15,36 / 18,12 del aceptado: lo explica la fila extra de suelo al norte que CC infiere de los `Q`.)
- **El hueco al sur en x = 5 / 29 existe en el aceptado:** con volúmenes 14,8 % / 8,6 %, «REPORTED, not asserted». CC acierta al decir que es el mismo hueco.
- **Qué afirma el aceptado.** El 35 % de línea de visión se afirma solo en el eje (5 posiciones). En (9,18) y (25,18) el aceptado REPORTA 21,6 % y 22,6 % (tiles `path`); en x = 5 / 29, 100 % / 72,9 %. CC en el eje: 22,4 / 19,0 / 23,1 / 26,8 / 15,0 / 14,1 %, todos ≤ 35 % (aceptado: 21,7 / 15,3 / 23,7 / 25,5 / 12,4 %).
- Columnas de los pilares del aceptado: 6–7 y 26–27 (README), centros ±10 de visor; el README da ±5,5 viejos MEDIDO y la rejilla ±5: CC aclaró su contradicción y la aritmética cuadra.
- Geometría del peor tile: (18,4) y (15,4) son la fila de alfombra detrás del trono, del lado opuesto al héroe. Es coherente con «el bloque elevado del trono tapa lo que tiene detrás» en diagonal.
NO VERIFICADO:
- Todas las cifras de CC (viven en su entorno), salvo las coincidencias de arriba.
- **La causa de la PARADA 3 (elevación del POI): CC no muestra una ablación** (POI al nivel del estrado). La tarea 3c solo aisló los pilares. Es una inferencia razonable, no un resultado.
- El criterio S4b de 25 % sobre la carpeta (pérdida por pilares, muros y columnas de `planes`, siete posiciones) NO se midió en el prototipo.
- La caminata de 45 fotogramas y las 3 instancias de verticalidad NO se repitieron con 6 H.
- Los `Q` quedan una fila vieja más al norte que en el aceptado (visor 2–3 contra 4–5); el README declara esas filas absolutas como SUPUESTAS, así que no es un error, solo una diferencia.

## 3. Lectura [R]
- El prototipo, contra los criterios que el trono aceptado AFIRMA: línea de visión en el eje ✓, vacío 0 % en las 8 posiciones ✓ (con 6 H), billboards ≪ 30 % ✓ (Paso 1). Contra lo que el aceptado solo REPORTA (laterales), el prototipo reproduce el mismo hueco al sur y empeora (9,18) / (25,18) por la elevación del POI, si la atribución de CC es correcta.
- **Tensión de diseño que aparece [U]:** tu principio «elevar el POI para dar jerarquía» choca con la lectura de la alfombra en vistas diagonales: el trono más alto tapa el tile de atrás. En el eje no se nota. Es una decisión de criterio, no un hueco técnico: o la elevación del POI gana y las vistas laterales se REPORTAN como ya se hace, o el POI sube menos (medio subnivel o un escalón añadido al estrado).
- Del trono aceptado, sin tabla del trono, el pipeline reproduce ahora: huella, alfombra, entrada, estrado como región, POI, los 6 pilares en su posición medida, sombra, altura de cerramiento (por búsqueda) y 3 instancias de verticalidad. Sigue sin reproducir: los peldaños de la alfombra (son del remake), medallones y personajes, y el borde fino del estrado.
- Lo que el trono ya NO puede decirnos: si las reglas generalizan. Eso es el Paso 2.

## 4. Plan
- **Paso 2 (mapa ciego de verdad, dungeon):** misma lógica, sin tocarla, sobre un mapa viejo que CC no haya visto. Antes, tarea 0 (≤ 10 min, en el trono): ablación del POI (a nivel del estrado y +medio subnivel; peor tile `path` en (9,18) / (25,18)) y el S4b de 25 % de la carpeta en siete posiciones con 6 H.
- Falta de [U]: qué mapa viejo y qué minutos del video son la torre del soñador. Candidato del repo, sin confirmar [Repo, índice]: `old/tower_scenario.png` («sala vista desde arriba con cielo de fondo») y `pairs/p_20261029_192214_tower_hall_orig_remake.png` («sala de torre con columnas», ORIGINAL | REMAKE). No he visto las imágenes (no están en el repo).
- El pedido del Paso 2 se escribe cuando [U] confirme el mapa.

## 5. Abierto
- [U]: confirmar el mapa del Paso 2; decidir (o dejar para después de la ablación) la tensión POI elevado contra lectura diagonal; limpieza de atribución (v232); mergear #91.
- Contrato de M6 (a: guion por mapa, b: guion genérico en `tools/`, c: módulo JS en el visor): el prototipo está en Python fuera del repo; falta que [U] diga si (b) cuenta para el A-OK. No urge hasta después del Paso 2.
- Heredado: ratificar el criterio de oclusión; prompt docs-only de `CLAUDE.md`; ramas `stage-throne-volumes` y `stage-throne-dress`; Ancla v2 y sus 7 sugerencias; M2d, T02, T05/T11, T13, T14; T17; DAC aparcado.

► A079 · R1.3 · Paso 1b: la luz (+x) queda medida dos veces de forma independiente, el cerramiento sale de un barrido (6 H, vacío 0 % en 8 posiciones) y los `Q` salen por plantilla; el encuadre de CC coincide con el aceptado al decimal; el peor tile diagonal (42,6 %) parece venir de elevar el POI (sin ablación aún), no de los pilares
