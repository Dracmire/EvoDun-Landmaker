<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v138.md | created_at: 2026-11-06T05:27:39.022352Z -->

# v138 — Reflexión: cuánto se desvió el modo 3 del plan original (2026-11-06)

Pedido [U] 02:26: «esto es sospechosamente similar a DAC, pero no se parece a los mock ups; reflexiona y evalúa cuánto nos hemos desviado del plan original».

Fuentes leídas: mockups `mockT_Z_room14.png` y `mockT_X_room44.png` (v16), v15, v16, v23, v83, v89 (spec del modo 3), v91 (adaptación al repo), capturas de S4c en el PR #64 (`s4c_island_4H.png`, `s4c_base_detail_3H.png`).

## 1. Qué hacía que el mock T se leyera como 2D-HD [Ref v15/v16]
- Una sala por toma, ORIENTADA: la cámara mira a lo largo del eje de la sala (Z14 y X44 rotadas a mano 180°).
- Regla de planos por columna respecto a la cámara: fuera de la sala ANTES = fondo alto (cierre, pared de caverna), DESPUÉS = frente bajo / caída, ENTRE MEDIO = lateral (marco). Void detrás = pared; void delante = caída o agua.
- Marco por reglas: columnas en el borde lateral cada 3 filas, antorchas junto al camino; meta elevada al fondo (trono, torre de terrazas).
- Paredes altas (2–3 H) que ocultan el horizonte; piso plano y amplio.
- v23 [R]: los dos mocks que gustaron conservaban la altura de DAC; lo que los hacía 2D-HD era la composición en la vista (dirección + planos), no la planta.

## 2. Qué tiene hoy el modo 3 (main + #64, `dac_stage`) [VERIFICADO en capturas]
- El terreno de `real_chain5` del modo 2 tal cual (R5), con el mismo render (técnica B, terrazas de contorno curvo); por defecto todo apagado: la vista es el modo 2 visto con Cam 6 y un héroe rosa.
- Una ventana de 6 salas blob con yaw 180 fijo para todas; ninguna sala está orientada a su eje.
- Bordes Isla / Quebrada solo en el contorno de la UNIÓN de la ventana (bandas de agua / paredes de 0.8 H), no por sala ni por dirección.
- 9 objetos y 1 landmark puestos a mano en coordenadas; 5 volúmenes puestos a mano.
- Ningún plano frente / lateral / fondo; ninguna pared de cierre; ningún marco por regla.

## 3. Tabla de desviación [R]
| Elemento del plan (mock T / v89) | Estado | Dónde se perdió |
|---|---|---|
| Héroe 2 tiles, Cam 6, seguimiento, unidades en H | Hecho (S1) | — |
| Dirección Z/X/Hub por sala (P3) | **No existe** | v91 sacó P3 de S3 sin decirlo; CLAUDE.md lo admite («P3 does not exist») |
| Planos frente / lateral / fondo por sala | **No existe** | era el corazón del mock T; nunca entró a un PR |
| Pared de cierre alta al fondo | No existe (los volúmenes S4b podrían hacerlo, hoy son 5 bloques a mano) | depende de P3 |
| Marco por reglas (columnas, antorchas) | 10 % (objetos a mano) | S4a: «las reglas necesitan P3» |
| Meta elevada al fondo / landmark | Parcial (S4c: torre en el fondo de la sala 5, a mano) | sin eje no hay «fondo» |
| Cámara alineada al eje de la sección | No (fuera de v1 por v89 §2.8) | decisión explícita, pero el mock T la usaba |
| Portador de geometría propio (campo de escena) | Descartado en v91 → render de DAC a resolución de tile | por eso «se parece a DAC» |
| Juez visual (toma emparejada / comparación con mocks) | Nunca corrido | se postergó a S6; desde S1 ningún PR se juzgó por parecido |

Resumen: de los 6 rasgos que hacían 2D-HD al mock T (orientación, planos, cierre, marco, meta, cámara al eje) hay 0 completos, 2 parciales y 4 ausentes. Lo hecho (S1–S4c) son herramientas correctas (héroe, H, bordes, objetos, volúmenes, landmark), pero falta el compositor que las usa.

## 4. Causas [R, autocrítica]
1. **v91: adapté el plan al repo y perdí la intención.** R2 (apagado = idéntico), R3 (resolución de tile, sin renderer propio) y R5 (mismos datos DAC, terreno idéntico) protegen los modos 1 y 2; juntas hacen que el modo 3 sea el modo 2 + capas encima. La expresión propia del modo 3 (la traducción por planos) era justo lo que tenía que cambiar la geometría por sala, y quedó fuera.
2. **P3 (dirección y rol) desapareció de la secuencia** en v91 sin una decisión del usuario. Todo lo que dependía de él (marco por reglas, frente/fondo, meta) pasó a declararse a mano.
3. **El juez se postergó a S6.** Revisé invariantes (píxeles idénticos, S sin reconstruir, fugas, tiempos de verify) con mucho rigor, y nunca el parecido. De v92 a v137, 2 de 9 GO fueron solo infraestructura de pruebas.
4. **El ejemplo:** una ventana de 6 salas blob con un yaw fijo no es una sección. El mock T tomaba UNA sala y la orientaba.

## 5. Qué se salva [R]
- S1 (héroe, H, Cam 6, seguimiento): necesario en cualquier camino.
- S4b volúmenes = geometría real sobre tiles bloqueados: es la pieza para paredes de cierre y columnas.
- S4a / S4c billboards y landmark en H con visibilidad: sirven para antorchas y meta.
- `insertLevels` de S2: mecanismo para levantar o hundir sin tocar lo caminable.

## 6. Propuesta [R] (decide el usuario)
1. **Parar la secuencia S5 → S6 → S2b.** S5 guardaría en JSON una composición que no es la buena; S2b añade bordes al contorno equivocado.
2. **Prueba barata y decisiva antes de más código: «mock T en el visor».** Una sala (Ascensión 14 en Z y Cake 44 en X, las del mock), orientada a mano (yaw), con los planos del mock T declarados a mano usando lo que ya existe: volúmenes como pared de fondo y columnas laterales, objetos como antorchas, landmark como meta. Captura junto al mock T.
   - Si se parece: el problema era la composición; el siguiente PR es P3 + regla de planos por sala (automatizar lo declarado a mano).
   - Si no se parece aunque se declare todo a mano: el límite es el render (terrazas curvas de técnica B, a resolución de tile, mismos datos de DAC); hay que reabrir R3 / R5 de v91 (portador de geometría propio o técnica distinta en el modo 3).
3. #64: el ajuste del letrero es correcto y barato, pero puede esperar a la decisión; mergearlo no compromete nada (todo apagado por defecto).

## VERIFICADO / NO VERIFICADO
- VERIFICADO: lo citado de v15, v16, v23, v83, v89, v91; las dos imágenes del mock T; las capturas de S4c; que P3 no está en S1–S4c (diffs revisados y CLAUDE.md).
- NO VERIFICADO: que el visor pueda llegar al aspecto del mock T con volúmenes y objetos declarados (es lo que mide la prueba del punto 2); que el render de técnica B sea la causa principal del parecido con DAC (hipótesis).
