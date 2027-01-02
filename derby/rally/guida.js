// ═══ PSRally · LA GUIDA ═══ stessa fisica per chi gioca, per il computer e per gli aiuti.
// yaw: davanti = (-sin, -cos); sterzo e curvature positivi = sinistra; d positivo = destra della strada.
import { FONDI } from './mondo.js?v=22';
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, G = 9.81, PI = Math.PI;
const giro = a => { while(a > PI) a -= 2 * PI; while(a < -PI) a += 2 * PI; return a; };
export function limiti(W) {   // velocità giusta a ogni punto della strada, per aiuti e computer
  const L = new Float32Array(W.N); for(let i = 0; i < W.N; i++) { let k = 0; for(let j = -2; j <= 2; j++) k += Math.abs(W.ka[clamp(i + j, 0, W.N - 1)]); k /= 5; const F = FONDI[W.fondoA(i * 2)]; L[i] = Math.min(F.vmax, Math.sqrt(F.lat * (W.C.bagnato ? .86 : 1) / Math.max(k, .003))); }
  for(const g of W.guadi) for(let i = g.i - 6; i <= g.i + 5; i++) L[clamp(i, 0, W.N - 1)] = Math.min(L[clamp(i, 0, W.N - 1)], 21);
  W.lim = L;
}
// ── il mezzo ── massa in kg, baricentro, inerzie, molle, freni, motore (W per kg), trazione davanti, sterzo
// Ogni ruota ha la sua gomma, la sua molla e la sua velocità: peso, slittamenti, derive e salti vengono fuori da soli.
const TIPO = {
  ambulanza: { m: 2900, kb: 2.5, kp: 3.0, kr: .62, h: .86, hr: .22, fr: 1.60, sm: .30, cs: .115, cm: .125, droop: .17, P: 262, av: .38, mar: 1, vm: 1, ten: 1, I: 1.9, freno: 25, barra: 1.7, ste: .60, re: 1.14 },
  automedica: { m: 1650, kb: 1.45, kp: 1.7, kr: .40, h: .62, hr: .18, fr: 1.80, sm: .31, cs: .095, cm: .115, droop: .15, P: 318, av: .48, mar: 1.12, vm: 1.12, ten: 1.05, I: 1.2, freno: 26, barra: 1.6, ste: .62, re: 1.06 },
};
const tipo = v => v.T.nome === 'AUTOMEDICA' ? TIPO.automedica : TIPO.ambulanza;
// gomma su ogni fondo: mu aderenza di picco, al angolo di deriva al picco (rad), sl slittamento al picco, ca quanto cala oltre il picco, sc quanto è smosso fuori dalla traiettoria pulita
export const GOMMA = {
  asfalto: { mu: 2.42, al: .135, sl: .11, ca: .20, sc: .02, dura: 1 },
  ghiaia: { mu: 2.02, al: .20, sl: .20, ca: .10, sc: .13, dura: .5 },
  sabbia: { mu: 1.88, al: .23, sl: .24, ca: .06, sc: .12, dura: .3 },
  fango: { mu: 1.80, al: .24, sl: .26, ca: .08, sc: .15, dura: .1 },
  neve: { mu: 1.58, al: .24, sl: .26, ca: .07, sc: .12, dura: .05 },
  erba: { mu: 1.20, al: .24, sl: .24, ca: .06, sc: .05, dura: .2 },
};
// mescole e assetto (officina). Ogni voce va da -2 a 2, 0 = di serie. go: 0 quelle giuste per la tappa, 1 terra, 2 fango, 3 asfalto, 4 bagnato, 5 neve
export const ASSETTO = { go: 0, fr: 0, ra: 0, mo: 0, di: 0, st: 0 };
// quanto rende ogni gomma su ogni fondo: [asciutto, bagnato], 1 = la presa piena di quel fondo
const MESC = {
  1: { asfalto: [.93, .90], ghiaia: [1, .97], sabbia: [1, .98], fango: [.95, .93], erba: [1, .95], neve: [.82, .82] },
  2: { asfalto: [.84, .85], ghiaia: [.95, 1.01], sabbia: [1, 1.01], fango: [1.03, 1.03], erba: [1.05, 1.05], neve: [.90, .90] },
  3: { asfalto: [1.02, .80], ghiaia: [.86, .78], sabbia: [.83, .76], fango: [.74, .70], erba: [.80, .70], neve: [.58, .58] },
  4: { asfalto: [.94, 1.02], ghiaia: [.91, .92], sabbia: [.88, .88], fango: [.83, .83], erba: [.88, .88], neve: [.72, .72] },
  5: { asfalto: [.82, .88], ghiaia: [.92, .93], sabbia: [.94, .94], fango: [.95, .95], erba: [1, 1], neve: [1, 1] } };
