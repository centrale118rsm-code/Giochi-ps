# Automedica: fiancate, muso, retro, cofano e parabrezza ridisegnati puliti (vernice uniforme, bordi netti, vetri scuri).
# Scritte, fari e mascherina vengono dalle foto già ritagliate (am-*.webp della cartella "foto"). Uso: python3 automedica_vernice.py CARTELLA_FOTO CARTELLA_USCITA
import sys
from PIL import Image, ImageDraw, ImageFilter, ImageChops
import numpy as np
SRC, OUT = sys.argv[1], sys.argv[2]
op = lambda n: Image.open(f'{SRC}/{n}.webp').convert('RGB')
BI, AR, GI, NE, VE = (232, 232, 228), (240, 84, 22), (203, 236, 34), (22, 23, 25), (17, 20, 23)
W, H, SS = 2048, 776, 2; w, h = W * SS, H * SS; PX = w / 4.64
sx = op('am-sx'); fx = sx.width / 900            # le misure sotto sono prese sulla foto larga 900
P = lambda x, y: (x / 900 * w, y / 900 * w)      # foto 900 -> tela
def poli(d, pts, c): d.polygon([P(*p) for p in pts], fill=c)
def morbida(pts, r):                              # maschera di un poligono con angoli tondi
    m = Image.new('L', (w, h), 0); ImageDraw.Draw(m).polygon([P(*p) for p in pts], fill=255); k = int(r / 900 * w)
    return m.filter(ImageFilter.GaussianBlur(k)).point(lambda v: 255 if v > 127 else 0)
def scritta(box, sfondo, soglia):         # ritaglia una scritta togliendo il colore di sfondo
    x0, y0, x1, y1 = [int(v * fx) for v in box]; a = np.asarray(sx.crop((x0, y0, x1, y1)).resize(((x1 - x0) * 3, (y1 - y0) * 3), Image.LANCZOS)).astype(float)
    if sfondo == 'arancio': d = np.clip((a[..., 2] - a[..., 0] * .30 - 10) / soglia, 0, 1); d = np.maximum(d, np.clip((120 - a[..., 0]) / 60, 0, 1))
    elif sfondo == 'giallo': d = np.clip((a[..., 2] - a[..., 1] * .42 - 18) / soglia, 0, 1); d = np.maximum(d, np.clip((a[..., 0] - a[..., 1] + 5) / 40, 0, 1)); d = np.maximum(d, np.clip((a[..., 2] - a[..., 0]) / 40, 0, 1))
    else: d = np.clip((a[..., 2] - a[..., 0] - 14) / soglia, 0, 1)
    c = np.clip((a - 128) * 1.12 + 132, 0, 255)
    return Image.fromarray(np.dstack([c, d * 255]).astype('uint8'), 'RGBA')
