"""Full-size bodies (work shirt, trousers, boots), drawn at the game's final sprite size and seen a little from above.
Grid is 64 x 100: x = 32 is the body's centre line (sprite x 46), y = 0 is the top of the shoulders (sprite y 44), y = 94 the soles (sprite y 138).
Pixels are (material, shade 0-3); colours come from ramps, so cloth and skin colours swap in code."""
import sys, numpy as np
from PIL import Image
BW, BH = 64, 100
MATS = ['none', 'top', 'bottom', 'boot', 'leather', 'metal', 'skin', 'line', 'patch', 'brace', 'outer', 'dirt', 'topd', 'bottomd', 'outerd', 'bootd', 'patchd']; M = {n: i for i, n in enumerate(MATS)}
def new(): return np.zeros((BH, BW), np.uint8), np.zeros((BH, BW), np.uint8)
def part(A, rows, mat, bands=(.2, .62, .86), dim=0):
    """Fill rows {y: (x0, x1)} as a rounded form lit from the left: light, base, shadow, dark edge."""
    mat_, shd = A
    for y, (x0, x1) in rows.items():
        if not (0 <= y < BH): continue
        n = x1 - x0 + 1
        for i, x in enumerate(range(x0, x1 + 1)):
            u = (i + .5) / n; s = 3 if u < bands[0] else 2 if u < bands[1] else 1 if u < bands[2] else 0
            mat_[y, x] = M[mat]; shd[y, x] = max(0, s - dim)
def px(A, y, x, mat, s):
    if 0 <= y < BH and 0 <= x < BW: A[0][y, x] = M[mat]; A[1][y, x] = s
def hline(A, y, x0, x1, s, only=None):
    for x in range(x0, x1 + 1):
        if A[0][y, x] and (only is None or A[0][y, x] == M[only]): A[1][y, x] = s
def vline(A, x, y0, y1, s, only=None):
    for y in range(y0, y1 + 1):
        if 0 <= y < BH and A[0][y, x] and (only is None or A[0][y, x] == M[only]): A[1][y, x] = s
def lerp(a, b, t): return int(round(a + (b - a) * t))
def mir(rows): return {y: (63 - x1, 63 - x0) for y, (x0, x1) in rows.items()}


def dim(A, y, x0, x1, by=1, only=None):
    for x in range(x0, x1 + 1):
        if 0 <= y < BH and A[0][y, x] and (only is None or A[0][y, x] == M[only]): A[1][y, x] = max(0, min(3, int(A[1][y, x]) - by))
def patch(A, y0, y1, x0, x1):
    """A mended patch of other cloth: lit top and left edge, dark stitched edge right and below."""
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if A[0][y, x] in (M['top'], M['bottom']):
                edge = 0 if (y == y1 or x == x1) and (x + y) % 2 == 0 else 1 if (y == y1 or x == x1) else 3 if (y == y0 or x == x0) else 2
                px(A, y, x, 'patch', edge)
def boots_front(A):
    for side in (0, 1):
        r = {**{y: (16, 30) for y in range(85, 89)}, **{y: (15, 30) for y in range(89, 95)}}
        r = mir(r) if side else r; part(A, r, 'boot', (.25, .62, .86), dim=side)
        x0, x1 = r[90]; hline(A, 85, x0, x1, 1); hline(A, 94, x0, x1, 0); hline(A, 93, x0, x1, 0)
        hline(A, 89, x0, x1, 0)                                              # toe-cap seam
        m = (r[86][0] + r[86][1]) // 2
        for y in (85, 87): px(A, y, m, 'boot', 3); px(A, y, m + 1, 'boot', 3)   # laces
        hline(A, 91, x0 + 1, x0 + 4, 3); px(A, 92, x0 + 2, 'boot', 3)        # scuffed toe
def legs_front(A, fem=False):
    hip0 = 15 if fem else 16
    L = {y: (hip0 + (y > 72), 31 if y < 52 else 30) for y in range(36, 85)}   # high-waisted, wide and straight
    part(A, L, 'bottom', (.22, .62, .86)); part(A, mir(L), 'bottom', (.18, .6, .86))
    for y in range(36, 52): hline(A, y, 31, 32, 2)
    vline(A, 32, 37, 51, 0); vline(A, 31, 52, 84, 0, 'bottom'); vline(A, 32, 52, 84, 0, 'bottom')
    for y in (40, 44, 48): px(A, y, 33, 'metal', 1)                          # button fly
    for y in (62, 63): hline(A, y, 37, 41, 1)
    patch(A, 57, 65, 18, 25)                                                 # mended knee
    for y in (81, 82, 83): dim(A, y, hip0, 63 - hip0, -1, 'bottom')          # turn-ups
    hline(A, 80, hip0, 63 - hip0, 0, 'bottom'); hline(A, 84, hip0, 63 - hip0, 0, 'bottom')
    for x in (hip0 + 3, 27, 38, 45): A[0][84, x] = 0                         # frayed hem
