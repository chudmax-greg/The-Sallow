"""Named heads, hairstyles and zombie versions, built on head2's drawing helpers. Same 38x46 cell, same anchors."""
import sys, numpy as np
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
import head2 as h
from head2 import blank, put, get, stamp, row, outline, dome, q, clumps, hair_shadow, span, SIDE, W, H, OX, OY
from PIL import Image, ImageDraw, ImageFont

def jaw(top, low): return {**{i + 1: v for i, v in enumerate(top)}, **{y: top[-1] for y in range(len(top) + 1, 21)}, **{21 + i: v for i, v in enumerate(low)}}
JAW = {'vet': jaw([5, 8, 10, 12, 13, 14], [13, 13, 13, 13, 12, 12, 11, 10, 8, 7, 5]), 'gaunt': jaw([5, 8, 10, 12, 13, 14], [13, 12, 12, 11, 11, 10, 9, 8, 7, 6, 4]),
       'broad': jaw([6, 9, 11, 13, 14, 15], [15, 15, 15, 14, 14, 14, 13, 12, 10, 9, 7]), 'soft': jaw([5, 8, 10, 12, 13, 14], [13, 13, 12, 12, 11, 10, 9, 8, 7, 5, 4]),
       'long': jaw([5, 8, 10, 11, 12, 13], [13, 12, 12, 12, 11, 11, 10, 9, 8, 6, 4]), 'round': jaw([5, 8, 10, 12, 13, 14], [14, 14, 14, 14, 13, 13, 12, 11, 9, 7, 5]),
       'fem': jaw([5, 8, 10, 11, 12, 13], [12, 12, 11, 11, 10, 9, 8, 7, 5, 4, 3])}
HEADS = {  # name: jaw, brows, eyes, nose, mouth, flags
    'Veteran':   dict(jaw='vet', brows='heavy', eyes='hooded', nose='straight', mouth='frown', hollow=1),
    'Scarecrow': dict(jaw='gaunt', brows='thin', eyes='narrow', nose='hooked', mouth='thin', hollow=2),
    'Bulldog':   dict(jaw='broad', brows='flat', eyes='hooded', nose='broad', mouth='frown', hollow=0),
    'Widow':     dict(jaw='fem', brows='fem', eyes='open', nose='small', mouth='full', hollow=0, fem=1),
    'Greenhorn': dict(jaw='soft', brows='flat', eyes='open', nose='straight', mouth='thin', hollow=0, young=1),
    'Preacher':  dict(jaw='long', brows='thin', eyes='tired', nose='straight', mouth='thin', hollow=1, old=1),
    'Brawler':   dict(jaw='broad', brows='angry', eyes='narrow', nose='crooked', mouth='wide', hollow=0),
    'Farmhand':  dict(jaw='round', brows='flat', eyes='open', nose='broad', mouth='smirk', hollow=0, young=1),
    'Gambler':   dict(jaw='vet', brows='angry', eyes='narrow', nose='hooked', mouth='smirk', hollow=1),
    'Nurse':     dict(jaw='soft', brows='fem', eyes='open', nose='small', mouth='lips', hollow=0, fem=1),
    'Drifter':   dict(jaw='fem', brows='fem', eyes='narrow', nose='straight', mouth='lips', hollow=1, fem=1),
    'Matron':    dict(jaw='soft', brows='fem', eyes='hooded', nose='small', mouth='lips', hollow=0, fem=1, old=1),
}
def inF(F, y, x): return y in F and span(F[y])[0] <= x <= span(F[y])[1]
def inS(y, x): return y in SIDE and SIDE[y][0] <= x <= SIDE[y][1]
def BH(F): b = {y: v for y, v in F.items() if y <= 20}; m = F[20]; b.update({21: m, 22: m - 1, 23: m - 2, 24: m - 3, 25: m - 5, 26: m - 7, 27: m - 9}); return b

