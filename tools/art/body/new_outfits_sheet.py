"""Review sheet for the Dec 19 outfits: python3 new_outfits_sheet.py out.png"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from outfit_sheet import person, Image, ImageDraw, ImageFont
LOOKS = [('Duster', 0, 'Veteran', 'Short', (216,168,128), (90,62,38), ((168,156,128),(70,62,54),(120,96,70),(52,40,30)), 'duster', 'pants'),
 ('Greatcoat', 0, 'Brawler', 'Buzz', (160,110,72), (40,34,30), ((150,138,112),(66,60,52),(74,78,64),(40,32,26)), 'greatcoat', 'pants'),
 ('Cloak', 1, 'Drifter', 'Long', (240,200,160), (58,42,28), ((176,168,146),(70,62,54),(46,42,44),(42,34,28)), 'cloak', 'pants'),
 ('Poncho', 0, 'Farmhand', 'Messy', (190,140,100), (90,62,38), ((160,140,110),(70,62,54),(140,92,56),(52,40,30)), 'poncho', 'pants'),
 ('Cardigan + skirt', 1, 'Matron', 'Ponytail', (216,168,128), (154,154,146), ((196,188,168),(66,62,70),(110,72,60),(42,34,28)), 'cardigan', 'skirt'),
 ('Sweater', 0, 'Greenhorn', 'Thick', (240,200,160), (122,46,26), ((168,156,128),(78,64,50),(96,100,84),(52,40,30)), 'sweater', 'pants'),
 ('Undershirt', 0, 'Bulldog', 'Thinning', (216,168,128), (58,42,28), ((206,198,180),(70,62,54),(0,0,0),(52,40,30)), 'tank', 'pants'),
 ('Scrap coat', 0, 'Scarecrow', 'Messy', (190,140,100), (40,34,30), ((150,138,112),(66,60,52),(92,80,62),(40,32,26)), 'scrap', 'ragged'),
 ('Breeches', 1, 'Nurse', 'Braid', (216,168,128), (58,42,28), ((176,168,146),(110,96,70),(0,0,0),(52,40,30)), 'shirt', 'breeches'),
 ('Knickers', 0, 'Gambler', 'Short', (216,168,128), (40,34,30), ((180,172,150),(84,80,70),(90,50,46),(42,34,28)), 'vest', 'knickers'),
 ('Ragged trousers', 0, 'Preacher', 'Thinning', (190,140,100), (154,154,146), ((150,138,112),(78,64,50),(0,0,0),(40,32,26)), 'suspenders', 'ragged')]
S = 3; tw, th = 74 * S, 144 * S; BG = (90, 86, 72); fT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
cols = 2; cw = 3 * tw + 40; rows = (len(LOOKS) + 1) // 2
sh = Image.new('RGB', (cols * cw + 20, rows * (th + 44) + 20), BG); d = ImageDraw.Draw(sh)
def put(im, x, y): t = im.crop((9, 0, 83, 144)).resize((tw, th), Image.NEAREST); sh.paste(t, (x, y), t)
for i, (lab, fem, face, st, skin, hair, cl, top, bot) in enumerate(LOOKS):
    x0, y0 = 20 + (i % 2) * cw, 40 + (i // 2) * (th + 44); d.text((x0 + 6, y0 - 30), lab, font=fT, fill=(240, 232, 214))
    for k, v in enumerate(('front', 'side', 'back')): put(person(v, fem, face, st, skin, hair, cl, top, bot), x0 + k * tw, y0)
sh.save(sys.argv[1]); print(sh.size)
