"""Three-quarter views, built from the finished front / back and side parts of any outfit, so every outfit and its wear come along.
'front3' faces down and to the left (the mirror gives down-right); 'back3' faces up and to the left (mirror: up-right).
How: the front (or back) is foreshortened by dropping whole columns from its far half, the side view lends its arm for the near arm
(with its real shoulder and elbow, so the walk swings it the same way), the far arm tucks behind the body, the feet point along the walk.
walk(view, ...) -> 8 frames and idle(view, ...) -> 4 frames, each (grid, bob), like walk.py."""
import os, sys, math, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import body2 as B, body3 as B3, outfits as O, walk as WK
from body2 import new, M, BW, BH
from walk import sub, over, turn, gait

def drop(A, cols, shift=0):
    """Remove columns (foreshortening), then move the result right by shift, keeping the 64-wide grid."""
    m = np.delete(A[0], cols, axis=1); s = np.delete(A[1], cols, axis=1)
    o = new(); w = m.shape[1]
    for x in range(w):
        X = x + shift
        if 0 <= X < BW: o[0][:, X] = m[:, x]; o[1][:, X] = s[:, x]
    return o
def mirror(A):
    o = new(); o[0][:] = A[0][:, ::-1]; o[1][:] = A[1][:, ::-1]; return o
def darker(A, by=1):
    o = new(); o[0][:] = A[0]; o[1][:] = np.where(A[0] > 0, np.maximum(0, A[1].astype(int) - by), 0); return o

def parts(view, fem, top, bottom):
    back = view == 'back3'
    F = WK.parts('back' if back else 'front', fem, top, bottom)
    S = WK.parts('side', fem, top, bottom)
    if back: F = {k: (mirror(v) if isinstance(v, tuple) else [mirror(a) for a in v] if k == 'arms' else v) for k, v in F.items()}
    # after the mirror, the back view is drawn like the front: far half on the left, near side on the right; the final frame is mirrored back
    far_cols = [15, 17, 19, 24, 26, 28, 30]
    P = {'torso': drop(F['torso'], far_cols, 4), 'fem': fem, 'back': back}
    # the near flank: a strip of the side view's torso, in shade
    st = S['torso']; flank = new()
    for y in range(BH):
        e = P['torso'][0][y].nonzero()[0]
        if not len(e) or y > 35: continue
        r = e[-1]
        for k in range(5):
            sx = 33 + k
            if st[0][y, sx] and r + 1 + k < BW: flank[0][y, r + 1 + k] = st[0][y, sx]; flank[1][y, r + 1 + k] = max(0, int(st[1][y, sx]) - 1)
    P['flank'] = flank
    legs = F['legs']
    P['farleg'] = drop(sub(legs, cond=lambda y, x: x < 32), [18, 22, 26], 5)
    P['nearleg'] = drop(sub(legs, cond=lambda y, x: x >= 32), [], -1)
    if 'skirt' in F: P['skirt'] = drop(F['skirt'], far_cols, 4)
    for k in ('farleg', 'nearleg'):                                          # toes turn along the walk
        g = P[k]
        for y in range(89, 95):
            xs = g[0][y].nonzero()[0]
            if len(xs):
                for d in (1, 2): g[0][y, xs[0] - d] = g[0][y, xs[0]]; g[1][y, xs[0] - d] = g[1][y, xs[0]]
    P['fararm'] = darker(drop(F['arms'][1 if back else 0], [6, 8], 9))                 # (mirrored back view: the far arm is the other one)                          # mostly behind the body
    tr = P['torso'][0][12].nonzero()[0]
    a0, w = S['a0'], S['w']; dx = int(tr[-1] + 3 - (a0 + w / 2))             # the near arm hangs at the flank
    P['nearup'] = drop(sub(S['arm'], rows=lambda y: y < 25), [], dx); P['nearlo'] = drop(sub(S['arm'], rows=lambda y: y >= 25), [], dx)
    P['shx'] = a0 + w / 2 + dx
    return P

def frame(P, i, n=WK.N, moving=True):
    out = new(); back = P['back']
    if moving:
        _, _, swF = gait(i + n // 2, n); _, _, swN = gait(i, n); fN = math.cos(2 * math.pi * i / n); fF = -fN
        tn, _, _ = gait(i, n)
    else: swF = swN = fN = fF = tn = 0
    sway = int(round(math.sin(2 * math.pi * i / n))) if moving else 0
    over(out, P['fararm'], dy=int(round(fN * 2)), dx=sway)
    for k, f, sw in (('farleg', fF, swF), ('nearleg', fN, swN)):
        leg = P[k]; lift = int(round(4 * sw ** 1.2)); d = int(round(f * 1.5)); dx = -int(round(f * 1.5))
        if 'skirt' in P: lift, dx = lift // 2, dx // 2
        over(out, sub(leg, rows=lambda y: y < 58), dx=sway)
        over(out, sub(leg, rows=lambda y: y >= 58), dy=d - lift, dx=dx + sway)
    if 'skirt' in P: over(out, P['skirt'], dx=sway - int(round(fN)))
    over(out, P['torso'], dx=sway); over(out, P['flank'], dx=sway)
    aa = -0.6 * tn; bend = 8 + 0.7 * max(0.0, aa); sx = P['shx']
    e = math.radians(aa); ex = sx - 21 * math.sin(e); ey = 3 + 21 * math.cos(e)
    over(out, turn(P['nearup'], 3, sx, aa), dx=sway); over(out, turn(P['nearlo'], 24, sx, aa + bend, round(ey - 24), round(ex - sx)), dx=sway)
    bob = -1 if moving and max(swF, swN) > .7 else 0
    final = new(); over(final, out, dy=bob)
    return (mirror(final) if back else final), bob

def walk(view, fem, build='gaunt', top='suspenders', bottom='pants', n=WK.N):
    P = parts(view, fem, top, bottom); F = [frame(P, i, n) for i in range(n)]
    if build == 'sturdy': F = [(B3.widen(A, B3.sturdy_cols('front', fem)), b) for A, b in F]
    return F
def idle(view, fem, build='gaunt', top='suspenders', bottom='pants'):
    P = parts(view, fem, top, bottom); A, _ = frame(P, 0, moving=False); F = []
    for k in (0, 1, 1, 0):
        G = new(); over(G, A)
        if k: over(G, sub(A, rows=lambda y: y <= 30), dy=-1)
        F.append((G, -k))
    if build == 'sturdy': F = [(B3.widen(G, B3.sturdy_cols('front', fem)), b) for G, b in F]
    return F
