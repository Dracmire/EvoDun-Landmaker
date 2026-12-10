<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v215.md | created_at: 2026-11-11T01:28:42.248397Z -->

# Design pass v215 — PR #89 (Commit 2 del trono: la escenografía como geometría) revisado: el fondo cierra y los hashes salen limpios; la alfombra sigue tapada por las 4 columnas de la entrada (2026-11-10, ~22:30)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Ref] medido por nosotros · [Repo] código del repo.

## 1. Qué entregó [CC] (informe de las 22:16)
PR #89 en BORRADOR (cabeza `3a5c360`, base `origin/main` = `8cac846`). 14 archivos, +138 −21 (incluye `dist/viewer.html` y 8 capturas en `shots/throne2/`). Código: `src/modes.js` (el ejemplo `throne_aliahan` declara 9 volúmenes y `volumesOn: true`), UNA línea en `src/ui.js` (`volumes: … (sc.volumesOn === true ? 'on' : 'off')`, anunciada: es el único cambio de código compartido), `tools/ui/test_throne_world_ui.js` (sección 8), `tools/ui/throne_world_shots.js`, README del trono. `planes.js` y los demás archivos de la lista de PARADAS: intactos.
Los 9 volúmenes: 6 pilares de 2 × 2 tiles y 5 H (`Q` en la banda norte, `P` en el suelo); muro norte (x 0–33, y 0–3) y muros oeste y este (x 0–1 y 32–33, y 4–33) de 8 H sobre el suelo caminable más cercano. 280 tiles, 0 omitidos, +4 niveles. El suelo caminable no se mueve (624 tiles, una región, 0 escaleras).

## 2. Lo que verifiqué yo [R] (árboles `scratchpad/pr89tree` y `main8cac`; sondas mías, no las de CC)
| Qué | Resultado |
|---|---|
| Alcance | Solo los archivos esperados. `src/ui.js`: una línea (`volumesOn`). Ningún archivo de PARADA. |
| Hashes del modo 2 (`m2_hashes.js`, 21 estados + errores) | main contra PR: 0 diferencias. |
| Ejemplos del modo 3 (28 entradas de `ex_hash87.js`, lienzo + texto de info) | Los 11 ejemplos frescos: 0 diferencias. «Tras el trono → X»: 0 diferencias en 10 de 11; la excepción es `images` (ver 3). Salida al modo 2: `pre` 1, `subs` 3, `terraces` 3, `tilesPerH` 2 (restaurado); salida al modo 1 igual que main. |
| Interruptor «Stage volumes» tras el trono | Vuelve a apagado en todos los ejemplos siguientes (no se filtra). |
| Fondo dibujado (degradado completo por fila `E.BG_COLORS`, ±3 y ±4 por canal, SIN erosión y SIN condición de buffer de selección: mi método de v213), 10 posiciones de [CC] + 6 mías | ≤ 0,036 % (±3) y ≤ 0,05 % (±4) en las 16. Mis cifras de v213 sin volúmenes eran 15,68 % (estrado) y 19,33 % (trono); ahora 0,036 % y 0 %. Fuera de eje (13, 18): 0,001 %. Los extremos x = 5 y x = 29: 0 %. Confirma lo de [CC] (0 %). |
| Pérdida de suelo caminable por CUALQUIER oclusor (base = volúmenes APAGADOS y `planes` APAGADO; ≥ 200 px visibles; baldosas de alfombra = máscara `path`) | Ver 3.2 y 3.3. |
| Dos capturas tomadas por mí con `planes` apagado (alternativa de solo datos para las columnas) | Ver 3.4. |
| Capturas de [CC] vistas: estrado, eje a 3 tiles, pasillo, plataforma, fuera de eje | Cierran arriba (fondo oscuro de muros), pilares a los lados y cortados por el borde, alfombra y estrado legibles; los bloques blancos grandes de los lados de la plataforma ya estaban en el Commit 1 (`shots/throne1/throne1_entrance_passage.png`): no son de este PR. |
NO ejecuté yo las baterías completas de CC (`ui`, `regress`, `node`, `zbuf`): me fío de su informe en eso; lo mío es independiente en hashes, fondo, oclusión y la prueba con `planes` apagado.