export const gomma = (go, fo, um) => { const m = MESC[go] && MESC[go][fo]; return m ? lerp(m[0], m[1], clamp(um / .75, 0, 1)) : 1; };
const SANO = { m: 0, r: 0, t: 0, f: 0, s: 0, lato: 1, g: 0, p: [0, 0, 0, 0] };   // danni: motore, radiatore, cambio, freni, sterzo, sospensioni, gomme (davanti sx, dx, dietro sx, dx)
export function nuovo(T, W, s, d) { const v = { T, WB: T.wz[1] - T.wz[0], x: 0, y: 0, z: 0, yaw: 0, vx: 0, vz: 0, vy: 0, u: 0, w: 0, yr: 0, st: 0, i: -1, q: {}, aria: false, volo: 0, fermo: 0, fuori: 0, pit: 0, rol: 0, fondo: 'ghiaia', slip: 0, acq: { d: 0, tp: 0 }, ev: null, alat: 0, along: 0, ruA: 0, ruD: 0, pot: 1, vm: 1, ten: 1, sano: SANO, ass: ASSETTO, om: [0, 0, 0, 0], ca: [0, 0, 0, 0], yg: [0, 0, 0, 0], sr: [0, 0, 0, 0], N: [0, 0, 0, 0] }; metti(v, W, s, d); return v; }
export function metti(v, W, s, d) { const p = W.punto(s, d); v.x = p.x; v.z = p.z; v.yaw = p.yaw; v.i = p.i; W.traccia(v.x, v.z, v.i, v.q); posa(v, W); }
function posa(v, W) { v.vx = v.vz = v.vy = v.u = v.w = v.yr = v.st = 0; v.aria = false; v.fuori = v.fermo = v.pat = v.pt = v.volo = v.sgr = 0; const sn = Math.sin(v.yaw), cs = Math.cos(v.yaw), y = [0, 0, 0, 0]; for(let i = 0; i < 4; i++) { const f = i < 2 ? -v.T.wz[0] : -v.T.wz[1], r = (i & 1 ? 1 : -1) * v.T.wx; y[i] = v.yg[i] = W.alt(v.x - sn * f + cs * r, v.z - cs * f - sn * r); v.om[i] = v.ca[i] = v.sr[i] = 0; v.N[i] = 0; }
  const a = -v.T.wz[0], b = v.T.wz[1]; v.pit = v.th = Math.atan2((y[0] + y[1] - y[2] - y[3]) / 2, a + b); v.rol = v.ro = Math.atan2((y[1] + y[3] - y[0] - y[2]) / 2, 2 * v.T.wx); v.y = ((y[0] + y[1]) * b + (y[2] + y[3]) * a) / 2 / (a + b); v.hy = v.y; v.thr = v.ror = 0; v.bp = v.br = v.by = v.h0 = v.h1 = v.h2 = v.h3 = 0; v.yA = v.y; }
