<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v247.md | created_at: 2026-11-12T04:32:44.964014Z -->

# Design pass v247 — Informe de CC del Paso 3c (tránsito) y revisión de [R] (2026-11-12, 02:20)

Etiquetas: [U] usuario · [R] revisor (yo) · [Repo] código o docs en el repo · [CC] informe de CC.
Nota: [U] pegó el informe de CC sin decir nada; se entiende que dio el OK a reabrir R2 / H solo para pasos (el 3c se pegó).

## 1. Informe de CC del Paso 3c (intento 4) [CC]
Copia limpia de `main` (e882c5c); sin `src/`; sin repo ni ramas; sin pie de atribución. ~30 min.
- Regla de paso (rejilla de tiles viejos del intento 2): un tile no transitable dentro del edificio es paso si (i) está en una tira recta de ≤ 3 tiles no transitables con suelo en los dos extremos, (ii) los costados de la tira son no transitables, (iii) el grupo (4-conexo) mide ≤ 2 de ancho, (iv) las dos salas H de los extremos no se tocaban ya. Se suman a la máscara de R2 antes de H (`build2.py`, línea 6: `w = zr > 0` pasa a `w = (zr > 0) | PASO`). K = 3 es el menor umbral que abre el 7↔6 (con K = 2 no sale); K solo daba 14 candidatos y los filtros dejan 1. Variante «extremos en componentes distintas»: mismo resultado.
- Pasos: 1, el 7↔6 (recorte ~(516, 508), filas viejas 30–32, columna 31; une la sala 6, salón este, con la 7; ancho 1). Corroborado: el minimapa de 0202 tiene la flecha sobre ese paso y la toma 0202 trae la escalera ahí. Falsos positivos 0 de 1. Descartados 9↔10 ×2, 8↔9 ×2, 7↔9 ×2 y un bloque de 24 tiles entre las salas 2, 3, 6 y 5 (ancho 3): los minimapas no permiten juzgarlos. Faltante: la salida 5→9 no es un paso (nicho de 4 tiles de muro bajo la antorcha).
- Pack V3: solo cambia `zones.png` (`aaa67a01…` → `883e3b23…`); transitable 2056 → 2068 tiles del visor.
- Ruta global plaza → meta: NO existe. Dos componentes: {plaza 1, 2, 4, 5} 760 tiles y {2, 3, 6, 7, 8, 9, 10} 1296 tiles (la sala 2 queda partida). Corte: filas de visor 82–83, x 56–63 (fila vieja 44, columnas 30–33, recorte ~(492–540, 708)), última pareja de columnas doradas del salón este. En la rejilla vieja hay tránsito por las columnas 30, 32, 34 y 35, pero las columnas de R3 se colocan un tile al lado de los tiles que R2 leyó como columna (31 y 33): los bloques 2×2 tapan los huecos. Clase (b), R3. Si se abriera, la secuencia sería 1 → 2 → 3 → 6 → paso → 7 → 9 → 10 (no medida).
- V2 sobre V3: e202 (sala 7) X 0 · exit → highest → Z 0 · entry gate → exit gate (gana entrada); n143, c156, m206, x149 (sala 9), n137, h204, p214: sin cambio. Solo cambia la imagen de e202 (hashes V1 `73c269c7`, V3 `4d12bfd9`, V3 + V2 `62edf522`).
- Lecturas e202 ↔ 0202 (remake | V1 | V3 | V3 + V2): verde 42 | 22,4 | 21,5 | 23,9; azul (vacío) 13 | 30,8 (9,5) | 45,7 (10,4) | 38,5 (8,9); posición del héroe ~0,5 | 0,53 | 0,49 | 0,49; ancho a la fila del héroe / profundidad en H ~18 / 8 | 1,3 / 18,7 | 1,3 / 16 | 1,3 / 23,3; escaleras 1 | 0 | 0 | 0; continuidad 1 | 2 | 1 | 1; billboards — | 0,4 | 1,5 | 1,9 %; yaw norte | 180 | 0 | 0.
- PARADA: no hay ruta aun con la regla; arreglar R3 lo decide [U]. NO probó: ruta con R3 abierta, lecturas a–h de las otras 7 escenas (hash igual), caminatas.

## 2. Revisión de [R]
VERIFICADO (con el recorte `najimi_piso2.png`, a ojo):
- Existe un hueco en la banda de muro en torno a (516, 508) entre la sala media-derecha y el salón este de columnas doradas.
- El salón este está abierto a la plaza en el mapa viejo: hay suelo transitable alrededor de las columnas doradas, de modo que el diagnóstico «el corte lo meten las columnas de R3» es plausible.
NO VERIFICADO: hashes, BFS, el desplazamiento de R3 (están en la copia de CC).
Reservas:
1. La regla de paso quedó ajustada a un solo caso: K = 3 se eligió porque abre el 7↔6 y los filtros se añadieron hasta dejar ese paso; «0 falsos positivos de 1» no valida nada (N = 1; la corroboración es el mismo ejemplo que fijó K). La salida 5→9 no se halla y no se aclara.
2. En e202 el héroe cae en la garganta del paso (ancho 1,3 H); el remake 0202 pone al grupo en la terraza (ancho ~18 H, profundidad ~8 H a ojo). El espacio crítico del remake es la terraza, no el paso. La regla que coloca al héroe no distingue; esto afecta al «espacio crítico» que [U] dice que CC no determina. Hay que medirlo en todas las escenas.
3. El azul de V3 en e202 sube a 45,7 % (muro plano y columnas de `planes`): sigue sin haber borde azul / rojo.
4. Pequeña incoherencia: primero «V3 cambia e202 y h204», luego «solo cambia la imagen de e202» (en h204 el recorrido crece de 248 a 256 tiles y la imagen no). Explicado.
Lectura: e202 mira ahora al norte, como el remake; el tránsito sigue bloqueado por un fallo de R3 (colocación de columnas), no por un paso.

## 3. Prompt del 3d (columnas exactas y ruta) [R]
`claude/stage_m6_paso3d_go.md`: toca R3 SOLO en la colocación de columnas (huella exacta sobre los tiles leídos, sin tapar tiles transitables del mapa viejo; criterio medido: bloqueados ⊆ leídos); pack V4; BFS plaza → meta; V2 otra vez; lecturas en las escenas que cambien; dónde queda el héroe (solo medir); sensibilidad de la regla de paso (K = 2 / 3 / 4 y filtros uno a uno). Requiere el OK de [U] para tocar R3 (pedido en el chat).

## 4. Pendiente
- OK de [U] para tocar R3 (colocación de columnas) y pegar el 3d.
- 3e (borde: azul y rojo donde estaban los muros del mapa viejo) después de que exista la ruta.
- D1 sigue sin respuesta (billboards ≤ 1,9 %).

► A092 · R1.3 · [CC]+[R]: la regla de paso halla un único paso (el 7↔6, corroborado por 0202) pero está ajustada a ese caso, y la ruta plaza → meta sigue sin existir porque R3 coloca las columnas del salón este un tile al lado y cierra los huecos que el mapa viejo deja transitables; e202 ya mira al norte con puerta de entrada, aunque el héroe cae en la garganta del paso (1,3 H de ancho) y no en la terraza (~18 H) del remake
