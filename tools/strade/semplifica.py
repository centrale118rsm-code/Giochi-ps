#!/usr/bin/env python3
"""Toglie i grovigli da strade-sm.json (Mat 28/12: "le strade devono avere un senso").

- isolette e corsie di svolta: un anello di pezzetti a senso unico sotto i 65 m diventa un incrocio solo
- due pezzi quasi uguali tra gli stessi due incroci diventano una strada sola
- due strade affiancate che si coprono si allontanano quanto basta
- due strade che si incrociano alla stessa altezza senza un incrocio nei dati ne ricevono uno
Rotonde (2), gallerie (4) e ponti (8) non si toccano: ponti e sottopassi li alza il gioco.
Uso: semplifica.py ingresso.json uscita.json   (una volta sola, dopo build_strade.py)
"""
import json, math, sys, heapq
from collections import defaultdict

PER, SEP = 65, 13
d = json.load(open(sys.argv[1]))
N = [[d['N'][i] / 10, d['N'][i + 1] / 10] for i in range(0, len(d['N']), 2)]
E = []
for e in d['E']:
    m = e[5] if len(e) > 5 and e[5] else []
    E.append(dict(a=e[0], b=e[1], c=e[2], f=e[3], n=e[4], m=[[m[i] / 10, m[i + 1] / 10] for i in range(0, len(m), 2)], src=len(E)))
alias = {}                      # tratto tolto -> tratto che lo sostituisce


def pts(e): return [N[e['a']]] + e['m'] + [N[e['b']]]
def length(e):
    p = pts(e)
    return sum(math.dist(p[i], p[i + 1]) for i in range(len(p) - 1))


