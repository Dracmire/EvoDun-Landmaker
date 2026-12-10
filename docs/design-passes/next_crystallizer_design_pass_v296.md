<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v296.md | created_at: 2026-11-15T03:39:44.951832Z -->

# Design pass v296 — veredictos de [U] sobre el 4h y su pregunta de rumbo: ¿este ejercicio nos acerca al Ancla? (2026-11-15, tras el mensaje de las 00:37)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Repo] código en el repo (solo lectura).

## 1. Veredictos de [U] sobre las hojas del 4h (composición)
- **0143:** se ignora («es lo mismo que antes»); queda parado, dato A sin cambio.
- **0137: AOK, 10/10** en composición. Detalles: la escalera es muy grande; no respeta el tamaño de las bandas y el guardrail deja ver menos fondo que el remake. El pequeño doblez entre la escalera y el guardrail está bien.
- **0156: 9,5/10** (mejora sustancial: la cruz completa y el fondo). Falta el guardrail a la derecha del pilar derecho en B2 y la pared perpendicular tras ese guardrail (en la toma lleva una antorcha). Laxo = AOK.
- **0202: AOK, 10/10.** Detalle: los pilares son desiguales y no cumplen la altura.
- **0206: ≈ 8,5** (bajó ≈ 0,5 respecto al 4g). Bajar el piso un peldaño MÁS (alineado con el remake); subir las paredes tapó el piso de atrás (mal; la medida de [R] en v295 de que la cima de la pared sube queda confirmada por [U]); los pilares no se distinguen de la pared: deben ser más altos que la pared, un paso más cerca de la cámara en Z y del mismo tamaño ambos.
- **0214: 8,5–9** («igual o menor en 0,5» que el 4g): mismo error que 0206. Restaurar la pared a la altura anterior; reducir a la mitad la altura del piso sobre la escalera; los pilares van DELANTE de la pared, de la misma altura, más altos que la pared y tocando el límite del encuadre; avanzarlos hacia la cámara para que la pared los atraviese en pantalla.
- 0149 y 0204 no se recalificaron (dato y render sin cambio: 10 y 10 del 4g).

## 2. Medias (calculadas por [R] con las notas de [U])
- Mismas 6 escenas (0137, 0149, 0156, 0204, 0206, 0214): 4g 55 ÷ 6 = 9,17; 4h 56,5–57 ÷ 6 = 9,42–9,50 (según 0214 = 8,5 o 9): sube ≈ 0,25–0,33.
- Referencia: 4f → 4g subió ≈ 2,1 (7 escenas con 0143). El rendimiento de las pasadas de corrección se estrecha: 5 de 8 escenas (0137, 0149, 0156, 0202, 0204) están en ≥ 9,5.

## 3. Pregunta de [U]
«Este ejercicio de corrección constante, ¿nos aporta a nuestra meta? Solo siento que perfeccionamos estas imágenes; ¿gana algo el sistema? ¿Estamos cumpliendo el 2D-HD? ¿Estamos más cerca?»

