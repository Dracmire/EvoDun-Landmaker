<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v41.md | created_at: 2026-10-30T07:55:17.918318Z -->

# v41 — Primera prueba a ciegas: Aurheas (bosque) con Cam 6

## Qué se hizo
MAPA 0 anotado a mano desde el mapa de Paco Remix "Aurheas Fountain" (25×22 tiles). Reglas mecánicas, sin ajuste por imagen:
- R-F1 suelo plano de pasto, cuenca de agua −0.5, borde de roca en celdas de tierra 4-adyacentes al agua.
- R-F2 cada árbol viejo → billboard 'bigtree' escala 1.6 (~3.9 H).
- R-F3 masa de árboles de fondo fuera del mapa, espaciado 3 tiles con jitter.
- R-F4 el sendero sigue al sur fuera del mapa.
- R-F5 niebla por distancia al héroe (>6 H) y lateral (>9 H).
- Cámara: Cam 6 (FOV 30, pitch 25), héroe ≈14% del alto. Dos escalas: KH=1.0 y KH=1.6 (celdas por tile).
Script: scratchpad `rpg16/aurheas.py`. Salidas: `conv/sheet_aurheas_entry.png`, `conv/sheet_aurheas_pond.png`.

## Resultado (evaluación a ojo, n=1 mapa, NO VERIFICADO contra un Aurheas HD real)
Lo que SÍ funciona:
- La estructura del MAPA 0 sobrevive: estanque, península, entrada única al sur y sendero se leen igual que en el mapa viejo.
- La niebla R-F5 oculta bien el borde del mundo y da sensación de profundidad en las vistas de orilla.
- KH=1.0 muestra el estanque completo en pantalla con árboles a los lados; es legible.

Lo que FALLA frente a las capturas HD de bosque (v37 #4–6):
1. Suelo plano y uniforme: sin manchas, flores, matas ni variación de tono. Las referencias tienen suelo con mucha variación.
2. Cero estrato medio: faltan arbustos, helechos, raíces. Solo hay "tronco + copa" y vacío entre ellos.
3. Borde de roca se lee como tablones marrones planos, no como roca con volumen ni contraste de nivel (R14 no se cumple).
4. Fondo: árboles con espaciado casi regular parecen palos con bola; en HD el fondo es masa densa que cierra el encuadre.
5. Sin luz: sin sombras de copa, rayos ni gradación; el render se ve "sin atmósfera".
6. Sin oclusores de primer plano (hojas/troncos cerca de cámara), que las refs usan para encuadrar.

## KH 1.0 vs 1.6
- KH=1.6: el estanque desborda el encuadre (≈10 tiles × 1.6 supera el ancho visible de 11–13 H) y el héroe parece estar en un lago. Peor.
- KH=1.0 es el mejor de los dos. Consistente con la hipótesis de v37: bosque K ≤ 1 (sin descomprimir), a diferencia de interiores (K 1.5–2.5). Sigue siendo hipótesis: falta par viejo/HD del mismo lugar.

## Comparación directa: península en estanque (captura DQ3 remake aportada por el usuario)
Lámina: `conv/sheet_peninsula_vs_dq3.png` (Aurheas KH=1.0 vs DQ3). No es el mismo lugar, pero es el mismo motivo (lengua de tierra entrando a un estanque, cámara desde atrás). Medidas a ojo sobre la captura (462×327, ±20–30%):
- Héroe ≈ 11% del alto de imagen (≈35 px).
- Península: ≈6 H de ancho en la base, se estrecha a ≈1.5–2 H en la punta; largo visible ≈3 H. Forma redondeada, abombada (cúpula): el centro es más alto que los bordes.
- Estanque: ocupa casi todo el ancho del encuadre (> 13 H); orilla lejana a ≈35% desde arriba, masa de árboles y follaje sobre ella.
- Orilla: pasto que cae suavemente al agua, SIN borde de roca ni tile; la orilla lejana es un talud de tierra bajo con labio claro (espuma/brillo).
- Agua: gradiente de azul turquesa (claro cerca de orilla, profundo al centro), reflejo especular del cielo, destellos, ondas; no hay patrón de tiles.

Diferencias contra mi conversión mecánica:
1. Forma: mi península es un rectángulo plano de 2 tiles (≈ ancho del héroe) vs una cúpula orgánica de 6→2 H. Regla R-F1 tal cual no produce volumen ni curva.
2. Escala: la península HD es ≈3× más ancha que la mía respecto del héroe. Para este motivo, K_forest ≤ 1 NO se sostiene; el espacio de la tierra transitable parece crecer. Hipótesis nueva (NO VERIFICADA, un solo ejemplo): el agua/terreno decorativo se descomprime poco, el terreno caminable se descomprime más (pasillo mínimo ≈ 4–6 H para el grupo).
3. Borde: pasto sobre el agua (soft shore) vs borde de roca marrón. La regla R-F1 "rim de roca" es incorrecta para estanques de bosque; debería ser orilla suave con labio de espuma/tierra.
4. Agua: necesita gradiente de profundidad + especular + destellos; el patrón de tiles con rayitas no se parece a nada.
5. Orilla lejana: talud bajo con labio claro + vegetación densa detrás, no un plano de rocas.
6. Cámara: la captura DQ3 tiene pitch mayor que Cam 6 (la orilla lejana queda ≈35% bajo el borde superior, sin horizonte) — consistente con v34 (pitch ~32–53° según FOV). Con Cam 6 los estanques se ven más comprimidos en profundidad.

## Implicaciones para el kit v0 / contrato
- El bosque necesita un kit propio de **estrato medio** y **variación de suelo** (decals/parches) como familias obligatorias, no opcionales.
- Borde de agua en bosque: **orilla suave** (pasto/tierra con labio claro), no roca. La roca queda para cuevas/cornisas.
- Terreno caminable con **perfil abombado** (domo suave) en vez de losas planas: nueva pieza de la familia "floor" (tolerancia de altura ≈ 0.3–0.5 H en el centro).
- Fondo del bosque: masa densa (cierre visual), no rejilla jitter; espaciado ≤ ~1.5 H y varias capas de tamaño.
- Render layer: agua con gradiente de profundidad + especular + destellos; luz/sombra de copa/niebla coloreada son parte del contrato del bosque.
- Ancho mínimo de pasillo/península para el grupo: ≈ 4–6 H (a confirmar con más capturas).

## Siguiente
Esperar confirmación del usuario antes de otro mapa. Propuesta: rehacer Aurheas con (a) orilla suave, (b) península abombada y ensanchada, (c) agua con gradiente/especular, (d) estrato medio + parches de suelo, y comparar con las refs. Luego Forest / Elven Village, cueva y edificio.
