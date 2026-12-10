<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v30.md | created_at: 2026-10-30T02:33:27.420698Z -->

# Design pass v30 — ¿Podemos reproducir 2D-HD? Reflexión y plan

Decisión del usuario (23:32): la medida de cámara es "cercana" y basta (FOV ~55, pitch ~50; se ajusta solo si hace diferencia). Seguir con el proceso.

## Qué tenemos (cadena MAPA 0 → 2D-HD)
1. MAPA 0 semántico (vocabulario v0) + conceptos por componente (a mano hoy).
2. Des-cizallado de footprint (erguido = base; plano = conserva footprint).
3. Expansión plana F por rol de sala (hub ≈2.2–2.5 lineal; ruta menor), casi isotrópica.
4. Cámara fija en perspectiva (FOV ~55, pitch ~50) = el "pase isométrico".
5. Masa de muros + backdrop obligatorio + sala cerrada; borde sur bajo + primer plano.
6. Rediseño de niveles (tarima, porche, escalinatas) con borde contrastado.
7. Capa de altura L5 (pilares/banderas/estatuas a altura local estándar, 3–6 alturas de héroe) en eje, backdrop, esquinas de nivel.
8. Props pequeños a tamaño absoluto; capas estilo SNES.

## ¿Reproduce 2D-HD? (lectura honesta)
- SÍ, como gramática para escenas estáticas desde un mapa viejo conocido: sala del trono y taberna rediseñada ya se leen como el remake.
- NO todavía en tres puntos:
  a. **Re-población del espacio expandido**: hoy la decido yo copiando el remake. Falta convertirla en reglas por rol (qué va en el espacio ganado).
  b. **Rutas y cuevas**: torre y cueva fallan con reglas mecánicas; los devs rediseñaron (plataformas laterales, lago con isla). Falta la regla de rediseño para "ruta".
  c. **Automatía**: conceptos y roles de sala se anotan a mano.
- No es objetivo ahora: materiales, luz, calidad final.

## Plan propuesto
- **Fase 3 — Contrato 2D-HD v1** (`claude/hd2d_contract_v1.md`): consolidar R1–R14 + F por rol + cámara + HSTD + L5 + borde de nivel, con rangos medidos y abiertos marcados.
- **Fase 4 — Validación**:
  - 4a pares conocidos: rehacer torre (ruta: F de ruta + plataformas laterales + L5) y cueva (bolsillo/lago); taberna con F.
  - 4b prueba ciega: 2–3 mapas 16-bit sin remake (Chrono Trigger, FF VI, Secret of Mana / ALttP). Convertir solo con el contrato y juzgar sin referencia.
  - 4c reglas de re-población por rol (hub / ruta / umbral / bolsillo) a partir de lo que falle.
- **Fase 5 — Puente a EvoDun**: el generador debe producir un MAPA 0 (grilla semántica con densidad de RPG viejo + rol por sala + conceptos), y el contrato lo convierte. DAC vuelve, si vuelve, como fuente de MAPA 0, no de geometría.
- **Después**: diseño acordado → prompt a CC como opción nueva del visor. Nada a Unity hasta cerrar los crystallizers.

## Riesgos
- Pocas parejas medidas (3); F por rol puede variar mucho por juego.
- La re-población es trabajo de diseño; puede no reducirse a reglas simples.
- La anotación de conceptos a mano no escala; hay que resolverla para la Fase 5 (el generador puede emitir conceptos directamente).
