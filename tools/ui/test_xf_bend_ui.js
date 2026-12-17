/* STAGE 3 · T · THE WORLD BEND in the page (go stage3_T_bend; `st.stage.bend / bendC / bendD0`, src/ui.js, src/xf.js; the Node part is tools/test_xf_bend.js).
   (j) controls: in dac_stage (a DAC3 example that is not the maqueta) and in both maqueta examples the checkbox "World bend" and its two sliders exist; OFF by default; the checkbox is DISABLED with "Requires: turn on Coordinate transform (T)" while T is off;
       the sliders are disabled with "Requires: turn on World bend" while the bend is off; ranges c -0.04..0.04 step 0.005 (0.02), d0 0..20 step 0.5 (0); the manifest writes viewer.stage.bend / bendC / bendD0 only when they are not the defaults and the round trip restores them;
       leaving the mode ends the state;
   (a) with the bend ON and c = 0 the canvas is the SAME PIXELS as OFF (the map is not called); the hash tables against origin/main with the bend OFF are `tools/ui/maqueta_muros_hashes.js`, `s3_hashes`, `m2_hashes` (run with EVO_ROOT);
   (b) with the bend ON (c = +-0.04) the canvas CHANGES, the hero stays on the same pixel, and the pick of a floor tile returns the expected tile (round trip of the pick) in Cam 6 and in an orthographic camera (maqueta rooms and dac_stage);
   (c) touching the bend does NOT set the manual flag (the declared per-room table of the maqueta is still read: the info line says "effective"), T OFF greys the bend out ("Requires: ...") and keeps its values, T ON again restores it; the info line names the bend and how far the top edge of the view drops.
     NODE_PATH=$(npm root -g) node tools/ui/test_xf_bend_ui.js */
const crypto = require('crypto');
const { open } = require('./common');
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n, x === undefined ? '' : JSON.stringify(x).slice(0, 600)); } };
const rep = (n, x) => console.log('REPORTED ' + n + (x === undefined ? '' : ' ' + JSON.stringify(x)));
const sha = (b) => crypto.createHash('sha1').update(b).digest('hex').slice(0, 12);

