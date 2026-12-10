<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v24.md | created_at: 2026-10-29T21:42:21.776411Z -->

# Cristalizador HD-2D — pasada v24: corpus primero (mapas RPG 16-bit), DAC aparcado. Reflexión + plan

Continúa v23. Sin código ni mocks en esta pasada.

## 1. Decisiones del usuario (18:39)
1. Sí: necesitamos un mapa RPG viejo; mientras más detallado mejor, **16 bits como mínimo**.
2. y 3. Conseguir una muestra y **refinar una serie de mapas RPG con nuestro método**, y de ahí **extraer qué cualidades necesita un 2D-HD**.
4. **DAC se deja de lado por ahora.** Distrae porque es muy influyente; aunque sea una mecánica AOK para nosotros, no es un mapa RPG clásico: hay cosas que sobran y cosas que faltan.

Mi lectura de "refinar con nuestro método" (a confirmar): leer cada mapa con nuestro vocabulario, re-expresarlo en nuestro formato de MAPA 0 y convertirlo a 2D-HD, ajustando el vocabulario donde falle.

## 2. Reflexión: por qué esta idea arregla lo que v23 diagnosticó
1. **Invierte el orden.** Hasta ahora teníamos el estado final (11 capturas HD-2D) pero nunca el estado de origen (el mapa viejo). Por eso la conversión la inventábamos. Con pares *mismo juego en 16-bit y en HD-2D* se ven los dos extremos del mismo lugar, y la conversión se puede observar.
2. **El par más sólido es Dragon Quest III.**
   - VERIFICADO: existe en Super Famicom (1996) y en HD-2D (2024).
   - VERIFICADO: los desarrolladores dicen que "el layout de los edificios es exactamente el mismo, pero la escala del mapa y las distancias cambiaron" (PlayStation Blog).
   - Hay rips de mapas SNES de DQ III y de DQ I & II en VGMaps (posts de envío de 2010 y 2015; el contenido exacto NO está verificado).
   - DQ I & II HD-2D salió el 30 de octubre de 2025 (Square Enix). No verifiqué si conserva los layouts.
   - Live A Live (SFC 1994 → HD-2D 2022) daría mucha variedad de escenarios, pero NO verifiqué ni la fidelidad de layout ni que haya rips.
3. **Por qué 16-bit y no 8-bit (juicio mío).** El 8-bit es demasiado abstracto. El 16-bit ya trae la convención 3/4: fachadas, cornisas con cara, escaleras, capas de fondo y utilería. Esa convención codifica la verticalidad, que es justo lo que se convierte.
4. **Aparcar DAC es correcto.** Cada traducción derivó hacia lo propio de DAC (anillos, muros, manchas grandes). El corpus da un blanco neutral. DAC vuelve después como un generador candidato, medido contra lo que extraigamos (qué sobra, qué falta).
5. **Lo nuestro que no es DAC pasa a ser hipótesis a probar contra el corpus, no regla:** cadena descrita por direcciones, individualización por framing, hub, pocket como área agregada, capa de concepto, dos mapas (viejo → nuevo).
6. **Riesgo principal: sobreajustar a arte hecho a mano.** Un mapa 16-bit está compuesto por un artista. Lo que extraigamos tiene que ser medible y apto para un generador (reglas y rangos: anchos, proporciones, niveles, qué enmarca), no "que se vea bonito". La salida es un **contrato** con métricas, coherente con la idea del usuario de un contrato de piezas de arte.
7. **Costo de anotar.** Técnica propuesta (NO verificada): los mapas SNES se arman con bloques repetidos. Se recorta la imagen en una grilla de 16×16 px, se deduplican las celdas idénticas, se etiqueta cada celda única por clase (yo, mirando hojas de contacto) y el mapa entero queda etiquetado. Los sprites y NPCs en el rip meten ruido; se mide en el piloto.
8. **Copyright.** Rips y capturas solo en Drive `Claud.repository` (privado), nunca en el repo público. En el proyecto van fichas y métricas, como en `claude/hd2d_reference_captures.md`.
9. **Limitación práctica.** Desde aquí no puedo descargar imágenes de la web ni subir binarios a Drive. El usuario adjunta los archivos en el chat o los arrastra a Drive; yo doy la lista exacta de qué bajar.

## 3. Plan

### Fase 0 — Corpus y ficha (sin código)
- **Corpus propuesto: 6–8 mapas.**
  - Núcleo pareado DQ III (SFC ↔ HD-2D): un pueblo, un castillo, una cueva o torre, y un campo si existe como mapa local.
  - 3–4 mapas 16-bit detallados no pareados, de tipos distintos. Candidatos a elegir con el usuario: Chrono Trigger (bosque / pueblo), Final Fantasy VI (pueblo / mina), Secret of Mana o Seiken Densetsu 3 (bosque), Zelda: A Link to the Past (campo con cornisas, canónico de la vista 3/4).
