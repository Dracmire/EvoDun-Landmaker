// node test_camara.js : control table and round trip of camara.js (no dependencies).
const { camara, JUEGOS } = require('./camara.js');
const cams = [JUEGOS.ot2, JUEGOS.dq3, JUEGOS.lal, JUEGOS.cocinero];
const TABLE = [ // world point, then screen px for OT2, DQ3, LaL, cocinero (ver = 0,0)
  [[0, 0, 0], [389.5, 292], [389.5, 292], [389.5, 292], [389.5, 292]],
  [[4, 0, 3], [553.75, 231.93], [560.83, 235.01], [569.38, 242.53], [565.8, 226.43]],
  [[-4, 0, -1.5], [174.72, 331.27], [180.38, 326.78], [186.27, 319.94], [183.92, 330.23]],
  [[0, 2, 0], [389.5, 199.3], [389.5, 201.05], [389.5, 199.28], [389.5, 203.99]],
  [[-4, 3.5, 3], [220.01, 91.83], [207.85, 88.63], [205.44, 90.22], [204.89, 81.53]],
];
let max = 0, n = 0;
const check = (C, p, e) => { const q = C.fwd(p); max = Math.max(max, Math.abs(q[0] - e[0]), Math.abs(q[1] - e[1])); n++; };
for (const [p, ...exp] of TABLE) exp.forEach((e, i) => check(camara(cams[i]), p, e));
const side = camara(Object.assign({}, JUEGOS.ot2, { f2: 1 }));
check(side, [4, 0, 3], [405.57, 133.35]); check(side, [-4, 0, -1.5], [157.64, 263.41]);
let rt = 0, m = 0;
for (const c of cams) for (const f2 of [0, 1]) for (const f1 of [c.f1, 0]) {
  const C = camara(Object.assign({}, c, { f1, f2 }));
  for (let x = -6; x <= 6; x += 1.5) for (let z = -3; z <= 6; z += 1.5) for (const h of [0, 2]) {
    const s = C.fwd([x, h, z]), q = C.toFloor(s[0], s[1], h);
    if (!q) continue;
    rt = Math.max(rt, Math.hypot(q[0] - x, q[2] - z)); m++;
  }
}
console.log('table: ' + n + ' cases, max difference ' + max.toFixed(3) + ' px (tolerance 0.05)');
console.log('round trip: ' + m + ' points, max error ' + rt.toExponential(2) + ' units (limit 1e-6)');
process.exit(max <= 0.05 && rt < 1e-6 ? 0 : 1);
