"""Stage 3 VISTA DEL JUEZ, part E: the two OWN panels (greybox | finished HD-2D) of the Y10 view of the remake, and the sheet with the judge shot beside them.
  python3 tools/vista/sheets.py
Reads tools/ui/out/vista_juez_y10/sonda/ (tools/vista/dump_f0_vista.js + tools/sonda_hd2d/run.js, unchanged) and writes
  docs/crystallizers/03-stage/shots/vista_juez/y10/{greybox.png, hd2d.png, hoja.png}  (our own panels only: nothing third-party is stored in the repo),
  tools/ui/out/vista_juez_y10/juez/hoja_juez.png                                       (judge shot | greybox | finished HD-2D; third-party image, git-ignored).
The greybox panel is the viewer's canvas (the floor medallion included), cropped by the same 26 px as the HD-2D frame (the depth effect trims its border)."""
import os, json, base64
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); OUT = os.path.join(ROOT, 'tools/ui/out/vista_juez_y10'); SON = os.path.join(OUT, 'sonda')
DOC = os.path.join(ROOT, 'docs/crystallizers/03-stage/shots/vista_juez/y10'); os.makedirs(DOC, exist_ok=True); os.makedirs(os.path.join(OUT, 'juez'), exist_ok=True)
CROP = 26
D = json.load(open(os.path.join(SON, 'f0.json'))); V = json.load(open(os.path.join(ROOT, 'data/vista_y10_remake.json')))
live = Image.frombytes('RGBA', (D['w'], D['h']), base64.b64decode(D['live'])).convert('RGB')
grey = live.crop((CROP, CROP, D['w'] - CROP, D['h'] - CROP)); hd = Image.open(os.path.join(SON, 'f5/resplandor.png')).convert('RGB')
assert grey.size == hd.size, (grey.size, hd.size)
grey.save(os.path.join(DOC, 'greybox.png')); hd.save(os.path.join(DOC, 'hd2d.png'))
FONT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15); BG = (30, 30, 38)
def wrap(t, w):
    ws, ls, c = t.split(' '), [], ''
    for x in ws:
        q = (c + ' ' + x).strip()
        if FONT.getlength(q) <= w - 6: c = q
        else: ls.append(c); c = x
    ls.append(c); return ls
def sheet(panels, title, path, PW=640):
    gap, cap = 8, 48; PH = round(PW * panels[0][0].size[1] / panels[0][0].size[0]); W = len(panels) * PW + (len(panels) + 1) * gap; S = Image.new('RGB', (W, 44 + PH + cap + gap), BG); d = ImageDraw.Draw(S)
    [d.text((gap, 5 + 18 * i), l, fill=(235, 235, 240), font=FONT) for i, l in enumerate(wrap(title, W)[:2])]
    for k, (im, c) in enumerate(panels):
        x = gap + k * (PW + gap); S.paste(im.resize((PW, PH), Image.LANCZOS), (x, 44 + cap)); [d.text((x + 2, 44 + 2 + 17 * i), l, fill=(210, 210, 220), font=FONT) for i, l in enumerate(wrap(c, PW)[:2])]
    S.save(path)
v = V['vista']; six = V['shot']['six']
own = [(grey, 'greybox: Y10, Cam 6, T off, vista of the remake (pitch %.2f, persK %.3f, zScale %.3f, hero %.4f, feet %.3f / %.3f)' % (v['pitch'], v['persK'], v['zScale'], v['heroFrac'], v['heroScreen'][0], v['heroScreen'][1])),
       (hd, 'finished HD-2D by the pipeline of main: F1 layers, F2 depth K=3, F3 P7 paint, focus 6 px, exposure + grading + bloom; no constant changed')]
sheet(own, 'VISTA DEL JUEZ · Y10 · our two panels (same view, same size)', os.path.join(DOC, 'hoja.png'))
jp = os.path.join(OUT, 'juez/juez_3f_Y10.png')
if os.path.exists(jp):
    sheet([(Image.open(jp).convert('RGB'), 'judge shot (third-party, not in the repo)')] + own, 'VISTA DEL JUEZ · Y10 · judge | greybox | finished HD-2D (only in tools/ui/out)', os.path.join(OUT, 'juez/hoja_juez.png'), PW=520)
print('sheets ->', DOC)
