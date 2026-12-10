<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v310.md | created_at: 2026-11-16T06:04:13.910441Z -->

# next_crystallizer_design_pass_v310 — T42: juicio completo del cierre de DAC — [R], 2026-11-16

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Repo] código en e882c5c (solo lectura).
Protocolo seguido: hojas vistas → calificaciones firmadas (sha256 `bf1a4029229fd70a1b9812b6d25079ce6ab285572f80c568a208cb028726befa`, archivo `CALIF_T42_v310.md`) → solo entonces `dac2_medidas.txt` → comparación con `PREDICCION_T42_v309.md` (sha256 `154ce5fcb96104de00e4a06c5fdd3a98ffdabef807791c7a3f6de2a3a5b774a2`). Hojas de CC: `dac2.zip` sha256 `a27ed94225ace334655f3a17e60e4127065c5c8cbd86986531ec6a0a6b2a1c2d` (hash de cada una de las 14 hojas en `HASHES_dac2_hojas.sha256`).

## 1. Resultado en cuatro líneas
1. CIERRE PARCIAL por la regla congelada: en el estado D (todas las palancas juntas) 5 de las 6 celdas (3 J × 2 salas) quedan presentes. Falta la sala 65 J3 (parcial 3/9). La meta «composición defendible» NO se cumple.
2. Una de las 5 celdas está en el umbral (84 J3 = 6/9); si cae a 5/9 son 4 de 6 y el cierre sigue siendo parcial. Dos de las 5 (J1 en las dos salas) existen solo gracias a la cinta, que es una capa declarada, no una regla del visor. Sin la cinta la cuenta inferida es 3 de 6, que por la regla sería cierre NEGATIVO (no se renderizó esa combinación: es inferencia de A, C1 y C2 por separado).
3. Lo que sí quedó probado: J2 se mueve con una sola constante del visor (muros y columnas a 5 H) en las dos salas, sin tocar terreno ni camino; J1 se resuelve con una cinta derivada del camino.
4. Lo que no: J3 no se resuelve de forma estable entre salas con las perillas del visor. `subs` 1 lo resuelve en 65 y no en 84; `terraces` 2 lo mejora en las dos pero cambia el terreno y la orientación; juntas (D) se estorban en 65.

## 2. Tabla J × sala × estado (serie A, n/9; presente ≥ 6, parcial 3–5, ausente ≤ 2) — calificaciones firmadas
| Sala | Estado | J1 eje | J2 encuadre | J3 suelo |
|---|---|---|---|---|
| 84 | BASE (v305) | parcial 3 | parcial 5 | parcial 3 |
| 84 | A (muros 5 H) | parcial 3 | PRESENTE 8–9 | parcial 3 |
| 84 | B (cinta) | PRESENTE 8–9 (capa declarada) | parcial 5 | parcial 3 |
| 84 | C1 (terraces 2) | parcial 4 | parcial 5 | parcial 5 (borde) |
| 84 | C2 (subs 1) | parcial 3 | parcial 5 | parcial 3 |
| 84 | D (A+B+C1+C2) | PRESENTE 9 (cinta) | PRESENTE 7 | PRESENTE 6 (umbral) |
| 65 | BASE (v305) | parcial 5 (borde) | parcial 5 | ausente ≤ 1 |
| 65 | A (muros 5 H) | parcial 5 | PRESENTE 8–9 | ausente |
| 65 | B (cinta) | PRESENTE 8–9 (capa declarada) | parcial 5 | ausente |
| 65 | C1 (terraces 2) | parcial 5 | parcial 4 | parcial 3 (borde con ausente) |
| 65 | C2 (subs 1) | parcial 5 | parcial 5 | PRESENTE 6 (umbral) |
| 65 | D (A+B+C1+C2) | PRESENTE 8 (cinta) | PRESENTE 7–9 | parcial 3 |

