// ═══ MENU SEMPLICE (29/12, Mat: "un Game Boy più semplice, funzionale: si fa fatica a capire se sei sulla selezione gioco oppure i comandi sotto") ═══
// Una lista sola per volta: prima pagina i giochi + ALTRO…, seconda pagina le altre voci. ▲▼ sceglie, A entra, B torna indietro.
// Sopra ai giochi, se lo schermo è abbastanza alto, la figura del gioco scelto: 160×100 punti e 4 toni di verde (facce prese da Firebase, mai nel repo).
(function () {
'use strict';
const AW = 160, AH = 100, TONI = [[20, 34, 15], [62, 88, 48], [142, 165, 95], [227, 234, 196]], BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const lis = () => [...document.querySelectorAll('#menu li')], isG = li => /^g\d/.test(li.dataset.go), IM = {};
const im = src => { if(!IM[src]) { const i = IM[src] = new Image(); i.src = src; } const i = IM[src]; return i.complete && i.naturalWidth ? i : null; };
const buf = document.createElement('canvas'); buf.width = AW; buf.height = AH; const X = buf.getContext('2d', { willReadFrequently: true });
function toni(cv, k) {   // riduce il disegno a 4 toni con retino (k = contrasto)
    const d = X.getImageData(0, 0, AW, AH), p = d.data; k = k || 1.15;
    for(let y = 0; y < AH; y++) for(let x = 0; x < AW; x++) { const i = (y * AW + x) * 4; let l = (p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11) / 255; l = (l - .5) * k + .5; const t = TONI[Math.max(0, Math.min(3, Math.floor(l * 3 + (BAY[(y & 3) * 4 + (x & 3)] + .5) / 16)))]; p[i] = t[0]; p[i + 1] = t[1]; p[i + 2] = t[2]; p[i + 3] = 255; }
    cv.getContext('2d').putImageData(d, 0, 0);
}
const R = (c, x, y, w, h) => { X.fillStyle = c; X.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
function volti(n) { const f = (typeof FACES !== 'undefined' && FACES.f) || {}, k = Object.keys(f); return k.length ? Array.from({ length: n }, (_, i) => im(f[k[(i * 7 + 3) % k.length]].img)) : []; }
function testa(i, x, y, s) { if(i) { X.imageSmoothingEnabled = true; X.drawImage(i, x - s / 2, y - s / 2, s, s); } else { X.fillStyle = '#ddd'; X.beginPath(); X.arc(x, y, s * .38, 0, 7); X.fill(); R('#222', x - s * .16, y - s * .08, 2, 3); R('#222', x + s * .1, y - s * .08, 2, 3); } }
const SCENE = {
    g1(t) {   // il calendario dei turni e i colleghi che sbucano
        R('#cfd3c0', 0, 0, AW, AH); for(let c = 0; c < 8; c++) for(let r = 0; r < 6; r++) { const h = (c * 5 + r * 3) % 7; R(['#f4f4e8', '#b9bda6', '#f4f4e8', '#8b9478', '#f4f4e8', '#dfe2cf', '#6d775c'][h], c * 20 + 1, r * 17 + 1, 18, 15); X.fillStyle = '#333'; X.font = '700 9px Arial'; X.textAlign = 'center'; X.fillText('MPNRFMS'[h], c * 20 + 10, r * 17 + 12); }
        const v = volti(3); [[34, 70, 0], [82, 44, 1.6], [130, 74, 3.1]].forEach(([x, y, f], i) => { const u = Math.max(0, Math.sin(t * 1.6 + f)), yy = y + 26 - 30 * u; if(u < .05) return; X.save(); X.beginPath(); X.rect(0, 0, AW, y + 14); X.clip(); testa(v[i], x, yy, 50); X.restore(); });
        const mx = 82 + Math.sin(t) * 34, my = 46 + Math.cos(t * 1.3) * 16; X.strokeStyle = '#111'; X.lineWidth = 2.5; X.beginPath(); X.arc(mx, my, 11, 0, 7); X.moveTo(mx - 17, my); X.lineTo(mx + 17, my); X.moveTo(mx, my - 17); X.lineTo(mx, my + 17); X.stroke();
    },
    g2(t) {   // le caselle che scoppiano
        R('#39422f', 0, 0, AW, AH); const u = (t * .55) % 1, bang = [[3, 2], [4, 2], [4, 3], [5, 2]];
        for(let c = 0; c < 8; c++) for(let r = 0; r < 5; r++) { const b = bang.findIndex(q => q[0] === c && q[1] === r), h = b >= 0 ? 2 : (c * 3 + r * 5 + (c * r) % 3) % 5, col = ['#f0f0e2', '#a9b08f', '#ffffff', '#7e8a68', '#c9cdb6'][h];
            if(b >= 0 && u > .35) { const e = (u - .35) / .65; for(let i = 0; i < 6; i++) { const a = i * 1.05 + b, d = e * 44; X.save(); X.translate(c * 20 + 10 + Math.cos(a) * d, r * 20 + 10 + Math.sin(a) * d + e * e * 30); X.rotate(a + e * 5); X.globalAlpha = 1 - e; R(col, -4, -3, 8, 6); X.restore(); } continue; }
            const s = b >= 0 && u > .22 ? Math.sin(t * 60) : 0; R(col, c * 20 + 1 + s, r * 20 + 1, 18, 18); R('rgba(0,0,0,.25)', c * 20 + 1 + s, r * 20 + 16, 18, 3); X.fillStyle = '#1a1a1a'; X.font = '800 12px Arial'; X.textAlign = 'center'; X.fillText('MPNRF'[h], c * 20 + 10 + s, r * 20 + 14); }
    },
    g3(t) {   // due lottatori nel garage
        X.save(); X.translate(80, 100); X.scale(1.22, 1.22); X.translate(-88, -99);
        const b = im('mps/garage.webp'); if(b) X.drawImage(b, 330, 60, 1056, 660, 0, 0, AW, AH); else R('#777', 0, 0, AW, AH); R('rgba(255,255,255,.12)', 0, 0, AW, AH);
        const A = im('mps/posa-a.webp'), B = im('mps/posa-b.webp'), v = volti(5), o = Math.sin(t * 2.2) * 1.4, hit = Math.sin(t * 1.1) > .75 ? 3 : 0;
        X.imageSmoothingEnabled = true; if(A) { X.save(); X.translate(66 + hit, 14 + o * .6); X.scale(-1, 1); X.drawImage(A, -34, 0, 58, 84); X.restore(); testa(v[2], 76 + hit, 23 + o * .6, 25); } if(B) { X.drawImage(B, 76 + hit * 1.4, 15 - o * .6, 58, 84); testa(v[4], 100 + hit * 1.4, 24 - o * .6, 25); } X.restore();
    },
    g6(t) {   // la strada verso il Titano, dall'ambulanza
        const g = X.createLinearGradient(0, 0, 0, 52); g.addColorStop(0, '#8d9c86'); g.addColorStop(1, '#f6f6ea'); X.fillStyle = g; X.fillRect(0, 0, AW, 54); X.fillStyle = '#5b6655'; X.beginPath(); X.moveTo(0, 52); [[18, 40], [40, 44], [58, 26], [66, 17], [74, 22], [84, 14], [92, 24], [104, 30], [122, 42], [142, 38], [160, 46], [160, 54], [0, 54]].forEach(p => X.lineTo(...p)); X.fill(); R('#333', 64, 11, 4, 8); R('#333', 82, 8, 4, 8); R('#7a8a66', 0, 52, AW, 48);
        X.fillStyle = '#3a3d3a'; X.beginPath(); X.moveTo(74, 52); X.lineTo(86, 52); X.lineTo(178, 100); X.lineTo(-18, 100); X.fill(); for(let i = 0; i < 6; i++) { const z = ((i + t * 1.8) % 6) / 6, y = 52 + 48 * z * z, w = 1 + 7 * z * z; R('#f4f4ea', 80 - w / 2, y, w, 1 + 8 * z * z); }
        const s = Math.sin(t * 9) * .5; R('#fbfbf4', 60, 58 + s, 40, 30); R('#222', 64, 62 + s, 32, 10); R('#1d1d1d', 60, 76 + s, 40, 3); R('#555', 62, 88, 8, 6); R('#555', 90, 88, 8, 6); R('#d33', 61, 81 + s, 5, 4); R('#d33', 94, 81 + s, 5, 4); R(Math.floor(t * 3) % 2 ? '#fff' : '#445', 64, 54 + s, 12, 4); R(Math.floor(t * 3) % 2 ? '#445' : '#fff', 84, 54 + s, 12, 4); X.fillStyle = '#222'; X.font = '800 6px Arial'; X.textAlign = 'center'; X.fillText('118', 80, 85 + s);
    },
    g8(t) {   // un'ambulanza scappa con la barella al traino, l'altra la insegue (tutto al centro: sugli schermi bassi il disegno è tagliato sopra e sotto)
        R('#eef1de', 0, 0, AW, 64); X.fillStyle = '#b3bd9e'; X.beginPath(); X.moveTo(0, 40); [[20, 30], [46, 33], [70, 16], [80, 22], [90, 10], [102, 24], [130, 31], [160, 26], [160, 62], [0, 62]].forEach(p => X.lineTo(...p)); X.fill(); R('#555', 68, 10, 4, 8); R('#555', 88, 4, 4, 8);
        R('#6b7560', 0, 58, AW, 42); for(let i = 0; i < 5; i++) R('#f4f4ea', ((i * 44 + t * 120) % 220) - 30, 76, 22, 3);
        const b = im('amb/left.webp?v=2'), a = Math.sin(t * 12) * .7, v = volti(1), gap = Math.sin(t * 1.3) * 4, amb = (x, y) => { R('#222', x + 4, y + 26, 56, 4); if(b) X.drawImage(b, x, y, 64, 29.5); else R('#fbfbf4', x, y, 64, 26); }, L = Math.floor(t * 4) % 2; X.imageSmoothingEnabled = true; amb(-10, 38 + a); amb(108 + gap, 38 - a); R(L ? '#fff' : '#222', 6, 34 + a, 8, 4); R(L ? '#222' : '#fff', 124 + gap, 34 - a, 8, 4);
        const y = 55 - Math.abs(Math.sin(t * 7)) * 3; X.strokeStyle = '#111'; X.lineWidth = 2; X.beginPath(); X.moveTo(53, 58 + a); X.lineTo(64, y + 3); X.stroke(); R('#111', 63, y - 1, 40, 7); R('#ffffff', 64, y, 38, 5); R('#fff', 76, y - 6, 26, 6); R('#111', 76, y - 7, 26, 1); X.fillStyle = '#111'; for(const w of [69, 97]) { X.beginPath(); X.arc(w, y + 10, 3.4, 0, 7); X.fill(); } testa(v[0], 69, y - 8, 22); if(Math.floor(t * 1.5) % 3) { R('#111', 63, 18, 44, 14); R('#fff', 64, 19, 42, 12); X.fillStyle = '#111'; X.font = '800 10px Arial'; X.textAlign = 'center'; X.fillText('AIUTO!', 85, 28.5); }
    },
    g7(t) {   // l'ambulanza di traverso nel fango, tra gli schizzi, con le Tre Torri dietro
        const g = X.createLinearGradient(0, 0, 0, 50); g.addColorStop(0, '#9aa892'); g.addColorStop(1, '#f6f6ea'); X.fillStyle = g; X.fillRect(0, 0, AW, 52); X.fillStyle = '#75836c'; X.beginPath(); X.moveTo(0, 50); [[24, 40], [52, 34], [84, 22], [96, 14], [104, 20], [114, 11], [122, 21], [132, 17], [146, 32], [160, 40], [160, 54], [0, 54]].forEach(p => X.lineTo(...p)); X.fill(); R('#333', 95, 7, 4, 8); R('#333', 112, 4, 4, 8); R('#333', 130, 10, 3, 8); R('#a9b68c', 0, 48, AW, 52); X.fillStyle = '#5c5140'; X.beginPath(); X.moveTo(0, 62); X.lineTo(160, 54); X.lineTo(160, 100); X.lineTo(0, 100); X.fill(); for(let i = 0; i < 9; i++) R('#3b3428', 170 - ((i * 23 + t * 120) % 190), 70 + (i * 7) % 26, 16, 2);
        const b = im('amb/left.webp?v=2'), y = Math.sin(t * 11) * .8; X.imageSmoothingEnabled = true; X.save(); X.translate(76, 66 + y); X.rotate(-.05 + Math.sin(t * 2.3) * .025); if(b) X.drawImage(b, -48, -28, 96, 44); else R('#fbfbf4', -44, -26, 88, 34); X.restore();
        for(let i = 0; i < 34; i++) { const u = (t * 1.5 + i * .137) % 1, k = (i * 37 % 11) / 11, s = i % 2 ? 46 : 108; X.fillStyle = i % 3 ? '#2d261b' : '#efeee0'; X.beginPath(); X.arc(s + 8 + u * (30 + k * 34), 82 - Math.sin(u * 3) * (10 + k * 26), 2.8 * (1 - u) + .7, 0, 7); X.fill(); }
        R(Math.floor(t * 3) % 2 ? '#fff' : '#445', 56, 34 + y, 7, 3);
    },
    boot(t) { const b = im('mps/piazzale.webp'); if(b) X.drawImage(b, 60 + Math.sin(t * .15) * 60, 30, 1104, 690, 0, 0, AW, AH); else R('#8a9', 0, 0, AW, AH); R('rgba(255,255,255,.1)', 0, 0, AW, AH); }
};
const main = li => isG(li) || li.dataset.go === 'more', page = () => { const l = lis(), a = main(l[CON.sel]); return l.filter(x => main(x) === a); };
const art = document.getElementById('mnA'), scrM = document.getElementById('scrMenu'), tit = document.querySelector('#mnT span'), kA = document.querySelector('.abb.a'), kB = document.querySelector('.abb.b');
const bootCv = document.createElement('canvas'); bootCv.width = AW; bootCv.height = AH; bootCv.className = 'boot-cv'; document.getElementById('scrBoot').prepend(bootCv);
window.conSel = conSel = function (i) {
    const l = lis(); CON.sel = (i + l.length) % l.length; const s = l[CON.sel], a = main(s);
    l.forEach(x => { x.classList.toggle('sel', x === s); x.classList.toggle('show', main(x) === a); });
    scrM.classList.toggle('alt', !a); tit.textContent = a ? 'SCEGLI UN GIOCO' : 'ALTRO'; labels(); paint();
    if(s.offsetParent) scrM.scrollTop = page()[0] === s ? 0 : Math.max(0, Math.min(scrM.scrollTop, s.offsetTop - 8), s.offsetTop + s.offsetHeight + 10 - scrM.clientHeight);   // schermi bassi: la riga scelta si vede sempre
};
window.conMenuKey = function (k) { const p = page(), l = lis(), j = p.indexOf(l[CON.sel]), d = k === 'up' || k === 'left' ? -1 : 1; conSel(l.indexOf(p[(j + d + p.length) % p.length])); };
window.conMenuBack = function () { const l = lis(); if(main(l[CON.sel])) conShow('boot'); else conSel(l.findIndex(x => x.dataset.go === 'more')); };
// sotto i tasti c'è scritto che cosa fanno adesso
function labels() {
    const ov = document.getElementById('ov'), s = lis()[CON.sel]; let a = 'ENTRA', b = 'INDIETRO';
    if(ov) { a = 'SCEGLI'; b = 'CHIUDI'; } else if(CON.scr === 'boot') { a = 'INIZIA'; b = ''; } else if(CON.scr === 'menu') { if(isG(s)) a = 'GIOCA'; } else a = { scores: OSPITE ? '' : 'SQUADRA', info: 'ADMIN' }[CON.scr] || '';
    if(kA.dataset.l !== a) kA.dataset.l = a; if(kB.dataset.l !== b) kB.dataset.l = b;
}
new MutationObserver(labels).observe(document.getElementById('ovRoot'), { childList: true });
const _show = conShow; window.conShow = conShow = function () { const r = _show.apply(this, arguments); labels(); paint(); return r; };
const T0 = Date.now(); function paint() {
    const home = !document.getElementById('home').classList.contains('hide'); if(!home || document.hidden) return;
    let cv = null, sc = 'boot'; if(CON.scr === 'boot') cv = bootCv; else if(CON.scr === 'menu') { const s = lis()[CON.sel]; if(main(s) && art.parentNode.clientHeight > 20) { cv = art; if(isG(s)) sc = s.dataset.go; } } if(!cv) return;
    X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; try { SCENE[sc]((Date.now() - T0) / 1000); } catch(e) { return; } toni(cv, sc === 'boot' ? 1.35 : 1.2);
}
setInterval(paint, 160); conSel(0);
})();
