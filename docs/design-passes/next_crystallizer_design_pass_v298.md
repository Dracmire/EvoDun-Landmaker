<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v298.md | created_at: 2026-11-15T04:11:38.919066Z -->

# Design pass v298 — informe del 5a (diff de reglas) leído: qué trae el mapa viejo y qué no; Najimi piso 2 como juez (2026-11-15, tras el mensaje de las 01:08)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Repo] código en el repo (solo lectura).

## 1. Qué llegó (01:08)
Informe de [CC] del 5a + `p5a.zip` (5 hojas, `p5a_resumen.png`, `p5a_medidas.txt`; solo mapa viejo y salidas del pipeline, sin material del remake). Base `e882c5c`, repo sin cambios, hashes de los datos a mano iguales (F `fa55de91…`, B `2f5ff5b6…`, C `0e64fb4b…`, I `5cccad5f…`).

## 2. Qué verificó [R]
- VERIFICADO (recalculado desde el .txt): huella F@5 43 ÷ 55 = 0,78 y 43 ÷ 44 = 0,98; F@9 32 ÷ 53 = 0,60 y 32 ÷ 37 = 0,86; I 79 ÷ 102 = 0,77 y 79 ÷ 95 = 0,83; `p5a_resumen.png` = tablas del informe; B y C comparten sala vieja (7) y salida del pipeline idéntica (216 tiles de suelo, 1183 bloqueados).
- Vistas por [R]: hojas F, F9, I, B, C y resumen.
- Pipeline medido = 4a + reglas rojas del 3g, que [U] ya rechazó en v256 (pilares falsos): los falsos de parapetos y pilares-marco (12 en F@5, 10 en F@9, 8 y 16 en I) no dicen nada nuevo.
- La mano está incompleta A PROPÓSITO (se arma solo para lo que la toma necesita): la precisión de muros, parapetos y cierre en I (mano 0) no vale; el recall sí.
- La tolerancia de 1,5 tiles viejos equivale a 4–11 tiles de la mano (cifra de [CC]): el recall es generoso. 4 esquinas con 3 parámetros: residuo 0 por construcción (no discriminan). La regla de aceptación (anclas ≤ 3 tiles o IoU ≥ 0,5 con anisotropía ≤ 2) la fijó [CC] antes de medir.

## 3. Lectura de [R] (clasificación de los 9 huecos)
- **Funciona hoy:** huella (R2), contorno, pilares dorados (R3: I 5 de 8 sí + 3 parciales; búho de F@5 2 de 2), cierre (trivial).
- **Pista AUSENTE en el mapa viejo (hay que suponer por regla de diseño; no es medible contra el remake):** niveles (la misma clase de color en los dos niveles: 0,93–0,97; en el pipeline un solo nivel), plinto y estatua (clase = suelo, 0,12–0,14), escaleras laterales (0,16–0,67), parapetos (0,08–0,50). Es la deuda de M6 (rasgos 7 y 8) más utilería. Para estos rasgos el juez es la COMPOSICIÓN, no la igualdad de tiles.
- **Regla posible o a rehacer:** hotspot (sin regla; el POI del pipeline es el icono del mapa (7,27): a 22,9 / 2,4 / 32,0 tiles del hotspot de la mano), paso → escalera (1 parcial a 1,65 en F@5), rojas del 3g (rechazadas), planos del visor y cierre (dependen del yaw, que depende de la ventana y del héroe = INPUT).
- **Trazado distinto (el juez no es fiel):** B (IoU 0,45) y C (anisotropía 3,92) no registran; el Paso 3 asignó B y C a la MISMA sala vieja (7) siendo en el remake un pasillo en cruz y una galería de 56 × 25. F registra mejor con la sala 5 (e202; IoU 0,77) que con la 9 (n137; 0,57), y el hotspot de 0137 queda a 2,4 tiles del POI de la 9. Hipótesis de [R] (a ojo, NO VERIFICADO): F del remake FUSIONA las salas viejas 9 y 5; en la hoja F9 la sala 9 limita al NE con cielo (¿la ventana que se ve en 0137?). Solo I registra limpia (6 pilares a ≤ 1,84 tiles viejos). Escala de la mano por tile viejo: 2,5–7,5 y anisotrópica: no hay un reescalado único.
- **PARADA abierta de P0 (faltan 3 productores: altura plana de b3e / b3e2, niveles de b4a / b4a8, `cls.json` y `walk.json`):** [R] la acepta; la medida usa salidas con hash y es válida. Consecuencia: el pipeline NO se puede reconstruir desde cero; para la prueba ciega esas piezas se reescriben como reglas documentadas.

## 4. Errores y límites
- [R]: el prompt 5a mandaba incluir las rojas del 3g (rechazadas) y no pedía separar «mano incompleta»; las cifras de falsos hay que leerlas con eso.
- 5a NO es la prueba del Ancla: el pipeline usa INPUT DE TOMA (héroe, ventana, yaw, NEXT = 5, K = 3, PAR, alturas) y el terreno a mano viene de un remake que no sigue fielmente el trazado.

## 5. Propuesta de [R] (sin decidir)
1. Primera prueba tipo Ancla pequeña en las 2 escenas cuya sala vieja SÍ registra (0204 y 0202), con reglas explícitas (hotspot por eje de flujo, héroe en el hotspot, relieve supuesto v0, yaw por flujo, cierre por isla) y juicio de [U] por composición. Antes, [R] escribe el contrato de reglas v1: por rasgo, de dónde sale (píxeles del mapa, geometría, supuesto de diseño o utilería) y cómo se prueba. Solo texto; el código de [CC] solo con permiso de [U].
2. Antes de elegir otro piso como juez (el 3 de Najimi comparte el riesgo; NO VERIFICADO), pasar el registro del 5a como filtro (IoU ≥ 0,5 y anisotropía ≤ 2 en ≥ 3 de 4 salas).
3. Sin más pulido de escenas.

## 6. Pendiente
- [U]: decidir si [R] escribe el contrato de reglas v1 y se hace la prueba en 0204 y 0202; los PR #91 y #92 siguen abiertos hasta que [R] avise.
- «guardar»: Registro guardado hasta A188; A189–A230 y T27 pendientes.

► A228 · R1.3 · 5a leído: pipeline (4a + rojas 3g) reproducido con hashes; recall / precisión de huella F@5 0,78 / 0,98, F@9 0,60 / 0,86, I 0,77 / 0,83 (recalculadas); parapetos 0 de 4, escaleras 0 de 3, niveles 0 de 2, plinto 0 de 4 y hotspot sin regla; pilares dorados R3 sí (I 5 de 8 + 3 parciales); PARADA de «faltan 3 productores» aceptada por [R] (el pipeline no se reconstruye desde cero)
► A229 · R1.3 · el mapa viejo NO trae en píxeles niveles (misma clase en los dos niveles: 0,93–0,97), plinto (0,12–0,14), escaleras laterales ni parapetos: el relieve hay que suponerlo por reglas y se juzga por composición, no por igualdad de tiles con el remake
► A230 · R1.3 · Najimi piso 2 no es un juez fiel del «conservar la disposición»: B y C no registran (IoU 0,45; anisotropía 3,92) y el Paso 3 las asignó a la misma sala vieja, F parece fusionar las salas 9 y 5 (hipótesis, a ojo), solo I registra limpia; propuesta: contrato de reglas v1 (solo texto) y primera prueba tipo Ancla en 0204 y 0202, y filtro de fidelidad antes de elegir otro piso
