// ═══ PSRally · I SUONI ═══ tutto generato qui (nessun file): motori, turbina, fondo, sirena, musica del menu.
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, PI2 = Math.PI * 2;
// un giro di motore a scoppi: ogni scoppio fa suonare blocco e scarico. g: giri di registrazione dei due strati, da/a: regime
export const MOT = {
  diesel: { cil: 4, g: [1500, 3400], da: 780, a: 4300, tur: .36, ris: [[92, .8, .035], [205, .75, .022], [430, .6, .014], [980, .42, .007], [2100, .28, .0035], [3300, .14, .002]], pes: [1, .9, .97, .88], rit: [0, 0, 0, 0], nb: [.0045, .75], dr: 2.2 },
  boxer: { cil: 4, g: [2000, 4800], da: 950, a: 7200, tur: .34, ris: [[82, 1, .05], [164, .9, .04], [330, .75, .022], [660, .5, .013], [1300, .3, .007], [2400, .14, .003]], pes: [1, .55, .95, .6], rit: [0, .2, .03, .24], nb: [.009, .45], dr: 3.4, rally: 1 },
  rally: { cil: 5, g: [2300, 5400], da: 1050, a: 7800, tur: .42, ris: [[105, 1, .045], [210, .95, .032], [420, .85, .018], [840, .7, .010], [1650, .42, .005], [3100, .2, .0025]], pes: [1, .62, .9, .7, .8], rit: [0, .04, -.03, .05, 0], nb: [.006, .6], dr: 4, rally: 1 },
};
function scoppi(c, M, gpm) {
  const sr = c.sampleRate, n = M.cil * 8, T = 120 / gpm / M.cil, L = Math.round(n * T * sr), b = c.createBuffer(1, L, sr), d = b.getChannelData(0); let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  for(let i = 0; i < n; i++) { const q = i % M.cil, t0 = Math.round((i + M.rit[q] + (r() - .5) * .05) * T * sr), g = M.pes[q] * (.88 + r() * .24), N = Math.round(.2 * sr);
    for(const [f, a, tau] of M.ris) { const fi = r() * .6; for(let k = 0; k < N; k++) { const t = k / sr; if(t > tau * 7) break; d[(t0 + k + L) % L] += g * a * Math.exp(-t / tau) * Math.sin(PI2 * f * t + fi) * Math.min(1, k / 12); } }
    const nb = Math.round(M.nb[0] * sr); for(let k = 0; k < nb; k++) d[(t0 + k + L) % L] += (r() - .5) * g * M.nb[1] * (1 - k / nb); }
  let m = 0; for(const x of d) m = Math.max(m, Math.abs(x)); for(let i = 0; i < L; i++) d[i] = Math.tanh(d[i] / m * M.dr) * .8; return b;
}
export function banco(c, uscita) {
  const G = (v, d) => { const g = c.createGain(); g.gain.value = v; g.connect(d); return g; }, F = (t, f, q, d) => { const b = c.createBiquadFilter(); b.type = t; b.frequency.value = f; b.Q.value = q; b.connect(d); return b; }, giro = (b, d) => { const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.connect(d); s.start(0, Math.random() * b.duration); return s; };
  const rum = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), rd = rum.getChannelData(0); for(let i = 0; i < rd.length; i++) rd[i] = Math.random() * 2 - 1;
  const B = {}, buf = (t, g) => B[t + g] || (B[t + g] = scoppi(c, MOT[t], g)), nr = (t, f, q) => { const g = G(0, uscita); giro(rum, F(t, f, q, g)); return g; };
  const mot = { g: G(0, uscita) }; mot.f = F('lowpass', 1500, .8, mot.g); mot.a = G(1, mot.f); mot.b = G(0, mot.f);
  const riv = { g: G(0, uscita) }; riv.p = c.createStereoPanner ? c.createStereoPanner() : c.createGain(); riv.p.connect(riv.g);
  const tur = G(0, uscita), turF = F('bandpass', 3000, 14, tur); giro(rum, turF); const sir = G(0, uscita), sf = F('lowpass', 3200, .7, sir), so = [['square', .32], ['triangle', .9], ['sine', .25]].map(([t, g], i) => { const o = c.createOscillator(); o.type = t; o.frequency.value = 392 * (i === 2 ? 2 : 1); o.connect(G(g, sf)); o.start(); return o; });
  const S = { mot, riv, pio: nr('bandpass', 2600, .35), pio2: nr('lowpass', 420, .5), terra: nr('bandpass', 480, .6), bassi: nr('lowpass', 190, .5), sassi: nr('highpass', 2400, .4), acqua: nr('bandpass', 1100, .5), gomme: nr('bandpass', 1150, 5), vento: nr('bandpass', 700, .5), hi: -1, tipo: '', rum };
  const V = (n, x, k = .06) => n.gain.setTargetAtTime(x, c.currentTime, k);
  S.scegli = t => { if(S.tipo === t) return; S.tipo = t; for(const k of ['s1', 's2']) if(mot[k]) mot[k].stop(); const M = S.M = MOT[t]; mot.s1 = giro(buf(t, M.g[0]), mot.a); mot.s2 = giro(buf(t, M.g[1]), mot.b); if(!riv.s) riv.s = giro(buf('diesel', 1500), riv.p); };
  // o: {gir 0-1, gas 0-1, stacca, dentro, a velocità, fondo, aria, slip, acqua, bagnato, sirena, t, rv:{d, x, gir}}
  S.passo = o => {
    const t = c.currentTime, M = S.M, gpm = lerp(M.da, M.a, o.gir) * (1 + (o.guasto || 0) * .07 * Math.sin(t * 23) * Math.sin(t * 7.1)), k = clamp((gpm - M.g[0] * 1.1) / (M.g[1] - M.g[0] * 1.3), 0, 1); mot.s1.playbackRate.setTargetAtTime(gpm / M.g[0], t, .035); mot.s2.playbackRate.setTargetAtTime(gpm / M.g[1], t, .035); V(mot.a, Math.cos(k * Math.PI / 2)); V(mot.b, Math.sin(k * Math.PI / 2)); const gas = o.stacca ? 0 : o.gas; mot.f.frequency.setTargetAtTime((900 + o.gir * 2600 + gas * 2400 + (o.scal || 0) * 1900) * (o.dentro ? .55 : 1), t, .05); V(mot.g, (M.rally ? .34 + gas * .36 + o.gir * .14 : .26 + gas * .26 + o.gir * .10) * (o.dentro ? .95 : 1) * (1 + (o.scal || 0) * .85), .04);
    turF.frequency.setTargetAtTime(1800 + o.gir * 5200, t, .09); V(tur, gas * o.gir * M.tur, .12); const te = !o.aria && o.fondo !== 'asfalto', a = o.a, v = clamp(a / 28, 0, 1);
    V(S.terra, te ? v * .42 : clamp(a / 60, 0, 1) * .12); V(S.bassi, te ? v * .6 : v * .2); V(S.sassi, te && (o.fondo === 'ghiaia' || o.fondo === 'erba') ? v * (o.dentro ? .07 : .11) : 0); V(S.acqua, o.acqua ? clamp(a / 18, 0, 1) * .55 : o.bagnato ? v * .1 : 0); V(S.pio, (o.pioggia || 0) * (o.dentro ? .13 : .17)); V(S.pio2, (o.pioggia || 0) * (o.dentro ? .34 : .10)); V(S.gomme, !te && !o.aria && a > 5 ? clamp((o.slip - .15) * .55, 0, .32) : 0); V(S.vento, clamp((a - 12) / 38, 0, 1) * .16);
    V(sir, o.sirena ? (o.dentro ? .085 : .11) : 0, .04); const hi = Math.floor(o.t / .6) % 2; if(hi !== S.hi) { S.hi = hi; so.forEach((q, i) => q.frequency.setTargetAtTime((hi ? 660 : 392) * (i === 2 ? 2 : 1), t, .012)); }
    const r = o.rv; V(riv.g, r ? clamp(1 - r.d / 55, 0, 1) ** 2 * .34 : 0, .1); if(r) { riv.s.playbackRate.setTargetAtTime(lerp(.6, 2.6, r.gir), t, .06); if(riv.p.pan) riv.p.pan.setTargetAtTime(clamp(r.x, -.8, .8), t, .08); }
  };
  S.zitto = () => { for(const n of [mot.g, riv.g, tur, sir, S.terra, S.bassi, S.sassi, S.acqua, S.pio, S.pio2, S.gomme, S.vento]) V(n, 0, .04); };
  // musica del menu: 8 battute a 132, basso, cassa, rullante, piatti e un tema
  const mu = G(0, uscita); let ms = null, chiesta = false;
  S.musica = si => { chiesta = si; V(mu, si ? .42 : 0, si ? .25 : .12); if(si && !ms) { ms = 1; tema(c.sampleRate).then(b => { ms = giro(b, mu); }).catch(() => { ms = null; }); } };
  return S;
}
function tema(sr) {
  const q = 60 / 132 / 4, N = 128, L = N * q, c = new OfflineAudioContext(2, Math.round(L * sr), sr), out = c.createDynamicsCompressor(); out.connect(c.destination); const nb = c.createBuffer(1, sr * .5, sr), nd = nb.getChannelData(0); for(let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  const inv = (g, t, v, d) => { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .004); g.gain.exponentialRampToValueAtTime(.0008, t + d); }, osc = (tp, f, t, d, v, lp, pan = 0, f2) => { const o = c.createOscillator(), g = c.createGain(), l = c.createBiquadFilter(), p = c.createStereoPanner(); o.type = tp; o.frequency.setValueAtTime(f, t); if(f2) o.frequency.exponentialRampToValueAtTime(f2, t + d * .6); l.type = 'lowpass'; l.frequency.setValueAtTime(lp, t); l.frequency.exponentialRampToValueAtTime(Math.max(120, lp * .3), t + d); l.Q.value = 3; p.pan.value = pan; inv(g, t, v, d); o.connect(l); l.connect(g); g.connect(p); p.connect(out); o.start(t); o.stop(Math.min(L, t + d)); }, rum = (t, d, v, hp, pan = 0) => { const s = c.createBufferSource(), g = c.createGain(), h = c.createBiquadFilter(), p = c.createStereoPanner(); s.buffer = nb; h.type = 'highpass'; h.frequency.value = hp; p.pan.value = pan; inv(g, t, v, d); s.connect(h); h.connect(g); g.connect(p); p.connect(out); s.start(t); s.stop(Math.min(L, t + d)); };
  const nt = n => 440 * 2 ** ((n - 69) / 12), R = [40, 40, 43, 45, 40, 40, 48, 47], M = { 0: 64, 3: 67, 6: 71, 8: 69, 11: 67, 14: 62 }, M2 = { 0: 71, 3: 74, 6: 76, 10: 74, 12: 71, 14: 69 };
  for(let i = 0; i < N; i++) { const t = i * q, b = i >> 4, s = i & 15, r = R[b]; if(s % 8 === 0 || s === 10 || s === 3 && b & 1) osc('sine', 150, t, .22, .95, 900, 0, 42); if(s === 4 || s === 12) { rum(t, .16, .5, 1300); osc('triangle', 220, t, .09, .35, 2000, 0, 120); } rum(t, s % 4 === 2 ? .11 : .035, s & 1 ? .07 : .14, 7000, .25);
    if(s % 2 === 0 || s === 7 || s === 15) { osc('sawtooth', nt(r - (s === 6 || s === 14 ? -12 : 0)), t, q * 1.7, .34, 1500); osc('square', nt(r - 12), t, q * 1.7, .18, 420); } if(s === 0 || s === 6 || s === 12) for(const [k, p] of [[0, -.5], [7, .5], [12, 0]]) osc('sawtooth', nt(r + 12 + k) * (1 + p * .006), t, q * 4, .11, 3400, p);
    const m = (b % 4 === 3 ? M2 : M)[s]; if(m && b > 1) { osc('square', nt(m + 12), t, q * 2.6, .1, 3800, -.2); osc('sawtooth', nt(m + 12) * 1.006, t, q * 2.6, .08, 3000, .25); if(t + q * 3 < L) osc('square', nt(m + 12), t + q * 3, q * 2, .03, 2200, .5); } }
  return c.startRendering();
}
