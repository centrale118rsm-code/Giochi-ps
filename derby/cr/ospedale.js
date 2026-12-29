// Ospedale di Stato di San Marino com'è davvero (foto di Mat 29/12): cinque torri con i tetti a padiglione, l'ala lunga dietro,
// l'ala inclinata a est, la pensilina a gradoni con l'insegna azzurra, il padiglione curvo sopra la rampa, il piazzale davanti.
// Coordinate in metri come il resto del gioco: x est, y nord (nella scena z = -y). Pianta vera OpenStreetMap.
const PI = Math.PI, lerp = (a, b, t) => a + (b - a) * t;

// torri da est a ovest: x0, x1, quota della gronda sopra F
const TORRI = [[-331, -312, 18.2], [-353.6, -334.6, 15.0], [-376.2, -357.2, 22.4], [-398.4, -379.4, 17.2], [-419, -401.6, 21.2]], TY0 = 1145.5, TY1 = 1166;
const DIETRO = [[-444.5, 1098], [-410, 1118], [-365, 1117.5], [-328, 1114], [-291, 1104.5]], EST = [[-257, 1168.5], [-278.3, 1089.5]];
const PENS = { x0: -377.8, x1: -354, y0: 1166, y1: 1191 };   // pensilina: sotto i primi metri si passa
const ZX0 = -420, ZX1 = -345, ZY0 = 1166, ZY1 = 1196;

// ── Pronto Soccorso (Mat 29/12): è dentro il padiglione curvo. Via La Toscana (senso unico) entra da ovest, ci gira dentro ed esce a est ──
export const PS = { x: -327.9, y: 1174.7 };
const SX0 = -342.5, SX1 = -312.5, SY0 = 1160, PIANO = x => -51.41 + .033 * (x + 327.9), SOFF = 4.35;   // pavimento in lieve salita come la strada, soffitto
const FRONTE = []; for(let i = 0; i <= 15; i++) { const t = i / 15 * 2 - 1; FRONTE.push([-325.5 + t * 7.5, 1179.7 + 3.6 * t * t]); }   // vetrata concava, 5 campate
const STANZA = [[SX0, SY0], [SX1, SY0], [SX1, 1171], ...FRONTE.slice().reverse(), [SX0, 1176.5]];
const TETTO = [[SX0, 1166], [-343.6, 1181.5], [-334.2, 1186.4], ...FRONTE.map(([x, y]) => [x, y + 1.1]), [-316.8, 1185.6], [-307.6, 1179.6], [-311.4, 1166]];   // bordo della copertura, sporge sui due ingressi
const PILASTRI = [[-343.3, 1181], [-334.4, 1185.6], [-316.8, 1184.8], [-307.8, 1179]];
const dentroP = (l, x, y) => { let d = false; for(let i = 0, j = l.length - 1; i < l.length; j = i++) { const [xi, yi] = l[i], [xj, yj] = l[j]; if((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) d = !d; } return d; };
const segD = (a, b, x, y) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(a[0] + dx * t - x, a[1] + dy * t - y); };
const PARETI = [[[SX0, 1176.5], [SX0, SY0]], [[SX0, SY0], [SX1, SY0]], [[SX1, SY0], [SX1, 1171]], ...FRONTE.slice(1).map((b, i) => [FRONTE[i], b])];
const POSTI = [0, 1, 2, 3, 4].map(i => { const a = 1.12; return { x: -337.2 + i * 5, y: 1164.3, hx: Math.cos(a), hy: Math.sin(a) }; });   // in fila contro il muro, muso verso l'uscita

