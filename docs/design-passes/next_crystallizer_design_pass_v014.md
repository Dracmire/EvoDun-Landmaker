<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v14.md | created_at: 2026-10-29T08:27:21.600402Z -->

# HD-2D zona de interés: v14, mock S (traductor) + retrospectiva (2026-10-29)

## Mock S (semilla 8, 32x32, cámara perspectiva pitch 30, fov 30, personaje 2 tiles)
Mapa viejo (mockR) traducido de 3 formas:
- A Paper Mario: suelo plano + recortes de cartón (contorno, grosor, sombra, muros de pie).
- B Billboard puro: suelo plano + todo sprite de cara a la cámara; bordes N-S -> rocas.
- C Híbrido (estilo SimpleHD2D): bloques con 1-2 escalones decorativos (H1) + billboards para props.
Guardado privado: Drive Claud.repository/EvoDun/mockups (scripts + README; imágenes las sube el usuario).

VERIFICADO (ejecutado): ruta Start->Pier->Tower->Shrine sobre el mapa viejo (8/20/18 tiles); 103 props fuera de ruta y escaleras; 8/8 escaleras con la cara hacia la cámara; traducción = una regla por clase de tile.
NO VERIFICADO: equivalencia de paso viejo vs traducido en general; legibilidad con oclusión; parecido con las capturas de referencia.

## Observaciones
1. La traducción es mecánica y sale fácil. Lo que falta no es traducción sino composición: A y B se leen como "mapa de RPG en perspectiva" (campo abierto, árboles al azar, borde del mapa visible arriba), no como las capturas (fondo cerrado por fachadas/acantilados, sin horizonte, 1-2 escalones, landmark como foco).
2. Oclusión: billboards altos (árboles 2.4, torre 6) tapan lo que está detrás con pitch 30. En el mapa viejo nada tapa nada.
3. Bordes N-S: un billboard no puede mostrarlos (en A casi invisibles, en B hubo que cambiarlos por rocas). Solo los bordes E-W se leen como muro/acantilado.
4. A/B pierden el nivel: plataformas distintas solo por tinte; la escalera es una franja en el piso. C lee niveles y escaleras y es lo más cercano a las referencias.
5. Lectura 1 (y(x,z)): nivel alto = más al fondo. Los landmarks quedaron coherentes (Pier cerca/bajo, Shrine lejos/alto) por colocación, no por regla.

## Alineación con los modelos
- Numeric world -> mapa viejo: se mantiene.
- Terreno primero (v5) + visibilidad (v6): vuelven, pero dentro del mapa viejo (plataformas, conectores, cadena, escaleras hacia la cámara).
- Dos mapas (v11): confirmado como base. La planitud es del mapa lógico; el visual puede tener escalones decorativos sin tocar la lógica.
- v7 perfil, v8 banda, z(x,y), x(z,y): archivados (eran geometría visual primero).
- DAC (hipótesis, sin verificar, necesita CC): vocabulario de composición sobre el mapa viejo. Diorama = bolsillo con fondo cerrado; Ascension = cadena de escaleras; Cake = terrazas que suben hacia el fondo.

## Reglas de traducibilidad propuestas (testeables sobre el mapa viejo)
R1 bordes que deben leerse como acantilado van E-W; límites N-S se marcan con props (cercas, rocas, setos).
R2 ningún prop alto en las k filas al sur de un tile de ruta (oclusión).
R3 escaleras con la cara hacia la cámara (ya cumplido 8/8).
R4 fondo cerrado: el borde lejano de la zona de interés se cierra con algo alto (horizonte oculto).
R5 nivel sube con la profundidad.

## Siguiente paso propuesto
Una sola zona de interés (~16x12 alrededor de la Torre) compuesta en el mapa viejo con R1-R5, traducida en C + billboards, lado a lado con una captura de referencia; más un test automático de equivalencia de paso (cada arista: pasable en el viejo == pasable en la colisión derivada de la escena).
