<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v89.md | created_at: 2026-11-02T05:07:23.537607Z -->

# v89 (01-nov-2026) — Stage del repo vs documento técnico, spec del modo 3 y secuencia de PRs

Entradas: resumen de solo lectura de CC (rama `dac-v2-pr-g`, que difiere de main solo en `ui.js`/`render.js`), documento técnico (rev 18), v64, v85, v87, v88, `rig.py` (v70), `compare_scales.py` (v73), `borders.py` (v62).
Marcas: [U] usuario · [R] revisor (yo) · [Ref] medido en referencia · [Repo] código, según el resumen de CC con archivo:línea.

## 0. Corrección [R]
En la respuesta anterior marqué como hueco la falta de exportación de la malla. No lo es: el README del Stage (D15) dice que no se exporta nada hasta terminar todos los cristalizadores, y esa decisión es del usuario (memoria del proyecto). Queda como D2 abajo.

## 1. Contraste

### 1.1 Ya existe y se reusa
| Pieza | Repo | Uso en el modo 3 |
|---|---|---|
| Cam 6 | `kind:'persp'`, pitch 25, FOV 30, yaw 0 (`stageYaw` del pack) [Repo] | = documento. Solo falta el pivote en el héroe |
| Dolly con zoom | `D = f/sc`: fuerza de perspectiva constante a cualquier zoom [Repo] | `heroFrac` fija `sc` → misma geometría que `rig.py` |
| `cam.panFor(x,y,h)` | centra un punto 3D [Repo] | base del seguimiento |
| Datos DAC en `S` | `roomMap`, `roomKind`/`types`, `pocket`, `pocketRole`, `T.dioProfile`, `stairs`, `carved`, `sites`, `water`, `void` [Repo] | entrada del modo 3 |
| Landmarks en el pack | `c, solid, foot, rej, infl, h` [Repo] | landmark y footprint (S4) |
| `faces()`/`frames()` | aristas de terraza por salto, borde y orilla; cara a la cámara por `cam.nrm` [Repo] | gancho para H2 y para bordes |
| Pack/manifiesto | claves opcionales y validación en `fields.js`; bloque `viewer` [Repo] | parámetros del modo y, luego, el tratamiento |
| `characterTiles = 2` | convención aprobada "un personaje mide 2 tiles" (Floors, `backdrop.js:10`) [Repo]; coincide con la regla [U] de evodun "2 tiles = 1 personaje, como RPG Maker" | default de `tilesPerH` |

### 1.2 Choca
| # | Documento | Repo | Propuesta |
|---|---|---|---|
| C1 | 1 H = 4.88 celdas del motor de mocks; DAC → H con DS = 3 [R, sin medir] | 1 tile = 1 unidad; héroe = 2 tiles [Repo/U] | parámetro `tilesPerH`, default 2. Las 4.88 celdas no se trasladan (son internas a `hd.py`). Ver D1 |
| C2 | La salida es modelo sólido (geometría) | Art contract = placeholders dibujados encima; no cambia la geometría [Repo] | el contract no es la base. Queda como overlay opcional; el modo 3 necesita su propio portador de geometría (§2.4) |
| C3 | Alturas declaradas en H | `TREE_H`, `LAND_H` constantes en terH; el `h` del pack no se lee [Repo] | alturas en H; leer `h` del pack (S4) |
| C4 | Salida = modelo + tratamiento | D15: nada se exporta [U vía Repo] | tratamiento JSON como archivo del viewer (guardar y recargar), sin import a Unity; malla en memoria, archivo después. Ver D2 |
| C5 | DAC solo aporta terrazas y transiciones; Cake rings y muros de Ascensión no pasan al mapa nuevo; solo el pocket del Diorama [U 29-oct] | `diorama31_stage` ve todo lo activo como terreno [Repo] | el modo 3 apaga Cake rings y muros de Ascensión, mantiene Pocket, solo en el modo 3 |
| C6 | Pivote = centro del héroe (pies + 0.5 H) [R v70] | pivote en el suelo, a la altura media de `fitH` [Repo] | en el modo 3 el pivote es el héroe |
| C7 | La altura sale de la fuente; no se altera [U 29-oct] | el preset Stage fuerza `terraces 7`, `spread 1.5` [Repo] | el ejemplo DAC no toca los parámetros de generación |
| C8 | Bordes: ISLA, ARENA, CIMA, QUEB, MIRA, RANK + T + L (documento) | `T.dioProfile`: Isla, Arena, Quebrada, Cima, Mirador [Repo] | **tres listas distintas**: el código `borders.py` v62 tiene ISLA, ARENA, CIMA, QUEB, QHALF, MHALF. Error mío de documentación; hay que reconciliar antes de S2 |
| C9 | `borders.py`: 1 anillo = 1/3 H (DS = 3 implícito) | — | portar en H, no en tiles |
| C10 | Billboards escalan con la profundidad | marcas y líneas no escalan con la distancia; orden de pintado de Box inexacto en perspectiva (pick falla hasta 9 %) [Repo, límite 15] | héroe y billboards proyectados en mundo; el orden de pintado del campo de escena se decide en el plan de S2 |
| C11 | — | el frame en rebanadas está desactivado para persp (`ui.js:747`) [Repo] | el modo 3 trabaja sobre una ventana de N salas; medir en S1 |

