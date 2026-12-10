<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v85.md | created_at: 2026-10-31T18:50:44.876783Z -->

# v85 (31-oct-2026) — Cascada de medición: de 10 criterios a mediciones comparables

[U] 15:49: separar en cascada jerarquizada. Los 10 criterios → criterios de medición. Aquí se construye el 2D-HD y las mediciones son funcionales; separar las de ahora (cristalizador) de las de después (viewer). Solo valen las que tengan comparación posible; las que no, aparte como ciegas. La escala no requiere mediciones abstractas: comparar el mock con la captura a un zoom que coincida con Cam 6 y medir ahí (horizonte, etc.). Hay remakes y referencias como mediciones potenciales.

Corrección [R]: en v84 comparé anchos en H contra rangos sueltos; lo correcto es la **toma emparejada**.

## Método base: toma emparejada [U]
1. Elegir una captura de referencia (DQ3 / Octopath) del mismo tipo de sala.
2. Renderizar el mock con Cam 6 y el héroe a la misma fracción del cuadro que en la captura (zoom equivalente).
3. Leer los mismos rasgos en pantalla en ambas, en unidades de héroe en pantalla: fila del horizonte o cima del muro de fondo, ancho de ruta, niveles visibles, capas, verticales.
4. Fuente → remake (mapa 16-bit vs DQ3 HD-2D): para escala K y topología, cuando haya par fuente/remake.

## Nivel 0 — veredicto
"Es 2D-HD" = todas las mediciones AHORA y comparables dentro de la banda de la referencia en las tomas emparejadas.

## Nivel 1–2 — criterios y mediciones
| H | Medición | Referencia para comparar | Cuándo |
|---|---|---|---|
| H1 gramática retro | M1 nº de niveles caminables distintos en la toma | captura emparejada (DQ3: 1–3) | Ahora |
| H2 caras a la cámara | M2 cambios de nivel en la toma que muestran cara a la cámara / total | captura emparejada | Ahora |
| H3 diorama | M3a fondo cerrado sí/no; M3b altura del frente en héroes | captura emparejada | Ahora |
| H4 dirección y meta | M4 meta/landmark dentro del cuadro en la toma de entrada | captura emparejada | Ahora |
| H5 escala | M5a héroe/cuadro (hecho, v73: 8–17 %); M5b ancho de ruta en héroes en pantalla; M5c ancho del claro en héroes en pantalla; M5d K fuente → remake | captura emparejada; par mapa 16-bit / remake | Ahora |
| H6 topología | M6 grafo fuente vs resultado | mapa fuente | Ahora (ya cumple) |
| H7 capas | M7 nº de capas de profundidad legibles en la toma (frente / medio / fondo) | captura emparejada | Ahora |
| H8 perspectiva | M8a cerca/héroe (hecho, v73); M8b fila del horizonte o cima del muro con Cam 6 a zoom equivalente | captura emparejada | Ahora; implementar el encuadre en el viewer: Después |
| H9 luz/sombra | M9 fracción de la toma en sombra y dirección de sombra | captura emparejada (comparación débil: capturas borrosas) | Ahora la máscara; luz real: Después (Unity) |
| H10 des-aplanadores | M10 nº de verticales por toma y su altura en héroes | captura emparejada | Ahora |

## Después (viewer / Unity), no bloquean
Encuadre y seguimiento del héroe en el viewer; exportación (modelo sólido + tratamiento); gates de contenido (numeric, semantic, macroform); luz real; oclusión del héroe; colliders y transitabilidad.

## Ciegas (sin comparación posible), aparte
Integración de billboards y nivel de detalle de textura (contrato con la textura, polish); timing de aparición del landmark (bend/transición); landmark de dos lecturas (solo cualitativo); % de piso caminable plano; elección de cámara por tipo de sala.

## Siguiente [R]
Correr el gate: 3–4 tomas emparejadas (bosque, cueva, cripta/pasillo, plaza) sobre los mocks actuales con M1–M10. Si pasan, empezar el viewer; lo que falle define el trabajo de "más 2D-HD".
