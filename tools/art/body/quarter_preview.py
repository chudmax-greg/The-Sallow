"""python3 quarter_preview.py out.gif : the three-quarter test figure walking, toward and away, plus standing stills."""
import os, sys, numpy as np
_d = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, _d); sys.path.insert(0, os.path.join(_d, '..', 'head'))
import body2 as B, quarter as QT, head3 as Hd, outfit_sheet as OS, walk as WK
from PIL import Image
SK, HC = (216, 168, 128), (90, 62, 38); COL = dict(top=(168, 156, 128), bottom=(70, 62, 54), boot=(52, 40, 30), skin=SK)
def person(view, A, bob, sway, mirror=False):
    c = Image.new('RGBA', (92, 150)); c.alpha_composite(B.render(A, **COL), (14, 50)); bm = np.asarray(c)[..., 3] > 0
    g = QT.head_front3() if view == 'front3' else QT.head_back3()
    hi = np.asarray(Hd.to_img(g, Hd.pal(SK, HC, stubble=True))).copy(); hx, hy = (27 if view == 'front3' else 25) + sway, 13 + bob   # walking away, the head leads up and to the left of the shoulders
    for y in range(Hd.H):
        for x in range(Hd.W):
            if hi[y, x, 3] and y - Hd.OY >= 31 and g[y, x] in '12345t' and bm[hy + y, hx + x]: hi[y, x, 3] = 0
    c.alpha_composite(Image.fromarray(hi, 'RGBA'), (hx, hy)); im = OS.ink(c)
    return im.transpose(Image.FLIP_LEFT_RIGHT) if mirror else im
S = 4; n = WK.N
Pf, Pb = QT.body_front3(), QT.body_back3()
seqs = [[person('front3', *QT.frame(Pf, i)) for i in range(n)], [person('front3', *QT.frame(Pf, i), mirror=True) for i in range(n)],
        [person('back3', *QT.frame(Pb, i)) for i in range(n)], [person('back3', *QT.frame(Pb, i), mirror=True) for i in range(n)]]
frames = []
for i in range(n):
    sh = Image.new('RGBA', (4 * 80 * S, 150 * S), (90, 86, 72, 255))
    for k, s in enumerate(seqs): sh.alpha_composite(s[i].resize((92 * S, 150 * S), Image.NEAREST), ((k * 80 - 6) * S, 0))
    frames.append(sh.convert('RGB'))
frames[0].save(sys.argv[1], save_all=True, append_images=frames[1:], duration=110, loop=0)
st = Image.new('RGBA', (2 * 92 * 6, 150 * 6), (90, 86, 72, 255))
st.alpha_composite(person('front3', *QT.frame(Pf, 0, moving=False)).resize((92 * 6, 150 * 6), Image.NEAREST), (0, 0))
st.alpha_composite(person('back3', *QT.frame(Pb, 0, moving=False)).resize((92 * 6, 150 * 6), Image.NEAREST), (92 * 6, 0))
st.save(sys.argv[1].replace('.gif', '_still.png')); print('ok')
