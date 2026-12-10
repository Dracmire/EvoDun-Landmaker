<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v239.md | created_at: 2026-11-12T01:15:36.331415Z -->

# Design pass v239 — Revisión del Paso 2, Parte B (Najimi, piso 2, a ciegas) (2026-11-11, 22:25)

Etiquetas: [U] usuario · [R] revisor (yo) · [Repo] código o docs en el repo (main `e882c5c`) · [CC] informe de CC.

## 1. Qué entregó CC [CC]
- Respuestas previas: la fila x = 5 / 29 de A1 es una MEDIDA (20,0 % en (18,6) y 19,7 % en (14,4): otros tiles, desplazados 4 como el héroe); las hojas de A2 siguen en `tools/ui/out/m6/` y la copia `wtA` se conserva.
- Entrada verificada (683 × 933 px, sha256 `83f4431a…`). Escala medida: 16 px por tile (mínimo de bloques distintos en 16, 0,113, desfase (12, 4); pico de autocorrelación en 16): coincide con la mía. Declara haber visto antes `old/tower_scenario.png` (Paso 0) y la fila 40 del índice; no abrió `remake/` ni `pairs/`.
- Intento 1 (reglas congeladas): FALLA. Al unir familias de color (umbral < 45) suelo y muros se funden y la «huella» sale en el cielo (hashes `analysis.json` 4964a1bf…, `maps.npz` 32057b0a…).
- Intento 2 (3 cambios de regla + ventana forzada): R1 fondo = grupos con ≥ 50 % de sus tiles en el anillo del borde; R2 suelo = grupo dominante dentro de la caja + los de color a < 25; R3 sprites = manchas a > 40 del suelo (altas = columnas, resto = props, verdes = iconos); H salas por erosión de 1 tile (10 salas); ventana = plaza sur (cruda 1) + sala central-sur (cruda 5 = k 4), forzando la siguiente sala porque la regla por número de puertas elegía el salón este (cruda 2). Hashes congelados en `/tmp/m6n/b2/FROZEN_attempt2.txt` (analysis 81b26979…).
- Medidas (intento 2): billboards 1,8 / 2,3 / 4,2 % (entrada / centro / norte); vacío de fondo 0 % en las tres posiciones (máximo 0,54 % en la caminata; sin muros de cierre 16,5 %); sala central y sala norte: 0 tiles `path` por encima del 35 % (peor 15,5 y 11,6 %); **plaza de entrada (yaw 90, sala X): 8 de 24 tiles `path` por encima del 35 %, peor 100 %; en la caminata de 45 fotogramas, 17 fallan** (20 si se cuentan todos los tiles `path` de la ventana). Las dos verticalidades (2 H y 4 H) dan lo mismo porque las columnas doradas están en el salón este, fuera de la ventana.
- Sin decidir: escaleras, cofres, iconos verdes, losetas cuadradas, 2 manchas marrones (antorchas de pared) leídas como columnas; el tono de las columnas no da lado de sombra (81 / 82).
- Huecos para el Paso 3: (1) regla de ventana por puertas; (2) entrada ancha mirada como X; (3) antorchas de pared, cofres e iconos sin clase; (4) `maxnode` fijo; (5) espina gris en T leída como muro (¿pasarela?).
- PARADAS declaradas: tocó `src/` en una copia (`maxnode` 4 → 12 en `thronePack`), se pasó del tope de 60 min, y movió la posición «norte» de (43,60) a (43,66) porque caía fuera de la ventana.

## 2. Qué verifiqué [R]
VERIFICADO:
- **`maxnode` (PARADA 1):** en el repo (`src/ui.js` líneas 57–70) cada pack integrado fija el suyo (Forest 6, Aurhea 5, trono 4); el ejemplo «Your images (PNG + roles)» tiene el campo `maxnode` (`#maxnode`, línea 575; en blanco = deduce los centros de tono) y el manifest lo acepta (`docs/pack-format.md`). Por tanto NO hacía falta tocar `src/`: bastaba cargar el mapa por esa vía. La parada es menor de lo que dice el informe; no es un hueco de motor, es que CC reutilizó `thronePack`.
- **Sin sombra en las columnas doradas (medida mía, otra fórmula):** en el recorte, franjas de 11 × 10 px a ambos lados de la base de las columnas del este: izquierda 86,1, derecha 92,8 y entre columnas 95,4; suelo ≈ 92–93. La única franja oscura (−7) está pegada al muro del salón (a < 1 tile). Contraste ≤ 7 niveles contra ≈ −15 de los pilares del trono: no hay sombra proyectada que leer. Coincide con la conclusión de CC (no con sus cifras, que son de otra caja).
- **Columnas doradas fuera de la ventana:** en el recorte están en el pasillo este (3 pares), a la derecha de la plaza y de la sala central-sur: coherente con que las dos verticalidades den lo mismo.
- **Ventana = tercio sur:** las posiciones de CC (43,90), (43,72), (43,66) en tiles de visor equivalen a filas ≈ 45, 36 y 33 de los 58 tiles viejos: la ventana no incluye el pasillo central largo ni las salas del norte. La «caminata de sur a norte por el pasillo central» de mi pedido solo cubrió plaza → sala central-sur (≈ 14 tiles viejos).
NO VERIFICADO: todas las cifras de CC (entorno propio), las 10 salas, los hashes, las hojas `p2b_sheet_*.png` (no las vi).
Inconsistencia a aclarar: «10 salas» pero «12 zonas» (maxnode 12): ¿las 2 de más son cielo / fondo?

