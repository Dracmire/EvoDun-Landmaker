<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v248.md | created_at: 2026-11-12T04:53:10.627013Z -->

# Design pass v248 — Informe de CC del Paso 3d y revisión de [R] (2026-11-12, 02:40)

Etiquetas: [U] usuario · [R] revisor (yo) · [Repo] código o docs en el repo · [CC] informe de CC.
Nota: [U] pegó el informe de CC sin decir nada; se entiende que dio el OK a tocar R3 (el 3d se pegó).

## 1. Informe de CC del Paso 3d (intento 5) [CC]
Copia limpia de `main` (e882c5c); sin `src/`; sin repo ni ramas; sin pie de atribución. ~38 min.
- Diagnóstico: la hipótesis (v247) NO se sostiene. En el recorte (rejilla de 16 px, fase (12, 4)) los sprites dorados están en los tiles 30 y 32 con la base en las filas 36 (40, 44); los tiles 31 y 33 son su SOMBRA proyectada (cobre oscuro, media ~(100, 90, 61) frente al suelo (109, 121, 101)). R2 clasifica la sombra como no transitable (clúster 3) y el sprite como transitable (clúster 0). R3 coloca la columna (línea 31 de `build2.py`, idéntica en `build3.py`: `vx = round(2*(x-c0))-1; vy = round(2*(base-r0))-2`) exactamente sobre el tile del sprite; sin desplazamiento en y; entre el sprite y la sombra que R2 leyó hay +1 tile viejo (2 del visor) en x.
- Recuento antes: 8 de 8 columnas tapan tiles que R2 deja transitables (32 tiles del visor, 8 viejos). Las 6 doradas son sprites reales; las 2 «antorchas» son pilastras de pared (error ya listado en la Parte B).
- Regla nueva de R3: huella = tiles viejos que la caja de la columna solapa ≥ 1 px y que R2 dejó no transitables (1 × 1 viejo = 2 × 2 del visor). Violaciones 8 → 0 (casi tautología). Las 2 antorchas no dejan huella; las 6 doradas quedan sobre las sombras (31 y 33). Transitable 2068 → 2100.
- Pack V4: solo cambia `zones.png` (V3 `883e3b23…` → V4 `2e1dbd0e…`); `poi.png` de V2 `6c9fb462…`.
- Ruta global plaza → meta «existe» (pack de una sola región): 101 tiles del visor (50,5 viejos), salas 1 → 2 → 3 → 6 → paso 7↔6 → 7 → 9 → 10. Pero sube por la columna vieja 30 de la fila 35 a la 45, el tile del sprite de las 3 columnas del oeste (columna sólida en el juego): es la ruta del pack, no del juego. La lectura contraria (sprites bloqueados, sombras transitables) también conecta (lista a mano; no es el intento 5).
- V2 sobre V4: las «ventanas de flujo» de 3b y 3c eran listas de CC a mano (para la sala 9 usó [5,9,10] suponiendo 5→9, que no existe); ahora salen de la ruta global. Sala 9 (n143, c156, m206, x149): [5,9,10] Hub 180 exit → highest → [7,9,10] Z 0 entry gate → exit gate (yaw 0, norte). n137 y e202 igual; h204 X 90 igual (la sala 2 vecina pasa de Hub 90 a Hub 180); p214 X 90 → [1,2] Z 90 exit gate → highest part. Cambian de imagen n143, c156, m206, x149, p214 y h204; no cambian n137 ni e202. Solo con V4 (sin V2) únicamente h204 cambia.
- Lecturas (rojo apagado): x149 pasa de Z a X, como el remake (0149 / 0153), pero el héroe queda en 0,35 de la profundidad del verde (remake ~0,8); n143 verde 38,8 → 25 (remake 43); c156 34,3 → 33,4 (remake 48); m206 50,4 → 66,4; p214 29,4 / Z; h204 47,3 / X. Billboards ≤ 4,2 %. Escaleras 0. Continuidad 1.
- Héroe: «la posición no la fija ninguna regla del intento 2»: es el punto de la toma elegido a mano en el 3a, ajustado al tile transitable más cercano (distancia 0 en las 8). Siete escenas en espacio abierto (41–49 de 49 tiles libres en 7×7); e202 en la garganta de 2 tiles, a 2 del paso (18 de 49).
- Sensibilidad de la regla de paso (grupos / sobreviven): K = 3 8 / 1 (7↔6); K = 2 3 / 0; K = 4 15 / 4 [(28,13) 4↔8, (28,23) 5↔9, (28,33) 6↔7 y el 7↔6]; K = 3 sin costados 14 / 1; sin ancho 8 / 2; sin «no se tocan» 8 / 5; sin caja del edificio 8 / 1. K = 4 halla el 5↔9 (no se aplicó).
- Diferencias: R2 lee la sombra como muro y el sprite como suelo (b); la ruta cruza columnas (b); 2 antorchas sin huella (c); 5↔9 solo con K = 4 (sin clasificar); posición del héroe a mano / e202 en la garganta (b: falta una regla de posición); héroe de x149 en 0,35 frente a ~0,8 (b); escaleras (a), fondo (e), cofres (c), colores (d).
- PARADAS: la ruta pasa por tiles que son columna en el mapa viejo; la causa es R2 (sombra leída como muro), no R3; lo decide [U]. NO probó: R2 corregido, caminatas, lecturas de las escenas que no cambian, aplicar K = 4, la ruta por el borde este de la colonnade (cols 34–35; R2 no da suelo en la fila 45).

