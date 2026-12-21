#!/usr/bin/env python3
"""STAGE 3 · VISTA DEL JUEZ, PREFLIGHT of a toma (go "Verificador de tomas", [R] 2026-12-20): before anyone spends the ~7 minutes of the closed loop (tools/vista/loop.py) on a judge frame, say
  - how many steps the toma needs and WHICH are manual (a hand box, the declaration of the hero) and which the tool does by itself, and
  - whether the tool can process it and reproduce it, and which of its numbers are not to be trusted.
It only MEASURES and COUNTS: no viewer change, no tolerance of its own. Every limit it checks is READ from its source, never copied:
  the viewer clamp of `vista.pitch` ......... src/ui.js (`Math.max(15, Math.min(89, ...))` in vistaApply)
  the search box of the loop ................ tools/vista/loop.py (`--pitch-min` default, `HI = np.array([88.0, ...`)
  the degenerate branch of the fit .......... tools/vista/estimar.py (CORNER; the axis-ratio rule RATIO of the floor circle)
  the margin to a limit ..................... tools/vista/tolerancia.json (closure pitch_deg: the distance to a limit below which the clip rule applies)
Exit code: 0 = no problem; 1 = BLOCK (the loop cannot be run on this toma: the viewer's clip of the pitch falls outside the judge's band, a box is missing, the fit is degenerate, an image or a limit cannot be read);
           2 = it can be processed, but some number is not reliable (see the list; e.g. a stretch without a floor circle). 1 wins over 2.

  python3 tools/vista/verificar.py tools/vista/tomas/juez_OT2_12.json [--image file.png] [--boot 40] [--json out.json] [--margin band|block] [--apply-band]
  python3 tools/vista/verificar.py --batch tomaA.json tomaB.json ... [--json out.json]      one row per toma + a coherence row per game with two or more tomas
  python3 tools/vista/verificar.py --autotest [--boot 120]                                  runs Y10 and OT2 nº 12 and compares with their committed tabla.json (judge column; the bands too when boot >= the table's)

The pitch rule (round 2): a pitch outside the viewer's [lo, hi], or closer than the closure tolerance to a limit, is judged by what the viewer does, which is to CLIP to the nearest allowed value: if the clip falls outside the judge's p05-p95 band of the pitch it is a block (1), if inside a warning (2). `--margin block` is the STRICT rule (outside, or within the tolerance of a limit = block), optional.
`--apply-band` is a MEASUREMENT option: it masks the rows outside the measured sharp band on a toma that has no party (as OT2 does) and prints the result against the committed table; it is off by default."""
import os, sys, re, json, glob, argparse, time
import numpy as np, cv2
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..')); sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, '..', 'fugas'))
import estimar as E, juez as J, juez2 as J2, tabla as TB
HOOKS = {}   # test-only mutations (tools/vista/test_verificar.py): 'limits_copied' (the limits typed in instead of read), 'band_ignored', 'no_boxes_check', 'no_hero_test', 'no_repro'
OUT_ROOT = os.path.join(ROOT, 'docs/crystallizers/03-stage/shots/vista_juez')
COMMITTED = {'juez_3f_Y10': os.path.join(OUT_ROOT, 'y10/tabla.json'), 'juez_OT2_12': os.path.join(OUT_ROOT, 'ot2_12/tabla.json')}
SIX = ('pitch', 'fov', 'stretch', 'hero_size', 'feet_x', 'feet_y')


