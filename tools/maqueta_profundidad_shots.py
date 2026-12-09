#!/usr/bin/env python3
"""P4 G6: stitch the raw panels of tools/measure_maqueta5f_profundidad_shots.js into labelled sheets (Pillow) and draw the tables.
Usage: maqueta_profundidad_shots.py RAWDIR PACKDIR OUTDIR  (RAWDIR holds index.json + the .rgb panels; PACKDIR is the depth pack folder; the PNGs go to OUTDIR)"""
import csv, json, pathlib, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
raw, pack, out = (pathlib.Path(a) for a in sys.argv[1:4]); out.mkdir(parents=True, exist_ok=True)
idx = json.loads((raw / 'index.json').read_text()); P = {p['name']: p for p in idx['panels']}
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf', 13); FB = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf', 16)
def load(name):
    p = P[name]; return Image.fromarray(np.fromfile(raw / (name + '.rgb'), np.uint8).reshape(p['h'], p['w'], 3))
def sheet(panels, cols, title, lines=(), pad=8, head=0):
    """panels: [(Image, caption)] -> one image, `cols` columns"""
    cw = max(i.width for i, _ in panels); ch = max(i.height for i, _ in panels) + 22
    rows = (len(panels) + cols - 1) // cols; hh = 28 + 18 * len(lines) + head
    S = Image.new('RGB', (cols * (cw + pad) + pad, hh + rows * (ch + pad) + pad), (250, 250, 250)); d = ImageDraw.Draw(S)
    d.text((pad, 6), title, fill=(0, 0, 0), font=FB)
    for k, l in enumerate(lines): d.text((pad, 28 + 18 * k), l, fill=(40, 40, 40), font=F)
    for k, (im, cap) in enumerate(panels):
        x = pad + (k % cols) * (cw + pad); y = hh + pad + (k // cols) * (ch + pad); d.text((x, y), cap, fill=(0, 0, 0), font=F); S.paste(im, (x, y + 20))
    return S
# 1. w in false colour per layer (+ the fused frame), with the colour bar
lo, hi = idx['wRange']; bar = Image.fromarray(np.tile(np.linspace(0, 255, 400, dtype=np.uint8)[None, :, None], (14, 1, 3)))
S = [(load('w_' + n), 'w ' + n + (' (labels: no buffer of its own, same w as piso)' if n == 'piso' else '')) for n in ('fused', 'piso', 'muros', 'escaleras', 'pilares')]
# the bar uses the same ramp as the node script
stops = np.array([[68, 1, 84], [59, 82, 139], [33, 145, 140], [94, 201, 98], [253, 231, 37]], float); t = np.linspace(0, 1, 400) * 4; i = np.minimum(t.astype(int), 3); f = (t - i)[:, None]; col = (stops[i] + (stops[i + 1] - stops[i]) * f).astype(np.uint8)
bar = Image.fromarray(np.tile(col[None], (14, 1, 1)))
im = sheet(S, 3, f'w (= -T.w, near = smaller) in false colour per layer, half scale, one colour scale for all  [{lo:.2f} (violet, near) .. {hi:.2f} (yellow, far)]'); im.paste(bar, (8, 24)); im.save(out / 'w_falso_color.png', optimize=True)
# 2. the cajones alone on a neutral background, one sheet per partition
for p in idx['partitions']:
    panels = []
    for k, b in enumerate(p['boxes']):
        lo_, hi_ = b['lo'], b['hi']; rng = f"w {'-inf' if lo_ is None else format(lo_, '.2f')} .. {'+inf' if hi_ is None else format(hi_, '.2f')}" if p['id'] != 'capa' else 'one layer'
        panels.append((load(f"cajon_{p['id']}_{k}"), f"{b['name']}  {rng}  {b['pct']:.2f} % of the painted pixels"))
    sheet(panels, 3 if len(panels) > 3 else len(panels), f"cajones {p['id']}: {p['name']}", ['each cajon alone on a neutral background (0.4 scale); colour = the fused frame of main; nothing is chosen: five partitions side by side']).save(out / f"cajones_{p['id']}.png", optimize=True)
# 3. one sheet per room: pose 0 and the four extreme poses, holes in two colours
rooms = sorted({p['room'] for p in idx['panels'] if p['kind'] == 'room'})
for r in rooms:
    pa = [P[f'room{r}_p0']] + [q for q in idx['panels'] if q['kind'] == 'room' and q['room'] == r and q['pose'] != [0, 0]]
    panels = [(load(q['name']), f"pose ({q['pose'][0]}, {q['pose'][1]})" + ('' if q['pose'] == [0, 0] else f"  holes {q['holePx']} px = {100 * q['holePx'] / max(1, q['silhouettePx']):.2f} % of the room")) for q in pa]
    q1 = pa[1]; lines = [f"room {r}  function: {q1['fn']}  Zh {q1['Zh']}  Kc {q1['Kc']}   cyan = a hidden fragment of the maqueta lands there (data behind), magenta = no data; only the holes inside the room are marked (no fill)"]
    for q in pa[1:]: lines.append(f"  pose ({q['pose'][0]}, {q['pose'][1]}): grieta {q['grietaDatos']} with data / {q['grietaSinDatos']} no data; ancho {q['anchoDatos']} with data / {q['anchoSinDatos']} no data")
    sheet(panels, 3, f'room {r}: the displaced frame at the extreme poses of the wide range (nearest wins, the same splat as the measure)', lines).save(out / f'sala_{r:02d}.png', optimize=True)
# 4. the tables
def table(rows, cols, title, w_=None):
    cells = [cols] + [[str(c) for c in r] for r in rows]; wd = [max(len(c[k]) for c in cells) for k in range(len(cols))]
    lines = ['  '.join(c[k].ljust(wd[k]) for k in range(len(cols))) for c in cells]; return [title] + lines + ['']
txt = []
j = lambda f: json.loads((pack / f).read_text()); man = j('manifest.json')
for pt in man['partitions']:
    st = list(csv.DictReader(open(pack / f"cajones/cajones_{pt['id']}_estadisticas.csv"))); rs = list(csv.DictReader(open(pack / f"cajones/cajones_{pt['id']}_residuo.csv")))
    def res(box, tx, ty):
        r = [x for x in rs if x['box'] == box and x['tx'] == tx and x['ty'] == ty]; return f"{float(r[0]['max_px']):.1f} / {float(r[0]['p95_px']):.1f}"
    txt += table([[s['box'], f"{s['w_lo'] or '-inf'} .. {s['w_hi'] or '+inf'}", s['elements'], s['pct_pixels'], s['pct_fragments_hidden'], s['layers'], res(s['box'], '1.5', '0'), res(s['box'], '-1.5', '-1')] for s in st],
                 ['cajon', 'w interval', 'elements', '% px', '% hidden', 'layers (elements)', 'resid (1.5,0) max/p95', 'resid (-1.5,-1) max/p95'], f"1. partition {pt['id']}: {pt['name']}")
h = j('huecos/huecos.json'); agg = {}
for r in h['records']:
    if r['variant'] != 'primary': continue
    a = agg.setdefault(tuple(r['pose']), [0] * 6); a[0] += r['silhouettePx']; a[1] += r['holePx']; a[2] += r['grietaDatos']; a[3] += r['grietaSinDatos']; a[4] += r['anchoDatos']; a[5] += r['anchoSinDatos']
txt += table([[f'({p[0]}, {p[1]})', a[0], a[1], f'{100 * a[1] / a[0]:.3f}', a[2], a[3], a[4], a[5]] for p, a in sorted(agg.items())], ['pose', 'room px', 'hole px', '% of the room px', 'grieta data', 'grieta none', 'ancho data', 'ancho none'], '2. holes, Zh = hero plane, summed over the 29 rooms (no fill)')
s = j('saltos/saltos.json'); txt += table([[k, v['pairs'], v['edges']] for k, v in sorted(s['byPair'].items(), key=lambda x: -x[1]['edges'])], ['layer pair', 'element pairs', 'px edges'], f"3. jumps |dln Z| > 0.04 at pose 0 ({s['total']} pairs)")
txt += table([[k, v] for k, v in s['creases'].items()], ['layers | transition', 'px edges'], '3. creases: top <-> south / top <-> east transitions of the face buffer')
z = j('cierres/z_pase_vs_w.json'); txt += table([[r['object'], r['dZ_pass_today'], r['dZ_exact_w'], r['error'], f"{r['errorPct']}", r['pxAtPose15']] for r in z['rows']], ['object', 'dZ today', 'dZ exact w', 'error', '% error', 'px at pose 1.5'], '4.1 the Z of the pass today (row c, ZH 3.0) against the exact w (T.fwd, row fondo)')
txt += ['4.1 ZH 3.0 vs 1/cos71 = %.6f: %.4f %% (claimed <= 0.7 %%: %s)' % (z['claim']['oneOverCos71'], z['claim']['relativeDifferencePct'], 'holds' if z['claim']['holds'] else 'does NOT hold'), '    height-to-ground gain: today %s, exact %s' % (z['claim']['heightToGroundGain']['passToday_row_c'], z['claim']['heightToGroundGain']['exact_row_fondo'])]
wd = max(len(l) for l in txt) * 8 + 24; T = Image.new('RGB', (wd, 18 * len(txt) + 20), (255, 255, 255)); d = ImageDraw.Draw(T)
for k, l in enumerate(txt): d.text((10, 8 + 18 * k), l, fill=(0, 0, 0), font=F)
T.save(out / 'tablas.png', optimize=True); print('sheets:', len(list(out.glob('*.png'))), '->', out)
