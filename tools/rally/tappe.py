#!/usr/bin/env python3
"""Tappe di PSRally dalle strade vere (derby/strade-sm.json) → derby/rally/tappe.json
Vie prese dalle chiusure al traffico del Rallylegend 2026 (ordinanza 264/2026). uso: python3 tools/rally/tappe.py  (dalla radice del repo)
Coordinate in metri: x est, z sud (= -nord). Le quote vere arrivano da quote-sm.png, qui già lisciate lungo la strada."""
import json, math, heapq, sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter1d as gf
D = json.load(open('derby/strade-sm.json')); N = D['N']; Q = json.load(open('derby/quote-sm.json'))
im = np.asarray(Image.open('derby/quote-sm.png').convert('RGB')).astype(float); QZ = (im[..., 0] * 256 + im[..., 1]) / 10
def quota(x, y):
    fx = np.clip((x - Q['x0']) / Q['d'], 0, Q['w'] - 1.001); fy = np.clip((Q['y1'] - y) / Q['d'], 0, Q['h'] - 1.001)
    i = fx.astype(int); j = fy.astype(int); u = fx - i; v = fy - j
    return (QZ[j, i] * (1 - u) + QZ[j, i + 1] * u) * (1 - v) + (QZ[j + 1, i] * (1 - u) + QZ[j + 1, i + 1] * u) * v
nn = lambda i: (N[2 * i] / 10, N[2 * i + 1] / 10)
G = {}
for k, e in enumerate(D['E']):
    p = e[5] if len(e) > 5 else []; P = [nn(e[0])] + [(p[i] / 10, p[i + 1] / 10) for i in range(0, len(p), 2)] + [nn(e[1])]
    L = sum(math.dist(P[i], P[i + 1]) for i in range(len(P) - 1))
    NM = D['names'][e[4]] if e[4] >= 0 else ''
    P = [(*q, NM) for q in P]
    G.setdefault(e[0], []).append((e[1], L, P)); G.setdefault(e[1], []).append((e[0], L, P[::-1]))
def near(p): return min(G, key=lambda n: math.dist(nn(n), p))
# le vie delle quattro prove: le altre "costano" sei volte tanto, così il percorso non taglia per le strade di fianco
VIE = ['Fosso', "Ca' Tonelli", 'Agnellino', 'Sesta Gualdaria', 'Greppa', 'Morri', 'Fondo Rio', 'Tommaseo', 'Dativi', 'Valgiurata', 'Strada di Paderna', 'Serrate', 'Strada Paradiso', 'Strada di Monte Olivo', 'Barigone', 'Bugari', 'San Michele', 'Auloceto', 'Costa del Santo', 'Prima Gualdaria', 'Campo dei Giudei', 'Montalbo', 'Via Piana']
def path(a, b):
    a, b = near(a), near(b); H = [(0, a)]; best = {a: 0}; pr = {}
    while H:
        d, n = heapq.heappop(H)
        if n == b: break
        if d > best[n]: continue
        for m, L, P in G[n]:
            L *= 1 if any(z in P[0][2] for z in VIE) else 6
            if d + L < best.get(m, 1e18): best[m] = d + L; pr[m] = (n, P); heapq.heappush(H, (d + L, m))
    out = []
    while b != a: n, P = pr[b]; out = P[:-1] + out if out else P; b = n
    return out
def route(via):
    out = []
    for a, b in zip(via, via[1:]):
        P = [(*a[:2], 'Sterrata di Piandavello'), (*b[:2], 'Sterrata di Piandavello')] if len(b) == 3 else path(a[:2], b[:2])
        out += P
    return out
def resample(P, step):
    P = np.array(P, float); d = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; keep = np.r_[True, np.diff(d) > 1e-6]; P = P[keep]; d = d[keep]
    s = np.linspace(0, d[-1], max(2, round(d[-1] / step) + 1)); return np.c_[np.interp(s, d, P[:, 0]), np.interp(s, d, P[:, 1])]
