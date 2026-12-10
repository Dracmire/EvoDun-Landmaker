<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v235.md | created_at: 2026-11-12T00:04:30.964695Z -->

# Design pass v235 — Mapa ciego identificado (Torre de Najimi) y decisión sobre la tarima del POI (2026-11-11, ~21:30)

Etiquetas: [U] usuario · [R] revisor (yo) · [Repo] código o docs en el repo (main `e882c5c`) · [CC] informe de CC.

## 1. Lo que dice [U] (21:00)
1. El mapa ciego es la **Torre del Soñador, también llamada Najimi Tower**. Anexa la hoja con todos los pisos y un video con capítulos: planta baja (sótano) 0:45–1:12, primer piso 1:13–1:35, segundo piso 1:35–2:16, tercer piso y área superior 2:16–2:59.
2. «Elevar el POI no funcionó.» En el remake el rey está sobre una tarima, muy baja: ni media terraza, quizá un escalón de terraza (0,3). Las subterrazas de DAC y de los otros mapas tenían esa misma diferencia. Toma mi recomendación: «tal vez la tarima es solo una calcomanía o billboard».
Decisión [U] (con «tal vez»): el POI no sube como terreno; la tarima baja se resuelve como prop. Queda por confirmar con la ablación (A1 del Paso 2).

## 2. Lo que verifiqué [R]
VERIFICADO (de la hoja adjunta, medida por mí):
- Es la hoja del hack **«Dragon Quest 3 Remix»** (leyenda de la hoja: items y salidas «A – To Promontory Cave, B – To Forest, C – To Aliahan»), NO el SFC original. [Repo, README del trono] ya dice que `castle_scenario` es ese mismo hack, otra sala distinta a la real.
- A tamaño nativo: 1500 × 2986 px, 9 recortes; el tile viejo es de **16 px** (autocorrelación: período dominante 16 en y en todas las piezas; en x 16, o múltiplos). Tamaños en tiles viejos:
  | Pieza (en la hoja) | Tiles | Qué se ve |
  |---|---|---|
  | arriba izquierda | 29 × 34 | cima: terraza octogonal con una cámara de alfombra roja al centro, cielo |
  | arriba derecha | 29 × 55 | piso con muros en laberinto, cielo |
  | centro izquierda | 43 × 62 | patio simétrico con pasto, 5 estatuas, puerta sur |
  | centro derecha | 43 × 58 | piso con particiones, antorchas, 3 pares de columnas doradas al este, plaza sur y fachada |
  | abajo | 70 × 54 | sótano con agua, pasillos con antorchas, leyenda A/B/C |
  | abajo derecha | 15 × 18 | cuarto pequeño de alfombra roja |
- La pieza «centro derecha» tiene cielo arriba, un laberinto de salas partidas por bandas de muro gruesas (con su cara frontal dibujada), pilastras, antorchas, losetas cuadradas en el suelo e iconos verdes (¿escaleras o NPC?, sin decidir).
NO VERIFICADO:
- Qué pieza es cada capítulo del video: mi lectura es sótano = abajo, primer piso = centro izquierda, segundo = centro derecha, tercero = arriba derecha, área superior = arriba izquierda. [U] debe confirmarla. No pude abrir el video (YouTube no se dejó leer).
- **Que el piso del hack tenga la misma disposición que el del remake.** Para el trono el par original | remake era la misma sala; aquí el original es un hack. Sin esa correspondencia no hay prueba de «parece al remake»; solo de «sale una escena plausible». Una sola toma del remake del piso lo aclara.
- Qué pieza es `old/tower_scenario.png` y `pairs/p_20261029_192214_tower_hall_orig_remake.png` del repo (las imágenes no están en el repo).
Conversión [R] (verificable con el README): 1 subnivel = 0,21 H (README del trono, leyenda de `map1.txt`) y `tilesPerH` 1,5 (README / `modes.js`), o sea 0,315 tiles ≈ los «0,3» de [U]. La elevación que hizo CC en el Paso 1 era exactamente ese escalón; lo que falló es la forma (bloque de terreno que tapa lo de atrás en diagonal).

## 3. Decisiones de plan [R]
- **Piso elegido (por defecto, [U] puede cambiarlo): el segundo (centro derecha).** Razones: es un dungeon con salas y particiones (no un salón del trono), tiene pilares, antorchas y una plaza de entrada, y es el capítulo con más metraje (41 s).
- **Pieza grande:** 43 × 58 tiles viejos (86 × 116 de visor) contra 17 × 13 del trono. Implica zonas (salas): se añade la capa H al pipeline y se evalúa una ventana de 2 salas.
- **Paso 2 = Parte A (trono, ≤ 20 min) + Parte B (piso ciego, ≤ 60 min).** A: ablación del POI al nivel del estrado, tarima como calcomanía y / o billboard, criterio S4b y caminata con 6 H (lo que no se midió en el Paso 1b). B: primer intento con reglas congeladas, hashes, luego cambios declarados.
- **Juicio:** [U] captura 3–5 tomas del remake del segundo piso (entrada, pasillo central, sala del medio, pasillo de columnas) y las guarda sin dárselas a CC hasta que congele. Una de ellas, antes, para comprobar la correspondencia.
- La escala NO se le da a CC: la mide (hueco 8).

## 4. Abierto
- [U]: confirmar piso (segundo) y la lectura de la hoja; una toma del remake para la correspondencia; pegar `claude/stage_m6_paso2_go.md` con `najimi_piso2.png`; limpieza de atribución (v232); mergear #91.
- Si la ablación confirma la causa: la regla T4 de la plantilla («el POI se eleva») pasa a «la jerarquía del POI va como prop (tarima), no como terreno». No se toca hasta tener A1.
- Contrato de M6 (a / b / c): pendiente de [U], después del Paso 2.
- Heredado: criterio de oclusión; `CLAUDE.md`; ramas `stage-throne-volumes` y `stage-throne-dress`; Ancla v2; M2d, T02, T05/T11, T13, T14; T17; DAC aparcado.

► A080 · R1.3 · Mapa ciego = piso 2 de la Torre de Najimi (hoja del hack Remix, 16 px por tile, 43 × 58 tiles); la tarima del rey (≈ 0,3) equivale a 1 subnivel y pasa a prop (calcomanía o billboard), no a terreno; hace falta una toma del remake para saber si el hack coincide con el remake