def arm_front(A, side, w=7, x_in=14):
    """Sleeve rolled above the elbow, bare forearm, hand."""
    sl = {y: (x_in - w + 1 + (2 if y == 3 else 1 if y == 4 else 0), x_in) for y in range(3, 22)}
    roll = {22: (x_in - w, x_in), 23: (x_in - w, x_in), 24: (x_in - w + 1, x_in)}
    fore = {y: (x_in - w + 2 + (1 if y > 34 else 0), x_in - 1) for y in range(25, 41)}
    hand = {41: (x_in - 5, x_in - 1), 42: (x_in - 6, x_in - 1), 43: (x_in - 6, x_in - 1), 44: (x_in - 6, x_in - 1), 45: (x_in - 6, x_in - 2), 46: (x_in - 5, x_in - 2), 47: (x_in - 4, x_in - 3)}
    if side: sl, roll, fore, hand = mir(sl), mir(roll), mir(fore), mir(hand)
    part(A, sl, 'top', (.26, .64, .86)); part(A, roll, 'top', (.3, .7, .9)); part(A, fore, 'skin', (.28, .68, .9)); part(A, hand, 'skin', (.3, .7, .9))
    hline(A, 3, sl[3][0], sl[3][1], 3); hline(A, 4, sl[4][0], sl[4][1] - 2, 3)
    hline(A, 22, roll[22][0], roll[22][1], 3); hline(A, 24, roll[24][0], roll[24][1], 0); hline(A, 25, fore[25][0], fore[25][1], 1)
    for y in (12, 13): dim(A, y, sl[12][0] + 2, sl[12][1], 1)               # a fold in the sleeve
    hline(A, 41, hand[41][0], hand[41][1], 1); px(A, 44, hand[44][1] if not side else hand[44][0], 'skin', 0)

