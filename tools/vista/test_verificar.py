#!/usr/bin/env python3
"""STAGE 3 · VISTA DEL JUEZ, the preflight (tools/vista/verificar.py): tests, each with its NAMED mutation that must turn it red. The tool only measures and counts: nothing here chooses a tolerance, the tests pin what it DOES.

  python3 tools/vista/test_verificar.py [--mut] [--fast]        (--fast skips V8: the two full preflights, ~3 min)

  V1 the limits are READ from their sources: a temporary tree whose src/ui.js clamps at [16, 88], whose loop.py / estimar.py / tolerancia.json carry other numbers, gives THOSE numbers; the real tree gives 15 / 89 / 15.5 / 88 / CORNER / RATIO / 0.5
                                                                                                                                                           M1 the limits typed in -> RED
  V2 the pitch against the viewer: outside -> block; 0.003 deg from the limit (closer than the closure tolerance) -> block as written and warn with `--margin warn`; 8 deg away -> ok; the upper limit the same
                                                                                                                                                           M2 the margin ignored -> RED
  V3 the manual steps are counted from the toma: OT2 nº 12 = 3 hand boxes + the declaration of the hero (4), Y10 = 1 box; two boxes with no declaration is a block; a toma with no box is a block (exit 1 before anything is read)
                                                                                                                                                           M3 the box check dropped -> RED
  V4 the degenerate fit (pitch or FOV below CORNER) is a block
  V5 the stretch flags: OT2's stoop (axis ratio 0.276, a 30.9 px, bound 0.27) is within one pixel of the rule's bound -> flagged; Y10's circle (0.520, 61 px) -> not; a stretch that leaves the band when another character is the hero -> flagged
                                                                                                                                                           M4 the hero test dropped -> RED
  V6 exit code: blocks win over warnings; warnings alone give 2; nothing gives 0
  V7 the coherence row: two tomas of one game with overlapping bands -> coherent; disjoint -> DIFFERENT; a single toma -> n/a; two games are never mixed
  V8 the two committed tomas, preflight at boot 8: the six numbers equal their committed tabla.json (judge column) to 1e-9 (--autotest); Y10 exits 0 and has 1 manual step, OT2 nº 12 exits 1 with 4 manual steps (3 boxes + hero), 2 with `--margin warn`;
     the stretch of OT2 is flagged and Y10's is not                                                                                                            M5 a tampered committed table -> DIFFER (RED)   M6 the reproducibility step dropped -> RED"""
import os, sys, json, shutil, tempfile, argparse
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..')); sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, '..', 'fugas'))
import verificar as V
RES = []
TOMA_Y10 = os.path.join(HERE, 'tomas/juez_3f_Y10.json'); TOMA_OT2 = os.path.join(HERE, 'tomas/juez_OT2_12.json')


def check(name, ok, info=''):
    RES.append((name, bool(ok), info)); print(('PASS ' if ok else 'FAIL ') + name + (' · ' + info if info else ''))


def clear():
    V.HOOKS.clear()


def fake_root():
    d = tempfile.mkdtemp(prefix='verif_root_')
    for rel in ('src/ui.js', 'tools/vista/loop.py', 'tools/vista/estimar.py', 'tools/vista/tolerancia.json'):
        os.makedirs(os.path.join(d, os.path.dirname(rel)), exist_ok=True); shutil.copy(os.path.join(ROOT, rel), os.path.join(d, rel))
    def r(rel, a, b):
        q = os.path.join(d, rel); t = open(q).read(); assert a in t, (rel, a); open(q, 'w').write(t.replace(a, b))
    r('src/ui.js', 'Math.max(15, Math.min(89, q.pitch', 'Math.max(16, Math.min(88, q.pitch'); r('tools/vista/loop.py', 'default=15.5', 'default=17.5'); r('tools/vista/loop.py', 'HI = np.array([88.0', 'HI = np.array([87.0')
    r('tools/vista/estimar.py', 'CORNER = 5.5', 'CORNER = 6.5'); r('tools/vista/estimar.py', 'RATIO = (0.27, 0.88)', 'RATIO = (0.31, 0.77)')
    t = json.load(open(os.path.join(d, 'tools/vista/tolerancia.json'))); t['closure']['pitch_deg'] = 0.75; json.dump(t, open(os.path.join(d, 'tools/vista/tolerancia.json'), 'w'))
    return d


def test_V1():
    clear(); L, bad = V.read_limits(); d = fake_root(); L2, bad2 = V.read_limits(d); shutil.rmtree(d)
    real = (L.get('view_lo'), L.get('view_hi'), L.get('loop_lo_default'), L.get('loop_hi'), L.get('margin')) == (15.0, 89.0, 15.5, 88.0, 0.5) and 'corner' in L and 'ratio_lo' in L and not bad
    moved = (L2['view_lo'], L2['view_hi'], L2['loop_lo_default'], L2['loop_hi'], L2['corner'], L2['ratio_lo'], L2['ratio_hi'], L2['margin']) == (16.0, 88.0, 17.5, 87.0, 6.5, 0.31, 0.77, 0.75) and not bad2
    check('V1 limits READ from their sources (the real ones, and the ones of a tree whose sources were changed)', real and moved, 'viewer [%g, %g], loop %g-%g, CORNER %g, RATIO %g-%g, margin %g' % (L['view_lo'], L['view_hi'], L['loop_lo_default'], L['loop_hi'], L['corner'], L['ratio_lo'], L['ratio_hi'], L['margin']))


