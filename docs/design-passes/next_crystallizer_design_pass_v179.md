<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v179.md | created_at: 2026-11-09T06:44:59.262401Z -->

# Design pass v179 — Ancla en palabras de [U], correcciones y primer llenado del documento de estado (2026-11-09, ~04:00)

Etiquetas: [U] usuario · [R] revisor (yo) · [Repo] código/docs en el repo · [CC] informe de CC.

## 1. Qué dijo [U] (03:40)
El Ancla sigue siendo el desarrollo de un cristalizador 2D-HD que se vea como modo 3 en el visor online. El visor no provee texturas ni props, pero sí enmarca la vista 2D-HD de forma consistente en varias tomas. No debería ser una tarea titánica (2D-HD es un sistema muy usado y relativamente simple). Debería reproducir la vista de un mapa viejo, o generar un mapa nuevo sin assets, «100 % como el remake» en vista, ángulo, composición, profundidad y cámara. Pidió corrección si se equivoca. M4a ya fue entregado (PR #81: 2 commits, 6164838; el commit 3 sigue sin pegarse a CC). Pidió llenar los huecos de las instrucciones nuevas.

## 2. Correcciones [R]
1. CORRECTO: el Ancla (cristalizador 2D-HD visto en el modo 3 del visor) y «el visor no provee arte».
2. MATIZ: el visor sí provee volúmenes y ranuras de reemplazo (cubos apilados, billboards con etiqueta) que fijan DÓNDE va algo y de qué tamaño. Sin ellos no hay encuadre. Lo que no provee es el arte.
3. «No titánico»: cierto para la cámara y el look (Unity: tilt-shift, bloom, luz); falso para la composición. En el remake las cuatro capas (primer plano, guía, meta, fondo) parecen colocadas a mano por mapa. Automatizarlas es el trabajo (M4c Marco, M6 relieve). Lo que queda son tres pasos (M4c, M5, M6), no una montaña; pero la parte difícil es esa.
4. «100 %»: no es alcanzable ni medible como criterio. El remake rediseñó el interior (equivalencia topológica, no por tile) y su zoom cambia por zona (héroe 0,09–0,13 en Forest, 0,14 en Aurhea). El criterio pasa a ser equivalencia de composición dentro de bandas medidas del remake, en varios lugares-tipo y 2 fuentes (regla 7 de la brújula). Cámara, ángulo, capas y profundidad como capas: dentro; desenfoque y luz: fuera (look, Unity).
5. «Generar un mapa nuevo»: ya corre sobre salas de DAC; otras fuentes (noise, Shrine-Pier, Snake) vienen después. Se anota como rama R2.

## 3. Documento de estado (Claude Docs «Estado de investigación», https://claude.ai/artifact/4dgFsmfo9Kg5oga4cVJdM6)
Llenado el 2026-11-09 (antes era la plantilla):
- DIRECTO: Estado vigente; Mapa de ramas (R1, R1.1–R1.4, R2); Registro (A001 línea base; A002–A007); Preguntas abiertas; Tangentes (T01 pulido diferido, T02 repo público, T03 preset de Unity); Bitácora (S1).
- SUGERENCIAS (esperan aprobación de [U], 7 tarjetas): título (`[Metodología]` → «Cristalizador 2D-HD (modo 3)»), las cinco celdas del Ancla v1 y la nota de versión. El Ancla no se modifica sin aprobación.
- IDs: A001 y T01 eran filas de ejemplo de la plantilla; pasan a ser entradas reales de línea base (nunca hubo una marca real con esos IDs). Siguen A002–A007 y T02–T03.
- Rama del Registro: las marcas A002–A007 conservan «R1» como en el chat.

## 4. Ramas
R1 modo 3 (Stage) · R1.1 juez (Forest) · R1.2 Marco (M4c) · R1.3 relieve automático (M6) · R1.4 guardar y recargar (M5) · R2 mapas generados sin assets.

## 5. Siguiente
Pegar en CC `stage_m3_m4a_c3_go.md` (commit 3 de #81) y después `stage_m3_m4c_forest_step0_go.md` (Paso 0 de solo informe). [U] aprueba o edita el Ancla v1 en el documento.

## 6. Marcas
► A006 · R1 · el criterio de terminado no puede ser «100 % como el remake»: es equivalencia de composición dentro de bandas medidas, en varios lugares y 2 fuentes.
► A007 · R1 · lo simple del 2D-HD es la cámara y el look (Unity); lo caro es la composición, que en el remake parece colocarse a mano: automatizarla (M4c, M6) es el trabajo del cristalizador.
◇ T02 · repo público con rips y capturas de terceros: decidir el paso a privado antes de publicar con Pages.
◇ T03 · preset de Unity (URP: tilt-shift, bloom, luz) para el look HD-2D, después de los cristalizadores.

## 7. Fe de erratas (v180)
- A006 («el criterio no puede ser 100 %») queda DESCARTADO: fue un malentendido mío. El «100 %» de [U] es la prueba de capacidad, no una meta de copia.
- A007 («lo caro es la composición») queda DESCARTADO: [U] 04:06, el 2D-HD original se armó poniendo modelos 3D; hoy no es titánico.
- Sustituidos por A008 y A010 (ver v180).
