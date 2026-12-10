<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v90.md | created_at: 2026-11-02T05:17:39.712637Z -->

# v90 (02-nov-2026) — ¿El modo 3 de v89 se integra con el viewer actual?

Pregunta [U] 02:16: "¿esto se integra bien con el viewer actual?". Base: resumen de CC (v89) y la historia del PR E (rendimiento DAC).

## Respuesta [R]
S1 sí: es cámara, héroe y UI sobre estructuras que ya existen. El diseño completo tiene un punto de fricción real: el render. El viewer dibuja niveles (contornos, paredes y orden del pintor) y el 2D-HD necesita un heightfield fino en H con caras por celda y billboards ordenados en profundidad con el terreno. Hoy el viewer no hace eso. O se extiende Box o el modo 3 trae su propio renderer. Esa decisión debe tomarse antes de S2, no después de S1.

## Encaja (según CC, VERIFICADO en su resumen)
- Un modo por cristalizador en `modes.js` (cámara, técnica, ejemplos): `dac_stage` entra igual que los demás.
- Cam 6, `panFor` y el dolly ya existen; el seguimiento es una capa encima.
- Los datos DAC ya están en `S`.
- Las claves opcionales del pack se validan en `fields.js`, lo que da sitio a los parámetros y al tratamiento.
- `verify.sh` (node, ui, regress, zbuf) aísla los cambios del modo 3.

## Fricción (NO VERIFICADO; evaluación mía)
1. **Render.**
   - (i) Extender una técnica: Box a resolución fina, o niveles añadidos como `E.pocket.addLevels`. Hereda el orden de pintado inexacto en perspectiva (límites 15 y 20) y multiplica los niveles. El PR E mostró que el coste crece con niveles y paredes.
   - (ii) Renderer propio del modo 3. El orden por filas es exacto para columnas con yaw fijo, pero duplica pick buffer, culling y frame en rebanadas.
2. **Billboards en profundidad.** Hoy los props del contract y las marcas se dibujan encima (`drawOverlays`). Un árbol detrás de un muro quedaría pintado sobre el muro. Esto es geometría de composición, no oclusión del héroe (que sí es de Unity).
3. **Claves de caché.** Los flags locales del modo 3 (Cake rings OFF, muros de Ascensión OFF) tocan el plan DAC. El PR E0 encontró una fuga de plan por `chainSig` sin terH; el mismo tipo de error puede aparecer aquí. Además, entrar al modo 3 podría recalcular el plan DAC (segundos).
4. **Rendimiento.** La perspectiva desactiva el frame en rebanadas (`ui.js:747`). La ventana de 6 salas lo mitiga; S1 lo mide.

## Cambio [R]
Al paso 0 de S1 se añaden:
- En la pregunta 1: claves de caché y coste de recálculo al entrar.
- Una pregunta 7: comparar las rutas (i) y (ii) de render y billboards, solo como respuesta, y decir qué debe hacer S1 para no tirarse después. Por ejemplo, si el héroe va dentro del orden de profundidad o encima.

`claude/stage_m3_s1_prompt.md` queda actualizado: bloque CURRENT revisado y bloque de añadido por si el anterior ya se pegó.
