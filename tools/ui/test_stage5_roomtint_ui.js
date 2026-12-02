/* STAGE 5 (mode 7), V12 "ROOM TINT" in the viewer (src/ui.js, src/controls.js, src/fields.js; README 1.13): the Display switch "Room tint" (`s5RoomTint`, ON by default, [U] 2026-12-02: "activa de una vez
   esta opcion ... asi puedo verlo") and the slider "Room tint strength" (`s5RoomTintK`, 0-1, default 0.4) of Cam 9. Checked here:
   (1) the defaults: the switch on, the slider 0.4 and enabled, the scene of the window carries `roomTint` / `roomC` / `roomTintK` 0.4; mode 7 at its defaults writes no stage5 key;
   (2) the switch off: the scene has no tint, another canvas, the slider disabled with its value kept; on again: the very canvas of before (the scene comes back from the cache);
   (3) the slider: 0 = the canvas of the switch off (same pixels, other scene), a stronger tint = another canvas, the colour distance between rooms grows with the strength;
   (4) the pixels: only the floor tops change (walls, pillars, stairs, background keep their RGB), the luminance of the floor stays within 3 %;
   (5) the manifest: the defaults write no key, off writes `roomTint: false`, a strength writes `roomTintK`, the block applied sets the controls and the very picture it was saved with, a block with no
       stage5 applies the defaults (a pack saved before V12 opens WITH the tint);
   (6) entering mode 7 again resets the switch and the slider; no other mode writes the keys, and the control is not offered outside mode 7;
   (7) the control greys with its requirement (the slider disabled while the switch is off);
   (8) no page error.
     NODE_PATH=$(npm root -g) node tools/ui/test_stage5_roomtint_ui.js */
