#!/usr/bin/env python3
"""STAGE 3 · VISTA DEL JUEZ, second judge (go "Segundo juez (OT2 nº 12)", [R] 2026-12-20): the deliverables of the closed loop run on Octopath Traveler 2 nº 12 with the tool of PR #192 parametrised by judge.
Reads <loop>/{shot.json, render_final.json, render_final.png, loop.json} (tools/vista/loop.py --toma tools/vista/tomas/juez_OT2_12.json) and <loop>/shot_hero_{left,right}.json (tools/vista/juez.py, the same read with each of the other two characters as the hero) and writes

  docs/crystallizers/03-stage/shots/vista_juez/ot2_12/   (OURS only: no pixel of the judge)
      vista.json        the six numbers asked, the camera that gives them (the example's `vista` field) and the six numbers read from our render
      render_final.png / render_final.json   our Y10 greybox (Cam 6, T off) with that camera, and the estimator's reading of it (boot 120)
      tabla.{json,md}   the six numbers with their band, asked against measured (closure) and judge against render (fidelity, marks of tolerancia.json PROV: no new tolerance)
      personajes.{json,md}   the six numbers with each of the three characters as the hero
      fugas_f.{json,md}      f = tan(theta)/tan(phi) of the judge (long edges (a) main reading, regression segments (b) informative) with the render as control; chain-of-fragments flag per long edge (cadena.py)
      sanidad.json           the check of the frame (depth directions, long verticals inside the sharp band)
      hoja_render.png        our render with what the estimator read and the table
  tools/ui/out/vista_juez_ot2_12/hoja_juez.png   judge (top, with its numbers and overlay) over our render (bottom): the judge's pixels are third-party, git-ignored

No tolerance is chosen or moved here: tabla.md marks against tools/vista/tolerancia.json as it is (PROV, [U]'s). Nothing in src/ is read or changed.
  python3 tools/vista/juez2.py [--loop tools/ui/out/vista_juez_ot2_12/loop] [--out docs/crystallizers/03-stage/shots/vista_juez/ot2_12] [--toma tools/vista/tomas/juez_OT2_12.json]"""
import os, sys, json, argparse, shutil
import numpy as np, cv2
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..')); sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, '..', 'fugas'))
import estimar as E, juez as J, tabla as TB, fugas_f as F, cadena as CH, vp
HOOKS = {}   # test-only mutations (tools/vista/test_juez2.py): 'f_hero_unmasked', 'render_unbanded', 'drop_control'
NAMES = TB.NAMES


def render_band(shot):
    """The sharp rows of the shot in the coordinates of the estimator's crop (= the render's frame: its PNG has no border)."""
    (y0, y1), ox, oy = shot['sharp_band_px'], shot['frame']['crop_origin'][0], shot['frame']['crop_origin'][1]
    return (y0 - oy, y1 - oy)


def render_masks(img, band):
    H, W = img.shape[:2]; y0, y1 = band
    return [p for p, ok in (([(0, 0), (W, 0), (W, y0), (0, y0)], y0 > 0), ([(0, y1), (W, y1), (W, H), (0, H)], y1 < H)) if ok]


def long_flags(img, rows):
    crop, _ = E.autocrop(img[:, :, :3]); gs = CH.gradient_x(cv2.cvtColor(crop, cv2.COLOR_BGR2GRAY)); return [CH.analyse(gs, r) for r in rows]


