<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v271.md | created_at: 2026-11-12T18:51:34.751729Z -->

# Design pass v271 — informe y hojas del 4c de [CC]: terreno del remake dado a mano en 7 habitaciones; lectura de [R]; correcciones (2026-11-12, ~16:05)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Repo] docs en el repo (PR #92).

## 1. Qué llegó
[U] (15:48) adjuntó `p4c.zip` (8 hojas de escena `p4c_<id>`, 7 hojas de habitación `p4c_room_<A|B|C|F|H|I|J>`, `anclas_minimapas.png`) y pegó el informe de [CC]. [R] leyó las 8 hojas de escena, las hojas de habitación F, C, H, I y J y las anclas; NO abrió las hojas de habitación A y B.

## 2. Qué dice [CC] (su informe; lo verificado por [R] va marcado)
- `src/` intacto (diff vacío), sin commits/PR/push; el visor admite terreno a mano (suelo, escaleras de peldaños, masas rojas sólidas con el pie en azul, sin billboards); 8 renders con hash idéntico en dos corridas. Corrigió una vez el solapamiento de masas en H, J y C (el visor descartaba 4–8 tiles) antes de entregar; no ajustó tras ver los renders.
- Habitaciones del mapa 4F: A (NO, icono rosa), B (pasillo central), C (NE, marcador 3), D (O-medio), E (centro en cruz), F (E-medio, marcador 2), G (SO, marcador 4), H (S-centro, estrella), I (SE, 4 puntos), J (plaza sur). Correspondencia con el plano viejo casi 1:1 (A, B, C, F, I, J ubicadas por cajas; D, E, G, H aproximadas); no 1:1 en I (4 pilares escalonados en el remake, 6 columnas doradas en el viejo).
- 0137, 0202 y 0208 = habitación F (las une el dragón); 0204 = I (tuerta); 0143, 0145 = A; 0156, 0158 = B; 0149, 0153 = C (confianza baja); 0206 = H (baja, tuerta); 0214 = J (baja, tuerta); 0147 sin asignar.
- P5: conector 15 (1 × 5 tiles viejos, ≈ 1,4 H) ↔ escalera F↔I de ≈ 4,5 H (≈ 3,2×); conector 14 (1 × 2) ↔ dos escaleras laterales separadas por el plinto del dragón; 4 pilares contra 6 columnas; el plano viejo no trae alturas.
- Peldaño del visor: 0,355 H (no se puede bajar) frente a ≈ 0,2 H en el remake (a ojo de [CC]).

## 3. VERIFICADO por [R]
- **El minimapa de 0202 ubica al héroe en F:** ampliado, el héroe (flecha hacia el sur) está en el extremo sur de la sala marcada con 2, entre las dos bases de pilar que flanquean la franja ajedrezada, justo al norte del muro; los cuatro puntos oscuros son la sala I, más al sur. La ubicación de [CC] (0202 en F, enlazada con 0137 por el dragón) es consistente con el minimapa. **Corrección de [R]:** la lectura de v270 («el minimapa de 0202 coincide con la sala inferior derecha») era imprecisa: el minimapa muestra a la vez F (donde está el héroe) e I (los cuatro puntos).
- 0143 y 0156: los minimapas muestran el borde norte/oeste del mapa (franja negra arriba, amarillo a la izquierda en 0143), compatible con A (NO) y B (pasillo norte).
- El mapa 4F muestra en F dos hexagramas (como dice [CC]), un contorno casi rectangular con muescas a la izquierda y un saliente a la derecha; las plantas de datos de [CC] son rectángulos lisos: no se trazó el contorno.
- Hojas de escena (descripción a vista, no juicio; la composición la juzga [U]):
  - 0202 (F): escalera al pie con 3 peldaños visibles y dos prismas altos a los lados; fondo bajo y oscuro. No hay dragón, hexagrama ni balaustrada con postes. Los prismas son más gruesos y quedan más cerca de los bordes del encuadre que los pilares-búho de la toma.
  - 0137 (F): un prisma grande a la izquierda y una columna alta en el centro, junto al héroe, sin par en la toma; baranda baja al fondo. Sin dragón, hexagrama ni ventana.
  - 0204 (I): escalera de 5 peldaños al fondo con dos prismas a los lados; suelo liso; los pilares escalonados cercanos de la toma no salen en el encuadre (a la izquierda asoma un borde).
  - 0143 (A): suelo plano, dos prismas altos arriba; sin escalera (la toma tiene una a la derecha), sin hexagrama, cofre ni ventana.
  - 0149 (C): dos masas grandes a los lados y muro al fondo; la toma tiene pilares delgados, arco y baranda larga.
  - 0156 (B): par de prismas altos al fondo a ambos lados y un muro bajo en diagonal a la derecha; sin el par cercano, ventana ni vegetación.
  - 0206 (H): escalera de varios peldaños al fondo entre dos prismas altos, con muro a los lados y una plataforma detrás; sin hexagrama ni cofre.
  - 0214 (J): muro bajo con dos prismas; la escalera de la izquierda de la toma no sale en el encuadre.
