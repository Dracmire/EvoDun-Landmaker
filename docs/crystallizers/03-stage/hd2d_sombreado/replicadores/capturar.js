/* Screenshots of the Stage canvas for the shaded rooms, from the repository's index.html opened as a file. Needs Playwright with its Chromium.
   Usage, from the repository root:
     NODE_PATH=$(npm root -g) node docs/crystallizers/03-stage/hd2d_sombreado/replicadores/capturar.js <out_dir> [only_names_separated_by_commas]
   Env: EVO_ROOT=<dir of another checkout> (default: this repository).
   Each shot loads the page again (clean state). `up` = presses of the Up arrow (one cell each). Flags = the viewer keys:
     pt    : 1 flat tones + 2 contour           (default 3)
     forma : 1 round shapes + 2 far blur        (default 1)
     somb  : 1 relief (normal map) + 2 tint     (default 3, only rooms with `sombra`) */
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const ROOT = process.env.EVO_ROOT || path.resolve(__dirname, '../../../../..');
const OUT = process.argv[2], ONLY = process.argv[3] ? process.argv[3].split(',') : null;
if (!OUT) { console.error('usage: node capturar.js <out_dir> [names]'); process.exit(2); }

const SHOTS = [
  // the passes on the same spot
  { name: 'paso0_copia_original', id: 'throne_aliahan_hd2d' },
  { name: 'paso1_sala_larga', id: 'throne_aliahan_larga', pt: 0, forma: 0 },
  { name: 'paso2_tonos_planos', id: 'throne_aliahan_larga', pt: 1, forma: 0 },
  { name: 'paso3_contorno', id: 'throne_aliahan_larga', pt: 3, forma: 0 },
  { name: 'paso4_formas', id: 'throne_aliahan_larga', pt: 3, forma: 1 },
  { name: 'paso5_relieve', id: 'throne_aliahan_sombra', somb: 1 },
  { name: 'paso6_final', id: 'throne_aliahan_sombra', somb: 3 },
  // walking the shaded room
  { name: 'sala_040', id: 'throne_aliahan_sombra', up: 40 },
  { name: 'sala_100', id: 'throne_aliahan_sombra', up: 100 },
  { name: 'sala_170', id: 'throne_aliahan_sombra', up: 170 },
  // technique variants
  ...['trono_A', 'trono_B', 'trono_C', 'dac6_box', 'dac6_A', 'dac6_B', 'dac6_C', 'montana_box', 'montana_A', 'montana_B', 'montana_C', 'muelle_box', 'muelle_A', 'muelle_B', 'muelle_C']
    .map((m) => ({ name: 'modo_' + m, id: 'modo_' + m })),
  { name: 'montana_B_sin_contorno', id: 'modo_montana_B', pt: 1 },
];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1500, height: 900 } }), errs = [];
  page.on('pageerror', (e) => errs.push(e.message.slice(0, 200)));
  const settle = async (ms) => { await page.waitForTimeout(ms); await page.waitForFunction(() => document.querySelector('#busy').hidden && !window.__evo.slStats().pending, null, { timeout: 120000 }).catch(() => {}); };
  console.log('chromium', browser.version());
  for (const s of SHOTS.filter((x) => !ONLY || ONLY.includes(x.name))) {
    await page.goto('file://' + path.join(ROOT, 'index.html'));
    await page.waitForFunction(() => window.__evo);
    await page.selectOption('#modeSel', 'stage'); await settle(700);
    await page.click(`#examples button[data-id="${s.id}"]`); await settle(2500);
    for (let i = 0; i < (s.up || 0); i++) { await page.keyboard.press('ArrowUp'); await settle(20); }
    await settle(600);
    await page.evaluate((f) => {
      window.__pt = f.pt === undefined ? 3 : f.pt; window.__forma = f.forma === undefined ? 1 : f.forma; window.__somb = f.somb === undefined ? 3 : f.somb;
      window.__evo.draw();
    }, s);
    await settle(500);
    await page.locator('#stage canvas').first().screenshot({ path: path.join(OUT, s.name + '.png') });
    console.log(s.name);
  }
  console.log('page errors', errs.length, errs.slice(0, 3));
  await browser.close();
  if (errs.length) process.exit(1);
})().catch((e) => { console.error(e.message.slice(0, 300)); process.exit(1); });