export function lancia(v, W, u) { posa(v, W); v.u = u; v.vx = -Math.sin(v.yaw) * u; v.vz = -Math.cos(v.yaw) * u; v.om.fill(u / v.T.wr); }   // per le prove: già in velocità
// marce: velocità massima (m/s) di ogni marcia; l'assetto allunga o accorcia i rapporti
export const MARCE = [0, 10.5, 18, 26, 34.5, 43.5, 56];
const corte = v => 1 + .06 * (v.ass.ra || 0);
export const marciaMax = (v, g) => MARCE[g] * tipo(v).mar * corte(v);
// coppia del motore secondo i giri (0-1): piena tra il 45% e il 90%, poi cala; oltre il limitatore stacca
const COP = [.42, .50, .62, .76, .90, .99, 1.06, 1.08, 1.05, .96, .80], coppia = x => { x = clamp(x, 0, 1) * 10; const i = Math.min(9, x | 0); return lerp(COP[i], COP[i + 1], x - i); };
// quanto girano le ruote davanti con la pallina tutta da un lato: sempre abbastanza per arrivare al limite della gomma, mai tanto da andare dritti
const sterzo = (v, u) => { const K = tipo(v), G0 = GOMMA[v.fondo] || GOMMA.ghiaia; u = Math.max(Math.abs(u), 3); return Math.min(K.ste, (v.WB * G0.mu * G * .92 / (u * u) + G0.al * (G0.al < .15 ? 1.15 : .88)) * (1 + .08 * (v.ass.st || 0))); };
const O = { d: 0, tp: 0 }, S = 4, nx_ = [0, 0, 0, 0], GR = {};
// ev raccoglie cosa è successo in questo passo: {botto, atterra, tuffo}
export function passo(v, inp, dt, W, ev) {
  const T = v.T, K = tipo(v), D = v.sano, A = v.ass; W.traccia(v.x, v.z, v.i, v.q); v.i = v.q.i; const q = v.q, off = Math.abs(q.d) > W.HW + 1; v.fondo = off ? 'erba' : W.fondoA(q.s); const F = FONDI[v.fondo];
  let sn = Math.sin(v.yaw), cs = Math.cos(v.yaw), u = -v.vx * sn - v.vz * cs, w = v.vx * cs - v.vz * sn; const u0 = u, w0 = w; const prima = v.acq.d; W.acqua(v.x, v.z, v.y, O); v.acq.d = O.d; v.acq.tp = O.tp; v.acq.pz = O.pz; if(O.d > .06 && prima <= .06) ev.tuffo = Math.abs(u);
  const aiu = inp.aiu == null ? 1 : inp.aiu, a = -T.wz[0], b = T.wz[1], m = K.m, mr = m / 4, hb = inp.hb ? 1 : 0;
  // volante: la scatola sterzo segue la mano, e un po' di controsterzo viene da sé come nelle ruote vere (avantreno che segue la direzione)
  const tg = clamp(inp.st, -1, 1), vs = Math.abs(tg) < Math.abs(v.st) || tg * v.st < 0 ? 11 : 7.5; v.st += clamp(tg - v.st, -dt * vs, dt * vs); const mx = sterzo(v, u), deriva = Math.abs(u) > 4 ? Math.atan2(w - b * -v.yr, Math.abs(u)) : 0;
  // deriva del retro: positiva = il dietro scappa a destra, serve sterzare a destra (negativo)
  const ecc = Math.sign(deriva) * Math.max(0, Math.abs(deriva) - .07), contro = u > 4 ? -ecc * (hb ? .30 + .45 * aiu : .55 + .30 * aiu) : 0, de = clamp(v.st * mx + contro, -K.ste, K.ste); v.de = de; const cd = Math.cos(de), sd = Math.sin(de);
  // motore e cambio
  const man = inp.man, MM = K.mar * corte(v), rott = clamp(D.t / 100, 0, 1); let g = man ? v.mar || 0 : 0; const om = Math.max(0, (v.om[0] + v.om[1]) * .5 * K.av + (v.om[2] + v.om[3]) * .5 * (1 - K.av)) * T.wr;
  if(!man) { g = v.ga || 1; const ve = Math.max(u, 0); if(u < 1 && inp.gas < .1) g = 1; while(g < 6 && Math.max(ve, Math.min(om, ve * 1.25)) > MARCE[g] * MM * .965 && ve > MARCE[g] * MM * .80) g++; while(g > 1 && ve < MARCE[g - 1] * MM * .80) g--; if(g !== v.ga) { if(g > (v.ga || 1)) v.cau = .05 + .18 * rott; v.ga = g; } if(v.cau > 0) v.cau -= dt; }
  const ind = man ? g < 0 : u < 1.2 && inp.fr > 0 && !inp.gas, vt = ind ? 8 : MARCE[Math.max(1, g)] * MM, gi = clamp((ind ? Math.abs(u) : om) / vt, 0, 1.3); v.gi = gi; let taglio = 1; if(man && v.camb > 0) { v.camb -= dt; taglio = .45; } if(!man && v.cau > 0) taglio = .45; if(man && !g) taglio = 0; if(D.m > 50 && ((v.q.s * .9 | 0) % 11) < (D.m - 50) * .09) taglio *= .3;
  const pm = v.pot * (1 - .0045 * D.m), vmx = F.vmax * v.vm * K.vm, lim = gi > 1 ? Math.max(0, 1 - (gi - 1) * 22) : 1; let gas = clamp(inp.gas, 0, 1); if(ind) gas = man ? gas : inp.fr * .55;
  let tir = m * K.P / vt * coppia(gi) * 1.12 * gas * pm * taglio * lim; if(g >= 4 && !ind) tir *= 1.06; if(ind) tir = -Math.min(m * 3.4, Math.abs(tir)) * (u < -6.5 ? 0 : 1);
  // freno motore: forte in scalata, di più nelle marce basse
  let fm = 0; if(v.scal > 0) v.scal = Math.max(0, v.scal - dt * .85); if(!ind && gas < .05 && Math.abs(u) > .5 && !(man && !g)) fm = m * (man ? Math.min(gi, 1.2) * lerp(3.6, 1.3, Math.max(0, g) / 6) + (v.scal > 0 ? Math.min(gi, 1.1) * v.scal * lerp(7.6, 5.4, g / 6) : 0) : clamp(Math.abs(u) * .1, 0, 1.6)); if(man && gi > 1.02) fm += m * Math.min(7, (gi - 1) * 30);
  const fre = ind && !man ? 0 : inp.fr, di = .5 + .14 * (A.di || 0), um = W.umido ? W.umido() : 0, bag = W.C.bagnato ? .9 : 1 - .07 * clamp(um / .75, 0, 1), ar = -(A.fr || 0) * .045;
  // fondo sotto ogni ruota
  for(let i = 0; i < 4; i++) { const f = i < 2 ? a : -b, r = (i & 1 ? 1 : -1) * T.wx, X = v.x - sn * f + cs * r, Z = v.z - cs * f - sn * r, dd = q.d + r, e = Math.abs(dd), G0 = e > W.HW + .9 ? GOMMA.erba : GOMMA[v.fondo === 'erba' ? W.fondoA(q.s) : v.fondo], fo = G0 === GOMMA.erba ? 'erba' : v.fondo === 'erba' ? W.fondoA(q.s) : v.fondo;
    const gr = W.grana ? W.grana(q.s + f, dd, fo, GR) : null, p = D.p[i]; let mu = G0.mu * K.ten * v.ten * (W.presa || 1) * (fo === 'asfalto' ? bag : 1) * gomma(A.go, fo, um) * (W.C.neve && fo === 'erba' ? .85 : 1) * (1 - .0012 * D.g) * (p >= 100 ? .52 : 1 - .0014 * p); if(gr) mu *= 1 - G0.sc * gr.smosso; if(O.pz) mu *= .94; else if(O.d > .15) mu *= .84; nx_[i] = mu; v['f' + i] = G0; v['g' + i] = gr ? gr.h : 0; v['e' + i] = W.alt(X, Z); }
  const h = dt / S, kS = m * 9.81 / 4 / K.cs * (1 + .16 * (A.mo || 0)) * (1 - .002 * D.g), cD = 2 * K.sm * Math.sqrt(kS * mr) * 1.5 * (1 + .12 * (A.mo || 0)) * (1 - .0055 * D.g), Iy = m * K.kp, Ir = m * K.kr, Iz = m * K.kb; let sl = 0, pat = 0, Fxt = 0, Fyt = 0, cont = 0, mxN = 0; const vy0 = v.vy;
  // pendenza del terreno sotto il mezzo
  const gF = (v.e0 + v.e1) / 2, gB = (v.e2 + v.e3) / 2, gR = (v.e1 * b + v.e3 * a) / (a + b), gL = (v.e0 * b + v.e2 * a) / (a + b), pen = clamp((gF - gB) / (a + b), -.6, .6), pla = clamp((gR - gL) / (2 * T.wx), -.6, .6), y0g = (gF * b + gB * a) / (a + b);
  for(let k = 0; k < S; k++) {
    const t = (k + 1) / S; let Fx = 0, Fy = 0, Mz = 0, Mp = 0, Mr = 0, NN = 0; cont = 0;
    // barre antirollio: caricano la ruota esterna e scaricano quella interna
    const rr = v.ro - Math.atan(pla), ba = kS * K.barra * T.wx * rr * .5;
    for(let i = 0; i < 4; i++) { const an = i < 2, f = an ? a : -b, r = (i & 1 ? 1 : -1) * T.wx, G0 = v['f' + i], yg = lerp(v.yg[i], v['e' + i] + v['g' + i], t), vg = (v['e' + i] + v['g' + i] - v.yg[i]) / dt;
      const gap = v.hy + f * v.th + r * v.ro - yg, gv = v.vy + f * v.thr + r * v.ror - clamp(vg, -6, 6); let c = K.cs * (an ? 2 * b : 2 * a) / (a + b) - gap, N = 0; v.ca[i] = c;
      if(c > 0) { N = kS * c - clamp(gv, -3, 3) * cD * (gv > 0 ? 1.15 : .85) - (i & 1 ? 1 : -1) * ba * (c > .01 ? 1 : 0); if(c > K.cs + K.cm) N += kS * 5 * (c - K.cs - K.cm) - Math.min(0, gv) * cD * 1.5; N = clamp(N, 0, m * 9.81 * 2.2); } v.N[i] = N; NN += N; Mp += N * f; Mr += N * r; if(N < 1) { v.om[i] += (Math.max(0, u / T.wr) * .2 + gas * 20 - v.om[i]) * h * .6; continue; } cont++;
      // velocità della ruota sul terreno, nei suoi assi
      const lu = u + v.yr * r, lw = w - v.yr * f, cD_ = an ? cd : 1, sD_ = an ? sd : 0, vl = lu * cD_ - lw * sD_, vt_ = lw * cD_ + lu * sD_;   // de positivo = sinistra
      const ve = Math.max(Math.abs(vl), 3.2), Nu = Math.min(N, m * 9.81 * .62), mu = nx_[i] * (an ? 1 : K.re) * (1 - .055 * (Nu / (mr * 9.81) - 1)), mxF = mu * Nu;
      const gira = (x, y) => { const s = Math.hypot(x, y); return s < 1e-5 ? [1.57, s] : [(s < 1 ? Math.sin(s * 1.5708 * (1.22 - .22 * s)) : 1 - G0.ca * Math.min(1, (s - 1) * .28)) / s, s]; };
      let sx = (v.om[i] * T.wr - vl) / (ve * G0.sl), sy = -vt_ / (ve * G0.al); let Ks = mxF * gira(sx, sy)[0] / (ve * G0.sl);
      // coppia alle ruote: trazione integrale, differenziale che passa la spinta a chi ha presa
      const o2 = v.om[i ^ 1], df = (o2 - v.om[i]) * T.wr * mr * 9 * di; let Tr = (tir * (an ? K.av : 1 - K.av) * .5 + df) * T.wr, Tb = (fre * m * K.freno * (an ? .64 + ar : .36 - ar) * .5 * (1 - .006 * D.f) * (an ? 1 : Math.max(.12, 1 - (.45 + .35 * aiu) * Math.abs(v.st) - 3.2 * Math.max(0, Math.abs(deriva) - .05))) + fm * (an ? K.av + .15 : .85 - K.av) * .5) * T.wr; if(hb && !an) Tb += m * 9.81 * .9 * T.wr; if(p_(D, i)) Tb += mr * 2.2 * T.wr;
      // aiuti: antislittamento e antibloccaggio, leggeri col simulatore
      const sx0 = sx * G0.sl, lS = (g <= 1 ? .55 : .30) + (1 - aiu) * .5; if(Tr > 0 && sx0 > lS * .6) Tr *= clamp(1 - (sx0 - lS * .6) / (lS * .6), .06, 1); if(!hb && fre > 0 && Math.abs(vl) > 2) { const lb = G0.sl * (an ? 1.0 + (1 - aiu) * .9 : .65 + (1 - aiu) * .35); if(-sx0 > lb) Tb *= clamp(1 - (-sx0 - lb) / .25, .1 + .5 * (1 - aiu), 1); }
      const I = K.I, dn = 1 + h * T.wr * T.wr * Ks / I, om1 = (v.om[i] + h / I * (Tr + T.wr * Ks * vl)) / dn, db = Tb * h / I / dn; v.om[i] = Math.sign(om1) * Math.max(0, Math.abs(om1) - db);
      sx = (v.om[i] * T.wr - vl) / (ve * G0.sl); const [q1, s1] = gira(sx, sy), amm = 1 / (1 + h * mxF * q1 / (ve * Math.min(G0.sl, G0.al)) / Math.max(200, N / 9.81)); let fl = mxF * q1 * sx * amm, ft = mxF * q1 * sy * amm; v.sr[i] = s1;
      if(p_(D, i)) ft *= .9; const fx = fl * cD_ + ft * sD_, fy = -fl * sD_ + ft * cD_; Fx += fx; Fy += fy; Mz += -fy * f + fx * r; sl = Math.max(sl, an ? Math.abs(sy) * .7 : Math.hypot(sx, sy)); if(!an) pat = Math.max(pat, sx * G0.sl); else pat = Math.max(pat, sx * G0.sl * .8); }
    // resistenze: aria, rotolamento, acqua, pendenza
    const su = cont / 4; const vr = Math.max(vmx, 8); Fx -= m * (u * Math.abs(u) * 4.9 / (vr * vr) + u * (F.res + .004) * su + (O.d > .15 ? O.d * .62 * u : 0) + G * pen * .8 * su); Fy -= m * G * pla * .55 * su;
    // stabilità: un aiuto a far girare il muso dove guarda lo sterzo e a smorzare i testacoda
    if(cont > 1 && Math.abs(u) > 2) { const rif = clamp(u * Math.tan(de) / v.WB, -1, 1) * 1, tet = nx_[0] * G * 1.05 / Math.max(Math.abs(u), 4), yrR = clamp(u / v.WB * Math.tan(v.st * mx), -tet, tet); Mz += Iz * ((hb ? 0 : (yrR - v.yr) * (.8 + 3.9 * aiu)) - (hb ? 0 : Math.sign(deriva) * Math.max(0, Math.abs(deriva) - .12 - (1 - aiu) * .17) * Math.sign(u) * (12 + 24 * aiu)) - Math.sign(v.yr) * Math.max(0, Math.abs(v.yr) - (hb ? Math.min(tet * 1.9, 2.1) : Math.min(tet * (1.3 - .2 * aiu), 2))) * (hb ? 9 : 7 + 8 * aiu)) * su; }
    const ax = Fx / m, ay = Fy / m; u += (ax - v.yr * w * 0) * h; w += ay * h; v.yr += Mz / Iz * h;
    // il mezzo ruota: la velocità resta com'era nel mondo
    const dy = v.yr * h, c_ = Math.cos(dy), s_ = Math.sin(dy), uu = u * c_ - w * s_, ww = w * c_ + u * s_; u = uu; w = ww; v.yaw += dy;
    Mp += Fx * K.h * .8; Mr += Fy * K.hr; v.vy += (NN / m - G) * h; v.hy += v.vy * h; const aria = cont === 0;
    if(!aria) { v.thr += Mp / Iy * h; v.ror += Mr / Ir * h; } else { v.thr += (clamp(Math.atan2(v.vy, Math.max(9, Math.abs(u))) * .7, -.30, .25) - v.th) * h * 5 - v.thr * h * 2.5; v.ror -= (v.ro * 3 + v.ror * 3) * h; } v.th += v.thr * h; v.ro += v.ror * h; const lr = .30; if(Math.abs(v.ro - pla) > lr) { v.ro = pla + Math.sign(v.ro - pla) * lr; v.ror *= .3; } if(Math.abs(v.th - pen) > .36) { v.th = pen + Math.sign(v.th - pen) * .36; v.thr *= .3; }
    Fxt += Fx / S; Fyt += Fy / S; mxN = Math.max(mxN, NN);
  }
  v.yaw = giro(v.yaw); sn = Math.sin(v.yaw); cs = Math.cos(v.yaw); if(Math.abs(u) < .35 && !gas && Math.abs(w) < .5) { u *= .8; w *= .8; v.yr *= .8; }
  v.vx = -sn * u + cs * w; v.vz = -cs * u - sn * w; for(let i = 0; i < 4; i++) v.yg[i] = v['e' + i] + v['g' + i];
  v.x += v.vx * dt; v.z += v.vz * dt; urti(v, W, ev);
  // in aria quando nessuna ruota tocca; all'atterraggio conta quanto si schiacciano le molle
  const su = cont > 0; if(!su) { v.volo += dt; v.aria = v.volo > .05 || v.aria; v.vc = v.vy; } else if(v.aria) { ev.volo = v.volo; ev.atterra = clamp(v.volo * 5 + Math.max(0, mxN / m / G - 2.2) * 1.1, 0, 9); v.aria = false; v.volo = 0; } else v.volo = 0;
  { const mn = y0g - K.cs * .2; if(v.hy < mn - .25) { v.hy = mn - .25; if(v.vy < 0) v.vy = 0; } }
  // dati per chi disegna: piano delle ruote (root), scocca rispetto al piano, ogni ruota sulla sua buca
  const fa = 1 - Math.exp(-dt * 30), ar_ = v.aria || !su; v.pit += ((ar_ ? v.th : Math.atan(pen)) - v.pit) * fa; v.rol += ((ar_ ? v.ro : Math.atan(pla)) - v.rol) * fa; v.y = ar_ ? Math.max(y0g, v.hy - K.cs * .2) : y0g; v.yA = v.y; v.bp = v.th - v.pit; v.br = v.ro - v.rol; v.by = clamp(v.hy - v.y, -.2, .22);
  for(let i = 0; i < 4; i++) { const f = i < 2 ? a : -b, r = (i & 1 ? 1 : -1) * T.wx, pia = v.y + f * Math.tan(v.pit) + r * Math.tan(v.rol); v['h' + i] = clamp(Math.max(v.yg[i] - pia, v.hy + f * v.th + r * v.ro - pia - K.droop), -.2, .22); }
  v.along += (((u - u0) / dt) - v.along) * .35; v.alat += ((Fyt / m) - v.alat) * .35; v.u = u; v.w = w; v.ruA += v.om[0] * dt; v.ruD = ((v.om[2] - v.om[0]) * dt + v.ruD) % (PI * 2); const vel = Math.hypot(v.vx, v.vz); v.pat += ((ar_ ? 0 : clamp((pat - .09) * 2.2, 0, 1)) - v.pat) * Math.min(1, dt * 12); v.slip = ar_ ? 0 : clamp((sl - .85) * .55, 0, 1.2) * clamp(vel / 5 + v.pat, 0, 1) + v.pat * .5 + (fre > .5 && u > 6 ? .18 : 0);
  // gomme che si consumano: più sull'asfalto e quando strisciano
  v.usu = (v.usu || 0) + dt * vel * (.0011 + .004 * clamp(sl - 1, 0, 2)) * (GOMMA[v.fondo].dura + .25);
  v.fuori = Math.abs(q.d) > W.HW + 15 ? v.fuori + dt : 0; v.fermo = vel < 1.1 && (man ? inp.gas && v.mar && !(v.camb > 0) : inp.gas || inp.fr) ? v.fermo + dt : 0; if(!isFinite(v.x + v.y + v.z + v.yaw + v.hy)) { v.hy = 0; metti(v, W, Math.max(20, isFinite(q.s) ? q.s : 20), 0); }
}
const p_ = (D, i) => D.p[i] >= 100;
function urti(v, W, ev) {
  const q = v.q, hw = v.T.hw; const via = (nx, nz, p, duro) => { v.x += nx * p; v.z += nz * p; const n = v.vx * nx + v.vz * nz; if(n < 0) { if(-n > (ev.botto || 0)) { ev.botto = -n; ev.bx = nx; ev.bz = nz; } v.vx -= nx * n * (1 + duro); v.vz -= nz * n * (1 + duro); const t = 1 - clamp(-n * .035, 0, .35); v.vx *= t; v.vz *= t; v.yr *= .5; } };
  for(const b of W.bar) if(q.s > b.s0 && q.s < b.s1) { const p = q.d * b.l - (b.d - hw - .1); if(p > 0 && p < 2.6) via(q.hz * b.l, -q.hx * b.l, Math.min(p, .5), b.molle ? .05 : .2); }
  for(const o of W.ostacoli(v.x, v.z)) { if(o.casa) { const dx = v.x - o.x, dz = v.z - o.z, a = dx * o.ux + dz * o.uz, b = -dx * o.uz + dz * o.ux, L = o.l + hw + .25, H = o.w + hw + .25; if(Math.abs(a) < L && Math.abs(b) < H) { const pa = L - Math.abs(a), pb = H - Math.abs(b); if(pa < pb) via(o.ux * Math.sign(a), o.uz * Math.sign(a), Math.min(pa, .6), .15); else via(-o.uz * Math.sign(b), o.ux * Math.sign(b), Math.min(pb, .6), .15); } continue; }
    const sn = Math.sin(v.yaw), cs = Math.cos(v.yaw), e = v.T.hl * .55; for(const k of [-1, 1]) { const cx = v.x + sn * e * k, cz = v.z + cs * e * k, dx = cx - o.x, dz = cz - o.z, R = o.r + hw, D2 = dx * dx + dz * dz; if(D2 < R * R && D2 > 1e-6) { const D = Math.sqrt(D2); via(dx / D, dz / D, R - D, .2); } } }
}
export function scontro(a, b, ev, fa = .5) {   // due mezzi: ognuno è due cerchi
  if(Math.abs(a.y - b.y) > 2.4) return; const pa = a.T.hl * .52, pb = b.T.hl * .52, R = a.T.hw + b.T.hw; for(const i of [-1, 1]) for(const j of [-1, 1]) { const ax = a.x + Math.sin(a.yaw) * pa * i, az = a.z + Math.cos(a.yaw) * pa * i, bx = b.x + Math.sin(b.yaw) * pb * j, bz = b.z + Math.cos(b.yaw) * pb * j, dx = ax - bx, dz = az - bz, d = Math.hypot(dx, dz); if(d >= R || d < 1e-3) continue; const nx = dx / d, nz = dz / d, p = (R - d) * .6; a.x += nx * p * fa; a.z += nz * p * fa; b.x -= nx * p * (1 - fa); b.z -= nz * p * (1 - fa); const n = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz; if(n < 0) { ev.tocco = Math.max(ev.tocco || 0, -n); a.vx -= nx * n * fa * 1.15; a.vz -= nz * n * fa * 1.15; b.vx += nx * n * (1 - fa) * 1.15; b.vz += nz * n * (1 - fa) * 1.15; } }
}
const PT = {};
export function mira(v, W, lato) {   // sterzo per puntare la strada più avanti
  const u = Math.max(4, v.u), L = 5.5 + u * .50; W.punto(v.q.s + L, lato, PT); const dx = PT.x - v.x, dz = PT.z - v.z, D = Math.hypot(dx, dz) || 1, e = giro(Math.atan2(-dx, -dz) - v.yaw), dM = sterzo(v, u); if(Math.abs(e) > 1.5) return Math.sign(e); return clamp(Math.atan(2 * Math.sin(e) / D * v.WB) / dM * 1.12, -1, 1);
}
export function permessa(v, W, k) { const g = Math.min(1, gomma(v.ass.go, v.fondo, W.umido ? W.umido() : 0)), i0 = v.q.i, B = FONDI[v.fondo].lat * .66 * g; k *= Math.sqrt(g); let m = 99; for(let j = 1; j < 62; j++) { const i = i0 + j; if(i >= W.N) break; const l = W.lim[i] * k; if(l < 60) m = Math.min(m, Math.sqrt(l * l + 2 * B * Math.max(0, j * 2 - 3))); } return m; }
export function pilota(v, W, p, dt) {   // p: {k bravura, lato, t}
  p.t = (p.t || 0) + dt; const i = clamp(v.q.i + 6 + (v.u * .5 | 0), 0, W.N - 1), dentro = -clamp(W.ka[i] * 34, -1, 1) * W.HW * .42; p.off = (p.off || 0) + (clamp(dentro + (p.lato || 0) + Math.sin(p.t * .37 + (p.f || 0)) * .5, -W.HW + 1.5, W.HW - 1.5) - (p.off || 0)) * Math.min(1, dt * 1.6);
  const m = permessa(v, W, p.k), st = mira(v, W, p.off); if(v.fermo > 1.2) p.re = 1.1; if(p.re > 0) { p.re -= dt; return { st: -st, gas: 0, fr: 1 }; } return { st, gas: v.u < m - .4 ? 1 : 0, fr: v.u > m + 1.4 ? clamp((v.u - m) / 4, .3, 1) : 0 };
}