def sanity(img, toma, shot, band):
    """The two conditions of the choice of the frame, MEASURED on the frame itself: (1) the line segments (>= 0.03 H, inside the sharp band, the party masked) assigned by the fitted camera to the DEPTH family and how many distinct directions they have
    (1-D clusters of their angle with the vertical, a gap of > 3 deg opens a new cluster; a direction counts when it has >= 3 segments); (2) the long (>= 0.08 H) near-vertical edges, all of them inside the sharp band by construction of the mask."""
    hero = J.hero_of(toma)[0]; seg, W, H = F.segments_of(img, hero, J.masks(dict(toma, hero_box_px=hero), img, band))
    asg, _ = vp.assign_families(seg, dict(theta=shot['pitch']['value'], psi=0.0, fov=shot['convergence']['value'], py=0.0))
    u = seg['u']; ang = np.degrees(np.arctan2(u[:, 0] * np.sign(u[:, 1] + 1e-12), np.abs(u[:, 1])))        # angle of the segment with the image vertical (deg)
    fam = {n: int((asg == k).sum()) for k, n in ((0, 'lateral'), (1, 'depth'), (2, 'vertical'))}
    d = np.sort(ang[asg == 1]); cl, cur = [], []
    for a in d:
        if cur and a - cur[-1] > 3.0: cl.append(cur); cur = []
        cur.append(a)
    if cur: cl.append(cur)
    dirs = [dict(n=len(c), angle_min=float(min(c)), angle_max=float(max(c)), angle_mean=float(np.mean(c))) for c in cl if len(c) >= 3]
    longv = [r for r in shot['lean']['long_segments']]; ys = [r['y_px'] for r in longv]
    return dict(segments=int(len(asg)), families=fam, depth_segments=int((asg == 1).sum()), depth_directions=dirs, n_depth_directions=len(dirs), long_vertical_edges=len(longv), long_vertical_y_range_px=[float(min(ys)), float(max(ys))] if ys else None,
                sharp_band_crop_px=list(render_band(shot)), frame=[W, H],
                x_range_long_vertical=[float(min(r['x_px'] for r in longv)), float(max(r['x_px'] for r in longv))] if longv else None)


def heroes_table(loop, shot, toma):
    out = {}
    for k, b in toma['party_boxes_px'].items():
        p = os.path.join(loop, 'shot_hero_%s.json' % k) if k != toma['hero'] else os.path.join(loop, 'shot.json'); e = json.load(open(p))
        out[k] = dict(box=b, six={n: TB.pick(e, n)[0] for n, _ in NAMES}, bands={n: list(TB.pick(e, n)[1]) for n, _ in NAMES}, box_h_px=b[3] - b[1], box_w_px=b[2] - b[0], lean_derived=e['lean']['pred'], hero_is=(k == toma['hero']))
    return out


def md_heroes(Hs, T, toma):
    s = ['# The six numbers of OT2 nº 12 with each of the three characters as the hero', '',
         'Boxes: the only manual datum (`tools/vista/tomas/juez_OT2_12.json`; each edge good to about +-2 px, the table prints the +-1 px of a box). The hero of the loop is **%s** (the box centre nearest to the frame centre). The three characters are masked out of the segments in every read, so pitch, FOV and the derived lean do not depend on which is the hero (the table shows it); the three hero rows do, by construction. **The depth stretch does depend on it**: the only usable ellipse is the door stoop beside the centre character, and the padded mask of the centre character (when it is not the hero) covers it, so the estimator falls back to the next candidate (the cobbles at the bottom right, axis ratio 0.36), whose stretch is 1.000. The stretch of this frame is therefore conditional on the mask, not a robust number.' % toma['hero'], '',
         '| number | left | centre | right | our render (fitted to the %s) |' % toma['hero'], '|---|---|---|---|---|']
    for n, lab in NAMES:
        cells = ['%.4f (%.4f - %.4f)' % (Hs[k]['six'][n], *Hs[k]['bands'][n]) for k in ('left', 'centre', 'right')]
        rv = [r for r in T['rows'] if r['id'] == n][0]['render']; s.append('| %s | %s | %s | %s | %.4f |' % (lab, *cells, rv))
    s += ['', '| | left | centre | right |', '|---|---|---|---|', '| box (x0, y0, x1, y1 px) | %s | %s | %s |' % tuple(str(Hs[k]['box']) for k in ('left', 'centre', 'right')), '| box height px | %d | %d | %d |' % tuple(Hs[k]['box_h_px'] for k in ('left', 'centre', 'right')),
          '| derived lean at the frame edge (deg) | %.3f | %.3f | %.3f |' % tuple(Hs[k]['lean_derived'] for k in ('left', 'centre', 'right'))]
    return '\n'.join(s) + '\n'


def f_block(shot, render, toma, img_j, img_r, band_r, loop):
    hero = J.hero_of(toma)[0]; band_j = tuple(shot['sharp_band_px'])
    mj = J.masks(dict(toma, hero_box_px=hero), img_j, band_j) if not HOOKS.get('f_hero_unmasked') else []
    mr = render_masks(img_r, band_r) if not HOOKS.get('render_unbanded') else []
    Rj = F.analyse('judge', None, hero, shot, masks_px=mj, img=img_j, drop=None)
    rb = json.load(open(os.path.join(loop, 'loop.json')))['final_hero']['sprite']['box']
    Rr = F.analyse('render', None, rb, render, masks_px=mr, img=img_r, drop=None)
    out = dict(judge=Rj, render=Rr, nboot=F.NBOOT)
    for nm, img in (('judge', img_j), ('render', img_r)):
        for lab in ('a_long', 'b_regression'):
            rows = out[nm]['edges'][lab]['rows']; fl = long_flags(img, rows)
            for r, f in zip(rows, fl): r['chain'] = f
    return out


