<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v261.md | created_at: 2026-11-12T14:42:57.063765Z -->

# Design pass v261 — topología de e202 (piso 2): zonas G0 / T / G1, escalera en el paso y tótems como overlay (2026-11-12, ~12:10)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Repo] docs en el repo (rama `docs/najimi-floor2-ref`, PR #92).

## 1. Qué se pidió
«Procede» ([U], 11:38): empezar por la topología del piso 2, desde e202 (zonas verde / azul / tránsito, con niveles). Trabajo de [R] sobre material que ya está en el repo (piso de DESARROLLO, no ciego): tomas 0202, 0204, 0206 y el minimapa de 0202, y el recorte del mapa viejo (683 × 933 px). Sin CC y sin código.

## 2. Lectura de la toma 0202 (a ojo, [R])
Hoja: `scratchpad/f2ref/topo_e202.png` (copia entregada a [U]).
- G0, plaza baja (sur): el salón con columnas; en la toma queda en la franja inferior.
- T, escalera: ~5 peldaños visibles, entre dos muros laterales; ancho ≈ 150 px con el héroe ≈ 35 px (±5) → ≈ 4 H (±1) a ojo.
- G1, descanso alto (norte): suelo con hexagrama donde está el grupo, y el patio detrás; sube por la escalera.
- B: fondo lejano (edificios y cielo), muro derecho y, a la izquierda, una terraza con una estatua de dragón y escalones propios (¿transitable? sin confirmar).
- R (overlay): dos tótems altos (pilares tallados) a ambos lados del arranque alto de la escalera, y dos bloques de piedra escalonados en primer plano, abajo a la izquierda y a la derecha.
- Las tomas 0204 y 0206 son el mismo lugar visto desde el salón: en 0206 el héroe está en el hexagrama del salón ANTES de la escalera, que sube al norte hasta los dos tótems, y se ve otro hexagrama arriba, en el descanso; en 0204 los «pilares dorados» del mapa viejo son pilares de piedra escalonados (props, no suelo). La cámara mira al norte en las tres.

## 3. Correspondencia con el mapa viejo (hipótesis; la posición exacta en tiles NO está verificada)
- G0 ↔ el salón del este con 3 pares de columnas doradas (≈ 7 tiles de ancho, de y ≈ 523 a 740 px del recorte).
- T ↔ el paso de ≈ 1 tile (17 px) entre dos pilastras sobre una banda de muro (y ≈ 452–523 px).
- G1 ↔ la sala norte con el icono verde (≈ 5,3 × 8 tiles).
- R ↔ las pilastras del paso (pies sobre las bandas de muro a cada lado = azul: cumple A112).
- Los dos bloques de primer plano: sin fuente clara en el mapa viejo (hipótesis: extremos de las bandas de muro).
- Apoyo: el minimapa de 0202 pone la flecha en el límite entre el salón de columnas y la sala norte, mirando al sur (el grupo baja por la escalera); [CC] (v249) ya sospechaba que la terraza del remake era «la sala de arriba». Minimapa muy pequeño: confianza media.

## 4. Hallazgos
1. El héroe de 0202 está en G1, al norte de la escalera, no en la garganta; e202 debe colocarse en la sala norte, sobre el eje del paso a 2–3 tiles al norte de él (hipótesis).
2. La escalera sube al norte, hacia el lado del flujo / meta (coincide con V2: e202 «entry → exit», yaw 0).
3. Ancho: el paso del mapa viejo mide ≈ 1 tile (≈ 1,4 H con el héroe en 0,72 tile, v231); la escalera del remake ≈ 4 H a ojo: el remake ensancha el paso ≈ 3× (es la expansión horizontal de T17).
4. Relieve: ~5 peldaños = una escalera de micro-terrazas entre G0 y G1; el desnivel total no se puede medir con fiabilidad en una sola toma.
5. Por qué falla el visor en e202: sala plana, héroe en la garganta de 1,3 H, sin escalera ni tótems; el verde de e202 es la sala + el paso como un solo plano.

## 5. Regla candidata (hipótesis, sin verificar)
«Un paso de ≈ 1 tile entre dos pilastras sobre una banda de muro es una escalera (T) que sube hacia el lado del flujo o de la meta; se ensancha hasta ≈ 4 H; las dos pilastras pasan a overlay rojo con los pies en las bandas de muro (azul).» Por verificar: cuántos pasos con pilastras hay en el mapa viejo del piso 2 y si cada uno tiene escalera en las tomas del remake (0145 y 0147 muestran escaleras; 0204 / 0206 son este paso).

## 6. Pendiente de [U]
Confirmar la lectura: el héroe de 0202 está en el descanso al norte de la escalera, y la escalera sube al norte desde el salón de columnas (en mi lectura el minimapa es pequeño). Y si la terraza de la estatua de la izquierda se puede pisar.

► A113 · R1.3 · e202: el remake pone en el paso de 1 tile entre dos pilastras una escalera de ~5 peldaños (≈ 4 H a ojo; el mapa viejo ≈ 1,4 H) que sube al norte desde el salón de columnas (G0) hasta una sala alta (G1); los dos tótems son las pilastras con los pies en las bandas de muro, y el héroe de 0202 está en G1 al norte de la escalera, no en la garganta
► A114 · R1.3 · hipótesis de regla: un paso de ≈ 1 tile entre dos pilastras sobre banda de muro = escalera hacia el flujo, ensanchada a ≈ 4 H, con las pilastras como overlay rojo con los pies en el muro; por verificar en los demás pasos del piso 2
