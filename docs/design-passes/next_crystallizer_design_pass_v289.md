<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v289.md | created_at: 2026-11-14T19:45:05.729565Z -->

# Design pass v289 — informe del 4f de CC (planta y bandas) y lectura crítica de [R]; recomendación sobre la herramienta y la bifurcación (2026-11-14, tras el mensaje de las 16:41)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Repo] código en el repo (solo lectura, copia en 2c4eb33; la base de CC es e882c5c).

## 1. Qué llegó (16:41)
- El informe de CC del paso 4f (texto adjunto) y `p4f.zip` (8 hojas de escena y `p4f_medidas.png`; llevan fotogramas del remake: NO al repo ni al Proyecto).
- [U]: «me tienes que dar recomendación clara; para mí es lo mismo, es un tool tuyo o de CC».
- [R] vio 3 de las 9 hojas: 0149, 0156 y 0202. NO VERIFICADO el resto.

## 2. Lo que dice el informe de CC (resumen fiel)
- Base `wtC` en `e882c5c`; `origin/main` también en `e882c5c`. `src/` intacto, hashes de M1 iguales en 8/8 y 2 corridas; sin pie ni atribución añadidos. PARADAS: ninguna.
- M2: huella geométrica en el plano de los pies del héroe, sin oclusión. Residuos de los puntos de E3 (% del lienzo): 0143 0,5; 0149 2,1–2,9; 0156 0,1–2,0; 0204 0,7 y 9,9 (pilares de la escalera); 0206 1,0 y 4,8; 0214 0,3–0,5; 0202 12,1 (búhos, sin mover); 0137 sin puntos. CC avisa que los puntos colocados salen bajos por construcción.
- M3, reparto de píxeles del encuadre (en la sala = suelo + muro / vecina / vacío / fy por donde sale por arriba): 0137 71,0 / C 29,1 / 0 / 28 · 0143 73,2 / — / 26,8 / 23 · 0149 62,7 (incluye 8,1 de cielo) / — / 37,2 / 37 · 0156 73,4 / A 6,0 y C 1,9 / 18,6 / 18 · 0202 88,0 / C 11,6 / 0,4 / 11 · 0204 76,4 / F 20,9 y H 2,7 / 0 / 21 · 0206 82,5 / G/H? 17,4 / 0 / 17 · 0214 75,5 / G/H 24,4 / 0 / 23. Los vecinos los asignó a ojo por adyacencia en el mapa 4F.
- M5, fracción «dentro» de la banda más alta: 0137 0,27 · 0143 0,21 · 0149 0 · 0156 0,08 · 0202 0 · 0204 0 · 0214 0,18 · 0206 0,54. CC concluye: «la hipótesis de [R] se sostiene en 7 de 8; la causa es que se repararon como islas»; ausentes confirmadas fuera de la sala: 0149 banda 5 (fondo con pared / puerta) y 0156 banda 4 (muro del fondo).
- M6 (solo render): pilares cercanos con 8,07 H aparentes (dato 2,97) en 0204, 9,1 H (dato 3,83) en 0156, 7,9 H (dato 5,5) en 0202; oclusión del hotspot por la baranda de 0149 68,5 % y la muralla de 0214 89 % (ambas son el hotspot); alturas de dato implícitas desde la toma (±30 %, sin profundidad): 0202 ≈ 7,8; 0156 ≥ 4,3; 0204 ≈ 3,4; 0149 ≥ 2,7; 0206 ≈ 2,3; 0214 ≈ 2,9.
- NO HECHO (declarado): Cam 5 (planta dibujada desde los datos con un script propio); M4 (mapa → tiles; solo la sala I es decidible: el mapa muestra 4 cuadrados y el dato tiene 6 pilares); M3 y M6 en la toma; frontera 0206 / 0214; las hojas numeran bandas, no los planos de [U].

## 3. Lectura de [R]
VERIFICADO a la vista (hojas 0149, 0156, 0202):
- La banda alta del render está VACÍA (franja oscura sin dato) en 0149 (bandas 4–5, alrededor de un tercio superior del encuadre, solo asoman las cimas de 2 pilares), en 0156 (bandas 3–4) y en 0202 (bandas 5–6, sobre la baranda del fondo); en las tomas esa franja muestra estructura (arco y fachada en 0149; muro, pilares y la salida verde en 0156; muro del fondo con escaleras laterales en 0202).
- En 0202 la hoja dibuja la banda alta vacía aunque M3 la clasifica como «vecina C (N) 11,6 %, vacío 0,4 %»: la vecina no está dibujada, así que «vacío» subestima lo que no hay en el render.
- En la planta de 0149 el trapecio de la huella llega a unos 40 tiles más allá del borde norte de la sala (a ojo en la hoja).
NO se sostiene todavía (problemas del informe):
1. «Se repararon como islas» NO queda demostrado. La huella en el plano del suelo manda los píxeles de la banda alta a decenas de tiles de distancia; esa banda cae «fuera de la sala» casi por construcción (cualquier sala es más corta que lo que alcanza el rayo superior de la Cam 6: pitch 25°, FOV 30°). Los píxeles de arriba pueden mostrar una fachada vertical (muro alto de la propia sala, arco, ventana) y no suelo de la sala siguiente. La huella no distingue entre (a) contenido de la sala siguiente, (b) muro o fachada alta de la propia sala y (c) un pitch real más empinado que 25° (A157: 18–28° medido en tomas ±5°; los 10° bajo la horizontal del rayo superior son muy sensibles a esto).
2. «Presente» en M5 = solape en pantalla de cualquier elemento del dato con las filas de la banda: infla (0204 banda 4 y 0214 banda 3 salen «presentes» con «dentro 0» y «0,18»; en la hoja de 0214 de A187 no hay escalera ni pilares).
3. M3: la columna «vecina» se asignó a ojo y no está dibujada; 0149 cuenta 8,1 % de cielo como «sala» (sin cielo, 54,6 %).
4. M2: los residuos de los puntos colocados son bajos por construcción (CC lo dice); solo informan 0202 (12,1), los pilares de la escalera de 0204 (9,9) y 0206 (4,8).
5. M6 mezcla alto aparente y altura de dato; las cifras de la toma son crudas (±30 %, sin profundidad): no sirven aún para deducir el rojo.
6. Faltan M4 (el mapa 4F a esa escala no trae pilares, barandas ni escaleras: la comparación de disposición contra el mapa no es viable más que para salas y bordes), M3 y M6 en la toma, y la Cam 5.
Lo que SÍ queda firme: el hash 8/8 y `src/` intactos; la banda alta vacía en el render y con estructura en la toma (a la vista en 3 escenas); el reparto «en la sala» del render ronda tu ≈ 70 %: 5 de 8 escenas entre 71 y 76 % (render con la Cam 6, NO la toma); el 4f no cambió datos.

