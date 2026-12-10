<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v250.md | created_at: 2026-11-12T05:22:55.474556Z -->

# Design pass v250 — D1 respondida; dónde están las hojas; prompt del 3f (2026-11-12, 02:45)

Etiquetas: [U] usuario · [R] revisor (yo) · [Repo] código o docs en el repo · [CC] informe de CC.

## 1. Qué dijo [U] (02:20) [U]
- Sobre las hojas `tools/ui/out/m6/`: no sabe dónde están; pide la dirección completa.
- D1 (¿se mide sin el rojo?): «ok» → SÍ: la alarma D1 (billboards ≤ 30 %) se mide SIN la capa roja (overlay sin sustancia); sigue valiendo para azul y verde (suelo, muros y pilares con sustancia siguen siendo geometría 3D).

## 2. Dónde están las hojas [R]
- Informes de CC: «copia limpia de `main` (e882c5c) en `/tmp/m6n/wtC`» → hojas en `/tmp/m6n/wtC/tools/ui/out/m6/` (ruta de CC; es una copia desechable fuera del repo).
- El equipo de [U] es Windows (`dreifus`); una ruta `/tmp/...` implica que CC corre en WSL o similar. [R] no puede abrir esa ruta (su acceso al PC es solo la carpeta conectada `C:\Users\User\Downloads\viewer`, que contiene solo `BRUJULA_modo3.md`, `MVP_viewer_2dhd.md` y `refs_dq3_index.md`).
- Solución: pedir a CC que copie las hojas `p3e_*.png` a `C:\Users\User\Downloads\viewer\p3e\` (WSL: `/mnt/c/Users/User/Downloads/viewer/p3e/`) y diga la ruta real. El prompt del 3f lo pide también para `p3f_*`.

## 3. Prompt del 3f (el borde) [R]
`claude/stage_m6_paso3f_go.md`: añade SOLO el overlay rojo (y la sala lateral n143). Decisiones de [U] como regla (azul + verde; rojo overlay sin sustancia; D1 sin rojo). Hipótesis de [R] (caras de muro al norte, cimas al sur en el mapa viejo; columnas y pilastras como candidatos de pilares): se comprueba antes de construir. Tareas: (1) overlay puro: apagar el rojo devuelve el hash de V5 + V2; (2) medir bordes del verde por yaw y qué hay en el mapa viejo; (3) una regla de borde (parapeto bajo cercano; pilar alto sobre columnas / pilastras del mapa viejo en tramos cercanos y laterales; muro lejano como está); (4) n143: POI = cofre; (5) lecturas con criterio medido (rojo 15–40 %; verde visible / sin rojo ≥ 0,7; héroe visible ≥ 60 %; hash sin rojo = base); (6) diferencias a–e; (7) hojas y copia a la carpeta de Windows. Referencia del remake: rojo 27, 32, 35, 22, 35 % de pantalla; verde visible / sin rojo 0,78, 0,76, 0,96, 0,95, 0,77; separación de pilares 4,1–4,2 H, viga ~1 H, pilares ≥ 3 H, parapeto ≥ 1,2 H (a ojo).
Requiere que [U] vea las hojas p3e y diga si el verde se lee como el espacio crítico; el 3f se entrega ya, para pegar si el veredicto es bueno.

## 4. Pendiente
- [U] ve las hojas p3e (pedir a CC la copia) o las ve [R] tras la copia, y da su veredicto.
- [U] decide si se pega el 3f.
- Después: posición del héroe en e202; K = 4 / 5↔9.

► A095 · R1.3 · [U]: D1 (billboards ≤ 30 %) se mide sin la capa roja del primer plano (overlay sin sustancia) y sigue valiendo para azul y verde