def test_V1_mut():
    clear(); V.HOOKS['limits_copied'] = True; d = fake_root(); L2, _ = V.read_limits(d); shutil.rmtree(d); clear(); return L2.get('view_lo') == 16.0


def test_V2():
    clear(); L, _ = V.read_limits(); g = lambda p, m='block': V.pitch_check(p, L, m)[0]
    ok = g(14.9) == 'block' and g(89.3) == 'block' and g(15.003) == 'block' and g(15.003, 'warn') == 'warn' and g(88.8) == 'block' and g(88.8, 'warn') == 'warn' and g(23.2) == 'ok' and g(15.6) == 'ok' and g(88.4) == 'ok' and g(30) == 'ok'
    check('V2 pitch vs the viewer: outside = block; within the closure tolerance of a limit = block as written / warn with --margin warn; clear of it = ok', ok, '15.003 -> %s / %s, 23.2 -> %s' % (g(15.003), g(15.003, 'warn'), g(23.2)))


def test_V2_mut():
    clear(); V.HOOKS['no_margin'] = True; L, _ = V.read_limits(); r = V.pitch_check(15.003, L, 'block')[0]; clear(); return r == 'block'


def test_V3():
    clear(); y = V.load_toma(TOMA_Y10); o = V.load_toma(TOMA_OT2); my, by = V.manual_steps(y); mo, bo = V.manual_steps(o)
    two = dict(party_boxes_px={'a': [0, 0, 10, 10], 'b': [20, 0, 30, 10]}); m2, b2 = V.manual_steps(two); m0, b0 = V.manual_steps({})
    ok = len(my) == 1 and not by and len(mo) == 4 and not bo and [m['id'] for m in mo] == ['box', 'box', 'box', 'hero'] and b2 and any('declare' in x for x in b2) and b0 and not m0
    # the whole preflight of a toma with no box stops at exit 1 before reading anything heavy
    t = tempfile.NamedTemporaryFile('w', suffix='.json', delete=False); json.dump(dict(image=os.path.join('docs/crystallizers/03-stage/refs/oct2/oct2_16_plaza_fountain_twin_stairs_floor_decal_lions.png')), t); t.close()
    r = V.preflight(t.name, boot=4); os.unlink(t.name)
    check('V3 manual steps counted from the toma (OT2 nº 12: 3 boxes + hero = 4; Y10: 1); two boxes with no declaration, or no box at all, is a block (exit 1)', ok and r['exit'] == 1 and r['numbers'] is None, 'OT2 %d, Y10 %d, no-box exit %d' % (len(mo), len(my), r['exit']))


def test_V3_mut():
    clear(); V.HOOKS['no_boxes_check'] = True; t = tempfile.NamedTemporaryFile('w', suffix='.json', delete=False); json.dump(dict(image='docs/crystallizers/03-stage/refs/oct2/oct2_16_plaza_fountain_twin_stairs_floor_decal_lions.png'), t); t.close()
    try: r = V.preflight(t.name, boot=4)
    except Exception: r = dict(exit=0)
    os.unlink(t.name); clear(); return r['exit'] == 1


def test_V4():
    clear(); L, _ = V.read_limits(); ok = V.fit_degenerate(5.0, 30.0, L) and V.fit_degenerate(20.0, 5.1, L) and not V.fit_degenerate(15.003, 18.768, L)
    check('V4 a fit with the pitch or the FOV below CORNER (the lower bound of the search box) is degenerate; 15.003 / 18.768 is not', ok)


def test_V5():
    clear(); L, _ = V.read_limits(); ot2, _ = V.stretch_flags(0.27600639105775976, 30.863492965698242, L, {'centre': 1.143, 'left': 1.0, 'right': 1.0}, [1.124, 1.159])
    ot2_ratio_only, _ = V.stretch_flags(0.276006, 30.8635, L); y10, _ = V.stretch_flags(0.5195776672100154, 61.0, L); hero_only, _ = V.stretch_flags(0.5, 61.0, L, {'a': 1.1, 'b': 1.0}, [1.07, 1.15])
    ok = len(ot2) == 2 and len(ot2_ratio_only) == 1 and 'pixel' in ot2_ratio_only[0] and not y10 and len(hero_only) == 1 and 'hero' in hero_only[0]
    check('V5 stretch flags: the half-round stoop (ratio 0.276, bound 0.27) is within one pixel of the rule; a real circle (0.520) is not; a stretch that leaves the band with another hero is flagged', ok, 'OT2 %d reasons, Y10 %d' % (len(ot2), len(y10)))


