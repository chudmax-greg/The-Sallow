"""The walk and idle, built by moving body3/outfits parts with real joints.
Side view: each leg is a thigh (turning at the hip) and a shin + boot (turning at the knee), the sole stays near flat; the body rises and
falls with the legs (the lowest foot always meets the ground); the near arm swings against the near leg and bends at the elbow.
Front / back: the stepping leg's shin and boot lift (knee bends toward the camera), the leg in front sits a pixel lower, the hips sway
over the standing leg, the arms swing a little forward and back.
walk(view, fem, build, top, bottom) -> 8 frames; idle(...) -> 4 frames. Each frame is (grid, bob): bob = pixels the head moves down."""
import os, sys, math, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import body2 as B, body3 as B3, outfits as O
from body2 import new, M, BW, BH

def sub(A, rows=None, cond=None):
    o = new()
    for y in range(BH):
        if rows and not rows(y): continue
        for x in range(BW):
            if A[0][y, x] and (cond is None or cond(y, x)): o[0][y, x] = A[0][y, x]; o[1][y, x] = A[1][y, x]
    return o
def turn(A, py, px, deg, ty=0, tx=0):
    """Turn a part about (py, px) by deg (positive swings the bottom toward -x, the way the side view faces), then move it by (ty, tx).
    Nearest-pixel sampling from the target side, so the part never gets holes."""
    o = new(); t = math.radians(deg); c, s = math.cos(t), math.sin(t)
    ys, xs = np.nonzero(A[0])
    if not len(ys): return o
    pts = [(y, x) for y, x in ((py + (x - px) * s + (y - py) * c, px + (x - px) * c - (y - py) * s) for y, x in zip(ys, xs))]
    y0, y1 = int(min(p[0] for p in pts)) - 2, int(max(p[0] for p in pts)) + 3
    x0, x1 = int(min(p[1] for p in pts)) - 2, int(max(p[1] for p in pts)) + 3
    for yy in range(y0, y1):
        for xx in range(x0, x1):
            sx = px + (xx - px) * c + (yy - py) * s; sy = py - (xx - px) * s + (yy - py) * c
            iy, ix = int(round(sy)), int(round(sx))
            if 0 <= iy < BH and 0 <= ix < BW and A[0][iy, ix]:
                Y, X = yy + ty, xx + tx
                if 0 <= Y < BH and 0 <= X < BW: o[0][Y, X] = A[0][iy, ix]; o[1][Y, X] = A[1][iy, ix]
    return o
def over(dst, src, dy=0, dx=0):
    ys, xs = np.nonzero(src[0])
    for y, x in zip(ys, xs):
        Y, X = y + dy, x + dx
        if 0 <= Y < BH and 0 <= X < BW: dst[0][Y, X] = src[0][y, x]; dst[1][Y, X] = src[1][y, x]

LAYER = None    # None: the whole body; 'legs': only legs (and skirt); 'top': only torso, coat tails and arms
def parts(view, fem, top, bottom, arms=True):
    braces = top == 'suspenders'
    P = B3.side_parts(fem, braces) if view == 'side' else B3.front_parts(fem, view == 'back', braces)
    if top not in ('overalls', 'dress') and bottom == 'skirt': O.skirt(P, view, fem)
    if top not in ('overalls', 'dress') and O.BOTTOMS.get(bottom): O.BOTTOMS[bottom](P, view, fem)
    if O.TOPS.get(top): O.TOPS[top](P, view, fem)
    O.wear(P, view, fem)
    if LAYER == 'legs':
        P['torso'] = new(); P.pop('coat', None)
        if view == 'side': P['arm'] = new()
        else: P['arms'] = [new(), new()]
    elif LAYER == 'top':
        for k in (('legs',) if view != 'side' else ('far', 'near')): P[k] = new()
        if 'skirt' in P: P['skirt'] = new()
    if not arms:                                                                   # the body with its arms left off (the game draws arms that hold weapons)
        if view == 'side': P['arm'] = new()
        else: P['arms'] = [new(), new()]
    return P

NOBOB = False   # True: frames come back before the bob is applied (the game shifts legs and top layers by the same bob)
def coat_side(out, P, tn):
    if 'coat' not in P: return
    sw = -tn * .1; tmp = new(); B3.paste(tmp, P['coat'], shear=lambda y: 0 if y < 50 else int(round(sw * (y - 50) / 30))); over(out, tmp)
N = 8
def gait(i, n=N):
    """One leg's pose at step i: thigh angle (forward +), knee bend, how far it is lifted (0..1)."""
    p = 2 * math.pi * i / n
    thigh = 24 * math.cos(p)
    swing = max(0.0, -math.sin(p))                                 # the leg travelling forward through the air
    knee = 6 + 38 * swing ** 1.3
    return thigh, knee, swing

