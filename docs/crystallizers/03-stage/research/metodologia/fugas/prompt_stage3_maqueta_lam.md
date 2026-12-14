# Prompt para CC: la maqueta 5F congelada vista en Stage 3 con la conversión T_λ (14 de diciembre de 2026)

Se pega tal cual en CC, con el go adjunto (`go_stage3_maqueta_lam.md`, copia del que está en el proyecto EvoDun como `claude/stage3_maqueta_lam_go.md`).

```
Lee y ejecuta el go adjunto: stage3_maqueta_lam_go.md
(también está en el proyecto EvoDun como claude/stage3_maqueta_lam_go.md).
Parte de main 71e98a11 (el PR #177 ya está dentro).

Qué pide: un ejemplo nuevo del modo 3, «Maqueta 5F (lectura)», que dibuja los datos
congelados de la maqueta (20 salas) con el checkbox de #177 (apagado al abrir), λ por
la inicial del nombre de la sala (X 0.79, Y 0.76, h 0.81), héroe parado en el centro
de la sala, sin caminar. Sin efectos, sin props, sin recuantizar alturas.

Empieza por el paso 0 del go: lectura y reporte de ≤ 8 líneas (cómo dibuja Stage 5 la
maqueta, si conviene armar un S o un pintor propio en src/s3/, qué líneas compartidas
tocarías, costo por cuadro) y sigue con la vía que recomiendes, salvo que exija más
que una rama de ui.js detrás de la bandera del ejemplo, una fila de modes.js y el
control: entonces PARA y dime.

REGLAS DURAS: las del go (viewer general intocable salvo lo genérico y opcional;
Stage 3 solo DAC3, sin llamar a E.shape / E.rooms / E.roomTypes / E.pocket; la maqueta,
el vessel y Stage 5 sin cambios, con los hashes iguales a main; Cam 1-9 y la tabla de
hashes idénticas; PR abierto y SIN merge; commits como Dracmire sin firmas de Claude;
si una prueba falla dos veces, PARA). Referencia en Python de los mismos datos con la
misma T_λ: rama docs/fugas-topologia, tools/fugas/maqueta_cam.py (no la mergees).
Reporta: paso 0, tabla de código compartido, hojas de las 7 salas con toma del juez
(2.5D | apagado | encendido) y diferencias, compuertas y qué no corrió. Sin veredicto.
```
