"""Grim Veteran head v2: larger (32 px skull), fluffy clumped hair. Drawn at the game's final sprite size, seen from above.
Coordinates are in a 32-wide head space; OX/OY leave room for hair to overhang."""
import sys, numpy as np
from PIL import Image
OX, OY = 3, 6
W, H = 38, 46
PAL = {'K': (26, 18, 14), '5': (236, 202, 164), '4': (216, 172, 134), '3': (190, 144, 110), '2': (152, 108, 84), '1': (110, 74, 62), 't': (168, 130, 106),
       'B': (50, 44, 42), 'L': (30, 22, 20), 'W': (208, 198, 182), 'I': (84, 104, 118), 'P': (22, 18, 18), 'M': (92, 52, 46),
       'a': (56, 54, 58), 'b': (94, 92, 94), 'c': (134, 132, 128), 'e': (178, 175, 166)}
LV = np.array([-.5, -.62, .6]); LV = LV / np.linalg.norm(LV)
def blank(): return np.full((H, W), '.', dtype='<U1')
def put(g, y, x, ch):
    if 0 <= y + OY < H and 0 <= x + OX < W: g[y + OY, x + OX] = ch
def get(g, y, x): return g[y + OY, x + OX] if 0 <= y + OY < H and 0 <= x + OX < W else '.'
def stamp(g, r, c, s):
    for i, ch in enumerate(s):
        if ch != '_': put(g, r, c + i, ch)
def row(g, y, x0, x1, ch):
    for x in range(x0, x1 + 1): put(g, y, x, ch)
def outline(g):
    o = g.copy()
    for y in range(H):
        for x in range(W):
            if g[y, x] == '.' and any(0 <= yy < H and 0 <= xx < W and g[yy, xx] not in '.K' for yy, xx in ((y-1, x), (y+1, x), (y, x-1), (y, x+1))): o[y, x] = 'K'
    return o
def dome(y, x, cx, cy, rx, ry):
    nx, ny = (x - cx) / rx, (y - cy) / ry; nz = np.sqrt(max(0, 1 - nx * nx - ny * ny)); return float(np.dot([nx, ny * .9, nz], LV))
def q(v, cuts, chars):
    for c, ch in zip(cuts, chars):
        if v > c: return ch
    return chars[-1]
def clumps(g, cl):
    """Hair as overlapping tufts: each one is a small lit ball, later ones sit in front. Returns the hair mask."""
    hm = np.zeros((H, W), bool)
    for cx, cy, rx, ry in cl:
        for y in range(int(cy - ry) - 1, int(cy + ry) + 2):
            for x in range(int(cx - rx) - 1, int(cx + rx) + 2):
                nx, ny = (x - cx) / rx, (y - cy) / ry
                if nx * nx + ny * ny <= 1 and 0 <= y + OY < H and 0 <= x + OX < W:
                    nz = np.sqrt(max(0, 1 - nx * nx - ny * ny)); v = float(np.dot([nx, ny, nz], LV))
                    edge = nx * nx + ny * ny > .8 and (nx * .6 + ny * .8) > .25          # the underside of each tuft goes dark, which is what separates them
                    sh_ = q(v, (.78, .3, -.2), 'ecba'); put(g, y, x, {'e': 'c', 'c': 'b', 'b': 'a', 'a': 'a'}[sh_] if edge else sh_); hm[y + OY, x + OX] = True
    return hm
def hair_shadow(g, hm):
    for y in range(1, H):
        for x in range(W):
            if hm[y - 1, x] and not hm[y, x] and g[y, x] in '543': g[y, x] = '2' if g[y, x] != '5' else '3'

FHW = {1: 5, 2: 8, 3: 10, 4: 12, 5: 13, 6: 14, **{y: 14 for y in range(7, 21)}, 21: 13, 22: 13, 23: 13, 24: 13, 25: 12, 26: 12, 27: 11, 28: 10, 29: 8, 30: 7, 31: 5}
def span(hw): return 16 - hw, 15 + hw

