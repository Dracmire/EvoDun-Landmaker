<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v288.md | created_at: 2026-11-14T16:54:12.224797Z -->

# Design pass v288 — [U] acepta el paso 0 (prompt 4f), alpha / beta y estado de los PR (2026-11-14, tras el mensaje de las 13:50)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Repo] código en el repo (solo lectura).

## 1. Qué llegó (13:50)
- «Sigamos adelante»: [U] acepta la propuesta del paso 0 (v287 §3) y la ve como «un giro positivo».
- Añade: el encuadre de la cámara top-down debe SUPERAR los bordes del cuarto, para ver el efecto actual de «ver ≈ 70 % del cuarto y ≈ 30 % de visibilidad parcial» en los bordes.
- CC ofrece bifurcar, pero exige PR cerrados y hay 2 abiertos. Una vez abierta la rama, el CC actual será «alpha» y el nuevo «beta» (nombres de [U]; [R] los adopta).

## 2. PR abiertos (VERIFICADO por la API REST de GitHub, solo lectura, 2026-11-14)
- #92 `docs/najimi-floor2-ref`: solo docs; 16 archivos (+16 / −0), 2 commits; abierto, no borrador; `mergeable` true / `clean`; base e882c5c. Añade el recorte del piso 2 de Najimi (mapa ciego de M6), 14 fotogramas del remake y la fila 40 del índice. Las tomas que CC lee viven en esta rama.
- #91 `stage-poi-first`: BORRADOR; 5 archivos (+28 / −13), 1 commit; `mergeable` true / `clean`; base e882c5c. Cambia `src/orient.js` y `src/props.js` (el flujo de una zona con POI va al POI; una zona sin POI queda byte a byte igual). Según SU cuerpo (no verificado por [R]): `test_orient` 25 PASS, `test_props` 20 PASS, 4 mutantes muertos, hashes de los 21 estados de `m2_hashes.js` y de los 11 ejemplos del modo 3 idénticos; NO corrió `regress`, `test_modes_ui` ni los tests de UI.
- Cerrar o mergear lo decide [U]. Notas de [R]: si #92 se cierra sin mergear, las tomas salen de `main` y CC las lee de la rama; NO VERIFICADO si la bifurcación de CC pide «mergeados» o basta «cerrados». Si se mergean, `main` se mueve de e882c5c; la copia `wtC` de CC no cambia y los hashes de M1 del 4f lo comprueban.

## 3. Prompt 4f (`claude/stage_m6_paso4f_go.md`) — el «paso 0 común» de v287
- Corre en la sesión actual de CC (no cambia datos); la bifurcación va DESPUÉS, con alpha y beta partiendo de la planta y el inventario.
- Base: datos del 4e-2 (hashes en M1), cámara principal congelada (tabla del 4e-2).
- Dos cámaras: principal (la toma) y planta cenital (Cam 5 del visor si sirve; si no, script propio sobre los datos; si hace falta `src/`, PARA). La planta encuadra la huella completa de la cámara principal + 2 tiles (pedido por [U]).
- Medidas: M2 huella con validación contra la toma (residuos de los puntos de E3; la validación del 4e-2 era circular); M3 reparto de píxeles del encuadre sala / sala vecina / vacío (el 70 / 30 de [U] se mide, no se fuerza); M4 disposición contra el mapa 4F en tiles; M5 inventario de bandas por escena (hotspot, rol, fy, intervalo de Z, dentro / fuera de la sala, presente / parcial / ausente) con las listas de planos de [U]; M6 obstructores (alto aparente, banda ocluida, altura de dato implícita) como base del «rojo deducido».
- Cada punto del prompt vuelve en el informe como HECHO o NO HECHO.
- Fuera del prompt: la hipótesis de [R] (planos ausentes = bandas de la sala siguiente) se declara y se pone a prueba, no se asume.

## 4. Pendiente
- [U]: pegar el 4f en CC con el adjunto `dq3_-_map_wit_locations.png` (CC no lee el Proyecto); decidir cerrar o mergear #91 y #92 antes de bifurcar; ID de beta (propuesto R1.4; [R] lo usa provisionalmente); la banda «de arriba» de 0202 (lectura de [R]); juzgar `p4e2.zip`.
- «guardar»: el Registro está guardado hasta A188; A189–A197 y T27 pendientes.

► A196 · R1.3 · [U] acepta el paso 0 (prompt 4f) y pide que la planta supere los bordes del cuarto para ver el efecto de «≈ 70 % del cuarto y ≈ 30 % de visibilidad parcial»; el prompt lo mide como reparto de los píxeles del encuadre (sala / sala vecina / vacío) sin forzar el 70 / 30 (impresión de [U])
► A197 · R1.3 · bifurcación de CC: exige PR cerrados y hay 2 abiertos (#92 solo docs, 16 archivos; #91 borrador, 5 archivos, `src/orient.js` y `src/props.js`; ambos `clean`, verificado por la API en solo lectura); alpha = CC actual (4e-3, reparar) y beta = el nuevo (T26, prueba de planos; R1.4 provisional); el 4f no cambia datos y corre antes, en la sesión actual
