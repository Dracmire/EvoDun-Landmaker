# Stage 3 · offset común de λ y héroe centrado en la maqueta · go para CC · 2026-12-14

Autor: [R]. Origen: [U], 2026-12-14 14:15, tras mirar el viewer con #177 y #178 mergeados (`main` `9b02cb6c`):
*«no hay slider de distancia ?? solo checkbox. pero si creo que es nesesario, como estamos usando un "custom lambda" donde cada room tiene el suyo, solo nesesitas que el lambda tenga un offset comun para todos que tenga tope en 1 y piso en 0 (1 es 2 fugas ?)»*
y, sobre las salas de borde de la maqueta: *«no centra la camara en el heroe en las habitaciones bordes. pero eso es menor»*. 14:24: *«ok procede»* (a mi propuesta de las dos cosas).

Es un paso corto y cerrado: UNA propiedad nueva (el offset) y UNA bandera propia del ejemplo de la maqueta (el límite de cámara). No cambia la conversión T_λ, ni los λ por sala, ni la maqueta.

## Parte 1 · Slider «offset de λ» (común a todas las salas)

**Qué es.** `λ_efectivo = clamp(λ_sala + offset, 0, 1)`. `λ_sala` es el de siempre (declarado por el ejemplo > tabla por rol > 0.75). Con `offset` 0 todo es idéntico a hoy. λ = 1 es EXACTAMENTE Cam 6 («2 fugas»); λ = 0 es una fuga («T1»); el tope en 1 y el piso en 0 son lo que pidió [U]. Positivo acerca todas las salas a Cam 6; negativo las acerca a una fuga. Con `offset` +0.25 todas las salas ya están en 1 (0.81 + 0.25 satura); eso es lo esperado, no un error.

**No es** el slider de distancia (T161: mover el horizonte / D). T_λ mantiene el horizonte, el pivote y la escala en el pivote para todo λ (propiedades (a) y (b) de `test_lamcam.js`); este slider solo reparte cuánta convergencia vertical hay. Si [U] quiere después la distancia, es otro control y otro go.

**Dónde vive.** Todo lo posible en `src/s3/lamcam.js`: `E.s3.lamCam.lambdaEff(lam, offset)` (la saturación, una sola función con nombre) y `lambdaFor(roomId, role, byRoom, offset)` con el cuarto argumento OPCIONAL (ausente / 0 = el comportamiento de hoy, byte por byte). En `src/ui.js` el λ se calcula hoy en TRES sitios y los tres deben usar la misma cuenta (un solo ayudante en `ui.js`, no tres copias): `view()` (la línea de `v.lam`, ~789), la copia de la vista que arma el seguimiento del héroe / el pick (~883, `lam: lamOn() ? ...lambdaFor(...)`) y `maqLamInfo()` (~1031, que hoy lee `st.stage.lambdaByRoom` o `r.lam` a mano: debe mostrar el efectivo). Si encuentras otro sitio que calcule λ, usa el mismo ayudante.

**El control.** Slider `stageLamOffset` en el grupo «3 Stage», junto al checkbox `stageLam`: rango −1 … +1, paso 0.05, valor 0 por defecto, estado de UI (`st.stage.lamOffset`, no `P`: ni clave de cadena), termina con la sesión de la ventana en TODA salida (como `st.stage.lam`). Solo se puede usar con el checkbox encendido (requisito nuevo con su texto «Requires: ...»: «turn on HD-2D projection»); con el checkbox apagado queda deshabilitado, no oculto. Debe aparecer también en la maqueta (`only` del ejemplo `maqueta_5f_lectura`: agrégalo a la lista) y en `dac_stage`. Etiqueta provisional «HD-2D projection: λ offset (all rooms)». La línea de info dice, para la sala del héroe, `λ 0.79 + offset 0.10 = 0.89` (o el efectivo solo si offset 0).

**Manifiesto.** `viewer.stage.lamOffset` solo si ≠ 0, número en [−1, 1] validado en `src/fields.js`, documentado en `docs/pack-format.md`. Un pack guardado antes abre con 0.

