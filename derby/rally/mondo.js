// ═══ PSRally · IL MONDO DELLA TAPPA ═══
// Un solo terreno: la strada è disegnata sul terreno stesso e l'ambulanza appoggia sugli stessi triangoli che si vedono,
// quindi niente strade accavallate, niente muri invisibili, niente ruote che sprofondano (lezioni di Codice Rosso, 28/12).
// Coordinate del gioco: x est, z sud, y su, in metri dall'inizio della tappa.
export const TAPPE = {
  piandavello: { d: 'Terra bianca, fango e il salto', fondo: 'TERRA', ora: 'POMERIGGIO, HA PIOVUTO', stelle: 2, hw: 4.3,
    mat: ['ghiaia', 'fango', 'asfalto'], surf: [[0, 0], [1420, 1], [1960, 0], [2700, 2]],
    salti: [{ s: 905, h: 1.15 }, { s: 2425, h: .95 }], guadi: [{ s: 1762, l: 13, d: .42 }], laghi: [],
    pozze: [[180, 1400, 9, 0], [1430, 1950, 34, 1], [1970, 2680, 10, 1]], filari: [[640, 1], [1080, -1], [2150, 1]],
    cielo: { az: 235, el: 24, sole: 0xffe2b4, solI: 3.1, su: 0x4a7fb8, giu: 0xd9dfe0, amb: 0xbfd2e6, terra: 0x7a6a4c, ambI: 1.15, neb: 0xc3cfd6, nebD: .00036, nuv: .62, luce: 1 }, erba: [.92, .96, .72], secco: .25, polvere: .5 },
  laghi: { d: 'Sabbia, guadi e la riva del lago', fondo: 'SABBIA', ora: 'MEZZOGIORNO DI SOLE', stelle: 1, hw: 4.7,
    mat: ['sabbia', 'asfalto', 'ghiaia'], surf: [[0, 1], [230, 2], [420, 0], [2620, 1]],
    salti: [{ s: 1735, h: .85 }], guadi: [{ s: 1335, l: 11, d: .34 }, { s: 2112, l: 17, d: .46 }], laghi: [{ s: 1010, lato: -1, off: 62, r: 46 }, { s: 2245, lato: 1, off: 58, r: 38 }],
    pozze: [[950, 1100, 5, 0], [2020, 2260, 9, 0]], filari: [[640, 1]],
    cielo: { az: 160, el: 47, sole: 0xfff3dc, solI: 3.7, su: 0x2f74c4, giu: 0xcfe2ee, amb: 0xc4dcf4, terra: 0xa58f63, ambI: 1.2, neb: 0xc9dbe6, nebD: .00026, nuv: .34, luce: 1.1 }, erba: [1.08, 1, .7], secco: .62, polvere: 1 },
  tane: { d: 'Fango, doppi tornanti e salti', fondo: 'FANGO E ASFALTO', ora: 'TRAMONTO', stelle: 3, hw: 4.3,
    mat: ['fango', 'ghiaia', 'asfalto'], surf: [[0, 1], [170, 0], [1180, 2], [1700, 1], [2140, 0], [2620, 2]],
    salti: [{ s: 1030, h: .9 }, { s: 2065, h: 1.1 }, { s: 2540, h: .8 }], guadi: [{ s: 742, l: 14, d: .44 }], laghi: [],
    pozze: [[190, 1160, 44, 1], [1720, 2130, 8, 1], [2160, 2600, 22, 1]], filari: [[2250, -1], [2700, 1]],
    cielo: { az: 262, el: 11, sole: 0xffb671, solI: 3.3, su: 0x466a9c, giu: 0xf2c08c, amb: 0xaebbd6, terra: 0x6d5540, ambI: 1.05, neb: 0xdcb996, nebD: .00042, nuv: .5, luce: .95 }, erba: [.98, .9, .66], secco: .3, polvere: .25 },
  sanmarino: { d: 'I tornanti fino alla Città, di notte', fondo: 'ASFALTO BAGNATO', ora: 'NOTTE', stelle: 3, hw: 4.5,
    mat: ['asfalto', 'ghiaia', 'fango'], surf: [[0, 0]], notte: true, bagnato: .75,
    salti: [], guadi: [], laghi: [], pozze: [[40, 1500, 16, 0], [1500, 2440, 10, 0]], filari: [],
    cielo: { az: 140, el: 38, sole: 0x9db8ff, solI: .5, su: 0x040813, giu: 0x1a2740, amb: 0x5b74a8, terra: 0x1c1f28, ambI: .52, neb: 0x111a2b, nebD: .00075, nuv: .45, luce: .26 }, erba: [.8, .92, .8], secco: .1, polvere: 0 },
};
// velocità e tenuta di ogni fondo: lat = tenuta in curva, acc = spinta, vmax, res = freno del fondo, scu = quanto scuote
export const FONDI = {
  asfalto: { nome: 'ASFALTO', lat: 13.2, acc: 8.6, vmax: 50, res: .0, scu: .12, ry: 7.5 },
  ghiaia: { nome: 'TERRA', lat: 9.8, acc: 7.8, vmax: 45, res: .015, scu: .8, ry: 6.2 },
  sabbia: { nome: 'SABBIA', lat: 8.8, acc: 7.0, vmax: 41, res: .035, scu: .55, ry: 5.8 },
  fango: { nome: 'FANGO', lat: 8.0, acc: 6.6, vmax: 39, res: .035, scu: .7, ry: 5.6 },
  erba: { nome: 'PRATO', lat: 6.6, acc: 5.4, vmax: 25, res: .10, scu: 1, ry: 5.0 },
};
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const pausa = () => new Promise(r => setTimeout(r, 0));

