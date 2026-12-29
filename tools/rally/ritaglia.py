# Dai fogli su fondo pieno (fatti con Higgsfield) agli atlanti del gioco: python3 ritaglia.py foglio.png colonne righe lato_x lato_y colore(m|g) uscita.webp
import sys, numpy as np
from PIL import Image
from scipy.ndimage import label, distance_transform_edt as E, binary_dilation as D
f, nc, nr, tw, th, col, out = sys.argv[1], *map(int, sys.argv[2:6]), sys.argv[6], sys.argv[7]
a = np.asarray(Image.open(f).convert('RGB')).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]
if col == 'm': k = np.minimum(r, b) - g; al = 1 - np.clip((k - 45) / 120, 0, 1); sp = np.maximum(0, b - .62 * g)[..., None] * [1, 0, 1]   # le foglie vere hanno poco blu: quello in più è fondo che traspare
else: k = g - np.maximum(r, b); al = 1 - np.clip((k - 30) / 110, 0, 1); sp = np.maximum(0, k)[..., None] * [0, 1, 0]
c = np.clip(a - sp, 0, 255); m = al > .5; H, W = m.shape
if nr == 1:   # persone: ognuna è una macchia a sé, da sinistra a destra
    L, n = label(D(m, iterations=3)); S = sorted([(np.where(L == i)[1].mean(), i) for i in range(1, n + 1) if (L == i).sum() > m.sum() / nc * .25]); print('macchie', len(S)); B = [(L == i) & m for _, i in S][:nc]; SC = min(min(tw * .98 / np.ptp(np.where(x)[1]) for x in B), min(th * .985 / np.ptp(np.where(x)[0]) for x in B)); 
else: B = []; SC = None; [B.append(m & (np.arange(W)[None] >= W * i // nc) & (np.arange(W)[None] < W * (i + 1) // nc) & (np.arange(H)[:, None] >= H * j // nr) & (np.arange(H)[:, None] < H * (j + 1) // nr)) for j in range(nr) for i in range(nc)]
O = np.zeros((th * nr, tw * nc, 4), np.uint8)
for i, x in enumerate(B):
    y, X = np.where(x); y0, y1, x0, x1 = y.min(), y.max() + 1, X.min(), X.max() + 1; z = np.where(x, al, 0)[y0:y1, x0:x1]; cc = c[y0:y1, x0:x1]; ii = E(z < .85, return_distances=False, return_indices=True); cc = np.where((z < .85)[..., None], cc[ii[0], ii[1]], cc)
    s = SC or min(tw * .98 / (x1 - x0), th * .985 / (y1 - y0)); w, h = max(1, round((x1 - x0) * s)), max(1, round((y1 - y0) * s)); q = Image.merge('RGBA', [*Image.fromarray(cc.astype('uint8')).resize((w, h), Image.LANCZOS).split(), Image.fromarray((z * 255).astype('uint8')).resize((w, h), Image.LANCZOS)]); t = Image.new('RGBA', (tw, th)); t.paste(q, ((tw - w) // 2, th - h)); q = np.asarray(t); A = q[..., 3]; ii = E(A < 90, return_distances=False, return_indices=True); q = np.dstack([q[..., :3][ii[0], ii[1]], A]); O[(i // nc) * th:(i // nc + 1) * th, (i % nc) * tw:(i % nc + 1) * tw] = q
Image.fromarray(O).save(out, quality=84, exact=True); g = Image.new('RGBA', (O.shape[1], O.shape[0]), '#8a9'); g.alpha_composite(Image.fromarray(O)); g.convert('RGB').save('/tmp/hf/v.png'); print(out, O.shape)