# ---------------------------------------------------------------- limits, READ from their sources
def read_limits(root=ROOT):
    """The numbers the checks use, each read from the file that owns it (regex on the source text). Returns (limits, problems)."""
    L, bad = {}, []
    def grab(rel, pat, what, conv=lambda m: [float(g) for g in m.groups()]):
        try:
            m = re.search(pat, open(os.path.join(root, rel)).read(), re.M)
            if not m: bad.append('%s: pattern for %s not found in %s' % (what, what, rel)); return None
            return conv(m)
        except OSError as e: bad.append('%s: %s' % (rel, e)); return None
    v = grab('src/ui.js', r'v\.pitch = Math\.max\(\s*([\d.]+)\s*,\s*Math\.min\(\s*([\d.]+)\s*,\s*q\.pitch', 'viewer pitch clamp')
    if v: L['view_lo'], L['view_hi'] = v
    l = grab('tools/vista/loop.py', r"--pitch-min'\s*,\s*type=float\s*,\s*default=([\d.]+)", 'loop pitch-min default')
    if l: L['loop_lo_default'] = l[0]
    h = grab('tools/vista/loop.py', r'HI\s*=\s*np\.array\(\[\s*([\d.]+)', 'loop pitch upper bound')
    if h: L['loop_hi'] = h[0]
    c = grab('tools/vista/estimar.py', r'^CORNER\s*=\s*([\d.]+)', 'CORNER')
    if c: L['corner'] = c[0]
    r = grab('tools/vista/estimar.py', r'^RATIO\s*=\s*\(\s*([\d.]+)\s*,\s*([\d.]+)\s*\)', 'RATIO')
    if r: L['ratio_lo'], L['ratio_hi'] = r
    try: L['margin'] = float(json.load(open(os.path.join(root, 'tools/vista/tolerancia.json')))['closure']['pitch_deg'])
    except Exception as e: bad.append('tolerancia.json closure.pitch_deg: %s' % e)
    if HOOKS.get('limits_copied'): L.update(view_lo=10.0, view_hi=89.0, margin=0.0)     # MUTATION: the limits typed in, not read
    return L, bad


# ---------------------------------------------------------------- the toma
def load_toma(path):
    t = json.load(open(path)); t['_path'] = path; return t


def boxes_of(toma):
    """The hand-drawn boxes of the toma: {name: [x0,y0,x1,y1]} (the party, or the single hero box)."""
    if HOOKS.get('no_boxes_check'): return {'hero': toma.get('hero_box_px') or [0, 0, 1, 1]}
    if toma.get('party_boxes_px'): return {k: list(v) for k, v in toma['party_boxes_px'].items()}
    return {'hero': list(toma['hero_box_px'])} if toma.get('hero_box_px') else {}


def find_image(toma, image=None):
    cands = [image] if image else []
    if toma.get('image'): cands.append(toma['image'] if os.path.isabs(toma['image']) else os.path.join(ROOT, toma['image']))
    nm = re.match(r'\s*([\w.\-]+\.png)', toma.get('toma', '') or '')
    if nm: cands += sorted(glob.glob(os.path.join(ROOT, 'tools/ui/out/*/juez/' + nm.group(1))))
    for c in cands:
        if c and os.path.exists(c): return c
    return None


def game_of(toma):
    if toma.get('game'): return re.split(r'\s*[(,]', toma['game'])[0].strip()      # 'Octopath Traveler 2 (HD-2D, ...)' -> 'Octopath Traveler 2'
    m = re.search(r'refs/([^/]+)/', toma.get('image', '') or '')
    return m.group(1) if m else os.path.splitext(os.path.basename(toma['_path']))[0]


def step(steps, kind, sid, text, status='ok', value=None):
    steps.append(dict(n=len(steps) + 1, kind=kind, id=sid, text=text, status=status, value=value)); return steps[-1]


def manual_steps(toma, bx=None):
    """The steps only a person can do, read from the toma: one hand box per character and, with more than one character, the declaration of the hero. Returns (steps, blocks)."""
    bx = boxes_of(toma) if bx is None else bx; ms, blocks = [], []
    if not bx: blocks.append('no hero box in the toma (hero_box_px / party_boxes_px): it is the only datum nobody can measure for you')
    for k, b in bx.items():
        ok = len(b) == 4 and b[2] > b[0] and b[3] > b[1]
        ms.append(dict(id='box', text='hand box of %s (x0,y0,x1,y1 px) %s, good to ~2 px' % (k, b), status='ok' if ok else 'block', value=b))
        if not ok: blocks.append('box %s is not a valid rectangle' % k)
    if len(bx) > 1:
        decl = toma.get('hero'); ok = decl in bx
        ms.append(dict(id='hero', text='declaration of the hero: %s' % (decl if ok else 'MISSING'), status='ok' if ok else 'block', value=decl))
        if not ok: blocks.append('the toma does not declare which of its %d characters is the hero' % len(bx))
    return ms, blocks


