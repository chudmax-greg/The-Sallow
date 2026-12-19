"""1932 outfits for the full-size body, as layers that mix and match. A look is (top, bottom):
  tops:    'suspenders' (shirt and braces), 'shirt' (work shirt), 'vest' (waistcoat over a shirt), 'jacket' (work jacket over a shirt),
           'overalls' (bib overalls over a shirt; replaces the bottom), 'dress' (replaces the bottom)
  bottoms: 'pants' (high-waisted trousers), 'skirt' (long skirt)
Colours: 'top' material = the shirt, 'outer' = the top garment (waistcoat, jacket, overalls, dress), 'bottom' = trousers or skirt.
Layers change the body3 parts (legs, torso, arms / far, near, torso, arm) before the frames are built, so every outfit walks the same way.
Most layers recolour the shirt's own pixels and keep their shading, so folds and figure stay; new shapes (hems, sleeves, skirts) are drawn with part()."""
import os, sys, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import body2 as B, body3 as B3
from body2 import new, part, px, hline, vline, dim, M, BW, BH, lerp

def ext(A, y):
    xs = np.nonzero(A[0][y])[0]; return (int(xs[0]), int(xs[-1])) if len(xs) else None
def recolor(A, cond, frm, to, by=0):
    for y in range(BH):
        for x in range(BW):
            if A[0][y, x] in [M[f] for f in frm] and cond(y, x):
                was = A[0][y, x]; A[0][y, x] = M[to]; A[1][y, x] = max(0, (2 if was == M['patch'] else int(A[1][y, x])) - by)   # a shirt patch under a top layer is just cloth
def setpx(A, y, x, mat, s):
    if 0 <= y < BH and 0 <= x < BW and A[0][y, x]: A[0][y, x] = M[mat]; A[1][y, x] = s

