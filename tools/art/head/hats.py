"""Hats for the new heads, drawn in the same 38x46 cell (head space: skull centre x 15.5 front/back, ~16 side; crown top y 0).
Letters: g h j k = hat cloth dark .. lit (coloured from the look's headC), y = band / strap (dark leather), o = lens glass, x = lens shine / metal.
Each hat returns (layer, cut): cut = the head-space row above which hair is hidden under the hat (None: hair stays, e.g. face wraps).
Usage: python3 hats.py sheet.png   (review sheet on two faces, front / side / back)"""
import sys, os, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import head2 as h, head3 as h3
from head2 import blank, put, get, dome, q, span, SIDE, W, H, OX, OY

SH = 'ghjk'   # dark .. lit
def lit(y, x, cx, cy, rx, ry, bias=0.0): return SH[min(3, max(0, int((dome(y, x, cx, cy, rx, ry) + 1 + bias) * 2)))]
def ell(cy, cx, ry, rx):
    for y in range(int(cy - ry) - 1, int(cy + ry) + 2):
        for x in range(int(cx - rx) - 1, int(cx + rx) + 2):
            if ((y - cy) / ry) ** 2 + ((x - cx) / rx) ** 2 <= 1: yield y, x
def crown(g, view, top, band, hw_top, hw_band, cx, dent=False, flat=False):
    """The body of a hat from row top to row band, widening from hw_top to hw_band; lit like a dome."""
    for y in range(top, band + 1):
        t = (y - top) / max(1, band - top); hw = hw_top + (hw_band - hw_top) * (t ** .6 if not flat else min(1, t * 3))
        for x in range(int(round(cx - hw)), int(round(cx + hw)) + 1):
            ch = lit(y, x, cx, band - 2, hw_band + 2, band - top + 6)
            if dent and y <= top + 2 and abs(x - cx) <= 1.5: ch = 'g'          # the pinch in a fedora's crown
            put(g, y, x, ch)
def brim(g, cy, cx, rx, ry, front_drop=0, curl=False):
    """A brim seen from above at an angle: an ellipse; its near edge (lower) is lit, the far edge in shadow."""
    for y, x in ell(cy, cx, ry, rx):
        t = (y - (cy - ry)) / (2 * ry)
        ch = 'h' if t < .35 else 'j' if t < .8 else 'k'
        put(g, y, x, ch)
    if front_drop:
        for x in range(int(cx - rx * .55), int(cx + rx * .55) + 1):
            for k in range(1, front_drop + 1): put(g, int(cy + ry) + k - 1, x, 'j' if k < front_drop else 'h')
    if curl:
        for y, x in ell(cy, cx, ry, rx):
            if ((y - cy) / ry) ** 2 + ((x - cx) / rx) ** 2 > .62: put(g, y, x, 'k' if y > cy else 'g')
def band(g, y0, y1, x0, x1):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if get(g, y, x) in SH: put(g, y, x, 'y')
def side_crown(g, top, bot, x0, x1, cx):
    for y in range(top, bot + 1):
        t = (y - top) / max(1, bot - top); sh = int(round((1 - t ** .5) * 3))
        for x in range(x0 + sh, x1 - sh + 1): put(g, y, x, lit(y, x, cx, bot - 2, (x1 - x0) / 2 + 2, bot - top + 6))

