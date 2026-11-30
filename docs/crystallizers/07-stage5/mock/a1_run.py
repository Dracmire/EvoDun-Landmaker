import sys, time, json, math, numpy as np, cv2
sys.path.insert(0, '/tmp/mock25d')
import a1real as A
from PIL import Image, ImageDraw
CHAIN = [27, 20, 17, 6, 5]
KW = dict(light=0.4, core=0.55, bl=(8, 24), ao=0.8, ao_s=10, fog=0.5, edges=True)
POSES = (('base', (0, 0)), ('izq', (-1, 0)), ('der', (1, 0)), ('arriba', (0, -1)))
OUT = '/tmp/mock25d/a1/final2'; import os; os.makedirs(OUT, exist_ok=True)
rooms = [int(a) for a in sys.argv[1:]] or CHAIN
NFR = int(os.environ.get('NFR', 48))
allm = {}
for r in rooms:
    t0 = time.time(); R = A.Room(f'/tmp/mock25d/a1/ps2/r{r}/A1in_room{r}.npz')
    simple = np.load(f'/tmp/mock25d/a1/ps2/r{r}/A1in_room{r}.npz')['rgb_simple'][A.CROP:-A.CROP, A.CROP:-A.CROP]
    m = {'frame_hw': [R.Hh, R.Ww], 'out_hw': [R.Hh - 2 * A.CROP, R.Ww - 2 * A.CROP], 'Kc': R.Kc, 'Z0_keys': R.Z0.round(2).tolist(), 'zlo_zhi': [R.zlo, R.zhi], 'Zh': R.Zh, 'poses': {}}
    imgs = {}
    hero_c = {}
    for name, (tx, ty) in POSES:
        img, cov, hv = A.fx(R, tx, ty, **KW); imgs[name] = img
        c = (slice(A.CROP, R.Hh - A.CROP), slice(A.CROP, R.Ww - A.CROP))
        # hero centroid in the warped frame (flag 'hero' of warp)
        cs, cov_, u, hero, ext, jmp, crs = R.warp(tx, ty); hm = hero[c] > 0.5
        ys, xs = np.where(hm); hero_c[name] = [float(xs.mean()), float(ys.mean())] if len(xs) else None
        hb = [int(xs.min()), int(xs.max()), int(ys.min()), int(ys.max())] if len(xs) else None
        valid = ext[c] < 0.5
        black = int(((img.max(-1) < 8) & valid).sum())
        m['poses'][name] = {'hero_px': int(hm.sum()), 'hero_bbox_xxyy': hb, 'holes_pct': round(100 * float((cov[c] < 0.5).mean()), 3), 'wide_holes_pct': round(100 * float(hv.mean()), 3), 'pure_black_px_in_geometry': black,
                            'edge_px_pct': round(100 * float(((jmp[c] > 0.5) | (crs[c] > 0.5)).mean()), 2)}
    m['hero_centroid_px'] = hero_c
    m['hero_shift_max_px'] = max(math.hypot(hero_c[n][0] - hero_c['base'][0], hero_c[n][1] - hero_c['base'][1]) for n in hero_c if hero_c[n] and hero_c['base'])
    # sheet: simple | base | izq | der | arriba  (x2)
    row = [simple] + [imgs[n] for n, _ in POSES]; lab = ['E simple (anterior)', 'A1 base', 'A1 izq', 'A1 der', 'A1 arriba']
    row2 = [cv2.resize(i, None, fx=2, fy=2, interpolation=cv2.INTER_NEAREST) for i in row]
    h = row2[0].shape[0]; w = sum(i.shape[1] for i in row2) + 12 * 6
    sheet = Image.new('RGB', (w, h + 30), (18, 15, 28)); d = ImageDraw.Draw(sheet); x = 12
    for i, t in zip(row2, lab):
        sheet.paste(Image.fromarray(i), (x, 26)); d.text((x, 8), f'room {r} · {t}', fill=(236, 232, 247)); x += i.shape[1] + 12
    sheet.save(f'{OUT}/sheet_a1_room{r}.png')
    for n in imgs: Image.fromarray(imgs[n]).save(f'{OUT}/r{r}_{n}.png')
    # orbit gif
    frames = []
    for k in range(NFR):
        th = 2 * math.pi * k / NFR; img, _, _ = A.fx(R, math.cos(th), 0.5 * math.sin(th), **KW); frames.append(Image.fromarray(img))
    frames[0].save(f'{OUT}/r{r}_orbita.gif', save_all=True, append_images=frames[1:], duration=50, loop=0, optimize=False)
    m['seconds'] = round(time.time() - t0, 1); allm[r] = m
    print(r, json.dumps({k: m[k] for k in ('out_hw', 'hero_shift_max_px', 'seconds')}), {n: (p['wide_holes_pct'], p['pure_black_px_in_geometry']) for n, p in m['poses'].items()}, flush=True)
json.dump(allm, open(f'{OUT}/metrics_{"_".join(map(str, rooms))}.json', 'w'), indent=1)