- **Lado HD-2D:** capturas del remake de DQ III en los mismos lugares (del usuario o de videos), más el catálogo actual.
- **Ficha por mapa** (qué se registra):
  - tamaño;
  - escenas (unidad de pantalla);
  - cadena por direcciones (entrada → salida, hubs, callejones con recompensa);
  - niveles (cuántos, cómo se unen, qué caras ve la cámara);
  - qué enmarca cada escena (atrás / lados / frente);
  - % caminable y ancho de camino;
  - puntos de interés;
  - clases de tile usadas.
- **Entregables:** `claude/rpg16_corpus_catalog.md` y la carpeta Drive `Claud.repository/EvoDun/corpus_rpg16/`.
- **Compuerta:** el usuario aprueba el corpus.

### Fase 1 — Lectura con nuestro método (piloto con 1 mapa, luego el resto)
- Etiquetado por clases (técnica del punto 2.7):
  - piso y camino;
  - cara de muro y tope o techo;
  - cara de cornisa y escalera;
  - agua y borde vegetal;
  - utilería y cuerpo de edificio;
  - puerta o salida.
- Medidas: escenas, cadena por direcciones, niveles, framing por escena, proporciones.
- Prueba explícita de nuestras hipótesis (punto 2.5): cuáles describen el mapa y cuáles sobran.
- **Entregables:** ficha + imagen anotada (privada) + tabla de métricas.
- **Compuerta:** después del piloto, el usuario valida el método antes de anotar el resto.

### Fase 2 — Refinar (re-expresar y convertir)
- Cada mapa se reescribe en el formato MAPA 0: mapa semántico de tiles + niveles + cadena.
- **Ida y vuelta:** se re-renderiza desde la semántica con una paleta 16-bit genérica. ¿Se lee como el mismo lugar? Si no, al vocabulario le falta algo.
- **Conversión:** convertidor mecánico (throwaway) MAPA 0 → 2D-HD. Se compara con el remake de DQ III en las escenas pareadas y con el catálogo en las no pareadas. Las diferencias muestran lo que la conversión tiene que agregar.
- Aquí vuelven los mocks, con acuerdo del usuario. Reutiliza `hd.py`.
- **Entregables:** vocabulario v1, reglas de conversión, hojas de comparación.

### Fase 3 — Extraer el contrato 2D-HD
- Lista de cualidades con rangos medidos en el corpus, en tres grupos:
  - lo que el mapa viejo trae y se convierte directo;
  - lo que la conversión tiene que agregar (fachadas verticales, primer plano, peldaños en profundidad, escala);
  - lo que el mapa viejo tiene y 2D-HD descarta.
- **Entregable:** `claude/hd2d_contract_v1.md`.
- **Compuerta:** el usuario aprueba el contrato.

### Fase 4 — Después: volver a los generadores
- Se confronta DAC (y numeric world / landmarks) con el contrato: qué sobra, qué falta. Se decide qué genera el MAPA 0.
- Fuera de alcance por ahora.

### Qué se detiene y qué se conserva
- **Se detiene:** la línea mock Y y los renders HD-2D desde DAC.
- **Se conserva:** `hd.py` (motor HD-2D), el modelo de dos mapas, las hipótesis del punto 2.5 (para probar), la organización de Drive, el catálogo de capturas.

### Criterios de éxito del plan
1. El mapa semántico reproduce la lectura del original (ida y vuelta).
2. Al menos una escena pareada de DQ III convertida se parece en estructura a la del remake: niveles, fachadas, marco. Juicio del usuario.
3. Las cualidades del contrato son medibles.

## 4. NO VERIFICADO
- Que la deduplicación de bloques funcione sobre rips reales (alineación de grilla, sprites).
- Contenido exacto de los rips de VGMaps.
- Fidelidad de layout de Live A Live y de DQ I & II HD-2D.
- Que los remakes HD-2D sean una conversión "mecánica": también los hicieron artistas a mano; lo que observemos es el resultado de decisiones de arte.

## 5. Preguntas para el usuario
1. ¿Núcleo DQ III (par verificado) + qué otros juegos 16-bit prefieres?
2. ¿Puedes conseguir y subir los mapas y capturas? Te paso la lista exacta.

## Fuentes
- PlayStation Blog, entrevista DQ III HD-2D Remake: https://blog.playstation.com/2024/11/08/dragon-quest-iii-hd-2d-remake-interview-how-the-classic-rpg-was-revamped-for-its-ps5-debut/
- Square Enix, DQ I & II HD-2D Remake fecha de lanzamiento: https://www.square-enix.com/asia/newsportal/en/topics/dragon-quest-i-ii-hd-2d/post03.html
- VGMaps, envío DQ III (J) (Super NES): https://www.vgmaps.com/forums/index.php?msg=12684
- VGMaps, envío DQ I & II (J) (Super NES): https://www.vgmaps.com/forums/index.php?msg=18530
- Automaton, comparaciones DQ III HD-2D vs NES: https://automaton-media.com/en/news/square-enix-unveils-side-by-side-comparisons-of-dragon-quest-iii-hd-2d-remake-and-original-nes-game/
