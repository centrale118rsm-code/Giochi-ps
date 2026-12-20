#!/usr/bin/env python3
"""Strada alternativa a Overpass: scarica le strade di San Marino da Overture Maps (dati OpenStreetMap
ridistribuiti su Amazon S3, pubblici) e le riscrive nel formato JSON di Overpass, così
build_strade.py funziona uguale.

Serve quando overpass-api.de non risponde (dal cloud di Claude il 20/12/2026 chiudeva la connessione).

Uso:
  python3 tools/strade/overture_to_osm.py /tmp/sm.json            # scarica e converte
  python3 tools/strade/build_strade.py /tmp/sm.json derby/strade-sm.json

Richiede pyarrow e shapely (pip install pyarrow shapely).
Dati © OpenStreetMap contributors (ODbL), tramite Overture Maps Foundation.
"""
import json, math, os, sys
import pyarrow.fs as pfs, pyarrow.dataset as ds
from shapely import wkb
from shapely.geometry import Point

RELEASE = os.environ.get('OVERTURE_RELEASE', '2026-12-16.0')
BBOX = (12.40, 43.89, 12.52, 43.995)
PS = (43.95025, 12.45623)  # Pronto Soccorso dell'Ospedale di Stato (Cailungo)

HW = {'motorway': 'motorway', 'trunk': 'trunk', 'primary': 'primary', 'secondary': 'secondary',
      'tertiary': 'tertiary', 'residential': 'residential', 'unclassified': 'unclassified',
      'living_street': 'living_street', 'unknown': 'unclassified'}


def load(theme, typ):
    cache = f'/tmp/ov_{typ}.parquet'
    if os.path.exists(cache):
        import pyarrow.parquet as pq
        return pq.read_table(cache).to_pylist()
    proxy = os.environ.get('HTTPS_PROXY') or os.environ.get('https_proxy')
    kw = {'proxy_options': proxy} if proxy else {}
    s3 = pfs.S3FileSystem(anonymous=True, region='us-west-2', **kw)
    d = ds.dataset(f'overturemaps-us-west-2/release/{RELEASE}/theme={theme}/type={typ}/', filesystem=s3, format='parquet')
    x0, y0, x1, y1 = BBOX
    f = (ds.field('bbox', 'xmin') < x1) & (ds.field('bbox', 'xmax') > x0) & (ds.field('bbox', 'ymin') < y1) & (ds.field('bbox', 'ymax') > y0)
    t = d.to_table(filter=f)
    import pyarrow.parquet as pq
    pq.write_table(t, cache)
    return t.to_pylist()


def name(r):
    return ((r.get('names') or {}).get('primary') or '').strip()