## 2. Revisión de [R]
VERIFICADO (zoom del recorte con la rejilla de CC, `zoom_columnas.png`, enviado a [U]): las columnas doradas ocupan las columnas 30 y 32 (cada una de 2 tiles de alto, tres pares); a la derecha de la base de cada una hay un tile más oscuro (sombra) en las columnas 31 y 33, filas 36, 40 y 44; la col 29 es una franja oscura a lo largo del muro; a la altura de la fila 45, las cols 33–35 son el borde oscuro del muro de la plaza, de modo que el paso real a la plaza es por las columnas 29–32, no por el borde este. El diagnóstico de CC es correcto.
NO VERIFICADO: recuentos, hashes, BFS, las líneas de código.
Errores de [R] (propios): (1) adopté sin comprobar la hipótesis de CC del 3c («R3 coloca la columna un tile al lado»); (2) mi criterio de aceptación del 3d («bloqueados ⊆ leídos por R2») presuponía que R2 leía bien las columnas, y obligó a CC a poner la huella sobre las sombras; V4 queda provisional. El paso de diagnóstico previo, pedido en el prompt, lo detectó. Además la hipótesis NO era de [U]: la atribución del informe de CC se corrige (venía de su propio 3c).
Reservas sobre el informe:
- La ruta «que existe» no vale (cruza sprites); los resultados de V2 sobre V4 (lecturas incluidas) son provisionales. Solo valen: el diagnóstico, la sensibilidad de K, la ventana por ruta (sala 9 = [7,9,10]) y la constatación de posiciones a mano.
- Posiciones del héroe a mano: el 3a pedía que salieran de las reglas; son un control legítimo («mismo lugar que la toma») siempre que el terreno salga de reglas, pero conviene medir que el sitio sea el de la toma: e202 está en una garganta de 2 tiles, que no se parece a la terraza del remake. La asignación de 0202 era de confianza media.
- K = 4 halla el 5↔9 y otros tres pasos; con la regla actual de K = 3 faltan. Dato para más adelante (no aplicar aún: sigue ajustada a casos sueltos).
Lectura: el cuello de botella del tránsito es R2 (suelo / muro por color), no R3 ni la regla de paso.

## 3. Prompt del 3e (la sombra es suelo) [R]
`claude/stage_m6_paso3e_go.md`: toca R2 SOLO para las sombras (misma textura, más oscura = suelo; una sola regla, sin listas a mano; falsos positivos esperados 0); R3 como en el 3c; pack V5; BFS con criterios (existe; ruta ∩ sprites = ∅; largo, salas, pasos; hueco real); V2 sobre V5 con ventana por ruta; lecturas en las escenas que cambien; asignación del héroe (solo medir, con e202 y el minimapa de 0202). Requiere el OK de [U] para tocar R2.

## 4. Pendiente
- OK de [U] para tocar R2 (sombras) y pegar el 3e.
- Después: 3f = borde (azul y rojo donde estaban los muros del mapa viejo); regla de posición del héroe; K = 4 / 5↔9.
- D1 sin respuesta (billboards ≤ 4,2 %).

► A093 · R1.3 · [CC]+[R]: R3 no estaba desplazada (el diagnóstico de v247 era erróneo): el fallo está en R2, que lee la sombra de las columnas como muro y el sprite como suelo, así que la ruta plaza → meta «existe» pero cruza tiles de columna; el tránsito válido pasa por corregir R2 (sombra = suelo oscuro), no R3 ni la regla de paso
