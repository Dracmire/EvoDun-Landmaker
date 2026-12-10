<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v230.md | created_at: 2026-11-11T17:03:10.006666Z -->

# Design pass v230 — Método de M6 replanteado por [U]: topología → cerramiento → verticalidad → POI (2026-11-11, ~14:20)

Etiquetas: [U] usuario · [R] revisor (yo) · [Ref] material de referencia · [Repo] código o docs en el repo (main `e882c5c`) · [CC] informe de CC.

## 1. Lo que dice [U] (14:01), en sus palabras resumidas
1. **Topología.** Sin pilares ni personajes, el mapa viejo tiene UN piso con UN mini nivel: una terraza cuadrada única y, dentro, una sola sub-terraza (el trono). El relieve caminable es todo el cuadrado a ese nivel, porque todavía no tiene límites.
2. **Cerramiento.** Al insertar muros y pilares: los muros siguen el contorno de la sala menos las entradas, porque por defecto un interior está amurallado salvo que se creen espacios abiertos (un balcón). Los pilares están claramente definidos y su SOMBRA dice qué tan altos son. Hasta aquí todo es caminable salvo paredes y objetos.
3. **Verticalidad.** La verticalidad define cómo es la sala: más verticalidad vuelve pequeños a los personajes y largos a los pilares. Probar varias instancias; pero en mapa ciego el criterio más importante es que los pilares se lean con su sombra, porque las sombras dan profundidad.
4. **POI.** El POI está en el título (sala del trono): el trono va en el lugar más importante, al centro y arriba de la sub-terraza; en un desarrollo más lujoso, sobre más sub-terrazas: se eleva el POI para darle jerarquía visual. Cuando no hay flujo A → B se busca un POI C y el flujo es A → C; a veces C pesa más que B: aunque hubiera otras puertas, el flujo va al POI.
[U] pide una técnica o reflexión de metodología y que reconsidere el plan.

## 2. Verificación [R]
VERIFICADO [Repo]:
- README del trono (§Heights): TODO el relieve más allá de «suelo 0 / estrado + banda norte 5» es del REMAKE: los 3 peldaños de la alfombra y los 2 del estrado figuran como «el NÚMERO está MEDIDO (en el remake), el lugar es SUPUESTO». El mapa viejo solo muestra el estrado (línea roja + reborde en L + suelo distinto en la banda norte). [U] tiene razón: el mapa viejo es una terraza + una sub-terraza.
- `orient.js:29-33`: el orden es entrada→salida primero y POI después, y el POI solo se mira en la ÚLTIMA zona de la ventana (`k === rooms.length - 1`). Con una sala de una sola zona (el trono) coincide con el principio de [U]; con una sala con puerta de entrada y de salida, la puerta gana al POI: es lo contrario de lo que [U] dice.
- Sombras: la única sombra del visor es una elipse de contacto bajo los billboards (`objects.js:44`); los volúmenes (pilares, muros) no proyectan sombra. Todo el atrezo dorado usa `shadow: false`. Pilares legibles con su sombra, como pide [U], no se puede hoy.
NO VERIFICADO: si las cintas pueden pintar tiles fuera de `path` (una sombra de suelo como calcomanía); la longitud de la sombra de los pilares del original medida en píxeles; que castle_scenario admita rejilla de 16 px (CC: segundo desfase 0,169 contra 0,121).

## 3. Lo que corrijo de mi plan [R]
- En el Paso 0 medí contra MAPA 1 como si fuera «la verdad del mapa viejo». No lo es: mezcla lo que muestra el viejo (1 terraza + estrado) con detalle medido en el remake. Por eso concluí que «el relieve del trono no se deduce»: era una falsa alarma; lo que falta deducir es UN estrado, y el original ya trae sus pistas.
- Mi partición M6a / M6b se pensaba de píxeles a relieve. Se retira: D-M6-a queda obsoleta. El método de [U] es semántico y de lo grueso a lo fino.
- Aprendo del método: no hace falta clasificar muros por color; basta caminable / no caminable + entradas, y el contorno da los muros.

## 4. Método reconsiderado (capas, cada una validada antes de pasar a la siguiente) [R, sobre lo dicho por [U]]
| Capa | Qué decide | De dónde sale | En el trono |
|---|---|---|---|
| T0 Ficha de la escena | tipo de lugar (interior / exterior) y POI nombrado | título o nombre de archivo, con una tabla chica | «sala del trono»: interior, POI = trono |
| T1 Topología | una terraza = la huella caminable; sub-terrazas solo donde hay borde visible | región caminable de la imagen; rebordes y líneas | 1 terraza + 1 sub-terraza (estrado) |
| T2 Cerramiento | interior: muros por el contorno menos las entradas; exterior: otra regla | contorno de T1; entradas = aberturas (puerta, escalera) | muros N, O, E; entrada al sur |
| T3 Verticalidad | pilares (sprite + sombra) y altura relativa; la verticalidad es un parámetro con barrido de 3 instancias | sprite y sombra del original; criterio ciego: el pilar se lee con su sombra | 6 pilares |
| T4 POI y jerarquía | el POI se eleva sobre una sub-terraza (más tiers si el lugar es más rico); el flujo va al POI | T0 y la ubicación del foco | trono arriba y al centro |
| T5 Relieve extra | solo con pista visible; sin pista, plano | rebordes | ninguno en el trono |

## 5. Plan
- **Paso 1 (prototipo en una copia, nada en el repo):** reconstruir el trono con T0–T4 solo desde el original SFC y el título; comparar con el trono aceptado (se espera que difiera en los peldaños de la alfombra, que son del remake); mostrar 3 instancias de verticalidad.
- **Paso 2 (ciego interior):** el mismo código, sin tocarlo, sobre `old/castle_scenario.png` (otro salón del trono con jardines abiertos, mismo tipo de lugar, otra distribución).
- **Paso 3 (ciego exterior):** `elven_village` (rebordes, T5) y rimuldar (agua alrededor de un islote).
- **Huecos que son decisión de [U] cuando lleguen:** (a) sombra proyectada de los volúmenes (el visor no la tiene; opciones: calcomanía en el suelo, si las cintas lo permiten, o un cambio de motor); (b) el orden POI antes de puerta en `orient.js` (archivo PARADA); (c) la tabla de tipos de lugar.
Estado: propuesta, sin pegar a CC; pendiente del visto bueno de [U].

► A075 · R1.3 · [U] replantea M6 como gramática semántica por capas (topología → cerramiento → verticalidad → POI); el relieve del mapa viejo del trono es 1 terraza + 1 estrado y el resto de MAPA 1 es del remake; faltan en el visor la sombra de los volúmenes y la prioridad POI > puerta en `orient.js`
