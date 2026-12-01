/* STAGE 5 (mode 7), THE NAMESPACE (docs/crystallizers/07-stage5/README.md, plan V1-V5; rule of [U] 2026-11-30: "this cannot affect the other viewers, only the Stage 5 viewer"). Loaded AFTER src/s3/* and BEFORE the other src/s5 files.
   `window.EVO.s5` inherits from `window.EVO` (the shared tools that are not the DAC chain stay reachable, like E.s3) and it is the ONLY name this folder adds to `window.EVO`: no other mode reads it.
   The names of the original DAC chain (E.s3.CHAIN_NAMES: shape, rooms, roomTypes, pocket and the helpers src/shape.js exports) are TRAPS that throw when read through E.s5: mode 7 never calls the original chain (same seal as mode 3, stage_s3_sello_go.md).
   Mode 7 gets its shape from DAC3 (`E.s3.shape`, read-only for this folder) and consumes the OUTPUT as data. NOTHING of the original files is edited. */
(function (E0) {
  if (!E0.s3 || !E0.s3.CHAIN_NAMES) throw new Error('src/s5/ns.js must be loaded after src/s3/ns.js');
  const E = E0.s5 || (E0.s5 = Object.create(E0));
  for (const n of E0.s3.CHAIN_NAMES) Object.defineProperty(E, n, { configurable: true, enumerable: true,
    get() { throw new Error(`E.s5.${n}: mode 7 never calls the original DAC chain; read the DAC3 output (E.s3.shape) as data (src/s5/ns.js)`); },
    set(v) { Object.defineProperty(E, n, { value: v, writable: true, configurable: true, enumerable: true }); } });
})(window.EVO = window.EVO || {});
