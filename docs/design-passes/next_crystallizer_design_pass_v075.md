<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v75.md | created_at: 2026-10-31T07:44:14.248884Z -->

# Pase de diseño del cristalizador — v75 (31-oct-2026)
## Billboard puro vs volumen 3D (des-aplanador) y landmark con dos lecturas

[U] 04:31: el interés está en siluetas, visibilidad, landmarks de vista general a fragmento y des-aplanadores. Los objetos se separan en dos tipos: billboard puro (banderas, trono del rey en DQ3) y objeto 3D genuino con texturas en varias caras. El texto de la artista añadía objetos 3D para dar perspectiva; con ambiente más profundo, los billboards solos se ven más. Retracto: el pase frontplane/backplane (v74) solo probaba la cámara y no aportó al criterio.

## Clases y criterio [R], aceptado por el usuario como punto de partida
- Billboard puro: una cara plana hacia la cámara (bandera, banner, farol, árbol, arbusto, trono bajo).
- Volumen 3D: prisma/cilindro con 2–3 caras texturizadas y silueta propia (pilar, torre, estatua con pedestal, casa, escalera).
- Es volumen si: (1) > 1.5 H en backplane o laterales; (2) landmark con dos lecturas; (3) flanquea el eje Z del héroe. Lo demás, billboard. Alternativa pendiente: decidir por el tipo de objeto del mapa viejo.

## Mock `obj_mock.py` -> `sheet_obj_mock.png` [R]
Cam 6, héroe al 14 %, ventana DAC plana. Torre de volumen (4 H) con bandera, par de pilares de 2.3 H (izq = billboard, der = volumen), banners y faroles billboard. Tres tomas: héroe a 13 / 8 / 3 H de la torre. El volumen se hace subiendo celdas del terreno, así que el motor le dibuja caras y perspectiva sin primitivas nuevas.

## Hallazgos
1. Volumen vs billboard se distinguen: el pilar volumen muestra caras laterales y fuga de perspectiva al acercarse; el billboard se ve plano. De lejos casi no se nota la diferencia; el volumen se justifica en medio y cerca.
2. Hallazgo clave [verificado numéricamente con `make_cam`]: con encuadre a escala de héroe (14 %), un objeto a 13 H del héroe tiene la base en 0.13 del alto del cuadro y la cima sale del cuadro desde ~1.8 H; a 8 H, desde ~2.7 H; a 3 H, desde ~3.5 H. La torre de 4 H nunca se ve completa en ninguna toma. Por tanto la silueta completa de lejos no sale gratis con Cam 6: requiere un alejamiento (dolly/zoom) en la toma de landmark, o altura de landmark ≤ ~1.8 H a esa distancia.
3. El dosel del bosque tapa buena parte de la toma lejana: la visibilidad del landmark pide claro de visual (ya contemplado: tree clearing en Mirador).

## No verificado
- Que "alejarse deja ver más" se resuelva con zoom de cámara por toma o con encuadre ancho en zonas de landmark: decisión pendiente del usuario.
- Texturas por cara (contrato de pieza) y la clase por tipo de objeto del mapa viejo.
