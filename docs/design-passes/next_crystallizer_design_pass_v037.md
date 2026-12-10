<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v37.md | created_at: 2026-10-30T07:10:59.770700Z -->

# Design pass v37 — profundidad por islas en el eje de cámara + capturas de bosque y caverna (30-oct 04:10)

## Decisiones del usuario
- Altura recomendada (v35): se sigue. Unidad H = héroe. El viewer ya convenciona "un personaje = 2 tiles" (backdrop, CLAUDE.md); coincide con 2.1–2.5 celdas/H del revisor. Cake: escalón de anillo 0.3 terH; relación con H depende de terH, no medida.
- La conversión va "por pases".
- Pase de PROFUNDIDAD = descomprimir el terreno. En DQ3 remake algunas partes pasaron a modelos nuevos (landmarks: tiendas, lugares importantes) y el terreno se volvió más 3D, con espacios mucho más grandes y difíciles de captar de un vistazo. Octopath lo resuelve con ISLAS en el eje Z (cámara) y efectos que reducen visibilidad: caminar al horizonte es aventura; las islas controlan la profundidad.

## Corrección de vocabulario
En v36 el revisor definió "profundidad" como solo altura (Z vertical). El usuario se refiere a profundidad en el eje de la cámara. El pase 4 pasa a ser: (a) islas en profundidad, (b) reductores de visibilidad entre islas, (c) altura (terrazas/cuencas), (d) agua y detalle.

## Regla candidata (medible, no calculada)
Profundidad de una isla ≤ terreno visible en una pantalla de Cam 6, en unidades H (sale de FOV 30/pitch 25 y la altura del cuadro). Entre islas: niebla, oscuridad, copas, rocas o desnivel; la ruta gira o cambia de nivel ahí. Conecta con v32 B4 (tramos rectos) y B5 (dirección de vista).

## Pases propuestos
P3: descomprimir; isométrico + dirección Z/X; cortar obstrucciones; puentes; muros por tema; billboards y landmarks. P4: islas; visibilidad; altura; agua. Cada pase con su chequeo.

## Capturas bosque/caverna (6, a ojo, sin medir; parecen DQ3 remake, no verificado)
- Caverna: ruta = cornisa de 2–3 H de ancho; masas de roca >4 H como muros; oscuridad + luz del grupo = reductor de visibilidad; agua al fondo = bolsillo; sala de tumba axial con 2 estatuas de calavera flanqueando el eje y escalera al fondo; roca de primer plano desenfocada.
- Bosque: sin muros, recinto = vegetación y taludes; 5 árboles en fila = pilares con ritmo; orbe al fondo en el eje = landmark; enredaderas colgantes, flora en primer plano, rayos de luz; camino 3–4 H; cámara del frame "camino" parece más alta que la de la arboleda.

## Siguiente
Calcular terreno visible por pantalla de Cam 6 en H; medir en píxeles las 6 capturas para dar números a kit de bosque y caverna.
