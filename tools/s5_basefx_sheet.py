"""STAGE 5, V11: one sheet from the shots of tools/ui/stage5_basefx_shots.js: the whole panel at base 1 | 0.5 | 0.2 side by side and under it the same x3 crop (a 200 x 125 box of pillars and walls
at (620, 300) of the 1220 x 685 panel) of each. -> docs/crystallizers/07-stage5/shots/v11/sheet_base.png
     python3 tools/s5_basefx_sheet.py [dir]"""
import sys, os
from PIL import Image, ImageDraw
D = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '../docs/crystallizers/07-stage5/shots/v11')
BASES = [('1', 'base 1 (V3-V10)'), ('05', 'base 0.5'), ('02', 'base 0.2')]
CX, CY, CW, CH, K = 620, 300, 200, 125, 3
ims = [Image.open(os.path.join(D, f'union_base{k}.png')).convert('RGB') for k, _ in BASES]
w, h = ims[0].size
sheet = Image.new('RGB', (w * 3, h + CH * K + 40), (24, 24, 28)); dr = ImageDraw.Draw(sheet)
for i, (im, (_, label)) in enumerate(zip(ims, BASES)):
    sheet.paste(im, (i * w, 0)); dr.text((i * w + 8, 6), label, fill=(255, 255, 255))
    sheet.paste(im.crop((CX, CY, CX + CW, CY + CH)).resize((CW * K, CH * K), Image.NEAREST), (i * w + (w - CW * K) // 2, h + 30))
sheet.save(os.path.join(D, 'sheet_base.png')); print('sheet', sheet.size)