**Pruebas (extiende `tools/test_lamcam.js` y `tools/ui/test_lamcam_ui.js`; la maqueta en `test_maqueta_lam*.js`).**
(a) `lambdaEff`: (0.79, +0.5) → 1; (0.76, −0.9) → 0; (0.80, +0.10) → 0.90; (x, 0) → x, para los λ de los tres roles y los de la maqueta; `lambdaFor` sin cuarto argumento = el de #177 en las 20 salas de la maqueta.
(b) Con offset ≥ 1 − λ de cada sala (p. ej. +1) la imagen de la maqueta en las 7 salas es PÍXEL POR PÍXEL la de Cam 6 (checkbox apagado); con offset −1 las verticales de los pilares son verticales (λ 0: la x de `p(x, y, h)` es la de `p(x, y, 0)`).
(c) Para offsets −1, −0.5, 0, +0.5, +1 el pivote cae en el centro con la escala `sc` y la fila del horizonte no se mueve (propiedades (a), (b) de `test_lamcam.js`, ahora con `lambdaEff`); el héroe sigue en el centro del panel.
(d) El pick y el seguimiento (el sitio ~883) usan el mismo λ efectivo que el dibujo: ida y vuelta `unp(p(...))` ≤ 0.01 tile y el tile bajo el héroe es el mismo con offset ±0.5.
(e) APAGADO el checkbox, el slider no cambia ni un píxel; offset 0 = tabla de hashes de canvas idéntica a `origin/main` (`m2_hashes`, `s3_hashes`), Cam 1-9 idénticas.
**Mutaciones con nombre** que deben poner rojo: sin tope en 1 (λ 1.2); sin piso en 0; offset aplicado en `view()` pero no en el sitio del pick / seguimiento; el signo invertido; la línea de info con el λ sin offset.

## Parte 2 · Héroe centrado en la maqueta (límite de cámara apagado, con un checkbox para volver)

**Qué pasa hoy.** En el ejemplo `maqueta_5f_lectura` el seguimiento del héroe pasa por `stageFocus` → `E.stage.clamp` (`src/stage.js`), que detiene la cámara en el borde de la maqueta (`sliceBox` null → la caja de toda la maqueta). En las salas de borde (medido por [R] con el viewer vigente: Y10 el héroe 266 px fuera del centro, Y11 192 px, Y16 12 px) el héroe queda descentrado. Es el límite, NO el desvío de 0.15 tiles que [U] mandó ignorar (ese sigue aceptado).

**Qué se pide.** Solo en el ejemplo de la maqueta: un checkbox «Camera limit at the maqueta edge» (`maqLamClamp`, mismo patrón que `maqLamRoom`: visible solo en ese ejemplo, oculto —no gris— en los demás, regla de `plan()` de `modes.js` ~167, requisito `maqLam`), **APAGADO por defecto** = en `stageFocus`, con `maqLamOn()` y el checkbox apagado, no se llama a `sg.clamp`: el pivote es el héroe, en el centro del panel, en cualquier sala. Encendido = lo de hoy, byte por byte. NO se toca `src/stage.js` ni `E.stage.clamp` ni `heroScreenPan`; ningún otro ejemplo cambia; estado de UI (`st.stage`), termina con la sesión; manifiesto `viewer.stage.maqClamp` solo si encendido (validado). Con el límite apagado, en las salas de borde se verá fondo vacío (color de fondo) más allá de la maqueta: es el costo y es lo que [U] debe poder ver y apagar.

**Pruebas.** (a) con el checkbox apagado, el héroe cae en el centro del panel en las 20 salas (la tolerancia del pivote de `test_lamcam_ui.js`); encendido, las 20 salas dan exactamente los píxeles de `main` `9b02cb6c`. (b) El checkbox existe solo en el ejemplo de la maqueta (los 20 ejemplos restantes del modo 3 no lo muestran ni cambian). (c) Mutación con nombre: el límite aplicado siempre (el héroe de Y10 deja de estar centrado → rojo).