def pitch_check(pitch, L, band=None, mode='band'):
    """The pitch against the viewer clamp (limits READ from their sources). Returns (status, message, gap): status ok | block | warn.
    mode 'band' (the default, round 2): a pitch outside [lo, hi] or closer than the closure tolerance to a limit is judged by what the viewer does: it CLIPS to the nearest allowed value; if that value falls outside the judge's p05-p95 band of the pitch
    it is a BLOCK (the render can never reach the judge's pitch), if it falls inside it is a WARNING (\"en el borde: el visor recorta a X, dentro de la banda del juez\"). mode 'block' (strict, optional): outside or within the tolerance of a limit = block."""
    lo, hi, mg = L['view_lo'], L['view_hi'], L.get('margin', 0.0)
    gap = min(pitch - lo, hi - pitch); which = 'lower' if pitch - lo <= hi - pitch else 'upper'; clip = min(max(pitch, lo), hi); lim = lo if which == 'lower' else hi
    if not (gap < 0 or gap < mg): return 'ok', '', gap
    if mode == 'block':
        return 'block', ('pitch %.3f is OUTSIDE the viewer range [%g, %g]: the viewer would clamp it and the loop cannot ask for it' % (pitch, lo, hi)) if gap < 0 else 'pitch %.3f deg is %.3f deg from the viewer\'s %s limit (%g), closer than the closure tolerance (%g deg) (strict rule)' % (pitch, gap, which, lim, mg), gap
    inside = band is not None and band[0] <= clip <= band[1] and not HOOKS.get('band_ignored')
    where = 'fit %.3f outside [%g, %g]' % (pitch, lo, hi) if gap < 0 else 'fit %.3f, %.3f deg from the %s limit (%g)' % (pitch, gap, which, lim)
    if inside: return 'warn', 'en el borde: el visor recorta a %.3f, dentro de la banda del juez (%s; banda p05-p95 %.2f-%.2f)' % (clip, where, band[0], band[1]), gap
    return 'block', 'el visor recorta a %.3f, FUERA de la banda del juez (%s; banda p05-p95 %s): the render can never reach the judge\'s pitch' % (clip, where, '%.2f-%.2f' % tuple(band) if band is not None else 'unknown'), gap


def fit_degenerate(pitch, fov, L):
    cn = L.get('corner'); return cn is not None and (pitch < cn or fov < cn)


def stretch_flags(ratio, a_px, L, by_hero=None, band=None):
    """Reasons the stretch is not reliable, from the measured ellipse (axis ratio, semi-major in px), the rule bounds READ from estimar.py and, when the party is annotated, the stretch read with each character as the hero against the band of the chosen read."""
    why = []; lo_r, hi_r = L.get('ratio_lo', 0), L.get('ratio_hi', 1); mrg = min(ratio - lo_r, hi_r - ratio); one_px = 1.0 / max(a_px, 1.0)
    if mrg < one_px: why.append('the measured axis ratio %.3f is %.3f from the bound of the estimator\'s rule (%g-%g), less than one pixel of the ellipse (%.3f): the candidate could as well have been rejected (a half-round stoop, not a full floor circle, is the usual case)' % (ratio, mrg, lo_r, hi_r, one_px))
    if by_hero and not HOOKS.get('no_hero_test'):
        vs = [v for v in by_hero.values() if v is not None and np.isfinite(v)]
        if (band and any(not (band[0] <= v <= band[1]) for v in vs)) or len(vs) < len(by_hero):
            why.append('the stretch depends on which character is the hero: %s (the padded mask of a non-hero character covers the candidate circle)' % ', '.join('%s %s' % (k, '%.3f' % v if v is not None and np.isfinite(v) else 'none') for k, v in by_hero.items()))
    return why, mrg


def exit_code(blocks, warns):
    return 1 if blocks else (2 if warns else 0)


