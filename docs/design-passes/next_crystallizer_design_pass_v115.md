<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v115.md | created_at: 2026-11-04T01:55:05.381500Z -->

# next_crystallizer_design_pass_v115 — revisión del informe CC "S2 bordes, STEP 0" (3-nov-2026)

Base: main 136d3e2 (S1, S1b, S2a mergeados). Solo lectura. Sin código.

## 1. Qué he verificado yo y qué no

VERIFICADO [Repo], grep/sed en main 136d3e2:
- `T.insertLevels(S, moves)` en `roomtypes.js:227`; "new levels are never merged with an existing one (a height that equals one is nudged up by 0.003)".
- Margen por defecto 24 en `shape.js:126`; slider `margin` 0–128 en `ui.js:27`.
- `ui.js:155`: `applyScenario` reinicia `st.stage` (el estado `st.stage.border` se restauraría solo al salir de `dac_stage`).
- `E.shape(` en `ui.js:787` (punto de enganche propuesto).
- `stage.js:39–40`: `walkable` = no `S.block` y no `pocketRole` 2/4.

NO VERIFICADO (cifras de CC; no he visto las hojas ni he rehecho las sondas):
- 2911 tiles de huella; 10 522 fuera (1 354 vacío + 9 168 escenario real); 133×101.
- Que las 10 522 tiles de fuera ya tengan `S.block=1`.
- Offsets (a)/(b): 7 860 vs 744 tiles tocadas; +32 vs +8 niveles; ±6.44/−3.12 H.
- Niveles añadidos y ms por tipo (+1.1 ms/nivel).
- Legibilidad D (ISLA 43/64/79 %, etc.).
- Cierre K=4: 3047 vs 2911 tiles.

## 2. Corrección mía

Hipótesis mía (refutada): "la caída sur de QUEBRADA queda oculta". CC mide 100 % visible. Es lógico: una cara que desciende hacia la cámara es frontal. Resultado D de CC, aceptado.
Se mantienen: CIMA norte oculta (0/0/14 % en Cam 6; 44 % en Cam 3) y MIRADOR½ sin cara hacia cámara.

## 3. Las 7 decisiones de CC, con recomendación

1. Semántica del offset (a) relativo a la altura del borde de la huella vs (b) relativo a la altura propia de cada tile. DECIDE EL USUARIO viendo las hojas.
   - (a) casa con los mocks aprobados (ISLA enmarca, QUEB legible), pero esos mocks usaban ventana plana ("hnear"). La huella real abarca ≈ 4.9 H, y reemplazar por la altura del borde más cercano puede producir un mosaico de escalones tipo Voronoi. NO VERIFICADO (+32 niveles y ±3–6 H lo sugieren).
   - (b) respeta el mundo, pero confina ISLA a su anillo y inclina el mundo en QUEB (offset constante más allá del soporte).
   - (a′) [R, hipótesis] altura de borde suavizada (datum). Que CC lo pruebe solo si es barato.
2. TH_borde: una constante única 0.8 H [R, hipótesis]. S6 la calibra con el par de capturas. 0.4 H solo sirve a ARENA.
3. MIRADOR completo: fuera de S2. No está definido en el código de referencia (solo MHALF/MIRA). Se define cuando el usuario decida.
4. Oeste sin margen: aceptar como límite documentado (la huella toca x=0).
5. Cierre morfológico K=4: constante del módulo, a calibrar. Pregunta abierta: qué altura reciben las tiles interiores rellenadas.
6. ARENA supera el rango de niveles en 0.44 H: aceptable, pero ARENA va a S2b.
7. Alcance/orden de perfiles: S2 = ISLA + QUEBRADA, con tabla de tipos extensible. S2b = ARENA, CIMA, QUEBRADA½, MIRADOR½ (99–120 niveles añadidos, 200–275 ms de frame vs 55 ms base). Quebrada y Mirador no van a un Hub [U v59].

Diseño de integración (CC, opción iii), aceptado: control global "Borde" (off/island/arena/cima/quebrada/mirador/quebrada½/mirador½); `st.stage.border` por defecto `'off'` (R2: OFF = píxeles idénticos, regress 0 diffs); campo opcional `border` en el ejemplo (como `display`); módulo puro `src/border.js` (`E.border.apply`) tras `E.shape(...)`; clave de manifiesto `viewer.stage.border`. `dac_stage` abre con borde OFF. Efecto solo con ventana (propuesta mía, que CC confirme). Sin cambios en código compartido para S2.

## 4. Preguntas pendientes a CC (lectura)

1. Bajo (a) con la huella real: nº de discontinuidades > 0.5 H entre tiles exteriores vecinas.
2. Altura que reciben las tiles interiores rellenadas por la clausura K=4.
3. Niveles añadidos si el offset absoluto se redondea a una rejilla global de 0.25·TH.
Además: hojas ISLA y QUEB lado a lado (a)/(b) sobre el mismo recorte.

## 5. Estado

- S3 a–d (rotar ventana con `stageYaw` 0/90/180/270; extremo a extremo `stageYaw` 180; lateral `cut` vs `fill`; conciliar tabla B) siguen sin hacer: el siguiente paso de CC, solo lectura.
- S2: no se implementa hasta el GO del usuario sobre (a)/(b).
- Siguiente nota: v116.
