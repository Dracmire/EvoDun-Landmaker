<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v23.md | created_at: 2026-10-29T21:02:03.041350Z -->

# Cristalizador HD-2D — pasada v23: reflexión (sin mocks). Por qué quedamos en tierra de nadie

Continúa v22. No hay mocks en esta pasada. Pedido del usuario (17:57): mock Y "es muy parecido al anterior, se lee como cuartos pareados"; "no me mostraste la vista completa"; se ve mejor, pero "estás stuck en tierra de nadie, no es 2D-HD y no es DAC"; "no hagas mocks y haz un pase de reflexión"; "compara con las imágenes referenciales"; "cámara y juego planos puedes esperar si logramos darle al clavo"; "este camino tiene poco y no llega".

## 1. Dónde estamos
- v1–v8: generar la zona desde semantic landmarks. Lección de la evaluación v1–v8: los mocks que mejor se veían eran layout a mano.
- Mock T (con alturas DAC): los dos que más gustaron (Ascensión 14 en Z, Cake 44 en X).
- v20–v22: MAPA 0 / MAPA 1, cadena descrita por direcciones, mock X (framing total) y mock Y (cadena continua).
- Cada paso arregló un síntoma (contraste, cámara, continuidad, islas), pero la base nunca cambió: **footprint DAC en planta → piso → marco extruido en los bordes**. El techo de este camino es esa base.

## 2. Diagnóstico: por qué no es DAC ni 2D-HD

### 2a. De DAC tiré justo lo que lo hacía DAC: la altura
- VERIFICADO (plan real K0, Balanced): la ruta sube de −0,4 a 5,2. Mesetas de la ruta: 2,0–2,4 (309 tiles), 4,0–4,2 (43), 5,0–5,2 (28), −0,2 (6). La ruta sube por rampas: ningún paso entre tiles vecinos de la ruta llega a 0,5. Dentro de las salas 65, 61 y 47 la altura va de 2,0 a 4,2.
- VERIFICADO: los mocks X e Y pusieron todo en 0, salvo la huella del Diorama (−1,3 a +1,8).
- VERIFICADO (imágenes del proyecto): los dos mock T que gustaron todavía tenían los niveles de DAC: "meta elevada al fondo" (Ascensión 14) y "cornisa, borde que cae al frente, pared al fondo, torre de terrazas" (Cake 44).
- Juicio mío: el "naturalismo de DAC" que tenía que pasar al mapa nuevo eran sus relaciones de altura. Al sacar las reglas DAC también saqué la altura, y con ella se fue la parte DAC.

### 2b. De 2D-HD no tomé lo esencial: la composición se arma en la vista, no en la planta
Comparación contra el catálogo `claude/hd2d_reference_captures.md`. La columna de las referencias es lectura visual mía de esas capturas.