# ---------------------------------------------------------------- the preflight of one toma
def preflight(toma_path, image=None, boot=40, margin_mode='band', apply_band=False):
    t0 = time.time(); toma = load_toma(toma_path); steps, blocks, warns, notes = [], [], [], []
    res = dict(toma=os.path.relpath(toma_path, ROOT) if toma_path.startswith(ROOT) else toma_path, game=game_of(toma), steps=steps, blocks=blocks, warnings=warns, notes=notes, numbers=None)
    L, bad = read_limits(); res['limits'] = L
    for b in bad: blocks.append('a limit cannot be read from its source: ' + b)
    # --- the manual steps: counted from the toma itself
    bx = boxes_of(toma); res['boxes'] = bx; ms, mb = manual_steps(toma, bx)
    for m in ms: step(steps, 'manual', m['id'], m['text'], m['status'], m['value'])
    blocks.extend(mb)
    path = find_image(toma, image)
    if path is None:
        blocks.append('the image of the toma cannot be found (give --image; third-party frames are not in the repo)'); res['exit'] = 1; res['seconds'] = time.time() - t0; return res
    if blocks and not bx: res['exit'] = 1; res['seconds'] = time.time() - t0; return res
    # --- the automatic steps
    img = cv2.imread(path, cv2.IMREAD_UNCHANGED); crop, (ox, oy) = E.autocrop(img[:, :, :3]); H, W = crop.shape[:2]
    step(steps, 'auto', 'image', 'load the frame %s: %d x %d' % (os.path.relpath(path, ROOT) if path.startswith(ROOT) else path, img.shape[1], img.shape[0]), 'ok', [img.shape[1], img.shape[0]])
    step(steps, 'auto', 'crop', 'cut the uniform border: frame read %d x %d (origin %d, %d)' % (W, H, ox, oy), 'ok', [W, H, ox, oy])
    band, prof = J.sharp_band(img); party = bool(toma.get('party_boxes_px'))
    step(steps, 'auto', 'band', 'measure the sharp rows: %d-%d of %d (%s)' % (band[0], band[1], img.shape[0], 'applied: the rows outside and the non-hero characters are masked' if party else ('applied (--apply-band, a measurement: the rows outside the band are masked as in OT2)' if apply_band else 'informative only, no row mask is applied: this toma has no party')), 'ok', list(band))
    use_band = party or apply_band; toma['_band'] = band if use_band else None
    hero_box, hero_name = J.hero_of(toma) if party else (toma['hero_box_px'], 'hero')
    toma_run = dict(toma, hero_box_px=list(hero_box))
    def reader(nb, hero=None):
        if party: return J.read(img, toma_run, boot=nb, hero=hero)
        if apply_band: return E.estimate(img, list(hero or hero_box), boot=nb, masks_px=J.masks(dict(toma_run, hero_box_px=list(hero or hero_box)), img, band), rows_px=band)    # the OT2 treatment on a frame with no party: the rows outside the band are masked
        return E.estimate(img, list(hero or hero_box), boot=nb)
    try:
        r = reader(boot)
    except Exception as e:
        blocks.append('the estimator fails on this frame: %r' % e); res['exit'] = 1; res['seconds'] = time.time() - t0; return res
    step(steps, 'auto', 'segments', 'line segments (LSD) on the frame%s: %d' % (' inside the band%s' % (', party masked' if party else '') if use_band else '', r['segments']), 'ok' if r['segments'] > 0 else 'block', r['segments'])
    if r['segments'] <= 0: blocks.append('no line segments found')
    p, f = r['pitch'], r['convergence']
    st = r.get('stretch') or {}
    bands = {k: list(TB.pick(r, k)[1]) for k in SIX if k != 'stretch' or st.get('p05') is not None}     # the bands as the table prints them (p05-p95 of all the resamples; the hero rows: the box +-1 px)
    mb = {k: [d['main_branch']['p05'], d['main_branch']['p95']] for k, d in (('pitch', p), ('fov', f), ('stretch', st)) if d.get('main_branch')}   # the same on the main branch (without the resamples on the degenerate one)
    n = dict(pitch=p['value'], fov=f['value'], stretch=st.get('value'), hero_size=r['hero_size']['value'], feet_x=r['feet']['x'], feet_y=r['feet']['y'], bands=bands, bands_main_branch=mb, n_boot=p['n_boot'], n_corner=p['n_corner'])
    res['numbers'] = n; res['derived_lean_edge_deg'] = r['lean']['pred']
    step(steps, 'auto', 'fit', 'centred pinhole fit: pitch %.3f deg, FOV %.3f deg (%d bootstrap resamples; bands p05-p95 pitch %.2f-%.2f, FOV %.2f-%.2f)' % (n['pitch'], n['fov'], n['n_boot'], *n['bands']['pitch'], *n['bands']['fov']), 'ok', [n['pitch'], n['fov']])
    # --- block: degenerate fit (on the lower bound of the search box)
    cn = L.get('corner')
    if fit_degenerate(n['pitch'], n['fov'], L): blocks.append('degenerate fit: pitch %.3f or FOV %.3f is below %.1f deg (the lower bound of the search box, the second branch of the score surface)' % (n['pitch'], n['fov'], cn)); steps[-1]['status'] = 'block'
    if n['n_corner']: notes.append('%d of %d bootstrap resamples sit on that degenerate branch (the table uses the main branch for its bands)' % (n['n_corner'], n['n_boot']))
    fr = r['free_py']
    if cn is not None and (fr['pitch'] < cn or fr['fov'] > 80 or abs(fr['py']) > 0.5): notes.append('the free 3-DOF fit is degenerate on this frame (pitch %.2f, FOV %.2f, py %+.2f H, E %.3f): the data do not identify FOV and the principal point apart; the table keeps the centred fit' % (fr['pitch'], fr['fov'], fr['py'], fr['E']))
    # --- the pitch against the viewer and the loop (limits READ from their sources)
    if 'view_lo' in L:
        lo, hi, mg = L['view_lo'], L['view_hi'], L.get('margin', 0.0)
        stt, msg, gap = pitch_check(n['pitch'], L, n['bands']['pitch'], margin_mode); which = 'lower' if n['pitch'] - lo <= hi - n['pitch'] else 'upper'
        s = step(steps, 'auto', 'viewer', 'pitch against the viewer clamp [%g, %g] (src/ui.js): %.3f deg, %.3f deg from the %s limit; closure tolerance %g deg (tolerancia.json)' % (lo, hi, n['pitch'], gap, which, mg), stt, gap)
        if stt == 'block': blocks.append(msg)
        elif stt == 'warn': warns.append(msg)
        elif n['bands_main_branch']['pitch'][0] < lo or n['bands_main_branch']['pitch'][1] > hi: notes.append('the p05-p95 band of the pitch reaches past the viewer limit')
        if 'loop_lo_default' in L:
            need = n['pitch'] < L['loop_lo_default']
            cmd = 'python3 tools/vista/loop.py --shot <frame> --toma %s --out <dir>%s' % (res['toma'], (' --pitch-min %g' % lo) if need else '')
            step(steps, 'auto', 'loop_cmd', 'command for the closed loop: %s%s' % (cmd, ' (the default search box starts at %g deg, above this pitch: --pitch-min is added, from the viewer clamp)' % L['loop_lo_default'] if need else ''), 'ok', cmd)
            res['loop_command'] = cmd
        if 'loop_hi' in L and n['pitch'] > L['loop_hi']: blocks.append('pitch %.3f is above the loop search box (%g)' % (n['pitch'], L['loop_hi']))
    # --- the frame serves: depth directions and long vertical edges (the conditions of the choice of the frame, measured)
    shot = dict(r, sharp_band_px=list(band if use_band else (0, img.shape[0])))
    try:
        S = J2.sanity(img, dict(toma_run, hero=hero_name) if party else toma_run, shot, tuple(shot['sharp_band_px']))
        res['frame_check'] = S; ok_f = S['n_depth_directions'] >= 2 and S['long_vertical_edges'] >= 3
        step(steps, 'auto', 'serves', 'the frame serves: %d depth direction clusters (>= 2 wanted), %d long vertical edges (>= 3 wanted) at x %s' % (S['n_depth_directions'], S['long_vertical_edges'], '%.0f-%.0f' % tuple(S['x_range_long_vertical']) if S['x_range_long_vertical'] else '-'), 'ok' if ok_f else 'warn', [S['n_depth_directions'], S['long_vertical_edges']])
        if not ok_f: warns.append('the frame has %d depth direction clusters and %d long vertical edges (the choice of the frame asked for >= 2 and >= 3): the pitch / FOV fit is weakly constrained' % (S['n_depth_directions'], S['long_vertical_edges']))
    except Exception as e: warns.append('the frame check could not run: %r' % e)
    step(steps, 'auto', 'lean', 'lean of the verticals derived from the fit: %.2f deg at the frame edge' % r['lean']['pred'], 'ok', r['lean']['pred'])
    # --- the stretch: is there a floor circle, do the candidates agree, does it depend on the hero's mask?
    cands = [c for c in (r.get('stretch_candidates') or []) if c.get('safe') and c.get('inside')]
    sres = dict(value=n['stretch'], candidates=[dict(cx=c['cx'], cy=c['cy'], implied_s=c['implied_s'], rank=c['rank_score']) for c in cands[:4]])
    why = []
    if n['stretch'] is None or not np.isfinite(n['stretch']): why.append('no floor circle (ellipse) found: the stretch is not measured')
    else:
        e = st['ellipse']; rr = st['measured_ratio']; lo_r, hi_r = L.get('ratio_lo', 0), L.get('ratio_hi', 1)
        sres.update(ellipse_px=[e['cx_px'], e['cy_px'], e['a_px'], e['b_px']], axis_ratio=rr, rule=[lo_r, hi_r], margin_to_rule=min(rr - lo_r, hi_r - rr))
        band_s = n['bands_main_branch'].get('stretch') or n['bands'].get('stretch'); by_hero = None
        if len(cands) > 1: notes.append('floor-circle candidates the estimator ranked (implied stretch, rank): %s; the chosen one is the first' % ', '.join('%.3f (%.2f)' % (c['implied_s'], c['rank_score']) for c in cands[:4]))
        else: notes.append('a single floor-circle candidate passes the rules: no second one to compare it with')
        if party:
            by_hero = {hero_name: n['stretch']}
            for k, b in bx.items():
                if k != hero_name: by_hero[k] = (reader(8, hero=b).get('stretch') or {}).get('value')
            sres['by_hero'] = by_hero
        w, _ = stretch_flags(rr, e['a_px'], L, by_hero, band_s); why.extend(w)
        if not party: notes.append('the stretch cannot be tested against the hero mask: the other characters are not annotated in this toma')
    sres['reliable'] = not why; res['stretch'] = sres
    step(steps, 'auto', 'stretch', 'depth stretch %s%s' % ('%.3f' % n['stretch'] if n['stretch'] is not None and np.isfinite(n['stretch']) else 'none', '' if not why else ' - NOT RELIABLE: ' + '; '.join(why)), 'ok' if not why else 'warn', n['stretch'])
    for w in why: warns.append('stretch: ' + w)
    step(steps, 'auto', 'hero', 'hero numbers from the box %s: size %.4f of the frame height, feet (%.4f, %.4f) - an input datum, not a measurement of the frame' % (hero_name or 'hero', n['hero_size'], n['feet_x'], n['feet_y']), 'ok', [n['hero_size'], n['feet_x'], n['feet_y']])
    # --- reproduction: the same read again must give the same numbers
    if not HOOKS.get('no_repro'):
        r2 = reader(boot)
        same = all(r2[k]['value'] == r[k]['value'] for k in ('pitch', 'convergence')) and (r2['stretch'] or {}).get('value') == (r['stretch'] or {}).get('value') and r2['hero_size']['value'] == r['hero_size']['value']
        step(steps, 'auto', 'repro', 'reproducible: a second read gives the %s numbers' % ('same' if same else 'DIFFERENT'), 'ok' if same else 'block', same)
        if not same: blocks.append('the read is not reproducible (two reads of the same frame differ)')
    res['apply_band'] = bool(apply_band); res['n_manual'] = sum(s['kind'] == 'manual' for s in steps); res['n_auto'] = sum(s['kind'] == 'auto' for s in steps)
    res['exit'] = exit_code(blocks, warns); res['seconds'] = time.time() - t0; res['boot'] = boot
    return res


