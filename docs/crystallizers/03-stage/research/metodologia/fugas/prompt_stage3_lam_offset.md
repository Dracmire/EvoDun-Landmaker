# Prompt para CC: offset común de λ y héroe centrado en la maqueta (14 de diciembre de 2026)

Se pega tal cual en CC, con el go adjunto (`go_stage3_lam_offset.md`, copia del que está en el proyecto EvoDun como `claude/stage3_lam_offset_go.md`).

```
Lee y ejecuta el go adjunto: stage3_lam_offset_go.md
(también está en el proyecto EvoDun como claude/stage3_lam_offset_go.md).
Parte de main 9b02cb6c (los PR #177 y #178 ya están dentro).

Qué pide, dos cosas pequeñas del modo 3:
1) Un slider común «offset de λ» (−1 … +1, paso 0.05, 0 por defecto): λ_efectivo =
   clamp(λ_sala + offset, 0, 1). 1 es exactamente Cam 6, 0 es una fuga. Solo activo con
   el checkbox «HD-2D projection» encendido. El λ se calcula hoy en tres sitios de ui.js
   (view(), la vista del seguimiento / pick, maqLamInfo): los tres deben usar UN solo
   ayudante con el offset. Offset 0 = píxeles idénticos a hoy.
2) En el ejemplo «Maqueta 5F (lectura)» solamente: un checkbox «Camera limit at the
   maqueta edge», APAGADO por defecto = no se llama a E.stage.clamp y el héroe queda en
   el centro del panel en las 20 salas; encendido = lo de hoy. No toques src/stage.js.

Sin efectos, sin cambiar alturas, pilares ni muros de la maqueta, sin slider de distancia.
Reporta: tabla de código compartido, hojas de las 7 salas (4 paneles, héroe centrado),
% de vacío por sala con el límite apagado / encendido, compuertas y qué no corrió.

REGLAS DURAS: las del go (viewer general intocable salvo lo propio del modo 3 detrás de
stageOn() / la bandera del ejemplo, sin tocar src/render.js; Stage 3 solo DAC3; la maqueta,
el vessel y Stage 5 sin cambios, hashes iguales a main; Cam 1-9 y la tabla de hashes
idénticas con los valores por defecto; PR abierto y SIN merge; commits como Dracmire sin
firmas de Claude; si una prueba falla dos veces, PARA y dime si el fallo está en el código
o en la prueba). Sin veredicto: decide [U] mirando.
```