### 1.3 Falta (todo)
Héroe y seguimiento; unidades en H; portador de geometría; transiciones DAC; selector Z/X/Hub y tamaño; bordes por tipo, separadores 0.55 H, frente y fondo, R10; objetos declarados (billboard, volumen, objeto 3D); transición del landmark; tratamiento JSON con cargador; herramienta de toma emparejada; chequeo de gradiente; máscara de sombra (H9) y zonas (H7) para después.

## 2. Spec del modo 3 (v1, fuente DAC)

### 2.1 Principios
- Altura de la fuente sin alterar; solo se quita o sustituye geometría [U 29-oct].
- Una superficie por celda; sin capas superpuestas en v1 [U 29-oct].
- Todo en H; la conversión a unidades del viewer va solo en el borde [R].
- Unity: transitabilidad, colliders, oclusión del héroe, luz real, texturas, arte [U 31-oct].
- Cada pase lleva su prueba objetiva; el gate final es la toma emparejada [U v85].

### 2.2 Entrada
- Ventana de N salas consecutivas de la cadena DAC (default 6, como v54–v62) alrededor de una sala elegida, en la escena DAC que use el usuario (CC la nombra en el plan de S1).
- Flags: Cake rings OFF, muros de Ascensión OFF, Pocket ON, locales al modo 3 [U 29-oct].
- Se lee de `S`: `levelH`, `fine`, `ter`, `levelMeta`, `void`, `water`, `carved`, `stairs`, `sites`, `roomMap`, `types`, `pocket`, `pocketRole`, `T.dioProfile`, la cadena y stake/objetivo [Repo].
- Fuentes posteriores (gate de salida, no v1): mapas viejos (teoría DQ3), noise, `shrine_pier_x4`, `snake_surface`.

### 2.3 Parámetros (manifiesto, bloque `viewer.stage`)
`tilesPerH` 2 · `heroFrac` 0.14 · `window` 6 · `follow` on · `step` 0.35 H (≤ 1 cabeza; [Ref] cabeza 0.32–0.35 Octopath, ≈ 0.4 DQ3) · `gateW` 3.6 H [R] · `sep` 0.55 H [R v59].

