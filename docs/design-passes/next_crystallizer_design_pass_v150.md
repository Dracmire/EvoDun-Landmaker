<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v150.md | created_at: 2026-11-07T17:32:58.866951Z -->

# Pase de diseño v150 (2026-11-07 14:29)

Pedido [U]: si se usan archivos viejos, dejarlos en el repo para no re-subirlos; el resto del plan está bien; generar el plan como md.

## Hecho
- `claude/MVP_viewer_2dhd.md` reescrito (v150): nuevo paso M0 (plan, brújula y par de referencia al repo, PR de docs y datos); M3 lee el par desde `refs/` del repo; sección 3b con layout y reglas del material de referencia; riesgo de copyright reescrito.
- `claude/BRUJULA_modo3.md` actualizado (M0, sección de material de referencia, decisión 14:29).
- Enviado el md al usuario.

## Verificado [Repo, clon en 86cfed4, origin/main c851b8f incluye #68]
- No existe carpeta de corpus ni de refs en el repo; `reference/` es solo el C# del usuario (read-only). `docs/` ya tiene capturas PNG (14 MB) y `docs/crystallizers/03-stage/` existe.
- `.git` pesa 70 MB.
- `dist/` solo tiene `viewer.html`; no hay workflow de Pages en el repo.
- CLAUDE.md dice que el usuario usa el viewer por GitHub Pages.

## No verificado
- Si `Dracmire/evodun-landmaker` es público (Pages gratis exige repo público). Si lo es, los rips y capturas quedan públicos.
- Qué rama o carpeta sirve Pages (si `refs/` quedaría publicado).
- Los archivos del par (rip Forest/Plains, mapa o captura Shrine of the Plains, 3–4 capturas): siguen en el Drive del usuario.
- Qué es el PR #70 (head b247294).

## Siguiente
1. Usuario: confirmar si el repo es público; subir el par a CC una vez.
2. Yo: pedido corto para CC de M0 (docs + datos) y pedido de M2 (modo 3 independiente de la fuente, fixture sintético, carril rápido).