Serie B (k6–k8, n = 3, secundaria): sala 84, presente en los tres J en la BASE y en todos los estados (sin cambio). Sala 65: BASE J1 presente, J2 parcial, J3 parcial; A sube J2 a presente; C1 y D dan presente en los tres; B y C2 quedan igual que la BASE.
Cenital (no puntúa): BASE, A, B y C2 comparten el mismo terreno (mancha ancha, camino serpenteando, sin eje); C1 y D cambian el terreno y, en 84, giran la vista 180° y mueven la meta.
Lecturas declaradas al calificar: J3 cuenta solo niveles TRANSITABLES con ≳ 10 % del suelo visible (un foso aislado en el borde no cuenta; un solo grupo de peldaños es relieve concentrado); J2 con Enmienda 3 y el mismo criterio de la BASE de v305; la BASE se verificó idéntica (hashes de máscara `0f426aec…` y `70d9b3a1…`, iguales a los del 1a).
Contaminación: leí el informe de CC y los rótulos de las hojas (vacío %, niv. vis.) antes de calificar; no los usé para decidir ningún J. Un solo juez ([R]), sin calibración ciega todavía.

## 3. Medidas de CC (`dac2_medidas.txt`)
- Terreno: A, B y C2 conservan la máscara, el camino y la meta de la BASE; A y B también los niveles. C1 y D cambian la máscara (84: 339 → 329 tiles, caja 28×21 → 28×22, yaw 270 → 180, meta (204,5; 91,5) → (193,5; 103,5); 65: 775 → 748 tiles, camino 56 → 50). C2 cambia los niveles (84: 5 → 4; 65: 8 → 7) y el escalón máximo R1 de 0,4524 a 0,6333 H.
- W (altura de muro, p95): A y D suben exactamente +2 H (84: 3,18 → 5,18; 65: 3,45 → 5,45). Referencia V2: 3,0.
- Vacío medio (serie A): 84 BASE 13,8 · A 4,6 · C1 11,2 · C2 14,3 · D 4,5; 65 BASE 9,4 · A 5,3 · C1 10,4 · C2 9,5 · D 6,1 (%).
- Niveles visibles (serie A): 84 5 → A 5, C1 5, C2 4, D 4; 65 8 → A 8, C1 9, C2 7, D 7. No discrimina J3 (84 D tiene 4 y J3 presente; 65 D tiene 7 y J3 parcial); manda la rúbrica visual.
- Oclusión del camino (>25 %): en A ninguna posición (máx 11,6 %). En D: 84 k5–k8 (43, 66, 77, 84 %) y 65 k0–k3 (92, 87, 73, 61 %), pero con 0–7 tiles comparables por posición (el camino de D no es el de la BASE): poco informativa.
- Cinta: dibujada > 50 % del camino en las 9 posiciones de 84 B y en 7 de 65 B (k7–k8: 45 % y 44 %, donde J1 ya era presente en la BASE; el resto del camino queda detrás del héroe, fuera de cuadro).
- Altura del héroe en pantalla no emparejada (0,0955 vs 0,072 de la toma), declarada; pies error 2,2e-16; dos corridas idénticas en los 12 estados.

## 4. Predicción contra resultado, cláusula por cláusula
- A1 (J2 no baja) CUMPLE. A2 (J2 sube a presente en ≥ 1 sala) CUMPLE: en las dos. A3 (J1 y J3 no cambian con A) CUMPLE. A4 (vacío baja en ≥ 80 % de las posiciones) CUMPLE: 9 de 9 en las dos salas.
- A5 (riesgo, sin puntuar: oclusión > 25 %) no se dio en A (máx 11,6 %); sí en D, con las reservas de arriba.
- B1 (J1 sube con la cinta) CUMPLE, con la cinta > 50 % en 84 (9/9) y en 65 (7/9; k7–k8 ya eran presentes). B2 (J2 y J3 no cambian con la cinta) CUMPLE.
- C1.1 (J3 sube en 65 con `terraces` 2) CUMPLE en el borde: ausente → parcial 3/9, pero con terreno distinto (C1.2, riesgo sin puntuar: R1 máx 0,4524, NO superó 0,5 H con C1; sí lo hace C2, 0,6333).
- C2 (J3 no cambia con `subs` 1) FALSA: en 65 J3 pasa de ausente a presente (umbral); en 84 no cambia. Subestimé el efecto de `subs` en 65.
- D1 (la meta no se cumple) CUMPLE. D2 (D ≤ 4 de 6 celdas presentes) FALSA: 5 de 6 (con 84 J3 en el umbral; con 5/9 habría sido 4 y la cláusula se cumpliría). D3 (ninguna celda de D por debajo de su BASE) CUMPLE.
- Recuento: 9 de 11 cláusulas puntuadas cumplidas, 2 falsadas (C2, D2). Los dos fallos van en la misma dirección: subestimé cuánto mueve J3 `subs` 1 en 65. Un caso, sin cálculo de sesgo.

