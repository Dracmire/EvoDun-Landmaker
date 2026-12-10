<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v238.md | created_at: 2026-11-12T00:49:23.931501Z -->

# Design pass v238 — Revisión del Paso 2, Parte A (ablación del POI, tarima, S4b con 6 H); la Parte B no corrió (2026-11-11, 21:50)

Etiquetas: [U] usuario · [R] revisor (yo) · [Repo] código o docs en el repo (main `e882c5c`) · [CC] informe de CC.
Corrección de hora: v237 quedó rotulada ~22:15 / 22:1x; la hora real era ≈ 21:45. El texto no cambia.

## 1. Qué pasó
[U] ya había pegado a CC la versión del Paso 2 en la que el recorte lo adjuntaba [U]; CC no recibió ningún archivo, hizo la Parte A y paró en la B («no encuentro `najimi_piso2.png`»). [U] pasa ese informe: «el Paso 2 ya estaba entregado y terminado» (la A). Lo que sigue es solo la Parte B con la ruta del repo (v237). Mi reenvío del Paso 2 completo en v237 sobraba: la continuación es `claude/stage_m6_paso2b_go.md`.

## 2. Lo que dice CC [CC], contrastado por [R]
| Punto | Cifra de CC | Lo que puedo comprobar |
|---|---|---|
| A1 (9,18) / (25,18) con el POI al nivel del estrado, 6 H | 20,0 / 19,7 % (antes 42,6 / 40,5) | «Antes» coincide con el informe del Paso 1b (v234) y el trono aceptado da 21,6 / 22,6 % en mi corrida (v234): CONSISTENTE. No reproducido (el prototipo vive en el entorno de CC). |
| A1 vacío x = 5 / x = 29 | 12,3 / 5,7 % | Coincide con 12,31 / 5,69 % del 1b: CONSISTENTE. |
| A1 línea de visión en las 8 posiciones | peor 23,5 % (17,23); 0 tiles > 35 % | Todo ≤ 35 %; en el eje los valores son cercanos a los del aceptado (21,7 / 15,3 / 23,7 …). No reproducido. |
| **A1 fila «x = 5 / x = 29»** | **20,0 / 19,7 %** | **SOSPECHOSO:** idéntico a (9,18) / (25,18) al decimal; el aceptado da 100 / 72,9 % ahí. Probable copia de fila. Pedido de aclarar en la Parte B. |
| A2 elección | (i) calcomanía 4 × 3 tiles, borde `#cdbb98`, centro `#8e3a30`; (ii) cara frontal en billboard NO se ve (0,2 H × 2,67 H bajo la sombra del `landmark` y los candelabros) | NO VERIFICADO: las hojas se borraron con la copia; ni CC ni yo vimos otra cosa que su descripción. |
| A3 (a) S4b con 2 / 3,5 / 5 H de pilar | 0 tiles > 25 %, peor 16,4 % (pilar, (25,18)) | No reproducido; el aceptado da 17,1 / 18,2 % en la carpeta de (9,18) / (25,18) y CC da 10,3–10,4 / 14,9–16,4 %: orden de magnitud igual, causa de la diferencia sin aislar. |
| A3 (b) caminata de 45 fotogramas | yaw 0; alfombra ≥ 87,2 %; peor tile 23,7 % en y = 22,5; vacío 0 % (igual a las 3 alturas) | No reproducido. «Igual a las 3 alturas» es plausible (el eje queda a ±11 de los pilares) pero no probado. |

## 3. Lectura [R]
- **Ablación: hipótesis de v234 cumplida.** Con el POI al nivel del estrado, el peor tile diagonal baja de ≈ 42 a ≈ 20 % y queda a la par del aceptado (21,6 / 22,6): la causa era el escalón de terreno del POI, no los pilares (1b) ni el desfase. Esto sostiene la decisión de [U] («elevar el POI no funcionó»). La regla T4 de la PLANTILLA («el POI se eleva») pasa a «la jerarquía del POI va como prop, no como terreno»: cambio de plantilla pendiente de decisión de [U] (la PLANTILLA no se toca sin su aprobación).
- **Tarima como calcomanía: lectura matizada.** Una cinta plana comunica «parche de otro material» (alfombra / tarima por contraste y borde), no altura; la cara frontal, que daría la altura, no se pudo mostrar como billboard a esa escala. Lo que CC afirma («se lee como tarima baja») es un juicio sobre imágenes que nadie más vio. Es [U] quien decide si el parche basta frente al remake. Alternativa solo de datos, no probada: una segunda cinta oscura en la fila de tiles justo delante de la tarima (la cara frontal como calcomanía).
- **S4b y caminata con 6 H: cumplen en el prototipo** según CC (peor 16,4 % y 23,7 %). No sustituyen a una corrida mía; son lectura de CC.
- **Sigue abierto:** vacío al sur de la rejilla en x = 5 / 29 (12,3 / 5,7 %; en el aceptado 14,8 / 8,6 %: el mismo hueco, solo informativo); el `landmark` gris de `props` ocupa el tile del trono.

## 4. Plan
- Pegar `claude/stage_m6_paso2b_go.md` (continuación de la Parte B, ≤ 60 min): entrada por el repo con sha256, dos preguntas previas (la fila duplicada de A1 y las hojas de A2), el resto igual que en el Paso 2.
- Al congelar, avisar a [U]; solo entonces se comparan con las tomas del remake.

## 5. Abierto
[U]: pegar la Parte B; decidir si el parche de la tarima basta y la regla T4 de la plantilla; mergear #92 (opcional); pie del cuerpo de #92; tomas de la plaza de entrada y de la sala norte. Heredado: limpieza de atribución (v232); mergear #91; ratificar el criterio de oclusión; `CLAUDE.md` docs-only; ramas `stage-throne-volumes` y `stage-throne-dress`; Ancla v2; M2d, T02, T05/T11, T13, T14; T17; contrato de M6 (a / b / c); DAC aparcado.

► A083 · R1.3 · Paso 2 A (CC, no reproducido): con el POI al nivel del estrado el peor tile diagonal baja de 42,6 / 40,5 % a 20,0 / 19,7 % (aceptado 21,6 / 22,6): el escalón de terreno del POI era la causa; la tarima va como calcomanía (la altura no se muestra); S4b y caminata con 6 H cumplen; la Parte B no corrió porque CC no recibió el recorte