# via: punti (x,y nord); con un terzo valore = tratto disegnato (la sterrata di servizio che nel file delle strade non c'è)
# tracciati veri del Rallylegend 2026, senso di marcia compreso (mappe ufficiali su rallylegend.com). cut = metri lungo il percorso: 34 prima della partenza, 62 dopo l'arrivo
ST = [(2015,288),(1960,330,1),(1905,300,1),(1850,225,1),(1780,215,1),(1735,275,1),(1690,350,1),(1610,365,1),(1550,318,1),(1490,300,1),(1428,313,1)]
T = [
 dict(id='piandavello', nome='PIANDAVELLO', via=[(4430,0),(2424,-415), *ST, (140,110),(70,0),(980,-660)], cut=(82,6424), sig=5),
 dict(id='laghi', nome='I LAGHI', via=[(50,1790),(-30,1960),(-265,1640),(-715,2757),(65,2440),(820,2585)], cut=(90,3864), sig=5),
 dict(id='tane', nome='LE TANE', via=[(3400,3110),(1890,3180),(2100,2750),(2380,1400),(1455,1900),(990,1350),(3750,1400),(4000,2530)], cut=(1126,9292), sig=5),
 dict(id='sanmarino', nome='SAN MARINO', via=[(-2199,296),(-2135,-282),(-1580,-425),(-1580,-215),(-1450,-107),(-1168,-518),(-1239,-348),(-1272,-256),(-1145,-418)], cut=(0,3424), sig=5),
]
def bfoot(b): return np.array(b[1:], float).reshape(-1, 2) / 10
out = []
for t in T:
    rawn = route(t['via']); raw = [q[:2] for q in rawn]; P = resample(raw, 2)
    for _ in range(2): P = np.c_[gf(P[:, 0], t['sig'] / 2 / 1.4, mode='nearest'), gf(P[:, 1], t['sig'] / 2 / 1.4, mode='nearest')]
    # curve mai più strette di 9,5 m di raggio (tornanti veri): si allargano solo quelle, il resto resta com'è
    for _ in range(4000):
        P = resample(P, 2); d = np.gradient(P, axis=0); k = np.abs(np.gradient(np.unwrap(np.arctan2(d[:, 0], d[:, 1])))) / 2; w = np.clip((gf(k, 1.5) - 1 / 10.5) * 60, 0, 1); w = gf(w, 3)
        if k[5:-5].max() < 1 / 9.5: break
        P[1:-1] += (w[1:-1, None]) * .5 * ((P[:-2] + P[2:]) / 2 - P[1:-1]) * 1.0
    P = resample(P, 4); a, b = t['cut']; P = P[a // 4:b // 4]
    z = gf(quota(P[:, 0], P[:, 1]), 9, mode='nearest')
    for _ in range(6000):   # pendenza massima 15%
        g = np.diff(z); ov = np.clip(np.abs(g) - .54, 0, None) * np.sign(g) / 2
        if abs(ov).max() < .01: break
        z[:-1] += ov; z[1:] -= ov
    z = gf(z, 3, mode='nearest')
    d = np.gradient(P, axis=0); h = np.unwrap(np.arctan2(d[:, 0], d[:, 1])); k = np.gradient(h) / 4
    # distanza minima fra due tratti lontani della stessa tappa (tornanti)
    DD = np.hypot(P[:, None, 0] - P[None, :, 0], P[:, None, 1] - P[None, :, 1]); I = np.abs(np.subtract.outer(np.arange(len(P)), np.arange(len(P)))); mn = DD[I > 12].min(); wh = np.argwhere((DD == mn) & (I > 12))[0]
    B = []
    for bb in D['B']:
        f = bfoot(bb); dd = np.hypot(f[:, None, 0] - P[None, :, 0], f[:, None, 1] - P[None, :, 1]); m = dd.min()
        # anche i lati lunghi: punti a metà
        mid = (f + np.roll(f, -1, 0)) / 2; m = min(m, np.hypot(mid[:, None, 0] - P[None, :, 0], mid[:, None, 1] - P[None, :, 1]).min())
        if 8.5 < m < 110: B.append([int(bb[0]), *[int(round(v)) for q in f for v in (q[0] * 10, -q[1] * 10)]])
    print(t['id'], 'lung', len(P) * 4, 'quote', z.min().round(), z.max().round(), 'pend max', (abs(np.diff(z)).max() / 4).round(3), 'raggio min', (1 / abs(k).max()).round(1), 'vicini', mn.round(1), wh * 4, 'case', len(B), file=sys.stderr)
    RN = np.array(raw); seg = []   # nomi veri delle vie lungo la tappa: [metro, nome]
    for i in range(0, len(P), 5):
        a0, b0 = RN[:-1], RN[1:]; ab = b0 - a0; tt = np.clip(((P[i] - a0) * ab).sum(1) / np.maximum((ab ** 2).sum(1), 1e-9), 0, 1); j = np.hypot(*(a0 + ab * tt[:, None] - P[i]).T).argmin(); nm = rawn[j][2] or rawn[j + 1][2]
        if nm and (not seg or seg[-1][1] != nm): seg.append([i * 4, nm])
    seg = [q for k_, q in enumerate(seg) if (seg[k_ + 1][0] if k_ + 1 < len(seg) else len(P) * 4) - q[0] > 60]; print('  ', seg, file=sys.stderr)
    out.append(dict(v=seg, id=t['id'], nome=t['nome'], len=len(P) * 4, p=[int(v) for q, zz in zip(P, z) for v in (round(q[0] * 10), round(-q[1] * 10), round(zz * 10))], b=B))
import os; os.makedirs('derby/rally', exist_ok=True)
json.dump(dict(v=1, passo=4, src='© OpenStreetMap contributors (Overture Maps)', t=out), open('derby/rally/tappe.json', 'w'), separators=(',', ':'), ensure_ascii=False)
if len(sys.argv) > 1:
    from PIL import ImageDraw
    for t in out:
        p = np.array(t['p']).reshape(-1, 3) / 10; lo = p.min(0) - 100; hi = p.max(0) + 100; s = 900 / max(hi[0] - lo[0], hi[1] - lo[1])
        im = Image.new('RGB', (int((hi[0] - lo[0]) * s), int((hi[1] - lo[1]) * s)), 'white'); dr = ImageDraw.Draw(im)
        for b in t['b']: f = np.array(b[1:]).reshape(-1, 2) / 10; dr.polygon([tuple((q - lo[:2]) * s) for q in f], fill='#c96')
        dr.line([tuple((q[:2] - lo[:2]) * s) for q in p], fill='red', width=3)
        for i in range(0, len(p), 50): dr.text(tuple((p[i, :2] - lo[:2]) * s), f'{i*4} q{int(p[i,2])}', fill='black')
        im.save(f'/tmp/t_{t["id"]}.png')