def md_f(R):
    L = ['# Second judge (OT2 nº 12): the measure of f = tan(theta)/tan(phi) (fraction of vertical convergence relative to the pinhole of the image\'s own fit)', '',
         'The same measure as the round 3 of PR #192 (`tools/vista/fugas_f.py`): m_i = f p_i without intercept, f = sum(m p)/sum(p^2), 95 %% CI = bootstrap over edges (%d resamples, seed fixed). (a) long edges (>= 0.08 H) = the main reading; (b) the segments of the regression (>= 0.045 H) = informative. Measured only: no verdict, no tolerance.' % R['nboot'], '',
         '| reading | n | f | 95 % CI | fugas = 1+f | sum p^2 (deg^2) | range of \\|x\\| | range of \\|p\\| (deg) | residual rms (deg) |', '|---|---|---|---|---|---|---|---|---|']
    def row(lab, b):
        if not b: return '| %s | - |' % lab
        ci = '%.2f ... %.2f' % (b['lo'], b['hi']) if b['lo'] is not None else 'n/a'
        return '| %s | %d | %.2f | %s | %.2f | %.1f | %.2f-%.2f | %.2f-%.2f | %.2f |' % (lab, b['n'], b['f'], ci, b['fugas'], b['sum_p2'], b['x_abs_min'], b['x_abs_max'], b['p_abs_min'], b['p_abs_max'], b['res_rms'])
    for nm, lab_nm in (('judge', 'judge (OT2 nº 12)'),) + (() if HOOKS.get('drop_control') else (('render', 'CONTROL: our render'),)):
        for lab, tag in (('a_long', 'long edges (a)'), ('b_regression', 'regression segments (b)')): L.append(row('%s, %s' % (lab_nm, tag), R[nm]['edges'][lab]['f']))
    L += ['', 'Exact (y-dependent) pinhole prediction and length-weighted fit (informative):', '', '| reading | f (exact y) | CI | f (length-weighted) | CI |', '|---|---|---|---|---|']
    for nm in ('judge', 'render'):
        for lab, tag in (('a_long', '(a)'), ('b_regression', '(b)')):
            o = R[nm]['edges'][lab]; e, w = o['f_exact_y'], o['f_len_weighted']; L.append('| %s %s | %.2f | %.2f ... %.2f | %.2f | %.2f ... %.2f |' % (nm, tag, e['f'], e['lo'], e['hi'], w['f'], w['lo'], w['hi']))
    for nm in ('judge', 'render'):
        rows = R[nm]['edges']['a_long']['rows']; nf = sum(r['chain']['chain'] for r in rows)
        L += ['', 'Long edges of the %s (a), with the chain-of-fragments flag (`tools/vista/cadena.py`: the contour is cut in 4 pieces, each its own line; `max_jump` = the largest offset between the end of one piece and the start of the next, px; `chain` = max_jump >= 1 px; reporting only, nothing is excluded): %d of %d flagged.' % (nm, nf, len(rows)), '',
              '| x px | y px | len px | x (half-width) | m measured | p pinhole | m - p | max_jump px | rms1 px | support | chain |', '|---|---|---|---|---|---|---|---|---|---|---|']
        for r in rows:
            c = r['chain']; L.append('| %.0f | %.0f | %.0f | %+.3f | %+.2f | %+.2f | %+.2f | %s | %s | %.2f | %s |' % (r['x_px'], r['y_px'], r['len_px'], r['x_frac'], r['lean_deg'], r['pred_deg'], r['lean_deg'] - r['pred_deg'], '%.2f' % c['max_jump'] if c.get('max_jump') is not None else '-', '%.2f' % c['rms1'] if c.get('rms1') is not None else '-', c['support'], 'CHAIN' if c['chain'] else ''))
    L += ['', 'Free 3-DOF fit (vp.fit_N2, free py), a separate reading, not mixed with the above:', '', '| image | pitch | FOV | py (H) | E | lean at the frame edge (deg) | f vs its prediction, long edges (CI) | f vs its prediction, regression segments (CI) |', '|---|---|---|---|---|---|---|---|']
    for nm in ('judge', 'render'):
        Fr = R[nm]['free_fit']; a = R[nm]['free']['a_long']['f_free_fit']; b = R[nm]['free']['b_regression']['f_free_fit']
        L.append('| %s | %.2f | %.2f | %+.3f | %.4f | %.2f | %.2f (%.2f ... %.2f) | %.2f (%.2f ... %.2f) |' % (nm, Fr['pitch'], Fr['fov'], Fr['py'], Fr['E'], R[nm]['free_fit_edge_lean'], a['f'], a['lo'], a['hi'], b['f'], b['lo'], b['hi']))
    return '\n'.join(L) + '\n'


