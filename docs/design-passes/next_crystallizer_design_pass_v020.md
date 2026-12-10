<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v20.md | created_at: 2026-10-29T17:20:20.468472Z -->

# Cristalizador HD-2D — pasada v20: corrección de rumbo (el mapa viejo no es DAC) + cadena en direcciones

Pedido (14:13, corrección del usuario a v19/mock W): "esto es un-derailing. El mapa viejo es 'basado en DAC', pero no es DAC; no debe tener influencia en el mapa nuevo. Traspasaste las reglas DAC completas y el mapa se volvió DAC (un DAC whole-map disfrazado). Lo que se traspasa es el Diorama pocket (afecta el área real del mapa nuevo) y algunos features; de lo contrario debe parecerse a un mapa RPG viejo, que se convierte. Hay que crear la cadena de rooms con sus direcciones (derecha, arriba, arriba, hub, derecha…): eso da la composición general; sin ella solo hay un grupo de hubs conectados. Solo usamos el naturalismo de DAC; al convertir, las reglas pasan a ser 2D-HD. Si hay Cake o muros en el mapa nuevo, es por forzarlos. Los Dioramas deben usar su técnica (pocket con puentes y terreno separador) y clasificarse (Cima/Sima, Quebrada…): esas clasificaciones son críticas porque añaden footprint."

Throwaway: nada entra al repo. Datos = pipeline real del viewer (EvoDun-Landmaker main 88a621d) ejecutado headless, escena Balanced (estaca [200,62], sub-objetivo [122,201] en sala 57, fin [47,75] en sala 7). K0 = sin sub-objetivo, K1 = con él. Plan de Diorama = corredor D32.

## Qué estuvo mal en v19 / mock W (reconocido)
- Pasé al mapa nuevo: caras de borde (`roomKind`), muros de Ascensión, anillos Cake, paletas por tipo de sala. Son reglas DAC; por eso el resultado era un DAC en 3D, no un 2D-HD.
- Los Dioramas se pintaban como "huella ocre con antorchas": no se veía su técnica (bolsillo + puentes + terreno separador) ni su tipo, que es lo que añade área.
- La cadena no tenía direcciones explícitas; se leía como salas contiguas.

Conclusiones de v19 que RETIRO (dependían de reglas DAC en el mapa nuevo): #1 (traducción estricta por caras), #6 (reparto de caras de borde), #7 (masa vs pitch como regla del mapa), y la métrica "22 % del flujo va al fondo" como problema (ver respuestas del usuario). Siguen como datos del plan del mapa viejo: #8 (variedad de Dioramas, bolsillo ≈ 3× huella) y #4 (el plan del bolsillo depende del yaw; con cámara fija basta el yaw global que ya usa el plan).

## Respuestas del usuario (14:44) — decisiones de diseño
1. **"Abajo" no es problema.** El personaje camina por el centro de la sala (hay videos de Octopath con ese movimiento); lo importante es el framing.
2. **El framing es una regla 2D-HD, no de DAC.** Sala Z (arriba/abajo) → framing = los lados. (Mi lectura por simetría, a confirmar: sala X → framing = fondo + primer plano.) Mi dificultad con "abajo" salía de mis mocks (giraba el mapa para que el flujo fuera al fondo), no de 2D-HD: no hace falta girar la cámara.
3. **K0 sin sub-metas: no tiene sentido el tránsito doble**, salvo una sala con dos niveles desconectados (tipo Zelda), que no es nuestro caso.
4. **El pocket depende del contexto:** a veces es terreno adicional (un claro en un bosque: simplemente prado); en un edificio cambia (garden, ballroom). El tipo (Cima/Quebrada/Mirador/Arena) decide cuánto terreno se añade; el contexto decide qué es.
5. Empezar por una **cadena mínima sin sub-objetivos (K0)**.

## VERIFICADO — la cadena como direcciones (Balanced, plan real, sin Unity)
Salida por sala = lado dominante entre el último tile de la sala y el primer tile de la siguiente (puentes agrupados en la sala de la que salen). Scripts `chain_tokens.py`, `chain_diagram.py`.

