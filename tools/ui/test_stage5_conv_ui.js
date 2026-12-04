/* STAGE 5 (mode 7), V14 X3: the "Conversion" selector of the viewer (src/ui.js, src/controls.js, src/modes.js, src/fields.js, docs/pack-format.md; Stage 5 ONLY).
   (1) the default of mode 7 is "Stage 5 today": the selector is enabled, the manifest has no `conv`, every effect control is enabled;
   (2) fondo and piso: another picture each (three different canvases), the scene carries the row (`conv`, the effects off), the panel keeps drawing the route, the hero and the chain strip;
       the controls written for the row c (talud and its four controls, plates and its three sliders, stair rails, stair treads) are DISABLED with "Requires: ... Conversion = Stage 5 today" and keep their values; the others stay enabled;
   (3) back to "Stage 5 today": the first picture is back (same pixels) and the controls are enabled again;
   (4) the manifest writes `stage5.conv` only when not `c`; the round trip gives the same control, state and pixels; a block without it applies `c`; entering the mode again resets it;
   (5) a click on a visible floor tile of each new row puts the hero on that tile (the picking reads the same buffer and the same conversion), the route is still drawn;
   (6) the union off (the scene of one room) and the depth pass work in the new rows (the depth pass is built: it needs only the buffers of the flat paint);
   (7) no page error.
     NODE_PATH=$(npm root -g) node tools/ui/test_stage5_conv_ui.js */
