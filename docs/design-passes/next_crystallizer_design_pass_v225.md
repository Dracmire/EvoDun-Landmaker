<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v225.md | created_at: 2026-11-11T07:49:20.549886Z -->

# Design pass v225 — #90 mergeado; A-OK parcial de [U]; «commit» del documento de estado; la sala del trono se cierra (2026-11-11, ~04:50)

Etiquetas: [U] usuario · [R] revisor (yo) · [Repo] código del repo · [GH] consulta a GitHub (solo lectura).

## 1. Qué dijo [U]
- 04:06 «¿es mi idea o hace rato está mergeado? solo falta 90» (#89 sí lo estaba desde las 01:51; #88 desde las 22:32 del día 10).
- 04:13 pregunta qué texto añadí a la descripción del PR, si hubo un commit solo de texto y por qué lleva «mi nombre».
- 04:37 «está mergeado a main; se ve bien; parece que terminamos aquí». Replica a mi queja de la duración: una toma dorada es el modelo y de un modelo malo no se espera un buen derivado. Dice que hay una mejora grande desde Forest hasta aquí y que las alturas verticales hicieron la diferencia. Pregunta: «¿tenemos un A-OK parcial?».
- 04:44 «commit AOK parcial, cerramos la sala del trono».

## 2. Lo que verifiqué [GH]
- #90: `merged: true`, 07:23:58Z (04:23 hora de Chile), base `main`, merge commit `e882c5c`; `main` apunta a ese commit. El GIF de la caminata (908 342 bytes) y la prueba `test_throne_world_ui.js` están en `main`.
- La descripción en vivo coincide con mi borrador salvo que falta la línea «🤖 Generated with Claude Code»; el enlace de sesión del final sigue puesto. No hubo commit de solo texto: #90 conserva sus 3 commits (`d41f4a3`, `14615c2`, `83fba6b`); lo que se editó fue la descripción y el título, y eso no lo hice yo.

## 3. Reconocimientos de [R]
- La objeción de [U] es correcta. El tiempo no se fue en verificar de más sino en corregir un modelo equivocado (D1 primero, luego MAPA 1 descentrado). Mi propia revisión de MAPA 1 validó contra el PNG derivado y no contra el original del SFC (A061). Se retira mi queja de «llevamos mucho en una sola sala»; lo que se mantiene es la recomendación de no abrir más commits de pulido del trono.
- Las líneas de atribución (🤖 y el enlace de sesión) las añadí yo al borrador de la descripción porque el arnés de esta sesión las pide para PR y commits; no lo avisé al entregar el archivo y debí hacerlo. Pregunta abierta a [U]: si los commits y PR llevan esa línea o no.
- A065: la línea original se perdió al compactar la conversación; se registró reconstruida a partir del resumen, y así consta en el Registro.

## 4. «commit» hecho (documento de estado, rev 119 → 138)
| Qué | Resultado |
|---|---|
| Registro | filas A058–A068 añadidas arriba (A065 reconstruida); ninguna fila borrada |
| Tangentes | T15 y T14 añadidas arriba; T16 es la siguiente libre |
| Estado vigente | reescrito: sala del trono CERRADA con A-OK parcial; rama activa «ninguna hasta que [U] elija»; último avance A068; última tangente T15; siguiente paso; actualizado «S2 · 2026-11-11 (commit, cierre de la sala del trono)» |
| Mapa de ramas | R1.2 pasa a «cerrada (A-OK parcial de [U], 11 nov: sala del trono)» |
| Preguntas abiertas | #89 y #81 marcadas como mergeadas; texto de `CLAUDE.md` actualizado (#89 + #90, 35 %, «17 x 13 con una fila sur rebajada»); 4 preguntas nuevas (qué sigue del Norte, Commit 4 cubierto por la caminata, borrar ramas viejas, detalles de composición fuera del A-OK) |
| Bitácora | fila S2 ampliada (rama, resumen, avances A029–A068, deriva con el error de revisión de MAPA 1) |
| Ancla | sin tocar (la v2 sigue como propuesta; el campo «Ancla (v1)» del documento conserva sus textos de plantilla; el Norte vigente es el de la Brújula) |

## 5. Alcance del A-OK parcial
Cubre: composición de un interior hecha con geometría (volúmenes y niveles de terreno), sala simétrica, línea de visión en el eje ≤ 35 % a pasos de 0,5, caminata de 45 fotogramas sin saltos, billboards ≤ 8,84 % (tope 30 %), 22 estados `m2` y 33 imágenes `regress` idénticos a `main`.
No cubre: generación sobre un mapa viejo sin anotar (M6), el aspecto 2D-HD (T15), otras fuentes (salas de DAC, otros juegos), los detalles de composición del README del trono, el prisma blanco de los muros laterales y el vacío en x = 5 / 29. El criterio de oclusión quedó relajado 25 → 30 → 35 % por decisión de [U] del 10 nov y por la caminata (declarado).
Nota de rama: R1.2 («Marco por regla») queda cerrada como la sala del trono; la colocación del marco por regla sigue sin hacerse y pasa a R1.3 (M6) y R2. Si [U] prefiere dejar R1.2 activa para eso, se revierte la celda.

## 6. Pendientes de [U]
1. Qué sigue del Norte: M6 o T15 (T15 cambiaría el Ancla).
2. Si el Commit 4 del trono (tabla de movimiento) se da por cubierto con la caminata de #90.
3. Commit de solo documentación para CC con los textos de `CLAUDE.md` (#89, #90).
4. Quitar el enlace de sesión de la descripción de #90 (el repo es público); borrar las ramas viejas; Ancla v2 y las 7 sugerencias; T02, M5, M2d, T05 / T11, T13, T14.

► A068 · R1.2 · A-OK parcial de [U] (04:3x): el trono queda aceptado como composición de un interior con geometría de volúmenes y alturas (#90 en `main`, `e882c5c`); el Norte sigue abierto en generación sobre mapa viejo (M6) y en el aspecto 2D-HD (T15).
