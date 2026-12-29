// ═══ Codice Rosso · bordi delle strade (Mat 29/12: "ciò che contorna le strade non è realistico per niente") ═══
// Marciapiedi col cordolo dove ci sono le case, guardrail dove il terreno scende, righe che girano negli angoli degli incroci,
// strisce pedonali e linee di arresto. Se questo file manca il gioco parte lo stesso, senza questi pezzi.
const H = .14, CORD = .16, LARG = 1.55, RAIL = .62;
export function monta(THREE, C) {
  const { BORDI, at, GH, SUOLO, roadClear, inBuild, inLot, inDeck, EN, EFL, ECLS, JR, ANG, BRA, addTiles, aniso } = C;
  const nuovo = () => ({ p: [], u: [], ix: [] }), MA = nuovo(), CO = nuovo(), GU = nuovo(), RI = nuovo(), guard = new Map();
  const quad = (B, a, b, c, d, ua, ub, uc, ud) => { const n = B.p.length / 3; B.p.push(...a, ...b, ...c, ...d); B.u.push(...(ua || [0, 0]), ...(ub || [0, 0]), ...(uc || [0, 0]), ...(ud || [0, 0])); B.ix.push(n, n + 1, n + 2, n, n + 2, n + 3); };
  // sezione di marciapiede tra due punti del bordo: e = {x,y,z bordo, nx,ny verso fuori, s metri}
  const pt = (e, d, h) => [e.x + e.nx * d, e.z + h, -(e.y + e.ny * d)];
  const fuori = e => { const x = e.x + e.nx * (CORD + LARG), y = e.y + e.ny * (CORD + LARG); return Math.min(-.05, GH(x, y) - e.z - .25); };
  const marcia = (a, b) => { const q = (B, i, h0, j, h1) => quad(B, pt(a, i, h0), pt(a, j, h1), pt(b, j, h1), pt(b, i, h0), [i, a.s], [j, a.s], [j, b.s], [i, b.s]);
    q(CO, -.02, -.1, 0, H); q(CO, 0, H, CORD, H); q(MA, CORD, H, CORD + LARG, H); { const D = CORD + LARG; quad(CO, pt(a, D, H), pt(a, D, a.f ?? (a.f = fuori(a))), pt(b, D, b.f ?? (b.f = fuori(b))), pt(b, D, H)); } };
  const testa = a => { const D = CORD + LARG; quad(CO, pt(a, 0, -.1), pt(a, 0, H), pt(a, D, H), pt(a, D, -.3)); };
  const ONDA = [[.42, .05], [.50, -.03], [.58, .05], [.66, -.03], [.76, .05]], trave = (a, b, d) => { for(let i = 0; i < 4; i++) { const [h0, u] = ONDA[i], [h1, v] = ONDA[i + 1]; quad(GU, pt(a, d + u, h0), pt(a, d + v, h1), pt(b, d + v, h1), pt(b, d + u, h0)); } };
  const palo = (e, d) => { const tx = -e.ny * .06, ty = e.nx * .06, P = (o, s, h) => [e.x + e.nx * (d + o) + tx * s, e.z + h, -(e.y + e.ny * (d + o) + ty * s)]; quad(GU, P(.06, -1, -.7), P(.06, 1, -.7), P(.06, 1, .74), P(.06, -1, .74)); quad(GU, P(.18, -1, -.7), P(.18, 1, -.7), P(.18, 1, .74), P(.18, -1, .74)); quad(GU, P(.06, 1, -.7), P(.18, 1, -.7), P(.18, 1, .74), P(.06, 1, .74)); quad(GU, P(.06, -1, -.7), P(.18, -1, -.7), P(.18, -1, .74), P(.06, -1, .74)); };
  const abitato = (x, y, nx, ny) => { for(const d of [2.4, 5, 8, 11, 14]) if(inBuild(x + nx * d, y + ny * d)) return true; return false; };
  const chiudi = (v, buco, minimo, S) => { const n = v.length; for(let i = 0; i < n;) { if(v[i]) { i++; continue; } let j = i; while(j < n && !v[j]) j++; if(i > 0 && j < n && S[j] - S[i - 1] <= buco) for(let q = i; q < j; q++) v[q] = 1; i = j; } for(let i = 0; i < n;) { if(!v[i]) { i++; continue; } let j = i; while(j < n && v[j]) j++; if(S[j - 1] - S[i] < minimo && !(i === 0 && j === n)) for(let q = i; q < j; q++) v[q] = 0; i = j; } };
  const VIALI = [], BORDO = [], ALBERI = [], TE = nuovo(); let sem = 29; const caso = () => (sem = sem * 16807 % 2147483647) / 2147483647;   // percorsi per chi passeggia, alberi di viale
  // ── lungo le vie ──
  const citta = new Uint8Array(EN * 2);
  for(let q0 = 0, k = -1; q0 < BORDI.length;) { k++; let q1 = q0 + 8; while(q1 < BORDI.length && BORDI[q1] !== 0) q1 += 8;
    const R = []; let s = 0; for(let q = q0; q < q1; q += 8) { const r = { x: BORDI[q + 1], y: BORDI[q + 2], mx: BORDI[q + 3], my: BORDI[q + 4], hw: BORDI[q + 5], z: BORDI[q + 6], ss: C.SS[q >> 3], s }; if(R.length) { const a = R[R.length - 1]; r.s = s = a.s + Math.hypot(r.x - a.x, r.y - a.y); } R.push(r); }
    q0 = q1; const L = s; if(L < 10 || EFL[k] & 2) continue; const j0 = JR[2 * k], j1 = JR[2 * k + 1];
    const V = []; const mette = (a, b, t) => { const l = f => a[f] + (b[f] - a[f]) * t; V.push({ x: l('x'), y: l('y'), mx: l('mx'), my: l('my'), hw: l('hw'), z: l('z'), ss: l('ss'), s: l('s') }); };
    for(let i = 0; i + 1 < R.length; i++) { const a = R[i], b = R[i + 1], l = b.s - a.s, T = [0]; for(const e of [j0, L - j1]) if(e > a.s + .05 && e < b.s - .05) T.push((e - a.s) / l); const m = Math.max(1, Math.ceil(l / 6)); for(let u = 1; u < m; u++) if(!T.some(t => Math.abs(t - u / m) * l < 1)) T.push(u / m); T.sort((a, b) => a - b); for(const t of T) mette(a, b, t); } mette(R[R.length - 2], R[R.length - 1], 1);
    const S = V.map(v => v.s);
    [-1, 1].forEach((sd, si) => { const E = V.map(v => ({ x: v.x + v.mx * v.hw * sd, y: v.y + v.my * v.hw * sd, z: v.z + v.ss * sd, nx: v.mx * sd, ny: v.my * sd, s: v.s, hw: v.hw }));
      const buono = E.map(e => { if(e.s < j0 - .01 || e.s > L - j1 + .01 || inDeck(k, e.s)) return 0; const x = e.x + e.nx * 1.6, y = e.y + e.ny * 1.6; return roadClear(x, y) > 1.2 && !inLot(x, y) && !inLot(e.x + e.nx * .3, e.y + e.ny * .3) ? 1 : 0; });
      const ma = E.map((e, i) => ECLS[k] > 0 && buono[i] && abitato(e.x, e.y, e.nx, e.ny) ? 1 : 0); chiudi(ma, 34, 16, S); for(let i = 0; i < ma.length; i++) if(!buono[i]) ma[i] = 0;
      const n = E.length; for(let i = 0; i + 1 < n; i++) if(ma[i] && ma[i + 1]) { marcia(E[i], E[i + 1]); if(!i || !ma[i - 1]) if(E[i].s > j0 + .1) testa(E[i]); if(i + 2 >= n || !ma[i + 2]) if(E[i + 1].s < L - j1 - .1) testa(E[i + 1]); }
      // chi passeggia (0,65 m dal cordolo) e alberi del viale, uno ogni 9-11 metri con la sua aiuola quadrata
      for(let i = 0; i < n;) { if(!buono[i]) { i++; continue; } const t = ma[i]; let j = i; while(j + 1 < n && buono[j + 1] && ma[j + 1] === t) j++; if(S[j] - S[i] > 14 && (t || ECLS[k] < 5)) { const d = t ? .62 : .95; (t ? VIALI : BORDO).push(E.slice(i, j + 1).map(e => [e.x + e.nx * d, e.y + e.ny * d]));
          const passo = t ? 9 + caso() * 2 : 8 + caso() * 3, filare = t ? caso() < .72 : caso() < .3, tipo = t ? [1, 2, 7, 1][caso() * 4 | 0] : [4, 4, 1, 3, 0][caso() * 5 | 0]; if(filare) { let q = i; for(let a = S[i] + 5 + caso() * 3; a < S[j] - 5; a += passo) { while(S[q + 1] < a) q++; const f = (a - S[q]) / (S[q + 1] - S[q]), m = w => E[q][w] + (E[q + 1][w] - E[q][w]) * f, D = t ? 1.33 : tipo === 4 ? 2.6 : 4.4, x = m('x') + m('nx') * D, y = m('y') + m('ny') * D; if(roadClear(x, y) < D - .35 || inLot(x, y) || inBuild(x + m('nx') * 1.6, y + m('ny') * 1.6) || inBuild(x, y) || caso() < .06) continue;
              if(!t) { const z = GH(x, y); if(Math.abs(z - m('z')) > 2.2) continue; ALBERI.push({ x, y, z, t: tipo, k: tipo === 4 ? .78 + caso() * .3 : .72 + caso() * .25 }); continue; }
              const z = m('z') + H, nx = m('nx'), ny = m('ny'), c = (u, v) => [x + nx * u - ny * v, z + .006, -(y + ny * u + nx * v)]; quad(TE, c(-.36, -.5), c(.36, -.5), c(.36, .5), c(-.36, .5)); ALBERI.push({ x, y, z, t: tipo, k: .60 + caso() * .16 }); } } } i = j + 1; }
      const primo = E.findIndex((e, i) => buono[i]); let ult = n - 1; while(ult > 0 && !buono[ult]) ult--; if(primo >= 0) { if(ma[primo] && E[primo].s < j0 + 3) citta[2 * k] |= 1 << si; if(ma[ult] && E[ult].s > L - j1 - 3) citta[2 * k + 1] |= 1 << si; }
      // guardrail: dove si scende di più di un metro e mezzo appena fuori
      const gu = E.map((e, i) => { if(!buono[i]) return 0; const g = d => e.z - GH(e.x + e.nx * d, e.y + e.ny * d); return g(5) > 1.5 || g(8.5) > 2.6 ? 1 : 0; }); chiudi(gu, 20, 14, S); for(let i = 0; i < n; i++) if(!buono[i] || (ma[i] && inBuild(E[i].x + E[i].nx * 3, E[i].y + E[i].ny * 3))) gu[i] = 0;
      for(let i = 0; i < n;) { if(!gu[i]) { i++; continue; } let j = i; while(j + 1 < n && gu[j + 1]) j++; if(S[j] - S[i] > 8) { const D = E.map((e, q) => ma[q] ? CORD + LARG - .1 : RAIL); let da = -9; for(let q = i; q <= j; q++) { if(ma[q]) E[q] = { ...E[q], z: E[q].z + H }; }
          for(let q = i; q < j; q++) { const a = E[q], b = E[q + 1]; if(Math.abs(D[q] - D[q + 1]) < .1) trave(a, b, D[q]); else { const b2 = { ...b, x: b.x + b.nx * (D[q + 1] - D[q]), y: b.y + b.ny * (D[q + 1] - D[q]) }; trave(a, b2, D[q]); } const l = b.s - a.s; for(let t = 0; t < l; t += .5) if(a.s + t - da >= 4) { da = a.s + t; const f = t / l, m = w => a[w] + (b[w] - a[w]) * f; palo({ x: m('x'), y: m('y'), z: m('z'), nx: m('nx'), ny: m('ny') }, D[q]); } }
          let g = guard.get(k); if(!g) guard.set(k, g = []); g.push(S[i], S[j], sd, Math.min(...D.slice(i, j + 1))); } i = j + 1; } }); }
  // ── incroci: righe negli angoli, marciapiede che gira, arresto e strisce ──
  const riga = P => { for(let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1]; quad(RI, a[0], a[1], b[1], b[0]); } };
  for(const A of ANG) { const n = A.p.length / 2, P = [], E = []; let s = 0; for(let i = 0; i < n; i++) { const x = A.p[2 * i], y = A.p[2 * i + 1], a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1); let tx = A.p[2 * b] - A.p[2 * a], ty = A.p[2 * b + 1] - A.p[2 * a + 1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l; if(i) s += Math.hypot(x - A.p[2 * i - 2], y - A.p[2 * i - 1]);
      let nx = ty, ny = -tx; if((x + nx - A.cx) ** 2 + (y + ny - A.cy) ** 2 < (x - nx - A.cx) ** 2 + (y - ny - A.cy) ** 2) { nx = -nx; ny = -ny; } if(i === 0) { nx = A.na[0]; ny = A.na[1]; } if(i === n - 1) { nx = A.nb[0]; ny = A.nb[1]; }
      const t = i / (n - 1), hw = A.ha + (A.hb - A.ha) * t, d0 = -hw * .1, d1 = d0 - hw * .032, z = SUOLO(x, y) + .1; P.push([[x + nx * d0, z, -(y + ny * d0)], [x + nx * d1, z, -(y + ny * d1)]]); E.push({ x, y, z: SUOLO(x, y) + .085, nx, ny, s }); }
    if(A.riga && s > .5) riga(P);
    const ca = citta[2 * A.ka + (A.ea ? 1 : 0)], cb = citta[2 * A.kb + (A.eb ? 1 : 0)]; if(ca & A.sa && cb & A.sb && s < 26 && s > .2) for(let i = 0; i + 1 < n; i++) marcia(E[i], E[i + 1]); }
  const o = {}; for(const b of BRA) { const c = citta[2 * b.k + (b.de & 1)], zebra = c && b.L > b.r + 14 && ECLS[b.k] < 5, W = b.hw * .86; const M = (s, l) => { at(b.de, s, o); const x = o.x - o.hy * l, y = o.y + o.hx * l; return [x, SUOLO(x, y) + .1, -y]; };
    if(zebra) for(let l = -W + .15; l + .5 < W; l += 1.05) quad(RI, M(b.r + .9, l), M(b.r + .9, l + .5), M(b.r + 3.5, l + .5), M(b.r + 3.5, l));
    if(b.stop && b.L > b.r + 9) { const s = b.r + (zebra ? 4.3 : .7), a = b.tutta ? -W : .15; for(let i = 0; i < 3; i++) quad(RI, M(s, a + (W - a) * i / 3), M(s, a + (W - a) * (i + 1) / 3), M(s + .42, a + (W - a) * (i + 1) / 3), M(s + .42, a + (W - a) * i / 3)); } }

  // ── materiali ──
  const tela = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso || 4; return t; };
  const mat = tela(256, 256, (x, w, h) => { x.fillStyle = '#8f8a82'; x.fillRect(0, 0, w, h); for(let j = 0; j < 8; j++) for(let i = 0; i < 4; i++) { const v = 128 + Math.random() * 26 | 0; x.fillStyle = `rgb(${v + 8},${v + 3},${v - 5})`; x.fillRect(i * 64 + (j & 1 ? 32 : 0) + 1.5, j * 32 + 1.5, 61, 29); if(j & 1 && i === 3) x.fillRect(-32 + 1.5, j * 32 + 1.5, 61, 29); } for(let i = 0; i < 5000; i++) { x.fillStyle = Math.random() < .5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.10)'; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); } });
  const cor = tela(64, 256, (x, w, h) => { x.fillStyle = '#b3b0a8'; x.fillRect(0, 0, w, h); for(let i = 0; i < 900; i++) { x.fillStyle = Math.random() < .5 ? 'rgba(255,255,255,.10)' : 'rgba(0,0,0,.12)'; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); } x.fillStyle = 'rgba(40,38,34,.6)'; x.fillRect(0, 0, w, 3); });
  const DS = { side: THREE.DoubleSide }, fogli = [];
  const fai = (B, m, om, scala) => { if(!B.ix.length) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(B.p, 3)); if(scala) for(let i = 0; i < B.u.length; i++) B.u[i] /= scala; g.setAttribute('uv', new THREE.Float32BufferAttribute(B.u, 2)); g.setIndex(B.ix); g.computeVertexNormals(); for(const e of addTiles(g, m, 'b')) { e.receiveShadow = true; e.castShadow = om; fogli.push(e); } };
  const su = m => { m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n{ vec3 su=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz); if(dot(normal,su)<-.2) normal=-normal; }'); }; return m; };
  fai(MA, su(new THREE.MeshLambertMaterial({ map: mat, ...DS })), false, 1.3); fai(CO, su(new THREE.MeshLambertMaterial({ map: cor, ...DS })), false, 1); fai(GU, new THREE.MeshLambertMaterial({ color: 0x83898d, ...DS }), true);
  fai(RI, su(new THREE.MeshLambertMaterial({ color: 0xc9c7be, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, ...DS })), false);
  fai(TE, su(new THREE.MeshLambertMaterial({ color: 0x4a3b2b, ...DS })), false);
  return { viali: VIALI, bordo: BORDO, alberi: ALBERI, fogli, guard, solidi: [[MA.p, MA.ix, -2], [CO.p, CO.ix, -2]], conta: { marciapiede: MA.ix.length / 3, guard: GU.ix.length / 3, righe: RI.ix.length / 3 } };
}
