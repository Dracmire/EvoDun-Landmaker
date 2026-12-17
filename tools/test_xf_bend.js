/* STAGE 3 · T · THE WORLD BEND (E.xf.bend, src/xf.js; go stage3_T_bend, [R] 2026-12-17, approved by [U]): the part of the test that needs no page.
       B(c, d0): h'' = h' - (c / H) max(0, d - d0 H)^2 on the frame (a, u, h') after N_A, d = -u; pipeline A -> N_A -> B -> T -> P.
   (a) c = 0 = TODAY: the composed camera with a bend of c = 0 and the camera WITHOUT the key give exactly the same p, unp, depth, nrm, toP (=== on 10^4 random points, 6 configurations), and both are the camera of origin/main 28dd274 (read with git show, same exactness);
   (b) B^-1(B(V)) = V <= 1e-12 on 10^4 points, c in {+-0.04, +-0.01}, d0 in {0, 3, 10} H; B equals an independent formula written in this file;
   (c) the hero (u = 0, any a, h) is a fixed point; every point with d <= d0 H and all the near side (u >= 0) is unchanged (===); the height and its derivative are continuous at d0 H (finite differences); the drop is c H at d - d0 H = 1 H (c without units);
   (d) unp(p(X)) = X <= 1e-6 tile in Cam 6 and in an orthographic camera (10^4 points of the visible window, hh in {0, +-terH}, both sides of d0, c = +-0.04); the points with two roots are listed apart (not hidden); an extreme case with two roots confirms the ROOT RULE (both preimages project on the
       pixel, the one returned is the NEAREST to the unbent solution);
   (e) the singular plane with the bend (c = -0.04 raises the far ground): the points are COUNTED in stats.sing and the sign of T.fwd never changes; the painter cull sees them (depth = D x 1e3);
   (f) EXPORT: the vertices of the maqueta (X3, Y10, h24) through E.xf.pipeline alone, drawn by an independent pinhole AND an independent re-implementation of N_A + B + T written in this file, land where the composed camera puts them (<= 1e-6 px) with the bend on (c = +-0.04, d0 = 0 and 4 H).
   MUTATIONS (named, each must turn something red): the sign of the drop inverted on the forward only; the inverse absent (unp); the bend applied AFTER T; d0 ignored; H = 1 instead of tilesPerH; the map also on the near side (u > 0); the distance measured from a screen edge instead of the hero.
     NODE_PATH=$(npm root -g) node tools/test_xf_bend.js */
const fs = require('fs'), path = require('path'), vm = require('vm'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
const GOLDEN = JSON.parse(fs.readFileSync(path.join(__dirname, 'data/golden_tlam.json'), 'utf8'));
const MODS = ['png', 'fields', 'shape', 'tech', 'rooms', 'roomtypes', 's3/ns', 's3/shape', 's3/rooms', 's3/roomtypes', 's3/pocket', 'pocket', 'render', 'xf', 's3/camera', 's3/lamcam', 's3/maqueta', 's5/ns', 's5/xform', 's5/scene', 's5/paint', 's5/maqueta', 's5/maqueta_capas'];
const RAD = Math.PI / 180, MAIN_SHA = '28dd274';

const S = { W: 300, H: 300, baseH: -2, levelH: [-2, 0, 5], maxFine: 2, fitH: [-2, 8] }, P = { terH: 1 };
const [PW, PH] = GOLDEN.params.panel, K = GOLDEN.params.K, PIV = [100, 200, 5], PHI = GOLDEN.params.pitch, DT = GOLDEN.params.D_tiles;
let seed = 17; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);

