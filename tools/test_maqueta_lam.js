/* STAGE 3 · MAQUETA 5F (READING) (src/s3/maqueta.js; go stage3_maqueta_lam): the part of the test that needs no page.
   (a) the heights drawn are the data's: every non-void cell is ONE top at its own `altura` (floor / stair / wall / cara, the cara cells as wall), each south / lateral face goes down to the height of its neighbour (or the wall base / 2 cells under a floor), the 44 pillars have a cap at z_base + alto and a
       shaft down to z_base whose width follows hw (pbase + (1 - pbase) max(0, 1 - ((top - z) / 7.77) / 0.35)^2) (the flare); the level list of the stand-in is the set of the distinct heights, exact (nothing is re-quantized: levelH[fine[i]] = the cell's height);
   (b) the painter order: rows non-decreasing and, inside a row, the cells farthest from the camera column first (-|lateral|); a pillar sits in the row of its south edge;
   (c) the lambda of each of the 20 rooms is the one of the INITIAL of its name (X 0.79, Y 0.76, h 0.81, anything else 0.75) and the table declared by the example in src/modes.js agrees with the names of the label file; each room has its hero cell: walkable, of the modal floor height, the nearest such cell to the centroid;
   (d) nothing of the DAC pipeline is called by the new module (no E.shape / E.rooms / E.roomTypes / E.pocket in src/s3/maqueta.js);
   (e) the maqueta and its data are untouched: sha256 of data/proto_maqueta_5f.json, data/proto_maqueta_5f_etiquetas.json and src/s5/maqueta*.js equal to origin/main (git, when it can say) and to the pinned values.
   MUTATIONS (each must turn a check red): a pillar without its flare (M.hooks.noFlare); the cells ordered by row without the lateral tie-break (noLateral); the lambda of every room = 1 (lamOne).
     NODE_PATH=$(npm root -g) node tools/test_maqueta_lam.js */
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
const MODS = ['png', 'fields', 'shape', 'tech', 'rooms', 'roomtypes', 's3/ns', 's3/shape', 's3/rooms', 's3/roomtypes', 's3/pocket', 'pocket', 'render', 's3/camera', 's3/lamcam', 's3/maqueta', 's5/ns', 's5/xform', 's5/scene', 's5/paint', 's5/maqueta', 's5/maqueta_capas'];
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const PINNED = (() => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'data/maqueta_lam_pinned.json'), 'utf8')); } catch (e) { return {}; } })();

