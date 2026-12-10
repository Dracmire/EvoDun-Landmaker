# Índice de cierre del 3D (P6) — prepara, no veredicta

Foto del 3D: `CIERRE_3D.json` (`node tools/export_maqueta5f_cierre.js --check [--canvas]`, `node tools/test_maqueta5f_cierre.js`).
Los veredictos A4, D12 y D13 son de [U]. Este índice solo dice **dónde está** lo que ya existe y **qué criterio mira cada hoja**. No se rehizo ninguna hoja.
Rutas relativas a `docs/crystallizers/07-stage5/proto_maqueta_5f/`.

## 1. Control «Modelo 1 solo» (4d)
- La definición de 4d (`PASE_2_5D_pasos_6_a_G.md` 18.7) **no está en el repo ni en el sistema de archivos** (tampoco la enmienda v8: no pude leerla). La respuesta de [U] sobre `pauta/modelo1_solo.png` no está en lo que tengo.
- **Definición adoptada aquí** (la que pide el go si la respuesta fue «no es 4d»; si [U] dijo que sí lo es, coincide con ella): el **cuadro fusionado plano** de `proto_maqueta_5f_capas`, sin pintura por capas, sin pase de profundidad, sin relleno de A1 ni overlay. Es lo que el v6 del checklist llama «apagar Depth pass». En P7 es un **preajuste de la pila** («Modelo 1 solo (control 4d)»), no un efecto.
- **Respuesta de [U] (2026-12-10, tras revisar #174 y #175): no es un cuadro fusionado en el visor.** «Necesitas mantener las capas separadas y superpuestas en escena; así lo hacen los juegos y los emuladores, y después, al convertir a 2D-HD, tendrás dramas de conversión.» Desde P7.1 el preajuste dibuja la **pila plana** (`PT.stack(ctx, 'flat')`: las mismas 87 capas con los colores del modelo 1, sin pintura ni profundidad) con el mismo panel (ojo, opacidad, «solo», carpetas, orden). El cuadro fusionado queda **solo como píxeles de referencia** de las pruebas (`flatF_rgb`, `flatU_rgb`; la pila plana compuesta = ese cuadro byte a byte, B-G2). Este archivo no está en los pins de `CIERRE_3D.json` (comprobado en P7.1: su sha256 no aparece en él ni en `export_maqueta5f_cierre.js`).
- Pixeles de referencia: `CIERRE_3D.json` → `frame.flatF_rgb` (cuadro con el relleno de la base 3D) y `frame.flatU_rgb` (sin relleno).

## 2. Hojas existentes y qué criterio mira cada una
| Paso | Hoja | Qué muestra | Criterio |
|---|---|---|---|
| P2 | `pauta/modelo1_solo.png`, `pauta/tabla_X4_X5_X6.png`, `pauta/cap_*.png` | el cuadro plano; escala y ocupación; capturas de pauta | 4d (control); D13 (¿el 3D de origen es bueno?) |
| P2 | `pauta/occupancy.csv`, `pauta/pairs.csv`, `pauta/covered.csv`, `pauta/groups.csv`, `pauta/scale.csv` | medidas de ocupación y visibilidad de muros | D13 |
| P3 | `capas/layer_*.png`, `capas/topview_*.png`, `capas_pack/hoja_capas.png` | las cinco capas solas y en vista cenital | D13; base de P7 |
| P3 | `capas_pack/muros/hoja_muros.png`, `funciones_cenital.png`, `grosor_*.csv`, `codos.csv`, `uniones.csv` | muros, cara, funciones por sala | **D12** (funciones) y flujo (A4) |
| P3 | `capas_pack/vistas/cuadro_main.png`, `etiquetas_cenital.png`, `capas_pack/previews/*` | cuadro de main; etiquetas; cada capa sola y en el cuadro | D13 |
| 1.27 | `tools/maqueta_guias.js` (G-1, G-2, G-3) | las **tres guías** sobre las capas convertidas: mismos 31 pares, mismas secuencias y pasos (196 / 422 / 252) | **D12** |
| 1.28 | `relleno/frame_*.png`, `relleno/pozo_*.png`, `relleno/piece*_{1x,4x}.png` | el relleno de huecos con la base 3D, antes / después | D13 |
| P4 | `profundidad_hojas/sala_NN.png` (29 salas), `cajones_*.png` | w por sala, cajones de profundidad | D13 |
| P4 | `profundidad_pack/huecos/huecos.csv`, `mascaras/`, `no_hay_dato.csv`, `sensibilidad_zh.csv` | huecos por pose; «no hay dato»; sensibilidad a Zh | D13 |
| P4 | `profundidad_pack/saltos/saltos_pares.csv`, `pliegues.csv` | saltos y pliegues a pose 0 | flujo y tránsito (A4) |
| P5 | `profundidad_visible/sala_{19,20,24,11,00,17}_K234.png`, `ganancia_DAC_K3.png`, `tablas.md` | el pase A1 sobre el cuadro, K = 2 / 3 / 4 | profundidad (insumo de las combinaciones de P7) |
| P5b | `bordes_p5b/*` | líneas de borde `edgeK` 1 / 0,5 / 0; piso quieto | profundidad |
| 1.26 | `shots/frame_{fondo,c,piso}.png`, `page_cam9_*.png` | el ejemplo original en tres filas de cámara | referencia |

**Falta** (no la inventé): una hoja única de **flujo y tránsito** (A4) que una el recorrido por las salas con las escaleras y puertas; lo más cercano es `saltos_pares.csv` + `funciones_cenital.png`. Tampoco hay una hoja que ponga **las tres guías** como imagen: existen como prueba (`tools/test_maqueta5f_capas.js`, G-1 a G-3), no como hoja.

## 3. Abiertos del 3D que entran congelados TAL COMO ESTÁN (conteos leídos del mapa)
Los ids T129 / T130 son de [R] y su texto no está en el repo; abajo, lo que **sí** se puede medir con las definiciones que dedujo el repo.
- **(a) Puertas entre tramos de piso a la misma altura (T129):** en `capas_pack/elementos/piso.json`, pares de celdas de piso 4-adyacentes de **salas distintas** (ambas con sala), a la misma `z` ⇒ aberturas sin muro ni baranda entre ellas: **164 contactos en 13 pares de salas** (los mayores: 4|6 = 30, 4|202 = 19, 16|23 = 16, 4|203 = 14, 6|203 = 13). Con salto de altura (no entra en (a)): 82 contactos en 7 pares (19|23 = 22, 5|10 = 17, 20|24 = 17, 10|23 = 12, 11|24 = 6). **Es una medida por proxy**: no sé si T129 cuenta tramos o celdas. Hoy están **abiertas** (nada las cierra).
- **(b) h5 | h10, salto de 6,0 sin muro ni baranda (T130):** **17 contactos** (`y 103-104`, `x 7-21`), confirmados por el mismo conteo (5|10 = 17). Es el único cambio de nivel sin protección del mapa (README 1.32). Entra abierto.
- **(c) Lista «no hay dato» de P4 §2:** `profundidad_pack/huecos/no_hay_dato.csv`: **440 elementos** (piso 283, escaleras 102, muros 42, pilares 13); por sala, 11 (164), 10 (75), 0 (49), 9 (36), 15 (27). Se queda como está; los huecos los tapa el relleno de A1 en el visor.
- **(d) Reglas de pilares** (A1211 / T121; discrepancias 2, 24, 33, 34; intrusiones 22, 23, 35, 40, 41): los 44 pilares v4.6 entran tal cual (`elementos/pilares.json`, `pilares_v46.csv`). Sin reglas nuevas. No hay conteo propio: los ids son de [R].
- **(e) Ambigüedades de funciones de sala** (anexo A de la enmienda: 9 frente a 19, doble función de 25, ids 1 y 2): la enmienda no está disponible; las funciones se leen tal como están en `capas_pack/manifest.json` → `functions`. Sin tintes por función en P7 (por eso mismo).
- Ninguno cerrado en #170-#172 que yo vea (#172 = P5b: sin cambios de 3D; #170 = h20 ya autorizado, ya en los pins).
