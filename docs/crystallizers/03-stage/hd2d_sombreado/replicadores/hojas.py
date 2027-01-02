#!/usr/bin/env python3
"""Builds the sheets of ../resultados from a folder of screenshots made by capturar.js.

    python3 hojas.py <shots_dir>

Panels are scaled to 760 px wide and the sheet is reduced to 256 colours to keep the repository light; compare pixels with
comparar.py on full screenshots, never on these sheets. Needs Pillow.
"""
import pathlib
import sys

from PIL import Image, ImageDraw, ImageFont

OUT = pathlib.Path(__file__).resolve().parent.parent / 'resultados'
W = 760

SHEETS = {
    '01_pases': ('Los pases sobre el mismo punto', [
        ('paso0_copia_original', '0 · copia HD-2D anterior (PR #209)'), ('paso1_sala_larga', '1 · sala ×3 con props (sin pintura)'),
        ('paso2_tonos_planos', '2 · + tonos planos'), ('paso3_contorno', '3 · + contorno y canto'),
        ('paso4_formas', '4 · + formas redondas y llamas 2D'), ('paso5_relieve', '5 · + luz y mapa normal'),
        ('paso6_final', '6 · + tinte (sala aprobada)')]),
    '02_recorrido': ('La sala sombreada recorrida hacia el trono', [
        ('paso6_final', 'entrada'), ('sala_040', '40 pasos'), ('sala_100', '100 pasos'), ('sala_170', '170 pasos')]),
    '03_modos_trono': ('Trono: Box, A, B, C', [
        ('paso6_final', 'Box (sala aprobada)'), ('modo_trono_A', 'A · Contour'), ('modo_trono_B', 'B · Distance'), ('modo_trono_C', 'C · Curves')]),
    '04_modos_dac6': ('Sala DAC 6: Box, A, B, C', [
        ('modo_dac6_box', 'Box'), ('modo_dac6_A', 'A · Contour'), ('modo_dac6_B', 'B · Distance'), ('modo_dac6_C', 'C · Curves')]),
    '05_modos_montana': ('Terreno Snake Mountain: Box, A, B, C', [
        ('modo_montana_box', 'Box'), ('modo_montana_A', 'A · Contour'), ('modo_montana_B', 'B · Distance'), ('modo_montana_C', 'C · Curves')]),
    '06_modos_muelle': ('Terreno Shrine Pier: Box, A, B, C', [
        ('modo_muelle_box', 'Box'), ('modo_muelle_A', 'A · Contour'), ('modo_muelle_B', 'B · Distance'), ('modo_muelle_C', 'C · Curves')]),
    '07_contorno': ('Montaña B con y sin contorno (tecla 2)', [
        ('modo_montana_B', 'con contorno'), ('montana_B_sin_contorno', 'sin contorno')]),
}


def font(size):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/System/Library/Fonts/Supplemental/Arial Bold.ttf', 'arialbd.ttf'):
        try:
            return ImageFont.truetype(p, size)
        except OSError:
            pass
    return ImageFont.load_default()


def main(src):
    OUT.mkdir(parents=True, exist_ok=True)
    for name, (title, panels) in SHEETS.items():
        ims = []
        for shot, label in panels:
            im = Image.open(src / (shot + '.png')).convert('RGB')
            im = im.crop((0, 48, im.width, im.height))
            ims.append((im.resize((W, round(im.height * W / im.width)), Image.LANCZOS), label))
        H = ims[0][0].height
        rows = (len(ims) + 1) // 2
        sheet = Image.new('RGB', (2 * W + 10, 40 + rows * (H + 34)), (14, 12, 22))
        d = ImageDraw.Draw(sheet)
        d.text((10, 10), title, fill=(255, 226, 160), font=font(20))
        for i, (im, label) in enumerate(ims):
            x, y = (i % 2) * (W + 10), 40 + (i // 2) * (H + 34)
            d.text((x + 10, y + 7), label, fill=(232, 232, 240), font=font(16))
            sheet.paste(im, (x, y + 30))
        sheet.quantize(colors=256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).save(OUT / (name + '.png'), optimize=True)
        print(name, sheet.size, (OUT / (name + '.png')).stat().st_size)


main(pathlib.Path(sys.argv[1]))
