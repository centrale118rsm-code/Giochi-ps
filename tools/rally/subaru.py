# Automedica (Subaru Forester) ricostruita dalle sei viste di Mat: la forma nasce dalle sagome, la vernice dalle immagini.
# Uso: python3 subaru.py CARTELLA_VISTE CARTELLA_USCITA   (viste: sx dx front rear top .jpg, 2576x1449)
# Esce: am-scocca.bin (maglia), am-scocca.webp (vernice), am-ruota.webp (cerchio)
import sys, struct
import numpy as np, cv2
from PIL import Image
from skimage.measure import marching_cubes
import fast_simplification
SRC, OUT = sys.argv[1], sys.argv[2]
M = .00192; TERRA = 1227                                      # metri per pixel e riga del suolo nella vista sinistra
I = lambda x, t: np.interp(x, [a for a, _ in t], [b for _, b in t])
ZL = [(100, -2.235), (582, -1.31), (2003, 1.31), (2475, 2.216)]; inv = lambda t: sorted((b, a) for a, b in t)
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
z_ = lambda px: np.interp(px, [a for a, _ in ZL], [b for _, b in ZL]); y_ = lambda r: (TERRA - r) * M
def morb(t, passo, s):                                       # curva campionata e ammorbidita
    a = np.arange(t[0][0], t[-1][0] + passo, passo); v = I(a, t); k = int(3 * s / passo); g = np.exp(-.5 * (np.arange(-k, k + 1) * passo / s) ** 2); g /= g.sum()
    e = np.concatenate([2 * v[0] - v[k:0:-1], v, 2 * v[-1] - v[-2:-k - 2:-1]]); return a, np.convolve(e, g, 'valid')
TT = morb([(z_(a), y_(b)) for a, b in [(60, 860), (150, 765), (178, 738), (200, 715), (250, 690), (300, 676), (350, 665), (400, 656), (450, 648), (500, 640), (600, 631), (710, 625), (785, 621), (950, 508), (1050, 440), (1118, 397), (1160, 383), (1200, 374), (1240, 367), (1300, 360), (1450, 350), (1600, 345), (1800, 345), (2000, 350), (2100, 357), (2190, 366), (2240, 373), (2275, 384), (2400, 440), (2500, 500)]], .004, .022)
FF = morb([(y_(b), z_(a)) for a, b in reversed([(185, 680), (178, 738), (160, 745), (150, 760), (145, 780), (140, 800), (128, 830), (114, 845), (113, 925), (120, 935), (130, 960), (150, 1000), (175, 1040), (205, 1060), (260, 1078), (330, 1092), (400, 1110)])], .004, .010)
RR = morb([(y_(b), z_(a)) for a, b in reversed([(2245, 330), (2266, 385), (2270, 405), (2330, 500), (2400, 632), (2420, 642), (2428, 660), (2427, 760), (2430, 805), (2441, 830), (2450, 870), (2470, 888), (2472, 930), (2468, 960), (2455, 985), (2430, 1010), (2395, 1050), (2330, 1075), (2210, 1100)])], .004, .010)
DF = [(0, 0), (.2, .003), (.35, .018), (.45, .066), (.54, .125), (.66, .23), (.76, .385), (.85, .60), (.89, .85), (1, 1.5)]
DP = [(0, 0), (.3, .004), (.45, .012), (.56, .032), (.66, .075), (.73, .125), (.79, .20), (.83, .31), (.86, .50), (.89, .85), (1, 1.5)]
DB = [(0, 0), (.3, .006), (.5, .023), (.64, .09), (.735, .18), (.78, .275), (.82, .46), (.86, .70), (1, 1.5)]
DL = [(0, 0), (.3, .006), (.5, .018), (.62, .035), (.70, .075), (.76, .16), (.80, .28), (.84, .50), (.88, .85), (1, 1.5)]
WW = morb([(.20, .80), (.30, .835), (.40, .856), (.62, .872), (.86, .874), (1.00, .864), (1.09, .848), (1.145, .826), (1.58, .628), (1.70, .565), (1.8, .5)], .004, .014)
c1 = lambda x, c: np.interp(x, *c)
def presa(x, z): return .052 * ss(.30, .245, np.abs(x)) * ss(z_(392), z_(425), z) * ss(z_(725), z_(520), z)     # presa d'aria sul cofano
def campi(x, y, z):
    ax = np.abs(x); cof = ss(z_(900), z_(760), z); u = ax / .667
    ve = ss(z_(700), z_(800), z) * ss(z_(1300), z_(1120), z); zz = z - .115 * (ax / .65) ** 2 * ve - .10 * (ax / .66) ** 3 * ss(z_(420), z_(200), z)
    top = c1(zz, TT) - cof * .095 * u ** 2.6 - (1 - cof) * .045 * (ax / .55) ** 2.4 + presa(x, z); g = np.gradient(TT[1], TT[0]); pen = np.sqrt(1 + np.interp(zz, TT[0], g) ** 2)
    W = c1(y, WW); arco = np.min([np.abs(np.hypot(z - c, y - .34) - .455) for c in (-1.31, 1.31)], 0); W = W + .020 * ss(.11, .0, arco) * ss(.30, .45, y)
    W = W - .012 * np.exp(-((y - .60) / .05) ** 2) * ss(1.0, .8, np.abs(z))                                       # fianco scavato fra le ruote
    k = ax * .872 / np.maximum(c1(y, WW), .3); k = np.where(y > 1.14, k, ax); q = ss(.68, .80, y); df = I(k, DP) * (1 - q) + I(k, DF) * q; q = ss(.70, .78, y); db = I(k, DB) * (1 - q) + I(k, DL) * q
    rb = c1(y, RR); pr = np.where(y > 1.15, .72, 1)
    return [(y - top) / pen, (c1(y, FF) + df - z) / np.sqrt(1 + np.minimum(ax / .5, 1.6) ** 2), (z - rb + db) * pr, (ax - W) * .93, .265 - y]