export async function creaMondo(THREE, TX, tappa, Q, prog, opt) {
  // opt.clima: 0 della tappa, 1 sole, 2 pioggia, 3 nebbia, 4 notte, 5 cambia lungo la tappa (sole, pioggia, sera, buio)
  const C0 = TAPPE[tappa.id], cli = opt.clima || 0, GIO = C0.notte ? { ...TAPPE.piandavello.cielo } : C0.cielo, BUI = { ...TAPPE.sanmarino.cielo, az: GIO.az }, C = { ...C0, notte: cli >= 4 ? true : cli ? false : C0.notte, cielo: cli === 4 ? BUI : cli === 0 ? C0.cielo : cli === 5 ? { ...GIO, el: Math.min(GIO.el, 26) } : GIO };
  if(cli === 1) C.bagnato = 0; const CI = C.cielo, notte = !!C.notte, HW = C.hw, grp = new THREE.Group(), usati = [];
  let seme = 118 + tappa.len; const rnd = () => { seme = (seme * 16807) % 2147483647; return seme / 2147483647; }, rr = (a, b) => a + (b - a) * rnd();
  const geo = g => { usati.push(g); return g; }, mat = m => { usati.push(m); return m; };
  const tela = (w, h, f, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = opt.aniso; if(rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; usati.push(t); return t; };
  const n0 = tappa.p.length / 3, X0 = tappa.p[0] / 10, Z0 = tappa.p[1] / 10, Y0 = Math.round(Math.min(...Array.from({ length: n0 }, (_, i) => tappa.p[i * 3 + 2])) / 10) - 20;

  // ── la strada: un punto ogni 2 m ──
  const N = (n0 - 1) * 2 + 1, px = new Float32Array(N), pz = new Float32Array(N), py = new Float32Array(N), hx = new Float32Array(N), hz = new Float32Array(N), ka = new Float32Array(N), LEN = (N - 1) * 2;
  const cr = (a, b, c, d) => (-a + 9 * b + 9 * c - d) / 16, P = (i, k) => { i = clamp(i, 0, n0 - 1); return tappa.p[i * 3 + k] / 10 - (k === 0 ? X0 : k === 1 ? Z0 : Y0); };
  for(let i = 0; i < N; i++) { const j = i >> 1, A = [px, pz, py]; for(let k = 0; k < 3; k++) A[k][i] = i & 1 ? cr(P(j - 1, k), P(j, k), P(j + 1, k), P(j + 2, k)) : P(j, k); }
  for(let i = 0; i < N; i++) { const a = Math.max(0, i - 1), b = Math.min(N - 1, i + 1), x = px[b] - px[a], z = pz[b] - pz[a], l = Math.hypot(x, z) || 1; hx[i] = x / l; hz[i] = z / l; }
  for(let i = 2; i < N - 2; i++) ka[i] = -Math.asin(clamp(hx[i - 2] * hz[i + 2] - hz[i - 2] * hx[i + 2], -1, 1)) / 8;   // + = sinistra
  // salti: rampa lunga, stacco corto. Guadi: la strada scende nell'acqua
  for(const j of C.salti) for(let i = 0; i < N; i++) { const s = i * 2 - j.s; if(s > -26 && s <= 0) py[i] += j.h * ss(-26, 0, s) * .75 + j.h * .25 * clamp((s + 9) / 9, 0, 1); else if(s > 0 && s < 12) py[i] += j.h * (1 - ss(0, 12, s)); }
  const GU = C.guadi.map(g => { const i = Math.round(g.s / 2), dip = g.d + .45, w = g.l / 2; const y0 = Math.min(py[i - 10], py[i + 10], py[i]); for(let k = -26; k <= 26; k++) { const q = i + k; if(q < 0 || q >= N) continue; const f = 1 - ss(w - 1, w + 15, Math.abs(k * 2)); py[q] = lerp(py[q], y0 - dip, f); } return { ...g, i, x: px[i], z: pz[i], fx: hx[i], fz: hz[i], rx: -hz[i], rz: hx[i], letto: y0 - dip, liv: y0 - dip + g.d, w }; });
  const LA = C.laghi.map(l => { const i = Math.round(l.s / 2); let y = 1e9; for(let k = -20; k <= 20; k++) y = Math.min(y, py[clamp(i + k, 0, N - 1)]); return { ...l, x: px[i] - hz[i] * l.off * l.lato, z: pz[i] + hx[i] * l.off * l.lato, liv: y - 1.1 }; });
  const CELL = 24, hash = new Map(), hk = (a, b) => a * 4096 + b;
  for(let i = 0; i < N; i++) { const k = hk(Math.floor(px[i] / CELL), Math.floor(pz[i] / CELL)); (hash.get(k) || hash.set(k, []).get(k)).push(i); }
  // il punto di strada più vicino: q.e distanza dal centro, q.d con segno (+ destra), q.s metri dalla partenza, q.y quota
  const Q0 = { i: 0, e: 1e9, d: 0, s: 0, y: 0, w: 0, idw: 0 };
  function proietta(i, x, z, q) {
    let a = i, dx = x - px[i], dz = z - pz[i], t = dx * hx[i] + dz * hz[i]; const f = clamp(i + t / 2, 0, N - 1), j = Math.min(N - 2, Math.floor(f)), u = f - j;
    const cx = lerp(px[j], px[j + 1], u), cz = lerp(pz[j], pz[j + 1], u), hX = lerp(hx[j], hx[j + 1], u), hZ = lerp(hz[j], hz[j + 1], u); dx = x - cx; dz = z - cz;
    q.i = a; q.s = f * 2; q.y = lerp(py[j], py[j + 1], u); q.d = -dx * hZ + dz * hX; q.e = Math.hypot(dx, dz); q.hx = hX; q.hz = hZ; q.k = lerp(ka[j], ka[j + 1], u); return q;
  }
  const RAG = 36;
  function vicino(x, z, idw) {
    const q = Q0, a0 = Math.floor((x - RAG) / CELL), a1 = Math.floor((x + RAG) / CELL), b0 = Math.floor((z - RAG) / CELL), b1 = Math.floor((z + RAG) / CELL); let best = RAG * RAG, bi = -1, sw = 0, sh = 0;
    for(let a = a0; a <= a1; a++) for(let b = b0; b <= b1; b++) { const l = hash.get(hk(a, b)); if(!l) continue; for(const i of l) { const dx = x - px[i], dz = z - pz[i], d2 = dx * dx + dz * dz; if(d2 < best) { best = d2; bi = i; } if(idw && d2 < RAG * RAG) { const w = 1 / ((d2 + 3) * (d2 + 3)); sw += w; sh += w * py[i]; } } }
    if(bi < 0) { q.e = 99; q.i = -1; return q; }
    proietta(bi, x, z, q); q.idw = sw ? sh / sw : q.y; return q;
  }
  // ── quota naturale (dati veri ogni 25 m, lisciati) ──
  const qz = (i, j) => Q.z[clamp(j, 0, Q.h - 1) * Q.w + clamp(i, 0, Q.w - 1)];
  function dem(x, z) {   // x,z del gioco
    const fx = (x + X0 - Q.x0) / Q.d, fy = (Q.y1 + (z + Z0)) / Q.d, i = Math.floor(fx + .5), j = Math.floor(fy + .5), u = fx - i, v = fy - j, a = [.5 * (.5 - u) * (.5 - u), .75 - u * u, .5 * (.5 + u) * (.5 + u)], b = [.5 * (.5 - v) * (.5 - v), .75 - v * v, .5 * (.5 + v) * (.5 + v)]; let h = 0;
    for(let m = 0; m < 3; m++) for(let n = 0; n < 3; n++) h += a[n] * b[m] * qz(i + n - 1, j + m - 1); return h - Y0;
  }
  const vn = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, r = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); }, su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v); return lerp(lerp(r(i, j), r(i + 1, j), su), lerp(r(i, j + 1), r(i + 1, j + 1), su), sv); };
  const QV = { e: 99, d: 0, s: 0 };
  const soccorsi = [];
  function quota(x, z) {   // altezza vera del terreno, strada compresa; lascia in QV il punto di strada più vicino
    let T = dem(x, z);
    for(const l of LA) { const d = Math.hypot(x - l.x, z - l.z); if(d < l.r + 34) { const t = d < l.r ? l.liv - .25 - 1.9 * (1 - (d / l.r) ** 4) : l.liv - .25 + ss(l.r, l.r + 7, d) * .8; T = lerp(t, T, ss(l.r + 7, l.r + 34, d)); } }
    for(const g of GU) { const dx = x - g.x, dz = z - g.z, a = Math.abs(dx * g.fx + dz * g.fz), b = Math.abs(dx * g.rx + dz * g.rz); if(a < g.w + 16 && b < 70) T = lerp(T, g.letto, (1 - ss(g.w, g.w + 16, a)) * (1 - ss(46, 70, b))); }
    const q = vicino(x, z, true); QV.e = q.e; QV.d = q.d; QV.s = q.s; QV.i = q.i;
    if(q.i < 0) return T + (vn(x * .11, z * .11) - .5) * .9;
    const e = Math.max(0, q.e - HW - .5), g = Math.pow(1 - clamp(e / 31, 0, 1), 2.2), hr = lerp(q.y, q.idw, ss(0, 5, e)), f = ss(0, 5, e);
    let acq = 1; for(const w of GU) if(Math.abs(q.s - w.s) < w.w + 6) acq = 0;
    let R_ = lerp(T, hr, g) + (vn(x * .11, z * .11) - .5) * .9 * ss(4, 20, e) + (vn(x * .4, z * .4) - .4) * .3 * f * acq - ss(.2, 1.4, e) * (1 - ss(1.6, 3.4, e)) * .22 * acq;
    for(const o of soccorsi) { const dx = x - o.x, dz = z - o.z; if(Math.abs(dx) + Math.abs(dz) < 20) R_ = lerp(R_, q.y - .05, (1 - ss(4, 9, Math.abs(dx * o.ux + dz * o.uz))) * (1 - ss(2, 7, Math.abs(-dx * o.uz + dz * o.ux)))); } return R_;
  }
  // assistenza sanitaria: tre ambulanze della Croce Rossa a bordo strada (partenza, un terzo e due terzi di tappa), lontano da curve, case e acqua; il terreno sotto si spiana in quota()
  { const CV = []; for(const b of tappa.b) for(let i = 1; i < b.length; i += 2) CV.push(b[i] / 10 - X0, b[i + 1] / 10 - Z0);
    const ok = (s, l, pen, lar) => { const i = Math.round(s / 2); if(i < 8 || i > N - 40) return null; for(let j = -9; j <= 9; j++) if(Math.abs(ka[i + j]) > (lar ? 1 / 45 : 1 / 125)) return null; if(C.salti.some(j => Math.abs(j.s - s) < 60) || GU.some(g => Math.abs(g.s - s) < 70)) return null;
      const d = l * (HW + 3.5), x = px[i] - hz[i] * d, z = pz[i] + hx[i] * d, yaw = Math.atan2(-hx[i], -hz[i]) + Math.PI - l * .28, ux = -Math.sin(yaw), uz = -Math.cos(yaw); if(Math.abs(dem(x, z) - py[i]) > pen || LA.some(q => Math.hypot(x - q.x, z - q.z) < q.r + 12)) return null; for(let k = 0; k < CV.length; k += 2) if(Math.hypot(CV[k] - x, CV[k + 1] - z) < (lar ? 6 : 10)) return null; for(const p of [-3.1, 0, 3.1]) for(const w of [-1.1, 1.1]) if(vicino(x + ux * p - uz * w, z + uz * p + ux * w).e < HW + 1.2) return null; return { s, l, x, z, yaw, ux, uz }; };
    const cerca = (c, r, via, lar) => { for(const pen of [1.2, 3, 9]) for(let k = 0; k <= r; k += 2) for(const s of [c + k, c - k]) for(const l of [1, -1]) { const e = ok(s, l, pen, lar); if(e) { soccorsi.push({ ...e, via }); return; } } }, L_ = LEN - 96; cerca(52, 6, true); if(!soccorsi.length) cerca(74, 16, true); if(!soccorsi.length) cerca(66, 24, true, true); cerca(34 + L_ * .36, 260); cerca(34 + L_ * .70, 260); }
  // ── griglia: 16 m lontano, 2 m vicino alla strada ──
  let mx0 = 1e9, mx1 = -1e9, mz0 = 1e9, mz1 = -1e9; for(let i = 0; i < N; i++) { mx0 = Math.min(mx0, px[i]); mx1 = Math.max(mx1, px[i]); mz0 = Math.min(mz0, pz[i]); mz1 = Math.max(mz1, pz[i]); }
  const B = 16, MG = 520, gx0 = Math.floor((mx0 - MG) / B) * B, gz0 = Math.floor((mz0 - MG) / B) * B, GW = Math.ceil((mx1 + MG - gx0) / B) + 1, GH = Math.ceil((mz1 + MG - gz0) / B) + 1;
  const CH = new Float32Array(GW * GH), fine = new Int32Array(GW * GH).fill(-1), FH = [], FE = [], FS = []; let nf = 0;
  for(let j = 0; j < GH; j++) for(let i = 0; i < GW; i++) CH[j * GW + i] = quota(gx0 + i * B, gz0 + j * B);
  prog(.18); await pausa();
  for(let j = 0; j < GH - 1; j++) for(let i = 0; i < GW - 1; i++) { const q = vicino(gx0 + (i + .5) * B, gz0 + (j + .5) * B); if(q.e < 34) fine[j * GW + i] = nf++; }
  for(const l of LA) for(let j = 0; j < GH - 1; j++) for(let i = 0; i < GW - 1; i++) if(fine[j * GW + i] < 0 && Math.hypot(gx0 + (i + .5) * B - l.x, gz0 + (j + .5) * B - l.z) < l.r + 22) fine[j * GW + i] = nf++;
  const M = 8, M1 = M + 1; let fatti = 0;
  const cl = (i, j, u, v) => { const a = CH[j * GW + i], b = CH[j * GW + i + 1], c = CH[(j + 1) * GW + i], d = CH[(j + 1) * GW + i + 1]; return u + v <= 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v); };
  for(let j = 0; j < GH - 1; j++) for(let i = 0; i < GW - 1; i++) {
    const f = fine[j * GW + i]; if(f < 0) continue;
    const h = new Float32Array(M1 * M1), ee = new Float32Array(M1 * M1), es = new Float32Array(M1 * M1), nW = fine[j * GW + i - 1] < 0, nE = fine[j * GW + i + 1] < 0, nN = fine[(j - 1) * GW + i] < 0, nS = fine[(j + 1) * GW + i] < 0;
    for(let b = 0; b < M1; b++) for(let a = 0; a < M1; a++) { const k = b * M1 + a, x = gx0 + i * B + a * 2, z = gz0 + j * B + b * 2; h[k] = quota(x, z); ee[k] = Math.min(QV.e, 60); es[k] = QV.s; if((a === 0 && nW) || (a === M && nE) || (b === 0 && nN) || (b === M && nS)) h[k] = cl(Math.min(i, GW - 2), Math.min(j, GH - 2), a / M, b / M); }
    FH[f] = h; FE[f] = ee; FS[f] = es; if(++fatti % 260 === 0) { prog(.18 + .3 * fatti / nf); await pausa(); }
  }
  function alt(x, z) {   // altezza sugli stessi triangoli che si vedono
    const fx = (x - gx0) / B, fz = (z - gz0) / B, i = clamp(Math.floor(fx), 0, GW - 2), j = clamp(Math.floor(fz), 0, GH - 2), f = fine[j * GW + i]; if(f < 0) return cl(i, j, clamp(fx - i, 0, 1), clamp(fz - j, 0, 1));
    const u = (fx - i) * M, v = (fz - j) * M, a = clamp(Math.floor(u), 0, M - 1), b = clamp(Math.floor(v), 0, M - 1), p = u - a, q = v - b, H = FH[f], k = b * M1 + a;
    return p + q <= 1 ? H[k] + (H[k + 1] - H[k]) * p + (H[k + M1] - H[k]) * q : H[k + M1 + 1] + (H[k + M1] - H[k + M1 + 1]) * (1 - p) + (H[k + 1] - H[k + M1 + 1]) * (1 - q);
  }
  const SF = C.surf; function fondo(s, o) { let k = 0; while(k + 1 < SF.length && SF[k + 1][0] <= s) k++; const t = k + 1 < SF.length ? ss(SF[k + 1][0] - 7, SF[k + 1][0], s) : 0; o[0] = o[1] = o[2] = 0; o[SF[k][1]] += 1 - t; if(t) o[SF[k + 1][1]] += t; return o; }
  const fondoA = s => { let k = 0; while(k + 1 < SF.length && SF[k + 1][0] <= s) k++; return C.mat[SF[k][1]]; };

  // ── case vere (rettangolo che contiene la pianta) ──
  const soleV = new THREE.Vector3(Math.sin(CI.az * Math.PI / 180) * Math.cos(CI.el * Math.PI / 180), Math.sin(CI.el * Math.PI / 180), -Math.cos(CI.az * Math.PI / 180) * Math.cos(CI.el * Math.PI / 180));
  const case_ = [], ostacoli = [];
  for(const b of tappa.b) {
    const V = []; for(let i = 1; i < b.length; i += 2) V.push([b[i] / 10 - X0, b[i + 1] / 10 - Z0]); let A = 0; for(let i = 0; i < V.length; i++) { const p = V[i], q = V[(i + 1) % V.length]; A += p[0] * q[1] - q[0] * p[1]; } A = Math.abs(A) / 2; if(A < 24) continue;
    let best = null; for(let i = 0; i < V.length; i++) { const p = V[i], q = V[(i + 1) % V.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if(l < 1) continue; const ux = (q[0] - p[0]) / l, uz = (q[1] - p[1]) / l; let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for(const v of V) { const a = v[0] * ux + v[1] * uz, c = -v[0] * uz + v[1] * ux; a0 = Math.min(a0, a); a1 = Math.max(a1, a); b0 = Math.min(b0, c); b1 = Math.max(b1, c); } const ar = (a1 - a0) * (b1 - b0); if(!best || ar < best.ar) best = { ar, ux, uz, l: (a1 - a0) / 2, w: (b1 - b0) / 2, ca: (a0 + a1) / 2, cb: (b0 + b1) / 2 }; }
    const o = best; let k = A / o.ar < .62 ? .82 : .97; o.l *= k; o.w *= k; o.x = o.ca * o.ux - o.cb * o.uz; o.z = o.ca * o.uz + o.cb * o.ux; if(o.w > o.l) { const t = o.l; o.l = o.w; o.w = t; const u = o.ux; o.ux = -o.uz; o.uz = u; }
    // mai una casa sulla strada: se l'angolo è troppo vicino si stringe, se non basta si toglie
    let ok = false; for(let g = 0; g < 5 && !ok; g++) { ok = true; for(let a = -1; a <= 1 && ok; a += .25) for(const c of [-1, -.5, 0, .5, 1]) { const x = o.x + o.ux * o.l * a - o.uz * o.w * c, z = o.z + o.uz * o.l * a + o.ux * o.w * c; if(vicino(x, z).e < HW + 2.4) { ok = false; break; } } if(!ok) { o.l *= .85; o.w *= .85; } }
    if(!ok || o.l < 2.5 || o.w < 2) continue;
    o.h = b[0] > 25 ? clamp(b[0] / 10, 3.4, 13) : A > 260 ? 7 : rr(1, 2.99) | 0 ? 6.4 : 3.6; o.h = Math.max(3.4, Math.round(o.h / 3.1) * 3.1 + .3); case_.push(o);
  }
  prog(.52); await pausa();
  // attorno alle ambulanze della Croce Rossa niente alberi, pubblico o massi
  let dentroCasa = (x, z, m) => { for(const o of case_) { const dx = x - o.x, dz = z - o.z; if(Math.abs(dx * o.ux + dz * o.uz) < o.l + m && Math.abs(-dx * o.uz + dz * o.ux) < o.w + m) return true; } return false; };
  const inAcqua = (x, z, m) => { for(const l of LA) if(Math.hypot(x - l.x, z - l.z) < l.r + m) return true; for(const g of GU) { const dx = x - g.x, dz = z - g.z; if(Math.abs(dx * g.fx + dz * g.fz) < g.w + m && Math.abs(dx * g.rx + dz * g.rz) < 60) return true; } return false; };

  { for(const o of [...soccorsi]) if([-3, 0, 3].some(p => dentroCasa(o.x + o.ux * p, o.z + o.uz * p, 1.6))) soccorsi.splice(soccorsi.indexOf(o), 1);
    const casa = dentroCasa; dentroCasa = (x, z, m) => casa(x, z, m) || soccorsi.some(o => { const dx = x - o.x, dz = z - o.z, k = m > 1 ? 2 : .5; return Math.abs(dx * o.ux + dz * o.uz) < 3 + m + k && Math.abs(-dx * o.uz + dz * o.ux) < 1.1 + m + k || o.via && Math.hypot(dx - o.ux * 2 + hz[Math.round(o.s / 2)] * o.l * 2, dz - o.uz * 2 - hx[Math.round(o.s / 2)] * o.l * 2) < 2.4 + m; }); for(const o of soccorsi) ostacoli.push({ casa: true, x: o.x, z: o.z, ux: o.ux, uz: o.uz, l: 2.95, w: 1, r: 3.2 }); }

  // ── alberi: boschi, siepi, cipressi, filari di vite ──
  const alberi = [], TIPI = [[0, 9.5], [1, 11], [2, 10], [3, 10.5], [4, 8.8], [5, 3.2], [6, 2.3], [7, 7]], mare = tappa.id === 'laghi';
  const pianta = (x, z, t, k, e) => { const h = TIPI[t][1] * k; alberi.push({ x, z, y: alt(x, z) - .15, w: h, h, t, c: rr(.78, 1.18), e }); if(e < HW + 14 && t < 5) ostacoli.push({ x, z, r: .38 + h * .012, tipo: 'albero' }); };
  const bosco = (x, z) => vn(x * .012 + 7, z * .012 + 3) * .65 + vn(x * .04, z * .04) * .35;
  const quanti = opt.basso ? .55 : 1;
  for(let i = 0; i < LEN * 1.15 * quanti; i++) { const s = rnd() * LEN, k = Math.round(s / 2), l = rnd() < .5 ? -1 : 1, e = HW + 3.6 + rnd() ** 1.5 * 60, x = px[k] - hz[k] * e * l, z = pz[k] + hx[k] * e * l, q = vicino(x, z); if(q.e < HW + 3.4 || dentroCasa(x, z, 2.5) || inAcqua(x, z, 3)) continue; const b = bosco(x, z), vicinoStr = q.e < HW + 7; let t; if(b > .56) t = [0, 1, 1, 7, 2, 0][rnd() * 6 | 0]; else if(b < .4 && rnd() < .45) continue; else t = rnd() < .5 ? 5 + (rnd() * 2 | 0) : rnd() < .4 ? 4 : [0, 7, 2, 3][rnd() * 4 | 0]; if(vicinoStr && t < 4 && rnd() < .5) t = 5; if(mare && t !== 4 && rnd() < .4) t = 6; pianta(x, z, t, rr(.72, 1.25), q.e); }
  for(let i = 0; i < 5200 * quanti; i++) { const x = rr(mx0 - 400, mx1 + 400), z = rr(mz0 - 400, mz1 + 400), b = bosco(x, z); if(b < .53 || vicino(x, z).e < 40 || dentroCasa(x, z, 3) || inAcqua(x, z, 6)) continue; pianta(x, z, [0, 1, 1, 7, 3][rnd() * 5 | 0], rr(.9, 1.4), 99); }
  for(const [s, l] of C.filari) { const k = Math.round(s / 2); for(let r = 0; r < 9; r++) for(let a = -22; a <= 22; a++) { const e = HW + 9 + r * 3.4, x = px[k] - hz[k] * e * l + hx[k] * a * 1.7, z = pz[k] + hx[k] * e * l + hz[k] * a * 1.7; if(vicino(x, z).e < HW + 5 || dentroCasa(x, z, 2) || inAcqua(x, z, 2)) continue; alberi.push({ x, z, y: alt(x, z) - .1, w: 2.5, h: 1.75, t: 6, c: rr(.9, 1.25), e: 99 }); } }
  // ombra degli alberi, segnata sul terreno
  const OB = 2, ow = Math.ceil((mx1 - mx0 + 200) / OB), oh = Math.ceil((mz1 - mz0 + 200) / OB), OM = new Uint8Array(ow * oh);
  if(!notte) for(const a of alberi) { const d = a.h * .55 / Math.max(.25, Math.tan(CI.el * Math.PI / 180)), nx = -soleV.x / Math.hypot(soleV.x, soleV.z), nz = -soleV.z / Math.hypot(soleV.x, soleV.z), r = a.w * .3, D = Math.min(d, 26); for(let q = 0; q <= 1.6; q += .4) { const cx = a.x + nx * D * q, cz = a.z + nz * D * q, R = q < .3 ? .8 : r; for(let b = -R; b <= R; b += OB) for(let c = -R; c <= R; c += OB) { if(b * b + c * c > R * R) continue; const i = Math.round((cx + b - mx0 + 100) / OB), j = Math.round((cz + c - mz0 + 100) / OB); if(i >= 0 && j >= 0 && i < ow && j < oh) OM[j * ow + i] = Math.min(255, OM[j * ow + i] + (q > .3 ? 105 : 60)); } } }
  const ombra = (x, z) => { const i = Math.round((x - mx0 + 100) / OB), j = Math.round((z - mz0 + 100) / OB); return i < 0 || j < 0 || i >= ow || j >= oh ? 0 : OM[j * ow + i] / 255; };
  prog(.62); await pausa();

  // ── luci e nebbia condivise ──
  const nebC = new THREE.Color(CI.neb), U = { uT: { value: 0 }, uSole: { value: soleV }, uSoleC: { value: new THREE.Color(CI.sole).multiplyScalar(CI.solI / 3) }, uSu: { value: new THREE.Color(CI.su) }, uGiu: { value: new THREE.Color(CI.giu) }, uNeb: { value: nebC }, uNebD: { value: CI.nebD }, uLuce: { value: new THREE.Color(CI.sole).lerp(new THREE.Color(CI.amb), .45).multiplyScalar(CI.luce) }, uNuv: { value: TX.nuvole }, uCop: { value: CI.nuv }, uNotte: { value: notte ? 1 : 0 }, uFaro: { value: new THREE.Vector3() }, uFaroD: { value: new THREE.Vector3(0, 0, -1) } };
  const NEB_V = 'varying float vDist;', NEB_F = 'uniform vec3 uNeb; uniform float uNebD; varying float vDist; vec3 neb(vec3 c){ float f=1.-exp(-uNebD*uNebD*vDist*vDist); return mix(c,uNeb,f); }';
  const NB = new THREE.FogExp2(CI.neb, CI.nebD), BAG = { value: C.bagnato || 0 }, PIO = { value: 0 };
  const FARO = 'uniform vec3 uFaro; uniform vec3 uFaroD; uniform float uNotte; float faro(vec3 p){ if(uNotte<.5) return 0.; vec3 d=p-uFaro; float l=length(d); return smoothstep(.80,.97,dot(d/l,uFaroD))*22./(8.+l*.55+l*l*.012); }';
  const FINE = '\n#include <tonemapping_fragment>\n\n#include <colorspace_fragment>';
  const cieloF = 'uniform vec3 uSole,uSoleC,uSu,uGiu; uniform float uCop; vec3 ciel(vec3 d){ float h=max(d.y,0.); vec3 c=mix(uGiu,uSu,1.-exp(-h*3.4)); float s=max(dot(d,uSole),0.); c+=uSoleC*(pow(s,9.)*.18+pow(s,220.)*.9); return c; }';
  const sh = o => { const m = mat(new THREE.ShaderMaterial(o)); for(const k in U) if(!(k in m.uniforms)) m.uniforms[k] = U[k]; return m; };

  // ── terreno ──
  const terM = mat(new THREE.MeshLambertMaterial());
  terM.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, { tA: { value: TX[C.mat[0]] }, tB: { value: TX[C.mat[1]] }, tC: { value: TX[C.mat[2]] }, tE: { value: TX.erba }, tR: { value: TX.roccia }, uHW: { value: HW }, uErba: { value: new THREE.Vector3(...C.erba) }, uSec: { value: C.secco }, uBag: BAG, uPio: PIO, uSab: { value: mare ? 1 : 0 } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aE; attribute float aO; attribute vec3 aS; varying float vE; varying float vO; varying vec3 vS; varying vec3 vP; varying vec3 vNN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvE=aE; vO=aO; vS=aS; vP=position; vNN=normal;');
    const asf = C.mat.map(m => m === 'asfalto' ? '1.' : '0.').join(','), fan = C.mat.map(m => m === 'fango' ? '1.' : '0.').join(','), sab = C.mat.map(m => m === 'sabbia' ? '1.' : '0.').join(','), sc = C.mat.map(m => ({ asfalto: '.22', ghiaia: '.34', sabbia: '.20', fango: '.24' })[m]);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying float vE; varying float vO; varying vec3 vS; varying vec3 vP; varying vec3 vNN; uniform sampler2D tA,tB,tC,tE,tR,uNuv; uniform float uPio,uHW,uSec,uBag,uSab,uT; uniform vec3 uErba; ${cieloF} vec3 lucido;
      vec3 du(sampler2D t, vec2 p, float n){ return mix(texture2D(t,p).rgb, texture2D(t,p.yx*.37+.31).rgb, n); }`)
      .replace('#include <map_fragment>', `
      vec2 w=vP.xz; float n1=texture2D(uNuv,w*.021).r, n2=texture2D(uNuv,w*.13+.4).r, n3=texture2D(uNuv,w*.0043).r; float nm=smoothstep(.35,.6,n1);
      vec3 er=du(tE,w*.16,nm)*uErba; er=mix(er, er.ggg*vec3(1.42,1.16,.62), uSec*smoothstep(.25,.7,n3)+.25*n2*uSec); er*=.72+.62*n3;
      er=mix(er, texture2D(tC,w*.2).rgb*vec3(.62,.56,.46), 0.);
      float asf=dot(vS,vec3(${asf})), fan=dot(vS,vec3(${fan})), sab=dot(vS,vec3(${sab}));
      vec3 st=du(tA,w*${sc[0]},nm*.6)*vS.x+du(tB,w*${sc[1]},nm*.6)*vS.y+du(tC,w*${sc[2]},nm*.6)*vS.z;
      float sol=(1.-asf)*(smoothstep(.62,.1,abs(vE-1.15-.35*(n1-.5)))+smoothstep(.55,.1,abs(vE-3.0-.5*(n2-.5)))*.45);
      st*=1.-.24*sol; st=mix(st, st*vec3(.60,.56,.52), fan*smoothstep(.45,.62,n2)*.55); st*=.84+.36*n1;
      st=mix(st, st*.62, asf*smoothstep(.5,.75,n2)*.25);
      float bordo=vE-uHW+(n2-.5)*mix(2.6,.5,asf)+(n1-.5)*mix(1.4,.1,asf); float mS=1.-smoothstep(-.35,.35,bordo);
      vec3 cig=mix(du(tB,w*.3,nm)*.8, st, .35)*mix(vec3(1.),vec3(.86,.8,.66),1.-uSab); float mC=(1.-smoothstep(.3,mix(3.0,9.,uSab),bordo+n2*2.))*.8;
      float rip=1.-normalize(vNN).y; vec3 ro=du(tR,vec2(w.x+w.y,vP.y)*.13,nm); vec3 ter=mix(er,ro*vec3(.95,.9,.8),smoothstep(.16,.34,rip+(n2-.5)*.12));
      vec3 col=mix(mix(ter,cig,mC),st,mS); col*=1.-vO*.62; lucido=vec3(0.);
      col*=1.-.26*uPio; float bagn=mS*(uBag*asf*smoothstep(.3,.6,n1+.25*n2)+fan*(.5+.5*uPio)*smoothstep(.42-.2*uPio,.66,n2)+(1.-asf)*uPio*.45*smoothstep(.45,.7,n2)); col*=1.-.42*bagn;
      vec3 V=normalize(vP-cameraPosition); vec3 Nn=normalize(vec3((n2-.5)*.10,1.,(n1-.5)*.10)); vec3 rf=reflect(V,Nn); rf.y=abs(rf.y); float fr=pow(1.-max(dot(-V,Nn),0.),4.); lucido=ciel(rf)*bagn*(fr*.85+.03)*(1.-vO*.5);
      diffuseColor.rgb=col;`).replace('#include <normal_fragment_maps>', opt.basso ? '#include <normal_fragment_maps>' : `#include <normal_fragment_maps>
 { float hh=dot(diffuseColor.rgb,vec3(.33)), vic=clamp(1.-length(vViewPosition)/38.,0.,1.); vec3 pp=-vViewPosition, dx=dFdx(pp), dy=dFdy(pp), r1=cross(dy,normal), r2=cross(normal,dx); float dt=dot(dx,r1); vec2 dh=clamp(vec2(dFdx(hh),dFdy(hh))*.20*vic,-.02,.02); normal=normalize(abs(dt)*normal-sign(dt)*(dh.x*r1+dh.y*r2)); }`).replace('#include <opaque_fragment>', 'outgoingLight+=lucido;\n#include <opaque_fragment>');
  };
  const TILE = 8, tg = new Map();
  for(let j = 0; j < GH - 1; j++) for(let i = 0; i < GW - 1; i++) { const k = (j / TILE | 0) * 1000 + (i / TILE | 0); (tg.get(k) || tg.set(k, []).get(k)).push(i, j); }
  const sv = [0, 0, 0], hAt = (x, z) => alt(clamp(x, gx0 + .01, gx0 + (GW - 1) * B - .01), clamp(z, gz0 + .01, gz0 + (GH - 1) * B - .01)); let nt = 0;
  for(const L of tg.values()) {
    let nv = 0, ni = 0; for(let q = 0; q < L.length; q += 2) { const f = fine[L[q + 1] * GW + L[q]]; nv += f < 0 ? 4 : M1 * M1; ni += f < 0 ? 6 : M * M * 6; }
    const p = new Float32Array(nv * 3), nn = new Float32Array(nv * 3), ae = new Float32Array(nv), ao = new Float32Array(nv), as = new Float32Array(nv * 3), ix = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let v = 0, w = 0;
    const put = (x, z, y, e, s) => { p[v * 3] = x; p[v * 3 + 1] = y; p[v * 3 + 2] = z; const d = e < 60 ? 2 : 14, a = hAt(x - d, z) - hAt(x + d, z), b = hAt(x, z - d) - hAt(x, z + d), l = Math.hypot(a, 2 * d, b); nn[v * 3] = a / l; nn[v * 3 + 1] = 2 * d / l; nn[v * 3 + 2] = b / l; ae[v] = e; ao[v] = ombra(x, z); fondo(s, sv); as[v * 3] = sv[0]; as[v * 3 + 1] = sv[1]; as[v * 3 + 2] = sv[2]; return v++; };
    for(let q = 0; q < L.length; q += 2) { const i = L[q], j = L[q + 1], f = fine[j * GW + i], x = gx0 + i * B, z = gz0 + j * B;
      if(f < 0) { const a = put(x, z, CH[j * GW + i], 60, 0), b = put(x + B, z, CH[j * GW + i + 1], 60, 0), c = put(x, z + B, CH[(j + 1) * GW + i], 60, 0), d = put(x + B, z + B, CH[(j + 1) * GW + i + 1], 60, 0); ix[w++] = a; ix[w++] = c; ix[w++] = b; ix[w++] = d; ix[w++] = b; ix[w++] = c; }
      else { const o = v; for(let b = 0; b < M1; b++) for(let a = 0; a < M1; a++) put(x + a * 2, z + b * 2, FH[f][b * M1 + a], FE[f][b * M1 + a], FS[f][b * M1 + a]); for(let b = 0; b < M; b++) for(let a = 0; a < M; a++) { const k = o + b * M1 + a; ix[w++] = k; ix[w++] = k + M1; ix[w++] = k + 1; ix[w++] = k + M1 + 1; ix[w++] = k + 1; ix[w++] = k + M1; } } }
    const g = geo(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nn, 3)); g.setAttribute('aE', new THREE.BufferAttribute(ae, 1)); g.setAttribute('aO', new THREE.BufferAttribute(ao, 1)); g.setAttribute('aS', new THREE.BufferAttribute(as, 3)); g.setIndex(new THREE.BufferAttribute(ix, 1));
    const m = new THREE.Mesh(g, terM); m.receiveShadow = true; m.matrixAutoUpdate = false; grp.add(m); if(++nt % 40 === 0) { prog(.62 + .16 * nt / tg.size); await pausa(); }
  }
  // ── San Marino intera sullo sfondo, col Titano vero ──
  { const S = 4, w = Math.floor((Q.w - 1) / S), h = Math.floor((Q.h - 1) / S), p = [], c = [], ix = [], bx = gx0 + (GW - 1) * B, bz = gz0 + (GH - 1) * B, col = new THREE.Color();
    for(let j = 0; j <= h; j++) for(let i = 0; i <= w; i++) { const x = Q.x0 + i * S * Q.d - X0, z = -(Q.y1 - j * S * Q.d) - Z0; let y = dem(x, z); if(x > gx0 - 60 && x < bx + 60 && z > gz0 - 60 && z < bz + 60) y -= 9; p.push(x, y, z); const a = dem(x + 40, z) - dem(x - 40, z), b = dem(x, z + 40) - dem(x, z - 40), rip = Math.hypot(a, b) / 80, f = vn((x + z * .3) * .0042, (z - x * .2) * .0042), bo = bosco(x, z); if(rip > .55) col.setRGB(.50, .47, .41); else if(bo > .52) col.setRGB(.075, .125, .045); else if(f < .4) col.setRGB(.20, .235, .085); else if(f < .62) col.setRGB(.34, .29, .14); else col.setRGB(.15, .21, .07); const k = .85 + .3 * vn(x * .02, z * .02); c.push(col.r * k, col.g * k, col.b * k); }
    for(let j = 0; j < h; j++) for(let i = 0; i < w; i++) { const k = j * (w + 1) + i, x = p[k * 3], z = p[k * 3 + 2]; if(x > gx0 + 20 && x + S * Q.d < bx - 20 && z > gz0 + 20 && z + S * Q.d < bz - 20) continue; ix.push(k, k + w + 1, k + 1, k + w + 2, k + 1, k + w + 1); }
    const g = geo(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals(); grp.add(new THREE.Mesh(g, mat(new THREE.MeshLambertMaterial({ vertexColors: true })))); }
  // le tre torri sul crinale
  const pietra = mat(new THREE.MeshLambertMaterial({ map: TX.roccia, color: notte ? 0xffd9a0 : 0xe8dcc4, emissive: notte ? 0x6b4a20 : 0 })), rosso = mat(new THREE.MeshLambertMaterial({ color: 0x8c4a30 }));
  { const box = (g, w, h, d, x, y, z) => { const b = geo(new THREE.BoxGeometry(w, h, d)); const u = b.attributes.uv; for(let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * w / 9, u.getY(i) * h / 9); const m = new THREE.Mesh(b, pietra); m.position.set(x, y + h / 2, z); g.add(m); return m; };
    const merli = (g, w, d, y, x = 0, z = 0) => { for(let a = -w / 2 + .7; a <= w / 2 - .6; a += 2.1) { box(g, 1.1, 1.5, .7, x + a, y, z - d / 2 + .3); box(g, 1.1, 1.5, .7, x + a, y, z + d / 2 - .3); } for(let a = -d / 2 + 2; a <= d / 2 - 1.6; a += 2.1) { box(g, .7, 1.5, 1.1, x - w / 2 + .3, y, z + a); box(g, .7, 1.5, 1.1, x + w / 2 - .3, y, z + a); } };
    for(const [x, y, t] of [[-900, -600, 0], [-725, -875, 1], [-650, -1125, 2]]) { const g = new THREE.Group(); g.position.set(x - X0, dem(x - X0, -y - Z0) - 4, -y - Z0); g.rotation.y = .45; const k = notte ? 1.15 : 1.55; g.scale.setScalar(k);
      if(t === 0) { box(g, 34, 13, 26, 0, 0, 0); merli(g, 34, 26, 13); box(g, 11, 30, 11, 4, 0, -2); box(g, 13, 2, 13, 4, 27, -2); merli(g, 13, 13, 29, 4, -2); box(g, 7, 20, 7, -13, 0, 8); const r = new THREE.Mesh(geo(new THREE.ConeGeometry(6.4, 5, 4)), rosso); r.position.set(-13, 22.4, 8); r.rotation.y = .785; g.add(r); }
      else if(t === 1) { box(g, 22, 9, 16, 0, 0, 0); merli(g, 22, 16, 9); box(g, 10, 25, 9, -2, 0, 0); box(g, 12, 2, 11, -2, 23, 0); merli(g, 12, 11, 25, -2, 0); box(g, 26, 5, 4, 20, 0, 0); }
      else { box(g, 7.5, 25, 7.5, 0, 0, 0); box(g, 9, 2, 9, 0, 23, 0); merli(g, 9, 9, 25); }
      grp.add(g); } }
  prog(.8); await pausa();

  // ── cielo ──
  { const m = sh({ side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: {}, vertexShader: 'varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
      fragmentShader: `varying vec3 vD; uniform sampler2D uNuv; uniform float uT,uNotte; uniform vec3 uNeb; ${cieloF}
      float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
      void main(){ vec3 d=normalize(vD); vec3 c=ciel(d); float h=max(d.y,0.);
        if(uNotte>.5){ vec2 g=vec2(atan(d.z,d.x)*60.,d.y*95.); vec2 id=floor(g); float r=h21(id); vec2 f=fract(g)-.5; c+=vec3(.9,.95,1.1)*step(.982,r)*smoothstep(.22,.0,length(f))*(.6+.4*sin(uT*3.+r*90.))*smoothstep(.03,.25,h); float mo=dot(d,uSole); c+=vec3(1.5,1.55,1.6)*smoothstep(.99955,.9997,mo)+vec3(.12,.15,.22)*pow(max(mo,0.),90.); }
        vec2 u=d.xz/(d.y+.16); float a=texture2D(uNuv,u*.10+uT*.0016).r, b=texture2D(uNuv,u*.27+vec2(.3,uT*.0024)).r; float k=a*.7+b*.38; float q=smoothstep(1.02-uCop,1.32-uCop,k+.12); float omb=smoothstep(.2,.95,k-texture2D(uNuv,(u+uSole.xz*.25)*.10+uT*.0016).r*.55);
        vec3 nu=mix(uSoleC*.92+uSu*.25,uSu*.45+uGiu*.42,omb); nu=mix(nu,uSoleC*1.5,pow(max(dot(d,uSole),0.),14.)*.5); if(uNotte>.5) nu=uGiu*.8; c=mix(c,nu,q*smoothstep(.0,.16,h)*.93); c=mix(uNeb,c,smoothstep(-.02,.16,d.y)); gl_FragColor=vec4(c,1.); ${FINE} }` });
    const s = new THREE.Mesh(geo(new THREE.SphereGeometry(50, 32, 20)), m); s.frustumCulled = false; s.renderOrder = -10; grp.add(s); }

  // ── acqua: guadi, laghi, pozzanghere ──
  const pozze = [];
  { const V = [], A = [], ix = [], T = [], add = (x, y, z, d, t) => { V.push(x, y, z); A.push(d); T.push(t); return A.length - 1; };
    for(const g of GU) { const na = Math.ceil((g.w + 5) * 2 / 1.5), nb = 40, o = A.length; for(let b = 0; b <= nb; b++) for(let a = 0; a <= na; a++) { const u = -(g.w + 5) + a * 1.5, w = (b / nb - .5) * 104, x = g.x + g.fx * u + g.rx * w, z = g.z + g.fz * u + g.rz * w; add(x, g.liv, z, (g.liv - alt(x, z)) * ss(52, 40, Math.abs(w)) - ss(44, 52, Math.abs(w)), mare ? 0 : .55); } for(let b = 0; b < nb; b++) for(let a = 0; a < na; a++) { const k = o + b * (na + 1) + a; ix.push(k, k + 1, k + na + 1, k + 1, k + na + 2, k + na + 1); } }
    for(const l of LA) { const o = A.length, R = 12, S = 48; for(let r = 0; r <= R; r++) for(let s = 0; s < S; s++) { const q = (l.r + 5) * r / R, a = s / S * 6.2832, x = l.x + Math.cos(a) * q, z = l.z + Math.sin(a) * q; add(x, l.liv, z, l.liv - alt(x, z), 0); } for(let r = 0; r < R; r++) for(let s = 0; s < S; s++) { const a = o + r * S + s, b = o + r * S + (s + 1) % S; ix.push(a, b, a + S, b, b + S, a + S); } }
    for(const [s0, s1, n, tp] of C.pozze) for(let k = 0; k < n; k++) { const s = rr(s0, s1), i = Math.round(s / 2), lat = (rnd() < .7 ? (rnd() < .5 ? -1 : 1) * rr(.7, 1.9) : rr(-HW + 1, HW - 1)), r = rr(.7, tp ? 2.3 : 1.7), el = rr(1.2, 2.4), x = px[i] - hz[i] * lat, z = pz[i] + hx[i] * lat; if(inAcqua(x, z, 6) || C.salti.some(j => Math.abs(j.s - s) < 30)) continue;
      const p = { x, z, r, el, fx: hx[i], fz: hz[i], tp }; pozze.push(p); const o = A.length, m = 8; for(let b = 0; b <= m; b++) for(let a = 0; a <= m; a++) { const u = (a / m * 2 - 1) * r * el, w = (b / m * 2 - 1) * r, X = x + p.fx * u - p.fz * w, Z = z + p.fz * u + p.fx * w, d = Math.hypot(u / el, w) / r; add(X, alt(X, Z) + .022, Z, (1 - d) * .22 + (vn(X * 1.3, Z * 1.3) - .5) * .16, tp ? 1 : .45); } for(let b = 0; b < m; b++) for(let a = 0; a < m; a++) { const k2 = o + b * (m + 1) + a; ix.push(k2, k2 + 1, k2 + m + 1, k2 + 1, k2 + m + 2, k2 + m + 1); } }
    if(ix.length) { const g = geo(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setAttribute('aD', new THREE.Float32BufferAttribute(A, 1)); g.setAttribute('aT', new THREE.Float32BufferAttribute(T, 1)); g.setIndex(ix);
      const m = sh({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: {}, vertexShader: `attribute float aD,aT; varying float vD,vT; varying vec3 vW; ${NEB_V} void main(){ vD=aD; vT=aT; vW=position; vec4 m=viewMatrix*vec4(position,1.); vDist=-m.z; gl_Position=projectionMatrix*m; }`,
        fragmentShader: `varying float vD,vT; varying vec3 vW; uniform sampler2D uNuv; uniform float uT; uniform vec3 uLuce; ${NEB_F} ${FARO} ${cieloF}
        void main(){ if(vD<.0) discard; vec2 w=vW.xz; float k=1.-vT*.55; vec2 a=vec2(texture2D(uNuv,w*.09+vec2(uT*.035,uT*.02)).r,texture2D(uNuv,w*.11-vec2(uT*.028,-uT*.03)).r)-.47; vec2 b=vec2(texture2D(uNuv,w*.31-uT*.06).r,texture2D(uNuv,w*.33+uT*.05).r)-.47;
          vec3 N=normalize(vec3((a.x*.55+b.x*.4)*k,1.,(a.y*.55+b.y*.4)*k)); vec3 V=normalize(vW-cameraPosition); vec3 R=reflect(V,N); R.y=abs(R.y); float f=.05+.95*pow(1.-max(dot(-V,N),0.),4.5);
          vec3 fondo=mix(vec3(.05,.17,.19),vec3(.17,.115,.065),clamp(vT*1.4,0.,1.))*uLuce*1.3; float sp=pow(max(dot(R,uSole),0.),260.)*6.; vec3 c=mix(fondo,ciel(R)*.92,f)+uSoleC*sp; float fa=faro(vW); c+=vec3(1.,.92,.75)*fa*.05;
          float sch=smoothstep(.10,.0,vD)*smoothstep(.42,.62,texture2D(uNuv,w*.4+uT*.05).r)*(1.-vT); c=mix(c,uLuce*.95,sch*.75); float al=smoothstep(0.,mix(.35,.05,vT),vD)*mix(.72,.9,vT); al=max(al*mix(.75,1.,f),sch*.8); gl_FragColor=vec4(neb(c),al); ${FINE} }` });
      const w = new THREE.Mesh(g, m); w.renderOrder = 2; w.frustumCulled = false; grp.add(w); } }

  // ── sagome (alberi, erba, pubblico): rettangoli che guardano chi guida, a blocchi ──
  const blocchi = [];
  function sagome(L, tex, nc, nr, o = {}) {
    const B2 = new Map(); for(const a of L) { const k = Math.floor(a.x / (o.blocco || 180)) * 4096 + Math.floor(a.z / (o.blocco || 180)); (B2.get(k) || B2.set(k, []).get(k)).push(a); }
    const m = sh({ side: THREE.DoubleSide, uniforms: { tM: { value: tex }, uL2: { value: new THREE.Vector3(...(o.tinta || [1, 1, 1])) } }, vertexShader: `attribute vec4 aP; attribute vec4 aQ; varying vec2 vU; varying float vC; varying vec3 vW; ${o.gente ? 'varying float vK;' : ''} uniform float uT; ${NEB_V} void main(){ vec3 c=aP.xyz; vec2 f=normalize(cameraPosition.xz-c.xz); vec3 r=vec3(f.y,0.,-f.x); float w=${(o.vento || 0).toFixed(3)} * position.y*position.y*sin(uT*1.7+c.x*.3+c.z*.21); ${o.gente ? 'float mi=fract(aQ.w*13.7)<.5?-1.:1.; w+=position.y*position.y*.05*sin(uT*(1.6+aQ.w*2.)+aQ.w*50.); vK=fract(aQ.w*31.3);' : 'const float mi=1.;'} float su=${o.salta ? 'max(0.,sin(uT*7.+aQ.w*40.))*.16*step(.35,fract(aQ.w*7.3))' : '0.'}; vec3 p=c+r*(position.x*aP.w+w)+vec3(0.,position.y*aQ.x+su,0.); vW=p; vC=aQ.z; float t=aQ.y; vU=(vec2(mod(t,${nc}.),${nr - 1}.-floor(t/${nc}.))+vec2(position.x*mi+.5,position.y))/vec2(${nc}.,${nr}.); vec4 q=viewMatrix*vec4(p,1.); vDist=-q.z; gl_Position=projectionMatrix*q; }`,
      fragmentShader: `uniform sampler2D tM; uniform vec3 uLuce,uL2; varying vec2 vU; varying float vC; varying vec3 vW; ${NEB_F} ${FARO} ${o.gente ? 'varying float vK;' : ''} void main(){ vec4 t=texture2D(tM,vU); if(t.a<${o.taglio || .42}) discard; ${o.gente ? `{ float mx=max(t.r,max(t.g,t.b)), mn=min(t.r,min(t.g,t.b)), rb=(t.r-t.b)/max(mx,.001); float pelle=smoothstep(.15,.30,rb)*smoothstep(.02,.09,(t.r-t.g)/max(mx,.001))*smoothstep(-.14,-.05,(t.g-t.b)/max(mx,.001))*smoothstep(.008,.025,mx); float a=(vK-.5)*5.4*(1.-pelle)*step(.3,vK); vec3 k=vec3(.57735); float ca=cos(a),sa=sin(a); t.rgb=max(t.rgb*ca+cross(k,t.rgb)*sa+k*dot(k,t.rgb)*(1.-ca),0.); }` : ''} vec3 c=t.rgb*uL2*vC; c*=uLuce*${o.forza || '1.5'}+vec3(1.,.93,.8)*faro(vW)*.55; gl_FragColor=vec4(neb(c),1.); ${FINE} }` });
    const pg = geo(new THREE.BufferGeometry()); pg.setAttribute('position', new THREE.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0], 3)); pg.setIndex([0, 1, 2, 0, 2, 3]);
    for(const l of B2.values()) { const g = geo(new THREE.InstancedBufferGeometry()); g.index = pg.index; g.setAttribute('position', pg.attributes.position); const p = new Float32Array(l.length * 4), q = new Float32Array(l.length * 4); let cx = 0, cy = 0, cz = 0; l.forEach((a, i) => { p.set([a.x, a.y, a.z, a.w], i * 4); q.set([a.h, a.t, a.c, rnd()], i * 4); cx += a.x; cy += a.y; cz += a.z; }); cx /= l.length; cy /= l.length; cz /= l.length; let R = 0; for(const a of l) R = Math.max(R, Math.hypot(a.x - cx, a.y - cy, a.z - cz) + a.h); g.setAttribute('aP', new THREE.InstancedBufferAttribute(p, 4)); g.setAttribute('aQ', new THREE.InstancedBufferAttribute(q, 4)); g.instanceCount = l.length; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(cx, cy, cz), R); const me = new THREE.Mesh(g, m); me.matrixAutoUpdate = false; grp.add(me); blocchi.push({ me, x: cx, z: cz, R, max: o.max || 1e9 }); }
  }
  sagome(alberi, TX.alberi, 4, 2, { vento: .10, forza: '1.75' });
  const TA = tela(512, 128, (x, w, h) => { for(let t = 0; t < 4; t++) for(let i = 0; i < 46; i++) { const cx = t * 128 + 64 + (Math.random() - .5) * 78, hh = (.35 + Math.random() * .6) * h, b = (Math.random() - .5) * 46, g = x.createLinearGradient(0, h, 0, h - hh), k = Math.random(), A = t === 3 ? ['#6d5a2c', '#d8bd77'] : t === 2 ? ['#4a5426', '#b7a858'] : ['#33471c', k > .5 ? '#7f9a44' : '#96a552']; g.addColorStop(0, A[0]); g.addColorStop(1, A[1]); x.fillStyle = g; x.beginPath(); x.moveTo(cx - 2.6, h); x.quadraticCurveTo(cx + b * .3, h - hh * .6, clamp(cx + b, t * 128 + 3, t * 128 + 125), h - hh); x.quadraticCurveTo(cx + b * .3 + 3, h - hh * .5, cx + 2.6, h); x.fill(); } });
  const erba = []; for(let i = 0; i < LEN * (opt.basso ? 3 : 7); i++) { const s = rnd() * LEN, k = Math.round(s / 2), l = rnd() < .5 ? -1 : 1, e = HW + .55 + rnd() ** 1.6 * 11, x = px[k] - hz[k] * e * l + hx[k] * rr(-1, 1), z = pz[k] + hx[k] * e * l + hz[k] * rr(-1, 1); if(mare && rnd() < .55) continue; if(vicino(x, z).e < HW + .5 || inAcqua(x, z, 0) || dentroCasa(x, z, .3)) continue; const h = rr(.28, .85); erba.push({ x, z, y: alt(x, z) - .04, w: h * 1.5, h, t: mare ? 2 + (rnd() * 2 | 0) : rnd() < C.secco ? 2 + (rnd() * 2 | 0) : rnd() * 2 | 0, c: rr(.75, 1.2) }); }
  sagome(erba, TA, 4, 1, { blocco: 48, max: opt.basso ? 80 : 120, vento: .12, taglio: .5, forza: '.92' });
  prog(.88); await pausa();

  // ── case ──
  { const F = [0, 1, 2, 3].map(() => ({ p: [], u: [], c: [], n: [] })), T = { p: [], u: [], c: [], n: [] }, tinte = [[1, .93, .8], [1, .85, .7], [.95, .95, .92], [1, .9, .62], [.92, .8, .72], [.9, .9, .84]];
    const quad = (o, a, b, c, d, u, t) => { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; for(const [q, w] of [[a, 0], [b, 1], [c, 2], [a, 0], [c, 2], [d, 3]]) { o.p.push(...q); o.u.push(...u[w]); o.c.push(...t); o.n.push(nx / l, ny / l, nz / l); } };
    for(const o of case_) { const y = alt(o.x, o.z), base = Math.min(...[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b]) => alt(o.x + o.ux * o.l * a - o.uz * o.w * b, o.z + o.uz * o.l * a + o.ux * o.w * b))) - .6, top = Math.max(y, base + .6) + o.h, W = (a, b, h) => [o.x + o.ux * o.l * a - o.uz * o.w * b, h, o.z + o.uz * o.l * a + o.ux * o.w * b], t = tinte[rnd() * 6 | 0].map(v => v * rr(.86, 1.05)), f = F[rnd() * 4 | 0], vt = 0;
      for(const [a, b, L] of [[[-1, 1], [1, 1], o.l], [[1, -1], [-1, -1], o.l], [[1, 1], [1, -1], o.w], [[-1, -1], [-1, 1], o.w]]) { const u = Math.max(1, Math.round(L * 2 / 3.1)) / 4, v = (top - base) / 12.4, k = (1 - (o.h / 12.4) % 1) % 1; quad(f, W(a[0], a[1], base), W(b[0], b[1], base), W(b[0], b[1], top), W(a[0], a[1], top), [[0, k - (v - o.h / 12.4)], [u, k - (v - o.h / 12.4)], [u, k + o.h / 12.4], [0, k + o.h / 12.4]], t); }
      const s = 1 + .5 / o.l, r = 1 + .5 / o.w, hh = o.w * .42, rg = Math.max(0, 1 - o.w / o.l), e = top - .12, uu = o.l / 2.4, uv = o.w / 2.2; quad(T, W(-s, r, e), W(s, r, e), W(rg, 0, top + hh), W(-rg, 0, top + hh), [[0, 0], [uu * 2, 0], [uu * 1.6, uv], [uu * .4, uv]], [1, 1, 1]); quad(T, W(s, -r, e), W(-s, -r, e), W(-rg, 0, top + hh), W(rg, 0, top + hh), [[0, 0], [uu * 2, 0], [uu * 1.6, uv], [uu * .4, uv]], [1, 1, 1]); quad(T, W(s, r, e), W(s, -r, e), W(rg, 0, top + hh), W(rg, 0, top + hh), [[0, 0], [uv * 2, 0], [uv, uv], [uv, uv]], [.95, .95, .95]); quad(T, W(-s, -r, e), W(-s, r, e), W(-rg, 0, top + hh), W(-rg, 0, top + hh), [[0, 0], [uv * 2, 0], [uv, uv], [uv, uv]], [.95, .95, .95]);
      if(vicino(o.x, o.z).e < o.l + 34) ostacoli.push({ casa: true, x: o.x, z: o.z, ux: o.ux, uz: o.uz, l: o.l, w: o.w, r: Math.hypot(o.l, o.w) }); }
    [...F.map((f, i) => [f, TX['facciata' + i]]), [T, TX.tetto]].forEach(([f, t], i) => { if(!f.p.length) return; const g = geo(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(f.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(f.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(f.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(f.c, 3)); const m = mat(new THREE.MeshLambertMaterial({ map: t, vertexColors: true, side: i > 3 ? THREE.DoubleSide : THREE.FrontSide }));
      if(notte && i < 4) m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nvec2 q=vMapUv*4.; vec2 qi=floor(q); vec2 qf=fract(q); float hs=fract(sin(dot(qi,vec2(12.98,78.23)))*43758.5); float fi=step(.36,qf.x)*step(qf.x,.7)*step(.28,qf.y)*step(qf.y,.74); totalEmissiveRadiance+=vec3(1.,.66,.28)*fi*step(.52,hs)*(.5+hs);'); };
      const me = new THREE.Mesh(g, m); me.castShadow = me.receiveShadow = true; grp.add(me); }); }

  // ── arredo della tappa ──
  const F = (s, w = 800) => w + ' ' + s + 'px "Barlow Condensed","Arial Narrow",sans-serif', bar = [], SU = (s, d) => { const i = clamp(Math.round(s / 2), 0, N - 1), x = px[i] - hz[i] * d, z = pz[i] + hx[i] * d; return { x, z, y: alt(x, z), hx: hx[i], hz: hz[i], i }; };
  const met = mat(new THREE.MeshLambertMaterial({ color: 0xb9bdc2 })), scu = mat(new THREE.MeshLambertMaterial({ color: 0x24262b })), lam = (t, o) => mat(new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide, emissive: notte ? 0xffffff : 0, emissiveMap: notte ? t : null, emissiveIntensity: .22, ...o }));
  const SCR = ['PSRally', 'CENTRALE 118', 'TITANUS SUM', 'PIADINA DEL NONNO', 'SAN MARINO', 'TORTA TRE MONTI', 'PRONTO SOCCORSO', 'TERRA DELLA LIBERTÀ'];
  const TS = tela(1024, 1024, (x, w) => { SCR.forEach((s, i) => { const y = i * 128, c = [['#f4f1e8', '#d1342b'], ['#d1342b', '#fff'], ['#5fa8dc', '#fff'], ['#f2c230', '#2a2320'], ['#fff', '#2d7cba'], ['#5a2d18', '#f6e3b8'], ['#1f7a4d', '#fff'], ['#2d7cba', '#fff']][i]; x.fillStyle = c[0]; x.fillRect(0, y, w, 128); x.fillStyle = c[1]; x.textAlign = 'center'; x.textBaseline = 'middle'; let f = 104; x.font = F(f); while(x.measureText(s).width > 940) { f -= 4; x.font = F(f); } x.fillText(s, w / 2, y + 68); }); });
  const stM = lam(TS), stP = [], stU = [], stI = [];
  const striscione = (a, b, t, h = .95, y0 = .12) => { const o = stP.length / 3; stP.push(a.x, a.y + y0, a.z, b.x, b.y + y0, b.z, b.x, b.y + y0 + h, b.z, a.x, a.y + y0 + h, a.z); const v = 1 - t / 8; stU.push(0, v - .123, 1, v - .123, 1, v - .002, 0, v - .002); stI.push(o, o + 1, o + 2, o, o + 2, o + 3); };
  const fila = (s0, s1, l, off = 1.7) => { let k = rnd() * 8 | 0; for(let s = s0; s < s1 - 1; s += 6) { const e = Math.min(s1, s + 6), a = SU(s, l * (HW + off)), b = SU(e, l * (HW + off)); if(l > 0) striscione(b, a, k++ % 8); else striscione(a, b, k++ % 8); } bar.push({ s0, s1, l, d: HW + off }); };
  for(const l of [1, -1]) fila(2, soccorsi.some(o => o.l === l && o.s < 64) ? 44 : 58, l); fila(LEN - 118, LEN - 8, 1); fila(LEN - 118, LEN - 8, -1);
  // archi di partenza e arrivo
  const PART = 34, ARR = LEN - 62;
  const arco = (s, t1, t2, c) => { const a = SU(s, 0), g = new THREE.Group(); g.position.set(a.x, a.y, a.z); g.rotation.y = Math.atan2(-a.hx, -a.hz); const w = HW + 1.5, tx = tela(1024, 192, (x, W, H) => { x.fillStyle = c; x.fillRect(0, 0, W, H); x.fillStyle = 'rgba(255,255,255,.16)'; for(let i = -4; i < 30; i++) { x.beginPath(); x.moveTo(i * 60, H); x.lineTo(i * 60 + 22, H); x.lineTo(i * 60 + 62, 0); x.lineTo(i * 60 + 40, 0); x.fill(); } x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = F(118); x.fillText(t1, W / 2, 74); x.font = F(46, 600); x.fillText(t2, W / 2, 158); });
    const m = lam(tx), pm = mat(new THREE.MeshLambertMaterial({ color: c, emissive: notte ? c : 0, emissiveIntensity: .25 })); const b = new THREE.Mesh(geo(new THREE.CapsuleGeometry(.62, w * 2, 8, 18)), pm); b.rotation.z = Math.PI / 2; b.position.y = 5.5; g.add(b); for(const l of [-1, 1]) { const p = new THREE.Mesh(geo(new THREE.CylinderGeometry(.58, .72, 5.6, 18)), pm); p.position.set(l * w, 2.7, 0); g.add(p); const q = new THREE.Mesh(geo(new THREE.PlaneGeometry(w * 2 - .3, 1.55)), m); q.position.set(0, 5.5, l * .66); if(l < 0) q.rotation.y = Math.PI; g.add(q); ostacoli.push({ x: a.x - a.hz * w * l, z: a.z + a.hx * w * l, r: .75, tipo: 'arco' }); }
    g.traverse(o => { if(o.isMesh) o.castShadow = true; }); grp.add(g); };
  arco(PART + 6, 'PARTENZA', 'PSRally · TAPPA ' + tappa.nome, '#2d7cba'); arco(ARR, 'ARRIVO', 'PSRally · TAPPA ' + tappa.nome, '#d1342b');
  // riga a scacchi per terra
  const nastro = (s0, s1, d0, d1, m, y = .03, rep = 1) => { const p = [], u = [], ix = []; let k = 0; const st = Math.max(1, Math.round((s1 - s0) / 1)); for(let q = 0; q <= st; q++) { const f = lerp(s0, s1, q / st) / 2, i = clamp(Math.floor(f), 0, N - 2), t = f - i, x = lerp(px[i], px[i + 1], t), z = lerp(pz[i], pz[i + 1], t), X = lerp(hx[i], hx[i + 1], t), Z = lerp(hz[i], hz[i + 1], t); const nd = Math.max(1, Math.ceil(Math.abs(d1 - d0) / 1)); for(let e = 0; e <= nd; e++) { const d = lerp(d0, d1, e / nd), a = x - Z * d, b = z + X * d; p.push(a, alt(a, b) + y, b); u.push(e / nd, q / st * rep); if(q < st && e < nd) { const o = k + q * (nd + 1) + e; ix.push(o, o + 1, o + nd + 1, o + 1, o + nd + 2, o + nd + 1); } } } const g = geo(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); g.computeVertexNormals(); const e = new THREE.Mesh(g, m); e.receiveShadow = true; e.renderOrder = 1; grp.add(e); return e; };
  const sc = tela(256, 64, (x) => { for(let a = 0; a < 16; a++) for(let b = 0; b < 4; b++) { x.fillStyle = (a + b) & 1 ? '#111' : '#f4f4f0'; x.fillRect(a * 16, b * 16, 16, 16); } }), pit = o => mat(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, ...o }));
  nastro(PART, PART + 1.6, -HW + .2, HW - .2, pit({ map: sc, opacity: .85 })); nastro(ARR, ARR + 1.6, -HW + .2, HW - .2, pit({ map: sc, opacity: .9 }));
  // strisce dell'asfalto
  const tr = tela(8, 256, (x) => { x.clearRect(0, 0, 8, 256); x.fillStyle = '#e9e7de'; x.fillRect(0, 0, 8, 120); }, true), biM = pit({ color: 0xdedcd2, opacity: .72 }), trM = pit({ map: tr, opacity: .75 });
  SF.forEach(([s, k], q) => { if(C.mat[k] !== 'asfalto') return; const a = s + (s ? 10 : 0), b = (q + 1 < SF.length ? SF[q + 1][0] - 9 : LEN); for(let u = a; u < b; u += 200) { const e = Math.min(b, u + 200); nastro(u, e, -.07, .07, trM, .028, (e - u) / 7); nastro(u, e, HW - .55, HW - .43, biM, .028); nastro(u, e, -HW + .43, -HW + .55, biM, .028); } });
  // curve: note del navigatore, frecce, guard-rail, balle di paglia, pubblico
  const curve = []; { let i = 4; while(i < N - 6) { if(Math.abs(ka[i]) > 1 / 95) { const sg = Math.sign(ka[i]); let j = i, km = 0, ang = 0; while(j < N - 4 && ka[j] * sg > 1 / 130) { km = Math.max(km, Math.abs(ka[j])); ang += Math.abs(ka[j]) * 2; j++; } if(ang > .28) { const R = 1 / km, g = R < 17 && ang > 1.9 ? 0 : R < 22 ? 1 : R < 30 ? 2 : R < 42 ? 3 : R < 62 ? 4 : 5; curve.push({ s0: i * 2, s1: j * 2, sg, R, ang, g, stringe: false }); } i = Math.max(j, i + 1); } else i++; } }
  const gente = [], TP = 23, FO = opt.basso ? 1 : 2.3, folla = (s, l, n, off = 3.4) => { n = Math.round(n * FO); const lg = 13 + n * .10; for(let k = 0; k < n; k++) { const e = SU(clamp(s + rr(-lg, lg), 2, LEN - 3), l * (HW + off + rnd() ** 1.5 * 6.5)); if(vicino(e.x, e.z).e < HW + 2.6 || dentroCasa(e.x, e.z, .6) || inAcqua(e.x, e.z, 1)) continue; const h = rr(1.6, 1.86); gente.push({ x: e.x, z: e.z, y: e.y - .02, w: h * .59, h: h * 1.18, t: rnd() * TP | 0, c: rr(.82, 1.08) }); } };
  const frP = { sx: [], dx: [] }, paglia = [];
  for(const c of curve) { const l = c.sg, mezzo = (c.s0 + c.s1) / 2;   // l = +1: curva a sinistra, l'esterno è a destra (+)
    if(c.g <= 3 && c.s0 > 90 && c.s0 < ARR - 20) { for(const k of [0, 5]) frP[c.sg > 0 ? 'sx' : 'dx'].push(SU(c.s0 + 4 + k * 1.4, l * (HW + 1.7))); }
    const asf = fondoA(mezzo) === 'asfalto';
    if((asf || c.g <= 1) && c.g <= 4 && c.s0 > 70 && c.s1 < ARR - 10 && !GU.some(g => Math.abs(g.s - mezzo) < 40)) { if(asf) bar.push({ s0: c.s0 + 12, s1: c.s1 + 12, l, d: HW + 1.15, rail: true }); else for(let s = c.s0 + 12; s < c.s1 + 4; s += 1.9) { const e = SU(s, l * (HW + 1.5)); paglia.push(e); } if(!asf) bar.push({ s0: c.s0 + 12, s1: c.s1 + 4, l, d: HW + 1.1, molle: true }); }
    if(c.g <= 2 && c.s0 > 100) folla(mezzo, l, 16, asf ? 3.6 : 4.2); }
  C.salti.forEach(j => { folla(j.s + 4, 1, 26); folla(j.s + 4, -1, 22); fila(j.s - 16, j.s + 26, 1, 2.1); fila(j.s - 16, j.s + 26, -1, 2.1); }); GU.forEach(g => { folla(g.s - g.w - 15, 1, 18); folla(g.s + g.w + 15, -1, 18); }); folla(20, 1, 24); folla(24, -1, 24); folla(46, 1, 14); for(const d of [-18, 6, 30]) { folla(ARR + d, 1, 22); folla(ARR + d, -1, 22); }
  // gruppetti lungo tutta la tappa, come alle prove speciali vere
  for(let s = 105; s < ARR - 40; s += rr(26, 52)) { folla(s, rnd() < .5 ? -1 : 1, rr(3, 9), 3.2); if(rnd() < .4) folla(s + 8, rnd() < .5 ? -1 : 1, rr(2, 6), 4); }
  sagome(gente, TX.gente, 8, 3, { gente: true, blocco: 90, max: 260, salta: true, taglio: .5, forza: '1.25' });
  { const g = geo(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(stP, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(stU, 2)); g.setIndex(stI); g.computeVertexNormals(); const m = new THREE.Mesh(g, stM); m.receiveShadow = true; grp.add(m); }
  const O3 = new THREE.Object3D(), ist = (g, m, L, f, omb = true) => { if(!L.length) return; const I = new THREE.InstancedMesh(geo(g), m, L.length); L.forEach((e, i) => { O3.position.set(e.x, e.y, e.z); O3.rotation.set(0, 0, 0); O3.scale.set(1, 1, 1); f(O3, e, i); O3.updateMatrix(); I.setMatrixAt(i, O3.matrix); }); I.castShadow = omb; I.receiveShadow = true; I.computeBoundingSphere(); grp.add(I); usati.push(I); return I; };
  const gira = e => Math.atan2(-e.hx, -e.hz);
  for(const k of ['sx', 'dx']) { const t = tela(256, 96, (x) => { x.fillStyle = '#d1342b'; x.fillRect(0, 0, 256, 96); x.strokeStyle = '#fff'; x.lineWidth = 17; for(let i = 0; i < 3; i++) { const a = 46 + i * 80, d = k === 'sx' ? -1 : 1; x.beginPath(); x.moveTo(a - 16 * d, 12); x.lineTo(a + 18 * d, 48); x.lineTo(a - 16 * d, 84); x.stroke(); } }); ist(new THREE.PlaneGeometry(2.1, .8), lam(t, { emissiveIntensity: .35 }), frP[k], (o, e) => { o.position.y += 1.05; o.rotation.y = gira(e) + Math.PI * 0; }); }
  const pali = []; for(const k of ['sx', 'dx']) for(const e of frP[k]) for(const d of [-.8, .8]) pali.push({ ...e, x: e.x - e.hz * d, z: e.z + e.hx * d }); ist(new THREE.CylinderGeometry(.035, .035, 1.5, 6), met, pali, o => { o.position.y += .72; });
  const pgT = tela(128, 128, (x) => { x.fillStyle = '#b8933f'; x.fillRect(0, 0, 128, 128); for(let i = 0; i < 1500; i++) { x.strokeStyle = ['#e3c676', '#8d6b2a', '#cfae5c', '#f0dc9c'][Math.random() * 4 | 0]; x.beginPath(); const a = Math.random() * 128, b = Math.random() * 128; x.moveTo(a, b); x.lineTo(a + (Math.random() - .5) * 22, b + (Math.random() - .5) * 5); x.stroke(); } x.fillStyle = '#7a3b2a'; x.fillRect(28, 0, 3, 128); x.fillRect(96, 0, 3, 128); });
  ist(new THREE.BoxGeometry(.75, .7, 1.75), mat(new THREE.MeshLambertMaterial({ map: pgT })), paglia, (o, e, i) => { o.position.y += .3; o.rotation.y = gira(e) + (i * 1.7 % 1 - .5) * .22; });
  // guard-rail
  { const p = [], u = [], ix = [], po = []; for(const b of bar) if(b.rail) { let o = -1; for(let s = b.s0; s <= b.s1; s += 2) { const e = SU(s, b.l * b.d), k = p.length / 3; for(const [y, d] of [[.42, 0], [.52, .07], [.6, 0], [.68, .07], [.8, 0]]) p.push(e.x + e.hz * d * b.l, e.y + y, e.z - e.hx * d * b.l); if(o >= 0) for(let q = 0; q < 4; q++) ix.push(o + q, k + q, k + q + 1, o + q, k + q + 1, o + q + 1); o = k; if((s - b.s0) % 4 < 2) po.push({ ...e, x: e.x - e.hz * .1 * b.l, z: e.z + e.hx * .1 * b.l }); } }
    if(ix.length) { const g = geo(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat(new THREE.MeshPhongMaterial({ color: 0xb4b9be, side: THREE.DoubleSide, shininess: 50, specular: 0x889099 }))); m.castShadow = true; grp.add(m); ist(new THREE.BoxGeometry(.12, .95, .12), met, po, o => { o.position.y += .3; }); } }
  // bandiere bianche e azzurre di San Marino
  const bnT = tela(256, 170, (x) => { x.fillStyle = '#fbfbf8'; x.fillRect(0, 0, 256, 85); x.fillStyle = '#5fb0e5'; x.fillRect(0, 85, 256, 85); x.save(); x.translate(128, 90); x.fillStyle = '#2f8f4e'; x.beginPath(); x.ellipse(0, 4, 36, 38, 0, 0, 7); x.fill(); x.fillStyle = '#5fb0e5'; x.beginPath(); x.ellipse(0, 2, 27, 30, 0, 0, 7); x.fill(); x.fillStyle = '#3d7a3a'; x.beginPath(); x.moveTo(-27, 14); x.lineTo(-16, -2); x.lineTo(-8, 8); x.lineTo(0, -6); x.lineTo(8, 8); x.lineTo(16, -2); x.lineTo(27, 14); x.quadraticCurveTo(0, 42, -27, 14); x.fill(); x.fillStyle = '#f6f6f0'; for(const d of [-16, 0, 16]) { x.fillRect(d - 3, d ? -14 : -19, 6, 14); x.fillRect(d - 4, d ? -16 : -21, 8, 3); } x.fillStyle = '#e8b52c'; x.beginPath(); x.moveTo(-15, -40); x.lineTo(-17, -54); x.lineTo(-8, -47); x.lineTo(0, -58); x.lineTo(8, -47); x.lineTo(17, -54); x.lineTo(15, -40); x.fill(); x.restore(); });
  const bd = []; for(const s of [8, 26, 52, ARR - 44, ARR - 22, ARR + 12, ARR + 34]) for(const l of [-1, 1]) bd.push(SU(s, l * (HW + 2.6))); for(const j of C.salti) for(const l of [-1, 1]) bd.push(SU(j.s + 10, l * (HW + 3))); for(const c of curve) if(c.g <= 1) bd.push(SU((c.s0 + c.s1) / 2, c.sg * (HW + 3.2)));
  for(let i = bd.length; i--;) if(soccorsi.some(o => Math.hypot(o.x - bd[i].x, o.z - bd[i].z) < 6)) bd.splice(i, 1);
  ist(new THREE.CylinderGeometry(.045, .06, 6.4, 7), met, bd, o => { o.position.y += 3.1; });
  { const g = new THREE.PlaneGeometry(2.7, 1.8, 14, 4); g.translate(1.35, 0, 0); const m = lam(bnT, { emissiveIntensity: .3 }); m.onBeforeCompile = s => { s.uniforms.uT = U.uT; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat fa=instanceMatrix[3][0]*.7; transformed.z+=sin(position.x*2.6-uT*6.5+fa)*.17*position.x; transformed.y+=sin(position.x*1.7-uT*5.+fa)*.05*position.x;'); }; ist(g, m, bd, (o, e, i) => { o.position.y += 5.35; o.rotation.y = .7 + (i % 3) * .16; }); }
  // cartelli blu con il nome vero della via
  for(const [s, nome] of tappa.v) { if(s > ARR - 60) continue; const e = SU(Math.max(76, s + 14), HW + 1.9), t = tela(512, 128, (x, w, h) => { x.fillStyle = '#f6f5ef'; x.fillRect(0, 0, w, h); x.strokeStyle = '#2d5f9e'; x.lineWidth = 9; x.strokeRect(9, 9, w - 18, h - 18); x.fillStyle = '#1d3f73'; x.textAlign = 'center'; x.textBaseline = 'middle'; let f = 62; x.font = F(f); while(x.measureText(nome).width > 456) { f -= 3; x.font = F(f); } x.fillText(nome, w / 2, h / 2 + 3); }), m = new THREE.Mesh(geo(new THREE.PlaneGeometry(2.3, .575)), lam(t)); m.position.set(e.x, e.y + 2.25, e.z); m.rotation.y = gira(e); grp.add(m); const p = new THREE.Mesh(geo(new THREE.CylinderGeometry(.04, .04, 2.6, 6)), met); p.position.set(e.x, e.y + 1.25, e.z); grp.add(p); }
  // porta di pietra della Città, dopo l'arrivo di San Marino
  if(notte) { const e = SU(LEN - 26, 0), g = new THREE.Group(); g.position.set(e.x, e.y, e.z); g.rotation.y = gira(e); const bx = (w, h, d, x, y) => { const b = geo(new THREE.BoxGeometry(w, h, d)), u = b.attributes.uv; for(let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * w / 5, u.getY(i) * h / 5); const m = new THREE.Mesh(b, pietra); m.position.set(x, y + h / 2, 0); m.castShadow = true; g.add(m); }; for(const l of [-1, 1]) { bx(3.4, 11, 3.6, l * (HW + 2.6), -1); bx(9, 6.5, 1.4, l * (HW + 8.6), -1); } bx(HW * 2 + 2, 3.8, 3.2, 0, 6.2); for(let a = -HW - 4; a <= HW + 4; a += 1.5) bx(.85, 1.2, 1, a, 10); const st = new THREE.Mesh(geo(new THREE.PlaneGeometry(2, 1.33)), lam(bnT)); st.position.set(0, 8.2, 1.7); g.add(st); grp.add(g); }
  // notte: lampioni, pozze di luce sull'asfalto, flash dei fotografi
  const flash = [], glow = tela(64, 64, (x) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
  if(notte) { const la = []; for(let s = 14; s < LEN - 10; s += 40) la.push(SU(s, ((s / 40 | 0) & 1 ? 1 : -1) * (HW + 1.8))); ist(new THREE.CylinderGeometry(.06, .09, 6.6, 7), scu, la, o => { o.position.y += 3.2; }); const pz2 = new Float32Array(la.length * 3); la.forEach((e, i) => pz2.set([e.x, e.y + 6.5, e.z], i * 3)); const g = geo(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(pz2, 3)); grp.add(new THREE.Points(g, mat(new THREE.PointsMaterial({ map: glow, color: 0xffc070, size: 4.6, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }))));
    const lm = pit({ map: glow, color: 0x000000, emissive: 0xffdcb0, emissiveMap: glow, emissiveIntensity: .24, blending: THREE.AdditiveBlending }); la.forEach((e, i) => { const s = clamp(e.i * 2, 9, LEN - 9), o = ((s / 40 | 0) & 1 ? 1 : -1); nastro(s - 9, s + 9, -HW * 1.9 + o * 2, HW * 1.9 + o * 2, lm, .035).renderOrder = 1; }); }
  gente.forEach((e, i) => { if(i % (notte ? 5 : 12) === 0) flash.push(e); });
  const fg = geo(new THREE.BufferGeometry()); fg.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(18), 3)); const fl = new THREE.Points(fg, mat(new THREE.PointsMaterial({ map: glow, color: 0xffffff, size: notte ? 5 : 2.4, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }))); fl.frustumCulled = false; grp.add(fl); let flT = 0;
  // massi
  { const L = []; for(let i = 0; i < 170; i++) { const e = SU(rr(80, ARR), (rnd() < .5 ? -1 : 1) * (HW + rr(4, 16))), r = rr(.35, 1.5); if(vicino(e.x, e.z).e < HW + 3.5 || dentroCasa(e.x, e.z, 1.5) || inAcqua(e.x, e.z, 0)) continue; L.push({ ...e, r }); ostacoli.push({ x: e.x, z: e.z, r: r * .8, tipo: 'masso' }); } const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position; for(let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = .72 + .5 * vn(x * 1.7 + 9, z * 1.7 + y * 1.3); p.setXYZ(i, x * k, y * k * .75, z * k); } g.computeVertexNormals(); ist(g, mat(new THREE.MeshLambertMaterial({ map: TX.roccia })), L, (o, e, i) => { o.position.y += e.r * .12; o.scale.setScalar(e.r); o.rotation.set(i * .7, i * 2.1, 0); }); }

  // ── luci ──
  const sole = new THREE.DirectionalLight(CI.sole, CI.solI); sole.castShadow = !opt.basso; sole.shadow.mapSize.set(1024, 1024); Object.assign(sole.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 160 }); sole.shadow.bias = -.0012; sole.shadow.normalBias = .05; sole.shadow.radius = 1.4; const volta = new THREE.HemisphereLight(CI.amb, CI.terra, CI.ambI * (notte ? 1 : 1.25)); sole.layers.enable(1); volta.layers.enable(1); grp.add(sole, sole.target, volta);
  // pioggia: righe d'acqua intorno alla telecamera, inclinate dalla velocità
  let pioM = null, pioU = null; if(cli === 2 || cli === 5) { const n = opt.basso ? 500 : 1300, p = new Float32Array(n * 6), e = new Float32Array(n * 2); for(let i = 0; i < n; i++) { const x = Math.random(), y = Math.random(), z = Math.random(); p.set([x, y, z, x, y, z], i * 6); e[i * 2 + 1] = 1; } const g = geo(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aE', new THREE.BufferAttribute(e, 1));
    pioU = { uV: { value: new THREE.Vector2() } }; pioM = new THREE.LineSegments(g, sh({ transparent: true, depthWrite: false, uniforms: { ...pioU, uPio: PIO }, vertexShader: 'attribute float aE; uniform float uT; uniform vec2 uV; varying float vA; void main(){ vec3 B=vec3(26.,15.,26.); vec3 v=vec3(1.4,-13.,.8); vec3 p=mod(position*B+v*uT-cameraPosition,B)-B*.5+cameraPosition; p-=(v-vec3(uV.x,0.,uV.y))*aE*.034; vA=(1.-aE*.8); vec4 q=viewMatrix*vec4(p,1.); vA*=smoothstep(.4,1.6,-q.z)*smoothstep(15.,5.,-q.z); gl_Position=projectionMatrix*q; }', fragmentShader: `uniform float uPio,uNotte; varying float vA; void main(){ gl_FragColor=vec4(mix(vec3(.74,.80,.86),vec3(.32,.38,.48),uNotte),vA*uPio*.42); ${FINE} }` })); pioM.frustumCulled = false; pioM.renderOrder = 5; grp.add(pioM); }
  const col3 = (a, b, k, o) => o.setHex(a).lerp(T3.setHex(b), k), T3 = new THREE.Color(), GR = new THREE.Color(), kl = { g: -1, p: -1, n: -1 };
  function clima(g, p, n) { if(cli === 0) return; if(Math.abs(g - kl.g) + Math.abs(p - kl.p) + Math.abs(n - kl.n) < .004) return; Object.assign(kl, { g, p, n }); const b = cli === 4 || cli === 5 ? 1 - g : 0, A = CI, S = x => lerp(A[x], BUI[x], b), sera = cli === 5 ? 4 * b * (1 - b) * (1 - p * .7) : 0, grig = (c, k) => { const l = c.r * .3 + c.g * .5 + c.b * .2; c.lerp(GR.setRGB(l * .92, l * .97, l * 1.02), k); };
    const cop = clamp(p * .8 + n * .75, 0, 1); col3(A.su, BUI.su, b, U.uSu.value); col3(A.giu, BUI.giu, b, U.uGiu.value); if(sera > .01) U.uGiu.value.lerp(T3.setHex(0xf09a58), sera * .55); grig(U.uSu.value, cop); U.uSu.value.lerp(U.uGiu.value, cop * .5); grig(U.uGiu.value, cop * .8); U.uSu.value.multiplyScalar(1 - p * .28); U.uGiu.value.multiplyScalar(1 - p * .22);
    col3(A.neb, BUI.neb, b, U.uNeb.value); if(sera > .01) U.uNeb.value.lerp(T3.setHex(0xd8a27c), sera * .4); grig(U.uNeb.value, cop * .8); U.uNeb.value.multiplyScalar(1 - p * .18); U.uNebD.value = S('nebD') + p * .0032 + n * (opt.basso ? .012 : .0145); NB.color.copy(U.uNeb.value); NB.density = U.uNebD.value; U.uCop.value = clamp(S('nuv') + p * .5 + n * .3, 0, 1.05); U.uNotte.value = clamp((b - .45) * 5, 0, 1);
    const li = S('solI') * (1 - cop * .86); col3(A.sole, BUI.sole, b, sole.color); if(sera > .01) sole.color.lerp(T3.setHex(0xff8a4a), sera * .6); sole.intensity = li; U.uSoleC.value.copy(sole.color).multiplyScalar(li / 3); col3(A.amb, BUI.amb, b, volta.color); col3(A.terra, BUI.terra, b, volta.groundColor); volta.intensity = lerp(A.ambI * 1.25, BUI.ambI, b) * (1 + cop * .25); U.uLuce.value.copy(sole.color).lerp(volta.color, .45 + cop * .4).multiplyScalar(S('luce') * (1 - cop * .28)); BAG.value = Math.max(C.bagnato || 0, p * .95); PIO.value = p; }
  // ostacoli in caselle da 12 m; pozze in caselle da 8 m
  const OH = new Map(), PH = new Map(), metti = (H, c, o, r) => { for(let a = Math.floor((o.x - r) / c); a <= Math.floor((o.x + r) / c); a++) for(let b = Math.floor((o.z - r) / c); b <= Math.floor((o.z + r) / c); b++) { const k = hk(a, b); (H.get(k) || H.set(k, []).get(k)).push(o); } };
  for(const o of ostacoli) metti(OH, 12, o, o.r + 2); for(const p of pozze) metti(PH, 8, p, p.r * p.el);
  const vuoto = [];
  const W = { soccorsi, clima, nebbia: NB, pioggia(x, z) { if(pioU) pioU.uV.value.set(x, z); }, presa: cli === 2 ? .92 : cli === 5 ? .95 : 1, grp, C, LEN, N, HW, PART, ARR, px, pz, py, hx, hz, ka, alt, curve, bar, notte, U, soleV, sole, nebC, tappa, guadi: GU, laghi: LA, glow, X0, Z0,
    fondoA, ostacoli: (x, z) => OH.get(hk(Math.floor(x / 12), Math.floor(z / 12))) || vuoto,
    // profondità dell'acqua in un punto; .tp 1 = fango
    acqua(x, z, y, o) { o.d = 0; o.tp = 0; for(const g of GU) { const dx = x - g.x, dz = z - g.z; if(Math.abs(dx * g.fx + dz * g.fz) < g.w + 5 && Math.abs(dx * g.rx + dz * g.rz) < 46) o.d = Math.max(o.d, g.liv - y); } for(const l of LA) if(Math.hypot(x - l.x, z - l.z) < l.r + 4) o.d = Math.max(o.d, l.liv - y); if(o.d <= 0) { o.d = 0; for(const p of PH.get(hk(Math.floor(x / 8), Math.floor(z / 8))) || vuoto) { const dx = x - p.x, dz = z - p.z, u = (dx * p.fx + dz * p.fz) / p.el, w = -dx * p.fz + dz * p.fx; if(u * u + w * w < p.r * p.r * .8) { o.d = .1; o.tp = p.tp; o.pz = true; } } } else o.pz = false; return o; },
    // posizione lungo la strada, cercando vicino all'ultimo punto
    traccia(x, z, i0, q) { let b = 1e18, bi = i0; if(i0 >= 0) for(let i = Math.max(0, i0 - 14); i <= Math.min(N - 1, i0 + 14); i++) { const d = (x - px[i]) ** 2 + (z - pz[i]) ** 2; if(d < b) { b = d; bi = i; } } if(i0 < 0) for(let i = 0; i < N; i++) { const d = (x - px[i]) ** 2 + (z - pz[i]) ** 2; if(d < b) { b = d; bi = i; } } return proietta(bi, x, z, q); },
    punto(s, d, o = {}) { const f = clamp(s / 2, 0, N - 1.001), i = Math.floor(f), t = f - i; const X = lerp(hx[i], hx[i + 1], t), Z = lerp(hz[i], hz[i + 1], t); o.x = lerp(px[i], px[i + 1], t) - Z * d; o.z = lerp(pz[i], pz[i + 1], t) + X * d; o.yaw = Math.atan2(-X, -Z); o.i = i; return o; },
    aggiorna(t, cam, foc) { cam = cam.position || cam; U.uT.value = t; sole.position.set(foc.x + soleV.x * 80, foc.y + soleV.y * 80, foc.z + soleV.z * 80); sole.target.position.set(foc.x, foc.y, foc.z); for(const b of blocchi) b.me.visible = b.max > 1e8 || Math.hypot(b.x - cam.x, b.z - cam.z) - b.R < b.max; flT -= 1; if(flT < 0) { flT = notte ? 2 + Math.random() * 5 : 8 + Math.random() * 16; const vic = flash.filter(e => Math.abs(e.x - foc.x) < 90 && Math.abs(e.z - foc.z) < 90), p = fg.attributes.position; for(let i = 0; i < 6; i++) { const e = vic.length && Math.random() < .45 ? vic[Math.random() * vic.length | 0] : null; p.setXYZ(i, e ? e.x : 0, e ? e.y + 1.5 : -500, e ? e.z : 0); } p.needsUpdate = true; } else if(flT < 1e9 && flT % 3 < 1) { const p = fg.attributes.position; for(let i = 0; i < 6; i++) p.setY(i, -500); p.needsUpdate = true; } },
    via() { for(const u of usati) u.dispose && u.dispose(); } };
  prog(1); return W;
}