def front(P):
    F = JAW[P['jaw']]; g = blank(); n0, n1 = 12, 19
    for y in range(29, 40): row(g, y, n0, n1, '2'); row(g, y, n0, n0 + 1, '3'); row(g, y, n1 - 1, n1, '1')
    for y in (30, 31, 32, 33): row(g, y, n0, n1, '1')
    rx = F[20] + 1.5
    for y, hw in F.items():
        x0, x1 = span(hw)
        for x in range(x0, x1 + 1):
            if y <= 15: put(g, y, x, q(dome(y, x, 15.5, 11, rx, 12.5), (.9, .62, .3, .05), '54321'))
            else:
                u = (x - x0) / max(1, x1 - x0); put(g, y, x, '4' if u < .3 else '3' if u < .7 else '2' if u < .93 else '1')
    if P.get('fem'): row(g, 17, 6, 12, '3'); row(g, 17, 19, 25, '3'); row(g, 16, 6, 12, '3' if P.get('old') else '4'); row(g, 16, 19, 25, '3')
    else:
      for y in ((17, 18, 19) if P.get('young') else (16, 17, 18, 19)): row(g, y, 5, 13, '2'); row(g, y, 18, 26, '2'); row(g, y, 25, 26, '1')
    e0, e1 = span(F[18])[0] - 1, span(F[18])[1] + 1
    for y in (17, 18, 19, 20, 21): put(g, y, e0, '3'); put(g, y, e1, '2')
    put(g, 18, e0, '2'); put(g, 19, e0, '2'); put(g, 19, e1, '1'); put(g, 20, e1, '1')
    for r, c, s in {'heavy': ((15, 6, 'BBBBB'), (15, 21, 'BBBBB'), (16, 7, 'BBBBBBB'), (16, 18, 'BBBBBBB')), 'flat': ((16, 6, 'BBBBBBB'), (16, 19, 'BBBBBBB')),
                    'thin': ((15, 7, 'BBBB'), (16, 6, 'B'), (16, 11, 'B'), (15, 21, 'BBBB'), (16, 20, 'B'), (16, 25, 'B')),
                    'angry': ((15, 6, 'BBB'), (16, 8, 'BBBBBB'), (15, 23, 'BBB'), (16, 18, 'BBBBBB')),
                    'fem': ((14, 8, 'BBBB'), (15, 6, 'BB'), (15, 12, 'B'), (14, 20, 'BBBB'), (15, 19, 'B'), (15, 24, 'BB'))}[P['brows']]: stamp(g, r, c, s)
    for r, c, s in {'hooded': ((18, 6, 'L11111L'), (18, 19, 'L11111L'), (19, 6, 'LWIPIW'), (19, 20, 'WIPIWL'), (19, 12, '2'), (19, 19, '2')),
                    'open': ((17, 6, 'LLLLLLL'), (18, 6, 'LWIPIW'), (19, 7, 'WIIIW'), (17, 19, 'LLLLLLL'), (18, 20, 'WIPIWL'), (19, 20, 'WIIIW')),
                    'narrow': ((18, 6, 'LLLLLLL'), (19, 7, '2IPI2'), (18, 19, 'LLLLLLL'), (19, 20, '2IPI2'))}[{'tired': 'hooded'}.get(P['eyes'], P['eyes'])]: stamp(g, r, c, s)
    if P.get('fem'): stamp(g, 16 if P['eyes'] == 'open' else 17, 5, 'L'); stamp(g, 16 if P['eyes'] == 'open' else 17, 26, 'L')
    if not P.get('fem'): stamp(g, 20, 7, '22222'); stamp(g, 20, 20, '22222')
    stamp(g, 21, 4, '4444443'); stamp(g, 21, 20, '333332')
    if P.get('old') or P['eyes'] == 'tired': stamp(g, 21, 7, '2222'); stamp(g, 21, 21, '2222')
    if P.get('old'): stamp(g, 19, 4, '2'); stamp(g, 19, 27, '1'); stamp(g, 11, 9, '33333333333333')
    nose = P['nose']
    if nose != 'small':
      for y in (17, 18, 19, 20, 21): stamp(g, y, 14, ('3542' if nose == 'hooked' else '3432') if y > 18 else '3433')
    if nose == 'crooked': stamp(g, 20, 14, '.3432'[1:] ); stamp(g, 20, 15, '3432'); stamp(g, 21, 15, '3432'); stamp(g, 20, 14, '3'); stamp(g, 21, 14, '3'); stamp(g, 22, 15, '4543'); stamp(g, 23, 14, '214432'); stamp(g, 24, 15, '2222')
    elif nose == 'straight': stamp(g, 22, 14, '4543'); stamp(g, 23, 13, '214432'); stamp(g, 23, 18, '1'); stamp(g, 24, 14, '2222')
    elif nose == 'small': stamp(g, 20, 15, '5'); stamp(g, 21, 15, '54'); stamp(g, 22, 14, '4543'); stamp(g, 23, 14, '2332'); stamp(g, 24, 15, '22')
    elif nose == 'broad': stamp(g, 22, 13, '445432'); stamp(g, 23, 12, '21444321'); stamp(g, 24, 13, '222222')
    else: stamp(g, 22, 14, '4542'); stamp(g, 23, 14, '4542'); stamp(g, 24, 13, '214412'); stamp(g, 25, 14, '2222')
    for y in {0: (), 1: (23, 24), 2: (22, 23, 24, 25, 26)}[P['hollow']]:
        x0, x1 = span(F[y]); stamp(g, y, x0 + 1, '222' if P['hollow'] == 1 else '2222'); stamp(g, y, x1 - 4, '2211')
    for y in range(25, 32):
        x0, x1 = span(F[y])
        for x in range(x0, x1 + 1):
            u = (x - x0) / max(1, x1 - x0); put(g, y, x, ('4' if u < .35 else '3' if u < .72 else '2' if u < .93 else '1') if (P.get('fem') or P.get('young')) else ('3' if u < .12 else 't' if u < .7 else '2' if u < .93 else '1'))
    if nose == 'hooked': stamp(g, 25, 14, '2222')
    if P['hollow'] == 2:
        for y in (25, 26): stamp(g, y, span(F[y])[0] + 1, '222'); stamp(g, y, span(F[y])[1] - 3, '211')
    if not P.get('young') and (not P.get('fem') or P.get('old')): stamp(g, 25, 12, '2'); stamp(g, 26, 11, '2'); stamp(g, 25, 19, '2'); stamp(g, 26, 20, '2')
    if P.get('old'): stamp(g, 27, 10, '2'); stamp(g, 28, 9, '2'); stamp(g, 27, 21, '2'); stamp(g, 28, 22, '2')
    m = P['mouth']
    if m == 'frown': stamp(g, 27, 11, 'MMMMMMMMMM'); stamp(g, 28, 10, 'M'); stamp(g, 28, 21, 'M'); stamp(g, 28, 13, '344332'); stamp(g, 29, 13, '222222')
    elif m == 'wide': stamp(g, 27, 10, 'MMMMMMMMMMMM'); stamp(g, 28, 13, '333332'); stamp(g, 29, 13, '222222')
    elif m == 'smirk': stamp(g, 27, 12, 'MMMMMMM'); stamp(g, 26, 19, 'MM'); stamp(g, 28, 13, '333332'); stamp(g, 29, 13, '222222')
    elif m == 'thin': stamp(g, 27, 12, 'MMMMMMMM'); stamp(g, 28, 13, '333332'); stamp(g, 29, 13, '222222')
    elif m == 'lips': stamp(g, 27, 12, 'MMMMMMMM'); stamp(g, 28, 13, 'mmmmmm'); stamp(g, 29, 14, '2222')
    else: stamp(g, 26, 13, 'mmMMmm'); stamp(g, 26, 12, '3'); stamp(g, 27, 12, 'MMMMMMMM'); stamp(g, 28, 13, 'mllllm'); stamp(g, 29, 14, 'mmmm'); stamp(g, 30, 14, '2222')
    if m != 'full': stamp(g, 30, 14, '33')
    for y in (26, 27, 28): put(g, y, span(F[y])[0], '2')
    for y in (29, 30): row(g, y, span(F[y])[0], span(F[y])[0] + 1, '2'); row(g, y, span(F[y])[1] - 1, span(F[y])[1], '1')
    c0, c1 = span(F[31]); row(g, 31, c0, c1, '2'); row(g, 31, c0 + 2, c1 - 4, 't'); row(g, 32, c0, c1, 'K'); put(g, 31, c0 - 1, 'K'); put(g, 31, c1 + 1, 'K')
    return g