def front(hair=True):
    g = blank()
    for y in range(29, 40): row(g, y, 12, 19, '2'); row(g, y, 12, 13, '3'); row(g, y, 18, 19, '1')
    for y in (30, 31, 32, 33): row(g, y, 12, 19, '1')
    for y, hw in FHW.items():
        x0, x1 = span(hw)
        for x in range(x0, x1 + 1):
            if y <= 15: put(g, y, x, q(dome(y, x, 15.5, 11, 15.5, 12.5), (.9, .62, .3, .05), '54321'))
            else:
                u = (x - x0) / max(1, x1 - x0); put(g, y, x, '4' if u < .3 else '3' if u < .7 else '2' if u < .93 else '1')
    for y in (16, 17, 18, 19): row(g, y, 5, 13, '2'); row(g, y, 18, 26, '2'); row(g, y, 25, 26, '1')
    for y in (17, 18, 19, 20, 21): put(g, y, 1, '3'); put(g, y, 30, '2')
    put(g, 18, 1, '2'); put(g, 19, 1, '2'); put(g, 19, 30, '1'); put(g, 20, 30, '1')
    stamp(g, 15, 6, 'BBBBB'); stamp(g, 15, 21, 'BBBBB'); stamp(g, 16, 7, 'BBBBBBB'); stamp(g, 16, 18, 'BBBBBBB')
    stamp(g, 18, 6, 'L11111L'); stamp(g, 18, 19, 'L11111L'); stamp(g, 19, 6, 'LWIPIWL'[:6]); stamp(g, 19, 20, 'WIPIWL'); stamp(g, 19, 12, '2'); stamp(g, 19, 19, '2')
    stamp(g, 20, 7, '22222'); stamp(g, 20, 20, '22222'); stamp(g, 21, 4, '4444443'); stamp(g, 21, 20, '333332')
    for y in (17, 18, 19, 20, 21): stamp(g, y, 14, '3432' if y > 18 else '3433')
    stamp(g, 22, 14, '4543'); stamp(g, 23, 13, '214432'); stamp(g, 23, 18, '1'); stamp(g, 24, 14, '2222')
    for y in (23, 24):
        x0, x1 = span(FHW[y]); stamp(g, y, x0 + 1, '222'); stamp(g, y, x1 - 4, '2211')
    for y in range(25, 32):
        x0, x1 = span(FHW[y])
        for x in range(x0, x1 + 1):
            u = (x - x0) / max(1, x1 - x0); put(g, y, x, '3' if u < .12 else 't' if u < .7 else '2' if u < .93 else '1')
    stamp(g, 25, 12, '2'); stamp(g, 26, 11, '2'); stamp(g, 25, 19, '2'); stamp(g, 26, 20, '2')
    stamp(g, 27, 11, 'MMMMMMMMMM'); stamp(g, 28, 10, 'M'); stamp(g, 28, 21, 'M'); stamp(g, 28, 13, '344332'); stamp(g, 29, 13, '222222'); stamp(g, 30, 14, '33')
    for y in (26, 27, 28): put(g, y, span(FHW[y])[0], '2')                 # the jaw's edge, lit side
    for y in (29, 30): row(g, y, span(FHW[y])[0], span(FHW[y])[0] + 1, '2'); row(g, y, span(FHW[y])[1] - 1, span(FHW[y])[1], '1')
    row(g, 31, 11, 20, '2'); row(g, 31, 13, 16, 't'); row(g, 32, 11, 20, 'K'); put(g, 31, 10, 'K'); put(g, 31, 21, 'K')
    if hair:
        hm = clumps(g, [(8, 3, 6, 4.5), (16, 1.5, 7, 4.5), (24, 3.5, 6, 4.5), (3.5, 8, 5, 5), (28, 9, 4.5, 5.5), (11, 6, 6, 5), (20, 6.5, 6.5, 5),
                        (1.5, 14, 3, 4), (29.5, 14.5, 2.5, 4), (5, 11.5, 4, 3.5), (26, 12, 4, 3), (10.5, 11, 4, 3.2), (16, 11.5, 4.2, 3), (21.5, 11, 4, 3.4), (13, 8.5, 4, 3)])
        hair_shadow(g, hm)
    return outline(g)

SIDE = {1: (11, 22), 2: (8, 25), 3: (6, 27), 4: (5, 28), 5: (4, 29), 6: (3, 30), **{y: (3, 30) for y in range(7, 15)}, 15: (2, 30), 16: (2, 30), 17: (3, 30), 18: (3, 30),
        19: (2, 30), 20: (1, 29), 21: (0, 29), 22: (0, 28), 23: (2, 27), 24: (3, 26), 25: (3, 25), 26: (3, 24), 27: (4, 23), 28: (3, 21), 29: (3, 19), 30: (3, 17), 31: (4, 14), 32: (6, 12)}