def main(dst):
    divs = load('divisions', 'division_area')
    sm = [wkb.loads(r['geometry']) for r in divs if r['subtype'] == 'country' and r['country'] == 'SM' and r['class'] == 'land'][0]
    smb = sm.buffer(0.0015)  # ~150 m: tiene le rotonde sul confine
    els = []
    nid = [10 ** 12]

    def new_id():
        nid[0] += 1
        return nid[0]

    # ── strade ──
    conn_id = {}
    segs = load('transportation', 'segment')
    for r in segs:
        g = None
        if r['subtype'] == 'road' and r['class'] == 'service' and r['subclass'] in (None, 'alley'):
            # viali dell'Ospedale (Via Vittorio Scialoja, ingresso del Pronto Soccorso): servono per arrivare al PS
            g = wkb.loads(r['geometry'])
            if g.distance(Point(PS[1], PS[0])) > 0.0035:
                continue
            r = dict(r, **{'class': 'living_street'})
        elif r['subtype'] != 'road' or r['class'] not in HW or r['subclass'] in ('driveway', 'parking_aisle'):
            continue
        g = g or wkb.loads(r['geometry'])
        if not smb.intersects(g):
            continue
        pts = list(g.coords)
        L = g.length or 1e-12
        cum = [0.0]
        for a, b in zip(pts, pts[1:]):
            cum.append(cum[-1] + math.dist(a, b))
        ids = [None] * len(pts)
        for c in r['connectors'] or []:
            at = c['at'] * L
            i = min(range(len(pts)), key=lambda k: abs(cum[k] - at))
            ids[i] = conn_id.setdefault(c['connector_id'], new_id())
        ids = [i or new_id() for i in ids]
        tags = {'highway': HW[r['class']]}
        nm = name(r)
        if nm: tags['name'] = nm
        fl = set()
        for f in r['road_flags'] or []:
            fl.update(f['values'])
        if 'is_tunnel' in fl: tags['tunnel'] = 'yes'
        if 'is_bridge' in fl: tags['bridge'] = 'yes'
        if 'is_link' in fl and tags['highway'] in ('primary', 'secondary', 'tertiary', 'trunk', 'motorway'):
            tags['highway'] += '_link'
        for a in r['access_restrictions'] or []:
            w = a.get('when') or {}
            if a['access_type'] == 'denied' and not w.get('mode') and not w.get('using') and not w.get('vehicle') and not a.get('between'):
                if w.get('heading') == 'backward': tags['oneway'] = 'yes'
                elif w.get('heading') == 'forward': tags['oneway'] = '-1'
                elif not w.get('heading') and not w.get('during'): tags['access'] = 'no'
            if a['access_type'] == 'allowed' and 'as_private' in (w.get('recognized') or []):
                tags['access'] = 'private'
        osm = next((x['record_id'].split('@')[0] for x in (r['sources'] or []) if x.get('dataset') == 'OpenStreetMap'), None)
        els.append({'type': 'way', 'id': new_id(), 'osm': osm, 'nodes': ids, 'tags': tags,
                    'geometry': [{'lat': y, 'lon': x} for x, y in pts]})

    # rotonde: Overture non le segna e quasi sempre perde anche il senso unico.
    # 1) vie OSM chiuse ad anello, corte e tonde → rotonda, senso antiorario
    ways = [e for e in els if e['type'] == 'way']
    KX0 = math.cos(math.radians(43.94)) * 111320.0; KY0 = 110540.0
    by_osm = {}
    for w in ways:
        by_osm.setdefault(w.get('osm'), []).append(w)
    rings = 0
    for oid, ws in by_osm.items():
        if not oid: continue
        ends = {}
        pts = []; per = 0
        for w in ws:
            g = w['geometry']
            for e in (g[0], g[-1]):
                k = (round(e['lat'], 7), round(e['lon'], 7)); ends[k] = ends.get(k, 0) + 1
            xy = [(q['lon'] * KX0, q['lat'] * KY0) for q in g]
            pts += xy; per += sum(math.dist(a, b) for a, b in zip(xy, xy[1:]))
        if not all(v % 2 == 0 for v in ends.values()) or not 20 < per < 500:
            continue
        cx = sum(q[0] for q in pts) / len(pts); cy = sum(q[1] for q in pts) / len(pts)
        ds = [math.hypot(q[0] - cx, q[1] - cy) for q in pts]; m = sum(ds) / len(ds)
        if (sum((d - m) ** 2 for d in ds) / len(ds)) ** .5 / m > 0.25:
            continue
        rings += 1
        for w in ws:
            g = w['geometry']; a = (g[0]['lon'] * KX0 - cx, g[0]['lat'] * KY0 - cy); b = (g[-1]['lon'] * KX0 - cx, g[-1]['lat'] * KY0 - cy)
            ccw = a[0] * b[1] - a[1] * b[0] > 0
            w['tags']['junction'] = 'roundabout'; w['tags']['oneway'] = 'yes' if ccw else '-1'
    # 2) anelli corti di sensi unici fatti da più vie
    start = {}
    for i, w in enumerate(ways):
        if w['tags'].get('oneway') == 'yes':
            start.setdefault(w['nodes'][0], []).append(i)
    KX = math.cos(math.radians(43.94)) * 111320.0; KY = 110540.0
    def xy(g): return (g['lon'] * KX, g['lat'] * KY)
    def wlen(w):
        p = [xy(g) for g in w['geometry']]
        return sum(math.dist(a, b) for a, b in zip(p, p[1:]))
    rb = set()
    for i, w in enumerate(ways):
        if w['tags'].get('oneway') != 'yes' or i in rb:
            continue
        # segue i sensi unici finché torna al punto di partenza (max 10 pezzi, 450 m)
        best = None
        stack = [(i, [i], wlen(w))]
        while stack:
            j, path, tot = stack.pop()
            end = ways[j]['nodes'][-1]
            if end == w['nodes'][0] and len(path) >= 1 and (len(path) > 1 or ways[j]['nodes'][0] == end):
                best = path; break
            if len(path) >= 10 or tot > 450:
                continue
            for k in start.get(end, []):
                if k not in path:
                    stack.append((k, path + [k], tot + wlen(ways[k])))
        if not best:
            continue
        ring = [xy(g) for k in best for g in ways[k]['geometry']]
        per = sum(wlen(ways[k]) for k in best)
        area = abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(ring, ring[1:] + ring[:1]))) / 2
        if per < 25 or per > 450 or area / (per * per / (4 * math.pi)) < 0.55:
            continue
        rb.update(best)
    for k in rb:
        ways[k]['tags']['junction'] = 'roundabout'

    # ── castelli ──
    for r in divs:
        if r['country'] == 'SM' and r['subtype'] == 'region' and r['class'] == 'land':
            g = wkb.loads(r['geometry'])
            polys = list(g.geoms) if g.geom_type == 'MultiPolygon' else [g]
            els.append({'type': 'relation', 'id': new_id(), 'tags': {'boundary': 'administrative', 'admin_level': '8', 'name': name(r)},
                        'members': [{'type': 'way', 'role': 'outer', 'geometry': [{'lat': y, 'lon': x} for x, y in p.exterior.coords]} for p in polys]})

    # ── località ──
    for r in load('divisions', 'division'):
        if r['country'] != 'SM' or r['subtype'] not in ('locality', 'neighborhood', 'macrohood'):
            continue
        p = wkb.loads(r['geometry'])
        kind = 'town' if r['subtype'] == 'locality' and name(r) in CAST else ('suburb' if r['subtype'] != 'locality' else 'hamlet')
        els.append({'type': 'node', 'id': new_id(), 'lat': p.y, 'lon': p.x, 'tags': {'place': kind, 'name': name(r)}})

    els.append({'type': 'node', 'id': new_id(), 'lat': PS[0], 'lon': PS[1], 'tags': {'amenity': 'hospital', 'name': 'Ospedale di Stato'}})

    # ── edifici (solo in San Marino) ──
    for r in load('buildings', 'building'):
        g = wkb.loads(r['geometry'])
        if g.geom_type != 'Polygon' or not sm.contains(g.centroid):
            continue
        tags = {'building': 'yes'}
        if r.get('height'): tags['height'] = str(round(r['height'], 1))
        if r.get('num_floors'): tags['building:levels'] = str(r['num_floors'])
        els.append({'type': 'way', 'id': new_id(), 'tags': tags, 'geometry': [{'lat': y, 'lon': x} for x, y in g.exterior.coords]})

    json.dump({'osm3s': {'timestamp_osm_base': 'Overture ' + RELEASE}, 'elements': els}, open(dst, 'w'))
    print('vie', len(ways), 'rotonde intere', rings, 'pezzi di rotonda in più', len(rb), 'elementi', len(els))


CAST = {'Acquaviva', 'Borgo Maggiore', 'Chiesanuova', 'Città di San Marino', 'Domagnano', 'Faetano',
        'Fiorentino', 'Montegiardino', 'Serravalle'}

if __name__ == '__main__':
    main(sys.argv[1])