def f(x, y, z, k=.016):
    a = np.stack([np.broadcast_to(v, np.broadcast(x, y, z).shape) for v in campi(x, y, z)]) / k; m = a.max(0); return k * (m + np.log(np.exp(a - m).sum(0)))
def nor(x, y, z, h=.006):
    n = np.stack([f(x + h, y, z) - f(x - h, y, z), f(x, y + h, z) - f(x, y - h, z), f(x, y, z + h) - f(x, y, z - h)], -1); return n / np.maximum(np.linalg.norm(n, axis=-1, keepdims=True), 1e-9)

# ── viste ripulite ──
L = lambda n: cv2.cvtColor(cv2.imread(f'{SRC}/{n}.jpg'), cv2.COLOR_BGR2RGB).astype(np.float32)
sx, dx, fr, re_, to = [L(n) for n in ('sx', 'dx', 'front', 'rear', 'top')]
def poli(im, p, c=None, k=None, sf=1.5):
    m = np.zeros(im.shape[:2], np.float32); cv2.fillPoly(m, [np.int32(p)], 1); m = cv2.GaussianBlur(m, (0, 0), sf)[..., None]; im[:] = im * (1 - m) + (np.float32(c) if c is not None else im * k) * m
NE = (26, 27, 30)
poli(sx, [(1047, 652), (1040, 560), (1130, 470), (1250, 424), (1455, 413), (1410, 640)], k=.40)
poli(sx, [(903, 668), (1000, 568), (1052, 545), (1052, 660)], NE)                                # al posto dello specchietto
poli(dx, [(1524, 707), (1524, 610), (1565, 606), (1680, 722)], NE)
def tetto(im):                                                                                     # via barre, lampeggianti e antenne dal tetto visto dall'alto
    b = np.median(im[620:640, 1750:2050].reshape(-1, 3), 0); m = np.zeros(im.shape[:2], np.float32); q = np.zeros_like(m); q[462:988, 1185:2140] = 1
    for x0, y0, x1, y1 in ((1205, 448, 2155, 525), (1205, 928, 2155, 1000), (1545, 440, 1690, 1000), (1170, 700, 1410, 752), (2000, 705, 2120, 750)): m[y0:y1, x0:x1] = 1
    im[m > 0] = b; lisc = im - cv2.GaussianBlur(im, (0, 0), 22) + b; q = np.maximum(cv2.GaussianBlur(q, (0, 0), 10), cv2.GaussianBlur(m, (0, 0), 3))[..., None]; m = cv2.GaussianBlur(m, (0, 0), 3)[..., None]; im[:] = im * (1 - q) + (lisc * (1 - m) + b * m) * q