HIP, KNEE, ANKLE = 40, 62, 85
def side_leg(src, thigh, knee, skirt=False):
    """A side-view leg from its part grid: the thigh turns at the hip, the shin and boot at the knee; the boot tilts a little with the shin."""
    xs = np.nonzero(src[0][KNEE])[0]; kx = (xs[0] + xs[-1]) / 2 if len(xs) else 30
    hx = kx
    th = sub(src, rows=lambda y: y < KNEE); sh = sub(src, rows=lambda y: KNEE <= y < ANKLE); bt = sub(src, rows=lambda y: y >= ANKLE)
    t = math.radians(thigh); nkx = hx - (KNEE - HIP) * math.sin(t); nky = HIP + (KNEE - HIP) * math.cos(t)
    shin = thigh - knee; s = math.radians(shin)
    ax = nkx - (ANKLE - KNEE) * math.sin(s); ay = nky + (ANKLE - KNEE) * math.cos(s)
    out = new()
    if not skirt:
        over(out, turn(th, HIP, hx, thigh))
        over(out, turn(sh, KNEE, kx, shin, round(nky - KNEE), round(nkx - kx)))
    xs = np.nonzero(src[0][ANKLE + 1])[0]; bx = xs[-1] - 4 if len(xs) else kx          # the boot turns at the ankle (heel end)
    over(out, turn(bt, ANKLE, bx, shin * .35, round(ay - ANKLE), round(ax - bx + (bx - kx))))
    return out, ay + (BH - 1 - ANKLE) * math.cos(math.radians(shin * .35)) - 3

