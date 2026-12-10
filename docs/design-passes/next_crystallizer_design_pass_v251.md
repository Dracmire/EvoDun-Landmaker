<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v251.md | created_at: 2026-11-12T10:35:10.981540Z -->

# Design pass v251 — hojas p3e vistas; veredicto del verde; ajuste del prompt 3f (2026-11-12, 07:50)

Etiquetas: [U] usuario · [R] revisor (yo) · [Repo] código o docs en el repo · [CC] informe de CC.

## 1. Qué dijo [U] (07:32) [U]
Adjuntó `p3e.zip` (9 hojas de CC: `p3e_sombras`, `x149`, `n137`, `c156`, `m206`, `e202`, `h204`, `n143`, `p214`) y preguntó si le da el paso 3f a CC.

## 2. Qué vi en las hojas [R] (lectura a ojo + medida por umbral de color; aprox.)
- `p3e_sombras`: amarillo = sombra de columna (15), cian = sombra de muro/pilastra (69), magenta = dudoso (0); 84 tiles pasan de muro a suelo. Los cian están pegados a los muros y los amarillos junto a las 3 columnas del salón este: coherente con lo descrito en v248–v249.
- Hojas de escena (remake con capas | V4+V2 provisional | V5 | V5+V2 ruta, rojo apagado):
  - c156: el pasillo entre dos filas de prismas altos se parece al remake en composición (pasillo flanqueado por pilares).
  - x149 (0149 y 0153): V5+V2 muestra sala con muro al fondo y bloques a los lados; V5 sin orientación casi no tiene muros (suelo 82 %): la orientación cambia mucho la lectura.
  - e202: sala simétrica con filas de prismas a ambos lados; falta la escalera central y los tótems rojos (ya conocido: clase a/c).
  - n143: sala con bloques al fondo; en V5+V2 el héroe sale más grande y más abajo (pies en ~79 % de la altura vs ~55 % en las demás).
  - n137, m206, h204, p214: suelo plano con muros / prismas; sin escaleras ni balaustrada (el mapa viejo no las da).
- Medida de [R] (script `medir_p3e.py`, color del suelo (60,108,76) ± 36 en L1; sin la banda de cabecera): suelo en V5+V2 = x149 38 % · n137 63 · c156 61 · m206 77 · e202 66 · h204 64 · n143 51 · p214 61.
- Remake «verde sin rojo» (a ojo, ±5): 0149 38 · 0153 34 · 0156 48 · 0143 43 · 0202 42.
- Comparación: el visor tiene de más en c156 (+13), e202 (+24) y n143 (+8); coincide en x149 (38 vs 34–38). No hay remake para n137, m206, h204 y p214 con capas leídas.

## 3. Veredicto [R]
El verde se lee como espacio continuo plano y su peso es plausible; lo que falta es lo que el mapa viejo no da (escalera, balcones, vigas) y el primer plano. Sí se puede dar el 3f.

## 4. Ajuste del prompt 3f [R]
Hallazgo: V5+V2 ya dibuja prismas altos y oscuros (filas a los lados). Origen NO verificado: pueden ser columnas R3 del mapa viejo o columnas SIDE de `planes`. La regla (b) del 3f (pilar rojo sobre columnas y pilastras) los habría duplicado. Cambios en `claude/stage_m6_paso3f_go.md`:
1. Tarea 2: CC debe decir de dónde sale cada prisma existente (R3 / `planes` SIDE / volumen) y cuántos hay por escena; si ya hacen de pilares laterales, la regla (b) queda vacía y solo queda el parapeto.
2. Tarea 3 (b): el pilar rojo solo va sobre PILASTRAS del mapa viejo en tramos cercanos o laterales SIN prisma; los prismas actuales no se tocan.
3. Tarea 5: línea de base medida por [R] (arriba) para comparar; CC explica el héroe grande y bajo de n143.
4. Honestidad: si el rojo queda por debajo de 15 %, no se rellena con vigas, arcos ni pilares sin fuente: se informa. 15–40 % es referencia, no meta.

## 5. Pendiente
- [U] pega el 3f (versión ajustada) a CC.
- Siguiente: informe de CC → revisar el overlay puro (hash), la regla de borde y la sala lateral n143.
- Abiertos: posición del héroe en e202; escaleras como micro-terrazas; K = 4 / 5↔9; azul demasiado alto (muros viejos planos sin borde).

► A096 · R1.3 · Hojas p3e (8 escenas): el verde se lee como espacio continuo plano; el suelo del visor (51–77 %) supera al del remake sin rojo (34–48 %) en c156, e202 y n143 y coincide en x149; faltan escalera y primer plano
► A097 · R1.3 · Los prismas altos que V5+V2 ya dibuja pueden ser columnas R3 o columnas SIDE de `planes` (origen sin verificar): el 3f no debe duplicarlos con pilares rojos
