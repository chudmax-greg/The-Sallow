"""Face extras drawn at the full head size, per face, as layers over head3's faces: facial hair and marks.
Each function takes the face grid g (already drawn) and the face's parameters, and returns a new grid holding only the extra's pixels ('.' elsewhere).
Extras sit on skin only (beards may also hang below the chin). Palette letters added here:
  S scar (pale), s scar edge / stitch line, N burn (raw), n burn edge, f freckle, Q bruise (deep), q bruise (fading), d grime, z milky eye.
Beards and mustaches use the hair letters a b c e."""
import os, sys, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import head3 as h3
from head2 import blank, get, put, span, SIDE, H, W, OX, OY

SKIN = set('12345t')
def _new(): return blank()
def _skin(g, y, x): return get(g, y, x) in SKIN
def _put_on_skin(o, g, y, x, ch):
    if _skin(g, y, x): put(o, y, x, ch)
def _pts(o, g, pts, ch):
    for y, x in pts: _put_on_skin(o, g, y, x, ch)

# ------------------------------------------------------------------ facial hair
def beard(g, P, view):
    o = _new()
    if view == 'front':
        F = h3.JAW[P['jaw']]
        for y in range(19, 32):
            x0, x1 = span(F[y])
            for x in range(x0, x1 + 1):
                c = get(g, y, x)
                if c in 'MmlK' or c not in SKIN and c != 't': continue
                if y <= 25 and 11 <= x <= 20: continue                      # cheeks above the mouth stay bare except the sideburns
                if y <= 23 and x0 + 1 < x < x1 - 1: continue
                u = (x - x0) / max(1, x1 - x0)
                put(o, y, x, 'c' if u < .28 else 'b' if u < .74 else 'a')
        x0, x1 = span(F[25])
        for x in range(x0 + 4, x1 - 3): put(o, 25, x, 'b' if x < 16 else 'a')  # mustache across the lip
        for y in (26, 27):
            for x in range(x0 + 1, x0 + 4): put(o, y, x, 'b')
            for x in range(x1 - 3, x1): put(o, y, x, 'a')
        c0, c1 = span(F[31])
        for x in range(c0 + 1, c1): put(o, 32, x, 'a' if x > 15 else 'b')      # the chin hangs a little below the jaw line
        for x in range(c0 + 2, c1 - 1):
            if x % 2: put(o, 33, x, 'a')
    elif view == 'side':
        for y in range(18, 33):
            jx = 11 + (31 - y)
            for x in range(0, 16):
                c = get(g, y, x)
                if c in 'MmlLWIPB': continue
                if y <= 23 and not (12 <= x <= 15): continue                 # sideburn in front of the ear
                if 23 < y <= 25 and x < 7: continue                          # the lip line stays readable
                if x > jx + 1 and y >= 24: continue
                if c == '.' and (y < 30 or x < 4): continue
                put(o, y, x, 'b' if x < 9 else 'a')
        for x in range(1, 7): put(o, 25, x, 'b')
        for x in range(3, 12):
            if x % 2: put(o, 33, x, 'a')
    return o

def mustache(g, P, view):
    o = _new()
    if view == 'front':
        for x in range(12, 20): put(o, 25, x, 'b' if x < 16 else 'a')
        for x in (11, 20): put(o, 25, x, 'a')
        for x in (10, 11): put(o, 26, x, 'a')
        for x in (20, 21): put(o, 26, x, 'a')
    elif view == 'side':
        for x in range(1, 7): put(o, 25, x, 'b')
        put(o, 26, 6, 'a'); put(o, 26, 7, 'a')
    return o

# ------------------------------------------------------------------ marks
def scar(g, P, view):
    o = _new()
    line = [(21, 21), (22, 22), (23, 22), (24, 23), (25, 24)] if view == 'front' else [(21, 9), (22, 10), (23, 10), (24, 11), (25, 12)] if view == 'side' else []
    for y, x in line: _put_on_skin(o, g, y, x, 'S'); _put_on_skin(o, g, y, x + 1, 's')
    return o