(async () => {
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  let phase = 'start'; const errs = []; page.on('pageerror', (e) => errs.push(`[${phase}] ` + String(e.stack || e).split('\n').slice(0, 3).join(' | ')));
  const cb = (id) => ev((id) => { const c = document.querySelector(id); if (!c) return { exists: false }; const l = c.closest('label') || c; return { exists: true, checked: c.checked, disabled: c.disabled, title: l.title || c.title || '', shown: l.offsetParent !== null && !l.classList.contains('mh'), value: c.value, min: c.min, max: c.max, step: c.step }; }, id);
  const click = async (id, want) => { const cur = await ev((id) => document.querySelector(id).checked, id); if (cur !== want) { await ev((id) => document.querySelector(id).click(), id); await idle(); } await ev(() => window.__evo.redraw()); await idle(); };
  const setRange = async (id, v) => { await ev(({ id, v }) => { const e = document.querySelector(id); e.value = String(v); e.dispatchEvent(new Event('input')); e.dispatchEvent(new Event('change')); }, { id, v }); await idle(); await ev(() => window.__evo.redraw()); await idle(); };
  const enter = async (id) => { await ev(() => window.__evo.setMode('stage')); await idle(); await page.click(`#examples button[data-id="${id}"]`); await idle(); await idle(); };
  const enterMaq = async (id) => { await enter(id); await page.waitForFunction(() => window.__evo.st.maqLM, null, { timeout: 120000 }); await idle(); await ev(() => window.__evo.redraw()); await idle(); };
  const cam = async (id) => { await ev((id) => { const b = document.querySelector(`#presets button[data-id=${id}]`); if (b) b.click(); }, id); await idle(); await ev(() => window.__evo.redraw()); await idle(); };
  const shot = async () => { const u = await ev(() => document.querySelector('#stage canvas').toDataURL('image/png')); return sha(Buffer.from(u.split(',')[1], 'base64')); };
  const infoText = () => ev(() => document.querySelector('#info').textContent);
  const goRoom = async (id) => { await page.selectOption('#maqLamRoom', String(id)); await idle(); await ev(() => window.__evo.redraw()); await idle(); };
  const IDS = ['#t-stageBend', '#stageBendC', '#stageBendD0'];

  // ---------------- (j) controls ----------------
  for (const id of ['dac_stage', 'maqueta_5f_lectura', 'nivel_5f_alturas']) { phase = '(j) ' + id;
    if (id === 'dac_stage') await enter(id); else await enterMaq(id);
    const all = await Promise.all(IDS.map(cb));
    ok(`(j) ${id}: "World bend" and its two sliders are shown, the checkbox is OFF, ranges c -0.04..0.04 step 0.005 (0.02), d0 0..20 step 0.5 (0)`, all.every((c) => c.exists && c.shown) && !all[0].checked && all[1].min === '-0.04' && all[1].max === '0.04' && all[1].step === '0.005' && all[1].value === '0.02' && all[2].min === '0' && all[2].max === '20' && all[2].step === '0.5' && all[2].value === '0', all);
    ok(`(j) ${id}: T OFF -> the checkbox and both sliders are DISABLED with "Requires: ..." (the checkbox names T)`, all[0].disabled && /Requires/.test(all[0].title) && /Coordinate transform/.test(all[0].title) && all[1].disabled && all[2].disabled && /Requires/.test(all[1].title), all);
    await click('#t-stageXf', true);
    const t1 = await Promise.all(IDS.map(cb));
    ok(`(j) ${id}: T ON, bend OFF -> the checkbox is enabled, the sliders still disabled with "Requires: turn on World bend"`, !t1[0].disabled && t1[1].disabled && t1[2].disabled && /turn on World bend/.test(t1[1].title) && /turn on World bend/.test(t1[2].title), t1);
    await click('#t-stageBend', true);
    const t2 = await Promise.all(IDS.map(cb));
    ok(`(j) ${id}: bend ON -> both sliders enabled`, t2[0].checked && !t2[1].disabled && !t2[2].disabled, t2);
    // manifest: written only when not the defaults
    const v0 = await ev(() => window.__evo.viewerBlock()); ok(`(j) ${id}: manifest: viewer.stage.bend written when ON, no bendC / bendD0 at the defaults`, v0.stage && v0.stage.bend === true && v0.stage.bendC === undefined && v0.stage.bendD0 === undefined, v0.stage);
    await setRange('#stageBendC', -0.03); await setRange('#stageBendD0', 4.5); const v1 = await ev(() => window.__evo.viewerBlock());
    ok(`(j) ${id}: manifest: bendC -0.03 and bendD0 4.5 are written once they are not the defaults`, v1.stage.bend === true && v1.stage.bendC === -0.03 && v1.stage.bendD0 === 4.5, v1.stage);
    await click('#t-stageBend', false); const v2 = await ev(() => window.__evo.viewerBlock()); const keep = await ev(() => ({ c: window.__evo.st.stage.bendC, d: window.__evo.st.stage.bendD0 }));
    ok(`(j) ${id}: manifest: OFF writes nothing about the bend (bendC / bendD0 are kept in the state: ${JSON.stringify(keep)})`, v2.stage && v2.stage.bend === undefined && keep.c === -0.03 && keep.d === 4.5 && v2.stage.bendC === -0.03, v2.stage);
    await ev((b) => window.__evo.applyViewerBlock(b), v1); await idle(); const r1 = await ev(() => { const s = window.__evo.st.stage; return { b: s.bend, c: s.bendC, d: s.bendD0, chk: document.querySelector('#t-stageBend').checked, sl: document.querySelector('#stageBendC').value }; });
    ok(`(j) ${id}: manifest round trip restores bend ON, c -0.03, d0 4.5 (checkbox and slider follow)`, r1.b === 'on' && r1.c === -0.03 && r1.d === 4.5 && r1.chk && r1.sl === '-0.03', r1);
    { const nb = JSON.parse(JSON.stringify(v1)); delete nb.stage.bend; delete nb.stage.bendC; delete nb.stage.bendD0; await ev((b) => window.__evo.applyViewerBlock(b), nb); await idle(); }   // the same block (camera included: the maqueta painter is perspective only) without the bend keys
     const r2 = await ev(() => { const s = window.__evo.st.stage; return { b: s.bend, c: s.bendC, d: s.bendD0 }; });
    ok(`(j) ${id}: a block without the bend loads with the defaults (OFF, 0.02, 0)`, r2.b === 'off' && r2.c === 0.02 && r2.d === 0, r2);
    await click('#t-stageBend', true); await setRange('#stageBendC', 0.04); await ev(() => window.__evo.setMode('terrain')); await idle();
    const e1 = await ev(() => { const s = window.__evo.st.stage; return { b: s.bend, c: s.bendC, d: s.bendD0, chk: document.querySelector('#t-stageBend') && document.querySelector('#t-stageBend').checked }; });
    ok(`(j) ${id}: leaving mode 3 ends the state (OFF, 0.02, 0)`, e1.b === 'off' && e1.c === 0.02 && e1.d === 0 && !e1.chk, e1);
  }
  ok('(j) the bend is part of Stage only: not shown in mode 1', !(await cb('#t-stageBend')).shown);

  // ---------------- (a) c = 0 = OFF, (b) hero, pick, (c) the table ----------------
  const heroPx = (use) => ev(() => { const e = window.__evo, E = window.EVO, S = e.S(), cv = document.querySelector('#stage canvas'), v = e.view(), k = E.makeCam(S, e.P, v, cv.clientWidth, cv.clientHeight), ref = v.xf ? v.xf.ref : null; return ref ? { p: k.p(ref[0], ref[1], ref[2]), bend: !!(v.xf && v.xf.bend) } : null; });
  // the maqueta: Y10 and X3 in Cam 6
  await enterMaq('maqueta_5f_lectura');
  const rooms = await ev(() => window.__evo.st.maqLM.model.rooms.map((r) => ({ id: r.id, name: r.name }))), byName = Object.fromEntries(rooms.map((r) => [r.name, r]));
  await click('#t-stageXf', true);
  for (const nm of ['Y10', 'X3', 'h24']) { phase = '(a)(b) ' + nm;
    await goRoom(byName[nm].id); await click('#t-stageBend', false); const off = await shot(), hOff = await heroPx(), iOff = await infoText();
    await click('#t-stageBend', true); await setRange('#stageBendC', 0); await setRange('#stageBendD0', 0); const c0 = await shot(), hc0 = await heroPx();
    ok(`(a) ${nm}: the bend ON with c = 0 = the same pixels as OFF (and the view carries no bend)`, off === c0 && hc0 && !hc0.bend, [off, c0, hc0]);
    const res = {};
    for (const c of [0.04, -0.04]) { await setRange('#stageBendC', c); const s = await shot(), h = await heroPx(), inf = await infoText(); res[c] = { changed: s !== off, hero: h && hOff && Math.hypot(h.p[0] - hOff.p[0], h.p[1] - hOff.p[1]), bend: h && h.bend, table: /T \(effective\)/.test(inf), bendText: (/ · bend c [^·]*/.exec(inf) || [''])[0].trim() }; }
    ok(`(b) ${nm}: c = +0.04 and -0.04 change the canvas and the hero stays on the same pixel (worst ${Math.max(res[0.04].hero, res[-0.04].hero).toExponential(1)} px)`, res[0.04].changed && res[-0.04].changed && res[0.04].hero <= 1e-9 && res[-0.04].hero <= 1e-9 && res[0.04].bend && res[-0.04].bend, res);
    ok(`(c) ${nm}: touching the bend does NOT bypass the declared per-room table (the info still says "T (effective)") and it names the bend`, res[0.04].table && res[-0.04].table && /bend c 0\.04, d0 0 H \(the top edge of the view is [\d.]+ H from the hero and drops [\d.]+ H\)/.test(res[0.04].bendText) && /rises/.test(res[-0.04].bendText), res);
    rep(`${nm}: ${res[0.04].bendText} | ${res[-0.04].bendText}`);
    await setRange('#stageBendC', 0.02); await click('#t-stageBend', false); }
  { const m = await ev(() => window.__evo.st.stage.xfManual); ok('(c) the manual flag was never set by the bend sliders (xfManual falsy)', !m, m); }
  // T OFF greys the bend out and keeps the values; T ON restores
  { await click('#t-stageBend', true); await setRange('#stageBendC', -0.03); await click('#t-stageXf', false); const g = await Promise.all(IDS.map(cb)), keep = await ev(() => ({ b: window.__evo.st.stage.bend, c: window.__evo.st.stage.bendC })), hasB = await ev(() => { const v = window.__evo.view(); return !!(v.xf && v.xf.bend); });
    ok('(c) T OFF: the bend checkbox and sliders are disabled with "Requires: ...", the values are kept (ON, -0.03) and the view has no bend', g.every((x) => x.disabled && /Requires/.test(x.title)) && keep.b === 'on' && keep.c === -0.03 && !hasB, [g, keep, hasB]);
    await click('#t-stageXf', true); const g2 = await Promise.all(IDS.map(cb)), hasB2 = await ev(() => { const v = window.__evo.view(); return !!(v.xf && v.xf.bend && v.xf.bend.c === -0.03); });
    ok('(c) T ON again: the bend is back at -0.03 and its controls are enabled', g2.every((x) => !x.disabled) && g2[0].checked && hasB2, [g2, hasB2]);
    await click('#t-stageBend', false); await click('#t-stageXf', false); }
  // the pick: tiles of the floor of the hero's room, Cam 6 and an orthographic camera, maqueta and dac_stage
  // the PICK round trip (E.pickTile, the id render of the same renderer): the tile a click returns, projected again by the composed camera (the centre of its cap at its own level), lands within 1.5 tile-widths of the click; the hero's own floor tile returns itself;
  // unp(p(X)) = X is checked on the floor tiles around the hero apart: the ones whose pixel has TWO roots (the bent ground folds over itself) are counted, not hidden
  const pickRT = () => ev(() => { const e = window.__evo, E = window.EVO, S = e.S(), cv = document.querySelector('#stage canvas'), w = cv.clientWidth, h = cv.clientHeight, v = e.view(), k = E.makeCam(S, e.P, v, w, h), hw = e.st.hero, out = { grid: 0, cap: 0, near: 0, worst: 0, heroOk: null, n: 0, amb: 0, uWorst: 0, proj: !!v.proj, far: [] };
    for (let gy = 1; gy < 12; gy++) for (let gx = 1; gx < 20; gx++) { const px = gx * w / 20, py = gy * h / 12, hit = E.pickTile(S, e.P, 'box', v, w, h, px, py); out.grid++; if (!hit || hit.kind !== 'cap' || hit.tile < 0) continue; out.cap++; const i = hit.tile, tx = i % S.W, ty = (i / S.W) | 0, q = k.p(tx + 0.5, ty + 0.5, S.levelH[S.fine[i]]), er = Math.hypot(q[0] - px, q[1] - py) / k.sc; out.worst = Math.max(out.worst, er); if (er <= 1.5) out.near++; else out.far.push([tx, ty, +er.toFixed(2)]); }
    if (hw) { const tx = Math.floor(hw.x - S.ox), ty = Math.floor(hw.y - S.oy), i0 = ty * S.W + tx, q = k.p(tx + 0.5, ty + 0.5, S.levelH[S.fine[i0]]); if (q[0] > 0 && q[0] < w && q[1] > 0 && q[1] < h) { const hit = E.pickTile(S, e.P, 'box', v, w, h, q[0], q[1]); out.heroOk = !!(hit && hit.tile === i0); }
      for (let dy = -6; dy <= 6; dy += 2) for (let dx = -6; dx <= 6; dx += 2) { const x = tx + dx, y = ty + dy; if (x < 0 || y < 0 || x >= S.W || y >= S.H) continue; const i = y * S.W + x; if (S.void && S.void[i]) continue; const hh = S.levelH[S.fine[i]], q2 = k.p(x + 0.5, y + 0.5, hh); if (!(q2[0] > 4 && q2[0] < w - 4 && q2[1] > 4 && q2[1] < h - 4)) continue; out.n++; const r = k.unpAll(q2[0], q2[1], hh); if (r.all.length > 1) out.amb++; else out.uWorst = Math.max(out.uWorst, Math.hypot(r.pt[0] - x - 0.5, r.pt[1] - y - 0.5)); } }
    return out; });
  await enter('dac_stage');
  const PCAMS = [['stage', 'Cam 6'], ['low', 'Cam 4 (orthographic)'], ['classic', 'Cam 7 (oblique projection)']];   // the cameras that keep the hero on the canvas in dac_stage (Cam 3 and 5 show the near side only: nothing moves there)
  for (const [cm, nm] of PCAMS) { phase = 'pick ' + nm; await cam(cm); await click('#t-stageXf', true); await click('#t-stageBend', true);
    for (const c of [0.04, -0.04]) { await setRange('#stageBendC', c); await setRange('#stageBendD0', 0); await click('#t-stageBend', false); const off = await shot(), hOff = await heroPx(), pkOff = await pickRT(); await click('#t-stageBend', true); const on = await shot(), pk = await pickRT(), hp = await heroPx(), hd = hp && hOff ? Math.hypot(hp.p[0] - hOff.p[0], hp.p[1] - hOff.p[1]) : NaN;
      ok(`(b) dac_stage ${nm} c = ${c}: the canvas changes and the view carries the bend; the pick round trip: ${pk.near} of ${pk.cap} cap hits (of ${pk.grid} clicks) project back within 1.5 tile-widths of the click (worst ${pk.worst.toFixed(2)}; the same camera with the bend OFF: ${pkOff.near} of ${pkOff.cap}), the hero tile returns itself: ${pk.heroOk === null ? 'n/a (off the canvas in this camera)' : pk.heroOk} (bend OFF: ${pkOff.heroOk}; a low camera can hide it behind the terrain in front, with or without the bend); the hero stays on the same pixel (${hd.toExponential(1)} px); unp(p(tile)) = tile on ${pk.n - pk.amb} one-root floor tiles (worst ${pk.uWorst.toExponential(1)}), ${pk.amb} of ${pk.n} have two roots`, off !== on && hp && hp.bend && pk.cap >= 30 && pk.near / pk.cap >= 0.9 && pk.near / pk.cap >= pkOff.near / pkOff.cap - 0.03 && pk.heroOk === pkOff.heroOk && hd <= 1e-9 && pk.uWorst <= 1e-6, [off, on, pk, hp]);
      rep(`dac_stage ${nm} c = ${c}: pick ${pk.near} of ${pk.cap}; far ones ${JSON.stringify(pk.far.slice(0, 6))}`); }
    await setRange('#stageBendC', 0.02); await click('#t-stageBend', false); await click('#t-stageXf', false); }
  ok('no page errors', errs.length === 0, errs);
  console.log(`\n${pass} checks passed, ${fail} failed`); await a.browser.close(); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
