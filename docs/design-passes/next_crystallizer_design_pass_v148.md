<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v148.md | created_at: 2026-11-07T17:01:12.662307Z -->

# v148 — Reflexión con el material: mapas viejos primero, el visor como casa, verificación liviana (2026-11-07)

Brújula: alto general. Revisión del rumbo pedida por [U] 14:00.

## Lo que el usuario recuerda [U]
1. Unity es la salida, pero el lugar de los modelos es el VISOR: de 100 modelos solo 1 va a Unity.
2. El sistema acordado tenía pruebas con mapas viejos y con DAC, y las de mapa viejo iban PRIMERO. DAC entraba solo porque usa salas en cadena.
3. Todo va lento porque cada ronda tiene verificaciones larguísimas.

## Lo que dice nuestro material (leído hoy)
- **v24 (plan corpus primero)** [U 29-oct]: «DAC se deja de lado por ahora; distrae porque es muy influyente». Fases: 0 corpus 16-bit, 1 lectura con nuestro método, 2 re-expresar como MAPA 0 y convertir, comparar con el remake, 3 contrato 2D-HD con rangos, 4 recién entonces volver a los generadores (DAC).
- **Corpus lote 1** (`rpg16_corpus_catalog.md`, DQ3 SFC ↔ HD-2D): C1 se conserva la disposición; C2 ejes Z hacia una meta al fondo; C3 el muro norte pasa a fondo alto; C4 el borde sur desaparece o es primer plano; C5 un ribete pasa a tarima de 1–5 peldaños con escalera; C6 las filas de pilares quedan como marco lateral más alto; C7 agua alrededor del POI → pocket; C8 más utilería (vestido); C9 los interiores crecen; C10 el vacío negro nunca se ve; C11 agregación por clase.
- **v51**: nuestro caso es DQ3 (mapa viejo → nuevo: conservar topología, reescalar, relieve), no Octopath.
- **v53 / recetas R1, R3**: las pruebas reales con mapa viejo fueron Aurheas y Forest/Plains (Paco) contra el remake Shrine of the Plains, con zooning del remake. Quedaron en mocks de Python, nunca en el visor.
- **v64**: el visor tiene fuentes propias (noise, shrine_pier, snake) que el cristalizador debe enfrentar; el MVP pedía correr la receta sobre ellas.
- **v85**: el juez es la TOMA EMPAREJADA contra la captura del remake, no el ojo sobre un mock.
- **v87**: aquí invertí el orden. Recomendé «DAC primero, porque solo pide transiciones», y el visor arrancó con DAC. Desde v89 todo el trabajo (S1–S4, C1–C3, P1) fue sobre `dac_stage`, y los mapas viejos nunca entraron al visor.

## Evaluación [R]
1. **Las reglas que construimos SÍ son las del corpus**, aunque las probamos en el lugar equivocado:
   - C1 orientación ≈ C2 del corpus (eje Z hacia la meta);
   - C2 planos / cierre ≈ C3 (fondo alto) y C4 (frente bajo);
   - columnas ≈ C6 (marco lateral);
   - P1 void → pared ≈ C10 (el vacío nunca se ve);
   - C3 meta ≈ C2 (meta al fondo).
   Lo construido se reusa: opera sobre salas / zonas + niveles, no sobre nada propio de DAC.
2. **El juez fue el equivocado.** Juzgué contra el mock T, que salió de DAC (v16). Comparé DAC contra DAC. El juez del plan era el remake (toma emparejada sobre un par mapa viejo / remake).
3. **El visor como casa** cambia prioridades: importa poder generar y mirar muchos modelos rápido (varias fuentes, varias semillas); la exportación (S5) es rara y va al final.
4. **Verificación desproporcionada**: cada PR del modo 3 paga ~70 min de pasada completa + verifier + mi reproducción, y pruebas con mutaciones sobre constantes que son HIPÓTESIS. Para un modo exploratorio, lo que importa proteger es que los modos 1 y 2 no cambien (regress) y que el código compartido no se rompa.

## Propuesta (decide el usuario)
**A. Carril rápido de verificación (ya).** Para PRs del modo 3:
- solo tests afectados + regress (modos 1, 2 y legacy idénticos) + capturas;
- sin pasada completa por PR: una por semana o en un hito; sin verifier salvo que el PR toque código compartido;
- sin mutaciones para constantes de hipótesis (se calibran en S6);
- mi revisión: primero las capturas, luego solo los tests de nodo afectados.

**B. Orden nuevo, como el plan original:**
1. **V1 Mapa viejo en el visor**: una fuente nueva «mapa viejo» = grilla anotada por clases (piso, muro, cornisa, escalera, agua, vacío, puerta) + zonas + niveles, cargada como archivo local (los rips tienen copyright: no van al repo; el test usa un mapa sintético nuestro). Las reglas C1–P1 corren sobre sus zonas.
2. **V2 Primer par**: Forest/Plains (Paco) ↔ Shrine of the Plains, que ya tiene zooning y anclas (v53). Toma emparejada contra la captura del remake.
3. **V3 DAC como cadena**: lo de hoy, reencuadrado: DAC aporta la cadena de salas con direcciones (v20), no el aspecto.
4. **Gate S6** con tomas emparejadas sobre mapa viejo y DAC.
5. **S5 exportación** cuando haya un modelo elegido.

## Qué se pausa
P2 (ya parado), G1 tal como lo propuse en v147 (solo DAC), S5 como siguiente paso.
