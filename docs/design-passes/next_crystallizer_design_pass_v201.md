<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v201.md | created_at: 2026-11-10T18:35:52.192421Z -->

# Design pass v201 — plan del trono como MUNDO desde el MAPA 0 (propuesta, nada ejecutado) (2026-11-10, ~15:50)

Etiquetas: [U] usuario · [R] revisor (yo) · [Repo] código/docs en el repo · [CC] informe de CC · [Ref] visto en una referencia.

## 0. Estado al abrir (15:31, [U]: «continúa»)
- #86 (cuarentena D1, `df30021`) sigue abierto en borrador; `main` = `39645fc` (último merge #85). Mergear #86 no bloquea este plan.
- El paso que sigue en la rama es el trono rehecho (v198 §2.3): sin código hasta que [U] apruebe. Este plan es la propuesta; los pasos y las paradas están en §5.

## 1. Qué prueba el trono (Ancla: prueba de CAPACIDAD)
- Cubos, ranuras y datos puestos A MANO sobre un MAPA reproducen la composición de la referencia; después (prueba de Generación) las mismas reglas lo producen solas desde el mapa viejo. La toma NO es una captura: es una cámara sobre un mundo que sobrevive a mover al héroe (regla 2).
- Entrada: el MAPA 0 de v88 (18 × 12 tiles viejos, a mano desde la captura SFC del trono; `claude/hd2d_scen_code.md`). Sala del trono resuelta en v88 con mapa + volúmenes y verificada en las hojas (v88: «lee como sala del trono»; le faltaban decoración, pilares más altos, escalinata de varios peldaños y una alfombra menos ancha en primer plano).
```
col  012345678901234567
r0   dddddddddTdddddddd     d = fondo oscuro · T = trono (col 9)
r1-3 dddddcccccccdddddd     c = alfombra (7 de ancho)
r4   .....cccccccc.....     . = suelo · P = pilar · m = marca
r5   ..P..cccccccc..P..                       (alfombra 8 de ancho)
r6   .....cccccccc.....
r7   .....ccccmcccc....
r8-9 .....cccccccc.....
r10  ..P..cccccccc..P..
r11  .....cccccccc.....
```
- [R] LECTURA a confirmar por [U] con su imagen del SFC: el mapa sale de la captura, no de un rip verificado.

## 2. Reparto: qué es geometría y qué es ranura (reglas 1, 3, 9, 10)
| Pieza de la sala | Cómo entra | Fuente de la receta |
|---|---|---|
| Suelo de baldosas | terreno plano a 0 H, pintado por rol con cinta (calcomanía sobre bloques; no cuenta como billboard) | regla 10; v88 `top`/`style` |
| Alfombra y ribete dorado | cintas sobre los bloques del suelo y de las tarimas | v88 (ribete en cantos y bordes) |
| Tarima baja, dais y trono (3 niveles) | niveles de terreno de `elevation`: pasos de ≈ 0,4 H (v88: 2 celdas de 4,88 por H; trono = 3 pasos) | v88 `STEP`; A010 (alturas casi constantes por nivel) |
| Muro del fondo y muros laterales | celdas BLOQUEADAS + volumen de ≈ 3,4 H | v88 `WALLH`; S4b |
| Pilares (4 flanqueando el dais y los costados) | celdas bloqueadas sueltas dentro del suelo + volumen de ≈ 3,2 H | v88; S4b |
| Masas de primer plano P (columnas cercanas cortadas por el borde del cuadro) | volúmenes en celdas bloqueadas del borde lateral | clip DQ2: columnas cortadas por el borde en todos los fotogramas |
| Billboards (tope 30 %, medido) | grupo, rey, guardias, banderas colgadas, braseros y candelabros, estatuas, trono | v88: «banderas, estatuas, braseros, trono y NPC eran billboards» |
- [R] Cuenta a verificar en el Paso 0: con `tilesPerH` 2 y la subterraza de 0,22 × (2 H) = 0,44 H, un nivel del visor ≈ el paso de v88 (0,41 H). Huella de v88 con padding (24 × 20 tiles viejos ≈ 24 × 20 H) ≈ 48 × 40 tiles del visor: coincide con la huella estimada para el cuadro (≈ 27 de fondo × 40–45 de ancho).

