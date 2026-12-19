"""The full-size body as separate parts (legs, torso, arms), so the game can walk it by moving parts instead of redrawing.
Built on body2's drawing helpers; same 64 x 100 grid (x = 32 centre line, y = 0 top of the shoulders, y = 94 soles).
Fixes over body2: the back view's knee patch is on the correct leg, the side view has no notch behind the waistband,
the side arm bends a little at the elbow, and hands have a thumb and fingertips instead of mittens.
frames(view, fem) returns the three game frames: 0 standing, 1 and 2 the two steps (the game walks 0,1,0,2)."""
import os, sys, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import body2 as B
from body2 import new, part, px, hline, vline, dim, patch, mir, lerp, M, BW, BH

def legs_front(A, fem=False, back=False):
    hip0 = 15 if fem else 16
    L = {y: (hip0 + (y > 72), 31 if y < 52 else 30) for y in range(36, 85)}
    part(A, L, 'bottom', (.22, .62, .86)); part(A, mir(L), 'bottom', (.18, .6, .86))
    for y in range(36, 52): hline(A, y, 31, 32, 2)
    vline(A, 32, 37, 51, 0); vline(A, 31, 52, 84, 0, 'bottom'); vline(A, 32, 52, 84, 0, 'bottom')
    if not back:
        for y in (40, 44, 48): px(A, y, 33, 'metal', 1)                      # button fly
    else:
        for y in (38, 39, 40, 41): hline(A, y, 20, 27, 1); hline(A, y, 36, 43, 1)   # seat pockets
    for y in (62, 63): hline(A, y, 37, 41, 1) if not back else hline(A, y, 22, 26, 1)
    patch(A, 57, 65, 38, 45) if back else patch(A, 57, 65, 18, 25)           # the same (right) knee, seen from behind
    for y in (81, 82, 83): dim(A, y, hip0, 63 - hip0, -1, 'bottom')
    hline(A, 80, hip0, 63 - hip0, 0, 'bottom'); hline(A, 84, hip0, 63 - hip0, 0, 'bottom')
    for x in (hip0 + 3, 27, 38, 45): A[0][84, x] = 0

def hand_fix(A, side, x_in):
    """A thumb on the inner side, a gap before the fingers, and two fingertips."""
    X = (lambda x: x) if not side else (lambda x: 63 - x)
    for y in (43, 44): px(A, y, X(x_in - 2), 'skin', 0)
    px(A, 45, X(x_in - 1), 'skin', 1); A[0][46, X(x_in - 2)] = 0; A[0][47, X(x_in - 1)] = 0
    px(A, 47, X(x_in - 5), 'skin', 1); px(A, 47, X(x_in - 3), 'skin', 0)

def front_parts(fem=False, back=False, braces=True):
    full = B.front(fem, back, braces)
    w = 6 if fem else 8
    sh0 = {0: (25, 38), 1: (19, 44), 2: (16, 47), 3: (15, 48)} if fem else {0: (24, 39), 1: (17, 46), 2: (13, 50), 3: (12, 51)}
    x10 = (lerp(16, 18, min(1, 6 / 20)) if fem else lerp(13, 15, min(1, 6 / 26)))
    xi = x10 - 2
    arms = []
    for s in (0, 1):
        a = new(); B.arm_front(a, s, w, xi); hand_fix(a, s, xi); arms.append(a)
    armmask = (arms[0][0] > 0) | (arms[1][0] > 0)
    legs = new(); B.boots_front(legs); legs_front(legs, fem, back)
    torso = new(); keep = (~armmask) & (np.arange(BH)[:, None] < 36)
    torso[0][keep] = full[0][keep]; torso[1][keep] = full[1][keep]
    return {'legs': legs, 'torso': torso, 'arms': arms, 'xi': xi, 'w': w}