SMS = scritta((396, 164, 626, 190), 'arancio', 50); N118 = scritta((356, 191, 482, 252), 'giallo', 40); N27 = scritta((281, 124, 308, 152), 'bianco', 30)
def incolla(im, dec, box): x0, y0 = P(*box[:2]); x1, y1 = P(*box[2:]); q = dec.resize((int(x1 - x0), int(y1 - y0)), Image.LANCZOS); im.paste(q, (int(x0), int(y0)), q)
def fianco(destro):
    im = Image.new('RGB', (w, h), BI); d = ImageDraw.Draw(im)
    poli(d, [(-20, 178), (60, 174), (130, 169), (300, 163), (560, 158), (800, 152), (920, 148), (920, 400), (-20, 400)], AR)
    poli(d, [(-20, 193), (130, 192), (300, 191), (560, 189), (800, 187), (920, 186), (920, 400), (-20, 400)], GI)
    poli(d, [(-20, 258), (60, 258), (130, 270), (775, 270), (840, 246), (920, 240), (920, 400), (-20, 400)], NE)
    # vetri: cornice nera, poi vetro con dentro i sedili appena visibili
    AP = [[(352, 125), (405, 62), (436, 33), (531, 29), (523, 126)], [(540, 30), (657, 35), (694, 118), (543, 126)], [(666, 36), (742, 43), (766, 62), (787, 100), (779, 113), (704, 118)]]
    bordo = morbida([(345, 129), (402, 58), (434, 28), (540, 24), (660, 29), (745, 38), (771, 58), (793, 100), (783, 117), (700, 123), (524, 130)], 3); im.paste((8, 8, 9), mask=bordo)
    dentro = sx.resize((w, int(sx.height * w / sx.width)), Image.LANCZOS).crop((0, 0, w, h)).filter(ImageFilter.GaussianBlur(5)).convert('L').point(lambda v: int(12 + min(v, 190) * .20)); vet = Image.merge('RGB', [dentro.point(lambda v: int(v * .90)), dentro, dentro.point(lambda v: min(255, int(v * 1.08) + 1))])
    for a in AP: im.paste(vet, mask=morbida(a, 4))
    d = ImageDraw.Draw(im); L = lambda pts, c, s: d.line([P(*p) for p in pts], fill=c, width=int(s * SS), joint='curve')
    # giunti delle porte, del cofano e dei paraurti: una riga scura e una luce sottile accanto
    for pts in ([(345, 128), (318, 134), (311, 160), (311, 268)], [(524, 128), (519, 160), (518, 268)], [(697, 122), (707, 150), (704, 186), (684, 212), (652, 232), (640, 262)], [(262, 92), (190, 105), (110, 124), (78, 138)], [(128, 172), (146, 186), (152, 208)], [(806, 186), (784, 196), (768, 214)], [(311, 262), (640, 262)]):
        L([(x + 1.0, y + .6) for x, y in pts], (255, 255, 246) if pts[0][1] < 150 else (225, 250, 90), 1.2); L(pts, (38, 39, 40), 2.6)
    L([(318, 222), (420, 226), (520, 225), (660, 218)], (176, 208, 24), 3.4)                      # nervatura bassa delle porte
    d.rounded_rectangle([P(715, 142)[0], P(0, 139)[1], P(741, 142)[0], P(0, 163)[1]], 10 * SS, outline=(120, 120, 118), width=3)    # sportellino
    for x in (470, 651): d.ellipse([*P(x + 6, 148), *P(x + 36, 163)], fill=(196, 196, 192)); d.ellipse([*P(x + 9, 151), *P(x + 33, 162)], fill=(120, 120, 118))
    incolla(im, SMS, (396, 164, 626, 190)) if not destro else None
    if not destro: incolla(im, N118, (356, 191, 482, 252)); incolla(im, N27, (281, 124, 308, 152))
    # fari veri dalla foto
    gr = sx.resize((w, int(sx.height * w / sx.width)), Image.LANCZOS).crop((0, 0, w, h))
    for a, r in (([(52, 152), (66, 141), (112, 144), (117, 149), (98, 165), (70, 176), (56, 174)], 2), ([(797, 138), (831, 133), (834, 150), (829, 186), (806, 163)], 2)): im.paste(gr, mask=morbida(a, r).filter(ImageFilter.GaussianBlur(2)))
    if destro:
        im = im.transpose(Image.FLIP_LEFT_RIGHT); incolla(im, SMS, (258, 164, 488, 190)); incolla(im, N118, (424, 189, 550, 250)); incolla(im, N27, (592, 124, 619, 152))
    return im.resize((W, H), Image.LANCZOS)
fianco(False).save(OUT + '/am-sx.webp', quality=90, method=6); fianco(True).save(OUT + '/am-dx.webp', quality=90, method=6)
# muso: sopra la mascherina vernice pulita al posto del grigio
def solo(im, alto, fn):
    a = np.asarray(im).astype(float).copy(); fn(a); return Image.fromarray(np.clip(a, 0, 255).astype('uint8'))
