#!/usr/bin/env python3
"""Codice Rosso: trasforma le strade vere di San Marino (OpenStreetMap, via Overpass) nel file
derby/strade-sm.json che il gioco legge.

Uso:
  1) scarica i dati (serve accesso a overpass-api.de):
       curl -s https://overpass-api.de/api/interpreter --data-urlencode data@tools/strade/query.overpassql > /tmp/sm.json
  2) python3 tools/strade/build_strade.py /tmp/sm.json derby/strade-sm.json

Dati © OpenStreetMap contributors, licenza ODbL (https://www.openstreetmap.org/copyright).
Coordinate in decimetri, x verso est e y verso nord, dall'origine LAT0/LON0.
"""
import json, math, sys, heapq
from collections import defaultdict

LAT0, LON0 = 43.94, 12.46
KX = math.cos(math.radians(LAT0)) * 111320.0
KY = 110540.0

CLS = {  # classe della strada nel gioco: 0 superstrada, 1 principale, 2 secondaria, 3 terziaria, 4 comunale, 5 vicolo
    'motorway': 0, 'trunk': 0, 'motorway_link': 1, 'trunk_link': 1,
    'primary': 1, 'primary_link': 2, 'secondary': 2, 'secondary_link': 3,
    'tertiary': 3, 'tertiary_link': 3, 'unclassified': 4, 'residential': 4, 'living_street': 5,
}
CASTELLI = ['Città di San Marino', 'Acquaviva', 'Borgo Maggiore', 'Chiesanuova', 'Domagnano',
            'Faetano', 'Fiorentino', 'Montegiardino', 'Serravalle']
SHORT = {'Città di San Marino': 'Città', 'San Marino': 'Città'}


def proj(lat, lon):
    return ((lon - LON0) * KX, (lat - LAT0) * KY)


def simplify(pts, tol):
    """Douglas-Peucker su lista di (x,y)."""
    if len(pts) < 3:
        return pts
    keep = [False] * len(pts)
    keep[0] = keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        a, b = stack.pop()
        ax, ay = pts[a]; bx, by = pts[b]
        dx, dy = bx - ax, by - ay
        L = math.hypot(dx, dy) or 1e-9
        best, bi = -1, -1
        for i in range(a + 1, b):
            px, py = pts[i]
            d = abs(dx * (ay - py) - dy * (ax - px)) / L
            if d > best:
                best, bi = d, i
        if best > tol:
            keep[bi] = True
            stack += [(a, bi), (bi, b)]
    return [p for p, k in zip(pts, keep) if k]


def pip(x, y, poly):
    ins = False
    j = len(poly) - 1
    for i in range(len(poly)):
        xi, yi = poly[i]; xj, yj = poly[j]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi + 1e-12) + xi:
            ins = not ins
        j = i
    return ins


def rings_of_relation(rel):
    """Unisce i pezzi 'outer' di un confine in anelli chiusi."""
    segs = [[proj(p['lat'], p['lon']) for p in m['geometry']] for m in rel.get('members', [])
            if m.get('type') == 'way' and m.get('role', 'outer') in ('outer', '') and m.get('geometry')]
    rings = []
    while segs:
        ring = segs.pop(0)
        changed = True
        while changed and math.dist(ring[0], ring[-1]) > 1:
            changed = False
            for i, s in enumerate(segs):
                if math.dist(ring[-1], s[0]) < 1: ring += s[1:]
                elif math.dist(ring[-1], s[-1]) < 1: ring += s[::-1][1:]
                elif math.dist(ring[0], s[-1]) < 1: ring = s[:-1] + ring
                elif math.dist(ring[0], s[0]) < 1: ring = s[::-1][:-1] + ring
                else: continue
                segs.pop(i); changed = True; break
        rings.append(ring)
    return rings