## 3. Resultados

### 3.1 `images` cambia de hash tras el trono: no es fuga, es una dependencia previa
`images` (el ejemplo de PNG propios) hereda del ejemplo anterior el zoom, `tilesPerH`, `heroFrac` y las terrazas: en main, abierto directo da 29ab…, tras `diorama31_stage` 93f6…, tras `x4_stage` 8c88…, tras `golden_door` 71b2…, tras el trono d468…, tras `dac_stage` a85c…: seis orígenes, seis lienzos. Lo único distinto entre main y PR en la ruta del trono es el zoom heredado (2,046 → 2,090): el encuadre del trono cambia porque ahora los volúmenes ensanchan la extensión que se ajusta. No hay estado de volúmenes filtrado (el interruptor queda apagado). Pendiente previo, no de este PR (◇ T13).

### 3.2 Volúmenes solos (suelo caminable perdido; alfombra = `path`; > 25 % por baldosa)
| posición | alfombra: baldosas > 25 % / peor | plataforma | banda norte | suelo lateral |
|---|---|---|---|---|
| eje, 3 tiles (17, 18) | 0 / 19,4 % | 0 | 29 / 100 % | 45 / 100 % |
| eje, 6 tiles (17, 24) | **1 / 29,9 %** | 0 | 31 / 100 % | 91 / 100 % |
| pasillo (17, 27) | 0 / 24,6 % | 0 | 20 / 100 % | 78 / 100 % |
| plataforma (17, 31) | 0 / 15,2 % | 0 | 0 | 32 / 100 % |
| oeste a 4 (9, 18) | 0 / 20,2 % | 0 | 15 / 100 % | 38 / 100 % |
| estrado (17, 8) | 0 / 4,2 % | 0 | 2 / 75,7 % | 1 / 57,5 % |
| trono (17, 6,5) | 0 / 0 % | 0 | 1 / 100 % | 0 |
| este a 4 (25, 18) | 0 / 20,2 % | 0 | 18 / 100 % | 44 / 100 % |
| x = 5 (pegado al muro) | **9 / 100 %** | 0 | 12 / 100 % | 41 / 100 % |
| x = 29 | **3 / 69,4 %** | 0 | 12 / 100 % | 38 / 100 % |
- Coincide con [CC] en todo salvo UNA baldosa: en el eje a 6 tiles la baldosa (12, 5) (el borde izquierdo de la alfombra del norte) pierde 29,9 % con mi base (sin volúmenes ni `planes`) y 21,9 % con la base de [CC] (volúmenes apagados, `planes` encendido: sus 310 px visibles ya descuentan lo que tapa la columna). La diferencia es de DEFINICIÓN, no de error: [CC] sigue la de S4b («perdidos a causa del volumen sobre lo que ya se veía»). Lo anoto para mi pasada de cierre: la cifra del criterio se publicará con las dos bases.
- El pasillo queda a 0,4 puntos del tope (24,6 % con mi base, 23 % con la de [CC]).
- x = 5 y x = 29 (9 y 3 baldosas de alfombra tapadas por el pilar `P` a un tile del héroe): [CC] los declaró «reportados, no afirmados»; mis números coinciden (9 / 100 % y 3 / 69 % contra sus 9 / 100 % y 3 / 64 %).

### 3.3 Las 4 columnas de `planes` junto a la entrada tapan la alfombra (y los volúmenes no)
Con `planes` solo (volúmenes apagados), alfombra: eje 3: 31 de 279 baldosas con > 25 % (26 con > 50 %); eje 6: 37 de 250 (32); pasillo: 28 de 196 (24); plataforma: 18 de 84 (15); oeste a 4: 10 de 203 (8); este a 4: 26 de 227 (21); estrado y trono: 0. Es decir, el 9–18 % de la alfombra visible queda más de la mitad tapada en eje, pasillo y plataforma, frente al 3 % de camino oculto que Luminati tolera como advertencia (v214 §3.2; no sé qué pérdida por tile cuenta como «oculto» en su generador, así que la comparación es orientativa). [CC] cuenta 29 + 1, 37, 27, 17 y 8 (±2 de lo mío por el umbral de 200 px).
Consecuencia, dicha sin rodeos: con las dos cosas encendidas, la imagen entregada NO cumple la condición literal del [U] («0 baldosas de alfombra y de plataforma con más de 25 % perdido»), porque las columnas de `planes` (estado del Commit 1, no de este PR) la rompen en 6 de las 8 posiciones de mi tabla (todas salvo estrado y trono; [CC] cuenta «5 of 7» con su lista). La prueba de [CC] pasa porque atribuye la pérdida a los volúmenes (base con `planes`); [CC] lo declaró en su informe («Still open … the four planes columns beside the entrance hide carpet at 5 of 7 positions») y no lo escondió.