def front(fem=False, back=False, braces=True):
    A = new(); boots_front(A); legs_front(A, fem)
    sh = {0: (25, 38), 1: (19, 44), 2: (16, 47), 3: (15, 48)} if fem else {0: (24, 39), 1: (17, 46), 2: (13, 50), 3: (12, 51)}
    T = dict(sh)
    for y in range(4, 36):
        if fem: x0 = lerp(16, 18, min(1, (y - 4) / 20)) if y < 27 else lerp(18, 15, (y - 27) / 8)
        else: x0 = lerp(13, 15, min(1, (y - 4) / 26))
        T[y] = (x0, 63 - x0)
    part(A, {y: v for y, v in T.items() if y <= 32}, 'top', (.2, .64, .88))
    for y in (0, 1, 2): hline(A, y, T[y][0], 30, 3); hline(A, y, 33, T[y][1] - 2, 2)
    hline(A, 3, T[3][0] + 1, 28, 3)
    vline(A, T[10][0], 5, 30, 0); vline(A, T[10][0] + 1, 6, 26, 1); vline(A, T[10][1], 5, 32, 0)
    for y, x in ((27, 19), (28, 20), (29, 21), (28, 26), (29, 27), (30, 28), (27, 37), (28, 38), (29, 39), (29, 44), (30, 45)): px(A, y, x, 'top', 1)
    for y in (31, 32): dim(A, y, T[y][0], T[y][1], 1, 'top')                 # grubby where it tucks in
    wb = {y: T[y] for y in (33, 34, 35)}; part(A, wb, 'bottom', (.2, .62, .86)); hline(A, 33, T[33][0], T[33][1], 3); hline(A, 35, T[35][0], T[35][1], 0)
    if not back:
        for y, (a, b) in {0: (27, 36), 1: (28, 35), 2: (29, 34), 3: (30, 33)}.items():      # collarless band neck
            for x in range(a, b + 1): A[0][y, x] = 0
            px(A, y, a - 1, 'top', 3); px(A, y, b + 1, 'top', 1)
        hline(A, 4, 29, 34, 3); vline(A, 32, 5, 17, 1)
        px(A, 7, 31, 'metal', 2); px(A, 11, 31, 'metal', 2); px(A, 15, 31, 'line', 0)       # two buttons and a hole where the third was
        if fem:
            for cxb in (24.5, 39.5):
                for y in range(8, 23):
                    for x in range(16, 48):
                        nx, ny = (x - cxb) / 7.2, (y - 15) / 6.3; d = nx * nx + ny * ny
                        if d <= 1 and A[0][y, x] == M['top']:
                            v = -nx * .5 - ny * .65 + np.sqrt(1 - d) * .55; A[1][y, x] = 3 if v > .62 else 2 if v > .12 else 1
            for x in range(18, 46):
                yb = 21 if abs(x - 24.5) < 5 or abs(x - 39.5) < 5 else 20
                if abs(x - 32) > 1: px(A, yb, x, 'top', 0 if abs(x - 24.5) < 6.5 or abs(x - 39.5) < 6.5 else 1)
            for y in (22, 23): hline(A, y, 20, 44, 1)
        patch(A, 23, 29, 34, 39)
        for xs in ((21, 41) if braces else ()):                              # braces, with leather tabs buttoned to the waistband
            for y in range(1, 31): px(A, y, xs, 'brace', 2 if y > 2 else 3); px(A, y, xs + 1, 'brace', 1)
            for y in (30, 31, 32): px(A, y, xs - 1, 'leather', 3); px(A, y, xs, 'leather', 2); px(A, y, xs + 1, 'leather', 2); px(A, y, xs + 2, 'leather', 0)
            px(A, 33, xs, 'metal', 3); px(A, 33, xs + 1, 'metal', 1)
    else:
        for x in range(15, 49): px(A, 7 + (abs(x - 32) > 10), x, 'top', 1)
        for y in (range(1, 21) if braces else ()):                           # Y-back braces
            xl = lerp(21, 30, y / 20); xr = lerp(42, 33, y / 20)
            px(A, y, xl, 'brace', 2); px(A, y, xl + 1, 'brace', 1); px(A, y, xr - 1, 'brace', 2); px(A, y, xr, 'brace', 1)
        for y in (range(19, 23) if braces else ()):
            for x in range(30, 34): px(A, y, x, 'leather', 3 if y == 19 else 0 if y == 22 else 2)
        if braces:
            for y in range(23, 33): px(A, y, 31, 'brace', 2); px(A, y, 32, 'brace', 1)
            px(A, 33, 31, 'metal', 3); px(A, 33, 32, 'metal', 1)
        patch(A, 12, 17, 38, 44)
    w = 6 if fem else 8; xi = T[10][0] - 2
    arm_front(A, 0, w, xi); arm_front(A, 1, w, xi)
    return A

