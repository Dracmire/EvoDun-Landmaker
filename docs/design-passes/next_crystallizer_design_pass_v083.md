<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v83.md | created_at: 2026-10-31T17:11:35.813158Z -->

# v83 (31-oct-2026) — Cierre del landmark por ahora y evaluación H1–H10

[U] 14:11: el bend nunca fue sobre la altura final y la inicial; cerca del personaje se ve igual por la cámara, porque el bend desaparece cerca. Lo mostrado es una transición que hace que el landmark aparezca con cierto timing. Se deja como está: el viewer no lo usará (haría falta una cámara con bend) y por ahora no. Cerrar todos los puntos y volver a visitar este.

## Landmark: estado cerrado por ahora [R]
- Mecanismo: transición de altura aparente por distancia (v80 variante C) sobre Cam 6; lectura cercana = fragmento con detalle de base; billboard/volumen integrados al terreno (v76).
- Bend: descartado como mecanismo; `bend` queda solo como opción dramática en el tratamiento (v82). Fisheye descartado (v78).
- Volver a visitar: límites d_far/d_near por sala (hipótesis 8 / 2 H sin medir), cámara por tipo de sala (Octopath / DQ3, v81), regla de POI.

## Evaluación contra H1–H10 [R, a ojo salvo lo indicado]
| # | Estado | Evidencia | Hueco |
| H1 gramática retro | Parcial | niveles cuantizados, terrazas | nº de niveles no medido |
| H2 caras hacia la cámara | Sí | v56–v59; volúmenes con barritas (v75–v76) | no medido en % |
| H3 escenario-diorama | Parcial | bordes por tipo (v59); frontplane/backplane probado (v74) | regla frente/medio/fondo no explícita |
| H4 dirección + meta visible | Parcial, mejor | Z/X/Hub derivado; landmark con dos lecturas en una sala (v80) | regla de POI; d_far/d_near sin medir |
| H5 escala de héroe | No resuelto | cámara y héroe 12–14 % definidos (v73) | DAC→H elegido por mí (DS 3); anchos sin medir contra rangos |
| H6 conserva topología | Sí | Aurheas, Forest, cadena DAC | — |
| H7 capas de composición | Parcial | fondo/frente probados en mock | zonas de efecto sin definir |
| H8 perspectiva real | Sí en mock | Cam 6 + héroe centrado + encuadre a escala de héroe; escalas medidas contra Octopath/DQ3 (n=5) | falta implementarlo en el visor (encuadre y seguimiento) |
| H9 luz/sombra estática | No iniciado | — | máscara de sombra, luces puntuales en el tratamiento |
| H10 des-aplanadores | Parcial | dos clases, regla de integración, landmark en transición | contrato con la textura; qué objetos del mapa viejo son volumen; luz sobre objetos |

## ¿Se alcanza 2D-HD? [R]
Probable en la mitad de geometría y composición (H1–H8), con tres riesgos: H5 sin medir, H9 sin empezar, y el contrato con la textura (dependencia de H10 con el arte, que el usuario difiere). Toda la evidencia viene de mocks con n pequeño; la prueba real es el visor.

Orden propuesto: H5 (medir anchos y escala DAC→H), H9 (máscara de sombra), H7 (zonas de composición), cierre de H10 (catálogo de objetos por tema); luego repetir la evaluación con métricas.
