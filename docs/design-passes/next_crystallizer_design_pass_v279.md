<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v279.md | created_at: 2026-11-14T02:19:24.429422Z -->

# Design pass v279 — «procede»: cámara congelada y prompt del 4e (reparar datos) (2026-11-13, 23:14)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Repo] código en el repo (solo lectura).

## 1. Qué llegó (23:14)
[U]: «no puedo juzgar esos [0143 y 0214] porque no llegaron; eran 7 y juzgué 7, procede». Es decir: sin veredicto de cámara en 0143 y 0214; el resto, juzgado (v278 §1); orden de escribir el 4e. (NO VERIFICADO por [R]: cuántas hojas llegaron a [U]; [R] extrajo las 8 hojas y 8 cifras del zip del 4d-2 y ya no conserva los archivos, así que no se puede recontar.)

## 2. Decisiones de [R] (propuestas que [U] acepta con «procede»)
- Cámara del 4e = la de las hojas que [U] juzgó (4d-2: `heroFrac`, `heroScreen`, `heroAt`, `tilesPerH` 1,5, lienzo 1220 × 686, yaw 0): S1 (1,25; 1,0) en 0149 y 0202; S2 (1,25; 1,3) en 0156, 0204 y 0206; provisionales, sin juicio de cámara de [U]: 0137 (S1, misma sala F que 0202; «toma fallida»), 0143 y 0214 (S2).
- **Corrección de A160 (error de [R]):** propuse un paso más de zoom en 0143 (≈ 0,081) y 0204 (≈ 0,084) con «tolerancia relativa». Esa tolerancia no es resoluble: la propia medida de la toma tiene ±4 px = ±1,0–1,3 puntos, o sea ±12 % en 0143 (34 px) y ±11 % en 0204 (37,5 px). Exceso del render: 0143 +7 % (dentro del ruido), 0204 +14 % (apenas fuera), 0202 +22 % (fuera, pero el mínimo del visor lo impide). Además, cambiar el zoom invalida el veredicto de [U], dado sobre ese zoom. El 4e NO aplica ningún paso más de zoom.
- Único cambio de cámara: el `heroAt` de 0206 pasa a la plaza J (el 4c la puso en H; [U] confirmó que es la plaza).
- 149: pasa de «C se queda» (v272 §6) a overhaul; sala C se rehace desde 0149, 0153 y el mapa 4F.

## 3. Prompt del 4e (`claude/stage_m6_paso4e_go.md`; no se pegó aún)
Solo datos, cámara congelada. E0 declarar y reproducir el «antes» (hash del 4d-2); E1 salas y tomas (F = 0137 + 0202, I = 0204, A = 0143 + 0145, B = 0156 + 0158, C = 0149 + 0153, J = 0206 + 0214, H sin tomas); E2 reparaciones en el orden de v272 §6 con un pase por sala y la lista de defectos de [U] (F: baranda continua, 2 escaleras laterales, espacio para la escalera del fondo, 2 salidas laterales, lados de los puntos de 0137; I: pasillo estrecho con pilares alineados y juntos, q = 1,45 del 4d-2; A: rehacer; B: ≥ 6 pilares, 2 barandas en Z y 1 en X, croquis; J: parapeto y terraza de 0206, pasillo tras el muro de 0214; C: overhaul); E3 medidas en el render (héroe idéntico, recuento de pilares y masas, separación entre pilares y q con diagnóstico [0,8; 1,2], estado de cada punto); E4 peldaños y alturas aparentes, solo reporta; criterios (1)–(7); hojas `p4e_<id>.png` de 3 paneles, `p4e_room_<R>.png`, `p4e_medidas.png`, sin subir al repo (fotogramas del remake).
Umbrales verificados antes de escribir: q de 0204 1,45 y los demás 0,82–1,12 (v277); peldaños 0,355 H × 1,25 ≈ 0,44 H; `heroFrac` por escena igual al 4d-2.

## 4. Pendiente
- [U]: pegar el 4e en [CC] y enviar el `p4e.zip`; decir si 0143, 0214 y 0137 quedan con la cámara provisional.
- Después: juzgar las hojas del 4e; luego la regla de plano contra el terreno de referencia (v271) y la prueba ciega del Ancla en el piso 3. «guardar»: el documento de estado sigue en A108 / T19 (A109–A167 y T20–T24 solo en las notas).

► A166 · R1.3 · cámara del 4e = la de las hojas juzgadas por [U] (4d-2): S1 en 0149 y 0202, S2 en 0156, 0204 y 0206, provisionales 0137 (S1), 0143 y 0214 (S2); corrección de A160: el paso extra de zoom no se aplica, porque la incertidumbre de la propia medida de la toma (±1,0–1,3 puntos ≈ ±11–12 % en 0143 y 0204) iguala o supera el exceso del render (0143 +7 %, 0204 +14 %) y cambiarlo invalidaría el veredicto de [U]; único cambio de cámara: `heroAt` de 0206 a la plaza J
► A167 · R1.3 · prompt del 4e escrito (no pegado): solo datos, un pase de reparación por sala (F, I, A, B, J, C overhaul) con la lista de defectos de [U] como checklist, cámara congelada; mide en el render héroe idéntico al 4d-2, pilares y masas toma/render, separación entre pilares con q ∈ [0,8; 1,2] como diagnóstico y estado de cada punto (dibujado / aproximado / no dibujado); peldaños y altura aparente de pilares solo reportados