def eyescar(g, P, view):
    o = _new()
    if view == 'back': return o
    cx, eyes = (9, (17, 20, 6, 12)) if view == 'front' else (5, (17, 20, 3, 7))
    for y in list(range(12, 17)) + list(range(20, 25)):
        c = get(g, y, cx)
        if c in SKIN or c == 'B': put(o, y, cx, 'S'); _put_on_skin(o, g, y, cx + 1, 's')
    y0, y1, x0, x1 = eyes
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if get(g, y, x) in 'IP': put(o, y, x, 'z')                       # the eye under the scar has gone milky
    return o

def burn(g, P, view):
    o = _new()
    if view == 'back': return o
    if view == 'front':
        F = h3.JAW[P['jaw']]; cells = []
        for y in range(21, 31):
            x0 = span(F[y])[0]; w = {21: 3, 22: 5, 23: 6, 24: 6, 25: 7, 26: 6, 27: 6, 28: 5, 29: 4, 30: 3}[y]
            cells += [(y, x) for x in range(x0, x0 + w)]
    else:
        cells = [(y, x) for y in range(21, 30) for x in range(7, 14) if (y - 25) ** 2 / 16 + (x - 10) ** 2 / 9 <= 1.1]
    S = set(cells)
    for y, x in cells:
        edge = any(n not in S for n in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)))
        _put_on_skin(o, g, y, x, 'n' if edge or (x * 3 + y * 5) % 7 == 0 else 'N')
    return o

def freckles(g, P, view):
    o = _new()
    pts = [(21, 9), (21, 12), (22, 7), (22, 10), (21, 19), (21, 22), (22, 21), (22, 24), (20, 15), (23, 11), (23, 20)] if view == 'front' else \
          [(21, 4), (22, 6), (21, 8), (23, 9), (22, 11), (20, 2)] if view == 'side' else []
    _pts(o, g, pts, 'f'); return o

def bruise(g, P, view):
    o = _new()
    if view == 'back': return o
    cy, cx, rx, ry = (19.5, 22.5, 5.5, 3.6) if view == 'front' else (19, 5.5, 4, 3.4)
    for y in range(int(cy - ry) - 1, int(cy + ry) + 2):
        for x in range(int(cx - rx) - 1, int(cx + rx) + 2):
            d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2
            if d <= 1: _put_on_skin(o, g, y, x, 'Q' if d < .55 else 'q')
    return o

def stitches(g, P, view):
    o = _new()
    if view == 'back': return o
    pts = [(23, 6), (24, 7), (25, 7), (26, 8), (27, 9), (28, 9)] if view == 'front' else [(25, 8), (26, 9), (27, 9), (28, 10), (29, 11)]   # down the cheek, below the hairline
    for i, (y, x) in enumerate(pts):
        _put_on_skin(o, g, y, x, 's')
        if i % 2 == 0: _put_on_skin(o, g, y - 1, x, 'K'); _put_on_skin(o, g, y + 1, x, 'K')
    return o

def dirt(g, P, view):
    o = _new()
    if view == 'front':
        F = h3.JAW[P['jaw']]; x1 = span(F[24])[1]
        blots = [(21, 5), (22, 5), (22, 6), (23, 6),                            # cheekbone
                 (23, x1 - 4), (23, x1 - 3), (24, x1 - 5), (24, x1 - 4), (24, x1 - 3), (25, x1 - 4),   # cheek
                 (29, 12), (29, 13), (30, 13), (30, 14),                         # chin
                 (34, 13), (35, 13), (35, 14), (36, 14)]                        # neck
    elif view == 'side':
        blots = [(21, 10), (22, 10), (22, 11), (24, 9), (24, 10), (25, 9), (25, 10), (25, 11), (29, 6), (30, 6), (30, 7), (35, 16), (36, 16), (36, 17)]
    else:
        blots = [(33, 14), (34, 14), (34, 15), (35, 15), (36, 16)]
    _pts(o, g, blots, 'd'); return o

EXTRAS = {'beard': beard, 'mustache': mustache, 'scar': scar, 'eyescar': eyescar, 'burn': burn, 'freckles': freckles, 'bruise': bruise, 'stitches': stitches, 'dirt': dirt}
FACIAL = ('beard', 'mustache')
