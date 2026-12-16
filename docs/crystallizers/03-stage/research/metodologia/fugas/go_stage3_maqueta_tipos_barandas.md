# Stage 3 · maqueta: tipos de pilar legibles y barandas de media altura · go para CC · borrador 2026-12-16

Autor: [R]. **Borrador para la aprobación de [U]: no se lanza sin su go.** Base: `main` actual (da el hash; ya trae #179 a #182).

## Origen (palabras de [U], 2026-12-16)
02:05: *«cuando saltaste de maqueta original en stage 5 antes de pintarla ... y despues cuando hiciste la maqueta en stage 3 ... todos los pilares fueron normales, todas las paredes fueron normales, desaparecieron pilares dobles y barandas de medio cuerpo. revisa el archivo donde salen los pilares, veras pilares diferentes»*. 02:12: *«todos los pilares son iguales, no tienes pilares pequeños o dobles, lo se, por que lo vi en todas las maquetas»* (con la imagen `extremos_abiertos_explicado.png`, v4.2 / v4.3). 02:19: *«son los mismos pilares pero nesesito la vista mejorada. ademas tambien los muros cortos tipo baranda»*.

## Lo medido por [R] (datos y vista, sin cambiar nada)
- Los datos NO cambiaron: `pilares_v46.csv`, `data/proto_maqueta_5f.json` y `capas_pack/elementos/pilares.json` son idénticos (44 pilares: 26 simples, 12 medios, 6 dobles; `top = z_base + alto`: simple 7.771, medio 3.885, doble 13.771 celdas = 1.94 / 0.97 / 3.44 H). La v4.3 de la imagen tenía 30 / 14 / 3.
- La VISTA sí los aplana: el pintor de Stage 3 (`src/s3/maqueta.js`, `M.paint`, lee `E.s5.maqueta.pillars`) usa UNA paleta (`PAL[5]`), el mismo capitel de 6 celdas y el mismo fuste para los tres tipos; solo cambia la altura (medido en el visor, Cam 6, salas X3, Y16, h24, Y10, X0: medio 31-80 px, simple 60-150, doble 115-339). En la imagen de [U] (v4.3) los tipos se distinguen a simple vista (capiteles verdes de fuste corto, capiteles crema de fuste largo).
- Las BARANDAS: la maqueta tiene 373 (`rails`, lista `[fila, col, lado]`, `baranda_alto` = 3.0 celdas = 0.75 H, la mitad del muro de 5.81 = 1.45 H), concentradas en Y12-Y15 (180), Y10-h23 y Y11-h24 (56), X9 (24). **`E.s5.maqueta.classes` dice «rails are not painted» y el encabezado de `src/s3/maqueta.js` dice «no rails»: en la vista no existe ninguna.** Los 6.416 de 6.434 muros pintados miden 1.45 H.

## Qué se construye (solo `src/s3/maqueta.js`, módulo propio del modo 3, y lo mínimo de UI)
1. **Tipo de pilar legible.** Un tinte por tipo en el capitel y el fuste, una tabla nombrada (`M.TYPE_TINT`, PROV): `simple` = el color de hoy (la referencia), `medio` y `doble` con tonos distintos y claramente separables (propón dos, p. ej. verde para el medio y violeta para el doble como en la v4.3; [U] elige mirando). Las formas no cambian: el capitel sigue en 6 celdas (1.5 H, regla de [U]) y las alturas son las de los datos. La línea de info dice «pilares: 26 simple / 12 medio / 6 doble» y la leyenda de color.
2. **Barandas de media altura.** Pinta las 373 como muro corto sobre la arista que dice `lado` de la celda de piso `[fila, col]`, de `baranda_alto` (3.0 celdas) sobre la altura de esa celda, delgado (propón un grosor y justifícalo con una hoja; no la celda entera), con el mismo tratamiento de caras que los muros (frente, lateral, tapa) y el orden de pintado correcto. Cómo se entiende el campo `lado` y qué grosor tenía la baranda en el pintor de Stage 5 (`E.s5.scene`, `HYP.RAIL_H`, y `mock/gen25d_chain.py`) lo lees tú del código; no lo inventes: si el significado de `lado` no se puede leer de los datos y el código, PARA y dime.
3. **Dos interruptores** en el panel del modo 3 (solo ejemplos de maqueta, `only` cerrada: agrégalos): «Pillar types» (`maqTypeTint`) y «Rails» (`maqRails`), ENCENDIDOS por defecto (es lo que [U] necesita ver); apagados = los píxeles de hoy. Manifiesto `viewer.stage.maqTypeTint` / `maqRails` solo si es `false`, validado en `src/fields.js`, documentado en `docs/pack-format.md`. Valen para `maqueta_5f_lectura` y `nivel_5f_alturas` y bajo T / T_λ / las N cámaras en perspectiva (el pintor de la maqueta solo corre con cámara en perspectiva).
4. **Corte, orden y recorte**: las barandas entran en el mismo recorte por cámara y el mismo orden de pintado que los muros; mide el orden contra un z-buffer y reporta, sin exigirlo.

## NO se toca
La maqueta congelada (`data/proto_maqueta_5f*.json`, el npz, `src/s5/maqueta*.js`, `capas_pack/`, `profundidad_pack/`, `pintura_pack/`: hashes idénticos a `main`); `render.js`, `stage.js`, `objects.js`; Stage 5; las alturas de los pilares del nivel derivado (la regla aditiva contra la multiplicativa de #180 la decide [U] aparte, no la cambies); la regla del tope del doble. Nada de efectos.

## Pruebas
(a) con los dos interruptores apagados, la tabla de hashes de canvas (`m2_hashes`, `s3_hashes`), Cam 1-9 y `regress --sample 1/4` idénticas a `main`; los ejemplos de maqueta con los interruptores ENCENDIDOS cambian a propósito (anúncialo). (b) cada tipo pinta con su tono: en cada sala, los píxeles de pilar de cada tipo tienen la luma / el matiz de su tabla (±tolerancia) y el simple conserva el color de hoy. (c) las barandas: las 373 tienen polígonos, su altura en pantalla = `baranda_alto` ±1 px a escala conocida, ninguna sobre vacío ni sobre una celda de muro; suma de barandas por sala = la tabla de arriba (Y12 54, Y13 54, Y14 36, Y15 36, Y10-h23 28, Y11-h24 28, X9 24...). (d) datos congelados con el mismo sha256. **Mutaciones con nombre** que deben poner rojo: un tinte único para los tres tipos; `baranda_alto` ignorado (baranda a altura de muro); barandas sin pintar; `lado` espejado.

## Hojas (las produces, las juzga [U])
Salas Y10, h24, X3, Y12, X0 de la maqueta congelada, Cam 6: hoy | pilares con tinte | barandas | los dos. Más una hoja de `nivel_5f_alturas` con los dos. Solo imágenes nuestras en `docs/crystallizers/03-stage/shots/maqueta_tipos/`.

## Condiciones duras
Viewer general intocable salvo lo propio del modo 3 detrás de `stageOn()`; Stage 3 solo DAC3; PR abierto SIN merge; commits como Dracmire sin firmas; si una prueba falla dos veces, PARA y di si el fallo está en el código o en la prueba; no cambies expectativas ni umbrales (anuncia las que cambien: `tools/test_modes.js`, `docs/controls.md`, `docs/modes.md`, `docs/pack-format.md`). Compuertas: `regress --sample 1/4` en segundo plano, `regress_cams`, `regress_cams67`, `test_xf`, `test_xf_ui`, `test_maqueta_lam`, `test_nivel_alturas`, las nuevas, hashes. Segundos por comando y qué no corrió.

## Reporta
(1) Código compartido tocado. (2) La lectura del campo `lado` y del grosor, con la línea de código. (3) Hojas. (4) Compuertas. Sin veredicto: decide [U] mirando.

## Fuera de alcance
Forma distinta por tipo (capitel más chico en el medio, doble con dos capiteles), alturas de pilar del nivel, muros de otras alturas, el vacío del fondo, Stage 5.