## 5. Atribución (estado − BASE)
- A (muros 5 H): J2 +, en las dos salas. Es regla del visor (una constante de `planes`), terreno y camino idénticos. Baja el vacío 4–9 puntos de media. Efecto limpio.
- B (cinta): J1 +, en las dos salas. Capa declarada derivada por script del camino (no es terreno).
- C1 (`terraces` 2): J3 + en las dos (84 5/9 borde; 65 3/9 borde), J1 + un poco en 84 (3 → 4). No es de una sola variable: cambia la máscara, el camino (65) y la orientación y la meta (84).
- C2 (`subs` 1): 65 J3 ausente → presente (umbral); 84 sin cambio. En 65 desaparece el contorno diagonal fino del suelo y `planes` ya no baja ninguna baldosa del frente (97 → 0, según su propio recuento; el mecanismo se lee solo de esos recuentos, no lo verifiqué en el código). Sube el escalón máximo a 0,63 H.
- D: suma de lo anterior salvo que C1 y C2 se estorban en 65: C2 solo daba J3 presente, C1 lo devuelve a parcial 3/9 con ≥ 3 niveles. Ninguna celda de D baja respecto de BASE, pero 65 J3 está peor en D que en C2 solo.
- Cada celda de D y la palanca que la movió: 84 J1 ← B; 84 J2 ← A; 84 J3 ← C1 (umbral; la parte que aporta C2/A/B no se puede aislar); 65 J1 ← B; 65 J2 ← A; 65 J3 no alcanzada.

## 6. Evaluación contra la meta y la regla de cierre
- Meta («composición defendible»: J1, J2, J3 presentes en las dos salas): no se cumple (65 J3).
- Regla congelada: 5 de 6 → CIERRE PARCIAL. Robusto al borde de 84 J3 (4 de 6 sigue siendo parcial).
- Lectura adicional (mía, no parte de la regla): J1 solo es presente con la cinta en las dos salas; sin ella, 3 de 6 (negativo). El resultado depende de aceptar una capa declarada como parte de DAC.
- Las salas 84 y 65 quedan retiradas (quemadas para la prueba ciega). El cierre NO responde la pregunta de Generación del Ancla (mapa nuevo sin retocar).
- Hipótesis de [R] (A+B+C2 sin C1 no se renderizó): esa combinación daría 65 en 3 de 3 y 84 en 2 de 3 (84 J3 parcial); la única forma de 6 de 6 con estas perillas sería elegirlas sala por sala, que no sirve para generación ciega.

## 7. Cuentas
- Se ganó: (1) la primera palanca del visor que mueve un J por regla y no por caras de caída (muros 5 H → J2); (2) J1 resuelto con una capa derivable del camino; (3) un hallazgo sobre J3: en 65 lo rompe el contorno fino por `subs` 2, no solo la altura del terreno; (4) el protocolo (calificar firmado → medir → comparar) funcionó y se autocalibró (9 de 11).
- No se ganó: J3 estable entre salas; la meta; nada sobre mapa nuevo.
- DAC en conjunto: lo que falta ya no se explica por perillas de cámara, escala ni muros. Lo que queda se parece a la capa de planos y trucos de encuadre (T26: fondos falsos, obstrucciones parciales, isometría como encuadre, mirador), hipótesis con dos salas.

## 8. NO verificado
- A+B+C2 sin C1 y B sola con A (no renderizados). Ninguna combinación sobre salas nuevas. Que el generador entregue un camino para la cinta en un mapa nuevo. El mecanismo de `frente` 97 → 0 en el código. Calibración ciega del juez (un solo juez). Efecto del `exag` (no se usó). Serie B con n = 3.

