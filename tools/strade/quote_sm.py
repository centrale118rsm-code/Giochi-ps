"""Quote vere di San Marino per Codice Rosso (salite e discese).

Scarica le mattonelle 'terrarium' (elevation-tiles-prod su AWS, dati pubblici: SRTM/EU-DEM ecc.)
e scrive derby/quote-sm.png: griglia ogni D metri nelle stesse coordinate di strade-sm.json
(x est, y nord, metri dall'origine LAT0/LON0). Ogni pixel: R*256+G = quota in decimetri.
Riga 0 = nord (y massimo). Il gioco legge X0, Y0, D, W, H dalla prima riga di testo del file .json accanto.
"""
import io, json, math, os, sys, urllib.request
from PIL import Image
LAT0, LON0 = 43.94, 12.46
KX = math.cos(math.radians(LAT0)) * 111320.0
KY = 110540.0
Z = 14
D = 25
X0, X1, Y0, Y1 = -5300, 5700, -5800, 6600
here = os.path.dirname(os.path.abspath(__file__))
out = os.path.join(here, '..', '..', 'derby')
cache = '/tmp/dem'; os.makedirs(cache, exist_ok=True)

def tile_xy(lat, lon):
    n = 2 ** Z
    x = (lon + 180) / 360 * n
    y = (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n
    return x * 256, y * 256

tiles = {}
def tile(tx, ty):
    if (tx, ty) not in tiles:
        p = f'{cache}/{Z}_{tx}_{ty}.png'
        if not os.path.exists(p):
            u = f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{tx}/{ty}.png'
            open(p, 'wb').write(urllib.request.urlopen(u, timeout=60).read())
        tiles[(tx, ty)] = Image.open(p).convert('RGB').load()
    return tiles[(tx, ty)]

def hpx(px, py):
    tx, ty = int(px // 256), int(py // 256)
    r, g, b = tile(tx, ty)[int(px) % 256, int(py) % 256]
    return r * 256 + g + b / 256 - 32768

def h(x, y):
    lat, lon = LAT0 + y / KY, LON0 + x / KX
    fx, fy = tile_xy(lat, lon)
    fx -= 0.5; fy -= 0.5
    ix, iy = math.floor(fx), math.floor(fy); ax, ay = fx - ix, fy - iy
    return ((hpx(ix, iy) * (1 - ax) + hpx(ix + 1, iy) * ax) * (1 - ay) +
            (hpx(ix, iy + 1) * (1 - ax) + hpx(ix + 1, iy + 1) * ax) * ay)

W, H = (X1 - X0) // D + 1, (Y1 - Y0) // D + 1
img = Image.new('RGB', (W, H))
px = img.load(); lo, hi = 1e9, -1e9
for j in range(H):
    y = Y1 - j * D
    for i in range(W):
        v = max(0, h(X0 + i * D, y)); lo, hi = min(lo, v), max(hi, v)
        q = int(round(v * 10)); px[i, j] = (q >> 8, q & 255, 0)
img.save(os.path.join(out, 'quote-sm.png'))
json.dump({'x0': X0, 'y1': Y1, 'd': D, 'w': W, 'h': H, 'src': 'Mapzen/AWS Terrain Tiles (SRTM, EU-DEM e altri, pubblico dominio / CC-BY)'},
          open(os.path.join(out, 'quote-sm.json'), 'w'))
print(W, H, round(lo), round(hi), len(tiles), 'mattonelle')