tetto(to); BI = np.median(to[600:640, 1750:2050].reshape(-1, 3), 0)
camp = lambda im, u, v: cv2.remap(im, u.astype(np.float32), v.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
ZR = [(2480, -2.235), (1981, -1.31), (591, 1.31), (95, 2.216)]; iz = lambda t, z: I(z, inv(t))
def foto(k, x, y, z):
    r = TERRA - y / M
    if k == 'L': return camp(sx, iz(ZL, z), r)
    if k == 'R': return camp(dx, iz(ZR, z), I(r, [(345, 403), (400, 455), (640, 700), (820, 870), (1085, 1141), (1227, 1280)]))
    if k == 'F': return camp(fr, 1288 - x * 705, I(r, [(700, 735), (735, 776), (742, 790), (827, 902), (928, 1040), (995, 1117), (1070, 1203), (1090, 1232)]))
    if k == 'B': return camp(re_, 1288 + x * I(r, [(385, 655), (632, 683), (900, 694)]), I(r, [(345, 318), (385, 348), (405, 378), (632, 674), (637, 679), (800, 889), (835, 930), (858, 962), (955, 1097), (985, 1132), (1060, 1207), (1090, 1240)]))
    p = iz(ZL, z); u = I(p, [(100, 130), (686, 700), (1138, 1140), (2182, 2155), (2475, 2440)]); return camp(to, u, 724 - x * I(p, [(100, 517), (800, 515), (1150, 492), (2200, 485)]))
def colore(x, y, z, n):
    w = {'L': np.where(x < 0, np.abs(n[..., 0]), 0) ** 7, 'R': np.where(x > 0, np.abs(n[..., 0]), 0) ** 7, 'F': np.maximum(-n[..., 2] * 1.35, 0) ** 7 * ss(-1.55, -1.75, z) * ss(.985, .955, y), 'B': np.maximum(n[..., 2] * 1.12, 0) ** 7 * ss(1.5, 1.7, z), 'T': np.maximum(n[..., 1], 0) ** 7 * ss(.80, .93, y) * np.where(y < 1.2, ss(.735, .685, np.abs(x)), 1)}
    al = ss(1.585, 1.615, y); w['L'] = w['L'] * (1 - al); w['R'] = w['R'] * (1 - al); s = sum(w.values()) + 1e-6; c = sum(foto(k, x, y, z) * (v / s)[..., None] for k, v in w.items())
    bu = (al * np.abs(n[..., 0]) ** 2)[..., None]; c = c * (1 - bu) + BI * bu
    bo = (ss(.232, .222, np.abs(x)) * ss(z_(388), z_(398), z) * ss(z_(424), z_(414), z) * (np.abs(y - 1.1) < .1))[..., None]; c = c * (1 - bo) + np.float32((9, 9, 10)) * bo   # bocca della presa d'aria
    arc = (np.min([np.hypot(z - q, y - .34) for q in (-1.31, 1.31)], 0) < .436)[..., None] * (np.abs(n[..., 0]) > .5)[..., None]; c = np.where(arc, 12, c); so = ss(.30, .275, y)[..., None]; return c * (1 - so) + 20 * so
# ── atlante ──
LA, AL, K, Q = 2048, 2944, 452., 552.; Y0, Y1 = .24, 1.70
TILE = {'L': (0, 0), 'R': (0, 660), 'T': (0, 1320), 'F': (0, 2136), 'B': (1026, 2136)}
def uv(k, x, y, z):
    if k in 'LR': return (z + 2.26) * K, TILE[k][1] + (Y1 - y) * K
    if k == 'T': return (z + 2.26) * K, 1320 + (x + .9) * K
    a, b = TILE[k]; return a + 2 + (x + .92) * Q, b + ((1.05 if k == 'F' else Y1) - y) * Q
def risolvi(g, lo, hi):                                       # dentro = lo, fuori = hi
    lo = np.full(g[0].shape, lo, np.float32); hi = np.full(g[0].shape, hi, np.float32); return lo, hi
def cuoci():
    A = np.full((AL, LA, 3), 12, np.float32); P = 2
    for k, (w, h) in {'L': (2044, 658), 'R': (2044, 658), 'T': (2044, 812), 'F': (1018, 446), 'B': (1018, 804)}.items():
        U, V = np.meshgrid(np.arange(0, w + P, P, dtype=np.float32), np.arange(0, h + P, P, dtype=np.float32)); s = np.ones_like(U)
        if k in 'LR': a, b = U / K - 2.26, Y1 - V / K; g = lambda t: (t * (-1 if k == 'L' else 1), b, a); lo, hi = s * 0, s * 1.0
        elif k == 'T': a, b = U / K - 2.26, V / K - .9; g = lambda t: (b, t, a); lo, hi = s * .6, s * 1.8
        else: a, b = (U - 2) / Q - .92, (1.05 if k == 'F' else Y1) - V / Q; g = lambda t: (a, b, t * (-1 if k == 'F' else 1)); lo, hi = s * .6, s * 2.4
        for _ in range(17): m = (lo + hi) / 2; i = f(*g(m)) < 0; lo = np.where(i, m, lo); hi = np.where(i, hi, m)
        x, y, z = [np.broadcast_to(q, U.shape).astype(np.float32) for q in g(lo)]; n = nor(x, y, z); G = cv2.resize(np.dstack([x, y, z, n]).astype(np.float32), None, fx=P, fy=P, interpolation=cv2.INTER_LINEAR)
        M_ = np.float32([[1, 0, -.5], [0, 1, -.5]]); G = np.dstack([cv2.warpAffine(G[..., c], M_, (w, h), borderMode=cv2.BORDER_REPLICATE) for c in range(6)]); c = colore(G[..., 0], G[..., 1], G[..., 2], G[..., 3:]); a0, b0 = TILE[k]; A[b0:b0 + h, a0:a0 + w] = c
    return np.clip(A, 0, 255).astype(np.uint8)
# ── maglia ──
def maglia(n):
    p = .018; X, Y, Z = np.arange(-.96, .961, p), np.arange(.20, 1.76, p), np.arange(-2.34, 2.341, p); v = np.zeros((len(X), len(Y), len(Z)), np.float32); h = (len(X) + 1) // 2
    x, y, z = np.meshgrid(X[:h], Y, Z, indexing='ij'); q = f(x, y, z); r = np.min([np.hypot(z - c, y - .34) for c in (-1.31, 1.31)], 0); q = np.maximum(q, np.minimum(.432 - r, np.abs(x) - .50)); v[:h] = q; v[-h:] = q[::-1]
    a, t, _, _ = marching_cubes(v, 0, spacing=(p, p, p)); a = a + [X[0], Y[0], Z[0]]; a, t = fast_simplification.simplify(a.astype(np.float32), t.astype(np.int32), target_count=n, agg=3)
    c = a[t]; g = np.cross(c[:, 1] - c[:, 0], c[:, 2] - c[:, 0]); e = (g * nor(*c.mean(1).T)).sum(1); m = c.mean(1); r = np.min([np.hypot(m[:, 2] - s, m[:, 1] - .34) for s in (-1.31, 1.31)], 0); g /= np.linalg.norm(g, axis=1, keepdims=True) + 1e-9
    if np.median(e) < 0: t = t[:, [0, 2, 1]]; g = -g
    nero = ((r < .445) & (np.abs(g[:, 0]) < .6) & (m[:, 1] < .80)) | (g[:, 1] < -.6) | (r < .40)
    sc = np.stack([np.where(g[:, 0] < 0, -g[:, 0], -9), np.where(g[:, 0] > 0, g[:, 0], -9), np.where(m[:, 1] > .84, g[:, 1], -9), np.where((m[:, 2] < -1.5) & (m[:, 1] < 1.03), -g[:, 2] * 1.25, -9), np.where(m[:, 2] > 1.5, g[:, 2] * 1.1, -9)], 1); ch = sc.argmax(1); ch[nero] = 5
    idx, V, N, UV = {}, [], [], []; T = []
    nv = nor(*a.T)
    for tr, k, gg in zip(t, ch, g):
        o = []
        for i in tr:
            key = (i, k)
            if key not in idx:
                idx[key] = len(V); V.append(a[i]); N.append(gg if k == 5 else nv[i]); UV.append((500, AL - 120) if k == 5 else uv('LRTFB'[k], *a[i]))
            o.append(idx[key])
        T.append(o)
    V, N, UV, T = np.array(V), np.array(N), np.array(UV), np.array(T, np.uint16); print(len(V), 'vertici', len(T), 'triangoli', np.bincount(ch))
    UV = np.clip(UV / [LA, AL], 0, 1); UV[:, 1] = 1 - UV[:, 1]; b = struct.pack('<II', len(V), T.size) + np.round(V * 12000).astype('<i2').tobytes() + np.round(UV * 65535).astype('<u2').tobytes() + np.round(N * 127).astype('i1').tobytes(); b += b'\0' * (-len(b) % 2) + T.astype('<u2').tobytes()
    open(OUT + '/am-scocca.bin', 'wb').write(b)
if __name__ == '__main__':
    maglia(15000); Image.fromarray(cuoci()).save(OUT + '/am-scocca.webp', quality=88, method=6)
    r = Image.open(SRC + '/sx.jpg').crop((582 - 131, 1054 - 131, 582 + 131, 1054 + 131)).resize((512, 512), Image.LANCZOS); r.save(OUT + '/am-ruota.webp', quality=90)
