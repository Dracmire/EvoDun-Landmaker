<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v22.md | created_at: 2026-10-29T20:15:19.260978Z -->

# Cristalizador HD-2D — pasada v22: lección del "framing total" + cadena continua de 5 (mock Y)

Continúa v21. Throwaway: nada entra al repo ni a Unity. Datos = plan real del viewer (EvoDun-Landmaker main 88a621d), Balanced, K0 (sin sub-objetivo, 21 salas).

## 1. Pedido del usuario (17:06)
- Individualizar una sala **no** es convertirla en un room desconectado: "ahí perdemos todo".
- El mock X (framing total en todos los lados) sirve igual como lección: registrar por qué funcionó y por qué no.
- Hacer una cadena de 5 con un room de cada tipo, **Diorama siempre hub**, cada room con dirección y framing, pero **continuos**.
- Interpretación mía (a confirmar): "un room de cada uno" = Cake, Ascensión y Diorama. La cadena elegida tiene 5 rooms con los 3 tipos (2 Cake, 2 Ascensión, 1 Diorama en el centro), no 5 tipos distintos.

## 2. Lección del "framing total" (mock X)
**Qué fue:** cada sala se renderizó como un escenario aislado; todo el borde del footprint real (más la ventana) se convirtió en marco, clasificado atrás / lados / frente respecto a la cámara, con perfil por eje de flujo (Z: lados altos; X: fondo alto + caída al frente; Diorama: foso o meseta) y vestido por concepto (montaña / palacio).

**Por qué funcionó (VERIFICADO, v21):**
- 19 de 21 salas de K0 tienen ≥ 62 % del borde del escenario proveniente del footprint real (marco no inventado).
- Cada sala se lee distinta de un vistazo: el marco da identidad (lo mismo que hacía funcionar los mocks T, Z room 14 y X room 44).
- El marco sale de reglas 2D-HD (eje de flujo + concepto) aplicadas sobre el footprint de MAPA 0, no de reglas DAC.

**Por qué no funcionó (observado en imágenes + feedback del usuario):**
- Marco en todos los lados = cada sala queda encerrada; las conexiones pasan a ser un arco o un corte; las salas se leen como escenarios sueltos, no como una cadena. Es lo que el usuario llamó "rooms desconectados".
- Las dos salas enormes (82 inicio, 7 Cima) solo tenían marco gracias al corte de ventana (40 % y 4 % de marco real): ahí el marco era inventado.
- Los "roces" (≤ 5 tiles de ruta) quedaban como plataformas flotantes.

**Regla que se desprende (juicio mío, pendiente de aprobación):** el framing individualiza solo en los lados **libres** (fuera de la unión de footprints de la cadena); los lados conectados quedan **abiertos** como una boca. El framing total queda para salas terminales o escenas aisladas, no para el recorrido.

## 3. Mock Y — cadena continua de 5 (K0 nodos 9..13)
Cadena: 58 Ascensión (arriba→abajo, eje Z) → **66 Diorama Mirador (hub)** → 65 Cake (arriba→arriba, eje X) → 61 Ascensión (abajo→izquierda, eje Z) → 47 Cake (derecha→izquierda, eje X). 127 tiles de ruta.

**Construcción:** un solo mundo = unión de footprints de las 5 salas + huella/pocket/aterrizaje/puentes del Diorama + ruta. El pocket del Diorama pisa tiles vecinos. El marco solo existe fuera de esa unión; cada tile libre tiene una sala dueña (distancia más cercana) que le da clase (atrás/lado/frente) y perfil por su eje; las alturas se mezclan por peso 1/(1+d)² entre salas. En cada unión entre salas hay dos antorchas/linternas flanqueando la ruta (boca abierta, sin puerta). Cámara fija (pitch 45), que sigue la ruta (shots cada 20 tiles y en cada unión), ventana 40×26 tiles con el héroe en el tercio inferior. No lee de MAPA 0: roomKind, gates, alturas/terrazas, carved, tipos Cake/Asc.

