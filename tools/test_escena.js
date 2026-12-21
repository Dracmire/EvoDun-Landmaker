/* STAGE 3 · ESCENA (src/s3/escena.js; go stage3_vista_replica): the part of the test that needs no page.
   (a) every scene pack of data/escena_*.json builds: each face is planar, convex, finite, with a unit normal, a known material and a known texture; the counts per kind are printed;
   (b) the primitives: the normals of a prism, a hip roof, stairs and a wall polygon point OUT of their solid (top up); the shade rule is the painter's (top 1, front 0.86, side 0.64);
   (c) the rasteriser (a fake canvas and an exact oblique camera): a nearer box hides the ground behind it (z-buffer), a pixel on a wall face has the wall colour x the shade of its normal, a decal wins over the plane it lies on (bias), a pixel nobody covers keeps the background;
   (d) the stand-in model is what E.s3.maqueta.stub reads (one room, the hero's cell the only walkable one, finite frame), and the same pack gives the same faces twice (deterministic);
   (e) ADDITIVE: only the two replica examples of src/modes.js declare `escena`; every use of it in src/ui.js is behind escKey(); the frozen maqueta, its labels, its painter and the vista module are byte-identical to origin/main (git, when it can say).
     NODE_PATH=$(npm root -g) node tools/test_escena.js */
