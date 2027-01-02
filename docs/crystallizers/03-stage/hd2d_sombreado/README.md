# HD-2D shaded rooms (Stage 3)

The deep throne room of Aliahan with flat tones, round shapes, torch light from a 2D normal map and camera v2, plus the technique
variants (box / A / B / C) of four scenes. The detailed report, in Spanish, is [`INFORME.md`](INFORME.md): method, formulas,
parameters, how to replicate, results, limits and what was not verified.

## See it

Open `dist/viewer.html`, mode **Stage**, example **Trono de Aliahan (sombreada)**. Arrows move the hero; keys 1-6 switch the passes.

## Rebuild it (from the repository root)

```
D=docs/crystallizers/03-stage/hd2d_sombreado/replicadores
python3 -I $D/sala_larga.py                                     # numpy, scipy
node $D/gen_modos.js
python3 tools/build.py
NODE_PATH=$(npm root -g) node $D/capturar.js /tmp/shots         # playwright + chromium, about 10 min
python3 $D/comparar.py /tmp/shots                               # pillow
```

## Contents

| Path | What it is |
|---|---|
| `INFORME.md` | the report |
| `replicadores/sala_larga.py` | builds `data/stage3_sala_trono_larga.json` from `data/stage3_sala_trono.json` (extension, props by rule, round shapes) |
| `replicadores/gen_modos.js` | builds `data/packs_modos.js` (15 scenes) |
| `replicadores/capturar.js`, `comparar.py` | screenshots and pixel check |
| `replicadores/hojas.py` | the sheets of `resultados/` |
| `resultados/*.png` | sheets: passes, walk, technique variants, contour on / off (own renders only, 256 colours) |
| `resultados/referencia/sala_sombreada.png` | full-resolution reference shot of the approved room |
| `resultados/hashes.json` | hashes of the 26 shots (Chromium 159, 1500 x 900, first 48 rows ignored) |