def md_tabla(T, shot, toma, S, band):
    mk = lambda b: '+' if b else '**OUT**'; V = T['verticals']; a, b = V['derived'], V['edges']
    s = ['# Second judge: Octopath Traveler 2 nº 12 (`oct2_12_venetian_plaza_stairs_to_water.png`, 1327 x 640; the estimator reads the frame cropped by its white border: %d x %d)' % (shot['frame']['w'], shot['frame']['h']), '',
         'Hero = the **%s** character (box centre nearest to the frame centre). Sharp band (tilt-shift, measured: `tools/vista/juez.py` `sharp_band`): rows %d - %d of the image; the segments of the blurred rows and of the other two characters are not used. Marks against `tools/vista/tolerancia.json` AS IT IS (PROV, [U]\'s): no tolerance was added or moved.' % (toma['hero'], *shot['sharp_band_px']), '',
         '**The frame, measured before the fit** (the two conditions of the choice): depth segments %d of %d (%s), %d distinct depth directions with >= 3 segments; %d long (>= 0.08 H) near-vertical edges, all with y in %.0f - %.0f px, inside the sharp band (crop rows %d - %d); x from %.0f to %.0f of %d.' % (S['depth_segments'], S['segments'], ', '.join('%s %d' % kv for kv in S['families'].items()), S['n_depth_directions'], S['long_vertical_edges'], *S['long_vertical_y_range_px'], *S['sharp_band_crop_px'], *S['x_range_long_vertical'], shot['frame']['w']), '',
         '**Closure of the loop** (the re-read of the final render against what was asked = the six numbers of the shot). The three hero rows are an INPUT DATUM (hand boxes), not fidelity.', '',
         '| number | asked (the shot) | initial render | final render | error | tolerance | inside | method |', '|---|---|---|---|---|---|---|---|']
    for r in T['rows']: s.append('| %s%s | %s | %s | %s | %+.4f | %g | %s | %s |' % (r['label'], ' (input datum, hand box: not fidelity)' if r['id'] in TB.HERO else '', TB.fmt(r['judge']), TB.fmt(r['initial']), TB.fmt(r['render']), r['closure']['error'], r['closure']['tol'], mk(r['closure']['inside']), r['method']))
    s += ['', '**Fidelity** (render against the judge; the judge band is p05-p95 of %d bootstrap refits)' % T['boot']['judge'], '', '| number | judge (value, p05-p95) | render (value, p05-p95) | difference | rule | inside |', '|---|---|---|---|---|---|']
    for r in T['rows']:
        if r['fidelity']: s.append('| %s | %s (%s - %s) | %s (%s - %s) | %+.4f | %s | %s |' % (r['label'], TB.fmt(r['judge']), TB.fmt(r['judge_band'][0]), TB.fmt(r['judge_band'][1]), TB.fmt(r['render']), TB.fmt(r['render_band'][0]), TB.fmt(r['render_band'][1]), r['fidelity']['diff'], r['fidelity']['rule'], mk(r['fidelity']['inside'])))
    s.append('| %s | %s | %s | %+.2f | %s | %s |' % (a['label'], TB.fmt(a['judge'], 2), TB.fmt(a['render'], 2), a['diff'], a['rule'], mk(a['inside'])))
    f = lambda d: ('n %d, mean %+.2f, rms %.2f, max %.2f, %d of %d inside %g deg' % (d['n'], d['mean'], d['rms'], d['max'], d['inside'], d['n'], V['tol_edge_deg'])) if d['n'] else 'none'
    s.append('| %s | %s | %s | | two readings: (1) MEDIAN: median abs residual of the render <= %g deg; (2) STRICT: every long edge <= %g deg | (1) median: %s; (2) strict: %s |' % (b['label'], f(b['judge']['all']), f(b['render']['all']), V['tol_edge_deg'], V['tol_edge_deg'], mk(b['inside']), mk(b['strict_all_inside'])))
    g = V['regression']
    s += ['', '*Informative, not marked* (regression of the lean on x): judge %.2f deg (CI %.2f .. %.2f, n %d, %s left of the centre); render %.2f (CI %.2f .. %.2f, n %d, %s left). The judge\'s derived lean is %.2f.' % (g['judge']['value'], *g['judge']['ci'], g['judge']['n'], g['judge']['n_left'], g['render']['value'], *g['render']['ci'], g['render']['n'], g['render']['n_left'], a['judge']),
          '', '**Depth stretch, read with care.** The only floor "circle" the estimator finds in this frame is the half-round stoop in front of the door of the centre building (ellipse centre (%.0f, %.0f), axis ratio b/a = %.3f; the rule of the estimator accepts 0.27 - 0.88). The plaza has no full floor circle. The stretch of the table is that one candidate against the fitted camera; the candidates the estimator ranked are in `shot.json` (`stretch_candidates`): %s. The estimator\'s band covers the camera uncertainty on this one ellipse, not the choice of candidate.' % (shot['stretch']['ellipse']['cx_px'], shot['stretch']['ellipse']['cy_px'], shot['stretch']['measured_ratio'],
                                                                                                                                                                                                                                                                                                                                                                                          '; '.join('(%.0f, %.0f) a %.0f b/a %.2f rank %.2f%s' % (c['cx'], c['cy'], c['a'], c['b'] / c['a'], c['rank_score'], '' if (c['safe'] and c['inside']) else ' [rejected by the rules]') for c in shot['stretch_candidates'][:4]))]
    return '\n'.join(s) + '\n'


