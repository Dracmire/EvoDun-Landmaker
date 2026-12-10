<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v244.md | created_at: 2026-11-12T03:37:00.574781Z -->

# Design pass v244 — La escena es azul + verde; el rojo es overlay (2026-11-12, 00:55)

Etiquetas: [U] usuario · [R] revisor (yo) · [Repo] código o docs en el repo · [CC] informe de CC.

## 1. Qué dijo [U] (00:34) [U]
- Confirma la lectura de 1:49 (v243): «correcto, tu análisis es correcto».
- Todo lo rojo (primer plano agresivo) NO tiene sustancia: es solo un billboard / overlay. Con un emulador se podría desactivar y debería verse un espacio continuo, el marcado en verde. Como está en primer plano, el jugador no lo atraviesa.
- Regla de lectura: la escena se compone de AZUL (fondo) + VERDE (espacio continuo: suelo y tránsito); el resto es solo un overlay.

## 2. Consecuencias (lectura de [R], a confirmar; no verificadas en el código)
1. El generador debe resolver primero el VERDE: el espacio continuo y el tránsito. Es justo lo que [U] dice que CC no determina bien.
2. El ROJO se coloca después, como overlay de composición: no es geometría ni obstáculo del `path`. Las medidas del camino (línea de visión, anchos) se hacen con el rojo apagado; el rojo se evalúa aparte (cuánto tapa, dónde).
3. `planes` FRONT (que baja el lado cercano) y el primer plano de Najimi ya no chocan: el lado cercano en 3D queda bajo y el primer plano es overlay aparte. Por verificar al reescribir el 3b.
4. Pregunta abierta a [U]: la alarma D1 (billboards ≤ 30 %) ¿se mide sin contar la capa roja? Recomendación [R]: sí, la alarma sigue valiendo para azul y verde (suelo, muros y pilares con sustancia siguen siendo geometría 3D).

## 3. Lecturas de capas mostradas a [U] (`lecturas_capas_4tomas.png`) [R]
Misma técnica que 1:49, a ojo, sin medir. Tomas: 0153 (galería en X), 0156 (pasillo en Z), 0143 (sala del hexagrama con ventana), 0202 (dos pilares enormes).
- 0153: igual que 1:49 (fondo lejano; viga, arco y dos pilares en rojo; suelo verde, tránsito en X).
- 0156: rojo = pares de pilares y parapetos laterales; azul = muro del fondo y ventana; verde = pasillo central y el cruce del frente (de lado a lado).
- 0143: rojo = pedestal, parapeto y muro bajo cercanos; azul = muros y ventana; verde = suelo; DUDA (amarillo): la escalera de la derecha.
- 0202: rojo = dos pilares enormes y dos bloques escalonados cercanos; verde = terraza y suelo bajo; DUDA (amarillo): el muro de contención y la escalera que baja, ¿relieve con sustancia u overlay?

## 4. Pendiente
- [U] corrige estas cuatro lecturas y responde la pregunta de D1.
- Después: v245 con el 3b reescrito (primero el verde; el rojo como overlay aparte; sentido de la cámara por flujo). No se escribe antes.

► A089 · R1.3 · [U]: la escena de Najimi se compone solo de azul (fondo) y verde (espacio continuo de suelo y tránsito); todo lo rojo (primer plano agresivo) es un overlay sin sustancia que el jugador no atraviesa, y apagándolo debe verse un espacio continuo