# ---------------------------------------------------------------- text
def fmt_toma(res):
    s = ['TOMA %s   (game: %s)' % (res['toma'], res['game'])]
    for st in res['steps']: s.append('  %2d %-6s [%-5s] %s' % (st['n'], st['kind'], st['status'], st['text']))
    if res.get('numbers'):
        n = res['numbers']; s.append('  six numbers: pitch %.3f  FOV %.3f  stretch %s  hero size %.4f  feet %.4f / %.4f' % (n['pitch'], n['fov'], '%.3f' % n['stretch'] if n['stretch'] is not None and np.isfinite(n['stretch']) else 'none', n['hero_size'], n['feet_x'], n['feet_y']))
    s.append('  STEPS: %s manual, %s automatic' % (res.get('n_manual', '?'), res.get('n_auto', '?')))
    for b in res['blocks']: s.append('  BLOCK   %s' % b)
    for w in res['warnings']: s.append('  WARNING %s' % w)
    for x in res['notes']: s.append('  note    %s' % x)
    s.append('  EXIT %d (%s)   %.0f s' % (res['exit'], {0: 'no problem', 1: 'BLOCK: the loop cannot be run on this toma', 2: 'can be processed, some number is not reliable'}[res['exit']], res.get('seconds', 0)))
    return '\n'.join(s)