### Respuesta de [R], con lo escrito en la Brújula y el MVP
- **Dónde estamos en el plan.** A-OK completo = Capacidad ✓ + M6 (relieve automático desde el trazado, sobre un mapa viejo sin anotar) + M4 (toma emparejada con el gate) + M5. La Capacidad (la «toma dorada», una escena reproducida en composición con cubos y datos a mano) se dio por buena con la sala del trono (A-OK parcial del 11 nov). M6 sigue abierto y es la mitad del Norte.
- **Qué fue cada serie.** Paso 3 (a–g, 11–12 nov): reglas sobre el mapa viejo ciego de Najimi, piso 2 (hack DQ3 Remix, `old/najimi_tower_floor2.png`); no se reconoció ninguna escena (3a) y [U] rechazó las hojas del 3g (v256); el protocolo ciego se contaminó. v258: el piso 2 pasa a ser el piso de DESARROLLO y la prueba ciega queda para otro piso (el 3; sin hacer). v265 («detente y reflexiona»): sin un juez que ponga el render junto al remake, el análisis era casi inútil; se pasa al terreno dado desde el remake (4a–4h). Es decir: los 4x son desarrollo con el terreno DADO, no el Ancla.
- **Qué gana el sistema (real).** (1) El techo del visor queda medido: con el terreno correcto el modo 3 da 9,5–10 en 5 de 8 interiores; el cuello de botella NO es el renderizado. (2) Herramientas reusables para M4: Cam 5 cenital real con superposición del mapa (comprobación objetiva), lectura de héroe, ventanas, `tilesPerH` / `vScale` / `exag` calibrados, hotspot y bandas. (3) Candidatas a regla: hotspot sobre el eje de flujo, bordes como muro / parapeto sólido (la sala siguiente se omite), no subir suelos sino dejar que la perspectiva muestre el fondo, alturas relativas de pilares y pared.
- **Qué NO gana (real).** Cada corrección mejora un archivo de datos hecho a mano, no una regla que genere el terreno desde el mapa viejo. Ninguna de las correcciones de 4c–4h está implementada como regla ni probada en una escena que no se afinó. Con 8 escenas afinadas repetidamente, la nota mide el ajuste de esos datos, no la generalización. Para el Ancla («un mapa viejo se convierte por reglas…») estas pasadas no acercan nada directamente; acercan a saber qué reglas faltan.
- **Falta de criterio de salida.** [R] no puso un criterio de salida al piso de desarrollo; debió fijarlo en v258. Propuesta: ≥ 5 de 8 en ≥ 9,5 → cumplido hoy.

### Propuesta de [R] (sin decidir; sin prompt escrito)
1. Cortar el pulido escena a escena y guardar las listas de §1 como pendientes con nombre (no se pierden).
2. «Diff de reglas» (no es otro pulido): comparar, por sala, el terreno que producen hoy las reglas sobre el mapa viejo con el terreno de la mano del 4h (en tiles; objetivo, sin opinión de [U]) y ordenar las reglas que faltan por cuántas escenas arreglan. NO VERIFICADO: que las reglas del Paso 3 se puedan correr hoy sobre la base `e882c5c` (hay que confirmarlo con CC).
3. Después, la prueba ciega en el piso 3 (criterios congelados antes).

## 4. Errores de [R]
- Seguí proponiendo pasadas de corrección escena a escena (4c → 4h) sin criterio de salida ni vínculo explícito con M6; el rendimiento ya se estrechaba desde el 4g.
- (v295) A215, la causa de 0206 / 0214; y el prompt 4h sin separar ejes en la escala de 0143.

## 5. Pendiente
- [U]: decidir si se corta el pulido y se pasa al diff de reglas (recomendación de [R]: sí); los PR #91 y #92 siguen abiertos hasta que [R] avise.
- «guardar»: Registro guardado hasta A188; A189–A226 y T27 pendientes.

► A225 · R1.3 · [U] juzga el 4h: 0137 10, 0202 10, 0156 9,5, 0206 ≈ 8,5, 0214 8,5–9, 0143 ignorada; las mismas 6 escenas suben ≈ 0,25–0,33 desde el 4g (calculado); [U] confirma que subir las paredes en 0206 / 0214 estuvo mal; listas de arreglos guardadas en esta nota
► A226 · R1.3 · [U] pregunta si el ejercicio nos acerca al Ancla; [R]: los 4x son desarrollo con terreno dado (piso 2), no la prueba del Ancla; ganancia real = techo del visor medido (5 de 8 en ≥ 9,5) y herramientas para M4; el cuello de botella es M6 (reglas que generen el terreno), que estas pasadas no tocan; propuesta: cortar el pulido y hacer el diff de reglas, luego la prueba ciega del piso 3