dv = op('am-davanti'); hh = dv.height; K = 691 / 560
def f1(a):
    for y in range(0, int(244 * K)): a[y, :] = BI
    for x in range(a.shape[1]):                     # bordo alto di mascherina e fari: arco morbido
        u = (x / K - 272) / 235; yy = int((236 + 16 * (1 - u * u) if abs(u) < 1 else 236) * K)
        a[:yy, x] = BI; 
        for k in range(3): a[yy + k, x] = a[yy + k, x] * .3 + np.array([30, 30, 32]) * .7
f = solo(dv, 0, f1); f.save(OUT + '/am-davanti.webp', quality=92, method=6)
di = op('am-dietro'); k = di.width / 535; m = Image.new('L', di.size, 0); ImageDraw.Draw(m).polygon([(x * k, y * k) for x, y in ((110, 60), (398, 60), (408, 74), (442, 198), (54, 189), (96, 78))], fill=255); m = m.filter(ImageFilter.GaussianBlur(2))
di.paste(di.filter(ImageFilter.GaussianBlur(1)).convert('L').point(lambda v: int(12 + min(v, 170) * .22)).convert('RGB'), mask=m)          # lunotto scuro come gli altri vetri
di.filter(ImageFilter.UnsharpMask(2, 60, 2)).save(OUT + '/am-dietro.webp', quality=92, method=6)
# cofano: bianco, scritta e stella dalla foto
co = op('am-cofano'); a = np.asarray(co.resize((1536, 768), Image.LANCZOS)).astype(float); s = 1536 / 420
al = np.zeros(a.shape[:2]); ar = np.clip((a[..., 0] - a[..., 2] - 75) / 45, 0, 1); y0, y1, x0, x1 = [int(v * s) for v in (128, 192, 40, 350)]; al[y0:y1, x0:x1] = ar[y0:y1, x0:x1]
base = np.ones_like(a) * np.array(BI); col = a.copy(); m = ar > .4; col[m] = np.array(AR); o = Image.fromarray((base * (1 - al[..., None]) + col * al[..., None]).astype('uint8')); d = ImageDraw.Draw(o)
# stella della vita ridisegnata
cx, cy, R = 768, 118, 74
for k in range(3):
    t = k * np.pi / 3; ux, uy, vx, vy = np.sin(t) * R, np.cos(t) * R * .62, np.cos(t) * R * .30, -np.sin(t) * R * .30 * .62; d.polygon([(cx + a_ * ux + b_ * vx, cy + a_ * uy + b_ * vy) for a_, b_ in ((-1, -1), (-1, 1), (1, 1), (1, -1))], fill=(28, 74, 160))
d.line([(cx, cy - 30), (cx, cy + 30)], fill=(240, 240, 240), width=9)
o.resize((1024, 512), Image.LANCZOS).save(OUT + '/am-cofano.webp', quality=90, method=6)
# parabrezza: dalla foto davanti, scurito, con bordo nero e fascia con la scritta
g = dv.crop((int(80 * K), int(72 * K), int(470 * K), int(197 * K))).resize((1024, 400), Image.LANCZOS); q = np.asarray(g.filter(ImageFilter.GaussianBlur(1.2))).astype(float); lu = q.mean(-1, keepdims=True); o = (10 + np.minimum(lu, 200) * .21) * np.array([.92, 1, 1.06]); 
band = int(26); t = np.asarray(g).astype(float)[:band + 8]; o[:band + 8] = np.where((t.max(-1, keepdims=True) - t.min(-1, keepdims=True)) > 46, t * .9, o[:band + 8])
v = Image.fromarray(np.clip(o, 0, 255).astype('uint8')); d = ImageDraw.Draw(v); d.rectangle([0, 0, 1023, 399], outline=(12, 12, 13), width=12); d.rectangle([0, 372, 1023, 399], fill=(16, 16, 17)); v.resize((1024, 512), Image.LANCZOS).save(OUT + '/am-vetro.webp', quality=90, method=6)
