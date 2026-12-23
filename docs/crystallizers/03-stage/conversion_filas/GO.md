# GO · Stage 3: conversión por rectas a las fugas (0, 1 y 2 fugas)

[R] 2026-12-23. Rama `stage3-conversion-filas` (PR #202), base `main` 630bf54. Solo [U] mergea.
Sin firmas de Claude en commits ni en el PR. Tope: 45 min.

> **EN ESPERA. NO EJECUTAR.** [R] revisó este encargo y la conversión **es T** aplicada sobre los ejes
> con otra separación (§2). Falta que [U] decida si eso es aceptable.

## Palabras de [U] (literales, 2026-12-23)

> ok, digamos que tu teoria es suficientemente buena para que la autorize. sin embargo, solo la
> autorizo como parte de tu conversion, usarla sola no esta permitido, o usarla fuera de tu
> conversion. procede, buen trabajo

> no, yo no tengo prohibido dividir, yo tengo prohibido la transformacion de T, que tiene un modus
> operandi muy bien definido y que tu sabes identificar

Después aprobó («ok») sumar aquí las dos fugas.

**Lo prohibido es T, no dividir.** [R] identifica T así: de las coordenadas de cada punto saca un solo
número `1 − k·X` (una suma) y divide por él todas las coordenadas; todas las rectas siguen rectas,
también las diagonales. No uses ni adaptes `src/xf.js`, `src/s3/lamcam.js` ni `src/s3/vista.js`.
El encargo `ot2_pares` no es parte de este: no lo ejecutes aquí.

## 0 · Punto de partida

```
git fetch origin && git checkout stage3-conversion-filas
```

Lee: este archivo; `CLAUDE.md` (reglas del modo 3 y del viewer); `src/s3/maqueta.js`;
`src/s3/lamcam.js` solo para ver cómo se enchufa una proyección con `view.proj`;
`docs/crystallizers/03-stage/research/metodologia/MODELO_ACTUAL.md` como contexto.

## 1 · Qué se gana

Ver el vessel (maqueta 5F) pasar de su base a 1 o 2 fugas con sliders y sin cámara (la T va dentro, ver §2). Con eso
[U] decide si la cadena vessel → cambio de coordenadas → capas y muros → profundidad → HD-2D parte
desde aquí.

## 2 · La conversión

**El dibujo:** se ponen marcas en los dos bordes delanteros del suelo; desde cada marca sale una recta
al punto de fuga del otro eje; cada punto es el cruce de dos rectas. Los muros siguen verticales.

Por punto, respecto del héroe, en celdas: `a` eje ancho, `z` eje fondo, `h` altura. La base son dos
vectores de pantalla por celda, `e1` (ancho) y `e2` (fondo), con U a la derecha y V hacia arriba:

| Base | `e1` | `e2` |
|---|---|---|
| de frente | (1, 0) | (0, 0,707) |
| cavalier 45 | (1, 0) | (0,707, 0,707) |
| isométrica | (0,866, 0,5) | (−0,866, 0,5) |

`c1`, `c2` = convergencia del eje ancho y del eje fondo (0 = ese eje no tiene fuga).

```
g(n, c)  =  (1 − (1 − c)^n) / c      «misma forma»   (c = 0: n)
         =  n                        «filas iguales»
g1 = g(a, c1)        g2 = g(z, c2)
p  = c1·g1           q  = c2·g2       (fracción del camino a cada punto de fuga)

m  = 1 − p·q
x1 = g1·(1 − q) / m
x2 = g2·(1 − p) / m
s  = (1 − p)·(1 − q) / m              escala de alturas y sprites

(U, V) = x1·e1 + x2·e2 + (0, h·s)
X = ox + sc·U        Y = oy − sc·V
```

`sc` = px por celda junto al héroe y `(ox, oy)` = su punto en pantalla: los del encuadre actual.
Los puntos de fuga caen en `(U, V) = e1/c1` y `e2/c2`; el horizonte es la recta que los une.
Dibuja solo donde `p < 1`, `q < 1` y `m > 0,05`; fuera de ahí el cruce se va al infinito. Si eso
recorta algo visible, dilo.

**Con una fuga** (`c1 = 0`): `p = 0`, `m = 1`, así que no se divide; `x1 = a·s`, `x2 = g2`.

**Vuelta**, sobre un plano de altura `h` conocida:

```
resolver x1, x2 (2×2 lineal):
  (U, V − h) = x1·(e1 − (0, h·c1)) + x2·(e2 − (0, h·c2))
g1 = x1 / (1 − c2·x2)        g2 = x2 / (1 − c1·x1)
a = ln(1 − c1·g1) / ln(1 − c1)     («misma forma», c1 > 0; si no, a = g1)
z = ln(1 − c2·g2) / ln(1 − c2)     (igual para z)
```

**¿Es T?** **Sí.** Con `u = p/(1 − p)` y `v = q/(1 − q)` las fórmulas de arriba son exactamente

```
(x1·c1, x2·c2, h·s) = (u, v, h) / (1 + u + v)
```

es decir `X / (1 − k·X)` con `k = (−1, −1, 0)`, sobre los ejes vueltos a separar. Con una fuga (filas)
pasa lo mismo: `(a·s, g, h·s) = (a, v, h) / (1 + c·v)` con `v = g/s`. El `1 − p·q` es el mismo divisor
escrito de otra manera, y las diagonales se curvan por la separación, no porque falte T. Comprobado con
aritmética exacta en 2000 puntos: ninguna diferencia.

Lo que decía antes este apartado («no es T») era falso.

**Comprobado por [R] con números** (tres bases, dos tipos de marcas, `c` de 0 a 0,02):
- las líneas de la grilla (`a` o `z` fijo, a cualquier `h`) son rectas y llegan a su punto de fuga;
- ida y vuelta con error menor que 1e-13 celdas;
- con `c1 = c2 = 0` es la base sin cambios;
- con `c1 = 0` es exactamente la conversión por filas;
- las diagonales se curvan entre 0,3 y 1,7 celdas en 20 celdas con `c = 0,01`.

**Límites:** no hay tercera fuga (las verticales no convergen). Con `c1 ≠ c2`, o `c1 > 0` en base de
frente o cavalier, el horizonte queda inclinado. Al moverte las cosas crecen al acercarse, pero no en
la proporción de una cámara.

## 3 · Controles

Interruptor «Conversión por rectas», modo 3, solo en `maqueta_5f_lectura`. Apagado = píxeles
idénticos.

| Control | Rango | Por defecto |
|---|---|---|
| Base | de frente / cavalier 45 / isométrica / otra | de frente |
| «otra»: ángulo de `e1`, ángulo de `e2`, largo de `e2` | | los de frente |
| Fuga fondo `c2` (por celda) | 0 a 0,030, paso 0,001 | 0 |
| Fuga ancho `c1` (por celda) | 0 a 0,030, paso 0,001 | 0 |
| Marcas | misma forma / filas iguales | misma forma |
| Factor por capa: suelo, muros, pilares, barandas (multiplica `c1` y `c2`) | 0 a 2 | 1 |

- Con un factor distinto de 1 esa capa se separa del suelo lejos del héroe. Es lo esperado.
- Héroe y sprites: ancho y alto por la `s` de su punto.
- En el manifiesto, `viewer.stage.rectas`, solo lo que no esté por defecto (eso es lo exportable).

## 4 · Cómo se construye

- Módulo nuevo `src/s3/rectas.js` (`E.s3.rectas`): una proyección enchufada con `view.proj`
  (`src/render.js` ya la acepta), con la interfaz que use `src/s3/maqueta.js` (`p`, `unp`, `depth`,
  `nrm`, `sc`, `pivot`, etc.). `render.js` no se toca.
- Encendido, **reemplaza** la proyección de Cam 6: no queda ninguna cámara encima. T, T_lambda y
  vista quedan deshabilitados mientras esté encendido.
- Qué caras se ven y en qué orden se pintan sale de la geometría ya convertida y de la base elegida.
- Mover al héroe recalcula la geometría. No se deforma ninguna imagen ya pintada.
- La maqueta (`data/`) no se cambia.

Qué se busca en la toma: las juntas del suelo y los bordes altos de los muros yendo al mismo punto,
baldosas más chicas hacia el fondo y caras internas de muros apareciendo al subir `c`. Si algo de eso
no sale, dilo; no lo compenses con otra proyección.

Primero una fuga y después dos. Si se acaba el tiempo, corta ahí y dilo.

## 5 · Pruebas (del código; ninguna juzga cómo se ve)

1. Apagado: hashes del canvas iguales a `main`.
2. `c1 = c2 = 0`: posiciones = base.
3. Test de node: rectas, puntos de fuga, ida y vuelta, y `c1 = 0` igual a las filas, en las tres
   bases y los dos tipos de marcas.

Carril de verificación rápido de `CLAUDE.md`.

## 6 · Entrega

- Tomas de la maqueta con nuestro render, en `docs/crystallizers/03-stage/shots/conversion_filas/`:
  base de frente con `c2` = 0 y 0,01; isométrica con `c1 = c2` = 0 y 0,01; y la de 0,01 con el héroe
  unas celdas más adelante, para ver el movimiento.
- Commit y push a la misma rama.
- Primero muestra las tomas; después el informe, separando VERIFICADO y NO VERIFICADO.