- Hojas de plano: el punto del héroe se ve; la huella de la cámara se ve como el verde más claro del centro, difícil de separar del nivel («claro = alto»).

## 4. Defectos y huecos del 4c
1. **Criterio (4) contado sobre los datos, no sobre el render:** el prompt pedía «dibujado / aproximado / no dibujado en el render». En A, [CC] cuenta 1 dibujado (la escalera del este está en el plano), pero en el render de 0143 no sale. Habrá que recontar sobre lo que se ve en cada encuadre.
2. **La misma escalera F↔I con dos medidas:** hoja F: 4 peldaños, 8 tiles (5,3 H); hoja I: 5 peldaños, 6 tiles (4 H), «la misma que la de F pero de 6 tiles». El dato por habitación parte la costura; una regla de paso debe fijar la geometría una sola vez.
3. **Escaleras laterales de F sin dibujar,** con el fotograma 0138 de [U] adjunto: [CC] dejó «sentido de los peldaños no visto». [U] ya dijo (v263) que son escaleras que bajan hacia la sala del oeste; es el fallo que [U] señaló en 0137 («tiene una salida para abajo, pero CC no la hace»). Sigue sin hacerse.
4. **Plantas rectangulares** (el informe no lo dice): se pierden las muescas del contorno.
5. Tres de siete habitaciones con una sola toma y confianza baja (C, H, J); 0147 sin asignar; el héroe se puso «por la composición» de cada toma (parámetro libre).
6. El peldaño de 0,355 H y los pilares gruesos son límites del visor; el FOV más estrecho del remake (T21) podría explicar parte de la diferencia de escala en los bordes: sin verificar.

## 5. Lectura de [R] (no «se parece»)
- Con el terreno del remake dado, aparecen la escalera sur de 0202 (fallo señalado por [U] en el 4a) y la estructura «escalera central entre dos pilares» de 0206; en 0156 el par de pilares al fondo. Siguen ausentes la salida hacia abajo de 0137, todo el ornamento (hexagramas, cofres, ventanas) y las escaleras laterales de 0143 y 0214 en el encuadre.
- Lo estructural (escaleras, pilares, muros) pasa al render; lo ornamental no (el visor no tiene decal ni prop sólido para eso: clase (b) de [CC]).
- El dato de terreno del 4c queda como terreno de referencia (con los defectos de §4) contra el que se podrían medir reglas de plano sin depender del ojo de [U]: sería una regla que, desde el plano viejo, produzca escaleras y zonas comparables a las del dato (cuenta, posición, ancho), separando «terreno» de «vestido». Es una opción para [U], no una decisión.

## 6. Qué NO prueba
No es la prueba del Ancla (el terreno está dado). No mide alturas ni anchos con exactitud. No es la prueba ciega. La composición la juzga [U].

## 7. Pendiente
- [U]: veredicto de composición sobre las 8 hojas; elegir el siguiente paso (reparar el 4c y medir / regla de plano contra el dato / otro).
- «guardar»: el documento de estado sigue en A108/T19.

► A138 · R1.3 · 4c entregado por [CC]: terreno del remake dado a mano en 7 habitaciones, 8 renders con hash idéntico en dos corridas, `src/` intacto; VERIFICADO en las hojas: aparecen la escalera sur de 0202, la escalera entre dos pilares de 0206 y el par de pilares de 0156; faltan hexagramas, cofres, ventanas, el dragón y la salida hacia abajo de 0137 (el fotograma 0138 estaba adjunto)
► A139 · R1.3 · [R] corrige su oráculo de v270: en el minimapa de 0202 el héroe está en F (marcador 2), entre las bases de pilar, al norte del muro; los cuatro puntos son la sala I al sur; la ubicación de [CC] (0202 en F, unida a 0137 por el dragón) es consistente
► A140 · R1.3 · defectos del 4c: criterio (4) contado sobre los datos y no sobre el render (0143: la escalera del este no sale); la escalera F↔I tiene dos medidas (4 peldaños × 8 tiles en F, 5 × 6 en I) porque el dato es por habitación; plantas rectangulares; C, H y J con una sola toma y confianza baja
► A141 · R1.3 · primeras correspondencias plano viejo ↔ remake (tabla P5 de [CC]): un paso de 1 × 5 tiles viejos (≈ 1,4 H) ↔ escalera de ≈ 4,5 H (≈ 3,2×); un paso de 1 × 2 ↔ dos escaleras separadas por el plinto; 6 columnas ↔ 4 pilares; 9 salas viejas ↔ 10 espacios del remake; el plano viejo no trae alturas
