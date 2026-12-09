#!/usr/bin/env python3
"""P3 sheets (captures, not controls, not in the viewer). Usage: maqueta_muros_shots.py PACKDIR
  PACKDIR/muros/hoja_muros.png   the tables of section 2 of the request (thickness, junctions, elbows, face height, functions and the contradictions found) from muros/muros.json
  PACKDIR/hoja_capas.png         the five layers: the four pixel layers drawn alone and the merged frame (reduced 1/4), the label layer from above"""
import json, pathlib, sys
from PIL import Image, ImageDraw, ImageFont
pack = pathlib.Path(sys.argv[1]); J = json.loads((pack / 'muros' / 'muros.json').read_text())
def font(sz):
    try: return ImageFont.load_default(size=sz)
    except TypeError: return ImageFont.load_default()
F = font(13); L = []
def sec(t): L.append(''); L.append('== ' + t)
def row(*c, w=(46, 8, 8, 8, 8)): L.append(''.join(str(x).ljust(w[min(k, len(w) - 1)]) for k, x in enumerate(c)))
sec('2.1 wall thickness (cells; the cara is not a wall) - cells, min / median / max')
for k, v in J['thickness']['tables']['byClass'].items(): row(k, v['cells'], v['min'], v['median'], v['max'])
sec('by pair of room functions (cells, min / median / max)')
for k, v in J['thickness']['tables']['byPair'].items(): row(k, v['cells'], v['min'], v['median'], v['max'])
sec('2.3 height of the south face, on the frame of main - walls with a south face / visible / % visible / height cells min-median-max')
for k, v in J['faceHeight']['byKindAndFunction'].items(): row(k, v['south'], v['visible'], v['pctVisible'], '%s/%s/%s' % (v['heightCells'].get('min'), v['heightCells'].get('median'), v['heightCells'].get('max')))
sec('2.4 the 19 junctions - apertures, widths, jambas, jambas touching a pillar cap (overlap)')
for j in J['junctions']: row(j['id'] + ' ' + j['fn'], j['apertures'], ' '.join(map(str, j['width'])), j['jambas'], '%d (%d)' % (j['jambasTouch'], j['jambasOverlap']), w=(40, 6, 26, 8, 8))
t = J['junctionTotals']; row('total', t['apertures'], '', t['jambas'], '%d (%d)' % (t['jambasTouch'], t['jambasOverlap']), w=(40, 6, 26, 8, 8))
sec('elbows (an L corner) and bulk, by function of the rooms around: n / touch a pillar cap / overlap')
for k, v in J['elbows']['byFunction'].items(): row(k, v['n'], v['touch'], v['overlap'])
sec('2.2 functions of the rooms: the words of [U], and the contradictions as found')
for c in J['functions']['contradictions']: L.append('(%s) %s' % (c['code'], c['text'][:150])); 
im = Image.new('RGB', (1000, 18 * len(L) + 20), (250, 250, 250)); d = ImageDraw.Draw(im)
for k, l in enumerate(L): d.text((10, 10 + 18 * k), l, fill=(0, 0, 0), font=F)
im.save(pack / 'muros' / 'hoja_muros.png'); print('png hoja_muros', im.size)
# the layers sheet
names = ['piso', 'muros', 'escaleras', 'pilares']; ims = [Image.open(pack / 'previews' / (n + '_sola.png')).convert('RGBA') for n in names] + [Image.open(pack / 'vistas' / 'cuadro_main.png').convert('RGBA')]
w, h = ims[0].size; s = 4; tw, th = w // s, h // s; lab = Image.open(pack / 'vistas' / 'etiquetas_cenital.png').convert('RGBA'); lw = int(lab.size[0] * th / lab.size[1]); lab = lab.resize((lw, th), Image.NEAREST)
sheet = Image.new('RGB', (tw * 3 + 20, (th + 22) * 2 + 10), (24, 20, 36)); d = ImageDraw.Draw(sheet)
for k, (n, im2) in enumerate(zip(names + ['cuadro fusionado (main)'], ims)):
    bg = Image.new('RGBA', im2.size, (60, 56, 72, 255)); bg.alpha_composite(im2); r = bg.resize((tw, th), Image.LANCZOS); x, y = (k % 3) * (tw + 10), (k // 3) * (th + 22) + 22; sheet.paste(r.convert('RGB'), (x, y)); d.text((x + 4, y - 18), n, fill=(230, 230, 230), font=F)
x, y = 2 * (tw + 10), (th + 22) + 22; sheet.paste(lab.convert('RGB').crop((0, 0, min(lw, tw), th)), (x, y)); d.text((x + 4, y - 18), 'etiquetas (cenital, atributo, no se dibuja)', fill=(230, 230, 230), font=F)
sheet.save(pack / 'hoja_capas.png'); print('png hoja_capas', sheet.size)
