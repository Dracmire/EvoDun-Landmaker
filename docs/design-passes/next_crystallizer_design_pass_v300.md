<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v300.md | created_at: 2026-11-15T04:52:30.886261Z -->

# Design pass v300 — [U] elige la opción 1; criterio «lo que depende de mis lecturas no es constructivo»; lectura del repo: qué relieve entrega el generador al modo 3 (2026-11-15, tras el mensaje de las 01:50)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Repo] código en el repo (solo lectura).

## 1. Qué llegó (01:50)
[U]: «1 — ok; asumamos que lo que hay es lo mejor posible: en el momento que empezaste a depender de mis lecturas, dejó de ser constructivo para el desarrollo». Se cierra el rastro «remake de Najimi» (4c–5a) como resultado medido (nada se borra). Criterio nuevo [U]: ningún paso del desarrollo debe depender de que [U] lea hojas; [U] decide el rumbo y mira el resultado final.

## 2. Lectura del repo (solo lectura; base `e882c5c` = origin/main; se leyó código y docs, NO se corrió nada → NO VERIFICADO que hoy corran y pasen)
**Entrada que ya entrega el generador (el pack, `docs/pack-format.md`) [Repo]:** `elevation` (de ahí salen terrazas, subniveles y vacío), roles `zone`, `edge` (barrier / pass), `path`, `vegetation`, `poi`, máscara de agua, marcadores `stake` y `objectives`.
**Lo que el visor deriva de eso solo [Repo]:** niveles (`levelH`, `fine`, `levelMeta`), puertas y escaleras en las transiciones (`gates`, `passes`, `stairs`), cuartos DAC con su tipo (`roomMap`, `roomKind`), bordes por lado (`borderKind`: barrera / paso / borde de mapa), transitable / aislado / vacío / agua, bolsillo.
**Reglas del modo 3 que ya actúan sobre esos datos [Repo]:** C1 orientación por cuarto (eje puerta → puerta; yaw múltiplo de 90°), C2 planos por cuarto (muro de fondo, columnas laterales, rebaje del frente), C3 props, S2 bordes (ISLA / QUEBRADA), S3 peldaños, tracking del héroe, M3c POI como meta.
**A mano hoy [Repo]:** lista de cuartos de la ventana (`roomSet`), héroe, objetos / volúmenes / vestuario (trono, toma dorada); en Forest y Aurhea las zonas, alturas A / B, camino y POI salen de un script `derive_roles.py` desde el mapa viejo (las alturas son supuestos).
**No existe [Repo]:** la cadena DAC viva en modo 3 (R6: «later PR»), Pocket multi-cuarto, parapetos / plinto / estatua como regla (la columna lateral de C2 es genérica). El pipeline de píxeles de Najimi vive en la copia de CC (`/tmp/m6n`), fuera del repo: nunca fue la ruta de entrada del repo (que siempre fue un pack con roles).
**Lecturas objetivas ya existentes [Repo]:** `tools/stage_readings.js` calcula desde la forma S y la proyección de la cámara (no desde píxeles, sin lectura de [U]): M5a escala del héroe en pantalla, M5b ancho de ruta en H, M8b orilla lejana, M3a fondo cerrado, M4 meta dentro del encuadre, M1 número de plataformas, lakeW. Casi 1 a 1 con las fallas del Ancla v1 (fondo abierto, meta fuera de cuadro, héroe a otra escala, capas ausentes, ruta ilegible). `tools/ui/m4_pair.js` ya lleva la toma emparejada con las lecturas.

## 3. Lectura de [R]
- El Ancla v1 pide una prueba de Generación «sin fallas» sobre un mapa nuevo sin assets: esa mitad se puede puntuar con las lecturas objetivas, sin remake ni lecturas de [U]. El «se parece al remake» solo hace falta para Capacidad (ya ✓).
- Borrador de Ancla v2 (NO aplicado; requiere aprobación de [U]): «¿Puede el modo 3 producir por reglas, sobre un mapa que sale del generador (pack con elevación y roles) y que no se usó para afinar las reglas, una escena 2D-HD con 0 fallas medibles?» Criterio: lecturas automáticas con umbrales fijados ANTES de correr; [U] mira el resultado una sola vez al final.
- NO VERIFICADO: cómo se ve hoy `dac_stage`; si las lecturas pasan en él; si los umbrales (p. ej. héroe 0,14 × 0,984) sirven para otros packs.

## 4. Propuesta de orden (sin decidir)
(1) [R] redacta, solo texto, la tabla de lecturas con umbral y el borrador del Ancla v2. (2) Tras la aprobación de [U], [CC] solo MIDE (sin cambiar reglas) las lecturas sobre `dac_stage` y 2 packs más. (3) Solo entonces reglas para las fallas que salgan.

## 5. Pendiente
- [U]: aprobar (1) o corregir. PRs #91 y #92 siguen abiertos hasta que [R] avise.
- «guardar»: Registro guardado hasta A188; A189–A233, T27 y T28 pendientes; el Estado vigente del doc de estado sigue desfasado.

► A232 · R1.3 · [U] elige la opción 1 y fija el criterio «lo que depende de mis lecturas no es constructivo»: el rastro «remake de Najimi» (4c–5a) queda cerrado como resultado medido (nada se borra); el desarrollo no puede depender de que [U] lea hojas
► A233 · R1.3 · repo e882c5c leído (solo lectura, no se corrió nada): el pack del generador ya trae elevación, zonas, bordes barrera / paso, camino, POI y agua; el modo 3 deriva por reglas niveles, escaleras en puertas, orientación, planos y bordes; y `tools/stage_readings.js` mide sin lecturas de [U] las fallas del Ancla (escala del héroe, fondo cerrado, meta en cuadro, ruta, plataformas); falta medir cuántas fallas salen hoy sobre datos del generador
