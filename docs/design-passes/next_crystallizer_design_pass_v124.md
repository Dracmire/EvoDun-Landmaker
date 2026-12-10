<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v124.md | created_at: 2026-11-05T05:11:21.589517Z -->

# next_crystallizer_design_pass_v124 — cadencia de verificación (5-nov-2026)

## Pregunta [U]
"Termina un verificador y empieza otro; ¿no son muchos 3 o 4 verificadores de 30 min por corrida? Significa un avance cada 2 horas o más."

## Estado
- PR #58 (S2) mergeado por el usuario: origin/main = 585f4e3 "Merge pull request #58 from Dracmire/stage-s2" [Repo, verificado].
- Siguiente: polish-1 (GO en `claude/stage_polish1_go.md`, con la política de abajo incluida).

## Qué pasa [VERIFICADO leyendo tools/verify.sh en origin/main]
- `verify.sh` ejecuta sus partes una detrás de otra (bucle `for p in "${PARTS[@]}"`, línea 143). Por defecto: node → ui → regress → zbuf.
- `regress` crea un worktree de origin/main y renderiza dos juegos de imágenes (viejo y nuevo) por cada conjunto: es la parte pesada por diseño (365 imágenes comparadas).
- Los tiempos por parte quedan en `/tmp/evo-verify/<fecha>/<parte>.time`.
- Mi máquina tiene 2 núcleos; la de CC y la del usuario, no las conozco.

## Dónde se va el tiempo [R, hipótesis; tiempos NO medidos por mí]
1. Las partes de verify.sh en serie (lo que se ve como "termina uno y empieza otro").
2. El subagente `verifier` independiente, que CC lanza además.
3. Repetición de todo tras cada ronda de arreglos que salen de mi revisión: CC verifica, luego yo reviso, luego hay arreglos y se vuelve a verificar. Parte de esto es culpa de mis plantillas de GO, que exigían suite completa + verifier en cada entrega.
- Orden de magnitud por mensajes (aprox.): S2, GO 14:43 → informe de CC 20:06 → arreglos 21:36. No separa implementación de verificación.

## Lo que sí vale la pena conservar
- El `verifier` encontró fallos reales: prueba de los pies del héroe tautológica (#57), `tools/test_border.js` sobrescrito por error (#58), tests autorreferentes. Se queda, pero una vez por PR.
- Mi sonda de fugas (carga de imágenes/manifiesto) ha encontrado 2 fallos reales (yaw 180 filtrado a modo 2; select de borde desincronizado). Eso lo hago yo en la revisión, no hace falta repetirlo en CC.

## Política nueva [R] — se añade a todos los GO
1. Durante el desarrollo: solo los tests que toca el cambio. Ni verify.sh completo ni verifier.
2. En cuanto pasen: push y PR (borrador si falta la pasada completa) y aviso, para que yo revise EN PARALELO a la verificación completa de CC (evita la segunda ronda).
3. UNA pasada completa por PR con el código cerrado: `tools/verify.sh node ui regress zbuf` + UN `verifier` con el diff entero. CC anota los segundos por parte en el informe. Si tiene ≥4 núcleos puede lanzar `ui` y `regress` en procesos separados con `--out` distinto (el script es secuencial; hipótesis: ahorra tiempo solo si hay núcleos libres).
4. Tras arreglos por revisión: reejecutar solo los tests que el diff toca. `regress` y `zbuf` solo si `git diff origin/main -- src/` toca render, shape, rooms o código compartido; si no, el informe dice "regress no reejecutado: el diff solo toca X". No nuevo `verifier` para cambios de solo tests, docs o sincronización de UI; sí si cambia lógica de `src/`.
5. Si CC duda entre correr algo o no, no lo corre y lo dice en una línea.

## Efecto esperado [hipótesis]
No puedo prometer un número. Se mide con el PR polish-1: CC informa los segundos por parte y yo comparo con #58.

## Qué NO cambia
- Seguridad del trabajo: regress contra origin/main sigue siendo obligatorio en la pasada completa de cada PR (R2: apagado = píxeles idénticos).
- Reglas fijas: PR sin mergear, sin exportar a Unity, sin librerías externas, sin force-push, el estado de ventana termina en TODA salida incluida `loadFiles`.

Siguiente nota: v125.
