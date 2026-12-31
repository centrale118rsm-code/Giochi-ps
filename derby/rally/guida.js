// ═══ PSRally · LA GUIDA ═══ stessa fisica per chi gioca, per il computer e per gli aiuti.
// yaw: davanti = (-sin, -cos); sterzo e curvature positivi = sinistra; d positivo = destra della strada.
import { FONDI } from './mondo.js?v=19';
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, G = 9.81, PI = Math.PI;
const giro = a => { while(a > PI) a -= 2 * PI; while(a < -PI) a += 2 * PI; return a; };
export function limiti(W) {   // velocità giusta a ogni punto della strada, per aiuti e computer
  const L = new Float32Array(W.N); for(let i = 0; i < W.N; i++) { let k = 0; for(let j = -2; j <= 2; j++) k += Math.abs(W.ka[clamp(i + j, 0, W.N - 1)]); k /= 5; const F = FONDI[W.fondoA(i * 2)]; L[i] = Math.min(F.vmax, Math.sqrt(F.lat * (W.C.bagnato ? .86 : 1) / Math.max(k, .003))); }
  for(const g of W.guadi) for(let i = g.i - 6; i <= g.i + 5; i++) L[clamp(i, 0, W.N - 1)] = Math.min(L[clamp(i, 0, W.N - 1)], 21);
  W.lim = L;
}
export function nuovo(T, W, s, d) { const v = { T, WB: T.wz[1] - T.wz[0], x: 0, y: 0, z: 0, yaw: 0, vx: 0, vz: 0, vy: 0, vl: 0, u: 0, w: 0, yr: 0, st: 0, i: -1, q: {}, aria: false, volo: 0, fermo: 0, fuori: 0, pit: 0, rol: 0, fondo: 'ghiaia', slip: 0, acq: { d: 0, tp: 0 }, ev: null, alat: 0, along: 0, ruA: 0, pot: 1, vm: 1 }; metti(v, W, s, d); return v; }
export function metti(v, W, s, d) { const p = W.punto(s, d); v.x = p.x; v.z = p.z; v.y = W.alt(p.x, p.z); v.yaw = p.yaw; v.vx = v.vz = v.vy = v.vl = v.u = v.w = v.yr = v.st = 0; v.aria = false; v.fuori = v.fermo = v.gy = v.pat = v.pt = 0; v.i = p.i; W.traccia(v.x, v.z, v.i, v.q); assetto(v, W, 1); }
function assetto(v, W, k) { const s = Math.sin(v.yaw), c = Math.cos(v.yaw), a = v.WB / 2, b = v.T.wx, hF = W.alt(v.x - s * a, v.z - c * a), hR = W.alt(v.x + s * a, v.z + c * a), hr = W.alt(v.x + c * b, v.z - s * b), hl = W.alt(v.x - c * b, v.z + s * b); v.pit += (Math.atan2(hF - hR, 2 * a) - v.pit) * k; v.rol += (Math.atan2(hr - hl, 2 * b) - v.rol) * k; v.yA = Math.max((hF + hR) / 2, W.alt(v.x, v.z) - .1); }
export const MARCE = [0, 10.5, 18, 26, 34.5, 43.5, 56];
// spinta in più delle prime marce, e quanto pattinano le ruote dietro col gas a fondo su ogni fondo
const SPINTA = [1, 1.55, 1.32, 1.08], PATTINA = { asfalto: .55, ghiaia: .85, sabbia: .95, fango: 1, erba: .9 };
// l'automedica è più leggera: tira di più, marce più lunghe, velocità massima più alta, tiene un filo meglio in curva
const AUTO = { acc: 1.2, vm: 1.12, mar: 1.12, ten: 1.06 }, AMBU = { acc: 1, vm: 1, mar: 1, ten: 1 }, dote = v => v.T.nome === 'AUTOMEDICA' ? AUTO : AMBU;
const TIRA = 1.24;   // col cambio manuale, nella marcia giusta, il motore tira un po' di più: ripaga il tempo delle cambiate e tiene il passo dell'automatico
export const marciaMax = (v, g) => MARCE[g] * dote(v).mar;
const CURVA = 1.45;   // tenuta in curva: più è alta meno il mezzo va dritto (sottosterzo)
const sterzo = u => lerp(.68, .17, clamp(Math.abs(u) / 38, 0, 1));   // quanto girano le ruote davanti, sempre meno in velocità   // velocità massima (m/s) di ogni marcia nel simulatore
const O = { d: 0, tp: 0 };
// ev raccoglie cosa è successo in questo passo: {botto, atterra, tuffo}
export function passo(v, inp, dt, W, ev) {
  const T = v.T; W.traccia(v.x, v.z, v.i, v.q); v.i = v.q.i; const q = v.q, off = Math.abs(q.d) > W.HW + 1; v.fondo = off ? 'erba' : W.fondoA(q.s); const F = FONDI[v.fondo], lat = F.lat * 1.14 * (v.fondo === 'asfalto' && W.C.bagnato ? .86 : 1) * (v.ten || 1) * dote(v).ten * (W.presa || 1);
  let sn = Math.sin(v.yaw), cs = Math.cos(v.yaw); let u = -v.vx * sn - v.vz * cs, w = v.vx * cs - v.vz * sn; const prima = v.acq.d; W.acqua(v.x, v.z, v.y, O); v.acq.d = O.d; v.acq.tp = O.tp; v.acq.pz = O.pz; if(O.d > .06 && prima <= .06) ev.tuffo = Math.abs(u);
  const k = v.st, tg = clamp(inp.st, -1, 1); v.st += clamp(tg - k, -dt * (Math.abs(tg) < Math.abs(k) || tg * k < 0 ? 10 : 6.5), dt * (Math.abs(tg) < Math.abs(k) || tg * k < 0 ? 10 : 6.5));
  if(!v.aria) {
    const gf = (W.alt(v.x - sn * 1.5, v.z - cs * 1.5) - W.alt(v.x + sn * 1.5, v.z + cs * 1.5)) / 3, X = dote(v), vm = F.vmax * v.vm * X.vm, gm = inp.man ? v.mar || 0 : u < 10.5 * X.mar ? 1 : u < 18 * X.mar ? 2 : u < 26 * X.mar ? 3 : 4;
    // ruote che pattinano: in prima col gas a fondo, in seconda per un attimo dopo la cambiata o se si sterza sullo sciolto
    if(gm === 2 && v.gm === 1 && inp.gas > .7) v.pt = .35 + .45 * PATTINA[v.fondo]; v.gm = gm; v.pt = Math.max(0, (v.pt || 0) - dt); { const P = v.fondo === 'asfalto' && W.C.bagnato ? .8 : PATTINA[v.fondo], gg = clamp(u / (10.5 * X.mar), 0, 1), forte = clamp((inp.gas - .65) / .3, 0, 1) * (v.camb > 0 ? 0 : 1), m = u < -1 || inp.fr ? 0 : gm === 1 ? P * (1 - .45 * gg) : gm === 2 ? (v.pt > 0 || Math.abs(v.st) > .55 && P > .7 && u < 15 ? P * .6 : 0) : 0; v.pat = (v.pat || 0) + (m * forte - (v.pat || 0)) * Math.min(1, dt * (m * forte > (v.pat || 0) ? 12 : 5)); }
    let a = inp.gas * F.acc * X.acc * (SPINTA[gm] || 1) * (1 - .1 * v.pat) * v.pot * (1 - Math.pow(clamp(u / vm, 0, 1.2), 3)) * (u < -.5 ? 1.8 : 1); const man = inp.man; if(v.scal > 0) v.scal = Math.max(0, v.scal - dt * .85); const hb = inp.hb && Math.abs(u) > 1.5 ? 1 : 0; let sgomma = 0;
    if(man) {   // cambio manuale: ogni marcia tira bene solo nel suo campo di giri; oltre il limitatore frena
      const g = v.mar || 0, gi = Math.abs(u) / (g < 0 ? 7 : marciaMax(v, g) || 99); if(v.camb > 0) { v.camb -= dt; a *= .5; } else if(!g) a = 0; else if(g < 0) a = u > -7 ? -inp.gas * F.acc * .7 : 0; else { a *= gi > 1 ? .2 : gi > .94 ? lerp(TIRA, .95, (gi - .94) / .06) : gi > .42 ? TIRA : lerp(g === 1 ? 1 : .4, TIRA, gi / .42); if(gi > 1) a -= Math.min(6, (gi - 1) * 30); if(!inp.gas) a -= gi * lerp(3.8, 1.2, g / 6); if(v.scal > 0) a -= Math.min(gi, 1.1) * v.scal * lerp(8.8, 6.4, g / 6) * (inp.gas ? .35 : inp.fr ? .6 : 1) * Math.min(1, lat / 6.5); if(inp.gas > .8 && g < 3 && gi > .45) sgomma = 1; }
    }
    if(hb) a -= Math.sign(u) * lat * .42; if(inp.fr > 0 && man && u < .6) a = -u * 9; else if(inp.fr > 0) a -= u > .6 ? inp.fr * (lat * 1.05 + 1.8) : u > -6 ? inp.fr * 2.6 : 0; if(!inp.gas && !inp.fr) a -= clamp(u * .4, -1.4, 1.4) * (man ? .4 : 1);
    a -= u * (F.res + .006) + (O.d > .15 ? O.d * .62 * u : 0); a -= G * gf * .7; if(Math.abs(u) < .4 && !inp.gas && !inp.fr) a = -u * 6;
    u += a * dt; v.along = a; // il peso si sposta: frenando o lasciando il gas carica l'avantreno (il muso entra, il dietro si alleggerisce), accelerando carica il retro
    const pes = clamp(-a * .045 + (!inp.gas && u > 8 ? .06 : 0), -.18, .32); v.tra = (v.tra || 0) + (pes - (v.tra || 0)) * Math.min(1, dt * 7); const tra = v.tra;
    let yr = u / v.WB * Math.tan(v.st * sterzo(u)) * (1 + Math.max(0, tra) * .8); if(hb) yr *= 2; const cap = lat * (hb ? 3 : 1.42 * CURVA * (1 + tra * .8)) / Math.max(Math.abs(u), 3); yr = clamp(yr, -cap, cap) - clamp(w * (inp.gas ? .15 : .19), -.6, .6) * Math.sign(u || 1);
    v.yr += (yr - v.yr) * (1 - Math.exp(-dt * F.ry * 2)); const y0 = v.yaw; v.yaw = giro(v.yaw + v.yr * dt); sn = Math.sin(v.yaw); cs = Math.cos(v.yaw);
    // la velocità resta dov'era, il muso ha girato: la tenuta delle gomme la riporta in linea, fino al limite del fondo
    const s0 = Math.sin(y0), c0 = Math.cos(y0); let vx = -s0 * u + c0 * w, vz = -c0 * u - s0 * w; const u2 = -vx * sn - vz * cs; let w2 = vx * cs - vz * sn; const lim = lat * (hb ? .42 : CURVA * (1 - Math.max(0, tra) * .4) * (inp.fr ? .95 : 1) * (sgomma ? .88 : 1) * (1 - .2 * v.pat)) * dt, r = clamp(-w2 * (1 - Math.exp(-dt * 9)), -lim, lim); w2 += r; v.alat = r / dt; u = u2; w = w2; v.slip = clamp((Math.abs(w) - .9) / 5, 0, 1) + (inp.gas && u < 7 && u > .5 ? .35 : 0) + (inp.fr && u > 6 ? .35 : 0) + (hb ? .6 : 0) + sgomma * .15 + v.pat * .75;
    v.vx = -sn * u + cs * w; v.vz = -cs * u - sn * w;
  } else { v.slip = v.pat = 0; v.yaw = giro(v.yaw + v.yr * dt * .5); v.alat *= .9; }
  v.x += v.vx * dt; v.z += v.vz * dt; urti(v, W, ev); const yg = W.alt(v.x, v.z), ist = (yg - v.y) / dt;
  if(v.aria) { v.vy -= G * dt; v.y += v.vy * dt; v.volo += dt; v.pit += (clamp(Math.atan2(v.vy, Math.max(8, Math.abs(u))) * .8, -.3, .3) - v.pit) * dt * 2.2; if(v.y <= yg) { ev.atterra = clamp(ist < 0 ? 0 : -v.vy + 1, 0, 9); ev.volo = v.volo; v.y = yg; v.aria = false; v.vl = (W.alt(v.x + v.vx * .06, v.z + v.vz * .06) - W.alt(v.x - v.vx * .06, v.z - v.vz * .06)) / .12; v.gy = 0; v.vx *= .985; v.vz *= .985; } }
  else { v.vl += (ist - v.vl) * .3; v.y = yg; if(!(v.gy > 0)) { v.gy = 0; v.gv = v.vl; } v.gv -= G * dt; v.gy += (v.gv - ist) * dt; if(v.gy <= 0) v.gy = 0; else if(v.gy > .09 && u > 9) { v.aria = true; v.volo = 0; v.vy = v.gv; v.y = yg + v.gy; v.gy = 0; } assetto(v, W, 1 - Math.exp(-dt * 14)); }
  v.u = u; v.w = w; v.ruA += u * dt / T.wr; v.ruD = ((v.ruD || 0) + (v.pat || 0) * 34 * dt) % (PI * 2); const vel = Math.hypot(v.vx, v.vz); v.fuori = Math.abs(q.d) > W.HW + 15 ? v.fuori + dt : 0; v.fermo = vel < 1.1 && (inp.man ? inp.gas && v.mar && !(v.camb > 0) : inp.gas || inp.fr) ? v.fermo + dt : 0; if(!isFinite(v.x + v.y + v.z)) metti(v, W, Math.max(20, q.s || 20), 0);
}
function urti(v, W, ev) {
  const q = v.q, hw = v.T.hw; const via = (nx, nz, p, duro) => { v.x += nx * p; v.z += nz * p; const n = v.vx * nx + v.vz * nz; if(n < 0) { ev.botto = Math.max(ev.botto || 0, -n); v.vx -= nx * n * (1 + duro); v.vz -= nz * n * (1 + duro); const t = 1 - clamp(-n * .035, 0, .35); v.vx *= t; v.vz *= t; v.yr *= .5; } };
  for(const b of W.bar) if(q.s > b.s0 && q.s < b.s1) { const p = q.d * b.l - (b.d - hw - .1); if(p > 0 && p < 2.6) via(q.hz * b.l, -q.hx * b.l, Math.min(p, .5), b.molle ? .05 : .2); }
  for(const o of W.ostacoli(v.x, v.z)) { if(o.casa) { const dx = v.x - o.x, dz = v.z - o.z, a = dx * o.ux + dz * o.uz, b = -dx * o.uz + dz * o.ux, L = o.l + hw + .25, H = o.w + hw + .25; if(Math.abs(a) < L && Math.abs(b) < H) { const pa = L - Math.abs(a), pb = H - Math.abs(b); if(pa < pb) via(o.ux * Math.sign(a), o.uz * Math.sign(a), Math.min(pa, .6), .15); else via(-o.uz * Math.sign(b), o.ux * Math.sign(b), Math.min(pb, .6), .15); } continue; }
    const sn = Math.sin(v.yaw), cs = Math.cos(v.yaw), e = v.T.hl * .55; for(const k of [-1, 1]) { const cx = v.x + sn * e * k, cz = v.z + cs * e * k, dx = cx - o.x, dz = cz - o.z, R = o.r + hw, D2 = dx * dx + dz * dz; if(D2 < R * R && D2 > 1e-6) { const D = Math.sqrt(D2); via(dx / D, dz / D, R - D, .2); } } }
}
export function scontro(a, b, ev, fa = .5) {   // due mezzi: ognuno è due cerchi
  if(Math.abs(a.y - b.y) > 2.4) return; const pa = a.T.hl * .52, pb = b.T.hl * .52, R = a.T.hw + b.T.hw; for(const i of [-1, 1]) for(const j of [-1, 1]) { const ax = a.x + Math.sin(a.yaw) * pa * i, az = a.z + Math.cos(a.yaw) * pa * i, bx = b.x + Math.sin(b.yaw) * pb * j, bz = b.z + Math.cos(b.yaw) * pb * j, dx = ax - bx, dz = az - bz, d = Math.hypot(dx, dz); if(d >= R || d < 1e-3) continue; const nx = dx / d, nz = dz / d, p = (R - d) * .6; a.x += nx * p * fa; a.z += nz * p * fa; b.x -= nx * p * (1 - fa); b.z -= nz * p * (1 - fa); const n = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz; if(n < 0) { ev.tocco = Math.max(ev.tocco || 0, -n); a.vx -= nx * n * fa * 1.15; a.vz -= nz * n * fa * 1.15; b.vx += nx * n * (1 - fa) * 1.15; b.vz += nz * n * (1 - fa) * 1.15; } }
}
const PT = {};
export function mira(v, W, lato) {   // sterzo per puntare la strada più avanti
  const u = Math.max(4, v.u), L = 5.5 + u * .50; W.punto(v.q.s + L, lato, PT); const dx = PT.x - v.x, dz = PT.z - v.z, D = Math.hypot(dx, dz) || 1, e = giro(Math.atan2(-dx, -dz) - v.yaw), dM = sterzo(u); if(Math.abs(e) > 1.5) return Math.sign(e); return clamp(Math.atan(2 * Math.sin(e) / D * v.WB) / dM * 1.12, -1, 1);
}
export function permessa(v, W, k) { const i0 = v.q.i, B = FONDI[v.fondo].lat * .66; let m = 99; for(let j = 1; j < 62; j++) { const i = i0 + j; if(i >= W.N) break; const l = W.lim[i] * k; if(l < 60) m = Math.min(m, Math.sqrt(l * l + 2 * B * Math.max(0, j * 2 - 3))); } return m; }
export function pilota(v, W, p, dt) {   // p: {k bravura, lato, t}
  p.t = (p.t || 0) + dt; const i = clamp(v.q.i + 6 + (v.u * .5 | 0), 0, W.N - 1), dentro = -clamp(W.ka[i] * 34, -1, 1) * W.HW * .42; p.off = (p.off || 0) + (clamp(dentro + (p.lato || 0) + Math.sin(p.t * .37 + (p.f || 0)) * .5, -W.HW + 1.5, W.HW - 1.5) - (p.off || 0)) * Math.min(1, dt * 1.6);
  const m = permessa(v, W, p.k), st = mira(v, W, p.off); if(v.fermo > 1.2) p.re = 1.1; if(p.re > 0) { p.re -= dt; return { st: -st, gas: 0, fr: 1 }; } return { st, gas: v.u < m - .4 ? 1 : 0, fr: v.u > m + 1.4 ? clamp((v.u - m) / 4, .3, 1) : 0 };
}