const { open } = require('./common');
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 700)); } };
(async () => {
  const a = await open({ w: 1500, h: 900, modes: true, union: true, flow: true, pillars: true, plates: true, roomTint: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  const hashCanvas = () => ev(() => { const cv = document.querySelector('#stage figure:not([hidden]) canvas'), d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let h = 2166136261 >>> 0; for (let i = 0; i < d.length; i += 4) { h ^= d[i] | (d[i + 1] << 8) | (d[i + 2] << 16); h = Math.imul(h, 16777619) >>> 0; } return h.toString(16); });
  const waitFor = async (fn, arg, ms = 60000) => { const t0 = Date.now(); for (;;) { if (await ev(fn, arg)) return Date.now() - t0; if (Date.now() - t0 > ms) return -1; await page.waitForTimeout(30); } };
  const setConv = async (v) => { await ev((v) => { const i = document.querySelector('#s5Conv'); i.value = v; i.dispatchEvent(new Event('change', { bubbles: true })); }, v); await idle(); await idle(); await idle(); };
  const setCheck = async (id, on) => { await ev(([id, on]) => { const i = document.querySelector(id); i.checked = on; i.dispatchEvent(new Event('change', { bubbles: true })); }, [id, on]); await idle(); await idle(); };
  const vb = () => ev(() => JSON.parse(JSON.stringify(window.__evo.viewerBlock())));
  const EFFECTS = ['#t-s5Talud', '#t-s5TaludOverlap', '#s-s5TaludWall', '#t-s5TaludSub', '#s-s5TaludPillar', '#t-s5Plates', '#s-s5PlateRim', '#s-s5PlateTone', '#s-s5PlateShadow', '#t-s5Rails', '#t-s5Treads'];
  const KEEP = ['#t-s5Union', '#t-s5Flow', '#t-s5Guide', '#t-s5RoomTint', '#t-s5Relief', '#t-s5PillarRule', '#t-s5StairFit', '#t-s5Direct', '#t-s5Depth'];
  const state = (ids) => ev((ids) => ids.map((id) => { const e = document.querySelector(id); return e ? { id, disabled: !!e.disabled || !!e.closest('label,div,.row')?.classList.contains('dis'), title: (e.title || (e.closest('label') || {}).title || ''), value: e.type === 'checkbox' ? e.checked : e.value } : { id, missing: true }; }), ids);
  const scene = () => ev(() => { const s = window.__evo.s5Scene(); return s && !s.error ? { conv: s.conv || 'c', off: s.effectsOff || null, talud: !!s.talud, plates: !!s.plates, rails: !!s.rails, treads: !!s.treads, Wp: s.paint.Wp } : { error: s && s.error }; });
  const clickTile = async (row) => { const sp = await ev(() => { const e = window.__evo, sc = e.scene25Get(17), g = e.s5Geo(), PNT = window.EVO.s5.paint, { tid, face, area, Wp, Hp } = sc.paint, cnt = new Int32Array(sc.Wc * sc.Hc); for (let p = 0; p < Wp * Hp; p++) if (face[p] === 1) cnt[tid[p]]++;
      const S = e.S(), hc = sc.toC(Math.floor(e.st.hero.x) - S.ox, Math.floor(e.st.hero.y) - S.oy), tiles = []; for (let i = 0; i < sc.walk.length; i++) if (sc.walk[i] && area[i] > 0 && cnt[i] / area[i] >= 0.9 && !(i % sc.Wc === hc[0] && ((i / sc.Wc) | 0) === hc[1])) tiles.push(i);
      const pick = [tiles[0], tiles[Math.floor(tiles.length / 2)], tiles[tiles.length - 1]].map((i) => { const cx = i % sc.Wc, cy = (i / sc.Wc) | 0, b = PNT.tilePx(sc, cx, cy), m = sc.toMap(cx, cy); return { cell: [cx, cy], screen: [g.x + (b[0] - g.org[0]) * g.s, g.y + (b[1] - g.org[1]) * g.s], map: m }; }); return { pick, n: tiles.length, ox: S.ox, oy: S.oy }; });
    let good = 0; for (const p of sp.pick) { const bb = await page.locator('#stage figure:not([hidden]) canvas').boundingBox(); await page.mouse.click(bb.x + p.screen[0], bb.y + p.screen[1]); await idle(); await idle(); const h = await ev(() => ({ x: window.__evo.st.hero.x, y: window.__evo.st.hero.y })); if (Math.floor(h.x) === sp.ox + p.map[0] && Math.floor(h.y) === sp.oy + p.map[1]) good++; }
    return { good, n: sp.pick.length, tiles: sp.n }; };

  await ev(() => window.__evo.setMode('stage5')); await idle(); await idle(); await idle(); await idle();
  // (1) defaults
  const sel0 = await ev(() => { const s = document.querySelector('#s5Conv'); return { v: s.value, disabled: s.disabled, opts: [...s.options].map((o) => o.value + '|' + o.textContent) }; });
  ok('mode 7 defaults: the selector exists, is enabled, "Stage 5 today (control)" is selected, three rows with the names of the request', sel0.v === 'c' && !sel0.disabled && sel0.opts.length === 3 && /Stage 5 today/.test(sel0.opts[0]) && /back plane/.test(sel0.opts[1]) && /floor plane/.test(sel0.opts[2]), sel0);
  let b = await vb(); ok('the manifest of the default has no stage5.conv', !(b.stage5 && 'conv' in b.stage5), b.stage5);
  const sEff0 = await state(EFFECTS); ok('every effect control is enabled in the row c', sEff0.every((x) => !x.missing && !x.disabled), sEff0.filter((x) => x.missing || x.disabled));
  const hC = await hashCanvas(), sc0 = await scene(); ok('the scene of the default is the row c with no effectsOff', sc0.conv === 'c' && sc0.off === null && sc0.talud && sc0.plates, sc0);
  const keep0 = await state(EFFECTS); const vals0 = JSON.stringify(keep0.map((x) => x.value));

  // (2) the new rows
  const H = {}; for (const row of ['fondo', 'piso']) {
    await setConv(row); H[row] = await hashCanvas(); const sc = await scene(), eff = await state(EFFECTS), keep = await state(KEEP), cap = await ev(() => (document.querySelector('#stage figure:not([hidden]) figcaption') || {}).innerText || ''), chips = await ev(() => document.querySelectorAll('#s5chain button').length);
    ok(`${row}: another picture than the row c`, H[row] !== hC, { hC, h: H[row] });
    ok(`${row}: the scene carries the row, the four effects are off in it`, sc.conv === row && Array.isArray(sc.off) && sc.off.length === 4 && !sc.talud && !sc.plates && !sc.rails && !sc.treads, sc);
    ok(`${row}: the eleven effect controls are DISABLED, say "Requires" and the row, and keep their values`, eff.every((x) => x.disabled && /Requires/.test(x.title) && /Conversion = Stage 5 today/.test(x.title)) && JSON.stringify(eff.map((x) => x.value)) === vals0, eff.filter((x) => !(x.disabled && /Conversion = Stage 5 today/.test(x.title))));
    ok(`${row}: the other controls stay enabled (union, flow, guide, room tint, relief, pillar rule, stair fit, direct height, depth pass)`, keep.every((x) => !x.missing && !x.disabled), keep.filter((x) => x.missing || x.disabled));
    ok(`${row}: the chain strip (${chips} chips) and the caption still name the rooms`, chips === 5 && /room/.test(cap), { chips, cap });
    b = await vb(); ok(`${row}: the manifest writes { conv: "${row}" } alone`, JSON.stringify(b.stage5) === `{"conv":"${row}"}`, b.stage5);
  }
  ok('the three rows give three different pictures', new Set([hC, H.fondo, H.piso]).size === 3, { hC, ...H });

  // (4) the round trip while a new row is on
  await setConv('piso'); const vbP = await vb(), hP = await hashCanvas(); await setConv('c'); await ev((v) => { window.__evo.applyViewerBlock(v); window.__evo.redraw(); }, vbP); await idle(); await idle(); await idle();
  const selP = await ev(() => document.querySelector('#s5Conv').value), hP2 = await hashCanvas(); ok('applying the block with conv "piso" sets the selector and gives the same pixels', selP === 'piso' && hP2 === hP, { selP, hP, hP2 });
  const vbNo = JSON.parse(JSON.stringify(vbP)); delete vbNo.stage5.conv; await ev((v) => { window.__evo.applyViewerBlock(v); window.__evo.redraw(); }, vbNo); await idle(); await idle(); await idle();
  ok('a block without conv applies "c" (a pack saved before X3)', (await ev(() => document.querySelector('#s5Conv').value)) === 'c' && (await hashCanvas()) === hC);
  await setConv('fondo'); await ev(() => window.__evo.setMode('terrain')); await idle(); await idle(); await ev(() => window.__evo.setMode('stage5')); await idle(); await idle(); await idle();
  ok('entering the mode again resets the conversion to "Stage 5 today"', (await ev(() => document.querySelector('#s5Conv').value)) === 'c' && (await hashCanvas()) === hC);

  // (5) clicks in the new rows (room 17)
  await ev(() => window.__evo.s5Go(2)); await idle(); await idle(); await setCheck('#t-s5Union', false);
  for (const row of ['c', 'fondo', 'piso']) { await setConv(row); const r = await clickTile(row); ok(`${row}: a click on ${r.n} visible floor tiles of room 17 puts the hero on each (${r.good} of ${r.n}; ${r.tiles} candidates)`, r.n === 3 && r.good === 3 && r.tiles > 20, r); }

  await setCheck('#t-s5Union', true); await setConv('c'); await ev(() => window.__evo.s5Go(0)); await idle(); await idle(); const hC0 = await hashCanvas(); // the clicks moved the hero: the picture of the row c is taken again with the hero sent back to the first room
  // (6) the union off and the depth pass in the new rows
  for (const row of ['fondo', 'piso']) { await setConv(row); await setCheck('#t-s5Union', false); const sc = await scene(), h = await hashCanvas(); ok(`${row} with the union off: one room scene, drawn`, sc.conv === row && h !== H[row], { sc, h, H: H[row] });
    await setCheck('#t-s5Depth', true); const t = await waitFor(() => { const s = window.__evo.st.s5Stats; return s && s.depth && s.pose.join() === '0,0'; }); ok(`${row}: the depth pass builds its frame (${t} ms)`, t > 0, t); await setCheck('#t-s5Depth', false); await setCheck('#t-s5Union', true); }
  await setConv('c'); const hEnd = await hashCanvas(); ok('back to "Stage 5 today" after everything: the picture of the row c with the same hero (same pixels), the effect controls enabled again', hEnd === hC0 && (await state(EFFECTS)).every((x) => !x.disabled), { hC0, hEnd });
  ok('no page error', errs.length === 0, errs);
  await a.browser.close(); console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})();
