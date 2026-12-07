/* STAGE 5 (mode 7), V21 part A: the stairs of Cam 9 do not depend on the sub-terrace height (src/ui.js `shapeP` -> `P.stairTreadsFix` 3 of src/s3/shape.js; node test tools/test_s3_stairtreads.js).
   (1) in Cam 9 of mode 7 moving "Sub-terrace" (subF) over 0.13, 0.17, 0.19, 0.22 gives the SAME stairs (site, direction, mode, columns, treads; 4 of 4 placed); the user's P carries no `stairTreadsFix` (the build uses a copy);
   (2) the stairs are the same in the default state and after going back to it, and the canvas changes between subF values only by the sub-terrace relief (the stairs do not: reported, not asserted);
   (3) MUTATION: the page with `S5_TREADS_FIX = 0` (a copy of the tree in /tmp) turns (1) red;   (4) no page error.      NODE_PATH=$(npm root -g) node tools/ui/test_stage5_stairfix_ui.js  [EVO_MUT=1: the mutated tree, prints the checks only]  */
const fs = require('fs'), path = require('path'), cp = require('child_process');
if (process.env.EVO_MUT) { const dst = '/tmp/evo_v21_mut'; fs.rmSync(dst, { recursive: true, force: true }); fs.mkdirSync(dst, { recursive: true }); const R = path.resolve(__dirname, '../..');
  for (const n of ['index.html', 'src', 'data']) fs.cpSync(path.join(R, n), path.join(dst, n), { recursive: true });
  const u = path.join(dst, 'src/ui.js'), s = fs.readFileSync(u, 'utf8'); if (!s.includes('S5_TREADS_FIX = 3;')) throw new Error('mutation anchor missing'); fs.writeFileSync(u, s.replace('S5_TREADS_FIX = 3;', 'S5_TREADS_FIX = 0;')); process.env.EVO_ROOT = dst; }
const { open } = require('./common');
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 700)); } };
(async () => {
  const a = await open({ w: 1500, h: 900, modes: true, union: true, flow: true, pillars: true, roomTint: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  const set = async (id, v) => { await ev(([id, v]) => { const i = document.querySelector(id); i.value = String(v); i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }, [id, v]); await idle(); await idle(); };
  const sig = () => ev(() => { const S = window.__evo.S(), i = S.stairInfo; return { placed: i.placed, sites: i.sites, subF: window.__evo.st.s5k.subF, s: JSON.stringify((S.stairs || []).map((s) => [s.site.a, s.site.b, s.dir, s.mode, s.cols, s.steps.length]).sort()) }; });
  await ev(() => window.__evo.setMode('stage')); await idle(); await ev(() => window.__evo.setMode('stage5')); await idle(); await idle();
  const out = {}, rows = []; for (const v of [0.13, 0.17, 0.19, 0.22, 0.13]) { await set('#s-s5SubF', v); out[v] = out[v] || await sig(); rows.push(await sig()); if (process.env.EVO_SHOT && (v === 0.13 || v === 0.22)) { fs.mkdirSync(process.env.EVO_SHOT, { recursive: true }); await page.screenshot({ path: path.join(process.env.EVO_SHOT, `stairfix_subf_${v}.png`) }); } }
  ok('(1) the stairs (site, direction, mode, columns, treads) are the same at subF 0.13, 0.17, 0.19, 0.22 and back to 0.13; 4 of 4 placed', new Set(rows.map((r) => r.s)).size === 1 && rows.every((r) => r.placed === r.sites && r.sites === 4), rows.map((r) => [r.subF, r.placed, r.sites, r.s.length]));
  // the minimum of the slider is not tight any more in Cam 9: terH 2 (Measures in H off) with subH 0.24 (0.12 of a terrace), which dropped stairs before the fix, places all of them
  await ev(() => { const c = document.querySelector('#t-stageUnits'); c.checked = false; c.dispatchEvent(new Event('change', { bubbles: true })); }); await idle();
  await set('#s-terH', 2); const tight = {}; for (const sub of [0.24, 0.26]) { await set('#s-subH', sub); tight[sub] = await sig(); }
  ok('(2) terH 2, subH 0.24 (0.12 of a terrace, under the old minimum) places every stair, with the stairs of subH 0.26', tight[0.24].placed === tight[0.24].sites && tight[0.24].sites > 0 && tight[0.24].s === tight[0.26].s, tight);
  ok('(1) the user\'s P carries no stairTreadsFix (the shape is built from a copy)', (await ev(() => window.__evo.P.stairTreadsFix)) === undefined);
  ok('(4) no page error', errs.length === 0 && a.errs.length === 0, [...errs, ...a.errs]);
  console.log(`\n${pass} passed, ${fail} failed`); await a.browser.close();
  if (!process.env.EVO_MUT) { const r = cp.spawnSync('node', [__filename], { env: { ...process.env, EVO_MUT: '1' }, encoding: 'utf8' }); const red = r.status !== 0 && /FAIL \(1\) the stairs/.test(r.stdout);
    console.log((red ? 'PASS' : 'FAIL') + ' (3) MUTATION: S5_TREADS_FIX = 0 in a copy of the tree turns (1) red'); if (!red) fail++; else pass++; console.log(`\n${pass} passed, ${fail} failed`); }
  process.exit(fail && !process.env.EVO_MUT ? 1 : (process.env.EVO_MUT && fail ? 1 : 0));
})();
