/* STAGE 3 · POLAR COORDINATE CHANGE: the cross-check file of the brief (go conversion_polar section 7): 20 points (a, z, h) and their (X, Y) for two positions of the hero, with the parameters used, so [R] can recompute them apart.
   Points are in the SCENE frame in cells (a = lateral, z = depth with positive = far, h = height); the hero positions are in the same frame; the map takes each point RELATIVE to the hero (point - hero) and then follows the brief:
   turn psi, up = h - r sin tau, ahead = z' + r cos tau, yc = -up cos tau - ahead sin tau, zc = ahead cos tau - up sin tau, theta = atan2(a', zc), phi = atan2(yc, sqrt(a'^2 + zc^2)), X = ox + f theta, Y = oy + f phi, r = f / sc.
   The inverse on the plane of each point's own height is written too (it must give back (a, z)). Deterministic (mulberry32, seed 7). node tools/polar_crosscheck.js [out.json] */
const fs = require('fs'), path = require('path'), vm = require('vm');
const OUT = process.argv[2] || path.join(__dirname, '../docs/crystallizers/03-stage/conversion_polar/control_cruzado.json');
const ctx = { Math, console, Object, Map }; ctx.window = ctx; vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(__dirname, '../src/s3/polar.js'), 'utf8'), ctx);
const PL = ctx.EVO.s3.polar;
const rnd = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const R = rnd(7), r3 = (v) => Math.round(v * 1000) / 1000;
const params = { panelWidth: 1200, panelHeight: 700, fOverW: 2.05, tauDeg: 10, psiDeg: 15, sc: 12, ox: 600, oy: 350 };
const q = PL.params({ fW: params.fOverW, tau: params.tauDeg, psi: params.psiDeg }, params.panelWidth, params.sc, params.ox, params.oy);
const pts = []; for (let i = 0; i < 20; i++) pts.push({ a: r3((R() - 0.5) * 80), z: r3((R() - 0.2) * 90), h: r3((R() - 0.3) * 14) });
const heroes = [{ a: 0, z: 0, h: 0 }, { a: 3, z: 6, h: 2 }];
const res = heroes.map((hr) => ({ hero: hr, points: pts.map((p) => { const a = p.a - hr.a, z = p.z - hr.z, h = p.h - hr.h, v = PL.forward(q, a, z, h, 1), b = PL.inverse(q, v[0], v[1], h); return { a: p.a, z: p.z, h: p.h, X: v[0], Y: v[1], zc: v[2], inverse_a: b[0] + hr.a, inverse_z: b[1] + hr.z }; }) }));
const doc = { what: 'polar coordinate change, cross-check points (see tools/polar_crosscheck.js and conversion_polar/GO.md section 2)', params: Object.assign({ f: q.f, r: q.r }, params), mode: 'points, layer factors 1', note: 'relative to the hero: (a - hero.a, z - hero.z, h - hero.h); a, z, h in cells; Y down; zc = distance along the view axis', heroes: res };
fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, JSON.stringify(doc, null, 1)); console.log('wrote', OUT, '20 points x 2 heroes; r =', q.r, 'f =', q.f);
let w = 0; for (const h of res) for (const p of h.points) w = Math.max(w, Math.hypot(p.inverse_a - p.a, p.inverse_z - p.z)); console.log('inverse round trip worst', w);
