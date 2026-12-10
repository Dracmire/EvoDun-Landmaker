<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v275.md | created_at: 2026-11-12T21:58:22.962176Z -->

# Design pass v275 — [R] lee las hojas del 4d: el criterio (2) era un error de medida de [CC]; retractaciones de [R]; 4d-2 reescrito (2026-11-12, ~19:55)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Repo] código en el repo (solo lectura).

## 1. Qué llegó (18:53)
[U] adjuntó `p4d.zip` (8 hojas `p4d_<id>.png` de 2824 × 349 px, una fila «toma | V0 | V1 | V2 | V3» con la ventana amarilla de la toma, y `p4d_medidas.png`) y pidió mirar «antes del prompt», es decir, antes de pegar el 4d-2 de v274. [R] midió y leyó las hojas.

## 2. VERIFICADO por [R] sobre las hojas (medidas en px de la hoja, panel ≈ 566 × 315; ±1–2 px, ±0,005)
- El marcador del héroe del render es **cabeza (círculo claro) + cuerpo rosa + punto magenta en los pies**. Las cifras de [CC] para el render (por ejemplo 0137: 0,120 = 38 px de 315) coinciden con el **cuerpo rosa + punto**, sin cabeza; la toma se midió de la cabeza (o sombrero) a los pies. Es decir, el criterio (2) del 4d comparó una figura sin cabeza (render) con una completa (toma).
- Con la cabeza incluida (coronilla al centro del punto magenta), héroe del render en V0 frente a la toma: 0137 ≈ 0,168 / 0,144 (+2,4 puntos); 0143 ≈ 0,086 / 0,087 (−0,1); 0149 ≈ 0,133 / 0,112 (+2,1); 0156 ≈ 0,070 / 0,077 (−0,7); 0202 ≈ 0,070 / 0,061 (+0,9); 0204 ≈ 0,105 / 0,096 (+0,9); 0206 y 0214 ≈ 0,152 / 0,128 (+2,4). Cuatro escenas dentro de ±1 punto; cuatro (las de pies más bajos) 15–19 % más grandes. La incertidumbre de la toma es ±1,0–1,3 puntos.
- El cociente render ÷ parámetro (0,87 a 1,22) sube con la altura de los pies, como declaran los comentarios del repo (`golden_door`: 0,098 → 0,12; `throne_aliahan`: 0,11 → 11,7 %). **Mi diagnóstico de v274 (A150: «la figura llena ≈ 65 % de su caja», sesgo de calibración) era falso.**
- La ventana amarilla de las hojas se dibujó con el cociente del cuerpo solo (0137: 329 / 396 = 0,83 del lienzo). Con el cociente correcto, en 0137, 0149, 0206 y 0214 la ventana de la toma NO cabe en el lienzo (el render ve ≈ 15–19 % menos mundo que la toma). **A152 (7) «la ventana cabe» era falso**, y en esas 4 escenas no se cumple la regla «al menos la pantalla completa».
- **El 4c (v272, A143):** escribí que el héroe del render medía ≈ 9–10 % del alto (36–40 px de 384). Eso era el cuerpo rosa; midiendo la figura completa en las hojas del 4c: 50–57 px de ≈ 384 (≈ 0,13–0,15, con parámetro 0,14), mayor que el de las tomas (0,061–0,128) en 7 de 8 (0137 ≈ igual). [U] tenía razón con «zoom grande / héroe más grande que la toma» (0202: ≈ 2 veces) y yo lo contradije por mi error de medida.
- Efecto en las hojas del 4d: (a) el hecho de que el marcador salga del tamaño pedido en 0143, 0156, 0202 y 0204 hace de esas 4 escenas la base para juzgar la verticalidad ya; (b) el 4d-2 de v274 (subir el parámetro 20–50 %) habría empeorado el encuadre.