// piazzale e sagome per gli urti (servono prima delle case e degli alberi)
export function zona({ roadClear }) {
  const NX = ZX1 - ZX0, NY = ZY1 - ZY0, ok = new Uint8Array(NX * NY);
  const pianta = (x, y) => (x > PENS.x0 && x < PENS.x1 && y < 1180.5) || y < ZY0 + .3;
  for(let j = 0; j < NY; j++) for(let i = 0; i < NX; i++) { const x = ZX0 + i + .5, y = ZY0 + j + .5; if(!pianta(x, y) && roadClear(x, y) > .1) ok[j * NX + i] = 1; }
  const cons = (l, w) => l.slice(1).map((b, i) => { const a = l[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / d * w / 2, ny = (b[0] - a[0]) / d * w / 2; return [[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]]; });
  const ret = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  const AUTO = [];   // auto in sosta: x, y, direzione, tipo, colore
  const COL = [0x1b1d22, 0xd9dbdd, 0x8d9399, 0x23324e, 0xf0efe9, 0x7c1c20, 0x2a2c30, 0xa9b0b6];
  const libera = (x, y) => { for(const [a, b] of [[-2.3, -1.1], [2.3, 1.1], [-2.3, 1.1], [2.3, -1.1]]) { const i = Math.floor(x + a - ZX0), j = Math.floor(y + b - ZY0); if(i < 0 || j < 0 || i >= NX || j >= NY || !ok[j * NX + i]) return false; } return true; };
  for(let y = 1169, n = 0; y < 1194; y += 2.75, n++) if(n !== 3 && libera(-348.4, y)) AUTO.push([-348.4, y, n % 3 ? 0 : PI, ['utilitaria', 'berlina', 'suv'][n % 3], COL[(n * 3) % 8]]);
  for(let x = -417.6, n = 0; x < -381; x += 2.9, n++) if(n % 5 !== 3) AUTO.push([x, 1169.4, n % 2 ? PI / 2 : -PI / 2, ['berlina', 'utilitaria', 'suv', 'utilitaria'][n % 4], COL[(n * 5 + 2) % 8]]);
  const muro = (a, b, w) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / d * w, ny = (b[0] - a[0]) / d * w; return [a, b, [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]]; };
  const sagome = [ret(-419, 1118, SX0 - 2.4, 1166), ret(SX0 - 2.4, 1118, -311.5, SY0), ret(SX0 - 2.4, SY0, SX0, 1176.5), ret(SX1, SY0, SX1 + .8, 1171), ...FRONTE.slice(1).map((b, i) => muro(FRONTE[i], b, .5)), ...cons(DIETRO, 14), ...cons(EST, 17.5), ret(PENS.x0, 1165, PENS.x1, 1180)];
  for(const [x, y] of PILASTRI) sagome.push(ret(x - .4, y - .4, x + .4, y + .4));
  for(const x of [PENS.x0 + .6, (PENS.x0 + PENS.x1) / 2, PENS.x1 - .6]) sagome.push(ret(x - .5, 1187.8, x + .5, 1189.2));
  for(const [x, y, a] of AUTO) { const c = Math.abs(Math.cos(a)) > .5; sagome.push(ret(x - (c ? 2.05 : .9), y - (c ? .9 : 2.05), x + (c ? 2.05 : .9), y + (c ? .9 : 2.05))); }
  // parcheggio vero nella curva di Via Scialoja: due aiuole con gli alberi in mezzo alle file (al posto del vecchio edificio)
  const PARK = [], VERDI = [], righe = [];
  const parcheggio = (inP) => { const ci = (x, y) => [[-1.4, -2.6], [1.4, -2.6], [-1.4, 2.6], [1.4, 2.6]].every(([a, b]) => inP(x + a, y + b) && roadClear(x + a, y + b) > 1.2); let n = 0;
    for(const [y, su] of [[1206.6, 1], [1218.4, -1], [1226.6, 1], [1238, -1]]) for(let x = -440; x < -352; x += 2.75) { if(!ci(x, y)) continue; righe.push([x, y]); n++; if((n * 7) % 11 < 3) continue; PARK.push([x, y, su * PI / 2 * (n % 3 ? 1 : -1), ['berlina', 'utilitaria', 'suv', 'utilitaria', 'berlina'][n % 5], COL[(n * 5 + 3) % 8]]); }
    for(let x = -436; x < -352; x += 7.2) if(ci(x, 1222.5)) VERDI.push([x, 1222.5]);
    for(const [x, y] of PARK) sagome.push(ret(x - .9, y - 2.05, x + .9, y + 2.05)); return PARK; };
  // la telecamera non passa le pareti: frazione della linea P→telecamera libera (1 = tutta)
  const vista = (px, py, cx, cy) => { let f = 1; const dx = cx - px, dy = cy - py; for(const [a, b] of PARETI) { const ux = b[0] - a[0], uy = b[1] - a[1], D = dx * uy - dy * ux; if(Math.abs(D) < 1e-9) continue; const t = ((a[0] - px) * uy - (a[1] - py) * ux) / D, u = ((a[0] - px) * dy - (a[1] - py) * dx) / D; if(t > 0 && t < f && u >= -.02 && u <= 1.02) f = t; } return f; };
  const stanza = (x, y) => x > -344 && x < -307 && y > SY0 - .1 && y < 1187 && dentroP(STANZA, x, y), coperto = (x, y) => x > -345 && x < -307 && y > SY0 && y < 1187 && (dentroP(STANZA, x, y) || dentroP(TETTO, x, y));
  // terreno spianato sotto il pavimento (anche un metro e mezzo oltre i muri, dove lo coprono fioriere e palazzo)
  const spiana = (x, y) => { if(x < -346 || x > -308 || y < 1156 || y > 1188) return null; if(stanza(x, y)) return PIANO(x); for(const [a, b] of PARETI) if(segD(a, b, x, y) < 1.3) return PIANO(x); return null; };
  const partenze = [-324, -332.5].map(x => { const y = x === -324 ? 1174.1 : 1175.6, a = x === -324 ? .08 : -.3; return { x, y, hx: Math.cos(a), hy: Math.sin(a) }; }); partenze.push({ ...POSTI[4] });
  return { ok, NX, NY, sagome, AUTO, PARK, VERDI, righe, parcheggio, stanza, coperto, spiana, vista, piano: x => PIANO(x) + .09, soffitto: x => PIANO(x) + SOFF, bays: partenze, parked: POSTI.slice(0, 4), arrivo: PS, inP: stanza, inL(x, y) { if(stanza(x, y)) return true; const i = Math.floor(x - ZX0), j = Math.floor(y - ZY0); return i >= 0 && j >= 0 && i < NX && j < NY && ok[j * NX + i] === 1; } };
}