const { open } = require('./common');
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 700)); } };
(async () => {
  const a = await open({ w: 1500, h: 900, modes: true, union: true, flow: true, pillars: true, roomTint: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  const hashCanvas = () => ev(() => { const cv = document.querySelector('#stage figure:not([hidden]) canvas'), d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let h = 2166136261 >>> 0; for (let i = 0; i < d.length; i += 4) { h ^= d[i] | (d[i + 1] << 8) | (d[i + 2] << 16); h = Math.imul(h, 16777619) >>> 0; } return h; });
  const setCheck = async (id, on) => { await ev(([id, on]) => { const i = document.querySelector(id); i.checked = on; i.dispatchEvent(new Event('change', { bubbles: true })); }, [id, on]); await idle(); await idle(); };
  const setK = async (v) => { await ev((v) => { const i = document.querySelector('#s-s5RoomTintK'); i.value = String(v); i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }, v); await idle(); await idle(); };
  const vb = () => ev(() => JSON.parse(JSON.stringify(window.__evo.viewerBlock())));
  const ctl = () => ev(() => { const cb = document.querySelector('#t-s5RoomTint'), sl = document.querySelector('#s-s5RoomTintK'), ou = document.querySelector('#o-s5RoomTintK'); return { present: !!cb && !!sl, on: cb && cb.checked, k: sl && +sl.value, out: ou && ou.textContent, kDisabled: sl && sl.disabled, cbDisabled: cb && cb.disabled, st: { on: window.__evo.st.s5c.on, k: window.__evo.st.s5c.k } }; });
  // the scene the page draws for the window (the union): its tint keys and, from the flat painter, the RGB of the floor tops against the rest, the mean luma of the floor and the colour spread between rooms
  const scene = () => ev(() => {
    const rooms = window.__evo.st.stageRooms.slice(), sc = window.__evo.scene25Get(rooms); if (!sc || sc.error) return { error: sc && sc.error };
    const fl = window.EVO.s5.paint.flat(sc), n = fl.cls.length, rgb = fl.rgb;
    let h = 2166136261 >>> 0, hRest = 2166136261 >>> 0, lumaSum = 0, lumaN = 0, tops = 0;
    const byRoom = new Map(); // room id -> [r, g, b, n] of the floor tops
    for (let p = 0; p < n; p++) {
      if (!fl.face[p]) continue;
      const c = fl.cls[p], isTop = (c === 1 || c === 2) && fl.face[p] === 1;
      h ^= rgb[p * 3] | (rgb[p * 3 + 1] << 8) | (rgb[p * 3 + 2] << 16); h = Math.imul(h, 16777619) >>> 0;
      if (!isTop) { hRest ^= rgb[p * 3] | (rgb[p * 3 + 1] << 8) | (rgb[p * 3 + 2] << 16) | (c << 24); hRest = Math.imul(hRest, 16777619) >>> 0; continue; }
      tops++; lumaSum += 0.299 * rgb[p * 3] + 0.587 * rgb[p * 3 + 1] + 0.114 * rgb[p * 3 + 2]; lumaN++;
    }
    // a room is read per cell: the id buffer holds the cell index of the cropped scene; the untinted scene has the same cells (checked by the node test), so it borrows the room map of the first tinted one
    if (sc.roomC) window.__rcRef = sc.roomC; const rc = sc.roomC || window.__rcRef;
    if (rc) for (let p = 0; p < n; p++) {
      if (!fl.face[p]) continue; const c = fl.cls[p]; if (!((c === 1 || c === 2) && fl.face[p] === 1)) continue;
      const t = fl.tid[p]; if (t < 0 || t >= rc.length) continue; const id = rc[t]; if (!(id > 0)) continue;
      let m = byRoom.get(id); if (!m) { m = [0, 0, 0, 0]; byRoom.set(id, m); } m[0] += rgb[p * 3]; m[1] += rgb[p * 3 + 1]; m[2] += rgb[p * 3 + 2]; m[3]++;
    }
    const means = [...byRoom.values()].map((m) => [m[0] / m[3], m[1] / m[3], m[2] / m[3]]);
    let spread = 0, pairs = 0; for (let i = 0; i < means.length; i++) for (let j = i + 1; j < means.length; j++) { spread += Math.hypot(means[i][0] - means[j][0], means[i][1] - means[j][1], means[i][2] - means[j][2]); pairs++; }
    return { tint: sc.roomTint === true, k: sc.roomTintK === undefined ? null : sc.roomTintK, roomCLen: sc.roomC ? sc.roomC.length : 0, cells: sc.Wc * sc.Hc, rooms: rooms.length, hAll: h, hRest, luma: lumaN ? lumaSum / lumaN : 0, tops, nRooms: byRoom.size, spread: pairs ? spread / pairs : 0 };
  });

  await ev(() => window.__evo.setMode('stage5')); await idle(); await idle(); await idle();
  // (1) the defaults
  let c = await ctl(), s = await scene(), b = await vb();
  ok('the defaults: the switch is on and the slider reads 0.4 and is enabled', c.present && c.on === true && c.k === 0.4 && c.out === '0.4' && c.kDisabled === false && c.st.on === true && c.st.k === 0.4, c);
  ok('the scene of the union carries the tint: `roomTint`, `roomC` over the cropped cells and the strength 0.4', !s.error && s.tint === true && s.roomCLen === s.cells && s.roomCLen > 0 && s.k === 0.4, s);
  ok('mode 7 at its defaults still writes no stage5 key (the tint is the default)', !('stage5' in b), b);
  const hOn = await hashCanvas(), sOn = s;
  ok('the five rooms of the window all appear on the floor tops', sOn.nRooms >= 5 && sOn.tops > 0, { nRooms: sOn.nRooms, tops: sOn.tops });

  // (2) off: the untinted scene
  await setCheck('#t-s5RoomTint', false); c = await ctl(); const sOff = await scene(), hOff = await hashCanvas(); b = await vb();
  ok('off: no tint in the scene (no `roomTint`, no `roomC`)', !sOff.error && sOff.tint === false && sOff.roomCLen === 0 && sOff.k === null, sOff);
  ok('off: another picture, and the slider is disabled with its value kept', hOff !== hOn && c.kDisabled === true && c.k === 0.4 && c.on === false, { hOn, hOff, c });
  ok('off writes { roomTint: false } and nothing else', JSON.stringify(b.stage5) === '{"roomTint":false}', b.stage5);
  await setCheck('#t-s5RoomTint', true); const hBack = await hashCanvas();
  ok('on again: the very picture of before (the scene comes back from the cache)', hBack === hOn, { hOn, hBack });

  // (3) the slider
  await setK(0); const s0 = await scene(), h0 = await hashCanvas();
  ok('strength 0: the pixels of the switch off (the scene is another one, the picture is the same)', s0.tint === true && s0.k === 0 && s0.hAll === sOff.hAll && h0 === hOff, { s0: s0.hAll, off: sOff.hAll, h0, hOff });
  const spreads = {}, hs = {}; for (const k of [0, 0.2, 0.4, 0.7, 1]) { await setK(k); const sk = await scene(); spreads[k] = sk.spread; hs[k] = sk.hAll; }
  ok('the colour spread between rooms grows with the strength (0 < 0.2 < 0.4 < 0.7 < 1)', spreads[0] < spreads[0.2] && spreads[0.2] < spreads[0.4] && spreads[0.4] < spreads[0.7] && spreads[0.7] < spreads[1], spreads);
  ok('every strength is another picture', new Set(Object.values(hs)).size === 5, hs);
  await setK(0.7); const h7 = await hashCanvas(); await setK(0.4); const h4 = await hashCanvas();
  ok('the canvas follows the slider (0.7 is not 0.4) and 0.4 is the default picture again', h7 !== h4 && h4 === hOn, { h7, h4, hOn });

  // (4) the pixels: only the floor tops change
  ok('only the floor tops change: walls, pillars, stairs and the rest keep their RGB and class', sOn.hRest === sOff.hRest, { sOn: sOn.hRest, sOff: sOff.hRest });
  ok('the tint keeps the luminance of the floor within 3 %', Math.abs(sOn.luma - sOff.luma) / sOff.luma < 0.03, { on: sOn.luma, off: sOff.luma });
  ok('the rooms are told apart: the mean floor colour between rooms is further apart tinted than untinted', sOn.spread > sOff.spread + 5, { on: sOn.spread, off: sOff.spread });

  // (5) the manifest
  await setK(0.8); b = await vb(); ok('a strength alone writes { roomTintK: 0.8 }', JSON.stringify(b.stage5) === '{"roomTintK":0.8}', b.stage5);
  await setCheck('#t-s5RoomTint', false); b = await vb(); ok('off and a strength write both keys', JSON.stringify(b.stage5) === '{"roomTint":false,"roomTintK":0.8}', b.stage5);
  const hA = await hashCanvas(), vbA = b;
  await setCheck('#t-s5RoomTint', true); await setK(0.4); b = await vb(); ok('back to the defaults: the key is gone again', !('stage5' in b), b);
  await ev((v) => { window.__evo.applyViewerBlock(v); window.__evo.redraw(); }, vbA); await idle(); await idle();
  c = await ctl(); const hB = await hashCanvas();
  ok('applying the block sets the controls (off, strength 0.8 with its output) and the very picture it was saved with', c.on === false && c.st.on === false && c.k === 0.8 && c.out === '0.8' && c.st.k === 0.8 && hB === hA, { c, hA, hB });
  await ev(() => window.__evo.applyViewerBlock({ mode: 'stage5', camera: 's5' })); await idle(); await idle(); c = await ctl();
  ok('a block with no stage5 applies the defaults (tint on, 0.4): a manifest saved before V12 opens with the tint', c.on === true && c.k === 0.4 && c.out === '0.4' && c.st.on === true && c.st.k === 0.4, c);

  // (6) mode entry resets; other modes never offer or write it
  await setCheck('#t-s5RoomTint', false); await setK(0.9);
  await ev(() => window.__evo.setMode('terrain')); await idle(); await idle(); b = await vb();
  const vis = await ev(() => { const cb = document.querySelector('#t-s5RoomTint'), row = cb && (cb.closest('label') || cb.parentElement); return { rowHidden: !row || row.hidden || row.classList.contains('mh') || row.offsetParent === null }; });
  ok('another mode never writes the keys, even with the Stage 5 state not at the default', !('stage5' in b), b);
  ok('the control is not offered outside mode 7', vis.rowHidden === true, vis);
  await ev(() => window.__evo.setMode('stage5')); await idle(); await idle(); await idle(); c = await ctl();
  ok('entering mode 7 again resets the switch and the slider', c.on === true && c.k === 0.4 && c.out === '0.4' && c.st.on === true && c.st.k === 0.4, c);

  // (7) the requirement
  await setCheck('#t-s5RoomTint', false); c = await ctl();
  ok('the slider is disabled while the switch is off and the switch itself stays enabled', c.kDisabled === true && c.cbDisabled === false, c);
  await setCheck('#t-s5RoomTint', true); c = await ctl();
  ok('on: the slider is enabled again', c.kDisabled === false, c);

  // (8)
  ok('no page error', errs.length === 0, errs.slice(0, 2));
  await a.browser.close(); console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