def hat(kind, view, P):
    g = blank(); cx = 16 if view == 'side' else 15.5; cut = 9
    sx0, sx1 = (5, 27)                                                         # the side view skull spans about this
    if kind == 'fedora':
        if view == 'side':
            side_crown(g, -4, 7, 7, 25, cx); brim(g, 7.5, cx - 1, 13.5, 1.8); band(g, 5, 6, 7, 25)
            for x in range(-1, 8): put(g, 9, x, 'j')                            # the front of the brim snaps down
        else:
            crown(g, view, -4, 7, 9, 13, cx, dent=True); brim(g, 8, cx, 16, 2.6, front_drop=1 if view == 'front' else 0); band(g, 5, 6, 0, 31)
        cut = 8
    elif kind == 'widebrim':
        if view == 'side':
            side_crown(g, -1, 7, 8, 24, cx); brim(g, 8.5, cx, 18.5, 2.6); band(g, 6, 7, 8, 24)
            for x in list(range(-3, 2)) + list(range(30, 35)): put(g, 10, x, 'h')   # the brim droops at both ends
        else:
            crown(g, view, -1, 7, 11, 13, cx, flat=True); brim(g, 9, cx, 18.5, 4.6, front_drop=2 if view == 'front' else 0); band(g, 6, 7, 1, 30)
        cut = 8
    elif kind == 'bowler':
        if view == 'side':
            for y, x in ell(1.5, cx, 7, 10): put(g, y, x, lit(y, x, cx, 1, 10, 8))
            brim(g, 8, cx, 13, 1.6, curl=True); band(g, 6, 7, 6, 26)
        else:
            for y, x in ell(1.5, cx, 7, 12): put(g, y, x, lit(y, x, cx, 1, 12, 8))
            brim(g, 8, cx, 15.5, 2.2, curl=True); band(g, 6, 7, 3, 28)
        cut = 8
    elif kind == 'flatcap':
        if view == 'side':
            for y in range(-1, 9):
                for x in range(6, 27 - max(0, (2 - y)) * 2): put(g, y, x, lit(y, x, cx + 2, 4, 12, 8))
            for x in range(-1, 7):                                              # the peak sticks out over the brow
                put(g, 7, x, 'j'); put(g, 8, x, 'h')
        else:
            for y in range(-1, 9):
                hw = 13 + min(1, (y + 1) / 3) * 1.5 - (0 if y > 1 else 1)
                for x in range(int(cx - hw), int(cx + hw) + 1): put(g, y, x, lit(y, x, cx, 3, 15, 9))
            if view == 'front':
                for y in (9, 10):
                    for x in range(int(cx - 8 + (y - 9)), int(cx + 8 - (y - 9)) + 1): put(g, y, x, 'j' if y == 9 else 'h')
            for x in range(int(cx - 13), int(cx + 14)): put(g, 8, x, 'g') if view == 'back' else None
        cut = 8
    elif kind == 'beanie':
        if view == 'side':
            for y, x in ell(3, cx + 1, 8, 12):
                if y <= 9: put(g, y, x, lit(y, x, cx, 2, 12, 9))
            for y in range(6, 10):
                for x in range(5, 28):
                    if get(g, y, x) in SH: put(g, y, x, 'h' if x % 2 else 'j')
        else:
            for y, x in ell(3, cx, 8, 15):
                if y <= 9: put(g, y, x, lit(y, x, cx, 2, 15, 9))
            for y in range(6, 10):                                              # ribbed cuff
                for x in range(-1, 33):
                    if get(g, y, x) in SH: put(g, y, x, 'h' if x % 2 else 'j')
        cut = 9
    elif kind == 'hood':
        base = {'front': h3.front, 'side': h3.side, 'back': h3.back}[view](P)
        skin = lambda y, x: get(base, y, x) not in '.'
        for y in range(-4, 34):
            for x in range(-3, 35):
                yy, xx = y + OY, x + OX
                if not (0 <= yy < H and 0 <= xx < W): continue
                near = any(skin(y + dy, x + dx) for dy in (-3, 0, 3) for dx in (-3, 0, 3))
                if not near or y > 31: continue
                if view == 'front' and 8 <= y <= 30 and abs(x - cx) < (11 if y < 22 else 11 - (y - 22) * .9): continue   # the face opening
                if view == 'side' and 8 <= y <= 30 and x < 14 - max(0, y - 24): continue
                put(g, y, x, lit(y, x, cx, 10, 17, 22, -.15))
        if view == 'front':
            for y in range(8, 31):
                w = 11 if y < 22 else 11 - (y - 22) * .9
                for x in (int(cx - w) - 1, int(cx + w) + 1):
                    if get(g, y, x) in SH: put(g, y, x, 'g')                    # the shadow inside the hood's edge
        cut = 30
    elif kind == 'bandana':                                                    # a kerchief over the hair, knotted at the back
        if view == 'side':
            for y in range(-1, 10):
                for x in range(6 + max(0, 2 - y), 27 - max(0, 2 - y) * 2):
                    if y < 9 or x > 14: put(g, y, x, lit(y, x, cx, 3, 12, 9))
            for y, x in ell(10, 26, 2, 2): put(g, y, x, 'j')
            for y in range(11, 17): put(g, y, 26 + (y - 11) // 3, 'h'); put(g, y, 27 + (y - 11) // 3, 'g')
        else:
            for y in range(-1, 10):
                hw = 13.5 - max(0, 2 - y) * 1.5
                for x in range(int(cx - hw), int(cx + hw) + 1): put(g, y, x, lit(y, x, cx, 3, 15, 9))
            for k in range(0, 31, 4):                                           # a faint printed pattern
                for y in range(1, 9, 3): put(g, y, k + (y % 2) * 2, 'k') if get(g, y, k + (y % 2) * 2) in SH else None
            if view == 'back':
                for y, x in ell(11, cx, 2, 3): put(g, y, x, 'j')
                for y in range(12, 19): put(g, y, int(cx) - 2 - (y - 12) // 3, 'h'); put(g, y, int(cx) + 2 + (y - 12) // 3, 'h')
        cut = 9
    elif kind == 'goggles':                                                    # driving goggles pushed up on the brow
        if view == 'side':
            for x in range(4, 29): put(g, 8, x, 'y'); put(g, 9, x, 'y')
            for y, x in ell(8.5, 6, 3, 3): put(g, y, x, 'x' if (y, x) == (7, 5) else 'o')
            for y, x in ell(8.5, 6, 3.6, 3.6):
                if get(g, y, x) == '.': put(g, y, x, 'g')
        else:
            for x in range(-2, 34): put(g, 8, x, 'y'); put(g, 9, x, 'y')
            if view == 'front':
                for ex in (cx - 6, cx + 6):
                    for y, x in ell(8.5, ex, 3.6, 4):
                        put(g, y, x, 'g')
                    for y, x in ell(8.5, ex, 2.6, 3): put(g, y, x, 'o')
                    put(g, 7, int(ex) - 1, 'x')
                put(g, 8, int(cx), 'g'); put(g, 9, int(cx), 'g')
            else:
                for x in range(int(cx) - 2, int(cx) + 3): put(g, 8, x, 'x') if x == int(cx) else None
        cut = None
    elif kind == 'facewrap':                                                   # a rag over the nose and mouth
        if view == 'front':
            for y in range(19, 31):
                hw = 13 if y < 26 else 13 - (y - 25) * 1.6
                for x in range(int(cx - hw), int(cx + hw) + 1): put(g, y, x, lit(y, x, cx, 22, 14, 10))
            for y in range(20, 30, 3):
                for x in range(int(cx - 9), int(cx + 10), 1): put(g, y, x, 'h') if get(g, y, x) in SH and (x + y) % 3 == 0 else None
        elif view == 'side':
            for y in range(19, 30):
                for x in range(-1, 17 - max(0, y - 25)): put(g, y, x, lit(y, x, 8, 22, 10, 10)) if x > 1 - (1 if y < 26 else 0) else None
            for y in range(20, 23):
                for x in range(16, 26): put(g, y, x, 'h')
        else:
            for x in range(1, 31): put(g, 21, x, 'h'); put(g, 22, x, 'g')
            for y, x in ell(22, cx, 2, 2.5): put(g, y, x, 'j')
            for y in range(23, 29): put(g, y, int(cx) - 1 + (y % 2), 'h')
        cut = None
    return g, cut

KINDS = ['fedora', 'widebrim', 'bowler', 'flatcap', 'beanie', 'hood', 'bandana', 'goggles', 'facewrap']
HATPAL = {'g': (40, 32, 26), 'h': (66, 52, 40), 'j': (92, 74, 56), 'k': (120, 98, 74), 'y': (30, 22, 18), 'o': (70, 86, 92), 'x': (196, 206, 200)}
def wear_hat(g, kind, view, P):
    """Hide hair above the cut, then lay the hat on top."""
    layer, cut = hat(kind, view, P); out = g.copy()
    if cut is not None:
        for y in range(H):
            for x in range(W):
                if y - OY < cut and out[y, x] in 'abceuvw~': out[y, x] = '.'
    for y in range(H):
        for x in range(W):
            if layer[y, x] != '.': out[y, x] = layer[y, x]
    return out

if __name__ == '__main__':
    from PIL import Image, ImageDraw, ImageFont
    S = 4; TW, TH = W * S, H * S; BG = (90, 86, 72); fT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 16)
    who = [('Veteran', 'Short', (216, 168, 128), (90, 62, 38), (52, 44, 36)), ('Widow', 'Long', (240, 200, 160), (122, 46, 26), (92, 60, 44))]
    sheet = Image.new('RGB', (20 + 6 * TW + 40, 20 + len(KINDS) * (TH + 26)), BG); d = ImageDraw.Draw(sheet)
    for i, kind in enumerate(KINDS):
        y0 = 10 + i * (TH + 26); d.text((10, y0), kind, font=fT, fill=(240, 232, 214))
        for j, (name, st, skin, hair, hc) in enumerate(who):
            P = h3.HEADS[name]; p = h3.pal(skin, hair, stubble=j == 0)
            p.update({k: tuple(int(c * f) for c in hc) for k, f in (('g', .55), ('h', .8), ('j', 1.05), ('k', 1.3))}); p.update({'y': (30, 22, 18), 'o': (70, 86, 92), 'x': (196, 206, 200)})
            for k, v in enumerate(('front', 'side', 'back')):
                im = h3.to_img(h.outline(wear_hat(h3.make(name, st, v), kind, v, P)), p).resize((TW, TH), Image.NEAREST)
                sheet.paste(im, (20 + (j * 3 + k) * TW + j * 30, y0 + 20), im)
    sheet.save(sys.argv[1]); print(sheet.size)
