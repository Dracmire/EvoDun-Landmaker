<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v60.md | created_at: 2026-10-30T21:55:21.591550Z -->

# Pase de diseño del cristalizador v60 — selector de borde por dirección (Z / X / Hub) y estado del plan

## Correcciones del usuario [U, 18:52]
- El "viceversa" no es exacto: la única restricción es que **Quebrada y Mirador no van a un Hub**.
- Aurheas (DQ, v50) ya es un tipo de mirador / isla / quebrada **lleno de agua**: manda la altura, y la altura dice que los bordes del lago deben verse.
- Basta con **un grupo y un default** por dirección.

## Grupo + default (default [R], grupo [U])
| Dirección | Grupo | Default |
|---|---|---|
| Z | Mirador, Quebrada, Isla, Arena, Cima | Mirador (medio cuerpo; abre al fondo, eje de la meta) |
| X | Quebrada, Mirador, Isla, Arena, Cima | Quebrada (medio cuerpo + orilla opuesta: el fondo enmarca) |
| Hub | Arena, Cima, Isla (nunca Quebrada ni Mirador) | Arena |
Con POI/landmark el tipo lo define el POI (orientación + footprint); regla f pendiente. El relleno (tierra, agua, roca) lo pone el tema.

## Derivación de la dirección [R] (gen_window.py `room_dirs`, MODE 'SEL'; respaldo gen_window_v5.py; script sel_try.py)
Cámara fija mirando al norte. Flujo = de la puerta previa a la siguiente **en la cadena** (la adyacencia entre cuartos no consecutivos no cuenta como puerta). Hub si ≥ 3 puertas reales, o si el cuarto es casi isótropo (aspecto PCA < 1.35) y el flujo gira ≥ 60°; si no, Z (flujo en profundidad) o X (flujo lateral). Separadores internos (celdas a < 2.2 H de un segundo cuarto) quedan con el bosque original, sin perfil.

Resultado en la ventana (VERIFICADO, ejecutado): 66 Hub (tipo DAC Diorama, aspecto 1.21, giro 162°, 1 puerta en la ventana), 65 Hub (Cake, 1.30, 134°), 61 Hub (Ascension, 1.31, 86°), 47 X (Cake, 2.12), 35 Z (Diorama, 1.64), 32 X (Ascension, 1.86, 1 puerta en la ventana). Sin relación evidente con el tipo DAC.
Lectura a ojo (NO verificado): los fosos internos desaparecieron (separadores = franja de bosque); los Hub leen como cuencos de Arena; la Quebrada de 47/32 muestra la cara de la orilla opuesta; el hito del Mirador de 35 no se distingue en las tomas. Hojas `sheet_sel_a.png` (planta con flujo + general), `sheet_sel_b.png`.
Límite: el umbral de aspecto y el de giro son míos; 3 de 6 cuartos salen Hub, quizá demasiados.

## Estado del plan (reflexión)
Alcance aprobado (v51): (1) congelar vestido — hecho; (2) cerrar bosque con Shrine of the Plains — zooning hecho, bordes probados, **no cerrado**; (3) receta sobre MAPA 0 generado — ventana, separadores, bordes y selector v0 hechos; (4) MVP = un tema pasa sobre mapa viejo Y generado — **no alcanzado**: los dos caminos son scripts distintos (forest4.py y gen_window.py) con reglas que ya divergen.
Lo que falta para el MVP: un solo runner MAPA 0 → MAPA 1 con contrato de datos común (zonas/rooms con nivel, dirección, puertas, POI, tema) y dos adaptadores (mapa viejo + zooning con anclas; DAC export0); selector de borde aplicado igual en ambos; regla del POI; textura de cara (listones); relación terH/H; regla de oclusión del héroe.
Siguiente paso propuesto [R]: unificar en ese runner y correr Forest (con la torre como POI) y la ventana DAC con el mismo código; juzgar el MVP con esas dos láminas.
