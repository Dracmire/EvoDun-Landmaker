<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v246.md | created_at: 2026-11-12T04:07:07.085370Z -->

# Design pass v246 — Informe de CC del Paso 3b y revisión de [R] (2026-11-12, 01:45)

Etiquetas: [U] usuario · [R] revisor (yo) · [Repo] código o docs en el repo · [CC] informe de CC.

## 1. Informe de CC del Paso 3b (V1 relieve 0; V2 sentido por flujo) [CC]
Copia limpia de `main` (e882c5c); sin tocar `src/`; sin repo ni ramas; sin pie de atribución. ~40 min.
- El mapa viejo NO tiene clase de escalera (R3 solo da columna, prop o icono). Probó los 3 iconos verdes y el paso entre pilastras 7↔6 (donde el remake pone la escalera de 0202, leído como muro). V1 queda plano (clase (a)). Escalón mínimo del visor: 1 sub-nivel = 0,21 H = 0,315 tiles (no usado).
- V1: los muros planos se pintan del MISMO verde que el suelo (no se distingue lo caminable); vacío sube de 3–6 % a 7–11 %. `planes` (sin tocar) clasifica los muros ya planos como fondo o lateral y levanta muro de fondo y columnas de 3 H: son los bloques oscuros.
- V2: la ruta global plaza → norte NO existe en el pack: el paso 5→9 es un callejón (fila de muro y 54–57 lo cierra); el paso 7↔6 se lee como muro. `orient` no encuentra puerta de entrada en las salas 9 y 7. No hace falta tocar `src/`; es un hueco de regla (b): R2/H leen las puertas entre pilastras como muro. V2 queda bloqueado por el dato en 6 de 8 escenas.
- `dir / yaw / why` base → V2: sala 9 (n143, c156, m206, x149): Hub 180 sin cambio de yaw; n137 (sala 10): Hub 270 → Hub 0 (entry gate → POI goal); e202 (sala 7): Z 180 → X 0 (exit gate → highest part); h204 (sala 3): Hub 90 → X 90 (entry gate → exit gate); p214 (sala 1): Z 270 → X 90.
- Verde con el rojo apagado, base → V1 → V2 (remake «verde sin rojo» de [R]): x149 5,7 → 44 → 44 (38 / 34); c156 31 → 34 → 34 (48); n143 4,8 → 39 → 39 (43); e202 22 → 22 → 19 (42). Sin capas de [R]: n137 24 → 31 → 26; m206 33 → 50 → 50; h204 0,1 → 42 → 42; p214 17 → 40 → 29.
- Primer plano residual (tiles bloqueados más cerca que el héroe): de 43–78 % a 11–47 % con V1. Billboards ≤ 4,2 % en las tres variantes. Héroe en la escena: 97–99 px.
- Escaleras: remake 0143 una (derecha) y 0202 una (centro); escena: 0 en las tres variantes.
- Orientación: 0149 / 0153 (X en el remake) se ven como Z con yaw 180 en x149 en las tres variantes.
- Clases de diferencia: muro y suelo del mismo color (b); `planes` levanta sobre muros planos (b, sin tocar); sin escaleras (a); pasos leídos como muro (b); galería en X como Z (b); cielo y pasto de fondo (e); ancho del pasillo 0156 ~4 H en la escena frente a ~6 H en el remake (sin clasificar); cofres, hexagramas, estatuas (c); colores (d).
- NO probó: micro-terrazas, caminata de 45 fotogramas, V2 con ruta reparada. Lecturas del remake de altura, posición y ancho a ojo. Hashes de canvas base / V1 / V2 por escena, en el informe de CC.

## 2. Revisión de [R] (sin reproducir los números de CC; solo lectura del informe y del recorte)
VERIFICADO (con el texto del informe):
- Titular «el verde sube cerca del remake en 4 de 5 escenas» NO cuadra con su tabla: cerca solo x149 (44 frente a 34–38) y n143 (39 frente a 43); c156 (34 frente a 48) y e202 (22 frente a 42) siguen lejos. Solo hay 4 escenas con capas de [R] (0149 y 0153 son la misma escena).
- «V2 no cambia ningún píxel en la sala 9» contradice sus hashes (n143, c156, m206 y x149 difieren entre V1 y V2) y la continuidad que pasa de 1 a 2 regiones en esas escenas: algo cambió (probable: la ventana). Pedir la explicación.
- D1: billboards ≤ 4,2 % en todas las variantes; la pregunta de si D1 excluye el rojo no bloquea hasta que se añada el rojo.
NO VERIFICADO: los porcentajes, hashes, el BFS y la lectura de pasos como muro (están en la copia desechable de CC); que no exista clase de escalera.
Lectura:
- Confirma la hipótesis: el relieve era lo que tapaba y lo que impedía leer el verde.
- Con muros planos del mismo verde, el espacio caminable no se lee. En el remake ese borde lo dan el azul (muro lejano) y el rojo (barandas, pilares): el rojo no es solo adorno, es lo que delimita el verde. Esto es el paso del borde (3d), DESPUÉS del tránsito.
- El tránsito (espacio crítico) es el bloqueo real: sin pasos no hay ruta ni flujo; es lo que [U] dice que CC no determina.

## 3. Prompt del 3c (tránsito) [R]
`claude/stage_m6_paso3c_go.md`: una sola regla de paso (hueco entre pilastras que une dos suelos), lista y hoja con corroboración por los minimapas, falsos positivos y faltantes; pack V3 = V1 + pasos como suelo plano; BFS plaza sur → meta; V2 otra vez; lecturas solo en escenas que cambien. Sin levantar nada, sin escaleras todavía. Reabre R2 / H solo para pasos: requiere el OK de [U] (pedido en el chat; el archivo se entregó junto con la pregunta).

## 4. Pendiente
- OK de [U] para reabrir R2 / H solo para pasos y pegar el 3c a CC.
- 3d (borde: azul y rojo donde estaban los muros del mapa viejo) después del 3c.
- D1: sigue sin responder.

► A091 · R1.3 · [CC]+[R]: con relieve 0 el verde se acerca al remake solo en 2 de 4 escenas (x149, n143), y el tránsito no existe: los pasos entre pilastras se leen como muro y no hay ruta plaza → norte, de modo que V2 (yaw por flujo) queda bloqueado en 6 de 8 escenas por el dato (R2 / H), no por `src/`
