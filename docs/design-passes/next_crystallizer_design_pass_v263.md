<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v263.md | created_at: 2026-11-12T15:27:25.770164Z -->

# Design pass v263 — fotogramas de [U]: el grupo cruza por la escalera norte del dragón; v2 corregida (v3); fuente de verdad del remake y entrada del pipeline (2026-11-12, ~12:45)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Repo] docs en el repo (rama `docs/najimi-floor2-ref`, PR #92).

## 1. Qué se pidió
[U] (12:23): «voy a simplificarlo»: envía 3 fotogramas de cómo el héroe parte de la habitación 202 (G1) y cruza por el dragón (cuadro 1 ≈ 1:33 según la barra de progreso, cuadro 2 = 1:38, cuadro 3 sin marca de tiempo). Añade: si quisiéramos replicar un mapa exacto del remake habría que generar su «mapa» como fuente, porque contiene la verdad de qué zonas son caminables y cuáles no; el resto es «dressing up» y definir bien fondos y obstáculos. Y pregunta: «¿quieres cambiar la regla de pasar de mapa viejo a mapa de remake?».
Los fotogramas son del piso 2 (desarrollo, no ciego); son anteriores a los del repo (0137 en adelante) y no están en él. Copias en `scratchpad/f2ref/u_*.png`.

## 2. Lo que se ve en los fotogramas (VERIFICADO a ojo, ampliando)
- Cuadro 1 (G1, el grupo en el centro, tótem tallado a la derecha, hexagrama abajo a la derecha; flecha del minimapa al sur): en el borde oeste de G1 el dragón está sobre un plinto escalonado enorme, con braseros sobre los escalones. A su lado hay DOS huecos con parapeto bajo, postes y pasamanos diagonal: uno al norte del plinto (noroeste de G1) y otro al sur (suroeste). El suelo de G1 queda separado del plinto por un reborde diagonal.
- Cuadro 2 (1:38; flecha al oeste): el grupo baja por el hueco norte; el parapeto delantero tapa parte de los personajes. El hueco cabe ~3 personajes juntos (a ojo ~2 H de ancho, no medido; la escalera central ≈ 4 H).
- Cuadro 3 (flecha al oeste): el héroe ya está en el suelo claro de la sala del oeste, al norte-oeste del plinto (a ojo), detrás del dragón respecto de la cámara.

## 3. Corrección de mi v2 (v262)
En `topo_e202_v2.png` dibujé como «escalera lateral con braseros» el plinto escalonado del dragón: error. Con los fotogramas, el plinto es sólido (B, la «pared propia con estatua» de [U]) y las escaleras son las dos de los huecos con parapeto, una al norte y otra al sur del plinto: son los «pasillos dobles» de [U] (lectura de [R], confianza media). Hoja nueva: `scratchpad/f2ref/topo_e202_v3.png` (entregada). La v2 queda reemplazada.
NO verificado: que la escalera sur lleve también a la sala del oeste; el nivel de la sala del oeste respecto de G1; las posiciones en tiles; la segunda escalera de la derecha de v261 (probablemente era una de estas, sin confirmar).

## 4. Fuente de verdad y entrada del pipeline
[U]: replicar el remake exacto exige su mapa como fuente (verdad de lo caminable y no caminable); lo demás es vestido y fondos y obstáculos.
Postura de [R] (a decidir por [U]; toca el Ancla): NO cambiar la entrada de mapa viejo a mapa del remake.
- Son dos verdades distintas: para el pipeline, la verdad de lo caminable es la del mapa viejo; la del remake solo vale para replicar el remake (A117: ensancha el paso ≈ 3×, sube G1 como plataforma, duplica el pasillo).
- Con el mapa del remake como entrada, la prueba de Generación desaparece (no habría nada que decidir) y queda solo la de Capacidad (vestir un terreno dado).
- El minimapa del remake no trae alturas ni escaleras ni lo que es rojo (a ojo): da el plano caminable, no la escena.
- Uso propuesto: el minimapa 4F es ORÁCULO de desarrollo en el piso 2 (para comprobar la lectura de verde y azul del mapa viejo), no entrada ni salida.
- Si [U] quería otra cosa (p. ej. un paso intermedio «mapa viejo → mapa tipo remake» antes de vestir), se discute aparte: no lo asumo.

## 5. Pendiente
- [U]: decidir lo del §4 (cambiar o no la entrada) y corregir `topo_e202_v3.png`.
- [R]: leer el terreno caminable del piso 2 completo (mapa viejo frente al minimapa 4F), contar los pasos entre pilastras y los huecos con escalera del remake. Sin código ni CC.
- Mantener: A114 (regla de las pilastras) sigue sin verificar.

► A118 · R1.3 · fotogramas de [U]: el grupo baja de G1 por la escalera norte del dragón (hueco con parapeto bajo y pasamanos, ~2 H de ancho a ojo), el parapeto delantero tapa parte de los personajes (T verde con rojo encima, en juego y no solo a la vista) y sale a la sala del oeste
► A119 · R1.3 · corrección de [R]: lo que v2 llamó «escalera lateral con braseros» es el plinto sólido del dragón (B); las escaleras son dos, al norte y al sur del plinto (los «pasillos dobles»); la sur no está recorrida
► A120 · R1.3 · [U]: replicar el remake exacto exigiría su mapa como fuente de lo caminable; lo demás es vestido, fondos y obstáculos; [R] propone mantener el mapa viejo como entrada y usar el minimapa del remake solo como oráculo de desarrollo (pendiente de decisión de [U])
◇ T20 · probar solo la mitad «vestido» (Capacidad aislada) con el mapa del remake como entrada, para medir qué aporta el vestido sin la decisión del terreno
