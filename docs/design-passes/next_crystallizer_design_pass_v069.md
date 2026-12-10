<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v69.md | created_at: 2026-10-31T06:12:59.443601Z -->

# v69 — Plano frontal / plano trasero alrededor del héroe (lectura de 2 capturas DQ3 HD-2D)

## Corrección del usuario [U, 03:11]
- El héroe **nunca sale del centro de la cámara**: la cámara se mueve con él. Mi v67/v68 puso héroes en carriles como si la cámara estuviera fija: error de planteamiento.
- La técnica divide la escena en dos planos abstractos: **del héroe hacia la cámara = frontplane; del héroe hacia atrás = backplane**. La ganancia de altura máxima vista es ~**1 cabeza sobre el héroe** (a medir).
- DQ3: el héroe se mantiene plano frente a la cámara sea cual sea el ángulo: como **dos cámaras superpuestas** (héroe ortogonal, mundo en perspectiva).
- DQ3 no conserva el entorno retro: conserva la arquitectura retro y **reimagina el diseño de ambientes**.
- La cripta y el bosque usan cámaras distintas (la escalera se lee muy bien; con esa cámara el bosque no se leería). Pregunta: ¿la escalera es des-aplanador o cada dungeon tiene cámara propia?
- Fondo y horizonte solo existen en escenas construidas para mostrarlos (la torre); si no, son invisibles porque se ve el piso.
- "Es como luchar contra un juego que quiere ser isométrico y buscar formas de añadir profundidad artificialmente."

## Medido en las capturas (píxeles, a mano, error ±3 px)
**Cueva** (853×472): 4 personajes en columna, ~1 tile entre cada uno, hacia el fondo: alto del sprite 44 / 40 / 46 / 46 px (del más lejano al héroe). **Los sprites no se achican con la profundidad** (≈ 0.96, cuando Cam 6 a encuadre de héroe daría ≈ 0.83 a 3 tiles). Las losas de la escalera sí se achican hacia arriba: **el mundo está en perspectiva y los sprites no**. Confirma la lectura de "dos cámaras" del usuario (o sprites a escala constante: no distinguible con una captura).
- Héroe en x ≈ 50 %, y ≈ 53 % del cuadro: centrado.
- Peldaños: 8–12 px de contrahuella frente a un héroe de 46 px → **0.2–0.25 H por peldaño**. En un sprite chibi de DQ3 la cabeza es ~1/3 del alto: un peldaño ≈ 1 cabeza o menos.
- Frontplane: la escalera **baja hacia la cámara** (el frente queda más bajo que el héroe); las rocas altas del primer plano están **a los lados**, no entre el héroe y la cámara.
- Backplane: sube (la escalera continúa hacia arriba y atrás); el fondo es pared de cueva, sin horizonte.

**Cripta** (508×262): personajes ~20–25 px (≈ 9 % del alto del cuadro), centrados. Cámara más alta que en la cueva (más piso visible; a ojo). Estatuas de calavera con pedestal en el backplane, flanqueando el eje: ~55 px ≈ **2.3 H**. Escalera y muro al fondo. Frontplane: el altar luminoso, bajo (estimo < 0.5 H, sin medida fiable), y los muros laterales altos solo a los costados. Es una sección Z pura: eje central, des-aplanadores flanqueando, meta (escalera) al fondo.

## Regla que se desprende [R, sobre la idea del usuario; n = 2 capturas]
Para cada posición de la ruta (el héroe siempre centrado):
1. **Frontplane central** (franja entre el héroe y la cámara, del ancho del encuadre central): altura ≤ nivel del héroe + ~1 cabeza (≈ 0.25–0.35 H). Puede bajar (escalera que desciende hacia la cámara).
2. **Frontplane lateral**: puede ser alto (rocas, muros): es el marco/oclusor, no tapa al héroe.
3. **Backplane**: puede subir (escaleras, muros, estatuas ≈ 2.3 H, landmarks); es donde se lee la altura (H2: caras que miran a la cámara).
4. **Fondo/horizonte**: solo si la sección está construida para mostrarlo (Mirador, torre); si no, el backplane termina en muro o piso.
5. **Sprites a escala constante; el mundo en perspectiva** (contrato con Unity/visor: no es geometría, pero condiciona cuánto puede variar el mundo alrededor).

## Cómo encaja con lo ya hecho
- La **Quebrada y el Mirador de medio cuerpo** (v59) son esta regla: el perfil va al backplane y el lado de la cámara queda bajo. Lo encontramos por prueba y error.
- El **corte del lado cámara** de Arena (+0.3 terH) y de la Cima D31 del repo [Repo] es la misma regla aplicada a los pocket de Diorama.
- H2 (caras hacia la cámara) es la consecuencia en el backplane.

## Respuesta a la pregunta (hipótesis, no verificado)
Probablemente las dos cosas: **cada tipo de escena tiene su cámara predilecta** (como cada modo del visor; la cripta más alta, la cueva más baja) **y la escalera funciona como des-aplanador** porque es un cambio de nivel alineado con el eje Z que muestra sus contrahuellas a la cámara en el backplane. En el bosque, el des-aplanador es el árbol (vertical billboard), y una cámara alta de cripta lo aplastaría.

## Siguiente [R]
1. Implementar la regla frontplane / backplane en el mock como un pase que lea la ruta: para cada celda, su plano respecto al héroe más cercano en la ruta (proyectado al eje de cámara); limitar el frontplane central a +1 cabeza; dejar subir el backplane. Probar en la ventana DAC y en Forest con cámara siguiendo al héroe (varias tomas a lo largo de la ruta).
2. Medir más capturas (Octopath y DQ3) con la misma plantilla: escala de sprites por profundidad, alto del frontplane central, alto del backplane, si hay horizonte.
