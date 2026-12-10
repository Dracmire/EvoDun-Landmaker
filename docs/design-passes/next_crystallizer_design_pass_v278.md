<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v278.md | created_at: 2026-11-14T01:49:37.424235Z -->

# Design pass v278 — veredicto de [U] sobre la rejilla del 4d-2 (V0, V1, V2, S1, S2) (2026-11-13, 22:47)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Repo] código en el repo (solo lectura). Notación de variantes: (vScale; exag): V0 (1; 1) · V1 (1; 1,3) · V2 (1; 1,6) · S1 (1,25; 1,0) · S2 (1,25; 1,3).

## 1. Qué llegó (22:47), palabras de [U]
- Veredicto por escena: 149 «V0 o S1»; 206 «V2 o S2»; 156 «V1 o S2»; 204 «V1 o S2»; 137 «failed shot»; 202 «V1 o S1». Sin veredicto en este mensaje: 0143 y 0214 (6 de 8 escenas). Del 4d (19:42), sobre 0214: «V1 es mejor».
- «Siempre 2 tomas satisfacen (excepto el failed shot)»; las escenas mejoraron «como un +1 a través del tablero» pero ninguna llega a 10/10; la mayoría tiene problemas de perspectiva o les faltan pedazos de terreno «que no se ajustó cuando cambió la perspectiva».
- 206: necesita un parapeto que lleva a una terraza visible al fondo; la terraza no está completa, así que la toma no se cumple.
- 204: faltan pilares, así que la toma no se cumple.
- «La mayoría de los pilares funcionan»; «S2 es consistente, pero no todos pueden usarlo».
- «Reaul» = «rehaul»: 149 necesita, a menos que se haga completamente de nuevo, un overhaul. **Mi lectura de v276 («salvo alturas reales») era incorrecta; se retira.**

## 2. Lectura de [R]
VERIFICADO (enumeración de [R] sobre los veredictos de [U]):
- Ninguna variante única cubre las 5 escenas con veredicto. S2 cubre 206, 156 y 204; V1 cubre 156, 204 y 202; S1 cubre 149 y 202.
- El único par de variantes que cubre las 5 es {S1, S2}: S2 en 206, 156, 204; S1 en 149, 202. (V1+S2 deja fuera 149; V1+S1 deja 206; V0+S2 deja 202; V2+S2 deja 149 y 202.) Ambas tienen vScale 1,25 y difieren solo en exag (1,0 frente a 1,3). Es una propuesta de [R] a partir de lo dicho por [U], no un veredicto suyo.
- `vScale` y `exag` son parámetros por mapa: validados en `fields.js:284–285` dentro del mismo bloque `viewer.stage` que `heroFrac` y `tilesPerH` (copia local detached en 2c4eb33, solo lectura). Se pueden fijar por escena, como ya se hace con `heroFrac`.
NO VERIFICADO:
- vScale 1,25 ≈ inclinación de ≈ 20,5° (aproximación ortográfica de [R], no medida en el visor) y sube también los peldaños (0,355 H → ≈ 0,44 H, aritmética de [R]); en el 4c los peldaños ya eran más altos que los del remake (≈ 0,2 H, a ojo de [CC]). No se ha probado cómo se ven las escaleras con 1,25.
- 0206: [U] pide V2/S2 (muros bajos), pero el pilar medido en la toma da ≈ ×0,95 de V0 (v277, A162); con exag 1,3 el pilar de 5,5 H pasa a ≈ 9 H. El veredicto de [U] parece juzgar los muros; el pilar saldría más alto que el medido. Queda abierto: exag global frente a alturas por masa.
LECCIÓN DE ORDEN:
- El terreno de las 7 salas se armó bajo la cámara del 4c; al cambiar la perspectiva aparecen cortes (206: terraza; 204: pilares). El techo de esta rejilla es el terreno, no la cámara: ≈ +1 y ninguna a 10/10. Por eso el 4e se corre con la cámara ya fijada: cámara primero, datos después.
- Esto cambia el «C se queda» de v272 §6: la sala C (0149 / 0153) pasa a rehacerse (overhaul), según [U].
- 0137 y 0202 son la misma sala F (v272): 0202 funciona con V1/S1 y 0137 es «failed shot»; la reparación de F (balaustrada trasera continua, 2 escaleras laterales, espacio para la escalera del fondo) sigue en el orden de v272 §6.

## 3. Pendiente
- [U]: confirmar la cámara por escena propuesta (149 y 202 con S1; 206, 156 y 204 con S2) y decir qué hacer con 0214 (V1 en el 4d; S2 tiene el mismo exag 1,3) y 0143 (render casi vacío; rehacer con 0145).
- Después, el prompt del 4e: cámara fija por escena (`heroFrac` del 4d-2, un paso más con tolerancia relativa en 0143 ≈ 0,081 y 0204 ≈ 0,084); reparar datos en el orden de v272 §6 con el cambio de C; terraza de 0206, pilares de 0204, 0149 de nuevo; alturas por masa donde la medida no coincida con exag (v277 A162). No se escribió: espera la confirmación de [U].
- «guardar»: el documento de estado sigue en A108 / T19 (A109–A165 y T20–T24 solo en las notas).

► A163 · R1.3 · veredicto de [U] sobre la rejilla del 4d-2: 149 V0 o S1; 206 V2 o S2; 156 V1 o S2; 204 V1 o S2; 202 V1 o S1; 137 «failed shot»; sin veredicto 0143 y 0214; en cada escena satisfacen 2 variantes; la cámara dio ≈ +1 en todas y ninguna llega a 10/10; 149 necesita un overhaul («rehaul», no «alturas reales»: lectura anterior de [R] retirada)
► A164 · R1.3 · ninguna variante única cubre las 5 escenas con veredicto; el único par que las cubre es {S1, S2} (S2: 206, 156, 204; S1: 149, 202), ambas con vScale 1,25 y exag 1,3 / 1,0; vScale y exag son por mapa (`viewer.stage`, fields.js:284–285), así que se pueden fijar por escena; sin probar: efecto de vScale 1,25 sobre peldaños (≈ 0,44 H) y pilar de 0206 con exag 1,3 (≈ 9 H frente a los ≈ 3,7 H medidos)
► A165 · R1.3 · lo que falta ya no es cámara sino terreno que no se ajustó al cambiar la perspectiva: 206 (parapeto hacia una terraza visible al fondo, incompleta), 204 (faltan pilares), 149 (overhaul: cambia el «C se queda» de v272 §6), 137 (toma fallida); el 4e se corre con la cámara ya fijada: cámara primero, datos después
