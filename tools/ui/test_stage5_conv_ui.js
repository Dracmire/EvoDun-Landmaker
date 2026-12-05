/* STAGE 5 (mode 7), V14 X3: the "Viewer" selector of the page (src/ui.js, src/controls.js, src/fields.js, tools/ui/common.js, docs/pack-format.md; Stage 5 ONLY). Two viewers on the same terrain, `fondo` (default) and `piso`; the row `c` (Stage 5 of V1-V13) is a TEST control, reachable only under window.EVO_NO_CONV.
   PAGE session (open({ conv: true }): what a user sees)
   (1) the selector has exactly two options, `fondo` selected; the manifest has no `conv`; V15 X4: the twelve effect controls (talud + 3, plates + 3, rails + width, treads + count) are ENABLED and ON, the two V7.2 ones (talud on floor steps + its strength) are DISABLED with "Requires: replaced by Plates in Cavalier 71", the others stay enabled; each of the twelve changes the canvas of both viewers;
   (2) `piso`: another picture, the scene carries the row with the effects on (only taludSub off), the manifest writes { conv: "piso" } alone; the round trip gives the same control and pixels; a block without conv applies `fondo`; entering the mode again resets it;
   (3) a click on visible floor tiles of room 17 puts the hero on them in both viewers, the union off and the depth pass work in both;
   (4) the row `c` cannot be selected from the page.
   TEST session (default open(): the harness flag EVO_NO_CONV is on)
   (5) mode 7 opens in the row `c` (a third option "test control"), the fourteen controls are enabled, the scene has no effectsOff, the picture is the one before X3; selecting a viewer and going back gives the same pixels; the clicks work in `c` too;
   (6) no page error.
     NODE_PATH=$(npm root -g) node tools/ui/test_stage5_conv_ui.js */
