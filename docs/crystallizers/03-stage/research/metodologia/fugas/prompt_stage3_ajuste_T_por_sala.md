# Prompt para CC: ajuste de T por sala contra el juez (borrador, 15 de diciembre de 2026)

**No se lanza sin el go de [U].** Se pega tal cual en CC con el go adjunto (`go_stage3_ajuste_T_por_sala.md`; copia en el proyecto EvoDun como `claude/stage3_ajuste_T_por_sala_go.md`).

```
Lee y ejecuta el go adjunto: stage3_ajuste_T_por_sala_go.md (también en el proyecto EvoDun
como claude/stage3_ajuste_T_por_sala_go.md). Parte del main actual (di el hash): ya trae
#179, #180 y #181. Ignora lo de stage5-p7-pintura: fue el PR #175 y d51fc1e está en main.

Qué pide, en una línea: medir (σ_eff, θ_eff) de cada sala contra las tomas del juez DQ3
(y OT2 como contraste) con la misma métrica E de tools/fugas, las tres guardas de 4g en 2D,
una prueba de recuperación con mocks de parámetros conocidos y una medida de identificabilidad;
y declarar esos valores en xfByRoom.eff de los dos ejemplos de la maqueta (T sigue apagada
por defecto).

Dato nuevo que el go usa y que debes verificar con tu propia prueba: las T con el mismo foco
se componen sumando k: T_{k2}∘T_{k1} = T_{k1+k2}. Cam 6 = ortho(25°)∘T_{k6}; bajo Cam 6, la
k efectiva es k6 + k. Agrega esa comprobación (j) a tools/test_xf.js.

REGLAS DURAS: las del go (render.js sin cambios; maqueta, vessel y Stage 5 con hashes de main;
fotogramas del juez NUNCA al repo, solo a tools/ui/out/ ignorada por git; no cambies
expectativas ni umbrales; PR abierto SIN merge; commits como Dracmire sin firmas de Claude;
si una prueba falla dos veces, PARA y dime si el fallo está en el código o en la prueba).
Si la prueba de recuperación no recupera los parámetros conocidos, PARA y dilo antes de
reportar números sobre el juez. Sin veredicto: decide [U] mirando.
```
