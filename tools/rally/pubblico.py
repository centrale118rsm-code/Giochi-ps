# Secondo foglio di spettatori (fondo fucsia sfumato) + il primo già ritagliato → gente.webp 8x3: python3 pubblico.py foglio.png primo.webp uscita.webp
import sys, numpy as np
from PIL import Image
from scipy.ndimage import label, distance_transform_edt as E, binary_dilation as D, gaussian_filter as G
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float); H, W = a.shape[:2]; P = Image.open(sys.argv[2]).convert('RGBA'); tw, th = P.width // 8, P.height
O = Image.new('RGBA', (tw * 8, th * 3)); O.paste(P, (0, 0)); n = 8
def pezzo(j, i):
    c = a[H * j // 2 + 4:H * (j + 1) // 2 - 4, W * i // 8 + 3:W * (i + 1) // 8 - 3]; h, w = c.shape[:2]
    m = np.concatenate([c[:, :10], c[:, -10:]], 1); bg = np.median(m, 1); bg = np.stack([G(bg[:, k], 6) for k in range(3)], 1)[:, None]
    k = (np.minimum(c[..., 0], c[..., 2]) - c[..., 1]) / np.maximum(1, np.minimum(bg[..., 0], bg[..., 2]) - bg[..., 1]); k = np.where(c[..., 0] < bg[..., 0] * .55, k * .5, k)
    al = 1 - np.clip((k - .16) / .60, 0, 1); s = al > .5; L, q = label(D(s, iterations=2)); z = np.bincount(L[s]); z[0] = 0; s2 = (L == z.argmax()); al = al * s2
    al = np.clip((al - .12) / .8, 0, 1); A = np.maximum(al, .05)[..., None]; c = np.clip((c - (1 - A) * bg) / A, 0, 255); sp = np.clip(np.minimum(c[..., 0], c[..., 2]) - c[..., 1] - 22, 0, 255) * (al < .97); c[..., 0] -= sp * .8; c[..., 2] -= sp
    return c, al
R = [(j, i) for j in range(2) for i in range(8) if (j, i) != (0, 7)]   # la bambina in rosa non si stacca dal fondo rosa
T = [pezzo(*r) for r in R]; alt = 830 * H / 1800 / 1.0
SC = [None] * len(T)
for q, (c, al) in enumerate(T):
    y, x = np.where(al > .5); y0, y1, x0, x1 = y.min(), y.max() + 1, x.min(), x.max() + 1; s = min(tw * .985 / (x1 - x0), th * .985 / (y1 - y0), th * .87 / 470 * 1.0); z = al[y0:y1, x0:x1]; cc = c[y0:y1, x0:x1]; ii = E(z < .85, return_distances=False, return_indices=True); cc = np.where((z < .85)[..., None], cc[ii[0], ii[1]], cc)
    w, h = round((x1 - x0) * s), round((y1 - y0) * s); im = Image.merge('RGBA', [*Image.fromarray(cc.astype('uint8')).resize((w, h), Image.LANCZOS).split(), Image.fromarray((z * 255).astype('uint8')).resize((w, h), Image.LANCZOS)]); O.paste(im, (n % 8 * tw + (tw - w) // 2, n // 8 * th + th - h)); n += 1
q = np.asarray(O); A = q[..., 3]; ii = E(A < 90, return_distances=False, return_indices=True); q = np.dstack([q[..., :3][ii[0], ii[1]], A]); Image.fromarray(q).save(sys.argv[3], quality=84, exact=True)
v = Image.new('RGBA', O.size, '#5a7a5a'); v.alpha_composite(O); v.convert('RGB').save('/tmp/hf/v2.png'); print(O.size, n)
