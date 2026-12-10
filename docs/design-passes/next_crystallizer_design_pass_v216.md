<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v216.md | created_at: 2026-11-11T03:00:46.065172Z -->

# Design pass v216 — Delta 8f0d053 del PR #89 (excepción única sobre `planes.js`) revisado: cumple; sobreviven 2 mutantes sobre el valor del pitch (2026-11-10, ~00:00)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Ref] medido por nosotros · [Repo] código del repo.

## 1. Qué entregó [CC] (informe de las 23:51; commit `8f0d053` sobre `3a5c360`, mismo PR #89, borrador)
- `src/planes.js` (excepción única de [U], 23:11): opción `avoidPath` (opt-in): una columna SIDE se omite si algún tile de rol `path` (`S.fields.path.values > 0.5`) cae en su sombra (tiles detrás en el eje de vista hasta `L = altura en tiles / tan(pitch)`, a no más de 1 tile de lado). Cuenta `skipped.path` (solo con la opción). `camPitch` 25° en una tabla aparte `E.planes.AVOID`, NO en `HYP` (porque `tools/test_planes.js` fija el contenido exacto de `HYP` y yo había pedido no cambiar expectativas; contradicción mía entre dos instrucciones, resuelta sin tocar el test).
- `src/ui.js` (3 líneas condicionadas a `planesAvoidPath`: el campo del ejemplo, la clave de caché `planeKey` y el botón Reset) y `src/modes.js` (`planesAvoidPath: true` solo en `throne_aliahan`; criterio con «estrado» = A; los 2 pilares `P` de la fila central pasan a 1 × 2: (6, 12) y (27, 12)).
- `tools/test_planes.js` (+6 comprobaciones, 19 PASS) y `tools/ui/test_throne_world_ui.js` (24 PASS), README, 8 capturas, `dist/viewer.html`.
- Hashes de [CC]: 21 estados y 10 ejemplos del modo 3 idénticos a main; no corrió `regress` ni `test_window_session_ui`, `test_modes_ui`, `test_modes_leak_ui`, `verifier`.

## 2. Lo que verifiqué yo [R] (árbol `scratchpad/pr89d` = `8f0d053`; sondas mías)
| Qué | Resultado |
|---|---|
| Alcance del diff contra `3a5c360` | 14 archivos: `planes.js` (la excepción), `ui.js`, `modes.js`, `test_planes.js`, `test_throne_world_ui.js`, README, `dist`, 7 capturas. Ningún otro archivo de PARADA. Opt-in real: sin `avoidPath` el resultado de `apply` es el de antes (la clave `skipped.path` ni existe). |
| Hashes (`m2_hashes` 21 estados; `ex_hash87.js` 28 entradas) contra main `8cac846` | 21 de 21 idénticos. Ejemplos del modo 3: idénticos (frescos y tras el trono) salvo `images` tras el trono, que es la herencia de zoom ya explicada en v215 §3.1 (T13); con el delta da el MISMO hash que con `3a5c360`, así que el delta no añade ninguna diferencia fuera del trono. |
| Build | `tools/build.py` regenera `dist/viewer.html`, `data/packs.js`, `docs/modes.md` y `docs/controls.md` byte a byte. |
| Fondo dibujado (degradado completo, ±3 / ±4, sin erosión, 16 posiciones) | ≤ 0,036 % (±3) y ≤ 0,05 % (±4): sin cambio respecto a `3a5c360`. |
| `test_planes.js` en el árbol | 19 PASS, 0 FAIL. |
| `test_throne_world_ui.js` en el árbol | 24 PASS, 0 FAIL (lo mismo que [CC]). |
| Pérdida de baldosas de alfombra (mi medida: base con volúmenes y `planes` apagados, CUALQUIER cambio de código de pick, ≥ 200 px) | Ver 3. |
| Capturas (eje a 6 tiles, pasillo, plataforma, pilar de cerca) | Las 4 columnas ya no están; la alfombra y los escalones se ven libres desde el pasillo y desde el eje; los pilares laterales siguen cortados por el borde. Los bloques blancos grandes de los lados de la plataforma siguen ahí: son del Commit 1. |
NO corrí `regress` ni las baterías completas de CC.

## 3. Resultados
### 3.1 Alfombra (baldosas > 25 % / peor %; mi medida, 1500 × 900)
| posición | todo encendido (entregado) | solo volúmenes | solo `planes` | notas |
|---|---|---|---|---|
| eje, 3 tiles (17, 18) | 0 / 11,5 | 0 / 10,8 | 0 / 11,5 | antes del delta: 31 baldosas > 25 % |
| eje, 6 tiles (17, 24) | 0 / 22,6 | 0 / 22,6 | 0 / 12,3 | la baldosa (12, 5): 29,9 → 22,6 % |
| pasillo (17, 27) | 0 / 24,6 | 0 / 24,6 | 0 / 14,5 | margen de 0,4 puntos |
| plataforma (17, 31) | 0 / 15,2 | 0 / 15,2 | 0 / 0 | |
| oeste a 4 (9, 18) | 1 / 92,3 (ver abajo) | 0 / 18,1 | 1 / 92,3 | artefacto de encuadre |
| estrado (17, 8) | 0 / 4,2 | 0 / 4,2 | 0 / 4,2 | |
| trono (17, 6,5) | 0 / 0 | 0 / 0 | 0 / 0 | |
| este a 4 (25, 18) | 0 / 20,8 | 0 / 20,2 | 0 / 20,8 | |
| pegado al muro x = 5 | 11 / 100 (9 por pilares) | 9 / 100 | 2 / 97,3 | informado, no afirmado |
| pegado al muro x = 29 | 3 / 69,4 | 3 / 69,4 | 0 / 21,9 | informado, no afirmado |
- La baldosa «92,3 %» del oeste a 4 es la (21, 23), en el borde inferior del cuadro (filas 633 a 766 de 767): con volúmenes y `planes` encendidos el zoom del visor pasa de 2,039 a 2,090 y la baldosa se desplaza fuera del cuadro; lo que ocupa su lugar son otras caras de terreno, no un oclusor. No es una violación. [CC] lo describe como «mezcla de píxeles»; mi lectura es el cambio de zoom entre configuraciones. Ambas dicen lo mismo en la práctica: esa cifra es sensible a la cámara y no se afirma.
- Mis cifras «cualquier cambio» son 1 a 3 puntos MAYORES que la tabla de [CC] (p. ej. pasillo 24,6 contra 22,6; eje a 6 22,6 contra 19,4): la tabla del README cuenta lo «perdido a causa de un volumen o columna» y solo afirma en «cualquier cambio» la baldosa (12, 5) (22,6 % en las dos medidas). Con las dos definiciones el criterio se cumple.
- Con las columnas de vuelta (mutación `noAvoidPath` de [CC]) vuelven las 37, 31, 28 baldosas > 25 %: ya medido en v215.

