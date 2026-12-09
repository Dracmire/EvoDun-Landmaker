#!/usr/bin/env python3
"""P2 captures (measurement captures, not controls, not in the viewer). Usage: maqueta_pauta_shots.py RAWDIR OUTDIR
RAWDIR = what tools/measure_maqueta5f_pauta.js wrote (frame.rgba/.json, captures.json). OUTDIR gets:
  modelo1_solo.png            the CONTROL image: the whole frame of the converted maqueta as drawn today (no decision layers, no overlays), reduced by 1/2, plus a bar beside it
                              that is H (the hero, 4 cells = 32 px at 1:1) at the same reduction (16 px here)
  cap_<group>_<centro|pegado>.png   a crop of the frame (1:1) with the three screens (f = 0.10 red, 0.14 yellow, 0.19 cyan) as rectangles and the 16 x 32 px hero marker (white outline)
  tabla_X4_X5_X6.png          table 1.2a of the pairs X4-X5, X5-X6, X4-X6
The region outside the frame is drawn in dark violet (it is NOT void)."""
import json, pathlib, sys
from PIL import Image, ImageDraw, ImageFont
raw = pathlib.Path(sys.argv[1]); out = pathlib.Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
m = json.loads((raw / 'frame.json').read_text()); fr = Image.frombytes('RGBA', (m['w'], m['h']), (raw / 'frame.rgba').read_bytes()).convert('RGB')
cap = json.loads((raw / 'captures.json').read_text()); ox, oy = cap['origin']; H = cap['H_px']; hw, hh = cap['heroMarker']
def font(sz):
    try: return ImageFont.load_default(size=sz)
    except TypeError: return ImageFont.load_default()
# 1. the control image
S = 0.5; w, h = int(m['w'] * S), int(m['h'] * S); small = fr.resize((w, h), Image.LANCZOS); BAR = 36
ctl = Image.new('RGB', (w + BAR, h), (15, 12, 25)); ctl.paste(small, (0, 0)); d = ImageDraw.Draw(ctl); bh = round(H * S); d.rectangle([w + 12, 20, w + 24, 20 + bh], fill=(235, 235, 235))
ctl.save(out / 'modelo1_solo.png'); print('png modelo1_solo', ctl.size, 'scale', S, 'bar px', bh)
# 2. the captures
COL = {0.10: (255, 70, 70), 0.14: (255, 215, 0), 0.19: (0, 220, 235)}; OUTSIDE = (40, 22, 60)
for g in cap['groups']:
    for pos in ('centro', 'pegado'):
        shots = [s for s in g['shots'] if s['pos'] == pos]; x0 = min(s['screen']['x0'] for s in shots) - 12; y0 = min(s['screen']['y0'] for s in shots) - 12
        x1 = max(s['screen']['x0'] + s['screen']['w'] for s in shots) + 12; y1 = max(s['screen']['y0'] + s['screen']['h'] for s in shots) + 12
        im = Image.new('RGB', (x1 - x0, y1 - y0), OUTSIDE); fx0, fy0 = max(x0, ox), max(y0, oy); fx1, fy1 = min(x1, ox + m['w']), min(y1, oy + m['h'])
        if fx1 > fx0 and fy1 > fy0: im.paste(fr.crop((fx0 - ox, fy0 - oy, fx1 - ox, fy1 - oy)), (fx0 - x0, fy0 - y0))
        d = ImageDraw.Draw(im)
        for s in shots:
            r = s['screen']; c = COL[s['f']]; d.rectangle([r['x0'] - x0, r['y0'] - y0, r['x0'] - x0 + r['w'] - 1, r['y0'] - y0 + r['h'] - 1], outline=c, width=2)
        fx, fy = shots[0]['feet']; d.rectangle([fx - x0 - hw / 2, fy - y0 - hh, fx - x0 + hw / 2, fy - y0], outline=(255, 255, 255), width=1)
        name = 'cap_%s_%s.png' % (g['name'], pos); im.save(out / name); print('png', name, im.size)
# 3. the table 1.2a of X4-X5-X6
rows = cap['table']; F = font(15); cols = ['pair', 'n', 'open', '% open', 'hard', '% hard', 'width min/med/max', 'height (cells) min/med/max', 'height (H) min/med/max']
def sub(o): return '-' if not o else '%g/%g/%g' % (o['min'], o['median'], o['max'])
data = [['X%d-X%d' % (r['a'], r['b']), r['n'], r['open'], '%.1f' % r['pctOpen'], r['hard'], '%.1f' % r['pctHard'], sub(r['width']), sub(r['heightCells']), sub(r['heightH'])] for r in rows]
cw = [70, 40, 50, 60, 50, 60, 150, 190, 190]; W = sum(cw) + 20; Hh = 20 + 26 * (len(data) + 2); im = Image.new('RGB', (W, Hh), (250, 250, 250)); d = ImageDraw.Draw(im)
for rr, line in enumerate([cols] + data):
    x = 10
    for c, v in enumerate(line): d.text((x, 12 + 26 * rr), str(v), fill=(0, 0, 0), font=F); x += cw[c]
d.text((10, 12 + 26 * (len(data) + 1)), 'run = walkable cell of A, k wall cells (k <= 6), walkable cell of B; k = 0 is a contact (open or closed by a rail). Measures, no verdict.', fill=(90, 90, 90), font=font(12))
im.save(out / 'tabla_X4_X5_X6.png'); print('png tabla_X4_X5_X6', im.size)
