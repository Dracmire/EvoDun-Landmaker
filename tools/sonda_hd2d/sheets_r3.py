"""Stage 3 SONDA HD-2D round 3 sheets (Pillow): suelo.png (the s table), luz_color.png (the cumulative ladder), perspectiva.png (T off | T chosen | F4 final with light and colour).
Reads SONDA_OUT (made by dump_f0.js SONDA_BASE=identity, dump_s_table.js, run.js), writes docs/crystallizers/03-stage/shots/sonda_hd2d/<SONDA_SHEETS> (our own panels only); the four-panel sheet with the judge shot (third-party, read from <SONDA_OUT>/juez/) goes only to <SONDA_OUT>/juez/.
    SONDA_OUT=tools/ui/out/sonda_hd2d_y10_r3 SONDA_SHEETS=y10_r3 python3 tools/sonda_hd2d/sheets_r3.py"""
import json, os
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.abspath(os.environ.get('SONDA_OUT') or os.path.join(ROOT, 'tools/ui/out/sonda_hd2d_y10_r3')); DOC = os.path.join(ROOT, 'docs/crystallizers/03-stage/shots/sonda_hd2d', os.environ.get('SONDA_SHEETS', 'y10_r3')); os.makedirs(DOC, exist_ok=True)
M = json.load(open(os.path.join(OUT, 'medidas.json'))); T = json.load(open(os.path.join(OUT, 's_table/table.json'))); D0 = json.load(open(os.path.join(OUT, 'f0.json'))); ROOM = M['room']['name']
FONT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15); BG = (30, 30, 38); PW = 584; PH = round(PW * 767 / 1220)
def wrap(text, w):
    words, lines, cur = text.split(' '), [], ''
    for t in words:
        q = (cur + ' ' + t).strip()
        if FONT.getlength(q) <= w - 6: cur = q
        else: lines.append(cur); cur = t
    lines.append(cur); return lines
