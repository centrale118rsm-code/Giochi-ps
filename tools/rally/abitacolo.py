# Dalla foto dell'interno (che NON sta nel repo) ricava abitacolo.webp (parabrezza trasparente,
# senza volante né leva), volante.webp e leva.webp. Uso: python3 abitacolo.py foto.jpg cartella_uscita
import sys, cv2, numpy as np
from PIL import Image, ImageOps
a = np.array(ImageOps.exif_transpose(Image.open(sys.argv[1])).convert('RGB')); H, W = a.shape[:2]; Y0, Y1 = 330, 1950
def masc(p, sf=2.2):
    m = np.zeros((H * 2, W * 2), np.uint8); cv2.fillPoly(m, [np.int32(np.array(p) * 2)], 255); m = cv2.resize(m, (W, H), interpolation=cv2.INTER_AREA); return cv2.GaussianBlur(m, (0, 0), sf).astype(np.float32) / 255
# via tutto quello che si vede fuori dal vetro (garage, telefono col riflesso)
vetro = [(-9, 648), (45, 748), (100, 872), (150, 1000), (200, 1132), (232, 1212), (252, 1268), (300, 1256), (380, 1243), (440, 1234), (500, 1228), (600, 1224), (700, 1226), (790, 1240), (850, 1262), (960, 1266), (1459, 1268), (1459, 834), (1330, 806), (1214, 789), (1240, 752), (1160, 752), (1100, 746), (1072, 730), (1055, 700), (1048, 640), (1046, 545), (960, 536), (850, 524), (700, 505), (560, 491), (430, 474), (300, 457), (200, 443), (140, 432), (60, 425), (-9, 428)]
V = masc(vetro, 1.6)
# volante: corona + razze + mozzo
C = (583, 1507)
fuori = [(498, 1237), (545, 1230), (590, 1228), (650, 1231), (700, 1242), (750, 1271), (800, 1314), (838, 1361), (866, 1417), (882, 1486), (886, 1542), (878, 1605), (850, 1667), (800, 1724), (737, 1764), (662, 1792), (587, 1802), (512, 1796), (450, 1774), (375, 1730), (325, 1680), (297, 1630), (282, 1575), (284, 1532), (304, 1462), (326, 1392), (375, 1313), (438, 1263)]
def tondo(p, n=10):      # curva morbida che passa per i punti
    o = []; L = len(p); q = np.array(p, float)
    for i in range(L):
        a_, b_, c_, d_ = q[i - 1], q[i], q[(i + 1) % L], q[(i + 2) % L]
        for k in range(n): t = k / n; o.append(.5 * (2 * b_ + (c_ - a_) * t + (2 * a_ - 5 * b_ + 4 * c_ - d_) * t * t + (3 * b_ - a_ - 3 * c_ + d_) * t ** 3))
    return o
A = masc(tondo(fuori), 1.2)
buchi = [
 [(376, 1408), (345, 1398), (358, 1368), (392, 1322), (440, 1286), (500, 1262), (545, 1258), (570, 1264), (566, 1292), (558, 1330), (546, 1358), (500, 1382), (440, 1406), (400, 1414)],                     # alto a sinistra
 [(640, 1284), (690, 1284), (740, 1312), (790, 1354), (822, 1410), (838, 1470), (842, 1540), (834, 1600), (812, 1652), (780, 1692), (735, 1722), (680, 1748), (620, 1762), (600, 1756), (602, 1650), (634, 1625), (656, 1575), (664, 1500), (660, 1430), (650, 1380), (642, 1330)],   # destra
 [(357, 1452), (372, 1444), (424, 1444), (422, 1500), (415, 1518), (358, 1506)],            # finestrella della razza
 [(344, 1536), (400, 1552), (440, 1580), (490, 1625), (512, 1650), (518, 1700), (520, 1757), (500, 1764), (455, 1752), (405, 1720), (366, 1672), (346, 1610), (340, 1560)]]