# ------------------------------------------------------------------ bottoms
def skirt(P, view, fem, mat='bottom'):
    """A long, plain skirt to the ankle, gently A-line, with soft pleats; only the boots show below it."""
    for k in ('legs',) if view != 'side' else ('far', 'near'):
        g = P[k]; g[0][:85] = 0                                                   # keep only the boots under the hem
    sk = new()
    if view != 'side':
        rows = {y: (lerp(15 if fem else 16, 11, (y - 36) / 50), 63 - lerp(15 if fem else 16, 11, (y - 36) / 50)) for y in range(36, 87)}
        part(sk, rows, mat, (.18, .62, .88))
        for c in (22, 31, 41):                                                    # pleats fanning out toward the hem
            for y in range(46, 86): x = c + int(round((c - 31.5) * (y - 46) / 120)); setpx(sk, y, x, mat, 1)
        x0, x1 = rows[86]; hline(sk, 86, x0, x1, 0); hline(sk, 85, x0, x1, 1)
        for x in range(x0 + 3, x1, 7): sk[0][86, x] = 0                          # worn hem
    else:
        rows = {y: (lerp(21, 15, (y - 36) / 50), lerp(43 if not fem else 44, 48, (y - 36) / 50)) for y in range(36, 87)}
        part(sk, rows, mat, (.22, .64, .88))
        for y in range(48, 86): setpx(sk, y, 33 + (y - 48) // 12, mat, 1)
        x0, x1 = rows[86]; hline(sk, 86, x0, x1, 0); hline(sk, 85, x0, x1, 1)
    P['skirt'] = sk

# ------------------------------------------------------------------ tops
def vest(P, view, fem):
    """A waistcoat: V at the neck showing the shirt, five buttons, welt pockets, pointed front hem. Arms stay in shirt sleeves."""
    t = P['torso']
    if view == 'front':
        def inside(y, x):
            e = ext(t, y)
            if not e or y < 2 or y > 35: return False
            if y <= 12 and (x <= e[0] + 1 or x >= e[1] - 1): return False           # armholes: the shirt's shoulders show
            if y <= 13 and abs(x - 31.5) <= max(0, (13 - y) * .75) + .5: return False
            return True
        recolor(t, inside, ('top', 'bottom', 'patch'), 'outer')
        for y in range(2, 14):
            h = max(0, (13 - y) * .75) + .5; setpx(t, y, int(31.5 - h - .5), 'outer', 3); setpx(t, y, int(31.5 + h + 1), 'outer', 1)
        vline(t, 32, 13, 35, 0, 'outer')
        for y in (15, 19, 23, 27, 31): px(t, y, 33, 'metal', 2)
        hline(t, 24, 19, 24, 0, 'outer'); hline(t, 24, 39, 44, 0, 'outer')
        for y, (a, b) in {36: (22, 30), 37: (25, 30), 38: (28, 30)}.items():      # the points of the front
            for x in range(a, b + 1): px(t, y, x, 'outer', 1 if x < 29 else 0); px(t, y, 63 - x, 'outer', 1 if x < 29 else 0)
        hline(t, 35, 16, 47, 1, 'outer')
    elif view == 'back':
        def inside(y, x):
            e = ext(t, y); return bool(e) and 2 <= y <= 34 and not (y <= 12 and (x <= e[0] + 1 or x >= e[1] - 1))
        recolor(t, inside, ('top', 'bottom', 'patch'), 'outer', by=1)            # the darker lining-cloth back
        for x in range(27, 37): px(t, 27, x, 'leather', 2 if x < 34 else 0)       # buckle strap
        px(t, 27, 31, 'metal', 3); vline(t, 31, 4, 34, 1, 'outer')
    else:
        recolor(t, lambda y, x: 2 <= y <= 35, ('top', 'bottom', 'patch'), 'outer')
        for y in range(2, 36):
            e = ext(t, y)
            if e: setpx(t, y, e[0], 'outer', 3 if y < 12 else 2)
        for y in range(36, 38): px(t, y, 22 + (y - 36), 'outer', 1)
        for y in (15, 21, 27): px(t, y, ext(t, y)[0] + 1, 'metal', 2)

def jacket(P, view, fem):
    """A chore coat: buttoned, a small V at the neck, patch pockets, long sleeves to the wrist, hem over the hips."""
    t = P['torso']
    if view in ('front', 'back'):
        e32 = ext(t, 32); hem = {y: (e32[0] - (y - 32) // 6, e32[1] + (y - 32) // 6) for y in range(33, 45)}
        part(t, hem, 'outer', (.2, .62, .88))
        if view == 'front':
            recolor(t, lambda y, x: not (y <= 6 and abs(x - 31.5) <= max(0, 6 - y) + .5), ('top', 'patch'), 'outer')
            for y in range(0, 7):
                h = max(0, 6 - y) + .5; setpx(t, y, int(31.5 - h - .5), 'outer', 3); setpx(t, y, int(31.5 + h + 1), 'outer', 1)
            vline(t, 32, 7, 44, 0, 'outer')
            for y in (10, 17, 24, 31, 38): px(t, y, 30, 'metal', 2)
            for (y0, y1, x0, x1) in ((9, 13, 38, 44), (36, 42, 17, 25), (36, 42, 38, 46)):    # chest pocket and two hip pockets
                hline(t, y0, x0, x1, 3, 'outer'); hline(t, y1, x0, x1, 0, 'outer'); vline(t, x1, y0, y1, 0, 'outer'); vline(t, x0, y0, y1, 2, 'outer')
            if fem:
                for y in range(36, 43): t[0][y, 17:26] = np.where(t[0][y, 17:26] == M['outer'], M['outer'], t[0][y, 17:26])
        else:
            recolor(t, lambda y, x: True, ('top', 'patch'), 'outer')
            vline(t, 31, 9, 44, 1, 'outer'); hline(t, 8, ext(t, 8)[0] + 2, ext(t, 8)[1] - 2, 1, 'outer')
        hline(t, 44, hem[44][0], hem[44][1], 0, 'outer')
        for i, a in enumerate(P['arms']): sleeve_front(a, i, P['xi'], P['w'])
    else:
        e32 = ext(t, 32); hem = {y: (e32[0] - 1, e32[1] + (y - 32) // 5) for y in range(33, 45)}
        part(t, hem, 'outer', (.24, .66, .9))
        recolor(t, lambda y, x: True, ('top', 'patch'), 'outer')
        for y in range(0, 8): setpx(t, y, ext(t, y)[0], 'outer', 3)
        hline(t, 44, hem[44][0], hem[44][1], 0, 'outer')
        hline(t, 36, hem[36][0] + 2, hem[36][0] + 8, 3, 'outer'); hline(t, 42, hem[42][0] + 2, hem[42][0] + 8, 0, 'outer')
        sleeve_side(P['arm'], P['a0'], P['w'])

def sleeve_front(a, side, x_in, w):
    recolor(a, lambda y, x: True, ('top',), 'outer')
    rows = {y: (x_in - w + 1, x_in) for y in range(22, 41)}
    if side: rows = B.mir(rows)
    for y in range(22, 41):
        for x in range(BW):
            if a[0][y, x] == M['skin']: a[0][y, x] = 0
    part(a, rows, 'outer', (.26, .64, .86))
    for y in (12, 13, 30, 31): dim(a, y, 0, BW - 1, 1, 'outer')                    # folds at the elbow
    x0, x1 = rows[40]; hline(a, 39, x0, x1, 1); hline(a, 40, x0, x1, 0)          # cuff
def sleeve_side(a, a0, w):
    recolor(a, lambda y, x: True, ('top',), 'outer')
    bend = lambda y: 0 if y < 25 else 1 if y < 33 else 2
    for y in range(22, 41):
        for x in range(BW):
            if a[0][y, x] in (M['skin'], M['line']): a[0][y, x] = 0
    part(a, {y: (a0 - bend(y), a0 + w - 1 - bend(y)) for y in range(22, 41)}, 'outer', (.28, .66, .88))
    for y in (30, 31): dim(a, y, 0, BW - 1, 1, 'outer')
    r = (a0 - 2, a0 + w - 3); hline(a, 39, *r, 1); hline(a, 40, *r, 0)

def overalls(P, view, fem):
    """Bib overalls: the trousers become denim, a bib with a pocket, straps over the shoulders (crossed at the back)."""
    t = P['torso']
    for k in ('legs',) if view != 'side' else ('far', 'near'): recolor(P[k], lambda y, x: True, ('bottom',), 'outer')
    recolor(t, lambda y, x: y >= 33, ('bottom',), 'outer')
    if view == 'front':
        recolor(t, lambda y, x: y >= 10 and 22 <= x <= 41, ('top', 'patch'), 'outer')
        hline(t, 10, 22, 41, 3, 'outer'); vline(t, 22, 10, 32, 2, 'outer'); vline(t, 41, 10, 32, 0, 'outer')
        hline(t, 14, 27, 36, 3, 'outer'); hline(t, 20, 27, 36, 0, 'outer'); vline(t, 36, 14, 20, 0, 'outer'); vline(t, 27, 14, 20, 2, 'outer')
        for xs in (23, 39):
            for y in range(0, 10): px(t, y, xs, 'outer', 3 if y < 2 else 2); px(t, y, xs + 1, 'outer', 1)
            px(t, 9, xs, 'metal', 3); px(t, 9, xs + 1, 'metal', 1); px(t, 10, xs, 'metal', 2); px(t, 10, xs + 1, 'metal', 0)
        e = ext(t, 35); px(t, 35, e[0] + 1, 'metal', 2); px(t, 35, e[1] - 1, 'metal', 1)
    elif view == 'back':
        recolor(t, lambda y, x: y >= 24, ('top', 'patch'), 'outer')
        hline(t, 24, ext(t, 24)[0], ext(t, 24)[1], 3, 'outer')
        for y in range(0, 24):
            for x0 in (lerp(22, 36, y / 23), lerp(41, 27, y / 23)): px(t, y, x0, 'outer', 2); px(t, y, x0 + 1, 'outer', 1)
        for x in (30, 31, 32, 33): px(t, 12, x, 'metal', 2)
    else:
        recolor(t, lambda y, x: y >= 10 and x <= (ext(t, y)[0] + 6 if ext(t, y) else 0), ('top',), 'outer')
        for y in range(0, 11): e = ext(t, y); px(t, y, e[0] + 3, 'outer', 2); px(t, y, e[0] + 4, 'outer', 1)
        px(t, 10, ext(t, 10)[0] + 3, 'metal', 3)

def dress(P, view, fem):
    """A plain 1930s work dress: elbow sleeves, small white collar, buttons to the waist, a self belt, skirt to the ankle."""
    t = P['torso']
    recolor(t, lambda y, x: True, ('top', 'patch', 'bottom'), 'outer')
    if view == 'front':
        for y in range(0, 5):
            for x in range(25, 39):
                if t[0][y, x] and abs(x - 31.5) <= 6.5 - y * .5: t[0][y, x] = M['top']; t[1][y, x] = 3 if x < 32 else 2
        for y in range(6, 31, 5): px(t, y, 32, 'metal', 2)
    elif view == 'side':
        for y in range(0, 4): e = ext(t, y); px(t, y, e[0], 'top', 3); px(t, y, e[0] + 1, 'top', 2)
    for y in (33, 34, 35): dim(t, y, 0, BW - 1, 1, 'outer')                     # self belt
    for a in (P['arms'] if view != 'side' else [P['arm']]): recolor(a, lambda y, x: True, ('top',), 'outer')
    skirt(P, view, fem, 'outer')

# ------------------------------------------------------------------ wear: years of the end of the world on every garment
CLOTH = ('top', 'bottom', 'outer', 'patch', 'boot')
SOIL = {'top': 'topd', 'bottom': 'bottomd', 'outer': 'outerd', 'patch': 'patchd', 'boot': 'bootd'}
def soil(A, y, x):
    m = B.MATS[A[0][y, x]]
    if m in SOIL: A[0][y, x] = M[SOIL[m]]
def blob(A, cy, cx, ry, rx, rng):
    """Ground-in dirt: the cloth itself goes a shade browner and darker over a soft, uneven patch (not paint on top)."""
    for y in range(int(cy - ry) - 1, int(cy + ry) + 2):
        for x in range(int(cx - rx) - 1, int(cx + rx) + 2):
            if 0 <= y < BH and 0 <= x < BW and ((y - cy) / ry) ** 2 + ((x - cx) / rx) ** 2 <= .75 + .5 * rng.rand(): soil(A, y, x)
def band(A, y0, y1, rng, jag=4):
    """Dust and mud worked up from a hem, ragged on top in 2-pixel steps."""
    for x in range(0, BW, 2):
        top = y0 + int(rng.rand() * jag)
        for xx in (x, x + 1):
            for y in range(top, y1 + 1):
                if xx < BW: soil(A, y, xx)
def tear(A, y, x, h=3):
    """A rip: a dark slit with a lit lower lip."""
    for k in range(h):
        if A[0][y + k, x]: A[1][y + k, x] = 0
        if A[0][y + k, x + 1]: A[1][y + k, x + 1] = 3
def wear(P, view, fem, seed=7):
    rng = np.random.RandomState(seed); t = P['torso']
    legs = [P['skirt']] if 'skirt' in P else ([P['legs']] if view != 'side' else [P['far'], P['near']])
    boots = [P['legs']] if view != 'side' else [P['far'], P['near']]
    hem = 85 if 'skirt' in P else 83
    for g in legs: band(g, hem - 7, hem + 1, rng, 4)                           # road dust up from the hems
    for g in boots: band(g, 89, 94, rng, 3)                                     # dusty boots
    if 'skirt' not in P:
        for g in legs:
            if view == 'side': blob(g, 61, 26, 4, 4, rng)
            else: blob(g, 61, 23, 4.5, 4, rng); blob(g, 62, 41, 4, 3.5, rng); tear(g, 70, 20, 4)
    else:
        sk = P['skirt']; blob(sk, 58, 30 if view == 'side' else 25, 5, 5, rng); tear(sk, 70, 36 if view != 'side' else 26, 4)
    # torso: a worn collar, sweat under the arms and down the middle of the back, one broad smudge, a small rip
    for y in range(0, 3): dim(t, y, 0, BW - 1, 1, 'top')
    if view == 'front': blob(t, 28, 25, 4, 5, rng); tear(t, 21, 27, 3)
    elif view == 'back':
        for y in range(8, 24): soil(t, y, 31); soil(t, y, 32)
        blob(t, 14, 32, 6, 4, rng)
    else: blob(t, 24, 28, 4, 4, rng)
    for y in range(9, 17):
        for x in list(range(0, 20)) + list(range(44, BW)) if view != 'side' else range(34, BW):
            if t[0][y, x] == M['top']: soil(t, y, x)
    # arms: worn-in elbows and cuffs, grubby hands
    for a in (P['arms'] if view != 'side' else [P['arm']]):
        e = [x for x in range(BW) if a[0][20, x]]
        if e: blob(a, 20, (e[0] + e[-1]) / 2, 3, 4, rng)
        band(a, 37, 40, rng, 2)
        for y in range(40, 48):
            for x in range(BW):
                if a[0][y, x] == M['skin'] and (x + y * 3) % 5 == 0: a[1][y, x] = max(0, int(a[1][y, x]) - 1)
TOPS = {'suspenders': None, 'shirt': None, 'vest': vest, 'jacket': jacket, 'overalls': overalls, 'dress': dress}
def frames(view, fem, build='gaunt', top='suspenders', bottom='pants'):
    braces = top == 'suspenders'
    P = B3.side_parts(fem, braces) if view == 'side' else B3.front_parts(fem, view == 'back', braces)
    if top not in ('overalls', 'dress') and bottom == 'skirt': skirt(P, view, fem)
    if TOPS.get(top): TOPS[top](P, view, fem)
    wear(P, view, fem)
    F = [B3.side_frame(P, f) if view == 'side' else B3.front_frame(P, f) for f in range(3)]
    if build == 'sturdy': F = [B3.widen(A, B3.sturdy_cols(view, fem)) for A in F]
    return F
