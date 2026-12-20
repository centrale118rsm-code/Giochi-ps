"""Posti dove nascondere i pezzi rari di Codice Rosso: parcheggi, parchi, piazze, benzinai, officine,
ricambi, stadi (luoghi Overture/OSM) e parcheggi ricavati dai viali di parcheggio (parking_aisle).
Usa i parquet già scaricati da overture_to_osm.py (/tmp/ov_*.parquet). Uscita: derby/posti-sm.json
{p: [[tipo, x_dm, y_dm, nome], ...], l: [[nome, x_dm, y_dm, tipo insegna], ...]} nello stesso sistema di strade-sm.json."""
import json, math, re, sys
import pyarrow.parquet as pq
from shapely import wkb
LAT0, LON0 = 43.94, 12.46
KX = math.cos(math.radians(LAT0)) * 111320.0
KY = 110540.0
def proj(lat, lon): return ((lon - LON0) * KX, (lat - LAT0) * KY)
KIND = {'parking': 'P', 'park': 'V', 'public_plaza': 'Q', 'gas_station': 'B', 'automotive_service': 'O',
        'vehicle_parts_store': 'R', 'auto_dealer': 'O', 'stadium_arena': 'S', 'sport_or_fitness_facility': 'S'}
divs = pq.read_table('/tmp/ov_division_area.parquet').to_pylist()
sm = [wkb.loads(r['geometry']) for r in divs if r['subtype'] == 'country' and r['country'] == 'SM' and r['class'] == 'land'][0]
smb = sm.buffer(0.0015)
out = []
for r in pq.read_table('/tmp/ov_place.parquet').to_pylist():
    k = KIND.get(r['basic_category'])
    if not k: continue
    g = wkb.loads(r['geometry'])
    if not sm.contains(g): continue
    n = ((r.get('names') or {}).get('primary') or '')[:40]
    x, y = proj(g.y, g.x); out.append([k, round(x * 10), round(y * 10), n])
for r in pq.read_table('/tmp/ov_segment.parquet').to_pylist():
    if r['class'] != 'service' or r['subclass'] != 'parking_aisle': continue
    g = wkb.loads(r['geometry']); c = g.centroid
    if not sm.contains(c): continue
    x, y = proj(c.y, c.x)
    if any(o[0] == 'P' and math.hypot(o[1] - x * 10, o[2] - y * 10) < 1200 for o in out): continue
    out.append(['P', round(x * 10), round(y * 10), ''])
# insegne delle attività vere da mostrare nel gioco (Mat 20/12: centri commerciali, Brico, ospedale…)
LMK = {'shopping_mall': 'M', 'gas_station': 'F', 'stadium_arena': 'S', 'hospital': 'H', 'warehouse_club_store': 'M'}
KEEP_H = ('Ospedale di Stato', 'Pronto Soccorso')
SKIP = ('Attitudine', 'ELECTRONICS', 'Dogana Alimentari')
lm = []
for r in pq.read_table('/tmp/ov_place.parquet').to_pylist():
    n = ((r.get('names') or {}).get('primary') or '').strip()
    k = LMK.get(r['basic_category'])
    if n.startswith('Superstore COAL') or n == 'Conad': k = 'M'
    if not k or not n or any(w in n for w in SKIP): continue
    if k == 'H' and 'Pronto Soccorso' not in n: continue   # il punto "Ospedale di Stato" nei dati è sbagliato: uso quello del PS
    if k == 'S' and not re.match(r'(Stadio|Campo Sportivo)', n): continue
    if k == 'F' and not re.match(r'(IP|Eni|Enilive|Tamoil|TotalErg|Q8|Forcellini|Commercio Petroli|Rovereta)', n): continue
    if k == 'M' and not re.search(r"(C'È|CÈ|Azzurro|Atlante|Outlet|Conad|COAL)", n): continue
    if (r.get('confidence') or 0) < (0.2 if k == 'M' else 0.45): continue
    g = wkb.loads(r['geometry'])
    if not smb.contains(g): continue
    x, y = proj(g.y, g.x)
    n = {'CÈ Centro commerciale': "C'È Centro Commerciale", 'Azzurro centro commerciale': 'Azzurro Shopping Center',
         'Pronto Soccorso Ospedale Di Stato': 'Ospedale di Stato · Pronto Soccorso', 'C\'È - Centro Commerciale San Marino': "C'È Centro Commerciale", 'Ospedale di Stato - San Marino': 'Ospedale di Stato',
         'Stazione di Servizio Tamoil - Metangas': 'Tamoil'}.get(n, n)
    if any(o[0] == n and k in 'MS' for o in lm): continue
    if any((o[0] == n or (o[3] == k and k == 'S')) and math.hypot(o[1] - x * 10, o[2] - y * 10) < 2500 for o in lm): continue
    lm.append([n, round(x * 10), round(y * 10), k])
# Brico io: Mat dice in Via Ranco (non è nei dati delle mappe)
R = json.load(open(sys.argv[2]))
ni = R['names'].index('Via Ranco'); best = None
for e in R['E']:
    if e[4] != ni: continue
    a, b = e[0], e[1]; L = math.hypot(R['N'][2*b]-R['N'][2*a], R['N'][2*b+1]-R['N'][2*a+1])
    if not best or L > best[0]: best = (L, (R['N'][2*a]+R['N'][2*b])/2, (R['N'][2*a+1]+R['N'][2*b+1])/2)
lm.append(['Brico io', round(best[1]), round(best[2]), 'B'])
json.dump({'p': out, 'l': lm}, open(sys.argv[1], 'w'), ensure_ascii=False, separators=(',', ':'))
import collections; print(len(out), collections.Counter(o[0] for o in out)); print(len(lm), [l[0] for l in lm])