### 3.2 La regla de `planes` (mutantes míos sobre las líneas nuevas, `test_planes.js`)
15 mutantes (más el de línea base): 13 mueren, 2 sobreviven.
| Mutante | Resultado |
|---|---|
| `da` desde 0 en vez de 1 (cuenta la fila de la columna) | muere (2 comprobaciones) |
| lateral 0 en vez de ±1 / lateral ±2 en vez de ±1 | mueren |
| `L = h · tan` en vez de `h / tan` | muere (3) |
| umbral de `path` > 0 o > 0,9 en vez de > 0,5 | mueren |
| siempre activa (sin opt-in) | muere (la de «ausente = byte a byte») |
| quitar el gancho `noAvoidPath` | muere (la mutación nombrada) |
| no contar `skipped.path` / no inicializarlo / `continue` en vez de colocar / `da <= L − 1` | mueren |
| **pitch 45° en vez de 25°** | **sobrevive** (test_planes 19 PASS y UI del trono 24 PASS) |
| **pitch 15° en vez de 25°** | **sobrevive** (igual) |
Los dos supervivientes son EQUIVALENTES para el trono (las 4 columnas se omiten con cualquiera de los tres pitch: carpet justo detrás) pero NO en el código: el oráculo del test lee la misma constante `AVOID.camPitch`, así que prueba la fórmula, no el valor 25°; cambiar el pitch de la Cam 6 sin cambiar la constante pasaría todos los tests. Consecuencia práctica: ninguna hoy (la constante está documentada como «nominal»); un chequeo de una línea (`AVOID.camPitch` igual al pitch de la cámara 6 leído de la tabla de cámaras) lo cerraría cuando `planes.js` se pueda tocar otra vez.

### 3.3 Decisiones mías sobre lo que pide [CC]
1. `camPitch` en `E.planes.AVOID` y no en `HYP`: aprobado; se queda así (meterlo en `HYP` exige cambiar la expectativa de `test_planes` y tocar de nuevo `planes.js`, que vuelve a ser PARADA).
2. Pilares `P` de la fila central en 1 × 2: aceptado como cambio de composición mínimo (la tabla de candidatos del README la muestra: 1 × 2 baja la baldosa a 22,6 %; bajar el pilar no sirve; moverlo de celda cambiaría el suelo). Costo: dos de los seis pilares son un tile más angostos; en las capturas apenas se nota. Reversible.
3. Texto propuesto para `CLAUDE.md`: acepto el sentido (estrado = A, criterio contra la base estricta, `planesAvoidPath` como excepción única sin precedente). Pido UN retoque: en «against the STRICT base» añadir que la cifra afirmada es la de píxeles perdidos a causa de un volumen o columna, no «cualquier cambio de píxel» (sensible al zoom, como el caso 92,3 %). Lo aprueba [U] al mergear.
4. PR en borrador: mi recomendación es que se pueda mergear (decide [U]); lo pendiente de este commit no bloquea.

## 4. Pendientes de [U]
Mergear #89 (o seguir con el Commit 3); texto de `CLAUDE.md` (con mi retoque); PR #88, addendum de v213 §6, torre del soñador y clip, subida continua al estrado, Ancla v2 y las 7 sugerencias, T02, M5, M6, M2d, T05 / T11, T13.

## 5. Para mi pasada de cierre (se suma a v213 §5, v214 §4 y v215 §6)
- Pérdida de alfombra con las dos definiciones (hoy máx. 24,6 % «cualquier cambio» en el pasillo y 22,6 % la baldosa (12, 5)); los extremos x = 5 / 29.
- El valor `AVOID.camPitch` = pitch de la Cam 6 (un chequeo); `planes.js` es PARADA otra vez.
- Tope de 3 % de camino oculto: ahora 0 % de la alfombra con > 50 % tapada en las 8 posiciones (antes 9–18 %).

► A057 · R1.2 · El delta 8f0d053 del PR #89 cumple tu condición sobre la alfombra: las 4 columnas se omiten, 0 baldosas de alfombra con más de 25 % perdido en las 8 posiciones (peor 24,6 %, pasillo), hashes idénticos a main y fondo ≤ 0,05 %; 13 de mis 15 mutantes de `planes.js` mueren y los 2 que sobreviven cambian el valor del pitch (equivalentes en el trono, pero ningún test fija 25°).