def box(im, W, H):
    im = im.convert('RGB'); k = min(W / im.size[0], H / im.size[1]); r = im.resize((round(im.size[0] * k), round(im.size[1] * k)), Image.LANCZOS)
    c = Image.new('RGB', (W, H), (12, 12, 16)); c.paste(r, ((W - r.size[0]) // 2, (H - r.size[1]) // 2)); return c
def sheet(panels, title, path, cols):
    gap, cap = 8, 60; rows = (len(panels) + cols - 1) // cols; W = cols * PW + (cols + 1) * gap; S = Image.new('RGB', (W, 48 + rows * (PH + cap + gap) + gap), BG); d = ImageDraw.Draw(S)
    [d.text((gap, 5 + 18 * li), ln, fill=(235, 235, 240), font=FONT) for li, ln in enumerate(wrap(title, W)[:2])]
    for k, (im, c) in enumerate(panels):
        x = gap + (k % cols) * (PW + gap); y = 48 + (k // cols) * (PH + cap + gap); S.paste(box(im, PW, PH), (x, y + cap)); [d.text((x + 2, y + 2 + 18 * li), ln, fill=(210, 210, 220), font=FONT) for li, ln in enumerate(wrap(c, PW)[:3])]
    S.save(path)
def figs(m, crop=0):
    h = m['h'] - 2 * crop; return 'hero %.3f of the panel, feet %.3f from the top, tile depth/width %.2f' % (m['hero']['heightPx'] / h, (m['hero']['feetPx'] - crop) / h, m['tile']['depthOverWidth'])
rows = {r['id']: r for r in T['rows']}
def load(p): return Image.open(os.path.join(OUT, p))
# ---- suelo: the s table (T on, the declared table of the room, Cam 6)
lab = {'T_off': 'T off', 's2.238': 's = 2.238 (the example\'s own cavalier)', 's1.75': 's = 1.75', 's1.5': 's = 1.5', 's1.25': 's = 1.25', 's1': 's = 1 (cavalier, heights x 1/cos pitch)', 'identity': 's = 1, identity base (heights x 1): CHOSEN'}
sheet([(load('s_table/%s.png' % k), '%s · tile depth/width %.3f (0.444 x s = %s) · hero %.3f feet %.3f' % (lab[k], rows[k]['tile']['depthOverWidth'], ('%.3f' % (0.444 * rows[k]['s'])) if 's' in rows[k] else '-', rows[k]['hero']['heightFrac'], rows[k]['hero']['feetFrac'])) for k in lab], 'SUELO %s · the depth stretch s of N_A, T on with the declared (sigma 0.9, theta 27.5), Cam 6. The judge: tile depth/width about 0.45 (by eye, +-10 %%).' % ROOM, os.path.join(DOC, 'suelo.png'), 4)
# ---- luz y color: the cumulative ladder
F5 = M['F5']; sg = [o for o in M['F4']['frames'][0]['outs'] if o['R'] == 6][0]['sigma_max_px']
sheet([(load('f5/foco6.png'), 'F4 focus 6 px (max sigma %.1f px)' % sg), (load('f5/exposicion.png'), '+ exposure x%.3f (covered luma %.1f -> %.1f; F3 %.1f)' % (F5['exposureGain'], F5['lumaCovered']['A1out'], F5['lumaCovered']['afterExposure'], F5['lumaCovered']['F3'])),
       (load('f5/gradacion.png'), '+ grading: saturation x%.1f, split tone %.2f' % (F5['LOOK']['SAT'], F5['LOOK']['TONE'])), (load('f5/resplandor.png'), '+ bloom: luma >= p%d (%.0f), sigma %.1f px, intensity %.2f' % (F5['LOOK']['BLOOM_PCT'], F5['bloom']['threshold'], F5['bloom']['sigmaPx'], F5['LOOK']['BLOOM']))],
      'LUZ Y COLOR %s · the same F4 frame (pose (0, 0), halo 0), cumulative; the hero is not modified; each step has OFF (OFF = the first panel, 0 bytes)' % ROOM, os.path.join(DOC, 'luz_color.png'), 2)
# ---- perspectiva: T off | T chosen (identity base) | F4 final with light and colour
mon, moff = D0['measOn'], D0['measOff']; import base64
off = Image.frombytes('RGBA', (moff['w'], moff['h']), base64.b64decode(D0['liveOff'])).convert('RGB'); off.save(os.path.join(OUT, 'f1/frame_page_Toff.png'))
own = [(off, 'Cam 6, T off · ' + figs(moff)), (load('f1/frame_page.png'), 'Cam 6, T on, base identity (s = 1), sigma 0.9 theta 27.5 · ' + figs(mon)), (load('f5/resplandor.png'), 'F4 final: A1 pose (0, 0) + focus 6 px + exposure, grading, bloom (crop 26 px a side) · ' + figs(mon, 26))]
sheet(own, 'PERSPECTIVA %s · round 3 · same-size panels (contain-fit): T off | T chosen | F4 final with light and colour. The judge by eye: hero about 0.097, feet about 0.67, tile about 0.45. Measured, not required.' % ROOM, os.path.join(DOC, 'perspectiva.png'), 3)
jp = os.path.join(OUT, 'juez/juez_3f_%s.png' % ROOM); os.makedirs(os.path.join(OUT, 'juez'), exist_ok=True)
if os.path.exists(jp): sheet([(Image.open(jp), 'judge shot (third-party, not in the repo)')] + own, 'PERSPECTIVA %s · round 3 · judge | T off | T chosen | F4 final (only in tools/ui/out)' % ROOM, os.path.join(OUT, 'juez/hoja_perspectiva_r3_4_paneles.png'), 4)
json.dump({'room': ROOM, 'T_off': moff, 'T_chosen_identity': mon, 'F4_final_crop26': {'heroFrac': mon['hero']['heightPx'] / (mon['h'] - 52), 'feetFrac': (mon['hero']['feetPx'] - 26) / (mon['h'] - 52), 'tileDepthOverWidth': mon['tile']['depthOverWidth']}, 'judge_by_eye': {'hero': 0.097, 'feet_from_top': 0.67, 'tile_depth_over_width': 0.45},
           's_table': [{'id': r['id'], 's': r.get('s'), 'tileDepthOverWidth': r['tile']['depthOverWidth'], 'heroFrac': r['hero']['heightFrac'], 'feetFrac': r['hero']['feetFrac']} for r in T['rows']]}, open(os.path.join(DOC, 'perspectiva.json'), 'w'), indent=1)
print('sheets ->', DOC)
