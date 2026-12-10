<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v147.md | created_at: 2026-11-07T08:55:01.978406Z -->

# v147 — Reflexión: ¿por qué estamos afinando antorchas? (2026-11-07)

Brújula: alto en P2. Revisión de alineación pedida por [U] 05:54.

## Respuesta corta [R]
No deberíamos. Afinar antorchas es afinar VESTIDO, y el vestido está congelado desde v51 («no seguir afinando vestido; es arte, no cristalizador», `hd2d_recipes.md` P4). P2 punto 1 (antorchas en filas rectas) es deriva, y la causé yo.

## Cómo llegamos [R, autocrítica]
1. En el mock T (v16) las antorchas, las columnas y el trono eran «detalle por tipo». Lo estructural era la regla de planos, el eje y la meta (v15 [U]: «sección Z = marco simétrico + camino central + meta elevada al fondo»).
2. Al escribir la brújula (v139) puse en el rasgo 4 «Marco: columnas / agujas», que es estructura (marco). En C3 (v144) **amplié yo** el rasgo 4 a «columnas + antorchas a lo largo del eje», sin decisión del usuario. Viola la regla 3 de la propia brújula (no reinterpretar un rasgo sin [U]).
3. Después, en P1 y P2, seguí puliendo cómo se ven las antorchas porque era lo que más «se notaba» en las capturas. Optimicé el parecido de la foto con el mock, no el cristalizador.

## Qué SÍ era del plan (v89) y está pendiente [Ref v89 / v64]
- **Generalidad**: la regla tiene que salir de DAC en cualquier sala, no solo en z14 y las 6 de dac_stage (norte: «por reglas desde DAC»). Nunca se midió en más salas.
- **Salida (S5)**: el tratamiento JSON es lo que Unity recibe: orientación por sala, planos, ranuras de piezas (antorcha = ranura «marcador de eje», no un dibujo), landmark.
- **Gate (S6)**: toma emparejada contra referencias (M1–M10), no a ojo.
- La fluidez del visor (caché, yaw suave) solo importa si estorba evaluar.

## Evaluación del estado [R]
| Parte | Estado | ¿Alineado? |
|---|---|---|
| Rasgos estructurales 1, 2, 3, 5 + columnas | Hechos por regla (C1–C3, P1) | Sí |
| Antorchas | Hechas (C3) como ranuras de eje | Sí como ranura; afinar su aspecto NO |
| P2 tal como lo escribí | 1 punto de vestido + 3 de fluidez del visor | No (vestido) / bajo valor (fluidez) |
| Generalidad, S5, S6 | Sin empezar | Es lo que falta del plan |

## Propuesta (decide el usuario)
1. **Parar P2.** Si CC ya empezó, que pare y deje el PR en borrador sin mergear.
2. **Congelar las piezas tal como están** (antorchas, pilares, landmark): son ranuras del contrato; su aspecto es arte / Unity.
3. **G1 Generalidad**: correr las reglas C1–C3 + P1 sobre muchas salas (la cadena completa de real_chain5 y un segundo mapa o semilla), hoja de contacto + tabla por sala (orientación, pared, columnas, eje, meta) y lista de fallas. Prueba el norte.
4. **S5 Tratamiento JSON**: la salida para Unity, con las piezas como ranuras.
5. **S6 Gate** con la toma emparejada.
6. Fluidez y limpieza (lo que era P2 2–4 y P3) solo cuando estorben.

## Regla nueva para la brújula (propuesta)
7. Ningún PR afina la apariencia de una pieza (antorcha, pilar, columna, landmark). Las piezas son ranuras del contrato: se decide DÓNDE van, no cómo se ven (v51).
