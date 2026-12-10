<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v33.md | created_at: 2026-10-30T04:45:33.545357Z -->

# Design pass v33 — tutorial HD-2D (transcript) + primeras capturas de referentes (30-oct 01:42)

Fuentes: (a) transcript de un video-tutorial de terceros sobre HD-2D en Unreal, que resume entrevistas de Acquire/Square Enix sobre Octopath (fuente secundaria, el autor vende un curso; nada aquí está verificado por nosotros); (b) 11 capturas arrastradas por el usuario.

## 1. Del transcript

| # | Afirmación (según el tutorial) | Estado | Efecto en el contrato |
|---|---|---|---|
| T1 | Cámara: inclinar hacia abajo y bajar el FOV. Autor: FOV 35–45, "20° hacia abajo" (convención UE sin aclarar) | NO VERIFICADO; el 20° contradice nuestra medición por punto de fuga | Candidato A: FOV 40 / pitch ~40 (por VP: fov40→40°). Candidato B: FOV 55 / pitch 50 (fuente del usuario, desconocida). Decidir con render comparativo, no resuelto |
| T2 | Edificios a escala reducida (influencia FF6). Al cruzar la puerta, un trigger encoge al personaje a la mitad Y reduce a la mitad la distancia de cámara: mismo tamaño aparente, doble espacio interior | NO VERIFICADO en DQ3; coherente con K interior medido 1.5–2.2 | Contrato con DOS regímenes de escala: exterior (edificios comprimidos) e interior (×2 lineal por hero 0.5 + cámara 0.5). La puerta es el punto de cambio de régimen. Cierra parte de B1 (escala de personaje) y B7 (umbral) del v32 |
| T3 | Se enmascaran objetos de primer plano que tapan al personaje (material según posición de cámara) | NO VERIFICADO | R3 (borde sur bajo) se puede lograr por altura baja O por máscara/dither. Elegir por rol de sala |
| T4 | Props 2.5D: sprites ligeramente curvados mezclados con 3D, dan coherencia | NO VERIFICADO | Billboards con leve curvatura como opción de props |
| T5 | Modelos high poly con textura pixelada + filtrado bi/trilineal; low-poly estilo PS1 dio iluminación inconsistente. Producción: bloques modulares + landscape + splines (ríos) | NO VERIFICADO | Respalda "MAPA 0 → módulos": su flujo ya es de bloques |
| T6 | Sprite de Cyrus 34×18 px; paleta ~6 colores con rampas de 3–6 tonos; 4 direcciones | NO VERIFICADO | Dato para escala de sprite del héroe |
| T7 | Sprites lit, direccional diagonal frontal con sombra diagonal; spotlight con rotación absoluta en cuevas; bloom ~1.6; viñeta ~0.2; gamma fuerte en dungeons; DoF tilt-shift; ambient cubemap en vez de skylight | NO VERIFICADO | Capa de render, separada de la geometría. Va en una sección aparte del contrato |

## 2. Capturas (orden de llegada)

| # | Contenido | Uso |
|---|---|---|
| 1 | DQ XI 2D vs 3D, aldea con posada. 3D es primer plano de diálogo | Sin correspondencia espacial |
| 2 | DQ XI 2D, río con puente y barriles (7:25 del video) | MAPA 0 candidato (exterior orgánico). Sin par 3D |
| 3 | DQ XI 3D, primer plano de NPC | Descartable |
| 4–5 | DQ XI par 2D/3D, claro con árbol. 3D son cámaras de cinemática | Sin correspondencia espacial |
| 6 | DQ XI par, sendero de Cobblestone Tor. 3D con cámara libre | Correspondencia débil |
| 7 | DQ XI par, nicho con estela y escalera, antorchas | UTIL: única correspondencia clara. Ver §3 |
| 8–11 | HD-2D estilo Square Enix. Los diálogos (Roland, Gustadolph, Svarog, Hyzantian) apuntan a Triangle Strategy, un SRPG | Destino de referencia, ver §4 |

No llegó ninguna captura de Wandering Sword ni de Secret of Mana.

## 3. Captura 7: qué sobrevive al pasar de 2D a 3D (DQ XI)
- Se conserva la topología: bolsillo de pasto cerrado por acantilado, dos escaleras (2 cambios de nivel), estela al fondo en el eje de la ruta.
- Se agrega en 3D: antorchas flanqueando la escalera, vegetación, fondo de roca. En el 2D no hay antorchas.
- Coherente con R4 (escalones), R13 (elementos de altura flanqueando el eje) y R14 (cambio de nivel con borde contrastado).
- Limitación: DQ XI 3D usa cámara libre. Sirve para traducción de layout, no para el contrato de cámara fija.

## 4. Capturas 8–11 (destino HD-2D). Observaciones a ojo, n=4, sin medir en pixeles
- Elementos altos flanqueando el eje o el umbral en los 4 cuadros: postes de estandarte (8), pilastras de piedra (9), pilares con antorcha en el portón de reja (10), columnas del portón (11). Confirma L5 en otro juego distinto a DQ3.
- Camino con borde contrastado de piedra sobre tierra (11): R14.
- Suelo irregular/esculpido (dunas en 8, adoquín con parches de tierra en 8 y 11), no grilla visible.
- Héroe ≈ 10–15% de la altura del cuadro (a ojo).
- DoF fuerte en el fondo, bruma en el horizonte (8), viñeta oscura en interiores (9, 10).
- Captura 9: interior visto con yaw ~45° (esquina de dos muros al fondo, alfombra en rombo). Es un parámetro de cámara que nuestro motor no modela: yaw 0 (DQ3) vs diagonal (Triangle Strategy). Pregunta abierta: cuál usa EvoDun.
- Postes de estandarte en 8 ≈ 4–5 alturas de héroe (muy a ojo), dentro del rango HSTD 3–4 usado hasta ahora.

## 5. Pendiente
- Medir en pixeles 8–11 (altura héroe/cuadro, altura de elementos L5/héroe, pitch por punto de fuga si hay alfombra o losetas).
- Render comparativo FOV40/pitch40 vs FOV55/pitch50 en la sala del trono.
- Definir si el contrato incluye yaw.
- Siguen faltando pares con correspondencia espacial real (Secret of Mana SNES/remake; DQ XI en modo 2D vs 3D con cámara fija si existe).
