# Lato destro dell'automedica dalla foto vera: raddrizzato sui punti del fianco; il muso (fuori dalla foto) resta quello del lato sinistro specchiato.
import sys, numpy as np
from PIL import Image
from scipy.interpolate import RBFInterpolator
from scipy.ndimage import map_coordinates as mc, gaussian_filter as G
foto, out = sys.argv[1], '/home/user/giochi-ps/derby/rally/am-dx.webp'
A = np.asarray(Image.open(foto).convert('RGB')).astype(float); M = np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(float); H, W = M.shape[:2]
C = [((806,1255),(336,480)),((2325,1018),(1196,473)),((860,750),(332,273)),((1617,740),(641,275)),((2215,728),(1008,274)),((2210,803),(1010,323)),((862,857),(334,317)),((1613,828),(645,323)),((2145,1020),(1000,458)),((1552,1095),(655,458)),((895,600),(347,208)),((980,240),(403,58)),((1520,262),(622,45)),((1580,610),(638,214)),((460,255),(238,83)),((335,675),(177,238)),((60,905),(122,311)),((2238,648),(1033,235)),((2252,742),(1035,291)),((340,490),(196,178)),((375,165),(225,48))]
s = np.array([c[0] for c in C], float); d = np.array([c[1] for c in C], float)
f = RBFInterpolator(d, s, kernel='thin_plate_spline', smoothing=300, degree=1); v, u = np.mgrid[0:H, 0:W]; q = f(np.c_[u.ravel(), v.ravel()]); print('scarto px', np.abs(f(d) - s).max(1).round())
R = np.dstack([mc(A[..., c], [q[:, 1].reshape(H, W), q[:, 0].reshape(H, W)], order=1, mode='nearest') for c in range(3)])
# colore: stessi toni del lato sinistro, fascia per fascia, seguendo la luce lungo il fianco (colonne senza scritte)
yy = np.arange(H); xx = np.arange(W); gg = []
for a, b, cc in ((222, 262, (290, 350, 460, 600, 760, 850, 960, 990)), (282, 316, (290, 345, 420, 850, 920, 980)), (330, 445, (470, 560, 640, 700, 950, 985))):
    k = np.array([np.median(M[a:b, x-9:x+9].reshape(-1, 3), 0) / np.maximum(np.median(R[a:b, x-9:x+9].reshape(-1, 3), 0), 12) for x in cc]).clip(.6, 2.2); gg.append(np.stack([np.interp(xx, cc, k[:, c]) for c in range(3)], 1))
w = np.stack([np.interp(yy, [268, 276], [1, 0]), np.interp(yy, [268, 276, 315, 323], [0, 1, 1, 0]), np.interp(yy, [315, 323], [0, 1])], 1); KK = np.einsum('yk,kxc->yxc', w, np.array(gg)); 
scr = (R[..., 2] > R[..., 0] * .62) & (yy[:, None] > 268) & (yy[:, None] < 323); scr = np.clip(G(scr.astype(float), 1.1) * 1.3, 0, 1)[..., None]; KK = KK * (1 - scr) + np.array([1.25, 1.35, 1.35]) * scr   # le scritte blu tengono il loro colore
R = (R * KK).clip(0, 255); gr = R @ np.array([.3, .59, .11]); fred = np.maximum(np.interp(yy, [208, 222], [.9, 0])[:, None], (yy[:, None] > 330) * (R[..., 2] > R[..., 1] * .75) * (u < 700) * .9)[..., None]   # vetri e gomma senza la dominante azzurra del garage
R = R * (1 - fred) + gr[..., None] * np.array([1.0, .99, .97]) * fred
lim = np.interp(yy, [0, 60, 175, 200, 582], [830, 870, 1000, 1005, 1005])[:, None]; t = np.clip((u - lim) / 7, 0, 1)[..., None]; O = R * (1 - t) + M * t
y0 = np.interp(np.arange(W), [420, 640, 1000, 1045], [462, 462, 460, 460]).astype(int)
for x in range(440, 1045): O[y0[x]:, x] = np.array([24, 25, 28]) + np.random.default_rng(x).normal(0, 2, 3)
I = Image.fromarray(O.clip(0, 255).astype('uint8')); I.save(out, quality=88); V = Image.new('RGB', (W, H * 2)); V.paste(I, (0, 0)); V.paste(Image.open(sys.argv[2]).convert('RGB'), (0, H)); V.save('/tmp/dx.png')