## 9. Siguiente paso
1. «guardar» (marcas A296–A308 y T43).
2. Abrir sesión nueva (esta ya es larga); traspaso abajo.
3. Rama aparte T26 (idea de [U]): pendiente de [U] si «plano» = banda + rol + solape es útil, si el vistazo se lee por toma o se deduce, y si se crea la rama.
4. Otro referente 2D-HD: [U] lo nombra; usar J1–J3 con calibración ciega antes de calificar.
5. Pendientes arrastrados: calibración ciega del juez, T29, PRs #91/#92, `ANALISIS_pases_M6_metodologia.md`, aprobación del Ancla v1 (8 sugerencias).

## 10. Marcas
► A300 · R1 · J2 se mueve con una sola constante del visor: muros y columnas de `planes` a 5 H suben J2 de parcial 5/9 a presente (8–9/9) en las dos salas sin tocar terreno ni camino; el vacío medio baja de 13,8 a 4,6 % (84) y de 9,4 a 5,3 % (65) y la oclusión del camino queda ≤ 11,6 % — validado (calificaciones firmadas + medidas de CC; A1–A4 cumplidas)
► A301 · R1 · J1 sube a presente solo con la cinta, capa declarada derivada del camino (84 3/9 → 8–9/9; 65 5/9 → 8–9/9); ninguna regla del visor lo movió (C1 queda en parcial 4/9 y 5/9) — validado, con la reserva de que es capa declarada
► A302 · R1 · `subs` 1 cambia J3 en la sala 65 (ausente → presente en el umbral, 6/9) y no en la 84 (3/9): la predicción C2 queda falsada; baja los niveles transitables (8 → 7), sube el escalón máximo (0,45 → 0,63 H) y `planes` deja de bajar el frente (97 → 0) — validado (mecanismo solo por esos recuentos)
► A303 · R1 · `terraces` 2 no es un cambio de una variable: cambia la máscara y el camino (65) y la orientación y la meta (84: yaw 270 → 180); J3 sube a parcial en las dos (84 5/9 borde, 65 3/9 borde) — validado
► A304 · R1 · cierre de T42 por la regla congelada: PARCIAL; D tiene 5 de 6 celdas presentes (84: J1, J2, J3 en el umbral; 65: J1, J2) y 65 J3 queda parcial 3/9; con 84 J3 en 5/9 serían 4 de 6, mismo veredicto; sin la cinta la cuenta inferida es 3 de 6 (negativo) — validado (cuenta sobre calificaciones firmadas; «sin cinta» inferido, no renderizado)
► A305 · R1 · C1 y C2 se estorban en la sala 65: C2 solo da J3 presente y D lo pierde (parcial 3/9) porque C1 devuelve ≥ 3 niveles; no hay combinación probada que dé 6 de 6 y la única forma sería elegir perillas sala por sala — hipótesis (A+B+C2 sin C1 no se renderizó)
► A306 · R1 · veredicto sobre DAC: muros, subdivisiones, terrazas y una cinta declarada llevan J2 y J1 a presente, pero J3 no se estabiliza entre salas; lo que falta se parece a planos y trucos de encuadre (T26) y no a más perillas del visor — hipótesis (dos salas, un juez)
► A307 · R1 · autocalibración de [R] en T42: 9 de 11 cláusulas cumplidas; fallaron C2 y D2, las dos por subestimar el efecto de `subs` 1 en J3 de la sala 65 — validado (un solo caso, sin cálculo de sesgo)
► A308 · R1 · las salas 84 y 65 quedan retiradas de la prueba ciega y DAC queda cerrado en parcial; la Generación del Ancla (mapa nuevo sin retocar) sigue sin respuesta — validado
◇ T43 · la cinta derivada del camino es candidata a regla de generación, pero hay que saber si un mapa nuevo trae camino; revisar cuando se haga Generación ciega

## 11. Traspaso para el chat nuevo
- Registro guardado hasta A295; marcas sin guardar: A296–A308, T43. Próximos IDs: A309 / T44; próxima nota v311.
- Estado: DAC cerrado en parcial (v310). Ancla sin tocar. Ramas pendientes: T26 (planos y vistazo), referente nuevo, calibración ciega del juez.
- Archivos en el Proyecto: `claude/next_crystallizer_design_pass_v309.md`, `v310.md`, `RUBRICA_juicio_v305.md`, `CALIF_ANTES_v305.md`, `CALIF_1c_v308.md`, `CALIF_T42_v310.md`, `PREDICCION_T42_v309.md`, `stage_dac_paso2_go.md`.
