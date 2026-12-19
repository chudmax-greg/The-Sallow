"""TEST FIGURE: a hand-built three-quarter view (Veteran, shirt and braces), toward the camera ('front3', facing down-left)
and away ('back3', facing up-left). Drawn at the angle, not squeezed from other views:
- head: the face plane turned left (nose line a third of the way across), far eye small at the edge, nose breaking the cheek, near ear,
  jaw line running from the ear down to the chin, the skull centred on the neck;
- body: a front plane and a side plane, button line a third of the way across, full near shoulder, far shoulder and arm dropping behind,
  far leg behind and a little higher, toes turned along the walk.
Parts are kept apart (far arm, far leg, near leg, torso, near arm) so the walk moves them like walk.py does."""
import os, sys, math, numpy as np
_d = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, _d); sys.path.insert(0, os.path.join(_d, '..', 'head'))
import body2 as B, head3 as Hd, head2 as h2
from body2 import new, part, px, hline, vline, dim, patch, lerp, M, BW, BH
from head2 import blank, put, get, stamp, row, dome, q, OX, OY
from walk import sub, over, turn, gait, N

# ================================================================== head
F3 = {**{y: (17 - hw, 16 + hw) for y, hw in zip(range(1, 7), (5, 8, 10, 12, 13, 14))}, **{y: (3, 30) for y in range(7, 15)},
      15: (2, 30), 16: (2, 30), 17: (2, 29), 18: (2, 29), 19: (2, 29), 20: (2, 28), 21: (2, 27), 22: (3, 26), 23: (3, 25), 24: (3, 24),
      25: (3, 23), 26: (4, 22), 27: (4, 21), 28: (5, 20), 29: (6, 19), 30: (7, 17), 31: (9, 15)}
def head_front3(hair='Short'):
    g = blank()
    for y in range(28, 40): row(g, y, 13, 22, '2'); row(g, y, 13, 14, '3'); row(g, y, 20, 22, '1')      # neck, under the skull's centre
    for y in (29, 30, 31, 32): row(g, y, 13, 21, '1')
    for y, (x0, x1) in F3.items():
        for x in range(x0, x1 + 1):
            if y <= 15: put(g, y, x, q(dome(y, x, 14.5, 11, 15, 12.5), (.9, .62, .3, .05), '54321'))
            else:
                u = (x - x0) / max(1, x1 - x0)
                put(g, y, x, '4' if u < .22 else '3' if u < .55 else '2' if u < .86 else '1')
    for y in range(21, 32):                                                          # the side of the jaw, in shade, below a hard jaw line
        jx = 24 - (y - 21) * 0.9
        for x in range(F3[y][0], F3[y][1] + 1):
            if x > jx: put(g, y, x, '1' if x > jx + 2 else '2')
            elif y >= 24 and x > F3[y][0] + 1: put(g, y, x, 't' if x < jx - 1 else '2')
    for y in range(16, 20): row(g, y, 12, 20, '2'); row(g, y, 2, 5, '2')            # eye sockets
    stamp(g, 15, 11, 'BBBBBBB'); stamp(g, 16, 12, 'BBBBBBB'); stamp(g, 15, 2, 'BBB'); stamp(g, 16, 2, 'BB')     # heavy brows, the far one foreshortened
    stamp(g, 18, 12, 'L11111L'); stamp(g, 19, 12, 'WIPIWL')                         # near eye, looking where he walks
    stamp(g, 18, 2, 'L11'); stamp(g, 19, 2, 'IP2')                                  # far eye, narrowed by the turn
    stamp(g, 20, 13, '22222'); stamp(g, 21, 11, '444443')
    for y, s in ((17, '43'), (18, '43'), (19, '432'), (20, '4432'), (21, '4432')): stamp(g, y, 7, s)          # nose bridge
    stamp(g, 22, 4, '54432'); stamp(g, 23, 3, '454432'); stamp(g, 24, 4, '22221')   # the tip pushes past the far cheek
    put(g, 22, 3, '4'); put(g, 23, 2, '4')
    stamp(g, 23, 16, '22'); stamp(g, 24, 16, '222')                                # near cheekbone hollow
    stamp(g, 27, 5, 'MMMMMMMM'); put(g, 28, 13, 'M'); stamp(g, 28, 6, '344332'); stamp(g, 29, 6, '22222')        # frown
    stamp(g, 25, 9, '2'); stamp(g, 26, 8, '2'); stamp(g, 25, 14, '2'); stamp(g, 26, 15, '2')
    stamp(g, 30, 7, '33'); row(g, 31, 9, 15, '2'); row(g, 32, 9, 15, 'K')
    for y in range(24, 32): put(g, y, int(24 - (y - 21) * 0.9) + 1, 'K')            # jaw line
    stamp(g, 17, 23, '1111'); stamp(g, 18, 22, '14431'); stamp(g, 19, 22, '14231'); stamp(g, 20, 22, '14231'); stamp(g, 21, 22, '14231'); stamp(g, 22, 23, '1331'); stamp(g, 23, 24, '11')
    if hair:
        def f(y, x):
            r = 1                                                                    # lies close to the skull, like the front and side views
            sk = Hd.near(lambda a, b: a in F3 and F3[a][0] <= b <= F3[a][1], y, x, r) and y >= -2
            if not sk or (y > 6 and x < 3): return False
            if 16 <= y <= 24 and 21 <= x <= 27: return False                         # the ear stays clear
            if x <= 19: return y <= 11 + (1 if (x * 7) % 5 < 2 else 0)               # hairline across the brow
            if x <= 20: return y <= 17                                               # sideburn in front of the ear
            return y <= 20 - (1 if x > 29 else 0)                                    # back of the head, close-cut at the nape
        hm = Hd.cap(g, f, 'front', 11); Hd.tufts(g, hm, (9, 20), 1); h2.hair_shadow(g, hm)
    return g