def overlay_img(img, hero, dst, toma=None, shot=None, ell=None, rows=None, flags=None, band=None, masks=None, rows_px=None):
    r = E.estimate(img, hero, boot=0, overlay=dst, masks_px=masks, rows_px=rows_px); from PIL import Image, ImageDraw
    im = Image.open(dst).convert('RGB'); d = ImageDraw.Draw(im)
    if ell is not None: d.ellipse([ell['cx_px'] - ell['a_px'], ell['cy_px'] - ell['b_px'], ell['cx_px'] + ell['a_px'], ell['cy_px'] + ell['b_px']], outline=(255, 160, 0), width=2)   # axis-aligned (angle ~ 3.5 deg): the ellipse the stretch is read from
    if band is not None:
        for y in band: d.line([(0, y), (im.size[0], y)], fill=(255, 255, 0), width=1)
    for i, e in enumerate(rows or []):
        t = np.tan(np.radians(e['lean_deg'])); h = e['len_px'] / 2; x, y = e['x_px'], e['y_px']; d.line([(x + h * t, y - h), (x - h * t, y + h)], fill=(0, 255, 255), width=3)
        if flags and flags[i]['chain']: d.ellipse([x - 22, y - h - 8, x + 22, y + h + 8], outline=(255, 40, 40), width=3)
    return im, r


