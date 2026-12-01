"""STAGE 5, V6: a contact sheet per room of the Relief shots (tools/ui/stage5_relief_shots.js): columns = flat off | flat on | depth far-left off | depth far-left on.
   python3 tools/s5_relief_sheet.py [shots dir]   (needs Pillow)"""
import sys, os
from PIL import Image, ImageDraw
d = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..', 'docs', 'crystallizers', '07-stage5', 'shots', 'v6')
cols = [('off_flat', 'Relief off, flat'), ('on_flat', 'Relief on, flat'), ('off_far', 'Relief off, depth, pose (-1, 0)'), ('on_far', 'Relief on, depth, pose (-1.5, 0)')]
for room in (17, 6, 20):
    ims = [Image.open(os.path.join(d, f'room{room}_{k}.png')).convert('RGB') for k, _ in cols]
    h = max(i.height for i in ims); w = sum(i.width for i in ims) + 6 * (len(ims) - 1)
    sheet = Image.new('RGB', (w, h + 22), (20, 18, 28)); dr = ImageDraw.Draw(sheet); x = 0
    for im, (_, t) in zip(ims, cols):
        sheet.paste(im, (x, 22)); dr.text((x + 6, 5), t, fill=(230, 220, 200)); x += im.width + 6
    sheet.save(os.path.join(d, f'sheet_room{room}.png')); print('room', room, sheet.size)