## 4. Recomendación de [R] (a petición de [U])
1. **La herramienta es de CC**: tiene `wtC`, los datos del 4e-2 y el visor; [R] solo tiene una copia de solo lectura en otro commit y no tiene los datos. Un solo script de CC (planta + huella + inventario) lo usan alpha y beta, para que los resultados sean comparables. [R] especifica, pone criterios y revisa con medidas propias sobre las hojas. Se descarta la Cam 5 (el script ya da la planta exacta); T27 queda aparcado.
2. **No bifurcar todavía.** La bifurcación sirve para dos líneas que cambian datos de forma distinta; hoy aún no se sabe qué hay que poner en la banda vacía, y es justo lo que hay que probar. Una prueba en una escena no necesita PR cerrados ni bifurcación: corre en la sesión actual (alpha).
3. **Siguiente paso (4g), prueba A / B / C / D** en 0149 y 0156 (las 2 con la banda alta ausente según el propio inventario de CC y con la toma mostrando estructura): A = datos del 4e-2; B = A + la banda vacía construida con propósito (lo que la toma muestra: en 0149 línea de caminar tras la baranda y fondo con puerta; en 0156 muro del fondo y la salida); C = A + exageración de los obstructores (`exag`, sin planos nuevos); D = A + relleno liso de la banda (muro alto de cierre sin propósito; control: ¿importa que esté construido con propósito o basta con no dejar vacío?). Predicción de [R]: B > D ≥ A (C ≤ D); si D ≥ B, el propósito no importa. [U] ordena las 4 hojas a ciegas (etiquetas mezcladas). La banda se coloca por el trapecio de la huella y la banda de la toma, no a ojo.
4. Después del 4g: bifurcar si B gana (beta extiende las otras 6 escenas; alpha repara las regresiones del 4e-2: 0214, 0156, 0202, 0206).
Sin prompt escrito hasta que [U] confirme.

## 5. Pendiente
- [U]: confirmar (o no) el 4g en alpha sin bifurcar; juzgar las hojas del 4f y del 4e-2; qué ve la toma en la banda alta de 0149 / 0156 / 0202 (¿fachada del propio cuarto o la sala siguiente?, lo sabe [U] por el remake); cerrar #91 y #92 solo cuando se vaya a bifurcar.
- «guardar»: el Registro está guardado hasta A188; A189–A200 y T27 pendientes.

► A198 · R1.3 · informe del 4f de [CC] (hojas vistas por [R]: 0149, 0156, 0202): hashes 8/8 y `src/` intactos; fracción «dentro» de la banda más alta ≤ 0,27 en 7 de 8 escenas (0206: 0,54); vacío del encuadre 37,2 % en 0149, 26,8 % en 0143 y 18,6 % en 0156; en las 3 hojas vistas la banda alta del render está vacía y en la toma hay estructura; el reparto «en la sala» del render va de 62,7 a 88,0 % con 5 de 8 escenas entre 71 y 76 % (render con la Cam 6, no la toma)
► A199 · R1.3 · lectura crítica de [R]: «se repararon como islas» NO queda demostrado (la huella en el plano del suelo manda la banda alta a decenas de tiles: «fuera de la sala» casi por construcción; no distingue la sala siguiente, un muro alto de la propia sala ni un pitch real más empinado); «presente» (solape en pantalla de cualquier elemento) infla; la columna «vecina» es a ojo y no está dibujada (0202); M4 no es viable a esa escala (el mapa 4F no trae pilares, barandas ni escaleras; en I muestra 4 cuadrados frente a 6 pilares) y M3 / M6 en la toma quedaron sin hacer
► A200 · R1.3 · recomendación de [R]: la herramienta es de CC (un solo script para alpha y beta; la Cam 5 se descarta); no bifurcar todavía: 4g = prueba A / B / C / D en 0149 y 0156 (B banda vacía construida con propósito; C solo `exag`; D relleno liso de control), predicción B > D ≥ A, orden ciego de [U]; bifurcar después si B gana