### 2.4 Portador de geometría [R, a diseñar con CC en S2]
Un **campo de escena**: heightfield en H a resolución ≥ 4 celdas por H (los mocks usan 4.88), derivado de los niveles de la fuente. Los pases P1, P4 (volúmenes) y P5 lo modifican; los billboards y los objetos 3D del tratamiento van aparte. El render dibuja caras por celda (como `hd.py`). Propuesta de orden de pintado, a validar: filas de lejos a cerca y, dentro de cada fila, desde los lados hacia la columna de la cámara; es exacto para columnas con yaw fijo. Primera entrega: campo vacío = imagen idéntica a S1 (no-op).

### 2.5 Pases (orden del documento)
| Pase | Hace | Origen | Prueba |
|---|---|---|---|
| P1 Niveles | DAC: terrazas tal cual. En cada compuerta entre salas de nivel distinto, una transición: escalera frontal, escalera lateral, rampa, cara con escala o puente. Regla de elección (hipótesis): según la normal de la compuerta respecto a la cámara y Δh. Rampas cortas y anchas [U]. Puente = objeto 3D del tratamiento | [U v87], regla [R] | pasos ≤ `step`; 0 cruces de la ruta con Δh > `step` fuera de transiciones (gradiente, v64) |
| P2 Escala en H | conversión con `tilesPerH`; anchos y alturas leídos en H | [R] | M5b/M5c en la toma |
| P3 Dirección y rol | Z/X/Hub por el flujo de la cadena (selector v60) + diámetro inscrito en H; relativo al yaw de Cam 6; no desde los Room types de DAC | [U v87], [R] | tabla por sala; M6 igual |
| P4 Objetos | billboard integrado, volumen 3D (columna del campo), objeto 3D del tratamiento; desde `props` del pack + reglas (des-aplanadores de 3–6 H flanqueando transiciones y al fondo de salas Z, hipótesis v88). Landmark: 1.5 → 3 H, smoothstep entre d_far 8 H y d_near 2 H; en DAC, placeholder en el objetivo de la cadena | [U v87], [R v80, sin medir], [Ref] 3–6 H | billboards escalan con la profundidad; alturas en H |
| P5 Bordes y fondo | perfiles de `borders.py` en H por tipo de Diorama; separadores 0.55 H salvo compuertas; frente bajo y fondo alto; muro cercano según visibilidad de la ruta (R10: borde ~1 H que sube hacia atrás) | [R v55–v62, v74, v88], [Ref] muro de fondo 2.4 H Octopath | offsets = tabla de `borders.py`; ruta visible |
| P6 Encuadre | Cam 6 25/30, héroe 0.14 con seguimiento y clamp (`rig.py`) | [U/R cerrado] | héroe ±1 px; cerca 1.39 / lejos 0.60 ±0.01 |

### 2.6 Salida
1. Vista Cam 6 del viewer: el juez.
2. Tratamiento `evodun-treatment/0.1` (JSON): `units {tilesPerH}`, `rooms [{id, dir, sizeH, border}]`, `transitions [{gate, type, from, to, widthH}]`, `landmarks [{id, c, foot, hFar, hNear, dFar, dNear}]`, `objects3d [{kind: arch|bridge|underpass, a, b, widthH, deckH}]`, `billboards [{kind, x, z, hH, class}]`, `water [{cells, flow: null}]`, `effectZones []` (H7 abierto). Coordenadas en H sobre el campo de escena. El viewer lo guarda y lo recarga; no hay import a Unity (D15).
3. Modelo sólido = campo de escena en memoria. Archivo OBJ/glTF después de D15 [U].

### 2.7 Aceptación
- **Por PR**: pruebas objetivas de §3 en `tools/verify.sh`, con mutaciones nombradas; regress sin cambios fuera del modo 3.
- **Gate del modo 3 con DAC (tras S6)**: 4 tomas emparejadas (sala recorrida de frente, sala recorrida de lado, hub, Diorama-mirador), cada una contra una captura del mismo tipo del corpus (g1–g6, o1–o7; si no hay del tipo, la medición queda ciega). Héroe a la fracción de la captura. Se miden M1–M10 "ahora" (M9 y M5d fuera en DAC).
- **Bandas**: M1 1–3 [Ref DQ3]; M5a 8–17 % [Ref DQ3], 10–14 % [Ref Octopath]; M5b ruta 3.5–4 H [Ref Octopath, n no declarado]; M5c hub 7–16 H [Ref]; M10 verticales 3–6 H [Ref]; muro de fondo 2.4 H [Ref]; M8a 1.39/0.60 (cálculo, no referencia).
- **Paso**: con referencia de rango, dentro del rango; con una sola captura, ±25 % [R, a confirmar antes de correr].
- Las hojas del gate van a la carpeta de Drive "Claud.repository".

