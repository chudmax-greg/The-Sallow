import sys, numpy as np
import os; _d = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, _d); sys.path.insert(0, os.path.join(_d, '..', 'head'))
import body2 as B, head3 as Hd
from PIL import Image, ImageDraw, ImageFont
def ink(im):
    a = np.asarray(im).copy(); al = a[..., 3] > 0; p = np.pad(al, 1); ring = ~al & (p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]); a[ring] = (18, 13, 10, 255); return Image.fromarray(a, 'RGBA')
def person(view, fem, name, style, skin, hair, top, bottom):
    c = Image.new('RGBA', (92, 144)); body = B.render(B.side(fem) if view == 'side' else B.front(fem, back=view == 'back'), top=top, bottom=bottom, skin=skin)
    c.alpha_composite(body, (14, 44)); bm = np.asarray(c)[..., 3] > 0
    g = Hd.make(name, style, view); hp = Hd.pal(skin, hair, stubble=not fem); hi = np.asarray(Hd.to_img(g, hp)).copy()
    hx, hy = (24 if view == 'side' else 27), 7
    for y in range(Hd.H):
        for x in range(Hd.W):
            if hi[y, x, 3] and y - Hd.OY >= 32 and g[y, x] in '12345t' and bm[hy + y, hx + x]: hi[y, x, 3] = 0     # the collar sits in front of the neck
    c.alpha_composite(Image.fromarray(hi, 'RGBA'), (hx, hy)); return ink(c)
S = 3; BG = (90, 86, 72); f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
cur = [Image.open(f'/home/claude/sallow_game/shots/cur_{i}.png').convert('RGBA') for i in range(3)]
man = [person(v, False, 'Veteran', 'Short', (216, 168, 128), (154, 154, 146), (150, 138, 112), (78, 64, 50)) for v in ('front', 'side', 'back')]
wom = [person(v, True, 'Widow', 'Braid', (240, 200, 160), (122, 46, 26), (112, 118, 114), (70, 62, 54)) for v in ('front', 'side', 'back')]
tw = 74 * S; sh = Image.new('RGB', (9 * tw + 80, 144 * S + 60), BG); d = ImageDraw.Draw(sh)
for gi, (lab, grp) in enumerate((('CURRENT GAME BODY', cur), ('NEW BODY: man', man), ('NEW BODY: woman', wom))):
    x0 = 10 + gi * (3 * tw + 30); d.text((x0 + 10, 10), lab, font=f, fill=(240, 232, 214))
    for k, im in enumerate(grp):
        t = im.crop((9, 0, 83, 144)).resize((tw, 144 * S), Image.NEAREST); sh.paste(t, (x0 + k * tw, 44), t)
sh.save(sys.argv[1]); print(sh.size)
