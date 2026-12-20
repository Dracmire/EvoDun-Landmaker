#!/usr/bin/env python3
"""STAGE 3 · VISTA DEL JUEZ, second judge (OT2 nº 12): tests of the tool made judge-parametric (tools/vista/juez.py, cadena.py, juez2.py), each with its NAMED mutation that must turn it red. No tolerance is chosen or moved: the tests pin what the tools DO
(the committed numbers reproduce, the band rule, the masks, the hero rule, the chain detector), not a verdict. The Y10 tests (test_vista, test_vista_corr, test_fugas_f, test_t5) are not touched.

  python3 tools/vista/test_juez2.py [--mut]

  J1 the committed table (tabla.json) is REPRODUCED from the committed loop numbers (loop/{shot,render_final,loop}.json) and tools/vista/tolerancia.json as it is; the six `asked` are the shot's; every mark equals its recomputed value
                                                                                                                                    M1 a tolerance file with one closure tolerance x0.001 -> RED
  J2 the sharp band: the rule on the frame itself gives the committed rows (26-586); the blurred top / bottom rows are outside it                         M2 band_inverted (the blurred rows kept) -> RED   M3 no_band (every row) -> RED
  J3 the masks: two blurred-row rectangles + one padded box per NON-hero character (4 in total); the three party boxes are never inside the hero's own mask   M4 no_party_masks -> RED
  J4 the hero rule: the character whose box centre is nearest to the frame centre (centre); declared in the toma                                          M5 hero_leftmost -> RED
  J5 the chain detector on synthetic edges: a straight leaning edge is NOT a chain (max_jump < 0.3 px); the same edge with its lower half shifted 1.6 px IS (max_jump >= 1)  M6 one_piece (K = 1) -> RED   M7 jump_big (JUMP 3 px) -> RED
  J7 the chain detector on PR #192's render (committed, y10): x863 flagged, the 7 others not (the validation the detector was built against)                M6b one_piece / M7b jump_big / M8b unsigned (the first version of the detector) -> RED
  J8 the f block of OT2 nº 12 is REPRODUCED from the committed render (our greybox) and the committed shot: f, n, CI of the render control (a) = the committed ones, seed fixed;
     the committed chain flags equal the recomputed ones for the render                                                                                      M9 the band rows of the render not masked -> RED
  J9 the three characters (personajes.json): pitch, FOV and the derived lean are the SAME with each of the three as the hero (bands too); the three hero rows differ; the stretch of the left and the right are equal to each other
     and differ from the centre's (the door stoop candidate is lost under the padded mask of the centre character: the caveat of the report, pinned as measured)   M10 the party not masked in the other reads (no_party_masks) -> RED
  J10 the committed vista.json is the six numbers + the camera of the loop's final iteration (`vista` field) and the render json says the same six numbers"""
import os, sys, json, argparse, copy
import numpy as np, cv2
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..')); sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, '..', 'fugas'))
import estimar as E, juez as J, cadena as CH, tabla as TB, fugas_f as F, juez2 as J2
OUT = os.path.join(ROOT, 'docs/crystallizers/03-stage/shots/vista_juez/ot2_12'); LOOP = os.path.join(OUT, 'loop'); Y10 = os.path.join(ROOT, 'docs/crystallizers/03-stage/shots/vista_juez/y10')
TOMA = os.path.join(HERE, 'tomas/juez_OT2_12.json')
RES = []


def check(name, ok, info=''):
    RES.append((name, bool(ok), info)); print(('PASS ' if ok else 'FAIL ') + name + (' · ' + info if info else ''))


def clear():
    for m in (J, CH, TB, J2, E): m.HOOKS.clear()


