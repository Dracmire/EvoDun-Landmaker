# Cambio de coordenadas (la conversión del mock)

**Equivale a una cámara de perspectiva** que solo se traslada, con la lente corrida. No es T. El raycast es
su forma de cálculo. Código: [`mock_3juegos/camara.js`](mock_3juegos/camara.js).

## Espacios
- Mundo cartesiano: `x` lado, `y` alto, `z` fondo (unidades).
- Pantalla: cuadro de 779×438 px. El punto (0, 0, 0) cae en (389,5; 292) en todas las cámaras.

## Ida: mundo → pantalla
Con `h` = fila de la fuga de fondo (horizonte), `P` = fila del centro de la lente, `f` = focal en px,
`β` = inclinación, `(vx, vz)` = desplazamiento de la cámara:

```
ojo  He = cos β · (292 − h) / 48,7          t = (P − 292) / f
     Ez = vz − He · (cos β + t·sin β) / (sin β − t·cos β)
     E  = (vx, He, Ez)
r = punto − E
a = r.x      b = r.y·cos β + r.z·sin β      c = −r.y·sin β + r.z·cos β
pantalla = (389,5 + f·a/c,  P − f·b/c)
```

## Vuelta: pantalla → plano horizontal de altura H
```
a = (u − 389,5) / f        b = (P − v) / f
d = (a,  b·cos β − sin β,  b·sin β + cos β)
s = (H − He) / d.y         (si s ≤ 0 ese píxel no toca el plano)
punto = E + s·d
```

## De las fugas a la cámara
```
h  = 219 − 310 / f1          y3 = 219 + 4400,6 / f3          f = 389,5 / tan(apertura / 2)
(P − h) · (y3 − P) = f²      tan β = (P − h) / f
```
Se toma la solución de `P` más cercana a `h`. Si `2f > |y3 − h|`, la focal se reduce a la mitad de esa
distancia (la apertura pedida ya no se alcanza). Sin fuga 3: `β = 0` y `P = h`. Sin fuga 1: sin
perspectiva, cartesiano visto a 30°.

Una arista horizontal girada `θ` en el piso fuga en `x = 389,5 + f / (tan θ · cos β)`, sobre el horizonte.

## Fuga 2 (de lado): no es una cámara rígida
```
x2 = 389,5 + 800 / f2        tan φ = f / (cos β · (x2 − 389,5))
x' = xe + (x − xe)·cos φ     z' = z + (x − xe)·sin φ          (antes de la cámara)
```
Inclina el eje x del mundo: el piso deja de estar a 90°. `xe` es la columna del borde contrario, que queda
quieta. Ningún juego la usa (`f2 = 0`).

## Reglas que la conversión cumple
- Se aplica a toda la escena; nunca por partes.
- No se estiran imágenes ni se ajusta toma por toma.
- Prohibidos `T = X/(1−k·X)` y sus sustitutos, el mundo curvo y la cámara disfrazada.
