/* STAGE 5 (mode 7), V3 "DEPTH PASS" scheduler: what the page needs around src/s5/depth.js, and nothing else.
   One controller per page. It owns, per scene, the prepared room (E.s5.depth.prepare) and the finished frames of the poses already seen, and it runs the pass as a TIME-SLICED job: E.s5.depth.fxGen is a generator, a slice
   drives it for about SLICE_MS and gives the thread back, so the page never blocks (the frame of the biggest room costs 1.1-1.6 s in Node, README 1.4). It is the same pass as the monolithic E.s5.depth.fx (same bytes).
     const c = E.s5.depthview.create({ onFrame })           // onFrame() = a frame finished: redraw
     c.request(sc, flat, tx, ty, light, hero, opts)  -> { w, h, rgba, ... } (opts.base 0-1, V11: the strength of the effect at the foot of the walls, 1 = as before; opts.nearest, V6)  [the old signature: (hero = optional [cx, cy] tile of the A1 hero, V4: a new hero tile is a new input) when that pose is ready, else null (a job runs; the pose of the request is served first, the other poses of the grid are prefetched when the page is idle)
     c.status()  -> { busy, key, ms, lastMs, frames }       c.pending() -> the pose of the last request is not ready      c.cancel()      c.dispose()
   The pose is one of the GRID = x in {-1, 0, 1} by y in {-1, 0} (the poses of the mock: left, base, right and up, plus the two up diagonals; 6 frames = 20 MB for the biggest room); `poseOf(nx, ny)` maps a pointer in [-1, 1]^2.
   The scene and the flat paint are read, never written. Nothing here touches the DAC chain. */
