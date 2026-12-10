<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v252.md | created_at: 2026-11-12T11:12:55.511031Z -->

# Design pass v252 — informe de CC del Paso 3f (el borde, intento 7) revisado por [R] (2026-11-12, 08:40)

Etiquetas: [U] usuario · [R] revisor (yo) · [Repo] código o docs en el repo · [CC] informe de CC.

## 1. Qué recibí [U]/[CC]
[U] pegó el informe de CC del 3f (texto). El `p3f.zip` (18 imágenes: 9 `p3e_*` + 9 `p3f_*`) CC lo envió a [U] con `SendUserFile`; [R] NO lo tiene: las hojas del 3f no están vistas por [R].
CC corre en un entorno Linux que NO es el PC de [U] (ruta real de las hojas: `/home/user/EvoDun-Landmaker/tools/ui/out/m6/`; sin WSL ni `/mnt/c`). Rectifica la suposición de [R] en v250/v251 («CC corre en WSL»): era incorrecta. Las hojas llegan a [U] por zip.

## 2. Lo que dice CC [CC] (resumen)
- Overlay puro: billboards `pillar` de la lista `objects` (rojo `#c0392b`, `shadow:false`, `label:false`, `always:true`; sin `always` no se dibujan). Apagar el rojo = hash de V5+V2 en las 8 escenas; lista vacía = quitar rojo = interruptor apagado en las 9 corridas (8 + n143L).
- Medida de bordes (7 escenas listadas; falta n143): lado lejano = cara + pilastra en 75 % (x149), 75 (c156), 68 (m206), 84 (e202), 30 (h204), 45 (p214), 24 (n137). Mapa viejo con brújula: norte 62 % cara o pilastra (de 79 bordes); sur 49 % cima y 32 % cara; este y oeste dominan bandas grises laterales.
- Prismas existentes en V5+V2: TODOS de `planes` (BACK 35–104 tiles; SIDE 11–25 columnas); cerramiento 0; columnas R3 0. Los volúmenes del 3d están apagados en las hojas.
- Regla: (a) parapeto bajo continuo en el lado cercano (1 billboard por tile, 0,667 H de ancho, 1,2 H de alto); (b) pilar rojo (3 H, 0,6 H de ancho) sobre pilastra (cluster 9) en borde cercano o lateral, ninguno a ≤ 1 tile de un prisma (0–6 omitidos por escena); (c) lado lejano nada. Más una EXCLUSIÓN POR HÉROE (descarta toda pieza roja cuya caja en pantalla solape la del héroe), añadida por CC. El pilar es un rectángulo de placeholder.
- n143: ventana [7, 8] (n143L), héroe en la 8, POI = cofre en (17,21) del visor; `orient` pasa de «Hub 90 lowest → highest» a «Hub 90 entry gate → POI goal»; sin `src/`. Con ventana [8] sola el héroe sale grande y en el borde cercano (0,79) por zoom fijo (`heroFrac`); con [7, 8] queda en 0,51.
- Lecturas (con exclusión): rojo % = m206 25,4 · n143 23,5 · n143L 9,1 · c156 9,8 · e202 8,0 · h204 9,8 · n137 9,5 · p214 6,0 · x149 4,0. Verde ratio 0,70 (m206) · 0,59 (n143) · 0,86–0,97 (el resto). Héroe 100 % en todas. Verde de pantalla: x149 38 · c156 62 · n143 52 · e202 67 (coincide con la medida de [R] en v251). D1 ≤ 28,2 % con y sin rojo.
- Cumple los 4 criterios solo m206; rojo en 15–40 % solo en m206 y n143 (n143 falla por verde 0,59).
- Sin la exclusión: héroe visible 24 % (n137), 48 % (e202), 5 % (n143), 0 % (n143L).
- No se probó: caminatas de 45 fotogramas, rojo lateral como parapeto, vigas y arcos (sin fuente en el mapa viejo), llevar el rojo a 15 %, pilastra con dibujo real, copia a la carpeta de Windows.