(async () => {
  global.window = global; for (const f of MODS) vm.runInThisContext(fs.readFileSync(path.join(ROOT, `src/${f}.js`), 'utf8'), { filename: `src/${f}.js` });
  const E = window.EVO, MQ = E.s5.maqueta, M = E.s3.maqueta, pack = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/proto_maqueta_5f.json'), 'utf8')), etq = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/proto_maqueta_5f_etiquetas.json'), 'utf8'));
  const d = await MQ.load(pack), et = await MQ.capas.loadLabels(etq, d), model = M.prepare(d, et), stub = M.stub(model);
  const res = []; const ok = (name, c, extra) => res.push({ name, ok: !!c, extra });
  const W = model.W, H = model.H;

  /* a camera that culls nothing and has a known column: the painter's list as the world polygons it emits, in order */
  const XC = 90.5, fake = { pivot: [XC, 100, 0], D: 100, depth: () => 0, p: (x, y) => [x, y] }, list = () => { const L = []; M.paint(model, fake, { w: 1e6, h: 1e6 }, (pts, rgb, tag) => L.push({ pts, rgb, tag })); return L; };

  const checkA = () => { const o = [], L = list(), A = d.a, byCell = new Map(), byPil = new Map();
    for (const q of L) { const m = q.tag.k.startsWith('shaft') || q.tag.k === 'cap' ? byPil : byCell; if (!m.has(q.tag.i)) m.set(q.tag.i, []); m.get(q.tag.i).push(q); }
    let nonVoid = 0, topsOk = 0, heightIsData = 0, facesOk = 0, facesN = 0, bad = null;
    for (let i = 0; i < W * H; i++) { if (A.clase[i] === 0) continue; nonVoid++;
      const hh = A.altura[i], c = A.clase[i], ps = byCell.get(i) || [], tops = ps.filter((q) => q.tag.k === 'top');
      if (tops.length === 1 && tops[0].pts.every((p) => p[2] === Math.fround(hh))) topsOk++; else if (!bad) bad = { i, tops: tops.length, hh };
      if (Math.fround(hh) === model.HT[i]) heightIsData++;
      const x = i % W, y = (i - x) / W, base = c === 3 ? A.soporte[i] : c === 4 ? hh - 1 : hh - 2.0;   // the wall base / the cara drop / 2 cells under a floor or a stair
      const nb = (j, ok2) => (ok2 && A.clase[j] !== 0 ? Math.fround(A.altura[j]) : NaN), hs = nb(i + W, y + 1 < H), want = Number.isNaN(hs) ? Math.fround(base) : hs;
      const south = ps.filter((q) => q.tag.k === 'south'), lo = south.length ? Math.min(...south.map((q) => Math.min(...q.pts.map((p) => p[2])))) : null;
      facesN++; if (want < Math.fround(hh) - 1e-6 ? (lo !== null && Math.abs(lo - want) < 1e-4) : south.length === 0) facesOk++; }
    o.push(['(a) every non-void cell is one top at its own `altura` (' + topsOk + ' of ' + nonVoid + ')', topsOk === nonVoid && nonVoid > 0, bad]);
    o.push(['(a) the classes keep the data heights: HT = altura for every non-void cell (' + heightIsData + ' of ' + nonVoid + ')', heightIsData === nonVoid]);
    o.push(['(a) the south face of every cell goes down to its neighbour / base (' + facesOk + ' of ' + facesN + ')', facesOk === facesN]);
    // the 44 pillars: cap, foot, flare
    const PH = E.s5.scene.HYP.PILLAR_H, FL = E.s5.scene.TALUD.PILLAR_FLARE; let pOk = 0, wBad = 0, wN = 0, pillarsN = d.pilares.length;
    for (const p of d.pilares) { const top = p.z_base + p.alto, ps = byPil.get(p.id) || [], cap = ps.filter((q) => q.tag.k === 'cap'), sh = ps.filter((q) => q.tag.k === 'shaft-s'), pb = 3.086 / 6, hw = 3;
      const wAt = (z) => hw * (pb + (1 - pb) * Math.max(0, 1 - ((top - z) / PH) / FL) ** 2);
      let good = cap.length === 1 && cap[0].pts.every((q) => Math.abs(q[2] - top) < 1e-9) && sh.length >= 2 && Math.abs(Math.max(...sh.flatMap((q) => q.pts.map((r) => r[2]))) - top) < 1e-9 && Math.abs(Math.min(...sh.flatMap((q) => q.pts.map((r) => r[2]))) - p.z_base) < 1e-9;
      for (const q of sh) for (const v of q.pts) { wN++; const half = Math.abs(v[0] - p.col); if (Math.abs(half - wAt(v[2])) > 1e-9) wBad++; }
      if (good) pOk++; }
    o.push([`(a) the ${pillarsN} pillars: a cap at z_base + alto, a shaft down to z_base (${pOk} of ${pillarsN})`, pOk === pillarsN && pillarsN === 44]);
    o.push(['(a) the flare: every shaft vertex has the half width hw (pbase + (1 - pbase) max(0, 1 - ((top - z) / 7.77) / 0.35)^2) (' + (wN - wBad) + ' of ' + wN + ')', wBad === 0 && wN > 0]);
    // the stand-in: no requantizing
    let exact = 0, nv = 0; for (let i = 0; i < W * H; i++) { if (Number.isNaN(model.HT[i])) continue; nv++; if (stub.levelH[stub.fine[i]] === model.HT[i]) exact++; }
    o.push([`(a) the stand-in's levels are the cells' own heights: levelH[fine[i]] = HT[i] for ${exact} of ${nv} cells, ${stub.levelH.length} distinct levels`, exact === nv && stub.levelH.length === new Set(Array.from(model.HT).filter((v) => !Number.isNaN(v))).size]);
    return o; };

  const checkB = () => { const o = [], L = list().filter((q) => q.tag.k === 'top'); let rowOk = true, latOk = true, pairs = 0;
    for (let n = 1; n < L.length; n++) { const a = L[n - 1].tag.i, b = L[n].tag.i, ya = Math.floor(a / W), yb = Math.floor(b / W); if (yb < ya) rowOk = false;
      if (yb === ya) { const la = Math.abs((a % W) + 0.5 - XC), lb = Math.abs((b % W) + 0.5 - XC); pairs++; if (lb > la + 1e-12) latOk = false; } }
    o.push([`(b) the cells come row by row (${L.length} tops)`, rowOk && L.length > 0]);
    o.push([`(b) inside a row the cells farthest from the camera column come first (${pairs} neighbours)`, latOk]);
    // a pillar goes in the row of its south edge: between the last cell of the rows above and the first one of its row's second half
    const all = list(), firstShaft = new Map(); all.forEach((q, n) => { if (q.tag.k === 'cap' && !firstShaft.has(q.tag.i)) firstShaft.set(q.tag.i, n); });
    let pr = 0; for (const p of d.pilares) { const n = firstShaft.get(p.id), row = Math.ceil(p.fila + 3 - 1e-9) - 1; let before = null, after = null; for (let k = n - 1; k >= 0; k--) if (all[k].tag.k === 'top') { before = all[k].tag.i; break; } for (let k = n + 1; k < all.length; k++) if (all[k].tag.k === 'top') { after = all[k].tag.i; break; }
      if ((before === null || Math.floor(before / W) <= row) && (after === null || Math.floor(after / W) >= row)) pr++; }
    o.push([`(b) a pillar is painted in the row of its south edge (${pr} of ${d.pilares.length})`, pr === d.pilares.length]);
    return o; };

  const checkC = () => { const o = [], names = Object.fromEntries(et.groups.map((g) => [g.id, g.name])), rooms = model.rooms; let good = 0, hero = 0;
    const exp = { X: 0.79, Y: 0.76, h: 0.81 };
    for (const r of rooms) { if (r.lam === (exp[r.name[0]] !== undefined ? exp[r.name[0]] : 0.75)) good++;
      const cells = []; for (let i = 0; i < W * H; i++) if (et.lab[i] === r.id && d.a.caminable[i] > 0) cells.push(i);
      const cnt = new Map(); let sx = 0, sy = 0; for (const i of cells) { const z = Math.round(d.a.altura[i] * 1000) / 1000; cnt.set(z, (cnt.get(z) || 0) + 1); sx += i % W + 0.5; sy += Math.floor(i / W) + 0.5; }
      sx /= cells.length; sy /= cells.length; let mz = null, mc = 0; for (const [z, c] of cnt) if (c > mc || (c === mc && z < mz)) { mz = z; mc = c; }
      const cand = cells.filter((i) => Math.round(d.a.altura[i] * 1000) / 1000 === mz).sort((a, b) => ((a % W + 0.5 - sx) ** 2 + (Math.floor(a / W) + 0.5 - sy) ** 2) - ((b % W + 0.5 - sx) ** 2 + (Math.floor(b / W) + 0.5 - sy) ** 2) || a - b);
      if (cand[0] === r.cell && stub.block[r.cell] === 0 && r.hero.feet === model.HT[r.cell] && Math.abs(r.z - mz) < 1e-12) hero++; }
    o.push([`(c) the ${rooms.length} rooms are the 20 labelled ones (X0 X3 X4 X5 X6 X9, Y10-Y16, h17-h20 h23-h25)`, rooms.length === 20 && rooms.map((r) => r.name).join(',') === 'X0,X3,X4,X5,X6,X9,Y10,Y11,Y12,Y13,Y14,Y15,Y16,h17,h18,h19,h20,h23,h24,h25', rooms.map((r) => r.name)]);
    o.push([`(c) the lambda of a room = the one of its initial: ${good} of ${rooms.length} (X 0.79, Y 0.76, h 0.81)`, good === rooms.length]);
    o.push(['(c) an unknown initial gives 0.75', M.lambdaOfName('Z7') === 0.75 && M.lambdaOfName('') === 0.75 && M.lambdaOfName('X1-h17') === 0.79]);
    o.push([`(c) the hero cell of each room is walkable, of the modal floor height and the nearest such cell to the centroid (${hero} of ${rooms.length}); every other cell blocks (${Array.from(stub.block).filter((v) => v === 0).length} walkable)`, hero === rooms.length && Array.from(stub.block).filter((v) => v === 0).length === rooms.length]);
    // the table the example declares
    const lm = fs.readFileSync(path.join(ROOT, 'src/modes.js'), 'utf8'), m = /id: 'maqueta_5f_lectura'[^\n]*roomSet: ([^,]+(?:,[^,]+)*?), tilesPerH: 4, heroFrac: 0\.097, lambdaByRoom: lam/.exec(lm);
    const modesCtx = { window: {}, console }; modesCtx.window = modesCtx; vm.createContext(modesCtx); vm.runInContext(lm, modesCtx); const ex = modesCtx.EVO.modes.byId('stage').examples.find((e) => e.id === 'maqueta_5f_lectura');
    const declared = ex && ex.lambdaByRoom, same = declared && rooms.every((r) => declared[r.id] === r.lam) && Object.keys(declared).length === rooms.length;
    o.push([`(c) the table declared by the example (src/modes.js) = the initials of the label file (${Object.keys(declared || {}).length} entries); roomSet = the 20 ids in order; tilesPerH 4, heroFrac 0.097, Cam 6`, !!same && ex.roomSet.join() === rooms.map((r) => r.id).join() && ex.tilesPerH === 4 && ex.heroFrac === 0.097 && ex.cam === 'stage' && ex.maqLam === true, ex && { roomSet: ex.roomSet }]);
    void m; void names; return o; };

  const checkD = () => { const src = fs.readFileSync(path.join(ROOT, 'src/s3/maqueta.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, ''), hits = src.match(/\b(?:E0?|E)\.(?:shape|rooms|roomTypes|pocket)\b|\bs3\.(?:shape|rooms|roomtypes|pocket)\b/g) || [];
    return [['(d) src/s3/maqueta.js does not call E.shape / E.rooms / E.roomTypes / E.pocket (nor their s3 clones)', hits.length === 0, hits]]; };

  const FILES = ['data/proto_maqueta_5f.json', 'data/proto_maqueta_5f_etiquetas.json', ...fs.readdirSync(path.join(ROOT, 'src/s5')).filter((f) => /^maqueta.*\.js$/.test(f)).map((f) => 'src/s5/' + f), 'docs/crystallizers/07-stage5/proto_maqueta_5f/vessel_prueba_B_5F.npz'];
  const checkE = () => { const o = []; let git = true, same = 0, pinned = 0; const diffs = [];
    for (const f of FILES) { const here = sha(fs.readFileSync(path.join(ROOT, f))); let there = null; try { there = sha(cp.execFileSync('git', ['-C', ROOT, 'show', 'origin/main:' + f], { maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] })); } catch (e) { git = false; }
      if (there === here) same++; else if (there !== null) diffs.push(f); if (PINNED[f] === here) pinned++; }
    o.push([`(e) the maqueta files = origin/main (${git ? same + ' of ' + FILES.length + ' identical' : 'git could not say'}); pinned sha256 ${pinned} of ${Object.keys(PINNED).length}`, diffs.length === 0 && (git ? same === FILES.length : true) && (Object.keys(PINNED).length === 0 || pinned === Object.keys(PINNED).length), diffs]); return o; };

  for (const fn of [checkA, checkB, checkC, checkD, checkE]) for (const [n, c, x] of fn()) ok(n, c, x);
  let pass = 0, fail = 0; for (const r of res) { if (r.ok) pass++; else fail++; console.log((r.ok ? 'PASS ' : 'FAIL ') + r.name + (r.ok || r.extra === undefined ? '' : ' ' + JSON.stringify(r.extra).slice(0, 300))); }

  /* the named mutations: each flips a hook and must turn a check red */
  const mut = [['a pillar without its flare (noFlare)', 'noFlare', checkA, /flare|pillars/], ['cells ordered by row without the lateral tie-break (noLateral)', 'noLateral', checkB, /farthest/], ['the lambda of every room = 1 (lamOne)', 'lamOne', () => { const m2 = M.prepare(d, et); return [['(c) lambda by initial', m2.rooms.every((r) => r.lam === ({ X: 0.79, Y: 0.76, h: 0.81 })[r.name[0]]) && M.lambdaOfName('X0') === 0.79]]; }, /lambda/]];
  for (const [name, hook, fn, re] of mut) { M.hooks[hook] = true; let out; try { out = fn(); } finally { delete M.hooks[hook]; } const red = out.filter(([n, c]) => !c && re.test(n));
    if (red.length) { pass++; console.log(`PASS mutation caught: ${name}: ${red.map(([n]) => n.slice(0, 70)).join(' | ')}`); } else { fail++; console.log(`FAIL mutation NOT caught: ${name}`); } }
  console.log(`\n${fail ? fail + ' failed' : 'all passed'} (${pass} checks)`); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
