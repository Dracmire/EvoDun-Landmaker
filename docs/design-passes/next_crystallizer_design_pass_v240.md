<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v240.md | created_at: 2026-11-12T01:46:45.800903Z -->

# Design pass v240 — Reparos de [U] al Paso 3a: tomas al repo, prompt reescrito, galerías en X y fondo (2026-11-11, 22:45)

Etiquetas: [U] usuario · [R] revisor (yo) · [Repo] código o docs en el repo (main `e882c5c`) · [CC] informe de CC.

## 1. Reparos de [U] (22:38) [U]
1. Mucho de Najimi es caminata en dirección X, que pide manejar FONDO y PRIMER PLANO; al acercarse al fondo, las ventanas tienen un fondo de color que resalta: es el caso clásico de 3D más un fondo o cubemap.
2. «Tú elegiste las tomas, ¿por qué me pides que las complemente? Usa el vídeo.»
3. «¿Qué 3 tomas? ¿No quedamos en que las cosas están en el repo? Solo indícalo.»
4. «¿Por qué me dices decidir a mí? Explica y dame opciones. ¿Por qué no se puede hacer merge?»
5. «¿Entrego el prompt?»

## 2. Qué estaba mal en mi respuesta [R]
- Traté el fallo de la plaza en X como un fallo suelto («Paso 3b»). Con lo que dice [U] es un caso central de la torre: el fallo mide justo lo que pide una galería en X (primer plano que tapa el camino, fondo detrás).
- Pedí a [U] adjuntar tomas a CC y completar las que faltaban: las tomas las elijo yo, del vídeo, y viven en el repo; el prompt solo las indica.
- Dejé decisiones sin explicar ni dar opciones.
- El Paso 3a tal como estaba en el Proyecto NO debía pegarse: decía «tomas adjuntas por [U]» y dejaba el fondo sin medir. Queda reemplazado (ver §4).