def sheet(panels, path, PW, title, tables):
    from PIL import Image, ImageDraw, ImageFont
    FONT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 14); MONO = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf', 13); BG = (30, 30, 38)
    gap = 8; TW = 560; blocks = []
    for im, cap, lines in panels:
        PH = round(PW * im.size[1] / im.size[0]); blocks.append((im.resize((PW, PH), Image.LANCZOS), cap, lines, PH))
    th = 16 * len(tables) + 12; H = 30 + sum(b[3] + 24 for b in blocks) + th + gap * (len(blocks) + 1); S = Image.new('RGB', (PW + TW + 3 * gap, H), BG); d = ImageDraw.Draw(S); d.text((gap, 6), title, fill=(235, 235, 240), font=FONT)
    y = 30
    for im, cap, lines, PH in blocks:
        d.text((gap, y), cap, fill=(210, 210, 220), font=FONT); y += 22; S.paste(im, (gap, y))
        for i, l in enumerate(lines): d.text((PW + 2 * gap, y + 4 + 16 * i), l, fill=(225, 225, 230), font=MONO)
        y += PH + gap
    for i, l in enumerate(tables): d.text((gap, y + 16 * i), l, fill=(225, 225, 230), font=MONO)
    S.save(path)


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--loop', default=os.path.join(ROOT, 'tools/ui/out/vista_juez_ot2_12/loop')); ap.add_argument('--out', default=os.path.join(ROOT, 'docs/crystallizers/03-stage/shots/vista_juez/ot2_12'))
    ap.add_argument('--toma', default=os.path.join(HERE, 'tomas/juez_OT2_12.json')); ap.add_argument('--sheets', default=os.path.join(ROOT, 'tools/ui/out/vista_juez_ot2_12')); a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True); os.makedirs(a.sheets, exist_ok=True)
    toma = J.load_toma(a.toma); img_j = J.load_image(toma); shot = json.load(open(os.path.join(a.loop, 'shot.json'))); L = json.load(open(os.path.join(a.loop, 'loop.json')))
    for f in ('render_final.png', 'render_final.json'): shutil.copy(os.path.join(a.loop, f), os.path.join(a.out, f))
    render = json.load(open(os.path.join(a.out, 'render_final.json'))); img_r = cv2.imread(os.path.join(a.out, 'render_final.png'), cv2.IMREAD_UNCHANGED)
    band_j = tuple(shot['sharp_band_px']); band_r = render_band(shot); toma['_band'] = band_j
    T = TB.build(a.loop, render_dir=a.out); json.dump(T, open(os.path.join(a.out, 'tabla.json'), 'w'), indent=1)
    S = sanity(img_j, toma, shot, band_j); json.dump(S, open(os.path.join(a.out, 'sanidad.json'), 'w'), indent=1)
    open(os.path.join(a.out, 'tabla.md'), 'w').write(md_tabla(T, shot, toma, S, band_j))
    Hs = heroes_table(a.loop, shot, toma); json.dump(Hs, open(os.path.join(a.out, 'personajes.json'), 'w'), indent=1); open(os.path.join(a.out, 'personajes.md'), 'w').write(md_heroes(Hs, T, toma))
    R = f_block(shot, render, toma, img_j, img_r, band_r, a.loop); json.dump(R, open(os.path.join(a.out, 'fugas_f.json'), 'w'), indent=1); open(os.path.join(a.out, 'fugas_f.md'), 'w').write(md_f(R))
    v = L['final']['vista']; names = L['names']
    vj = dict(about='Camera of the Y10 greybox seen with the six numbers ESTIMATED from the second judge (Octopath Traveler 2 nº 12) by tools/vista/estimar.py via tools/vista/juez.py and applied by the closed loop tools/vista/loop.py. Derived numbers only: no third-party pixel.',
              shot=dict(id='juez_OT2_12', frame_px=[shot['frame']['w'], shot['frame']['h']], sharp_band_px=list(band_j), hero=toma['hero'], six={n: L['targets'][i] for i, n in enumerate(names)}, bands_p05_p95={r['id']: r['judge_band'] for r in T['rows']}, n_boot=T['boot']['judge'], lean_deg_at_edge_derived=shot['lean']['pred']),
              vista=dict(pitch=v['pitch'], persK=v['persK'], zScale=v['zScale'], heroFrac=v['heroFrac'], heroScreen=v['heroScreen'], tex=v['tex']), final_loop=dict(six={r['id']: r['render'] for r in T['rows']}, error={r['id']: r['closure']['error'] for r in T['rows']}, evals=L['evals'], iterations=L['nit'], seconds=L['seconds'], panel=L['panel']),
              initial=dict(six={n: L['initial']['six'][i] for i, n in enumerate(names)}), note='not an example of the viewer (src/ unchanged): render_y10.js applies it to `y10_vista_remake` through the example\'s own `vista` field')
    json.dump(vj, open(os.path.join(a.out, 'vista.json'), 'w'), indent=1)
    # sheets: the judge over our render, the numbers beside each; the judge's pixels only in tools/ui/out
    hero_j = J.hero_of(toma)[0]; mj = J.masks(dict(toma, hero_box_px=hero_j), img_j, band_j); rb = L['final_hero']['sprite']['box']
    rows_j = shot['lean']['long_segments']; rows_r = render['lean']['long_segments']; fl_j = [r['chain'] for r in R['judge']['edges']['a_long']['rows']]; fl_r = [r['chain'] for r in R['render']['edges']['a_long']['rows']]
    ov_j, _ = overlay_img(img_j, hero_j, os.path.join(a.sheets, 'ov_judge.png'), ell=shot['stretch']['ellipse'], rows=rows_j, flags=fl_j, band=(band_j[0] - shot['frame']['crop_origin'][1], band_j[1] - shot['frame']['crop_origin'][1]), masks=mj, rows_px=band_j)
    ov_r, _ = overlay_img(img_r, rb, os.path.join(a.sheets, 'ov_render.png'), rows=rows_r, flags=fl_r, band=band_r, masks=render_masks(img_r, band_r), rows_px=band_r)
    for im, nm in ((ov_r, 'render_overlay.png'),): im.save(os.path.join(a.out, nm))
    def num_lines(who):
        g = (lambda r: r['judge']) if who == 'judge' else (lambda r: r['render']); gb = (lambda r: r['judge_band']) if who == 'judge' else (lambda r: r['render_band'])
        ls = ['%-10s %9s  %s' % ('number', who, 'band p05-p95')]
        for r in T['rows']: ls.append('%-10s %9.4f  %.4f - %.4f' % (r['id'], g(r), *gb(r)))
        V = T['verticals']; e = V['edges']['judge' if who == 'judge' else 'render']['all']
        ls += ['derived lean %5.2f deg' % V['derived'][who], 'long edges n %d' % e['n'], 'rms %.2f max %.2f deg' % (e['rms'], e['max'])]
        return ls
    tab = ['CLOSURE (asked = the judge) %-9s %-9s %-9s %-9s' % ('asked', 'initial', 'final', 'error')] + ['  %-10s %9.4f %9.4f %9.4f %+9.4f' % (r['id'], r['judge'], r['initial'], r['render'], r['closure']['error']) for r in T['rows']]
    tab += ['f (long edges a): judge %.2f (%.2f ... %.2f, n %d)   control render %.2f (%.2f ... %.2f, n %d)' % (R['judge']['edges']['a_long']['f']['f'], R['judge']['edges']['a_long']['f']['lo'], R['judge']['edges']['a_long']['f']['hi'], R['judge']['edges']['a_long']['f']['n'], R['render']['edges']['a_long']['f']['f'], R['render']['edges']['a_long']['f']['lo'], R['render']['edges']['a_long']['f']['hi'], R['render']['edges']['a_long']['f']['n']),
            'cyan = long edges (>= 0.08 H); red circle = chain of fragments flag; yellow = sharp band; pink = hero box; orange = floor ellipse (judge: the door stoop)']
    sheet([(ov_j, 'JUDGE · Octopath Traveler 2 nº 12 (third-party; only in tools/ui/out) · what the estimator read', num_lines('judge')), (ov_r, 'OUR Y10 greybox · Cam 6, T off · pitch %.2f persK %.3f zScale %.3f hero %.4f feet %.3f / %.3f' % (v['pitch'], v['persK'], v['zScale'], v['heroFrac'], *v['heroScreen']), num_lines('render'))], os.path.join(a.sheets, 'hoja_juez.png'), 900, 'VISTA DEL JUEZ · second judge (OT2 nº 12) · judge over our render, the six numbers beside each', tab)
    sheet([(ov_r, 'OUR Y10 greybox · Cam 6, T off · the camera of the OT2 nº 12 fit · what the estimator read on it', num_lines('render'))], os.path.join(a.out, 'hoja_render.png'), 900, 'VISTA DEL JUEZ · second judge (OT2 nº 12) · our render (the judge is not in the repo)', tab)
    ld = os.path.join(a.out, 'loop'); os.makedirs(ld, exist_ok=True)       # the numbers of the loop (derived data only, no pixel) so the table and the tests can be reproduced from the repo
    for f in ('shot.json', 'shot_hero_left.json', 'shot_hero_right.json', 'loop.json', 'render_initial.json'): shutil.copy(os.path.join(a.loop, f), os.path.join(ld, f))
    shutil.copy(os.path.join(a.loop, 'render_final.json'), os.path.join(ld, 'render_final.json')); shutil.copy(os.path.join(a.out, 'render_final.png'), os.path.join(ld, 'render_final.png'))
    print(open(os.path.join(a.out, 'tabla.md')).read()); print('written ->', a.out)


if __name__ == '__main__':
    main()
