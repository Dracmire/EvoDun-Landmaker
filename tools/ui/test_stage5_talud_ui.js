/* STAGE 5 (mode 7), V7 "TALUD": the Display switch and the pillar-base slider of Cam 9 in the viewer (src/ui.js, src/controls.js, src/modes.js, src/fields.js; the node gates are tools/test_scene25d_talud.js and tools/test_manifest_stage5.js).
   [U] 2026-12-01 13:28: "el talud por defecto activado y checkbox para desactivarlo", "el valor del pilar base puede ser un slider" (the first test of this file was written for the OFF default of the first V7 commits).
   (1) it is ON by default in mode 7 (switch and scene), enabled in Cam 9 and disabled elsewhere (requirement `s5Cam9`); no other mode offers it; the pillar-base slider (0.70) is enabled while the talud is on and disabled when it is off (requirement `s5TaludOn`);
   (2) Off: the scene of the room is the V6 scene (no talud flag) and the picture changes; On again gives back the SAME pixels as the first time;
   (3) the slider: another pillar base = another scene (hyp.PILLAR_BASE) and another picture; back to 0.70 gives the same pixels;
   (4) the manifest: nothing is written at the defaults; Off writes { talud: false }, a slider value other than 0.70 writes { taludPillar }; an absent key loads as ON / 0.70 (a manifest saved before V7), the round trip keeps the state and the pixels; entering the mode again resets both;
   (5) with the depth pass on, the switch gives another scene and another set of frames (the pose goes back to the base one and a depth frame arrives);
   (6) no page error;
   (7) V7.1: the checkbox "Continuous wall under the pillars" (ON by default; Off = the V7 scene; { taludOverlap: false } only when off) and the slider "Talud: walls" (0 .. 2, 1 by default = 2 px a side; { taludWall } only when not 1): scene flags, pixels, manifest round trip, a manifest saved before V7.1, the requirement s5TaludOn, the reset on entering the mode and no other mode offering them.
   (9) V7.3: the checkbox "Stair treads" (ON by default, needs the relief; Off = the V7.2 scene; { treads: false } only when off): scene flag, pixels, manifest round trip, a manifest saved before V7.3, the requirement, the reset on mode entry, other modes.
   (10) V7.3b: the checkbox "Stair rails" (ON by default, needs the relief; Off = the V7.3a scene; { rails: false } only when off), independent of the treads: same list of checks as (9).
   (11) V7.4: the sliders "Talud: floor steps" (0-2, 1), "Stair rails: width" (2-5, 3) and "Stair treads per tile" (1-5, 3): scene values, pixels, manifest (only when not the default), a manifest saved before V7.4, requirements, reset on mode entry, other modes.
   (12) V7.6: the slider "Stair length" (0.25-1, 0.5 by default = 2 of 4 tile rows; { stairLen } only when not 0.5): scene rows and rails, pixels, manifest, a manifest saved before V7.6, reset on mode entry, other modes.
     NODE_PATH=$(npm root -g) node tools/ui/test_stage5_talud_ui.js */
