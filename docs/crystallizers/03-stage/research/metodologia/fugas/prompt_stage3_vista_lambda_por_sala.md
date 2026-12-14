# Prompt para CC: Stage 3, conversión T_λ como checkbox (versión 2, 14 de diciembre de 2026)

Se pega tal cual en CC, con el go adjunto (`go_stage3_vista_lambda_por_sala.md`, versión 2, copia del que está en el proyecto EvoDun como `claude/stage3_vista_hd2d_lambda_por_sala_go.md`). Reemplaza el prompt de la versión 1 y la «opción A» de la parada de CC.

```
Lee y ejecuta el go adjunto (versión 2): stage3_vista_hd2d_lambda_por_sala_go.md
(también está en el proyecto EvoDun como claude/stage3_vista_hd2d_lambda_por_sala_go.md).
Reemplaza a la versión 1 y a la opción A de tu parada.

Qué cambió, por decisión de Eduardo:
- La conversión T_λ NO es una cámara nueva: es un CHECKBOX del panel de Stage 3,
  APAGADO por defecto, que cambia la proyección de Cam 6. Sigue siendo kind 'persp'.
  Apagado = todo idéntico a main.
- Se IGNORA el desvío del near del clamp y no se toca heroScreenPan. Sin registro
  de cámaras y sin tocar src/stage.js. El checkbox queda deshabilitado en los
  ejemplos que declaran heroScreen. Reporta el desvío medido, no lo corrijas.
- El único cambio genérico en código compartido es UNA línea en makeCam
  (render.js): si view.proj existe, devuelve view.proj(S,P,view,w,h).
  El resto (checkbox) va detrás de stageOn() en ui.js, modes.js y controls.js.
- lamCam (src/s3/lamcam.js) usa view.focus como pivote y expone persp:true,
  D = f/sc y depth con D - depth = z.
- Al encender el checkbox, heroFrac pasa a 0.097 (restaura al apagar).

Parte 1 se construye (checkbox, lamCam, pruebas contra golden_tlam.json, hojas de
tres paneles de las salas 17, 20, 27, 6 y 5). Parte 2 es solo un informe en el
chat. Referencia numérica: rama docs/fugas-topologia, commit 3ec6abef; no la
mergees.

REGLAS DURAS: las del go (viewer general intocable salvo la línea view.proj;
Stage 3 solo DAC3; maqueta, vessel y Stage 5 intactos; sin efectos; Cam 1-9 y la
tabla de hashes idénticas; PR abierto y SIN merge; commits como Dracmire sin
firmas de Claude; si una prueba falla dos veces, PARA). Compuertas:
test_cams, test_modes, test_controls, test_stage_cam, las pruebas nuevas y
`regress --sample 1/4` en segundo plano, con segundos y lo que no corrió.
Reporta: tabla «qué cambió en código compartido», hojas y diferencia checkbox
apagado vs encendido, compuertas, informe de la Parte 2. Sin veredicto.
```
