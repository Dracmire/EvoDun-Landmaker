# GO · Stage 3: conversión por filas (una fuga, sin dividir en la ida)

[R] 2026-12-23. Rama `stage3-conversion-filas`, base `main` 630bf54. Solo [U] mergea.
Sin firmas de Claude en commits ni en el PR. Tope: 45 min.

## Autorización de [U] (literal, 2026-12-23)

> ok, digamos que tu teoria es suficientemente buena para que la autorize. sin embargo, solo la
> autorizo como parte de tu conversion, usarla sola no esta permitido, o usarla fuera de tu
> conversion. procede, buen trabajo

Cómo la aplica [R], y debe aplicarla CC: la división existe **solo dentro de esta conversión**, en la
vuelta (pantalla → plano). Ni esa división ni T se usan sueltas ni en otra parte: no se toca ni se
reutiliza la matemática de `src/xf.js`, `src/s3/lamcam.js` o `src/s3/vista.js`. El encargo
`ot2_pares` (PR #201) queda **anulado**: no lo ejecutes.

## 0 · Punto de partida

```
git fetch origin && git checkout stage3-conversion-filas
```

Lee: este archivo; `CLAUDE.md` (reglas del modo 3 y del viewer); `src/s3/maqueta.js`;
`src/s3/lamcam.js` solo para ver cómo se enchufa una proyección con `view.proj`;
`docs/crystallizers/03-stage/research/metodologia/MODELO_ACTUAL.md` como contexto.

## 1 · Qué se gana

Ver el vessel (maqueta 5F) con las líneas de fondo juntándose en un punto, con un slider, sin cámara
y sin T. Con eso [U] decide si la cadena vessel → cambio de coordenadas → capas y muros →
profundidad → HD-2D parte desde aquí.

## 2 · La conversión

Por punto, en celdas de la maqueta y respecto del héroe: `a` lateral, `z` filas hacia el fondo,
`h` altura. `c` = convergencia (0 = sin fuga). `kx`, `ky` = la base oblicua (cuánto se ladea y cuánto
sube en pantalla una celda de fondo). `sc` = px por celda en la fila del héroe y `(ox, oy)` = su punto
en pantalla: los del encuadre actual del ejemplo.

```
g = g(z)                 dos opciones (selector «Fondo»):
                           «misma forma»  g = (1 − (1 − c)^z) / c     (cada fila = la anterior × (1 − c))
                           «filas iguales» g = z
                           con c = 0 las dos son g = z
s = 1 − c·g              factor de la fila
X = ox + sc·(a·s + kx·g)
Y = oy − sc·(ky·g + h·s)
```

Vuelta, sobre un plano de altura `h` conocida, con `u = (oy − Y)/sc` y `v = (X − ox)/sc`:

```
g = (u − h) / (ky − c·h)
s = 1 − c·g
a = (v − kx·g) / s        <- la división que [U] autorizó solo aquí
z = g                     («filas iguales»)
z = ln(s) / ln(1 − c)     («misma forma», c > 0)
```

**¿Es T o una cámara?** En la ida no divide por la posición, así que no. Dicho franco: el ancho se
comporta igual que en una perspectiva; el fondo no se acorta igual. Si alguien cambia `g` por
`z / (1 + c·z)` o `s` por `1 / (1 + c·z)`, eso **es T** y está prohibido.

**Comprobado por [R] con números** (c = 0, 0,01, 0,02; las dos opciones de fondo):
- las líneas de fondo (`a` y `h` fijas) son rectas y todas llegan a
  `X = ox + sc·kx/c`, `Y = oy − sc·ky/c`;
- las filas quedan horizontales y las verticales derechas;
- ida y vuelta con error menor que 1e-13 celdas;
- las diagonales **se curvan**: con c = 0,01, una línea a 45° de 30 celdas se separa de la recta
  6 px en «misma forma» y 16 px en «filas iguales» (sc = 16).

## 3 · Controles

Interruptor «Conversión por filas», modo 3, solo en `maqueta_5f_lectura`. Apagado = píxeles idénticos.

| Control | Rango | Por defecto |
|---|---|---|
| Convergencia `c` (por celda) | 0 a 0,030, paso 0,001 | 0 |
| Fondo | misma forma / filas iguales | misma forma |
| `kx` | 0 a 1 | 0 (de frente) |
| `ky` | 0,3 a 1 | 0,707 |
| Botón «cavalier 45» | `kx = ky = 0,707` | |
| Factor por capa: suelo, muros, pilares, barandas (multiplica `c`) | 0 a 2 | 1 |

- Con un factor distinto de 1 esa capa se separa del suelo lejos del héroe. Es lo esperado.
- Héroe y sprites: ancho y alto por la `s` de su fila.
- En el manifiesto, `viewer.stage.filas`, solo lo que no esté por defecto (eso es lo exportable).
- **No** agregues base isométrica, ni 2 o 3 fugas: piden dividir en la ida y no está autorizado.

## 4 · Cómo se construye

- Módulo nuevo `src/s3/filas.js` (`E.s3.filas`): una proyección enchufada con `view.proj`
  (`src/render.js` ya la acepta), con la interfaz que use `src/s3/maqueta.js` (`p`, `unp`, `depth`,
  `nrm`, `sc`, `pivot`, etc.). `render.js` no se toca.
- Encendido, **reemplaza** la proyección de Cam 6: no queda ninguna cámara encima. T, T_lambda y
  vista quedan deshabilitados mientras esté encendido.
- Qué caras se ven y en qué orden se pintan sale de la geometría ya convertida: no hay cámara a la
  cual preguntarle.
- Mover al héroe recalcula la geometría. No se deforma ninguna imagen ya pintada.
- La maqueta (`data/`) no se cambia.

Qué se busca en la toma: juntas del suelo que suben hacia un punto, filas más chicas hacia el fondo,
los bordes altos de los muros yendo al mismo punto que el suelo, y las caras internas de los muros
apareciendo al subir `c`. Si algo de eso no sale, dilo; no lo compenses con otra proyección.

## 5 · Pruebas (del código; ninguna juzga cómo se ve)

1. Apagado: hashes del canvas iguales a `main`.
2. `c = 0`: posiciones = base oblicua.
3. Test de node: rectas, punto común e ida y vuelta, `c` en {0; 0,01; 0,02}, las dos opciones de fondo.
4. La ida (`p`) no tiene ninguna división que dependa de la posición.

Carril de verificación rápido de `CLAUDE.md`.

## 6 · Entrega

- Tomas de la maqueta con nuestro render: `c` = 0, 0,01 y 0,02, y una con «cavalier 45», en
  `docs/crystallizers/03-stage/shots/conversion_filas/`.
- Commit y push a la misma rama.
- Primero muestra las tomas; después el informe, separando VERIFICADO y NO VERIFICADO.
