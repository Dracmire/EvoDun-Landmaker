<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v192.md | created_at: 2026-11-10T05:34:52.174596Z -->

# Design pass v192 — #84 mergeado; regress post-merge; mecánica de verificación ligera (`--sample`) (2026-11-10, ~02:30)

Etiquetas: [U] usuario · [R] revisor (yo) · [Repo] código/docs en el repo · [CC] informe de CC.

## 1. Qué pasó
- [U] mergeó #84 (la toma 2, la sala del trono) a las 02:17 (05:17:26Z): `main` = `ecc776c` (merge de `fdb9246`). El árbol del merge es el de la cabeza del PR (mismos 11 archivos, +187 / −19).
- [U] 02:18: «ok, correlo tú. En vez de cortarlo el 100 % de las veces, haz una mecánica de verificación ligera, no sé 1 de cada 4 píxeles, haha; ¿cómo se procede?».

## 2. Regress post-merge [R] (una sola vez, completo, corrido por mí)
- Montaje: repo de trabajo de dos commits fuera del repo real (el real es superficial y no se puede empujar a un remoto de prueba): `origin/main` = árbol de `76f0df4` (antes de #84), `HEAD` = árbol de `ecc776c`; `tools/verify.sh regress` comparó ambos en un worktree temporal. Resultado: PASS, 314 imágenes comparadas, 0 diferencias inesperadas y 0 esperadas, 841 s (`regress.result`, `summary.txt`; los 22 bloques en `regress.scripts`). Con esto #84 queda verificado también en la cabeza fusionada: la pasada completa que CC no pudo terminar y que quedaba «debida» antes de mergear (dato de CC en su comentario) ya está hecha, 0 diferencias.

## 3. Mecánica de verificación ligera [R]
- Muestrear PÍXELES no ahorra: el coste está en renderizar (22 bloques, 21-127 s, ≈ 841 s con 314 imágenes; la comparación es instantánea). Lo que ahorra es muestrear BLOQUES.
- Propuesta: `tools/verify.sh regress --sample 1/4[:K]`: de cada grupo de bloques dependientes (g1 rooms off; g2 rooms on + 5 toggles; g3 floors + 5 backdrop; g4 backdrop ON; g5 cams; g6 modes) corren los bloques con posición mod 4 == K, más la dependencia mínima (el render `old_*` que usan) y un CENTINELA fijo (`modes layer: mode 1 and mode 2…`, 58 s). K rota con el hash de HEAD. Los 3 bloques `(b) native info height` (109 s) no se muestrean (comprueban la herramienta, no el PR). Coste: con los segundos por bloque de la corrida de arriba, y suponiendo que cada dependencia cuesta la mitad del bloque que produce el `old_*`, K = 0 ≈ 6,7 min (8 bloques, incluye cams), K = 1 ≈ 5,3 min, K = 2 y K = 3 ≈ 2,7 min cada uno; media ≈ 4,4 min (cuenta mía; CC mide).
- Detección (cuenta mía): un cuarto de los bloques detecta al menos 1 de k imágenes alteradas con probabilidad ≈ 1 − (3/4)^k: k = 1: 25 %; 5: 76 %; 10: 94 %; 20: 99,7 %. Un cambio en código compartido suele alterar familias enteras; un fallo de un solo estado se ve por rotación o en la pasada de cierre (completa).
- Reglas de uso: por PR carril rápido ≤ 10 min; `--sample 1/4` solo si el diff toca código compartido con los modos 1, 2 o 4 (el disparador de v156); UNA pasada de cierre completa de 20-30 min, corrida por [R]; si se pasa del tope se corta y se informa qué corrió.
- GO para CC: `claude/verify_sample_go.md` (herramientas: `tools/verify.sh`, un test de nodo sin Chromium, sección «Verification lanes» de CLAUDE.md; su propia verificación ≤ 10 min, sin regress completo ni baterías de UI). Las dependencias entre bloques son lectura mía de `part_regress`, no ejecutada.

## 4. Pendientes
- [U]: pegar `verify_sample_go.md` a CC; decidir la toma 3 (cueva con escaleras); aprobar o editar el cambio de Ancla de v189 al pedir «commit»; las 7 sugerencias de Ancla anteriores; «guardar» (A013-A031 sin pasar al Estado vigente); repo público → privado (T02); tercera imagen de la toma 1.
- Siguen: Pages #82 fallido (causa sin investigar); M5; M6 reducido; M2d; sincronía de docs.

## 5. Cifras del regress post-merge (por bloque, s)
- Más lentos: camera bank Cam 1-5 126; (b) native info height, cams 70; modes layer 58; rooms on, switches off 57; modes layer round trip 42. El total 841 s coincide con la corrida de v190 (841 s); los bloques difieren (p. ej. 37 / 29 contra 30 / 30 en los dos primeros), así que es coincidencia del total.

► A031 · R1.1 · Regress post-merge de `ecc776c` (#84) corrido por [R]: PASS, 314 imágenes, 0 diferencias, 841 s; mecánica ligera = `regress --sample 1/4` por BLOQUES con rotación (no por píxeles; el coste está en renderizar), ≈ 2,7-6,7 min según K y centinela fijo; GO `verify_sample_go.md` para CC.

## CORRECCIÓN (v193)
- El regress de §2 (y el de v190) NO comparó las 365 imágenes: comparó 314. En mi máquina faltaba el caché `tools/ui/.cache/maps` (lo genera `python3 tools/ui/gen_maps.py`) y `regress.js` se cae tras 16 de sus 33 imágenes en los bloques `stairW=0`, `stairW=3` y `(b) stairW=3`, igual en el árbol viejo y en el nuevo; el script de verificación no avisa (`| tail -1` esconde el error). Faltaron 51 imágenes (zone6, zone1_edge y whole de esos tres bloques). Ya las corrí con el caché generado, `76f0df4` contra `ecc776c`: 33 imágenes por bloque, 0 diferencias (116 s). Con eso #84 queda cubierto por las 365 imágenes, 0 diferencias. Las cifras «314 imágenes» de v190 y v192 deben leerse como «314 de 365, y las 51 restantes corridas aparte».
