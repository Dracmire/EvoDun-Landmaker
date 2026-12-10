<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v245.md | created_at: 2026-11-12T03:51:15.271351Z -->

# Design pass v245 — Suelo plano primero, overlays de borde después; 3b reescrito (2026-11-12, 01:25)

Etiquetas: [U] usuario · [R] revisor (yo) · [Repo] código o docs en el repo · [CC] informe de CC.

## 1. Qué dijo [U] (00:47) [U]
- «Se ve bien» (las lecturas de capas de v244).
- Las dudas de [R] en amarillo: son escaleras, acompañadas de subidas de altura muy pequeñas para el proyecto: nivel «cake steps» / micro-terrazas de DAC.
  - 0143: el amarillo = escalera transitable.
  - 0202: el amarillo del centro = escalera transitable que conecta con el verde; los de los lados = ROJO (balcones o barandas sin sustancia; probablemente se puede caminar y ponerse detrás y ver la cara del personaje entre los mini-pilares; lo que da la sustancia es el cambio de piso).
- Principio: la mayoría de los terrenos se construyen primero con terreno plano y después se agregan overlays para componer los bordes. En 0202, las barandas y pilares hacen que no se note que la diferencia de altura es isométrica, sin altura real. Es el método clásico de 16 bits: se arma el piso caminable y después se añaden segmentos de borde que dan carácter al mapa, porque la topología de esos juegos es plana. DQ3, al ser de 8 bits, es súper plano: en vez de topología compleja, todo se convierte en terraza, se añaden mini terrazas y el resto es perspectiva isométrica (altura falsa).
- Sin respuesta todavía a la pregunta de D1 (¿la alarma de billboards ≤ 30 % excluye la capa roja?). El 3b pide medirla «con la regla de siempre» (sin cambiarla) para no asumir.

## 2. Lecturas corregidas (archivo `lecturas_capas_5tomas_v2.png`, enviado a [U]) [R]
Cinco tomas (0149, 0153, 0156, 0143, 0202), a ojo, ±5 puntos. Capas: azul = fondo; verde = suelo; verde con escalera = micro-terrazas; rojo = overlay. Porcentajes de pantalla (rojo y azul = visible; «verde sin rojo» = unión de mis polígonos verdes):
- 0149 (555×312): rojo 27 % · verde visible 30 % · verde sin rojo 38 % · azul 35 % · sin clasificar 9 % (banda negra del vídeo).
- 0153 (555×312): rojo 32 % · verde visible 26 % · verde sin rojo 34 % · azul 37 % · sin clasificar 5 %.
- 0156 (694×391): rojo 35 % · verde visible 46 % · verde sin rojo 48 % · azul 17 % · sin clasificar 2 %.
- 0143 (694×391): rojo 22 % · verde visible 41 % (escalera 4,5 %) · verde sin rojo 43 % · azul 35 % · sin clasificar 2 %.
- 0202 (694×391): rojo 35 % · verde visible 32 % (escalera 5 %) · verde sin rojo 42 % · azul 13 % · sin clasificar 20 % (suelo bajo y flancos que no leí).
Los polígonos están dentro del prompt del 3b (`claude/stage_m6_paso3b_go.md`).
Nota: el fotograma 0149 del repo no es el mismo instante que la captura de [U] de 1:49 (otra posición del grupo y sin el parapeto bajo); los polígonos de 0149 son de la imagen del repo.

## 3. Prompt del 3b reescrito (retirada v242 reemplazada) [R]
`claude/stage_m6_paso3b_go.md` (la versión retirada quedó en el scratchpad como `.retirado_v242`). Diseño:
- Parte de la regla de lectura de [U] (azul + verde; el rojo es overlay sin sustancia; topología plana con micro-terrazas).
- Regla fuerte para CC: no levantar nada ni añadir primer plano para arreglar una lectura; si el verde sale mal, decir qué falta y parar.
- V1: relieve apagado (muros y pilares de estructura no se elevan como terreno; solo micro-terrazas donde el mapa viejo tenga escalera; sin tocar R1–R3, H, cerramiento ni `planes`).
- V2: sentido de la cámara por flujo (entrada por la plaza del sur, avance al norte), pasando entrada y salida de la ventana a `orient`; si no hay vía sin tocar `src/`, PARA. Descartados por [U]: norte fijo y desempate tal cual.
- Lecturas a–h con el rojo apagado, comparadas con el remake: % verde, % azul (vacío / color / geometría), orientación X/Z, posición del héroe en el verde, ancho y profundidad en alturas de héroe, escaleras, continuidad, billboards con D1 de siempre.
- Tabla de diferencias con clases a–e y hojas «remake con capas | base | V1 | V2».
Estado: entregado a [U] para su revisión; NO pegado a CC todavía.

## 4. Pendiente
- [U] revisa el 3b y dice si se lo paso a CC; responde D1.
- Después del informe de CC: el rojo (overlay de borde) como regla aparte (3c), no antes.

► A090 · R1.3 · [U]: los terrenos se construyen primero planos y después se agregan overlays de borde (barandas, pilares, balcones sin sustancia) que disimulan que la altura es isométrica; el cambio de altura real son las escaleras con subidas mínimas (cake steps / micro-terrazas, como en DAC), y DQ3 es súper plano por ser de 8 bits
