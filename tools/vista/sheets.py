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
import tabla as TB, estimar as E, cv2, shutil
# R3: our final render and the estimator's reading of it live in the repo (the table of the render is rebuilt from them); only the judge's reading stays in tools/ui/out
shutil.copy(os.path.join(LOOP, 'render_final.png'), os.path.join(DOC, 'render_final.png')); shutil.copy(os.path.join(LOOP, 'render_final.json'), os.path.join(DOC, 'render_final.json'))
T = TB.build(LOOP, render_dir=DOC); json.dump(T, open(os.path.join(DOC, 'tabla.json'), 'w'), indent=1); open(os.path.join(DOC, 'tabla.md'), 'w').write(TB.markdown(T))
D = json.load(open(os.path.join(SON, 'f0.json'))); V = json.load(open(os.path.join(ROOT, 'data/vista_y10_remake.json'))); L = json.load(open(os.path.join(LOOP, 'loop.json')))
live = Image.frombytes('RGBA', (D['w'], D['h']), base64.b64decode(D['live'])).convert('RGB'); live.save(os.path.join(OUT, 'corr/live_uncropped.png'))
hd = Image.open(os.path.join(SON, 'f5/resplandor.png')).convert('RGB'); jp = os.path.join(OUT, 'juez/juez_3f_Y10.png')
box_hero = L['final_hero']['sprite']['box']; toma = json.load(open(os.path.join(ROOT, 'tools/vista/tomas/juez_3f_Y10.json')))
def overlay(img_path, hero, dst, edges=None):
    r = E.estimate(cv2.imread(img_path, cv2.IMREAD_UNCHANGED), hero, boot=0, overlay=dst); im = Image.open(dst).convert('RGB')
    if edges:   # the long edges the verticals row judges (frame coordinates of the estimator's crop): cyan, the robust outlier circled in red
        d = ImageDraw.Draw(im)
        for e in edges:
            t = np.tan(np.radians(e['lean_deg'])); h = e['len_px'] / 2; x, y = e['x_px'], e['y_px']
            d.line([(x + h * t, y - h), (x - h * t, y + h)], fill=(0, 255, 255), width=3)
            if e['outlier']: d.ellipse([x - 22, y - h - 8, x + 22, y + h + 8], outline=(255, 40, 40), width=3)
    return im, r
ov_j, rj = overlay(jp, toma['hero_box_px'], os.path.join(OUT, 'corr/ov_juez.png'), T['verticals']['edges']['judge']['edges']) if os.path.exists(jp) else (None, None)
live_png = os.path.join(OUT, 'corr/live_uncropped.png')
ov_g, rg = overlay(live_png, box_hero, os.path.join(OUT, 'corr/ov_grey.png'), T['verticals']['edges']['render']['edges'])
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
    ls = ['CLOSURE (final render re-read, boot %d) against what was asked        PROV tolerances: tools/vista/tolerancia.json' % T['boot']['render'], '%-44s %9s %9s %9s %8s %7s %s' % ('number', 'asked', 'initial', 'final', 'error', 'tol', 'in')]
    for r in T['rows']: ls.append('%-44s %9.4f %9.4f %9.4f %+8.4f %7g %s' % ((r['id'] + ' [input datum, not fidelity]') if r['id'] in TB.HERO else r['label'][:44], r['judge'], r['initial'], r['render'], r['closure']['error'], r['closure']['tol'], 'yes' if r['closure']['inside'] else 'OUT'))
    ls += ['', 'FIDELITY (render against the judge; judge band = p05-p95 of %d refits)' % T['boot']['judge'], '%-44s %-26s %-26s %8s %s' % ('number', 'judge (band)', 'render (band)', 'diff', 'rule / in')]
    for r in T['rows']:
        if r['fidelity']: ls.append('%-44s %-26s %-26s %+8.4f %s: %s' % (r['label'][:44], '%.4f (%.3f-%.3f)' % (r['judge'], *r['judge_band']), '%.4f (%.3f-%.3f)' % (r['render'], *r['render_band']), r['fidelity']['diff'], r['fidelity']['rule'], 'yes' if r['fidelity']['inside'] else 'OUT'))
    V = T['verticals']; a, b = V['derived'], V['edges']; js, rs, rw = b['judge']['all'], b['render']['all'], b['render']['without_outliers']
    ls.append('%-44s %-26s %-26s %+8.2f %s: %s' % ('verticals (a) derived lean at the edge (deg)', '%.2f' % a['judge'], '%.2f' % a['render'], a['diff'], a['rule'], 'yes' if a['inside'] else 'OUT'))
    f = lambda d: 'n %d mean %+.2f rms %.2f max %.2f, %d of %d inside' % (d['n'], d['mean'], d['rms'], d['max'], d['inside'], d['n'])
    ls.append('verticals (b) long edges (>= 0.08 H), residual to each image\'s pinhole, deg. Two readings:')
    ls.append('    MEDIAN (PROV, chosen after seeing the result): median abs residual of the render <= 1 deg -> %s' % ('yes' if b['inside'] else 'OUT'))
    ls.append('    STRICT (every long edge <= 1 deg) -> %s%s' % ('yes' if b['strict_all_inside'] else 'OUT', (' (' + ', '.join('x%.0f' % e['x_px'] for e in b['render']['edges'] if not e['inside']) + ' outside)') if not b['strict_all_inside'] else ''))
    ls += ['    judge  %s' % f(js), '    render %s' % f(rs), '    render without its %d robust outlier (x863, red circle; reported, not used for the mark): %s' % (b['render']['n_outliers'], f(rw))]
    g = V['regression']; ls.append('info (not marked): regression of the lean on x: judge %.2f (CI %.1f..%.1f, n%d, %d left), render %.2f (CI %.1f..%.1f, n%d, %d left).' % (g['judge']['value'], *g['judge']['ci'], g['judge']['n'], g['judge']['n_left'], g['render']['value'], *g['render']['ci'], g['render']['n'], g['render']['n_left']))
    ls.append('    the judge\'s own derived lean (9.37) lies outside his own CI, so a perfect replica could not be inside it')
    return ls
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