def split_crossings():
    grid = defaultdict(set)
    for k, e in enumerate(E):
        p = pts(e)
        for i in range(len(p) - 1):
            for x in range(int(min(p[i][0], p[i+1][0]) // 60), int(max(p[i][0], p[i+1][0]) // 60) + 1):
                for y in range(int(min(p[i][1], p[i+1][1]) // 60), int(max(p[i][1], p[i+1][1]) // 60) + 1):
                    grid[x, y].add((k, i))
    for cell in grid.values():
        s = sorted(cell)
        for u in range(len(s)):
            for v in range(u + 1, len(s)):
                (k, i), (l, j) = s[u], s[v]
                if k == l or (E[k]['f'] | E[l]['f']) & 14: continue
                p, q = pts(E[k]), pts(E[l]); a, b, c, f = p[i], p[i+1], q[j], q[j+1]
                D = (b[0]-a[0])*(f[1]-c[1]) - (b[1]-a[1])*(f[0]-c[0])
                if abs(D) < 1e-9: continue
                t = ((c[0]-a[0])*(f[1]-c[1]) - (c[1]-a[1])*(f[0]-c[0])) / D
                w = ((c[0]-a[0])*(b[1]-a[1]) - (c[1]-a[1])*(b[0]-a[0])) / D
                if not (0 <= t <= 1 and 0 <= w <= 1): continue
                x = [a[0]+t*(b[0]-a[0]), a[1]+t*(b[1]-a[1])]
                if any(math.dist(x, N[n]) < 3 for n in (E[k]['a'], E[k]['b'], E[l]['a'], E[l]['b'])): continue
                N.append(x); nn = len(N) - 1
                for z, idx, pp in ((k, i, p), (l, j, q)):
                    e = E[z]; E.append(dict(e, a=nn, m=[r[:] for r in pp[idx+1:-1]]))
                    e['m'] = [r[:] for r in pp[1:idx+1]]; e['b'] = nn
                return True
    return False


def contract():
    adj = defaultdict(list)
    for k, e in enumerate(E):
        if e and e['a'] != e['b'] and not e['f'] & 14:
            L = length(e); adj[e['a']].append((e['b'], L, k)); adj[e['b']].append((e['a'], L, k))
    for k0, e in enumerate(E):
        if not e or e['f'] != 1 or e['a'] == e['b']: continue
        L0 = length(e)
        if L0 > PER / 2: continue
        D = {e['a']: 0}; prev = {}; h = [(0, e['a'])]
        while h:
            x, v = heapq.heappop(h)
            if v == e['b']: break
            if x > D[v]: continue
            for w, L, k in adj[v]:
                if k != k0 and x + L < min(D.get(w, 1e9), PER - L0): D[w] = x + L; prev[w] = v; heapq.heappush(h, (x + L, w))
        if e['b'] not in prev: continue
        cyc = [e['b']]
        while cyc[-1] != e['a']: cyc.append(prev[cyc[-1]])
        if len(cyc) < 3: continue           # due soli incroci: ci pensa merge()
        S = set(cyc)
        if any(x and x['f'] & 2 and (x['a'] in S or x['b'] in S) for x in E): continue
        c = [sum(N[v][0] for v in S) / len(S), sum(N[v][1] for v in S) / len(S)]; R = max(math.dist(c, N[v]) for v in S)
        t = cyc[0]
        keep = next((x['src'] for x in E if x and (x['a'] in S) != (x['b'] in S)), None)
        for k, x in enumerate(E):
            if not x: continue
            ia, ib = x['a'] in S, x['b'] in S
            if ia and ib and length(x) < PER: alias[k] = None; E[k] = None; continue
            if ia: x['a'] = t
            if ib: x['b'] = t
            if ia:
                while x['m'] and math.dist(x['m'][0], c) < R + 3: x['m'].pop(0)
            if ib:
                while x['m'] and math.dist(x['m'][-1], c) < R + 3: x['m'].pop()
        N[t] = c
        return True
    return False


def merge():
    n = 0; g = defaultdict(list)
    for k, e in enumerate(E):
        if e and e['a'] != e['b'] and not e['f'] & 14: g[min(e['a'], e['b']), max(e['a'], e['b'])].append(k)
    def far(p, q):
        def dist(x):
            b = 1e9
            for i in range(len(q) - 1):
                (ax, ay), (bx, by) = q[i], q[i+1]; dx, dy = bx-ax, by-ay; l = dx*dx+dy*dy or 1e-9
                t = max(0, min(1, ((x[0]-ax)*dx+(x[1]-ay)*dy)/l)); b = min(b, math.hypot(ax+dx*t-x[0], ay+dy*t-x[1]))
            return b
        return max([dist(x) for x in p] + [dist([(p[i][0]+p[i+1][0])/2, (p[i][1]+p[i+1][1])/2]) for i in range(len(p)-1)])
    for ks in g.values():
        ks.sort(key=lambda k: (E[k]['c'], E[k]['f'], length(E[k])))
        for i, k in enumerate(ks):
            if not E[k]: continue
            for l in ks[i+1:]:
                if not E[l] or max(far(pts(E[l]), pts(E[k])), far(pts(E[k]), pts(E[l]))) > SEP: continue
                if E[k]['f'] == 1 and not (E[l]['f'] == 1 and E[l]['a'] == E[k]['a']): E[k]['f'] = 0
                if E[k]['n'] < 0: E[k]['n'] = E[l]['n']
                alias[l] = k; E[l] = None; n += 1
    return n


def spread():
    """due strade affiancate che si coprono (carreggiate troppo vicine) si allontanano fino a toccarsi appena"""
    W = [19, 13, 12, 10.5, 9, 7]; H = [d['H'][0] / 10, d['H'][1] / 10]
    hw = lambda e: W[e['c']] * (.62 if e['f'] & 3 == 1 else .72 if e['f'] & 2 else 1) / 2
    fixn = {v for e in E if e and e['f'] & 14 for v in (e['a'], e['b'])}
    P = {}
    for k, e in enumerate(E):
        if not e: continue
        p = pts(e); q = [p[0]]
        for i in range(1, len(p)):
            m = max(1, math.ceil(math.dist(p[i-1], p[i]) / 8))
            q += [[p[i-1][0] + (p[i][0]-p[i-1][0])*t/m, p[i-1][1] + (p[i][1]-p[i-1][1])*t/m] for t in range(1, m+1)]
        P[k] = q
    P0 = {k: [r[:] for r in q] for k, q in P.items()}; N0 = [r[:] for r in N]; moved = set()
    for it in range(40):
        g = defaultdict(list)
        for k, q in P.items():
            for i in range(len(q) - 1): g[int((q[i][0]+q[i+1][0]) // 40), int((q[i][1]+q[i+1][1]) // 40)].append((k, i))
        push = defaultdict(lambda: [0, 0, 0]); worst = 0
        for k, q in P.items():
            e = E[k]
            if e['f'] & 14: continue
            for i, x in enumerate(q):
                if math.dist(x, H) < 160: continue
                cx, cy = int(2*x[0] // 40), int(2*x[1] // 40); best = None
                for a in (-1, 0, 1):
                    for b in (-1, 0, 1):
                        for l, j in g.get((cx+a, cy+b), ()):
                            if l == k or E[l]['f'] & 12: continue
                            sh = {e['a'], e['b']} & {E[l]['a'], E[l]['b']}; need = hw(e) + hw(E[l]) + .2
                            if any(math.dist(x, N[n]) < need + 10 for n in sh): continue
                            (ax, ay), (bx, by) = P[l][j], P[l][j+1]; dx, dy = bx-ax, by-ay; L = dx*dx+dy*dy or 1e-9
                            t = max(0, min(1, ((x[0]-ax)*dx+(x[1]-ay)*dy)/L)); u, v = x[0]-ax-dx*t, x[1]-ay-dy*t; D = math.hypot(u, v)
                            if .5 < D < need and (best is None or need - D > best[0]): best = (need - D, u / D, v / D)
                if best:
                    worst = max(worst, best[0]); n = e['a'] if i == 0 else e['b'] if i == len(q)-1 else None
                    r = push[('n', n) if n is not None else (k, i)]; r[0] += best[1]*best[0]*.3; r[1] += best[2]*best[0]*.3; r[2] += 1
        if not push: break
        for key, (u, v, c) in push.items():
            if key[0] == 'n':
                n = key[1]
                if n in fixn: continue
                z = [N[n][0]+u/c, N[n][1]+v/c]
                if math.dist(z, N0[n]) < 4: N[n] = z
            else:
                k, i = key; z = [P[k][i][0]+u/c, P[k][i][1]+v/c]; moved.add(k)
                if math.dist(z, P0[k][i]) < 5: P[k][i] = z
        for k, q in P.items():
            q[0], q[-1] = N[E[k]['a']][:], N[E[k]['b']][:]
            if k in moved:      # niente seghettature: gli spostamenti si stendono sui punti vicini
                dl = [(q[i][0]-P0[k][i][0], q[i][1]-P0[k][i][1]) for i in range(len(q))]
                for i in range(1, len(q)-1):
                    for c in (0, 1): q[i][c] = P0[k][i][c] + dl[i-1][c]*.25 + dl[i][c]*.5 + dl[i+1][c]*.25
    def slim(q):                # via i punti che non servono (sotto i 25 cm di scarto)
        if len(q) < 3: return q
        (ax, ay), (bx, by) = q[0], q[-1]; L = math.hypot(bx-ax, by-ay) or 1e-9
        far = [abs((x-ax)*(by-ay)-(y-ay)*(bx-ax))/L if L > .1 else math.hypot(x-ax, y-ay) for x, y in q[1:-1]]; m = max(range(len(far)), key=far.__getitem__)
        return [q[0], q[-1]] if far[m] < .25 else slim(q[:m+2])[:-1] + slim(q[m+1:])
    for k in moved: E[k]['m'] = slim(P[k])[1:-1]
    return len(moved)


ns = 0
while split_crossings(): ns += 1
n0 = len(E); nc = 0
while contract(): nc += 1
nm = merge()
mv = spread()
used = sorted({v for e in E if e for v in (e['a'], e['b'])}); vi = {v: i for i, v in enumerate(used)}
new = {}; out = []
for k, e in enumerate(E):
    if not e: continue
    new[k] = len(out); r = [vi[e['a']], vi[e['b']], e['c'], e['f'], e['n']]; m = [round(c * 10) for q in e['m'] for c in q]
    out.append(r + [m] if m else r)
def res(k):
    while k is not None and k not in new: k = alias.get(k)
    return None if k is None else new[k]
S = []
for s in d['S']:
    q = sorted({r for r in map(res, s[3]) if r is not None})
    if q: S.append([s[0], s[1], s[2], q])
    else: print('via senza più tratti:', d['names'][s[0]])
d['N'] = [round(c * 10) for v in used for c in N[v]]; d['E'] = out; d['S'] = S
json.dump(d, open(sys.argv[2], 'w'), ensure_ascii=False, separators=(',', ':'))
print('incroci aggiunti', ns, '· isolette tolte', nc, '· doppioni uniti', nm, '· affiancate spostate', mv, '· tratti', n0, '->', len(out), '· vie', len(S))