def coherence(rows):
    """One row per game with >= 2 processable tomas: the cameras of the same game, how far apart (pitch, FOV) and whether their p05-p95 bands overlap. Pure function of the rows (tests feed it synthetic ones)."""
    games = {}
    for r in rows:
        if r.get('numbers'): games.setdefault(r['game'], []).append(r)
    out = []
    for g, rs in sorted(games.items()):
        if len(rs) < 2: out.append(dict(game=g, n=len(rs), status='n/a', text='only one processable toma of this game: nothing to compare')); continue
        d = {}
        for k in ('pitch', 'fov'):
            v = [x['numbers'][k] for x in rs]; bands = [x['numbers']['bands'][k] for x in rs]
            d[k] = dict(min=min(v), max=max(v), spread=max(v) - min(v), bands_overlap=max(b[0] for b in bands) <= min(b[1] for b in bands))
        out.append(dict(game=g, n=len(rs), status='coherent' if all(x['bands_overlap'] for x in d.values()) else 'DIFFERENT', detail=d, tomas=[x['toma'] for x in rs],
                        text='%d tomas: pitch %.2f-%.2f (spread %.2f, bands %s), FOV %.2f-%.2f (spread %.2f, bands %s)' % (len(rs), d['pitch']['min'], d['pitch']['max'], d['pitch']['spread'], 'overlap' if d['pitch']['bands_overlap'] else 'DO NOT overlap', d['fov']['min'], d['fov']['max'], d['fov']['spread'], 'overlap' if d['fov']['bands_overlap'] else 'DO NOT overlap')))
    return out


