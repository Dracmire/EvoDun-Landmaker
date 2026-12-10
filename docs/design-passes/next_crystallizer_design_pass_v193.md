<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v193.md | created_at: 2026-11-10T05:59:12.805467Z -->

# Design pass v193 — revisión de #85 (`regress --sample`), corrección de mi regress de #84 y delta (2026-11-10, ~03:40)

Etiquetas: [U] usuario · [R] revisor (yo) · [Repo] código/docs en el repo · [CC] informe de CC.

## 1. Qué llegó
- [CC] entregó #85 «verify-sample: regress --sample 1/4[:K]» (borrador, rama `verify-sample`, un commit `4cc1308`, 3 archivos, +148 / −28: `tools/verify.sh`, `tools/test_verify_sample.js` nuevo, `CLAUDE.md`). Su informe: K = 0 real = PASS, 8 de 22 bloques, 138 imágenes, 0 diferencias, 467 s (4 núcleos; sobre el objetivo de 5 min, bajo el tope de 8); `test_verify_sample` 10 PASS (1 s); `test_verify_select` 22 PASS. Diferencias con mi lectura: 365 imágenes en la pasada completa (no 314), los 19 bloques muestreables suman 279; el ida y vuelta de g4 no depende de nada y el de g6 depende de `old_modes` (lo produce el centinela). K = 0 y K = 1 llevan 8 bloques, K = 2 y K = 3 solo 3 (regla `pos mod 4`); ofrece una regla de reparto más pareja.

## 2. Verificación independiente [R] (carril rápido, ≈ 8 min)
- Diff leído completo. La estructura es la que pedí: `REGRESS_BLOCKS` (22 bloques con grupo, posición, imágenes y etiqueta), `blk_sel`, `grp_any`, `regress_plan`; cada bloque va en un `if blk_sel`, el centinela (g6 0) corre siempre, los 3 `(b)` se saltan en muestra; sin `--sample` todas las condiciones dan «corre» y la cifra no cambia.
- `test_verify_sample.js`: 10 PASS (0,7 s) en un checkout git. El caso (e) FALLA en un árbol sin `.git` (`git archive`): NaN. Es de la prueba, no del PR (verify.sh sale con 2 y un mensaje claro en ese caso). Nit.
- `--list --sample 1/4:K` K = 0..3: 8 / 8 / 3 / 3 bloques, 138 / 99 / 30 / 30 imágenes; dependencias `old_rooms` y `old_floors` solo para K = 1, 2, 3 (en K = 0 el primer bloque del grupo corre y las produce); `1/4:4`, `1/3`, `1/4:a`, `1/2:0` y `node --sample` salen con 2.
- Corrida real que CC NO hizo, K = 3: `tools/verify.sh regress --sample 1/4:3`, 173 s, PASS, `SUBSET (regress --sample 1/4:3, 3 de 22 bloques, 30 de 365 imágenes)`, 30 imágenes, 0 diferencias; los dos renders de dependencia corrieron; el log lista los 19 omitidos y el resumen la lista de corridos y omitidos. Mi estimación era 160 s.
- NO reejecutado por mí: pasada completa con el script nuevo (la cierra la pasada de cierre).

## 3. Mi error y su corrección: mis dos regress eran parciales
- Al revisar el conteo de imágenes (CC: 365; yo, 314) encontré la causa en mi entorno: falta `tools/ui/.cache/maps/height.png` (lo genera `python3 tools/ui/gen_maps.py`; no está en git). Sin él, `regress.js` falla en `a.load('maps')` (ENOENT) tras 16 de sus 33 imágenes. Pasa igual en el árbol viejo y el nuevo, así que `compare.js` ve 16 contra 16, 0 diferencias, y la corrida da PASS: `| tail -1` esconde el error. Afecta a tres bloques (`stairW=0`, `stairW=3`, `(b) stairW=3`): 3 × 17 = 51 imágenes, y 314 + 51 = 365.
- Mi regress de v190 (árbol del bosque) y el de v192 (`ecc776c` contra `76f0df4`) comparaban 314 de 365. Ya corrí esos tres bloques con el caché generado (116 s): 33 imágenes por bloque, 0 diferencias. #84 queda cubierto con las 365 imágenes, 0 diferencias. Corrección escrita al final de v192.
- Es una falla de la herramienta, no solo mía: una pasada puede dar PASS con imágenes de menos. El delta pide una guarda.

## 4. Hallazgos de #85 y veredicto
1. CLAUDE.md: CC añadió 3 viñetas nuevas pero dejó las viejas, que ahora se contradicen: «regress NOT in the default lane … run it only if shared» (pide el regress completo), «Code shared with modes 1, 2 or 4: regress, plus the tests … `src/modes.js` adds `test_modes_ui.js` and `test_modes_leak_ui.js`» (pide la batería por PR) y «SHARED CODE … triggers `regress`». Una sesión nueva de CC puede seguir la vieja: justo el problema de las verificaciones gigantes. Mi GO decía «máx. 12 líneas cambiadas, no cambies nada más»: el hueco es de mi prompt, que no pedía reconciliar.
2. Falta la guarda contra el PASS parcial de §3 (y el 365 fijo asume el caché presente).
3. Reparto desigual de K: costes medidos / estimados ≈ 467 s (CC, K = 0), K = 1 sin medir (8 bloques, sin cámaras, ≈ 5 min), 173 s (K = 3, mío), K = 2 ≈ 170 s: media ≈ 4,5-5 min. Lo dejo como está: dentro del objetivo en promedio y la regla es simple y probada. Un reparto por coste sería otro PR.
- Veredicto: el PR funciona y cumple lo pedido; mergear después de un commit delta de ≤ 5 min con los puntos 1 y 2 (`claude/verify_sample_delta_go.md`). Los puntos 1 y 2 son los únicos bloqueantes.

## 5. Pendientes
- [U]: pegar el delta a CC y, con su aviso, mergear #85; decidir la toma 3 (cueva); aprobar o editar el cambio de Ancla de v189 al pedir «commit»; las 7 sugerencias de Ancla; «guardar» (A013-A032 sin pasar al Estado vigente); repo público → privado (T02); tercera imagen de la toma 1.
- Después de mergear #85: la pasada de cierre completa (la corro yo) usará el regress completo con la guarda.
- Siguen: Pages #82 fallido; M5; M6 reducido; M2d; sincronía de docs.

► A032 · R1.1 · #85 (`regress --sample`) revisado: funciona (K = 3 real: 173 s, PASS, 30 imágenes, 0 diferencias; 10 PASS de su test), pide un delta (CLAUDE.md con reglas viejas y nuevas contradictorias + guarda contra PASS parcial); mi regress de #84 comparaba 314 de 365 por un caché de mapas ausente: las 51 restantes corridas aparte, 0 diferencias.