export function monta(THREE, Z, C) {
  const { GH, lotZ, roadClear, asfalto, aniso } = C, g = new THREE.Group(), F = -49.8;
  const tela = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso || 4; return t; };
  let seme = 11; const rnd = () => (seme = seme * 16807 % 2147483647) / 2147483647;

  // ── facciata: 3 campate da 6,33 m per 4 piani da 3,4 m ──
  const CL = 19, PH = 13.6, fin = []; for(let r = 0; r < 4; r++) for(let c = 0; c < 3; c++) for(let k = 0; k < 4; k++) fin.push([c * 341.3 + 40 + k * 69, r * 256 + 84, 60, 98, rnd(), rnd()]);
  const mf = tela(1024, 1024, x => { x.fillStyle = '#b58570'; x.fillRect(0, 0, 1024, 1024); for(let i = 0; i < 9000; i++) { x.fillStyle = rnd() < .5 ? 'rgba(70,40,25,.05)' : 'rgba(255,235,220,.06)'; x.fillRect(rnd() * 1024, rnd() * 1024, 3, 2); }
    for(let r = 0; r < 4; r++) { const y = r * 256; x.fillStyle = '#e9e8e4'; x.fillRect(0, y, 1024, 46); x.fillStyle = 'rgba(40,30,40,.34)'; x.fillRect(0, y + 46, 1024, 7); }
    for(const [X, Y, w, h, a, b] of fin) { x.fillStyle = '#8d7364'; x.fillRect(X - 4, Y - 4, w + 8, h + 8); const v = x.createLinearGradient(0, Y, 0, Y + h); v.addColorStop(0, '#26323f'); v.addColorStop(1, '#3f5263'); x.fillStyle = v; x.fillRect(X, Y, w, h); x.fillStyle = '#eef0f0'; x.fillRect(X, Y, 4, h); x.fillRect(X + w - 4, Y, 4, h); x.fillRect(X + w / 2 - 2, Y, 4, h); x.fillRect(X, Y + h - 5, w, 5);
      const giu = a < .42 ? 1 : a < .75 ? .25 + b * .5 : 0; if(giu) { x.fillStyle = '#e4e6e6'; x.fillRect(X + 2, Y, w - 4, h * giu); x.fillStyle = 'rgba(60,70,80,.16)'; for(let q = 6; q < h * giu; q += 7) x.fillRect(X + 2, Y + q, w - 4, 1.6); } x.fillStyle = '#d8d6d0'; x.fillRect(X - 6, Y + h, w + 12, 6); }
    for(let c = 0; c < 3; c++) { const X = c * 341.3; x.fillStyle = '#efeeea'; x.fillRect(X, 0, 24, 1024); x.fillStyle = 'rgba(40,30,30,.28)'; x.fillRect(X + 24, 0, 5, 1024); } });
  const lf = tela(512, 512, x => { x.fillStyle = '#000'; x.fillRect(0, 0, 512, 512); for(const [X, Y, w, h, a, b] of fin) if(a >= .42 && b < .62) { const giu = a < .75 ? .25 + b * .5 : 0; x.fillStyle = b < .16 ? '#ffd9a0' : '#dfe9f4'; x.fillRect(X / 2 + 2, (Y + h * giu) / 2, w / 2 - 4, h * (1 - giu) / 2 - 3); } });
  const muroM = new THREE.MeshLambertMaterial({ map: mf, emissive: 0xffffff, emissiveMap: lf, side: THREE.DoubleSide }), coppi = tela(256, 256, x => { x.fillStyle = '#c4644a'; x.fillRect(0, 0, 256, 256); for(let r = 0; r < 16; r++) for(let c = 0; c < 16; c++) { const X = c * 16, Y = r * 16; x.fillStyle = `rgba(${rnd() < .5 ? '60,15,5' : '255,170,130'},${.05 + rnd() * .14})`; x.fillRect(X, Y, 16, 16); x.fillStyle = 'rgba(50,12,5,.32)'; x.fillRect(X, Y + 12, 16, 4); x.fillRect(X + 13, Y, 3, 16); } });
  const L = c => new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide }), tettoM = new THREE.MeshLambertMaterial({ map: coppi, side: THREE.DoubleSide }), bianco = L(0xe8e7e3), cemento = L(0xb3b0a6), scuro = L(0x33353a), mattone = L(0x7a4038), bruno = L(0x5d2f2f), vetro = new THREE.MeshLambertMaterial({ color: 0x1c2a36, emissive: 0x05090d, side: THREE.DoubleSide }), prato = L(0x3c5a2c);

  // ── raccoglitori: una mesh sola per materiale ──
  const M = new Map(), pezzo = m => M.get(m) || (M.set(m, { p: [], u: [] }), M.get(m));
  const quad = (m, a, b, c, d, u) => { const q = pezzo(m); for(const v of [a, b, c, a, c, d]) q.p.push(v[0], v[2], -v[1]); if(!u) u = [[0, 0], [1, 0], [1, 1], [0, 1]]; for(const k of [0, 1, 2, 0, 2, 3]) q.u.push(u[k][0], u[k][1]); };
  const tri = (m, a, b, c, u) => { const q = pezzo(m); for(const v of [a, b, c]) q.p.push(v[0], v[2], -v[1]); for(const k of [0, 1, 2]) q.u.push(u ? u[k][0] : 0, u ? u[k][1] : 0); };
  // muro da a a b, dal terreno a zt; la facciata è agganciata in alto
  const giu = (a, b) => Math.min(GH(a[0], a[1]), GH(b[0], b[1]), GH((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)) - 1.2;
  const muro = (m, a, b, zt, zb, u0) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if(zb == null) zb = giu(a, b); const n = Math.max(1, Math.round(l / 6.333)) / 3; u0 = u0 || 0; quad(m, [...a, zb], [...b, zb], [...b, zt], [...a, zt], [[u0, (zb - zt) / PH], [u0 + n, (zb - zt) / PH], [u0 + n, 0], [u0, 0]]); };
  const box = (m, x0, y0, z0, x1, y1, z1) => { const A = [x0, y0], B = [x1, y0], D = [x1, y1], E = [x0, y1]; for(const [a, b] of [[A, B], [B, D], [D, E], [E, A]]) quad(m, [...a, z0], [...b, z0], [...b, z1], [...a, z1]); quad(m, [...A, z1], [...B, z1], [...D, z1], [...E, z1]); quad(m, [...A, z0], [...B, z0], [...D, z0], [...E, z0]); };

  // torri: muri, cornicione bianco, tetto a padiglione, comignoli
  TORRI.forEach(([x0, x1, h], i) => { const zt = F + h, A = [x0, TY0], B = [x1, TY0], D = [x1, TY1], E = [x0, TY1]; const sopra = PIANO(-311) + SOFF + .06, tg = (p, q) => { const f = t => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)], T = [0, 1]; for(const [k, v] of [[0, SX0], [1, SY0]]) if((p[k] - v) * (q[k] - v) < 0) T.push((v - p[k]) / (q[k] - p[k])); T.sort((a, b) => a - b); for(let k = 0; k + 1 < T.length; k++) { const m = f((T[k] + T[k + 1]) / 2), in_ = m[0] > SX0 && m[1] > SY0; muro(muroM, f(T[k]), f(T[k + 1]), zt, in_ ? sopra : null, Math.round(T[k] * Math.hypot(q[0] - p[0], q[1] - p[1]) / 6.333) / 3); } }; for(const [a, b] of [[E, D], [D, B], [B, A], [A, E]]) tg(a, b); const o = .75; box(bianco, x0 - o, TY0 - o, zt, x1 + o, TY1 + o, zt + .75);
    const c = [(x0 + x1) / 2, (TY0 + TY1) / 2, zt + .75 + 4.1], q = [[x0 - o, TY1 + o, zt + .76], [x1 + o, TY1 + o, zt + .76], [x1 + o, TY0 - o, zt + .76], [x0 - o, TY0 - o, zt + .76]]; for(let k = 0; k < 4; k++) tri(tettoM, q[k], q[(k + 1) % 4], c, [[0, 0], [5, 0], [2.5, 3]]);
    box(mattone, c[0] + 2.4, c[1] - 1, zt + 2, c[0] + 3.4, c[1], zt + 5.2); if(i % 2 === 0) box(bianco, c[0] - 4.6, c[1] + 1.5, zt + 1.6, c[0] - 3.4, c[1] + 2.7, zt + 3.9); });
  // raccordi arretrati tra una torre e l'altra
  for(let i = 0; i < 4; i++) { const x1 = TORRI[i][0], x0 = TORRI[i + 1][1], zt = F + Math.min(TORRI[i][2], TORRI[i + 1][2]) - 1.2, y = TY1 - 3.2; muro(muroM, [x0, y], [x1, y], zt, i ? null : PIANO(-327) + SOFF + .1); quad(cemento, [x0, y, zt], [x1, y, zt], [x1, TY0, zt], [x0, TY0, zt]); }
  // corpo basso dietro le torri, con impianti sul tetto
  { const zt = F + 12.6, A = [-418.4, 1123], B = [-311.6, 1123], D = [-311.6, 1146], E = [-418.4, 1146]; for(const [a, b] of [[D, B], [B, A], [A, E]]) muro(muroM, a, b, zt); quad(cemento, [...A, zt], [...B, zt], [...D, zt], [...E, zt]); for(let k = 0; k < 9; k++) { const x = -411 + k * 11.4, y = 1128 + (k % 3) * 5; box(k % 2 ? bianco : scuro, x, y, zt, x + 3.6, y + 2.6, zt + 1.7); } }
  // vani scala rosso mattone
  for(const [x, y] of [[-396, 1125], [-362, 1125], [-331, 1122], [-303, 1112]]) { const zt = F + 23.2; for(const [a, b] of [[[x, y], [x + 6, y]], [[x + 6, y], [x + 6, y + 7]], [[x + 6, y + 7], [x, y + 7]], [[x, y + 7], [x, y]]]) muro(mattone, a, b, zt); box(mattone, x - .2, y - .2, zt, x + 6.2, y + 7.2, zt + .4); box(vetro, x + 1.2, y + 6.9, F + 9, x + 4.8, y + 7.15, zt - 1.6); }
  // ali lunghe con il tetto a due falde
  const ala = (l, w, h) => { const zt = F + h, n = l.length, lato = l.map((p, i) => { const a = l[Math.max(0, i - 1)], b = l[Math.min(n - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]; }), P = (i, k) => [l[i][0] + lato[i][0] * k, l[i][1] + lato[i][1] * k]; let u = 0;
    for(let i = 0; i < n - 1; i++) { const d = Math.hypot(l[i + 1][0] - l[i][0], l[i + 1][1] - l[i][1]); for(const s of [-1, 1]) { muro(muroM, P(i, s * w / 2), P(i + 1, s * w / 2), zt, null, u); quad(bianco, [...P(i, s * (w / 2 + .5)), zt - .1], [...P(i + 1, s * (w / 2 + .5)), zt - .1], [...P(i + 1, s * (w / 2 + .5)), zt + .5], [...P(i, s * (w / 2 + .5)), zt + .5]); quad(bianco, [...P(i, s * (w / 2 + .5)), zt - .1], [...P(i + 1, s * (w / 2 + .5)), zt - .1], [...P(i + 1, s * w / 2), zt - .1], [...P(i, s * w / 2), zt - .1]);
        quad(tettoM, [...P(i, s * (w / 2 + .5)), zt + .5], [...P(i + 1, s * (w / 2 + .5)), zt + .5], [...l[i + 1], zt + 4.6], [...l[i], zt + 4.6], [[0, 0], [d / 4, 0], [d / 4, 2.4], [0, 2.4]]); for(let k = 8; k < d - 4; k += 13) if(s > 0) { const t = k / d, e = [lerp(P(i, w * .3)[0], P(i + 1, w * .3)[0], t), lerp(P(i, w * .3)[1], P(i + 1, w * .3)[1], t)]; box(vetro, e[0] - .8, e[1] - .6, zt + 1.6, e[0] + .8, e[1] + .6, zt + 2.6); } } }
    for(const i of [0, n - 1]) { muro(muroM, P(i, -w / 2), P(i, w / 2), zt + .4); tri(muroM, [...P(i, -w / 2), zt + .4], [...P(i, w / 2), zt + .4], [...l[i], zt + 4.5], [[0, .9], [.02, .9], [.01, .92]]); } };
  ala(DIETRO, 14, 19.6); ala(EST, 17.5, 17.2);

  // ── padiglione curvo = Pronto Soccorso aperto: si entra da ovest e si esce a est; dentro come nelle foto di Mat ──
  const PSG = new THREE.Group(); g.add(PSG);
  { const zc = x => PIANO(x) + SOFF, zp = x => PIANO(x) + .09;
    const luce = (t, k) => new THREE.MeshLambertMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: k, side: THREE.DoubleSide });
    const pav = tela(512, 512, x => { x.fillStyle = '#6f6a62'; x.fillRect(0, 0, 512, 512); for(let r = 0; r < 16; r++) for(let c = 0; c < 8; c++) { const v = 142 + rnd() * 20 | 0; x.fillStyle = `rgb(${v},${v - 5},${v - 14})`; x.fillRect(c * 64 + (r & 1 ? 32 : 0) + 1, r * 32 + 1, 62, 30); if(r & 1 && c === 7) x.fillRect(-31, r * 32 + 1, 62, 30); } for(let i = 0; i < 2600; i++) { x.fillStyle = rnd() < .5 ? 'rgba(255,255,255,.05)' : 'rgba(30,25,20,.08)'; x.fillRect(rnd() * 512, rnd() * 512, 4, 2); } });
    const sof = tela(512, 512, x => { x.fillStyle = '#c9c7c2'; x.fillRect(0, 0, 512, 512); for(let r = 0; r < 4; r++) for(let c = 0; c < 4; c++) { const v = 196 + rnd() * 10 | 0; x.fillStyle = `rgb(${v},${v - 2},${v - 6})`; x.fillRect(c * 128 + 3, r * 128 + 3, 122, 122); } x.strokeStyle = '#8c8a85'; x.lineWidth = 3; for(let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 128, 0); x.lineTo(i * 128, 512); x.moveTo(0, i * 128); x.lineTo(512, i * 128); x.stroke(); } });
    const vet = tela(256, 512, x => { const q = x.createLinearGradient(0, 0, 0, 512); q.addColorStop(0, '#34474a'); q.addColorStop(.35, '#22363a'); q.addColorStop(1, '#16262a'); x.fillStyle = q; x.fillRect(0, 0, 256, 512); for(let i = 0; i < 8; i++) { const X = i * 32; x.fillStyle = 'rgba(150,190,185,.30)'; x.fillRect(X, 0, 3, 512); x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(X + 3, 0, 2, 512); x.fillStyle = `rgba(190,215,215,${.03 + rnd() * .07})`; x.fillRect(X + 8, 0, 16, 512); } });
    const inton = tela(256, 256, x => { x.fillStyle = '#b9b7b1'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#8f8d88'; x.fillRect(0, 150, 256, 106); x.fillStyle = '#6c6a66'; x.fillRect(0, 146, 256, 5); for(let i = 0; i < 1500; i++) { x.fillStyle = rnd() < .5 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.05)'; x.fillRect(rnd() * 256, rnd() * 256, 3, 3); } });
    const pavM = luce(pav, .26), sofM = luce(sof, .42), vetM = luce(vet, .5), murM = luce(inton, .3), pilM = new THREE.MeshLambertMaterial({ color: 0xa9acb0, emissive: 0x33353a, side: THREE.DoubleSide }), zocM = new THREE.MeshLambertMaterial({ color: 0xe6e5e0, emissive: 0x3a3a38, side: THREE.DoubleSide }), luM = new THREE.MeshBasicMaterial({ color: 0xfff8e8, side: THREE.DoubleSide }), nero = L(0x2a2a2b);
    const piatto = (m, l, z, k) => { for(const f of THREE.ShapeUtils.triangulateShape(l.map(p => new THREE.Vector2(p[0], p[1])), [])) { const [a, b, c] = f.map(i => l[i]); tri(m, [...a, z(a[0])], [...b, z(b[0])], [...c, z(c[0])], [a, b, c].map(p => [p[0] / k, p[1] / k])); } };
    piatto(pavM, STANZA, zp, 2.4); piatto(sofM, [[SX0, SY0], [SX1, SY0], [SX1, 1166], ...TETTO.slice().reverse()], zc, 4.8);
    // muri interni, con lo zoccolo scuro
    const alto = (m, a, b, z0, z1, k) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); quad(m, [...a, z0(a[0])], [...b, z0(b[0])], [...b, z1(b[0])], [...a, z1(a[0])], [[0, 0], [l / k, 0], [l / k, 1], [0, 1]]); };
    for(const [a, b] of PARETI.slice(0, 3)) alto(murM, a, b, x => zp(x) - .1, zc, 3);
    // fuori: cemento
    quad(cemento, [SX0 - .06, 1166, zc(SX0)], [SX0 - .06, 1176.5, zc(SX0)], [SX0 - .06, 1176.5, giu([SX0 - 3, 1174], [SX0 - 3, 1176])], [SX0 - .06, 1166, giu([SX0 - 3, 1168], [SX0 - 3, 1166])]); quad(cemento, [SX1 + .3, SY0, zc(SX1)], [SX1 + .3, 1171, zc(SX1)], [SX1 + .3, 1171, zp(SX1) - 2], [SX1 + .3, SY0, zp(SX1) - 2]); quad(cemento, [SX1, 1171, zc(SX1)], [SX1 + .3, 1171, zc(SX1)], [SX1 + .3, 1171, zp(SX1) - 2], [SX1, 1171, zp(SX1) - 2]);
    // vetrata concava: 5 campate di vetro a doghe, pilastri grigi, zoccolo bianco
    for(let i = 0; i < 15; i++) { const a = FRONTE[i], b = FRONTE[i + 1]; alto(vetM, a, b, x => zp(x) + .42, zc, 2.2); alto(zocM, [a[0], a[1] - .12], [b[0], b[1] - .12], x => zp(x) - .1, x => zp(x) + .45, 1); alto(cemento, [a[0], a[1] + .25], [b[0], b[1] + .25], x => zp(x) - 1.6, x => zp(x) + .45, 1); quad(zocM, [a[0], a[1] - .12, zp(a[0]) + .45], [b[0], b[1] - .12, zp(b[0]) + .45], [b[0], b[1] + .25, zp(b[0]) + .45], [a[0], a[1] + .25, zp(a[0]) + .45]); }
    for(let i = 0; i <= 15; i += 3) { const [x, y] = FRONTE[i]; box(pilM, x - .26, y - .45, zp(x) - 1.4, x + .26, y + .35, zc(x)); }
    for(const [x, y] of PILASTRI) box(pilM, x - .35, y - .35, Math.min(GH(x, y), zp(x)) - 1.5, x + .35, y + .35, zc(x) + .02);
    // bordo della copertura e tetto rosso scuro fino alle torri
    for(let i = 0; i + 1 < TETTO.length; i++) { const a = TETTO[i], b = TETTO[i + 1]; alto(cemento, a, b, x => zc(x) - .02, x => PIANO(-327) + SOFF + 1.45, 1); }
    { const zt = PIANO(-327) + SOFF + 1.45, cl = x => Math.max(SX0, Math.min(-311.4, x)); for(let i = 0; i + 1 < TETTO.length; i++) { const a = TETTO[i], b = TETTO[i + 1]; quad(bruno, [...a, zt], [...b, zt], [cl(b[0]), 1165.6, zt + 2.2], [cl(a[0]), 1165.6, zt + 2.2]); } }
    // luci a soffitto, griglie, scarichi a pavimento, cartelli
    for(const [x, y] of [[-337, 1168], [-330, 1168], [-323, 1168], [-316, 1168], [-337, 1175], [-329, 1176.4], [-320, 1176.4], [-337, 1162.5], [-326, 1162.5], [-316, 1162.5]]) box(luM, x - .9, y - .16, zc(x) - .05, x + .9, y + .16, zc(x) - .015);
    for(let x = -339; x < -314; x += 4.2) { const z = zp(x) + .008, y = 1170.6; quad(nero, [x - .24, y - .24, z], [x + .24, y - .24, z], [x + .24, y + .24, z], [x - .24, y + .24, z]); quad(zocM, [x - .28, y - .28, z - .003], [x + .28, y - .28, z - .003], [x + .28, y + .28, z - .003], [x - .28, y + .28, z - .003]); }
    for(const x of [-335, -321]) box(nero, x - .4, 1171.6, zc(x) - .04, x + .4, 1172.4, zc(x) - .01);
    { const giaM = L(0xe2b62a); for(let i = 0; i <= 5; i++) { const q = i < 5 ? POSTI[i] : { ...POSTI[4], x: POSTI[4].x + 5 }, ox = q.x - 2.5, f = t => [ox + q.hx * t, q.y + q.hy * t], a = f(-4.2), b = f(3.4), w = .07; quad(giaM, [a[0] - w, a[1], zp(a[0]) + .012], [a[0] + w, a[1], zp(a[0]) + .012], [b[0] + w, b[1], zp(b[0]) + .012], [b[0] - w, b[1], zp(b[0]) + .012]); } }
    // porta a vetri della camera calda, porta rossa, estintore
    const cart = (w, h, W, H, x, y, z, ry, dis, k) => { const t = tela(W, H, dis); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.userData.keep = true; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: k || .5 })); m.material.userData.noPs1 = true; m.position.set(x, z, -y); m.rotation.y = ry; PSG.add(m); return m; };
    cart(4.2, 2.9, 512, 354, -314.75, SY0 + .05, zp(-314.7) + 1.45, PI, (x, w, h) => { x.fillStyle = '#5b6167'; x.fillRect(0, 0, w, h); for(let i = 0; i < 2; i++) { const q = x.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#dfeaf0'); q.addColorStop(1, '#a9bcc6'); x.fillStyle = q; x.fillRect(14 + i * (w / 2 - 6), 14, w / 2 - 22, h - 20); x.fillStyle = '#c8202c'; x.fillRect(14 + i * (w / 2 - 6), h * .52, w / 2 - 22, 12); } }, .75);
    cart(4.6, .62, 768, 104, -314.8, SY0 + .06, zp(-314.7) + 3.3, PI, (x, w, h) => { x.fillStyle = '#c8202c'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 66px Arial,Helvetica,sans-serif'; x.fillText('PRONTO SOCCORSO', w / 2, h * .54, w * .94); }, .8);
    cart(1.5, 2.3, 128, 196, SX0 + .05, 1173.5, zp(SX0) + 1.15, -PI / 2 + PI, (x, w, h) => { x.fillStyle = '#8f2a24'; x.fillRect(0, 0, w, h); x.fillStyle = '#c9c7c2'; x.fillRect(14, 14, w - 28, h * .42); x.fillStyle = '#ddd'; x.fillRect(12, h * .56, 26, 7); }, .3);
    { const q = FRONTE[7], q2 = FRONTE[4]; cart(.5, .5, 64, 64, q[0] + .3, q[1] - .1, zp(q[0]) + 2, 0, x => { x.fillStyle = '#128a4a'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#fff'; x.fillRect(38, 14, 16, 36); x.fillRect(8, 28, 20, 8); x.beginPath(); x.moveTo(26, 20); x.lineTo(38, 32); x.lineTo(26, 44); x.fill(); }).lookAt(q[0] + .3, zp(q[0]) + 2, -(q[1] - 9)); cart(.42, .6, 64, 92, q2[0] + .7, q2[1] - .28, zp(q2[0]) + 1.7, 0, x => { x.fillStyle = '#fff'; x.fillRect(0, 0, 64, 92); x.strokeStyle = '#c8202c'; x.lineWidth = 6; x.beginPath(); x.arc(32, 32, 20, 0, 7); x.moveTo(18, 18); x.lineTo(46, 46); x.stroke(); x.fillStyle = '#444'; x.fillRect(10, 64, 44, 4); x.fillRect(14, 74, 36, 4); }).lookAt(q2[0] + .7, zp(q2[0]) + 1.7, -(q2[1] - 9)); }
    // insegne rosse sui due ingressi
    const zi = PIANO(-327) + SOFF + .72, ins = (a, b, w) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l, mx = (a[0] + b[0]) / 2 + nx * .06, my = (a[1] + b[1]) / 2 + ny * .06; const m = cart(w, 1.05, 1024, 116, mx, my, zi, 0, (x, W, H) => { x.fillStyle = '#c8202c'; x.fillRect(0, 0, W, H); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 84px Arial,Helvetica,sans-serif'; x.fillText('✚  PRONTO SOCCORSO', W / 2, H * .54, W * .92); }, .7); m.lookAt(mx + nx * 9, zi, -(my + ny * 9)); return m; };
    ins(TETTO[1], TETTO[2], 9.2); ins(TETTO[TETTO.length - 3], TETTO[TETTO.length - 2], 9.2);
    // fioriera tra il parcheggio e il muro ovest
    { const z = Math.max(GH(-347, 1168), GH(-347, 1175)); box(cemento, SX0 - 2.6, 1166.2, z - 3, SX0 - .1, 1176.5, z + .45); box(prato, SX0 - 2.35, 1166.5, z + .45, SX0 - .35, 1176.2, z + 1.3); } }

  // ── pensilina a gradoni con le insegne ──
  const X0 = PENS.x0, X1 = PENS.x1, XM = (X0 + X1) / 2, zp = lotZ(XM, 1190), S = zp + 6;
  const solaio = (y0, y1, z, sp) => { box(cemento, X0, y0, z, X1, y1, z + sp); box(scuro, X0 + .3, y0, z + sp, X1 - .3, y1 - .4, z + sp + .08); };
  solaio(1178, PENS.y1, S, 1.7); solaio(1172, 1184.5, S + 3.1, 1.5); solaio(1166.5, 1178.5, S + 6.1, 1.6);
  for(const [y, z] of [[1183.4, S + 1.7], [1177.4, S + 4.6]]) box(vetro, X0 + .6, y - .3, z, X1 - .6, y, z + 1.6);
  for(const x of [X0, X1]) { const s = x === X0 ? .7 : -.7;   // fianchi di cemento obliqui, come nella foto
    const lato = e => [[x + e, 1166.4, giu([x, 1166], [x, 1167])], [x + e, 1180, giu([x, 1180], [x, 1179])], [x + e, 1183.6, S + .2], [x + e, 1178.2, S + 3.2], [x + e, 1174, S + 6.2], [x + e, 1166.4, S + 6.2]]; for(const e of [0, s]) { const p = lato(e); for(let i = 1; i < 5; i++) tri(cemento, p[0], p[i], p[i + 1]); } const a = lato(0), b = lato(s); quad(cemento, a[1], b[1], b[2], a[2]); }
  for(const x of [X0 + .6, XM, X1 - .6]) box(cemento, x - .5, 1187.8, lotZ(x, 1188) - 1, x + .5, 1189.2, S + .1);
  // gradinata sotto la pensilina, corrimano rossi, porte in cima
  { const n = 18, ya = 1180.6, yb = 1169, za = Math.max(lotZ(X0 + 1, 1180), lotZ(XM, 1180), lotZ(X1 - 1, 1180)) - .1, zb = Math.max(GH(X0, 1169), GH(XM, 1169), GH(X1, 1169), GH(X0, 1172)) + .5, gr = L(0xa39f95); for(let i = 0; i < n; i++) { const y = lerp(ya, yb, i / n), y2 = lerp(ya, yb, (i + 1) / n), z = lerp(za, zb, (i + 1) / n), z0 = i ? lerp(za, zb, i / n) : za - 2.5; quad(gr, [X0 + .7, y, z0], [X1 - .7, y, z0], [X1 - .7, y, z], [X0 + .7, y, z]); quad(cemento, [X0 + .7, y, z], [X1 - .7, y, z], [X1 - .7, y2, z], [X0 + .7, y2, z]); }
    const rosso = L(0x8f2a24); for(const x of [X0 + 6.5, XM - 1.4, XM + 1.4, X1 - 6.5]) for(const h of [.55, 1]) quad(rosso, [x, ya, za + h], [x, yb, zb + h], [x, yb, zb + h + .09], [x, ya, za + h + .09]);
    quad(vetro, [X0 + .7, yb, zb], [X1 - .7, yb, zb], [X1 - .7, yb, S + 6], [X0 + .7, yb, S + 6]); }
  { const lu = new THREE.MeshBasicMaterial({ color: 0xfff3dc }); for(const x of [X0 + 5, XM, X1 - 5]) for(const y of [1181, 1186.5]) box(lu, x - .9, y - .16, S - .07, x + .9, y + .16, S - .02); }   // luci sotto la pensilina
  // insegne azzurre
  const insegna = (w, h, y, z, testo, px, stemma) => { const t = tela(2048, Math.round(2048 * h / w), (x, W, H) => { x.fillStyle = '#1f93d6'; x.fillRect(0, 0, W, H); x.fillStyle = 'rgba(0,50,90,.35)'; x.fillRect(0, H - 6, W, 6); x.fillStyle = '#f4f7f9'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `${stemma ? 600 : 700} ${px}px Arial,Helvetica,sans-serif`; x.fillText(testo, W / 2, H * .53, W * .94); if(stemma) for(const X of [18, W - H + 6]) { x.fillRect(X, 12, H - 24, H - 24); x.fillStyle = '#6f8fb0'; x.fillRect(X + H * .3, H * .3, H * .22, H * .4); x.fillStyle = '#f4f7f9'; } });
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.userData.keep = true; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .25 })); m.material.userData.noPs1 = true; m.position.set(XM - (stemma ? -1 : 0), z, -y - .04); m.rotation.y = PI; g.add(m); return m; };
  const INS = [insegna(17.5, 1.62, PENS.y1, S + .85, 'OSPEDALE DI STATO', 170), insegna(13, .95, 1184.5, S + 3.85, 'Istituto per la Sicurezza Sociale', 104, true)];
  for(let k = 0; k < 7; k++) { const x = X0 + 2 + k * (X1 - X0 - 4) / 6; box(scuro, x - .04, 1190.2, S + 1.7, x + .04, 1190.28, S + 2.7); box(scuro, x - .22, 1190.3, S + 2.6, x + .22, 1190.7, S + 3); }   // faretti sopra l'insegna

  // ── piazzale davanti: asfalto alla quota del terreno, strisce, scritta BUS ──
  { const pos = [], uv = [], idx = [], vid = new Map(), V = (i, j) => { const k = j * 200 + i; let v = vid.get(k); if(v === undefined) { const x = ZX0 + i, y = ZY0 + j; v = pos.length / 3; pos.push(x, lotZ(x, y) + .07, -y); uv.push(x / 6, y / 6); vid.set(k, v); } return v; };
    for(let j = 0; j < Z.NY; j++) for(let i = 0; i < Z.NX; i++) if(Z.ok[j * Z.NX + i]) { const a = V(i, j), b = V(i + 1, j), c = V(i, j + 1), d = V(i + 1, j + 1); idx.push(a, b, c, b, d, c); }
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); gg.setIndex(idx); gg.computeVertexNormals(); g.add(new THREE.Mesh(gg, asfalto)); }
  for(const [x, y] of Z.righe) for(const d of [-1.375, 1.375]) { const q = (a, b) => [x + d + a, y + b, lotZ(x + d + a, y + b) + .12]; quad(bianco, q(-.06, -2.5), q(.06, -2.5), q(.06, 2.5), q(-.06, 2.5)); }
  for(const [x, y] of Z.VERDI) { const z = lotZ(x, y); box(cemento, x - 1.6, y - .75, z - .6, x + 1.6, y + .75, z + .28); box(prato, x - 1.45, y - .6, z + .2, x + 1.45, y + .6, z + .34); }
  const bia = L(0xe6e6e0), gia = L(0xe0b020);
  const riga = (m, x0, y0, x1, y1, w) => { const l = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(l / 1.5)), px = -(y1 - y0) / l * w / 2, py = (x1 - x0) / l * w / 2, z = (x, y) => lotZ(x, y) + .12; for(let i = 0; i < n; i++) { const a = [lerp(x0, x1, i / n), lerp(y0, y1, i / n)], b = [lerp(x0, x1, (i + 1) / n), lerp(y0, y1, (i + 1) / n)]; if(!Z.inL(a[0], a[1]) || !Z.inL(b[0], b[1])) continue; const f = (p, s) => [p[0] + px * s, p[1] + py * s, z(p[0] + px * s, p[1] + py * s)]; quad(m, f(a, -1), f(b, -1), f(b, 1), f(a, 1)); } };
  for(let y = 1167.7; y < 1195; y += 2.75) riga(bia, -351, y, -346, y, .12);
  for(let x = -419; x < -380; x += 2.9) riga(bia, x, 1166.8, x, 1172, .12);
  for(let k = 0; k < 7; k++) riga(bia, -381.2, 1181 + k * 1.05, -384.8, 1181 + k * 1.05, .5);
  riga(gia, -379, 1183, -379, 1193, .14); riga(gia, -353, 1181, -353, 1193, .14);

  // ── arredo: fioriere, cartelli, bandiera, siepi e condizionatori sotto il padiglione ──
  const palo = (x, y, h) => { const z = lotZ(x, y); box(scuro, x - .05, y - .05, z - .3, x + .05, y + .05, z + h); return z; };
  for(const [x, y] of [[X0 - 1.6, 1186], [X1 + .9, 1186]]) { const z = lotZ(x, y); box(cemento, x - .8, y - 2.2, z - .5, x + .4, y + 2.2, z + .7); box(prato, x - .65, y - 2, z + .7, x + .25, y + 2, z + 1.25); }
  { const z = palo(-385.5, 1190.4, 6.8); box(bianco, -385.4, 1190.38, z + 5.9, -383.4, 1190.42, z + 6.5); box(L(0x5cb5e6), -385.4, 1190.38, z + 5.3, -383.4, 1190.42, z + 5.9); }
  { const z = palo(-350.4, 1192.6, 3); box(L(0x1c4fa8), -351.6, 1192.68, z + 1.5, -349.4, 1192.74, z + 3); for(let i = 0; i < 6; i++) box(bianco, -351.4, 1192.74, z + 1.65 + i * .22, -349.9 - (i % 3) * .3, 1192.76, z + 1.73 + i * .22); }

  for(const [m, q] of M) { const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(q.p, 3)); b.setAttribute('uv', new THREE.Float32BufferAttribute(q.u, 2)); b.computeVertexNormals(); const o = new THREE.Mesh(b, m); if(!m.isMeshBasicMaterial) o.castShadow = o.receiveShadow = true; g.add(o); }

  // auto in sosta semplici (con la grafica PS3 le sostituisce ps3.js con quelle vere)
  const T = [], semplici = [], o = new THREE.Object3D(), cc = new THREE.Color(); for(const [x, y, a, t, c] of Z.AUTO.concat(Z.PARK)) { const dx = Math.cos(a), dy = Math.sin(a), z0 = lotZ(x - dx * 1.3, y - dy * 1.3), z1 = lotZ(x + dx * 1.3, y + dy * 1.3); T.push({ x, y, z: (z0 + z1) / 2 + .07, ry: Math.atan2(-dx, dy), rx: Math.atan2(z1 - z0, 2.6), t, c }); }
  for(const [w, h, l, y, dz, col] of [[1.76, .62, 4.1, .62, 0, null], [1.5, .52, 2.1, 1.18, .15, 0x1a2028]]) { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(w, h, l).translate(0, y, dz), new THREE.MeshLambertMaterial({ color: 0xffffff }), T.length); T.forEach((q, i) => { o.position.set(q.x, q.z, -q.y); o.rotation.set(q.rx, q.ry, 0, 'YXZ'); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, cc.setHex(col ?? q.c)); }); im.frustumCulled = false; g.add(im); semplici.push(im); }
  return { g, muro: muroM, insegne: INS, soste: T, semplici };
}