def head_back3(hair='Short'):
    """Walking away on the diagonal: the back-of-head art, a little narrower to suit the turned body, with more to look at:
    a crown whorl, the hair tapering to a ragged nape, the backs of both ears, and the neck's two cords running into the collar."""
    P = Hd.HEADS['Veteran']; g = Hd.back(P)
    if hair: g = Hd.add_hair(g, hair, 'back', P)
    g = np.delete(g, [OX + 4, OX + 27], axis=1); g = np.concatenate([np.full((g.shape[0], 1), '.'), g, np.full((g.shape[0], 1), '.')], axis=1)
    o = OX
    for y in range(24 + OY, 40):                                                    # the cords at the back of the neck
        if g[y, o + 13] in '234': g[y, o + 13] = '2'
        if g[y, o + 18] in '234': g[y, o + 18] = '2'
    if hair:
        for (y, x, ch) in ((4, 17, 'a'), (5, 16, 'a'), (5, 18, 'b'), (6, 17, 'b'), (4, 15, 'c'), (6, 19, 'a'), (7, 18, 'a')):   # crown whorl
            if g[y + OY, x + o] in 'abce': g[y + OY, x + o] = ch
        for x in range(o + 6, o + 26):                                              # a ragged, tapered nape
            col = [y for y in range(g.shape[0]) if g[y, x] in 'abce']
            if col and x % 3 == 0 and col[-1] + 1 < g.shape[0] and g[col[-1] + 1, x] in '2345': g[col[-1] + 1, x] = 'a'
        for (y, x0) in ((18, 1), (18, 28)):                                         # backs of the ears, just past the hair
            for k, ch in enumerate('1331'):
                yy = y + OY + k; xx = o + x0
                if g[yy, xx] == '.': g[yy, xx] = ch
    return g

# ================================================================== body (shirt and braces)
def torso_rows():
    T = {0: (26, 39), 1: (23, 44), 2: (22, 47), 3: (21, 48)}                     # the far shoulder drops away behind the chest
    for y in range(4, 36):
        chest = 1 if 7 <= y <= 18 else 0                                           # the chest pushes out on the leading edge
        T[y] = (21 - chest + (1 if y > 24 else 0), lerp(48, 46, min(1, (y - 4) / 26)))
    return T
