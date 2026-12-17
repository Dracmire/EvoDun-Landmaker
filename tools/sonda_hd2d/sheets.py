"""Stage 3 SONDA HD-2D: the sheets of the probe (Pillow). Reads SONDA_OUT (default tools/ui/out/sonda_hd2d/, made by run.js), writes docs/crystallizers/03-stage/shots/sonda_hd2d/<SONDA_SHEETS> (our own panels only)
and, for the judge's panel (a third-party image, never committed), <SONDA_OUT>/juez/. Usage: python3 tools/sonda_hd2d/sheets.py   (round 2: SONDA_OUT=tools/ui/out/sonda_hd2d_y10 SONDA_SHEETS=y10)"""
import json, os, base64
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.abspath(os.environ.get('SONDA_OUT') or os.path.join(ROOT, 'tools/ui/out/sonda_hd2d')); DOC = os.path.join(ROOT, 'docs/crystallizers/03-stage/shots/sonda_hd2d', os.environ.get('SONDA_SHEETS', ''))
os.makedirs(DOC, exist_ok=True)
M = json.load(open(os.path.join(OUT, 'medidas.json'))); ROOM = M['room']['name'] if isinstance(M.get('room'), dict) else str(M.get('room'))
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
def wrap(text, w):
    words, lines, cur = text.split(' '), [], ''
    for t in words:
        q = (cur + ' ' + t).strip()
        if FONT.getlength(q) <= w - 6: cur = q
        else: lines.append(cur); cur = t
    lines.append(cur); return lines
def sheet(rows, title, name, w=PW, gap=8, cap=42):
    ims = [[(fit(i, w), c) for (i, c) in r] for r in rows]; cols = max(len(r) for r in ims); ph = max(i.size[1] for r in ims for (i, c) in r)
    W = cols * w + (cols + 1) * gap; H = 48 + len(ims) * (ph + cap + gap) + gap; S = Image.new('RGB', (W, H + 18), BG); d = ImageDraw.Draw(S); [d.text((gap, 5 + 18 * li), ln, fill=(235, 235, 240), font=FONT) for li, ln in enumerate(wrap(title, W)[:2])]
    for ri, r in enumerate(ims):
        for ci, (i, c) in enumerate(r):
            x = gap + ci * (w + gap); y = 48 + ri * (ph + cap + gap); S.paste(i, (x, y + cap)); [d.text((x + 2, y + 2 + 18 * li), ln, fill=(210, 210, 220), font=FONT) for li, ln in enumerate(wrap(c, w)[:2])]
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
sheet([r1, r2, r3], 'F1 CAPAS · '+ROOM+' · %d slices; stack = frame: %d bytes differ; reversed order: %d differ; Z vs z-buffer: %s %% of %d px' % (F1['slices'], F1['identity_bytes_differing'], F1['reversed_bytes_differing'], F1['z_vs_zbuffer']['pct'], F1['z_vs_zbuffer']['covered']), 'f1_capas.png')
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
    rows.append([(load('f4/%s_foco_%s.png' % (tag, R)), '%s · focus %s' % (lab, 'OFF' if R == 0 else '%s px (max sigma %.1f px)' % (R, [o for o in f[tag]['outs'] if o['R'] == R][0]['sigma_max_px']))) for R in [o['R'] for o in f[tag]['outs']]])
sheet(rows, 'F4 HD-2D · F3 painted layers + A1 (K=3) + focus (depth of field per depth layer, minimum at the hero plane, hero sharp) · OFF = the F3 + F2 frame', 'f4_hd2d.png')
# ---- ROUND 2: the perspective sheet. Our panels: T off (the live canvas of the viewer with T switched off, hero included), T on (the declared table, the dump's F0), F4 final (focus 6 px, edges off, pose (0, 0)).
D0 = json.load(open(os.path.join(OUT, 'f0.json'))); mon, moff = D0['measOn'], D0['measOff']
off = Image.frombytes('RGBA', (moff['w'], moff['h']), base64.b64decode(D0['liveOff'])).convert('RGB'); off.save(os.path.join(OUT, 'f1/frame_page_Toff.png'))
def box(im, W, H):  # contain-fit into W x H (no distortion), letterbox in the background colour
    im = im.convert('RGB'); k = min(W / im.size[0], H / im.size[1]); r = im.resize((round(im.size[0] * k), round(im.size[1] * k)), Image.LANCZOS)
    c = Image.new('RGB', (W, H), (12, 12, 16)); c.paste(r, ((W - r.size[0]) // 2, (H - r.size[1]) // 2)); return c
PH = round(PW * moff['h'] / moff['w']); fo = [o for o in f['p00']['outs'] if o['R'] == 6][0]
def figs(m): return 'hero %.3f of the panel, feet %.3f from the top, tile depth/width %.2f' % (m['hero']['heightFrac'], m['hero']['feetFrac'], m['tile']['depthOverWidth'])
own = [(off, 'Cam 6, T off · ' + figs(moff)), (load('f1/frame_page.png'), 'Cam 6, T on (declared table of ' + ROOM + ') · ' + figs(mon)), (load('f4/p00_foco_6.png'), 'F4 final: A1 pose (0, 0) + focus 6 px (max sigma %.1f px), edges off (crop of 26 px a side)' % fo['sigma_max_px'])]
def sheet3(panels, title, path):
    gap, cap = 8, 60; W = len(panels) * PW + (len(panels) + 1) * gap; S = Image.new('RGB', (W, 48 + PH + cap + gap), BG); d = ImageDraw.Draw(S)
    [d.text((gap, 5 + 18 * li), ln, fill=(235, 235, 240), font=FONT) for li, ln in enumerate(wrap(title, W)[:2])]
    for k, (im, c) in enumerate(panels):
        x = gap + k * (PW + gap); S.paste(box(im, PW, PH), (x, 48 + cap)); [d.text((x + 2, 48 + 2 + 18 * li), ln, fill=(210, 210, 220), font=FONT) for li, ln in enumerate(wrap(c, PW)[:3])]
    S.save(path)
sheet3(own, 'PERSPECTIVA ' + ROOM + ' · same-size panels (contain-fit): Cam 6 T off | Cam 6 T on | F4 final. Measured, not required.', os.path.join(DOC, 'perspectiva.png'))
jp = os.path.join(OUT, 'juez/juez_3f_%s.png' % ROOM); os.makedirs(os.path.join(OUT, 'juez'), exist_ok=True)
if os.path.exists(jp):  # the judge's panel is third-party: this 4-panel sheet goes ONLY to tools/ui/out
    sheet3([(Image.open(jp), 'judge shot (third-party reference, read by eye: hero about 0.097, feet about 0.67, tile depth/width about 0.45)')] + own, 'PERSPECTIVA ' + ROOM + ' · judge | Cam 6 T off | Cam 6 T on | F4 final (same-size panels, contain-fit)', os.path.join(OUT, 'juez/hoja_perspectiva_4_paneles.png'))
json.dump({'room': ROOM, 'panel': [moff['w'], moff['h']], 'T_off': moff, 'T_on': mon, 'judge_by_eye': {'hero': 0.097, 'feet_from_top': 0.67, 'tile_depth_over_width': 0.45}}, open(os.path.join(DOC, 'perspectiva.json'), 'w'), indent=1)
print('sheets ->', DOC)