(function (E) {
  'use strict';
  const NS = E.s5 = E.s5 || {};
  const DV = NS.depthview = {};
  const HYP = DV.HYP = {
    SLICE_MS: 16,                          // one slice of the generator: one display frame (the browser spaces the timers by 4 ms after a few, so a slice of 10 ms would spend a third of the time waiting)
    KW: { core: 0.55, bl: [8, 24], ao: 0.8, ao_s: 10, fog: 0.5, edges: true, fast: true },   // a1_run.py + the fast blurs of the page (README 1.4); `light` is the slider (D7)
    LIGHT: 0.4,                            // the backlight of the mock, the default of the slider
    FRAMES_MAX: 6,                         // finished frames kept per scene = the grid
    MAQ_STATES: 4                          // P5: the prepared windows of the maqueta kept (room x K x gain), the last used ones: a state holds up to 12 frames of one window
  };
  const GRID = DV.GRID = [[0, 0], [-1, 0], [1, 0], [0, -1], [-1, -1], [1, -1]];            // base first: it is what the page shows before the pointer moves
  const poseKey = (tx, ty) => tx + ',' + ty;
  /* the pointer (nx, ny in [-1, 1], 0 = centre of the panel, y down) -> the nearest pose of the grid: left / middle / right thirds, and the top third = up */
  /* V6 RELIEF (opt-in third argument, the legacy map above is unchanged): a CONTINUOUS pose, quantised to POSE_STEP, over a wider range (x +-1.5, y -1 up .. +0.5 down), so the plane follows the pointer instead of jumping between three
     places and sticking at the limit; a small dead zone around the centre is the base pose; past the panel the pose stays at the limit (clamped, never extrapolated) */
  const POSE = HYP.POSE = { STEP: 0.5, X: 1.5, UP: 1, DOWN: 0.5 };
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  DV.poseOf = function (nx, ny, wide) {
    if (wide) { const tx = cl(Math.round(nx * POSE.X / POSE.STEP), -POSE.X / POSE.STEP, POSE.X / POSE.STEP) * POSE.STEP,
      ty = ny < 0 ? cl(Math.round(ny * POSE.UP / POSE.STEP), -POSE.UP / POSE.STEP, 0) * POSE.STEP : ny > 0.35 ? POSE.DOWN : 0; return [tx + 0, ty + 0]; }       // (+ 0: no -0)
    const tx = nx < -1 / 3 ? -1 : nx > 1 / 3 ? 1 : 0, ty = ny < -1 / 3 ? -1 : 0; return [tx, ty]; };

  DV.create = function (o) {
    o = o || {}; const onFrame = o.onFrame || (() => {}), sceneState = new WeakMap(); let job = null, timer = 0, want = null, disposed = false;
    // one state per scene AND hero tile (V4: the hero is part of the A1 input, so a hero on another tile is another input); the old state of a scene is dropped when its hero moves (a state holds up to 6 frames, 20 MB for the biggest room)
    const stateOf = (sc, flat, hero, hsc) => { const hk = (hero ? hero[0] + ',' + hero[1] : '') + (hsc && hsc !== 1 ? '|s' + hsc : ''), cur = sceneState.get(sc); let s = cur && cur.hk === hk ? cur : null;
      if (!s) { const D = NS.depth, inp = D.input(sc, flat, hero || (hsc && hsc !== 1) ? Object.assign({}, hero ? { heroTile: hero } : null, hsc && hsc !== 1 ? { heroScale: hsc } : null) : null); s = { sc, hk, rm: D.prepare(inp), frames: new Map(), lastKey: '', stat: new Map(), lay: new Map(), flat }; sceneState.set(sc, s); }
      return s; };
    // P5 (the 5F maqueta): the A1 input is not read from a DAC scene but GIVEN by the page, one state per `maq.key` (room x K x gain); `maq = { key, K, input() }` (input builds the A1 input of the window, once). Same pass, same frames, same scheduler.
    const maqStates = new Map();
    const maqState = (maq) => { let s = maqStates.get(maq.key); if (s) { maqStates.delete(maq.key); } else { s = { sc: maq.key, hk: maq.key, rm: NS.depth.prepare(maq.input(), { K: maq.K }), frames: new Map(), lastKey: '', stat: new Map(), lay: new Map(), flat: null, maq: { sc: maq.sc || null, flat: maq.flat || null, prep: maq.prep || null } }; }   // P5b: sc / flat / prep = what the relief projection needs (E.s5.maqueta.depthin.projSrc); absent = the pass only
      maqStates.set(maq.key, s); while (maqStates.size > HYP.MAQ_STATES) maqStates.delete(maqStates.keys().next().value); return s; };
    const fkey = (tx, ty, light, base, ek) => poseKey(tx, ty) + '|' + light + (base < 1 ? '|b' + base : '') + (ek !== 1 ? '|e' + ek : '');   // V11: base 1 keeps the key of before; P5b: so does edge 1 (the lines of before)
    const kwOf = (light, base, ek) => Object.assign({}, HYP.KW, { light }, base < 1 ? { base } : null, ek !== 1 ? { edgeK: ek } : null);
    const skey = (base, ek) => 'still' + (base < 1 ? '|b' + base : '') + (ek !== 1 ? '|e' + ek : ''), fillKey = (base) => 'still' + (base < 1 ? '|b' + base : '') + '|fill';   // the fill frame has no edges and no AO: it does not depend on the edge strength
    const needFill = () => !!want && !!want.proj && NS.project.HYP.FILL === 'clean', ready = (s, base, ek) => s.stat.has(skey(base, ek)) && (!needFill() || s.stat.has(fillKey(base)));   // V17b: the fill frame (no edges, no AO) is a second static job, only when asked   // V17: the static layer is the pass at the centre pose without halo: one per scene and base
    const pickNext = () => { if (!want) return null; const s = want.state;
      if (want.still) return !s.stat.has(skey(want.base, want.ek)) ? { still: true, tx: 0, ty: 0 } : (needFill() && !s.stat.has(fillKey(want.base)) ? { still: true, fill: true, tx: 0, ty: 0 } : null);                                // V17 STILL SCENE: only the static layer is a job (the pose layer is cheap and synchronous), no grid prefetch
      if (!s.frames.has(fkey(want.tx, want.ty, want.light, want.base, want.ek))) return { tx: want.tx, ty: want.ty };                  // the pose the pointer is on
      for (const [tx, ty] of GRID) if (!s.frames.has(fkey(tx, ty, want.light, want.base, want.ek))) return { tx, ty };                  // then the rest of the grid, while the page is idle
      return null; };
    const step = () => { timer = 0; if (disposed) return;
      if (!job) { const nx = pickNext(); if (!nx) return; const s = want.state, light = want.light, base = want.base, ek = want.ek; const st = !!nx.still; job = { s, light: st ? 0 : light, base, ek, still: st, fill: !!nx.fill, tx: nx.tx, ty: nx.ty, t0: performance.now(), busyMs: 0, gen: NS.depth.fxGen(s.rm, nx.tx, nx.ty, nx.fill ? Object.assign(kwOf(0, base, 1), { edges: false, ao: 0 }) : kwOf(st ? 0 : light, base, ek)) }; }
      const t0 = performance.now(); let r; do { r = job.gen.next(); } while (!r.done && performance.now() - t0 < HYP.SLICE_MS); job.busyMs += performance.now() - t0;
      if (r.done && job.still) { const j = job; job = null; const fr = r.value; fr.pose = [0, 0]; fr.light = 0; fr.base = j.base; fr.ek = j.ek; fr.ms = j.busyMs; j.s.stat.set(j.fill ? fillKey(j.base) : skey(j.base, j.ek), fr); j.s.last = { key: skey(j.base, j.ek), ms: j.busyMs };
        if (want && want.still && want.state === j.s && want.base === j.base && (j.fill || want.ek === j.ek)) onFrame(); }
      else if (r.done) { const j = job; job = null; const fr = r.value, key = fkey(j.tx, j.ty, j.light, j.base, j.ek);
        fr.pose = [j.tx, j.ty]; fr.light = j.light; fr.base = j.base; fr.ek = j.ek; j.s.frames.set(key, fr); fr.ms = j.busyMs;
        // (two lights of the grid at most; V6: the poses of the base grid in the light on the panel are never the victim, the finer poses go oldest first)
        while (j.s.frames.size > HYP.FRAMES_MAX * 2) { let v = null; for (const [k, f] of j.s.frames) if (!(f.light === j.light && f.base === j.base && f.ek === j.ek && GRID.some(([gx, gy]) => gx === f.pose[0] && gy === f.pose[1]))) { v = k; break; } j.s.frames.delete(v === null ? j.s.frames.keys().next().value : v); }
        j.s.last = { key, ms: j.busyMs };
        if (want && want.state === j.s && j.light === want.light && j.base === want.base && j.ek === want.ek && j.tx === want.tx && j.ty === want.ty) onFrame(); }
      else if (want && (want.state !== job.s || want.base !== job.base || (!job.fill && want.ek !== job.ek) || (job.still ? !want.still : (want.still || want.light !== job.light)))) job = null;                                   // the scene or the light changed: the pass in flight is for a state that is gone
      timer = setTimeout(step, 0); };
    const kick = () => { if (!timer && !disposed) timer = setTimeout(step, 0); };
    return {
      request(sc, flat, tx, ty, light, hero, opts) {
        const s = opts && opts.maq ? maqState(opts.maq) : stateOf(sc, flat, hero, opts && typeof opts.heroScale === 'number' ? opts.heroScale : 1); light = light === undefined ? HYP.LIGHT : light;
        const base = opts && typeof opts.base === 'number' && Number.isFinite(opts.base) ? Math.min(1, Math.max(0, opts.base)) : 1;   // V11: the strength of the effect at the foot of the walls (1 = as before)
        const still = !!(opts && opts.still);                                                                                    // V17 STILL SCENE (opt-in): the frame = the static layer + the pose layer (E.s5.still); `light` is the signed halo
        const proj = still && NS.still.HYP.MODEL !== 'shadow';                                                                    // V17b: the relief projection is the model of the still scene (MODEL 'shadow' = the V17 shadow and edge, a test flag)
        const ek = opts && typeof opts.edgeK === 'number' && Number.isFinite(opts.edgeK) ? Math.min(1, Math.max(0, opts.edgeK)) : 1;   // P5b: the strength of the dark J / C lines (1 = as before, 0 = none)
        want = { state: s, tx, ty, light, base, ek, still, proj };
        if (still) {
          if (job && (job.s !== s || job.base !== base || !job.still || (!job.fill && job.ek !== ek))) job = null;
          const sf = s.stat.get(skey(base, ek)) || null; kick(); if (!sf) return null;
          if (proj) { if (!ready(s, base, ek)) return null; const po = opts.proj || {}, hr = s.rm.inp.heroTile || [0, 0], lk = 'p|' + (po.mode || 'lean') + '|' + (po.k === undefined ? NS.project.HYP.K : po.k) + '|' + (po.reach === undefined ? NS.project.HYP.R0 : po.reach) + '|' + light + '|' + base + '|' + ek + '|' + NS.project.HYP.FILL + '|' + NS.project.HYP.COT + '|' + hr.join(',');
            let fr = s.lay.get(lk); if (!fr) { const t0 = performance.now(); const psc = s.maq ? s.maq.sc : sc, pfl = s.maq ? s.maq.flat : flat;   // P5b: the maqueta gives its own scene and flat (and the structure pixels, `prep`: the pillars and the frame the panel shows)
              if (!s.proj) s.proj = s.maq && s.maq.prep ? s.maq.prep(sf, s.rm) : NS.project.prepare(sc, flat, sf, s.rm); fr = NS.project.layer(psc, pfl, sf, s.rm, s.proj, light, { k: po.k, reach: po.reach, mode: po.mode, fill: s.stat.get(fillKey(base)) }); fr.ms = performance.now() - t0; fr.light = light; fr.base = base; s.lay.set(lk, fr); while (s.lay.size > 8) s.lay.delete(s.lay.keys().next().value); }
            s.last = { key: lk, ms: fr.ms }; return fr; }
          const lk = tx + ',' + ty + '|' + light + '|' + base + '|' + ek; let fr = s.lay.get(lk);
          if (!fr) { const t0 = performance.now(); fr = NS.still.layer(sc, flat, sf, s.rm, [tx, ty], light, { base, v0: opts.v0 }); fr.ms = performance.now() - t0; fr.light = light; fr.base = base; s.lay.set(lk, fr); while (s.lay.size > 8) s.lay.delete(s.lay.keys().next().value); }
          s.last = { key: lk, ms: fr.ms }; return fr; }
        if (job && (job.s !== s || job.light !== light || job.base !== base || job.ek !== ek || (!(job.tx === tx && job.ty === ty) && !s.frames.has(fkey(tx, ty, light, base, ek))))) job = null;   // a pass for a state that is gone, or a prefetch while the pose the pointer is on is not ready: the pointer first
        let fr = s.frames.get(fkey(tx, ty, light, base, ek)) || null;
        // V6 RELIEF (opt-in): while the asked pose is computed, serve the NEAREST READY pose of this light (the page never falls back to the flat scene once one frame exists); `status().exact` says whether the frame served is the asked one
        if (!fr && opts && opts.nearest) { let best = Infinity; for (const f of s.frames.values()) if (f.light === light && f.base === base) { const d = (f.pose[0] - tx) ** 2 + (f.pose[1] - ty) ** 2; if (d < best) { best = d; fr = f; } } }
        kick(); return fr; },
      status() { const s = want && want.state; if (want && want.still) { const ok = ready(s, want.base, want.ek); return { busy: !!job, key: job ? 'still' : null, lastMs: s.last ? s.last.ms : 0, frames: s.stat.size + s.lay.size, ready: ok ? 1 : 0, warps: s.rm._cache.size, exact: ok, still: true }; } return { busy: !!job || (!!want && !!pickNext()), key: job ? poseKey(job.tx, job.ty) : null, lastMs: s && s.last ? s.last.ms : 0, frames: s ? s.frames.size : 0, ready: s ? GRID.filter(([tx, ty]) => s.frames.has(fkey(tx, ty, want.light, want.base, want.ek))).length : 0, warps: s ? s.rm._cache.size : 0, exact: !!s && s.frames.has(fkey(want.tx, want.ty, want.light, want.base, want.ek)) }; },
      pending() { if (want && want.still) return !ready(want.state, want.base, want.ek); return !!want && !want.state.frames.has(fkey(want.tx, want.ty, want.light, want.base, want.ek)); },   // the pose the pointer is on is not ready yet (the prefetch of the rest of the grid does not count): what a test or the harness waits for
      room() { return want && want.state ? want.state.rm : null; },                                                                  // P5: the prepared room of the state the last request asked for (the page reads its Zh, Kc and keys for the info line)
      cancel() { job = null; want = null; if (timer) { clearTimeout(timer); timer = 0; } },
      dispose() { disposed = true; this.cancel(); }
    };
  };
})(window.EVO);
