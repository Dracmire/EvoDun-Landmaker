<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v241.md | created_at: 2026-11-12T02:12:28.488132Z -->

# Design pass v241 — Revisión del Paso 3a (comparación contra el remake, Najimi piso 2) (2026-11-11, 23:10)

Etiquetas: [U] usuario · [R] revisor (yo) · [Repo] código o docs en el repo (main `e882c5c`) · [CC] informe de CC.

## 1. Qué entregó CC [CC] (no reproducido: su entorno)
- Sin `src/`: escenas desde una copia limpia de `main`; tomas por `git fetch` + `git archive` de la rama del #92, 14 archivos con sus sha256; nada en el repo; hojas solo en `tools/ui/out/m6/` (`p3a_n143`, `n137`, `c156`, `m206`, `x149`, `e202`, `h204`, `p214`).
- Q1: cargó el pack por «Your images» con `maxnode` 12 del manifest (no probó el campo en blanco). Q2: las 12 zonas = 10 salas + la 11 (celdas de columna, 8 × 2×2 = 32 tiles) + la 12 (muro); ninguna es cielo. Q3: el cierre de 6 H lo HEREDÓ del 1b; lo aplicó como bandas de 2 tiles en el fondo y los dos laterales de la caja de la ventana; la elección del lado «fondo» según el yaw es interpretación suya. Barrido H = 0 / 2 / 4 / 6: vacío idéntico en las 8 escenas; los volúmenes se aplican pero los muros gruesos del terreno ya cierran: la menor H que basta es 0. Q4: ventana = sala de cada toma.
- Asignación toma → sala (método, confianza): 0143 y 0156 con minimapa (alta; confirma a [R]); 0145 alta; 0206 y 0202 media (0202: paso al salón este, pilares del paso, no de la sala); 0204 media (6 columnas doradas); 0208, 0137, 0149 / 0153 y 0214 baja; 0147 y 0158 FUERA.
- Lecturas: 6 de 8 escenas miran a otro lado que el remake (yaw 180 en 5 de ellas, 270 en 2, 90 en 1); primer plano en la escena 43–78 % contra 5–35 % a ojo en el remake; fondo del remake 0–12 % (umbral y a ojo) contra vacío de 0,2–2,6 % en la escena; no hay capa F; billboards 0–3 %.
- Diagnóstico X: tiles `path` > 35 % con y sin cada pieza: con todo 44 de 49 (n143), 31 de 52 (x149), 13 de 13 (h204), 14 de 47 (p214); sin `planes` empeora (49, 47, 13, 36); los volúmenes no cambian nada; lo que tapa es el relieve (muros del mapa viejo como terraza de ≈ 3 tiles de alto y 2 de grueso).
- Clases: muros como masa, yaw y primer plano = (b); cielo y pasto = (e); hexagramas, cofres, estatua, linternas = (c); escaleras, rellanos, balaustradas bajas y tamaño de pilares = (a); colores y losas = (d); ancho del pasillo (8 H contra 4–5 H) sin clasificar.
- Lectura de CC: ninguna escena se reconoce como su sala (c156 parcial; el resto no). Paradas: ninguna; ~50 min (tope 45).
- No probó: `maxnode` en blanco, caminatas de 45 fotogramas (un fotograma por escena), `stage_readings.js` y `m4c_golden.js` (cifras del remake a ojo; el umbral de fondo subestima el cielo blanquecino), un intento 3.

## 2. Qué verifiqué [R]
VERIFICADO:
- **Yaw (lectura del código, `src/orient.js` líneas 34–37):** una sala plana (todas las alturas iguales) sin gates ni POI dentro tiene `high` = `low` = el centroide, el eje sale nulo (`norm` devuelve `null`) y cae en la rama «degenerate: principal direction» con el signo canónico y ≥ 0 (M3c-canon, mío): la cámara mira al sur (`yawOf`: yaw 0 = cámara en +y mirando a −y = norte del recorte, si el PNG se cargó sin «flip Y»). Es un desempate arbitrario, no una propiedad del mapa, y da yaw 180 en las salas N–S: justo al revés del remake. Es la explicación coherente con las cifras de CC (5 de 8 a 180); NO la comprobé en sus escenas (no tengo su entorno): el Paso 3b le pide la tabla `dir / yaw / why`. El gancho `E.orientTest.fixedYaw` existe en el repo, así que probar yaw 0 no exige `src/`.
- **Altura de muro, pista en el mapa:** en el recorte (`najimi/najimi_piso2.png`, 683 × 933) medí la cara frontal dibujada de los muros: en x = 190 las franjas oscuras están en y = 288–323, 512–547 y 704–739, o sea ≈ 36 px = 2,25 tiles viejos; la banda superior ≈ 2 tiles. El «≈ 3 tiles de alto» de CC no lo reproduzco ni sé en qué unidad está (¿tiles del visor, viejos, H?). Con el héroe a 0,72 tiles viejos (medida del trono, NO verificada para este piso) la cara serían ≈ 3 H: puede ser la misma cifra con otra unidad.
- **Asignaciones de las tomas con minimapa:** coherentes con el recorte: el cofre (180, 218) está en el rincón noroeste (0143); el pasillo vertical (x ≈ 330–400, y ≈ 195–450) tiene los pares de pilastras (265 y 460, y ≈ 355) (0156); el paso con pilastras (490–530, y ≈ 497) lleva al pasillo de las columnas doradas (0202). Las de confianza baja no las validé.
NO VERIFICADO: todas las cifras de CC (lecturas, diagnóstico, barrido H, hashes), las hojas (no las vi), las asignaciones de baja confianza.