| Rasgo | Referencias | Mock Y |
|---|---|---|
| Fondo | Masa vertical con significado pegada detrás de lo caminable: fachadas (#1, #9), acantilado con espesor (#5, #7), casas (#3) | Masa genérica extruida en el borde libre, casi siempre lejos de la ruta (A: solo 24 % de la ruta a ≤ 5 tiles del marco; K0 completo: 12 %) |
| Verticalidad | Niveles de 1–2 peldaños apilados en profundidad, unidos por escaleras: bancales (#4), plaza en dos niveles (#3), muelle de terrazas (#7), estanque (#5), tarimas (#2, #11) | Piso plano en 0; sin escaleras; solo el Diorama tiene nivel |
| Proporción caminable | Plaza o banda acotada; el resto del cuadro es fondo, utilería y primer plano | Prados abiertos: sala 65 = 880 tiles para 17 de ruta; Diorama 66 = 2370 tiles para 53 de ruta (VERIFICADO) |
| Primer plano | Siempre: vallas, pilares, estandartes, arbustos, borrosos | Escaso |
| Horizonte | Nunca en escenas de punto de interés | Cielo visible en varios shots |
| Unidad de composición | La escena: lo que entra en cuadro a lo largo del camino | La sala DAC (mancha en planta) → "cuartos pareados" |
| Origen del marco | Objetos (cuerpo + envoltura): fachada, muro de contención, borde de acantilado | Complemento del footprint extruido; en la práctica son muros de Ascensión con otro nombre, de ahí "muy parecido al anterior" |

### 2c. Resumen del error
Copié de DAC la forma en planta y tiré su altura. 2D-HD necesita lo contrario: le da casi lo mismo el contorno exacto en planta y vive de la altura relativa a la cámara (fondo alto, frente bajo, peldaños en profundidad, objetos que enmarcan). Eso es la tierra de nadie.

## 3. Lo que sí queda (VERIFICADO en v20–v22)
- Cadena descrita por direcciones (K0 y K1).
- El pocket del Diorama agrega footprint: +58 % en K0, +64 % en K1 respecto de los tiles de las salas de la cadena.
- Tipo de Diorama → nivel relativo (foso / meseta).
- Capa de concepto (montaña / palacio) que cambia lo que ES el mismo footprint.
- La continuidad es posible: 1 componente, la ruta sobre piso.
- Regla: marco solo en los lados libres.
- La variante B mostró que reducir la apertura cerca de la ruta mejora la lectura (69 % de la ruta cerca de marco). Su forma (ruido) no compone nada.

## 4. Dónde está el clavo (hipótesis mía, pendiente de aprobación)
**El artefacto que falta es el propio MAPA 0, con forma de mapa RPG viejo.** El usuario lo dijo a las 14:13 ("debería ser similar a un mapa viejo RPG, y eso se convierte y se puede usar") y antes, como ancla, el modelo de dos mapas: uno estilo RPG viejo donde se prueban lógica y colisión, convertible al nuevo. Ese mapa nunca lo construí: fui de DAC directo a un render 3D, y la composición quedó flotando entre los dos.

En un mapa RPG viejo de vista 3/4 (tiles), el framing y la verticalidad ya están codificados en la planta 2D:
- muros con la cara dibujada hacia el sur;
- acantilados como cornisas con cara, más escaleras;
- caminos angostos bordeados por bosque o roca, que se abren en plazas o claros;
- edificios como cuerpo + fachada.

La conversión a 2D-HD de un mapa así es casi mecánica: las caras que miran a la cámara pasan a ser planos verticales, el piso queda plano, la utilería pasa a billboards y la cámara queda fija.

Evidencia externa: en el remake HD-2D de Dragon Quest III, los desarrolladores dicen que "el layout de los edificios es exactamente el mismo, pero la escala del mapa y las distancias cambiaron", y que lo más difícil fue escalar el mapa (PlayStation Blog). Una nota de prensa sobre las comparaciones lado a lado dice que el layout "parece fiel al original de NES" (Automaton). Es decir: se conserva la disposición (topología) y se reescala, no se copia el tamaño.

Propuesta de cadena:
1. **DAC → MAPA 0 (mapa RPG viejo, 2D, tiles con semántica 3/4).** Aquí se compone:
   - la ruta como camino de pocos tiles de ancho, que se abre en claros o plazas;
   - las alturas DAC cuantizadas a 2–4 niveles, sin alterar su orden, expresadas como cornisas + escaleras donde cruza la ruta;
   - el Diorama como pieza enmarcada, con su pocket y su tipo;
   - los bordes de sala como clases de tile con significado (acantilado, bosque, fachada, agua);
   - las direcciones de la cadena como secuencia de escenas.
   Se juzga desde arriba, sin cámara; ahí se prueban lógica y colisión.
2. **MAPA 0 → MAPA 1 (2D-HD).** Conversión mecánica por clase de tile: cuerpo, envoltura o billboard. Si no convierte, el mapa falla (regla del usuario).

Por qué ataca los tres síntomas:
- vuelve la altura de DAC (como niveles legibles);
- el marco pasa a ser objetos con significado decididos en 2D;
- la unidad pasa a ser la escena del mapa viejo, no la mancha DAC.

Además, cámara y piso plano pueden esperar, como dijo el usuario: MAPA 0 se evalúa sin cámara.

Tensiones y riesgos:
- **Footprint estricto.** En este camino el footprint DAC es presupuesto + topología (área, orden, dirección, vecinos, pocket del Diorama), no un contorno a copiar. Es lo mismo que hizo DQ III con la escala. Requiere decisión del usuario.
- **Vocabulario.** Hace falta un vocabulario de clases de tile (semántica de tileset RPG). Coincide con la idea del usuario de que la salida es un contrato de piezas de arte.
- **Caídas hacia el norte.** Con cámara fija no se ven sus caras. En la convención 3/4 quedan como un borde superior; falta confirmar que eso basta.
- **Cuantización.** Pasar alturas continuas a niveles: se conserva el orden y solo se cuantiza. El usuario aceptó cuantizar a 1–2 terrazas en la opción (a); aquí serían 2–4. A confirmar.
- **Composición.** El riesgo de v1–v8 sigue: que la composición buena solo salga a mano. Aquí se mitiga porque el mapa viejo tiene reglas propias y es verificable en 2D.

## 5. Caminos comparados
| Camino | Qué es | Lectura |
|---|---|---|
| C1 seguir mock Y | Planta literal + marco 3D (+ islas) | Techo bajo: siempre "muros de Ascensión" y prados. Recomiendo parar. |
| C2 MAPA 0 = mapa RPG viejo (3/4) + conversión mecánica | La sección 4 | Recomendado. Es lo que el usuario describió y lo que hace DQ III HD-2D. |
| C3 banda / profundidad (v7–v8, estilo BEU) | Escena lateral con bolsillos de profundidad | Buen aspecto en tramos X; la evaluación v1–v8 lo archivó como base (el overworld es libre en 2D). Puede volver como técnica para tramos X dentro de C2. |
| C4 plantillas de escena a mano + DAC solo como secuencia | Escenas tipo Octopath compuestas por beat | Mejor aspecto, pero es diseño a mano (lección v7): no es un cristalizador generativo. |

## 6. Errores de proceso míos
- No mostré la vista completa del mundo continuo: solo shots y el esquema de planta.
- Iteré sobre el render en vez de sobre la conversión; cada mock arregló un síntoma visual sin cuestionar la base.
- Interpreté "footprint estricto" como contorno literal sin preguntar si era área o forma.

## 7. NO VERIFICADO
- Que C2 llegue a la lectura de las referencias. Es hipótesis; la evidencia de DQ III es de un remake hecho a mano, no generado.
- Las lecturas visuales de las capturas (columna de referencias) son mías.
- Que 2–4 niveles alcancen para la verticalidad que el usuario espera (Sea of Stars es la referencia con más altura).
- El costo de definir el vocabulario de tiles.

## 8. Preguntas para el usuario
1. ¿El clavo es MAPA 0 como mapa RPG viejo (3/4, tiles con semántica) que se juzga en 2D antes de cualquier render?
2. ¿El footprint DAC puede pasar a ser presupuesto + topología (área, orden, dirección, vecinos, pocket) en vez de contorno literal?
3. ¿Recuperamos las alturas DAC cuantizadas (2–4 niveles, escaleras en la ruta)?

## Fuentes
- PlayStation Blog, entrevista DQ III HD-2D Remake (2024-11-08): https://blog.playstation.com/2024/11/08/dragon-quest-iii-hd-2d-remake-interview-how-the-classic-rpg-was-revamped-for-its-ps5-debut/
- Automaton, comparaciones lado a lado DQ III HD-2D vs NES: https://automaton-media.com/en/news/square-enix-unveils-side-by-side-comparisons-of-dragon-quest-iii-hd-2d-remake-and-original-nes-game/
- Catálogo de capturas: `claude/hd2d_reference_captures.md`; mocks T: `mockT_Z_room14.png`, `mockT_X_room44.png`.
