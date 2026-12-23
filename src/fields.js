/* Channels as fields: decoded PNG -> R,G,B,A,H,S,V planes -> roles (numeric / categorical / graded).
   Pure functions, no DOM. */
(function (E) {
  const HUE_GAP = 4;    // degrees: occupied hue bins further apart than this start a new cluster
  const TOL_CAP = 5;    // degrees: hue tolerance never exceeds this (and is 1/4 of the id spacing if smaller)
  const MAX_IDS = 256;
  const BINS = 720;     // hue histogram, 0.5 degree per bin

  E.CHANNELS = ['R', 'G', 'B', 'A', 'H', 'S', 'V'];
  /* [role, kind]: numeric = height-like, categorical = ids (0 = outside), graded = 0..1 mask */
  E.ROLES = [['elevation', 'numeric'], ['zone', 'categorical'], ['edge', 'categorical'], ['path', 'graded'], ['vegetation', 'graded'], ['poi', 'graded']];
  E.RESERVED_ROLES = ['area', 'room']; // accepted in the pack format, not used yet
  E.ELEVATION_SCALE = 1000;            // baked convention: grey = height / 1000

  /* Same algorithm as UnityEngine.Color.RGBToHSV (h, s, v in 0..1). */
  E.rgbToHsv = function (r, g, b, out) {
    let off, dom, c1, c2;
    if (b > g && b > r) { off = 4; dom = b; c1 = r; c2 = g; }
    else if (g > r) { off = 2; dom = g; c1 = b; c2 = r; }
    else { off = 0; dom = r; c1 = g; c2 = b; }
    let h = 0, s = 0;
    if (dom !== 0) {
      const diff = dom - (c1 > c2 ? c2 : c1);
      if (diff !== 0) { s = diff / dom; h = off + (c1 - c2) / diff; } else h = off + (c1 - c2);
      h /= 6;
      if (h < 0) h += 1;
    }
    out[0] = h; out[1] = s; out[2] = dom;
    return out;
  };

  function flipRows(a, W, H) {
    for (let y = 0; y < H >> 1; y++) {
      const t = a.slice(y * W, y * W + W);
      a.copyWithin(y * W, (H - 1 - y) * W, (H - y) * W);
      a.set(t, (H - 1 - y) * W);
    }
  }

  /* dec: result of E.decodePng. Returns { width, height, max, ch: {R,G,B,A,H,S,V} } with planes in 0..1.
     Grey images give R=G=B; palette images are expanded to RGBA. */
  E.imageChannels = function (dec, flipY) {
    const { width: W, height: H, colorType: ct, channels: c } = dec, n = W * H;
    const mk = (src, m) => { const o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = src[i] / m; return o; };
    const ones = () => new Float32Array(n).fill(1);
    let R, G, B, A, max = dec.max;
    if (ct === 0) { R = G = B = mk(c[0], max); A = ones(); }
    else if (ct === 4) { R = G = B = mk(c[0], max); A = mk(c[1], max); }
    else if (ct === 2) { R = mk(c[0], max); G = mk(c[1], max); B = mk(c[2], max); A = ones(); }
    else if (ct === 6) { R = mk(c[0], max); G = mk(c[1], max); B = mk(c[2], max); A = mk(c[3], max); }
    else { // palette
      max = 255; R = new Float32Array(n); G = new Float32Array(n); B = new Float32Array(n); A = new Float32Array(n);
      const { rgb, alpha } = dec.palette, np = alpha.length;
      for (let i = 0; i < n; i++) {
        const k = c[0][i];
        if (k < np) { R[i] = rgb[k * 3] / 255; G[i] = rgb[k * 3 + 1] / 255; B[i] = rgb[k * 3 + 2] / 255; A[i] = alpha[k] / 255; }
      }
    }
    const Hh = new Float32Array(n), S = new Float32Array(n), V = new Float32Array(n), t = [0, 0, 0];
    for (let i = 0; i < n; i++) { E.rgbToHsv(R[i], G[i], B[i], t); Hh[i] = t[0]; S[i] = t[1]; V[i] = t[2]; }
    const ch = { R, G, B, A, H: Hh, S, V };
    if (flipY) for (const k of E.CHANNELS) flipRows(ch[k], W, H);
    return { width: W, height: H, max, ch };
  };

  const circ = (a, b) => { const d = Math.abs(a - b) % 1; return Math.min(d, 1 - d) * 360; }; // degrees between hues 0..1

  /* Categorical ids from hue. V = 0 is "outside" (id 0).
     With o.maxnode the id is always id = round(H * (maxnode + 1)) (valid ids 1..maxnode; 0 and maxnode+1 are
     reserved, so those pixels get -1). Otherwise hue clusters are found and every pixel goes to its nearest
     centre (ids 1..K in hue order); there, pixels whose hue is not reliable get -1.
     Pixels with an unreliable hue are counted in info.ambiguous and flagged in the returned `amb` mask
     (1 = ambiguous); with maxnode they keep their id unless it is reserved. */
  E.categoricalFromHue = function (img, o = {}) {
    const { H, S, V } = img.ch, n = H.length, mx = img.max, ids = new Int32Array(n), amb = new Uint8Array(n);
    const stat = { total: 0, kept: 0, noHue: 0, lowChroma: 0, far: 0, reserved: 0 };
    const chroma = new Float32Array(n);
    for (let i = 0; i < n; i++) chroma[i] = Math.round(S[i] * V[i] * mx); // raw counts, exact for 8/16-bit
    const maxnode = o.maxnode > 0 ? Math.round(o.maxnode) : 0;
    let centres, tol;
    if (maxnode) {
      tol = Math.min(0.25 * 360 / (maxnode + 1), TOL_CAP);
    } else {
      const cnt = new Float64Array(BINS), sn = new Float64Array(BINS), cs = new Float64Array(BINS);
      for (let i = 0; i < n; i++) {
        if (V[i] === 0 || chroma[i] < 1 || 60 / chroma[i] > TOL_CAP) continue;
        const b = Math.min(BINS - 1, Math.floor(H[i] * BINS));
        cnt[b]++; sn[b] += Math.sin(H[i] * 2 * Math.PI); cs[b] += Math.cos(H[i] * 2 * Math.PI);
      }
      const occ = []; for (let b = 0; b < BINS; b++) if (cnt[b]) occ.push(b);
      const binGap = (a, b) => ((b - a + BINS) % BINS) * 360 / BINS;
      const groups = [];
      if (occ.length) {
        let start = 0; // first occupied bin whose predecessor is further than HUE_GAP
        for (let k = 0; k < occ.length; k++) if (binGap(occ[(k + occ.length - 1) % occ.length], occ[k]) > HUE_GAP) { start = k; break; }
        let cur = [occ[start]];
        for (let q = 1; q < occ.length; q++) {
          const a = occ[(start + q - 1) % occ.length], b = occ[(start + q) % occ.length];
          if (binGap(a, b) > HUE_GAP) { groups.push(cur); cur = []; }
          cur.push(b);
        }
        groups.push(cur);
      }
      if (groups.length > MAX_IDS) throw new Error(`Found ${groups.length} distinct hues (limit ${MAX_IDS}); this does not look like a categorical image.`);
      centres = groups.map((g) => {
        let a = 0, b = 0; for (const k of g) { a += sn[k]; b += cs[k]; }
        let h = Math.atan2(a, b) / (2 * Math.PI); if (h < 0) h += 1;
        return h;
      }).sort((p, q) => p - q);
      let spacing = 360;
      for (let k = 0; k < centres.length && centres.length > 1; k++) spacing = Math.min(spacing, circ(centres[k], centres[(k + 1) % centres.length]));
      tol = Math.min(0.25 * spacing, TOL_CAP);
    }
    const count = new Map(); let outside = 0;
    for (let i = 0; i < n; i++) {
      if (V[i] === 0) { outside++; continue; }
      let why = '', id = -1;
      if (chroma[i] < 1) why = 'noHue';
      else if (60 / chroma[i] > tol) why = 'lowChroma';
      if (maxnode) {
        const x = H[i] * (maxnode + 1), r = Math.round(x);
        if (r >= 1 && r <= maxnode) { id = r; if (!why && Math.abs(x - r) * 360 / (maxnode + 1) > tol) why = 'far'; }
        else if (!why) why = 'reserved';
      } else if (!why) {
        let best = -1, bd = 1e9;
        for (let k = 0; k < centres.length; k++) { const d = circ(H[i], centres[k]); if (d < bd) { bd = d; best = k; } }
        if (best < 0 || bd > tol) why = 'far'; else id = best + 1;
      }
      if (why) { stat[why]++; stat.total++; amb[i] = 1; if (id > 0) stat.kept++; }
      ids[i] = id;
      if (id > 0) count.set(id, (count.get(id) || 0) + 1);
    }
    const classes = [...count].sort((p, q) => p[0] - q[0]).map(([id, c]) => ({ id, count: c, hue: maxnode ? id / (maxnode + 1) : centres[id - 1] }));
    return { ids, amb, info: { mode: maxnode ? 'maxnode' : 'deduced', maxnode, tolDeg: tol, classes, outside, ambiguous: stat } };
  };

  /* Categorical ids from a plain channel: every distinct non-zero value is an id, 0 = outside. */
  E.categoricalFromValue = function (img, chan) {
    const v = img.ch[chan], n = v.length, ids = new Int32Array(n), count = new Map(); let outside = 0;
    for (let i = 0; i < n; i++) {
      const id = Math.round(v[i] * img.max);
      if (!id) { outside++; continue; }
      ids[i] = id; count.set(id, (count.get(id) || 0) + 1);
      if (count.size > MAX_IDS) throw new Error(`Channel ${chan} has more than ${MAX_IDS} distinct values; this does not look like a categorical image.`);
    }
    const classes = [...count].sort((p, q) => p[0] - q[0]).map(([id, c]) => ({ id, count: c }));
    return { ids, amb: new Uint8Array(n), info: { mode: 'value', maxnode: 0, tolDeg: 0, classes, outside, ambiguous: { total: 0, kept: 0, noHue: 0, lowChroma: 0, far: 0, reserved: 0 } } };
  };

  /* Edge map labels from hue: red = barrier, cyan = border with a pass. */
  function labelEdges(info) {
    for (const c of info.classes) {
      if (c.hue === undefined) { c.label = 'edge ' + c.id; continue; }
      c.label = circ(c.hue, 0) < 20 ? 'barrier' : circ(c.hue, 0.5) < 20 ? 'pass' : 'edge ' + c.id;
    }
  }

  function ambiguityWarning(role, info) {
    const a = info.ambiguous; if (!a.total) return null;
    const n = info.outside + a.total + info.classes.reduce((s, c) => s + c.count, 0);
    const parts = [];
    if (a.noHue + a.lowChroma) parts.push(`${a.noHue + a.lowChroma} with grey or very low chroma (hue imprecise)`);
    if (a.far) parts.push(`${a.far} far from any ${info.mode === 'maxnode' ? 'id' : 'hue centre'}`);
    if (a.reserved) parts.push(`${a.reserved} on reserved id 0 / maxnode+1`);
    const left = a.total - a.kept;
    return `${role}: ${a.total} px (${(a.total / n * 100).toFixed(2)}%) have an ambiguous hue (${parts.join(', ')}); ` +
      `${a.kept} kept the id from the formula, ${left} left unassigned (id -1); all shown magenta.`;
  }

  /* images: [{ name, width, height, max, ch }]; roles: { role: { image: index, channel } };
     o: { name, maxnode, markers, elevationScale }. Returns an evodun-pack/0.2 object (+ warnings). */
  E.packFromRoles = function (images, roles, o = {}) {
    if (!roles.elevation) throw new Error('Assign a channel to the elevation role.');
    const used = [...new Set(Object.values(roles).map((r) => r.image))];
    const first = images[used[0]];
    for (const k of used) {
      const im = images[k];
      if (!im) throw new Error('A role points to an image that is not loaded.');
      if (im.width !== first.width || im.height !== first.height)
        throw new Error('Images differ in size: ' + used.map((j) => `${images[j].name} ${images[j].width}x${images[j].height}`).join(', ') + ' (all images of a pack must share one size).');
    }
    const field = (r) => {
      if (!E.CHANNELS.includes(r.channel)) throw new Error('Unknown channel ' + r.channel);
      return images[r.image].ch[r.channel];
    };
    const W = first.width, H = first.height, scale = o.elevationScale || E.ELEVATION_SCALE;
    const src = field(roles.elevation), elevation = new Float32Array(W * H);
    let emin = Infinity, emax = -Infinity, lmin = Infinity, lmax = -Infinity, voidN = 0;
    for (let i = 0; i < elevation.length; i++) { elevation[i] = src[i] * scale; const v = elevation[i]; if (v < emin) emin = v; if (v > emax) emax = v; if (v > 0) { if (v < lmin) lmin = v; if (v > lmax) lmax = v; } else voidN++; } // stored (float32) values
    if (voidN && voidN < elevation.length) { emin = lmin; emax = lmax; } // height 0 is VOID (not terrain): the range is the land's
    const fields = {}, warnings = [];
    for (const role of ['zone', 'edge']) {
      const r = roles[role]; if (!r) continue;
      const im = images[r.image];
      fields[role] = r.channel === 'H' ? E.categoricalFromHue(im, { maxnode: role === 'zone' ? o.maxnode : 0 }) : E.categoricalFromValue(im, r.channel);
      if (role === 'edge') labelEdges(fields[role].info);
      const w = ambiguityWarning(role, fields[role].info); if (w) warnings.push(w);
    }
    for (const role of ['path', 'vegetation', 'poi']) if (roles[role]) fields[role] = { values: field(roles[role]) };
    return { format: 'evodun-pack/0.2', name: o.name || 'Images', width: W, height: H, elevation, elevRange: [emin, emax], voidTiles: voidN < elevation.length ? voidN : 0, masks: {}, markers: o.markers || [], fields, warnings };
  };

  /* Zone ids for slicing: every id -1 pixel takes the majority id among its 8 neighbours (neighbours that are
     themselves -1 are ignored; a tie prefers a zone over "outside", then the lowest id), so unassigned pixels
     never open holes. Repeats so that runs of -1 are filled from their borders; what is still unresolved
     becomes 0 (outside). The original ids are not modified. */
  E.fillUnassigned = function (ids, W, H) {
    const out = Int32Array.from(ids);
    let pending = []; for (let i = 0; i < out.length; i++) if (out[i] < 0) pending.push(i);
    for (let pass = 0; pass < 64 && pending.length; pass++) {
      const upd = [], rest = [];
      for (const i of pending) {
        const x = i % W, y = (i / W) | 0, cnt = new Map();
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          if (!dx && !dy) continue;
          const nx = x + dx, ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
          const v = out[ny * W + nx]; if (v < 0) continue;
          cnt.set(v, (cnt.get(v) || 0) + 1);
        }
        if (!cnt.size) { rest.push(i); continue; }
        let best = -1, bc = 0;
        for (const [v, c] of cnt) if (c > bc || (c === bc && ((best === 0 && v > 0) || (v > 0 && best > 0 && v < best)))) { best = v; bc = c; }
        upd.push(i, best);
      }
      for (let k = 0; k < upd.length; k += 2) out[upd[k]] = upd[k + 1];
      pending = rest;
    }
    for (const i of pending) out[i] = 0;
    return out;
  };

  /* ---- manifest (evodun-pack/0.3 json: roles by image name, slice, stake and objectives in tiles of the whole map; 0.2 is read too) ---- */
  E.VIEWER_KEYS = ['preset', 'rooms', 'cake', 'terraces', 'roomsMinCore', 'rRadius', 'minPlateau', 'camera', 'curves', 'wallPass', 'wallExtrude', 'wallStrata', 'wallColumn', 't2Spacing', 't2Rows', 't2Group', 't2Jitter', 'mode', 'dacAuto', 'dacShow', 'dacView', 'anchors', 'anchorH', 'chainExtra', 'ascCut', 'ascGate', 'roomRule', 'cakeCut', 'dioChain', 'dioProto', 'panCache', 'sliced', 'stage', 'stage5']; // the optional `viewer` block of the manifest
  E.VIEWER_PROTOS = ['cima-leaf', 'cima-corridor', 'arena-leaf', 'arena-corridor', 'isla-leaf', 'isla-corridor', 'quebrada', 'mirador']; // the ids of the prototypes of src/modes.js (tools/test_diocorr.js checks that they agree)
  E.VIEWER_MODES = ['terrain', 'rooms', 'stage', 'curves', 'floors', 'macroform', 'stage5']; // the ids of src/modes.js (tools/test_modes.js checks that they agree)
  /* S4c: the parameters of a `landmark` billboard entry travel in the entry itself: hFar, hNear, dFar, dNear in H, numbers > 0, hFar <= hNear and dNear < dFar (an absent one takes the default of src/objects.js). Returns an error text or null; other kinds are not checked here. */
  E.checkLandmark = (q) => {
    if (q.kind !== 'landmark') return null;
    const D = { hFar: 1.5, hNear: 3, dFar: 8, dNear: 2 };
    for (const k of Object.keys(D)) if (q[k] !== undefined && !(typeof q[k] === 'number' && isFinite(q[k]) && q[k] > 0)) return k + ' must be a number > 0';
    const v = (k) => (q[k] !== undefined ? q[k] : D[k]);
    if (v('hFar') > v('hNear')) return 'hFar must be <= hNear';
    if (!(v('dNear') < v('dFar'))) return 'dNear must be < dFar';
    return null;
  };
  E.parseManifest = function (json) {
    if (!json || (json.format !== 'evodun-pack/0.2' && json.format !== 'evodun-pack/0.3')) throw new Error('Manifest: expected format "evodun-pack/0.3" (or 0.2, without stake and objectives).');
    const known = new Set([...E.ROLES.map((r) => r[0]), ...E.RESERVED_ROLES]), roles = {}, notes = [];
    for (const [role, r] of Object.entries(json.roles || {})) {
      if (!known.has(role)) throw new Error('Manifest: unknown role "' + role + '".');
      if (E.RESERVED_ROLES.includes(role)) { notes.push(`role "${role}" is reserved and ignored.`); continue; }
      if (!r || typeof r.image !== 'string' || !E.CHANNELS.includes(r.channel)) throw new Error(`Manifest: role "${role}" needs { image, channel } with channel in ${E.CHANNELS.join('/')}.`);
      roles[role] = { image: r.image, channel: r.channel };
    }
    let slice = null;
    if (json.slice) {
      const z = json.slice.zones, r = json.slice.rect, m = json.slice.margin;
      if (z !== undefined && !(Array.isArray(z) && z.every((v) => Number.isInteger(v) && v > 0))) throw new Error('Manifest: slice.zones must be a list of positive integers.');
      if (r !== undefined && !(Array.isArray(r) && r.length === 4 && r.every(Number.isInteger))) throw new Error('Manifest: slice.rect must be [x0, y0, x1, y1] (integers, x1/y1 exclusive).');
      if (m !== undefined && !(Number.isInteger(m) && m >= 0)) throw new Error('Manifest: slice.margin must be a non-negative integer.');
      slice = { zones: z || [], rect: r || null, margin: m };
    }
    let viewer = null; // optional block: the viewer's parameters, so that a saved pack reproduces the same picture (absent = defaults)
    if (json.viewer !== undefined && json.viewer !== null) {
      const v = json.viewer, num = (k, lo, hi) => { if (v[k] !== undefined && !(Number.isInteger(v[k]) && v[k] >= lo && v[k] <= hi)) throw new Error(`Manifest: viewer.${k} must be an integer from ${lo} to ${hi}.`); };
      if (typeof v !== 'object') throw new Error('Manifest: viewer must be an object.');
      if (v.preset !== undefined && !['default', 'balanced', 'custom'].includes(v.preset)) throw new Error('Manifest: viewer.preset must be "default", "balanced" or "custom".');
      if (v.camera !== undefined && !['isoE', 'isoW', 'oblique', 'low', 'top', 'stage', 'classic', 'stagez', 's5'].includes(v.camera)) throw new Error('Manifest: viewer.camera must be one of the camera bank ids (isoE, isoW, oblique, low, top, stage, classic, stagez, s5).');
      if (v.wallPass !== undefined && !['t3', 't2', 'off'].includes(v.wallPass)) throw new Error('Manifest: viewer.wallPass must be "t3", "t2" or "off".');
      for (const [k, lo, hi] of [['wallExtrude', 0.1, 0.4], ['wallStrata', 2, 4], ['wallColumn', 0.8, 2], ['t2Spacing', 0.6, 1.5], ['t2Rows', 5, 10], ['t2Group', 0.6, 2], ['t2Jitter', 0, 0.6]]) if (v[k] !== undefined && !(typeof v[k] === 'number' && v[k] >= lo && v[k] <= hi)) throw new Error(`Manifest: viewer.${k} must be a number from ${lo} to ${hi}.`);
      if (v.mode !== undefined && !E.VIEWER_MODES.includes(v.mode)) throw new Error('Manifest: viewer.mode must be one of ' + E.VIEWER_MODES.join(', ') + '.');
      if (v.dacShow !== undefined && !['all', 'cake', 'ascension', 'diorama'].includes(v.dacShow)) throw new Error('Manifest: viewer.dacShow must be "all", "cake", "ascension" or "diorama".');
      if (v.dacView !== undefined && !['chain', 'whole'].includes(v.dacView)) throw new Error('Manifest: viewer.dacView must be "chain" or "whole".');
      if (v.anchorH !== undefined && !(typeof v.anchorH === 'number' && v.anchorH >= 0.25 && v.anchorH <= 2)) throw new Error('Manifest: viewer.anchorH must be a number from 0.25 to 2.');
      if (v.roomRule !== undefined && !['v164', 'route'].includes(v.roomRule)) throw new Error('Manifest: viewer.roomRule must be "v164" or "route".');
      if (v.dioChain !== undefined && !['off', 'm1', 'm2', 'corr'].includes(v.dioChain)) throw new Error('Manifest: viewer.dioChain must be "off", "m1", "m2" or "corr" (absent = off).');
      if (v.panCache !== undefined && typeof v.panCache !== 'boolean') throw new Error('Manifest: viewer.panCache must be true or false (absent = false).');
      if (v.stage !== undefined) { // the Stage block of mode 3 (PR S1): tilesPerH, heroFrac, follow, all optional
        const g = v.stage, bad = (k) => { throw new Error('Manifest: viewer.stage.' + k + ' is not valid.'); };
        if (!g || typeof g !== 'object' || Array.isArray(g)) throw new Error('Manifest: viewer.stage must be an object.');
        if (g.tilesPerH !== undefined && !(typeof g.tilesPerH === 'number' && g.tilesPerH >= 1.5 && g.tilesPerH <= 4)) bad('tilesPerH (a number from 1.5 to 4)');
        if (g.heroFrac !== undefined && !(typeof g.heroFrac === 'number' && g.heroFrac >= 0.08 && g.heroFrac <= 0.25)) bad('heroFrac (a number from 0.08 to 0.25)');
        if (g.vScale !== undefined && !(typeof g.vScale === 'number' && g.vScale >= 0.8 && g.vScale <= 1.6)) bad('vScale (a number from 0.8 to 1.6)');
        if (g.exag !== undefined && !(typeof g.exag === 'number' && g.exag >= 1 && g.exag <= 2)) bad('exag (a number from 1 to 2)');
        if (g.follow !== undefined && typeof g.follow !== 'boolean') bad('follow (true or false)');
        if (g.lam !== undefined && typeof g.lam !== 'boolean') bad('lam (true or false)');
        if (g.lamOffset !== undefined && !(typeof g.lamOffset === 'number' && Number.isFinite(g.lamOffset) && g.lamOffset >= -1 && g.lamOffset <= 1)) bad('lamOffset (a number from -1 to 1)');
        if (g.maqClamp !== undefined && typeof g.maqClamp !== 'boolean') bad('maqClamp (true or false)');
        if (g.maqTypeTint !== undefined && typeof g.maqTypeTint !== 'boolean') bad('maqTypeTint (true or false)');
        if (g.maqRails !== undefined && typeof g.maqRails !== 'boolean') bad('maqRails (true or false)');
        if (g.maqLowWalls !== undefined && typeof g.maqLowWalls !== 'boolean') bad('maqLowWalls (true or false)');
        if (g.maqLowWallH !== undefined && !(typeof g.maqLowWallH === 'number' && Number.isFinite(g.maqLowWallH) && g.maqLowWallH >= 0.25 && g.maqLowWallH <= 1.45)) bad('maqLowWallH (a number from 0.25 to 1.45, in H)');
        if (g.maqLowWallW !== undefined && !(typeof g.maqLowWallW === 'number' && Number.isFinite(g.maqLowWallW) && g.maqLowWallW >= 0.25 && g.maqLowWallW <= 1)) bad('maqLowWallW (a number from 0.25 to 1, the factor of today\'s width)');
        if (g.bend !== undefined && typeof g.bend !== 'boolean') bad('bend (true or false)');
        if (g.bendC !== undefined && !(typeof g.bendC === 'number' && Number.isFinite(g.bendC) && g.bendC >= -0.04 && g.bendC <= 0.04)) bad('bendC (a number from -0.04 to 0.04, in H per H squared)');
        if (g.bendD0 !== undefined && !(typeof g.bendD0 === 'number' && Number.isFinite(g.bendD0) && g.bendD0 >= 0 && g.bendD0 <= 20)) bad('bendD0 (a number from 0 to 20, in H)');
        if (g.polar !== undefined) { const q = g.polar; if (!q || typeof q !== 'object' || Array.isArray(q)) bad('polar (an object)'); else { const num = (v, lo, hi) => typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi;
          if (q.on !== undefined && typeof q.on !== 'boolean') bad('polar.on (true or false)'); if (q.f !== undefined && !num(q.f, 0.8, 8)) bad('polar.f (a number from 0.8 to 8, the f / W of the panel)'); if (q.tau !== undefined && !num(q.tau, 0, 60)) bad('polar.tau (a number from 0 to 60 degrees)'); if (q.psi !== undefined && !num(q.psi, -45, 45)) bad('polar.psi (a number from -45 to 45 degrees)');
          if (q.mode !== undefined && q.mode !== 'points' && q.mode !== 'pieces') bad('polar.mode (points or pieces)'); if (q.k !== undefined) { if (!q.k || typeof q.k !== 'object' || Array.isArray(q.k)) bad('polar.k (an object)'); else for (const L of Object.keys(q.k)) { if (['floor', 'walls', 'pillars', 'rails'].indexOf(L) < 0) bad('polar.k.' + L + ' (floor, walls, pillars or rails)'); else if (!num(q.k[L], 0.5, 2)) bad('polar.k.' + L + ' (a number from 0.5 to 2)'); } } } }
        if (g.xf !== undefined && typeof g.xf !== 'boolean') bad('xf (true or false)');
        if (g.xfSigma !== undefined && !(typeof g.xfSigma === 'number' && Number.isFinite(g.xfSigma) && g.xfSigma >= -2 && g.xfSigma <= 3)) bad('xfSigma (a number from -2 to 3)');
        if (g.xfTilt !== undefined && !(typeof g.xfTilt === 'number' && Number.isFinite(g.xfTilt) && g.xfTilt >= 0 && g.xfTilt <= 90)) bad('xfTilt (a number from 0 to 90 degrees)');
        if (g.xfBase !== undefined && !['identity', 'cavalier', 'cavalierLocal'].includes(g.xfBase)) bad('xfBase ("identity", "cavalier" or "cavalierLocal")');
        if (g.units !== undefined && typeof g.units !== 'boolean') bad('units (true or false: Measures in H)');
        if (g.border !== undefined && !['off', 'island', 'quebrada'].includes(g.border)) bad('border ("off", "island" or "quebrada")');
        if (g.objects !== undefined && !['off', 'on'].includes(g.objects)) bad('objects ("off" or "on")');
        if (g.volumes !== undefined && !['off', 'on'].includes(g.volumes)) bad('volumes ("off" or "on")');
        if (g.orient !== undefined && !['off', 'on'].includes(g.orient)) bad('orient ("off" or "on")');
        if (g.frame !== undefined && !['hero', 'room'].includes(g.frame)) bad('frame ("hero" or "room")');
        if (g.planes !== undefined && !['off', 'on'].includes(g.planes)) bad('planes ("off" or "on")');
        if (g.props !== undefined && !['off', 'on'].includes(g.props)) bad('props ("off" or "on")');
        if (g.billboards !== undefined) { // S4c: the future `billboards` entry of the treatment (inert at load: S5 gives it effect); the landmark entries are validated
          if (!Array.isArray(g.billboards)) bad('billboards (a list)');
          g.billboards.forEach((q, k) => { const m = q && typeof q === 'object' ? E.checkLandmark(q) : 'an entry must be an object'; if (m) bad('billboards[' + k + '] (' + m + ')'); });
        }
      }
      if (v.stage5 !== undefined) { // STAGE 5 (mode 7, V5): the depth pass, its halo, the guide, the relief, the talud and the base of its pillars, all optional (absent = depth off, halo 0.4, guide on, relief on, talud on, pillar base 0.70, continuous wall under the pillars on, wall lean 1); written by the viewer only when not the default
        const g = v.stage5, bad = (k) => { throw new Error('Manifest: viewer.stage5.' + k + ' is not valid.'); };
        if (!g || typeof g !== 'object' || Array.isArray(g)) throw new Error('Manifest: viewer.stage5 must be an object.');
        if (g.depth !== undefined && typeof g.depth !== 'boolean') bad('depth (true or false: the depth pass of Cam 9)');
        if (g.terraceH !== undefined && !(typeof g.terraceH === 'number' && g.terraceH >= 1 && g.terraceH <= 4)) bad('terraceH (a number from 1 to 4: the height of a terrace in H)');
        if (g.subFrac !== undefined && !(typeof g.subFrac === 'number' && g.subFrac >= 0.05 && g.subFrac <= 0.4)) bad('subFrac (a number from 0.05 to 0.4: a sub-terrace as a share of a terrace)');
        if (g.exag !== undefined && !(typeof g.exag === 'number' && g.exag >= 1 && g.exag <= 3)) bad('exag (a number from 1 to 3: the vertical exaggeration of the scene)');
        if (g.halo !== undefined && !(typeof g.halo === 'number' && g.halo >= -1 && g.halo <= 1)) bad('halo (a number from -1 to 1)');
        if (g.projK !== undefined && !(typeof g.projK === 'number' && g.projK >= 0 && g.projK <= 1)) bad('projK (a number from 0 to 1: the share of the relief projection of the still scene)');
        if (g.projMode !== undefined && g.projMode !== 'lean' && g.projMode !== 'tail') bad("projMode ('lean' or 'tail')");
        if (g.projReach !== undefined && !(typeof g.projReach === 'number' && g.projReach >= 4 && g.projReach <= 40)) bad('projReach (a number from 4 to 40: tiles from the hero where the projection saturates)');
        if (g.effect !== undefined && g.effect !== 'parallax' && g.effect !== 'shadows') bad('effect (\'parallax\' or \'shadows\': the depth effect; written only for \'shadows\')');
        if (g.still !== undefined && typeof g.still !== 'boolean') bad('still (a boolean: false = the parallax of V3-V16, absent / true = the still scene of V17)');
        if (g.depthEdge !== undefined && !(typeof g.depthEdge === 'number' && g.depthEdge >= 0 && g.depthEdge <= 1)) bad('depthEdge (a number from 0 to 1: the strength of the dark line around the silhouettes of the depth pass; absent = 0, no line)');
        if (g.baseFx !== undefined && !(typeof g.baseFx === 'number' && g.baseFx >= 0 && g.baseFx <= 1)) bad('baseFx (a number from 0 to 1: the strength of the depth pass at the foot of the walls and pillars)');
        if (g.guide !== undefined && typeof g.guide !== 'boolean') bad('guide (true or false: the route, the marks and the hero over the scene)');
        if (g.tech !== undefined && g.tech !== 'box' && g.tech !== 'A' && g.tech !== 'B' && g.tech !== 'C') bad("tech ('box', 'A', 'B' or 'C': the technique that chooses the 3D model of Cam 9; written only when it is not Box)");
        if (g.conv !== undefined && g.conv !== 'fondo' && g.conv !== 'piso') bad("conv ('fondo' or 'piso': the viewer of Cam 9)");
        if (g.relief !== undefined && typeof g.relief !== 'boolean') bad('relief (true or false: the stair slope, the tone and depth step per terrace and the wider parallax of Cam 9)');
        if (g.talud !== undefined && typeof g.talud !== 'boolean') bad('talud (true or false: the walls lean and the pillars flare in the 2.5D scene of Cam 9)');
        if (g.taludPillar !== undefined && !(typeof g.taludPillar === 'number' && g.taludPillar >= 0.3 && g.taludPillar <= 1)) bad('taludPillar (a number from 0.3 to 1: the shaft width of the talud pillars over their cap)');
        if (g.taludOverlap !== undefined && typeof g.taludOverlap !== 'boolean') bad('taludOverlap (true or false: the continuous wall under the talud pillars)');
        if (g.taludWall !== undefined && !(typeof g.taludWall === 'number' && g.taludWall >= 0 && g.taludWall <= 2)) bad('taludWall (a number from 0 to 2: the lean of the walls, in the talud unit)');
        if (g.taludSub !== undefined && typeof g.taludSub !== 'boolean') bad('taludSub (true or false: the lean of the floor steps, sub-terrace and terrace sides)');
        if (g.union !== undefined && typeof g.union !== 'boolean') bad('union (true or false: the rooms of the window as ONE scene in Cam 9)');
        if (g.flow !== undefined && typeof g.flow !== 'boolean') bad('flow (true or false: the roles, progress points and door marks of the route)');
        if (g.pillarRule !== undefined && typeof g.pillarRule !== 'boolean') bad('pillarRule (true or false: the pillars of the mock thinned by priority and spacing)');
        if (g.pillarGap !== undefined && !(typeof g.pillarGap === 'number' && Number.isInteger(g.pillarGap) && g.pillarGap >= 0 && g.pillarGap <= 16)) bad('pillarGap (a whole number from 0 to 16: the cells between the edges of two kept pillars)');
        if (g.roomTint !== undefined && typeof g.roomTint !== 'boolean') bad('roomTint (true or false: the floor of every room tinted with the hue of its room)');
        if (g.roomTintK !== undefined && !(typeof g.roomTintK === 'number' && g.roomTintK >= 0 && g.roomTintK <= 1)) bad('roomTintK (a number from 0 to 1: the strength of the room tint)');
        if (g.treads !== undefined && typeof g.treads !== 'boolean') bad('treads (true or false: the flight of steps tinted on every stair slope)');
        if (g.rails !== undefined && typeof g.rails !== 'boolean') bad('rails (true or false: the low rails on both flanks of every stair)');
        if (g.stairLen !== undefined && !(typeof g.stairLen === 'number' && g.stairLen >= 0.25 && g.stairLen <= 1)) bad('stairLen (a number from 0.25 to 1: the length of the expanded stairs over the DAC one)');
        if (g.railW !== undefined && !(typeof g.railW === 'number' && Number.isInteger(g.railW) && g.railW >= 2 && g.railW <= 5)) bad('railW (a whole number from 2 to 5: the width in px of the top strip of the stair rails)');
        if (g.treadsN !== undefined && !(typeof g.treadsN === 'number' && Number.isInteger(g.treadsN) && g.treadsN >= 1 && g.treadsN <= 5)) bad('treadsN (a whole number from 1 to 5: the treads per tile row of a stair)');
        if (g.taludSubK !== undefined && !(typeof g.taludSubK === 'number' && g.taludSubK >= 0 && g.taludSubK <= 2)) bad('taludSubK (a number from 0 to 2: the lean of the floor steps, in the talud unit)');
        if (g.plates !== undefined && typeof g.plates !== 'boolean') bad('plates (true or false: the floor as stacked layers: tone per sub-level, a side on every higher plate, shadows)');
        if (g.plateRim !== undefined && !(typeof g.plateRim === 'number' && Number.isInteger(g.plateRim) && g.plateRim >= 0 && g.plateRim <= 8)) bad('plateRim (a whole number from 0 to 8: the px of the side band of a plate)');
        if (g.plateTone !== undefined && !(typeof g.plateTone === 'number' && g.plateTone >= 0 && g.plateTone <= 0.15)) bad('plateTone (a number from 0 to 0.15: the tone lift per sub-level)');
        if (g.plateShadow !== undefined && !(typeof g.plateShadow === 'number' && g.plateShadow >= 0 && g.plateShadow <= 0.5)) bad('plateShadow (a number from 0 to 0.5: the strength of the shadow at the foot of a plate)');
        if (g.stairFit !== undefined && typeof g.stairFit !== 'boolean') bad('stairFit (true or false: the stairs fitted to their two levels and to their landings)');
        if (g.direct !== undefined && typeof g.direct !== 'boolean') bad('direct (true or false: the terrace and sub-terrace heights of the shape act directly on the 2.5D scene)');
      }
      if (v.sliced !== undefined && typeof v.sliced !== 'boolean') throw new Error('Manifest: viewer.sliced must be true or false (absent = false).');
      if (v.dioProto !== undefined && !E.VIEWER_PROTOS.includes(v.dioProto)) throw new Error('Manifest: viewer.dioProto must be one of ' + E.VIEWER_PROTOS.join(', ') + ' (absent = none).');
      if (v.cakeCut !== undefined && !['off', 'quadrant', 'half'].includes(v.cakeCut)) throw new Error('Manifest: viewer.cakeCut must be "off", "quadrant" or "half".');
      if (v.ascCut !== undefined && !(typeof v.ascCut === 'number' && v.ascCut >= 0.15 && v.ascCut <= 3)) throw new Error('Manifest: viewer.ascCut must be a number from 0.15 to 3.');
      if (v.ascGate !== undefined && !(Number.isInteger(v.ascGate) && v.ascGate >= 0 && v.ascGate <= 5)) throw new Error('Manifest: viewer.ascGate must be an integer from 0 to 5.');
      if (v.chainExtra !== undefined && !(Number.isInteger(v.chainExtra) && v.chainExtra >= 0 && v.chainExtra <= 8)) throw new Error('Manifest: viewer.chainExtra must be an integer from 0 to 8.');
      if (v.curves !== undefined && !['ordered', 'balanced', 'natural'].includes(v.curves)) throw new Error('Manifest: viewer.curves must be "ordered", "balanced" or "natural".');
      for (const k of ['rooms', 'cake', 'dacAuto', 'anchors']) if (v[k] !== undefined && typeof v[k] !== 'boolean') throw new Error(`Manifest: viewer.${k} must be true or false.`);
      num('terraces', 2, 24); num('roomsMinCore', 5, 250); num('rRadius', 3, 30); num('minPlateau', 1, 300);
      viewer = {}; for (const k of E.VIEWER_KEYS) if (v[k] !== undefined) viewer[k] = v[k];
    }
    const pt = (v, what) => { if (!v || !Number.isInteger(v.x) || !Number.isInteger(v.y) || v.x < 0 || v.y < 0) throw new Error(`Manifest: ${what} needs integer { x, y } (tile of the whole map).`); return { x: v.x, y: v.y }; };
    const stake = json.stake === undefined || json.stake === null ? null : pt(json.stake, 'stake');
    if (json.objectives !== undefined && !Array.isArray(json.objectives)) throw new Error('Manifest: objectives must be a list of { x, y }.');
    const objectives = (json.objectives || []).map((o, k) => Object.assign(pt(o, `objective ${k + 1}`), typeof o.label === 'string' ? { label: o.label } : {}));
    return { name: json.name || '', stake, objectives, flipY: !!json.flipY, maxnode: json.maxnode > 0 ? json.maxnode : 0, roles, slice, viewer, markers: json.markers || [], notes };
  };
  E.buildManifest = function (m) {
    const roles = {};
    for (const [role, r] of Object.entries(m.roles)) roles[role] = { image: r.image, channel: r.channel };
    const out = { format: 'evodun-pack/0.3', name: m.name, flipY: !!m.flipY };
    if (m.maxnode) out.maxnode = m.maxnode;
    out.roles = roles;
    if (m.slice) {
      const sl = {};
      if (m.slice.zones && m.slice.zones.length) sl.zones = m.slice.zones.slice();
      if (m.slice.rect) sl.rect = m.slice.rect.slice();
      if (m.slice.margin !== undefined && m.slice.margin !== null) sl.margin = m.slice.margin;
      if (Object.keys(sl).length) out.slice = sl;
    }
    if (m.viewer) { const vb = {}; for (const k of E.VIEWER_KEYS) if (m.viewer[k] !== undefined) vb[k] = m.viewer[k]; if (Object.keys(vb).length) out.viewer = vb; }
    if (m.markers && m.markers.length) out.markers = m.markers;
    if (m.stake) out.stake = { x: m.stake.x, y: m.stake.y };
    if (m.objectives && m.objectives.length) out.objectives = m.objectives.map((o) => Object.assign({ x: o.x, y: o.y }, o.label ? { label: o.label } : {}));
    return out;
  };

  /* ---- floors package (crystallizer 5; optional keys of a built-in pack, old packs are unaffected): floors [{ id, name, z, elevation[], markers? }] (same width x height, 0 = void; floors are NOT zones),
     shaft { c, r, top }, links [{ from, to, lanes, width, foot, landing, landingX, slopeX, slopeZ }], elevFrame [min, max] (the package's GLOBAL height frame: quantize uses it even where a map has void) ---- */
  E.hasFloors = (pack) => !!(pack && Array.isArray(pack.floors) && pack.floors.length);
  E.validateFloors = function (pack) { // [] when fine, else the problems (the viewer shows them, the tests assert none)
    const errs = [], n = pack.width * pack.height;
    if (!E.hasFloors(pack)) return ['no floors'];
    if (!Array.isArray(pack.elevFrame) || pack.elevFrame.length !== 2 || !(pack.elevFrame[1] > pack.elevFrame[0])) errs.push('elevFrame must be [min, max]');
    if (!pack.shaft || !Array.isArray(pack.shaft.c) || !(pack.shaft.r > 0)) errs.push('shaft { c, r } is missing');
    pack.floors.forEach((f, k) => {
      if (!f.elevation || f.elevation.length !== n) errs.push(`floor ${k + 1}: elevation must have width x height values`);
      if (!(f.z > 0)) errs.push(`floor ${k + 1}: z must be positive`);
    });
    for (const l of pack.links || []) {
      if (!pack.floors.some((f) => f.id === l.from) || !pack.floors.some((f) => f.id === l.to)) errs.push('a link names a floor that does not exist');
      const pt = (v) => Array.isArray(v) && v.length === 2 && v.every(Number.isInteger), rect = (r) => r && Array.isArray(r.x) && Array.isArray(r.y) && r.x.length === 2 && r.y.length === 2;
      if (!l.site || !pt(l.site.a) || !pt(l.site.b) || Math.abs(l.site.a[0] - l.site.b[0]) + Math.abs(l.site.a[1] - l.site.b[1]) !== 1) errs.push('a link needs site { a, b }: two 4-neighbour tiles (a = the low one)');
      if (!(l.width >= 1 && l.width <= 5 && Number.isInteger(l.width)) || !(l.depth >= 1 && l.depth <= 4 && Number.isInteger(l.depth))) errs.push('a link needs its own width (1-5) and depth (1-4)');
      if (!rect(l.landing) || !rect(l.footprint)) errs.push('a link needs landing { x, y } and footprint { x, y } (inclusive tile rectangles)');
    }
    return errs;
  };
  /* the pack of one layer for E.shape: k = 0 the exterior, k >= 1 the floor with id k; every layer carries the package's elevFrame (the same terrace bands) and no slice; the floor a link starts from carries it (declared links, see shape.js) */
  E.floorPack = function (pack, k) {
    const f = k === 0 ? null : pack.floors.find((x) => x.id === k); if (k !== 0 && !f) throw new Error('No floor ' + k);
    if (!pack._fp) Object.defineProperty(pack, '_fp', { value: {} }); const memo = pack._fp; if (memo[k]) return memo[k]; // the same object every time: the shapes cache their quantization on it
    return memo[k] = { name: pack.name + (f ? ' - ' + f.name : ' - exterior'), width: pack.width, height: pack.height, elevation: f ? f.elevation : pack.elevation, elevFrame: pack.elevFrame, masks: f ? {} : (pack.masks || {}), markers: f ? (f.markers || []) : (pack.markers || []), fields: {}, links: (pack.links || []).filter((l) => l.from === k) }; // a link is carved in the map of the LOWER floor (its `from`)
  };
  /* The Floors view warns when a DECLARED link was not built in the shape of its lower floor (the pair lies in void or the ramp did not fit): `S` = the shape of the floor the link starts from.
     Declared links are structure (protected from the smoothing and the plateau cleanup, built even with stairW 0), so no slider setting is a reason to warn; this only reports what really failed. Returns the messages. */
  /* a PNG as a single-image pack, built EXACTLY like the viewer does for a loaded file: decodePng -> imageChannels -> packFromRoles (elevation = channel V, no maxnode). Used by the built-in real map
     (tools/test_realmap_pack.js checks it against tools/real_pack.js). data: ArrayBuffer / Uint8Array / Buffer. */
  E.packFromPng = async function (data, name, flipY) {
    const dec = await E.decodePng(data), im = Object.assign({ name, dec }, E.imageChannels(dec, !!flipY));
    return E.packFromRoles([im], { elevation: { image: 0, channel: 'V' } }, { name, maxnode: 0, markers: [] });
  };
  E.floorWarnings = function (pack, S) {
    const want = (pack.links || []).length, got = (S && S.stairs ? S.stairs : []).filter((r) => r.site && r.site.declared).length;
    return got < want ? [`floor link missing: ${got} of ${want} declared link(s) carved in the lower floor`] : [];
  };
})(window.EVO = window.EVO || {});