def main(src, dst):
    data = json.load(open(src))
    els = data['elements']
    ways = [e for e in els if e['type'] == 'way' and e.get('tags', {}).get('highway') in CLS and e.get('geometry')]
    bld = [e for e in els if e['type'] == 'way' and 'building' in e.get('tags', {}) and e.get('geometry')]
    rels = [e for e in els if e['type'] == 'relation' and e.get('tags', {}).get('admin_level') == '8']
    places = [e for e in els if e['type'] == 'node' and 'place' in e.get('tags', {}) and e['tags'].get('name')]
    hosp = [e for e in els if e.get('tags', {}).get('amenity') == 'hospital']

    # ── grafo: si spezza ogni via nei nodi condivisi ──
    coord, use = {}, defaultdict(int)
    for w in ways:
        for nid, g in zip(w['nodes'], w['geometry']):
            coord[nid] = proj(g['lat'], g['lon'])
        for nid in w['nodes']:
            use[nid] += 1
        use[w['nodes'][0]] += 1; use[w['nodes'][-1]] += 1
    names, name_ix = [], {}
    raw = []  # (n0, n1, [nids], cls, flags, name_ix)
    for w in ways:
        t = w['tags']; ns = w['nodes']
        if t.get('area') == 'yes' or t.get('access') in ('private', 'no'):
            continue
        rb = t.get('junction') in ('roundabout', 'circular')
        ow = t.get('oneway')
        flags = 0
        if rb or ow in ('yes', '1', 'true') or t.get('highway') in ('motorway',):
            flags |= 1
        if ow == '-1':
            flags |= 1; ns = ns[::-1]
        if rb: flags |= 2
        if t.get('tunnel') in ('yes', 'building_passage'): flags |= 4
        if t.get('bridge') == 'yes': flags |= 8
        nm = t.get('name') or t.get('ref') or ''
        if nm and nm not in name_ix:
            name_ix[nm] = len(names); names.append(nm)
        ni = name_ix.get(nm, -1)
        cur = [ns[0]]
        for nid in ns[1:]:
            cur.append(nid)
            if use[nid] > 1 and nid != ns[-1]:
                raw.append((cur[0], cur[-1], cur, CLS[t['highway']], flags, ni)); cur = [nid]
        if len(cur) > 1:
            raw.append((cur[0], cur[-1], cur, CLS[t['highway']], flags, ni))
    raw = [r for r in raw if r[0] != r[1] or len(r[2]) > 3]

    # componente fortemente connessa più grande (così si arriva sempre ovunque)
    out = defaultdict(list); inn = defaultdict(list)
    for a, b, _, _, f, _ in raw:
        out[a].append(b); inn[b].append(a)
        if not f & 1: out[b].append(a); inn[a].append(b)
    nodes_all = list(set([r[0] for r in raw] + [r[1] for r in raw]))
    order, seen = [], set()
    for s in nodes_all:  # Kosaraju iterativo
        if s in seen: continue
        stack = [(s, iter(out[s]))]; seen.add(s)
        while stack:
            v, it = stack[-1]
            for u in it:
                if u not in seen:
                    seen.add(u); stack.append((u, iter(out[u]))); break
            else:
                stack.pop(); order.append(v)
    comp, cid = {}, 0
    for s in reversed(order):
        if s in comp: continue
        st = [s]; comp[s] = cid
        while st:
            v = st.pop()
            for u in inn[v]:
                if u not in comp: comp[u] = cid; st.append(u)
        cid += 1
    sizes = defaultdict(int)
    for v in comp.values(): sizes[v] += 1
    big = max(sizes, key=sizes.get)
    raw = [r for r in raw if comp.get(r[0]) == big and comp.get(r[1]) == big]

    # fonde i nodi con due soli rami (stessa via che continua): meno incroci finti
    def key(r): return (r[3], r[4] & 3, r[5])
    changed = True
    while changed:
        changed = False
        inc = defaultdict(list)
        for i, r in enumerate(raw):
            inc[r[0]].append(i); inc[r[1]].append(i)
        dirty = set()
        for nid, lst in inc.items():
            if len(lst) != 2 or lst[0] == lst[1] or lst[0] in dirty or lst[1] in dirty: continue
            i, j = lst; ri, rj = raw[i], raw[j]
            if key(ri) != key(rj): continue
            ow = ri[4] & 1
            if ri[1] == nid and rj[0] == nid: m = (ri[0], rj[1], ri[2] + rj[2][1:])
            elif rj[1] == nid and ri[0] == nid: m = (rj[0], ri[1], rj[2] + ri[2][1:])
            elif not ow and ri[1] == nid and rj[1] == nid: m = (ri[0], rj[0], ri[2] + rj[2][::-1][1:])
            elif not ow and ri[0] == nid and rj[0] == nid: m = (ri[1], rj[1], ri[2][::-1] + rj[2][1:])
            else: continue
            if m[0] == m[1]: continue
            raw[i] = (m[0], m[1], m[2], ri[3], ri[4] | (rj[4] & 12), ri[5]); raw[j] = None
            dirty.update((i, j)); changed = True
        raw = [r for r in raw if r is not None]

    nid_ix, N = {}, []
    def nix(n):
        if n not in nid_ix:
            nid_ix[n] = len(N) // 2; x, y = coord[n]; N.extend([round(x * 10), round(y * 10)])
        return nid_ix[n]
    E = []
    for a, b, nids, c, f, ni in raw:
        pts = simplify([coord[n] for n in nids], 0.8 if f & 2 else 1.5)
        mid = [v for p in pts[1:-1] for v in (round(p[0] * 10), round(p[1] * 10))]
        E.append([nix(a), nix(b), c, f, ni, mid])

    # ── castelli (confini) e località (place) per le chiamate ──
    cast = []
    for r in rels:
        nm = r['tags'].get('name', '')
        nm = SHORT.get(nm, nm)
        rings = rings_of_relation(r)
        if not rings: continue
        ring = max(rings, key=len)
        cx = sum(p[0] for p in ring) / len(ring); cy = sum(p[1] for p in ring) / len(ring)
        cast.append((nm, rings, cx, cy))
    def castello(x, y):
        for nm, rings, _, _ in cast:
            if any(pip(x, y, rg) for rg in rings): return nm
        return ''
    pl = [(e['tags']['name'], *proj(e['lat'], e['lon']), e['tags']['place']) for e in places]
    # centro del castello: il suo nodo place (town/village) se c'è, se no il baricentro
    C = []
    for nm, rings, cx, cy in cast:
        p = [q for q in pl if q[3] in ('town', 'village', 'city') and (SHORT.get(q[0], q[0]) == nm or q[0] == nm)]
        if p: cx, cy = p[0][1], p[0][2]
        C.append([nm, round(cx * 10), round(cy * 10)])
    cix = {c[0]: i for i, c in enumerate(C)}
    def localita(x, y):
        best, bd = '', 900.0
        for nm, px, py, kind in pl:
            if kind in ('city',): continue
            d = math.hypot(px - x, py - y)
            if d < bd: best, bd = nm, d
        return best

    # vie per le chiamate: [nome, castello, località, [indici dei tratti]]
    by_name = defaultdict(list)
    for i, e in enumerate(E):
        if e[4] >= 0 and not e[3] & 2 and e[2] >= 2:
            by_name[e[4]].append(i)
    S = []
    for ni, eis in sorted(by_name.items()):
        nm = names[ni]
        if not any(nm.lower().startswith(p) for p in ('via ', 'viale ', 'strada ', 'piazza ', 'piazzale ', 'contrada ', 'salita ', 'vicolo ', 'largo ')):
            continue
        tot = 0; mx = my = 0
        for i in eis:
            a, b = E[i][0], E[i][1]
            ax, ay, bx, by = N[2 * a] / 10, N[2 * a + 1] / 10, N[2 * b] / 10, N[2 * b + 1] / 10
            L = math.hypot(bx - ax, by - ay); tot += L; mx += (ax + bx) / 2 * L; my += (ay + by) / 2 * L
        if tot < 60: continue
        mx /= tot; my /= tot
        S.append([ni, cix.get(castello(mx, my), -1), localita(mx, my), eis])

    H = None
    if hosp:
        h = hosp[0]; c = h.get('center') or h
        H = [round(v * 10) for v in proj(c['lat'], c['lon'])]

    B = []
    for w in bld:
        pts = simplify([proj(g['lat'], g['lon']) for g in w['geometry']][:-1], 0.6)
        if len(pts) < 3: continue
        t = w['tags']
        try: lv = float(t.get('building:levels', '0'))
        except ValueError: lv = 0
        try: h = float(str(t.get('height', '0')).replace('m', ''))
        except ValueError: h = 0
        h = h or (lv * 3.1 if lv else 0) or 0
        B.append([round(h * 10)] + [v for p in pts for v in (round(p[0] * 10), round(p[1] * 10))])

    res = {'v': 1, 'src': '© OpenStreetMap contributors (ODbL)', 'date': data.get('osm3s', {}).get('timestamp_osm_base', ''),
           'o': [LAT0, LON0], 'N': N, 'E': E, 'names': names, 'S': S, 'C': C, 'H': H, 'B': B}
    json.dump(res, open(dst, 'w'), separators=(',', ':'), ensure_ascii=False)
    print('nodi', len(N) // 2, 'tratti', len(E), 'vie chiamata', len(S), 'castelli', len(C), 'edifici', len(B), 'ospedale', H)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
