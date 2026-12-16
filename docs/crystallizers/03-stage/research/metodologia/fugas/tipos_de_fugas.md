# Tipos de fugas y cómo entran en T · investigación de [R] · 2026-12-15

Pedido de [U], 23:15: *«esto es interesante, investiga mas tipos de fugas»* (sobre la lente de ojo de pez y la tercera fuga del mapa de pasos). Búsqueda web de [R]; las fórmulas que NO pude confirmar en una fuente van marcadas **no verificado**.

## 1. Lo que T ya cubre (sin construir nada más)
`T(X) = X / (1 − k·X)` con `k = p·(0, cos θ, sin θ)` y una cámara ortográfica detrás.
- **1, 2 y 3 fugas**: el número de fugas es el de componentes de `k` no nulas. Una fuente de arte lo dice así: si el plano de imagen es perpendicular al suelo hay una o dos fugas, y si está inclinado hay tres; con cuatro, cinco o seis fugas el plano de imagen es curvo (Taylor & Francis, «Picture plane»). Nuestra `θ` controla la inclinación del plano de imagen de forma continua (1.2 fugas es `θ = atan(0.2·tan φ)`); la tercera fuga sería un `yaw` en `k`.
- **Ortográfica / oblicua**: es el límite `σ → 0` con una lectura oblicua (cavalier, militar): la familia de la base A de diciembre.
- **Perspectiva inversa (bizantina)**: es `σ < 0`. Paul Bourke la renderiza con un factor P: P > 0 perspectiva estándar, P = 0 ortográfica, P < 0 inversa, donde lo más cercano a la cámara se ve más chico que lo lejano y el objeto queda entre el punto de proyección y el plano de visión (su página no da fórmula, solo los tres casos). La definición clásica: las paralelas divergen hacia el horizonte en vez de converger (Wikipedia, «Reverse perspective»). Con Cam 6 por dentro, la cancelación exacta es `σ = −1` y más allá de eso ya es inversa. Es el mismo parámetro; no hay nada que construir, solo mirarlo.
- **Propiedad de grupo** (verificada por [R]): `T_{k2}∘T_{k1} = T_{k1+k2}`, así que las fugas efectivas de cámara + T son una suma de vectores.

## 2. Lo que NO cabe en T: necesita un mapa extra («lente» o «curva»)
El centro de proyección implícito de T es `D·k̂` (`D = 1/p`), el punto donde está el ojo (en Cam 6, a `D cos φ` hacia el espectador y `D sin φ` de alto). Un mapa de lente actuaría sobre P como un remapeo radial del desplazamiento respecto al eje de la cámara, con `f = D` (a verificar al construirlo).

