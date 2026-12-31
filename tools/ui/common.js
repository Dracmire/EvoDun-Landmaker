/* Shared helpers for the headless UI tests. They need Playwright and Chromium:
     NODE_PATH=$(npm root -g) node tools/ui/<script>.js
   CHROMIUM=<path> overrides the browser binary; EVO_ROOT=<dir> tests another checkout of the viewer
   (e.g. a `git worktree` of an older commit) with these scripts. Test images come from `python3 tools/ui/gen_maps.py`
   (needs Pillow and numpy) and live in tools/ui/.cache (not committed). */
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = process.env.EVO_ROOT || path.resolve(__dirname, '../..'), CACHE = path.join(__dirname, '.cache');
const DEFAULT_BIN = '/opt/pw-browsers/chromium-1194/chrome-linux/chrome';
exports.ROOT = ROOT; exports.CACHE = CACHE; exports.MAPS = path.join(CACHE, 'maps');
exports.mapFile = (dir, name) => path.join(CACHE, dir, name + '.png');

exports.open = async (opts = {}) => {
  const bin = process.env.CHROMIUM || (fs.existsSync(DEFAULT_BIN) ? DEFAULT_BIN : undefined);
  const browser = await chromium.launch({ executablePath: bin, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: opts.w || 1500, height: opts.h || 900 }, deviceScaleFactor: opts.dpr || 1 }); // opts.dpr: devicePixelRatio (PR F1': the sliced frame is tested at 1, 1.25 and 2)
  const errs = [];
  page.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  /* the modes layer (src/modes.js) hides the controls that do not belong to a mode; the existing tests set the state by clicking real controls, so by default the page shows the whole panel (window.EVO_NO_MODES, ignored by older trees). open({ modes: true }) turns the layer on. */
  if (!opts.modes) await page.addInitScript(() => { window.EVO_NO_MODES = true; });
  /* C1: the orientation by room is on in dac_stage; the stage tests written for its example yaw (180) and the hero framing set the state without it: window.EVO_NO_ORIENT (test-only, like EVO_NO_MODES) makes the examples start with the switch off; `open({ orient: true })` is the real behaviour */
  if (!opts.orient) await page.addInitScript(() => { window.EVO_NO_ORIENT = true; });
  /* V8 (Stage 5, common plane): the rooms of the window are ONE 2.5D scene by default; the Stage 5 tests written before it measure the scene of the hero's room (per-room goldens, route per room, a click on a room's tile): window.EVO_NO_UNION (test-only, like EVO_NO_MODES) makes mode 7 start with the switch off; `open({ union: true })` leaves it on (tools/ui/test_stage5_union_ui.js). Older trees ignore it. */
  if (!opts.union) await page.addInitScript(() => { window.EVO_NO_UNION = true; });
  /* V9 (Stage 5, flow marks): the roles, the progress points and the door marks are ON by default; the Stage 5 tests written before it measure the chain strip, the info line and the canvas of V8 (chip text, pixels of the scene): window.EVO_NO_FLOW (test-only, like EVO_NO_UNION) makes mode 7 start with the switch off; `open({ flow: true })` leaves it on (tools/ui/test_stage5_flow_ui.js). Older trees ignore it. */
  if (!opts.flow) await page.addInitScript(() => { window.EVO_NO_FLOW = true; });
  /* V10 (Stage 5, pillar rule): the pillar rule is ON by default; the Stage 5 tests written before it measure the pillars of the mock (goldens of the flat painter and the depth pass, pixel counts): window.EVO_NO_PILLARS (test-only, like EVO_NO_FLOW) makes mode 7 start with the switch off; `open({ pillars: true })` leaves it on (tools/ui/test_stage5_pillars_ui.js). Older trees ignore it. */
  if (!opts.pillars) await page.addInitScript(() => { window.EVO_NO_PILLARS = true; });
  /* V13 (Stage 5, plates / fitted stairs / stair length 0.75): ON by default; the Stage 5 tests written before them measure the V11 look (stair length 0.5, the lean of the floor steps, the stairs of the mock): window.EVO_NO_PLATES (test-only, like EVO_NO_PILLARS) starts mode 7 with them off and the stair length at 0.5; open({ plates: true }) leaves them on */
  if (!opts.plates) await page.addInitScript(() => { window.EVO_NO_PLATES = true; });
  /* V14 X3 (Stage 5, coordinate conversion): the page offers two viewers, `fondo` (default) and `piso`; the row `c` (Stage 5 of V1-V13) is a TEST CONTROL: window.EVO_NO_CONV (test-only, like EVO_NO_PLATES) makes mode 7 start in `c`, so every Stage 5 test written before X3 measures what it measured; `open({ conv: true })` leaves the default of the page. */
  if (!opts.conv) await page.addInitScript(() => { window.EVO_NO_CONV = true; });
  /* V12 (Stage 5, room tint): the floor tint per room is ON by default; the Stage 5 tests written before it measure the untinted floor (goldens of the flat painter and the depth pass, colour counts): window.EVO_NO_ROOMTINT (test-only, like EVO_NO_PILLARS) makes mode 7 start with the switch off; `open({ roomTint: true })` leaves it on (tools/ui/test_stage5_roomtint_ui.js). Older trees ignore it. */
  if (!opts.roomTint) await page.addInitScript(() => { window.EVO_NO_ROOMTINT = true; });
  /* EVO_INFO_H (px): force the height rule of #info that the viewer now has natively (src/app.html: box-sizing border-box, height, overflow-y auto), so an OLDER tree (EVO_ROOT) can be compared pixel for pixel with this one: tools/verify.sh regress sets it for both runs. Appended to <html> before any page script (when the <html> element appears), so the page's own CSS (which does not set these properties in an older tree) cascades after it. */
  if (process.env.EVO_INFO_H) await page.addInitScript((h) => { const add = () => { const st = document.createElement('style'); st.textContent = `#info{box-sizing:border-box;height:${h}px;overflow-y:auto}`; document.documentElement.appendChild(st); }; if (document.documentElement) add(); else new MutationObserver((m, o) => { if (document.documentElement) { o.disconnect(); add(); } }).observe(document, { childList: true }); }, process.env.EVO_INFO_H); // at init time the <html> element may not exist yet: wait for it (a null documentElement made the first version throw and inject nothing)
  await page.goto('file://' + path.join(ROOT, opts.page || 'index.html')); // opts.page: another built page of the tree (dist/viewer.html); absent = index.html
  await page.waitForFunction(() => window.__evo);
  /* the pick render of a click is sliced when the option is on (the default since PR G): the real mouse click returns before the mark is placed, so a test that reads the state right after it waits for the pick (older trees have no slStats().pick: nothing to wait for) */
  const click0 = page.mouse.click.bind(page.mouse);
  page.mouse.click = async (...args) => { await click0(...args); await page.waitForFunction(() => !(window.__evo && window.__evo.slStats && window.__evo.slStats().pick), null, { timeout: 180000 }); };
  const api = {
    browser, page, errs,
    idle: () => page.waitForFunction(() => document.querySelector('#busy').hidden && !(window.__evo && window.__evo.slStats && window.__evo.slStats().pending), null, { timeout: 180000 }).then(() => page.waitForTimeout(350)),
    load: async (dir, names = ['height', 'zones', 'edges']) => { await page.setInputFiles('#file', names.map((n) => exports.mapFile(dir, n))); await page.waitForTimeout(1200); await api.idle(); },
    zone: async (id) => { await page.click(`#zoneChips .chip[data-id="${id}"]`); await api.idle(); },
    tech: async (t) => { await page.click(`#techs button[data-id=${t}]`); await api.idle(); },
    preset: async (p) => { await page.click(`#presets button[data-id=${p}]`); await api.idle(); },
    slider: (id, v) => page.evaluate(({ id, v }) => { const el = document.querySelector('#s-' + id); el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }, { id, v }),
    /* centre the camera on tile (x, y) of the window at height h with the given zoom (uses E.makeCam) */
    focus: async (x, y, h, zoom) => {
      await page.evaluate(({ x, y, h, zoom }) => {
        const ev = window.__evo, cv = document.querySelector('#stage canvas'), w = cv.clientWidth, hh = cv.clientHeight;
        const v = ev.view(); v.zoom = zoom; v.panX = 0; v.panY = 0;
        const p = window.EVO.makeCam(ev.S(), ev.P, v, w, hh).p(x, y, h);
        ev.st.zoom = zoom; ev.st.panX = w / 2 - p[0]; ev.st.panY = hh / 2 - p[1];
        const cam0 = window.EVO.makeCam(ev.S(), ev.P, ev.view(), w, hh);
        if (cam0.persp) { const pf = cam0.panFor(x, y, h); ev.st.panX = pf[0]; ev.st.panY = pf[1]; } // Cam 6: the pan moves the camera over the ground, so the centring comes from panFor
        ev.draw();
      }, { x, y, h, zoom });
      await api.idle();
    },
    canvas: async () => Buffer.from((await page.evaluate(() => document.querySelector('#stage canvas').toDataURL('image/png'))).split(',')[1], 'base64'),
    ok: (name, cond, extra) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? '  ' + extra : '')); if (!cond) process.exitCode = 1; }
  };
  return api;
};