### 2.8 Fuera de v1
Sombra (H9), zonas (H7), cámara por tipo de sala, otras fuentes, export de malla, textura, oclusión.

## 3. Secuencia de PRs
| PR | Contenido | Aceptación propia |
|---|---|---|
| S1 | Base: modo 3 con ejemplo `dac_stage` (ventana, Cake/Asc OFF, Pocket ON), `tilesPerH`, héroe placeholder, Cam 6 con seguimiento y clamp, lectura numérica, README | héroe ±1 px; 1.39/0.60 ±0.01; clamp; regress y ejemplos viejos idénticos |
| S2 | Campo de escena (plan primero) + bordes P5 | no-op idéntico a S1; offsets = `borders.py` en H; separadores; ruta visible |
| S3 | Transiciones P1 + dirección/rol P3 + gradiente | 0 cruces; pasos ≤ 1 cabeza; M6 igual |
| S4 | Objetos P4 + landmark | escala con profundidad; alturas en H; `h` del pack leído |
| S5 | Tratamiento JSON | guardar → recargar → vista byte a byte igual; validación |
| S6 | Toma emparejada (captura + lecturas automáticas M1, M5a, M5b, M8b) | corre el gate de §2.7 |
| Después | H9, H7, cámara por sala, otras fuentes, export de malla (D15) | — |

[U] pidió: Stage con Cam 6, bordes, transiciones, objetos + landmark, tratamiento. [R] añade el portador de geometría dentro de S2, el gradiente en S3 y S6. La exportación de la malla queda fuera por D15.

## 4. Decisiones pendientes del usuario
- **D1 `tilesPerH`**: default 2 (convención [U]/[Repo]) frente a 3 (mío, sin medir). Aritmética [R] sobre las medidas de la ventana:
  - Con 2, las compuertas de 2.9–3.5 H pasan a 4.4–5.3 H y las salas de 3.3–9.3 H a 5–14 H.
  - Con 3 quedan como están.
  - Ninguno encaja todo: lo decide M5b/M5c. Recomiendo 2 como parámetro.
- **D2 D15**: tratamiento como archivo del viewer, sin import a Unity; malla sin archivo hasta terminar los cristalizadores. Recomiendo así.
- **D3 Stage viejo**: `x4_stage` y `diorama31_stage` se quedan como "legacy contract" sin cambios; el contract queda como overlay opcional. Nada se borra en S1. Recomiendo así.

## 5. VERIFICADO / NO VERIFICADO
**VERIFICADO**
- Todo lo marcado [Repo] está en el resumen de CC con archivo:línea. Yo no leí el repo.
- Las fórmulas de `rig.py` y `compare_scales.py`, y los valores 1.39/0.60 (tabla del documento, v73).
- Los tipos de `borders.py` v62.

**NO VERIFICADO**
- La regla de elección de transición.
- El orden de pintado propuesto.
- La resolución del campo (≥ 4 celdas/H).
- Las bandas de paso ±25 %.
- Que DAC permita apagar Cake y Ascensión de forma local.
- El coste del modo 3 en perspectiva sobre la ventana.
- Coincidencia [R]: 2 tiles / 14–17 tiles visibles (escala de juego de Floors) = 12–14 %, cerca del 13–14 % de Cam 6. Es una vista ortográfica, así que no prueba nada.
