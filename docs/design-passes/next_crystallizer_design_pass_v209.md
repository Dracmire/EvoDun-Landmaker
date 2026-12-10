<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v209.md | created_at: 2026-11-10T21:20:02.874001Z -->

# Design pass v209 — tutorial HD-2D de Cobra Code revisado con el video; documento de metodología en el repo (2026-11-10, ~18:30)

Etiquetas: [U] usuario · [R] revisor (yo) · [Tut] tutorial · [Ref] medido por nosotros · [Repo] del código.

## 1. Pedido de [U] (18:16)
Revisar el transcrito junto con el video `youtu.be/SEk51GQdeag`, resumir la técnica 2D-HD y dejar un documento de metodología en `docs/crystallizers/03-stage/research`.

## 2. Hecho
- VERIFICADO: el video es «How to make HD 2D Games in Unreal Engine 5», canal Cobra Code, 2024-11-20, 9:14 min. Es el mismo transcrito que ya se leyó en v33 (T1–T7). Se miraron metadatos y 4 fotogramas (3:52, 4:01, 5:52, 8:10): coinciden con el transcrito y no agregan números.
- VERIFICADO: la descripción lista 5 fuentes (un artículo de cgworld.jp y 4 videos). NO se abrieron: ningún valor está contrastado con las charlas originales.
- Documento: `docs/crystallizers/03-stage/research/hd2d_octopath_method.md`, rama `research-hd2d-octopath-method` (commit 73bf827), PR en borrador. Solo docs; no se corrió ninguna verificación.
- Excepción registrada: [U] pidió expresamente que yo escribiera este documento en el repo (la regla habitual es repo solo lectura para [R]).

## 3. Contenido nuevo respecto de v33
- Separación (E) atribuido al equipo de Octopath / (A) valores del autor.
- Contraste con mediciones propias: el «20° hacia abajo» cuadra con Octopath (≈ 15–20°, v39) y no con DQ3 (≈ 40–53°, v29); Cam 6 queda en 25° [Repo].
- Reparto por alcance del Ancla: cámara, bloques, régimen de escala interior y oclusión del primer plano tocan el modo 3; luz, post-proceso, texturas y props 2.5D van a Unity (T03).
- Cuatro preguntas abiertas [R]: dos regímenes de escala con la puerta como umbral; plano FRONT bajo o «enmascarable»; cámara por juego; marcador de sombra del sprite.
- Tabla de equivalentes en URP, propuesta [R] NO VERIFICADA.

## 4. Pendientes de [U]
- Mergear o descartar el PR en borrador del documento.
- Decidir si alguna de las cuatro preguntas entra a la cola (ninguna bloquea el Commit 1 del trono).
- Siguen los pendientes de v208 (pegar el Commit 1 a CC, «guardar» A013–A048, 7 sugerencias del Ancla, T02).

► A048 · R1 · El tutorial de Cobra Code (revisado con el video) queda como metodología en `research/hd2d_octopath_method.md`: respalda geometría por bloques y cámara de teleobjetivo, su 20° sirve para Octopath y no para DQ3, y deja abiertos el régimen de escala interior y la oclusión del primer plano.