def side(P):
    g = blank()
    for y in range(25, 40): row(g, y, 14, 23, '2'); row(g, y, 14, 15, '3'); row(g, y, 21, 23, '1')
    for y in (31, 32, 33, 34): row(g, y, 14, 21, '1')
    for y, (x0, x1) in SIDE.items():
        for x in range(x0, x1 + 1):
            if y <= 16: put(g, y, x, q(dome(y, x, 16, 11, 15.5, 12.5), (.9, .62, .3, .05), '54321'))
            else:
                u = (x - x0) / max(1, x1 - x0); put(g, y, x, '4' if u < .4 else '3' if u < .66 else '2' if u < .9 else '1')
    for y in range(22, 33):
        jx = 11 + (31 - y)
        for x in range(SIDE[y][0], SIDE[y][1] + 1):
            if x > jx: put(g, y, x, '2' if x < jx + 4 else '1')
            elif y >= 24: put(g, y, x, ('4' if x - SIDE[y][0] < 6 else '3') if P.get('fem') else ('3' if x - SIDE[y][0] < 2 else 't'))
            if x == round(jx) + 1 and y >= 24: put(g, y, x, '1' if P.get('fem') else 'K')
    if P.get('fem'): row(g, 17, 3, 9, '3'); row(g, 18, 3, 9, '3')
    else:
      for y in (17, 18, 19, 20): row(g, y, 3, 10, '2')
    if P['brows'] == 'fem': stamp(g, 15, 3, 'BBBB'); stamp(g, 16, 2, 'B')
    elif P['brows'] in ('heavy', 'angry'): stamp(g, 15, 2, 'BBBBBBBB'); stamp(g, 16, 2, 'BBBBBBB')
    else: stamp(g, 16, 2, 'BBBBBB' if P['brows'] == 'flat' else 'BBBBB'); 
    if P['eyes'] == 'open': stamp(g, 17, 4, 'LLLLL'); stamp(g, 18, 4, 'PIW'); stamp(g, 19, 4, 'IIW')
    elif P['eyes'] == 'narrow': stamp(g, 18, 4, 'LLLLL'); stamp(g, 19, 4, 'PI2')
    else: stamp(g, 18, 4, '1111L'); stamp(g, 19, 4, 'PIWL')
    if P.get('fem'): stamp(g, 17 if P['eyes'] != 'open' else 16, 3, 'L')
    if not P.get('fem'): stamp(g, 20, 4, '222')
    stamp(g, 21, 5, '44444')
    n = P['nose']
    if n == 'small': stamp(g, 19, 2, '4'); stamp(g, 20, 1, '.44'); stamp(g, 21, 0, '.544'); stamp(g, 22, 0, '.432'); stamp(g, 23, 2, '21')
    elif n in ('straight', 'crooked'): stamp(g, 19, 2, '44'); stamp(g, 20, 1, '444'); stamp(g, 21, 0, '5444'); stamp(g, 22, 0, '4432'); stamp(g, 23, 2, '21')
    elif n == 'broad': stamp(g, 19, 2, '44'); stamp(g, 20, 1, '444'); stamp(g, 21, 0, '.544'); stamp(g, 22, 0, '.443'); stamp(g, 23, 1, '221'); stamp(g, 20, 1, '.')
    else: stamp(g, 18, 2, '5'); stamp(g, 19, 1, '544'); stamp(g, 20, 0, '5444'); stamp(g, 21, -1, '54444'); stamp(g, 22, -1, '44432'); stamp(g, 23, 0, '2221')
    if n == 'crooked': stamp(g, 19, 1, '5')
    if P['eyes'] == 'tired': stamp(g, 21, 4, '222')
    for y in ((23, 24) if P['hollow'] else ()): stamp(g, y, 8, '222' if P['hollow'] == 1 else '2222')
    if P['mouth'] == 'full': stamp(g, 25, 3, 'mm'); stamp(g, 26, 3, 'MMMM'); stamp(g, 27, 3, 'llm')
    elif P['mouth'] == 'lips': stamp(g, 26, 3, 'MMMM'); stamp(g, 27, 3, 'mm')
    else: stamp(g, 26, 3, 'MMMMM' if P['mouth'] == 'frown' else 'MMMM'); stamp(g, 27, 4, '43')
    if P['mouth'] == 'frown': stamp(g, 27, 8, 'M')
    stamp(g, 28, 3, '322'); stamp(g, 29, 3, '443'); stamp(g, 30, 3, '443'); row(g, 32, 6, 12, '2')
    if P.get('old'): stamp(g, 21, 4, '222'); stamp(g, 24, 6, '2'); stamp(g, 25, 7, '2'); stamp(g, 19, 9, '22')
    stamp(g, 17, 17, '1111'); stamp(g, 18, 16, '14431'); stamp(g, 19, 16, '14231'); stamp(g, 20, 16, '14231'); stamp(g, 21, 16, '14231'); stamp(g, 22, 17, '1331'); stamp(g, 23, 18, '11')
    return g

