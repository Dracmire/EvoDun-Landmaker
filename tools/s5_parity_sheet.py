"""STAGE 5, D13: one contact sheet per room of the two NEUTRAL maquetas (tools/ui/s5_parity_shots.js): left = the DAC3 3D maqueta (bare, Box, Cam 9) with the footprint of the room outlined, right = the Stage 5 2.5D scene with
   every addition off, both at 16 px per tile. python3 tools/s5_parity_sheet.py [shots dir]   (needs Pillow)"""
import sys, os, json
from PIL import Image, ImageDraw
d = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..', 'docs', 'crystallizers', '07-stage5', 'shots', 'd13')
meta = json.load(open(os.path.join(d, 'parity.json')))
GAP, TOP, BG, TXT, OUT, MINW = 8, 64, (20, 18, 28), (230, 220, 200), (255, 0, 200), 470
def caption(dr, x, lines):
    for k, t in enumerate(lines):
        dr.text((x + 6, 6 + 15 * k), t, fill=TXT)
for room in sorted(meta['rooms'], key=int):
    m = meta['rooms'][room]
    a = Image.open(os.path.join(d, f'room{room}_dac3.png')).convert('RGB')
    ol = json.load(open(os.path.join(d, f'room{room}_dac3_outline.json')))
    dr = ImageDraw.Draw(a)
    for (x0, y0), (x1, y1) in ol['edges']:
        dr.line([(x0, y0), (x1, y1)], fill=OUT, width=1)
    b = Image.open(os.path.join(d, f'room{room}_s5.png')).convert('RGB')
    wa, wb = max(a.width, MINW), max(b.width, MINW); h = max(a.height, b.height)
    sheet = Image.new('RGB', (wa + wb + GAP, h + TOP), BG); sd = ImageDraw.Draw(sheet)
    sheet.paste(a, (0, TOP)); sheet.paste(b, (wa + GAP, TOP))
    caption(sd, 0, [f"DAC3 3D maqueta, BARE (Box, Cam 9), room {room}", f"{m['dac3']['walkable']} walkable tiles, one terrace = {m['dac3']['terrace_jump_px']} px, magenta = footprint", "every level has its own tone (sub-levels +-5 %)"])
    caption(sd, wa + GAP, [f"Stage 5 2.5D scene, NEUTRAL (all additions off), room {room}", f"{m['s5']['walkable']} walkable tiles, one terrace = {m['s5']['terrace_jump_px']} px", "one tone per terrace (checker only); sub-levels read only by their front faces"])
    out = os.path.join(d, f'sheet_room{room}.png'); sheet.save(out); print('room', room, sheet.size)
