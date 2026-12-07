/* STAGE 5 (mode 7), V21 part A (request of [R], [U] 2026-12-07 13:39): `P.stairTreadsFix` of src/s3/shape.js (carveStairs, inside a DAC3-DIVERGENCE block).
   Cause: the reach of a plain tread is tread * s (s = the sub-terrace height), so the number of treads of a stair, its footprint, its variant and even its site depended on subF (3 treads at subF >= 0.20, 4 at 0.17-0.19, 5 at 0.15, 6 at 0.13, all lost under ~0.13).
   With the fix > 0 the reach is max(tread * s, gMax / fix): the same canonical number of treads whatever subF.
   (1) ABSENT = TODAY: with no `stairTreadsFix` (and with 0) the shape (md5 of fine, levelH, block, region, stairs) equals the golden hashes of main for every subF (the table below is written with --print on the base commit);
   (2) the SIGNATURE of the stairs (site a / b, dir, mode, columns, treads) with the fix = 3 is ONE for every subF of 0.05 .. 0.22 in the five rooms (4 stairs placed);
   (3) at subF 0.20 and 0.22 (and 0.3: the effective sub-terrace height is capped) the shape with the fix is byte-identical to the shape without it (today's default does not move);
   (4) MUTATION: the fix set to 0 turns (2) red (>= 1 signature differs between subF).        node tools/test_s3_stairtreads.js [--print] */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const fx = require('./s5_fixture.js');
(async () => {
  const f = await fx.setup([]), { E, P: P0, IDS, ok, done } = f, { mk } = await require('./real_pack.js').load(E), TH = 4.875, SUBS = [0.05, 0.08, 0.1, 0.13, 0.15, 0.17, 0.19, 0.2, 0.22, 0.3];
  const hashOf = (S) => { const h = crypto.createHash('md5'); for (const k of ['fine', 'levelH', 'block', 'region']) { const v = S[k]; if (ArrayBuffer.isView(v)) h.update(Buffer.from(v.buffer, v.byteOffset, v.byteLength)); else h.update(JSON.stringify(v === undefined ? null : v)); } h.update(JSON.stringify((S.stairs || []).map((s) => [s.mode, s.cols, s.dir, s.site.a, s.site.b, s.steps.map((q) => q.tiles)]))); return h.digest('hex').slice(0, 12); };
  const build = (subF, fix) => { const P = { ...P0, terH: TH, subH: +(subF * TH).toFixed(5), ...(fix === undefined ? {} : { stairTreadsFix: fix }) }; return E.s3.shape(mk(), P, { rooms: IDS, margin: P.margin }); };
  const sig = (S) => JSON.stringify((S.stairs || []).map((s) => [s.site.a, s.site.b, s.dir, s.mode, s.cols, s.steps.length]).sort());
  const GOLD = path.join(fx.GOLD, 'stairtreads_hashes.json'), table = {}, rows = [];
  for (const sf of SUBS) { const a = build(sf), b = build(sf, 0), c = build(sf, 3); table[sf] = hashOf(a); rows.push({ sf, a, b, c, ha: hashOf(a), hb: hashOf(b), hc: hashOf(c) }); }
  if (process.argv.includes('--print')) { fs.writeFileSync(GOLD, JSON.stringify(table, null, 1)); console.log('written', GOLD); }
  const gold = JSON.parse(fs.readFileSync(GOLD, 'utf8'));
  ok('(1) ABSENT = TODAY: the shape without the key equals the golden hash of main at every subF (' + SUBS.join(', ') + ')', rows.every((r) => r.ha === gold[r.sf]), rows.filter((r) => r.ha !== gold[r.sf]).map((r) => r.sf));
  ok('(1) the key at 0 is the same as absent at every subF', rows.every((r) => r.ha === r.hb), rows.filter((r) => r.ha !== r.hb).map((r) => r.sf));
  const sigs = new Set(rows.map((r) => sig(r.c))), nst = rows.map((r) => r.c.stairs.length);
  ok('(2) with the fix 3 ONE signature (site, dir, mode, columns, treads) at every subF; 4 stairs placed', sigs.size === 1 && nst.every((n) => n === 4), { sigs: sigs.size, nst });
  const noFix = new Set(rows.map((r) => sig(r.a)));
  ok('(2) control: without the fix the signatures DIFFER between subF (the problem exists)', noFix.size > 1, noFix.size);
  ok('(3) subF 0.20, 0.22 and 0.3: the shape with the fix is byte-identical to the shape without it', rows.filter((r) => r.sf >= 0.2).every((r) => r.ha === r.hc), rows.filter((r) => r.sf >= 0.2 && r.ha !== r.hc).map((r) => r.sf));
  ok('(4) MUTATION: the fix at 0 (what the mutation does to the build) makes (2) red', new Set(rows.map((r) => sig(r.b))).size > 1);
  console.log('subF | stairs | treads per stair (fix off) | treads (fix 3) | cols (fix 3)'); for (const r of rows) console.log(`${r.sf} | ${r.a.stairs.length} | ${r.a.stairs.map((s) => s.steps.length)} | ${r.c.stairs.map((s) => s.steps.length)} | ${r.c.stairs.map((s) => s.cols.length)}`);
  done();
})();