## 3. Reparos a la entrega de CC [R]
- **Las cifras de «primer plano» no son comparables:** en el remake es a ojo («lo que tapa el camino») y en la escena son «píxeles de tiles bloqueados bajo los pies del héroe». Probablemente es cierto que la escena tapa mucho más, pero 5–35 % contra 43–78 % no es una medida. El 3b pide una definición común.
- **Ancho del pasillo (8 H contra 4–5 H):** no lo puedo sostener. Mi estimación a ojo sobre `rv_f2_0156_…png` (héroe de 30–45 px, pasillo ≈ 295 px entre pilares) da 6–9 H. La fila «sin clasificar» puede ser solo ruido de medida. El 3b pide píxeles.
- **El cierre H = 0 «basta» porque los muros son terreno macizo:** es una consecuencia del problema, no una propiedad buena. Con muros bajos (cara dibujada) puede dejar de bastar; el 3b lo prueba en 2 escenas.
- **Desviaciones:** pasó 5 minutos del tope (declarado); generalización del lado del cierre según el yaw (declarada); mide un fotograma por escena en lugar de caminata (declarado). Ninguna toca `src/`.

## 4. Lectura [R]
- Con yaw de `orient` el 3a no juzga la composición: juzga el desempate. Antes de decir que las reglas no generan la composición del remake hay que quitar las dos variables que dependen de nuestras decisiones, no del mapa: el yaw (el remake mira siempre al norte; el mapa viejo está dibujado con el norte arriba) y la altura del muro (el mapa sí trae la pista: la cara dibujada).
- La galería en X (0149 / 0153) quedó con el héroe sobre el muro norte: con yaw 180 el muro norte pasa a estar entre la cámara y el suelo. Con yaw 0 ese muro quedaría al fondo, con el cielo detrás: el caso de primer plano + fondo de [U], pendiente de medirse bien.
- El fondo (clase e) queda confirmado como hueco: ningún mecanismo lo da; el viewer pinta vacío. Decisión de [U] después (◇ T18).
- Opciones de [U] sobre la política de yaw (después del 3b): (a) mantener `orient` por sala (necesita gates, alturas o POI; en un mapa plano cae en el signo canónico); (b) yaw fijo = norte del mapa viejo para «mapa viejo → 2D-HD»; (c) por sala, pero una sala sin pista de altura ni de flujo conserva el norte del mapa (cambio en `orient.js`: PR aparte de CC). Recomiendo decidir tras el 3b; mi inclinación es (c).

## 5. Plan
- Paso 3b (`claude/stage_m6_paso3b_go.md`, ≤ 40 min): dos variables, una por vez, sobre las mismas escenas: (1) `E.orientTest.fixedYaw = 0`; (2) altura de muro = cara dibujada (36 px). Más: tabla `dir / yaw / why` de las 8 escenas, definiciones comunes de primer plano, ancho del pasillo en píxeles, hojas `p3b_*.png`.
- Opciones de [U]: A) pegar el 3b tal cual (recomendado); B) pegar solo la variable 1 (yaw; ~20 min); C) decidir antes la política de yaw y saltarse el 3b.

## 6. Abierto
[U]: pegar el 3b (o elegir B / C); mirar las hojas `p3a_c156` y `p3a_x149` en `tools/ui/out/m6/` y decir si la composición se parece (el dato lo da CC; el juicio es de [U]); contrato de M6 (a / b / c; recomiendo b); T4 de la plantilla (recomiendo que sí); mergear #92 (opcional); resto heredado: #91, ratificar oclusión, `CLAUDE.md` docs-only, ramas `stage-throne-volumes` y `stage-throne-dress`, Ancla v2, M2d, T02, T05/T11, T13, T14, T17, atribución #91/#90, DAC aparcado.

► A086 · R1.3 · Paso 3a (CC, no reproducido): ninguna escena se reconoce como su sala; 5 de 8 miran al revés del remake y [R] lo explica en el código (en una sala plana `orient.js` cae en el signo canónico y ≥ 0 y la cámara mira al sur), los muros como terreno macizo tapan 43–78 % y el fondo no tiene mecanismo; la cara frontal dibujada (≈ 36 px = 2,25 tiles viejos) es una pista de altura de muro sin usar