## 3. Desviaciones del protocolo [R]
- Debía PARAR si hacía falta tocar `src/`; CC lo hizo en una copia, siguió y lo declaró. Era evitable (ver arriba).
- Se pasó del tope de 60 min (declarado).
- Movió una posición de medida tras ver el resultado (100 %); lo declaró y entrega ambas cifras: aceptable porque la posición original caía fuera de la ventana (medida inválida), no por tapar un fallo.
- La ventana se forzó a mano (cruda 5): es un parámetro del ejemplo, no una regla; lo declaró como cambio de regla, que es lo prudente.
- El cerramiento de 6 H: el informe no dice si salió de un barrido de H para este mapa o se heredó del trono (6 H = el valor del 1b). Pregunta pendiente.

## 4. Lectura [R]
- **El intento 1 falló y el 2 necesitó tres reglas nuevas.** Las reglas de color del trono (k-means y familias) no generalizan al hack de la torre: aquí el suelo, los muros y el cielo comparten tonos. Con fondo por anillo de borde y suelo por grupo dominante en la caja sale la huella; esas dos reglas son candidatas a contrato de M6.
- **Pasa:** huella, muros de cierre (fondo 0 %), presupuesto de billboards (≤ 4,2 %), línea de visión en la sala central y la norte.
- **No pasa / no se probó:** entrada ancha mirada de lado (yaw 90) tapa su propio `path`; verticalidad no ejercida (los pilares caen fuera de la ventana); sombra sin pista (la regla correcta es no ponerla: coherente con T5); relieve sin pista (el remake tiene escaleras y plataformas que el hack no insinúa: ESPERADO, v236).
- **El juez de composición aún no corrió.** Las 3 tomas que tengo (1:43, 1:56, 2:02) son del norte del piso (sala NO con cofre, pasillo entre pilares, sala con escalera); la ventana de CC es el sur. Comparar ya contra ellas pide una ventana nueva sobre las MISMAS reglas congeladas. Las tomas de la plaza de entrada y de la sala central-sur no existen.

## 5. Plan
- **Paso 3a (`claude/stage_m6_paso3a_go.md`, ≤ 45 min):** reglas del intento 2 sin tocar; ventana nueva en el norte (salas de las 3 tomas); [U] entrega las 3 tomas a CC; hoja lado a lado, lecturas de composición, tabla de diferencias clasificadas (esperada / hueco de regla / hueco de dato o prop / look), más las 4 preguntas de §2 (cargar por «Your images», 10 vs 12 zonas, origen de 6 H, ventana). El fallo de la plaza queda para el Paso 3b (decisión de regla de entrada ancha).
- Después, decisión de [U]: contrato de M6 (a: guion por mapa; b: guion genérico en `tools/`; c: módulo JS en el visor) y si la regla T4 de la plantilla pasa a «el POI va como prop».

## 6. Abierto
[U]: pegar el Paso 3a y adjuntar a CC las 3 tomas; decidir contrato de M6 y T4 de la plantilla; mergear #92 (opcional); pie del cuerpo de #92; limpieza de atribución (v232); mergear #91; tomas de la plaza y de la sala central-sur (panel del navegador oculto). Heredado: ratificar el criterio de oclusión; `CLAUDE.md` docs-only; ramas `stage-throne-volumes` y `stage-throne-dress`; Ancla v2; M2d, T02, T05/T11, T13, T14; T17; DAC aparcado.

► A084 · R1.3 · Parte B (CC, no reproducido): sobre el piso 2 de Najimi las reglas del trono fallaron (huella en el cielo) y el intento 2 necesitó tres reglas de color nuevas; con ellas salen huella, cierre (fondo 0 %) y billboards ≤ 4,2 %, pero la plaza de entrada, mirada de lado, tapa su camino (peor 100 %) y la verticalidad no se ejerció; la composición contra el remake sigue sin juzgar