const { open } = require('./common');
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 700)); } };
(async () => {
  const errs = [];
  const run = async (isPage) => {
    const a = await open({ w: 1500, h: 900, modes: true, union: true, flow: true, pillars: true, plates: true, roomTint: true, ...(isPage ? { conv: true } : {}) }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle(); page.on('pageerror', (e) => errs.push(e.message));
    const T = isPage ? 'PAGE' : 'TEST';
    const hashCanvas = () => ev(() => { const cv = document.querySelector('#stage figure:not([hidden]) canvas'), d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let h = 2166136261 >>> 0; for (let i = 0; i < d.length; i += 4) { h ^= d[i] | (d[i + 1] << 8) | (d[i + 2] << 16); h = Math.imul(h, 16777619) >>> 0; } return h.toString(16); });
    const waitFor = async (fn, arg, ms = 60000) => { const t0 = Date.now(); for (;;) { if (await ev(fn, arg)) return Date.now() - t0; if (Date.now() - t0 > ms) return -1; await page.waitForTimeout(30); } };
    const setConv = async (v) => { await ev((v) => { const i = document.querySelector('#s5Conv'); i.value = v; i.dispatchEvent(new Event('change', { bubbles: true })); }, v); await idle(); await idle(); await idle(); };
    const setCheck = async (id, on) => { await ev(([id, on]) => { const i = document.querySelector(id); i.checked = on; i.dispatchEvent(new Event('change', { bubbles: true })); }, [id, on]); await idle(); await idle(); };
    const vb = () => ev(() => JSON.parse(JSON.stringify(window.__evo.viewerBlock())));
    const EFFECTS = ['#t-s5Talud', '#t-s5TaludOverlap', '#s-s5TaludWall', '#t-s5TaludSub', '#s-s5TaludPillar', '#t-s5Plates', '#s-s5PlateRim', '#s-s5PlateTone', '#s-s5PlateShadow', '#t-s5Rails', '#t-s5Treads', '#s-s5TaludSubK', '#s-s5RailW', '#s-s5TreadsN'];
    const V72 = ['#t-s5TaludSub', '#s-s5TaludSubK'], EFF12 = EFFECTS.filter((x) => !V72.includes(x));
    const KEEP = ['#t-s5Union', '#t-s5Flow', '#t-s5Guide', '#t-s5RoomTint', '#t-s5Relief', '#t-s5PillarRule', '#t-s5StairFit', '#t-s5Direct', '#t-s5Depth'];
    const state = (ids) => ev((ids) => ids.map((id) => { const e = document.querySelector(id); return e ? { id, disabled: !!e.disabled || !!e.closest('label,div,.row')?.classList.contains('dis'), title: (e.title || (e.closest('label') || {}).title || ''), value: e.type === 'checkbox' ? e.checked : e.value } : { id, missing: true }; }), ids);
    const scene = () => ev(() => { const s = window.__evo.s5Scene(); return s && !s.error ? { conv: s.conv || 'c', off: s.effectsOff || null, talud: !!s.talud, plates: !!s.plates, rails: !!s.rails, treads: !!s.treads, Wp: s.paint.Wp } : { error: s && s.error }; });
    const clickTile = async (row) => { const sp = await ev(() => { const e = window.__evo, sc = e.scene25Get(17), g = e.s5Geo(), PNT = window.EVO.s5.paint, { tid, face, area, Wp, Hp } = sc.paint, cnt = new Int32Array(sc.Wc * sc.Hc); for (let p = 0; p < Wp * Hp; p++) if (face[p] === 1) cnt[tid[p]]++;
        const S = e.S(), hc = sc.toC(Math.floor(e.st.hero.x) - S.ox, Math.floor(e.st.hero.y) - S.oy), tiles = []; for (let i = 0; i < sc.walk.length; i++) if (sc.walk[i] && area[i] > 0 && cnt[i] / area[i] >= 0.9 && !(i % sc.Wc === hc[0] && ((i / sc.Wc) | 0) === hc[1])) tiles.push(i);
        const pick = [tiles[0], tiles[Math.floor(tiles.length / 2)], tiles[tiles.length - 1]].map((i) => { const cx = i % sc.Wc, cy = (i / sc.Wc) | 0, b = PNT.tilePx(sc, cx, cy), m = sc.toMap(cx, cy); return { cell: [cx, cy], screen: [g.x + (b[0] - g.org[0]) * g.s, g.y + (b[1] - g.org[1]) * g.s], map: m }; }); return { pick, n: tiles.length, ox: S.ox, oy: S.oy }; });
      let good = 0; for (const p of sp.pick) { const bb = await page.locator('#stage figure:not([hidden]) canvas').boundingBox(); await page.mouse.click(bb.x + p.screen[0], bb.y + p.screen[1]); await idle(); await idle(); const h = await ev(() => ({ x: window.__evo.st.hero.x, y: window.__evo.st.hero.y })); if (Math.floor(h.x) === sp.ox + p.map[0] && Math.floor(h.y) === sp.oy + p.map[1]) good++; }
      return { good, n: sp.pick.length, tiles: sp.n }; };


    await ev(() => window.__evo.setMode('stage5')); await idle(); await idle(); await idle(); await idle();
    const sel0 = await ev(() => { const s = document.querySelector('#s5Conv'); return { v: s.value, disabled: s.disabled, opts: [...s.options].map((o) => o.value + '|' + o.textContent) }; });
    const sEff0 = await state(EFFECTS), hDef = await hashCanvas(), sc0 = await scene(); let b = await vb(); const vals0 = JSON.stringify(sEff0.map((x) => x.value));
    if (isPage) {
      ok(`${T}: the selector has two options, fondo selected, enabled`, sel0.v === 'fondo' && !sel0.disabled && sel0.opts.length === 2 && /back plane/.test(sel0.opts[0]) && /floor plane/.test(sel0.opts[1]) && !sel0.opts.some((o) => /^c\|/.test(o)), sel0);
      ok(`${T}: the default manifest has no stage5.conv`, !(b.stage5 && 'conv' in b.stage5), b.stage5);
      ok(`${T}: the scene of the default is the viewer fondo with the effects on (only taludSub off)`, sc0.conv === 'fondo' && Array.isArray(sc0.off) && sc0.off.join() === 'taludSub' && sc0.talud && sc0.plates && sc0.rails && sc0.treads, sc0);
      const e12 = sEff0.filter((x) => EFF12.includes(x.id)), v72 = sEff0.filter((x) => V72.includes(x.id));
      ok(`${T}: the twelve effect controls are ENABLED at the default, keep their values (on) and say nothing of "Requires"`, e12.length === 12 && e12.every((x) => !x.missing && !x.disabled && !/Requires/.test(x.title)) && e12.every((x) => x.value === true || typeof x.value === 'string'), e12.filter((x) => x.disabled || /Requires/.test(x.title)));
      ok(`${T}: the two V7.2 controls (talud on floor steps + strength) are DISABLED with "Requires: replaced by Plates in Cavalier 71"`, v72.length === 2 && v72.every((x) => !x.missing && x.disabled && /Requires: replaced by Plates in Cavalier 71/.test(x.title)), v72);
      const keep = await state(KEEP); ok(`${T}: the other controls stay enabled (union, flow, guide, room tint, relief, pillar rule, stair fit, direct height, depth pass)`, keep.every((x) => !x.missing && !x.disabled), keep.filter((x) => x.missing || x.disabled));
      await setConv('piso'); const hP = await hashCanvas(), scP = await scene(); b = await vb(); const chips = await ev(() => document.querySelectorAll('#s5chain button').length);
      ok(`${T}: piso is another picture, its scene carries the row with the effects on (only taludSub off), the strip keeps its ${chips} rooms`, hP !== hDef && scP.conv === 'piso' && scP.off && scP.off.join() === 'taludSub' && scP.talud && scP.plates && scP.rails && scP.treads && chips === 5, { hDef, hP, scP });
      ok(`${T}: the manifest of piso is { conv: "piso" } alone`, JSON.stringify(b.stage5) === '{"conv":"piso"}', b.stage5);
      const vbP = b; await setConv('fondo'); await ev((v) => { window.__evo.applyViewerBlock(v); window.__evo.redraw(); }, vbP); await idle(); await idle(); await idle();
      ok(`${T}: applying the block with conv "piso" sets the selector and gives the same pixels`, (await ev(() => document.querySelector('#s5Conv').value)) === 'piso' && (await hashCanvas()) === hP);
      const vbNo = JSON.parse(JSON.stringify(vbP)); delete vbNo.stage5.conv; await ev((v) => { window.__evo.applyViewerBlock(v); window.__evo.redraw(); }, vbNo); await idle(); await idle(); await idle();
      ok(`${T}: a block without conv applies fondo (a pack saved before X3)`, (await ev(() => document.querySelector('#s5Conv').value)) === 'fondo' && (await hashCanvas()) === hDef);
      await setConv('piso'); await ev(() => window.__evo.setMode('terrain')); await idle(); await idle(); await ev(() => window.__evo.setMode('stage5')); await idle(); await idle(); await idle();
      ok(`${T}: entering the mode again resets the viewer to fondo`, (await ev(() => document.querySelector('#s5Conv').value)) === 'fondo' && (await hashCanvas()) === hDef);
      // the page has no way to ask for c: a tampered option (added by hand to the select) reaches the handler and is refused, the viewer and the picture stay
      const hb = await hashCanvas(), no = await ev(() => { const s = document.querySelector('#s5Conv'), before = window.__evo.st.s5x.conv; const o = document.createElement('option'); o.value = 'c'; o.textContent = 'tampered'; s.appendChild(o); s.value = 'c'; const set = s.value; s.dispatchEvent(new Event('change', { bubbles: true })); const r = { before, set, after: window.__evo.st.s5x.conv, sel: s.value }; o.remove(); return r; }); await idle(); await idle();
      ok(`${T}: a tampered option "c" reaches the change handler (select held "c") and is refused: viewer and selector stay on ${no.before}, same pixels`, no.set === 'c' && no.after === no.before && no.sel === no.before && (await hashCanvas()) === hb, no); await setConv('fondo');
    } else {
      ok(`${T}: mode 7 opens in the row c, with a third option "test control"`, sel0.v === 'c' && sel0.opts.length === 3 && /test control/.test(sel0.opts[0]), sel0);
      ok(`${T}: the fourteen effect controls are enabled and the scene has no effectsOff (the picture of before X3)`, sEff0.every((x) => !x.missing && !x.disabled) && sc0.conv === 'c' && sc0.off === null && sc0.talud && sc0.plates, { sc0, dis: sEff0.filter((x) => x.disabled) });
      ok(`${T}: the manifest of the row c has no stage5.conv`, !(b.stage5 && 'conv' in b.stage5), b.stage5);
      await setConv('fondo'); const hF = await hashCanvas(); b = await vb(); ok(`${T}: fondo from the test row is another picture and writes { conv: "fondo" } (the default of the flag is c)`, hF !== hDef && JSON.stringify(b.stage5) === '{"conv":"fondo"}', { b: b.stage5 });
      await setConv('c'); ok(`${T}: back to the row c: the same pixels`, (await hashCanvas()) === hDef);
    }
    // clicks (room 17) in every viewer of the session
    await ev(() => window.__evo.s5Go(2)); await idle(); await idle(); await setCheck('#t-s5Union', false);
    for (const row of isPage ? ['fondo', 'piso'] : ['c', 'fondo', 'piso']) { await setConv(row); const r = await clickTile(row); ok(`${T} ${row}: a click on ${r.n} visible floor tiles of room 17 puts the hero on each (${r.good} of ${r.n}; ${r.tiles} candidates)`, r.n === 3 && r.good === 3 && r.tiles > 20, r); }
    if (isPage) for (const row of ['fondo', 'piso']) { await setConv(row); await setCheck('#t-s5Union', false); const h0 = await hashCanvas();
      // G8: each of the twelve effect controls changes the canvas of room 17 (checkboxes: off; sliders: another value) and the default value gives the same pixels back
      const setVal = async (id, v) => { await ev(([id, v]) => { const i = document.querySelector(id); i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }, [id, v]); await idle(); await idle(); await idle(); };
      const SL = { '#s-s5TaludWall': 0, '#s-s5TaludPillar': 1, '#s-s5PlateRim': 0, '#s-s5PlateTone': 0, '#s-s5PlateShadow': 0, '#s-s5TreadsN': 5, '#s-s5RailW': 5 };
      for (const id of EFF12) { const isC = id.startsWith('#t-'), v0 = isC ? true : await ev((id) => document.querySelector(id).value, id); if (isC) await setCheck(id, false); else await setVal(id, SL[id]); const h1 = await hashCanvas(); if (isC) await setCheck(id, true); else await setVal(id, v0); const h2 = await hashCanvas();
        ok(`${T} ${row}: ${id} changes the canvas of room 17 and its default gives the same pixels back`, h1 !== h0 && h2 === h0, { h0, h1, h2 }); }
      await setCheck('#t-s5Union', true); await setCheck('#t-s5Union', false);
      const h = await hashCanvas(); await setCheck('#t-s5Depth', true); const t = await waitFor(() => { const s = window.__evo.st.s5Stats; return s && s.depth && s.pose.join() === '0,0'; }); ok(`${T} ${row}: the depth pass builds its frame (${t} ms)`, t > 0, t); await setCheck('#t-s5Depth', false); ok(`${T} ${row}: and switching it off gives the flat picture back`, (await hashCanvas()) === h); }
    await setCheck('#t-s5Union', true);
    await a.browser.close();
  };
  await run(true); await run(false);
  ok('no page error', errs.length === 0, errs);
  console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})();