function runChecks(E, extra) {
  const out = []; const ok = (name, cond, ex) => out.push({ name, ok: !!cond, extra: ex });
  const X = E.xf, HH = DT / X.D_REF, persp = (yaw) => ({ kind: 'persp', yaw: yaw || 0, pitch: PHI, zoom: 1, fitSc: K, persH: PH, focus: PIV, panX: 0, panY: 0 });
  const orthoV = (yaw, pitch) => { const v = { kind: 'ortho', yaw: yaw || 0, pitch: pitch === undefined ? PHI : pitch, zoom: 1, fitSc: K, panX: 0, panY: 0 }, c0 = E.makeCam(S, P, v, PW, PH), pf = c0.panFor(PIV[0], PIV[1], PIV[2]); v.panX = pf[0]; v.panY = pf[1]; return v; };
  const comp = (view, xv, XX) => E.makeCam(S, P, Object.assign({}, view, { proj: (XX || X).cam, xf: Object.assign({ ref: PIV, base: 'identity', D: DT }, xv) }), PW, PH);
  const pmax = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const randPts = (n, spread) => { const L = []; for (let i = 0; i < n; i++) L.push([PIV[0] + (rnd() - 0.5) * 2 * spread, PIV[1] + (rnd() - 0.5) * 2 * spread, PIV[2] + (rnd() - 0.5) * 16]); return L; };
  const bd = (c, d0) => ({ c, d0, H: HH });
  const T25 = { p: 0.8 / DT, theta: PHI * RAD };

  // (a) c = 0 is today, exactly; and today is origin/main
  { let XM = null, why = ''; try { const src = cp.execSync(`git show ${MAIN_SHA}:src/xf.js`, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString(), ctx = { Math, Object, Number, Array }; ctx.window = ctx; ctx.EVO = { makeCam: E.makeCam }; vm.createContext(ctx); vm.runInContext(src, ctx); XM = ctx.EVO.xf; } catch (e) { why = e.message.split('\n')[0]; }
    const cfgs = [['Cam 6, T, identity', persp(0), Object.assign({}, T25)], ['Cam 6 yaw 30, T, cavalier', persp(30), Object.assign({ base: 'cavalier' }, T25)], ['ortho, T', orthoV(0), { p: 1 / DT, theta: PHI * RAD }], ['ortho yaw 30, T, cavalier', orthoV(30), { p: -0.6 / DT, theta: 30 * RAD, base: 'cavalier' }], ['Cam 6, T eff', persp(0), { p: 1.1 / DT, theta: 30 * RAD, eff: { p: 1.1 / DT, theta: 30 * RAD } }], ['Cam 6, T off (p = 0), cavalier', persp(0), { p: 0, theta: PHI * RAD, base: 'cavalier' }]];
    let nBad = 0, nPts = 0, nMain = 0, mainBad = 0; const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
    for (const [nm, v, xv] of cfgs) { const a = comp(v, xv), b = comp(v, Object.assign({ bend: { c: 0, d0: 3, H: HH } }, xv)), m = XM ? comp(v, xv, XM) : null;
      for (const [x, y, h] of randPts(1700, 40)) { const q = a.p(x, y, h), q2 = b.p(x, y, h), g = a.unp(q[0], q[1], h), g2 = b.unp(q[0], q[1], h), nr = [a.nrm(0.6, -0.8, x, y), b.nrm(0.6, -0.8, x, y)];
        if (!(same(q, q2) && same(g, g2) && a.depth(x, y, h) === b.depth(x, y, h) && same(nr[0], nr[1]) && same(a.toP(x, y, h), b.toP(x, y, h)))) nBad++; nPts++;
        if (m) { nMain++; if (!(same(q, m.p(x, y, h)) && same(g, m.unp(q[0], q[1], h)) && a.depth(x, y, h) === m.depth(x, y, h) && same(nr[0], m.nrm(0.6, -0.8, x, y)) && same(a.toP(x, y, h), m.toP(x, y, h)))) mainBad++; } } }
    ok(`(a) bend c = 0 (and no key) = today, exactly (===): p, unp, depth, nrm, toP over ${nPts} points x ${cfgs.length} configurations: ${nBad} differ; against src/xf.js of origin/main ${MAIN_SHA}: ${XM ? mainBad + ' of ' + nMain + ' differ' : 'NOT AVAILABLE (' + why + ')'}`, nBad === 0 && nPts >= 10000 && (!XM || mainBad === 0), [nBad, mainBad]); }

  // (b) the map and its inverse
  { let w = 0, wi = 0, n = 0;
    for (const c of [0.04, -0.04, 0.01, -0.01]) for (const d0 of [0, 3, 10]) { const B = X.bend(bd(c, d0)); if (!B) continue;
      for (let i = 0; i < 833; i++) { const V = [(rnd() - 0.5) * 80, (rnd() - 0.5) * 140, (rnd() - 0.5) * 30], R = B.inv(B.fwd(V)); w = Math.max(w, Math.abs(R[0] - V[0]), Math.abs(R[1] - V[1]), Math.abs(R[2] - V[2]));
        const dd = Math.max(0, -V[1] - d0 * HH), want = V[2] - (c / HH) * dd * dd, F = B.fwd(V); wi = Math.max(wi, Math.abs(F[2] - want), Math.abs(F[0] - V[0]), Math.abs(F[1] - V[1])); n++; } }
    ok(`(b) B^-1(B(V)) = V: worst ${w.toExponential(2)} over ${n} points (c in +-0.04, +-0.01; d0 in 0, 3, 10 H); B = the independent formula h - (c / H) max(0, -u - d0 H)^2: worst ${wi.toExponential(2)}`, w <= 1e-12 && wi <= 1e-12 && n > 9900, [w, wi, n]); }

  // (c) fixed points, continuity, the unit of c
  { let wH = 0, wN = 0, nN = 0, wC = 0, wD = 0;
    for (const c of [0.04, -0.04]) for (const d0 of [0, 3, 10]) { const B = X.bend(bd(c, d0)); let moved = 0;
      for (let i = 0; i < 400; i++) { const V = [(rnd() - 0.5) * 60, 0, (rnd() - 0.5) * 20], F = B.fwd(V); if (F[0] !== V[0] || F[1] !== V[1] || F[2] !== V[2]) moved++; } wH += moved;                                       // the hero line: u = 0, any a and h
      for (let i = 0; i < 1500; i++) { const near = rnd() < 0.5, u = near ? rnd() * 40 : -rnd() * d0 * HH, V = [(rnd() - 0.5) * 60, u, (rnd() - 0.5) * 20], F = B.fwd(V); if (F[0] !== V[0] || F[1] !== V[1] || F[2] !== V[2]) wN++; nN++; }   // u >= 0, or d <= d0 H
      const u0 = -d0 * HH, dl = 1e-4, hP = (u) => B.fwd([0, u, 0])[2], cc = Math.abs(c / HH);
      if (!(hP(u0) === 0 && Math.abs(hP(u0 - dl)) <= cc * dl * dl * (1 + 1e-9) && Math.abs(hP(u0 - dl) - hP(u0)) / dl <= cc * dl * 1.01)) wC = Infinity;                      // continuous, and the slope at d0 H is 0 (C1): |h(d0 H + dl)| <= (c / H) dl^2
      wD = Math.max(wD, Math.abs((0 - B.fwd([0, u0 - HH, 0])[2]) / HH - c));                                                                                                  // at d - d0 H = 1 H the far ground drops c H
    }
    ok(`(c) the hero line (u = 0) is fixed (${wH} points moved); ${nN} points on the near side or with d <= d0 H unchanged (===): ${wN} moved; continuity at d0 H: |h| = 0 and the slope there is <= 2 (c / H) delta (${wC === 0 ? 'ok' : 'FAIL'}); at d - d0 H = 1 H the drop is c H: worst error ${wD.toExponential(1)}`, wH === 0 && wN === 0 && wC === 0 && wD <= 1e-12, [wH, wN, wC, wD]); }

  // (d) unp(p(X)) = X
  { const cams = [['Cam 6', persp(0), { p: 0.8 / DT, theta: PHI * RAD }], ['Cam 6 yaw 30 cavalier', persp(30), { p: 1 / DT, theta: PHI * RAD, base: 'cavalier' }], ['ortho', orthoV(0), { p: 1 / DT, theta: PHI * RAD }], ['ortho yaw -30 cavalier', orthoV(-30), { p: 0.5 / DT, theta: 20 * RAD, base: 'cavalier' }], ['Cam 6, T off', persp(0), { p: 0, theta: 0 }]];
    let n = 0, worst = 0, amb = 0, bad = 0, bothSides = [0, 0]; const ambRows = [];
    for (const [nm, v, xv] of cams) for (const c of [0.04, -0.04]) for (const d0 of [0, 4]) { const cc = comp(v, Object.assign({ bend: bd(c, d0) }, xv)), want = Math.ceil(10000 / (cams.length * 4)); let got = 0, tries = 0;
        while (got < want && tries++ < want * 60) { const x = PIV[0] + (rnd() - 0.5) * 90, y = PIV[1] + (rnd() - 0.5) * 90, hh = PIV[2] + [0, 1, -1][Math.floor(rnd() * 3)], q = cc.p(x, y, hh);
          if (!(q[0] > 0 && q[0] < PW && q[1] > 0 && q[1] < PH) || cc.depth(x, y, hh) > cc.inner.D * 50) continue;            // the visible window, not past the singular plane
          const r = cc.unpAll(q[0], q[1], hh), g = r.pt, e = Math.hypot(g[0] - x, g[1] - y); got++; n++;
          const dd = -((x - PIV[0]) * Math.sin(v.yaw * RAD) + (y - PIV[1]) * Math.cos(v.yaw * RAD)) * (xv.base === 'cavalier' ? cc.xfNorm.us : 1) - d0 * HH; bothSides[dd > 0 ? 1 : 0]++;
          if (e <= 1e-6) worst = Math.max(worst, e); else if (r.all.length > 1) { amb++; ambRows.push(`${nm} c ${c} d0 ${d0}`); } else { bad++; worst = Math.max(worst, e); } } }
    ok(`(d) unp(p(X)) = X in the visible window: ${n} points (Cam 6 and orthographic, yaw 0 / +-30, identity / cavalier, T on and off, c = +-0.04, d0 = 0 and 4 H, hh in 0, +-1; ${bothSides[0]} points with d <= d0 H, ${bothSides[1]} beyond): ${n - amb - bad} within 1e-6 tile (worst ${worst.toExponential(2)}), ${amb} with TWO ROOTS (the other preimage of the pixel; listed, not hidden: ${[...new Set(ambRows)].join('; ') || 'none'}), ${bad} wrong with one root`, bad === 0 && n >= 9900 && bothSides[0] > 500 && bothSides[1] > 500, [n, amb, bad, worst]); }
  // (d) the ROOT RULE: an extreme case with two roots; both preimages project on the pixel, the returned one is the nearest to the unbent solution
  { let found = null, tries = 0; const v = persp(0), xv = { p: 1 / DT, theta: PHI * RAD };
    for (const c of [0.04, 0.08, 0.15, -0.04, -0.08, -0.15]) { const cc = comp(v, Object.assign({ bend: bd(c, 0) }, xv)); while (!found && tries++ < 40000) { const px = rnd() * PW, py = rnd() * PH, hh = PIV[2] + (rnd() - 0.5) * 6, r = cc.unpAll(px, py, hh); if (r.all.length > 1) found = { c, px, py, hh, r, cc }; } if (found) break; tries = 0; }
    if (!found) ok('(d) ROOT RULE: no pixel with two roots found for |c| up to 0.15 in the panel (nothing to confirm)', false);
    else { const { c, px, py, hh, r, cc } = found, back = r.pts.map((g) => cc.p(g[0], g[1], hh)), eP = Math.max(...back.map((q) => pmax(q, [px, py]))), near = r.all.reduce((b, s) => (Math.abs(s - r.s0) < Math.abs(b - r.s0) ? s : b), r.all[0]);
      ok(`(d) ROOT RULE (two roots, c = ${c}, pixel ${px.toFixed(1)}, ${py.toFixed(1)}): ${r.all.length} valid roots, every preimage projects back on the pixel (worst ${eP.toExponential(1)} px), unp returns the one nearest to the unbent solution (s = ${r.pick.toFixed(4)}, unbent ${r.s0.toFixed(4)}, others ${r.all.filter((s) => s !== r.pick).map((s) => s.toFixed(4)).join(', ')})`+` ; first hit from the camera (the largest s: the ray goes up toward the camera) = the one returned: ${r.pick === Math.max(...r.all)}`, eP <= 1e-6 && r.pick === near, [eP, r]); } }

  // (e) the singular plane with the bend
  { let cnt = 0, expect = 0, flips = 0, n = 0, cull = 0, nearSing = 0; const v = persp(0), xv = { p: 1.6 / DT, theta: PHI * RAD };
    for (const c of [-0.04, 0.04]) { const cc = comp(v, Object.assign({ bend: bd(c, 0) }, xv)), pl = X.pipeline(Object.assign({ ref: PIV, base: 'identity', D: DT, bend: bd(c, 0) }, xv), 0, PHI, cc.inner.D), T = cc.xf, s0 = T.stats.sing;
      for (const [x, y, h] of randPts(3000, 60)) { const Vf = pl.toFrame(x, y, h); if (T.singular(Vf)) expect++; const F = T.fwd(Vf); for (let i = 0; i < 3; i++) if (Math.sign(F[i]) !== Math.sign(Vf[i]) && Vf[i] !== 0) flips++; n++;
        if (T.singular(Vf)) { if (cc.depth(x, y, h) === cc.inner.D * 1e3) cull++; } else if (1 - (T.k[1] * Vf[1] + T.k[2] * Vf[2]) < 0.2) nearSing++; }
      cnt += T.stats.sing - s0; }
    ok(`(e) the singular plane with the bend (c = -0.04 raises the far ground, +0.04 drops it; sigma 1.6): ${expect} of ${n} points on / past it, all COUNTED in stats.sing (${cnt}; the forward calls of the loop count each once), the culled depth D x 1e3 for ${cull} of them, ${flips} sign flips of T.fwd`, expect > 0 && cnt === expect && cull === expect && flips === 0, [expect, cnt, cull, flips]); }

  // (f) EXPORT of the maqueta vertices with the bend on
  if (extra && extra.maq) { const { M, model } = extra.maq; let worst = 0, worst2 = 0, n = 0; const rooms = ['X3', 'Y10', 'h24'].map((nm) => model.rooms.find((r) => r.name === nm)), info = [];
    for (const [c, d0] of [[0.04, 0], [-0.04, 0], [0.04, 4], [-0.04, 4]]) for (const r of rooms) { const hero = r.hero, ref = [hero.x, hero.y, hero.feet], xv = { p: 1 / DT, theta: PHI * RAD, ref, base: 'cavalier', D: DT, bend: bd(c, d0) };
      const view = { kind: 'persp', yaw: 0, pitch: PHI, zoom: 1, fitSc: K, persH: PH, focus: ref, panX: 0, panY: 0 }, stub = M.stub(model), cc = E.makeCam(stub, P, Object.assign({}, view, { proj: X.cam, xf: xv }), PW, PH), inner = E.makeCam(stub, P, view, PW, PH), pl = X.pipeline(xv, 0, PHI, inner.D);
      const sp = Math.sin(PHI * RAD), cpp = Math.cos(PHI * RAD), pin = (Q) => { const a = Q[0] - ref[0], u = Q[1] - ref[1], hp = Q[2] - ref[2], v2 = u * sp - hp * cpp, nn = u * cpp + hp * sp, k = inner.D / Math.max(inner.D - nn, 0.05 * inner.D); return [a * k * inner.sc + PW / 2, v2 * k * inner.sc + PH / 2]; };
      // an independent N_A (cavalier) + B + T, from the formulas of the header, in world axes
      const us = Math.sin(71 * RAD) / sp, hs = 1 / cpp, kk = [0, xv.p * Math.cos(xv.theta), xv.p * Math.sin(xv.theta)], indep = (x, y, z) => { const a = x - ref[0], u = us * (y - ref[1]), h = (z - ref[2]) * hs, e = Math.max(0, -u - d0 * HH), h2 = h - (c / HH) * e * e, d = Math.max(1 - (kk[1] * u + kk[2] * h2), X.MARGIN); return [ref[0] + a / d, ref[1] + u / d, ref[2] + h2 / d]; };
      let cnt = 0; M.paint(model, cc, { w: PW, h: PH }, (pts) => { for (const [x, y, z] of pts) { const A = pin(pl.toP(x, y, z)), A2 = pin(indep(x, y, z)), Bp = cc.p(x, y, z); worst = Math.max(worst, pmax(A, Bp)); worst2 = Math.max(worst2, pmax(A2, Bp)); n++; } cnt++; });
      if (c === 0.04 && d0 === 0) info.push(`${r.name}: ${cnt} polygons`); }
    ok(`(f) EXPORT with the bend (c = +-0.04, d0 = 0 and 4 H; cavalier, sigma 1): the vertices of the polygons M.paint emits in X3 / Y10 / h24 through E.xf.pipeline alone and an independent pinhole land where the composed camera puts them: worst ${worst.toExponential(2)} px; through an independent re-implementation of N_A + B + T: ${worst2.toExponential(2)} px (${n} vertices; ${info.join('; ')})`, worst <= 1e-6 && worst2 <= 1e-6 && n > 4000, [worst, worst2, n]); }
  return out;
}

(async () => {
  global.window = global; for (const f of MODS) vm.runInThisContext(fs.readFileSync(path.join(ROOT, `src/${f}.js`), 'utf8'), { filename: `src/${f}.js` });
  const E = window.EVO, MQ = E.s5.maqueta, M = E.s3.maqueta;
  const pack = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/proto_maqueta_5f.json'), 'utf8')), etq = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/proto_maqueta_5f_etiquetas.json'), 'utf8'));
  const d = await MQ.load(pack), et = await MQ.capas.loadLabels(etq, d), model = M.prepare(d, et), extra = { maq: { M, model } };
  const base = runChecks(E, extra); let fail = 0; for (const r of base) { console.log((r.ok ? 'PASS ' : 'FAIL ') + r.name + (r.ok ? '' : ' ' + JSON.stringify(r.extra).slice(0, 300))); if (!r.ok) fail++; }
  const MUT = [['the sign of the drop inverted on the forward only', 'bendSignFwd'], ['the inverse absent (unp ignores the bend)', 'bendNoInv'], ['the bend applied AFTER T', 'bendAfterT'], ['d0 ignored', 'bendD0Ignored'], ['H = 1 instead of tilesPerH', 'bendH1'], ['the map also on the near side (u > 0)', 'bendNear'], ['the distance measured from a screen edge, not from the hero', 'bendEdge']];
  let mutFail = 0;
  for (const [name, hook] of MUT) { E.xf.hooks[hook] = true; let res; try { res = runChecks(E, extra); } catch (e) { res = [{ name: 'throws ' + e.message, ok: false }]; } delete E.xf.hooks[hook];
    const red = res.filter((r) => !r.ok); if (red.length) console.log(`PASS mutation "${name}": ${red.length} check(s) red (${red.map((r) => r.name.slice(0, 4)).join(' ')} ${red[0].name.slice(5, 60)}...)`); else { console.log(`FAIL mutation "${name}": nothing turned red`); mutFail++; } }
  console.log(`\n${base.filter((r) => r.ok).length} checks passed, ${fail} failed; mutations: ${MUT.length - mutFail} of ${MUT.length} caught`);
  process.exit(fail || mutFail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
