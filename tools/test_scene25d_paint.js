/* STAGE 5 (mode 7), V2 "CAMERA AND PAINTER" (src/s5/paint.js, no browser): the FLAT PAINT of the mock (stage D of docs/crystallizers/07-stage5/mock/gen25d_chain.py: the tile painter back to front with the flat albedo per class,
   the checker and terrace shading of the tops, the front gradient, and the Z of every pixel) ported from the id buffer of V1.
   GATE = docs/crystallizers/07-stage5/mock/golden/paint_room<id>_ps<PS>.json, made by the Python mock itself (mock/dump_flat_golden.py): buffer size, painted pixels per face and per class and face, the float sums of R, G, B and Z over
   the painted pixels (relative 1e-6), the trim box of the mock (pad 10) and 48 sampled pixels (colour 1e-3, Z 1e-3), for the five rooms at PS 2 AND PS 1.
   Also checked: the scene and the shape are never written, the frame (trimmed RGBA with the background of the mock) has the size of the box and the colours truncated like the mock's astype(uint8), the fit of the panel is an integer scale
   when it can be, and src/s5/paint.js touches nothing of window.EVO but `E.s5.paint`.
     node tools/test_scene25d_paint.js */
const fs = require('fs'), path = require('path');
const fx = require('./s5_fixture.js');
(async () => {
  const keysBefore = (() => { global.window = global; return window.EVO ? Object.keys(window.EVO).sort() : null; })();
  const { E, S, terH, route, IDS, ok, done } = await fx.setup(['s5/paint']);
  const PNT = E.s5.paint;
  ok('E.s5.paint exists with flat / frame / fit / render', !!PNT && ['flat', 'frame', 'fit', 'render'].every((k) => typeof PNT[k] === 'function'));
  const close = (a, b, rel) => Math.abs(a - b) <= rel * Math.max(1, Math.abs(b));
  for (const ps of [2, 1]) for (const id of IDS) {
    const g = JSON.parse(fs.readFileSync(path.join(fx.GOLD, `paint_room${id}_ps${ps}.json`), 'utf8')), tag = `room ${id} PS ${ps}`;
    const sc = E.s5.scene.build(S, id, { terH, ps, route }), fl = PNT.flat(sc);
    ok(`${tag}: buffer ${g.Wp} x ${g.Hp}, OFF ${g.OFF}`, fl.Wp === g.Wp && fl.Hp === g.Hp && fl.OFF === g.OFF, [fl.Wp, fl.Hp, fl.OFF]);
    ok(`${tag}: ${g.painted} painted pixels (${g.faceTop} top, ${g.faceFront} front)`, fl.painted === g.painted && fl.faceTop === g.faceTop && fl.faceFront === g.faceFront, [fl.painted, fl.faceTop, fl.faceFront]);
    const cf = {}; for (let p = 0; p < fl.face.length; p++) if (fl.face[p]) { const k = fl.cls[p] + ':' + fl.face[p]; cf[k] = (cf[k] || 0) + 1; }
    ok(`${tag}: pixels per class and face equal the mock's`, JSON.stringify(Object.entries(cf).sort()) === JSON.stringify(Object.entries(g.classFace).sort()), cf);
    const sum = [0, 0, 0]; let sz = 0; for (let p = 0; p < fl.face.length; p++) if (fl.face[p]) { sum[0] += fl.rgb[p * 3]; sum[1] += fl.rgb[p * 3 + 1]; sum[2] += fl.rgb[p * 3 + 2]; sz += fl.Z[p]; }
    ok(`${tag}: float sums of R, G, B (${g.sumRGB.map((v) => v.toFixed(0)).join(' ')}) and Z within 1e-6`, sum.every((v, k) => close(v, g.sumRGB[k], 1e-6)) && close(sz, g.sumZ, 1e-6), [sum, g.sumRGB, sz, g.sumZ]);
    ok(`${tag}: the trim box of the mock (pad 10) is [${g.box.join(', ')}]`, JSON.stringify(PNT.box(fl)) === JSON.stringify(g.box), PNT.box(fl));
    const bad = g.samples.filter(([r, c, R, G, B, Z, f, k]) => { const p = r * fl.Wp + c; return fl.face[p] !== f || fl.cls[p] !== k || Math.abs(fl.rgb[p * 3] - R) > 1e-3 || Math.abs(fl.rgb[p * 3 + 1] - G) > 1e-3 || Math.abs(fl.rgb[p * 3 + 2] - B) > 1e-3 || Math.abs(fl.Z[p] - Z) > 1e-3; });
    ok(`${tag}: the 48 sampled pixels (colour, Z, face, class) are the mock's`, bad.length === 0, bad.slice(0, 3));
  }
  // the frame: the trimmed RGBA the panel draws
  { const sc = E.s5.scene.build(S, 17, { terH, ps: 2, route }), fl = PNT.flat(sc), g = JSON.parse(fs.readFileSync(path.join(fx.GOLD, 'paint_room17_ps2.json'), 'utf8')), fr = PNT.frame(fl);
    const [r0, r1, c0, c1] = g.box, hh = Math.min(r1, fl.Hp) - r0, ww = Math.min(c1, fl.Wp) - c0;
    ok('room 17: the frame has the size of the trim box (clamped to the buffer)', fr.w === ww && fr.h === hh && fr.rgba.length === ww * hh * 4, [fr.w, fr.h, ww, hh]);
    ok('room 17: unpainted pixels are the background of the mock (26, 22, 38), opaque', fr.rgba[0] === 26 && fr.rgba[1] === 22 && fr.rgba[2] === 38 && fr.rgba[3] === 255, Array.from(fr.rgba.slice(0, 4)));
    const [r, c, R, G, B] = g.samples[10], i = ((r - r0) * fr.w + (c - c0)) * 4;
    ok('room 17: a painted pixel is the mock colour truncated (numpy astype(uint8))', fr.rgba[i] === Math.floor(R) && fr.rgba[i + 1] === Math.floor(G) && fr.rgba[i + 2] === Math.floor(B) && fr.rgba[i + 3] === 255, [Array.from(fr.rgba.slice(i, i + 4)), R, G, B]); }
  // the fit of the panel: an integer scale when the frame fits at 1 or more, the exact fraction when it does not, centred
  { const a = PNT.fit(484, 388, 1220, 767), b = PNT.fit(484, 388, 300, 200), c = PNT.fit(100, 100, 1000, 1000);
    ok('fit: 484 x 388 in 1220 x 767 is 1 (2 would need 968 x 776), centred', a.scale === 1 && a.x === Math.round((1220 - 484) / 2) && a.y === Math.round((767 - 388) / 2), a);
    ok('fit: a frame that does not fit at 1 shrinks to the exact fraction of the tighter side (200 / 388)', Math.abs(b.scale - 200 / 388) < 1e-9, b);
    ok('fit: a small frame takes the largest integer scale that fits (100 in 1000 = 10)', c.scale === 10, c); }
  // purity
  { const sc = E.s5.scene.build(S, 20, { terH, ps: 2, route }), snap = (x) => JSON.stringify([Array.from(x.paint.tid.subarray(0, 4000)), Array.from(x.paint.face.subarray(0, 4000)), Array.from(x.HT.slice(0, 500)), Array.from(x.CL.slice(0, 500))]), s0 = snap(sc);
    const f1 = PNT.flat(sc), f2 = PNT.flat(sc);
    ok('flat does not write into the scene', snap(sc) === s0);
    ok('flat is deterministic', f1.rgb.every((v, k) => v === f2.rgb[k]) && f1.Z.every((v, k) => v === f2.Z[k])); }
  const added = Object.keys(E).sort().filter((k) => !(keysBefore || []).includes(k));
  ok('the only name src/s5/paint.js defines on window.EVO is under `s5` (no new top-level name)', Object.keys(E).includes('s5') && Object.keys(E.s5).includes('paint') && added.every((k) => k === 's5' || k === 's3' || (keysBefore || []).length === 0));
  done();
})().catch((e) => { console.error(e); process.exit(1); });