## 3. Qué hice [R]
- Saqué 10 fotogramas nuevos del piso 2 (1:37–2:14) buscando el vídeo en pasos de 2 s con el navegador integrado (búsqueda del reproductor + recorte de la zona del vídeo). Descarté los fotogramas con fundido (1:35, 1:55). Tamaño 555 × 312 (el panel está estrecho: menos que los 694 × 391 de las 3 tomas anteriores). Sin minimapa (solo aparece con el grupo en movimiento).
- Subí al repo, rama `docs/najimi-floor2-ref` (PR #92), commit `8a23a48`: carpeta `docs/crystallizers/03-stage/refs/dq3/remake/najimi_f2/` con 14 archivos (13 tomas + la composición de los 3 minimapas) y las filas 41–54 de `refs/dq3/index.md` con la línea de procedencia (vídeo de terceros, canal The Boss Room, https://youtu.be/3STaQ8wZqcw). El nombre lleva el minuto:segundo (`rv_f2_mmss_…`). Verificado por la API: los 14 archivos con sus tamaños. PR #92: `mergeable_state` clean; título actualizado; el cuerpo sigue describiendo solo el recorte (no lo toqué: el entorno añade un pie al editarlo).
- Selección: cubrir las situaciones del piso (sala con hexagrama, ventana con pasto y escalera; rellano; galerías en X con viga en primer plano y cielo al fondo; pasillo entre pilares; muros con friso; pilares enormes y escalonados). Ninguna asignada a una sala del recorte.
- Prompt del Paso 3a reescrito (`claude/stage_m6_paso3a_go.md`): sin adjuntos; ruta del repo con `git fetch` + `git archive` de la rama del #92 (probado en un clon: 14 archivos); lista con sha256 corto; para qué sirve cada toma; asignación toma → sala con método y confianza (tarea 1); ventana por toma; dos lecturas nuevas (PRIMER PLANO y FONDO, tarea 3); diagnóstico de la caminata en X (tarea 4); clase (e) FONDO en la tabla de diferencias.

## 4. Lectura [R] (a ojo, sobre las 13 tomas)
- FONDO de color visto por ventanas: 0137, 0143, 0145, 0147 (pasto), 0158 (cielo y pasto); cielo más allá del borde lejano: 0149, 0153. PRIMER PLANO que cruza el cuadro: viga o barandilla baja en 0137, 0143, 0149, 0153; pilares enormes delante del camino en 0202 y 0204.
- El «vacío 0 %» de la Parte B medía que no hubiera hueco; el remake NO tiene hueco, tiene fondo. Hay que distinguir vacío (nada pintado) de fondo (algo pintado detrás). Hoy el viewer solo tiene el color de fondo (`E.BG_COLORS`) y las piezas F puestas a mano (billboards de `golden_door`, que cuentan contra el 30 %).
- Candidatos de mecanismo para el fondo (NO se decide aquí; lo decide [U] después del 3a): (1) un fondo por imagen o degradado detrás de todo el lienzo (cubemap / skybox 2D); (2) piezas de la capa F por regla (billboards, con el tope del 30 %); (3) terreno lejano pintado por rol. Ver ◇ T18.
- Limitaciones de mi captura: 555 × 312; descripciones a ojo; muestreo cada 2 s (los fotogramas intermedios no se vieron); 0137 viene de una captura sin recomprimir (PNG); ninguna toma está situada en el mapa.

## 5. Decisiones de [U], con opciones (la explicación completa va en el chat)
- **Merge de #92:** nada lo impide (limpio, solo docs, `main` sin protección). Opciones: (1) [U] lo mergea en GitHub (un clic); (2) autoriza que lo intente yo por la API (las escrituras directas que probé me dieron 403; el endpoint de merge no está probado); (3) no se mergea y CC lee de la rama (el prompt ya lo hace). Recomiendo (3) hasta que el 3a termine, y (1) después.
- **Contrato de M6:** (a) un guion por mapa; (b) un guion genérico en `tools/` que lee el PNG y saca los roles con las reglas R1–R3 + H; (c) un módulo JS en el visor, para que [U] lo use desde la página. Recomiendo (b) y decidir tras el 3a, que dice si las reglas generalizan y qué clases faltan.
- **T4 de la plantilla (el POI va como prop):** recomiendo que sí; es lo que el remake hace (el rey en una tarima baja, la sala sin terreno elevado) y lo que midió el Paso 2.
- **Atribución en #91 / #90 (v232):** (1) dejarlo; (2) editar los cuerpos y fijar una regla en `CLAUDE.md`; (3) reescribir las ramas con force-with-lease. Recomiendo (2) mínimo, solo si [U] lo pide.
- Heredados sin cambio: mergear #91; ratificar el criterio de oclusión; `CLAUDE.md` docs-only; ramas `stage-throne-volumes` y `stage-throne-dress`; Ancla v2; M2d, T02, T05/T11, T13, T14, T17.

## 6. Plan
- [U] pega el Paso 3a reescrito a CC (no hay nada que adjuntar). CC entrega: respuestas a las 4 preguntas, asignación, hojas, lecturas con PRIMER PLANO y FONDO, diagnóstico en X, tabla de diferencias con clase (e), lectura de composición.
- Después: [U] juzga la composición y decide el contrato de M6 y el mecanismo de fondo.

► A085 · R1.3 · En las 13 tomas del piso 2 el remake pinta un fondo de color (pasto, cielo) tras ventanas y más allá del borde lejano y, en las galerías en X, un primer plano que cruza el cuadro: el «vacío 0 %» de la Parte B medía hueco, no fondo; fondo y primer plano pasan a ser lecturas y clase (e) del Paso 3a

◇ T18 · mecanismo de fondo para el modo 3 (imagen o degradado detrás de la geometría, skybox / cubemap 2D): hoy solo hay color de fondo y piezas F a mano; decidir después del 3a si hace falta y quién lo construye
