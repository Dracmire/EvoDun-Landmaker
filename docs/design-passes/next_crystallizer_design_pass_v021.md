<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v21.md | created_at: 2026-10-29T19:35:06.570625Z -->

# Cristalizador HD-2D — pasada v21: MAPA 0 → concepto → MAPA 1, primera cadena mínima (K0)

Continúa v20. Throwaway: nada entra al repo. Datos = plan real del viewer (EvoDun-Landmaker main 88a621d), Balanced, K0 (sin sub-objetivo, 21 salas).

## Decisiones del usuario (16:25)
- **MAPA 0** = DAC convertido en un mapa agnóstico que regula el footprint. **MAPA 1** = el mapa nuevo, que integra las reglas 2D-HD (entre ellas, cuartos direccionales).
- **El contexto del pocket es la naturaleza u objetivo del mapa.** Al crear un mapa se añade un concepto: con "montaña", sima/quebrada/arena se convierten en terreno escarpado; con "palacio", quebrada = balcón, arena = anfiteatro, sima = sala del trono o un adorno tipo landmark (estatua). Un mismo mapa agnóstico se aplica de varias maneras.
- **Individualización:** un cuarto solo funciona si puede individualizarse; lo logra el framing (el cuarto X tiene el fondo que enmarca; el Z, los lados). Los dos mejores mocks previos (T: Cake 44 en X y Ascensión 14 en Z) funcionan por eso.
- **La dirección no tiene que ser estrictamente Z o X**: solo depende del framing que se introduce.

## Mock X (imágenes X2, X3, X4 en el chat)
`mockX_mapa1.py` renderiza las 21 salas de K0 desde la cadena, cámara fija (pitch 45, sin girar), suelo plano, en dos conceptos.
- **Lee de MAPA 0:** tiles de la sala, partes del Diorama (huella, pocket, aterrizaje, puentes), ruta (entrada = héroe, salida = arco), tipo de Diorama.
- **No lee:** `roomKind`, gates, alturas/terrazas de Cake y Ascensión, `carved`, ni los tipos Cake/Asc.
- **Framing:** el exterior del escenario se clasifica atrás / lados / frente respecto a la cámara (como en mock T) y se viste según el eje del cuarto (Z: lados altos; X: fondo alto, lados bajos, caída al frente; Diorama: huella contra pocket).
- **Concepto = vocabulario:** montaña (pino, roca, trocha, agua al frente) o palacio (mármol, alfombra, columnas, banderas, balaustrada).

## VERIFICADO (plan real K0, sin Unity)
1. **Relación huella/pocket en el plan:** Arena: huella por debajo del pocket (−0,41 frente a +1,69 de media); Mirador (66 y 20): huella por encima (4,2 frente a 1,85); Cima: por encima (5,52 frente a 2,86). Los puentes unen el aterrizaje (≈2,2–2,4) con la huella. En MAPA 1 quedan como foso (−1,3) o meseta (+1,5 / +1,8): 1–2 escalones.
2. **Framing desde el footprint real:** en 19 de 21 salas, ≥ 62 % del borde del escenario viene del footprint real (sin framing inventado). Excepciones: sala 82 (inicio, 5941 tiles: 40 %) y sala 7 (Cima, huella 1660 + pocket 5265: 4 %); en ambas el corte de ventana crea el borde. Son las dos salas enormes (inicio y fin).
3. **Los 5 "roces" (4 tiles de ruta: 69, 48, 51, 62, 32)** son escenarios chicos (43–259 tiles) con 73–100 % de marco real: se individualizan fácil como pequeñas plataformas enmarcadas.
4. **El concepto cambia lo que ES el mismo footprint:** Arena = hondonada de arena con rocas y antorchas | anfiteatro con borde escalonado y estatua; Mirador = espolón con postes y bandera sobre pocket de roca | balcón con balaustrada sobre jardín; Cima = santuario | sala del trono con alfombra hasta el trono, colocado en el fin de la ruta.
5. **Cámara fija y sin giros:** con flujo "abajo" la puerta de salida cae en primer plano (borrosa por el tilt-shift); no hizo falta girar nada.

## NO VERIFICADO
- Todo lo visual es juicio mío (utilería de marcadores; escala del héroe y de los escalones frente al sprite).
- Las ventanas (46×32 salas; 72×50 Dioramas; 62×44 la Cima) y el pitch 45 son elecciones mías; la ventana es una elección de escena, no una regla.
- Quebrada no se ejercitó (no sale en K0; solo en K1).
- El concepto se fija para toda la cadena; de dónde sale en el pipeline real (capa semántica / GDD) no está verificado.
- La colocación de landmarks (santuario/trono en el fin; bandera/linterna en el borde superior de la huella; brasero/estatua en el centro de la arena) es regla mía; el plan trae `hito` (landmark) y no lo usé.
- Las puertas: el arco se coloca en el borde hacia el lado de salida; los accesos laterales no se ven como puertas laterales.
- Jugabilidad en Unity.

## Preguntas abiertas (para el usuario)
1. Salas enormes (82 inicio y 7 Cima): ¿se parten en varios escenarios (la ruta recorre 27–30 tiles) o hay que inventar el marco en el corte?
2. ¿Los 5 roces son escenas pequeñas, o umbrales entre escenas?
3. ¿El concepto es una sola elección por mapa, o puede cambiar por zona?

## Reproducir
Drive `Claud.repository/EvoDun/mockups/mockX_cadena_direcciones/`: `chain_tokens.py`, `chain_diagram.py`, `mockX_mapa1.py`, `sheetX.py`, `README_mockX_mapa1.md`. Requieren `full_K0_y0.json` (`dumpfull.js 0 0`, carpeta `mockW_cadena_completa`) y `hd.py` con pitch/fov.
