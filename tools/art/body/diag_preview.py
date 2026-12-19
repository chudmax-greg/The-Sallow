"""Animated preview of the three-quarter walks: python3 diag_preview.py out.gif
The head here is a STAND-IN (the front or back head, foreshortened the same way); the real three-quarter heads are the next step."""
import os, sys, numpy as np
_d = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, _d); sys.path.insert(0, os.path.join(_d, '..', 'head'))
import body2 as B, diag as DG, walk as WK, head3 as Hd, outfit_sheet as OS
from PIL import Image
def standin_head(face, style, view, skin, hair, fem):
    g = Hd.make(face, style, 'back' if view == 'back3' else 'front')
    if view == 'back3': g = g[:, ::-1]
    g = np.delete(g, [5, 7, 9, 12], axis=1)                                    # foreshorten the far side of the face
    if view == 'back3': g = g[:, ::-1]
    g = np.concatenate([g, np.full((g.shape[0], 4), '.')], axis=1) if view != 'back3' else np.concatenate([np.full((g.shape[0], 4), '.'), g], axis=1)
    im = Hd.to_img(g, Hd.pal(skin, hair, stubble=not fem)); return np.asarray(im).copy(), g
def person(view, fem, face, style, skin, hair, cols, A, bob):
    c = Image.new('RGBA', (92, 150)); body = B.render(A, top=cols[0], bottom=cols[1], skin=skin, outer=cols[2], boot=cols[3])
    c.alpha_composite(body, (14, 50)); bm = np.asarray(c)[..., 3] > 0
    hi, g = standin_head(face, style, view, skin, hair, fem)
    hx, hy = (29 if view == 'front3' else 29), 13 + bob
    for y in range(hi.shape[0]):
        for x in range(hi.shape[1]):
            if hi[y, x, 3] and y - Hd.OY >= 32 and g[y, x] in '12345t' and bm[hy + y, hx + x]: hi[y, x, 3] = 0
    c.alpha_composite(Image.fromarray(hi, 'RGBA'), (hx, hy)); return OS.ink(c)
L = OS.LOOKS; rows = [L[0], L[1], L[5], L[4]]
S = 3; n = WK.N; anims = []
for (lab, fem, face, st, skin, hair, cl, top, bot) in rows:
    anims.append([[person(v, fem, face, st, skin, hair, cl, A, b) for A, b in DG.walk(v, fem, 'gaunt', top, bot)] for v in ('front3', 'back3')])
frames = []
for i in range(n):
    sh = Image.new('RGBA', (8 * 70 * S, 150 * S), (90, 86, 72, 255))
    for r, row in enumerate(anims):
        for k, seq in enumerate(row):
            im = seq[i].resize((92 * S, 150 * S), Image.NEAREST); sh.alpha_composite(im, (((r * 2 + k) * 70 - 10) * S, 0))
    frames.append(sh.convert('RGB'))
frames[0].save(sys.argv[1], save_all=True, append_images=frames[1:], duration=110, loop=0)
frames[0].save(sys.argv[1].replace('.gif', '_f0.png')); frames[2].save(sys.argv[1].replace('.gif', '_f2.png')); print('ok')