## 3. Qué se ve en las hojas (descripción, no «se parece»; juzga [U])
- **0202:** en la toma, dos pilares tallados altos a ambos lados de una escalera, con los topes casi en el borde superior; en V0 hay dos pilares delgados, un bloque a la izquierda y una escalera al pie; en V1–V3 los pilares suben hasta el borde superior (V3 más). Falta el dragón, el hexagrama y los detalles; la plataforma verde es plana.
- **0156:** en la toma, 4 pilares (2 cercanos que sobrepasan el borde superior, 2 lejanos); en V0 hay 4 pilares bajos y delgados con los cercanos que no llegan al borde; en V1–V3 sobrepasan el borde.
- **0206:** escalera central entre dos pilares con friso a los lados en la toma y en el render (estructura presente); en V3 la escalera sube.
- **0149:** la toma tiene un arco, pilares delgados y una baranda larga; el render, bloques grandes y pocos pilares; es la escena menos parecida en estructura.
- **0143 y 0214:** render casi vacío (suelo plano; en 0214 un muro oscuro al fondo).
- **0137:** el render muestra dos masas grandes cerca de la cámara (a izquierda y derecha del héroe) y la baranda al fondo; en la toma, escaleras y baranda a ambos lados con el dragón; baranda norte del lado equivocado (dato de [CC]).
- **0204:** escalera al fondo con dos pilares laterales; en la toma, pilares escalonados cercanos; V1–V3 suben los pilares laterales.
- **Verticalidad de las tomas:** a ojo (±30 %, sin corregir profundidad), los pilares tallados de 0202 miden ≈ 7–10 H (≈ 0,65–0,69 del alto de la toma con un héroe de 0,06–0,08) y los dos cercanos de 0156 sobrepasan el borde: «≥ 9 H». Los 3,7 y 5,0 H de [CC] (0206 y 0214) son pilares de la escalera: no representan a los demás. **La hipótesis de [U] («más verticalidad») tiene apoyo visual en F y B; A152 («V1–V3 superan lo medido 1,5–5 veces») valía solo para esos dos pilares.** La aritmética de la fórmula de `exag` sigue: 5,5 H → 9,2 (1,3) y 15,3 (1,6); [CC] dio 7,4 y 8,8 (sin explicar).

## 4. Plan: 4d-2 reescrito (`claude/stage_m6_paso4d2_go.md`, sustituye al de v274; no se pegó)
D0 declarar `tilesPerH` y parámetros; D1 fe de erratas del criterio (2) con la definición «coronilla–pies» y corrección de UN paso solo en las escenas fuera de ±1,5 (esperado 0137 ≈ 0,12; 0149 ≈ 0,09; 0206 y 0214 ≈ 0,11); D2 ventana corregida y márgenes antes/después; D3 rejilla V0–V3 del 4d ((1;1), (1;1,3), (1;1,6), (1,6;1,6)) sobre la cámara corregida, con aclaración de 7,4 / 8,8; D4 medir en tomas el alto y el grosor de pilares de 0202, 0156 (y 0204, 0149 donde se vean) y compararlos con el render por variante; D5 lados de los puntos de referencia en las 8 escenas; D6 minimapa con el cuadro real.

## 5. Pendiente
- [U]: antes o a la vez que pega el 4d-2, mirar en las hojas actuales 0156 y 0202 (héroe correcto) y decir qué variante V0–V3 se acerca más en verticalidad; así la rejilla del 4d-2 se puede acotar.
- Después: 4e (datos, orden de v272 §6) y `heroAt` por puntos de referencia. «guardar»: el documento de estado sigue en A108/T19.

► A153 · R1.3 · medida corregida sobre las hojas del 4d: el marcador es cabeza + cuerpo + punto; [CC] midió solo el cuerpo y lo comparó con la figura completa de la toma; con la cabeza el héroe del render (V0) queda entre −0,7 y +2,4 puntos de la toma (0143, 0156, 0202, 0204 dentro de ±1; 0137, 0149, 0206, 0214 con +2,1…+2,4, ≈ +15–19 %); el cociente render ÷ parámetro (0,87–1,22) sube con la altura de los pies, como declara el visor
► A154 · R1.3 · retractaciones de [R]: A150 (sesgo de calibración / figura que llena ≈ 65 %) era falso; A152 (7) «la ventana cabe» era falso (en 0137, 0149, 0206 y 0214 la ventana de la toma no cabe: el render ve ≈ 15–19 % menos); y el «héroe del render ≈ 9–10 %» del 4c (v272) era solo el cuerpo: medía ≈ 0,13–0,15, mayor que el de las tomas en 7/8: [U] tenía razón con «zoom grande»
► A155 · R1.3 · verticalidad en las hojas: los pilares cercanos de 0202 (a ojo ≈ 7–10 H, ±30 %) y de 0156 («≥ 9 H», cortados) son más altos que los 5,5 H de V0 y que los 3,7 y 5,0 H medidos en 0206 y 0214 (pilares de escalera); apoyo visual a la hipótesis de [U]; 0156 y 0202 tienen el héroe correcto en V0, así que son las escenas para juzgarla ya