const fs = require('fs'), path = require('path'), vm = require('vm'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
global.window = global; for (const f of ['s3/ns', 's3/maqueta', 's3/escena']) vm.runInThisContext(fs.readFileSync(path.join(ROOT, `src/${f}.js`), 'utf8'), { filename: `src/${f}.js` });
const E = window.EVO, ES = E.s3.escena, res = []; const ok = (name, c, extra) => res.push({ name, ok: !!c, extra });
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

// (a) the scene packs
const packs = fs.readdirSync(path.join(ROOT, 'data')).filter((f) => /^escena_.*\.json$/.test(f));
ok('there are scene packs', packs.length >= 2, packs.join(','));
for (const f of packs) {
  const pk = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', f), 'utf8')), faces = ES.faces(pk); let bad = [];
  for (const [i, q] of faces.entries()) {
    const v = q.v, n = q.n, L = Math.hypot(...n);
    if (!v.every((p) => p.every(Number.isFinite))) bad.push(i + ':finite');
    if (Math.abs(L - 1) > 1e-6) bad.push(i + ':normal');
    const sc = Math.max(1, ...v.map((p) => Math.hypot(...p))); if (v.some((p) => Math.abs(dot(n, sub(p, v[0]))) > 1e-6 * sc)) bad.push(i + ':planar');
    // convex: the cross products of consecutive edges along the normal all have the same sign
    let pos = 0, neg = 0; for (let k = 0; k < v.length; k++) { const a = sub(v[(k + 1) % v.length], v[k]), b = sub(v[(k + 2) % v.length], v[(k + 1) % v.length]); const c = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], s = dot(c, n); if (s > 1e-9) pos++; else if (s < -1e-9) neg++; }
    if (pos && neg) bad.push(i + ':convex');
    if (!q.mat || q.mat.c.length !== 3 || !ES.TEX[q.mat.tex || 'plain']) bad.push(i + ':material');
  }
  ok(`${f}: ${faces.length} faces, all planar / convex / finite / unit normal / known material`, !bad.length, bad.slice(0, 8).join(' '));
  ok(`${f}: the hero's cell is inside the grid and the same pack gives the same faces twice`, pk.hero.x >= 0 && pk.hero.x < pk.W && pk.hero.y >= 0 && pk.hero.y < pk.H && JSON.stringify(ES.faces(pk)) === JSON.stringify(faces));
  const m = ES.model(pk), S = E.s3.maqueta.stub(m); let walk = 0; for (let i = 0; i < m.N; i++) if (S.block[i] === 0) walk++;
  ok(`${f}: the stand-in model gives one room with one walkable cell (the hero's) and a finite frame`, m.rooms.length === 1 && walk === 1 && S.heroRoom.size === 1 && S.fitH.every(Number.isFinite) && S.maqueta === true, `walk ${walk}`);
}
// (b) primitives
{
  const M = { a: { c: [200, 100, 50], tex: 'plain' }, b: { c: [50, 100, 200], tex: 'plain' } };
  const out = (pk) => ES.faces(Object.assign({ mat: M }, pk));
  const prism = out({ solids: [{ kind: 'prism', poly: ES.box(0, 0, 4, 2), z0: 0, z1: 3, side: 'a', top: 'b' }] }), c = [2, 1, 1.5];
  ok('prism: 1 top + 4 sides, every normal points out of the solid, the top up', prism.length === 5 && prism.every((q) => dot(q.n, sub([(q.v[0][0] + q.v[2][0]) / 2, (q.v[0][1] + q.v[2][1]) / 2, (q.v[0][2] + q.v[2][2]) / 2], c)) > 0) && prism[0].n[2] === 1);
  const hip = out({ solids: [{ kind: 'hip', rect: [0, 0, 6, 4], z0: 3, rise: 2, mat: 'a', roof: 'b' }] });
  ok('hip roof: 4 slopes + the body (4 sides), the slopes face up and out', hip.length === 8 && hip.slice(0, 4).every((q) => q.n[2] > 0.2) && hip.slice(0, 4).every((q) => dot(q.n, sub([(q.v[0][0] + q.v[1][0]) / 2, (q.v[0][1] + q.v[1][1]) / 2, q.v[0][2]], [3, 2, 3])) > 0));
  const st = out({ solids: [{ kind: 'stairs', across: [0, 3], start: 0, dir: '+y', len: 6, zHigh: 3, zLow: 0, n: 3, mat: 'a' }] });
  ok('stairs: 3 treads (up) + 3 risers (facing down the flight, +y) + 6 cheeks', st.length === 12 && st.filter((q) => q.n[2] === 1).length === 3 && st.filter((q) => Math.abs(q.n[1] - 1) < 1e-9).length === 3);
  const wp = out({ solids: [{ kind: 'wallpoly', axis: 'y', at: 5, dir: 1, off: 0.02, pts: [[0, 0], [2, 0], [2, 3], [0, 3]], mat: 'a' }] });
  ok('wall polygon: a vertical face at y = at + off with the normal toward +y', wp.length === 1 && wp[0].n[1] === 1 && wp[0].v.every((p) => Math.abs(p[1] - 5.02) < 1e-12));
  ok('shade rule: top 1, front (+y) 0.86, side 0.64', ES.shade([0, 0, 1]) === 1 && Math.abs(ES.shade([0, 1, 0]) - 0.86) < 1e-12 && Math.abs(ES.shade([1, 0, 0]) - 0.64) < 1e-12);
}
// (c) the rasteriser against an exact oblique camera, on a fake canvas
{
  const sx = 10, sy = 5, sz = 8, W = 120, H = 80, ox = 10, oy = 40;
  const cam = { sc: sx, D: 1, pivot: [0, 0, 0], p: (x, y, z) => [ox + x * sx, oy + y * sy - z * sz], unp: (px, py, hh) => [(px - ox) / sx, (py - oy + hh * sz) / sy], depth: (x, y, z) => y + 0.5 * z };
  E.makeCam = () => cam; E.stage = { drawHero() {}, depthScale: () => 1 };
  let img = null; const ctx = { setTransform() {}, createLinearGradient: () => ({ addColorStop() {} }), fillRect() {}, getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }), putImageData: (d) => { img = d; }, save() {}, restore() {}, beginPath() {}, ellipse() {}, fill() {}, stroke() {}, moveTo() {}, lineTo() {}, quadraticCurveTo() {}, closePath() {} };
  const cv = { clientWidth: W, clientHeight: H, width: 0, height: 0, getContext: () => ctx };
  const pk = { id: 't', name: 'T', W: 20, H: 20, z: 0, mat: { g: { c: [100, 100, 100], tex: 'plain' }, w: { c: [200, 100, 50], tex: 'plain' }, d: { c: [10, 250, 10], tex: 'plain' } }, hero: { x: 5.5, y: 5.5, feet: 0 },
    solids: [{ kind: 'plane', poly: [[0, 0], [11, 0], [11, 11], [0, 11]], z: 0, mat: 'g' }, { kind: 'prism', poly: ES.box(2, 2, 6, 4), z0: 0, z1: 3, side: 'w', top: 'w' }, { kind: 'plane', poly: [[8, 5], [10, 5], [10, 7], [8, 7]], z: 0, mat: 'd', bias: 0.01 }] };
  const m = ES.model(pk), st = ES.render(cv, m, {}, {}, {}, null, { ss: 2 }), px = (x, y) => { const k = ((y | 0) * W + (x | 0)) * 4; return [img.data[k], img.data[k + 1], img.data[k + 2], img.data[k + 3]]; };
  const near = (a, b, t) => a.every((v, i) => Math.abs(v - b[i]) <= t);
  const [fx, fy] = cam.p(4, 4, 1.5), [gx, gy] = cam.p(4, 3, 3), [dx, dy] = cam.p(9, 6, 0), [bx, by] = cam.p(4, 1, 0), [ex, ey] = cam.p(15, 15, 0);
  ok('rasteriser: a pixel of the ground has the ground colour (x top shade 1)', near(px(...cam.p(1, 7, 0)).slice(0, 3), [100, 100, 100], 1), JSON.stringify(px(...cam.p(1, 7, 0))));
  ok('rasteriser: a pixel on the front face (+y) of the box = wall colour x 0.86', near(px(fx, fy).slice(0, 3), [200 * 0.86, 100 * 0.86, 50 * 0.86], 2), JSON.stringify(px(fx, fy)));
  ok('rasteriser: a pixel on the top of the box = wall colour x 1', near(px(gx, gy).slice(0, 3), [200, 100, 50], 2), JSON.stringify(px(gx, gy)));
  ok('rasteriser: the box hides the ground behind it (z-buffer): the ground point (4, 1.5), behind the box, shows the box front (x 0.86), not the ground', near(px(...cam.p(4, 1.5, 0)).slice(0, 3), [200 * 0.86, 100 * 0.86, 50 * 0.86], 2), JSON.stringify(px(...cam.p(4, 1.5, 0))));
  ok('rasteriser: the decal (bias) wins over the plane under it', near(px(dx, dy).slice(0, 3), [10, 250, 10], 1), JSON.stringify(px(dx, dy)));
  ok('rasteriser: a pixel that nothing covers keeps the background (alpha 0 in the fake canvas)', px(115, 5)[3] === 0, JSON.stringify(px(115, 5)));
  ok('rasteriser: the stats name the polygons drawn', st.polys > 0 && st.faces === ES.faces(pk).length && st.w === W && st.h === H, `polys ${st.polys} faces ${st.faces}`);
}
// (e) additive
{
  const modes = fs.readFileSync(path.join(ROOT, 'src/modes.js'), 'utf8'), ui = fs.readFileSync(path.join(ROOT, 'src/ui.js'), 'utf8');
  const uses = (modes.match(/escena:/g) || []).length; ok('modes.js: `escena:` appears once (the loop that declares the two replica examples)', uses === 1, `${uses}`);
  const lines = ui.split('\n').filter((l) => /escKey\(\)|escPack\(\)|E\.s3\.escena/.test(l)); ok('ui.js: every use of the scene module sits behind escKey() / escPack()', lines.length >= 5 && lines.every((l) => /escKey|escPack/.test(l)), `${lines.length} lines`);
  let git = ''; try { git = cp.execSync('git rev-parse --verify -q origin/main', { cwd: ROOT }).toString().trim(); } catch (e) { git = ''; }
  const FROZEN = ['data/proto_maqueta_5f.json', 'data/proto_maqueta_5f_etiquetas.json', 'data/stage3_nivel_5f_alturas.json', 'data/vista_y10_remake.json', 'src/s3/maqueta.js', 'src/s3/vista.js', 'src/s5/maqueta.js', 'src/s5/maqueta_capas.js'];
  if (git) { const d = cp.execSync(`git diff --name-only origin/main -- ${FROZEN.join(' ')}`, { cwd: ROOT }).toString().trim(); ok('the frozen maqueta (data, labels, painter, vista module) is byte-identical to origin/main', d === '', d); } else ok('(git cannot say: origin/main missing)', true);
}
let bad = 0; for (const r of res) { if (!r.ok) bad++; console.log((r.ok ? 'ok   ' : 'FAIL ') + r.name + (r.ok && !r.extra ? '' : (r.extra ? '  [' + r.extra + ']' : ''))); }
console.log(bad ? `\n${bad} check(s) failed` : `\nall ${res.length} checks passed`); process.exit(bad ? 1 : 0);