def back(P):
    B = BH(JAW[P['jaw']]); g = blank(); n0, n1 = 12, 19
    for y in range(24, 40): row(g, y, n0, n1, '3'); row(g, y, n0, n0 + 2, '4'); row(g, y, n1 - 2, n1, '2')
    for y, hw in B.items():
        x0, x1 = span(hw)
        for x in range(x0, x1 + 1): put(g, y, x, q(dome(y, x, 15.5, 12, B[20] + 1.5, 16), (.9, .62, .3, .05), '54321'))
    e0, e1 = span(B[18])[0] - 1, span(B[18])[1] + 1
    for y in (17, 18, 19, 20, 21): put(g, y, e0, '3'); put(g, y, e1, '2')
    return g

# ---------------------------------------------------------------- hair
FLUFFY = {'front': [(8, 3, 6, 4.5), (16, 1.5, 7, 4.5), (24, 3.5, 6, 4.5), (3.5, 8, 5, 5), (28, 9, 4.5, 5.5), (11, 6, 6, 5), (20, 6.5, 6.5, 5), (1.5, 14, 3, 4), (29.5, 14.5, 2.5, 4),
                     (5, 11.5, 4, 3.5), (26, 12, 4, 3), (10.5, 11, 4, 3.2), (16, 11.5, 4.2, 3), (21.5, 11, 4, 3.4), (13, 8.5, 4, 3)],
          'side': [(26, 20, 5, 5), (29, 13, 3.5, 6), (22, 23, 4, 3.5), (10, 3, 6, 4.5), (18, 1.5, 7, 4.5), (25.5, 4.5, 6, 5), (28, 9, 4.5, 5), (14, 7, 6.5, 5), (21, 8, 6, 5.5),
                   (23, 14, 5, 5), (24, 18.5, 4, 3.5), (5, 6.5, 4.5, 4), (4, 10.5, 3.5, 3.2), (8.5, 11, 4, 3.4), (13, 12.5, 4, 3.6), (12.5, 16.5, 2.6, 3), (18, 12.5, 4.5, 3.6)],
          'back': [(8, 3, 6, 4.5), (16, 1.5, 7, 4.5), (24, 3.5, 6, 4.5), (3.5, 8, 5, 5), (28, 9, 4.5, 5.5), (11, 7, 6, 5), (20, 7.5, 6.5, 5), (2.5, 14, 3.5, 5), (29, 14.5, 3, 5),
                   (7, 13, 5, 5), (15, 12.5, 5.5, 5), (23.5, 13.5, 5, 5), (5, 19.5, 4, 4), (27, 20, 3.6, 4), (11, 19, 5, 4.5), (19.5, 19.5, 5.2, 4.5), (8.5, 23.5, 3.6, 2.8), (15.5, 24.5, 4.2, 3), (22.5, 23.5, 3.6, 2.8)]}
