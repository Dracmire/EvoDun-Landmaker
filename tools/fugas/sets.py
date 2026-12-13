"""Image sets for tools/fugas/run.py: crop, masks (UI, sprites) and floor polygons.

All coordinates are pixels of the original capture. `src` = (root, path): root `refs` is
docs/crystallizers/03-stage/refs and root `judge` is the folder of the seven 3F shots (branch
docs/juez-5f-remake). The floor polygons (`floors`) are drawn by hand on each shot; without them only the
integrated image is measured. `hero` = hero height / frame height, read by eye (+-10 %).
"""
import math


def circ(cx, cy, r, n=28):
    return [(cx + r * math.cos(2 * math.pi * k / n), cy + r * math.sin(2 * math.pi * k / n)) for k in range(n)]


def rect(x0, y0, x1, y1):
    return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]


SETS = {'dq3_3f': {}, 'dq3_najimi': {}, 'dq3_throne': {}, 'ot2': {}}


# ---------------- DQ3, floor 3F of the Dreamers' Tower (remake) -- the Stage 3 judge ----------------
def dq(name, file, crop, minimap, wm, sprites, floors, hero, extra=()):
    SETS['dq3_3f'][name] = dict(src=('judge', file), crop=crop, hero=hero, floors=floors,
                                masks=[circ(*minimap), rect(*wm)] + [rect(*s) for s in sprites] + [list(e) for e in extra])


dq('dq3_Y16', 'juez_3f_Y16.png', (4, 4, 1318, 741), (1197, 115, 95), (1255, 590, 1318, 652), [(625, 378, 708, 532)],
   [[(430, 130), (760, 130), (930, 420), (900, 505), (470, 505), (432, 410)],
    [(570, 575), (752, 575), (768, 745), (560, 745)],
    [(770, 585), (890, 585), (900, 745), (775, 745)]], 0.094)
dq('dq3_H24', 'juez_3f_H24.png', (3, 3, 1319, 744), (1195, 130, 92), (1255, 662, 1318, 725), [(600, 372, 885, 468)],
   [[(0, 400), (1190, 400), (1200, 612), (250, 612), (0, 602)],
    [(900, 90), (1190, 90), (1190, 400), (900, 400)]], 0.098, extra=[rect(0, 0, 790, 185)])
dq('dq3_X0', 'juez_3f_X0.png', (4, 4, 1323, 743), (1198, 128, 92), (1258, 596, 1323, 652), [],
   [[(0, 262), (1327, 262), (1327, 376), (0, 376)],
    [(0, 602), (1327, 602), (1327, 747), (0, 747)]], None, extra=[rect(440, 0, 830, 235)])
dq('dq3_X3', 'juez_3f_X3.png', (3, 3, 1317, 738), (1190, 125, 92), (1253, 658, 1317, 718),
   [(608, 368, 900, 462), (125, 425, 165, 490)],
   [[(0, 345), (1090, 345), (1320, 420), (1320, 600), (0, 620)]], 0.100)
# the file juez_3f_X4.png is in fact room X5
dq('dq3_X4', 'juez_3f_X4.png', (3, 3, 1320, 743), (1197, 128, 92), (1255, 660, 1320, 720), [(438, 372, 735, 468)],
   [[(200, 320), (910, 320), (1005, 540), (1000, 745), (280, 745), (250, 580), (210, 420)],
    [(190, 245), (905, 245), (910, 320), (195, 320)],
    [(200, 150), (870, 150), (895, 245), (195, 245)]], 0.107)
dq('dq3_Y10', 'juez_3f_Y10.png', (3, 3, 1320, 739), (1197, 130, 92), (1255, 660, 1320, 720), [(612, 388, 805, 612)],
   [[(545, 105), (690, 105), (700, 320), (690, 370), (810, 375), (1010, 355), (1290, 640), (1300, 742), (425, 742), (500, 420)]], 0.097)
dq('dq3_Y11', 'juez_3f_Y11.png', (3, 3, 1319, 739), (1195, 128, 92), (1255, 660, 1320, 720), [(630, 255, 700, 418)],
   [[(205, 395), (505, 395), (505, 415), (640, 415), (640, 110), (760, 110), (800, 330), (890, 742), (0, 742), (0, 660), (205, 430)]], 0.090)

# ---------------- DQ3, floor 2 of the same tower (video frames, extension) ----------------
NAJ = 'dq3/remake/najimi_f2/'
_MM694 = [circ(627, 66, 48), rect(620, 318, 684, 364)]  # minimap and "THE BOSS ROOM" mark of the 694 x 391 frames


def naj(name, file, wide):
    if wide:  # 694 x 391, with minimap
        SETS['dq3_najimi'][name] = dict(src=('refs', NAJ + file), crop=(0, 0, 694, 390), masks=_MM694, floors=None, hero=None)
    else:     # 555 x 312, with a 15 px white strip on top
        SETS['dq3_najimi'][name] = dict(src=('refs', NAJ + file), crop=(0, 15, 555, 312), masks=[], floors=None, hero=None)