def side_parts(fem=False, braces=True):
    far, near, torso, arm = new(), new(), new(), new()
    part(far, {y: (30, 41) for y in range(87, 95)}, 'boot', (.3, .6, .85), dim=1)
    part(far, {y: (27, 40) for y in range(43, 85)}, 'bottom', (.2, .6, .85), dim=1)
    hline(far, 80, 27, 40, 0, 'bottom'); hline(far, 84, 27, 40, 0, 'bottom')
    seat = {y: (22, max(37, 42 - (y - 36) // 2)) for y in range(36, 47)}           # the seat fills out behind the waistband: no notch
    part(near, {**{y: (22, 37 if y < 46 else 36) for y in range(36, 85)}, **seat}, 'bottom', (.25, .64, .88))
    vline(near, 37, 50, 84, 0, 'bottom')
    patch(near, 57, 65, 23, 29)
    for y in (81, 82, 83): dim(near, y, 22, 40, -1, 'bottom')
    hline(near, 80, 22, 40, 0, 'bottom'); hline(near, 84, 22, 40, 0, 'bottom'); near[0][84, 25] = 0; near[0][84, 33] = 0
    nb = {**{y: (22, 36) for y in range(85, 89)}, **{y: (16, 36) for y in range(89, 95)}}; nb[89] = (18, 36); part(near, nb, 'boot', (.3, .66, .88))
    hline(near, 85, 22, 36, 1); hline(near, 94, 16, 36, 0); hline(near, 93, 16, 36, 0); hline(near, 91, 17, 20, 3); vline(near, 23, 89, 92, 0)
    for y in (86, 88): px(near, y, 24, 'boot', 3); px(near, y, 25, 'boot', 3)
    T = {0: (26, 38), 1: (23, 41), 2: (22, 43), 3: (21, 44)}
    for y in range(4, 36):
        f = 21 + (y > 26); bk = 44 - (y > 20)
        if fem and 9 <= y <= 22: f -= int(round(5 * np.sin(np.pi * (y - 8.5) / 14)))
        if fem and y > 28: bk += 1
        T[y] = (f, bk)
    part(torso, {y: v for y, v in T.items() if y <= 32}, 'top', (.24, .66, .9))
    for y in (0, 1, 2): hline(torso, y, T[y][0], T[y][1] - 3, 3)
    if fem:
        for y in range(16, 23): hline(torso, y, T[y][0], T[y][0] + 2 + (y - 16) // 2, 1 if y < 22 else 0)
        hline(torso, 23, 22, 26, 1)
    for y in (31, 32): dim(torso, y, T[y][0], T[y][1], 1, 'top')
    part(torso, {y: T[y] for y in (33, 34, 35)}, 'bottom', (.24, .64, .88)); hline(torso, 33, T[33][0], T[33][1], 3); hline(torso, 35, T[35][0], T[35][1], 0)
    if braces:
        for y in range(1, 31): px(torso, y, T[y][0] + 3, 'brace', 2); px(torso, y, T[y][0] + 4, 'brace', 1)
        for y in (30, 31, 32): px(torso, y, T[y][0] + 3, 'leather', 3); px(torso, y, T[y][0] + 4, 'leather', 0)
        px(torso, 33, T[33][0] + 3, 'metal', 3)
    w = 7 if fem else 9; a0 = 28 + (1 if fem else 0)
    bend = lambda y: 0 if y < 25 else 1 if y < 33 else 2                            # the forearm angles forward a little from the elbow
    sl = {y: (a0, a0 + w - 1) for y in range(2, 22)}; sl[2] = (a0 + 2, a0 + w - 3); roll = {22: (a0 - 1, a0 + w), 23: (a0 - 1, a0 + w), 24: (a0, a0 + w - 1)}
    fore = {y: (a0 + 1 + (y > 34) - bend(y), a0 + w - 2 - bend(y)) for y in range(25, 41)}
    hand = {y: (a0 - 1, a0 + w - 5) for y in range(41, 47)}; hand[47] = (a0, a0 + w - 6)
    for y in range(3, 25): px(arm, y, a0 - 1, 'top', 0); px(arm, y, a0 + w, 'top', 0)
    part(arm, sl, 'top', (.28, .66, .88)); part(arm, roll, 'top', (.3, .7, .9)); part(arm, fore, 'skin', (.3, .68, .9)); part(arm, hand, 'skin', (.3, .7, .9))
    for y in range(25, 47):                                                        # a dark edge down the back of the forearm and hand
        xs = [x for x in range(BW) if arm[0][y, x] == M['skin']]
        if xs: px(arm, y, xs[-1] + 1, 'line', 0)
    hline(arm, 2, sl[2][0], sl[2][1], 3); hline(arm, 3, sl[3][0], sl[3][1] - 2, 3); hline(arm, 22, roll[22][0], roll[22][1], 3); hline(arm, 24, roll[24][0], roll[24][1], 0); hline(arm, 25, fore[25][0], fore[25][1], 1)
    for y in (12, 13): dim(arm, y, a0 + 2, a0 + w - 1, 1)
    hline(arm, 41, hand[41][0], hand[41][1], 1)
    px(arm, 42, a0 - 2, 'skin', 2); px(arm, 43, a0 - 2, 'skin', 1); px(arm, 44, a0 - 1, 'skin', 0)   # thumb in front of the fingers
    px(arm, 47, a0 + 1, 'skin', 1)
    return {'far': far, 'near': near, 'torso': torso, 'arm': arm, 'a0': a0, 'w': w, 'T': T}

# ------------------------------------------------------------------ moving the parts
def paste(dst, src, dy=0, dx=0, shear=None, rows=None):
    """Copy src's pixels onto dst, moved by (dx, dy). shear(y) adds a per-row x offset. rows limits which source rows move."""
    for y in range(BH):
        if rows and not rows(y): continue
        for x in range(BW):
            if not src[0][y, x]: continue
            ox = dx + (shear(y) if shear else 0); ty, tx = y + dy, x + ox
            if 0 <= ty < BH and 0 <= tx < BW: dst[0][ty, tx] = src[0][y, x]; dst[1][ty, tx] = src[1][y, x]

def split(A, cond):
    o = new(); m = np.zeros(A[0].shape, bool)
    for y in range(BH):
        for x in range(BW):
            if A[0][y, x] and cond(y, x): m[y, x] = True
    o[0][m] = A[0][m]; o[1][m] = A[1][m]; return o

def front_frame(parts, f):
    """Facing the camera (or away): the stepping leg's shin and boot rise 3 px; the arms swing a pixel each way."""
    out = new(); legs = parts['legs']
    lift = {0: None, 1: 'L', 2: 'R'}[f]
    for side in ('L', 'R'):
        leg = split(legs, (lambda y, x: x < 32) if side == 'L' else (lambda y, x: x >= 32))
        if lift == side:
            paste(out, leg, rows=lambda y: y < 56); paste(out, leg, dy=-3, rows=lambda y: y >= 56)
        else: paste(out, leg)
    if 'skirt' in parts:                                                        # a skirt doesn't split: its hem sways a pixel toward the stepping leg
        sw = {0: 0, 1: -1, 2: 1}[f]; paste(out, parts['skirt'], shear=lambda y: sw if y >= 70 else 0)
    if 'coat' in parts: paste(out, parts['coat'])
    paste(out, parts['torso'])
    for i, arm in enumerate(parts['arms']):
        s = 0 if not lift else (1 if (lift == 'L') == (i == 1) else -1)              # the arm opposite the stepping leg comes forward (lower)
        paste(out, arm, rows=lambda y: y <= 25)
        if s > 0: paste(out, arm, rows=lambda y: y == 25, dy=1)
        paste(out, arm, dy=s, rows=lambda y: y > 25)
    return out

def side_frame(parts, f):
    """Facing left: the legs scissor about the hip, the back foot rises onto its toe, the near arm swings against the near leg."""
    out = new(); s = {0: 0, 1: -6, 2: 6}[f]                                           # near leg forward (-) or back (+)
    hip, foot = 40, 84
    def leg(src, amt):
        sh = lambda y: 0 if y < hip else int(round(amt * min(1, (y - hip) / (foot - hip))))
        up = 2 if amt > 0 else 0                                                      # the leg behind lifts its heel
        paste(out, src, shear=sh, rows=lambda y: y <= foot)
        paste(out, src, dx=amt, dy=-up, rows=lambda y: y > foot)
    if 'skirt' in parts:                                                        # under a skirt only the boots step; the hem swings back against the step
        for src, amt in ((parts['far'], -s), (parts['near'], s)): paste(out, src, dx=amt // 2, dy=-(2 if amt > 0 else 0), rows=lambda y: y > foot)
        sw = -s / 3; paste(out, parts['skirt'], shear=lambda y: 0 if y < 56 else int(round(sw * (y - 56) / 30)))
    else:
        leg(parts['far'], -s); leg(parts['near'], s)
    if 'coat' in parts: paste(out, parts['coat'], shear=lambda y: 0 if y < 50 else int(round(-s / 4 * (y - 50) / 30)))
    paste(out, parts['torso'])
    a = -s * 2 // 3
    paste(out, parts['arm'], shear=lambda y: 0 if y < 4 else int(round(a * (y - 4) / 43)))
    return out

def widen(A, cols):
    """The sturdy build: repeat whole columns of the finished frame. Repeating a column inside a flat band widens the form
    without stretching small details. Returns the wider frame."""
    m, s = A
    for x in sorted(cols, reverse=True): m = np.insert(m, x, m[:, x], axis=1); s = np.insert(s, x, s[:, x], axis=1)
    return m, s
def sturdy_cols(view, fem):
    """Where to repeat columns: four in the torso and legs, one in each arm (front/back); three through the body's depth (side)."""
    if view == 'side': return [25, 30, 35]
    w = 6 if fem else 8; xi = (lerp(16, 18, min(1, 6 / 20)) if fem else lerp(13, 15, min(1, 6 / 26))) - 2; arm = xi - w // 2
    return [arm, 24, 27, 36, 39, 63 - arm]
def frames(view, fem, build='gaunt'):
    if view == 'side':
        P = side_parts(fem); F = [side_frame(P, f) for f in range(3)]
    else:
        P = front_parts(fem, view == 'back'); F = [front_frame(P, f) for f in range(3)]
    if build == 'sturdy': F = [widen(A, sturdy_cols(view, fem)) for A in F]
    return F
def offset(view, fem, build):
    """How many columns the frame's centre line moved right (the game shifts the frame back by this much)."""
    return 0 if build != 'sturdy' or view == 'side' else sum(1 for x in sturdy_cols(view, fem) if x < 32)

if __name__ == '__main__':
    from PIL import Image
    S = 4; out = Image.new('RGBA', (72 * 9 * S, 100 * 4 * S), (90, 86, 72, 255))
    for r, (fem, build) in enumerate(((False, 'gaunt'), (False, 'sturdy'), (True, 'gaunt'), (True, 'sturdy'))):
        for i, v in enumerate(('front', 'side', 'back')):
            for f, A in enumerate(frames(v, fem, build)):
                im = B.render(A); im = im.resize((im.width * S, 100 * S), Image.NEAREST)
                out.alpha_composite(im, ((i * 3 + f) * 72 * S + (4 - offset(v, fem, build)) * S, r * 100 * S))
    out.save(sys.argv[1])
