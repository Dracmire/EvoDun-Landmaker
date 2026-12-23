# OT2 pares: resultados de la etapa A

Solo numeros. Generado por `tools/vista/ot2/pares.py` (hojas en `tools/ui/out/ot2_pares/`, no se versionan).
Etapa A = pasos 1 a 3 en dun_0052 -> dun_0069 y el paso 6. Los pasos 4 (h y f/W por escena) y 5 (cierre) son de la etapa B: no corrieron.

## Paso 1: recorte e interfaz (grupo de las 7 tomas dun_*)

| tomas | tamano | recorte (x0,y0,x1,y1) | W x H usados | interfaz (parte del cuadro) | columnas de barra de scroll |
|---|---|---|---|---|---|
| 7 | 779x438 | 8,0,769,438 | 761 x 438 | 0.090 | 10 |

## Paso 3: fuga de las lineas del suelo por toma (`fuga` del comprobador, ventanas automaticas en la parte baja)

| toma | banda de filas (fraccion de H) | ventanas | fuga x | hy |
|---|---|---|---|---|
| 0052 | [0.5, 1.0] | 197 | 417 | -335 |
| 0052 | [0.5, 0.8] | 157 | 391 | -136 |
| 0052 | [0.65, 0.92] | 124 | 403 | -165 |
| 0069 | [0.5, 1.0] | 254 | 291 | NO SE PUEDE (ajuste degenerado: hy = 44832) |
| 0069 | [0.5, 0.8] | 183 | 326 | NO SE PUEDE (ajuste degenerado: hy = -181779) |
| 0069 | [0.65, 0.92] | 158 | 678 | NO SE PUEDE (ajuste degenerado: hy = 36327) |

Comprobador, ventanas puestas a mano: 0052 (391, -99), 0069 (389, -101).

## Paso 2: el par 0052 -> 0069

Origen de cada fila: arranque SIFT en coordenadas de suelo (hy en rejilla de 20 px) o camara neutra (k 1, sin desplazamiento); afinado por correlacion local de contraste.
Con region = casco de los inliers SIFT + 10 px (sesgada a favor: la region sale de lo que ya calza), o cuadro entero bajo el horizonte.

| inliers/calces SIFT | origen hy -> hy | k | dp | dq | puntaje | parte explicada | r | region |
|---|---|---|---|---|---|---|---|---|
| 9/48 | -420 -> -421.0 | 0.946 | 0.018 | 0.000363 | 0.772 | 0.99 | 0.764 | hull of SIFT inliers + 10 px |
| 11/68 | -20 -> -17.0 | 1.263 | 0.163 | 0.000720 | 0.634 | 0.84 | 0.611 | hull of SIFT inliers + 10 px |
| 11/75 | -60 -> -54.0 | 1.191 | 0.136 | 0.000647 | 0.594 | 0.68 | 0.587 | hull of SIFT inliers + 10 px |
| 10/70 | -40 -> -32.0 | 1.246 | 0.156 | 0.000645 | 0.576 | 0.69 | 0.576 | hull of SIFT inliers + 10 px |
| 9/75 | -120 -> -120.0 | 0.037 | 0.345 | 0.002553 | 0.115 | 0.00 | 0.099 | hull of SIFT inliers + 10 px |
| 0/0 | neutro -300 -> -300.0 | 1.000 | 0.000 | 0.000000 | 0.105 | 0.05 | 0.055 | whole frame below the horizon |
| 0/0 | neutro -60 -> -60.0 | 1.000 | 0.000 | 0.000000 | 0.105 | 0.05 | 0.055 | whole frame below the horizon |
| 0/0 | neutro -150 -> -150.0 | 1.000 | 0.000 | 0.000000 | 0.105 | 0.05 | 0.055 | whole frame below the horizon |

Tabla del GO §4 (comprobador, entradas a mano, r sobre el medallon): central k 1,105 dp 0,114 dq 0,000622 r 0,803; derecho k 1,099 dp 0,874 dq 0,000638 r 0,716; hy -100.

Los valores del comprobador puntuados con ESTE objetivo (cuadro entero bajo el horizonte):

| medallon | k | dp | dq | puntaje | parte explicada | r |
|---|---|---|---|---|---|---|
| central | 1.105 | 0.114 | 0.000622 | 0.103 | 0.04 | 0.083 |
| derecho | 1.099 | 0.874 | 0.000638 | 0.189 | 0.12 | 0.187 |

## Paso 6: controles negativos (mismo codigo; anchos igualados al de la primera toma)

| par | W x H (A / B) | arranques SIFT con >= 8 inliers | mejor puntaje | parte explicada | r | notas |
|---|---|---|---|---|---|---|
| 13_vs_v19 | 1321 x 634 / 1321 x 744 | 2 (maximo de inliers en cualquier hy: 8) | 0.075 | 0.00 | 0.011 | one shot of its source: crop by uniform edges only, interface NOT detected; one shot of its source: crop by uniform edges only, interface NOT detected; arranques SIFT descartados (region < 300 px tras afinar): 2 |
| dun0069_vs_02 | 761 x 438 / 761 x 429 | 7 (maximo de inliers en cualquier hy: 13) | 0.072 | 0.01 | 0.016 | crop and interface from the group of 7 shots of the same source; one shot of its source: crop by uniform edges only, interface NOT detected; arranques SIFT descartados (region < 300 px tras afinar): 5 |

Par 0052 -> 0069 para comparar, mismo codigo (arranques SIFT descartados: 1): SIFT maximo 11 inliers, arranque neutro: puntaje 0.105, r 0.055.

## Tiempos (s)

import checker (runs the hand-set run) 11.2, step 1 clean 0.1, step 3 vanishing lines 46.4, step 2 pair 0052-0069 16.3, step 6 controls 65.1
