/* STAGE 5 (mode 7), V17b "PROJECTION BY HEIGHT" (src/s5/project.js, the projection path of E.s5.depthview): the structures are displaced outward from the hero by their height (relief displacement, d = K h cot(71) g(r), g = 1 - exp(-r / R0)) and the swept area is
   FILLED with their colour; the floor never moves; no edge, no light. Gates (the numbers of [U]'s request):
   P0   K = 0: the frame IS the static layer (the five rooms + the union, fondo and piso: 12 scenes);
   P1   the floor stays still: no source of the sweep is a floor, ramp or stair top (h = 0 on every terrace); the pixels that change lie on the sweep of structure pixels (0 outside, three hero places per scene);
   P2   the law: at wall caps, pillar caps and step faces h is the independent one (WALL_H, PILLAR_H, the face fraction x its drop) and the displacement equals K h cot(71) g(r) (tolerance 0.05); h = 0 and r = 0 give 0; r >= 4 R0 gives h cot(71) (+- 2 %); it is radial from the hero (u . û >= 0.99);
   P3   monotonic: in h, in r (to the saturation) and in K;
   P4   no flashlight: the radial profile (rings of 1 tile) of d / h over the structure pixels is monotonic, its step between rings <= 1.1 cot(71) / R0, its second difference <= 0.02 cot(71); moving the hero one tile changes the displacement of each pixel by at most cot(71) h |dg| + 0.05;
   P5   the hero, the route and the marks do not move: the pixels of the hero (ids 7) are the static ones, the shift of the frame is 0 (the click reads the static frame), the pointer moves nothing (the scheduler gives the same frame at two poses);
   P6   Lean and Tail: the same pixels change outside the static structures; Tail leaves every static structure pixel as it was;
   P7   no edges: with halo 0 every changed pixel has the colour of a source pixel; with halo -0.5 and 0.5 the colour of a source pixel mixed with the tone;
   P8   named mutations: absolute h instead of the height over the foot, no r in the law, a hard radius, the direction towards the hero, projK out of the cache key, an outline on the fill.   node tools/test_scene25d_proj.js */
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const md5 = (a) => crypto.createHash('md5').update(Buffer.from(a.buffer, a.byteOffset, a.byteLength)).digest('hex');
const SRC = (f) => fs.readFileSync(path.join(__dirname, '../src/s5/' + f), 'utf8');
(async () => {
  const fx = await require('./s5_fixture.js').setup(['s5/paint', 's5/depth', 's5/still', 's5/project', 's5/depthview']), { E, S, terH, route, IDS, ok } = fx, H = require('./s5_v16_hashes.js'), SC = E.s5.scene, PNT = E.s5.paint, D = E.s5.depth, KW = H.KW, kw0 = { ...KW, light: 0 };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), PR = () => E.s5.project, HY = E.s5.scene.HYP, load = (file, patch) => { let s = SRC(file); if (patch) { if (!s.includes(patch[0])) throw new Error('mutation anchor missing: ' + patch[0].slice(0, 50)); s = s.replace(patch[0], patch[1]); } vm.runInThisContext(s, { filename: 'src/s5/' + file }); };
  const reload = () => { load('project.js'); load('depthview.js'); };
  const scenes = []; for (const row of ['fondo', 'piso']) for (const id of [...IDS, 'union']) { const sc = SC.build(S, id === 'union' ? IDS : id, { terH, ps: 2, route, ...H.BASE, ...H.FXO, conv: row }), fl = PNT.flat(sc), rm = D.prepare(D.input(sc, fl, {})), base = D.fx(rm, 0, 0, kw0);
    const walk = []; for (let i = 0; i < sc.walk.length; i++) if (sc.walk[i]) walk.push(i); const heroes = [0.1, 0.5, 0.9].map((q) => { const i = walk[Math.floor(q * (walk.length - 1))]; return [i % sc.Wc + 0.5, ((i / sc.Wc) | 0) + 0.5]; });
    scenes.push({ key: `${row}|${id}`, sc, fl, rm, base, heroes, src: PR().prepare(sc, fl, base, rm) }); }
  const cot = PR().cot(), R0 = PR().HYP.R0, ids7 = (s, x, y) => s.rm.inp.ids[(y + D.HYP.CROP) * s.rm.inp.W + x + D.HYP.CROP] === 7;
  const run = (s, hero, o, halo) => PR().layer(s.sc, s.fl, s.base, s.rm, s.src, halo || 0, { ...(o || {}), hero });
  const changed = (s, f) => { const z = s.base.rgba, a = f.rgba, out = []; for (let i = 0; i < a.length / 4; i++) { const o = i * 4; if (a[o] !== z[o] || a[o + 1] !== z[o + 1] || a[o + 2] !== z[o + 2]) out.push(i); } return out; };

  /* P0 */
  ok(`P0 K = 0 is the static layer, bytes (${scenes.length} scenes)`, scenes.every((s) => md5(run(s, s.src.hero, { k: 0 }).rgba) === md5(s.base.rgba)));
  /* P1 */
  { const bad = [], counts = [];
    for (const s of scenes) { const { sc, fl, src } = s, w = s.base.w, org = s.base.org; let floorSrc = 0;
      for (let j = 0; j < src.n; j++) { const bp = (src.fy[j] + org[1]) * fl.Wp + src.fx[j] + org[0], c = fl.cls[bp], f = fl.face[bp]; if (fl.sloped && fl.sloped[bp]) floorSrc++; else if (f === 1 && (c === 1 || c === 2 || c === 3) && !(sc.paint.rail && sc.paint.rail[bp]) && !(sc.paint.under && sc.paint.under[bp])) floorSrc++; }
      if (floorSrc) bad.push(`${s.key}: ${floorSrc} floor / ramp / stair top pixels are sources`);
      for (const hero of s.heroes) { const f = run(s, hero), ch = changed(s, f), F = f.field, cov = new Uint8Array(w * s.base.h);
        for (let j = 0; j < src.n; j++) { const du = F.du[j], dv = F.dv[j], len = Math.max(Math.abs(du), Math.abs(dv)); if (len < 0.5) continue; const n = Math.ceil(len / 0.25); for (let k = 1; k <= n; k++) { const x = Math.round(src.fx[j] + du * k / n), y = Math.round(src.fy[j] + dv * k / n); for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < w && yy < s.base.h) cov[yy * w + xx] = 1; } } }
        let out = 0; for (const i of ch) if (!cov[i]) out++; if (out) bad.push(`${s.key} hero ${hero}: ${out} changed pixels outside the sweep`); counts.push(ch.length); } }
    ok('P1 the floor stays still: no floor / ramp / stair top is a source; every changed pixel lies on the sweep of structure pixels (three hero places per scene, 0 outside)', bad.length === 0, bad.slice(0, 4)); }
  /* P2 */
  { const bad = []; let nS = 0; const kinds = { wallCap: 0, pillarCap: 0, step: 0 };
    for (const s of scenes) { const { sc, fl, src, base } = s, org = base.org, F = PR().field(sc, src, s.heroes[1]), hero = s.heroes[1], T = sc.T;
      for (let j = 0; j < src.n; j += 7) { const bp = (src.fy[j] + org[1]) * fl.Wp + src.fx[j] + org[0], i = fl.tid[bp], c = fl.cls[bp], f = fl.face[bp]; let hExp = NaN, kind = '';
        if (f === 1 && c === 4 && !(sc.paint.rail && sc.paint.rail[bp]) && !(sc.paint.under && sc.paint.under[bp])) { hExp = sc.HT[i] - sc.BASE[i]; kind = 'wallCap'; if (Math.abs(hExp - HY.WALL_H) > 1e-3 && Math.abs(hExp - HY.RAIL_H) > 1e-3) { bad.push(`${s.key}: wall cap h ${hExp} is neither WALL_H nor RAIL_H (south walls)`); continue; } }
        else if (f === 1 && c === 5 && !(sc.paint.under && sc.paint.under[bp])) { hExp = sc.HT[i] - sc.BASE[i]; kind = 'pillarCap'; if (Math.abs(hExp - HY.PILLAR_H) > 1e-3) { bad.push(`${s.key}: pillar cap h ${hExp} != PILLAR_H`); continue; } }
        else if (f === 2 && (c === 1 || c === 2 || c === 3) && !(sc.paint.rail && sc.paint.rail[bp]) && !(fl.sloped && fl.sloped[bp]) && i + sc.Wc < sc.HT.length && !Number.isNaN(sc.HT[i + sc.Wc])) { hExp = (fl.ht[bp] / 255) * (sc.HT[i] - sc.HT[i + sc.Wc]); kind = 'step'; }
        else continue;
        kinds[kind]++; nS++; if (Math.abs(src.h[j] - hExp) > 0.05) { bad.push(`${s.key} ${kind}: h ${src.h[j].toFixed(3)} vs ${hExp.toFixed(3)}`); continue; }
        const r = Math.hypot(src.qx[j] - hero[0], src.qy[j] - hero[1]), dExp = PR().law(hExp / sc.ps, r), dGot = F.d[j]; /* V17c: h in cells, d in tiles: d = K (h / ps) cot g(r) */ if (Math.abs(dGot - dExp) > 0.05) bad.push(`${s.key} ${kind}: d ${dGot.toFixed(3)} vs law ${dExp.toFixed(3)}`);
        // radial from the hero: the world displacement read back through the inverse of T at the height of the pixel
        const z = kind === 'step' ? sc.HT[i] : sc.HT[i], u0 = T.fwd(src.qx[j], src.qy[j], z), q1 = T.invAtZ(u0[0] + F.du[j], u0[1] + F.dv[j], z); if (dGot > 0.05) { const dx = q1[0] - src.qx[j], dy = q1[1] - src.qy[j], dl = Math.hypot(dx, dy), ux = (src.qx[j] - hero[0]) / r, uy = (src.qy[j] - hero[1]) / r; if (Math.abs(dl - dGot) > 0.02 || (dx * ux + dy * uy) / dl < 0.99) bad.push(`${s.key} ${kind}: direction ${(dx * ux + dy * uy) / dl} length ${dl} vs ${dGot}`); } } }
    ok(`P2 the law at ${nS} sampled pixels (${kinds.wallCap} wall caps, ${kinds.pillarCap} pillar caps, ${kinds.step} step faces): h is the independent one, d = K h cot(71) g(r) (tol 0.05), radial from the hero (>= 0.99)`, bad.length === 0 && kinds.wallCap > 0 && kinds.pillarCap > 0 && kinds.step > 0, { kinds, bad: bad.slice(0, 4) });
    const L = PR().law; ok('P2 h = 0 gives 0, r = 0 gives 0, r >= 4 R0 gives h cot(71) within 2 %, the wall tip at full effect is 1.00 tile and the pillar tip 1.34 (V17c: the literal 71 degrees, h / ps; V17b had 2.00 and 2.68)', L(0, 10) === 0 && L(5, 0) === 0 && Math.abs(L(5, 4 * R0) / (5 * cot) - 1) <= 0.02 && Math.abs(L(HY.WALL_H / 2, 1e6) - 1.0) < 0.01 && Math.abs(L(HY.PILLAR_H / 2, 1e6) - 1.34) < 0.01, { w: L(HY.WALL_H / 2, 1e6), p: L(HY.PILLAR_H / 2, 1e6) }); }
  /* P3 */
  { const L = PR().law; let m = true; for (const h of [1, 3, 6]) for (const r of [1, 4, 10, 30]) for (const K of [0.25, 0.5, 1]) { if (!(L(h + 1, r, K) > L(h, r, K) && L(h, r + 1, K) > L(h, r, K) && L(h, r, K + 0.1) > L(h, r, K))) m = false; }
    const s = scenes[2], h0 = s.heroes[1], a = PR().field(s.sc, s.src, h0, { k: 0.5 }), b = PR().field(s.sc, s.src, h0, { k: 1 }); let kOk = true; for (let j = 0; j < s.src.n; j++) if (!(b.d[j] >= a.d[j] - 1e-9)) kOk = false;
    ok('P3 monotonic: in h, in r and in K (the law, and K on every pixel of a scene)', m && kOk); }
  /* P4 */
  { const bad = [], info = []; for (const s of scenes) for (const R of [12]) { const F = PR().field(s.sc, s.src, s.heroes[1], { reach: R }), bins = new Map();
      for (let j = 0; j < s.src.n; j++) { const b = Math.floor(F.r[j]); let e = bins.get(b); if (!e) { e = { n: 0, r: 0, rho: 0 }; bins.set(b, e); } e.n++; e.r += F.r[j]; e.rho += F.d[j] * s.sc.ps / s.src.h[j]; }
      const ks = [...bins.keys()].filter((k) => bins.get(k).n >= 40).sort((a, b) => a - b), pr = ks.map((k) => { const e = bins.get(k); return { r: e.r / e.n, rho: e.rho / e.n }; }); let mono = true, jump = 0, d2 = 0, prev = null;
      for (let k = 1; k < pr.length; k++) { const sl = (pr[k].rho - pr[k - 1].rho) / (pr[k].r - pr[k - 1].r); if (pr[k].rho < pr[k - 1].rho - 1e-6) mono = false; jump = Math.max(jump, pr[k].rho - pr[k - 1].rho); if (prev !== null) d2 = Math.max(d2, Math.abs(sl - prev)); prev = sl; }
      if (!mono || jump > 1.1 * cot / R || d2 > 0.02 * cot) bad.push(`${s.key} R0 ${R}: mono ${mono}, jump ${jump.toFixed(4)} (max ${(1.1 * cot / R).toFixed(4)}), d2 ${d2.toFixed(4)} (max ${(0.02 * cot).toFixed(4)})`); info.push(jump); }
    ok('P4 no flashlight: the radial profile of d / h (rings of 1 tile, R0 12) is monotonic, its step <= 1.1 cot / R0, its second difference <= 0.02 cot, in all 12 scenes', bad.length === 0, bad.slice(0, 3)); console.log(`   largest ring step ${Math.max(...info).toFixed(4)} (bound ${(1.1 * cot / R0).toFixed(4)})`);
    const bad2 = []; for (const s of scenes) { const h0 = s.heroes[1], h1 = [h0[0] + 1, h0[1]], a = PR().field(s.sc, s.src, h0), b = PR().field(s.sc, s.src, h1); let worst = 0; for (let j = 0; j < s.src.n; j++) { const ex = cot * s.src.h[j] / s.sc.ps * (1 / R0) + 0.05, dd = Math.abs(b.d[j] - a.d[j]); if (dd > ex) worst++; } if (worst) bad2.push(`${s.key}: ${worst} pixels jump more than cot h / R0 + 0.05 when the hero moves one tile`); }
    ok('P4 moving the hero one tile changes the displacement of each pixel by at most cot h |dg| + 0.05 (|dg| <= 1 / R0)', bad2.length === 0, bad2.slice(0, 3)); }
  /* P5 */
  { const bad = []; for (const s of scenes) for (const hero of s.heroes) { const f = run(s, hero, { mode: 'lean' }, -0.5), z = s.base.rgba, a = f.rgba, w = s.base.w; let n = 0; for (let y = 0; y < s.base.h; y++) for (let x = 0; x < w; x++) if (ids7(s, x, y)) { const o = (y * w + x) * 4; if (a[o] !== z[o] || a[o + 1] !== z[o + 1] || a[o + 2] !== z[o + 2]) n++; } const d = f.shift(40, 70); if (n || d[0] !== 0 || d[1] !== 0) bad.push(`${s.key} hero ${hero}: ${n} hero pixels changed, shift ${d}`); }
    ok('P5 the hero pixels are the static ones and the shift is 0 at every hero place (the route and the marks are drawn by the guide on the static geometry)', bad.length === 0, bad.slice(0, 3)); }
  /* P6 */
  { const bad = []; for (const s of scenes) { const hero = s.heroes[0], a = run(s, hero, { mode: 'lean' }), b = run(s, hero, { mode: 'tail' }), ca = changed(s, a).filter((i) => !s.src.str[i]), cb = changed(s, b).filter((i) => !s.src.str[i]), tb = changed(s, b).filter((i) => s.src.str[i]);
      if (ca.length !== cb.length || ca.some((v, k) => v !== cb[k])) bad.push(`${s.key}: outside the structures lean ${ca.length} vs tail ${cb.length}`); if (tb.length) bad.push(`${s.key}: tail changed ${tb.length} static structure pixels`); }
    ok('P6 Lean and Tail change the same pixels outside the static structures; Tail leaves every static structure pixel as it was', bad.length === 0, bad.slice(0, 3)); }
  /* P7 */
  { const bad = []; const sh = PR().HYP.SHAD, bk = PR().HYP.BACK; for (const s of scenes.filter((_, k) => k % 3 === 0)) { const src = s.src, w = s.base.w, z = s.base.rgba;
      for (const halo of [0, -0.5, 0.5]) { const f = run(s, s.heroes[0], { mode: 'lean' }, halo), set = new Set(), tc = halo < 0 ? sh : bk, tw = Math.abs(halo), tmp = new Uint8ClampedArray(3);
        for (let j = 0; j < src.n; j++) { const o = (src.fy[j] * w + src.fx[j]) * 4; tmp[0] = z[o] * (1 - tw) + tc[0] * tw; tmp[1] = z[o + 1] * (1 - tw) + tc[1] * tw; tmp[2] = z[o + 2] * (1 - tw) + tc[2] * tw; set.add(tmp[0] << 16 | tmp[1] << 8 | tmp[2]); }
        let off = 0; for (const i of changed(s, f)) { const o = i * 4; if (!set.has(f.rgba[o] << 16 | f.rgba[o + 1] << 8 | f.rgba[o + 2])) off++; } if (off) bad.push(`${s.key} halo ${halo}: ${off} pixels of a colour that is neither a source nor its tone`); } }
    ok('P7 no edges: every changed pixel is a source colour (halo 0) or a source colour mixed with the tone (halo -0.5 / 0.5)', bad.length === 0, bad.slice(0, 3)); }
  /* P9 (V17c): the stairs, the ramps and the wall under a stair are never covered */
  const stairMask = (s) => { const { sc, fl, base } = s, w = base.w, org = base.org, m = new Uint8Array(w * base.h); let n = 0; for (let y = 0; y < base.h; y++) for (let x = 0; x < w; x++) { const bp = (y + org[1]) * fl.Wp + x + org[0]; if (fl.face[bp] && (fl.cls[bp] === 3 || (fl.sloped && fl.sloped[bp]) || (sc.paint.under && sc.paint.under[bp]))) { m[y * w + x] = 1; n++; } } return { m, n }; };
  { const bad = []; let tot = 0; for (const s of scenes) { const { m, n } = stairMask(s); tot += n; for (const hero of s.heroes) for (const mode of ['lean', 'tail']) { const f = run(s, hero, { mode }); let cov = 0; for (let i = 0; i < m.length; i++) if (m[i]) { const o = i * 4; if (f.rgba[o] !== s.base.rgba[o] || f.rgba[o + 1] !== s.base.rgba[o + 1] || f.rgba[o + 2] !== s.base.rgba[o + 2]) cov++; } if (cov) bad.push(`${s.key} ${mode}: ${cov} stair pixels covered`); } }
    ok(`P9 the fill never covers a stair, a ramp or the wall under a stair (${tot} stair pixels in 12 scenes, 3 hero places, Lean and Tail: 100 % as the static layer shows them)`, bad.length === 0 && tot > 0, bad.slice(0, 3)); }
  /* the scheduler: the pointer moves nothing, the key carries the projection parameters */
  const drive = async (c, s, tx, ty, light, opts) => { let r = c.request(s.sc, s.fl, tx, ty, light, undefined, opts); for (let k = 0; k < 4000 && c.pending(); k++) { await sleep(5); r = c.request(s.sc, s.fl, tx, ty, light, undefined, opts); } return r; };
  const suite = async () => { const bad = []; const s0 = scenes[2], s = { ...s0, src: PR().prepare(s0.sc, s0.fl, s0.base, s0.rm) }; // room 17 fondo, prepared again with the (mutated) sources
    const hero = s.heroes[1], a = run(s, hero, { k: 1 }), a0 = run(s, hero, { k: 0.5 }); const F = PR().field(s.sc, s.src, hero);
    // (a) the floor: no floor / ramp / stair top among the sources
    { const org = s.base.org, fl = s.fl; let fs0 = 0; for (let j = 0; j < s.src.n; j++) { const bp = (s.src.fy[j] + org[1]) * fl.Wp + s.src.fx[j] + org[0], c = fl.cls[bp], f = fl.face[bp]; if (f === 1 && (c === 1 || c === 2 || c === 3) && !(s.sc.paint.rail && s.sc.paint.rail[bp]) && !(s.sc.paint.under && s.sc.paint.under[bp])) fs0++; } if (fs0) bad.push('P1 floor still'); }
    // (a2) h over the foot: structure caps carry HT - BASE, not the absolute height
    { let w = 0; const org = s.base.org, fl = s.fl; for (let j = 0; j < s.src.n; j += 5) { const bp = (s.src.fy[j] + org[1]) * fl.Wp + s.src.fx[j] + org[0], i = fl.tid[bp], c = fl.cls[bp]; if (fl.face[bp] === 1 && (c === 4 || c === 5) && !(s.sc.paint.rail && s.sc.paint.rail[bp]) && !(s.sc.paint.under && s.sc.paint.under[bp]) && Math.abs(s.src.h[j] - (s.sc.HT[i] - s.sc.BASE[i])) > 0.05) w++; } if (w) bad.push('P2 h over the foot'); }
    // (b)/(c) the law against the formula at a far pixel and the profile
    { let w = 0; for (let j = 0; j < s.src.n; j += 11) { const r = Math.hypot(s.src.qx[j] - hero[0], s.src.qy[j] - hero[1]), e = PR().law(s.src.h[j] / s.sc.ps, r); if (Math.abs(F.d[j] - e) > 0.05) w++; } if (w) bad.push('P2 law'); }
    { const bins = new Map(); for (let j = 0; j < s.src.n; j++) { const b = Math.floor(F.r[j]); let e = bins.get(b); if (!e) { e = { n: 0, r: 0, rho: 0 }; bins.set(b, e); } e.n++; e.r += F.r[j]; e.rho += F.d[j] * s.sc.ps / s.src.h[j]; } const pr = [...bins.keys()].filter((k) => bins.get(k).n >= 40).sort((x, y) => x - y).map((k) => ({ r: bins.get(k).r / bins.get(k).n, rho: bins.get(k).rho / bins.get(k).n })); let jump = 0; for (let k = 1; k < pr.length; k++) jump = Math.max(jump, pr[k].rho - pr[k - 1].rho); if (jump > 1.1 * cot / R0) bad.push('P4 step'); }
    // (d) the direction: radial from the hero
    { let w = 0; const T = s.sc.T; for (let j = 0; j < s.src.n; j += 13) { if (F.d[j] < 0.2) continue; const sc = s.sc, bp = 0; const z = 0, u0 = T.fwd(s.src.qx[j], s.src.qy[j], z), q1 = T.invAtZ(u0[0] + F.du[j], u0[1] + F.dv[j], z), dx = q1[0] - s.src.qx[j], dy = q1[1] - s.src.qy[j], r = Math.hypot(s.src.qx[j] - hero[0], s.src.qy[j] - hero[1]); if ((dx * (s.src.qx[j] - hero[0]) + dy * (s.src.qy[j] - hero[1])) / (Math.hypot(dx, dy) * r) < 0.99) w++; } if (w) bad.push('P2 direction'); }
    // (e) the cache key: strength 1 then 0.5 through the scheduler must differ
    { const c = E.s5.depthview.create({}), p1 = await drive(c, s, 0, 0, 0, { still: true, proj: { k: 1 } }), p2 = c.request(s.sc, s.fl, 0, 0, 0, undefined, { still: true, proj: { k: 0.5 } }); if (!p1 || !p2 || md5(p1.rgba) === md5(p2.rgba)) bad.push('P8 key'); c.dispose(); }
    // (g) V17c: no stair pixel is covered
    { const { m } = stairMask(s0); const f = run(s, hero, { mode: 'lean' }); let cov = 0; for (let i = 0; i < m.length; i++) if (m[i]) { const o = i * 4; if (f.rgba[o] !== s.base.rgba[o] || f.rgba[o + 1] !== s.base.rgba[o + 1] || f.rgba[o + 2] !== s.base.rgba[o + 2]) cov++; } if (cov) bad.push('P9 stair covered'); }
    // (f) the fill has no outline: every changed pixel is a source colour
    { const set = new Set(); for (let j = 0; j < s.src.n; j++) { const o = (s.src.fy[j] * s.base.w + s.src.fx[j]) * 4, z = s.base.rgba; set.add(z[o] << 16 | z[o + 1] << 8 | z[o + 2]); } let off = 0; for (const i of changed(s, a)) { const o = i * 4; if (!set.has(a.rgba[o] << 16 | a.rgba[o + 1] << 8 | a.rgba[o + 2])) off++; } if (off) bad.push('P7 outline'); }
    return bad; };
  { const c = E.s5.depthview.create({}), s = scenes[2], p1 = await drive(c, s, 1, 0, 0, { still: true, proj: { k: 1 } }), p2 = await drive(c, s, -1, 0.5, 0, { still: true, proj: { k: 1 } }), p3 = await drive(c, s, 0, 0, 0, { still: true, proj: { k: 0 } });
    ok('P5 through the scheduler: the pointer moves nothing (two poses, the same frame), projK 0 is the static layer, the frame carries proj and zero shift', p1 && p1.proj === true && md5(p1.rgba) === md5(p2.rgba) && md5(p3.rgba) === md5(s.base.rgba) && p1.shift(1, 1)[0] === 0 && p1.shift(1, 1)[1] === 0 && md5(p1.rgba) !== md5(s.base.rgba)); c.dispose(); }
  const MUT = [
    ['a absolute h instead of the height over the foot (the floor of a high terrace moves)', 'project.js', ["if (c === 4 || c === 5) { const b = BASE[i]; h = hh - (Number.isNaN(b) ? hh - dropOf(c) : b); k = 1;", "{ h = hh; k = 1;"]],
    ['b no dependence on r', 'project.js', ["const dd = K * (src.h[j] / ps) * cot * (1 - Math.exp(-rr / R0));", "const dd = K * (src.h[j] / ps) * cot;"]],
    ['c a hard radius (g = 0 inside 6 tiles, 1 outside)', 'project.js', ["const dd = K * (src.h[j] / ps) * cot * (1 - Math.exp(-rr / R0));", "const dd = K * (src.h[j] / ps) * cot * (rr < 6 ? 0 : 1);"]],
    ['d the direction towards the hero', 'project.js', ["const dx = src.qx[j] - hx, dy = src.qy[j] - hy, rr = Math.hypot(dx, dy);", "const dx = hx - src.qx[j], dy = hy - src.qy[j], rr = Math.hypot(dx, dy);"]],
    ['e projK out of the cache key', 'depthview.js', ["(po.k === undefined ? NS.project.HYP.K : po.k) + '|' + ", ""]],
    ['g the protection of the stairs removed (the fill covers them)', 'project.js', ["if (prot[di]) continue;", ""]],
    ['h the unit of V17b (h in cells used as tiles: twice the literal 71)', 'project.js', ["K * (src.h[j] / ps) * cot", "K * src.h[j] * cot"]],
    ['f an outline on the fill (the last step of every sweep painted dark)', 'project.js', ["const o4 = di * 4; rgba[o4] = R; rgba[o4 + 1] = G; rgba[o4 + 2] = B;", "const o4 = di * 4; const dk = k === n; rgba[o4] = dk ? 0 : R; rgba[o4 + 1] = dk ? 0 : G; rgba[o4 + 2] = dk ? 0 : B;"]]
  ];
  for (const [name, file, patch] of MUT) { if (!SRC(file).includes(patch[0])) { ok('P8 mutation anchor present: ' + name, false); continue; }
    load(file, patch); if (file === 'project.js') load('depthview.js'); let bad = []; try { bad = await suite(); } catch (e) { bad = ['threw: ' + e.message]; } ok(`P8 mutation ${name}: the suite turns red (${bad.join(', ') || 'NOT DETECTED'})`, bad.length > 0); reload(); }
  { const bad = await suite(); ok('P8 the clean sources pass the same suite (control)', bad.length === 0, bad); }
  fx.done();
})();
