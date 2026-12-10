<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v228.md | created_at: 2026-11-11T08:45:56.103746Z -->

# Design pass v228 — DAC aparcado, go a M6 y pedido del Paso 0 (2026-11-11, ~06:00)

Etiquetas: [U] usuario · [R] revisor (yo) · [Ref] material de referencia · [Repo] código o docs en el repo (main `e882c5c`) · [CC] informe de CC.

## 1. Decisiones de [U] (05:42)
1. **Las salas de DAC quedan aparcadas por ahora.** Lo propuesto para DAC en v227 §2 (re-correr M4a, mirar tomas de las salas 14 y 44) queda en pausa; nada se borra. Es la misma situación que el 29 de octubre (v24: «corpus primero, DAC aparcado»). [U]
2. **«Procede con M6».** [U]
3. Efecto sobre la definición del A-OK completo (v227, no se modifica ese texto, se precisa aquí): Capacidad ✓ + M6 + M4, con M4 solo sobre los pares de mapa viejo (Forest / Aurhea). La «segunda fuente» de la regla 7 la cubre ahora un segundo mapa viejo de otro tipo (el mapa ciego), no una sala de DAC. [R]
Ancla sin tocar.

## 2. Lo que leí del repo para escribir el pedido [Repo]
- `throne_aliahan/map1.txt` NO es un mapa sin relieve: los dígitos 0-5 y las letras a-f son sub-niveles escritos a mano (estrado, 5 contrahuellas, pilares `Q` sobre la banda norte). Lo «sin anotar» del trono es la variante PLANA (todo a 0).
- Las tres fuentes con relieve: Forest (a mano), Aurhea (clasificador de color + alturas supuestas 20 / 30 / 60) y el trono (a mano). VERIFICADO con grep sobre `src/`: ninguna regla deduce niveles desde el trazado (existen `border.js`, `planes`, `volumes`, `props`, `orient` y `pocket.js` de DAC; ninguna crea tarimas ni escaleras).
- El visor solo recibe imágenes de ROLES (`E.packFromRoles`: `elevation`, `zone`, `path`, `poi`); una imagen suelta se lee como `elevation` (`ui.js` ≈ 598). No hay vía para un mapa viejo crudo. Los tres packs están embebidos en `data/packs.js`.
- `refs/dq3/old/` trae 7 rips: forest y aurhea (anotados), y 5 sin anotar: `elven_village`, `rimuldar`, `castle_scenario` (el Remix: otro salón del trono, con estrado), `cave_scenario`, `tower_scenario`. Son los candidatos a mapa ciego.
- La mitad SFC del par del trono está reescalada: la sala mide ≈ 460 px para 17 tiles (≈ 27 px por tile, README del trono); el método de rejilla de Aurhea supone 16 px nativos. En Aurhea, `FAMILY` es una tabla de 21 colores escrita para ese mapa.
NO VERIFICADO por mí: que el clasificador reutilizable cubra el trono; cuántos tiles de `map1.txt` reproduce; qué pista visible sostiene cada nivel de relieve. Eso es el Paso 0.

## 3. El pedido
`claude/stage_m6_paso0_go.md` (entregado a [U], pendiente de pegar a CC). Solo lectura, ≤ 40 min, nada en el repo. Seis preguntas: (1) inventario del relieve de las tres fuentes y la pista visible de cada nivel; (2) qué deduce ya el código; (3) ablación del trono en una copia desechable (todo a nivel 0) medida en las 8 posiciones de las pruebas; (4) qué se extrae de la imagen sin anotar (rejilla, clases sin tabla a mano, aciertos contra `map1.txt`); (5) candidatos a mapa ciego; (6) contrato de M6 y dónde viviría (script offline, script genérico o JS en el visor). PARADAS: tocar `src/`, una tabla hecha para el trono, anotar a mano el mapa ciego.

## 4. Hipótesis [R] (no medida)
En el arte de 16 bits el relieve está en el patrón del tile (contrahuellas, bordes, sombras) más que en la disposición; una regla solo de trazado (ribete → tarima) puede servir para bandas tipo estrado y no para relieve arbitrario. Entonces M6 sería un clasificador más pocas reglas simples, calibradas con 2 o 3 fuentes. El trono sirve para ENCONTRAR huecos y el mapa ciego para VALIDAR, sin ajustar reglas al ciego antes de correrlo una vez (alarma A12).

## 5. Abierto
- [U]: pegar el Paso 0 a CC y traer el informe.
- Tras el informe, decisiones D-M6: dónde vive el contrato (a / b / c) y cuál es el mapa ciego.
- Heredado: ratificar el criterio de oclusión del 35 %; prompt docs-only de `CLAUDE.md`; quitar el enlace de sesión del cuerpo de #90; ramas `stage-throne-volumes` y `stage-throne-dress`; política de atribución en commits y PR; Ancla v2 y sus 7 sugerencias; M2d, T02, T05/T11, T13, T14; DAC aparcado.

► A073 · R1.3 · DAC aparcado [U]; el relieve de las 3 fuentes con relieve (Forest, Aurhea, trono) es decisión humana y ninguna regla de `src/` lo deduce (grep), y el visor no tiene vía para un mapa viejo crudo: M6 parte de cero
