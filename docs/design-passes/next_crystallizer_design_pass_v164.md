<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v164.md | created_at: 2026-11-08T07:15:21.972499Z -->

# Design pass v164 — #75 mergeado, Aurhea confirmado, alcance de M3 explicado, repo público (2026-11-08, ~04:30)

Etiquetas: [U] usuario · [R] revisor (yo) · [Ref] material de referencia · [Repo] código/docs en main · [CC] informe de CC.

## 1. Qué dijo [U] (04:13)
- «75 merged, pero aún no entrego el prompt, ¿lo hice antes? ¿lo deshago?»
- Aurhea's Fountain = pond_peninsula: sí.
- Pidió que explique lo que dije sobre el mapa viejo.
- El repo es público por ahora y después será privado.

## 2. Verificado [Repo, origin/main 3254a02, 04:2x]
- #75 está en main (merge 3254a02) con sus dos commits revisados (c630688, 862effd). La rama `stage-m3-poi` termina en 862effd: el commit 3 (signo canónico) NO existe todavía. No hay nada que deshacer. Consecuencia: el commit 3 pasa a un PR aparte desde main (`stage-m3-canon`); pedido reeditado en `stage_m3_poi_goal_c3_go.md`.
- Los dos archivos de Aurhea están en el repo: `refs/dq3/old/aurheas_fountain.png` y `refs/dq3/remake/r_20261030_050039_pond_peninsula.png` (foto de una pantalla).
- Medido por mí en el mapa viejo de Aurhea (401 × 513 px; mapa 25 × 22 tiles de 16 px + panel de créditos): un umbral de color azul (b > r + 50 y b > g + 20, mitad del tile) da un lago de 56 tiles con una península de 2 tiles de ancho que entra desde el sur hasta la fila 10, entre dos brazos de agua. O sea: agua y península se detectan solas desde el mapa viejo, sin mapa de zonas del remake.
- `refs/` del repo pesa 26,4 MB en 52 archivos (rips y capturas del remake); todo `03-stage` con las capturas propias, 83,9 MB en 244 archivos.

NO VERIFICADO: que el repo sea público hoy (lo dice [U]; `gh` no puede consultarlo desde esta sesión); si el visor se sirve por GitHub Pages.

## 3. Alcance de M3 (explicado a [U]; SIGUE pendiente de que lo acepte)
- Un mapa viejo no trae relieve. En M3 el relieve sale de una anotación (zonas de v53 + alturas supuestas A/B en Forest). M3 prueba las reglas de render (rasgos 1-6) sobre un mapa viejo anotado; NO prueba que el visor deduzca solo el relieve del trazado (rasgos 7 y 8: ribete → tarima con escalera, agua alrededor del POI → pocket), que sigue post-MVP.
- Matiz para M3b: el agua y la península de Aurhea se pueden derivar del mapa viejo con un script de color; solo las alturas siguen siendo hipótesis.
- Opciones: A) aceptar (recomendada); B) exigir en el MVP la deducción automática de relieve (agrega rasgos 7-8; M4 se retrasa).

## 4. Repo público: lo que se le dijo a [U]
Las imágenes de `refs/` son arte de un juego comercial (rips de Paco y capturas del remake); hacer el repo privado después no las saca de forks, clones, cachés ni del historial. Opciones: dejar como está, pasar a privado ya, o retirar `refs/` con reescritura del historial (choca con la regla «sin force-push»: decisión de [U]). No es asesoría legal.

## 5. Abierto
- [U]: aceptar o no el alcance de M3; qué hacer con el repo público; si se usa GitHub Pages.
- Siguiente en la cola de [R]: pedido de M3b (roles de Aurhea desde el mapa viejo por color, POI en la punta de la península, altura del agua y de la orilla como hipótesis [R], juez = toma emparejada contra la foto del remake).
- CC: PR `stage-m3-canon` y Paso 0 de M2c.