## 3. Límites conocidos del mecanismo (README, S4b y S2) y qué hacer con cada uno
1. S4b: solo prismas de techo plano sobre celdas YA bloqueadas; sin capiteles ni base ancha (v88 apilaba base + fuste, aquí sería UN prisma por pilar; dos volúmenes en las mismas celdas chocan: `overlap`).
2. S4b: no se levanta volumen a menos de 2 tiles (Chebyshev) de un escalón: pilares y muros a ≥ 2 tiles de las tarimas.
3. S4b dice textualmente: «the front pillars that would cut the frame stay out». Es justo la capa P del trono. Criterio de aceptación de S4b: ningún tile caminable pierde más del 25 % de sus píxeles por un volumen. DECISIÓN de [U] abajo (D-b).
4. Cámara: Cam 6 (25°) se queda; la captura del trono de DQ3 está más picada (≈ 35–40° a ojo) y el clip de DQ2 también se ve más picado: ◇ T05 sigue abierta.
5. El borde S2 (ISLA / QUEBRADA) no hace falta: los muros cierran la sala; con borde apagado el volumen no se omite por `water`.

## 4. Criterios de aceptación (juez: [U] mirando; las cifras son control de fallas)
1. Prueba de caminata (regla 4): héroe 4–8 tiles en 4 direcciones, sin vacío, sin terreno ajeno, sin losas a media sala.
2. Billboards ≤ 30 % de la pantalla, medido con 4 renders (regla 9). Suelo, muros, pilares y masas de primer plano: 0 billboards.
3. El ejemplo declara su mapa y qué reglas del generador tiene ENCENDIDAS (`orient`, `planes`, `props`, `volumes`); si apaga una, razón escrita; sin razón es la alarma A3.
4. Tabla de movimiento (regla 11, `claude/ANALISIS_movimiento_trono_dq2.md` §3): ≥ 5 paradas por el eje de la alfombra + 1 lateral; por objeto, desplazamiento y escala por H de avance; orden esperado cercano > lejano; ningún objeto «pegado a la pantalla».
5. Cierre: con el héroe en la posición más lejana y en la más cercana al fondo no se ve vacío (rasgo 3).

## 5. Pasos y paradas (cada commit en carril rápido ≤ 10 min; sin regress ni baterías)
- Paso 0 (estudio, solo lectura; pedido `claude/stage_m3_trono_paso0_go.md`): cómo se le da al modo 3 una sala hecha a mano (pack de PNG de roles como Forest u otra vía), qué celdas quedan bloqueadas, los niveles, los volúmenes, qué hacen C1–C3 sobre esa zona, huella y coste. Lo que el mecanismo no da NO se anota como «hueco»: es una PARADA (regla 7).
- Commit 1: fuente y ejemplo de la sala sin capas; caminata.
- Commit 2: tarimas, muros y pilares (volúmenes); caminata y criterio de oclusión.
- Commit 3: cintas (suelo, alfombra) y billboards de personas y atrezo; lectura de cobertura de billboards con tope 30 % como FALLO de la herramienta (◇ T08).
- Commit 4: herramienta de la tabla de movimiento; comparación con la referencia.
- Nada se exporta a Unity; el trono viejo `golden_throne` queda como D1 (cuarentena).

## 6. Decisiones para [U]
- D-a. ¿El MAPA 0 es el de tu imagen del SFC (muro del fondo, trono arriba, alfombra, 4 pilares)? Si no, corrígelo o pasa otra captura.
- D-b. Capa P (columnas cercanas que cortan el cuadro) contra el criterio de oclusión del 25 % de S4b: (A) [R] recomienda ponerlas en celdas bloqueadas del borde lateral, fuera de los pasillos, para que solo tapen margen y el criterio siga valiendo para la alfombra y los pasillos; (B) relajar el criterio solo para volúmenes laterales, con medida; (C) dejarlas fuera como dice S4b (se pierde la capa P).
- D-c. Referencia en movimiento: ¿el clip de DQ2 (ya analizado) o capturas tuyas del trono de DQ3 por el eje de la alfombra (≥ 5)?
- D-d. Generador: ¿se enciende `orient` / `planes` / `props` sobre esa sala (propuesta [R]: sí, y si estorban se PARA y se dice, no se apaga en silencio)?

## 7. Documentos
- Este plan es la nota; pedido propuesto, NO pegado: `claude/stage_m3_trono_paso0_go.md`. BRÚJULA y MVP con la fila / nota v201. Documento de estado, Ancla y Registro: sin tocar.

## 8. Pendientes de [U] (nada ejecutado)
- D-a a D-d y aprobar el plan; pegar o no el Paso 0 a CC; mergear #86; 7 sugerencias del Ancla y el cambio de Ancla propuesto; «guardar» (A013–A040); toma 3 (cueva) en espera; T02; Pages #82; M5; M6; M2d; pasada de cierre completa (la corro yo).

► A040 · R1.2 · Plan del trono como mundo: MAPA 0 de v88 con tarimas de terreno, muros y pilares como volúmenes S4b, suelo y alfombra pintados y billboards solo para personas y atrezo; límite del repo: S4b deja fuera «las columnas de primer plano que cortan el cuadro» (la capa P), lo que hay que decidir (D-b) antes de escribir código.
