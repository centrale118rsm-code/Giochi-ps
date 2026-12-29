# La seconda ambulanza vera (30, P8106): retro dalla foto, fianchi e muso della gemella F31 con numero e targa della 30.
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.interpolate import RBFInterpolator
from scipy.ndimage import map_coordinates as mc
D = '/home/user/giochi-ps/derby/'; foto = Image.open(sys.argv[1]).convert('RGB').crop((330, 680, 1180, 1740)); A = np.asarray(foto).astype(float)
O = np.asarray(Image.open(D + 'amb/rear.webp').convert('RGBA')).astype(float); H, W = O.shape[:2]; K = H / 700
C = [(62,708,110,55),(483,708,747,42),(271,747,416,106),(70,755,125,118),(473,752,728,112),(48,857,95,276),(495,857,755,274),(55,1040,92,545),(490,1040,753,553),(42,1106,76,647),(502,1106,771,656),(42,1161,75,728),(502,1161,770,741),(10,1100,34,635),(534,1100,815,645),(12,1215,34,805),(532,1215,814,822),(47,1290,82,920),(498,1295,765,943),(15,1338,45,995),(530,1338,808,1020),(271,1106,413,651),(271,1017,412,517),(33,940,62,399),(508,940,787,399)]
d = np.array([(a*K, (b-700)*K) for a, b, _, _ in C]); s = np.array([(c, e) for *_, c, e in C], float); f = RBFInterpolator(d, s, kernel='thin_plate_spline', smoothing=2000, degree=1); v, u = np.mgrid[0:H, 0:W]; q = f(np.c_[u.ravel(), v.ravel()])
R = np.dstack([mc(A[..., c], [q[:, 1].reshape(H, W), q[:, 0].reshape(H, W)], order=1, mode='nearest') for c in range(3)])
k = np.median(O[1150:1200, 560:900, :3].reshape(-1, 3), 0) / np.median(R[1150:1200, 560:900].reshape(-1, 3), 0); print('giallo', k.round(2)); w = np.array([1.04, 1.02, 1.0])
x0, x1 = 22 * K * .55, W - 22 * K * .55; m = np.clip(np.minimum((u - x0) / 14, (x1 - u) / 14), 0, 1) * np.clip((v - 95) / 10, 0, 1) * np.clip((1150 / 1 - v) / 14 + 6, 0, 1); T = np.dstack([O[..., :3] * (1 - m[..., None]) + (R * w).clip(0, 255) * m[..., None], O[..., 3]]); Image.fromarray(T.clip(0, 255).astype('uint8')).resize((820, round(820 * H / W)), Image.LANCZOS).save(D + 'rally/a30-dietro.webp', quality=86)
targa = foto.transform((420, 150), Image.QUAD, (175, 846, 174, 897, 333, 902, 335, 850), Image.BICUBIC); targa.save('/tmp/targa.png')
F = ImageFont.truetype(sys.argv[2], 60) if len(sys.argv) > 2 else ImageFont.load_default(60)
def numero(im, cx, cy, r):   # il tondo «31» diventa «30»
    b = np.asarray(im)[int(cy - r - 7), int(cx)]; c = Image.new('RGBA', (160, 160), tuple(int(x) for x in b[:3]) + (255,)); g = ImageDraw.Draw(c); g.ellipse((8, 8, 152, 152), outline=(52, 78, 150), width=8); g.text((80, 80), '30', font=ImageFont.truetype(F.path, 92) if hasattr(F, 'path') else F, fill=(52, 78, 150), anchor='mm'); n = int(r * 2); c = c.resize((n, n), Image.LANCZOS); k = Image.new('L', (160, 160), 0); ImageDraw.Draw(k).ellipse((2, 2, 158, 158), fill=255); im.paste(c, (int(cx - r), int(cy - r)), k.resize((n, n)))
for n, o, (cx, cy), r in (('left', 'sx', (186*2.048, 249*2.048), 20), ('right', 'dx', (813*2.048, 233*2.048), 20)):
    i = Image.open(D + f'amb/{n}.webp').convert('RGBA'); i.crop((int(cx-60), int(cy-60), int(cx+60), int(cy+60))).resize((360, 360)).save(f'/tmp/n_{o}a.png'); numero(i, cx, cy, r); i.crop((int(cx-60), int(cy-60), int(cx+60), int(cy+60))).resize((360, 360)).save(f'/tmp/n_{o}.png'); i.resize((1536, round(1536 * i.height / 2048)), Image.LANCZOS).save(D + f'rally/a30-{o}.webp', quality=86)
i = Image.open(D + 'amb/front.webp').convert('RGBA'); K = i.height / 700; b = [round(z * K) for z in (266, 554, 384, 589)]; i.paste(targa.resize((b[2] - b[0], b[3] - b[1]), Image.LANCZOS), b[:2]); i.resize((820, round(820 * i.height / 1024)), Image.LANCZOS).save(D + 'rally/a30-davanti.webp', quality=86)
V = Image.new('RGB', (1700, 1100), '#888')
for n, p in (('rally/a30-dietro', (0, 0)), ('rally/a30-davanti', (850, 0))): z = Image.open(D + n + '.webp').convert('RGBA'); V.paste(z, p, z)
for j, n in enumerate(('n_sxa', 'n_sx', 'n_dxa', 'n_dx')): V.paste(Image.open(f'/tmp/{n}.png').convert('RGB').resize((200, 200)), (850 + j * 205, 890))
V.save('/tmp/a30.png')