naj('naj_0137', 'rv_f2_0137_dragon_statue_balustrade_hexagram_window.png', False)
naj('naj_0143', 'rv_f2_0143_nw_room_chest_hexagram_window.png', True)
naj('naj_0145', 'rv_f2_0145_hexagram_window_grass_stairs_right.jpg', False)
naj('naj_0147', 'rv_f2_0147_stair_landing_arched_window_grass.jpg', False)
naj('naj_0149', 'rv_f2_0149_gallery_arch_chest_sky_beyond.jpg', False)
naj('naj_0153', 'rv_f2_0153_arcade_beam_lantern_pillar_sky.jpg', False)
naj('naj_0156', 'rv_f2_0156_corridor_carved_pillar_pairs.png', True)
naj('naj_0158', 'rv_f2_0158_torch_pillars_wall_vegetation.jpg', False)
naj('naj_0202', 'rv_f2_0202_two_huge_pillars_hexagram_stairs.png', True)
naj('naj_0204', 'rv_f2_0204_stepped_pillars_courtyard_stairs.jpg', False)
naj('naj_0206', 'rv_f2_0206_hexagram_before_stairs_torch_pillars.jpg', False)
naj('naj_0208', 'rv_f2_0208_owl_pillars_chest_platform.jpg', False)
naj('naj_0214', 'rv_f2_0214_wall_frieze_shadow_torch_pillar.jpg', False)

# ---------------- DQ3, throne rooms (game captures, no known crop) ----------------
SETS['dq3_throne']['thr_054537'] = dict(src=('refs', 'dq3/remake/r_20261029_054537_throne_room_orange.png'), crop=(0, 0, 1278, 643), masks=[], floors=None, hero=None)
SETS['dq3_throne']['thr_054600'] = dict(src=('refs', 'dq3/remake/r_20261029_054600_hall_torch_rows.png'), crop=(0, 0, 1132, 620), masks=[], floors=None, hero=None)

# ---------------- OT2 (five captures of Stage 3 step 1 and the library) ----------------
OT = 'oct2/'


def ot(name, file, crop, masks, floors):
    SETS['ot2'][name] = dict(src=('refs', OT + file), crop=crop, masks=masks, floors=floors, hero=None)


ot('ot2_03', 'oct2_03_saloon_cutaway_interior.png', (10, 10, 1325, 742),
   [rect(410, 290, 465, 405), rect(518, 305, 578, 425), rect(802, 305, 852, 398), rect(636, 398, 702, 540),
    rect(715, 366, 780, 498), rect(1262, 598, 1318, 648), rect(0, 602, 1335, 752)],
   [[(310, 300), (1050, 300), (1195, 590), (160, 590)]])
ot('ot2_09', 'oct2_09_courtroom_axial_backlight_balustrade_fg.png', (8, 8, 1319, 748),
   [rect(540, 438, 590, 518), rect(632, 478, 702, 588), rect(130, 440, 350, 600), rect(940, 420, 1200, 610), rect(1262, 680, 1318, 732)],
   [[(445, 505), (890, 505), (1010, 640), (1010, 712), (330, 712), (340, 630)],
    [(465, 460), (870, 460), (890, 505), (445, 505)]])
ot('ot2_13', 'oct2_13_night_street_axis_stairs_a.png', (3, 3, 1322, 635),
   [[(1325, 220), (1325, 638), (915, 638)], rect(590, 255, 645, 355), rect(675, 245, 725, 335), rect(825, 300, 880, 415),
    rect(925, 300, 975, 400), rect(100, 320, 145, 395), rect(185, 330, 235, 405)],
   [[(0, 330), (485, 330), (500, 312), (800, 312), (830, 335), (1325, 335), (1325, 638), (0, 638)],
    [(520, 0), (795, 0), (800, 305), (500, 305)]])
ot('ot2_16', 'oct2_16_plaza_fountain_twin_stairs_floor_decal_lions.png', (8, 8, 1319, 744),
   [rect(560, 115, 602, 192), rect(620, 125, 657, 188), rect(708, 335, 762, 408), rect(765, 340, 807, 412),
    rect(638, 383, 702, 478), rect(403, 538, 467, 642), rect(478, 543, 537, 652), rect(372, 78, 398, 128), rect(1262, 680, 1318, 732)],
   [[(0, 370), (540, 362), (850, 365), (1130, 395), (1130, 500), (950, 520), (960, 640), (1000, 700), (330, 700), (330, 580), (290, 520), (0, 490)],
    [(345, 200), (520, 190), (540, 395), (400, 420), (325, 340)],
    [(740, 100), (830, 100), (1000, 260), (990, 340), (840, 355)]])
ot('ot2_20', 'oct2_20_library_grand_stairs_carpet_symmetry.png', (8, 8, 1322, 655),
   [rect(535, 175, 912, 358), rect(593, 362, 652, 462), rect(693, 362, 757, 462), rect(1160, 348, 1217, 442), rect(1262, 598, 1318, 648)],
   [[(285, 385), (1045, 385), (1100, 480), (790, 460), (800, 520), (805, 620), (790, 655), (550, 655), (540, 520), (555, 460), (250, 480)]])
ot('ot2_dun0058', 'oct2_dun_0058_long_bridge_twin_pillars_fg_braziers.jpg', (0, 44, 764, 432), [rect(355, 212, 402, 268)],
   [[(345, 95), (378, 95), (448, 438), (255, 438)]])
