/* STAGE 5 (mode 7), V13: the layered floor ("Plates" + its three sliders), the stairs fitted to their levels and the direct height in the viewer (src/ui.js, src/controls.js, src/modes.js, src/fields.js; Stage 5 ONLY).
   (1) the defaults of mode 7: plates, fitted stairs and direct height ON, the sliders at 5 / 0.08 / 0.4, the stair length 0.75, the scene carries them, the manifest has no stage5 key;
   (2) every control changes the canvas (plates, rim, tone, shadow, stair fit), EXCEPT direct height at the default terH, which must leave it IDENTICAL; with plates on the lean of the floor steps is off, with plates off it is back;
   (3) the height control of the mode (`tilesPerH` sets terH = 2 x tilesPerH): with direct height the terrace of the scene grows with it (x1.5 at tilesPerH 3), without it the scene does not move;
   (4) the manifest: only non-default values are written, the round trip gives the same controls, state and pixels, a block without them applies the defaults;
   (5) the test-only flag EVO_NO_PLATES (the harness default) starts the page at the V11 look: plates and fitted stairs off, stair length 0.5;
   (6) no page error.
     NODE_PATH=$(npm root -g) node tools/ui/test_stage5_plates_ui.js */
const { open } = require('./common');
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 700)); } };
(async () => {
  const a = await open({ w: 1500, h: 900, modes: true, union: true, flow: true, pillars: true, plates: true, roomTint: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  const hashCanvas = () => ev(() => { const cv = document.querySelector('#stage figure:not([hidden]) canvas'), d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let h = 2166136261 >>> 0; for (let i = 0; i < d.length; i += 4) { h ^= d[i] | (d[i + 1] << 8) | (d[i + 2] << 16); h = Math.imul(h, 16777619) >>> 0; } return h; });
  const setCheck = async (id, on) => { await ev(([id, on]) => { const i = document.querySelector(id); i.checked = on; i.dispatchEvent(new Event('change', { bubbles: true })); }, [id, on]); await idle(); await idle(); };
  const setSlider = async (id, v) => { await ev(([id, v]) => { const i = document.querySelector(id); i.value = String(v); i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }, [id, v]); await idle(); await idle(); };
  const scene = () => ev(() => { const sc = window.__evo.s5Scene(), E = window.EVO; if (!sc || sc.error) return { error: sc && sc.error }; let lo = Infinity, hi = -Infinity; for (let i = 0; i < sc.Wc * sc.Hc; i++) if ((sc.CL[i] === 1 || sc.CL[i] === 2) && Math.abs(sc.hExp[i] - sc.hNative[i]) < 1e-9) { lo = Math.min(lo, sc.HT[i]); hi = Math.max(hi, sc.HT[i]); }
    return { plates: sc.plates ? { RIM: sc.plates.RIM, TONE: sc.plates.TONE, SHADOW_K: sc.plates.SHADOW_K } : null, fits: sc.connectors.filter((e) => e.fit).length, conns: sc.connectors.length, KSC: sc.hyp.KSC, K: E.s5.scene.HYP.K_DIRECT, TJ: E.s5.scene.HYP.TER_JUMP, terH: sc.terH, leanSub: sc.hyp.LEAN_SUB, span: [lo, hi], stairLen: sc.stairLen || 1 }; });
  const ctl = () => ev(() => ({ pl: document.querySelector('#t-s5Plates').checked, sf: document.querySelector('#t-s5StairFit').checked, dh: document.querySelector('#t-s5Direct').checked, rim: +document.querySelector('#s-s5PlateRim').value, tone: +document.querySelector('#s-s5PlateTone').value, sh: +document.querySelector('#s-s5PlateShadow').value, sl: +document.querySelector('#s-s5StairLen').value, dis: ['#s-s5PlateRim', '#s-s5PlateTone', '#s-s5PlateShadow'].map((s) => document.querySelector(s).disabled) }));
  const vb = () => ev(() => JSON.parse(JSON.stringify(window.__evo.viewerBlock())));
  const defaults = async () => { await setCheck('#t-s5Plates', true); await setCheck('#t-s5StairFit', true); await setCheck('#t-s5Direct', true); await setSlider('#s-s5PlateRim', 5); await setSlider('#s-s5PlateTone', 0.08); await setSlider('#s-s5PlateShadow', 0.4); await setSlider('#s-tilesPerH', 2); };

  await ev(() => window.__evo.setMode('stage5')); await idle(); await idle(); await idle(); await idle();
  // (1) defaults
  let c = await ctl(), s = await scene(), b = await vb();
  ok('mode 7 defaults: plates, fitted stairs and direct height ON, sliders 5 / 0.08 / 0.4, stair length 0.75, the sliders enabled', c.pl && c.sf && c.dh && c.rim === 5 && c.tone === 0.08 && c.sh === 0.4 && c.sl === 0.75 && c.dis.every((d) => !d), c);
  ok('the scene carries them: plates { 5, 0.08, 0.4 }, every connector fitted, the direct scale, the stair length 0.75', s.plates && s.plates.RIM === 5 && s.plates.TONE === 0.08 && s.plates.SHADOW_K === 0.4 && s.fits === s.conns && s.conns > 0 && s.KSC === s.K && s.stairLen === 0.75, s);
  ok('with the defaults the manifest has no stage5 key', !('stage5' in b), b);
  ok('plates ON: the lean of the floor steps is off in the scene (the plates replace it)', s.leanSub === undefined, s.leanSub);
  const h0 = await hashCanvas();

  // (2) every control changes the canvas
  await setCheck('#t-s5Plates', false); const hOff = await hashCanvas(), sOff = await scene(); c = await ctl();
  ok('plates off: another picture, no plates in the scene, the lean of the floor steps is back, the three sliders disabled', hOff !== h0 && !sOff.plates && sOff.leanSub > 0 && c.dis.every(Boolean), { h0, hOff, leanSub: sOff.leanSub, dis: c.dis });
  await setCheck('#t-s5Plates', true); const hBack = await hashCanvas(); ok('plates on again: the first picture is back (same pixels)', hBack === h0, { h0, hBack });
  for (const [id, v, name] of [['#s-s5PlateRim', 0, 'side width 0'], ['#s-s5PlateTone', 0, 'tone 0'], ['#s-s5PlateShadow', 0, 'shadow 0']]) { await setSlider(id, v); const h = await hashCanvas(); ok(`${name}: another picture`, h !== h0, { h0, h }); await defaults(); }
  await setCheck('#t-s5StairFit', false); const hSf = await hashCanvas(), sSf = await scene(); ok('fitted stairs off: another picture and no connector has a fit', hSf !== h0 && sSf.fits === 0, { h0, hSf, fits: sSf.fits }); await defaults();
  await setCheck('#t-s5Direct', false); const hDh = await hashCanvas(), sDh = await scene(); ok('direct height off at the default terH: the SAME picture (terH 4 is the old scale)', hDh === h0 && sDh.KSC === sDh.TJ / sDh.terH, { h0, hDh, KSC: sDh.KSC }); await defaults();

  // (3) the height control of the mode
  const sA = await scene(); await setSlider('#s-tilesPerH', 3); const sB = await scene(), hB = await hashCanvas();
  ok(`tilesPerH 3 (terH ${sB.terH}) with direct height: the floor of the scene is ${(sB.span[1] / sA.span[1]).toFixed(2)}x as high (x1.5 expected) and the picture changes`, sB.terH === 6 && Math.abs(sB.span[0] / sA.span[0] - 1.5) < 1e-6 && Math.abs(sB.span[1] / sA.span[1] - 1.5) < 1e-6 && hB !== h0, { sA: sA.span, sB: sB.span, terH: sB.terH });
  await setCheck('#t-s5Direct', false); const sC = await scene(); ok('the same terH 6 WITHOUT direct height: the floor span is the old constant (the scene does not follow terH)', Math.abs(sC.span[0] - sA.span[0]) < 1e-6 && Math.abs(sC.span[1] - sA.span[1]) < 1e-6, { sA: sA.span, sC: sC.span });
  await defaults();

  // (4) the manifest
  await setCheck('#t-s5Plates', false); b = await vb(); ok('plates off alone writes { plates: false }', JSON.stringify(b.stage5) === '{"plates":false}', b.stage5); await defaults();
  await setSlider('#s-s5PlateRim', 3); await setSlider('#s-s5PlateTone', 0.05); await setSlider('#s-s5PlateShadow', 0.2); await setCheck('#t-s5StairFit', false); await setCheck('#t-s5Direct', false);
  const vbA = await vb(), hA = await hashCanvas();
  ok('every V13 control off the default writes only its own key', JSON.stringify(vbA.stage5) === '{"stairFit":false,"direct":false,"plateRim":3,"plateTone":0.05,"plateShadow":0.2}' || ['plateRim', 'plateTone', 'plateShadow', 'stairFit', 'direct'].every((k) => k in vbA.stage5) && Object.keys(vbA.stage5).length === 5, vbA.stage5);
  await defaults(); await ev((v) => { window.__evo.applyViewerBlock(v); window.__evo.redraw(); }, vbA); await idle(); await idle(); await idle();
  c = await ctl(); const hB2 = await hashCanvas();
  ok('applying the block sets the controls (rim 3, tone 0.05, shadow 0.2, fit off, direct off) and the pixels are the same', !c.sf && !c.dh && c.pl && c.rim === 3 && c.tone === 0.05 && c.sh === 0.2 && hB2 === hA, { c, hA, hB2 });
  await ev(() => { window.__evo.applyViewerBlock({ mode: 'stage5', camera: 's5' }); window.__evo.redraw(); }); await idle(); await idle(); await idle(); c = await ctl();
  ok('a block without the keys applies the defaults (plates, fit, direct on; 5 / 0.08 / 0.4; stair length 0.75)', c.pl && c.sf && c.dh && c.rim === 5 && c.tone === 0.08 && c.sh === 0.4 && c.sl === 0.75, c);
  ok('no page error', a.errs.length === 0, a.errs.slice(0, 3));
  await a.browser.close();

  // (5) the harness default (EVO_NO_PLATES): the V11 look
  { const o = await open({ w: 1500, h: 900, modes: true, union: true, flow: true, pillars: true }), pg = o.page, e2 = (f, x) => pg.evaluate(f, x);
    await e2(() => window.__evo.setMode('stage5')); await o.idle(); await o.idle(); await o.idle();
    const k = await e2(() => ({ pl: document.querySelector('#t-s5Plates').checked, sf: document.querySelector('#t-s5StairFit').checked, sl: +document.querySelector('#s-s5StairLen').value, sc: (() => { const sc = window.__evo.s5Scene(); return { plates: !!sc.plates, fits: sc.connectors.filter((e) => e.fit).length, stairLen: sc.stairLen || 1 }; })() }));
    ok('EVO_NO_PLATES (the harness default): plates and fitted stairs off, stair length 0.5, the scene is the V11 one', !k.pl && !k.sf && k.sl === 0.5 && !k.sc.plates && k.sc.fits === 0 && k.sc.stairLen === 0.5, k);
    ok('no page error in the harness-default page', o.errs.length === 0, o.errs.slice(0, 3)); await o.browser.close(); }
  console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
