<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v188.md | created_at: 2026-11-10T02:36:40.980819Z -->

# Design pass v188 — #83 mergeado, «no veo la toma dorada» y prompt de la toma 2 (2026-11-09, ~23:55)

Etiquetas: [U] usuario · [R] revisor (yo) · [Repo] código/docs en el repo · [CC] informe de CC.

## 1. Qué pasó
- [U] mergeó el PR #83 (toma dorada 1) a las 23:28 (hora local; 02:28:20Z). `main` = `76f0df4` (merge de `1fc2076`).
- [U] 23:29: «mergee, pero no veo golden shot ?, que mas ?».

## 2. Por qué no se veía [R] (verificado)
- GitHub Pages despliega con el workflow «pages build and deployment»: el despliegue del merge de #83 terminó con éxito a las 23:30:46, 2 min después del merge. [U] preguntó dentro de ese intervalo.
- El despliegue del merge de #82 había FALLADO (el log del job salió vacío; causa no investigada), así que el sitio mostraba una versión anterior hasta el despliegue de #83.
- Comprobado: `dist/viewer.html` de `main` contiene `golden_door`; la lista de ejemplos del modo 3 incluye «Golden shot 1 · Shrine door (hand-placed layers)»; 0 errores de página.
- Segundo motivo de «no se ve nada»: el interruptor «Stage objects» EMPIEZA APAGADO en todo ejemplo (diseño S4a). Al abrir `golden_door` con un clic se ve solo el terreno hasta encenderlo. Esto se corrige para los ejemplos dorados con `objectsOn: true` (ver §3).
- Cómo verlo: recarga dura (o espera el despliegue), modo 3, ejemplo «Golden shot 1 · Shrine door», activar «Stage objects», panel ≈ 2:1 (la toma está calibrada para ese formato), y mirar frente a `Shrine of Plains - 17.17.png`.

## 3. Prompt de la toma 2 [R] (`stage_m3_m4c_toma2_go.md`, enviado)
Objetivo: la TOMA DORADA 2 = encuadre de `Shrine of Plains - 17.01.png` (camino de tierra que serpentea entre follaje, sin meta ni fachada), con los mismos mecanismos de #83; lo que sobre es la LISTA DE HUECOS del mecanismo (entrega 7), no se implementa.
- D1 `outline: false` por pieza (el cuarto campo de estilo que había dejado diferido): en la toma 1 las elipses con trazo apiladas se leían como setos escalonados y el `voidShare` contaba trazos como vacío.
- D2 `objectsOn: true` del ejemplo (ausente = apagado). Se AUTORIZA el cambio de UNA aserción de `test_golden_ui.js` (la de «apagado al abrir»); cualquier otra expectativa que cambie: PARA.
- D3 la herramienta `m4c_golden.js` se parametriza (`--shot door|path`), `door` byte a byte igual.
- D4 la toma usa el VALLE plano de B′ (0 H), no la torre ni la meseta. Mapa (mi sonda, ventana de `golden_door`, 52 × 46): valle 0 H en y 34-45 para x 11-51, y en y 30-33 para x 24-51; norte bloqueado (mesetas 2 H, torre, acantilado = relleno que tapan las copas).
- Nueva lectura `blockedShare` (fracción del cuadro con terreno BLOQUEADO a la vista sin pieza encima, por el buffer de pick): en la toma 1 el control de fallas no vio el vacío; no quiero otra ceguera.
- Lecturas de la captura 17.01 que doy a CC (a ojo, ±15 %, para contrastar, no para copiar): líder con pies ≈ (0,47, 0,76) y alto ≈ 0,12; camino 2,5 H → 1,8 H → 1,5 H hacia arriba-izquierda; isla de pasto con roca a la izquierda del camino; masa densa de follaje a la derecha (x 0,47-0,85) y otra abajo a la izquierda; banda de copas en todo el ancho arriba con un talud oscuro; peñasco y vasija abajo a la derecha; sin vacío.
- Corrección propia antes de entregar: mi primer borrador decía «héroe con ≥ 15 tiles a cada lado». Con `tilesPerH` 2 (1 H = 2 tiles) el cuadro válido cubre ≈ 33 × 17 tiles a la profundidad del héroe; con el héroe en fx 0,47 / fy 0,76 son ≈ 17 al este, ≈ 15 al oeste y ≈ 9-10 al sur. El valle del sur NO alcanza si el héroe está en y > 35 (el mapa termina en y 45). Punto de partida propuesto: `heroAt` ≈ (32, 34); CC lo calcula con la proyección inversa de las esquinas del cuadro y lo que caiga fuera del mapa lo cierran piezas `always`. Cuenta mía a ojo, sin medir.

## 4. Pendientes y decisiones abiertas
- [U] debe mirar el ejemplo `golden_door` (con «Stage objects» encendido) frente a 17.17 y decir si la composición pasa: es el juicio que cierra la toma 1.
- Despliegue de #82 fallido en Pages: causa sin investigar (log vacío). Si el sitio vuelve a quedar viejo tras un merge, mirar el workflow.
- nit de v187: fijar los conteos exactos (27 piezas, 3 cintas) en `test_golden_ui.js` en vez de `>=`; riesgo del hash contra el PNG commiteado en otra máquina.
- Siguen abiertos: aprobar o editar las 7 sugerencias de Ancla, «guardar» del Estado vigente (A013-A025 sin guardar), repo público → privado (T02).

► A026 · R1.1 · #83 mergeado (`76f0df4`); la toma 1 no se veía por el retraso del despliegue de Pages y por «Stage objects» apagado al abrir; toma 2 (17.01, camino entre árboles) especificada con `outline:false`, `objectsOn`, herramienta parametrizada y `blockedShare`.
