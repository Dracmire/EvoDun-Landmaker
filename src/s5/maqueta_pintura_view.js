/* STAGE 5 (mode 7), 5F maqueta, P7 B5 "THE LAYER PANEL" (request of [U] 2026-12-09 22:50: "el pase de pinturas debe ser hecho por capas, y despues superpuestos como si fueran capas photoshop"): the viewer side of src/s5/maqueta_pintura.js (the painted stack) and
   src/s5/maqueta_pintura_prof.js (the depth layers). Page only (canvas, document); it adds NOTHING to the layers: it asks the two modules for them (the same code the Node export runs), turns every layer into a canvas and composes them with `globalAlpha` /
   `globalCompositeOperation` in the stack order, as a layer panel does. Session state only (no manifest key). The live depth pass of P5 is not used here: the depth layers are the converted combinations (c1_sutil, c2_base, c3_marcado).
   WORK IS LAZY AND SLICED: nothing is computed until the example is on the panel; the elements, groups and the painted stack are one job (a few seconds, the groups are one block), each depth combination is another (three whole-frame passes of A1, a generator
   sliced to 14 ms per turn) started only when it is chosen; `progress` says what is running. Presets: "Modelo 1 solo" = the FLAT STACK (P7.1, [U] 2026-12-10: the control is the same layers superposed, not a fused frame: its own job, one layer per slice, started only when the preset is chosen),
   "Pintura", "Pintura + profundidad", "Solo esta capa". `s.plano` says which stack the panel lists (the flat one or the painted / depth one). */