def walk_side(P, i, n=N):
    skirt = 'skirt' in P
    tn, kn, _ = gait(i, n); tf, kf, _ = gait(i + n // 2, n)
    if skirt: tn, kn, tf, kf = tn * .45, kn * .5, tf * .45, kf * .5           # a long skirt shortens the stride; the boots stay under the hem
    far, fy = side_leg(P['far'], tf, kf, skirt); near, ny = side_leg(P['near'], tn, kn, skirt)
    bob = int(round(91 - max(fy, ny)))                              # keep the lower foot on the ground
    out = new(); over(out, far)
    if skirt:
        sk = P['skirt']; sw = -tn * .12
        tmp = new(); B3.paste(tmp, sk, shear=lambda y: 0 if y < 60 else int(round(sw * (y - 60) / 26))); out = new(); over(out, far); over(out, tmp)
    over(out, near)
    coat_side(out, P, tn)
    over(out, P['torso'])
    arm = P['arm']; a0, w = P['a0'], P['w']; sx = a0 + w / 2
    up = sub(arm, rows=lambda y: y < 25); lo = sub(arm, rows=lambda y: y >= 25)
    aa = -0.8 * tn; bend = 8 + 0.7 * max(0.0, aa)
    e = math.radians(aa); ex = sx - 21 * math.sin(e); ey = 3 + 21 * math.cos(e)
    over(out, turn(up, 3, sx, aa)); over(out, turn(lo, 24, sx, aa + bend, round(ey - 24), round(ex - sx)))
    final = out if NOBOB else new()
    if not NOBOB: over(final, out, dy=-bob)                         # bob > 0 lifts the whole body
    return final, -bob

def walk_front(P, i, view, n=N):
    """Toward (front) or away (back) from the camera."""
    out = new(); legs = P['legs']; sgn = 1 if view == 'front' else -1
    _, _, swL = gait(i, n); fL = math.cos(2 * math.pi * i / n); fR = -fL; _, _, swR = gait(i + n // 2, n)
    sway = int(round(math.sin(2 * math.pi * i / n) * 1))           # hips over the standing leg
    for side, f, sw in (('L', fL, swL), ('R', fR, swR)):
        leg = sub(legs, cond=(lambda y, x: x < 32) if side == 'L' else (lambda y, x: x >= 32))
        d = int(round(f * 1.5)) * sgn                               # the forward foot sits lower (front) or higher (back)
        lift = int(round(5 * sw ** 1.2))                            # knee comes up: the shin and boot rise
        over(out, sub(leg, rows=lambda y: y < 58), dx=sway)
        over(out, sub(leg, rows=lambda y: y >= 58), dy=d - lift, dx=sway)
    if 'skirt' in P: over(out, P['skirt'], dx=sway + int(round(-fL * 1)))
    if 'coat' in P: over(out, P['coat'], dx=sway + int(round(-fL * .6)))
    over(out, P['torso'], dx=sway)
    for k, arm in enumerate(P['arms']):
        f = fR if k == 0 else fL                                    # each arm swings with the opposite leg
        d = int(round(f * 2)) * sgn
        over(out, sub(arm, rows=lambda y: y < 22), dx=sway)
        over(out, sub(arm, rows=lambda y: y >= 22), dy=max(-1, d), dx=sway)
    bob = -1 if max(swL, swR) > .7 else 0
    final = out if NOBOB else new()
    if not NOBOB: over(final, out, dy=bob)
    return final, bob

RN = 6
def run_gait(i, n=RN):
    """A running leg: a longer stride, the knee folds high on the way through, and the standing knee stays bent."""
    p = 2 * math.pi * i / n
    thigh = 34 * math.cos(p) + 4
    swing = max(0.0, -math.sin(p))
    knee = 14 + 72 * swing ** 1.1
    return thigh, knee, swing

def run_side(P, i, n=RN):
    skirt = 'skirt' in P
    tn, kn, _ = run_gait(i, n); tf, kf, _ = run_gait(i + n // 2, n)
    if skirt: tn, kn, tf, kf = tn * .55, kn * .6, tf * .55, kf * .6
    far, fy = side_leg(P['far'], tf, kf, skirt); near, ny = side_leg(P['near'], tn, kn, skirt)
    flight = 1 if i % (n // 2) in (1, 2) else 0                         # both feet off the ground between strides
    bob = int(round(91 - max(fy, ny))) + flight
    out = new(); over(out, far)
    if skirt:
        sk = P['skirt']; sw = -tn * .14
        tmp = new(); B3.paste(tmp, sk, shear=lambda y: 0 if y < 60 else int(round(sw * (y - 60) / 26))); out = new(); over(out, far); over(out, tmp)
    over(out, near)
    coat_side(out, P, tn)
    over(out, P['torso'])
    arm = P['arm']; a0, w = P['a0'], P['w']; sx = a0 + w / 2
    up = sub(arm, rows=lambda y: y < 25); lo = sub(arm, rows=lambda y: y >= 25)
    aa = -1.25 * (tn - 4); bend = 62 + 0.45 * max(0.0, aa)            # pumping arms, bent hard at the elbow
    e = math.radians(aa); ex = sx - 21 * math.sin(e); ey = 3 + 21 * math.cos(e)
    over(out, turn(up, 3, sx, aa)); over(out, turn(lo, 24, sx, aa + bend, round(ey - 24), round(ex - sx)))
    final = out if NOBOB else new()
    if not NOBOB: over(final, out, dy=-bob)
    return final, -bob

def run_front(P, i, view, n=RN):
    out = new(); legs = P['legs']; sgn = 1 if view == 'front' else -1
    _, _, swL = run_gait(i, n); fL = math.cos(2 * math.pi * i / n); fR = -fL; _, _, swR = run_gait(i + n // 2, n)
    sway = int(round(math.sin(2 * math.pi * i / n) * 1))
    for side, f, sw in (('L', fL, swL), ('R', fR, swR)):
        leg = sub(legs, cond=(lambda y, x: x < 32) if side == 'L' else (lambda y, x: x >= 32))
        d = int(round(f * 2)) * sgn
        lift = int(round(9 * sw ** 1.1))                             # the knee drives up
        over(out, sub(leg, rows=lambda y: y < 58), dx=sway)
        over(out, sub(leg, rows=lambda y: y >= 58), dy=d - lift, dx=sway)
    if 'skirt' in P: over(out, P['skirt'], dx=sway + int(round(-fL * 1)))
    if 'coat' in P: over(out, P['coat'], dx=sway + int(round(-fL * .6)))
    over(out, P['torso'], dx=sway)
    for k, arm in enumerate(P['arms']):
        f = fR if k == 0 else fL
        rise = int(round(5 + 4 * f))                                 # the arm driving forward folds up (foreshortened); the one going back hangs lower
        over(out, sub(arm, rows=lambda y: y < 22), dx=sway)
        lo = sub(arm, rows=lambda y: y >= 22)
        over(out, lo, dy=-rise, dx=sway + (1 if k == 0 else -1) * (1 if f > 0 else 0))
    bob = -2 if max(swL, swR) > .6 else -1
    final = out if NOBOB else new()
    if not NOBOB: over(final, out, dy=bob)
    return final, bob

def run(view, fem, build='gaunt', top='suspenders', bottom='pants', n=RN, arms=True):
    P = parts(view, fem, top, bottom, arms)
    F = [run_side(P, i, n) if view == 'side' else run_front(P, i, view, n) for i in range(n)]
    if build == 'sturdy': F = [(B3.widen(A, B3.sturdy_cols(view, fem)), b) for A, b in F]
    return F

def walk(view, fem, build='gaunt', top='suspenders', bottom='pants', n=N, arms=True):
    P = parts(view, fem, top, bottom, arms)
    F = [walk_side(P, i, n) if view == 'side' else walk_front(P, i, view, n) for i in range(n)]
    if build == 'sturdy': F = [(B3.widen(A, B3.sturdy_cols(view, fem)), b) for A, b in F]
    return F

def idle(view, fem, build='gaunt', top='suspenders', bottom='pants', arms=True):
    """Four frames of breathing: the chest and arms rise a pixel and settle."""
    P = parts(view, fem, top, bottom, arms); base = B3.side_frame(P, 0) if view == 'side' else B3.front_frame(P, 0)
    F = []
    for k in (0, 1, 1, 0):
        A = new(); over(A, base)
        if k:
            up = sub(base, rows=lambda y: y <= 30); over(A, up, dy=-1)
        F.append((A, -k))
    if build == 'sturdy': F = [(B3.widen(A, B3.sturdy_cols(view, fem)), b) for A, b in F]
    return F