def synth(shift=0.0, line=0, H=240, W=80):
    """A bright half plane to the right of a leaning edge (x = 40 + (120 - y) * tan 2 deg; the lower half shifted by `shift` px); `line` > 0 adds a dark line 3 px to the right of the edge (the other polarity, STRONGER than the edge on the lower half when line > 1)."""
    g = np.full((H, W), 60.0, np.float32); t = np.tan(np.radians(2.0))
    for y in range(H):
        x0 = 40 + (120 - y) * t + (shift if y > H // 2 else 0.0); xs = np.arange(W); g[y] = 60 + 120 * np.clip(xs - x0 + 0.5, 0, 1)
        if line:
            for k, a in enumerate(np.arange(W)):
                d = abs(a - (x0 + 3.0 + (4 if y > H // 2 else 0)))
                if d < 1.5: g[y, a] -= (110 * line if y > H // 2 else 40 * line) * (1.5 - d) / 1.5
    return g


def row_of(g):
    return dict(x_px=40.0, y_px=g.shape[0] / 2.0, len_px=g.shape[0] * 0.7, lean_deg=2.0)


def test_J1():
    clear(); T0 = json.load(open(os.path.join(OUT, 'tabla.json'))); T = TB.build(LOOP, render_dir=OUT)
    same = all(a['judge'] == b['judge'] and a['render'] == b['render'] and a['closure'] == b['closure'] and a['fidelity'] == b['fidelity'] for a, b in zip(T0['rows'], T['rows']))
    shot = json.load(open(os.path.join(LOOP, 'shot.json'))); asked = {k: TB.pick(shot, k)[0] for k, _ in TB.NAMES}
    check('J1 committed table reproduced (rows, closure, fidelity) from the committed loop numbers', same and all(abs(r['judge'] - asked[r['id']]) < 1e-12 for r in T['rows']), 'rows %d' % len(T['rows']))
    return T


def test_J1_mut():
    clear(); tol = json.load(open(os.path.join(ROOT, 'tools/vista/tolerancia.json'))); tol['closure']['pitch_deg'] *= 0.001
    p = os.path.join('/tmp', 'tol_mut_juez2.json'); json.dump(tol, open(p, 'w')); T0 = json.load(open(os.path.join(OUT, 'tabla.json'))); T = TB.build(LOOP, tol_path=p, render_dir=OUT)
    return all(a['closure'] == b['closure'] for a, b in zip(T0['rows'], T['rows']))


def band_now(img):
    return J.sharp_band(img)[0]


def test_J2(img):
    clear(); shot = json.load(open(os.path.join(LOOP, 'shot.json'))); b = band_now(img); H = img.shape[0]
    check('J2 sharp band = the committed rows, the blurred top and bottom rows are outside it', list(b) == shot['sharp_band_px'] and b[0] > 6 + 5 and b[1] < H - 6 - 5 and (b[1] - b[0]) > 0.5 * H, 'band %s of %d rows' % (list(b), H))
    return b


def test_J2_mut(img, mode):
    clear(); J.HOOKS[mode] = True
    if mode == 'no_band':
        toma = J.load_toma(TOMA); toma.pop('_band', None); m = J.masks(dict(toma, hero_box_px=toma['hero_box_px']), img, None); return len(m) == 4       # without a band there are no row masks
    b = band_now(img); H = img.shape[0]; return list(b) == json.load(open(os.path.join(LOOP, 'shot.json')))['sharp_band_px']


def test_J3(img):
    clear(); toma = J.load_toma(TOMA); band = band_now(img); m = J.masks(dict(toma, hero_box_px=J.hero_of(toma)[0]), img, band); hb = toma['party_boxes_px'][toma['hero']]
    cover = lambda poly, x, y: min(p[0] for p in poly) <= x <= max(p[0] for p in poly) and min(p[1] for p in poly) <= y <= max(p[1] for p in poly)
    others = [b for k, b in toma['party_boxes_px'].items() if k != toma['hero']]
    ok = len(m) == 2 + len(others) and all(any(cover(p, (b[0] + b[2]) / 2, (b[1] + b[3]) / 2) for p in m[2:]) for b in others) and not any(cover(p, (hb[0] + hb[2]) / 2, (hb[1] + hb[3]) / 2) for p in m[2:])
    check('J3 masks = 2 blurred-row rectangles + a padded box per non-hero character, never the hero\'s', ok, '%d polygons' % len(m))


def test_J3_mut(img):
    clear(); J.HOOKS['no_party_masks'] = True; toma = J.load_toma(TOMA); m = J.masks(dict(toma, hero_box_px=J.hero_of(toma)[0]), img, band_now(img)); clear(); return len(m) == 4


def test_J4():
    clear(); toma = J.load_toma(TOMA); box, name = J.hero_of(toma)
    check('J4 hero = the character whose box centre is nearest to the frame centre, the toma declares the same', name == toma['hero'] == 'centre' and list(box) == list(toma['hero_box_px']), name)


def test_J4_mut():
    clear(); J.HOOKS['hero_leftmost'] = True; toma = J.load_toma(TOMA); name = J.hero_of(toma)[1]; clear(); return name == toma['hero']


def chain_of(g):
    gs = CH.gradient_x(g); return CH.analyse(gs, row_of(g))


def test_J5():
    clear(); a = chain_of(synth(0.0)); b = chain_of(synth(1.6))
    check('J5 chain detector on synthetic edges: straight edge not flagged, the one with a 1.6 px step is', (not a['chain']) and a['max_jump'] < 0.3 and b['chain'] and b['max_jump'] >= 1.0, 'straight %.2f px, stepped %.2f px' % (a['max_jump'], b['max_jump']))


def test_J5_mut(mode):
    clear(); CH.HOOKS[mode] = True; a = chain_of(synth(0.0)); b = chain_of(synth(1.6)); clear(); return (not a['chain']) and b['chain']


def y10_render_flags(flags_hook=None):
    clear(); (CH.HOOKS.update({flags_hook: True}) if flags_hook else None)
    d = json.load(open(os.path.join(Y10, 'fugas_f.json'))); rows = d['render']['edges']['a_long']['rows']; img = cv2.imread(os.path.join(Y10, 'render_final.png'), cv2.IMREAD_UNCHANGED)
    fl = J2.long_flags(img, rows); clear(); return [(round(r['x_px']), f['chain'], f['max_jump']) for r, f in zip(rows, fl)]


def test_J7():
    fl = y10_render_flags(); flagged = [x for x, c, _ in fl if c]
    check('J7 PR #192 render: x863 is the only chain of its long edges (the detector was built against it)', flagged == [863] and len(fl) == 8, 'flagged %s of %d, max_jump x863 %.2f px, others %.2f-%.2f' % (flagged, len(fl), [j for x, c, j in fl if x == 863][0], min(j for x, c, j in fl if x != 863), max(j for x, c, j in fl if x != 863)))


def test_J7_mut(mode):
    fl = y10_render_flags(mode); return [x for x, c, _ in fl if c] == [863]


def f_now(mask_band=True):
    clear(); shot = json.load(open(os.path.join(LOOP, 'shot.json'))); render = json.load(open(os.path.join(OUT, 'render_final.json'))); img_r = cv2.imread(os.path.join(OUT, 'render_final.png'), cv2.IMREAD_UNCHANGED)
    rb = json.load(open(os.path.join(LOOP, 'loop.json')))['final_hero']['sprite']['box']; band_r = J2.render_band(shot); mr = J2.render_masks(img_r, band_r) if mask_band else []
    return F.analyse('render', None, rb, render, masks_px=mr, img=img_r, drop=None), img_r


def test_J8():
    R, img_r = f_now(); c = json.load(open(os.path.join(OUT, 'fugas_f.json')))['render']
    ca, ra = c['edges']['a_long'], R['edges']['a_long']; ok = ca['f']['n'] == ra['f']['n'] and abs(ca['f']['f'] - ra['f']['f']) < 1e-9 and abs(ca['f']['lo'] - ra['f']['lo']) < 1e-9 and abs(ca['f']['hi'] - ra['f']['hi']) < 1e-9
    fl = J2.long_flags(img_r, ra['rows']); ok2 = [bool(x['chain']) for x in fl] == [bool(r['chain']['chain']) for r in ca['rows']]
    check('J8 f block reproduced from the committed render (f, n, CI) and the chain flags equal the committed ones', ok and ok2, 'n %d f %.3f (%.3f ... %.3f), chains %d' % (ra['f']['n'], ra['f']['f'], ra['f']['lo'], ra['f']['hi'], sum(f['chain'] for f in fl)))


def test_J8_mut():
    try: R, _ = f_now(mask_band=False)
    except AssertionError: return False          # fugas_f refuses a refit that does not match the committed fit: the mutation is caught by the tool itself
    c = json.load(open(os.path.join(OUT, 'fugas_f.json')))['render']['edges']['a_long']['f']; return R['edges']['a_long']['f']['n'] == c['n'] and abs(R['edges']['a_long']['f']['f'] - c['f']) < 1e-9


def live_equal(img, hook=None):
    """camera read live (boot 0, no stretch) with the left and with the centre character as the hero: equal to 1e-9 or not"""
    clear(); toma = J.load_toma(TOMA); toma['_band'] = band_now(img)
    if hook: J.HOOKS[hook] = True
    a = J.read(img, toma, boot=0, stretch=False, hero=toma['party_boxes_px']['left']); b = J.read(img, toma, boot=0, stretch=False, hero=toma['party_boxes_px']['centre']); clear()
    return abs(a['pitch']['value'] - b['pitch']['value']) < 1e-9, a['pitch']['value'], b['pitch']['value']


def test_J9(img):
    P = json.load(open(os.path.join(OUT, 'personajes.json'))); g = lambda k, n: P[k]['six'][n]; same = lambda n: abs(g('left', n) - g('centre', n)) < 1e-9 and abs(g('right', n) - g('centre', n)) < 1e-9
    lv = live_equal(img)
    ok = same('pitch') and same('fov') and abs(P['left']['lean_derived'] - P['centre']['lean_derived']) < 1e-9 and abs(P['right']['lean_derived'] - P['centre']['lean_derived']) < 1e-9 and lv[0] \
        and len({round(g(k, 'hero_size'), 4) for k in P}) == 3 and abs(g('left', 'stretch') - g('right', 'stretch')) < 1e-9 and abs(g('left', 'stretch') - g('centre', 'stretch')) > 0.05
    check('J9 three characters: pitch, FOV, derived lean equal (committed and read live); three distinct hero sizes; stretch left = right != centre (door stoop lost under the centre mask)', ok, 'stretch %.4f / %.4f / %.4f' % (g('left', 'stretch'), g('centre', 'stretch'), g('right', 'stretch')))


def test_J9_mut(img):
    return live_equal(img, 'no_party_masks')[0]


def test_J10():
    clear(); V = json.load(open(os.path.join(OUT, 'vista.json'))); L = json.load(open(os.path.join(LOOP, 'loop.json'))); R = json.load(open(os.path.join(OUT, 'render_final.json'))); sh = json.load(open(os.path.join(LOOP, 'shot.json')))
    ok = V['vista']['pitch'] == L['final']['vista']['pitch'] and V['vista']['heroScreen'] == L['final']['vista']['heroScreen'] and abs(V['final_loop']['six']['pitch'] - TB.pick(R, 'pitch')[0]) < 1e-12 and abs(V['shot']['six']['pitch'] - TB.pick(sh, 'pitch')[0]) < 1e-12
    check('J10 vista.json = the six numbers asked + the camera of the final iteration; the render json says the six read back', ok)


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--mut', action='store_true'); a = ap.parse_args()
    img = J.load_image(J.load_toma(TOMA)); test_J1(); test_J2(img); test_J3(img); test_J4(); test_J5(); test_J7(); test_J8(); test_J9(img); test_J10()
    if a.mut:
        M = [('M1 tolerance x0.001', test_J1_mut, 'J1'), ('M2 band_inverted', lambda: test_J2_mut(img, 'band_inverted'), 'J2'), ('M3 no_band', lambda: test_J2_mut(img, 'no_band'), 'J2'), ('M4 no_party_masks', lambda: test_J3_mut(img), 'J3'), ('M5 hero_leftmost', test_J4_mut, 'J4'),
             ('M6 one_piece', lambda: test_J5_mut('one_piece'), 'J5'), ('M7 jump_big', lambda: test_J5_mut('jump_big'), 'J5'), ('M6b one_piece on x863', lambda: test_J7_mut('one_piece'), 'J7'), ('M7b jump_big on x863', lambda: test_J7_mut('jump_big'), 'J7'),
             ('M8b unsigned on x863', lambda: test_J7_mut('unsigned'), 'J7'), ('M9 render band rows not masked', test_J8_mut, 'J8'), ('M10 party not masked, hero changes the camera', lambda: test_J9_mut(img), 'J9')]
        for n, f, t in M:
            ok = f(); check('MUTATION %s turns %s RED' % (n, t), not ok)
    bad = [n for n, ok, _ in RES if not ok]; print('\n%s' % ('ALL OK' if not bad else 'FAILED: %s' % bad)); sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