const { open } = require('./common');
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 700)); } };
(async () => {
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  const hashCanvas = () => ev(() => { const cv = document.querySelector('#stage figure:not([hidden]) canvas'), d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let h = 2166136261 >>> 0; for (let i = 0; i < d.length; i += 4) { h ^= d[i] | (d[i + 1] << 8) | (d[i + 2] << 16); h = Math.imul(h, 16777619) >>> 0; } return h; });
  const waitFor = async (fn, arg, ms = 90000) => { const t0 = Date.now(); for (;;) { if (await ev(fn, arg)) return Date.now() - t0; if (Date.now() - t0 > ms) return -1; await page.waitForTimeout(25); } };
  const setCheck = async (id, on) => { await page.evaluate(([id, on]) => { const i = document.querySelector(id); i.checked = on; i.dispatchEvent(new Event('change', { bubbles: true })); }, [id, on]); await idle(); await idle(); };
  const setSlider = async (id, v) => { await page.evaluate(([id, v]) => { const i = document.querySelector(id); i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }, [id, v]); await idle(); await idle(); };
  const vb = () => ev(() => JSON.parse(JSON.stringify(window.__evo.viewerBlock())));
  const taludOf = () => ev(() => { const e = window.__evo, sc = e.scene25Get(e.s5Room()); return sc && !sc.error ? { talud: !!sc.talud, lean: sc.hyp && sc.hyp.LEAN, base: sc.hyp && sc.hyp.PILLAR_BASE, relief: !!sc.relief } : sc; });
  const sw = () => ev(() => { const i = document.querySelector('#t-s5Talud'); return i ? { on: i.checked, st: window.__evo.st.s5t.on, dis: i.disabled, vis: !i.closest('label').hidden && !i.closest('.mh') } : null; });
  const sl = () => ev(() => { const i = document.querySelector('#s-s5TaludPillar'), o = document.querySelector('#o-s5TaludPillar'); return i ? { v: +i.value, out: o && o.textContent, st: window.__evo.st.s5t.pillar, dis: i.disabled, vis: !i.closest('label').hidden && !i.closest('.mh') } : null; });

  await ev(() => window.__evo.setMode('stage5')); await idle(); await idle(); await idle();
  // (1) the defaults
  let c = await sw(); ok('mode 7: the Talud switch exists, is ON and enabled in Cam 9', c && c.on === true && c.st === true && c.dis === false && c.vis, c);
  let sd = await sl(); ok('the pillar-base slider exists at 0.70 and is enabled while the talud is on', sd && sd.v === 0.7 && sd.out === '0.7' && sd.st === 0.7 && sd.dis === false && sd.vis, sd);
  let r = await taludOf(); ok('the scene of the room is the talud scene (flag, a lean of 2 px per side at PS 2, pillar base 0.70)', r.talud === true && r.lean === 2 && r.base === 0.7 && r.relief === true, r);
  const hOn = await hashCanvas();
  await page.click('#presets button[data-id="oblique"]'); await idle(); await idle(); c = await sw(); sd = await sl();
  ok('at another camera the switch and the slider are disabled (requires Cam 9)', c.dis === true && sd.dis === true, { c, sd }); await page.click('#presets button[data-id="s5"]'); await idle(); await idle();
  for (const m of ['terrain', 'rooms', 'stage', 'curves']) { await ev((m) => window.__evo.setMode(m), m); await idle(); const here = await sw(), hs = await sl(); ok(`mode "${m}" does not offer the switch or the slider`, (here === null || here.vis === false) && (hs === null || hs.vis === false), { here, hs }); }
  await ev(() => window.__evo.setMode('stage5')); await idle(); await idle(); await idle();
  // (2) off = the V6 scene
  await setCheck('#t-s5Talud', false); r = await taludOf(); const hOff = await hashCanvas(); sd = await sl();
  ok('Off: the V6 scene (no talud flag, no lean)', r.talud === false && r.lean === undefined && r.base === undefined && r.relief === true, r);
  ok('Off: another picture than On, and the pillar-base slider is disabled', hOff !== hOn && sd.dis === true, { hOn, hOff, sd });
  await setCheck('#t-s5Talud', true); const hOn2 = await hashCanvas(); ok('On again: the same pixels as the first time', hOn2 === hOn, { hOn, hOn2 });
  // (3) the slider
  await setSlider('#s-s5TaludPillar', 0.4); r = await taludOf(); sd = await sl(); const hS = await hashCanvas();
  ok('slider 0.4: the scene is built with that base and the output follows', r.talud === true && r.base === 0.4 && sd.v === 0.4 && sd.out === '0.4' && sd.st === 0.4, { r, sd });
  ok('slider 0.4: another picture than 0.70', hS !== hOn, { hOn, hS });
  await setSlider('#s-s5TaludPillar', 0.7); const hS2 = await hashCanvas(); ok('slider back to 0.70: the same pixels as the default', hS2 === hOn, { hOn, hS2 });
  // (4) the manifest
  let b = await vb(); ok('defaults: no stage5 key', !('stage5' in b), b.stage5);
  await setCheck('#t-s5Talud', false); b = await vb(); ok('Off alone writes { talud: false }', JSON.stringify(b.stage5) === '{"talud":false}', b.stage5); await setCheck('#t-s5Talud', true);
  await setSlider('#s-s5TaludPillar', 0.5); b = await vb(); ok('a slider value alone writes { taludPillar }', JSON.stringify(b.stage5) === '{"taludPillar":0.5}', b.stage5);
  await setCheck('#t-s5Talud', false); b = await vb(); ok('both write both', JSON.stringify(b.stage5) === '{"talud":false,"taludPillar":0.5}', b.stage5); await setCheck('#t-s5Talud', true);
  const bA = await (async () => { const v = await vb(); return v; })(), hA = await hashCanvas(); await setSlider('#s-s5TaludPillar', 0.7);
  await ev((v) => { window.__evo.applyViewerBlock(v); window.__evo.redraw(); }, bA); await idle(); await idle(); c = await sw(); sd = await sl(); const hB = await hashCanvas();
  ok('applying the block restores the slider (control and state) and the pixels', sd.v === 0.5 && sd.st === 0.5 && sd.out === '0.5' && c.on === true && hB === hA, { c, sd, hA, hB });
  await setCheck('#t-s5Talud', false); b = await vb();
  await ev((v) => { window.__evo.applyViewerBlock(v); window.__evo.redraw(); }, b); await idle(); await idle(); c = await sw(); sd = await sl();
  ok('applying { talud: false, taludPillar } restores Off and the slider value', c.on === false && c.st === false && sd.v === 0.5, { c, sd });
  await ev((v) => { const o = Object.assign({}, v); delete o.stage5; window.__evo.applyViewerBlock(o); window.__evo.redraw(); }, b); await idle(); await idle(); c = await sw(); sd = await sl();
  ok('a block without stage5 applies ON and 0.70 (a manifest saved before V7)', c.on === true && c.st === true && sd.v === 0.7 && sd.st === 0.7, { c, sd });
  await setCheck('#t-s5Talud', false); await setSlider('#s-s5TaludPillar', 0.9); await ev(() => window.__evo.setMode('stage')); await idle(); await ev(() => window.__evo.setMode('stage5')); await idle(); await idle(); await idle(); c = await sw(); sd = await sl();
  ok('entering the mode again resets the switch to ON and the slider to 0.70', c.on === true && c.st === true && sd.v === 0.7 && sd.st === 0.7 && sd.out === '0.7', { c, sd });
  // (5) the depth pass: another scene, another set of frames
  await setCheck('#t-s5Depth', true); const t1 = await waitFor(() => { const s = window.__evo.st.s5Stats; return s && s.depth && s.pose.join() === '0,0'; }), hD0 = await hashCanvas();
  await setCheck('#t-s5Talud', false); const t2 = await waitFor(() => { const s = window.__evo.st.s5Stats; return s && s.depth && s.pose.join() === '0,0'; }), hD1 = await hashCanvas();
  ok('with the depth pass the switch gives another scene and its own depth frame', t1 > 0 && t2 > 0 && hD1 !== hD0, { t1, t2, hD0, hD1 });
  await setCheck('#t-s5Talud', true); const t3 = await waitFor(() => { const s = window.__evo.st.s5Stats; return s && s.depth && s.pose.join() === '0,0'; }), hD2 = await hashCanvas();
  ok('and On again gives back the first depth frame, pixel for pixel', t3 > 0 && hD2 === hD0, { t3, hD0, hD2 });
  await setSlider('#s-s5TaludPillar', 0.4); const t4 = await waitFor(() => { const s = window.__evo.st.s5Stats; return s && s.depth && s.pose.join() === '0,0'; }), hD3 = await hashCanvas();
  ok('the slider gives another depth frame too', t4 > 0 && hD3 !== hD0, { t4, hD0, hD3 });
  await setCheck('#t-s5Depth', false); await ev(() => window.__evo.setMode('stage')); await idle(); await ev(() => window.__evo.setMode('stage5')); await idle(); await idle(); await idle();
  // (7) V7.1: the continuous wall under the pillars (checkbox, ON by default, [U] 2026-12-01 14:03 "overlap default") and the wall-lean slider
  const ovOf = () => ev(() => { const e = window.__evo, sc = e.scene25Get(e.s5Room()); return sc && !sc.error ? { overlap: sc.hyp && sc.hyp.OVERLAP === true, under: !!(sc.paint && sc.paint.under), lean: sc.hyp && sc.hyp.LEAN } : sc; });
  const ovc = () => ev(() => { const i = document.querySelector('#t-s5TaludOverlap'); return i ? { on: i.checked, st: window.__evo.st.s5t.overlap, dis: i.disabled, vis: !i.closest('label').hidden && !i.closest('.mh') } : null; });
  const wsl = () => ev(() => { const i = document.querySelector('#s-s5TaludWall'), o = document.querySelector('#o-s5TaludWall'); return i ? { v: +i.value, out: o && o.textContent, st: window.__evo.st.s5t.wall, dis: i.disabled, vis: !i.closest('label').hidden && !i.closest('.mh') } : null; });
  const hDef = await hashCanvas(); let oc = await ovc(), ws = await wsl(), ov = await ovOf();
  ok('V7.1 defaults: the continuous-wall checkbox is ON and enabled, the wall slider is at 1', oc && oc.on === true && oc.st === true && oc.dis === false && oc.vis && ws && ws.v === 1 && ws.out === '1' && ws.st === 1 && ws.dis === false && ws.vis, { oc, ws });
  ok('V7.1 defaults: the scene is built with the overlap (hyp.OVERLAP, under mask) and the default lean 2 px', ov.overlap === true && ov.under === true && ov.lean === 2, ov);
  await setCheck('#t-s5TaludOverlap', false); ov = await ovOf(); const hNoOv = await hashCanvas(); b = await vb();
  ok('overlap Off: the V7 scene (no OVERLAP flag, no under mask), another picture, and { taludOverlap: false } is written', ov.overlap === false && ov.under === false && hNoOv !== hDef && JSON.stringify(b.stage5) === '{"taludOverlap":false}', { ov, hDef, hNoOv, b: b.stage5 });
  await setCheck('#t-s5TaludOverlap', true); const hOv2 = await hashCanvas(); b = await vb(); ok('overlap On again: the same pixels as the default and no stage5 key', hOv2 === hDef && !('stage5' in b), { hDef, hOv2, b: b.stage5 });
  await setSlider('#s-s5TaludWall', 0); ov = await ovOf(); ws = await wsl(); const hW0 = await hashCanvas(); b = await vb();
  ok('wall slider 0: plain boxes (lean 0), another picture, and { taludWall: 0 } is written', ov.lean === 0 && ws.v === 0 && ws.out === '0' && ws.st === 0 && hW0 !== hDef && JSON.stringify(b.stage5) === '{"taludWall":0}', { ov, ws, hDef, hW0, b: b.stage5 });
  await setSlider('#s-s5TaludWall', 2); ov = await ovOf(); b = await vb(); ok('wall slider 2: a lean of 4 px and { taludWall: 2 } is written', ov.lean === 4 && JSON.stringify(b.stage5) === '{"taludWall":2}', { ov, b: b.stage5 });
  await setCheck('#t-s5TaludOverlap', false); const bW = await vb(), hW = await hashCanvas(); await setCheck('#t-s5TaludOverlap', true); await setSlider('#s-s5TaludWall', 1);
  ok('both write both', JSON.stringify(bW.stage5) === '{"taludOverlap":false,"taludWall":2}', bW.stage5);
  await ev((v) => { window.__evo.applyViewerBlock(v); window.__evo.redraw(); }, bW); await idle(); await idle(); oc = await ovc(); ws = await wsl(); const hW2 = await hashCanvas();
  ok('applying the block restores the checkbox, the slider (control and state) and the pixels', oc.on === false && oc.st === false && ws.v === 2 && ws.st === 2 && ws.out === '2' && hW2 === hW, { oc, ws, hW, hW2 });
  await ev((v) => { const o = Object.assign({}, v); delete o.stage5; window.__evo.applyViewerBlock(o); window.__evo.redraw(); }, bW); await idle(); await idle(); oc = await ovc(); ws = await wsl(); const hOld = await hashCanvas();
  ok('a block without stage5 applies overlap ON and wall 1 (a manifest saved before V7.1) and the default pixels', oc.on === true && oc.st === true && ws.v === 1 && ws.st === 1 && hOld === hDef, { oc, ws, hDef, hOld });
  await setCheck('#t-s5Talud', false); oc = await ovc(); ws = await wsl(); ok('talud Off disables the checkbox and the wall slider (requirement s5TaludOn)', oc.dis === true && ws.dis === true, { oc, ws }); await setCheck('#t-s5Talud', true);
  await setCheck('#t-s5TaludOverlap', false); await setSlider('#s-s5TaludWall', 1.5); await ev(() => window.__evo.setMode('stage')); await idle(); await ev(() => window.__evo.setMode('stage5')); await idle(); await idle(); await idle(); oc = await ovc(); ws = await wsl();
  ok('entering the mode again resets the checkbox to ON and the slider to 1', oc.on === true && oc.st === true && ws.v === 1 && ws.st === 1 && ws.out === '1', { oc, ws });
  for (const m of ['terrain', 'rooms', 'stage', 'curves']) { await ev((m) => window.__evo.setMode(m), m); await idle(); const a1 = await ovc(), a2 = await wsl(); ok(`mode "${m}" does not offer the continuous-wall checkbox or the wall slider`, (a1 === null || a1.vis === false) && (a2 === null || a2.vis === false), { a1, a2 }); }
  // (8) V7.2: the lean of the floor steps (sub-terrace and terrace sides), [U] 2026-12-01 14:30 "terminemos los pases", ON by default like the rest of the talud
  const subOf = () => ev(() => { const e = window.__evo, sc = e.scene25Get(e.s5Room()); return sc && !sc.error ? { leanSub: sc.hyp && sc.hyp.LEAN_SUB, side: !!(sc.paint && sc.paint.sideH), lean: sc.hyp && sc.hyp.LEAN } : sc; });
  const subc = () => ev(() => { const i = document.querySelector('#t-s5TaludSub'); return i ? { on: i.checked, st: window.__evo.st.s5t.sub, dis: i.disabled, vis: !i.closest('label').hidden && !i.closest('.mh') } : null; });
  await ev(() => window.__evo.setMode('stage5')); await idle(); await idle(); await idle();   // the V7.1 block ends in mode 'curves' (the loop over the other modes)
  await setCheck('#t-s5Talud', true); await setCheck('#t-s5TaludOverlap', true); await setSlider('#s-s5TaludWall', 1);
  const hQ0 = await hashCanvas(); let qc = await subc(), qo = await subOf(); b = await vb();
  ok('V7.2 default: the floor-step checkbox exists, is ON and enabled; the scene carries LEAN_SUB 2 and the side-height map; nothing is written to the manifest', qc && qc.on === true && qc.st === true && qc.dis === false && qc.vis && qo.leanSub === 2 && qo.side === true && !('stage5' in b), { qc, qo, b: b.stage5 });
  await setCheck('#t-s5TaludSub', false); qo = await subOf(); const hQ1 = await hashCanvas(); b = await vb();
  ok('floor steps Off: the V7.1 scene (no LEAN_SUB, no side map), another picture, and { taludSub: false } is the only key written', qo.leanSub === undefined && qo.side === false && hQ1 !== hQ0 && JSON.stringify(b.stage5) === '{"taludSub":false}', { qo, hQ0, hQ1, b: b.stage5 });
  const bQ = b;
  await setCheck('#t-s5TaludSub', true); const hQ2 = await hashCanvas(); b = await vb();
  ok('floor steps On again: the same pixels as the default and no stage5 key', hQ2 === hQ0 && !('stage5' in b), { hQ0, hQ2, b: b.stage5 });
  await ev((v) => { window.__evo.applyViewerBlock(v); window.__evo.redraw(); }, bQ); await idle(); await idle(); qc = await subc(); const hQ3 = await hashCanvas();
  ok('applying the block restores the checkbox (control and state) and the V7.1 pixels', qc.on === false && qc.st === false && hQ3 === hQ1, { qc, hQ1, hQ3 });
  await ev((v) => { const o = Object.assign({}, v); delete o.stage5; window.__evo.applyViewerBlock(o); window.__evo.redraw(); }, bQ); await idle(); await idle(); qc = await subc(); const hQ4 = await hashCanvas();
  ok('a block without stage5 applies floor steps ON (a manifest saved before V7.2) and the default pixels', qc.on === true && qc.st === true && hQ4 === hQ0, { qc, hQ0, hQ4 });
  await setCheck('#t-s5Talud', false); qc = await subc(); ok('talud Off disables the floor-step checkbox (requirement s5TaludOn)', qc.dis === true, qc); await setCheck('#t-s5Talud', true);
  await setCheck('#t-s5TaludSub', false); await ev(() => window.__evo.setMode('stage')); await idle(); await ev(() => window.__evo.setMode('stage5')); await idle(); await idle(); await idle(); qc = await subc();
  ok('entering the mode again resets the floor-step checkbox to ON', qc.on === true && qc.st === true, qc);
  for (const m of ['terrain', 'rooms', 'stage', 'curves']) { await ev((m) => window.__evo.setMode(m), m); await idle(); const a1 = await subc(); ok(`mode "${m}" does not offer the floor-step checkbox`, a1 === null || a1.vis === false, a1); }
  // (9) V7.3: the stair treads (a tone of the relief slope of every stair), [U] 2026-12-01 14:30, ON by default; they need the relief (requirement s5ReliefOn)
  const trOf = () => ev(() => { const e = window.__evo, sc = e.scene25Get(e.s5Room()); return sc && !sc.error ? { treads: sc.treads === true, relief: sc.relief === true } : sc; });
  const trc = () => ev(() => { const i = document.querySelector('#t-s5Treads'); return i ? { on: i.checked, st: window.__evo.st.s5r.treads, dis: i.disabled, vis: !i.closest('label').hidden && !i.closest('.mh') } : null; });
  await ev(() => window.__evo.setMode('stage5')); await idle(); await idle(); await idle();   // the V7.2 block ends in mode 'curves'
  await ev(() => { const e = window.__evo, S = e.S(), c = window.EVO.stage.roomCentre(S, 17); e.st.stageIdx = e.st.stageRooms.indexOf(17); e.st.follow = true; e.st.hero = { x: S.ox + c.x, y: S.oy + c.y }; e.redraw(); }); await idle(); await idle();   // room 17 has the stair the treads are measured on (the default room 27 has none)
  const hT0 = await hashCanvas(); let tc = await trc(), to = await trOf(); b = await vb();
  ok('V7.3 default: the stair-treads checkbox exists, is ON and enabled; the scene carries the treads on the relief; nothing is written to the manifest', tc && tc.on === true && tc.st === true && tc.dis === false && tc.vis && to.treads === true && to.relief === true && !('stage5' in b), { tc, to, b: b.stage5 });
  await setCheck('#t-s5Treads', false); to = await trOf(); const hT1 = await hashCanvas(); b = await vb();
  ok('treads Off: the V7.2 scene (no treads flag, still the relief), another picture, and { treads: false } is the only key written', to.treads === false && to.relief === true && hT1 !== hT0 && JSON.stringify(b.stage5) === '{"treads":false}', { to, hT0, hT1, b: b.stage5 });
  const bT = b;
  await setCheck('#t-s5Treads', true); const hT2 = await hashCanvas(); b = await vb();
  ok('treads On again: the same pixels as the default and no stage5 key', hT2 === hT0 && !('stage5' in b), { hT0, hT2, b: b.stage5 });
  await ev((v) => { window.__evo.applyViewerBlock(v); window.__evo.redraw(); }, bT); await idle(); await idle(); tc = await trc(); const hT3 = await hashCanvas();
  ok('applying the block restores the checkbox (control and state) and the V7.2 pixels', tc.on === false && tc.st === false && hT3 === hT1, { tc, hT1, hT3 });
  await ev((v) => { const o = Object.assign({}, v); delete o.stage5; window.__evo.applyViewerBlock(o); window.__evo.redraw(); }, bT); await idle(); await idle(); tc = await trc(); const hT4 = await hashCanvas();
  ok('a block without stage5 applies treads ON (a manifest saved before V7.3) and the default pixels', tc.on === true && tc.st === true && hT4 === hT0, { tc, hT0, hT4 });
  await setCheck('#t-s5Relief', false); tc = await trc(); to = await trOf(); ok('relief Off disables the treads checkbox (requirement s5ReliefOn) and the scene has no treads', tc.dis === true && to.treads === false, { tc, to }); await setCheck('#t-s5Relief', true);
  tc = await trc(); ok('relief On again enables it and the treads come back (the state was kept)', tc.dis === false && tc.on === true, tc);
  await setCheck('#t-s5Treads', false); await ev(() => window.__evo.setMode('stage')); await idle(); await ev(() => window.__evo.setMode('stage5')); await idle(); await idle(); await idle(); tc = await trc();
  ok('entering the mode again resets the treads checkbox to ON (control and state)', tc.on === true && tc.st === true, tc);
  for (const m of ['terrain', 'rooms', 'stage', 'curves']) { await ev((m) => window.__evo.setMode(m), m); await idle(); const a1 = await trc(); ok(`mode "${m}" does not offer the stair-treads checkbox`, a1 === null || a1.vis === false, a1); }
  // (10) V7.3b: the stair rails (a per-pixel mask over the stair flanks), ON by default, they need the relief (requirement s5ReliefOn)
  const rlOf = () => ev(() => { const e = window.__evo, sc = e.scene25Get(e.s5Room()); if (!sc || sc.error) return sc; let n = 0; const m = sc.paint.rail; if (m) for (let p = 0; p < m.length; p++) if (m[p]) n++; return { rails: sc.rails === true, mask: !!m, px: n }; });
  const rlc = () => ev(() => { const i = document.querySelector('#t-s5Rails'); return i ? { on: i.checked, st: window.__evo.st.s5r.rails, dis: i.disabled, vis: !i.closest('label').hidden && !i.closest('.mh') } : null; });
  await ev(() => window.__evo.setMode('stage5')); await idle(); await idle(); await idle();
  await ev(() => { const e = window.__evo, S = e.S(), c = window.EVO.stage.roomCentre(S, 17); e.st.stageIdx = e.st.stageRooms.indexOf(17); e.st.follow = true; e.st.hero = { x: S.ox + c.x, y: S.oy + c.y }; e.redraw(); }); await idle(); await idle();
  const hR0 = await hashCanvas(); let rc = await rlc(), ro = await rlOf(); b = await vb();
  ok('V7.3b default: the stair-rails checkbox exists, is ON and enabled; the scene carries the rail mask with pixels; nothing is written to the manifest', rc && rc.on === true && rc.st === true && rc.dis === false && rc.vis && ro.rails === true && ro.mask === true && ro.px > 100 && !('stage5' in b), { rc, ro, b: b.stage5 });
  await setCheck('#t-s5Rails', false); ro = await rlOf(); const hR1 = await hashCanvas(); b = await vb();
  ok('rails Off: the V7.3a scene (no flag, no mask), another picture, and { rails: false } is the only key written', ro.rails === false && ro.mask === false && hR1 !== hR0 && JSON.stringify(b.stage5) === '{"rails":false}', { ro, hR0, hR1, b: b.stage5 });
  const bR = b;
  await setCheck('#t-s5Rails', true); const hR2 = await hashCanvas(); b = await vb();
  ok('rails On again: the same pixels as the default and no stage5 key', hR2 === hR0 && !('stage5' in b), { hR0, hR2, b: b.stage5 });
  await ev((v) => { window.__evo.applyViewerBlock(v); window.__evo.redraw(); }, bR); await idle(); await idle(); rc = await rlc(); const hR3 = await hashCanvas();
  ok('applying the block restores the checkbox (control and state) and the V7.3a pixels', rc.on === false && rc.st === false && hR3 === hR1, { rc, hR1, hR3 });
  await ev((v) => { const o = Object.assign({}, v); delete o.stage5; window.__evo.applyViewerBlock(o); window.__evo.redraw(); }, bR); await idle(); await idle(); rc = await rlc(); const hR4 = await hashCanvas();
  ok('a block without stage5 applies rails ON (a manifest saved before V7.3b) and the default pixels', rc.on === true && rc.st === true && hR4 === hR0, { rc, hR0, hR4 });
  await setCheck('#t-s5Treads', false); const hR5 = await hashCanvas(); await setCheck('#t-s5Rails', false); const hR6 = await hashCanvas(); await setCheck('#t-s5Treads', true); await setCheck('#t-s5Rails', true);
  ok('treads and rails are independent switches (each one alone changes the picture; both off differ from either)', hR5 !== hR0 && hR6 !== hR5 && hR6 !== hR1, { hR0, hR1, hR5, hR6 });
  await setCheck('#t-s5Relief', false); rc = await rlc(); ro = await rlOf(); ok('relief Off disables the rails checkbox (requirement s5ReliefOn) and the scene has no rails', rc.dis === true && ro.rails === false && ro.mask === false, { rc, ro }); await setCheck('#t-s5Relief', true);
  rc = await rlc(); ok('relief On again enables it and the rails come back (the state was kept)', rc.dis === false && rc.on === true, rc);
  await setCheck('#t-s5Rails', false); await ev(() => window.__evo.setMode('stage')); await idle(); await ev(() => window.__evo.setMode('stage5')); await idle(); await idle(); await idle(); rc = await rlc();
  ok('entering the mode again resets the rails checkbox to ON (control and state)', rc.on === true && rc.st === true, rc);
  for (const m of ['terrain', 'rooms', 'stage', 'curves']) { await ev((m) => window.__evo.setMode(m), m); await idle(); const a1 = await rlc(); ok(`mode "${m}" does not offer the stair-rails checkbox`, a1 === null || a1.vis === false, a1); }
  // (11) V7.4: one slider per group of the 2.5D scene (floor steps, rails, treads), each at the current look by default, each written to the manifest only when it is not the default
  const slv = (id) => ev((id) => { const i = document.querySelector('#s-' + id), o = document.querySelector('#o-' + id); return i ? { v: +i.value, out: o && o.textContent, dis: i.disabled, vis: !i.closest('label').hidden && !i.closest('.mh') } : null; }, id);
  const stv = () => ev(() => { const s = window.__evo.st; return { k: s.s5t.subK, w: s.s5r.railW, n: s.s5r.treadsN }; });
  const scv = () => ev(() => { const e = window.__evo, sc = e.scene25Get(e.s5Room()); return sc && !sc.error ? { lean: sc.hyp && sc.hyp.LEAN_SUB, railW: sc.hyp && sc.hyp.RAIL_W, n: sc.treadsN } : sc; });
  await ev(() => window.__evo.setMode('stage5')); await idle(); await idle(); await idle();
  await ev(() => { const e = window.__evo, S = e.S(), c = window.EVO.stage.roomCentre(S, 17); e.st.stageIdx = e.st.stageRooms.indexOf(17); e.st.follow = true; e.st.hero = { x: S.ox + c.x, y: S.oy + c.y }; e.redraw(); }); await idle(); await idle();
  const hZ0 = await hashCanvas(); let sK = await slv('s5TaludSubK'), sW = await slv('s5RailW'), sN = await slv('s5TreadsN'), sc4 = await scv(); b = await vb();
  ok('V7.4 defaults: the three sliders exist, are enabled at 1 / 3 / 3 with their readout, the scene is the V7.3 look (lean 2 px, rail 3 px, 3 treads) and nothing is written to the manifest',
    sK && sW && sN && sK.v === 1 && sW.v === 3 && sN.v === 3 && sK.out === '1' && sW.out === '3' && sN.out === '3' && !sK.dis && !sW.dis && !sN.dis && sK.vis && sW.vis && sN.vis && sc4.lean === 2 && sc4.railW === 3 && sc4.n === 3 && !('stage5' in b), { sK, sW, sN, sc4, b: b.stage5 });
  await setSlider('#s-s5RailW', 5); sc4 = await scv(); const hZ1 = await hashCanvas(); b = await vb();
  ok('rail width 5: the scene says 5, another picture and { railW: 5 } is the only key written', sc4.railW === 5 && hZ1 !== hZ0 && JSON.stringify(b.stage5) === '{"railW":5}', { sc4, hZ0, hZ1, b: b.stage5 });
  await setSlider('#s-s5RailW', 3); const hZ2 = await hashCanvas(); b = await vb(); ok('rail width back to 3: the same pixels as the default and no stage5 key', hZ2 === hZ0 && !('stage5' in b), { hZ0, hZ2, b: b.stage5 });
  await setSlider('#s-s5TreadsN', 5); sc4 = await scv(); const hZ3 = await hashCanvas(); b = await vb();
  ok('treads per tile 5: the scene says 5, another picture and { treadsN: 5 } is the only key written', sc4.n === 5 && hZ3 !== hZ0 && JSON.stringify(b.stage5) === '{"treadsN":5}', { sc4, hZ3, b: b.stage5 });
  await setSlider('#s-s5TreadsN', 3); const hZ4 = await hashCanvas(); ok('treads per tile back to 3: the same pixels as the default', hZ4 === hZ0, { hZ0, hZ4 });
  await setSlider('#s-s5TaludSubK', 2); sc4 = await scv(); const hZ5 = await hashCanvas(); b = await vb();
  ok('floor-step lean 2: the scene says 4 px, another picture and { taludSubK: 2 } is the only key written', sc4.lean === 4 && hZ5 !== hZ0 && JSON.stringify(b.stage5) === '{"taludSubK":2}', { sc4, hZ5, b: b.stage5 });
  await setSlider('#s-s5TaludSubK', 0); sc4 = await scv(); const hZ6 = await hashCanvas(); ok('floor-step lean 0: no lean (LEAN_SUB 0) and another picture than the default and than 2', sc4.lean === 0 && hZ6 !== hZ0 && hZ6 !== hZ5, { sc4, hZ0, hZ5, hZ6 });
  await setSlider('#s-s5TaludSubK', 1); const hZ7 = await hashCanvas(); b = await vb(); ok('floor-step lean back to 1: the same pixels as the default and no stage5 key', hZ7 === hZ0 && !('stage5' in b), { hZ0, hZ7, b: b.stage5 });
  const blk = { mode: 'stage5', camera: 's5', stage5: { railW: 5, treadsN: 2, taludSubK: 0.5 } };
  await ev((v) => { window.__evo.applyViewerBlock(v); window.__evo.redraw(); }, blk); await idle(); await idle(); sK = await slv('s5TaludSubK'); sW = await slv('s5RailW'); sN = await slv('s5TreadsN'); let ss = await stv();
  ok('applying a block restores the three sliders (control, readout and state)', sK.v === 0.5 && sK.out === '0.5' && sW.v === 5 && sW.out === '5' && sN.v === 2 && sN.out === '2' && ss.k === 0.5 && ss.w === 5 && ss.n === 2, { sK, sW, sN, ss });
  await ev((v) => { const o = Object.assign({}, v); delete o.stage5; window.__evo.applyViewerBlock(o); window.__evo.redraw(); }, blk); await idle(); await idle(); sK = await slv('s5TaludSubK'); sW = await slv('s5RailW'); sN = await slv('s5TreadsN'); ss = await stv(); const hZ8 = await hashCanvas();
  ok('a block without stage5 applies the defaults (a manifest saved before V7.4) and the default pixels', sK.v === 1 && sW.v === 3 && sN.v === 3 && ss.k === 1 && ss.w === 3 && ss.n === 3 && hZ8 === hZ0, { sK, sW, sN, ss, hZ0, hZ8 });
  await setCheck('#t-s5Treads', false); sN = await slv('s5TreadsN'); await setCheck('#t-s5Treads', true);
  await setCheck('#t-s5Rails', false); sW = await slv('s5RailW'); await setCheck('#t-s5Rails', true);
  await setCheck('#t-s5TaludSub', false); sK = await slv('s5TaludSubK'); const sKt = sK; await setCheck('#t-s5TaludSub', true);
  await setCheck('#t-s5Talud', false); const sK2 = await slv('s5TaludSubK'); await setCheck('#t-s5Talud', true); const sK3 = await slv('s5TaludSubK');
  ok('each slider is disabled while its own switch is off (treads, rails, floor steps; the floor-step one also with the talud off) and enabled again after', sN.dis === true && sW.dis === true && sKt.dis === true && sK2.dis === true && sK3.dis === false, { sN, sW, sKt, sK2, sK3 });
  await setSlider('#s-s5RailW', 4); await setSlider('#s-s5TreadsN', 2); await setSlider('#s-s5TaludSubK', 1.5);
  await ev(() => window.__evo.setMode('stage')); await idle(); await ev(() => window.__evo.setMode('stage5')); await idle(); await idle(); await idle(); sK = await slv('s5TaludSubK'); sW = await slv('s5RailW'); sN = await slv('s5TreadsN'); ss = await stv();
  ok('entering the mode again resets the three sliders to 1 / 3 / 3 (control, readout and state)', sK.v === 1 && sK.out === '1' && sW.v === 3 && sW.out === '3' && sN.v === 3 && sN.out === '3' && ss.k === 1 && ss.w === 3 && ss.n === 3, { sK, sW, sN, ss });
  for (const m of ['terrain', 'rooms', 'stage', 'curves']) { await ev((m) => window.__evo.setMode(m), m); await idle(); const a1 = await slv('s5TaludSubK'), a2 = await slv('s5RailW'), a3 = await slv('s5TreadsN'); ok(`mode "${m}" does not offer the V7.4 sliders`, [a1, a2, a3].every((x) => x === null || x.vis === false), { a1, a2, a3 }); }
  // (12) V7.6: the length of the stairs ([U] 2026-12-01 16:19, "acortalas en un 40 % ... un slider"): 0.25 .. 1, default 0.5 = 2 of the 4 tile rows, treads and rails follow
  const slScene = () => ev(() => { const e = window.__evo, sc = e.scene25Get(e.s5Room()); if (!sc || sc.error) return sc; const fit = sc.connectors.filter((q) => q.fits); let rails = 0; const m = sc.paint.rail; if (m) for (let p = 0; p < m.length; p++) if (m[p] === 1) rails++; return { len: sc.stairLen, rows: fit.map((q) => q.rows[1] - q.rows[0] + 1), rails }; });
  await ev(() => window.__evo.setMode('stage5')); await idle(); await idle(); await idle();
  await ev(() => { const e = window.__evo, S = e.S(), c = window.EVO.stage.roomCentre(S, 17); e.st.stageIdx = e.st.stageRooms.indexOf(17); e.st.follow = true; e.st.hero = { x: S.ox + c.x, y: S.oy + c.y }; e.redraw(); }); await idle(); await idle();
  const hL0 = await hashCanvas(); let sLen = await slv('s5StairLen'), scL = await slScene(); b = await vb();
  ok('V7.6 default: the stair-length slider exists, is enabled at 0.5 with its readout, the stair of room 17 has 2 rows (not 4) and nothing is written to the manifest', sLen && sLen.v === 0.5 && sLen.out === '0.5' && !sLen.dis && sLen.vis && scL.len === 0.5 && scL.rows.join() === '2' && !('stage5' in b), { sLen, scL, b: b.stage5 });
  await setSlider('#s-s5StairLen', 1); scL = await slScene(); const hL1 = await hashCanvas(); b = await vb();
  ok('stair length 1 (the DAC stair): 4 rows, the scene does not report a cut, more rail, another picture and { stairLen: 1 } is the only key written', scL.len === undefined && scL.rows.join() === '4' && hL1 !== hL0 && JSON.stringify(b.stage5) === '{"stairLen":1}', { scL, hL0, hL1, b: b.stage5 });
  const rails4 = scL.rails; await setSlider('#s-s5StairLen', 0.75); scL = await slScene(); const hL2 = await hashCanvas(); b = await vb();
  ok('stair length 0.75: 3 rows, the rails are between the 2-row and the 4-row ones (they follow the stair) and { stairLen: 0.75 } is written', scL.rows.join() === '3' && scL.len === 0.75 && scL.rails < rails4 && hL2 !== hL1 && hL2 !== hL0 && JSON.stringify(b.stage5) === '{"stairLen":0.75}', { scL, rails4, hL0, hL1, hL2, b: b.stage5 });
  const rails3 = scL.rails; await setSlider('#s-s5StairLen', 0.25); scL = await slScene(); ok('stair length 0.25: 1 row and the shortest rail (the rail shrinks with the stair: it keeps the 3 cells of height, so it is not proportional)', scL.rows.join() === '1' && scL.rails < rails3 && scL.rails > 0, { scL, rails3, rails4 });
  await setSlider('#s-s5StairLen', 0.5); const hL3 = await hashCanvas(); b = await vb(); ok('stair length back to 0.5: the same pixels as the default and no stage5 key', hL3 === hL0 && !('stage5' in b), { hL0, hL3, b: b.stage5 });
  const blkL = { mode: 'stage5', camera: 's5', stage5: { stairLen: 1 } };
  await ev((v) => { window.__evo.applyViewerBlock(v); window.__evo.redraw(); }, blkL); await idle(); await idle(); sLen = await slv('s5StairLen'); const hL4 = await hashCanvas(); scL = await slScene();
  ok('applying a block with stairLen 1 restores the slider (control, readout) and the 4-row stair', sLen.v === 1 && sLen.out === '1' && scL.rows.join() === '4' && hL4 === hL1, { sLen, scL, hL1, hL4 });
  await ev((v) => { const o = Object.assign({}, v); delete o.stage5; window.__evo.applyViewerBlock(o); window.__evo.redraw(); }, blkL); await idle(); await idle(); sLen = await slv('s5StairLen'); const hL5 = await hashCanvas();
  ok('a block without stage5 applies 0.5 (a manifest saved before V7.6: the stairs open shorter) and the default pixels', sLen.v === 0.5 && hL5 === hL0, { sLen, hL0, hL5 });
  await setSlider('#s-s5StairLen', 1); await ev(() => window.__evo.setMode('stage')); await idle(); await ev(() => window.__evo.setMode('stage5')); await idle(); await idle(); await idle(); sLen = await slv('s5StairLen');
  ok('entering the mode again resets the slider to 0.5 (control, readout)', sLen.v === 0.5 && sLen.out === '0.5', sLen);
  for (const m of ['terrain', 'rooms', 'stage', 'curves']) { await ev((m) => window.__evo.setMode(m), m); await idle(); const a1 = await slv('s5StairLen'); ok(`mode "${m}" does not offer the stair-length slider`, a1 === null || a1.vis === false, a1); }
  ok('no page error', a.errs.length === 0, a.errs.slice(0, 3));
  console.log(`\n${pass} passed, ${fail} failed`); await a.browser.close(); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
