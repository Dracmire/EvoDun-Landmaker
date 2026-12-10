<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v28.md | created_at: 2026-10-30T02:13:10.026791Z -->

# Design pass v28 — Registro de hallazgos + fórmula de expansión del usuario

## 1. Hallazgos registrados (marcados por el usuario como "oro puro": 1, 2, 3; 4 = teoría buena; 5 = ok)
1. **El factor de expansión depende del rol de la sala**: la sala de trono (hub ceremonial) se expande más que la torre (ruta). No hay constante global; K = f(rol).
2. **Expandir deja el espacio vacío**: lo que lo llena en el remake es (a) rediseño de niveles (tarima de 3 escalones, plataforma de alfombra con escalinata) y (b) la capa de altura (L5).
3. **L5 = elementos de altura, no props.** Pilares, banderas largas, estatuas en pedestal, candelabros en las esquinas de cada cambio de nivel; se colocan donde enmarcan (flancos del eje, contra el backdrop, esquinas de escalones, esquinas delanteras).
4. (teoría, buena) Lo que des-aplana es el **tamaño** de esos elementos: 3–6 alturas de héroe des-aplanan; ~1 altura de héroe (estatuillas, candelabros a escala de personaje) no.
5. (ok) Un cambio de nivel bajo casi no se lee sin borde contrastado: altura + contorno.
Contexto: ver v27 (mock de la sala del trono).

## 2. Fórmula propuesta por el usuario (hipótesis de trabajo)
- Expansión **plana** F (en el ejemplo de la sala del trono "x8", no "x5-6"; el 5–6 es lo que se mide ya proyectado).
- Después, un **pase isométrico/cámara** que modifica X y Z de forma desigual y da la proporción final visible.
- Los elementos des-aplanadores respetan un **límite de altura local estandarizado** (no escalan con F).
Pipeline implementado en `throne.py` (`scene(Kx, Kz, mode, HSTD)`): F aplicado a la planta, Kx/Kz independientes, altura de pilares fija (HSTD) y muros fijos, no acoplados a K.

## 3. Lectura de la fórmula contra las medidas
- Si "x8" es **área** (≈2.83 por eje), la proyección visible de X queda ≈2.2–2.5 por tile (medida v27) → pase de X ≈ ×0.8–0.9; en Z se espera F·sen(pitch): con pitch 30/40/45° ≈ 1.4/1.8/2.0 en pantalla.
- Si "x8" fuera lineal, 8 tiles de alfombra serían 64 anchos de héroe; medido ≈20. Descartado: "x8" es área (o usa otra unidad).
- Predicción comprobable: en planta (antes de la cámara), la profundidad real queda ≈1.25–1.3× más expandida que el ancho (Kz/Kx ≈ 1.25: 2.83 vs 2.26). Salió también de un cálculo burdo por pilares (Kz/Kx ≈ 1.3 con pitch 40°), pero esos pilares **no son contrapartes seguras** (el remake reubicó pilares y tarima respecto al original), así que NO es una confirmación.

## 4. Resultado del mock (hoja `sheet_throne_pipeline.png`)
VERIFICADO: la tubería corre y rinde tres configuraciones sobre la sala del trono con capa de altura: isotrópico K=2.2, pipeline (Kx=2.26, Kz=2.83), isotrópico K=2.83. A ojo las tres son prácticamente indistinguibles y todas se parecen al remake en proporción; **el mock no discrimina entre ellas** (la diferencia, ≤25% en Z, cae dentro del ruido de mi medición manual ±15%).
NO VERIFICADO: cuál es la correcta. Hace falta una medida de Z independiente del pitch.

## 5. Medida que falta (para separar pitch de Kz)
- El pitch del remake no está medido (35–45° por estimación visual v hd2d_reference_captures; las losas del piso a ojo darían ≈30°). Kz y pitch son indistinguibles con una sola vista.
- Opciones: (a) una captura con un círculo o cuadrado conocido en el suelo (medallón de alfombra completo, losas) para fijar el pitch; (b) dos capturas de la misma sala con la cámara en posiciones distintas; (c) que el usuario diga el pitch/FOV si lo conoce o lo ve en el juego.
- Limitación nueva: las capturas del remake mueven y añaden elementos (pilares, tarima), por lo que los pares no dan correspondencias punto a punto fiables; se confía más en medidas de arquitectura repetida (alfombra, losas).

## 6. Siguiente
- Aplicar a la torre con el mismo pipeline (F distinto por rol; K de torre ≈ 2.5–3 en área según el usuario → F≈1.6–1.7 lineal ×… a fijar) y L5.
- Conseguir la medida de pitch (5).
- Luego fase 3: contrato 2D-HD con F por rol, pase de cámara, HSTD y reglas L5.