| Tipo | Fórmula | Qué conserva | Relevancia para HD-2D |
|---|---|---|---|
| **Panini** (cilíndrica, parámetro `d`) | `d = 0` rectilínea, `d = 1` cilíndrica estereográfica, `d → ∞` ortográfica (encuesta Panorámica, 2025); proyecta con `x = S·sin φ`, `y = S·tan θ`, `S = (d+1)/(d + cos φ)` (**no verificado**, de memoria; Hugin no da fórmulas) | las verticales quedan rectas y verticales; las radiales por el centro siguen rectas; las horizontales se curvan, más en el medio (Hugin: compresión 100 = estándar, hasta 150° de campo y más) | es «1 fuga con campo ancho»: mantiene lo que más se ve en un cuarto (las verticales) sin el estiramiento de los bordes. Unity URP la trae como efecto de postproceso (propiedad `Distance`) |
| **Ojo de pez** | rectilínea `r = f·tan θ`; equidistante `r = f·θ`; estereográfica `r = 2f·tan(θ/2)`; equisolid `r = 2f·sin(θ/2)`; ortogonal `r = f·sin θ` | casi nada recto salvo lo que pasa por el centro; la estereográfica conserva formas locales | el extremo que mencionaste para el trono: «se distorsiona mucho con más fugas» |
| **4, 5, 6 fugas** (plano de imagen curvo) | = la familia de ojo de pez / cilíndrica | | misma fila que arriba |
| **Mundo curvo** («rolling log», Animal Crossing, Subway Surfers, DeathSpank) | desplazamiento de vértices: `y' = y − a·(z − z0)²`, una parábola que baja el mundo con la distancia (blog grrava: «negative attenuation so the world goes down», se suma al `y` del vértice) | los objetos no se deforman en el juego: el efecto vive en el vértice, el colisionador sigue plano (itch.io: «bends your perception like a funhouse mirror») | **es la misma filosofía de T**: Blightbound lo usa para BAJAR EL HORIZONTE y mantenerlo en pantalla, y el código del juego y las herramientas de nivel «pueden asumir un mundo plano» (Game Developer, «Bending Blightbound's world to lower the horizon»). Controla la composición del horizonte, que T con σ no controla |
| **Tilt-shift / profundidad de campo** | no es una perspectiva | | es el pase HD-2D (paso 6): lee `w`, la profundidad de P |

## 3. Qué recomiendo (decide [U])
1. **Mundo curvo primero**: es un mapa sencillo `(a, u, h) → (a, u, h − a_c·(u − u0)²)`, con inversa exacta en cerrada (`u` no cambia), compone con T y podría atacar algo que T no toca: dónde cae el horizonte y cuánto «vacío» queda arriba (hipótesis de [R], sin medir; el vacío de Y10 y X0 también viene del contenido del cuarto).
2. **Panini después**: una perilla `d` (0 = hoy), inversa cerrada, mantiene las verticales verticales con campo ancho.
3. **Ojo de pez al final**: curva todas las rectas; solo tiene sentido como extremo de la escala, y su inversa radial es monótona pero hay que cuidar el recorte (ángulos > 90°).
Los tres son mapas de datos con inversa exacta (hace falta para el clic y el pick), y los tres con el parámetro en 0 son la identidad, así que se pueden agregar sin cambiar un píxel de lo actual.

## 4. Lo que no verifiqué
La fórmula de Panini (de memoria, a confirmar con el artículo de Sharpless et al.); que el remapeo radial sobre P con `f = D` reproduzca los ángulos de un ojo de pez real (a medir al construirlo); cuál de estas familias usa Octopath o DQ3 (no busqué eso, y los jueces solo dicen qué se ve).

## Fuentes
- Wikipedia, «Reverse perspective»: https://en.wikipedia.org/wiki/Reverse_perspective
- Paul Bourke, «Experiments in Reverse Perspective» (2020): https://paulbourke.net/miscellaneous/reverseperspective
- Taylor & Francis, «Picture plane»: https://taylorandfrancis.com/knowledge/Engineering_and_technology/Engineering_support_and_special_topics/Picture_plane
- Hugin / PanoTools, «The General Panini Projection»: https://hugin.sourceforge.io/docs/manual/The_General_Panini_Projection.html
- Unity URP, «Panini Projection»: https://docs.unity3d.com/Packages/com.unity.render-pipelines.universal@9.0/manual/Post-Processing-Panini-Projection.html
- Encuesta «One Flight Over the Gap» (arXiv 2509.04444), parámetro `d` de Panini: https://arxiv.org/pdf/2509.04444
- Proyecciones de ojo de pez (arXiv 1907.00534, ecuaciones 1-5): https://arxiv.org/pdf/1907.00534
- Game Developer, «Bending Blightbound's world to lower the horizon»: https://gamedeveloper.com/business/bending-blightbound-s-world-to-lower-the-horizon
- Blog grrava, mundo curvo en un vertex shader: https://grrava.blogspot.com/2015/05
- Notslot, «World Bending Effect» (origen en Animal Crossing Wild World): https://notslot.com/tutorials/2020/04/world-bending-effect
