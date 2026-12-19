"""Stage 3 VISTA DEL JUEZ: the sheets, with the overlay of what the estimator read on every panel and the table of the loop.
  python3 tools/vista/sheets.py [--loop tools/ui/out/vista_juez_y10/loop3]
One frame per panel: the judge's frame (1320x740, the 1323x742 shot cropped as the estimator crops it) | our greybox (the viewer's canvas, 1320x740) | our finished HD-2D (the chain of main trims 26 px per side: 1268x688);
the three are shown at the SAME size and scale, the judge and the greybox cropped by the same 26 px so that they cover the same field as the HD-2D frame.
  docs/crystallizers/03-stage/shots/vista_juez/y10/{greybox.png, hd2d.png, greybox_overlay.png, hoja.png}   our two panels (+ the table on the sheet); nothing third-party
  tools/ui/out/vista_juez_y10/juez/hoja_juez.png                                                         judge | greybox | HD-2D with overlays and the table (the judge shot is third-party: git-ignored)
Overlay: green = the line segments the fit used; magenta = the box of the hero; orange = the ellipse of the floor circle."""
import os, sys, json, base64, argparse, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..')); sys.path.insert(0, HERE)
ap = argparse.ArgumentParser(); ap.add_argument('--loop', default=os.path.join(ROOT, 'tools/ui/out/vista_juez_y10/loop3')); a = ap.parse_args()
OUT = os.path.join(ROOT, 'tools/ui/out/vista_juez_y10'); SON = os.path.join(OUT, 'sonda'); LOOP = os.path.abspath(a.loop)
DOC = os.path.join(ROOT, 'docs/crystallizers/03-stage/shots/vista_juez/y10'); os.makedirs(DOC, exist_ok=True); os.makedirs(os.path.join(OUT, 'juez'), exist_ok=True)
CROP = 26
import tabla as TB, estimar as E, cv2
T = TB.build(LOOP); json.dump(T, open(os.path.join(DOC, 'tabla.json'), 'w'), indent=1); open(os.path.join(DOC, 'tabla.md'), 'w').write(TB.markdown(T))
D = json.load(open(os.path.join(SON, 'f0.json'))); V = json.load(open(os.path.join(ROOT, 'data/vista_y10_remake.json'))); L = json.load(open(os.path.join(LOOP, 'loop.json')))
live = Image.frombytes('RGBA', (D['w'], D['h']), base64.b64decode(D['live'])).convert('RGB'); live.save(os.path.join(OUT, 'corr/live_uncropped.png'))
hd = Image.open(os.path.join(SON, 'f5/resplandor.png')).convert('RGB'); jp = os.path.join(OUT, 'juez/juez_3f_Y10.png')
box_hero = L['final_hero']['sprite']['box']; toma = json.load(open(os.path.join(ROOT, 'tools/vista/tomas/juez_3f_Y10.json')))
def overlay(img_path, hero, dst):
    r = E.estimate(cv2.imread(img_path, cv2.IMREAD_UNCHANGED), hero, boot=0, overlay=dst); return Image.open(dst).convert('RGB'), r
ov_j, rj = overlay(jp, toma['hero_box_px'], os.path.join(OUT, 'corr/ov_juez.png')) if os.path.exists(jp) else (None, None)
live_png = os.path.join(OUT, 'corr/live_uncropped.png')
ov_g, rg = overlay(live_png, box_hero, os.path.join(OUT, 'corr/ov_grey.png'))
hd_png = os.path.join(SON, 'f5/resplandor.png'); ov_h, rh = overlay(hd_png, None, os.path.join(OUT, 'corr/ov_hd.png'))
cr = lambda im: im.crop((CROP, CROP, im.size[0] - CROP, im.size[1] - CROP)) if im.size[0] > 1300 else im
grey, hd2 = cr(live), hd; assert grey.size == hd2.size == (1268, 688), (grey.size, hd2.size)
grey.save(os.path.join(DOC, 'greybox.png')); hd2.save(os.path.join(DOC, 'hd2d.png')); cr(ov_g).save(os.path.join(DOC, 'greybox_overlay.png'))
FONT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 14); MONO = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf', 13); BG = (30, 30, 38)
def wrap(t, w, f=FONT):
    ws, ls, c = t.split(' '), [], ''
    for x in ws:
        q = (c + ' ' + x).strip()
        if f.getlength(q) <= w - 6: c = q
        else: ls.append(c); c = x
    ls.append(c); return ls