### 3.4 `planes` apagado no es una opción de solo datos
Quité `planes` (interruptor del visor, mismo efecto que un `planes: false` en el ejemplo): las 4 columnas desaparecen y la alfombra queda limpia (0 baldosas > 25 % por columnas), pero también desaparece la caída frontal de 96 tiles: en la plataforma (17, 31) el fondo dibujado sube a **4,04 %** (franja de vacío abajo) y el suelo de la entrada se ve como una losa blanca enorme (`img/pr89/landing_planesOff.png`, mía). Con `planes` encendido: 0 %. Coincide con lo de [CC]: ninguna opción de solo datos.

### 3.5 Lo del «estrado»
[CC] pide decidir qué es el «estrado» de mi criterio. Lectura A: alfombra, escalones del estrado y trono (rol `path` + `poi`); las alas de la banda norte (suelo a 1,05 H a ambos lados) son suelo lateral. Lectura B: las alas también cuentan como estrado.
- B no se puede cumplir a ninguna altura: los pilares del remake están justo delante de las alas (ya con pilares de 3 H la banda norte pierde más de 25 % en 8 a 28 baldosas según la tabla de [CC] de 3 / 4 / 5 H) y en las capturas de [CC] las alas no son ruta del héroe.
- Mi texto del pedido era ambiguo («el estrado»); asumo la culpa y la corrijo en el criterio: «estrado = alfombra, escalones y trono (máscara `path` y `poi`); las alas de la banda norte son suelo lateral».
Recomendación [R]: A.

## 4. Veredicto [R]
1. Fondo, hashes, alcance, volúmenes (0 omitidos, suelo caminable intacto), pilares (alfombra ≤ 24,6 % salvo 1 baldosa de 29,9 % con mi base más estricta) y muros (peor 18,2 % en cualquier grupo según [CC]): sirven.
2. El criterio literal de [U] no se cumple en la imagen por culpa de las 4 columnas de la entrada, no de este PR. Hay una sola cosa pendiente de código, de `planes.js` (PARADA): una regla general «`planes` omite una columna cuya sombra cae sobre la máscara `path`» (es la regla de Luminati: ni objetivo ni camino bajo un oclusor), con prueba y mutación, y con los hashes de los otros 10 ejemplos idénticos. La alternativa «ponerlas más afuera» depende de la geometría de cada sala y no la recomiendo.
3. Qué pediría de más a [CC] si [U] autoriza (delta pequeño, mismo PR): (a) el cambio de `planes.js`, (b) que la prueba de la sección 8 publique la pérdida con las DOS bases (volúmenes apagados y `planes` encendido; ambos apagados), con 0 baldosas de alfombra y plataforma > 25 % con la segunda en las 7 posiciones, (c) el texto explícito del criterio (§3.5). Los extremos x = 5 / x = 29 siguen como «reportados, no afirmados».
4. PR en borrador; fusionar o no es decisión de [U].

## 5. Decisiones de [U]
1. «Estrado»: lectura A (recomendada) o B.
2. Columnas de la entrada: (i) autorizar el cambio de `planes.js` (recomendado), (ii) aceptar la alfombra tapada como estado conocido del Commit 1 y reescribir el criterio para excluirlas, (iii) otra.
3. El texto de `CLAUDE.md` propuesto por [CC] (no aplicado): decidir con las dos anteriores.
4. Siguen pendientes: PR #88, addendum de v213 §6, torre del soñador y clip, subida continua al estrado, Ancla v2 y las 7 sugerencias, T02, M5, M6, M2d, T05 / T11.

