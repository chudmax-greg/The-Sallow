"""Animated preview of the walk: python3 walk_preview.py out.gif"""
import os, sys, numpy as np
_d = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, _d); sys.path.insert(0, os.path.join(_d, '..', 'head'))
import body2 as B, body3 as B3, walk as WK, head3 as Hd, outfit_sheet as OS
from PIL import Image
def person(view, fem, face, style, skin, hair, cols, A, bob, build):
    c = Image.new('RGBA', (92, 150)); body = B.render(A, top=cols[0], bottom=cols[1], skin=skin, outer=cols[2], boot=cols[3])
    c.alpha_composite(body, (14 - B3.offset(view, fem, build), 50)); bm = np.asarray(c)[..., 3] > 0
    g = Hd.make(face, style, view); hi = np.asarray(Hd.to_img(g, Hd.pal(skin, hair, stubble=not fem))).copy()
    hx, hy = (24 if view == 'side' else 27), 13 + bob
    for y in range(Hd.H):
        for x in range(Hd.W):
            if hi[y, x, 3] and y - Hd.OY >= 32 and g[y, x] in '12345t' and bm[hy + y, hx + x]: hi[y, x, 3] = 0
    c.alpha_composite(Image.fromarray(hi, 'RGBA'), (hx, hy)); return OS.ink(c)
L = OS.LOOKS; rows = [(L[0], 'gaunt'), (L[1], 'sturdy'), (L[5], 'gaunt'), (L[4], 'gaunt')]
S = 3; n = WK.N
anims = []
for (lab, fem, face, st, skin, hair, cl, top, bot), build in rows:
    row = []
    for v in ('front', 'side', 'back'):
        row.append([person(v, fem, face, st, skin, hair, cl, A, b, build) for A, b in WK.walk(v, fem, build, top, bot)])
    anims.append(row)
frames = []
for i in range(n):
    sh = Image.new('RGBA', (3 * 92 * S * 2 // 2 * 2, len(rows) * 150 * S // 2 * 2 // 2 * 2), (90, 86, 72, 255))
    sh = Image.new('RGBA', (6 * 80 * S, 2 * 150 * S), (90, 86, 72, 255))
    for r, row in enumerate(anims):
        for k, seq in enumerate(row):
            im = seq[i].resize((92 * S, 150 * S), Image.NEAREST); sh.alpha_composite(im, ((((r % 2) * 3 + k) * 80 - 6) * S, (r // 2) * 150 * S))
    frames.append(sh.convert('RGB'))
frames[0].save(sys.argv[1], save_all=True, append_images=frames[1:], duration=110, loop=0)
s2 = Image.new('RGB', (frames[0].width, frames[0].height * 2 // 2)); print('ok', frames[0].size)
# a still strip of all 8 side frames for checking poses
strip = Image.new('RGBA', (n * 92 * S, 150 * S), (90, 86, 72, 255))
for i in range(n): strip.alpha_composite(anims[0][1][i].resize((92 * S, 150 * S), Image.NEAREST), (i * 92 * S, 0))
strip.save(sys.argv[1].replace('.gif', '_side.png'))