## Cuadros (los produces; los juzga [U])
Para las 7 salas con toma del juez (Y10, Y11, Y16, h24, X0, X3, X5), la MISMA sala y el MISMO héroe, en una hoja por sala de cuatro paneles, todos con el límite APAGADO (héroe centrado): checkbox apagado (Cam 6) · checkbox encendido con offset 0 · offset +0.5 (tope 1 en casi todas) · offset −0.5. Más: el % de píxeles que cambia más de 24 niveles entre paneles contiguos, y el % de vacío del cuadro (color de fondo (42, 37, 63)) por sala con el límite apagado y encendido. **Referencia de [R]** (cuadros del viewer vigente con el límite desactivado desde la consola, checkbox apagado): vacío Y10 4.5 %, Y11 4.1 %, Y16 1.8 %, h24 2.3 %, X0 12.5 %, X3 10.1 %, X5 8.4 %; si tus cifras difieren, dilo. Solo imágenes nuestras, en `docs/crystallizers/03-stage/shots/lam_maqueta/offset/`; ninguna toma del juez en el repo (si [U] la quiere al lado, solo a `tools/ui/out/`).

## Condiciones duras
- **Viewer general intocable** ([U], 2026-12-14 00:06): lo propio del modo 3 detrás de `stageOn()` / la bandera del ejemplo, con la tabla de hashes idéntica; ninguna línea nueva en `src/render.js`. El PR trae la tabla «qué cambió en código compartido» (`ui.js`, `controls.js`, `modes.js`, `fields.js`, `docs/pack-format.md` y los generados) línea por línea con su justificación. Si algo más exigiera tocar código compartido, PARA y dímelo.
- **Stage 3 usa solo DAC3 (`src/s3/`)**; sin llamar a `E.shape`, `E.rooms`, `E.roomTypes`, `E.pocket`. La maqueta y el vessel NO cambian (`data/proto_maqueta_5f*.json`, el npz, `src/s5/maqueta*.js`, `capas_pack/`, `profundidad_pack/`, `pintura_pack/`: hashes iguales a `main`). Stage 5 no se toca.
- **Sin efectos ni nada añadido a la escena. No cambies alturas, pilares ni muros de la maqueta**: eso ([U] tiene que autorizarlo) NO es este go.
- Cam 1-9 y la tabla de hashes de canvas idénticas con los valores por defecto (`test_cams.js`, `regress_cams.js`, `regress_cams67.js`, `m2_hashes`, `s3_hashes`).
- Rama desde `main` `9b02cb6c`, commits como Dracmire sin firmas de Claude, **PR abierto y sin merge** (solo [U] mergea; verifica con `git ls-remote`). Si una prueba falla dos veces tras un arreglo, PARA y di si el fallo está en el código o en la prueba; no cambies expectativas ni umbrales (anuncia las que cambien a propósito: `test_modes.js` por los controles nuevos, `docs/controls.md`, `docs/modes.md`, `docs/pack-format.md`).
- Compuertas: `regress --sample 1/4` en segundo plano (toca `ui.js`, `modes.js`, `controls.js`, `fields.js`), `test_cams`, `test_modes`, `test_controls`, `test_fields`, `test_stage_cam`, `test_lamcam`, `test_lamcam_ui`, `test_maqueta_lam`, `test_maqueta_lam_ui`, y la tabla de hashes. Segundos por comando y qué no corrió. El `verifier` no va por PR.

## Reporta, en este orden
(1) La tabla «qué cambió en código compartido». (2) Las hojas y las diferencias, y el vacío por sala con el límite apagado / encendido. (3) Compuertas, hashes antes / después, segundos y qué no corrió. Sin veredicto: decide [U] mirando.

## Fuera de alcance
El slider de distancia (T161); corregir `clamp` / `heroScreenPan` para T_λ (el desvío de 0.15 tiles está aceptado); un pivote rígido por sala (T162); alturas, pilares o muros de la maqueta o de cualquier nivel (pendiente de la decisión de [U] sobre el nivel nuevo); el pase de profundidad; mergear.

## Alarma de tendencias ([R])
1. ¿Se generó algo con el modelo? Sí: dos controles del viewer, no un truco suelto. 2. ¿Copio una toma de referencia? No. 3. ¿Decide una métrica mía? No: decide [U] mirando las hojas (el % de vacío es información, no umbral). 4. ¿Depende de que [U] lea hojas? Una por sala, y es lo que pidió ver. 5. ¿Trucos sueltos? No: el offset es parte de la misma conversión por sala y el límite es una bandera del ejemplo. 6. ¿Lleva el commit del brief? Sí: `main` `9b02cb6c`, la conversión de `docs/fugas-topologia` ya está en `main`. 7. ¿Hago trabajo de CC? No: solo medí en el viewer vigente para dar la referencia.
