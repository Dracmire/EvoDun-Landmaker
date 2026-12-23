# GO · Stage 3: cambio de coordenadas polar

[R] 2026-12-23. Rama `stage3-conversion-filas` (PR #202; el nombre viene del encargo anterior), base
`main` 630bf54. Solo [U] mergea. Sin firmas de Claude en commits ni en el PR. Tope: 45 min.

## Palabras de [U] (literales, 2026-12-23)

> ok, entonces desbloquemos esferica polar, no me interesa el mundo curvo, pero el papel que juega
> esto no es curvo sino de transformacion, y tu ya dijiste la respuesta, en vez de curvatura, en OT2
> hay una reposicion

> no, dejemo te bbloqueado
> solo cambio de coordenadas

> procede con polares, ya sabemos como ajustarlo

**T está bloqueada.** No uses ni adaptes `src/xf.js`, `src/s3/lamcam.js` ni `src/s3/vista.js`, y no
pases por `x/z`, `h/z` ni `1/(1 − k·X)` en ninguna cuenta: aquí solo hay `atan2` y raíces. Los
encargos anteriores de esta rama (filas y rectas) quedan **descartados: eran T**. El de OT2 (PR #201)
no es parte de este.

## 0 · Punto de partida

```
git fetch origin && git checkout stage3-conversion-filas
```

Lee: este archivo; `CLAUDE.md` (reglas del modo 3 y del viewer); `src/s3/maqueta.js`;
`src/s3/lamcam.js` solo para ver cómo se enchufa una proyección con `view.proj`;
`docs/crystallizers/03-stage/research/metodologia/MODELO_ACTUAL.md` como contexto.

## 1 · Qué se gana

Ver el vessel (maqueta 5F) con lo lejano más chico y las líneas de fondo cerrándose hacia un punto,
con sliders y sin T. [U] juzga cómo se ve.

## 2 · El cambio

Por punto, respecto del héroe y en celdas: `a` lado, `z` fondo (positivo = lejos), `h` altura.
`f` = px por radián; `τ` = inclinación hacia abajo; `sc` = px por celda junto al héroe (el encuadre
actual); `r = f/sc` es la distancia del ojo al héroe; `(ox, oy)` = punto del héroe en pantalla.

```
up    = h − r·sin τ
ahead = z + r·cos τ
yc    = −up·cos τ − ahead·sin τ
zc    =  ahead·cos τ − up·sin τ
θ = atan2(a, zc)                 φ = atan2(yc, √(a² + zc²))
X = ox + f·θ                     Y = oy + f·φ           (Y hacia abajo)
```

Vuelta, sobre un plano de altura `h` conocida:

```
θ = (X − ox)/f                   φ = (Y − oy)/f
x = cos φ·sin θ      y = sin φ      w = cos φ·cos θ
up = −y·cos τ − w·sin τ          ahead = −y·sin τ + w·cos τ
t  = (h − r·sin τ)/up
a = t·x                          z = t·ahead − r·cos τ
```

Con «giro» `ψ`, antes de la ida: `a' = a·cos ψ − z·sin ψ`, `z' = a·sin ψ + z·cos ψ` (y al revés
al volver).

**Qué es:** un cambio a coordenadas polares desde un ojo (una cámara esférica). No es T: no hay un
`1 − k·X`, y las rectas se curvan. Con `f` alta se ve casi como una cámara; [U] lo sabe.

**Comprobado por [R] con números** (`sc` = 12, `τ` = 25°):
- el héroe cae en `(ox, oy)` con `sc` px por celda;
- ida y vuelta con error menor que 1e-12 celdas;
- una fila de 60 celdas se curva 6 px con `f` = 600 px, 1,7 px con 1600 y 0,2 px con 6000.

**Corregido por [R]: no hay un ajuste para nuestra maqueta.** La polar calza 0052 → 0069 de OT2 con
`f/W` = 2,05, pero solo suponiendo un suelo estirado cerca de 3 veces en fondo. Con nuestras celdas
cuadradas, `τ` = 10° deja el ojo bajo y los muros de delante tapan el suelo. `f/W` = 2,05 es solo un
valor de partida; `τ` pasa a 25° (el de Cam 6). [U] juzga.

## 3 · Dos maneras de aplicarlo (selector «Cómo se aplica»)

- **por puntos:** cada vértice pasa por las fórmulas. Es lo probado contra OT2.
- **por piezas** (la reposición de [U]): cada pieza (baldosa, cara de muro, pilar, sprite) toma su
  punto de anclaje por las fórmulas y se dibuja recta. Con `d = √(a² + yc² + zc²)` del anclaje, cada
  vértice queda desplazado del anclaje en `(f/d)·(Δa, −(Δh·cos τ + Δz·sin τ))`, en pantalla.

## 4 · Controles

Interruptor «Cambio polar», modo 3, solo en `maqueta_5f_lectura`. Apagado = píxeles idénticos.

| Control | Rango | Por defecto |
|---|---|---|
| `f/W` (`f = valor · ancho del panel`) | 0,8 a 8, paso 0,05 | 2,05 |
| Inclinación `τ` | 0 a 60° | 25° (§8) |
| Giro `ψ` | −45 a 45° | 0° |
| Cómo se aplica | por puntos / por piezas | por puntos |
| Factor por capa: suelo, muros, pilares, barandas (multiplica `f`) | 0,5 a 2 | 1 |

En el manifiesto, `viewer.stage.polar`, solo lo que no esté por defecto.

## 5 · Cómo se construye

- Módulo nuevo `src/s3/polar.js` (`E.s3.polar`): una proyección enchufada con `view.proj`
  (`src/render.js` ya la acepta), con la interfaz que use `src/s3/maqueta.js`. `render.js` no se toca.
- Encendido, **reemplaza** la proyección de Cam 6: no queda otra cámara encima. T, T_lambda y vista
  quedan deshabilitados mientras esté encendido.
- El ojo está en `a` = 0, `z = −r·cos τ`, `h = r·sin τ` (antes del giro): de ahí sale qué caras se ven
  y en qué orden se pintan.
- La maqueta (`data/`) no se cambia.

Si algo no sale (líneas que no se cierran, escalones feos en «por piezas»), dilo; no lo compenses con
otra proyección.

## 6 · Pruebas (del código; ninguna juzga cómo se ve)

1. Apagado: hashes del canvas iguales a `main`.
2. Test de node: héroe en `(ox, oy)` con `sc` px por celda, e ida y vuelta.
3. La ida no divide por la profundidad.

Carril de verificación rápido de `CLAUDE.md`.

## 7 · Entrega

- Tomas de la maqueta con nuestro render en `docs/crystallizers/03-stage/shots/conversion_polar/`:
  `f/W` = 2,05, 1,0 y 6; las dos maneras de aplicar con el valor por defecto; y una con el héroe unas
  celdas más adelante.
- **Control cruzado:** un JSON con 20 puntos `(a, z, h)` y su `(X, Y)` en dos posiciones del héroe,
  con los parámetros usados. [R] los recalcula aparte.
- Commit y push a la misma rama.
- Primero muestra las tomas; después el informe, separando VERIFICADO y NO VERIFICADO.

## 8 · Correcciones tras la revisión de [R] (commit 8b73ce0). Tope: 30 min

El control cruzado cuadra: [R] recalculó los 40 puntos por su cuenta (diferencia 1e-13 px).

1. **`τ` por defecto: 25°.**
2. **Factor por capa:** error del encargo. La `f` de la capa debe recalcular también `r = f/sc`, para
   que todas las capas coincidan en el héroe.
3. **Detrás o muy cerca del ojo:** no dibujes los polígonos con `zc` menor que `0,05·r`. Hoy se aprieta
   `zc` a 1e-6, y con `f/W` chico el ojo queda dentro del mapa.
4. **Corre `tools/verify.sh regress --sample 1/4`**: el diff toca código compartido.

Tomas nuevas de Y10: `τ` = 25° y 35° con `f/W` = 2,05, y `τ` = 25° con `f/W` = 0,8.