## 3. Revisión de [R]
VERIFICADO (cálculo sobre el informe): los porcentajes de la tabla de bordes son aritméticamente consistentes (8/10,7 = 75 %, 10/13,3 = 75 %, 14/20,7 = 68 %, 10,7/12,7 = 84 %, 4/13,3 = 30 %, 6/13,3 = 45 %, 4/16,7 = 24 %). El verde de pantalla de CC coincide con la medida de [R] por color (38/62/52/67 vs 38/61/51/66).
NO VERIFICADO: las hojas del 3f (no las tengo); los hashes (CC dice «en 7 de 8 coincide con la línea base del 3e» pero lista 8 y no dice cuál no coincide, y las líneas base del 3e no están en las notas de [R]); que el rojo no afecta a `S`, `path` ni colisión (la «prueba» son hashes con el rojo apagado, que solo prueban la identidad sin rojo).
Observaciones:
1. La hipótesis de [R] («caras al norte, cimas al sur») se cumple solo a medias: lado lejano ≥ 68 % solo en las 4 escenas de yaw 0 (c156, m206, x149, e202); en las de yaw 90/270 baja a 24–45 %; sur: 49 % cima, 32 % cara. CC la llama «en lo grueso». La regla construida no depende de ella (parapeto en todo el borde cercano).
2. Falta la fila de n143 en la tabla de bordes.
3. Respuesta a A097: los prismas altos de las hojas son todos de `planes` (BACK + SIDE). Las columnas R3 (lo del 3d/3e) NO se dibujan en las hojas: el parecido de c156 con el remake (pasillo entre pilares) viene de las columnas SIDE de `planes`, no del mapa viejo. La regla (b) queda casi vacía porque `planes` ya pone columnas laterales en todo.
4. Exclusión por héroe: no estaba en el prompt. Hace que «héroe visible ≥ 60 %» sea 100 % por construcción (no es un resultado), hace que las piezas dependan de la caja del héroe en pantalla (aparecerían y desaparecerían al caminar) y se apoya en una lectura a ojo de un solo fotograma (1:49). CC informó las dos variantes, que es lo correcto. El remake no hace desaparecer piezas: el héroe queda parcialmente tapado o la composición lo evita. La regla para el héroe tapado es decisión de [U].
5. Rojo 4–10 % en 6 de 8 escenas contra 22–35 % del remake: el parapeto bajo no basta; las piezas que dan el rojo del remake (vigas, arcos, pilares cercanos, balcones) no tienen fuente en el mapa viejo (clase a). CC no lo subió, como pedía el prompt. No da cuántas piezas son parapeto y cuántas pilar por escena.
6. m206 es la única que cumple, pero con verde 0,70 (justo en el umbral) y su rojo viene de un borde cercano largo (16 H, 24 piezas de parapeto): la geometría de la escena, no la regla.
7. La ventana mínima ([8]) con `heroFrac` fijo hace zoom y deja al héroe en el borde cercano: hueco de regla de ventana (mínimo de tamaño). `orient` con entry gate → POI sale sin `src/`.
8. Las hojas están en `/home/user/EvoDun-Landmaker/tools/ui/out/m6/` y el trabajo en `/tmp/m6n/wtC`: pedir a CC que confirme que `git status` está limpio en el checkout (regla «nada en el repo»; `out/` suele estar ignorado).

## 4. Decisiones que necesita [U] antes del 3g
1. Rojo: (i) dejar el rojo que sale del mapa viejo (fino, 4–10 %); o (ii) añadir una regla de marco generada por el borde del verde, la misma para todos los pisos (pilares cada ~4,1–4,2 H en el borde cercano y lateral + viga de ~1 H a ~3 H), con medidas del remake y SIN fuente en el mapa viejo. Recomendación de [R]: (ii) como prueba 3g, porque el remake reparte el rojo así y [U] dijo que los bordes se añaden como segmentos sobre el suelo plano.
2. Héroe tapado: (i) la pieza desaparece cuando solapa al héroe (la de CC); (ii) la pieza se vuelve semitransparente; (iii) se deja tapar parcialmente (como el remake en 1:49) y la composición/posición lo evita. Recomendación de [R]: (ii).

## 5. Pendiente
- [U] adjunta `p3f.zip` (o las hojas que quiera) para que [R] las vea y dé su lectura visual; [U] da su veredicto visual.
- [U] responde las 2 decisiones; luego [R] escribe el 3g.
- Abiertos: posición del héroe en e202; escaleras como micro-terrazas; K = 4 / 5↔9; azul alto; regla de tamaño mínimo de ventana.

► A098 · R1.3 · Respuesta a A097: los prismas de V5+V2 son todos de `planes` (BACK + SIDE); las columnas R3 no se dibujan en las hojas (volúmenes apagados)
► A099 · R1.3 · Rojo como overlay puro funciona (billboards `always`; apagarlo = escena base); con la regla derivada del mapa viejo el rojo queda en 4–10 % en 6 de 8 escenas (remake 22–35 %): lo que falta no tiene fuente en el mapa viejo
► A100 · R1.3 · La exclusión por héroe de CC deja el héroe 100 % visible por construcción (sin ella: n143 5 %, n137 24 %, e202 48 %); la regla para el héroe tapado es decisión de [U]
► A101 · R1.3 · Sala lateral n143 sin `src/`: `orient` pasa a «entry gate → POI goal» (cofre en (17,21)); con ventana [8] el zoom fijo deja al héroe en el borde cercano (0,79), con [7, 8] en 0,51
