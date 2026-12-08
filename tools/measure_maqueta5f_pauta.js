/* STAGE 5, 5F maqueta, P2 "THE PAUTA" (request of [U] 2026-12-08, README of 07-stage5 section 1.29): SCALE AND OCCUPATION (1.1) and VISIBILITY OF THE WALLS (1.2) measured on the converted maqueta (`proto_maqueta_5f_capas`, row `fondo`, with the fill and the pit).
   `node tools/measure_maqueta5f_pauta.js [OUTDIR [RAWDIR]]`: OUTDIR (default docs/crystallizers/07-stage5/proto_maqueta_5f/pauta) gets pauta.json and one CSV per table; RAWDIR (default /tmp/evo_pauta_raw, NOT in the repo) gets the frame as .rgba (+ .json) and
   captures.json (the rectangles and hero markers), which tools/maqueta_pauta_shots.py turns into the PNGs of OUTDIR. Definitions: tools/maqueta_pauta.js. It measures; it decides nothing. */
'use strict';
const fs = require('fs'), path = require('path'), X = require('./maqueta_capas_checks.js'), P = require('./maqueta_pauta.js');
const csv = (rows, cols) => [cols.join(',')].concat(rows.map((r) => cols.map((c) => { const v = typeof c === 'function' ? c(r) : r[c]; return v === null || v === undefined ? '' : String(v).includes(',') ? '"' + v + '"' : v; }).join(','))).join('\n') + '\n';
exports.CAPTURE_GROUPS = ['Y10', 'Y11', 'X4', 'X5', 'X6'];
exports.biggest = (R) => R.groups.slice().sort((a, b) => b.px - a.px || a.id - b.id)[0];
/* the text of pauta.json: a function of the measure only (no time, no path): two runs give the same bytes */
exports.json = (R) => { const J = P.toJSON(R); J.meta.note = 'measures, no thresholds, no verdicts; definitions in tools/maqueta_pauta.js and README 07-stage5 1.29'; const b = exports.biggest(R); J.meta.biggestGroup = { id: b.id, name: b.name, px: b.px }; return JSON.stringify(J, null, 1) + '\n'; };
exports.run = async function (OUT, RAW) {
  fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(RAW, { recursive: true });
  const ctx = await X.setup(), t0 = Date.now(), R = P.measure(ctx), ms = Date.now() - t0, J = P.toJSON(R);
  const sub = (o) => (o ? `${o.min}/${o.median}/${o.max}` : '');
  const biggest = exports.biggest(R); fs.writeFileSync(path.join(OUT, 'pauta.json'), exports.json(R));
  fs.writeFileSync(path.join(OUT, 'groups.csv'), csv(R.groups, ['id', 'name', 'cells', 'px', (r) => r.bboxPx && r.bboxPx[0], (r) => r.bboxPx && r.bboxPx[1], 'maxDist', 'widthCells', 'widthH', (r) => `${r.centre.x} ${r.centre.y}`, (r) => `${r.side.x} ${r.side.y}`, (r) => (r.side.sides.length ? r.side.sides.join(' | ') : 'diagonal only')]).replace(/^.*\n/, 'id,name,cells,floor_px,bbox_w_px,bbox_h_px,max_dist_cells,width_cells,width_H,centro_xy,pegado_xy,pegado_sides\n'));
  fs.writeFileSync(path.join(OUT, 'occupancy.csv'), csv(R.occupancy, ['group', 'name', 'pos', (r) => r.cell.join(' '), 'f', (r) => r.screen.w, (r) => r.screen.h, 'screenPx', 'same', 'other', 'wall', 'pit', 'void', 'outside', (r) => r.pct.same, (r) => r.pct.other, (r) => r.pct.wall, (r) => r.pct.pit, (r) => r.pct.void, (r) => r.pct.outside, 'heroPx', 'heroOverScreen']).replace(/^.*\n/, 'group,name,pos,cell_xy,f,screen_w,screen_h,screen_px,same_px,other_px,wall_px,pit_px,void_px,outside_px,same_pct,other_pct,wall_pct,pit_pct,void_pct,outside_pct,hero_px,hero_over_screen\n'));
  fs.writeFileSync(path.join(OUT, 'scale.csv'), csv(R.scale, ['group', 'name', 'f', 'screenW', 'screenH', 'screensWide', 'screensTall', 'widthH']).replace(/^.*\n/, 'group,name,f,screen_w_px,screen_h_px,screens_wide,screens_tall,width_H\n'));
  fs.writeFileSync(path.join(OUT, 'pairs.csv'), csv(R.pairs, ['pair', 'n', 'open', 'hard', 'rail', 'pctOpen', 'pctHard', (r) => sub(r.width), (r) => sub(r.widthHard), (r) => sub(r.heightCells), (r) => sub(r.heightH)]).replace(/^.*\n/, 'pair,n,open,hard,rail,pct_open,pct_hard,width_min/median/max,width_hard_min/median/max,height_cells_min/median/max,height_H_min/median/max\n'));
  fs.writeFileSync(path.join(OUT, 'covered.csv'), csv(R.covered, ['id', 'name', 'cells', 'visible', (r) => Math.round(r.area), 'pctCovered', 'zero']).replace(/^.*\n/, 'id,name,cells,visible_px,area_px,pct_covered,cells_zero_visible_px\n'));
  // the raw frame and the capture spec for the PNGs
  const fr = R._frame, box = fr.box, wr = (name, w, h, rgba) => { fs.writeFileSync(path.join(RAW, name + '.rgba'), Buffer.from(rgba.buffer, rgba.byteOffset, rgba.byteLength)); fs.writeFileSync(path.join(RAW, name + '.json'), JSON.stringify({ w, h })); };
  wr('frame', fr.w, fr.h, fr.rgba);
  const nameId = Object.fromEntries(R.groups.map((g) => [g.name, g.id])), want = exports.CAPTURE_GROUPS.slice(); if (!want.includes(biggest.name)) want.push(biggest.name);
  const caps = { origin: [box[2], box[0]], frame: [fr.w, fr.h], H_px: R.meta.H_px, heroMarker: R.meta.heroMarker, f: P.F, groups: want.map((nm) => ({ name: nm, id: nameId[nm], biggest: nm === biggest.name, shots: R.occupancy.filter((o) => o.group === nameId[nm]).map((o) => ({ pos: o.pos, f: o.f, screen: o.screen, feet: o.feet, cell: o.cell })) })),
    table: R.pairs.filter((r) => ['4-5', '5-6', '4-6'].includes(r.pair)), pairNames: 'X4=4, X5=5, X6=6' };
  fs.writeFileSync(path.join(RAW, 'captures.json'), JSON.stringify(caps));
  return { R, J, ms, biggest, ctx }; };
if (require.main === module) (async () => {
  const OUT = process.argv[2] || path.join(__dirname, '../docs/crystallizers/07-stage5/proto_maqueta_5f/pauta'), RAW = process.argv[3] || '/tmp/evo_pauta_raw';
  const { J, ms, biggest } = await exports.run(OUT, RAW); console.log('pauta ok', ms + ' ms', 'groups', J.groups.length, 'pairs', J.pairs.length, 'biggest', biggest.name, biggest.px, '->', OUT); })().catch((e) => { console.error(e); process.exit(1); });
