"""Review sheet for outfits: python3 outfit_sheet.py out.png"""
import os, sys, numpy as np
_d = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, _d); sys.path.insert(0, os.path.join(_d, '..', 'head'))
import body2 as B, body3 as B3, outfits as O, head3 as Hd
from PIL import Image, ImageDraw, ImageFont
def ink(im):
    a = np.asarray(im).copy(); al = a[..., 3] > 0; p = np.pad(al, 1); ring = ~al & (p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]); a[ring] = (18, 13, 10, 255); return Image.fromarray(a, 'RGBA')
def person(view, fem, face, style, skin, hair, cols, top, bottom, f=0, build='gaunt'):
    c = Image.new('RGBA', (92, 144)); A = O.frames(view, fem, build, top, bottom)[f]
    body = B.render(A, top=cols[0], bottom=cols[1], skin=skin, outer=cols[2], boot=cols[3]); c.alpha_composite(body, (14 - B3.offset(view, fem, build), 44))
    bm = np.asarray(c)[..., 3] > 0
    g = Hd.make(face, style, view); hi = np.asarray(Hd.to_img(g, Hd.pal(skin, hair, stubble=not fem))).copy()
    hx, hy = (24 if view == 'side' else 27), 7
    for y in range(Hd.H):
        for x in range(Hd.W):
            if hi[y, x, 3] and y - Hd.OY >= 32 and g[y, x] in '12345t' and bm[hy + y, hx + x]: hi[y, x, 3] = 0
    c.alpha_composite(Image.fromarray(hi, 'RGBA'), (hx, hy)); return ink(c)
LOOKS = [  # label, fem, face, hair style, skin, hair, (shirt, bottom, outer, boots), top, bottom
    ('Waistcoat + trousers', 0, 'Veteran', 'Short', (216, 168, 128), (90, 62, 38), ((168, 156, 128), (70, 62, 54), (112, 70, 48), (52, 40, 30)), 'vest', 'pants'),
    ('Work jacket + trousers', 0, 'Brawler', 'Buzz', (160, 110, 72), (40, 34, 30), ((150, 138, 112), (78, 64, 50), (70, 92, 116), (40, 32, 26)), 'jacket', 'pants'),
    ('Overalls', 0, 'Farmhand', 'Messy', (240, 200, 160), (184, 154, 94), ((160, 120, 100), (78, 64, 50), (84, 104, 132), (58, 42, 28)), 'overalls', 'pants'),
    ('Shirt + long skirt', 1, 'Widow', 'Long', (240, 200, 160), (122, 46, 26), ((176, 168, 146), (80, 70, 60), (0, 0, 0), (52, 40, 30)), 'shirt', 'skirt'),
    ('Dress', 1, 'Nurse', 'Top Knot', (216, 168, 128), (58, 42, 28), ((210, 204, 188), (0, 0, 0), (92, 110, 88), (42, 34, 28)), 'dress', 'pants'),
    ('Work jacket + long skirt', 1, 'Drifter', 'Braid', (122, 78, 50), (30, 26, 22), ((168, 156, 128), (66, 62, 70), (120, 96, 64), (40, 32, 26)), 'jacket', 'skirt'),
    ('Waistcoat + trousers', 1, 'Matron', 'Ponytail', (190, 140, 100), (154, 154, 146), ((180, 172, 150), (60, 66, 80), (90, 50, 46), (52, 40, 30)), 'vest', 'pants'),
]
if __name__ == '__main__':
    S = 3; tw, th = 74 * S, 144 * S; BG = (90, 86, 72); fT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
    cols = 2; cw = 3 * tw + 40; rows = (len(LOOKS) + 1) // 2 + 1
    sh = Image.new('RGB', (cols * cw + 20, rows * (th + 44) + 20), BG); d = ImageDraw.Draw(sh)
    def put(im, x, y): t = im.crop((9, 0, 83, 144)).resize((tw, th), Image.NEAREST); sh.paste(t, (x, y), t)
    for i, (lab, fem, face, st, skin, hair, cl, top, bot) in enumerate(LOOKS):
        x0, y0 = 20 + (i % 2) * cw, 40 + (i // 2) * (th + 44)
        d.text((x0 + 6, y0 - 30), lab, font=fT, fill=(240, 232, 214))
        for k, v in enumerate(('front', 'side', 'back')): put(person(v, fem, face, st, skin, hair, cl, top, bot), x0 + k * tw, y0)
    i = len(LOOKS); x0, y0 = 20 + (i % 2) * cw, 40 + (i // 2) * (th + 44); L = LOOKS[3]
    d.text((x0 + 6, y0 - 30), 'Long skirt walking (front 1, 2; side 1, 2)', font=fT, fill=(240, 232, 214))
    for k, (v, f) in enumerate((('front', 1), ('front', 2), ('side', 1), ('side', 2))):
        im = person(v, L[1], L[2], L[3], L[4], L[5], L[6], L[7], L[8], f); t = im.crop((9, 0, 83, 144)).resize((tw * 3 // 4, th * 3 // 4), Image.NEAREST); sh.paste(t, (x0 + k * tw * 3 // 4, y0), t)
    sh.save(sys.argv[1]); print(sh.size)