def short(msg):
    for key, lab in (('en el borde', 'pitch at the limit (clip in band)'), ('FUERA de la banda', 'pitch clip outside the band'), ('OUTSIDE the viewer', 'pitch outside the viewer range'), ('closer than the closure tolerance', 'pitch at the viewer limit'), ('one pixel of the ellipse', 'stretch: ratio at the rule bound'), ('depends on which character', 'stretch: depends on the hero'),
                     ('degenerate fit', 'degenerate fit'), ('no hero box', 'no box'), ('declare', 'hero not declared'), ('not a valid rectangle', 'bad box'), ('cannot be found', 'image not found'), ('not reproducible', 'not reproducible'), ('depth direction', 'frame weak'), ('no floor circle', 'stretch: no circle'), ('cannot be read', 'limit unreadable'), ('estimator fails', 'estimator fails')):
        if key in msg: return lab
    return msg[:40]


def fmt_batch(rows, coh):
    h = '%-34s %-10s %6s %6s %8s %7s %-9s %-4s  %s' % ('toma', 'game', 'manual', 'auto', 'pitch', 'FOV', 'stretch', 'exit', 'reasons')
    s = [h, '-' * len(h)]
    for r in rows:
        n = r.get('numbers'); why = ['BLOCK ' + short(x) for x in r['blocks']] + [short(x) for x in r['warnings']]
        s.append('%-34s %-10s %6s %6s %8s %7s %-9s %-4d  %s' % (os.path.basename(r['toma'])[:34], r['game'][:10], r.get('n_manual', '-'), r.get('n_auto', '-'), '%.3f' % n['pitch'] if n else '-', '%.3f' % n['fov'] if n else '-',
                                                          ('%.3f' % n['stretch'] if r['stretch']['reliable'] else '%.3f (!)' % n['stretch'] if n['stretch'] is not None and np.isfinite(n['stretch']) else 'none (!)') if n else '-', r['exit'], '; '.join(why) if why else ''))
    for c in coh: s.append('COHERENCE  game %-10s %-9s %s' % (c['game'], c['status'], c['text']))
    s.append('BATCH EXIT %d' % max(r['exit'] for r in rows))
    return '\n'.join(s)


def vs_committed(toma_path, res):
    """The numbers of this read against the committed table of the same toma (judge column and band): a MEASUREMENT of what a change in the treatment (e.g. --apply-band) does. Nothing is written to the table."""
    key = os.path.splitext(os.path.basename(toma_path))[0]
    if key not in COMMITTED: return None
    T = json.load(open(COMMITTED[key])); out = {}
    for row in T['rows']:
        k = row['id']; v = res['numbers'][k]; b = res['numbers']['bands'].get(k)
        out[k] = dict(committed=row['judge'], now=v, diff=v - row['judge'], committed_band=row['judge_band'], band=b)
    return out