def table_lines():
    ls = ['CLOSURE (final render re-read, boot %d) against what was asked        PROV tolerances: tools/vista/tolerancia.json' % T['boot']['render'], '%-34s %9s %9s %9s %8s %7s %s' % ('number', 'asked', 'initial', 'final', 'error', 'tol', 'in')]
    for r in T['rows']: ls.append('%-34s %9.4f %9.4f %9.4f %+8.4f %7g %s' % (r['label'][:34], r['judge'], r['initial'], r['render'], r['closure']['error'], r['closure']['tol'], 'yes' if r['closure']['inside'] else 'OUT'))
    ls += ['', 'FIDELITY (render against the judge; judge band = p05-p95 of %d refits)' % T['boot']['judge'], '%-34s %-22s %-22s %8s %s' % ('number', 'judge (band)', 'render (band)', 'diff', 'rule / in')]
    for r in T['rows']: ls.append('%-34s %-22s %-22s %+8.4f %s: %s' % (r['label'][:34], '%.4f (%.3f-%.3f)' % (r['judge'], *r['judge_band']), '%.4f (%.3f-%.3f)' % (r['render'], *r['render_band']), r['fidelity']['diff'], r['fidelity']['rule'], 'yes' if r['fidelity']['inside'] else 'OUT'))
    l = T['lean']; ls.append('%-34s %-22s %-22s %+8.2f %s: %s' % ('tilt of the verticals (deg, edge)', '%.2f (CI %.1f..%.1f n%d)' % (l['judge'], *l['judge_ci'], l['judge_n']), '%.2f (CI %.1f..%.1f n%d)' % (l['render'], *l['render_ci'], l['render_n']), l['diff'], l['rule'], 'yes' if l['inside'] else 'OUT')); return ls
def sheet(panels, title, path, PW, with_table=True):
    gap, cap = 8, 50; PH = round(PW * panels[0][0].size[1] / panels[0][0].size[0]); W = len(panels) * PW + (len(panels) + 1) * gap
    tl = table_lines() if with_table else []; th = 16 * len(tl) + 12 if tl else 0
    S = Image.new('RGB', (W, 44 + cap + PH + gap + th), BG); d = ImageDraw.Draw(S)
    [d.text((gap, 5 + 17 * i), l, fill=(235, 235, 240), font=FONT) for i, l in enumerate(wrap(title, W)[:2])]
    for k, (im, c) in enumerate(panels):
        x = gap + k * (PW + gap); S.paste(im.resize((PW, PH), Image.LANCZOS), (x, 44 + cap)); [d.text((x + 2, 44 + 2 + 16 * i), l, fill=(210, 210, 220), font=FONT) for i, l in enumerate(wrap(c, PW)[:3])]
    [d.text((gap, 44 + cap + PH + gap + 16 * i), l, fill=(225, 225, 230), font=MONO) for i, l in enumerate(tl)]
    S.save(path)
v = V['vista']
cg = 'our greybox: Y10, Cam 6, T off; pitch %.2f persK %.3f zScale %.3f hero %.4f feet %.3f / %.3f' % (v['pitch'], v['persK'], v['zScale'], v['heroFrac'], v['heroScreen'][0], v['heroScreen'][1])
ch = 'our finished HD-2D: the chain of main (F1 layers, F2 depth K=3, F3 P7 paint, focus 6 px, exposure + grading + bloom), no constant changed'
sheet([(cr(ov_g), cg + ' · overlay of what the estimator read'), (hd2, ch)], 'VISTA DEL JUEZ · Y10 · our two panels (same view, same size, same scale)', os.path.join(DOC, 'hoja.png'), 620)
if ov_j is not None:
    sheet([(cr(ov_j), 'the judge (third-party, not in the repo) · overlay of what the estimator read'), (cr(ov_g), cg + ' · overlay'), (hd2, ch)], 'VISTA DEL JUEZ · Y10 · judge | greybox | finished HD-2D · three frames of 1268x688 at the same scale (only in tools/ui/out)', os.path.join(OUT, 'juez/hoja_juez.png'), 560)
    sheet([(cr(Image.open(jp).convert('RGB').crop((3, 2, 1323, 742))), 'the judge, no overlay (the frame the estimator reads: the shot cropped by its black border, 3 px left, 2 px top)'), (grey, 'our greybox, no overlay'), (hd2, 'our finished HD-2D')], 'VISTA DEL JUEZ · Y10 · judge | greybox | finished HD-2D, clean (only in tools/ui/out)', os.path.join(OUT, 'juez/hoja_juez_limpia.png'), 560, with_table=False)
print('sheets ->', DOC)
