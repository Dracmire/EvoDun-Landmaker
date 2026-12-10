<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v27.md | created_at: 2026-10-30T00:53:17.517242Z -->

# Design pass v27 — Factor de expansión por tipo de sala + capa de altura (L5)

Entrada del usuario (29-oct): sala del trono ≈ 1→5–6, torre ≈ 2.5–3 (definición: 1→2 = 1 tile pasa a 2×2). Los pilares de la sala del rey no son props: nacen del 2D-HD y recuerdan al jugador la altura ("des-aplanan"). Especulación del usuario (sin probar): el piso del remake está cuadriculado en los bordes, quizá para calzar con los módulos repetidos del original.

## Mock (throne.py) — sala del trono de Aliahan, MAPA 0 a mano desde la captura SFC (18×12 tiles, tile ≈22.5 px)
Hojas `sheet_throne_K2.2.png`, `sheet_throne_K3.0.png`: ORIGINAL | A literal K=1 | B expandido sin capa de altura | C expandido + capa de altura | REMAKE. Encuadre: desde el muro del fondo hasta delante del héroe, como la captura del remake.

## Medición (a ojo en píxeles, ±15%)
- Sala del trono, a la profundidad del héroe: alfombra 8 tiles ≈ 9 anchos de héroe (original) vs ≈20 anchos (remake). Pilares: 13 tiles ≈15 anchos vs ≈28. → **lineal ≈2.2 (área ≈5)**. Por altura del héroe da menos (≈1.5–1.7), porque el sprite chibi de 1 tile no tiene las proporciones del remake: **la unidad de medida cambia el número**.
- Visual: B con K=2.2 tiene una proporción héroe/sala muy parecida al remake; K=3 ya se ve más grande que el remake.
- Torre (v26): pasillo de pilares 3 tiles ≈ 8 anchos de héroe en el remake → lineal ≈1.9 (área ≈3.5). NO VERIFICADO (los muñones del primer plano inflan la medida).
- Lectura: si los "5–6" y "2.5–3" del usuario son de área, coinciden con mis lineales ≈2.2–2.4 y ≈1.6–1.9. Si son lineales, mis medidas quedan abajo. Pendiente de confirmar.

## Conclusiones
1. **El factor depende del rol de la sala**: el hub/ceremonial (trono) se expande más que la ruta (torre). La descompresión no es una constante global: K = f(rol).
2. La expansión vacía el espacio; lo que lo llena en el remake es (a) **re-diseño de niveles** (tarima de 3 escalones, plataforma de alfombra con escalinata frontal) y (b) la **capa de altura L5**.
3. **L5 = elementos de altura, no props.** Pilares (≈6 alturas de héroe), banderas largas (≈3), estatuas sobre pedestal, candelabros en cada esquina de cambio de nivel. Se colocan donde enmarcan: flanqueando el eje, contra el backdrop, en las esquinas de los escalones y en las esquinas delanteras (primer plano).
4. VERIFICADO en el mock: lo que des-aplana es el **tamaño**. Los pilares escalados (B) dan más lectura de altura que estatuas/candelabros a escala de héroe (C). Elementos de ~1 altura de héroe no des-aplanan; elementos de 3–6 sí.
5. VERIFICADO en el mock: escalones de 0.3 con pitch 40 casi no se leen sin **borde contrastado** (el remake usa marco de piedra gris y borde dorado). Cambio de nivel = altura + contorno.
6. NO PROBADO: la cuadrícula de bordes del piso como módulo que calza con el tile original.

## Reglas candidatas (para el contrato 2D-HD)
- R12 K por rol: ruta ≈1.6–2, sala/hub ≈2.2–2.5 lineal (a medir en más pares).
- R13 L5 capa de altura: pilares/banderas/estatuas de 3–6 alturas de héroe, ritmo ~6–8 anchos de héroe sobre perímetro y eje; candelabros en esquinas de nivel.
- R14 Cambio de nivel siempre con borde contrastado.

## Siguiente
- Confirmar si los factores del usuario son lineales o de área.
- Aplicar R12–R14 a la torre (K≈1.9 + plataformas laterales H1) y comparar.
