# Prompt para CC: tipos de pilar legibles y barandas de media altura en la maqueta (borrador, 16 de diciembre de 2026)

**No se lanza sin el go de [U].** Se pega en CC con el go (`go_stage3_maqueta_tipos_barandas.md`; copia en el proyecto EvoDun como `claude/stage3_maqueta_tipos_barandas_go.md`).

```
Lee y ejecuta el go: stage3_maqueta_tipos_barandas_go.md (proyecto EvoDun,
claude/stage3_maqueta_tipos_barandas_go.md). Base: main actual (di el hash).

Qué pide, en dos líneas: en la vista de la maqueta de Stage 3 (src/s3/maqueta.js) (1) pintar
los tres tipos de pilar (simple / medio / doble) con tonos distintos, y (2) pintar las 373
barandas de los datos como muro corto de 0.75 H, que hoy no se pintan. Dos interruptores,
encendidos por defecto en los ejemplos de maqueta; con ambos apagados, píxeles de main.

Verifica el hallazgo antes de construir: los datos de los pilares son idénticos en
pilares_v46.csv, proto_maqueta_5f.json y capas_pack; la vista los pinta con una sola paleta.
Si el significado del campo `lado` de las barandas no se puede leer de los datos y el código,
PARA y dime.

REGLAS DURAS: las del go. La maqueta congelada y src/s5/maqueta*.js no cambian (sha256 igual);
render.js, stage.js y objects.js no se tocan; PR abierto SIN merge; commits como Dracmire sin
firmas de Claude; si una prueba falla dos veces, PARA y dime si el fallo está en el código o en
la prueba. Sin veredicto: decide [U] mirando las hojas.
```