## 6. Para mi pasada de cierre (se suma a v213 §5 y v214 §4)
- La pérdida de alfombra con las dos bases y el tope 3 % de Luminati sobre camino (hoy 9–18 % con > 50 % tapado; debe quedar ≤ 3 % tras el delta).
- Pilares: la baldosa (12, 5) en el eje a 6 tiles (29,9 % con base estricta) y el pasillo (24,6 %).
- `images` hereda estado del ejemplo anterior (T13).

## 7. Tangente
◇ T13 · El ejemplo «Your images (PNG + roles)» del modo 3 hereda zoom, `tilesPerH`, `heroFrac` y terrazas del ejemplo anterior (6 orígenes, 6 lienzos distintos en main): hace que cualquier cambio de encuadre de otro ejemplo mueva sus hashes; sin relación con el trono. Se arregla en un PR aparte (reiniciar esos parámetros al abrir `images`) si [U] quiere que `images` sea reproducible.

► A054 · R1.2 · El PR #89 cierra el fondo (0,04 % o menos en 16 posiciones, antes 15,7–19,3 %) con hashes idénticos a main, pero la imagen entregada no cumple la condición literal de [U] sobre la alfombra: las 4 columnas de `planes` junto a la entrada tapan > 25 % de 10 a 38 baldosas de alfombra en 6 de 8 posiciones (los volúmenes solos: 0, salvo 1 baldosa de 29,9 % con mi base estricta) y `planes` apagado no sirve (4,04 % de vacío en la plataforma).

## 8. Decisión de [R] (22:50) tras la pregunta de [U] y pedido de delta
[U] preguntó por qué ofrecía A y B si B no cumple nada: tiene razón. La lectura del «estrado» no es decisión de [U]: salió de mi texto ambiguo y la cierro yo: **A** (alfombra, escalones y trono; las alas de la banda norte son suelo lateral). Lo único que es de [U] es desbloquear `planes.js` (PARADA); queda como autorización al pegar el pedido `claude/stage_m3_trono_c2_delta_go.md`: (1) criterio con estrado A, (2) regla «una columna SIDE se omite si algún tile `path` cae en su sombra» (opt-in `planesAvoidPath`, pitch 25°, mutación `noAvoidPath`), (3) la baldosa (12, 5) del eje a 6 tiles (29,9 % con la base estricta; la tapa sobre todo el pilar `P` de (6, 12), ~76 de 345 px) se resuelve con el cambio de datos mínimo o se PARA con la tabla, (4) prueba con dos bases y 0 baldosas > 25 % con la estricta en las 8 posiciones, (5) hashes, (6) README y capturas. Aviso para mi cierre: al quitar las columnas la prueba de [CC] (base S4b) dará 29,9 % en esa baldosa; por eso el punto 3.

► A055 · R1.2 · El «estrado» se lee como alfombra, escalones y trono (lectura A; las alas de la banda norte son suelo lateral): lo cierra el revisor, no el usuario, y solo queda por autorizar el cambio de `planes.js` (omitir la columna cuya sombra cae sobre `path`), ya redactado como pedido de delta.

## 9. Excepción autorizada por [U] (23:11)
[U] respondió «ok, hazlo, déjalo como una excepción»: desbloquea `src/planes.js` UNA SOLA VEZ, solo para la regla de columnas que no tapan camino (punto 2 de `claude/stage_m3_trono_c2_delta_go.md`), solo en ese commit; después `planes.js` vuelve a ser PARADA y no hay precedente. El pedido de delta queda marcado con la excepción y se entrega para pegar a [CC]; yo no toco el repo de [CC]: el cambio lo hace [CC] y lo verifico yo (hashes, dos bases de oclusión, mutación `noAvoidPath`, columnas 4 → 0, la baldosa (12, 5)).

► A056 · R1.2 · [U] autoriza como EXCEPCIÓN única el cambio de `planes.js` (columnas que se omiten si su sombra cae sobre `path`); `planes.js` sigue siendo PARADA fuera de ese commit.
