// ═══ MENU A CARTUCCE (24/12, Mat: "sistema tutto il menu del portale arcade del Game Boy") ═══
// Le voci restano quelle di ul#menu: i giochi (data-go="g…") sono cartucce grandi che si sfogliano con ◀▶, le altre voci sono caselle sotto (▼).
// La figura di ogni gioco è disegnata qui, a 160×100 punti e 4 toni di verde come sullo schermo vero (facce prese da Firebase, mai nel repo).
(function () {
'use strict';
const AW = 160, AH = 100, TONI = [[20, 34, 15], [62, 88, 48], [142, 165, 95], [227, 234, 196]], BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const lis = () => [...document.querySelectorAll('#menu li')], isG = li => /^g\d/.test(li.dataset.go), games = () => lis().filter(isG), IM = {};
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
    g7(t) {   // l'ambulanza di traverso nel fango, tra gli schizzi, con le Tre Torri dietro
        const g = X.createLinearGradient(0, 0, 0, 50); g.addColorStop(0, '#9aa892'); g.addColorStop(1, '#f6f6ea'); X.fillStyle = g; X.fillRect(0, 0, AW, 52); X.fillStyle = '#75836c'; X.beginPath(); X.moveTo(0, 50); [[24, 40], [52, 34], [84, 22], [96, 14], [104, 20], [114, 11], [122, 21], [132, 17], [146, 32], [160, 40], [160, 54], [0, 54]].forEach(p => X.lineTo(...p)); X.fill(); R('#333', 95, 7, 4, 8); R('#333', 112, 4, 4, 8); R('#333', 130, 10, 3, 8); R('#a9b68c', 0, 48, AW, 52); X.fillStyle = '#5c5140'; X.beginPath(); X.moveTo(0, 62); X.lineTo(160, 54); X.lineTo(160, 100); X.lineTo(0, 100); X.fill(); for(let i = 0; i < 9; i++) R('#3b3428', 170 - ((i * 23 + t * 120) % 190), 70 + (i * 7) % 26, 16, 2);
        const b = im('amb/left.webp?v=2'), y = Math.sin(t * 11) * .8; X.imageSmoothingEnabled = true; X.save(); X.translate(76, 66 + y); X.rotate(-.05 + Math.sin(t * 2.3) * .025); if(b) X.drawImage(b, -48, -28, 96, 44); else R('#fbfbf4', -44, -26, 88, 34); X.restore();
        for(let i = 0; i < 34; i++) { const u = (t * 1.5 + i * .137) % 1, k = (i * 37 % 11) / 11, s = i % 2 ? 46 : 108; X.fillStyle = i % 3 ? '#2d261b' : '#efeee0'; X.beginPath(); X.arc(s + 8 + u * (30 + k * 34), 82 - Math.sin(u * 3) * (10 + k * 26), 2.8 * (1 - u) + .7, 0, 7); X.fill(); }
        R(Math.floor(t * 3) % 2 ? '#fff' : '#445', 56, 34 + y, 7, 3);
    },
    boot(t) { const b = im('mps/piazzale.webp'); if(b) X.drawImage(b, 60 + Math.sin(t * .15) * 60, 30, 1104, 690, 0, 0, AW, AH); else R('#8a9', 0, 0, AW, AH); R('rgba(255,255,255,.1)', 0, 0, AW, AH); }
};
const DES = { g1: 'Acchiappa le facce che sbucano dal calendario. Attento ai bordi rossi!', g2: 'Tocca i gruppi di turni uguali e falli esplodere in catena.', g3: 'Combattimento vero tra colleghi: guardia, fiato, colpi alti e bassi.', g6: 'Al volante dell’ambulanza: arcade o sulle strade vere di San Marino.', g7: 'Rally tra fango, guadi e tornanti: 4 tappe a San Marino, anche online.' };
const TIT = { g1: 'ACCHIAPPA IL COLLEGA', g2: 'TURNI IN FRANTUMI', g3: 'MORTAL PS', g6: 'CODICE ROSSO', g7: 'PSRally' };
// ── struttura delle cartucce ──
const ul = document.getElementById('menu'); let cur = 0;
games().forEach(li => { const g = li.dataset.go, best = li.querySelector('small[id^="best"]'), pt = li.querySelector('small.pt'); li.textContent = '';
    li.insertAdjacentHTML('afterbegin', `<div class="ca-t">${TIT[g]}</div><div class="ca-a"><canvas width="${AW}" height="${AH}"></canvas><i class="ca-l">◀</i><i class="ca-r">▶</i></div><p class="ca-d">${DES[g]}</p><div class="ca-f"></div>`); li.querySelector('.ca-f').append(best, pt); });
const dots = document.createElement('div'); dots.className = 'ca-dots'; dots.innerHTML = games().map(() => '<i></i>').join(''); ul.insertBefore(dots, lis().find(li => !isG(li)));
const bootCv = document.createElement('canvas'); bootCv.width = AW; bootCv.height = AH; bootCv.className = 'boot-cv'; document.getElementById('scrBoot').prepend(bootCv);
window.conSel = conSel = function (i) {
    const l = lis(), gs = games(); CON.sel = (i + l.length) % l.length; const s = l[CON.sel]; if(isG(s)) cur = gs.indexOf(s);
    l.forEach(x => { x.classList.toggle('sel', x === s); if(isG(x)) x.classList.toggle('cur', gs[cur] === x); }); [...dots.children].forEach((d, j) => d.classList.toggle('on', j === cur)); paint();
};
// ◀▶ sfoglia i giochi o le caselle, ▼ scende alle caselle, ▲ torna ai giochi
window.conMenuKey = function (k) {
    const l = lis(), gs = games(), ex = l.filter(x => !isG(x)), s = l[CON.sel], at = x => conSel(l.indexOf(x));
    if(isG(s)) { if(k === 'left') at(gs[(cur + gs.length - 1) % gs.length]); else if(k === 'right') at(gs[(cur + 1) % gs.length]); else if(k === 'down') at(ex[0]); else at(ex[ex.length - 1]); return; }
    const j = ex.indexOf(s), C = 3; if(k === 'left') at(ex[(j + ex.length - 1) % ex.length]); else if(k === 'right') at(ex[(j + 1) % ex.length]);
    else if(k === 'up') j < C ? at(gs[cur]) : at(ex[j - C]); else j + C < ex.length ? at(ex[j + C]) : j < C && ex.length > C ? at(ex[ex.length - 1]) : at(gs[cur]);
};
const T0 = Date.now(); function paint() {
    const t = (Date.now() - T0) / 1000, home = !document.getElementById('home').classList.contains('hide'); if(!home || document.hidden) return;
    const cv = CON.scr === 'boot' ? bootCv : CON.scr === 'menu' ? games()[cur].querySelector('canvas') : null; if(!cv) return;
    X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; try { SCENE[CON.scr === 'boot' ? 'boot' : games()[cur].dataset.go](t); } catch(e) { return; } toni(cv, cv === bootCv ? 1.35 : 1.2);
}
setInterval(paint, 160); conSel(0);
})();