(function (E0) {
  const E = E0.s5; if (!E || !E.maqueta || !E.maqueta.pintura || !E.maqueta.pintura.prof) throw new Error('src/s5/maqueta_pintura_view.js must be loaded after src/s5/maqueta_pintura_prof.js');
  const M = E.maqueta, PT = M.pintura, PTP = PT.prof, V = PT.view = {}, MODE = { normal: 'source-over', multiply: 'multiply', screen: 'screen' }, BGC = 'rgb(' + E.paint.BG.join(',') + ')';
  V.PRESETS = [{ id: 'modelo1', label: 'Modelo 1 solo (control 4d)', tip: 'The flat STACK of the maqueta (the model 1 colours): the same layers as the painted stack, superposed, each with its eye, opacity and "solo", with no paint and no depth layer. Not a fused frame: the control of the painting.' },
    { id: 'pintura', label: 'Pintura', tip: 'The painted stack: every painted layer on, no depth layer.' },
    { id: 'profundidad', label: 'Pintura + profundidad', tip: 'The painted stack with the depth layers of the chosen combination (Base when none is chosen).' },
    { id: 'solo', label: 'Solo esta capa', tip: 'Only the layer chosen in the list (click the "solo" of a row).' }];
  V.COMBOS = [{ id: 'none', label: 'ninguna' }].concat(PT.COMBOS.map((c) => ({ id: c.id, label: c.nombre })));

  /* V.create(C, scU, F): the state of one panel. Nothing is computed yet. */
  V.create = function (C, scU, F) {
    return { ctx: PT.create(C, scU, F), C, scU, F, phase: 'idle', progress: '', error: null, ready: false, layers: [], byId: new Map(), combos: {}, combo: 'none', preset: 'pintura', plano: false, flat: null, solo: null, opts: {}, version: 0, compKey: '', comp: null, listeners: [], ms: {}, job: null, passMs: {} };
  };
  const notify = (s) => { s.version++; for (const f of s.listeners) f(s); };
  const canvasOf = (L) => { const cv = document.createElement('canvas'); cv.width = Math.max(1, L.w); cv.height = Math.max(1, L.h); if (L.w && L.h) cv.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(L.rgba.buffer, L.rgba.byteOffset, L.rgba.length), L.w, L.h), 0, 0); return cv; };
  const opt = (s, id) => s.opts[id] || (s.opts[id] = { visible: true, opacidad: 100 });
  const sliced = (gen, budget, done, fail) => { const step = () => { const t = performance.now(); try { let r; do { r = gen.next(); } while (!r.done && performance.now() - t < budget); if (r.done) done(r.value); else setTimeout(step, 0); } catch (e) { fail(e); } }; setTimeout(step, 0); };

  /* the jobs, one at a time (a queue of generators) */
  function* baseJob(s) {
    const ctx = s.ctx; let t = performance.now(); s.progress = 'elementos de la pintura…'; yield; ctx._els = PT.elements(ctx); s.ms.elements = performance.now() - t; t = performance.now(); s.progress = 'agrupando en capas (orden del pintor)…'; yield;
    ctx._plan = PT.groups(ctx, ctx._els); s.ms.groups = performance.now() - t; t = performance.now(); s.progress = 'pintando las capas…'; yield;
    s.fp = PT.paintFrame(ctx, ctx._els); const st = PT.stack(ctx, 'paint', ctx._plan); s.stack = st; s.paintComp = PT.compose(ctx, st.layers); s.ms.paint = performance.now() - t; t = performance.now(); yield;
    s.layers = st.layers.map((L) => { L.canvas = canvasOf(L); s.byId.set(L.id, L); return L; });
    s.ms.canvases = performance.now() - t; s.ready = true; s.progress = ''; s.phase = 'ready';
  }
  /* the flat stack: the same 87 layers (the plan of the painted stack) in the colours of the model 1 (PT.stack(ctx, 'flat')), one layer per slice (a one-layer plan gives the same raster as the whole stack; the test compares them) */
  function* flatJob(s) {
    const ctx = s.ctx, plan = ctx._plan, slot = s.flat = { status: 'running', layers: [], ms: 0 }, t0 = performance.now();
    for (let k = 0; k < plan.layers.length; k++) { s.progress = 'modelo 1 en capas: ' + (k + 1) + ' / ' + plan.layers.length + '…'; yield; const L = PT.stack(ctx, 'flat', { layers: [plan.layers[k]] }).layers[0]; L.id = 'plano_' + L.id; L.tipo = 'plano'; L.orden = k; L.canvas = canvasOf(L); s.byId.set(L.id, L); slot.layers.push(L); }
    slot.ms = performance.now() - t0; slot.status = 'ready'; s.progress = '';
  }
  function* comboJob(s, id) {
    const ctx = s.ctx, combo = PT.COMBOS.find((c) => c.id === id), slot = s.combos[id] = { status: 'running', layers: [], info: null, ms: {} }; let t = performance.now(); s.progress = 'profundidad ' + combo.nombre + ': geometría del cuadro…'; yield;
    const gen = PTP.combo(ctx, s.fp, combo); let r = gen.next(); while (!r.done) { s.progress = 'profundidad ' + combo.nombre + ': pase A1 ' + ((r.value && r.value.phase) || '…'); yield; r = gen.next(); }
    const res = r.value; slot.ms.pass = performance.now() - t; t = performance.now(); s.progress = 'profundidad ' + combo.nombre + ': descomponiendo en capas…'; yield;
    const dec = PTP.decompose(ctx, s.stack.layers, s.fp, res, combo, s.paintComp.owner); slot.layers = dec.layers; for (const L of dec.layers) { L.canvas = canvasOf(L); s.byId.set(L.id, L); }
    slot.stats = dec.stats; slot.info = res.info; slot.all = [];
    s.stack.layers.forEach((P, k) => { slot.all.push(P); for (const d of dec.layers) if (d.capaIndex === k && !d.ajuste) slot.all.push(d); for (const d of dec.layers) if (d.capaIndex === k && d.ajuste) slot.all.push(d); });
    slot.ms.decompose = performance.now() - t; slot.status = 'ready'; s.progress = '';
  }
  /* V.ensure(s, wantCombo): starts what is missing, in order; calls the listeners on every state change */
  V.ensure = function (s, want) {
    if (s.job || s.error) return; let gen = null, label = '';
    if (!s.ready) { gen = baseJob(s); label = 'base'; s.phase = 'base'; } else if (s.plano && !s.flat) { gen = flatJob(s); label = 'plano'; s.phase = 'plano'; } else if (want && want !== 'none' && (!s.combos[want] || s.combos[want].status === 'idle')) { gen = comboJob(s, want); label = want; s.phase = want; }
    if (!gen) return; s.job = label; const t0 = performance.now(); notify(s);
    sliced((function* () { for (const _ of gen) { notify(s); yield; } })(), 14, () => { s.job = null; s.passMs[label] = performance.now() - t0; notify(s); V.ensure(s, s.wantCombo); }, (e) => { s.job = null; s.error = String(e && e.message || e); s.progress = ''; if (s.combos[want]) s.combos[want].status = 'error'; notify(s); });
  };
  /* the combination the state needs (null = none): the radio, unless the preset shows no depth */
  V.wanted = (s) => (s.plano || s.combo === 'none' ? null : s.combo);
  /* the layers of the stack now, bottom to top (the painted layers; with a ready combination its depth layers sit right above their painted layer) */
  V.stackOf = (s, combo) => (combo && combo !== 'none' && s.combos[combo] && s.combos[combo].status === 'ready' ? s.combos[combo].all : s.layers);
  V.order = (s) => (s.plano ? (s.flat && s.flat.status === 'ready' ? s.flat.layers : []) : V.stackOf(s, V.wanted(s)));
  const go = (s) => { s.wantCombo = V.wanted(s); V.ensure(s, s.wantCombo); notify(s); };
  V.setPreset = function (s, id) { s.preset = id; s.plano = id === 'modelo1'; if (id === 'pintura') s.combo = 'none'; else if (id === 'profundidad' && s.combo === 'none') s.combo = 'c2_base'; go(s); };
  V.setCombo = function (s, id) { s.plano = false; s.combo = id; if (id === 'none') { if (s.preset === 'profundidad') s.preset = 'pintura'; } else if (s.preset === 'pintura' || s.preset === 'modelo1') s.preset = 'profundidad'; go(s); };
  V.setSolo = function (s, id) { s.solo = id; s.preset = 'solo'; go(s); };

  /* the composite canvas (Wp x Hp) of the current state; cached by a key of everything that changes it */
  V.paint = function (s) {
    if (!s.ready) return null; const ctx = s.ctx, list = V.order(s), key = [s.preset, s.plano ? 'plano' : '', s.combo, s.solo, list.length, (list[0] || {}).id, (list[list.length - 1] || {}).id, list.map((L) => { const o = opt(s, L.id); return (o.visible ? 1 : 0) + ':' + o.opacidad + ':' + L.modo; }).join(',')].join('|');
    if (s.comp && s.compKey === key) return s.comp; const cv = s.comp || (s.comp = document.createElement('canvas')); cv.width = ctx.Wp; cv.height = ctx.Hp; const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = false; g.fillStyle = BGC; g.fillRect(0, 0, cv.width, cv.height);
    for (const L of list) { const o = opt(s, L.id); if (!o.visible || (s.preset === 'solo' && L.id !== s.solo)) continue; if (L.w && L.h) { g.globalAlpha = o.opacidad / 100; g.globalCompositeOperation = MODE[L.modo] || 'source-over'; g.drawImage(L.canvas, L.x0, L.y0); } }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; s.compKey = key; return cv;
  };
  /* V.render(cv, s, view, O): the composite on the panel (fit + zoom + pan, nearest neighbour), the same placement as E.s5.maqueta.depthin.render */
  V.render = function (cv, s, view) {
    const t0 = performance.now(); view = view || {}; const dpr = window.devicePixelRatio || 1, pw = cv.clientWidth, ph = cv.clientHeight; if (cv.width !== (pw * dpr | 0) || cv.height !== (ph * dpr | 0)) { cv.width = pw * dpr; cv.height = ph * dpr; }
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); const bg = g.createLinearGradient(0, 0, 0, ph); bg.addColorStop(0, '#2a2540'); bg.addColorStop(1, '#171424'); g.fillStyle = bg; g.fillRect(0, 0, pw, ph);
    const img = V.paint(s), w = s.ctx.Wp, h = s.ctx.Hp, fit = E.paint.fit(w, h, pw, ph), z = Math.max(0.1, view.zoom || 1), sc = fit.scale * z, x = (pw - w * sc) / 2 + (view.panX || 0), y = (ph - h * sc) / 2 + (view.panY || 0);
    g.imageSmoothingEnabled = false; g.drawImage(img, Math.round(x), Math.round(y), Math.round(w * sc), Math.round(h * sc)); return { w, h, scale: sc, ms: performance.now() - t0 };
  };
  /* the pixels of the composite (RGBA, the frame) for the tests */
  V.pixels = function (s) { const cv = V.paint(s); return cv.getContext('2d').getImageData(0, 0, cv.width, cv.height); };
})(window.EVO);