def fmt_vs(d):
    if not d: return '  (no committed table for this toma)'
    s = ['  AGAINST THE COMMITTED TABLE (judge column; the table is not changed):', '    %-10s %10s %10s %9s   %-17s %-17s' % ('number', 'committed', 'now', 'diff', 'committed band', 'band now')]
    for k, v in d.items(): s.append('    %-10s %10.4f %10.4f %+9.4f   %-17s %-17s' % (k, v['committed'], v['now'], v['diff'], '%.4f-%.4f' % tuple(v['committed_band']), '%.4f-%.4f' % tuple(v['band']) if v['band'] else '-'))
    return '\n'.join(s)


# ---------------------------------------------------------------- autotest
def autotest(boot):
    out, rows = [], []
    for key, tp in (('juez_3f_Y10', os.path.join(HERE, 'tomas/juez_3f_Y10.json')), ('juez_OT2_12', os.path.join(HERE, 'tomas/juez_OT2_12.json'))):
        res = preflight(tp, boot=boot); rows.append(res); T = json.load(open(COMMITTED[key])); comp = {}
        if res.get('numbers') is None: out.append((key, False, 'the preflight produced no numbers (exit %d): %s' % (res['exit'], '; '.join(res['blocks'])))); continue
        for row in T['rows']:
            k = row['id']; v = res['numbers'][k]; comp[k] = dict(committed=row['judge'], verifier=v, diff=v - row['judge'])
        same = all(abs(c['diff']) <= 1e-9 for c in comp.values())
        bands = {}
        if boot >= T['boot']['judge']:
            for row in T['rows']:
                k = row['id']; b = res['numbers']['bands'].get(k)
                if b: bands[k] = max(abs(b[0] - row['judge_band'][0]), abs(b[1] - row['judge_band'][1]))
            same = same and all(x <= 1e-9 for x in bands.values())
        out.append((key, same, '; '.join('%s %.6f vs %.6f' % (k, c['verifier'], c['committed']) for k, c in comp.items()) + ('; bands compared (max |diff| %.2g)' % max(bands.values()) if bands else '; bands not compared (boot %d < table %d)' % (boot, T['boot']['judge']))))
    return out, rows


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('toma', nargs='?'); ap.add_argument('--batch', nargs='+'); ap.add_argument('--autotest', action='store_true'); ap.add_argument('--image'); ap.add_argument('--boot', type=int, default=40)
    ap.add_argument('--json'); ap.add_argument('--margin', choices=['band', 'block'], default='band'); ap.add_argument('--apply-band', action='store_true'); a = ap.parse_args()
    if a.autotest:
        res, rows = autotest(a.boot)
        for k, ok, txt in res: print('%s %s  %s' % ('SAME  ' if ok else 'DIFFER', k, txt))
        for r in rows: print('       %s: exit %d, %d manual / %d automatic steps' % (r['toma'], r['exit'], r.get('n_manual', 0), r.get('n_auto', 0)))
        bad = not all(ok for _, ok, _ in res); print('AUTOTEST %s' % ('FAILED: the tool does not give the committed numbers' if bad else 'OK: the tool gives the committed numbers')); sys.exit(1 if bad else 0)
    if a.batch:
        rows = [preflight(p, boot=a.boot, margin_mode=a.margin, apply_band=a.apply_band) for p in a.batch]; coh = coherence(rows); print(fmt_batch(rows, coh))
        if a.json: json.dump(dict(rows=rows, coherence=coh), open(a.json, 'w'), indent=1, default=float)
        sys.exit(max(r['exit'] for r in rows))
    if not a.toma: ap.error('give a toma, --batch or --autotest')
    res = preflight(a.toma, image=a.image, boot=a.boot, margin_mode=a.margin, apply_band=a.apply_band); print(fmt_toma(res))
    if a.apply_band and res.get('numbers'): res['vs_committed'] = vs_committed(a.toma, res); print(fmt_vs(res['vs_committed']))
    if a.json: json.dump(res, open(a.json, 'w'), indent=1, default=float)
    sys.exit(res['exit'])


if __name__ == '__main__':
    main()