def test_V5_mut():
    clear(); V.HOOKS['no_hero_test'] = True; L, _ = V.read_limits(); r, _ = V.stretch_flags(0.5, 61.0, L, {'a': 1.1, 'b': 1.0}, [1.07, 1.15]); clear(); return len(r) == 1


def test_V6():
    check('V6 exit code: blocks win over warnings, warnings alone give 2, nothing gives 0', V.exit_code(['b'], ['w']) == 1 and V.exit_code(['b'], []) == 1 and V.exit_code([], ['w']) == 2 and V.exit_code([], []) == 0)


def test_V7():
    row = lambda g, p, f, pb, fb, t='x': dict(game=g, toma=t, numbers=dict(pitch=p, fov=f, bands=dict(pitch=pb, fov=fb)))
    a = V.coherence([row('oct2', 15.0, 18.8, [14.8, 15.2], [18.4, 19.0]), row('oct2', 15.1, 18.9, [14.9, 15.3], [18.5, 19.2]), row('y10', 23.2, 24.3, [22.2, 23.8], [23.2, 25.0])])
    b = V.coherence([row('oct2', 15.0, 18.8, [14.8, 15.2], [18.4, 19.0]), row('oct2', 25.0, 30.0, [24.5, 25.5], [29.0, 31.0])])
    c = V.coherence([dict(game='oct2', toma='z', numbers=None), row('oct2', 15.0, 18.8, [14.8, 15.2], [18.4, 19.0])])
    by = {x['game']: x for x in a}
    check('V7 coherence row: overlapping bands = coherent, disjoint = DIFFERENT, one toma = n/a, games never mixed, a toma with no numbers is left out', by['oct2']['status'] == 'coherent' and by['oct2']['n'] == 2 and by['y10']['status'] == 'n/a' and b[0]['status'] == 'DIFFERENT' and c[0]['status'] == 'n/a')


def test_V8(fast):
    if fast: print('SKIP V8 (--fast)'); return
    if V.find_image(V.load_toma(TOMA_Y10)) is None: print('SKIP V8: the Y10 frame is third-party and not in the repo (tools/ui/out/vista_juez_y10/juez/)'); return
    clear(); res, rows = V.autotest(8); y, o = rows; ow = V.preflight(TOMA_OT2, boot=8, margin_mode='warn')
    same = all(ok for _, ok, _ in res)
    ok = same and y['exit'] == 0 and y['n_manual'] == 1 and o['exit'] == 1 and o['n_manual'] == 4 and ow['exit'] == 2 and not o['stretch']['reliable'] and y['stretch']['reliable'] and all(any(x['id'] == 'repro' and x['status'] == 'ok' for x in r['steps']) for r in rows) and abs(o['numbers']['pitch'] - 15.0) < 0.01 and V.pitch_check(o['numbers']['pitch'], o['limits'])[2] < 0.01
    check('V8 the two committed tomas: numbers equal their tabla.json; Y10 exit 0 / 1 manual; OT2 nº 12 exit 1 (as written) / 2 with --margin warn / 4 manual; OT2 stretch not reliable, Y10 reliable', ok, '; '.join('%s %s' % (k, 'SAME' if s else 'DIFFER') for k, s, _ in res) + '; exits Y10 %d, OT2 %d, OT2 warn %d' % (y['exit'], o['exit'], ow['exit']))
    return rows


def test_V8_mut():
    clear(); d = tempfile.mkdtemp(); t = json.load(open(V.COMMITTED['juez_OT2_12'])); t['rows'][0]['judge'] += 0.01; p = os.path.join(d, 'tabla.json'); json.dump(t, open(p, 'w'))
    old = dict(V.COMMITTED); V.COMMITTED['juez_OT2_12'] = p
    try: res, _ = V.autotest(8)
    finally: V.COMMITTED.update(old)
    shutil.rmtree(d); return all(ok for _, ok, _ in res)


def test_V8_mut_repro():
    clear(); V.HOOKS['no_repro'] = True; r = V.preflight(TOMA_OT2, boot=8); clear(); return any(s['id'] == 'repro' for s in r['steps'])


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--mut', action='store_true'); ap.add_argument('--fast', action='store_true'); a = ap.parse_args()
    test_V1(); test_V2(); test_V3(); test_V4(); test_V5(); test_V6(); test_V7(); test_V8(a.fast)
    if a.mut:
        M = [('M1 limits typed in', test_V1_mut, 'V1'), ('M2 margin ignored', test_V2_mut, 'V2'), ('M3 box check dropped', test_V3_mut, 'V3'), ('M4 hero test dropped', test_V5_mut, 'V5')]
        if not a.fast: M += [('M5 tampered committed table', test_V8_mut, 'V8'), ('M6 reproducibility step dropped', test_V8_mut_repro, 'V8')]
        for n, f, t in M:
            ok = f(); check('MUTATION %s turns %s RED' % (n, t), not ok)
    clear(); bad = [n for n, ok, _ in RES if not ok]; print('\n%s' % ('ALL OK' if not bad else 'FAILED: %s' % bad)); sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
