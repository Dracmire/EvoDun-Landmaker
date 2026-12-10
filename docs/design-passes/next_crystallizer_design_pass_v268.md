<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v268.md | created_at: 2026-11-12T17:42:13.134141Z -->

# Design pass v268 — lectura de [R] de las hojas del 4a; qué falta en las hojas; 4b ampliado (2026-11-12, ~15:10)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Repo] docs en el repo (rama `docs/najimi-floor2-ref`, PR #92).

## 1. Qué llegó
[U] (14:39) adjuntó `p4a.zip` (9 hojas: `p4a_c156, e202, h204, m206, n137, n143, n143s, p214, x149`, 3 paneles cada una: toma del remake sin capas | render v0 | zonas G sobre el plano). [R] las vio todas. Contraste con el informe de [CC] (v267 §2).

## 2. VERIFICADO (a vista sobre las hojas; descripción, no juicio)
- **Rojo:** ninguna hoja trae piezas rojas ni pilares/tótems/parapetos. Coincide con [CC]: el rojo no se ejecutó (R2).
- **Cierre del fondo en el render:** muro de prismas oscuros liso o escalonado a los lados. Las tomas del remake cierran con escalera + marco de pilares o antorchas (m206: dos pilares ornamentados flanqueando una escalera al fondo; h204: camino entre cuatro pilares con escalera al fondo y dos antorchas; e202: escalera central con dos tótems). En el render de m206 no hay ni escalera ni pilares (suelo plano y muro liso); en e202 y p214 tampoco hay escalera.
- **Pilares laterales:** en h204 y p214 los prismas altos en filas escalonadas a los lados del render ocupan el lugar de las columnas laterales de la toma (a vista). Si cuenta como «marco lateral» (rasgo 4) lo juzga [U].
- **Escalones en el render:** hay en x149 (bloque blanco escalonado a la izquierda y escalera crema que baja a la derecha del héroe), n143 (escalera crema a la derecha) y n143s (dos peldaños al fondo, en el centro). En la toma de n143s la escalera está a la derecha, en diagonal; en el render, al fondo en el centro.
- **Paneles de plano:** el recorte de x149 y el de m206 son el mismo (misma disposición de zonas, a vista). Ningún panel marca al héroe ni lo que abarca la cámara. La cabecera del panel 3 sale cortada («naranja = cone…»).
- **Color del suelo:** verde oscuro en e202, h204, p214 y n143s; gris claro o blanco en c156, m206, n137, x149 y n143.
- Conectores naranja (no válidos) largos y verticales en h204 y p214 (de las zonas de arriba a la zona baja); en n137 uno corto en el centro y dos amarillos (válidos) laterales.

## 3. NO VERIFICADO
- Qué escalones del render los genera la regla de pasos y cuáles ya los hacía el visor ([CC] dijo, de n143, que son del visor; de x149 no sé).
- Por qué el suelo cambia de color (hipótesis de [R]: el nivel de la zona del héroe; sin comprobar).
- En h204 y p214 la toma muestra una escalera al final de un pasillo entre pilares y el plano tiene conectores largos naranja; sin saber dónde está el héroe en el plano no se puede unir una cosa con la otra.
- Que la posición del héroe en cada escena sea la de la toma (en e202 el 4a no lo movió).

## 4. Qué NO se concluye
No se escribe «se parece»: la composición la juzga [U]. Todo esto es el piso de desarrollo, no la prueba ciega (piso 3). La ausencia del rojo y de la escalera de e202 es la esperada del 4a (e202 sin paso válido con largo ≤ 4; rojo sin ejecutar); no es un fallo nuevo de la regla.

## 5. Ajuste al 4b (delta sobre `stage_m6_paso4b_go.md`, sin cambiar reglas)
Solo lecturas y hojas:
- Panel 3: marca del héroe y huella de la cámara en el plano; id y nivel de la zona del héroe en la cabecera; leyenda completa; ancho × largo de los conectores naranja que caen en cámara.
- Lecturas por escena: zona y nivel del héroe; color del suelo y su causa; quién genera cada escalón visible (regla o visor).
Las reglas v1 (Z1 apertura 4×4, Z2 largo ≤ 5, `MIN_DIST_H = 2`) no cambian. Siguen pendientes de [U] los dos ajustes (largo ≤ 5 y `MIN_DIST_H`) y D1.

## 6. Pendiente
- [U]: aprobar los dos ajustes y pegar el 4b (versión con este delta, reentregada); D1 (¿el rojo cuenta?).
- Cuando lleguen las hojas `p4b`, comprobar primero que el héroe y la cámara están marcados.

► A130 · R1.3 · hojas del 4a leídas por [R]: en las 9 escenas el render v0 no trae rojo y cierra el fondo con muro de prismas, sin la escalera con marco de pilares de las tomas (m206, e202, p214 sin escalera); en h204 y p214 los prismas laterales ocupan el lugar de las columnas de la toma (a vista; la composición la juzga [U])
► A131 · R1.3 · las hojas del 4a no marcan al héroe ni la huella de cámara en el plano (x149 y m206 comparten recorte): [R] no puede unir plano, render y toma; el suelo cambia de color entre escenas (causa sin verificar) y el origen de los escalones de x149 y n143 no se distingue; el 4b ahora lo pide
◇ T22 · en h204 y p214 la toma del remake muestra una escalera al final de un pasillo largo entre pilares y el plano tiene un conector largo (naranja); posible regla futura de «conector largo»; no seguir hasta ver el 4b
