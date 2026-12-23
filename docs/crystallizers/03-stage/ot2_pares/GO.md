# GO · OT2: valores de cada escena a partir de pares de tomas

[R] 2026-12-23, pedido por [U]. Rama `stage3-ot2-pares`, base `main` 630bf54. Solo [U] mergea.
Sin firmas de Claude en commits ni en el PR.

## 0 · Punto de partida

```
git fetch origin && git checkout stage3-ot2-pares
python3 -c "import cv2, numpy; print(cv2.__version__)"
```

Si falta `opencv` o `numpy`, dilo y para; no lo reemplaces por código propio sin avisar.

Lee:
- `tools/vista/ot2/replicar_ot2.py`: el comprobador (calza la toma 0052 con la 0069).
- `docs/crystallizers/03-stage/refs/oct2/index.md`: las tomas.
- `docs/crystallizers/03-stage/research/metodologia/MODELO_ACTUAL.md`: solo contexto, no se toca.

## 1 · Pedido [U] (literal)

> revisar todo usando tu comprobador, todas las imágenes donde hayan 2 imágenes de la misma escena,
> el resultado es los valores convertidos de cada escena; si las escenas coinciden, lo suficiente o
> por grupos, podemos pasar al siguiente juego

## 2 · La fórmula (equivale a una cámara y a T)

```
u, v = columna y fila en la toma (W x H, ya recortada); hy = fila del horizonte (negativa = sobre la toma)
x = u - W/2        y = v - hy
p = x / y          q = 1 / y

De la toma A a la toma B:    q' = k*q + Δq        p' = k*p + Δp
Lo mismo como homografía:    x' = (k*x + Δp*y) / (k + Δq*y)        y' = y / (k + Δq*y)
```

Es la homografía del suelo de una cámara que se traslada sin girar ni hacer zoom. Es **T**, y T está
prohibido en el convertidor: aquí se usa **solo para leer** las tomas de OT2. No toques `src/`,
`data/`, el visor, el convertidor ni la maqueta.

## 3 · Qué es de la escena y qué es del movimiento

| Valor | Qué es | ¿Se compara entre escenas? |
|---|---|---|
| `h = (hy - H/2) / W` | altura del horizonte | Sí, si el recorte de la toma es simétrico |
| `f / W` | proporción del suelo: período en p / período en q de una baldosa cuadrada; con un medallón redondo, `f = y_centro / (alto/ancho)` | Sí; anota qué forma se supuso |
| `k`, `Δp`, `Δq` | cuánto se movió la cámara entre esas dos tomas | **No** |

«Las escenas coinciden» se mira en `h` y `f/W`.

## 4 · Lo que ya se sabe

**VERIFICADO [R], corrido hoy**

Comprobador sobre 0052 → 0069, con sus entradas puestas a mano:

| | k | Δp | Δq | r |
|---|---|---|---|---|
| medallón central | 1,105 | 0,114 | 0,000622 | 0,803 |
| medallón derecho | 1,099 | 0,874 | 0,000638 | 0,716 |

- Fuga de las líneas del suelo: 0052 (391, −99), 0069 (389, −101). `h ≈ −0,41`.
- `Δp` tiene alias con motivos repetidos (0,11 y 0,87 son dos medallones distintos). Decide un objeto
  único (la estatua: 1,7 px).

Sondas cortas (no están en el repo):
- SIFT directo entre las tomas, con hy en rejilla: **falla** en 0052 → 0069 (13 calces de 788).
- Llevando antes las dos tomas a coordenadas de suelo (`X = y0*x/y`, `Y = y0²/y`, con y0 un `y`
  típico; ahí el cambio es escala + desplazamiento), hy en rejilla, SIFT y RANSAC: encuentra
  hy −77, k 1,134, Δp 0,124, Δq 0,00066 (34 de 437) y el alias hy −131, k 1,085, Δp 0,79.
  Sirve como punto de partida, no como resultado.
- 13 → 14: 320 de 1180, k 1,00, Δq 0 (movimiento lateral), hy entre −239 y −287 (H = 638): el
  horizonte queda débil.
- v19 → v20: 12 de 403. Probablemente no se puede.

