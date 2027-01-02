# Sala del trono HD-2D sombreada: informe para replicarla

Fecha: 2 de enero de 2027 · Base: `main` en `8b1c5aee` (merge del PR #211) · Rama: `stage3-hd2d-sombreado`

Marcas de origen: **[U]** idea o decisión del autor del proyecto · **[R]** propuesta del asistente revisor · **[Ref]** leído en un juego o
referencia externa · **[Repo]** código que ya existía. Los códigos `A####` remiten al Registro del proyecto (fuera del repo).

## 1. Qué se logró

Una sala de DAC3 se ve en el visor como una escena HD-2D: profunda, con columnas redondas, textura de píxel cuadrado, luz de antorchas
que sale de un mapa normal 2D y una cámara en perspectiva que acompaña al héroe. Todo se calcula en el canvas 2D del visor, sin
motor 3D y sin imágenes externas.

| Parte | Estado |
|---|---|
| Sala del trono ×3 sombreada (`throne_aliahan_sombra`) | **Aprobada por [U]** el 2-ene: «ya se ve menos 3d, y mas hd2d» (A2109) |
| Modos A, B y C sobre cuatro escenas | Entregados, **sin aprobar** |
| Fuego con efectos (VFX) | Pospuesto por [U] |
| Batería de tests del repo (`tools/`, `tools/ui/`) sobre esta rama | **No corrida** |

La meta vigente ([U], 30-dic) es tener una escena HD-2D creada con técnica propia, en el visor, que acepte cualquier escena de DAC con
algunos ajustes y texturas. Los efectos especiales van al final.

![pases](resultados/01_pases.png)

## 2. Verlo sin instalar nada

1. Abrir `dist/viewer.html` (o `index.html`) en un navegador. Funciona desde `file://`.
2. En el selector de modo, elegir **Stage**.
3. En la lista de ejemplos, pulsar **Trono de Aliahan (sombreada)**. La casilla «HD-2D (DQ3 camera)» queda encendida sola.
4. Flechas: mover al héroe. Subir lleva hasta el trono (unos 170 pasos).

| Tecla | Enciende o apaga | De fábrica |
|---|---|---|
| 1 | Tonos planos (si no, textura con grano) | sí |
| 2 | Contorno y canto iluminado | sí |
| 3 | Formas redondas y llamas 2D (si no, cajas) | sí |
| 4 | Desenfoque de lo lejano | no |
| 5 | Relieve por mapa normal | sí |
| 6 | Tinte frío a cálido | sí |

Ejemplos nuevos en la lista:

| Botón | Id | Qué es |
|---|---|---|
| Trono de Aliahan ×3 (sin luz) | `throne_aliahan_larga` | La sala profunda con sus props, sin luz |
| Trono de Aliahan (sombreada) | `throne_aliahan_sombra` | La aprobada |
| Trono · Contour / Distance / Curves | `modo_trono_A/B/C` | La misma con otra técnica de contorno en planta |
| Sala DAC 6 (Z) · Box/Contour/Distance/Curves | `modo_dac6_*` | Sala DAC sin props ni antorchas |
| Terreno Snake Mountain · … | `modo_montana_*` | Terreno natural |
| Terreno Shrine Pier · … | `modo_muelle_*` | Estructuras construidas |

La «Trono de Aliahan (copia HD-2D)» que ya existía **no se modificó**.

## 3. Replicar desde el código

### 3.1 Requisitos

| Para | Hace falta | Probado con |
|---|---|---|
| Construir el visor | Python 3, Node | Python 3.13, Node 22.24.0 |
| Regenerar la sala | numpy, scipy | numpy 2.5.3, scipy 1.18.1 |
| Capturar y comparar | Playwright con Chromium, Pillow | Playwright 1.63.0, Chromium 159.0.8154.112, Pillow 13.0.0 |

### 3.2 Pasos, desde la raíz del repo

```
D=docs/crystallizers/03-stage/hd2d_sombreado/replicadores

python3 -I $D/sala_larga.py          # data/stage3_sala_trono.json -> data/stage3_sala_trono_larga.json
node $D/gen_modos.js                 # -> data/packs_modos.js
python3 tools/build.py               # -> data/packs.js, index.html, dist/viewer.html
NODE_PATH=$(npm root -g) node $D/capturar.js /tmp/tomas
python3 $D/comparar.py /tmp/tomas    # contra resultados/hashes.json
```

El origen `data/stage3_sala_trono.json` es, a su vez, reproducible con `node tools/export_trono.js`.

### 3.3 Qué debe salir

`sala_larga.py`:

```
extend: seam at row 96 open cells 78
extend: seam at row 156 open cells 78
extend: shape [252, 162] hero [82.5, 214.5] step 4.737
props: pillars 18 flights 3 boxes 192 guards 8
posts: 9 -> 7
round pieces {'column': 18, 'torch': 18, 'brazier': 12, 'post': 7}
```

`gen_modos.js` empieza con seis líneas `self-check, box vs deep room: <matriz> same 252x162`. Si alguna dice `DIFFERENT`, la sala
profunda y el adaptador de los modos no coinciden y no hay que seguir.

`capturar.js` toma 26 capturas y termina con `page errors 0`. Tarda unos 10 minutos en un Chromium sin GPU; lo lento son las
capturas que caminan (hasta 170 pasos).

`comparar.py` ignora las primeras 48 filas de cada captura (el contador de milisegundos cambia en cada corrida). Los hashes valen para
el mismo Chromium y ventana 1500×900; otra versión puede rasterizar bordes distinto. En ese caso comparar dos carpetas entre sí
(`comparar.py carpeta_a carpeta_b`) o contra `resultados/referencia/sala_sombreada.png`.

## 4. La cadena de pases

Palabras de [U] (A2110): Vessel → Coordenadas → expansión → composición → rompe-vóxel → luces, sombras y efectos → HD-2D. La
composición rompe el 3D simplificando las formas complejas, y rompe el 2D quitando las figuras geométricas regulares.

| # | Pase | Dónde está |
|---|---|---|
| 1 | Vessel (forma de DAC3) | `src/s3/shape.js` [Repo] |
| 2 | Modo A/B/C (opcional) | `E.s5.model.refine` [Repo], llamado desde `gen_modos.js` |
| 3 | Coordenadas: forma → sala de celdas | `src/s3/sala_dac.js` [Repo] |
| 4 | Expansión en profundidad | `sala_larga.py`, `extend` |
| 5 | Composición: props por regla | `sala_larga.py`, `props` |
| 6 | Rompe-vóxel: redondos y siluetas | `sala_larga.py`, `shapes`, `masonry`, `posts` (datos) · `src/s3/maqueta.js` (dibujo) |
| 7 | Textura HD-2D: tonos, contorno, sombras de contacto | `src/s3/maqueta_tex.js`, `src/s3/maqueta.js` |
| 8 | Luz: antorchas, mapa normal, tinte | `src/s3/luz.js` |
| 9 | Cámara | `src/s3/camara_v2.js`, `data/camara_v2.json` [Repo] |

Ejes de la sala: `x` a lo ancho, `y` filas (la profundidad; crece hacia la cámara), `h` altura. La unidad es la **celda**; una casilla
de DAC mide 3×3 celdas.

### Pase 3 · Coordenadas

`E.s3.salaDac.convert(S, P, orient, roomId, { cells: 3 })` [Repo]. La forma de DAC3 pasa a matrices por celda: `clase`, `altura`,
`soporte` (pie del muro), `caminable`, `paso` (bits N=1, S=2, E=4, O=8), `nivel`, `own`, `face`. Las alturas se multiplican por 3. El
trono de Aliahan queda en 132 filas × 162 columnas. El motor DAC3 no se toca (regla del proyecto).

Antes hubo un capítulo largo sobre cómo pasar a perspectiva. La regla que quedó y aplica aquí: **está prohibida la transformación
T = X/(1−k·X)** y cualquier sustituto de ella, y no se estira la imagen ni se aplica una conversión por partes.

### Pase 4 · Expansión en profundidad

Idea de [U] (A2092): copiar la sala, quitar el muro del fondo y pegar el tramo siguiente, dos veces. No es estirar (eso rompería la
fuga): es añadir.

`nuevo(x, fila, h) = viejo(x, fila − 60·k, h + 4,737·k)`, con k = 0, 1, 2. El paso 4,737 es la altura de la plataforma del trono, así
cada plataforma calza con la entrada del tramo siguiente.

| Filas de la sala nueva (252) | Salen de las filas (132) | Escalones que sube |
|---|---|---|
| 24–35 (muro del fondo) | 24–35 | 2 |
| 36–95 | 36–95 | 2 |
| 96–155 | 36–95 | 1 |
| 156–215 | 36–95 | 0 |
| 216–221 (muro del frente) | 96–101 | 0 |

El resto es vacío. En las filas 96 y 156 se abre el paso entre un tramo y la plataforma del anterior. El héroe baja 120 filas.

### Pase 5 · Composición: props por regla

Nada se coloca a mano uno por uno: cada familia sale de las matrices de la sala. Lo que sí está escrito para **esta** sala son las
medidas y el eje central.

| Familia | Regla |
|---|---|
| Alfombra | 24 celdas de ancho en el eje central, de la primera a la última fila de piso, ribete dorado de 1 celda |
| Pilares (18) | Cada mancha de muro dentro del piso con 6 celdas de alto o más: zócalo, capitel y antorcha en la cara sur |
| Braseros (12) | En los dos extremos de cada tramo de escalera (3 tramos), a ambos lados de la alfombra |
| Trono | Sobre la tarima del fondo: respaldo, paño rojo, asiento y dos brazos |
| Estandartes | Dos junto al trono; en los muros laterales, entre filas de pilares |
| Muro del frente | Almenas cada 8 celdas, abierto donde entra la alfombra |
| Guardias (8) | Una pareja por descanso; la del fondo va junto al trono |

Lecciones que llevaron aquí: alargar dio la profundidad que faltaba, pero la sala seguía siendo 3D+2D, «el método de PSX/PS2» [U]
(A2096). Convertir todo a billboards por filas se leyó casi igual desde el centro, y perdió la fuga vertical y la convergencia
lateral (A2097).

### Pase 6 · Rompe-vóxel

El problema: la forma visible era la caja de colisión levantada. Criterio de [U]: en pixel art los pilares nunca son cuadrados; la
escalera sí puede serlo. Las cajas reemplazadas quedan marcadas `old` y vuelven con la tecla 3.

**Sólidos de revolución de 12 lados** con perfil `[[z, radio], …]`. El ensanche de base y capitel sigue el perfil de pilar de la pauta
2.5D [Repo]: `r(d) = rs + (R − rs) · max(0, 1 − d/2,72)²`.

| Pieza | Medidas (celdas) |
|---|---|
| Columna | R = 4,0 · base 3,7 · fuste rs = 2,8 · hiladas de ladrillo entre z = 3,52 y H − 4 |
| Brasero | pie 1,8 → cuello 0,9 → cuenco de hierro 2,1; llama 3,2 × 4,0 a z = 3,55 |
| Antorcha | copa de hierro de 0,35 a 0,9 en la cara de su columna; llama 1,6 × 2,4 a z = 1,15 |
| Poste del frente | radio según el bloque que reemplaza; uno por lugar (de 9 quedan 7) |

- La huella de cada columna se pinta como piso (`flat`), para que la columna redonda se apoye en él. Las matrices no cambian.
- **Siluetas planas:** estandarte en punta; emblema en rombo (ancho lineal con la altura); respaldo del trono en arco,
  `inset(t) = 0,5 · (1 − √(1 − t²))`.
- **Llamas:** un dibujo de 12 × 16 píxeles, cuatro colores, plano y mirando a la cámara. No se animan.
- **Sombras de apoyo:** elipses `(Δx/rx)² + (Δy/ry)² < 1` en texeles bajo piezas y figuras, en vez de rectángulos.
- El desenfoque de lo lejano queda apagado: convertía el dibujo en mancha.

Resultado (A2102): quita sensación 3D sin tocar cámara ni paleta.

### Pase 7 · Textura HD-2D

Un **texel** es un cuadrado sobre la cara, en coordenadas del mundo: 16 por baldosa de textura de 4 celdas (0,25 celdas). El sprite
usa el mismo tamaño (16 × 16 texeles sobre 4 × 4 celdas). Por eso el piso, los muros y los personajes tienen el mismo grano cerca y
lejos. Nota: la baldosa de textura (4 celdas) no coincide con la casilla de DAC (3 celdas); es una decisión pendiente.

**Tonos planos** (tecla 1, idea de [R] tras mirar Guilty Gear Xrd y 3D en pixel art, A2098 y A2099). Cada color `c` de cara tiene una
rampa; `mezcla = c·k·(1−a) + destino·a`:

| Nivel | k | Mezcla hacia | a |
|---|---|---|---|
| +2 canto | 1,35 | crema (255,236,190) | 0,18 |
| +1 luz | 1,18 | crema | 0,10 |
| 0 base | 1 | | 0 |
| −1 sombra | 0,74 | violeta (52,40,92) | 0,14 |
| −2 sombra honda | 0,52 | (40,30,80) | 0,22 |
| L tinta | 0,36 | (30,24,40) | 0,50 |

Tapa = base; frente = −1; costado = −2.

**Dibujo del texel** (`flatLevel`), por posición en el mundo, igual para todas las salas:

- Piso y tapa de muro: juntas en el borde de cada baldosa (−1) con una línea clara al lado en el piso (+1); tres dibujos de grieta en el
  22 % de las baldosas.
- Muros: hiladas de 8 texeles con ladrillos de 16, trabados; junta −1; fila superior clara (+1); grieta en el 10 % y esquirla en el 7 %
  de los ladrillos.
- Telas (alfombra, estandartes, trono): lisas.

**Contorno y canto** (tecla 2): un texel de tinta donde una cara cae a algo más bajo o en la silueta; un texel claro en el canto que
sobresale.

**Sombra de contacto** (heredada del pase de profundidad): una celda de piso junto a algo más de 3 celdas más alto se oscurece según
la distancia (factor 0,6 / 0,74 / 0,87 a 1, 2 y 3 celdas); junto a un escalón menor, 0,78. Con tonos planos se escalona en −1 y −2. Las cajas sin reemplazo (como el trono)
también oscurecen el piso alrededor.

**Pase de profundidad:** una **niebla** hacia (22,22,46) que crece más allá del héroe (máximo 0,62) está siempre activa en estas salas. Solo cambia colores; ningún punto se mueve.

### Pase 8 · Luz (solo iluminación: no mueve vértices, no es cámara ni T)

Cada pieza se ilumina como un **dibujo plano con relieve propio**: la orientación 3D de la cara no entra. La primera versión sí la
usaba y reforzaba el volumen (A2104, A2106). El cambio vino de leer cómo Wet Pixels ilumina recortes 2D [U la señaló; licencia MIT;
no se copió código].

```
zona     A = Σ max(0, 1 − d/R)²
relieve  r = AMB·(g·k) + Σ max(0, 1 − d/R)² · (g·v)/d
color    = tono del paso de r  ×  tinte según A
```

- `d`: distancia a cada luz. `R`: 28 celdas (antorcha), 27 (brasero). Son 30 luces: toda pieza redonda con llama.
- Punto de luz: 0,6 (antorcha) o 0,8 (brasero) de la altura de la llama sobre su base.
- `g`: pendiente del mapa normal 2D del texel. `v`: vector a la luz, solo sus dos componentes en el plano del dibujo (piso x,y · muro x,h · costado y,h).
- `k`: dirección fija de arriba a la izquierda: piso (−0,707, −0,707), muro (−0,707, 0,707), costado (0, 1). `AMB` = 0,36.
- Paso: `r > 0,85` → +2 · `r > 0,2` → +1 · `r < −0,2` → −1 · si no 0. El piso no pasa de +1.

**Mapa normal 2D, sacado del dibujo** (idea de [U]: «la aplicación real del mapa normal es la de obtener esos relieves en 2d»). Junta,
grieta, tinta y borde de silueta son **surcos**. El texel se inclina hacia un surco a 1 texel (peso 1) o a 2 texeles (0,3 en piso,
0,5 en muro). No hay imágenes de normales.

**Columnas:** se dibujan por texeles como un tambor de ladrillos: tono según el ángulo (frente claro, bordes oscuros), hiladas de 8
texeles trabadas, bisel por ladrillo, esquirlas; los postes llevan acanaladuras cada 6 texeles. El redondeo del tambor entra como parte
de su mapa normal, así las antorchas lo encienden por un lado. Esto quitó el facetado (A2108).

**Figuras:** el vecino vacío o de otro color hace de surco; la túnica lleva pliegues; nunca quedan más frías que el tono neutro.

**Tinte:** nivel `floor(√(A/0,8) · 23 + trama)`, de 24 niveles, con trama ordenada 4×4 para que no haya bandas. Paradas (multiplican
R, G, B):

| Posición | Multiplicador |
|---|---|
| 0 (lejos de toda llama) | 0,84 · 0,86 · 1,00 |
| 0,35 | 0,95 · 0,95 · 1,00 |
| 0,6 | 1,03 · 0,99 · 0,93 |
| 1 | 1,14 · 1,04 · 0,87 |

Con luz encendida se quita la luz pintada en la textura (los niveles +1 del dibujo pasan a 0): la pone el mapa normal.
**Escena sin antorchas** (terreno, sala DAC vacía): todo queda en el nivel neutro. Es nuevo y provisional [R].

### Pase 9 · Cámara v2

Cámara en perspectiva que **solo se traslada** con el héroe. No es T.

```
rx = x − xp        ry = h − eyeH        rz = (yp − y) + D·k
w  = −ry·sin β + rz·cos β
px = CX + f·rx / w
py = P  − f·(ry·cos β + rz·sin β) / w            eyeH = altura del piso del héroe + H·k
```

Valores `dq3` en un cuadro de 779 × 438: CX 389,5 · P 219 · f 989,1 · β 22,02° · H 8,711 · D 18,705 · k 4.

**Aviso:** estos valores son **provisionales**. La altura del sprite (48 px) y la fila de sus pies (270) que fijan H y D son supuestos
de [R] aceptados por [U] (29-dic), no medidos en el juego.

## 5. Modos A, B y C

Cambian solo el contorno en planta: A (Contour, suavizado de esquinas), B (Distance, campo de distancia desenfocado), C (Curves,
Voronoi). `gen_modos.js` parte cada casilla en 3×3, aplica `E.s5.model.refine` y convierte con una celda por sub-casilla.

**Regla de fijado** (elegida por [R], sin aprobar): quedan rígidos el vacío, las escaleras (con un anillo de una casilla) y las casillas
de ruta o bajo props. Con
la regla original (`RIGID=walk`, todo lo transitable fijo) casi no cambia nada.

**Regla de caminar adaptada** [R]: escaleras solo por el grafo de DAC3; plano libre; entre sub-niveles de una misma terraza, hasta el
límite de subida. El héroe se coloca en la zona conectada más grande.

| Escena | Técnica | Sub-casillas que cambian | Piso en la zona más grande |
|---|---|---|---|
| Trono (de 7.956) | A · B · C | 316 · 310 · 7 | 99,3 · 100 · 100 % |
| Sala DAC 6 (de 120.897) | Box · A · B · C | 0 · 1.905 · 11.485 · 6.684 | 90,5 · 90,7 · 91,0 · 90,9 % |
| Montaña (de 14.400) | Box · A · B · C | 0 · 52 · 776 · 373 | 77,9 · 98,6 · 98,6 · 78,0 % |
| Muelle (de 900) | Box · A · B · C | 0 · 42 · 357 · 60 | 31,1 · 31,0 · 33,7 · 30,4 % |

- **Los props no cambian** (ni deben): de 5.454 celdas bajo props, ninguna cambia de altura ni de clase. Son objetos declarados con
  posición fija; los modos remodelan solo las baldosas (A2111).
- **Trono:** cambian casi solo los bordes de peldaños; A y B quedan algo dentados.
- **Terreno natural** (montaña): donde mejor funcionan; B es el que más redondea.
- **Estructuras construidas** (muelle): B deshace la forma. El bajo porcentaje de piso conectado ya ocurre en Box.
- El contorno negro marca cada sub-escalón de una curva como una reja; sin contorno se limpia, pero se leen menos los niveles.

![montaña](resultados/05_modos_montana.png)
![muelle](resultados/06_modos_muelle.png)

Hojas restantes: `resultados/03_modos_trono.png`, `04_modos_dac6.png`, `07_contorno.png`.

## 6. Resultado recorrido

![recorrido](resultados/02_recorrido.png)

## 7. Comparación al ojo con el trono del remake de DQ3

Solo estilo, sin medir; las imágenes del juego no están en esta carpeta.

- **Se acerca:** personajes 2D sobre escenario 3D, luz cálida junto al fuego y zonas más oscuras lejos, relieve en muros y columnas.
- **Falta:** resplandor de las llamas y desenfoque (efectos); sombras grandes y blandas; el remake casi no delinea la arquitectura;
  su entorno es más liso y su piso y alfombra tienen reflejo (A2112).

Una medición anterior contra esa sala, hecha con los pases de pintura y antes de las formas redondas (A2100), repartió la diferencia en paleta ≈ 54 %, filtro ≈ 16 % y resto ≥ 30 %. [U] descartó el
cambio de paleta: las comparaciones son para perder la sensación 3D, no para copiar colores. Los bordes rectos (57 % de los bordes
fuertes, contra 35 % en el remake y 34 % en el original de SNES) no se arreglan con color.

## 8. Aplicarlo a una sala nueva

1. Obtener la forma de DAC3 y convertirla (`salaDac.convert`, `cells: 3`). Ver `gen_modos.js`, caso `dac6`.
2. Declarar los props en `adorno` (`carpet`, `boxes`, `sprites`, `round`, `flat`, `guard_pal`). `sala_larga.py` es el ejemplo, pero
   sus reglas suponen un eje central, alfombra y tarima: **no se generalizan solas**.
3. Poner `sombra: true` en el paquete. Las luces salen solas de las piezas redondas con llama.
4. Añadir el paquete en `tools/build.py` y un ejemplo en `src/modes.js` con `tronoHd2d: true` y `maqPack`.
5. Opcional: pasar por `refine` (A/B/C) antes de convertir.

Sin `adorno`, una sala se dibuja como antes: todo lo nuevo está condicionado a ese campo.

## 9. Problemas conocidos

- Los topes de las columnas de los costados se ven como discos planos; los postes del frente, como columnas cortadas.
- El 3D que queda parece venir de la fuga del piso y de los muros laterales, es decir, de la cámara.
- Las escaleras siguen cuadradas y el muro del fondo recto, a propósito.
- La luz ambiente sin antorchas y la regla de caminar de los modos son provisionales.
- Las teclas 1 a 6 actúan en todo el visor, también mientras se escribe en un campo.
- Abrir la sala sombreada tarda ≈ 2,4 s en un Chromium sin GPU (la copia anterior, ≈ 0,5 s) y cada paso del héroe redibuja lento.
- `data/packs.js` pasó de ≈ 347 KB a ≈ 723 KB.

## 10. Verificado y no verificado

**Verificado el 2-ene** (Chromium 159, ventana 1500×900, ignorando las 48 filas superiores):

- Los 29 ejemplos de Stage que ya existían en `main` salen iguales píxel a píxel en la rama, sin errores de página.
- La sala sombreada de la rama es igual píxel a píxel a la que aprobó [U].
- `sala_larga.py` produce las mismas matrices y props que la sala aprobada (cambian solo `id` y `label`).
- `gen_modos.js` produce las mismas 15 escenas que se entregaron.
- `dist/viewer.html` dibuja la sala igual que `index.html`.

**No verificado:**

- Los tests del repo (`tools/test_*.js`, `tools/ui/*`).
- Otros navegadores, GPU real, rendimiento sostenido.
- Los valores de cámara `dq3` (provisionales, arriba).
- El juicio de [U] sobre los modos A, B y C.

## 11. Archivos

| Archivo | Cambio |
|---|---|
| `src/s3/luz.js` | nuevo: la luz |
| `src/s3/maqueta.js`, `src/s3/maqueta_tex.js` | tonos, contorno, redondos, sombras, niebla; teclas 1 a 4 |
| `src/modes.js` | ejemplos nuevos; los anteriores no cambian |
| `tools/build.py` | módulo `s3/luz` y los dos paquetes nuevos |
| `data/stage3_sala_trono_larga.json`, `data/packs_modos.js` | nuevos, generados |
| `data/packs.js`, `index.html`, `dist/viewer.html` | reconstruidos |
| `docs/crystallizers/03-stage/hd2d_sombreado/` | este informe, resultados y replicadores |

## 12. Pendiente (decide [U])

- Regla de fijado de A, B y C.
- Contorno apagado en arquitectura y terreno.
- Fuego con efectos: bajar la luz a la mitad y compensar con antorchas (pospuesto).
- Textura: ¿8 px por baldosa? ¿3 celdas por casilla o 2?