**VERIFICADO (corrido sobre el plan real):**
1. **Continuidad:** el mundo es 1 solo componente conexo (4388 tiles) y la ruta entera (127 tiles) está sobre piso. También la cadena completa K0 (21 nodos, 495 tiles de ruta): 1 componente, ruta 100 % sobre el footprint.
2. **Framing real cerca de la ruta, con footprint estricto (variante A):** solo 24 % de la ruta está a ≤ 5 tiles de un lado libre (mediana 12,4). Por sala: 58 Asc 100 %; 66 Diorama 11 %; 65 Cake 0 %; 61 Asc 0 %; 47 Cake 38 %. Cadena completa K0: 12 %. Causa: los footprints son anchos (65: 880 tiles para 17 de ruta; 66: 2370 tiles), el borde real queda lejos de la ruta.
3. **Variante B (opción nueva, islas internas):** manchas de bosque/roca (montaña) o setos/columnas (palacio) *dentro* del footprint, solo donde la sala es vasta (≥ 4 tiles de la ruta y ≥ 3 del borde libre; nunca sobre partes del Diorama). Cubre 552 tiles = 12,6 % del footprint. El área caminable sigue siendo 1 componente y la ruta queda sobre ella. Resultado: 69 % de la ruta a ≤ 5 tiles de marco (mediana 4,0); salas 65, 61 y 47 al 100 %; el Diorama 66 sube solo a 26 %.
4. **Tres zonas legibles en montaña** (juicio visual): piso verde de sala / meseta dorada del Mirador con muros de piedra / pocket pedregoso; los puentes en tablones.

## 4. NO VERIFICADO
- Todo lo visual (colores, escala del héroe, alturas del marco, densidad de pinos) es juicio mío y descartable.
- B reinterpreta "footprint estricto" como cota superior de lo caminable: **requiere decisión del usuario**; mock con semilla fija, las islas son ruido suavizado, no una regla de diseño.
- Oclusión de la ruta por pinos/islas delante del héroe: se redujo (menos pinos, altura 0,8–2,0) pero no se midió.
- Las transiciones de perfil en las uniones se vieron en 4 uniones por imagen; no hay métrica.
- El Diorama (hub) sigue débil en framing cerca de la ruta (11 % en A, 26 % en B): la meseta/pocket es enorme y su marco real está lejos.
- Las salas enormes (82 y 7) no se probaron en una cadena continua; K1 tampoco; Quebrada e Isla no salen en K0.
- Cómo nace el concepto en el pipeline real (capa semántica / GDD) sigue sin verificarse.
- Jugabilidad en Unity.

## 5. Preguntas abiertas
1. ¿A (footprint estricto, marco solo en el borde real) o B (islas internas) como opción? Mi lectura: A deja salas Cake/Asc sin identidad donde la ruta está lejos del borde; B la recupera a costa de ~13 % de footprint caminable.
2. ¿"Un room de cada uno" eran los tipos Cake / Ascensión / Diorama, o los 5 tipos de Diorama (Cima, Sima, Quebrada, Mirador, Arena, Isla)?
3. ¿Qué pasa con las salas enormes (inicio y fin) en una cadena continua con cámara que sigue la ruta?
4. ¿Los roces son escenas o umbrales?

## 6. Reproducir
Drive `Claud.repository/EvoDun/mockups/mockX_cadena_direcciones/`: `mockY_cadena5.py`, `sheetY.py`, `probeY2.py` (métricas), `README_mockY_cadena5.md`, más los de v21. Uso: `python3 mockY_cadena5.py [montana|palacio|both] 9 13 45 [inner]`; el 5º argumento `inner` activa la variante B. Salidas en `out_y/` (`Y_*` = A, `YB_*` = B, `*_oldmap_*` = mapa viejo con ruta y puntos de cámara).