def ear_s(y, x): return 16 <= x <= 20 and 17 <= y <= 23
def near(fn, y, x, r):
    """True within r pixels above or beside the skull: how far the hair stands off the head."""
    return any(fn(y + dy, x + dx) for dy in range(0, r + 1) for dx in range(-r, r + 1) if dx * dx + dy * dy <= r * r + 1)
def crop_f(F, r=2):
    def f(y, x):
        dx = abs(x - 15.5); hl = 11 if dx < 9 else 13 if dx < 12 else 16
        return near(lambda a, b: inF(F, a, b), y, x, r) and y <= hl
    return f
def crop_s(r=2):
    def f(y, x):
        skull = inS(y, x) or (near(inS, y, x, r) and x >= 5)
        return skull and not ear_s(y, x) and ((y <= 7) or (y <= 12 and x >= 7) or (y <= 16 and x >= 10) or (y <= 19 and 11 <= x <= 14) or (y <= 21 and x >= 21) or (y <= 23 and x >= 23))
    return f
def crop_b(B, r=2):
    def f(y, x): return near(lambda a, b: inF(B, a, b), y, x, r) and (y <= 22 or (y <= 24 and 9 <= x <= 22))
    return f
def locks(g, f, crown, L, Wd, seed, gap=1.0, base=True, jit=.5):
    """Scatter locks over the area f, each pointing away from the crown with some disorder. Far ones first, so hair nearer the crown lies on top."""
    rng = np.random.RandomState(seed); hm = np.zeros((H, W), bool); pts = []
    M = np.zeros((H + 2, W + 2), bool)
    for y in range(-OY, H - OY):
        for x in range(-OX, W - OX):
            if f(y, x): M[y + OY:y + OY + 3, x + OX:x + OX + 3] = True      # locks may stray one pixel past the style's outline, no further
    M = M[1:-1, 1:-1]
    if base:
        for y in range(-OY, H - OY):
            for x in range(-OX, W - OX):
                if f(y, x): put(g, y, x, 'a'); hm[y + OY, x + OX] = True
    yy = -OY
    while yy < H - OY:
        xx = -OX + rng.rand() * 2
        while xx < W - OX:
            py, px = yy + rng.randn() * .7, xx + rng.randn() * .7
            if f(int(round(py)), int(round(px))): pts.append((py, px))
            xx += Wd * 1.5 * gap
        yy += L * .7 * gap
    pts.sort(key=lambda p: -((p[0] - crown[1]) ** 2 + (p[1] - crown[0]) ** 2))
    for py, px in pts:
        ang = np.arctan2(py - crown[1], px - crown[0]) + rng.randn() * jit; ln = L * (.75 + .6 * rng.rand()); wd = Wd * (.8 + .5 * rng.rand())
        ca, sa = np.cos(ang), np.sin(ang); cy, cx = py + sa * ln * .15, px + ca * ln * .15; R = max(ln, wd)
        for y in range(int(cy - R) - 1, int(cy + R) + 2):
            for x in range(int(cx - R) - 1, int(cx + R) + 2):
                dx, dy = x - cx, y - cy; u = (dx * ca + dy * sa) / ln; v = (-dx * sa + dy * ca) / wd
                if u * u + v * v > 1 or not (0 <= y + OY < H and 0 <= x + OX < W) or not M[y + OY, x + OX]: continue
                nz = np.sqrt(1 - u * u - v * v); loc = float(np.dot([dx / R * .8, dy / R * .8, nz], h.LV)); glob = dome(y, x, 16, 9, 20, 22)
                ch = q(loc * .55 + glob * .5, (.8, .55, .3), 'ecba')
                if u * u + v * v > .62 and (dx / R * .6 + dy / R * .8) > .12: ch = {'e': 'c', 'c': 'b', 'b': 'a', 'a': 'a'}[ch]
                put(g, y, x, ch); hm[y + OY, x + OX] = True
    for y in range(1, H - 1):                                   # a few stray strands off the silhouette
        for x in range(1, W - 1):
            if g[y, x] == '.' and (hm[y + 1, x] or hm[y, x + 1] or hm[y, x - 1]) and rng.rand() < .05: g[y, x] = 'b'; hm[y, x] = True
    return hm
