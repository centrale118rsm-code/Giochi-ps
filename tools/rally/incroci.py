#!/usr/bin/env python3
"""Aggiunge a derby/rally/tappe.json gli incroci veri: le strade di OpenStreetMap che toccano la tappa (da derby/strade-sm.json), per 78 m.
uso: python3 tools/rally/incroci.py  (dopo tappe.py). i = [[classe, metro della tappa, lato (+1 destra), x,y, x,y, ...], ...] in decimetri, x est, y sud, un punto ogni 4 m"""
import json, math, sys
import numpy as np
from scipy.ndimage import gaussian_filter1d as gf
D = json.load(open('derby/strade-sm.json')); N = D['N']; J = json.load(open('derby/rally/tappe.json'))
nn = lambda i: (N[2 * i] / 10, -N[2 * i + 1] / 10); G = {}; E = []
for k, e in enumerate(D['E']):
    p = e[5] if len(e) > 5 else []; E.append((e[0], e[1], e[2], [nn(e[0])] + [(p[i] / 10, -p[i + 1] / 10) for i in range(0, len(p), 2)] + [nn(e[1])])); G.setdefault(e[0], []).append(k); G.setdefault(e[1], []).append(k)
def passi(P, st):
    P = np.array(P, float); d = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; q = np.r_[True, np.diff(d) > 1e-6]; P = P[q]; d = d[q]; s = np.arange(0, d[-1], st); return np.c_[np.interp(s, d, P[:, 0]), np.interp(s, d, P[:, 1])]
HW = dict(piandavello=4.3, laghi=4.7, tane=4.3, sanmarino=4.5); LU = 78
for t in J['t']:
    S = np.array(t['p'], float).reshape(-1, 3)[:, :2] / 10; H = np.gradient(S, axis=0); H /= np.hypot(*H.T)[:, None]; hw = HW[t['id']]; out = []
    dist = lambda P: np.hypot(P[:, None, 0] - S[None, :, 0], P[:, None, 1] - S[None, :, 1])
    for k, (a, b, cl, P) in enumerate(E):
        for v, (n0, n1, Q) in enumerate(((a, b, P), (b, a, P[::-1]))):
            if dist(np.array([Q[0]])).min() > 6.5: continue
            # se la strada è corta si prosegue dritto al prossimo incrocio
            Q = list(Q); m, giro = n1, {k}
            while sum(math.dist(Q[i], Q[i + 1]) for i in range(len(Q) - 1)) < LU + 30:
                h = math.atan2(Q[-1][1] - Q[-2][1], Q[-1][0] - Q[-2][0]); best = None
                for z in G[m]:
                    if z in giro: continue
                    R = E[z][3] if E[z][0] == m else E[z][3][::-1]; g = abs((math.atan2(R[1][1] - R[0][1], R[1][0] - R[0][0]) - h + math.pi) % (2 * math.pi) - math.pi)
                    if g < .9 and (not best or g < best[0]): best = (g, z, R)
                if not best: break
                giro.add(best[1]); Q += best[2][1:]; m = E[best[1]][1] if E[best[1]][0] == m else E[best[1]][0]
            W = passi(Q, 1); d = dist(W); m = d.min(1); lon = np.where(m > hw + 3.5)[0]
            if not len(lon) or lon[0] > 45: continue
            i = lon[0]; fin = i
            while fin < len(W) and m[fin] > hw + 2.5 and fin - i < LU: fin += 1
            if fin - i < 22: continue
            # si allontana davvero dalla tappa (non è la stessa strada doppia)
            if m[i:min(fin, i + 30)].max() < hw + 11: continue
            j0 = d[0].argmin() if i < 2 else d[max(0, i - 6)].argmin(); C = W[max(0, i - 8):fin]; C = np.c_[gf(C[:, 0], 3, mode='nearest'), gf(C[:, 1], 3, mode='nearest')]
            # il primo punto sta sul bordo della tappa
            dd = dist(C); ii = np.where(dd.min(1) > hw - 1)[0][0]; C = C[ii:]; j = dd[ii].argmin(); r = C[0] - S[j]; lato = 1 if -r[0] * H[j][1] + r[1] * H[j][0] > 0 else -1; s = j * 4
            if s < 74 or s > t['len'] - 130: continue
            if any(abs(s - o[1]) < 14 and lato == o[2] for o in out): continue
            C = C[::4]; out.append([int(cl), int(s), lato, *[int(round(q * 10)) for p in C for q in p]])
    out.sort(key=lambda o: o[1]); t['i'] = out; print(t['id'], len(out), [(o[1], o[0], 'dx' if o[2] > 0 else 'sx', (len(o) - 3) * 2) for o in out], file=sys.stderr)
json.dump(J, open('derby/rally/tappe.json', 'w'), separators=(',', ':'), ensure_ascii=False)
