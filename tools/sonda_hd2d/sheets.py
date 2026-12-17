"""Stage 3 SONDA HD-2D: the sheets of the probe (Pillow). Reads tools/ui/out/sonda_hd2d/ (made by run.js), writes docs/crystallizers/03-stage/shots/sonda_hd2d/ (our own panels only)
and, for the judge's panel (a third-party image, never committed), tools/ui/out/sonda_hd2d/juez/. Usage: python3 tools/sonda_hd2d/sheets.py"""
import json, os
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'tools/ui/out/sonda_hd2d'); DOC = os.path.join(ROOT, 'docs/crystallizers/03-stage/shots/sonda_hd2d')
os.makedirs(DOC, exist_ok=True)
M = json.load(open(os.path.join(OUT, 'medidas.json')))
try: FONT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15)
except Exception: FONT = ImageFont.load_default()
BG = (30, 30, 38); PW = 584
def load(p): return Image.open(os.path.join(OUT, p))
def checker(w, h, s=12):
    im = Image.new('RGB', (w, h), (92, 92, 100)); d = ImageDraw.Draw(im)
    for y in range(0, h, s):
        for x in range(0, w, s):
            if ((x // s) + (y // s)) % 2: d.rectangle([x, y, x + s - 1, y + s - 1], fill=(118, 118, 126))
    return im
def fit(im, w=PW):
    if im.mode == 'RGBA':
        bg = checker(*im.size).convert('RGBA'); bg.alpha_composite(im); im = bg.convert('RGB')
    elif im.mode != 'RGB': im = im.convert('RGB')
    return im.resize((w, round(im.size[1] * w / im.size[0])), Image.LANCZOS)
def sheet(rows, title, name, w=PW, gap=8, cap=24):
    ims = [[(fit(i, w), c) for (i, c) in r] for r in rows]; cols = max(len(r) for r in ims); ph = max(i.size[1] for r in ims for (i, c) in r)
    W = cols * w + (cols + 1) * gap; H = 30 + len(ims) * (ph + cap + gap) + gap; S = Image.new('RGB', (W, H), BG); d = ImageDraw.Draw(S); d.text((gap, 7), title, fill=(235, 235, 240), font=FONT)
    for ri, r in enumerate(ims):
        for ci, (i, c) in enumerate(r):
            x = gap + ci * (w + gap); y = 30 + ri * (ph + cap + gap); S.paste(i, (x, y + cap)); d.text((x + 2, y + 3), c, fill=(210, 210, 220), font=FONT)
    S.save(os.path.join(DOC, name)); return S
def zimg(p):  # grey Z map -> a visible image (near = bright), no data = dark blue
    g = load(p).convert('L'); im = Image.merge('RGB', (g, g, g)); px = im.load(); gp = g.load()
    for y in range(g.size[1]):
        for x in range(g.size[0]):
            if gp[x, y] == 0: px[x, y] = (20, 20, 50)
    return im
F1, F2, F3, F4 = M['F1'], M['F2'], M['F3'], M['F4']
# ---- F1
cl = ['piso', 'muros', 'barandas', 'pilares']
r1 = [(load('f1/frame_page.png'), 'F0: the panel of the viewer (canvas, hero by drawHero)'), (load('f1/frame_F0r.png'), 'F0r: the probe\'s raster of the same paint list'), (zimg('f1/z_visible.png'), 'Z of the visible polygon (grey = near)')]
r2 = [(load('f1/%s.png' % c), 'layer %s (full footprint, %d px; %d visible)' % (c, F1['perClass'][i]['footprint'], F1['perClass'][i]['visible'])) for i, c in enumerate(cl[:3])]
r3 = [(load('f1/%s.png' % cl[3]), 'layer pilares (%d px; %d visible)' % (F1['perClass'][3]['footprint'], F1['perClass'][3]['visible'])), (load('f1/heroe.png'), 'layer héroe (%d px)' % F1['hero_px']), (zimg('f1/piso_z.png'), 'Z of the layer piso (full footprint)')]
sheet([r1, r2, r3], 'F1 CAPAS · h24 · %d slices; stack = frame: %d bytes differ; reversed order: %d differ; Z vs z-buffer: %s %% of %d px' % (F1['slices'], F1['identity_bytes_differing'], F1['reversed_bytes_differing'], F1['z_vs_zbuffer']['pct'], F1['z_vs_zbuffer']['covered']), 'f1_capas.png')
# ---- F2
P = {tuple(p['pose']): p for p in F2['poses']}
rows = []
for ty in (-1, 0, 1):
    rows.append([(load('f2/pose_%d_%d.png' % (tx, ty)), 'pose (%d, %d) K=3 · P4 holes %.2f %% (%d grieta, %d ancho, %d with data behind)' % (tx, ty, P[(tx, ty)]['p4']['pct'], P[(tx, ty)]['p4']['grieta'], P[(tx, ty)]['p4']['ancho'], P[(tx, ty)]['p4']['withData'])) for tx in (-1, 0, 1)])
rows.append([(load('f2/K%d.png' % k['K']), 'pose (1, 0) · K=%d' % k['K']) for k in F2['K']])
rows.append([(load('f2/halo_%s.png' % h['halo']), 'pose (1, 0) · halo %+.1f' % h['halo']) for h in F2['halo']])
sheet(rows, 'F2 PROFUNDIDAD · A1 unchanged over the flat frame and its Z · K=3 grid, K=2/3/4 row, signed halo row (halo 0 in the grid)', 'f2_poses.png')
S = {tuple(s['pose']) + (s['halo'],): s for s in F2['still']}
rows = [[(load('f2/still_%d_%d.png' % (tx, ty)), 'still · pose (%d, %d) halo -0.4 · shadow %.2f %%' % (tx, ty, S[(tx, ty, -0.4)]['shadowPct'])) for tx in (-1, 0, 1)] for ty in (-1, 0, 1)]
rows.append([(load('f2/still_1_0_halo+0.4.png'), 'still · pose (1, 0) halo +0.4 · light edge %.2f %%' % S[(1, 0, 0.4)]['rimPct'])])
sheet(rows, 'F2 (second mode) STILL SCENE · E.s5.still.layer through an adapter: the scene stays, the pose tilts the shadow / the edge', 'f2_still.png')
# ---- F3
rows = [[(load('f3/frame_pintado.png'), 'F3 painted frame (PT.MAT; hero as the page)'), (load('f1/frame_page.png'), 'F0 (for comparison)'), (load('f3/muros.png'), 'muros alone (full footprint)')],
        [(load('f3/piso.png'), 'piso alone'), (load('f3/barandas.png'), 'barandas alone'), (load('f3/pilares.png'), 'pilares alone')]]
sheet(rows, 'F3 PINTURA · P7 materials (frozen) on the layers · unpainted covered pixels: %d of %d; painted layers stacked = painted frame: %d bytes differ' % (F3['unpainted_px'], F3['covered_px'], F3['painted_stack_vs_painted_frame_bytes_differing']), 'f3_pintura.png')
# ---- F4
f = {fr['tag']: fr for fr in F4['frames']}
rows = []
for tag, lab in (('p00', 'pose (0, 0), halo 0'), ('p10_halo', 'pose (1, 0), halo +0.4')):
    rows.append([(load('f4/%s_foco_%s.png' % (tag, R)), '%s · focus %s' % (lab, 'OFF' if R == 0 else '%s px' % R)) for R in (0, 1.5, 3)])
sheet(rows, 'F4 HD-2D · F3 painted layers + A1 (K=3) + focus (depth of field per depth layer, minimum at the hero plane, hero sharp) · OFF = the F3 + F2 frame', 'f4_hd2d.png')
# ---- judge's panel: only in tools/ui/out (third-party image, never committed)
jp = os.path.join(OUT, 'juez/juez_3f_H24.png')
if os.path.exists(jp):
    judge = Image.open(jp).convert('RGB'); a = load('f1/frame_page.png').convert('RGB'); b = load('f4/p00_foco_1.5.png').convert('RGB'); w = 520
    ims = [(judge, 'judge (third-party reference, not in the repo)'), (a, 'F0: Stage 3 h24 as the viewer opens it'), (b, 'sonda HD-2D (F4, pose 0, focus 1.5 px)')]; ims = [(i.resize((w, round(i.size[1] * w / i.size[0])), Image.LANCZOS), c) for i, c in ims]
    H = max(i.size[1] for i, c in ims) + 60; S3 = Image.new('RGB', (3 * w + 32, H), BG); d = ImageDraw.Draw(S3)
    for k, (i, c) in enumerate(ims): S3.paste(i, (8 + k * (w + 8), 40)); d.text((10 + k * (w + 8), 12), c, fill=(220, 220, 230), font=FONT)
    S3.save(os.path.join(OUT, 'juez/hoja_juez_3_paneles.png'))
print('sheets ->', DOC)
