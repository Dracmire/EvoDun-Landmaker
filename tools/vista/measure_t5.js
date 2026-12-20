/* STAGE 3 · VISTA DEL JUEZ, row T5 (go 2026-12-20, "Fila nueva (T5), solo medir"; T182 of the list): the HORIZON and the LEAN OF THE VERTICALS at the left / right frame edge, measured in the greybox of Y10 (example `y10_vista_remake`, room Y10, Cam 6)
   in three chains of the viewer, always the SAME example, room, hero and panel (1320 x 740), only the state of T / the normalizer changes:
     (i)   Cam 6, T off                      = the camera of the fit as the example ships it (pitch 23.4638, persK 1.2269)
     (ii)  normalizer + T                    = T on, xfBase `cavalier` (the normalizer of the maqueta), the fit declared as the EFFECTIVE (sigma, theta) of the room (`xfByRoom[Y10].eff`, the way the viewer takes a fit: k = k_eff - k_cam)
     (iii) T without the normalizer          = the same T, xfBase `identity`
   The fit of Y10 (data/vista_y10_remake.json): pitch 23.2265, FOV 24.3320, f = 1.01 (tools/vista/fugas_f.py): theta_eff = atan(f tan pitch_fit); sigma_eff = the sigma of the camera of (i) (D_REF tilesPerH / D of the inner camera: that camera IS the fit to 0.06 deg of FOV).
   MEASURED TWO WAYS, both on the very camera object that draws the panel (`E.makeCam(S, P, view(), w, h)`; nothing of src/ is changed or reimplemented):
     A. the camera itself: the vanishing points of the ground axes (a point 1e6 tiles away along the lateral / depth axis; both signs of the lateral one) -> the HORIZON LINE (its roll, deg, + = the right end lower on screen; its height at the panel centre, fraction of the panel height) and the distance of a
        third ground VP (the diagonal) to that line (a measure of how projective the chain is); the lean of a world vertical through the ground point under (x_edge, y) for x_edge = 0 / the left / the right edge of the panel and y = 25 / 50 / 75 % (deg, + = the vertical converges downward = leans toward the centre at the bottom: the sign of estimar.py);
     B. the greybox AS DRAWN: the polygon list of the maqueta painter (`E.s3.maqueta.paint`): the screen lean of every WORLD-VERTICAL polygon edge (>= 6 px) in the outer 15 % of the panel on each side (median, p25-p75, n) and the screen angle of every LATERAL ground edge (the horizon's direction: median, p05-p95, n);
   and the PNG of each chain (our greybox, no third-party pixel) for tools/vista/t5.py (the estimator read of the same images).
     NODE_PATH=$(npm root -g) node tools/vista/measure_t5.js [outDir] [--room Y10] [--f 1.01] */
