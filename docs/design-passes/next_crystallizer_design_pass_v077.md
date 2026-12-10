<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v77.md | created_at: 2026-10-31T07:56:00.733707Z -->

# v77 (31-oct-2026) — Landmark con dos lecturas: escala de mundo vs escala de héroe

Mock `lm_mock.py` (rig con `hero_frac`, respaldo `rig_v2.py`): torre de volumen 4 H + bandera, claro de visual (38 árboles/copas quitados del pasillo), detalle de base (antorchas, cartel) solo a ≤ 6 H. Héroe a 14 / 9 / 3 H de la torre. Láminas: `sheet_landmark.png` (héroe pegado fijo 14 %, mundo alejado) y `sheet_landmark_cons.png` (héroe a la misma escala del mundo).

Hallazgos [R, calculados con `make_cam`, margen superior 8 % del cuadro]:
1. Para ver la torre de 4 H completa hay que bajar la escala del mundo a 5 % (14 H), 6 % (9 H), 8 % (3 H). Con el héroe pegado a 14 % queda gigante junto a la torre (mal); con el héroe a la escala del mundo queda minúsculo (5–6 %, bajo el mínimo medido en DQ3: 8 %).
2. Altura máxima visible completa (en H) según escala y distancia del héroe: 14 %: 0.4 / 1.5 / 2.8 (a 14 / 9 / 3 H); 10 %: 1.6 / 2.7 / 4.0; 8 %: 2.6 / 3.7 / 5.0.
3. Lectura cercana de fragmento sí sale sola: a 3 H la cima ya queda fuera del cuadro y solo se ve la base con antorchas y cartel; el detalle de base entra por distancia.
4. Conclusión: un landmark de 4 H visto completo de lejos no cabe en el rango de escalas medido (8–17 %). Opciones: landmark ≤ ~2.6 H con héroe al 8 % de lejos; o landmark alto que de lejos se lee por su silueta cortada (la cima sale del cuadro, como en DQ3 con los pilares); o encuadre más bajo (pitch) en tomas de landmark. Pendiente del usuario.
