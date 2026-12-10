<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v199.md | created_at: 2026-11-10T07:57:10.822309Z -->

# Design pass v199 — PR #86 (cuarentena D1) revisado y verificado por [R] (2026-11-10, ~05:10)

Etiquetas: [U] usuario · [R] revisor (yo) · [Repo] código/docs en el repo · [CC] informe de CC.

## 1. Qué llegó
- [U] pegó a CC el pedido `claude/stage_m3_quarantine_d1_go.md` (v198). [CC] informa: PR #86 en borrador, rama `stage-quarantine-d1`, cabeza `7ec8106`, base `39645fc` (main con #85), 5 archivos, +21 / −5, mergeable limpio. No fusionó ni empezó otra toma.

## 2. Diff leído por [R] (`gh api`, REST)
| Archivo | Cambio | Juicio |
|---|---|---|
| `src/modes.js` | Etiqueta de `golden_throne` → «DEGENERATION D1 · Throne room (billboards) — do not imitate»; el comentario «GOLDEN SHOT 2…» se sustituye por un bloque (qué es, por qué no vale, reglas 9 y 10) | conforme al pedido |
| `docs/crystallizers/03-stage/README.md` | Recuadro «DEGENERATION D1 — do not imitate» al inicio de «M4c-2 as built»; el texto previo queda | conforme |
| `CLAUDE.md` | Viñeta «COMPOSITION RULES (mode 3…)»: (a) billboards ≤ 30 % (cintas no cuentan), (b) suelo, muros, pilares y masas de primer plano son geometría, (c) un ejemplo dorado declara mapa y reglas encendidas | conforme; ver §4 |
| `docs/modes.md`, `dist/viewer.html` | regenerados: solo la etiqueta (y el comentario en dist) | conforme |

## 3. Verificación independiente de [R] (árbol de #86 contra la base `39645fc`)
- `src/modes.js`: quitado el comentario (viejo y nuevo) y normalizada la etiqueta, las 293 líneas son idénticas: datos, id, orden y cámaras intactos.
- `dist/viewer.html`: el diff contra la base es un solo bloque (la etiqueta y el comentario). `python3 tools/build.py` sobre el árbol de #86 no deja cambios: dist, `docs/modes.md` y `docs/controls.md` en sincronía.
- `tools/ui/m2_hashes.js` (21 estados, base y #86 corridos por mí en paralelo): idénticos, 0 errores de página. Esos estados no incluyen `golden_throne` (como dijo CC).
- `tools/ui/m4c_golden.js --shot throne` (49 s, 0 errores de página): el PNG commiteado conserva sha1 `cd24710035e6de` y el árbol queda limpio. `tools/ui/test_golden_throne_ui.js` (18 s): 10 pasan, 0 fallan. `node tools/test_modes.js` y `node tools/test_controls.js`: OK.
- NO corrí: `regress`, la batería de UI ni `test_modes_ui` (el diff no toca código de los modos 1, 2 o 4).
- Coincide con el informe de CC (21 estados, 10 pruebas, PNG idéntico).

## 4. Observaciones [R]
1. Referencia colgante (menor): el comentario de `modes.js` y el recuadro del README dicen «RULE 9» y «RULE 10»; esa numeración es del documento de estado y el repo la llama (a), (b), (c).
2. La regla se contradice con un ejemplo aceptado: la regla (a) de CLAUDE.md la incumple `golden_door` (64,8 %; [U] la dejó «tal cual»). Sin una línea de excepción, la regla y el repo se contradicen y un CC futuro puede querer rehacer la toma 1 o negarse a tocarla. Recomendado: (d) excepción y deuda (pasillo derecho como terreno).
3. La regla no se mide en el repo: mi `probe_cover.js` no está en él (◇ T08, ya registrada).
4. Cambia `CLAUDE.md`: lo aprueba [U] al mergear.

## 5. Veredicto
- #86 puede mergearse tal cual (marcar «Ready for review»). Las observaciones 1 y 2 caben en un delta de texto de ≤ 5 min (`claude/stage_m3_quarantine_d1_delta_go.md`), propuesto y NO pegado; [U] elige: delta antes del merge, o merge y delta después, o ninguno.

## 6. Documentos
- Documento de estado: fila «Estado» de la tabla D1 actualizada (PR #86). Nada más tocado (Ancla, Estado vigente y Registro: sin tocar; A013–A038 sin guardar).
- BRÚJULA y MVP: fila / nota v199.

## 7. Pendientes de [U] (nada ejecutado)
- Mergear #86 (o el delta antes); aprobar el plan del trono (MAPA 0 de v88 + volúmenes + suelo pintado + tabla de movimiento); corregir las lecturas del clip; 7 sugerencias del Ancla y el cambio de Ancla propuesto; «guardar» (A013–A038); toma 3 (cueva) en espera; T02; Pages #82; M5; M6; M2d; pasada de cierre completa (la corro yo).

► A038 · R1.2 · #86 (cuarentena D1) verificado por mí: datos de `golden_throne` idénticos, dist reproducible con `build.py`, 21 hashes idénticos, PNG sha1 `cd24710035e6de`, 10 pruebas del trono; mergeable, con dos retoques de texto recomendados (numeración «RULE 9/10» colgante y la excepción de `golden_door` ≈ 65 % en la regla del 30 %).