**NO VERIFICADO**
- `f ≈ 597 px (0,77·W)`: sale del medallón de 0052 con alto/ancho 0,70 puesto a mano.
- Por qué 13, 14 y 15 miden ~640 de alto y las demás ~750 (con ~1325 de ancho).

## 5 · Tomas y escenas

Agrupadas a ojo por [R]; confírmalo calzando. Si ves otro par en la carpeta, agrégalo y dilo.

| Escena | Tomas | Nota |
|---|---|---|
| E1 | 02, 08 | muelle en el bosque |
| E2 | 05, 06, 07 | tienda; 05 más lejos y con barra de reproductor |
| E3 | 13, 14, 15 | calle de noche; 13 trae una cuña de transición |
| E4 | v03, v04 | casi el mismo instante: si no hay movimiento, «no informa» |
| E5 | v07, v08 | cueva con puente |
| E6 | v11, v12 | terrazas |
| E7 | v19, v20 | dunas |
| E8 | dun_0052, 0055, 0058, 0064, 0069, 0072, 0078 | mazmorra: prueba los 21 pares y que los datos armen los grupos |

## 6 · Qué construyes

`tools/vista/ot2/pares.py`, importando las funciones del comprobador (no las copies). Código en inglés.
**Nada puesto a mano**: ni posiciones, ni ventanas, ni cajas, ni proporciones por toma. Donde lo
automático no resuelva, escribe `NO SE PUEDE` y el motivo.

1. **Limpieza.** Detecta recorte (bordes negros, esquinas redondas, barra de reproductor, barra de
   scroll) e interfaz (texto, brújula, carteles). Lo que no cambia de lugar en pantalla entre tomas
   de la misma fuente es interfaz. Anota el recorte y el W x H usados.
2. **Por par.** (a) Punto de partida: el calce en coordenadas de suelo del §4, guardando varias
   hipótesis. (b) Afinar hy, k, Δp, Δq maximizando la correlación del contraste local sobre el suelo
   (`realce`, `parecido`, como `afinar`). (c) Anota r, qué parte del suelo explica y los alias.
3. **Por toma.** Fuga de las líneas del suelo (`fuga`) con ventanas puestas solas sobre la parte baja:
   es una segunda lectura de hy, independiente del par. Sin líneas: `NO SE PUEDE`.
4. **Por escena.** `h` (de cada par y de cada toma) y `f/W` (período de baldosa por autocorrelación
   del suelo rectificado, o medallón redondo). **Sin promedios**: cada valor y el rango.
5. **Cierre, en escenas con 3 o más tomas.** A→B seguido de B→C tiene que dar A→C:
   `k_AC = k_AB*k_BC`, `Δp_AC = k_BC*Δp_AB + Δp_BC`, `Δq_AC = k_BC*Δq_AB + Δq_BC`.
   Anota la diferencia en píxeles sobre el suelo.
6. **Control negativo.** Dos pares de escenas distintas (13 ↔ v19, dun_0069 ↔ 02): anota su r, para
   saber cómo se ve un «no calza».

## 7 · Etapas (para entre ellas)

- **A (máximo 30 min).** Pasos 1 a 3 en 0052 → 0069 y el paso 6. Entrega los números junto a la tabla
  del §4 y la hoja superpuesta. **Para** y espera a [U].
- **B (máximo 45 min, solo con el visto bueno de [U]).** El resto de los pares y los pasos 3 a 5.
  Primero la mazmorra, después E1 a E7. Si se acaba el tiempo, corta y di qué corrió y qué no.

## 8 · Qué no haces

- No tocas `src/`, `data/`, visor, convertidor, maqueta ni tests.
- No decides si las escenas coinciden ni pones umbrales para agruparlas: decide [U].
- No agregas imágenes de terceros al repo: las hojas van a `tools/ui/out/ot2_pares/` (ignorado) y se
  las muestras a [U].

## 9 · Entrega

- `docs/crystallizers/03-stage/ot2_pares/RESULTADOS.md`, solo números: una tabla por escena y una con
  `h` y `f/W` de todas, ordenada, para ver los grupos de una mirada. Los pares en `pares.json`.
- Commit y push a la misma rama.
- Primero muestra la salida; después el informe, separando VERIFICADO y NO VERIFICADO.