B = np.maximum.reduce([masc(tondo(b, 6), 1.2) for b in buchi]); R = A * (1 - B)
lum = lambda x, k, g: 255 * np.clip((x / 255.) ** g * k, 0, 1)
S = 1024 / W
# nella foto le ruote erano sterzate (volante girato di un quarto): qui si raddrizza, si porta l'ovale a cerchio e il mozzo al centro
r = 320; GI = np.radians(94); yy, xx = np.mgrid[0:640, 0:640].astype(np.float32) - 319.5; dx = xx * np.cos(GI) - yy * np.sin(GI); dy = xx * np.sin(GI) + yy * np.cos(GI); q = np.clip((np.hypot(xx, yy) / 302 - .30) / .56, 0, 1); q = 1 - q * q * (3 - 2 * q)
mx = (584 + dx - 4 * q).astype(np.float32); my = (1515 + dy * 287 / 302 - 33 * q).astype(np.float32); g_ = lambda m: cv2.remap(m, mx, my, cv2.INTER_CUBIC)
v = lum(np.clip(g_(a.astype(np.float32)), 0, 255), 1.12, .74); al = np.clip(g_(R), 0, 1)
Image.fromarray(np.dstack([v, al * 255]).clip(0, 255).astype(np.uint8)).resize((512, 512), Image.LANCZOS).save(sys.argv[2] + '/volante.webp', quality=88)
# leva del cambio ritagliata a parte (si muove con la marcia); sotto si ricostruisce la plancia
lv = [(620 + x / 2.208, 800 + y / 2.208) for x, y in [(155, 135), (165, 104), (190, 84), (222, 79), (255, 86), (280, 108), (289, 140), (285, 172), (272, 205), (268, 240), (263, 262), (268, 300), (276, 350), (262, 372), (215, 378), (180, 362), (182, 300), (184, 268), (172, 240), (166, 205), (160, 170)]]
LV = masc(tondo([(x / S, y / S + Y0) for x, y in lv], 6), 1.2); bx = [round(680 / S), round(825 / S) + Y0, round(770 / S), round(975 / S) + Y0]
giu = np.clip((975 / S + Y0 - np.arange(H)) / (34 / S), 0, 1)[:, None]; lf = np.dstack([lum(a.astype(np.float32), 1.25, .74), LV * giu * 255]).clip(0, 255).astype(np.uint8)
Image.fromarray(lf[bx[1]:bx[3], bx[0]:bx[2]]).resize((180, 300), Image.LANCZOS).save(sys.argv[2] + '/leva.webp', quality=88)
ml = cv2.dilate(((LV > .03) * 255).astype(np.uint8), np.ones((13, 13))); sl = np.s_[bx[1] - 60:bx[3] + 60, bx[0] - 60:bx[2] + 60]; a = a.copy(); a[sl] = cv2.inpaint(a[sl].copy(), ml[sl], 9, cv2.INPAINT_TELEA)
# dietro al volante si ricostruisce la plancia
m = ((R > .03) * 255).astype(np.uint8); m = cv2.dilate(m, np.ones((21, 21))); m[(V > .02)] = 0
s = cv2.resize(a, (W // 2, H // 2), interpolation=cv2.INTER_AREA); f = cv2.inpaint(s, cv2.resize(m, (W // 2, H // 2), interpolation=cv2.INTER_NEAREST), 7, cv2.INPAINT_TELEA); f = cv2.resize(f, (W, H), interpolation=cv2.INTER_CUBIC)
k = cv2.GaussianBlur(m, (0, 0), 3)[..., None] / 255.; f = f * .42 + np.array([5, 6, 8])
o = a * (1 - k) + f * k
q = masc(tondo([(372, 1300), (480, 1268), (600, 1262), (720, 1270), (826, 1302), (826, 1420), (800, 1512), (600, 1530), (400, 1512), (374, 1420)]), 7)[..., None]; o = o * (1 - q) + np.array([9, 10, 13]) * q
o = lum(o.astype(np.float32), 1.1, .78); o[V > .5] = (30, 32, 36)
Image.fromarray(np.dstack([o, (1 - V) * 255]).clip(0, 255).astype(np.uint8)[Y0:Y1]).resize((1024, round((Y1 - Y0) * S)), Image.LANCZOS).save(sys.argv[2] + '/abitacolo.webp', quality=84)
print('centro volante', C[0] * S, (C[1] - Y0) * S, 'raggio foglio', r * S, 'altezza', round((Y1 - Y0) * S))