def side(hair=True):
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
            elif y >= 24: put(g, y, x, '3' if x - SIDE[y][0] < 2 else 't')
            if x == round(jx) + 1 and y >= 24: put(g, y, x, 'K')
    for y in (17, 18, 19, 20): row(g, y, 3, 10, '2')
    stamp(g, 15, 2, 'BBBBBBBB'); stamp(g, 16, 2, 'BBBBBBB'); stamp(g, 18, 4, '1111L'); stamp(g, 19, 4, 'PIWWL'[:3] + 'L'); stamp(g, 20, 4, '222'); stamp(g, 21, 5, '44444')
    stamp(g, 19, 2, '44'); stamp(g, 20, 1, '444'); stamp(g, 21, 0, '5444'); stamp(g, 22, 0, '4432'); stamp(g, 23, 2, '21')
    for y in (23, 24): stamp(g, y, 8, '222')
    stamp(g, 26, 3, 'MMMMM'); stamp(g, 27, 8, 'M'); stamp(g, 27, 4, '43'); stamp(g, 28, 3, '322'); stamp(g, 29, 3, '443'); stamp(g, 30, 3, '443'); row(g, 32, 6, 12, '2')
    stamp(g, 17, 17, '1111'); stamp(g, 18, 16, '14431'); stamp(g, 19, 16, '14231'); stamp(g, 20, 16, '14231'); stamp(g, 21, 16, '14231'); stamp(g, 22, 17, '1331'); stamp(g, 23, 18, '11')
    if hair:
        hm = clumps(g, [(26, 20, 5, 5), (29, 13, 3.5, 6), (22, 23, 4, 3.5), (10, 3, 6, 4.5), (18, 1.5, 7, 4.5), (25.5, 4.5, 6, 5), (28, 9, 4.5, 5), (14, 7, 6.5, 5), (21, 8, 6, 5.5),
                        (23, 14, 5, 5), (24, 18.5, 4, 3.5), (5, 6.5, 4.5, 4), (4, 10.5, 3.5, 3.2), (8.5, 11, 4, 3.4), (13, 12.5, 4, 3.6), (12.5, 16.5, 2.6, 3), (18, 12.5, 4.5, 3.6)])
        hair_shadow(g, hm)
    return outline(g)

BHW = dict(FHW); BHW.update({21: 14, 22: 13, 23: 12, 24: 11, 25: 9, 26: 7, 27: 5}); [BHW.pop(k) for k in (28, 29, 30, 31)]
def back(hair=True):
    g = blank()
    for y in range(24, 40): row(g, y, 11, 20, '3'); row(g, y, 11, 13, '4'); row(g, y, 18, 20, '2')
    for y, hw in BHW.items():
        x0, x1 = span(hw)
        for x in range(x0, x1 + 1): put(g, y, x, q(dome(y, x, 15.5, 12, 15.5, 16), (.9, .62, .3, .05), '54321'))
    for y in (17, 18, 19, 20, 21): put(g, y, 1, '3'); put(g, y, 30, '2')
    if hair:
        hm = clumps(g, [(8, 3, 6, 4.5), (16, 1.5, 7, 4.5), (24, 3.5, 6, 4.5), (3.5, 8, 5, 5), (28, 9, 4.5, 5.5), (11, 7, 6, 5), (20, 7.5, 6.5, 5), (2.5, 14, 3.5, 5), (29, 14.5, 3, 5),
                        (7, 13, 5, 5), (15, 12.5, 5.5, 5), (23.5, 13.5, 5, 5), (5, 19.5, 4, 4), (27, 20, 3.6, 4), (11, 19, 5, 4.5), (19.5, 19.5, 5.2, 4.5), (8.5, 23.5, 3.6, 2.8), (15.5, 24.5, 4.2, 3), (22.5, 23.5, 3.6, 2.8)])
        hair_shadow(g, hm)
    return outline(g)

def to_img(g):
    im = np.zeros((H, W, 4), np.uint8)
    for ch, c in PAL.items(): im[g == ch] = (*c, 255)
    return Image.fromarray(im, 'RGBA')
if __name__ == '__main__':
    S = 8; views = [front(False), front(True), side(False), side(True), back(False), back(True)]
    sh = Image.new('RGB', (len(views) * (W * S + 10) + 10, H * S + 20), (90, 86, 72))
    for i, gg in enumerate(views):
        im = to_img(gg); im.save(f'{sys.argv[1]}/h2_{i}.png'); b = im.resize((W * S, H * S), Image.NEAREST); sh.paste(b, (10 + i * (W * S + 10), 10), b)
    sh.save(f'{sys.argv[1]}/heads2_sheet.png')