const fs = require('fs'), path = require('path');
const { open } = require('../ui/common');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const OUT = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : path.join(__dirname, '../ui/out/vista_juez_y10/t5'), ROOM = arg('room', 'Y10'), F = +arg('f', '1.01');
const FIT = JSON.parse(fs.readFileSync(path.join(__dirname, '../../data/vista_y10_remake.json'), 'utf8')).shot.six;      // pitch 23.2265, fov 24.3320 of the judge's shot (the fit)
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const t0 = Date.now();
  const a = await open({ w: 1600, h: 873, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  await ev(() => window.__evo.setMode('stage')); await idle(); await page.click('#examples button[data-id="y10_vista_remake"]'); await idle(); await idle();
  await page.waitForFunction(() => window.__evo.st.maqLM, null, { timeout: 120000 }); await idle();
  await a.preset('stage'); await idle();
  if (await ev(() => document.querySelector('#t-stageXf').checked)) throw new Error('T is on: the vista example must start with T off');
  const all = await ev(() => window.__evo.st.maqLM.model.rooms.map((r) => ({ id: r.id, name: r.name }))), r = all.find((q) => q.name === ROOM); if (!r) throw new Error('no room ' + ROOM);
  await page.selectOption('#maqLamRoom', String(r.id)); await idle(); await ev(() => window.__evo.redraw()); await idle(); await page.mouse.move(2, 2); await idle();

  const measure = (args) => {                                    // runs in the page, on the camera that draws the panel
    const { chain, roomId } = args, e = window.__evo, E = window.EVO, S = e.S(), cv = document.querySelector('#stage canvas'), w = cv.clientWidth, h = cv.clientHeight, v = e.view(), cam = E.makeCam(S, e.P, v, w, h), st = e.st.stage, M = E.s3.maqueta, model = e.st.maqLM.model;
    const ho = e.O.hero, z0 = ho.feet, hx = ho.x, hy = ho.y, yaw = (v.yaw || 0) * Math.PI / 180, cy = Math.cos(yaw), sy = Math.sin(yaw), deg = (x) => x * 180 / Math.PI;
    const far = [-sy, -cy, 0], lat = [cy, -sy, 0], dia = [(far[0] + lat[0]) / Math.SQRT2, (far[1] + lat[1]) / Math.SQRT2, 0], ant = [(far[0] - lat[0]) / Math.SQRT2, (far[1] - lat[1]) / Math.SQRT2, 0];
    // HOMOGENEOUS vanishing points and horizon: a vanishing point at infinity (a lateral line parallel to the image plane) has no finite pixel, and a far sample of it lands on the line of the hero, NOT on the horizon: so each VP is the intersection of two PROJECTED lines
    // (two parallel world lines of the same direction, each through two points near the hero, all in front of the camera), kept as a homogeneous 3-vector; the horizon = the line through the VP of the depth axis and the VP of the lateral axis.
    const hp = (P) => { const s_ = cam.p(P[0], P[1], P[2]); return [s_[0], s_[1], 1]; }, cr = (a_, b_) => [a_[1] * b_[2] - a_[2] * b_[1], a_[2] * b_[0] - a_[0] * b_[2], a_[0] * b_[1] - a_[1] * b_[0]], nz = (l) => { const m = Math.hypot(l[0], l[1]) || 1; return [l[0] / m, l[1] / m, l[2] / m]; };
    const P0 = [hx, hy, z0], at = (b_, d, t) => [b_[0] + d[0] * t, b_[1] + d[1] * t, b_[2] + d[2] * t];
    const lineOf = (b_, d, t0, t1) => nz(cr(hp(at(b_, d, t0)), hp(at(b_, d, t1))));
    const vpHom = (d, off, side, t0, t1) => { const l1 = lineOf(at(P0, off, -side), d, t0, t1), l2 = lineOf(at(P0, off, side), d, t0, t1), V_ = cr(l1, l2), m = Math.hypot(V_[0], V_[1], V_[2]) || 1; return V_.map((x) => x / m); };
    const VPh = { far: vpHom(far, lat, 8, 0, 30), lat: vpHom(lat, far, 6, -10, 10), dia: vpHom(dia, ant, 6, -10, 10), nadir: vpHom([0, 0, -1], lat, 8, 0, 3) };
    const toPix = (V_) => (Math.abs(V_[2]) > 1e-12 ? [V_[0] / V_[2], V_[1] / V_[2]] : null);
    const V = { far: toPix(VPh.far), lat: toPix(VPh.lat), dia: toPix(VPh.dia), nadir: toPix(VPh.nadir), lat_w: VPh.lat[2], dia_w: VPh.dia[2] };
    const fold = (x) => { while (x > Math.PI / 2) x -= Math.PI; while (x <= -Math.PI / 2) x += Math.PI; return x; }, hl = nz(cr(VPh.far, VPh.lat)), roll = fold(Math.atan2(-hl[0], hl[1]));   // the direction of a line is defined mod 180 deg: folded to (-90, 90], + = the right end lower on screen
    const hl2 = nz(cr(VPh.far, VPh.dia)), dl = Math.abs(fold(Math.atan2(-hl2[0], hl2[1]) - roll));                    // the horizon through the diagonal VP instead of the lateral one: the angle between the two lines (deg): 0 for a projective chain
    const hy_c = -(hl[0] * (w / 2) + hl[2]) / hl[1];                                                                   // the horizon line at the panel centre column (px)
    const lean = (sx, sy_) => { const g = cam.unp(sx, sy_, z0); if (!g || !isFinite(g[0])) return null; const dz = 0.05, top = cam.p(g[0], g[1], z0 + dz), bot = cam.p(g[0], g[1], z0 - dz); return deg(Math.atan2(top[0] - bot[0], bot[1] - top[1])); };
    const leans = {}; for (const [nm, fx] of [['left', 0], ['centre', 0.5], ['right', 1]]) leans[nm] = [0.25, 0.5, 0.75].map((fy) => lean(fx * w, fy * h));
    const leanAt = (X_, Y_, Z_) => { const dz = 0.05, top = cam.p(X_, Y_, Z_ + dz), bot = cam.p(X_, Y_, Z_ - dz); return deg(Math.atan2(top[0] - bot[0], bot[1] - top[1])); };
    // B. the polygon list as drawn
    const lowH = typeof st.maqLowWallH === 'number' ? st.maqLowWallH : model.railH / model.d.H, opt = { w, h, tint: st.maqTypeTint !== 'off', rails: st.maqRails !== 'off', low: st.maqLowWalls !== 'off' ? { h: lowH, w: st.maqLowWallW } : null };
    const vert = [], latE = [];
    M.paint(model, cam, opt, (pts) => {
      for (let k = 0; k < 4; k++) { const A = pts[k], B = pts[(k + 1) % 4], dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], sa = cam.p(A[0], A[1], A[2]), sb = cam.p(B[0], B[1], B[2]), len = Math.hypot(sb[0] - sa[0], sb[1] - sa[1]);
        if (len < 6 || sa[0] < 0 || sb[0] < 0 || sa[0] > w || sb[0] > w || sa[1] < 0 || sb[1] < 0 || sa[1] > h || sb[1] > h) continue;
        if (Math.abs(dx) + Math.abs(dy) < 1e-9 && Math.abs(dz) > 1e-9) { const top = dz > 0 ? sb : sa, bot = dz > 0 ? sa : sb; vert.push([(top[0] + bot[0]) / 2, deg(Math.atan2(top[0] - bot[0], bot[1] - top[1])), len, leanAt(A[0], A[1], (A[2] + B[2]) / 2)]); }
        else if (Math.abs(dz) < 1e-9 && Math.abs(dx * far[0] + dy * far[1]) < 1e-9 * Math.hypot(dx, dy) && Math.hypot(dx, dy) > 1e-9) latE.push([(sa[0] + sb[0]) / 2, deg(fold(Math.atan2(sb[1] - sa[1], sb[0] - sa[0]))), len]); }
    });
    const q = (arr, p_) => { if (!arr.length) return null; const s_ = arr.slice().sort((x, y) => x - y), i = (s_.length - 1) * p_, lo = Math.floor(i), hi = Math.ceil(i); return s_[lo] + (s_[hi] - s_[lo]) * (i - lo); };
    const band = (sel) => { const sub = vert.filter(sel), a1 = sub.map((x) => x[1]); return { n: a1.length, x_median_frac: sub.length ? q(sub.map((x) => x[0] / w), 0.5) : null, median: q(a1, 0.5), p25: q(a1, 0.25), p75: q(a1, 0.75) }; };
    const outer = (side, n) => { const sub = vert.slice().sort((p1, p2) => side * (p2[0] - p1[0])).slice(0, n); return { n: sub.length, x_median_frac: q(sub.map((x) => x[0] / w), 0.5), x_extreme_frac: sub.length ? sub[0][0] / w : null, median: q(sub.map((x) => x[1]), 0.5), camera_median: q(sub.map((x) => x[3]), 0.5) }; };
    const res = vert.map((x) => Math.abs(x[1] - x[3])), latA = latE.map((x) => x[1]);
    const xr = vert.map((x) => x[0] / w);
    const out = { chain, panel: [w, h], yaw: v.yaw, pitch: v.pitch, persH: v.persH, proj: v.proj === E.xf.cam ? 'xf.cam' : (v.proj ? 'other' : 'none'), xfView: v.xf ? { p: v.xf.p, theta_deg: deg(v.xf.theta), base: v.xf.base, eff: !!v.xf.eff } : null,
      xfNow: e.st.xfNow ? { sigma: e.st.xfNow.sigma, theta: e.st.xfNow.theta, eff: !!e.st.xfNow.eff } : null, innerD: cam.D, tilesPerH: st.tilesPerH, D_REF: E.xf ? E.xf.D_REF : null, sigmaCam: E.xf ? E.xf.D_REF * st.tilesPerH / cam.D : null,
      hero: { x: hx, y: hy, feet: z0, base: cam.p(hx, hy, z0) }, vps: V,
      horizon: { roll_deg: deg(roll), y_at_centre_px: hy_c, y_at_centre_frac: hy_c / h, via_diagonal_angle_diff_deg: deg(dl), lateral_vp_at_infinity: Math.abs(VPh.lat[2]) < 1e-9 },
      lean_deg: leans, nadir_y_frac: V.nadir ? V.nadir[1] / h : null, nadir_x_frac: V.nadir ? V.nadir[0] / w : null,
      drawn: { n_vertical: vert.length, x_range_frac: [Math.min(...xr), Math.max(...xr)], vertical_right_outer15: band((x) => x[0] >= 0.85 * w), vertical_left_outer15: band((x) => x[0] <= 0.15 * w), outermost_right_20: outer(1, 20), outermost_left_20: outer(-1, 20),
        residual_to_camera_deg: { max: Math.max(...res), p95: q(res, 0.95), median: q(res, 0.5) }, lateral: { n: latE.length, median: q(latA, 0.5), p05: q(latA, 0.05), p95: q(latA, 0.95) } },
      png: cv.toDataURL('image/png') };
    return out;
  };

  const chains = [];
  const roomId = r.id;
  chains.push(await ev(measure, { chain: 'i', roomId }));                                      // (i) as the example ships it
  const pitchFit = FIT.pitch, thetaEff = Math.atan(F * Math.tan(pitchFit * Math.PI / 180)) * 180 / Math.PI, sigmaEff = chains[0].sigmaCam;
  const setT = async (base, sigma, theta) => { await ev((o) => { const st = window.__evo.st.stage; st.xf = 'on'; st.xfBase = o.base; st.xfManual = false; st.xfByRoom = {}; st.xfByRoom[o.id] = { eff: { sigma: o.sigma, theta: o.theta }, origen: 'vista Y10 fit (T5)' }; window.__evo.redraw(); }, { base, id: roomId, sigma, theta }); await idle(); await page.mouse.move(2, 2); await idle(); };
  await setT('cavalier', sigmaEff, thetaEff); chains.push(await ev(measure, { chain: 'ii', roomId }));            // (ii) normalizer + T
  await setT('identity', sigmaEff, thetaEff); chains.push(await ev(measure, { chain: 'iii', roomId }));           // (iii) T without the normalizer
  // SENSITIVITY CONTROL (not one of the three chains): a T that is NOT the fit (theta_eff 12 deg, sigma_eff x1.3), with and without the normalizer: the measure must SEE that T changed the lean, otherwise "(ii) = (iii)" would mean nothing
  const ctl = { sigma: sigmaEff * 1.3, theta: 12 };
  await setT('cavalier', ctl.sigma, ctl.theta); chains.push(await ev(measure, { chain: 'ii_ctl', roomId }));
  await setT('identity', ctl.sigma, ctl.theta); chains.push(await ev(measure, { chain: 'iii_ctl', roomId }));
  const meta = { room: ROOM, fit: FIT, f: F, theta_eff_deg: thetaEff, sigma_eff: sigmaEff, control: ctl, ms: Date.now() - t0, errs: a.errs.length };
  for (const c of chains) { fs.writeFileSync(path.join(OUT, 'chain_' + c.chain + '.png'), Buffer.from(c.png.split(',')[1], 'base64')); delete c.png; }
  fs.writeFileSync(path.join(OUT, 't5_raw.json'), JSON.stringify({ meta, chains }, null, 1));
  for (const c of chains) console.log(c.chain, 'proj', c.proj, 'roll', c.horizon.roll_deg.toFixed(5), 'deg, horizon y', c.horizon.y_at_centre_frac.toFixed(3), 'H, lean L/R (y50)', c.lean_deg.left[1].toFixed(3), c.lean_deg.right[1].toFixed(3), ', drawn outer-right', c.drawn.outermost_right_20.median.toFixed(2), 'outer-left', c.drawn.outermost_left_20.median.toFixed(2), ', lateral median', c.drawn.lateral.median);
  console.log(JSON.stringify(meta), '-> ' + OUT); await a.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
