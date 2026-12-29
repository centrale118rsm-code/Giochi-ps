# Rende ripetibile senza giunte una foto di terreno: python3 tessera.py foto.png uscita.webp lato riferimento.webp(toni) forza
import sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G
f, out, n, rif, k = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4], float(sys.argv[5])
a = np.asarray(Image.open(f).convert('RGB').resize((n + n // 4, n + n // 4), Image.LANCZOS)).astype(float); m = n // 4; a = a - np.dstack([G(a[..., c], n / 7) for c in range(3)]) + a.mean((0, 1))
t = np.linspace(0, 1, m); t = t * t * (3 - 2 * t)
b = a[:, :n].copy(); b[:, :m] = a[:, n:] * (1 - t)[None, :, None] + a[:, :m] * t[None, :, None]; c = b[:n].copy(); c[:m] = b[n:] * (1 - t)[:, None, None] + b[:m] * t[:, None, None]
r = np.asarray(Image.open(rif).convert('RGB')).astype(float); mu = c.mean((0, 1)); c = (c - mu) * k + mu * .35 + r.mean((0, 1)) * .65; print('toni', mu.round(), r.mean((0, 1)).round()); Image.fromarray(c.clip(0, 255).astype('uint8')).save(out, quality=84)