def side(fem=False):
    A = new()
    part(A, {**{y: (30, 41) for y in range(87, 95)}}, 'boot', (.3, .6, .85), dim=1)
    part(A, {y: (27, 40) for y in range(43, 85)}, 'bottom', (.2, .6, .85), dim=1)
    part(A, {y: (22, 37 if y < 46 else 36) for y in range(36, 85)}, 'bottom', (.25, .64, .88))
    vline(A, 37, 50, 84, 0, 'bottom')
    patch(A, 57, 65, 23, 29)
    for y in (81, 82, 83): dim(A, y, 22, 40, -1, 'bottom')
    hline(A, 80, 22, 40, 0, 'bottom'); hline(A, 84, 22, 40, 0, 'bottom'); A[0][84, 25] = 0; A[0][84, 33] = 0
    nb = {**{y: (22, 36) for y in range(85, 89)}, **{y: (16, 36) for y in range(89, 95)}}; nb[89] = (18, 36); part(A, nb, 'boot', (.3, .66, .88))
    hline(A, 85, 22, 36, 1); hline(A, 94, 16, 36, 0); hline(A, 93, 16, 36, 0); hline(A, 91, 17, 20, 3); vline(A, 23, 89, 92, 0)
    for y in (86, 88): px(A, y, 24, 'boot', 3); px(A, y, 25, 'boot', 3)
    T = {0: (26, 38), 1: (23, 41), 2: (22, 43), 3: (21, 44)}
    for y in range(4, 36):
        f = 21 + (y > 26); bk = 44 - (y > 20)
        if fem and 9 <= y <= 20: f -= int(round(4 * np.sin(np.pi * (y - 8.5) / 12)))
        if fem and y > 28: bk += 1
        T[y] = (f, bk)
    part(A, {y: v for y, v in T.items() if y <= 32}, 'top', (.24, .66, .9))
    for y in (0, 1, 2): hline(A, y, T[y][0], T[y][1] - 3, 3)
    if fem:
        for y in range(15, 21): hline(A, y, T[y][0], T[y][0] + 2 + (y - 15) // 2, 1 if y < 20 else 0)
        hline(A, 21, 22, 26, 1)
    for y in (31, 32): dim(A, y, T[y][0], T[y][1], 1, 'top')
    part(A, {y: T[y] for y in (33, 34, 35)}, 'bottom', (.24, .64, .88)); hline(A, 33, T[33][0], T[33][1], 3); hline(A, 35, T[35][0], T[35][1], 0)
    for y in range(1, 31): px(A, y, T[y][0] + 3, 'brace', 2); px(A, y, T[y][0] + 4, 'brace', 1)        # the near brace over the shoulder
    for y in (30, 31, 32): px(A, y, T[y][0] + 3, 'leather', 3); px(A, y, T[y][0] + 4, 'leather', 0)
    px(A, 33, T[33][0] + 3, 'metal', 3)
    w = 7 if fem else 9; a0 = 28 + (1 if fem else 0)
    sl = {y: (a0, a0 + w - 1) for y in range(2, 22)}; sl[2] = (a0 + 2, a0 + w - 3); roll = {22: (a0 - 1, a0 + w), 23: (a0 - 1, a0 + w), 24: (a0, a0 + w - 1)}
    fore = {y: (a0 + 1 + (y > 34), a0 + w - 2) for y in range(25, 41)}; hand = {y: (a0 + 1, a0 + w - 3) for y in range(41, 47)}; hand[47] = (a0 + 2, a0 + w - 4)
    for y in range(3, 41): px(A, y, a0 - 1, 'top' if y <= 32 else 'bottom', 0); px(A, y, a0 + w, 'top' if y <= 32 else 'bottom', 0)
    part(A, sl, 'top', (.28, .66, .88)); part(A, roll, 'top', (.3, .7, .9)); part(A, fore, 'skin', (.3, .68, .9)); part(A, hand, 'skin', (.3, .7, .9))
    hline(A, 2, sl[2][0], sl[2][1], 3); hline(A, 3, sl[3][0], sl[3][1] - 2, 3); hline(A, 22, roll[22][0], roll[22][1], 3); hline(A, 24, roll[24][0], roll[24][1], 0); hline(A, 25, fore[25][0], fore[25][1], 1)
    for y in (12, 13): dim(A, y, a0 + 2, a0 + w - 1, 1)
    hline(A, 41, hand[41][0], hand[41][1], 1)
    return A

def ramp(c, cool=(.94, 1, 1.08), warm=(1.04, 1, .93)):
    f = lambda k, t: tuple(min(255, int(c[i] * k * t[i])) for i in range(3))
    return [f(.46, cool), f(.7, cool), f(1, (1, 1, 1)), f(1.2, warm)]
def render(A, top=(150, 138, 112), bottom=(78, 64, 50), boot=(52, 40, 30), skin=(216, 168, 128), patchc=(112, 102, 92), outer=(110, 80, 56)):
    pal = {'top': ramp(top), 'bottom': ramp(bottom), 'boot': ramp(boot), 'leather': ramp((104, 70, 40)), 'metal': ramp((150, 138, 100)), 'skin': ramp(skin), 'line': [(26, 18, 14)] * 4,
           'patch': ramp(patchc), 'brace': ramp((70, 58, 48)), 'outer': ramp(outer), 'dirt': ramp((88, 72, 52))}
    soil = lambda c: tuple(int((c[i] * .7 + (74, 60, 42)[i] * .3) * .9) for i in range(3))   # the same cloth, worn in: a little darker, a little browner
    pal.update({'topd': ramp(soil(top)), 'bottomd': ramp(soil(bottom)), 'outerd': ramp(soil(outer)), 'bootd': ramp(soil(boot)), 'patchd': ramp(soil(patchc))})
    im = np.zeros((*A[0].shape, 4), np.uint8)
    for n, i in M.items():
        if n == 'none': continue
        for s in range(4): im[(A[0] == i) & (A[1] == s)] = (*pal[n][s], 255)
    return Image.fromarray(im, 'RGBA')
