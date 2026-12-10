<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v15.md | created_at: 2026-10-29T08:57:21.241232Z -->

# HD-2D zona de interés: v15, crítica del usuario al mock S (2026-10-29 05:56)

## Crítica del usuario (4 puntos)
1. El mapa viejo es pobre: un mapa de SNES/PS1/PS2 tiene mucha más definición. La traducción funciona como amplificador: detalle en el mapa viejo -> detalle en el nuevo (Vanillaware, Dragon's Crown: sidescroller con algo de perspectiva y mucho detalle). Convertir DAC (isométrico, muy detallado) a 2D-HD sería complejo aunque la lógica sea la misma.
2. No se enmarca la escena: las referencias muestran fondo, piso y terrazas, no solo piso visto desde arriba. La perspectiva es bidireccional: cuando se lee bien Z, X queda bloqueado, y al revés. Teoría del usuario: los mapas se construyen por secciones con dirección (Z, X o Hub); en el Hub la cámara se aleja.
3. Las mejores escenas usan primer plano, plano medio y fondo con flujo entre ellos: la cámara "mira" en una dirección y el jugador la sigue. El revisor confundió desenfoque y mapa largo con permiso para ocultar el horizonte.
4. La cámara no es fija: pequeña movilidad en Y (cambiar perspectiva según escena) y Z (alejarse en momentos clave).

## Lectura de las 5 capturas (estimaciones del revisor)
- Octopath, plaza: muro con balaustrada y árbol desenfocado delante (primer plano), plaza con escaleras (medio), casas cerrando el fondo. Varias direcciones: tipo Hub.
- DQ III, trono (cuadrado): eje Z; paredes laterales y fondo cerrados; la alfombra lleva al trono sobre tarima.
- DQ III, caverna: eje X; cornisa de izquierda a derecha, borde que cae al frente, pared oscura detrás, torre de terrazas en el medio.
- DQ III, pasillo rojo: Z puro; columnas simétricas a ambos lados, línea de antorchas, braseros en las esquinas de abajo enmarcando.
- DQ II, trono: Z; columnas en primer plano a los lados, trono sobre tarima de 1-2 escalones al fondo.
Patrón: la sección Z = marco simétrico + camino central + meta elevada al fondo. La sección X = banda con borde delantero + pared trasera + rasgo vertical en el medio. El horizonte se oculta por composición (pared, columnas), no por desenfoque.

## Modelo actualizado (propuesta)
Mapa = grafo de secciones. Cada sección tiene:
- dirección: Z, X o Hub;
- tres planos: delantero (marco/oclusores), medio (caminable), fondo (cierre);
- línea de flujo (hacia donde mira la cámara y avanza el jugador);
- meta (landmark, a menudo elevada);
- rig de cámara propio (pitch y distancia), con transiciones pequeñas en Y y Z.
El mapa viejo sigue llevando la lógica, pero sus tiles necesitan clases de detalle (columna, brasero, alfombra, borde de cornisa, pared de fondo) que el traductor amplifica.

## Hipótesis DAC (sin verificar, necesita CC)
Ascension = meta elevada al final de una sección Z (tarima del trono). Cake = terrazas apiladas en una sección X (torre de la caverna). Diorama = Hub o sección enmarcada. Encaje sugerente, pero no confirmado contra el código.

## Siguiente paso propuesto
Un mock con 3 secciones (Z, X, Hub), cada una compuesta en el mapa viejo con clases de detalle y tres planos, renderizada con su propia cámara.