def cap(g, f, view, seed, flat=False):
    """A close cap of hair: rounded shading, a dark lower edge, and a scatter of short dashes for texture (as the old sprites had)."""
    rng = np.random.RandomState(seed); hm = np.zeros((H, W), bool); cx = 17 if view == 'side' else 15.5
    for y in range(-OY, H - OY):
        for x in range(-OX, W - OX):
            if f(y, x): hm[y + OY, x + OX] = True
    for y in range(-OY, H - OY):
        for x in range(-OX, W - OX):
            if not hm[y + OY, x + OX]: continue
            ch = q(dome(y, x, cx, 9, 18, 20), (.84, .5, .1), 'wwvu' if flat else 'ecba')
            if y + 1 + OY < H and not hm[y + 1 + OY, x + OX] and not flat: ch = 'a'
            put(g, y, x, ch)
    if not flat:
        for _ in range(int(hm.sum() / 16)):                       # short dashes that follow the fall of the hair
            y, x = rng.randint(-OY, H - OY), rng.randint(-OX, W - OX)
            if not hm[y + OY, x + OX]: continue
            sx = -1 if x < cx else 1; dark = rng.rand() < .75
            for k in range(rng.randint(2, 4)):
                yy, xx = y + k, x + (k // 2) * sx
                if 0 <= yy + OY < H and 0 <= xx + OX < W and hm[yy + OY, xx + OX]:
                    c0 = get(g, yy, xx); put(g, yy, xx, ({'e': 'c', 'c': 'b', 'b': 'a', 'a': 'a'} if dark else {'a': 'b', 'b': 'c', 'c': 'e', 'e': 'e'})[c0] if c0 in 'abce' else c0)
    return hm
def tufts(g, hm, cols, up=2):
    for x in cols:
        ys = [y for y in range(H) if hm[y, x + OX]]
        if ys:
            t = ys[0]
            for k in range(1, up + 1):
                if t - k >= 0: g[t - k, x + OX - (k > 1)] = 'b'; hm[t - k, x + OX - (k > 1)] = True
def strand(g, hm, x0, y0, y1, w, drift=0.0, braid=False):
    """A tail or braid hanging from y0 to y1."""
    for y in range(y0, y1 + 1):
        t = (y - y0) / max(1, y1 - y0); ww = max(1, round(w * (1 - .45 * t))); xs = round(x0 + drift * (y - y0))
        for i in range(ww):
            ch = 'c' if i == 0 else 'a' if i == ww - 1 else 'b'
            if braid and (y - y0) % 3 == 2: ch = 'a'
            if braid and (y - y0) % 3 == 0 and i == 0: ch = 'e'
            put(g, y, xs + i + (1 if braid and ((y - y0) // 3) % 2 else 0), ch); hm[y + OY, xs + i + OX + (1 if braid and ((y - y0) // 3) % 2 else 0)] = True
def knot(g, hm, cx, cy, rx, ry):
    for y in range(int(cy - ry) - 1, int(cy + ry) + 2):
        for x in range(int(cx - rx) - 1, int(cx + rx) + 2):
            nx, ny = (x - cx) / rx, (y - cy) / ry
            if nx * nx + ny * ny <= 1 and 0 <= y + OY < H:
                put(g, y, x, q(float(np.dot([nx, ny, np.sqrt(max(0, 1 - nx * nx - ny * ny))], h.LV)), (.8, .4, 0), 'ecba')); hm[y + OY, x + OX] = True
def add_hair(g, style, view, P):
    F = JAW[P['jaw']]; B = BH(F); sd = {'front': 1, 'side': 2, 'back': 3}[view] + sum(map(ord, style))
    if style == 'Bald': return g
    r = {'Buzz': 0, 'Ponytail': 1, 'Top Knot': 1, 'Thick': 3}.get(style, 2); jag = lambda x: 1 if (x * 7) % 5 < 2 else 0
    cf, cs, cb = crop_f(F, r), crop_s(r), crop_b(B, r)
    fringe = {'Short': 0, 'Messy': 1, 'Long': 0, 'Braid': 0, 'Thinning': 0, 'Thick': 1}.get(style, -3)       # tied-back styles and the buzz show more forehead
    if view == 'front': f = lambda y, x: cf(y - fringe - (jag(x) if fringe >= 0 and abs(x - 15.5) < 9 else 0), x) and (y <= 11 + fringe + 2 or abs(x - 15.5) >= 9)
    elif view == 'side': f = lambda y, x: cs(y, x) and not (fringe < 0 and x < 9 and y > 8)
    else: f = cb
    if style == 'Buzz' and view == 'front': f0 = f; f = lambda y, x: f0(y, x) and not (y >= 11 and abs(x - 15.5) > 11)
    base = f
    if style == 'Long':
        if view == 'front': f = lambda y, x: base(y, x) or (10 <= y <= 38 - jag(x) * 2 and (-2 <= x <= 4 or 27 <= x <= 33))
        elif view == 'side': f = lambda y, x: base(y, x) or (10 <= y <= 38 - jag(x) * 2 and 19 <= x <= 31)
        else: f = lambda y, x: base(y, x) or (10 <= y <= 38 - jag(x) * 2 and 0 <= x <= 31)
    if style == 'Thinning':
        if view == 'front': f = lambda y, x: base(y, x) and abs(x - 15.5) >= 10 and y >= 8
        elif view == 'side': f = lambda y, x: base(y, x) and y >= 9 and x >= 12
        else: f = lambda y, x: base(y, x) and y >= 10 and ((x - 15.5) / 10) ** 2 + ((y - 9) / 7.5) ** 2 >= 1
    hm = cap(g, f, view, sd, flat=style == 'Buzz')
    if style == 'Long' and view == 'front':                      # the hair behind the neck, so it reads as one mass and not two tails
        for y in range(22, 39):
            for x in range(0, 32):
                if get(g, y, x) == '.' and y <= 38 - jag(x) * 2: put(g, y, x, 'a'); hm[y + OY, x + OX] = True
    if style == 'Thick': tufts(g, hm, {'front': (3, 7, 11, 15, 19, 23, 27), 'side': (6, 10, 14, 18, 22, 26, 30), 'back': (3, 7, 11, 15, 19, 23, 27)}[view], 1)
    if style == 'Messy': tufts(g, hm, {'front': (5, 10, 16, 22, 27), 'side': (7, 12, 18, 24, 29), 'back': (5, 11, 17, 23, 27)}[view], 2); tufts(g, hm, {'front': (13, 19), 'side': (15, 21), 'back': (8, 20)}[view], 3)
    if style == 'Short': tufts(g, hm, {'front': (9, 21), 'side': (11, 22), 'back': (10, 22)}[view], 1)
    if style == 'Ponytail':
        if view == 'side': strand(g, hm, 29, 11, 34, 5, .1); row(g, 12, 29, 33, 'a'); row(g, 13, 29, 33, 'a')
        elif view == 'back': strand(g, hm, 13, 12, 37, 6); row(g, 13, 13, 18, 'a'); row(g, 14, 13, 18, 'a')
        else: strand(g, hm, 21, 29, 38, 4, .05)
    if style == 'Top Knot':
        c = {'front': (15.5, -3.2), 'side': (20, -3.2), 'back': (15.5, -3.2)}[view]; knot(g, hm, c[0], c[1], 4, 3)
        for x in range(int(c[0] - 2), int(c[0] + 3)): put(g, 0, x, 'a'); hm[OY, x + OX] = True
    if style == 'Braid':
        if view == 'front': strand(g, hm, 27, 18, 38, 4, 0, True)
        elif view == 'side': strand(g, hm, 21, 19, 38, 4, 0, True)
        else: strand(g, hm, 14, 16, 38, 4, 0, True)
    hair_shadow(g, hm); return g
STYLES = ['Short', 'Messy', 'Buzz', 'Thick', 'Thinning', 'Long', 'Ponytail', 'Top Knot', 'Braid']

# ---------------------------------------------------------------- the dead
def zombify(g, view, variant=0):
    if view == 'front':
        for y in (16, 17, 18, 19, 20): row(g, y, 5, 13, '1'); row(g, y, 18, 26, '1')
        stamp(g, 17, 6, 'PPPPPPP'); stamp(g, 18, 6, 'PzzzzzP'); stamp(g, 19, 6, 'PzzzzzP'); stamp(g, 20, 7, 'PPPPP'); stamp(g, 17, 19, 'PPPPPPP'); stamp(g, 18, 19, 'PPPPPPP' if variant == 1 else 'PzzzzzP'); stamp(g, 19, 19, 'PPRPPPP' if variant == 1 else 'PzzzzzP'); stamp(g, 20, 20, 'PPPPP')
        stamp(g, 26, 12, 'RRRRRRRR'); stamp(g, 27, 11, 'PPWWPPWPPP'); stamp(g, 28, 11, 'PPPPPPPPPP'); stamp(g, 29, 12, 'PPWPPWWP'); stamp(g, 30, 12, 'rRRRRRRr'); stamp(g, 31, 13, 'Rr'); stamp(g, 32, 13, 'R')
        if variant != 2: stamp(g, 21, 20, 'rRRr'); stamp(g, 22, 19, 'rRPPRr'); stamp(g, 23, 19, 'RPWPRr'); stamp(g, 24, 20, 'rRRr'); stamp(g, 25, 21, 'rr')
        if variant != 0: stamp(g, 9, 6, 'rRRr'); stamp(g, 10, 7, 'RRRRr'); stamp(g, 11, 9, 'rRr')
        stamp(g, 23, 15, 'PP')
    elif view == 'side':
        for y in (17, 18, 19, 20): row(g, y, 3, 9, '1')
        stamp(g, 17, 3, 'PPPPP'); stamp(g, 18, 3, 'PzzzP'); stamp(g, 19, 3, 'PzzzP'); stamp(g, 20, 4, 'PPP')
        stamp(g, 25, 3, 'RRRR'); stamp(g, 26, 3, 'PWWPP'); stamp(g, 27, 3, 'PPPPP'); stamp(g, 28, 3, 'PPWP'); stamp(g, 29, 3, 'RRRr'); stamp(g, 30, 4, 'R')
        if variant != 2: stamp(g, 22, 9, 'rRRr'); stamp(g, 23, 8, 'rRPPRr'); stamp(g, 24, 9, 'RPWRr'); stamp(g, 25, 10, 'rRr')
        if variant != 0: stamp(g, 9, 5, 'rRr'); stamp(g, 10, 5, 'RRRr')
    else:
        if variant != 2: stamp(g, 14, 18, 'rRRr'); stamp(g, 15, 17, 'rRPPRr'); stamp(g, 16, 18, 'rRRr')
    return g

def pal(skin, hair, eye=(84, 104, 118), stubble=True, dead=False):
    mix = lambda a, b, t: tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3)); sc = lambda c, k: tuple(int(v * k) for v in c)
    s3 = mix(sc(skin, .88), (150, 96, 84), .08)
    p = {'K': (26, 18, 14), '5': mix(skin, (255, 238, 212), .32), '4': skin, '3': s3, '2': mix(sc(skin, .7), (120, 70, 70), .1), '1': mix(sc(skin, .51), (90, 50, 60), .1),
         'B': mix(sc(hair, .5), (30, 24, 22), .4), 'L': (30, 22, 20), 'W': mix((214, 204, 186), skin, .15), 'I': eye, 'P': (22, 18, 18), 'M': mix(sc(skin, .42), (96, 40, 40), .4),
         'm': mix(skin, (146, 54, 56), .6), 'l': mix(skin, (206, 100, 98), .5), 'a': sc(hair, .52), 'b': sc(hair, .8), 'c': mix(hair, (255, 250, 240), .12), 'e': mix(hair, (255, 250, 240), .34),
         'z': (206, 202, 164), 'u': mix(sc(hair, .7), sc(skin, .7), .45), 'v': mix(hair, sc(skin, .86), .5), 'w': mix(hair, skin, .58), 'R': (88, 24, 20), 'r': (134, 46, 36)}
    p['t'] = mix(s3, mix(hair, (120, 116, 110), .5), .28) if stubble else s3
    if dead: p['M'] = (50, 20, 18); p['W'] = (196, 190, 160)
    return p
def to_img(g, p):
    im = np.zeros((H, W, 4), np.uint8)
    for ch, c in p.items(): im[g == ch] = (*c, 255)
    return Image.fromarray(im, 'RGBA')
def make(name, style, view, zombie=None): 
    P = HEADS[name]; g = {'front': front, 'side': side, 'back': back}[view](P)
    if zombie is not None: g = zombify(g, view, zombie)
    return add_hair(g, style, view, P)

if __name__ == '__main__':
    S = 5; TW, TH = W * S, H * S; BG = (90, 86, 72); fT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
    rowh = TH + 40; sheet = Image.new('RGB', (6 * TW + 40, 46 + 5 * rowh), BG); d = ImageDraw.Draw(sheet)
    def tile(im, x, y): b = im.resize((TW, TH), Image.NEAREST); sheet.paste(b, (x, y), b)
    y = 10; d.text((20, y), 'HAIRSTYLES (front, side, back)', font=fT, fill=(240, 232, 214)); y += 32
    hcs = [(90, 62, 38), (58, 42, 28), (40, 34, 30), (154, 154, 146), (90, 62, 38), (122, 46, 26), (138, 106, 62), (58, 42, 28), (40, 34, 30)]
    for i, st in enumerate(STYLES):
        fem = st in ('Long', 'Ponytail', 'Top Knot', 'Braid'); who = 'Widow' if fem else 'Veteran'; x = 20 + (i % 2) * 3 * TW; yy = y + (i // 2) * rowh
        p = pal((240, 200, 160) if fem else (216, 168, 128), hcs[i], stubble=not fem)
        for k, v in enumerate(('front', 'side', 'back')): tile(to_img(outline(make(who, st, v)), p), x + k * TW, yy)
        d.text((x + 10, yy + TH + 4), st, font=fT, fill=(240, 232, 214))
    sheet.save(sys.argv[1]); print(sheet.size)