FP = 37                                                                             # where the front plane turns into the side
def body_front3():
    T = torso_rows(); torso = new()
    front = {y: (x0, min(x1, FP)) for y, (x0, x1) in T.items() if y <= 32}; sidep = {y: (FP + 1, x1) for y, (x0, x1) in T.items() if y <= 32 and x1 > FP}
    part(torso, front, 'top', (.24, .66, .9)); part(torso, sidep, 'top', (.0, .2, .7)) # the side plane sits in shade
    for y in (0, 1, 2): hline(torso, y, T[y][0], 28, 3)
    vline(torso, FP, 4, 32, 1); vline(torso, T[10][0], 5, 30, 0)
    for y in range(4, 32): px(torso, y, 28, 'top', 1)                               # the placket, about two-fifths across the front
    for y in (6, 11, 16, 21, 26): px(torso, y, 27, 'metal', 2)
    for y in range(2, 8): px(torso, y, 28 - (7 - y) // 2, 'top', 0)                # open collar
    for xs, dx in ((23, 0), (34, 1)):                                               # braces: the far one near the edge, the near one full
        for y in range(1, 31): px(torso, y, xs, 'brace', 2); px(torso, y, xs + 1, 'brace', 1)
        for y in (29, 30, 31, 32): px(torso, y, xs, 'leather', 3); px(torso, y, xs + 1, 'leather', 0)
    patch(torso, 12, 17, 30, 33)
    for y, x in ((27, 24), (28, 25), (28, 31), (29, 32), (27, 40), (28, 41)): px(torso, y, x, 'top', 1)
    part(torso, {y: T[y] for y in (33, 34, 35)}, 'bottom', (.24, .64, .88)); hline(torso, 33, T[33][0], T[33][1], 3); hline(torso, 35, T[35][0], T[35][1], 0)
    px(torso, 33, 23, 'metal', 3); px(torso, 33, 34, 'metal', 3)
    near, far = new(), new()
    B.arm_front(near, 1, 8, 63 - 47 + 2); near = shiftx(near, -7)                  # near arm hangs at the side plane
    B.arm_front(far, 0, 5, 23); far = darker(far)                                   # far arm: only its edge and hand show past the chest
    legs = new(); B.boots_front(legs); import body3 as B3; B3.legs_front(legs)
    farleg = shift(sub(legs, cond=lambda y, x: x < 32), 5, -2); nearleg = shiftx(sub(legs, cond=lambda y, x: x >= 32), -3)   # far leg tucked behind and set back
    for g in (farleg, nearleg):                                                    # toes along the walk
        for y in range(89, 95):
            xs = g[0][y].nonzero()[0]
            if len(xs):
                for d in (1, 2): g[0][y, xs[0] - d] = g[0][y, xs[0]]; g[1][y, xs[0] - d] = g[1][y, xs[0]]
    return {'torso': torso, 'near': near, 'far': far, 'farleg': darker(farleg), 'nearleg': nearleg, 'shx': 48, 'fsx': 21}
def body_back3():
    """Facing up and to the left, seen from behind: the near (left) flank catches the light, the back is broad and in half shade,
    the far arm and leg tuck in on the right. Drawn fresh (not mirrored) so the light still comes from the left."""
    T = {y: (63 - x1, 63 - x0) for y, (x0, x1) in torso_rows().items()}; SP = 63 - FP; t = new()
    flank = {y: (x0, min(x1, SP - 1)) for y, (x0, x1) in T.items() if y <= 32}; bk = {y: (SP, x1) for y, (x0, x1) in T.items() if y <= 32}
    part(t, flank, 'top', (.45, .85, .97)); part(t, bk, 'top', (.12, .6, .86)); vline(t, SP, 4, 32, 2)
    for y in (0, 1, 2): hline(t, y, T[y][0], T[y][1] - 3, 2)
    sp = 35                                                                         # the spine, a little past the middle of the back
    for y in range(1, 20):                                                         # Y-back braces meeting at the spine
        for x0, x1 in ((SP + 3, sp - 1), (T[3][1] - 3, sp + 1)):
            x = lerp(x0, x1, y / 19); px(t, y, x, 'brace', 2); px(t, y, x + 1, 'brace', 1)
    for y in range(20, 33): px(t, y, sp, 'brace', 2); px(t, y, sp + 1, 'brace', 1)
    for y in range(19, 23): hline(t, y, sp - 1, sp + 2, 2, 'brace')
    for y in range(4, 32): px(t, y, sp - 3, 'top', 1)                               # the spine's crease
    patch(t, 10, 15, 39, 43)
    for x in range(T[8][0] + 2, T[8][1] - 1): px(t, 8, x, 'top', 1 if t[1][8, x] > 1 else 0)   # yoke seam across the shoulders
    for y in range(0, 3): hline(t, y, 27, 37, 1); px(t, y, 26, 'top', 0); px(t, y, 38, 'top', 0)   # collar band round the back of the neck
    for y, x in ((26, 22), (27, 23), (28, 24), (27, 31), (28, 32), (29, 33), (26, 40), (27, 41)): px(t, y, x, 'top', 1)   # creases where the shirt bunches at the waist
    for xs in (29, 39): px(t, 9, xs, 'metal', 3); px(t, 10, xs, 'metal', 1)          # brace adjusters
    part(t, {y: T[y] for y in (33, 34, 35)}, 'bottom', (.3, .66, .88)); hline(t, 33, T[33][0], T[33][1], 3); hline(t, 35, T[35][0], T[35][1], 0)
    near, far = new(), new()
    B.arm_front(near, 0, 8, 16)                                                     # near (left) arm hangs at the flank
    B.arm_front(far, 1, 5, 23); far = darker(far)                                   # far (right) arm: its edge and hand past the back
    legs = new(); B.boots_front(legs); import body3 as B3; B3.legs_front(legs, back=True)
    nearleg = shiftx(sub(legs, cond=lambda y, x: x < 32), 3); farleg = shift(sub(legs, cond=lambda y, x: x >= 32), -5, -2)
    return {'torso': t, 'near': near, 'far': far, 'farleg': darker(farleg), 'nearleg': nearleg, 'shx': 12.5, 'fsx': 42, 'away': True}

def shift(A, dx, dy):
    o = new()
    for y in range(BH):
        for x in range(BW):
            if A[0][y, x] and 0 <= y + dy < BH and 0 <= x + dx < BW: o[0][y + dy, x + dx] = A[0][y, x]; o[1][y + dy, x + dx] = A[1][y, x]
    return o
def shiftx(A, dx):
    o = new()
    for x in range(BW):
        if 0 <= x + dx < BW: o[0][:, x + dx] = A[0][:, x]; o[1][:, x + dx] = A[1][:, x]
    return o
def darker(A, by=1):
    o = new(); o[0][:] = A[0]; o[1][:] = np.where(A[0] > 0, np.maximum(0, A[1].astype(int) - by), 0); return o
def mirror(A):
    o = new(); o[0][:] = A[0][:, ::-1]; o[1][:] = A[1][:, ::-1]; return o

def frame(P, i, n=N, moving=True):
    out = new()
    if moving:
        _, _, swF = gait(i + n // 2, n); tn, _, swN = gait(i, n); fN = math.cos(2 * math.pi * i / n); fF = -fN
    else: swF = swN = fN = fF = tn = 0
    sway = int(round(math.sin(2 * math.pi * i / n))) if moving else 0
    for k, f, sw in (('farleg', fF, swF), ('nearleg', fN, swN)):
        leg = P[k]; lift = int(round(5 * sw ** 1.2)); d = int(round(f * 2)) * (-1 if P.get('away') else 1); dx = -int(round(f * 2))   # stepping down (or up, walking away) and to the left
        over(out, sub(leg, rows=lambda y: y < 58), dx=sway)
        over(out, sub(leg, rows=lambda y: y >= 58), dy=d - lift, dx=dx + sway)
    over(out, P['torso'], dx=sway)
    aa = -0.7 * tn * (-1 if P.get('away') else 1); bend = 6 + 0.6 * max(0.0, aa); sx = P['shx']
    fx = P['fsx']; fa = -aa; fb = 6 + 0.6 * max(0.0, fa)                              # the far arm swings the other way from its own shoulder, behind the body
    fu = sub(P['far'], rows=lambda y: y < 25); fl = sub(P['far'], rows=lambda y: y >= 25)
    e2 = math.radians(fa); ex2 = fx - 21 * math.sin(e2); ey2 = 3 + 21 * math.cos(e2)
    behind = new(); over(behind, turn(fu, 3, fx, fa)); over(behind, turn(fl, 24, fx, fa + fb, round(ey2 - 24), round(ex2 - fx)))
    o2 = new(); over(o2, behind, dx=sway); over(o2, out); out = o2
    up = sub(P['near'], rows=lambda y: y < 25); lo = sub(P['near'], rows=lambda y: y >= 25)
    e = math.radians(aa); ex = sx - 21 * math.sin(e); ey = 3 + 21 * math.cos(e)
    over(out, turn(up, 3, sx, aa), dx=sway); over(out, turn(lo, 24, sx, aa + bend, round(ey - 24), round(ex - sx)), dx=sway)
    bob = -1 if moving and max(swF, swN) > .7 else 0
    final = new(); over(final, out, dy=bob); return final, bob, sway