**K0** (21 salas, 21 visitas, 20 movimientos, 0 hubs): izquierda, abajo×2, arriba, abajo×2, derecha×2, abajo×3, arriba, izquierda×2, abajo, izquierda×3, arriba×2.
`82 inicio ←74 giro ↓68 recta-Z ↓69 U(roce) ↑59 U ↓48 recta-Z(roce) ↓51 giro(roce) →53 Arena recta-X →62 giro(roce) ↓58 recta-Z ↓66 Mirador recta-Z ↓65 U ↑61 giro ←47 recta-X ←35 giro ↓32 giro(roce) ←20 Mirador recta-X ←17 recta-X ←6 giro ↑8 recta-Z ↑7 Cima (fin)`
- Patrones por sala (entrada → salida): 2 extremos, 7 giros, 5 rectas Z, 4 rectas X, 3 U.
- "U" = UN solo paso que entra y sale por el mismo lado (dos puertas en el mismo lado), no tránsito doble: 69 (roce de 4 tiles entre 68 y 59), 59 (28 tiles de ruta, 23×6 en sala de 44×53) y 65 (17 tiles, 13×5 en sala de 39×33).
- 5 salas se cruzan con solo 4 tiles de ruta (69, 48, 51, 62, 32): son umbrales más que escenas (mediana de la ruta dentro de una sala: ~19 tiles; salas de 43 a 5941 tiles).
- Ambas cosas (U, roces) salen del camino más corto del plano DAC con aristas bloqueadas, no de un diseño de composición.
- Un intento de quitar las 5 salas-roce deja 16 salas y 1 U, pero las direcciones entre salas no contiguas salen inestables: NO VERIFICADO como cadena válida.
- Rumbos K0: izquierda 6, abajo 8, arriba 4, derecha 2.

**K1** (41 pasos, 30 salas distintas, 40 movimientos): izquierda, abajo×2, arriba, abajo×2, derecha×2, abajo×2, izquierda, abajo, arriba, izquierda×2, abajo, izquierda, abajo×4, derecha×2, arriba, abajo, izquierda, derecha, arriba, abajo, izquierda×3, arriba×3, izquierda×3, arriba×2.
Rumbos: izq 12, abajo 14, arriba 9, der 5. Hubs por revisita: 20, 21, 34, 61, 64 (12 visitas). Callejones: 65, 60 (dos veces), 57 (sub-objetivo). El 64 (Quebrada de 1411 tiles) se pisa 4 veces; sus salidas 36 y 57 caen las dos al lado "izquierda": el lado solo no basta para nombrar la puerta. La sala 60 se visita 2 veces sin objetivo (64→60→64→57→64→60→64); causa NO verificada.

**Footprint que añade el Diorama:**
- K1: salas de cadena 23 069 tiles; bolsillo/aterrizaje/puentes FUERA de salas de cadena 14 728 tiles (+64 %). 84 % del bolsillo (11 472 de 13 652) está fuera de las salas de cadena.
- K0: 16 285 tiles de cadena vs 9 370 fuera (+58 %).
- Por tipo (huella / bolsillo / puentes): Arena 191/608/2 y 158/484/1; Mirador 534/1633/2 y 484/1453/2; Quebrada 534/1602/1, 484/1452/1 y 1411/4241/1; Cima 1660/5265/1. Bolsillo ≈ 3,0–3,2 × huella en todos.

Imágenes X1 K1 y X1 K0 (en el chat): cadena sobre el mapa viejo plano, pasos numerados, bolsillo naranja, puentes blancos.

## Modelo (a confirmar con la primera cadena mínima)
1. **Mapa viejo** = mapa RPG plano. DAC es solo fuente de naturalismo. Entrega: cadena de salas con direcciones, área de cada sala y, de DAC, solo el Diorama (huella, bolsillo, puentes, terreno separador, tipo). Sin anillos Cake ni muros de Ascensión.
2. **Mapa nuevo** = traducción a 2D-HD con reglas propias (suelo plano, 1–2 peldaños, planos front/mid/back, fondo vertical, framing por eje de la sala). Cámara fija.
3. Siguiente mock (tras OK de la cadena K0): storyboard 2D-HD de K0 generado SOLO desde la cadena (patrón + tipo/huella/bolsillo/puentes del Diorama), sin leer `roomKind`, terrazas ni muros del plan.

## NO VERIFICADO
- Que la sala sea la unidad de escena (14 visitas ≤ 5 tiles en K1; 5 roces de 4 tiles en K0).
- De dónde sale el contexto de la sala (bosque / edificio) para decidir el contenido del pocket: no es DAC; ¿capa semántica? En el mock se fija a mano.
- Que en sala X el framing sea fondo + primer plano (mi lectura por simetría).
- Que "terreno separador" = bolsillo (rol 2): el plan no marca un separador aparte (el usuario dijo "a veces sí, a veces es terreno adicional").
- La causa de la doble visita a 60 (K1).
- Otros presets.

## Pregunta pendiente
¿Se aceptan las 3 U (entrada y salida por el mismo lado) y los 5 roces de K0 como parte de la cadena, o son un defecto del planificador (camino más corto con aristas bloqueadas) que la cadena mínima debe evitar?

## Reproducir
Carpeta de Drive `Claud.repository/EvoDun/mockups/mockX_cadena_direcciones/`: `chain_tokens.py <K>`, `chain_diagram.py <K>`; requieren `full_K<K>_y0.json` de `dumpfull.js` (carpeta `mockW_cadena_completa`).
