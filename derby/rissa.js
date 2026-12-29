// ═══ MORTAL PS — terzo gioco del Derby del 118 (14/12/2026, richiesta di Mat) ═══════════════
// Picchiaduro originale di simulazione: i colleghi si sfidano negli ambienti di lavoro (peso, fiato, colpi alti, medi e bassi).
// Si gioca da telefono: frecce a sinistra, PUGNO / CALCIO / PARA / SPECIALE a destra.
// Contro il computer (2 round su 3) o ONLINE nella "sala" (derby118/sala): chi è libero si vede e si sfida.
// Online: prima si prova il collegamento diretto tra i due telefoni (WebRTC, Firebase serve solo a
// presentarli: 2 scritture); se non va, si passa per Firebase con pochi messaggi (al massimo ~3 al secondo).
// Gli ascolti di Firebase si spengono appena si esce dalla sala o finisce l'incontro.
// Usa le funzioni della pagina del Derby (FACES, faceSrc, beep, noise, saveGame, …).
'use strict';
(function () {
// SC: lottatori più grandi quando il garage è più alto
const W = 640; let H = 480, FLOOR = 446, SC = 1, VW = 640, VX = 0;   // W = larghezza dell'arena (uguale per tutti, anche online); VW = larghezza visibile (più larga con il telefono in orizzontale)
const LO = -50, HI = W + 30;   // pareti: fin dove si può arretrare (uguali per tutti, anche online)
const GS = .86;   // ritmo del combattimento (più basso = più calmo)
const GRAV = 1750, WALK = 205, JUMP = 700, ROUND_S = 60, WIN_ROUNDS = 2;
const FT = '"Barlow Condensed","Roboto Condensed","Arial Narrow",system-ui,sans-serif';
// ═══ MOTORE DI SIMULAZIONE (24/12, Mat: "più simulativo possibile e meno arcade") ═══
// st/ac/rc = millisecondi di preparazione / colpo attivo / recupero; hs = quanto resta stordito chi lo prende, bs = quanto resta bloccato chi lo para.
// lv: h alto (chi è abbassato lo schiva), m medio (prende chi è abbassato), l basso (si para solo da abbassati), t presa (la guardia non serve).
// zn: 0 testa, 1 corpo, 2 gambe. fa = fiato che costa. kd = manda a terra. cn = quando il colpo successivo della combinazione può partire.
const MV = {
    p1: { nm: 'JAB', st: 85, ac: 60, rc: 140, dmg: 4, rng: 112, kb: 60, hs: 260, bs: 170, lv: 'h', zn: 0, fa: 4, ht: 200, nx: 'p2', vx: 70 },
    p2: { nm: 'DIRETTO', st: 100, ac: 60, rc: 190, dmg: 6, rng: 116, kb: 90, hs: 300, bs: 180, lv: 'h', zn: 0, fa: 5, ht: 198, nx: 'p4', vx: 90 },
    p4: { nm: 'GANCIO AL CORPO', st: 140, ac: 70, rc: 300, dmg: 9, rng: 112, kb: 170, hs: 380, bs: 200, lv: 'm', zn: 1, fa: 8, ht: 135, vx: 90, big: 1 },
    p3: { nm: 'MONTANTE', st: 170, ac: 90, rc: 430, dmg: 13, rng: 108, kb: 120, hs: 600, bs: 210, lv: 'm', zn: 0, fa: 12, ht: 195, up: -430, kd: 1, vx: 90, big: 1 },
    k: { nm: 'CALCIO FRONTALE', st: 170, ac: 80, rc: 270, dmg: 8, rng: 146, kb: 150, hs: 340, bs: 210, lv: 'm', zn: 1, fa: 8, ht: 125, vx: 50 },
    k2: { nm: 'CALCIO ALTO', st: 150, ac: 80, rc: 330, dmg: 11, rng: 148, kb: 230, hs: 420, bs: 230, lv: 'h', zn: 0, fa: 10, ht: 205, vx: 90, big: 1 },
    kc: { nm: 'UNO-DUE E CALCIO', st: 160, ac: 90, rc: 380, dmg: 12, rng: 152, kb: 260, hs: 500, bs: 230, lv: 'h', zn: 0, fa: 11, ht: 205, kd: 1, vx: 120, big: 1 },
    fk: { nm: 'CALCIO DI SPINTA', st: 210, ac: 90, rc: 340, dmg: 9, rng: 162, kb: 440, hs: 400, bs: 260, lv: 'm', zn: 1, fa: 10, ht: 130, vx: 170, big: 1 },
    sl: { nm: 'SPAZZATA', st: 190, ac: 100, rc: 430, dmg: 7, rng: 154, kb: 60, hs: 450, bs: 150, lv: 'l', zn: 2, fa: 9, ht: 24, kd: 1, vx: 110 },
    jk: { nm: 'CALCIO IN SALTO', st: 90, ac: 260, rc: 150, dmg: 9, rng: 128, kb: 170, hs: 360, bs: 200, lv: 'm', zn: 0, fa: 9, ht: 190, air: 1 },
    th: { nm: 'PRESA', st: 140, ac: 70, rc: 420, dmg: 14, rng: 102, kb: 240, hs: 0, bs: 0, lv: 't', zn: 1, fa: 10, ht: 150, kd: 1, vx: 130, big: 1 },
    cl: { nm: 'ARTIGLIATA', st: 150, ac: 120, rc: 330, dmg: 14, rng: 182, kb: 240, hs: 500, bs: 260, lv: 'm', zn: 1, fa: 12, ht: 150, vx: 420, big: 1 },   // solo da evoluto
    sp: { nm: 'COLPO DA K.O.', st: 330, ac: 90, rc: 480, dmg: 24, rng: 140, kb: 420, hs: 800, bs: 320, lv: 'm', zn: 0, fa: 0, ht: 195, kd: 1, vx: 260, big: 1, melee: 1 }
};
const up = (a, o) => Object.assign({}, a, o);
// forma EVOLUTA: colpi un po' più rapidi e più forti
const MVE = {
    p1: up(MV.p1, { st: 70, rc: 120, dmg: 6, rng: 120 }), p2: up(MV.p2, { st: 85, rc: 165, dmg: 8, rng: 124 }), p4: up(MV.p4, { dmg: 11, rng: 120 }),
    p3: up(MV.p3, { st: 145, dmg: 16, rng: 122 }), k: up(MV.k, { st: 145, rc: 250, dmg: 11, rng: 160 }), k2: up(MV.k2, { dmg: 14 }), kc: up(MV.kc, { dmg: 15 }),
    fk: up(MV.fk, { dmg: 11, rng: 172 }), jk: up(MV.jk, { dmg: 11, rng: 138 }), sp: up(MV.sp, { dmg: 29 })
};
// MOSSE SPECIALI dei colleghi (a GRINTA piena). Giorgia Castellani: lancio del bilanciere
const isGio = f => !!(f && f.ch && (f.ch.id === 'f23' || /^castellani/i.test(String(f.ch.n || ''))));
const PRJ = up(MV.sp, { st: 340, ac: 0, rc: 420, melee: 0, vx: 0 });
const MVW = up(PRJ, { nm: 'BILANCIERE', dmg: 27 }), MVWE = up(MVW, { dmg: 32 });
// Bianchi (SteBBia): palle di ghiaccio, chi è colpito resta gelato
const isBia = f => !!(f && f.ch && (f.ch.id === 'f14' || /^bianchi/i.test(String(f.ch.n || ''))));
const MVI = up(PRJ, { nm: 'GELO', dmg: 8, kb: 60, hs: 300, kd: 0, frz: 1.5, zn: 1 }), MVIE = up(MVI, { dmg: 10 });
// Michelotti (Yan, il gommista "Birelli"): tre pneumatici che rimbalzano
const isMic = f => !!(f && f.ch && (f.ch.id === 'f32' || /^michelotti/i.test(String(f.ch.n || ''))));
const MVT = up(PRJ, { nm: 'PNEUMATICI', dmg: 9, kb: 170, hs: 380, kd: 0, zn: 1 }), MVTE = up(MVT, { dmg: 11 });
// Gattino: artigliate profonde, poi il sangue cola dai bordi dello schermo
const isGat = f => !!(f && f.ch && (f.ch.id === 'f26' || /^gatti\b/i.test(String(f.ch.n || ''))));
const MVG = up(MV.sp, { nm: 'ARTIGLIATE PROFONDE', st: 260, ac: 180, rc: 440, dmg: 27, rng: 204, zn: 1, vx: 460, blood: 1 });
// Savva: pugno del temporale (mossa nostra, nome scelto per il Derby)
const isSav = f => !!(f && f.ch && (f.ch.id === 'f4' || /^sharow/i.test(String(f.ch.n || ''))));
const MVS = up(MV.sp, { nm: 'PUGNO DEL TEMPORALE', st: 240, ac: 150, rc: 450, dmg: 26, rng: 179, kb: 160, up: -560, vx: 420, zap: 1 }), MVSE = up(MVS, { dmg: 31 });
const mvf = (f, a) => { if(a === 'sp') { if(isSav(f)) return f.evo ? MVSE : MVS; if(isGio(f)) return f.evo ? MVWE : MVW; if(isBia(f)) return f.evo ? MVIE : MVI; if(isMic(f)) return f.evo ? MVTE : MVT; if(isGat(f)) return MVG; } return f && f.evo && MVE[a] || MV[a]; };
const EVO_IDS = ['f26', 'f14', 'f23', 'f32', 'f4'], EVO_T = 4;   // chi può evolversi, durata della trasformazione (s)
const canEvo = f => !!(f && EVO_IDS.includes(f.ch.id) && BODY[f.ch.id] && BODY[f.ch.id + 'e'] && !f.evo && !f.ko && f.hp <= 50 && f.hp > 0 && R && R.ph === 'fight' && !R.cut);
const ATK = a => !!MV[a];
const ROSTER = () => {
    const ids = Object.keys((typeof FACES !== 'undefined' && FACES.f) || {});
    if(ids.length) return ids.map(id => ({ id, nick: (FACES.f[id].k || nice(String(FACES.f[id].n).split(' ')[0])).toUpperCase(), img: FACES.f[id].img, n: FACES.f[id].n }));
    const S = monthData(); return S.cols.slice(0, 12).map(n => ({ id: 'n:' + n, nick: nice(String(n).split(' ')[0]).toUpperCase(), img: faceSrc(n), n }));
};
const charOf = id => { const r = ROSTER(); return r.find(c => c.id === id) || r[0]; };
const IMG = {};
function img(src) { if(!IMG[src]) { const i = new Image(); i.src = src; IMG[src] = i; } return IMG[src]; }

// ── CORPI DISEGNATI (richiesta di Mat 14/12: "crea un corpo ad ognuno") ──────────────────────
// Le immagini NON stanno nel repo (è pubblico): derby118/corpi3 = { v, list: { f15: v, … } } e
// derby118/corpob_<id> = { img: sheet webp con i PEZZI (busto, braccia e gambe in due pezzi: gomito/ginocchio), m: json con pezzi e giunti, v }.
// Copia nel telefono (localStorage) finché v non cambia. Chi non ha ancora un corpo usa quello disegnato dal gioco.
const BODY = {};
let corpiList = null, corpiAt = 0;
// ── CORPO IN DIVISA (24/12) per chi non ha ancora un disegno suo: figura 3D resa a pezzi (mps/corpo-<colore>.webp, nessuna persona vera) + la sua foto come testa ──
const GEN_COL = ['arancio', 'blu', 'rosso'], GEN = {}, GSHEET = {};
const GEN_M = {"W":360,"H":520,"limbs":{"armF":{"sh":[122,142],"jt":[94,216],"end":[58,150]},"armB":{"sh":[214,144],"jt":[228,226],"end":[160,178]},"legF":{"sh":[158,296],"jt":[110,388],"end":[116,486]},"legB":{"sh":[206,296],"jt":[246,388],"end":[286,484]}},"parts":{"base":{"sy":0,"w":131,"h":223,"ox":108,"oy":101},"armF_u":{"sy":225,"w":68,"h":112,"ox":76,"oy":121},"armF_l":{"sy":339,"w":79,"h":109,"ox":33,"oy":124},"armB_u":{"sy":450,"w":54,"h":119,"ox":192,"oy":123},"armB_l":{"sy":571,"w":112,"h":92,"ox":134,"oy":152},"legF_u":{"sy":665,"w":107,"h":150,"ox":84,"oy":263},"legF_l":{"sy":817,"w":77,"h":148,"ox":65,"oy":365},"legB_u":{"sy":967,"w":99,"h":149,"ox":173,"oy":264},"legB_l":{"sy":1118,"w":90,"h":149,"ox":220,"oy":363}}};
const GEN_BY = 1270, GEN_MF = Object.assign({}, GEN_M, { parts: Object.assign({}, GEN_M.parts, { base: { sy: GEN_BY, w: 140, h: 318, ox: 99, oy: 6 } }) });
const genCol = ch => hashStr(ch.id) % GEN_COL.length;
function genBody(ch, ci) {   // null finché le immagini non sono arrivate
    const k = ch.id + '|' + ci; if(GEN[k]) return GEN[k];
    const sh = GSHEET[ci] = GSHEET[ci] || (() => { const i = new Image(); i.src = 'mps/corpo-' + GEN_COL[ci] + '.webp'; return i; })(), fc = img(ch.img);
    if(!sh.complete || !sh.naturalWidth) return null;
    const c = document.createElement('canvas'); c.width = 140; c.height = GEN_BY + 318; const x = c.getContext('2d'); x.drawImage(sh, 0, 0);
    const b = GEN_M.parts.base; x.drawImage(sh, 0, b.sy, b.w, b.h, b.ox - 99, GEN_BY + b.oy - 6, b.w, b.h);
    if(!fc.complete || !fc.naturalWidth) return { m: GEN_MF, sheet: c, tmp: 1 };
    x.save(); x.translate(148 - 99, GEN_BY + 62 - 6);
    x.fillStyle = 'rgba(0,0,0,.28)'; x.beginPath(); x.ellipse(8, 47, 20, 7, .1, 0, 7); x.fill();   // ombra del mento sul collo
    if(/svg/.test(fc.src)) { x.beginPath(); x.ellipse(0, 0, 36, 43, 0, 0, 7); x.clip(); }
    x.drawImage(fc, -47, -49, 98, 98); x.restore();
    return GEN[k] = { m: GEN_MF, sheet: c, src: null };
}
function bodySrc(ch) { if(BODY[ch.id]) return BODY[ch.id].src; const g = genBody(ch, genCol(ch)); if(!g || g.tmp) return ''; return g.src = g.src || bodyFlat(g.m, g.sheet); }   // figura intera per la schermata di scelta
const LIMBS = ['legB', 'legF', 'armB', 'armF'];   // ordine di disegno: gambe, busto, braccia
function bodyDraw(ctx, m, sheet, pose) {   // disegna il personaggio con tutti i pezzi, in coordinate dell'immagine; pose = {limb:{r1,r2}}
    const part = n => { const q = m.parts[n]; if(q) ctx.drawImage(sheet, 0, q.sy, q.w, q.h, q.ox, q.oy, q.w, q.h); };
    const limb = L => {
        const lb = m.limbs[L]; if(!lb) return; const p = pose && pose[L] || { r1: 0, r2: 0 };
        ctx.save(); ctx.translate(lb.sh[0], lb.sh[1]); ctx.rotate(p.r1); ctx.translate(-lb.sh[0], -lb.sh[1]);   // il pezzo alto gira attorno alla spalla / all'anca
        ctx.save(); ctx.translate(lb.jt[0], lb.jt[1]); ctx.rotate(p.r2); ctx.translate(-lb.jt[0], -lb.jt[1]); part(L + '_l'); ctx.restore();   // quello basso, in più, attorno al gomito / ginocchio
        part(L + '_u'); ctx.restore();
    };
    if(m.cloth && m.limbs.legF && m.limbs.legB) { const p = m.limbs.legF.sh, q = m.limbs.legB.sh; ctx.fillStyle = m.cloth; ctx.beginPath(); ctx.ellipse((p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + m.H * .025, Math.abs(p[0] - q[0]) / 2 + m.H * .035, m.H * .062, 0, 0, TAU); ctx.fill(); }   // stoffa sotto la cintura: chiude lo spazio tra le gambe quando si apre
    limb('legB'); limb('legF'); part('base'); limb('armB'); limb('armF');
}
function bodyFlat(m, sheet) {   // il disegno intero a riposo (anteprima nella scelta del lottatore)
    const c = document.createElement('canvas'); c.width = m.W; c.height = m.H; bodyDraw(c.getContext('2d'), m, sheet, null);
    return c.toDataURL('image/webp', .85);
}
// la musica dei combattimenti sta su Firebase (derby118/musica = {v, n}, pezzi musica_0…): si scarica una volta sola e resta nella cache del telefono
const FMP = { p: null, un: 0 };
const jg = n => { if(FM.ready) { if(!(R && R.ph === 'ko')) musicStop(); return; } jingle(n); };   // col brano di Mortal niente jingle sintetici
const SILENT = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
function loadFightMusic() {   // chiamata da un tocco: crea e sblocca subito l'audio, poi scarica il brano
    if(!FM.el) { try { const el = new Audio(SILENT); el.muted = true; const p = el.play(); if(p && p.then) p.then(() => { if(!FM.ready) el.pause(); }).catch(() => {}); FM.el = el; } catch(e) {} }
    if(FM.ready) return Promise.resolve();
    return FMP.p = FMP.p || (async () => {
        try {
            let v = LS.get('derby118_fm_v', 0), n = 0;
            try { await fb(); const m = await REF.parent.doc('musica').get(); if(m.exists) { v = m.data().v; n = m.data().n; } } catch(e) {}
            if(!v) return;
            const key = 'musica-' + v; let blob = null, cache = null;
            try { cache = await caches.open('derby118-fm'); const r = await cache.match(key); if(r) blob = await r.blob(); } catch(e) {}
            if(!blob && n) {
                const docs = await Promise.all(Array.from({ length: n }, (_, i) => REF.parent.doc('musica_' + i).get()));
                if(docs.some(d => !d.exists)) return;
                blob = await (await fetch('data:audio/mpeg;base64,' + docs.map(d => d.data().d).join(''))).blob();
                try { if(cache) { (await cache.keys()).forEach(k => cache.delete(k)); await cache.put(key, new Response(blob, { headers: { 'Content-Type': 'audio/mpeg' } })); LS.set('derby118_fm_v', v); } } catch(e) {}
            }
            if(!blob) return;
            const el = FM.el || new Audio(); el.pause(); el.muted = false; el.loop = true; el.preload = 'auto'; el.src = URL.createObjectURL(blob); try { el.load(); } catch(e) {} FM.el = el; FM.ready = true;
        } catch(e) {}
    })().then(() => { if(!FM.ready) FMP.p = null; });
}
const fmUnlock = () => loadFightMusic();
async function loadBodies() {
    if(OSPITE) return BODY;   // ospiti: niente disegni dei colleghi
    try {
        if(!corpiList) { const c = LS.get('derby118_corpi3', null); if(c && c.list) { corpiList = c.list; corpiAt = c.at || 0; } }
        if(!corpiList || Date.now() - corpiAt > 600000) {
            await fb(); const s = await REF.parent.doc('corpi3').get();
            corpiList = (s.exists && s.data().list) || {}; corpiAt = Date.now(); LS.set('derby118_corpi3', { at: corpiAt, list: corpiList });
        }
    } catch(e) { corpiList = corpiList || {}; }
    const L = corpiList || {};
    await Promise.all(Object.keys(L).filter(id => !(BODY[id] && BODY[id].v === L[id])).map(async id => {
        let d = LS.get('derby118_corpob_' + id, null);
        if(!(d && d.v === L[id])) { d = null; try { await fb(); const s = await REF.parent.doc('corpob_' + id).get(); if(s.exists) { const q = s.data(); d = { v: L[id], img: q.img, m: q.m }; LS.set('derby118_corpob_' + id, d); } } catch(e) {} }
        if(!d) return;
        let m; try { m = JSON.parse(d.m); } catch(e) { return; }
        const im = new Image(); await new Promise(r => { im.onload = im.onerror = r; im.src = d.img; setTimeout(r, 5000); });
        if(im.naturalWidth) BODY[id] = { v: L[id], m: id === 'f4' ? Object.assign(m, { cloth: '#bdb7b0' }) : m, sheet: im, src: bodyFlat(m, im) };
    }));
    return BODY;
}

let R = null;   // l'incontro in corso
const $r = id => document.getElementById(id);

// ═══════════════════════════════════════════════════════════════════════════
// SCHERMATE: scelta del lottatore, modo, avversario
// ═══════════════════════════════════════════════════════════════════════════
function ui() {
    let el = $r('rissa'); if(el) return el;
    el = document.createElement('div'); el.id = 'rissa'; el.className = 'hide';
    el.innerHTML = `<div class="rx-sel" id="rxSel"></div>
        <div class="rx-play hide" id="rxPlay">
          <div class="rx-cv"><canvas id="rxCv" width="640" height="480"></canvas><button class="rx-x" id="rxX">✕</button><button class="rx-evo" id="rxEvo" style="display:none">EVOLVI</button><button class="rx-gym" id="rxGym" style="display:none"></button><button class="rx-x rx-rot" id="rxRot" title="Ruota">⟳</button><button class="rx-x rx-snd" id="rxSnd" title="Musica">♪</button></div>
          <div class="rx-pad">
            <div class="rx-dir" id="rxDir"><i data-k="up">▲</i><i data-k="l">◀</i><i data-k="r">▶</i><i data-k="dn">▼</i></div>
            <div class="rx-btn" id="rxBtn"><button data-at="s" class="b-s" id="rxSup"><em>⚡</em>SPECIALE</button><button data-at="p" class="b-p"><em>👊</em>PUGNO</button><button data-in="blk" class="b-b"><em>🛡</em>PARA</button><button data-at="k" class="b-k"><em>🦶</em>CALCIO</button></div>
          </div>
        </div>`;
    document.body.appendChild(el);
    $r('rxX').onclick = () => quit();
    $r('rxSnd').onclick = () => toggleSnd(); $r('rxSnd').textContent = SND ? '♪' : '✕♪';
    { const eb = $r('rxEvo'); const go = e => { e.preventDefault(); if(R) evolve(R.me); }; eb.addEventListener('pointerdown', go); }
    $r('rxGym').addEventListener('pointerdown', e => { e.preventDefault(); if(R && R.gym) { R.gym = R.gym % 3 + 1; R.foe.ai = null; $r('rxGym').textContent = 'MANICHINO: ' + GYM[R.gym - 1]; } });
    $r('rxRot').onclick = async () => {
      const el = document.documentElement, so = screen.orientation;
      const isL = innerWidth > innerHeight;
      try { if (!document.fullscreenElement && el.requestFullscreen) await el.requestFullscreen(); } catch (e) {}
      try { if (so && so.lock) await so.lock(isL ? 'portrait' : 'landscape'); } catch (e) {}
    };
    // PARATA: tenuta finché si tocca
    // PULSANTI: un solo ascoltatore sul gruppo, vince il pulsante più vicino al dito (niente tocchi a vuoto tra un tasto e l'altro)
    const grp = $r('rxBtn'), blkP = {};
    const near = e => { let best = null, bd = 1e9; grp.querySelectorAll('button').forEach(b => { const r = b.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2), d = dx * dx + dy * dy; if(d < bd) { bd = d; best = b; } }); return best; };
    const flash = b => { b.classList.remove('hitb'); void b.offsetWidth; b.classList.add('hitb'); };
    grp.addEventListener('pointerdown', e => { e.preventDefault(); if(!R) return; const b = near(e); if(!b) return;
        if(b.dataset.in) { blkP[e.pointerId] = b; R.me.in.blk = true; b.classList.add('on'); vib(6); try { grp.setPointerCapture(e.pointerId); } catch(_) {} }
        else { press(R.me, b.dataset.at); vib(8); flash(b); } });
    const blkOff = e => { const b = blkP[e.pointerId]; if(!b) return; delete blkP[e.pointerId]; if(!Object.keys(blkP).length) { b.classList.remove('on'); if(R) { R.me.in.blk = false; R.me.in.blkOff = performance.now(); } } };
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => grp.addEventListener(t, blkOff));
    // CROCE: un solo dito che scorre decide la direzione (sinistra/destra, su = salto, giù = abbassati, anche in diagonale)
    const dir = $r('rxDir'), act = {};
    const zone = (e) => { const r = dir.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width * 2 - 1, ny = (e.clientY - r.top) / r.height * 2 - 1;
        return { l: nx < -.28, r: nx > .28, up: ny < -.4, dn: ny > .4 && Math.abs(nx) < .8 }; };
    const apply = (z) => { if(!R) return; const I = R.me.in, wasUp = I.up; if(z.l && !I.l) tapDir(-1); if(z.r && !I.r) tapDir(1); I.l = z.l; I.r = z.r; I.up = z.up; I.dn = !!z.dn; if(z.up && !wasUp) { press(R.me, 'j'); vib(6); }
        dir.querySelectorAll('i').forEach(n => n.classList.toggle('on', !!z[n.dataset.k])); };
    const dirOn = e => { e.preventDefault(); try { dir.setPointerCapture(e.pointerId); } catch(_) {} act[e.pointerId] = 1; apply(zone(e)); };
    const dirMove = e => { if(!act[e.pointerId]) return; e.preventDefault(); apply(zone(e)); };
    const dirOff = e => { if(!act[e.pointerId]) return; delete act[e.pointerId]; apply({}); };
    dir.addEventListener('pointerdown', dirOn); dir.addEventListener('pointermove', dirMove); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => dir.addEventListener(t, dirOff));
    addEventListener('keydown', e => { if(!R || !R.me) return; const k = e.key.toLowerCase();
        if(!e.repeat && (k === 'arrowleft' || k === 'arrowright')) tapDir(k === 'arrowleft' ? -1 : 1);
        if(k === 'arrowleft') R.me.in.l = true; else if(k === 'arrowright') R.me.in.r = true; else if(k === 'arrowup' && !e.repeat) { R.me.in.up = true; press(R.me, 'j'); }
        else if(k === 'arrowdown') R.me.in.dn = true; else if(k === 'c') R.me.in.blk = true; else if(!e.repeat && k === 'e') evolve(R.me); else if(!e.repeat && (k === 'z' || k === 'x' || k === 'v')) press(R.me, { z: 'p', x: 'k', v: 's' }[k]); });
    const TAPD = { d: 0, t: 0 }; function tapDir(d) { const n = performance.now(); if(TAPD.d === d && n - TAPD.t < 280) { TAPD.t = 0; if(R) dash(R.me, d); } else { TAPD.d = d; TAPD.t = n; } }
    addEventListener('keyup', e => { if(!R || !R.me) return; const k = e.key.toLowerCase();
        if(k === 'arrowleft') R.me.in.l = false; else if(k === 'arrowright') R.me.in.r = false; else if(k === 'arrowup') R.me.in.up = false; else if(k === 'arrowdown') R.me.in.dn = false; else if(k === 'c') { R.me.in.blk = false; R.me.in.blkOff = performance.now(); } });
    addEventListener('resize', fit);
    document.addEventListener('visibilitychange', () => { if(document.hidden && R && R.ph !== 'over') { if(R.net) netSend({ bye: 1 }, true); quit(true); } });
    return el;
}
const SEL = { me: '', foe: '', lvl: (() => { try { return +(localStorage.getItem('derby118_lvl') || 1); } catch(e) { return 1; } })() };
const MOSSE = [['PUGNO', 'jab, alto'], ['PUGNO PUGNO PUGNO', 'jab, diretto, gancio al corpo'], ['PUGNO PUGNO CALCIO', 'manda a terra'], ['CALCIO CALCIO', 'frontale e alto'], ['▶ CALCIO', 'spinta, allontana'], ['▼ CALCIO', 'spazzata bassa'], ['▼ PUGNO', 'montante, rischioso'], ['PARA + PUGNO', 'presa: batte la guardia'], ['▼', 'schiva i colpi alti e le prese'], ['▼ + PARA', 'guardia bassa'], ['PARA all’ultimo', 'parata perfetta: lo sbilancia'], ['◀◀ / ▶▶', 'passo rapido'], ['SPECIALE', 'quando la grinta è piena']];
function selHtml(title, sub, pick, extra) {
    const ro = ROSTER(), lock = SEL.step === 'me' && myLock(), c = pick && charOf(pick), src = c && bodySrc(c);
    if(c && !src) setTimeout(() => { if(!$r('rxSel').classList.contains('hide') && (SEL.step === 'me' || SEL.step === 'foe') && bodySrc(c)) showSel(SEL.step); }, 350);   // il corpo arriva un attimo dopo
    return `<div class="rx-h"><button class="rx-back" onclick="${SEL.step === 'foe' ? 'RISSA.back()' : 'RISSA.close()'}">◀ ${SEL.step === 'foe' ? 'INDIETRO' : 'MENU'}</button><b>MORTAL PS</b><span></span></div>
        <div class="rx-t">${title}<small>${sub}</small></div>
        ${c ? `<div class="rx-pv${lock ? ' rx-me' : ''}"><img src="${src || esc(c.img || '')}" class="${src ? '' : 'fc'}" alt=""${src && MIRROR_PV.includes(pick) ? ' style="transform:scaleX(-1)"' : ''}><div><b>${esc(c.nick)}</b>${story(pick)}</div></div>` : ''}
        ${lock ? '' : `<div class="rx-grid">${ro.filter(q => SEL.step !== 'foe' || q.id !== SEL.me).map(q => `<button class="rx-c${pick === q.id ? ' on' : ''}${BODY[q.id] ? ' body' : ''}" onclick="RISSA.pick('${esc(q.id)}')"><img src="${esc(q.img)}" alt=""><span>${esc(q.nick)}</span></button>`).join('')}</div>`}${extra || ''}`;
}
function showSel(step) {
    ui(); const S = $r('rxSel'), sc = SEL.step === step ? S.scrollTop : 0; SEL.step = step;
    $r('rissa').classList.remove('hide'); $r('rxPlay').classList.add('hide'); S.classList.remove('hide');
    if(step === 'me') {
        const lk = myLock(); if(lk) SEL.me = lk; else if(!SEL.me) { const k = ME && faceKeyOf(ME.n); SEL.me = k || ''; }
        const no = SEL.me ? '' : 'disabled';
        S.innerHTML = selHtml(lk ? 'IL TUO LOTTATORE' : 'SCEGLI IL LOTTATORE', lk ? 'sei tu: l’hai scelto entrando nell’app' : 'tocca una faccia', SEL.me,
            `<div class="rx-cmb"><b>LE MOSSE</b>${MOSSE.map(m => `<span>${m[0]}<i>${m[1]}</i></span>`).join('')}</div>
            <div class="rx-mode"><button class="rx-go on2" ${no} onclick="RISSA.mode('online')">SFIDA ONLINE<small>${OSPITE ? 'contro altri ospiti' : 'punti con il gettone oro'}</small></button><button class="rx-go" ${no} onclick="RISSA.mode('cpu')">CONTRO IL COMPUTER<small>allenamento, niente punti</small></button><button class="rx-go sec" onclick="RISSA.gym()" ${no}>PALESTRA<small>prova le mosse</small></button><button class="rx-go sec" onclick="RISSA.rank()">CLASSIFICA<small>i più forti</small></button></div>`);
    } else if(step === 'foe') {
        S.innerHTML = selHtml('SCEGLI L’AVVERSARIO', 'lo fa combattere il computer', SEL.foe,
            `<div class="rx-mode"><div class="rx-lv">${LVL.map((l, i) => `<button class="${i === SEL.lvl ? 'on' : ''}" onclick="RISSA.lvl(${i})">${l}</button>`).join('')}</div><button class="rx-go sec" onclick="RISSA.rand()">A CASO</button><button class="rx-go on2" ${SEL.foe ? '' : 'disabled'} onclick="RISSA.fightCpu()">COMBATTI</button></div>`);
    }
    S.scrollTop = sc;
}
// STORIE BUFFE (19/12, Mat): compaiono quando scegli il lottatore
const STORY = {
    f1: 'Dicono che Matteo abbia imparato a combattere aspettando il caffè della macchinetta rotta: ogni giorno un pugno, ogni giorno un caffè gratis.',
    f2: 'Federica ha vinto il torneo segreto di braccio di ferro della sala relax. L’avversario era il frigorifero: ha perso lui.',
    f3: 'Sara lancia sguardi più veloci di una sirena. Chi la fa arrabbiare finisce in codice rosso… di vergogna.',
    f4: 'Savva ha un lupo tatuato sul braccio e un temporale nel pugno. L’ultima volta che ha fatto il suo montante è saltata la corrente in tutta la centrale: da allora la stampante lo saluta per prima.',
    f5: 'Federico si allena sollevando zaini di emergenza come fossero cuscini. Il suo segreto? Le scale del quarto piano senza ascensore.',
    f6: 'Stefano P. ha un sesto senso per i guai: li sente arrivare tre turni prima. E li prende a calci.',
    f7: 'Ludovica compila un verbale in 4 secondi e mette KO in 3. Il quarto secondo lo usa per sistemarsi i capelli.',
    f8: 'Moskow viene dal freddo… del parcheggio alle 6 del mattino. Non sente più niente, nemmeno i pugni.',
    f9: 'Mary sorride sempre. Anche mentre ti stende. Soprattutto mentre ti stende.',
    f10: 'Stefania conosce a memoria ogni turno del mese. Sa già quando perderai, e lo ha segnato in rosso.',
    f11: 'Flavio guida così liscio che i pazienti si addormentano. Gli avversari pure, ma dopo il suo calcio.',
    f12: 'Pax predica la pace. Poi suona la campanella e si dimentica completamente di cosa stava parlando.',
    f13: 'Pilu ha i riflessi di chi ha preso al volo un defibrillatore caduto dallo scaffale. Due volte.',
    f14: 'SteBBia beve solo acqua ghiacciata. Un giorno ha esagerato e si è trasformato in un rettile glaciale. Non ha ancora smesso.',
    f15: 'Sgangher è entrato in garage per cambiare una lampadina. Ne è uscito campione dei pesi massimi.',
    f16: 'Pepe è piccante come il suo nome: chi lo tocca resta con la bocca in fiamme per tutto il turno.',
    f17: 'Stefano A. dice che le ali gliele hanno date in dotazione con la divisa. Nessuno ha il coraggio di controllare il magazzino.',
    f18: 'Filo infila i colpi come un ago nel filo: precisi, sottili e quando te ne accorgi è troppo tardi.',
    f19: 'Ele ha messo KO un distributore di merendine che le aveva rubato un euro. Il distributore ora le regala le patatine.',
    f20b: 'Barbs ha un gancio sinistro famoso in tutta la provincia: dicono che una volta abbia aperto una portiera bloccata solo guardandola.',
    f21: 'Laura ha imparato le arti marziali smistando chiamate: tre al secondo, senza perdere la calma. Ora fa lo stesso con i calci.',
    f22: 'Kasa indossa il gilet giallo per farsi vedere da lontano. Peccato che chi lo vede da vicino non veda più niente.',
    f23: 'Giorgia Cast. va in palestra prima del turno, dopo il turno e durante la pausa. Il bilanciere ormai la chiama “mamma”.',
    f24: 'Giorgia Ces. è la calma in persona. Fino al primo pugno. Poi è la tempesta in persona.',
    f25: 'Francesco ha un passato misterioso: si dice che abbia vinto una rissa con una barella che non voleva aprirsi.',
    f26: 'Gattino è arrivato in moto da un altro pianeta. Ha ancora il casco, e ogni tanto anche gli artigli.',
    f27: 'Nicola ha la pazienza di un santo e il gancio di un camionista. Usa la prima, finché non serve il secondo.',
    f28: 'Luci accende la stanza quando entra. E spegne gli avversari quando esce.',
    f29: 'André parla francese solo quando colpisce: “Voilà!”. Nessuno ha mai sentito la fine della frase.',
    f30: 'Matteo B. ha creato questo gioco solo per potersi picchiare con i colleghi senza compilare moduli. Ufficialmente è “formazione”.',
    f31: 'Miky scambia i turni più veloce della luce. Anche i pugni: te li scambia, ma tu non hai niente da dargli in cambio.',
    f32: 'Yan ha lasciato l’officina BIRELLI per il 118, ma le gomme non hanno lasciato lui: quando si arrabbia diventa un uomo-pneumatico e te le tira addosso.'
};
const MIRROR_PV = ['f32'];   // disegni con la scritta preparata al contrario (si legge giusta quando il lottatore guarda a destra)
function story(id) { const c = charOf(id) || {}, t = STORY[id] || `${(c.nick || 'Questo collega')} si allena di nascosto tra una chiamata e l’altra. Nessuno sa come, nessuno sa quando. Ma picchia.`; return `<p class="rx-st">${esc(t)}</p>`; }
function myLock() { try { return typeof LOGGED !== 'undefined' && LOGGED ? faceKeyOf(LOGGED.n) || '' : ''; } catch(e) { return ''; } }   // operatore entrato nell'app = lottatore fisso
function pick(id) { if(SEL.step === 'me' && myLock()) { if(id !== myLock()) toast('SEI ' + charOf(myLock()).nick.toUpperCase() + ': È IL TUO ACCESSO'); return; } gong(); if(SEL.step === 'me') SEL.me = id; else SEL.foe = id; showSel(SEL.step); }

// ═══════════════════════════════════════════════════════════════════════════
// LOTTATORI
// ═══════════════════════════════════════════════════════════════════════════
function mkFighter(ch, side) {
    return { ch, side, x: side ? W - 170 : 170, y: FLOOR, vx: 0, vy: 0, face: side ? -1 : 1, hp: 100, hpShow: 100, en: 0, fa: 100, faMax: 100, dz: [0, 0, 0], act: 'idle', at: 0, atkId: 0, hitDone: false, q: '',
        stun: 0, tm: 0, ko: false, lie: 0, combo: 0, comboD: 0, lastHit: 0, in: { l: false, r: false, up: false, blk: false, dn: false }, wins: 0, gc: genCol(ch), walkPh: 0, img: img(ch.img), proj: [], pid: 0 };
}
const onGround = f => f.y >= FLOOR - .5;
const BUSY = { dn: 1, up: 1, tir: 1, bs: 1, ds: 1, frz: 1, evo: 1, ko: 1 };
const free = f => !f.ko && !(f.stun > 0) && !(f.frz > 0) && !(f.evoT > 0) && !BUSY[f.act];
const mine = f => !R.net || f === R.me;   // online ognuno calcola solo il proprio lottatore
const dirOf = f => (f.in.r ? 1 : 0) - (f.in.l ? 1 : 0);
const low = f => f.act === 'cr' || f.act === 'bl' || (f.act === 'bs' && f.lowG);
const guardOn = f => f.act === 'block' || f.act === 'bl' || f.act === 'bs';
function say(f, t, col) { f.msg = { t, col: col || '#fff', at: performance.now() }; }   // scritta breve sotto la barra della vita (niente testi che volano)
function thud(k) { noise(.05 + .07 * k, .22 + .3 * k); beep(150 - 50 * k, .09 + .1 * k, 'sine', .16 + .14 * k, 45); }   // colpo sordo
function spend(f, n) { f.fa = Math.max(0, f.fa - n); f.faT = .35; }
function startAct(f, a) {
    const mv = mvf(f, a); f.act = f.la = a; f.at = 0; f.atkId++; f.hitDone = false; f.spDone = false; f.q = 0; f.qk = ''; f.bf = null;
    f.weak = f.fa < mv.fa * 1.5; if(mine(f)) spend(f, mv.fa);
    if(!mv.air) f.vx = (mv.vx || 0) * f.face;
    if(a === 'sp') { f.en = 0; say(f, mv.nm, '#ffd23f'); beep(90, .35, 'sine', .14, 180); vib(20); }
    else noise(.05, mv.big ? .1 : .06);   // fruscio del colpo
}
function press(f, k) {
    if(!R || R.ph !== 'fight' || f.ko || (R.net && f !== R.me)) return;
    if(ATK(f.act)) {   // combinazioni: jab, diretto, gancio al corpo · jab, diretto, calcio · calcio, calcio alto
        if(k === 'p' && (f.act === 'p1' || f.act === 'p2') && !f.qk) { f.q = Math.min(f.act === 'p1' ? 2 : 1, (f.q | 0) + 1); return; }
        if(k === 'k' && (f.act === 'p2' || (f.act === 'p1' && f.q > 0))) { f.qk = 'kc'; return; }
        if(k === 'k' && f.act === 'p1') { f.qk = 'k'; return; }
        if(k === 'k' && f.act === 'k') { f.qk = 'k2'; return; }
        f.bf = { k, t: performance.now() }; return;
    }
    if(!free(f)) { f.bf = { k, t: performance.now() }; return; }   // premuto un attimo prima: parte appena si è liberi
    const I = f.in, d = dirOf(f), grd = I.blk || performance.now() - (I.blkOff || -999) < 220;
    if(!onGround(f)) { if((k === 'p' || k === 'k') && f.act === 'jump') startAct(f, 'jk'); return; }
    if(k === 'j') { f.vy = -JUMP * Math.sqrt(SC) * spdOf(f); f.act = 'jump'; f.vx = d * WALK * .95; spend(f, 5); return; }
    if(k === 'p') return startAct(f, grd && !I.dn ? 'th' : I.dn ? 'p3' : f.evo && EVO_CLAW(f) && d === f.face ? 'cl' : 'p1');
    if(k === 'k') return startAct(f, I.dn ? 'sl' : d === f.face ? 'fk' : 'k');
    if(k === 's') { if(f.en >= 100) startAct(f, 'sp'); else if(f === R.me) say(f, 'GRINTA NON ANCORA PIENA', '#9fb0c3'); }
}
const EVO_CLAW = f => !isGio(f) && !isMic(f) && !isSav(f);
const spdOf = f => Math.max(.65, 1 - f.dz[2] * .008) * (f.fa < 20 ? .82 : 1);   // gambe colpite e poco fiato = più lenti
function dash(f, d) {   // passo rapido (doppio tocco): avanti o indietro
    if(!R || R.ph !== 'fight' || (R.net && f !== R.me) || !free(f) || !onGround(f) || f.fa < 8) return;
    f.act = 'ds'; f.tm = .17; f.dsD = d; f.vx = d * (d === f.face ? 430 : 400) * spdOf(f); spend(f, 7); dust(f.x, FLOOR, 1); noise(.04, .05);
}
function foeOf(f) { return f === R.f[0] ? R.f[1] : R.f[0]; }
function evolveFx(f) {   // la trasformazione
    f.evo = true; f.evoT = EVO_T; f.act = 'evo'; f.at = 0; f.vx = 0; f.stun = 0; f.tm = 0; f.hitDone = true;
    R.cut = { f, t: 0 }; R.big = null; shake(5, 3);
    beep(55, 3.6, 'sine', .14, 110); later(() => { noise(.6, .8); beep(60, 1, 'sine', .16, 30); }, 2400); vib([80, 60, 80, 60, 400]);
}
function evolve(f) {
    if(!R || (R.net && f !== R.me) || !canEvo(f)) return;
    f.hp = Math.min(100, f.hp + 15); f.en = Math.max(f.en, 60); f.fa = f.faMax; evolveFx(f);
    if(R.net) netSend(snap(), true);
}
function tire(f, t, msg) { f.act = 'tir'; f.tm = t; f.stun = 0; f.vx *= .3; f.q = 0; f.qk = ''; say(f, msg, '#ffb4a2'); }
function knock(f, vx, vy) { f.act = 'dn'; f.tm = .55; f.stun = 0; f.vx = vx; f.vy = Math.min(vy, -150); }
function stepFighter(f, dt) {
    const o = foeOf(f), ms = dt * 1000, my = mine(f);
    if(f.ko) { f.act = 'ko'; f.evoT = 0; }
    else if(f.evoT > 0) { f.evoT -= dt; f.act = 'evo'; f.vx = 0; if(f.evoT <= 0) f.act = 'idle'; }
    else if(f.frz > 0) { f.frz -= dt; f.act = 'frz'; f.vx = 0; f.stun = 0; if(f.frz <= 0) { f.frz = 0; f.act = 'idle'; iceBreak(f); } }
    else if(my && f.stun > 0) { f.stun -= dt; f.act = 'hit'; if(f.stun <= 0) f.act = 'idle'; }
    else if(my && BUSY[f.act]) {
        if(f.act !== 'dn' || onGround(f)) f.tm -= dt;
        if(f.act === 'tir') f.fa = Math.min(f.faMax, f.fa + 30 * dt);
        if(f.tm <= 0) { if(f.act === 'dn') { f.act = 'up'; f.tm = .42; } else { if(f.act === 'ds') f.vx *= .35; f.act = 'idle'; } }
    }
    else if(ATK(f.act)) {
        const mv = mvf(f, f.act), end = mv.st + mv.ac + mv.rc; f.at += ms * (f.fa < 20 ? .88 : 1);
        if(f.act === 'sp' && !mv.melee && !f.spDone && f.at >= mv.st) {
            f.spDone = true;
            if(my) { spawnProj(f); if(isBia(f) || isMic(f)) [260, 520].forEach(ms2 => later(() => { if(R && f.act !== 'hit' && f.act !== 'dn' && !f.ko && R.ph === 'fight') spawnProj(f); }, ms2)); }
        }
        if(!mv.air && onGround(f)) f.vx *= Math.pow(.002, dt);
        if(f.at >= mv.st && f.at < mv.st + mv.ac && !f.hitDone && mv.ac && !R.net && reach(f, o, mv)) f.hitDone = hit(o, f, mv) !== false;
        if((f.q > 0 && mv.nx || f.qk) && f.at >= mv.st + mv.ac + 35) {   // la combinazione annulla il recupero
            const nx = f.q > 0 && mv.nx, qn = (f.q | 0) - 1, qk = f.qk;
            if(nx) { startAct(f, nx); f.q = qn; f.qk = qk; } else startAct(f, qk);
        } else if(f.at >= end || (mv.air && onGround(f) && f.at > mv.st)) { f.act = onGround(f) ? 'idle' : 'jump'; if(my && f.fa <= 0) tire(f, 1, 'SENZA FIATO'); }
    } else if(my) {
        const I = f.in, now = performance.now();
        if(f.bf && now - f.bf.t < 190 && R.ph === 'fight') { const b = f.bf; f.bf = null; press(f, b.k); }
        if(!ATK(f.act) && f.act !== 'jump' || (f.act === 'jump' && onGround(f) && f.vy >= 0)) {
            const g = I.blk && f.fa > 0, was = guardOn(f);
            if(g || I.dn) { f.act = g ? (I.dn ? 'bl' : 'block') : 'cr'; f.vx *= Math.pow(.0005, dt); if(g && !was) f.blkT = now; }
            else { const d = R.ph === 'fight' ? dirOf(f) : 0; f.wv = d * WALK * (d === f.face ? 1 : .74) * spdOf(f); f.vx += (f.wv - f.vx) * Math.min(1, dt * 11); f.act = d ? 'walk' : 'idle'; }
        }
    } else if(onGround(f) && f.act !== 'walk') f.vx *= Math.pow(.001, dt);
    // fiato: torna da solo, più in fretta stando fermi
    f.faT = Math.max(0, (f.faT || 0) - dt);
    if(my && !f.ko && !f.faT && !ATK(f.act)) f.fa = Math.min(f.faMax, f.fa + ({ idle: 17, cr: 13, walk: 10, block: 5, bl: 5 }[f.act] || 0) * dt);
    if(!ATK(f.act) && !f.ko && f.act !== 'dn' && f.act !== 'hit') f.face = o.x >= f.x ? 1 : -1;
    // fisica
    f.x += f.vx * dt; f.vy += GRAV * dt; f.y += f.vy * dt;
    if(f.y >= FLOOR) {
        if(f.vy > 180 && (f.ko || f.act === 'dn')) { const k = Math.min(1, f.vy / 700); thud(.5 + k * .5); shake(5 * k + 2, .16); dust(f.x, FLOOR, 4); if(k > .55) arenaHit(f.x, FLOOR - 4, .35 + k * .4); f.vy = f.vy > 420 ? -f.vy * .16 : 0; }
        else f.vy = 0;
        f.y = FLOOR; if(f.stun > 0 || f.ko || f.act === 'dn' || f.act === 'bs' || f.act === 'tir') f.vx *= Math.pow(f.act === 'dn' || f.ko ? .02 : .004, dt);
    }
    f.lie += ((f.ko || f.act === 'dn' ? 1 : 0) - f.lie) * Math.min(1, dt * (f.ko || f.act === 'dn' ? 8 : 6));
    // i corpi non si compenetrano: chi è troppo vicino viene spinto indietro (ognuno sposta solo sé stesso)
    if(!f.ko && !o.ko && f.act !== 'dn' && o.act !== 'dn' && onGround(f) && onGround(o)) { const md = 90 * SC, dd = o.x - f.x; if(Math.abs(dd) < md) f.x -= (dd >= 0 ? 1 : -1) * (md - Math.abs(dd)) / 2; }
    if((f.act === 'dn' || f.ko) && Math.abs(f.vx) > 200 && (f.x <= LO || f.x >= HI)) {   // sbattuto contro la parete
        const wx = f.x <= LO ? LO - 28 : HI + 28; arenaHit(wx, f.y - 120 * SC, 1); thud(1); shake(9, .25); dust(wx, f.y - 100, 5); vib([30, 20, 50]); f.vx *= -.2;
        if(my && !f.ko && f.hp > 4) { f.hp -= 3; say(f, 'CONTRO LA PARETE', '#ffb4a2'); }
    }
    f.x = Math.max(LO, Math.min(HI, f.x));
    if(f.act === 'walk') { const n = Math.floor(f.walkPh / Math.PI); f.walkPh += dt * 9 * Math.sign(f.vx || 1) * f.face; if(Math.floor(f.walkPh / Math.PI) !== n) noise(.02, .025); }   // passi
    f.hpShow += (f.hp - f.hpShow) * Math.min(1, dt * (f.hpShow > f.hp ? 2.2 : 10));
}
function reach(a, d, mv) {
    const dx = (d.x - a.x) * a.face, dy = Math.abs(d.y - a.y);
    return dx > -10 && dx <= mv.rng * SC && dy < (mv.air ? 150 : mv.lv === 'l' ? 36 : mv.lv === 't' ? 20 : 110) * SC && !d.ko;
}
function combo(a, dmg, scal) {   // conta i colpi di fila di chi attacca
    const now = performance.now(), on = now - a.lastHit < 1100 && scal; a.combo = on ? a.combo + 1 : 1; a.comboD = on ? a.comboD + dmg : dmg; a.lastHit = now;
    if(a.combo >= 2) say(a, a.combo + ' COLPI · ' + a.comboD + ' DANNI', '#ffd23f');
}
function hitFx(x, y, k) { sparks(x, y, Math.round(5 + 7 * k), ['#ffffff', '#ffe9d6', '#dfe7ef']); R.parts.push({ x, y, life: .12, max: .12, ty: 'imp', sz: 16 + 16 * k }); thud(k); shake(2 + 6 * k, .1 + .1 * k); R.stop = .03 + .06 * k; vib(k > .6 ? [30, 15, 45] : 18); }
function hit(d, a, mv, proj) {   // false = il colpo è passato a vuoto
    if(d.ko || d.evoT > 0 || R.ph !== 'fight' || d.act === 'up' || (d.act === 'dn' && onGround(d))) return false;
    const lv = mv.lv, k = Math.min(1, mv.dmg / 16), cx = d.x - a.face * 20 * SC, cy = proj ? proj.y : d.y - Math.min(mv.ht, low(d) ? 120 : 999) * SC;
    if(!proj && lv === 'h' && low(d)) return false;   // colpo alto sopra la testa di chi è abbassato
    if(lv === 't' && (low(d) || !onGround(d) || d.act === 'dn')) return false;
    const faced = (a.x - d.x) * d.face > 0, guard = guardOn(d) && faced && onGround(d) && (proj || (lv === 'l' ? low(d) : lv === 'm' ? !low(d) : lv === 'h'));
    if(guard) {
        if(!proj && d.act !== 'bs' && performance.now() - (d.blkT || 0) < 135) {   // guardia messa proprio all'ultimo: PARATA PERFETTA
            say(d, 'PARATA PERFETTA', '#9be7ff'); beep(980, .07, 'triangle', .1, 1500); sparks(cx, cy, 6, ['#dff6ff', '#fff']); R.stop = .07; vib([12, 20, 12]); d.en = Math.min(100, d.en + 10); d.fa = Math.min(d.faMax, d.fa + 10);
            if(R.net) d.ppN = (d.ppN || 0) + 1; else stagger(a);
            gymData(a, mv, 0, 'PARATA PERFETTA', -36); if(R.net && d === R.me) netSend(snap(), true); return true;
        }
        d.lowG = low(d); d.act = 'bs'; d.tm = mv.bs / 1000; d.vx = a.face * mv.kb * .75; if(mv.dmg > 20) d.hp = Math.max(1, d.hp - 3);
        spend(d, mv.dmg * 1.35); d.en = Math.min(100, d.en + 3); a.en = Math.min(100, a.en + 2); if(!R.net && !mv.air) a.vx = -a.face * 60;
        noise(.05, .2); beep(210, .06, 'sine', .14, 120); sparks(cx, cy, 3, ['#cfd8e3']); R.stop = .035; vib(8);
        gymData(a, mv, 0, 'PARATO', Math.round((mv.bs - (mv.st + mv.ac + mv.rc - a.at)) / 16.7));
        if(d.fa <= 0) { tire(d, 1.2, 'GUARDIA ROTTA'); beep(120, .3, 'sine', .2, 50); }
    } else {
        const fz0 = d.frz > 0, juggle = d.stun > 0 || d.act === 'dn' || fz0; d.cmb = juggle ? (d.cmb | 0) + 1 : 0;
        const dm = ATK(d.act) ? mvf(d, d.act) : null, cnt = !!(dm && d.at < dm.st + dm.ac && !proj), tired = d.act === 'tir';
        const dmg = Math.max(1, Math.round(mv.dmg * (cnt ? 1.25 : 1) * (tired ? 1.15 : 1) * (a.weak && !proj ? .65 : 1) * Math.max(.45, 1 - .14 * d.cmb)));
        d.hp = Math.max(0, d.hp - dmg); d.dz[mv.zn] += dmg; d.q = 0; d.qk = ''; d.bf = null;
        if(mv.zn === 1) { d.faMax = Math.max(50, 100 - d.dz[1] * .9); d.fa = Math.min(d.faMax, d.fa); spend(d, dmg * .6); }
        d.en = Math.min(100, d.en + dmg * .8); a.en = Math.min(100, a.en + dmg * 1.15); d.hz = mv.zn; combo(a, dmg, juggle);
        if(cnt) say(a, 'COLPO DI RIMESSA', '#ffb347');
        if(!fz0) {
            if(mv.frz) { d.frz = mv.frz; d.stun = 0; d.act = 'frz'; d.vx = 0; say(d, 'GELATO', '#9be7ff'); beep(1800, .25, 'triangle', .05, 400); }
            else if(mv.kd || !onGround(d)) knock(d, a.face * Math.max(mv.kb, 90), mv.up && d.cmb < 3 ? mv.up : -190);
            else { d.stun = mv.hs / 1000 * (cnt ? 1.2 : 1); d.act = 'hit'; d.at = 0; d.vx = a.face * mv.kb * 1.15; }
            if(mv.zn === 0 && mv.dmg >= 9 && d.act === 'hit' && d.dz[0] - (d.dzK || 0) >= 30) { d.dzK = d.dz[0]; tire(d, 1.25, 'STORDITO'); }
        }
        hitFx(cx, cy, k * (cnt ? 1.2 : 1)); if(mv.big) { R.zoom = Math.max(R.zoom || 0, .02); if(Math.random() < .35 + k * .5) arenaHit(cx + a.face * 60, cy, k); }
        gymData(a, mv, dmg, cnt ? 'DI RIMESSA' : 'A SEGNO', mv.kd ? null : Math.round((mv.hs - (mv.st + mv.ac + mv.rc - a.at)) / 16.7));
        if(R.gym) d.hp = Math.max(d.hp, 1);
        if(d.hp <= 0) { d.ko = true; d.frz = 0; d.stun = 0; d.vy = -240; d.vx = a.face * 210; }
        if(mv.blood) { bloodFx(a, d); if(R.net) d.blN = (d.blN || 0) + 1; }
        if(mv.zap) { zapFx(d); if(R.net) d.zpN = (d.zpN || 0) + 1; }
    }
    if(R.net && d === R.me) netSend(snap(), true);   // chi viene colpito lo dice subito
    return true;
}
function stagger(a) { if(a.ko) return; a.act = 'hit'; a.hz = 1; a.stun = .5; a.vx = -a.face * 120; a.q = 0; a.qk = ''; }   // sbilanciato da una parata perfetta
function gymData(a, mv, dmg, res, adv) { if(R.gym && a === R.me) R.gymd = { nm: mv.nm, dmg, res, adv, lv: { h: 'ALTO', m: 'MEDIO', l: 'BASSO', t: 'NON SI PARA' }[mv.lv], st: Math.round(mv.st / 16.7) }; }
const projKind = f => isGio(f) ? 'W' : isBia(f) ? 'F' : 'T';
function spawnProj(f) {
    f.pid++; const p = { id: f.pid, x: f.x + f.face * 70 * SC, y: f.y - 160 * SC, d: f.face, t: 0, kind: projKind(f) };
    if(p.kind === 'T') { p.x = f.x + f.face * 64 * SC; p.y = f.y - 150 * SC; }
    if(p.kind === 'F') { p.y = f.y - 200 * SC; p.x = f.x + f.face * 46 * SC; }
    (f.proj = f.proj || []).push(p); noise(.12, .25); beep(140, .15, 'sine', .15, 70);
}
function stepProj(f, dt) {
    const o = foeOf(f);
    f.proj = (f.proj || []).filter(p => {
        p.x += p.d * (p.kind === 'W' ? 420 : p.kind === 'F' ? 500 : 460) * dt; p.t += dt;
        if(p.kind === 'T') { const yb = p.y; p.y = FLOOR - 36 * SC - Math.abs(Math.cos(p.t * 5.5)) * 115 * SC * Math.max(.3, 1 - p.t * .55);   // la gomma rimbalza sul pavimento
            if(p.y > yb && p.y > FLOOR - 44 * SC && !p.bn) { p.bn = 1; dust(p.x, FLOOR, 2); beep(90, .06, 'sine', .12, 50); } else if(p.y < yb) p.bn = 0; }
        const q = (o.proj || []).find(q => !q.dead && Math.abs(q.x - p.x) < 40);
        if(q) { q.dead = p.dead = true; hitFx((p.x + q.x) / 2, p.y, .8); return false; }
        if(p.dead) return false;
        // colpisce? (online decide chi viene colpito)
        if((!R.net || o === R.me) && !o.ko && Math.abs(p.x - o.x) < (p.kind === 'W' ? 70 : p.kind === 'T' ? 50 : 42) * SC && o.y > FLOOR - 120 * SC && !(p.kind === 'F' && low(o))) { p.dead = true; (R.hitP = R.hitP || []).push(f.side + ':' + p.id); hit(o, f, mvf(f, 'sp'), p); return false; }
        if(p.x < LO - 40 || p.x > HI + 40) { arenaHit(p.x < 0 ? LO - 36 : HI + 36, p.y, .9); thud(.8); return false; }
        return true;
    });
}

// ═══════════════════════════════════════════════════════════════════════════
// EFFETTI (sobri: polvere, qualche scheggia, nessun lampo)
// ═══════════════════════════════════════════════════════════════════════════
function sparks(x, y, n, cols) { for(let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, s = 90 + Math.random() * 230; R.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, life: .18 + Math.random() * .22, max: .4, ty: 'spark', col: cols[i % cols.length], sz: 1 + Math.random() * 1.6 }); } }
function dust(x, y, n) { for(let i = 0; i < n; i++) R.parts.push({ x: x + (Math.random() - .5) * 60, y: y - Math.random() * 6, vx: (Math.random() - .5) * 110, vy: -10 - Math.random() * 45, life: .7, max: .7, ty: 'smoke', col: '176,170,160', sz: 9 + Math.random() * 11 }); }
function shake(a, t) { a *= .5; R.shA = Math.max(R.shA, a); R.shT = Math.max(R.shT, t); }

// ═══════════════════════════════════════════════════════════════════════════
// DISEGNO
// ═══════════════════════════════════════════════════════════════════════════
function tyre(ctx, x, y, rot, s) {   // pneumatico: gomma nera con battistrada, cerchio grigio a 5 razze
    const R0 = 38 * s, R1 = 22 * s;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = '#18181b'; ctx.beginPath(); ctx.arc(0, 0, R0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#3f3f46'; ctx.lineWidth = 3 * s; for(let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(Math.cos(a) * (R0 - 7 * s), Math.sin(a) * (R0 - 7 * s)); ctx.lineTo(Math.cos(a + .12) * R0, Math.sin(a + .12) * R0); ctx.stroke(); }
    ctx.strokeStyle = '#27272a'; ctx.lineWidth = 2 * s; ctx.beginPath(); ctx.arc(0, 0, R0 - 10 * s, 0, 7); ctx.stroke();
    const g = ctx.createRadialGradient(-5 * s, -6 * s, 2, 0, 0, R1); g.addColorStop(0, '#f4f4f5'); g.addColorStop(1, '#71717a'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R1, 0, 7); ctx.fill();
    ctx.fillStyle = '#3f3f46'; for(let i = 0; i < 5; i++) { ctx.rotate(Math.PI * 2 / 5); ctx.beginPath(); ctx.moveTo(5 * s, -3 * s); ctx.lineTo(R1 - 3 * s, -6 * s); ctx.lineTo(R1 - 3 * s, 6 * s); ctx.lineTo(5 * s, 3 * s); ctx.closePath(); ctx.globalAlpha *= 1; ctx.fill(); }
    ctx.fillStyle = '#a1a1aa'; ctx.beginPath(); ctx.arc(0, 0, 5 * s, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.arc(0, 0, R0 - 3 * s, 3.6, 4.6); ctx.stroke();
    ctx.restore();
}
function barbell(ctx, x, y, rot, s, alpha) {   // bilanciere: sbarra e dischi neri
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha = alpha === undefined ? 1 : alpha;
    ctx.fillStyle = '#9ca3af'; ctx.fillRect(-62 * s, -3 * s, 124 * s, 6 * s);
    [-1, 1].forEach(d => { for(let i = 0; i < 3; i++) { ctx.fillStyle = i % 2 ? '#334155' : '#1e293b'; ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 1.5; ctx.fillRect(d * (44 + i * 9) * s - 4.5 * s, -(34 - i * 4) * s, 9 * s, (68 - i * 8) * s); ctx.strokeRect(d * (44 + i * 9) * s - 4.5 * s, -(34 - i * 4) * s, 9 * s, (68 - i * 8) * s); }
        ctx.fillStyle = '#d1d5db'; ctx.fillRect(d * 70 * s - 3 * s, -4 * s, 6 * s, 8 * s); });
    ctx.restore();
}
function drawFighter(ctx, f, dt) {
    if(f.act === 'sp' && !f.ko && isGio(f) && f.at < mvf(f, 'sp').st) barbell(ctx, f.x + f.face * 6 * SC, f.y - 262 * SC - Math.min(1, f.at / 150) * 8, 0, SC * 1.05);   // lo solleva sopra la testa
    const B0 = BODY[f.ch.id] || genBody(f.ch, f.gc); if(!B0) return;
    const E = BODY[f.ch.id + 'e'];
    if(!(f.evo && E)) return drawBody(ctx, f, dt, B0);
    if(f.evoT > 0) {   // trasformazione: dissolvenza dal corpo debole a quello forte
        const u = Math.max(0, Math.min(1, 1 - f.evoT / EVO_T)), k = Math.max(0, Math.min(1, (u - .4) / .3)), sh = 3 * Math.sin(Math.max(0, Math.min(1, (u - .15) / .6)) * Math.PI);
        ctx.save(); ctx.shadowColor = '#7f1d1d'; ctx.shadowBlur = 24 * Math.sin(u * Math.PI);
        drawBody(ctx, f, dt, B0, { al: 1 - k, shake: sh }); drawBody(ctx, f, dt, E, { al: k, shake: sh, noShadow: true }); ctx.restore();
    } else drawBody(ctx, f, dt, E);
}
// Corpo vero (immagine tagliata in pezzi): busto, e braccia e gambe in DUE pezzi ciascuna (spalla→gomito→mano, anca→ginocchio→piede).
// Il pezzo alto gira attorno a spalla/anca, quello basso in più attorno a gomito/ginocchio: pugno e calcio si "distendono" davvero
// e non si staccano mai dal corpo. Le immagini guardano a sinistra: si specchiano per guardare a destra. Gli angoli sono nello spazio
// dell'immagine (davanti = sinistra = π, giù = π/2, su = −π/2).
const TAU = Math.PI * 2, FW = Math.PI, DN = Math.PI / 2, UPA = -Math.PI / 2;
const nrm = a => { a = (a + Math.PI) % TAU; if(a < 0) a += TAU; return a - Math.PI; };
function limbAng(B, n) { const q = B.m.limbs[n]; return { u0: Math.atan2(q.jt[1] - q.sh[1], q.jt[0] - q.sh[0]), l0: Math.atan2(q.end[1] - q.jt[1], q.end[0] - q.jt[0]) }; }
function bodyTarget(f, B) {
    const t = performance.now() / 1000, k = f.act, T = { rot: 0, dx: 0, dy: 0, sx: 1, sy: 1 }, G = {};
    // g(n, u, l, du, dl): angoli ASSOLUTI del pezzo alto (u) e basso (l); null = come nel disegno; du/dl = piccoli scarti
    const g = (n, u, l, du, dl) => { if(!B.m.limbs[n]) return; const a = limbAng(B, n); let r1 = (u == null ? 0 : nrm(u - a.u0)) + (du || 0), r2 = (l == null ? 0 : nrm(nrm(l - a.l0) - r1)) + (dl || 0); G[n] = { r1, r2 }; };
    const crouch = () => { g('legF', 2.78, 1.18); g('legB', 2.05, .72); }, bend = q => { g('legF', null, null, .16 * q, -.3 * q); g('legB', null, null, .14 * q, -.3 * q); };
    if(R.ph === 'over' && !f.ko && f.wins >= WIN_ROUNDS) {   // vittoria: un braccio alzato, il respiro grosso
        T.rot = -.04; T.sy = 1 + Math.sin(t * 3) * .012; g('armF', 4.45, 4.6); g('armB', null, null, -.25, -.4);
    } else if(k === 'evo') {
        const u = 1 - Math.max(0, f.evoT || 0) / EVO_T; T.sy = 1 + Math.sin(u * 40) * .015 + u * .06; T.sx = 1 + u * .05; T.rot = Math.sin(t * 50) * .012;
        g('armF', UPA - .35, UPA - .5); g('armB', UPA + .65, UPA + .6); g('legF', null, null, -.1 * u); g('legB', null, null, .1 * u);
    } else if(k === 'idle' || k === 'hitx') {   // guardia: respira, e più è stanco più il fiato si vede
        const w = 1 - f.fa / 100, sp = 2.6 + w * 3.4, b = Math.sin(t * sp + f.side * 2); T.sy = 1 + b * (.007 + w * .016); T.rot = .02 + w * .09; T.dx = Math.sin(t * 1.3 + f.side) * 2; bend(.35 + w * .4 + b * .1);
        g('armF', null, null, b * .035 - w * .14, -b * .03 + w * .2); g('armB', null, null, -b * .03 - w * .1, b * .03 + w * .12);
    } else if(k === 'walk') {   // passo strisciato da combattimento, i piedi non si incrociano
        const sn = Math.sin(f.walkPh); T.rot = .035 + sn * .012;
        g('legF', null, null, .1 + sn * .26, -.22 - Math.max(0, -sn) * .34); g('legB', null, null, .06 - sn * .24, -.18 - Math.max(0, sn) * .3); g('armF', null, null, -sn * .05); g('armB', null, null, sn * .05);
    } else if(k === 'ds') {
        const fw = f.dsD === f.face; T.rot = fw ? .16 : -.12; g('legF', null, null, fw ? .42 : -.05, -.3); g('legB', null, null, fw ? -.1 : -.38, fw ? -.05 : -.2);
    } else if(k === 'block' || (k === 'bs' && !f.lowG)) {
        const q = k === 'bs' ? 1 : 0; T.rot = -.05 - q * .07; T.dx = -5 - q * 7; g('armF', 1.75, 4.45); g('armB', 1.6, 4.3); bend(.7 + q * .4);
    } else if(k === 'cr') {
        T.rot = .1; T.dx = -4; crouch();
    } else if(k === 'bl' || k === 'bs') {
        const q = k === 'bs' ? 1 : 0; T.rot = .02 - q * .08; T.dx = -6 - q * 7; g('armF', 1.95, 4.3); g('armB', 1.7, 4.15); crouch();
    } else if(k === 'jump') {
        T.rot = .06; g('legF', FW - .15, DN - .1); g('legB', 2.3, .95); g('armF', null, null, -.25, -.1); g('armB', null, null, .2, .1);
    } else if(k === 'hit') {
        if(f.hz === 1) { T.rot = .3; T.dx = -10; g('armF', 1.35, 2.7); g('armB', 1.3, 2.5); bend(1.1); }   // colpito al corpo: si piega in due
        else if(f.hz === 2) { T.rot = .14; T.dx = -4; g('legF', 2.5, .75); g('legB', null, null, .2, -.4); g('armF', 1.9, 2.3); }   // alle gambe: il ginocchio cede
        else { T.rot = -.24; T.dx = -14; g('armF', 1.2, .9); g('armB', 2.2, 2.7); g('legF', null, null, .12, -.2); g('legB', null, null, -.12, -.25); }   // alla testa: scatta all'indietro
    } else if(k === 'dn' || k === 'ko') {
        const fl = onGround(f) ? 1 : 0; g('armF', 2.6 + fl * .35, 2.9 + fl * .3); g('armB', .7, .35); g('legF', null, null, .38 - fl * .2, -.6 + fl * .3); g('legB', null, null, -.1, -.35 + fl * .2);
    } else if(k === 'up') { T.rot = .34; crouch(); g('armF', 1.9, 1.75); g('armB', 1.4, 1.6); }
    else if(k === 'tir') {   // senza fiato o stordito: mani verso le ginocchia, ondeggia
        const s = Math.sin(t * 5); T.rot = .34 + s * .035; T.dx = Math.sin(t * 2.1) * 5; T.sy = 1 + s * .015; g('armF', 1.95, 1.8); g('armB', 1.55, 1.75); bend(1.5);
    } else if(ATK(k)) {
        const mv = mvf(f, k), wind = f.at < mv.st * .62, act = f.at < mv.st + mv.ac + 40;   // il colpo si distende già alla fine della preparazione, così arriva dove si vede
        if(k === 'p1') {
            if(wind) { T.rot = .01; g('armF', 1.75, 4.2); } else if(act) { T.rot = .1; T.dx = 17; g('armF', FW + .08, FW + .05); g('legF', null, null, .14, -.15); } else { T.rot = .05; T.dx = 8; g('armF', FW - .5, FW + .75); }
        } else if(k === 'p2') {
            if(wind) { T.rot = -.03; g('armB', 1.3, 3.9); } else if(act) { T.rot = .17; T.dx = 24; T.sx = .97; g('armB', FW + .12, FW + .07); g('armF', null, null, -.25, -.1); g('legB', null, null, -.16, -.12); g('legF', null, null, .18, -.22); } else { T.rot = .08; T.dx = 10; g('armB', FW - .4, FW + .8); }
        } else if(k === 'p4') {
            if(wind) { T.rot = -.04; T.dx = -4; g('armB', .9, 3.3); bend(1); } else if(act) { T.rot = .24; T.dx = 26; T.sx = .96; g('armB', FW - .42, FW + .1); g('armF', 1.75, 4.4); bend(1.5); } else { T.rot = .12; T.dx = 10; g('armB', 2.2, FW + .6); bend(1); }
        } else if(k === 'p3') {
            if(wind) { T.rot = .14; T.dx = 4; g('armF', 1.75, 2.6); crouch(); } else if(act) { T.rot = -.08; T.dx = 20; g('armF', UPA - .75, UPA - .25); g('armB', null, null, -.3, -.1); g('legB', null, null, -.12, 0); } else { T.rot = -.03; T.dx = 8; g('armF', UPA - .7, UPA + .2); }
        } else if(k === 'k' || k === 'fk') {
            const q = k === 'fk' ? .1 : 0; if(wind) { T.rot = -.06 - q; T.dx = q * 40; g('legF', FW + .16, DN + .2); g('legB', null, null, -.06, -.12); }
            else if(act) { T.rot = -.17 - q; T.dx = 20 + q * 60; g('legF', FW + .04, FW + .02); g('legB', null, null, -.14, .02); g('armF', null, null, .35, .2); } else { T.rot = -.06; T.dx = 9; g('legF', FW - .1, DN + .55); }
        } else if(k === 'k2' || k === 'kc') {
            if(wind) { T.rot = -.1; g('legF', FW + .4, DN + .5); } else if(act) { T.rot = -.33; T.dx = 20; g('legF', FW + .52, FW + .5); g('legB', null, null, -.22, .04); g('armF', null, null, .5, .3); g('armB', null, null, -.35, -.3); } else { T.rot = -.12; T.dx = 9; g('legF', FW, DN + .5); }
        } else if(k === 'sl') {
            if(wind) { T.rot = .1; crouch(); } else if(act) { T.rot = -.05; T.dx = 14; g('legF', 2.3, 2.34); g('legB', 2.62, .5); g('armF', null, null, .3, .2); } else { T.rot = .06; crouch(); }
        } else if(k === 'jk') {
            T.rot = wind ? .06 : -.2; T.dx = wind ? 0 : 14; if(wind) g('legF', FW + .3, DN + .5); else g('legF', FW + .1, FW + .02); g('legB', 2.4, 1);
        } else if(k === 'th') {
            if(wind) { T.rot = .05; T.dx = 6; g('armF', FW - .5, FW + .3); g('armB', FW - .6, FW + .3); } else if(act) { T.rot = .16; T.dx = 24; g('armF', FW + .02, FW - .02); g('armB', FW + .1, FW); } else { T.rot = -.14; g('armF', FW + .5, FW + 1); g('armB', FW + .4, FW + .9); bend(1); }   // afferra e scaraventa
        } else if(k === 'cl' || isGat(f)) {
            if(wind) { T.rot = -.16; T.dx = -12; g('armF', 1.45, 3.9); g('armB', 1.7, 4.1); bend(1); } else if(act) { T.rot = .22; T.dx = 34; g('armF', FW + .55, FW + .1); g('armB', FW + .8, FW + .3); } else { T.rot = .08; T.dx = 12; g('armF', FW + .4, FW + .7); g('armB', FW + .6, FW + .9); }
        } else if(isSav(f)) {   // pugno del temporale: si abbassa caricando, poi esplode verso l'alto
            if(wind) { T.rot = .12; g('armF', 1.9, 2.7); g('armB', 1.6, 3.6); crouch(); } else if(act) { T.rot = -.1; T.dx = 26; g('armF', UPA - .6, UPA - .25); g('armB', null, null, -.5, -.3); } else g('armF', UPA - .45, UPA + .2);
        } else if(isBia(f) || isMic(f)) {
            if(wind) { T.rot = -.18; T.dx = -10; g('armF', 2.1, 2.5); g('armB', 1.9, 2.4); } else { T.rot = .15; T.dx = 14; g('armF', FW + .55, FW + .9); g('armB', FW + .75, FW + 1); }
        } else if(isGio(f)) {
            if(f.at < mv.st) { T.rot = -.06; g('armF', UPA - .3, UPA); g('armB', UPA + .3, UPA); bend(.8); } else { T.rot = .14; T.dx = 18; g('armF', FW + .1, FW); g('armB', FW + .15, FW); }
        } else {   // colpo da K.O.: carica col braccio dietro, poi tutto il peso in avanti
            if(f.at < mv.st * .75) { T.rot = -.14; T.dx = -12; g('armB', .5, 3.5); g('armF', null, null, -.2, 0); bend(1.2); } else if(act) { T.rot = .26; T.dx = 36; g('armB', FW + .14, FW + .08); g('armF', null, null, -.5, -.3); g('legB', null, null, -.28, 0); g('legF', null, null, .3, -.4); } else { T.rot = .16; T.dx = 18; g('armB', FW - .4, FW + .3); bend(1); }
        }
    }
    return { T, G };
}
const LEGS = ['legF', 'legB'];
function footDrop(m, G) {   // quanto si abbassa il corpo perché il piede più basso tocchi sempre terra (niente piedi che volano o affondano)
    let lo = -1e9, rest = -1e9;
    LEGS.forEach(n => { const lb = m.limbs[n]; if(!lb) return; const p = G[n] || { r1: 0, r2: 0 }, r = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
        let [x, y] = r(lb.end[0] - lb.jt[0], lb.end[1] - lb.jt[1], p.r2); x += lb.jt[0] - lb.sh[0]; y += lb.jt[1] - lb.sh[1]; y = r(x, y, p.r1)[1] + lb.sh[1]; lo = Math.max(lo, y); rest = Math.max(rest, lb.end[1]); });
    return lo > -1e8 ? rest - lo : 0;
}
function fistWorld(f, B, name) {   // dove si trova ora la mano / il piede
    const lb = B.m.limbs[name]; if(!lb) { const lw = name.startsWith('leg'); return { x: f.x + f.face * 92 * SC, y: f.y - (lw ? 96 : 168) * SC }; }
    const p = f.bp.G[name] || { r1: 0, r2: 0 }, rot = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
    let [x, y] = rot(lb.end[0] - lb.jt[0], lb.end[1] - lb.jt[1], p.r2); x += lb.jt[0] - lb.sh[0]; y += lb.jt[1] - lb.sh[1];
    [x, y] = rot(x, y, p.r1); x += lb.sh[0]; y += lb.sh[1];
    const sc = 238 * SC / B.m.H, b = f.bp.T;
    return { x: f.x + f.face * ((B.m.W / 2 - x) * sc + b.dx * SC), y: f.y + (y - B.m.H) * sc + (b.dy + (f.gd || 0)) * SC };
}
function drawBody(ctx, f, dt, B, o) {
    o = o || {};
    const tg = bodyTarget(f, B), q = 1 - Math.exp(-dt * (ATK(f.act) ? 30 : f.act === 'hit' || f.act === 'bs' ? 26 : 13));
    const b = f.bp = f.bp || { T: Object.assign({}, tg.T), G: JSON.parse(JSON.stringify(tg.G)) };
    for(const k in tg.T) b.T[k] += (tg.T[k] - b.T[k]) * q;
    ['armF', 'armB', 'legF', 'legB'].forEach(n => { const w = tg.G[n] || { r1: 0, r2: 0 }, c = b.G[n] = b.G[n] || { r1: 0, r2: 0 }; c.r1 += nrm(w.r1 - c.r1) * q; c.r2 += nrm(w.r2 - c.r2) * q; });
    const m = B.m, sc = 238 * SC / m.H, fc = f.face, T = b.T, air = Math.min(1, (FLOOR - f.y) / 160);
    f.gd = air > .02 || f.lie > .5 ? 0 : footDrop(m, b.G) * sc / SC;
    if(!o.noShadow) {   // ombra di contatto: larga e morbida, più scura sotto i piedi
        const lw = 62 + 48 * f.lie, sx = f.x - fc * 88 * SC * f.lie; ctx.save(); ctx.translate(sx, FLOOR + 5); ctx.scale(1, .16);
        const g = ctx.createRadialGradient(0, 0, 4, 0, 0, lw * SC * (1 + air * .3)); g.addColorStop(0, `rgba(0,0,0,${.62 - air * .35})`); g.addColorStop(.55, `rgba(0,0,0,${.34 - air * .2})`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, lw * SC * (1 + air * .3), 0, TAU); ctx.fill(); ctx.restore();
    }
    const place = (src, al, dx) => {
        ctx.save(); ctx.translate(f.x + (T.dx + (dx || 0)) * fc * SC * (1 - f.lie) + (o.shake ? (Math.random() - .5) * o.shake * 2 : 0), f.y + (T.dy + f.gd) * SC - m.W * sc * .2 * f.lie);
        ctx.rotate(T.rot * fc * (1 - f.lie) - fc * 1.52 * f.lie);
        ctx.scale(-fc * sc * T.sx, sc * T.sy); ctx.translate(-m.W / 2, -m.H);
        if(al !== undefined) ctx.globalAlpha = al * (o.al === undefined ? 1 : o.al);
        bodyDraw(ctx, m, src, b.G); ctx.restore();
    };
    if(ATK(f.act) && !f.ko) { const mv = mvf(f, f.act); if(f.at > mv.st * .6 && f.at < mv.st + mv.ac) place(B.sheet, .16, -13); }   // appena un po' di mosso sul colpo
    place(B.sheet, 1);
    if(f.act === 'cl' && !f.ko) {   // tre graffi rossi davanti
        const u = (f.at - mvf(f, 'cl').st) / mvf(f, 'cl').ac;
        if(u > -.1 && u < 1.6) { ctx.save(); ctx.globalAlpha = Math.max(0, 1 - Math.max(0, u) * .6); ctx.strokeStyle = '#fca5a5'; ctx.shadowColor = '#ef4444'; ctx.shadowBlur = 14; ctx.lineCap = 'round';
            for(let i = 0; i < 3; i++) { ctx.lineWidth = 7 - i; const x0 = f.x + fc * (60 + i * 16) * SC, y0 = f.y - (230 - i * 22) * SC; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(x0 + fc * 46 * SC, y0 + 40 * SC, x0 + fc * 20 * SC, y0 + 100 * SC); ctx.stroke(); } ctx.restore(); }
    }
    if(f.act === 'sp' && !f.ko && isSav(f)) {   // fulmini viola attorno al pugno, sempre più forti fino al montante
        const mv = mvf(f, 'sp'), w = fistWorld(f, B, 'armF'), u = f.at / mv.st, n = f.at < mv.st ? 2 + Math.floor(u * 3) : f.at < mv.st + mv.ac + 220 ? 6 : 0;
        for(let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, r = (24 + Math.random() * 40 + (f.at >= mv.st ? 40 : 0)) * SC; bolt(ctx, w.x, w.y, w.x + Math.cos(a) * r, w.y + Math.sin(a) * r - (f.at >= mv.st ? 40 * SC : 0), 2.2); }
        if(f.at >= mv.st && f.at < mv.st + mv.ac + 160) bolt(ctx, w.x, w.y, w.x + f.face * 30 * SC, w.y - 230 * SC, 4);   // la scia del montante verso il cielo
        if(Math.random() < .5) R.parts.push({ x: w.x, y: w.y, vx: (Math.random() - .5) * 220, vy: (Math.random() - .5) * 220, life: .25, max: .25, ty: 'dot', col: Math.random() < .5 ? '#c4b5fd' : '#f5f3ff', sz: 3 });
    }
    if(f.zap > 0 && !f.ko) { f.zap -= .016; for(let i = 0; i < 2; i++) { const yy = f.y - Math.random() * 240 * SC; bolt(ctx, f.x + (Math.random() - .5) * 70 * SC, yy, f.x + (Math.random() - .5) * 90 * SC, yy - 50 * SC, 1.8); } }   // scosse addosso dopo il colpo
    if(f.act === 'sp' && !f.ko && isBia(f)) {   // fiato gelido dalla bocca
        const mv = mvf(f, 'sp'), u = Math.min(1, f.at / mv.st), mx = f.x + f.face * 22 * SC, my = f.y - 224 * SC;
        ctx.save(); const g = ctx.createRadialGradient(mx, my, 2, mx, my, 14 + u * 26); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.5, 'rgba(125,211,252,.6)'); g.addColorStop(1, 'rgba(56,189,248,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(mx, my, 14 + u * 26, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        if(Math.random() < .7) R.parts.push({ x: mx + f.face * 10, y: my + (Math.random() * 14 - 7), vx: f.face * (60 + Math.random() * 120), vy: (Math.random() - .5) * 50, life: .5, max: .5, ty: 'dot', col: '#e0f2fe', sz: 5 });
    }
    if(f.act === 'sp' && !f.ko && isGat(f)) {   // artigliate profonde: tre grandi sfregi diagonali davanti, con il rosso che resta
        const mv = mvf(f, 'sp'), u = (f.at - mv.st) / (mv.ac + 260);
        if(u > -.15 && u < 1.2) {
            const k = Math.max(0, Math.min(1, u * 3)), al = Math.max(0, 1 - Math.max(0, u - .3) * 1.3);
            ctx.save(); ctx.lineCap = 'round'; ctx.globalAlpha = al; ctx.shadowColor = '#dc2626'; ctx.shadowBlur = 18;
            for(let i = 0; i < 3; i++) {
                const x0 = f.x + fc * (70 + i * 34) * SC, y0 = f.y - (290 - i * 8) * SC, x1 = x0 - fc * 34 * SC * k - fc * 20 * SC, y1 = y0 + 230 * SC * k, cx = x0 + fc * 30 * SC;
                ctx.strokeStyle = '#7f1d1d'; ctx.lineWidth = 15 - i * 2; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, (y0 + y1) / 2, x1, y1); ctx.stroke();
                ctx.strokeStyle = '#fecaca'; ctx.lineWidth = 5 - i * .6; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, (y0 + y1) / 2, x1, y1); ctx.stroke();
            }
            ctx.restore();
        }
    }
    if(f.frz > 0 && !f.ko) {   // blocco di ghiaccio attorno
        const w = 62 * SC, h0 = f.y, h1 = f.y - 262 * SC, tt = performance.now() / 300;
        ctx.save(); ctx.globalAlpha = .62; const gr = ctx.createLinearGradient(f.x - w, h1, f.x + w, h0); gr.addColorStop(0, '#e0f2fe'); gr.addColorStop(.5, '#7dd3fc'); gr.addColorStop(1, '#38bdf8');
        ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(f.x - w * .8, h1 + 14); ctx.lineTo(f.x - w * .35, h1); ctx.lineTo(f.x + w * .4, h1 + 6); ctx.lineTo(f.x + w, h1 + 26); ctx.lineTo(f.x + w * .95, h0 - 6); ctx.lineTo(f.x + w * .2, h0 + 4); ctx.lineTo(f.x - w * .9, h0 - 2); ctx.lineTo(f.x - w, h1 + 60); ctx.closePath(); ctx.fill();
        ctx.globalAlpha = .9; ctx.strokeStyle = '#f0f9ff'; ctx.lineWidth = 3; ctx.stroke();
        ctx.globalAlpha = .5; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(f.x - w * .5, h1 + 20); ctx.lineTo(f.x - w * .1, h0 - 80 * SC); ctx.moveTo(f.x + w * .3, h1 + 30); ctx.lineTo(f.x + w * .6, h0 - 140 * SC); ctx.stroke();
        ctx.globalAlpha = .8; ctx.fillStyle = '#fff'; for(let i = 0; i < 4; i++) { const sx = f.x + Math.cos(tt + i * 1.7) * w * .6, sy = f.y - 120 * SC + Math.sin(tt * 1.3 + i * 2.3) * 100 * SC; ctx.beginPath(); ctx.arc(sx, sy, 2.2, 0, 7); ctx.fill(); }
        ctx.restore();
    }
}
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function drawProj(ctx, f) {
    (f.proj || []).forEach(p => {
                ctx.save(); ctx.translate(p.x, p.y);
        if(p.kind === 'W') {   // bilanciere lanciato: ruota lentamente, con scia
            for(let i = 3; i >= 1; i--) barbell(ctx, -p.d * i * 26, 0, p.t * 7 * p.d - i * .18 * p.d, SC * 1.05, .16);
            barbell(ctx, 0, 0, p.t * 7 * p.d, SC * 1.05);
        } else if(p.kind === 'T') {   // pneumatico che gira
            for(let i = 2; i >= 1; i--) { ctx.globalAlpha = .14 * (3 - i); tyre(ctx, -p.d * i * 22, 0, p.t * 14 * p.d - i * .3, SC); }
            ctx.globalAlpha = 1; tyre(ctx, 0, 0, p.t * 14 * p.d, SC);
        } else if(p.kind === 'F') {   // palla di ghiaccio con scia di cristalli
            for(let i = 4; i >= 1; i--) { ctx.globalAlpha = .12 * (5 - i); ctx.fillStyle = '#bae6fd'; ctx.beginPath(); ctx.arc(-p.d * i * 15, Math.sin(p.t * 20 + i) * 3, 14 - i * 1.5, 0, 7); ctx.fill(); }
            ctx.globalAlpha = 1; const g = ctx.createRadialGradient(-4, -4, 2, 0, 0, 24); g.addColorStop(0, '#fff'); g.addColorStop(.5, '#7dd3fc'); g.addColorStop(1, '#0ea5e9');
            ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 22, 0, 7); ctx.fill(); ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 2.5; ctx.stroke();
            ctx.rotate(p.t * 6); ctx.fillStyle = '#e0f2fe'; for(let i = 0; i < 6; i++) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(18, -4); ctx.lineTo(34, 0); ctx.lineTo(18, 4); ctx.closePath(); ctx.fill(); }
        }
        ctx.restore();
    });
}
function drawParts(ctx, dt) {
    if(R.parts.length > 450) R.parts.splice(0, R.parts.length - 450);   // tetto alle particelle: niente scatti nei momenti pieni
    R.parts = R.parts.filter(q => {
        q.life -= dt; if(q.life <= 0) return false;
        const k = q.life / q.max;
        if(q.vx !== undefined) { q.x += q.vx * dt; q.y += q.vy * dt; if(q.ty === 'spark') q.vy += 900 * dt; }
        ctx.save();
        if(q.ty === 'spark') { ctx.strokeStyle = q.col; ctx.globalAlpha = k; ctx.lineWidth = q.sz; ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q.x - q.vx * .03, q.y - q.vy * .03); ctx.stroke(); }
        else if(q.ty === 'dot') { ctx.fillStyle = q.col; ctx.globalAlpha = k; ctx.beginPath(); ctx.arc(q.x, q.y, q.sz * k + 1, 0, Math.PI * 2); ctx.fill(); }
        else if(q.ty === 'smoke') { ctx.fillStyle = `rgba(${q.col},${.45 * k})`; ctx.beginPath(); ctx.arc(q.x, q.y, q.sz * (1.8 - k), 0, Math.PI * 2); ctx.fill(); }
        else if(q.ty === 'imp') { const g = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, q.sz * (1.5 - k * .5)); g.addColorStop(0, `rgba(255,244,230,${.5 * k})`); g.addColorStop(1, 'rgba(255,230,205,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q.x, q.y, q.sz * 1.5, 0, TAU); ctx.fill(); }
        ctx.restore(); return true;
    });
}
function tx(ctx, t, x, y, sz, col, al, w) { ctx.font = `${w || 600} ${sz}px ${FT}`; ctx.textAlign = al || 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(2, sz * .16); ctx.strokeStyle = 'rgba(6,9,14,.75)'; ctx.strokeText(t, x, y); ctx.fillStyle = col; ctx.fillText(t, x, y); }
const zcol = v => v < 8 ? '#5b6b7d' : v < 22 ? '#e6c04a' : v < 38 ? '#ea8a35' : '#d9463c';
function drawHud(ctx) {   // quadro da telecronaca: vita, fiato, grinta e dove si è stati colpiti
    const ex = Math.min(150, Math.max(0, VX - 34)), bw = 226 + ex, now = performance.now();
    R.f.forEach((f, i) => {
        const s = i ? 1 : -1, x0 = 320 + s * 32, fx = v => i ? x0 : x0 - v, y = 14;   // le barre si svuotano verso il centro
        ctx.fillStyle = 'rgba(8,12,18,.72)'; ctx.fillRect(fx(bw) - 3, y - 3, bw + 6, 30);
        ctx.fillStyle = '#2a323d'; ctx.fillRect(fx(bw), y, bw, 14);
        const ws = bw * f.hpShow / 100, wh = bw * f.hp / 100; ctx.fillStyle = '#e9dfc8'; ctx.fillRect(fx(ws), y, ws, 14);
        ctx.fillStyle = f.hp > 50 ? '#3fae6a' : f.hp > 25 ? '#d9a02f' : '#cf4137'; ctx.fillRect(fx(wh), y, wh, 14); ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fillRect(fx(wh), y, wh, 5);
        const wm = bw * f.faMax / 100, wf = bw * f.fa / 100; ctx.fillStyle = '#1a212b'; ctx.fillRect(fx(bw), y + 18, bw, 5); ctx.fillStyle = '#3a4654'; ctx.fillRect(fx(wm), y + 18, wm, 5);
        ctx.fillStyle = f.act === 'tir' ? '#ff7a66' : f.fa < 25 ? '#f0a35e' : '#6fc3e6'; ctx.fillRect(fx(wf), y + 18, wf, 5);   // fiato
        const edge = x0 + s * bw, ins = i ? 'right' : 'left'; tx(ctx, f.ch.nick.slice(0, 16), edge, y + 43, 17, '#fff', ins, 800);
        for(let w = 0; w < WIN_ROUNDS; w++) { ctx.fillStyle = w < f.wins ? '#ffd23f' : 'rgba(8,12,18,.6)'; ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x0 + s * (7 + w * 15), y + 38, 4.5, 0, TAU); ctx.fill(); ctx.stroke(); }
        // sagoma: testa, corpo, gambe (grigio = integro, rosso = molto colpito)
        const bx = x0 + s * (bw + 16), z = f.dz; ctx.fillStyle = 'rgba(8,12,18,.6)'; rr(ctx, bx - 13, y - 3, 26, 46, 5); ctx.fill();
        ctx.fillStyle = zcol(z[0]); ctx.beginPath(); ctx.arc(bx, y + 5, 4.6, 0, TAU); ctx.fill(); ctx.fillStyle = zcol(z[1]); rr(ctx, bx - 6, y + 11, 12, 14, 3); ctx.fill(); ctx.fillStyle = zcol(z[2]); ctx.fillRect(bx - 5.5, y + 26.5, 4.6, 13); ctx.fillRect(bx + .9, y + 26.5, 4.6, 13);
        // grinta: piena = mossa speciale
        const gw = 110, gx = i ? 356 + ex * .6 : 284 - gw - ex * .6, gy = H - 20, full = f.en >= 100; ctx.fillStyle = 'rgba(8,12,18,.72)'; ctx.fillRect(gx - 2, gy - 2, gw + 4, 9); ctx.fillStyle = full ? '#ffc83d' : '#a8743a'; const w1 = gw * f.en / 100; ctx.fillRect(i ? gx : gx + gw - w1, gy, w1, 5);
        tx(ctx, full ? 'SPECIALE PRONTA' : 'GRINTA', i ? gx : gx + gw, gy - 6, 13, full ? '#ffd76a' : '#b9c4d0', i ? 'left' : 'right');
        if(f.msg && now - f.msg.at < 1300) { ctx.save(); ctx.globalAlpha = Math.min(1, (1300 - (now - f.msg.at)) / 300); tx(ctx, f.msg.t, edge, y + 64, 16, f.msg.col, ins, 800); ctx.restore(); }
    });
    ctx.fillStyle = 'rgba(8,12,18,.8)'; rr(ctx, 295, 9, 50, 34, 5); ctx.fill();
    tx(ctx, R.gym ? '∞' : String(Math.max(0, Math.ceil(R.time))), 320, 35, 25, R.time <= 10 && !R.gym ? '#ff7a66' : '#fff', 'center', 800);
    if(R.big) {   // ROUND, VIA, K.O.
        const k = Math.min(1, (now - R.big.at) / 160); ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = 'rgba(8,12,18,.5)'; const hh = R.big.sub ? 84 : 62; ctx.fillRect(-VX, H * .44 - 46, VW, hh);
        ctx.translate(320, H * .44); const sz = Math.min(54, 560 / Math.max(6, R.big.t.length) * 1.9); tx(ctx, R.big.t, 0, 4, sz, R.big.col || '#fff', 'center', 800); if(R.big.sub) tx(ctx, R.big.sub, 0, 28, 17, '#dfe6ee'); ctx.restore();
    }
    if(R.gymd && R.gym) {   // PALESTRA: i dati dell'ultimo colpo
        const g = R.gymd, a = g.adv; ctx.fillStyle = 'rgba(8,12,18,.72)'; rr(ctx, 205, 92, 230, 44, 6); ctx.fill();
        tx(ctx, `${g.nm} · ${g.lv} · parte in ${g.st} fotogrammi`, 320, 109, 13, '#dfe6ee'); tx(ctx, `${g.res} · ${g.dmg} danni · ` + (a === null ? 'A TERRA' : `vantaggio ${a > 0 ? '+' : ''}${a}`), 320, 128, 15, a === null || a >= 0 ? '#8fe3ad' : '#ffb4a2', 'center', 800);
    }
    if(R.tip > 0 && !R.gym && !R.cut) { ctx.save(); ctx.globalAlpha = Math.min(1, R.tip); tx(ctx, 'colpi ALTI: abbassati con ▼  ·  MEDI: PARA  ·  BASSI: ▼ + PARA  ·  chi para sempre: PRESA (PARA + PUGNO)', 320, 88, 14, '#fff'); ctx.restore(); }
    if(R.netTxt) tx(ctx, R.netTxt, 320, 58, 11, 'rgba(255,255,255,.75)');
}
// ═══════════════════════════════════════════════════════════════════════════
// AMBIENTI (24/12): scene 3D fatte apposta (1728×720), ognuna in due versioni, intera e danneggiata.
// Dove si colpisce forte si apre, a chiazze irregolari, la versione danneggiata: intonaco rotto, vetri a pezzi, pavimento crepato.
// Il livello (0…1) viene dai punti vita persi da tutti e due in tutti i round, quindi online è simile sui due telefoni.
// ═══════════════════════════════════════════════════════════════════════════
const BGW = 1728, BGH = 720;
const mkA = (id, nm, tint, tr) => ({ id, nm, tint, src: `mps/${id}.webp`, dsrc: `mps/${id}-rotto.webp`, tr });
const ARENAS = [
    mkA('garage', 'GARAGE', '24,28,34', ['', 'IL GARAGE TREMA', 'IL GARAGE CEDE', 'GARAGE DISTRUTTO']),
    mkA('piazzale', 'PRONTO SOCCORSO, NOTTE', '10,20,44', ['', 'VETRI A RISCHIO', 'L’INGRESSO CEDE', 'INGRESSO DISTRUTTO']),
    mkA('centrale', 'CENTRALE OPERATIVA', '14,26,44', ['', 'LA CENTRALE TREMA', 'SCHERMI KO', 'CENTRALE DISTRUTTA']),
    mkA('amb', 'SALA EMERGENZA', '26,38,40', ['', 'LA SALA TREMA', 'LA SALA CEDE', 'SALA DISTRUTTA']),
    mkA('relax', 'SALA RELAX', '44,30,16', ['', 'LA SALA TREMA', 'LA SALA CEDE', 'SALA DISTRUTTA']),
    mkA('magazzino', 'MAGAZZINO DIVISE', '30,28,26', ['', 'IL MAGAZZINO TREMA', 'IL MAGAZZINO CEDE', 'MAGAZZINO DISTRUTTO'])
];
let AR = ARENAS[0], BG = new Image(), BGD = new Image(); const BGC = {};
function arImg(a, d) { const k = d ? 'imgD' : 'img'; if(!a[k]) { a[k] = new Image(); a[k].src = d ? a.dsrc : a.src; } return a[k]; }
function setArena(a) { AR = a || ARENAS[0]; BG = arImg(AR); BGD = arImg(AR, 1); }
let LAST_AR = '';
function pickArena() { if(SEL.force) { const f = ARENAS.find(a => a.id === SEL.force); SEL.force = ''; if(f) { LAST_AR = f.id; return f; } } const l = ARENAS.filter(a => a.id !== LAST_AR); const a = l[Math.floor(Math.random() * l.length)]; LAST_AR = a.id; return a; }   // sempre a caso, mai lo stesso due volte di fila
function bgMap() { const k = Math.max((VW + 20) / BGW, (H + 20) / BGH), bw = BGW * k, bh = BGH * k; return { k, ox: (W - bw) / 2, oy: H + 10 - bh }; }
const mkArena = () => ({ stage: 0, deb: [], rubble: [], q: [], full: 0, layer: null });
function arenaLevel() { if(!R || !R.arena) return 0; const [a, b] = R.f; return Math.min(1, ((R.dmgBase || 0) + 200 - a.hp - b.hp) / 330); }
function reveal(A, x, y, r) {   // apre una chiazza di danno (x, y sullo schermo; r in pixel dello schermo)
    if(A.full >= 1 || !BGD.complete || !BGD.naturalWidth) return;
    if(!A.layer) { A.layer = document.createElement('canvas'); A.layer.width = BGW; A.layer.height = BGH; }
    const c = A.layer.getContext('2d'), m = bgMap(), bx = (x - m.ox) / m.k, by = (y - m.oy) / m.k, fl = by > 515, R0 = r / m.k, n = 22, pts = [];
    let q = .8; for(let i = 0; i < n; i++) { q = Math.max(.55, Math.min(1.15, q + (Math.random() - .5) * .42)); const a = i / n * TAU; pts.push([Math.cos(a) * R0 * q * (fl ? 1.5 : 1), Math.sin(a) * R0 * q * (fl ? .42 : 1)]); }
    [[1.1, .22], [1.05, .3], [1, .5], [.95, 1]].forEach(([s, al]) => { c.save(); c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(bx + p[0] * s, by + p[1] * s) : c.moveTo(bx + p[0] * s, by + p[1] * s)); c.closePath(); c.clip(); c.globalAlpha = al; c.drawImage(BGD, 0, 0, BGW, BGH); c.restore(); });
    c.save(); c.lineCap = 'round'; c.strokeStyle = 'rgba(12,12,14,.42)';   // crepe sottili che partono dal bordo
    for(let i = 0; i < 6; i++) { const p = pts[(Math.random() * n) | 0], a = Math.atan2(p[1], p[0]); let px = bx + p[0], py = by + p[1]; c.lineWidth = 1.3; c.beginPath(); c.moveTo(px, py); for(let j = 0; j < 4; j++) { px += Math.cos(a + (Math.random() - .5) * 1.1) * R0 * .16; py += Math.sin(a + (Math.random() - .5) * 1.1) * R0 * .16 * (fl ? .4 : 1); c.lineTo(px, py); } c.stroke(); }
    c.restore();
}
function debris(A, x, y, n, dir) {   // calcinacci: pezzi irregolari che cadono, rimbalzano poco e restano a terra
    for(let i = 0; i < n; i++) { const r = 2 + Math.random() * Math.random() * 9, nv = 5 + (Math.random() * 3 | 0), sh = []; for(let k = 0; k < nv; k++) { const a = k / nv * TAU, rr = r * (.6 + Math.random() * .5); sh.push([Math.cos(a) * rr, Math.sin(a) * rr * .8]); }
        A.deb.push({ x: x + (Math.random() - .5) * 50, y: y + (Math.random() - .5) * 40, vx: (Math.random() - .5) * 170 + (dir || 0) * 60, vy: -60 - Math.random() * 130, r, sh, bn: 0, rot: Math.random() * 6, vr: (Math.random() - .5) * 9, c: ['#8d8f92', '#a39c92', '#c2bdb4', '#75706a'][i % 4] }); }
}
function arenaHit(x, y, k) {   // colpo che arriva all'ambiente: parete, vetri o pavimento
    const A = R && R.arena; if(!A) return; const L = arenaLevel();
    reveal(A, x, y, (22 + 40 * k) * (.8 + L * 1.1)); debris(A, x, Math.min(y, FLOOR - 10), Math.round(2 + 5 * k)); dust(x, y, Math.round(2 + 3 * k)); noise(.12 + .14 * k, .16 + .2 * k);
}
function arenaStep(dt) {
    const A = R.arena, L = arenaLevel(), st = L >= .8 ? 3 : L >= .52 ? 2 : L >= .26 ? 1 : 0;
    if(st > A.stage) {
        A.stage = st; shake(8, .45); noise(.5, .45); beep(48, .6, 'sine', .2, 28); vib([40, 30, 80]); R.arMsg = { t: AR.tr[st], at: performance.now() };
        const n = [0, 2, 4, 0][st]; for(let i = 0; i < n; i++) { const x = -VX + 60 + Math.random() * (VW - 120); reveal(A, x, 90 + Math.random() * (FLOOR - 60), 70 + st * 34); debris(A, x, 40, 6); dust(x, 120, 4); }
        if(st === 3) { A.full = .001; for(let i = 0; i < 6; i++) { const x = -VX + Math.random() * VW; debris(A, x, 30, 6); dust(x, 80 + Math.random() * 260, 6); } }
    }
    if(A.full && A.full < 1 && BGD.complete && BGD.naturalWidth) {   // crollo finale: in mezzo secondo tutto l'ambiente è quello danneggiato
        if(!A.layer) reveal(A, W / 2, 200, 60); A.full = Math.min(1, A.full + dt * 1.8); const c = A.layer.getContext('2d'); c.globalAlpha = A.full >= 1 ? 1 : .16; c.drawImage(BGD, 0, 0, BGW, BGH); c.globalAlpha = 1; }
    if(A.stage >= 2 && Math.random() < dt * .8) debris(A, -VX + Math.random() * VW, 0, 1);   // ogni tanto cade ancora qualcosa
    A.deb = A.deb.filter(d => {
        d.vy += GRAV * .7 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.rot += d.vr * dt;
        const gy = FLOOR - 4 + (d.r * 7 % 22); if(d.y < gy) return true;
        if(!d.bn && d.r > 3) { d.bn = 1; d.y = gy; d.vy *= -.26; d.vx *= .5; d.vr *= -.5; return true; }
        d.y = gy; A.rubble.push(d); if(A.rubble.length > 60) A.rubble.shift(); return false;
    });
}
function drawChunk(ctx, d) {
    ctx.save(); ctx.translate(d.x, d.y); ctx.rotate(d.rot); ctx.beginPath(); d.sh.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fillStyle = d.c; ctx.fill();
    const g = ctx.createLinearGradient(0, -d.r, 0, d.r); g.addColorStop(0, 'rgba(255,255,255,.2)'); g.addColorStop(1, 'rgba(0,0,0,.45)'); ctx.fillStyle = g; ctx.fill(); ctx.restore();
}
function drawArenaBack(ctx) {
    const A = R.arena, m = bgMap(); if(A.layer) ctx.drawImage(A.layer, m.ox, m.oy, BGW * m.k, BGH * m.k);
    A.rubble.forEach(d => { ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(d.x + 1, d.y + d.r * .5, d.r * 1.1, d.r * .3, 0, 0, TAU); ctx.fill(); drawChunk(ctx, d); });
}
function iceBreak(f) { sparks(f.x, f.y - 140 * SC, 16, ['#e0f2fe', '#bfe3f5', '#fff']); noise(.2, .35); beep(1900, .12, 'triangle', .05, 700); }
// artigliate profonde: sfregi sul colpito e sangue che cola dai bordi dello schermo
// fulmine a zig-zag (viola con il cuore bianco)
function bolt(ctx, x0, y0, x1, y1, w) {
    const n = 6, pts = [[x0, y0]], dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    for(let i = 1; i < n; i++) { const k = i / n, o = (Math.random() - .5) * L * .28; pts.push([x0 + dx * k + nx * o, y0 + dy * k + ny * o]); }
    pts.push([x1, y1]);
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.shadowColor = '#a855f7'; ctx.shadowBlur = 14;
    [[w * 2.6, 'rgba(168,85,247,.55)'], [w, '#f5f3ff']].forEach(([lw, c]) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); });
    ctx.restore();
}
// colpito dal pugno del temporale: un fulmine cade dal cielo sull'avversario
function zapFx(d) {
    if(!R) return; d.zap = 1.1; R.zaps = (R.zaps || []).concat([{ f: d, t: .55 }]);
    sparks(d.x, d.y - 150 * SC, 30, ['#f5f3ff', '#c4b5fd', '#a855f7', '#fff']); say(d, 'FULMINATO', '#c4b5fd');
    noise(.5, .8); beep(70, .6, 'sawtooth', .12, 35); later(() => beep(1600, .2, 'square', .05, 300), 60);
}
function drawZaps(ctx, dt) {
    if(!R.zaps || !R.zaps.length) return;
    R.zaps = R.zaps.filter(z => (z.t -= dt) > 0);
    R.zaps.forEach(z => { const x = z.f.x, top = -60; for(let i = 0; i < 2; i++) bolt(ctx, x + (Math.random() - .5) * 140, top, x + (Math.random() - .5) * 30, z.f.y - 120 * SC, 5 - i * 2);
    });
}
function bloodFx(a, d) {
    const drips = [], P = (side, n) => { for(let i = 0; i < n; i++) drips.push({ side, pos: Math.random(), w: 3 + Math.random() * 7, max: side === 0 ? .18 + Math.random() * .45 : .12 + Math.random() * .4, spd: .05 + Math.random() * .09, dl: Math.random() * 1.4 }); };
    P(0, 26); P(1, 10); P(2, 10);
    R.blood = { t: 0, drips };
    (R.slash = R.slash || []).push({ x: d.x, y: d.y - 150 * SC, fc: a.face, t: 0 });
    R.big = null; shake(10, .35); noise(.3, .5); beep(90, .35, 'sawtooth', .1, 40); vib([40, 30, 80]);
    for(let i = 0; i < 28; i++) R.parts.push({ x: d.x, y: d.y - 150 * SC + (Math.random() - .5) * 80, vx: a.face * (80 + Math.random() * 360), vy: -200 + Math.random() * 260, life: .7, max: .7, ty: 'spark', col: i % 3 ? '#b91c1c' : '#ef4444', sz: 3 });
}
function drawSlash(ctx, dt) {
    R.slash = (R.slash || []).filter(q => { q.t += dt; if(q.t > 1.6) return false; const al = Math.min(1, (1.6 - q.t) / .8);
        ctx.save(); ctx.lineCap = 'round'; ctx.globalAlpha = al; ctx.shadowColor = '#7f1d1d'; ctx.shadowBlur = 10;
        for(let i = 0; i < 3; i++) { const x0 = q.x + (i - 1) * 26 * SC * q.fc, y0 = q.y - 80 * SC + i * 6, x1 = x0 - q.fc * 30 * SC, y1 = y0 + 170 * SC; ctx.strokeStyle = '#450a0a'; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(x0 + q.fc * 22 * SC, (y0 + y1) / 2, x1, y1); ctx.stroke(); ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 5; ctx.stroke(); }
        ctx.restore(); return true; });
}
function drawBlood(ctx, dt) {
    const B = R.blood; if(!B) return; B.t += dt;
    const al = Math.min(1, B.t / .35) * (B.t > 5 ? Math.max(0, 1 - (B.t - 5) / 1.8) : 1); if(al <= 0) { if(B.t > 7) R.blood = null; return; }
    ctx.save(); ctx.globalAlpha = al;
    const t = Math.min(1, B.t / 1.2), e = 46 + 26 * t;
    [[0, 0, 0, e], [0, H, 0, H - e], [0, 0, e, 0], [VW, 0, VW - e, 0]].forEach(([x0, y0, x1, y1]) => { const g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, 'rgba(90,0,8,.45)'); g.addColorStop(1, 'rgba(127,0,10,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, VW, H); });
    ctx.lineCap = 'round';
    B.drips.forEach(d => {
        const k = Math.max(0, B.t - d.dl); if(k <= 0) return; const L = Math.min(d.max, d.spd * k * (1 + Math.min(1, k) * .5)) * (d.side === 0 ? H : VW * .6);
        let x, y, x2, y2; if(d.side === 0) { x = d.pos * VW; y = 0; x2 = x; y2 = L; } else if(d.side === 1) { x = 0; y = d.pos * H * .7; x2 = L * .35; y2 = y + L * .8; } else { x = VW; y = d.pos * H * .7; x2 = x - L * .35; y2 = y + L * .8; }
        ctx.strokeStyle = '#8b0010'; ctx.lineWidth = d.w; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke();
        ctx.fillStyle = '#b91c1c'; ctx.beginPath(); ctx.arc(x2, y2, d.w * .85, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(254,202,202,.55)'; ctx.beginPath(); ctx.arc(x2 - d.w * .25, y2 - d.w * .25, d.w * .25, 0, 7); ctx.fill();
    });
    ctx.restore();
}
// ═══════════════════════════════════════════════════════════════════════════
function camera(ctx, dt) {   // da ripresa sportiva: segue piano, si avvicina poco
    const [a, b] = R.f, C = R.cam = R.cam || { x: VX + W / 2, y: H / 2, z: 1 }, dist = Math.abs(a.x - b.x);
    let tz = 1 + Math.max(0, (330 - dist) / 330) * .11 + (R.zoom || 0) * 1.5; if(R.ph !== 'fight' && R.ph !== 'ko') tz = 1;
    tz = Math.max(1, Math.min(1.16, tz)); C.z += (tz - C.z) * Math.min(1, dt * 2.4);
    C.x += (VX + (a.x + b.x) / 2 - C.x) * Math.min(1, dt * 2.6); C.y += (H / 2 + 24 - C.y) * Math.min(1, dt * 2.6);
    const hw = VW / 2 / C.z, hh = H / 2 / C.z, cx = Math.max(hw, Math.min(VW - hw, C.x)), cy = Math.max(hh, Math.min(H - hh, C.y));
    ctx.translate(VW / 2, H / 2); ctx.scale(C.z, C.z); ctx.translate(-cx, -cy);
}
function draw(dt) {
    const cv = $r('rxCv'), ctx = cv.getContext('2d');
    ctx.setTransform(cv.width / VW, 0, 0, cv.height / H, 0, 0);
    ctx.save();
    if(R.shT > 0) ctx.translate((Math.random() - .5) * R.shA, (Math.random() - .5) * R.shA);
    camera(ctx, dt); if(R.zoom > .001) R.zoom = Math.max(0, R.zoom - dt * .1);
    let cutE = 0, cutF = null;
    if(R.cut) {   // primo piano sul lottatore che evolve
        const t = R.cut.t; cutF = R.cut.f; cutE = t < .7 ? (t / .7) * (t / .7) * (3 - 2 * (t / .7)) : t > EVO_T - .5 ? Math.max(0, (EVO_T - t) / .5) : 1;
        const z = 1 + .45 * cutE, px = VX + cutF.x, py = cutF.y - 118 * SC, cx = px + (VW / 2 - px) * cutE, cy = py + (H * .5 - py) * cutE;
        ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-px, -py);
    }
    ctx.translate(VX, 0);
    // sfondo preparato UNA volta su una tela della misura dello schermo
    const cvEl = ctx.canvas, rdy = BG.complete && BG.naturalWidth ? 1 : 0, key = VW + 'x' + H + '|' + cvEl.width + 'x' + cvEl.height + '|' + BG.src + '|' + rdy;
    if(!BGC.cv || BGC.key !== key) {
        BGC.key = key; BGC.cv = BGC.cv || document.createElement('canvas'); BGC.cv.width = cvEl.width; BGC.cv.height = cvEl.height;
        const c = BGC.cv.getContext('2d'); c.setTransform(cvEl.width / VW, 0, 0, cvEl.height / H, 0, 0); c.translate(VX, 0);
        if(rdy) { const m = bgMap(); c.drawImage(BG, m.ox, m.oy, BGW * m.k, BGH * m.k); } else { c.fillStyle = '#20262e'; c.fillRect(-VX, 0, VW, H); }
    }
    ctx.drawImage(BGC.cv, -VX, 0, VW, H);
    if(R.arena) { const sdt = R.stop > 0 || R.cut ? 0 : dt * GS * (R.slowT > 0 ? R.slow : 1); arenaStep(sdt); drawArenaBack(ctx); }
    const order = R.f.slice().sort((a, b) => (ATK(a.act) ? 1 : 0) - (ATK(b.act) ? 1 : 0));
    if(cutF) {
        order.filter(f => f !== cutF).forEach(f => drawFighter(ctx, f, dt));
        ctx.fillStyle = `rgba(6,4,8,${.62 * cutE})`; ctx.fillRect(-VX - 400, -400, VW + 800, H + 800);
        drawFighter(ctx, cutF, dt);
    } else order.forEach(f => drawFighter(ctx, f, R.stop > 0 ? dt * .25 : dt));
    R.f.forEach(f => drawProj(ctx, f));
    drawSlash(ctx, dt); drawZaps(ctx, dt); drawParts(ctx, dt);
    if(R.arena) R.arena.deb.forEach(d => drawChunk(ctx, d));
    // la luce dell'ambiente cade anche sui lottatori: velo del colore della stanza e bordi più scuri
    if(!BGC.vg || BGC.vk !== key) { BGC.vk = key; BGC.vg = ctx.createRadialGradient(W / 2, H * .5, H * .35, W / 2, H * .5, VW * .62); BGC.vg.addColorStop(0, `rgba(${AR.tint},.10)`); BGC.vg.addColorStop(1, `rgba(${AR.tint},.55)`); }
    ctx.fillStyle = BGC.vg; ctx.fillRect(-VX - 60, -60, VW + 120, H + 120);
    ctx.restore();
    if(R.tip > 0 && R.ph === 'fight') R.tip -= dt;
    ctx.save(); ctx.translate(VX, 0); drawHud(ctx); if(R.arMsg && performance.now() - R.arMsg.at < 1500 && R.ph === 'fight') tx(ctx, R.arMsg.t, 320, R.tip > 0 ? 112 : 84, 17, '#ffd9c2', 'center', 800); ctx.restore();
    drawBlood(ctx, dt);
    if(R.cut) {   // bande da film e didascalia
        const t = R.cut.t, e = Math.min(1, t / .5, (EVO_T - t) / .4), bh = H * .13 * Math.max(0, e); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, VW, bh); ctx.fillRect(0, H - bh, VW, bh);
        const cap = t < 1.6 ? 'QUALCOSA STA CAMBIANDO…' : t < 2.9 ? 'EVOLUZIONE' : (R.cut.f.ch.nick || '') + (isSav(R.cut.f) ? ' TEMPESTA' : isBia(R.cut.f) ? ' RETTILE' : isGio(R.cut.f) ? ' SUPER FORZA' : isMic(R.cut.f) ? ' GOMMA UMANA' : ' DEMONE');
        tx(ctx, cap, VW / 2, H - bh - 16, 24, '#ffd9d2', 'center', 800);
    }
    const sb = $r('rxSup'); if(sb) sb.classList.toggle('full', R.me.en >= 100);
    const eb = $r('rxEvo'); if(eb) eb.style.display = canEvo(R.me) ? 'block' : 'none';
}

// ═══════════════════════════════════════════════════════════════════════════
// INCONTRO: round, tempo, computer
// ═══════════════════════════════════════════════════════════════════════════
function fit() {
    const cv = $r('rxCv'); if(!cv || !R) return;
    const land = innerWidth > innerHeight * 1.05, dpr = Math.min(2, devicePixelRatio || 1);
    document.documentElement.classList.toggle('rx-land', land);
    let w, h;
    if(land) {   // telefono in orizzontale: tutto lo schermo è il garage (arena larga uguale per tutti, ai lati si vede solo lo sfondo); i comandi stanno SOPRA il gioco
        H = 480; SC = 1; VW = Math.max(850, 480 * innerWidth / innerHeight); VX = (VW - 640) / 2; w = innerWidth; h = w * 480 / VW;
        if(h > innerHeight) { h = innerHeight; w = h * VW / 480; }
    } else {   // in verticale il garage si allunga verso l'alto (fino a 640 × 640) per usare lo schermo; i comandi restano sotto
        const pad = 220, avail = innerHeight - pad; w = Math.min(innerWidth, avail * 4 / 3, 760);
        H = Math.round(Math.max(480, Math.min(640, 640 * avail / w))); SC = 1 + (H - 480) / 480 * .9; VW = 640; VX = 0; h = w * H / VW;
    }
    if(R.warn) { R.warn.remove(); R.warn = null; }
    if(!land) { const q = R.warn = document.createElement('div'); q.className = 'rx-rotwarn'; q.innerHTML = '<div class="rx-ph">📱</div><b>RUOTA IL TELEFONO</b><span>MORTAL PS si gioca in orizzontale</span>'; $r('rxPlay').appendChild(q); }
    FLOOR = H - 34;
    cv.style.width = w + 'px'; cv.style.height = h + 'px'; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    if(R) R.f.forEach(f => { if(f.y > FLOOR - 1 || f.y > FLOOR) f.y = FLOOR; });
}
// la partita parte sempre in orizzontale: si prova a bloccare lo schermo (tutto schermo + blocco), se non si può compare l'invito a ruotare il telefono
const isLand = () => innerWidth >= innerHeight * 1.05;
async function lockLand() {
    try { const el = document.documentElement; if(!document.fullscreenElement && el.requestFullscreen) await el.requestFullscreen(); } catch(e) {}
    try { if(screen.orientation && screen.orientation.lock) await screen.orientation.lock('landscape'); } catch(e) {}
}
async function waitMusic() {   // il combattimento parte solo col brano di Mortal già scaricato (al massimo 20 s)
    if(FM.ready) return;
    const w = document.createElement('div'); w.className = 'rx-rotwarn'; w.innerHTML = '<b>CARICO LA MUSICA…</b><span>solo la prima volta</span>'; document.body.appendChild(w);
    await Promise.race([loadFightMusic(), new Promise(r => setTimeout(r, 20000))]); w.remove();
}
async function gateLand(fn) {
    if(!isLand()) await Promise.race([lockLand(), new Promise(r => setTimeout(r, 900))]); else lockLand();
    await new Promise(r => setTimeout(r, 250));
    if(isLand()) { await waitMusic(); return fn(); }
    const w = document.createElement('div'); w.className = 'rx-rotwarn';
    w.innerHTML = '<div class="rx-ph">📱</div><b>RUOTA IL TELEFONO</b><span>MORTAL PS si gioca in orizzontale</span><button class="rx-go" id="rxRotNo">ANNULLA</button>';
    document.body.appendChild(w); let done = 0;
    const end = go => { if(done) return; done = 1; clearInterval(iv); removeEventListener('resize', chk); w.remove(); if(go) waitMusic().then(fn); };
    const chk = () => { if(isLand()) end(true); }; const iv = setInterval(chk, 200); addEventListener('resize', chk);
    w.querySelector('#rxRotNo').onclick = () => end(false);
}
function begin(opt) {
    ui(); $r('rxSel').classList.add('hide'); $r('rxPlay').classList.remove('hide'); $r('rissa').classList.remove('hide');
    const a = mkFighter(opt.c0, 0), b = mkFighter(opt.c1, 1);
    R = { f: [a, b], me: opt.meSide ? b : a, foe: opt.meSide ? a : b, cpu: opt.cpu, lvl: SEL.lvl, gym: opt.gym ? 1 : 0, net: opt.net || null, parts: [], ph: 'intro', round: 1, time: ROUND_S, shA: 0, shT: 0, stop: 0,
        zoom: 0, tip: 0, slow: 1, slowT: 0, big: null, last: performance.now(), raf: 0, ai: { t: 0 }, counted: !isOver(), t0: Date.now(), timers: [], hitP: [], remoteCheck: true, dmgBase: 0 };
    if(!BODY[a.ch.id] && !BODY[b.ch.id] && a.gc === b.gc) b.gc = (b.gc + 1) % GEN_COL.length;   // due divise uguali: la seconda cambia colore
    if(turnoRule() === 'min') { const sh = myShiftNow(); if(sh) { R.sh = sh; R.lim = Math.max(0, turnoMin() * 60000 - turnoUsed(sh.k)); } }
    if(R.counted) ensureStarted();
    $r('home').classList.add('hide'); fit(); setArena(opt.arena || pickArena()); R.arena = mkArena(); $r('rxGym').style.display = R.gym ? 'block' : 'none'; $r('rxGym').textContent = 'MANICHINO: ' + GYM[0];
    if(FM.ready) {   // prima dello scontro: riconoscimento all'autore del brano (e basta musica di scelta)
        musicStop();
        const c = document.createElement('div'); c.className = 'rx-credit';
        c.innerHTML = '<small>MUSICA DEL COMBATTIMENTO</small><b>MORTAL KOMBAT THEME</b><span>THE IMMORTALS · «TECHNO SYNDROME»</span><i>© I DIRITTI SONO DEI LORO AUTORI · USATA SENZA SCOPO DI LUCRO</i>';
        $r('rxCv').parentNode.appendChild(c); setTimeout(() => c.remove(), 2700);
    }
    if(FM.ready && !opt.net) { R.ph = 'wait'; later(() => roundIntro(), 2600); } else roundIntro();
    R.raf = requestAnimationFrame(loop);
}
function later(fn, ms) { const r = R; const t = setTimeout(() => { if(R === r) fn(); }, ms); R.timers.push(t); }
function bigTxt(t, col, sub, sz) { R.big = { t, col, sub, sz, at: performance.now() }; }
function roundIntro() {
    const [a, b] = R.f;
    if(R.arena && R.roundDone !== R.round) { R.roundDone = R.round; if(R.round > 1) R.dmgBase += Math.max(0, 200 - a.hp - b.hp); }   // i danni al garage restano tra un round e l'altro
    [a, b].forEach((f, i) => Object.assign(f, { x: i ? W - 170 : 170, y: FLOOR, vx: 0, vy: 0, hp: 100, hpShow: 100, act: 'idle', at: 0, stun: 0, tm: 0, ko: false, lie: 0, proj: [], q: '', qk: '', bf: null, msg: null, evo: false, evoT: 0, frz: 0, blN: 0, zpN: 0, ppN: 0, zap: 0, en: Math.min(f.en || 0, 50), fa: 100, faMax: 100, dz: [0, 0, 0], dzK: 0, cmb: 0, combo: 0 })); if(R.round === 1) R.tip = 9; R.blood = null; R.slash = []; R.zaps = [];
    R.time = ROUND_S; R.ph = 'intro';
    const last = a.wins === WIN_ROUNDS - 1 && b.wins === WIN_ROUNDS - 1;
    bigTxt(last ? 'ULTIMO ROUND' : 'ROUND ' + R.round, '#ffd23f', a.ch.nick + ' VS ' + b.ch.nick, last ? 30 : 40);
    const file = FM.ready;   // con il brano vero: parte da capo a ogni round e il VIA! scatta a 3 s, dopo il gong
    musicStop(); if(file) { try { FM.el.currentTime = 0; } catch(e) {} if(SND) musicPlay('mpsFight'); } else gong();
    later(() => { bigTxt('VIA!', '#f97316', '', 54); if(!file) beep(880, .3, 'square', .08); R.ph = 'fight'; if(SND && !file) musicPlay('mpsFight'); later(() => { R.big = null; }, 700); }, file ? 3000 : 1700);
}
function roundEnd(why) {
    if(R.ph !== 'fight' || R.gym) return;
    const [a, b] = R.f; R.ph = 'ko';
    let w = a.hp === b.hp ? null : a.hp > b.hp ? a : b;
    if(why === 'ko') { bigTxt('K.O.!', '#ef4444', '', 64); R.slow = .35; R.slowT = 1.1; jg('over'); vib([80, 40, 160]); }
    else { bigTxt('TEMPO!', '#ffd23f', '', 48); beep(440, .5, 'square', .07); }
    if(w) w.wins++;
    if(R.net && !R.net.host) return;   // online il risultato lo decide chi ha creato la sfida
    later(() => afterRound(w), 2200);
}
function afterRound(w) {
    const [a, b] = R.f;
    if(R.net && R.net.host) netSend(snap(), true);
    if(a.wins >= WIN_ROUNDS || b.wins >= WIN_ROUNDS) return matchEnd();
    bigTxt(w ? 'VINCE ' + w.ch.nick : 'PAREGGIO', w === R.me ? '#4ade80' : '#f87171', '', 26);
    later(() => { R.round++; roundIntro(); if(R.net && R.net.host) netSend(snap(), true); }, 1500);
}
function matchEnd() {
    if(R.ph === 'over') return;
    const [a, b] = R.f, w = a.wins > b.wins ? a : b, meWon = w === R.me;
    R.ph = 'over'; R.big = null;
    if(R.net && R.net.host) netSend(snap(), true);
    bigTxt(meWon ? 'HAI VINTO!' : 'HAI PERSO', meWon ? '#4ade80' : '#f87171', 'VINCE ' + w.ch.nick, 40);
    jg(meWon ? 'record' : 'over');
    // punti per il Derby: contro il computer round vinti + vita rimasta; online la vittoria vale di più
    const score = R.net ? (meWon ? 500 : R.me.wins * 100) : R.me.wins * 200 + (meWon ? 300 + Math.round(R.me.hp * 2) : 0);
    recordForza(R.net ? (R.net.host ? [[a.ch.id, w === a], [b.ch.id, w === b]] : []) : [[R.me.ch.id, meWon]]);   // classifica: online lo scrive chi ha creato la sfida, contro il computer conta solo chi gioca
    later(() => finish(score, meWon), 2600);
}
function finish(score, meWon) {
    const r = R, counted = r.counted && !isOver() && (!window.DC || DC.counts(3, !!r.net));   // 21/12: punti solo online e con gettone d'ORO
    saveGame(3, score, counted);
    stopLoop(); netClose();
    showSheet(`<div class="res"><h3 class="go">${meWon ? 'HAI VINTO' : 'HAI PERSO'}</h3>
        <div class="big" style="color:${TEAM[ME.t].color}">${fmt(score)}</div>
        <p>${counted ? (score > 0 ? `+${fmt(score)} punti agli <b>${TEAM[ME.t].up}</b>` : 'Nessun punto questa volta') : OSPITE ? (r.net ? ospMsg() : 'Contro il computer è allenamento: in classifica entra la <b>SFIDA ONLINE</b>.') : isOver() ? 'Sfida finita: i punti non contano' : !r.net ? 'Contro il computer è allenamento: i punti contano solo nella <b>SFIDA ONLINE</b> con un gettone d’<b>ORO</b>.' : 'Gettone d’<b>ARGENTO</b>: allenamento. Per i punti serve un gettone d’<b>ORO</b>.'}</p>
        <div class="st"><div><b>${r.me.wins}</b>round vinti</div><div><b>${r.foe.wins}</b>round persi</div><div><b>${r.round}</b>round</div></div>
        <p class="credit" style="font-family:var(--px);font-size:.6rem;margin-top:6px">GETTONI ${String(CRED).padStart(2, '0')}</p>
        <button class="btn sec" id="rxCoin">🪙 INSERISCI GETTONE</button>
        <button class="btn" id="rxAgain" style="margin-top:8px">${r.net ? 'TORNA IN SALA' : 'RIVINCITA'}</button><button class="btn sec" id="rxMenu">MENU</button></div>`, () => close());
    if(window.calmSheet) calmSheet();   // chi sta ancora premendo pugni e calci non salta il punteggio
    $r('rxCoin').onclick = () => insertCoin();
    $r('rxAgain').onclick = () => { if(!gateOk()) return; if(!useCoin(3)) return; closeSheet(); if(r.net) openSala(); else begin({ c0: r.f[0].ch, c1: r.f[1].ch, cpu: true, gym: r.gym, arena: pickArena() }); };
    $r('rxMenu').onclick = () => { closeSheet(); close(); };
}

// ═══════════════════════════════════════════════════════════════════════════
// CLASSIFICA DEI PIÙ FORTI (richiesta di Mat 19/12): vittorie e sconfitte per personaggio, salvate in derby118/forza
// ═══════════════════════════════════════════════════════════════════════════
const forzaRef = () => REF.parent.doc(DOC_ID === 'sfida' ? 'forza' : DOC_ID + '_forza');
async function recordForza(list) {
    const c = {}; let any = false;
    try {
        await fb(); const inc = firebase.firestore.FieldValue.increment;
        list.forEach(([id, won]) => { if(!/^f\w+$/.test(String(id))) return; c[id] = { [won ? 'w' : 'l']: inc(1) }; any = true; });
        if(any) await forzaRef().set({ c }, { merge: true });
    } catch(e) { console.warn('Derby: classifica non salvata', e && (e.code || e.message)); }
}
async function showRank() {
    ui(); const S = $r('rxSel'); SEL.step = 'rank';
    $r('rissa').classList.remove('hide'); $r('rxPlay').classList.add('hide'); S.classList.remove('hide');
    const head = `<div class="rx-h"><button class="rx-back" onclick="RISSA.back()">◀ INDIETRO</button><b>MORTAL PS</b><span></span></div><div class="rx-t">CLASSIFICA DEI PIÙ FORTI<small>vittorie e sconfitte di ogni personaggio</small></div>`;
    S.scrollTop = 0; S.innerHTML = head + '<p class="rx-wait">CARICO…</p>';
    let c = LS.get('derby118_forza', {});
    try { await fb(); const d = await forzaRef().get(); c = (d.exists && d.data().c) || {}; LS.set('derby118_forza', c); } catch(e) {}
    if(SEL.step !== 'rank') return;
    const ro = ROSTER().map(ch => { const s = c[ch.id] || {}, w = s.w || 0, l = s.l || 0; return { ch, w, l, n: w + l, p: (w + 1) / (w + l + 2) }; });
    const played = ro.filter(x => x.n > 0).sort((a, b) => b.p - a.p || b.w - a.w || a.l - b.l), rest = ro.filter(x => !x.n);
    const medal = i => ['🥇', '🥈', '🥉'][i] || (i + 1);
    S.scrollTop = 0; S.innerHTML = head + (played.length ? `<ol class="rx-rk">${played.map((x, i) => `<li class="${i < 3 ? 'top' : ''}"><b>${medal(i)}</b><img src="${esc(x.ch.img)}" alt=""><span>${esc(x.ch.nick)}</span><small>${x.w}V · ${x.l}S<br>${Math.round(x.w * 100 / x.n)}%</small></li>`).join('')}</ol>` : '<p class="rx-wait">ANCORA NESSUN INCONTRO: VINCI IL PRIMO!</p>')
        + (rest.length ? `<p class="rx-rest">Non ancora in classifica: ${rest.map(x => esc(x.ch.nick)).join(', ')}</p>` : '');
}
function stopLoop() {
    if(!R) return; cancelAnimationFrame(R.raf); R.timers.forEach(clearTimeout); R.timers = [];
    if(R.sh && !R.acc) { R.acc = true; turnoAdd(R.sh.k, Date.now() - R.t0); }
}
function quit(silent) {
    if(R && R.ph !== 'over' && !silent && !confirmQuit()) return;
    if(R && R.net) netSend({ bye: 1 }, true);
    stopLoop(); netClose(); R = null; close();
    try { if(document.fullscreenElement) document.exitFullscreen(); if(screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); } catch(e) {}
}
function confirmQuit() { return true; }
function close() {
    if(R && R.net && R.ph !== 'over') netSend({ bye: 1 }, true);
    stopLoop(); netClose(); salaClose(); R = null;
    const el = $r('rissa'); if(el) el.classList.add('hide');
    $r('home').classList.remove('hide'); if(SND) musicPlay('menu'); renderAll(); conShow('menu');
}
function loop(now) {
    if(!R) return;
    let dt = Math.min(.05, (now - R.last) / 1000); R.last = now;
    const raw = dt;
    R.shT -= raw; if(R.shT <= 0) R.shA = 0; 
    if(R.slowT > 0) { R.slowT -= raw; dt *= R.slow; }
    if(R.stop > 0) { R.stop -= raw; dt = 0; }
    if(R.cut) {   // scena dell'evoluzione: tutto fermo, la telecamera sul lottatore
        const c = R.cut; c.t += raw; dt = 0; c.f.evoT = Math.max(0, EVO_T - c.t);
        if(c.t >= EVO_T) { c.f.evoT = 0; c.f.act = 'idle'; R.cut = null; }
    }
    if(R.warn && !R.net) dt = 0;   // telefono in verticale: contro il computer si ferma tutto
    dt *= GS;
    if(dt > 0) {
        if(R.cpu && R.ph === 'fight') { cpuThink(R.foe, raw); if(R.auto) cpuThink(R.me, raw); }   // R.auto: solo per le prove, gioca da solo
        R.f.forEach(f => stepFighter(f, dt));
        // non si passano attraverso
        const [a, b] = R.f, d = b.x - a.x;
        if(Math.abs(d) < 74 * SC && Math.abs(a.y - b.y) < 150 * SC && !a.ko && !b.ko && a.act !== 'dn' && b.act !== 'dn') { const push = (74 * SC - Math.abs(d)) / 2 * (d >= 0 ? 1 : -1); if(!R.net || true) { a.x -= push; b.x += push; } }
        R.f.forEach(f => stepProj(f, dt));
        if(R.ph === 'fight') {
            if(!R.gym && (!R.net || R.net.host)) { R.time -= dt; if(R.time <= 0) roundEnd('time'); }
            if(R.f.some(f => f.ko)) roundEnd('ko');
        }
        if(R.net) netTick(raw);
    } else if(R.net && R.cut) netTick(raw);
    if(R.sh && Date.now() - R.t0 >= R.lim && R.ph !== 'over') { R.f.forEach(f => f.wins = Math.max(f.wins, 0)); bigTxt('TEMPO IN TURNO FINITO', '#f87171', '', 16); R.ph = 'over'; later(() => finish(R.me.wins * 100, false), 1500); }
    draw(raw);
    R.raf = requestAnimationFrame(loop);
}
// ── il computer: guarda quello che fa l'avversario con un tempo di reazione umano, sceglie la guardia alta o bassa e punisce i colpi a vuoto ──
const LVL = ['FACILE', 'MEDIO', 'DIFFICILE'], GYM = ['FERMO', 'PARA SEMPRE', 'CONTRATTACCA'];
function cpuThink(f, dt) {
    const A = f.ai = f.ai || { t: 0 }, o = foeOf(f), I = f.in, L = R.gym ? 1 : f === R.me ? R.auto - 1 : R.lvl, react = [.42, .28, .17][L], grd = [.28, .55, .82][L], agg = [.4, .62, .82][L];
    const dx = o.x - f.x, dist = Math.abs(dx), dir = Math.sign(dx) || 1, go = d => { I.l = d < 0; I.r = d > 0; }, off = () => { I.l = I.r = I.blk = I.dn = false; };
    if(R.gym) {   // manichino della palestra
        f.hp = Math.min(100, f.hp + (f.stun > 0 || f.act === 'dn' ? 0 : 25 * dt)); o.hp = Math.min(100, o.hp + 25 * dt); o.en = 100; f.fa = Math.max(f.fa, 40); R.time = ROUND_S;
        if(!f.stun && f.act !== 'dn') f.dz = f.dz.map(v => Math.max(0, v - 6 * dt)); o.dz = o.dz.map(v => Math.max(0, v - 6 * dt)); f.faMax = o.faMax = 100;
        if(R.gym === 1) return off();
        if(R.gym === 2) { const lv = ATK(o.act) ? mvf(o, o.act).lv : ''; I.blk = true; I.dn = lv === 'l'; return; }
    }
    if(ATK(o.act) && o.atkId !== A.seen) { A.seen = o.atkId; A.rt = react * (.55 + Math.random() * .6); A.def = Math.random() < grd; }
    if(A.rt > 0) { A.rt -= dt; if(A.rt <= 0 && A.def && ATK(o.act) && dist < 200) { const lv = mvf(o, o.act).lv; off(); I.dn = lv === 'l' || lv === 't' || (lv === 'h' && L === 2 && Math.random() < .35); I.blk = lv !== 't' && !(lv === 'h' && I.dn); A.hold = .28; A.pun = 1; if(!(L === 2 && Math.random() < .12)) A.np = 1; } }
    if(A.np && guardOn(f)) { A.np = 0; f.blkT = -999; }   // la parata perfetta gli riesce di rado
    if(A.hold > 0) {
        A.hold -= dt; if(A.hold > 0 || (ATK(o.act) && o.at < mvf(o, o.act).st + mvf(o, o.act).ac && dist < 190)) return;
        off(); I.blkOff = -999; if(A.pun && ATK(o.act) && dist < 148 && Math.random() < agg) press(f, dist < 112 ? (Math.random() < .35 && L ? (I.dn = true, 'p') : 'p') : 'k'); I.dn = false; A.pun = 0; return;
    }
    A.t -= dt; if(A.t > 0) return; A.t = react * (.7 + Math.random() * .7);
    if(canEvo(f) && Math.random() < .5) { evolve(f); return; }
    if(ATK(f.act)) { if((f.act === 'p1' || f.act === 'p2') && Math.random() < agg) press(f, Math.random() < .7 ? 'p' : 'k'); else if(f.act === 'k' && Math.random() < agg * .5) press(f, 'k'); return; }
    off(); I.blkOff = -999; if(!free(f)) return;
    const inc = (o.proj || []).some(p => (f.x - p.x) * p.d > 0 && Math.abs(p.x - f.x) < 230);
    if(inc) { if(Math.random() < grd) { I.blk = true; A.hold = .3; } else if(Math.random() < .4) press(f, 'j'); return; }
    if(f.fa < 26) { if(dist < 170) { if(Math.random() < .4 && f.fa > 9) dash(f, -dir); else go(-dir); } else if(Math.random() < .4) I.blk = false; return; }   // riprende fiato
    if(f.en >= 100 && (mvf(f, 'sp').melee ? dist < 138 : dist > 180) && Math.random() < .5) { press(f, 's'); return; }
    const r = Math.random();
    if(o.act === 'dn' || o.act === 'up') { if(dist > 140) go(dir); else if(r < .3) go(-dir); return; }   // chi è a terra si aspetta
    if(dist > 172) { if(r < .62) go(dir); else if(r < .72) dash(f, dir); else if(r < .78) go(-dir); else if(r < .82) { go(dir); press(f, 'j'); later(() => press(f, 'k'), 260); } return; }
    if(r > agg) { if(r < agg + .16) go(-dir); else if(Math.random() < grd) { I.blk = true; I.dn = Math.random() < .25; A.t = .25 + Math.random() * .3; } return; }
    if(dist > 116) { const q = Math.random(); if(q < .42) press(f, 'k'); else if(q < .6) { I.dn = true; press(f, 'k'); I.dn = false; } else if(q < .75) { go(dir); press(f, 'k'); } else go(dir); return; }
    const q = Math.random();   // da vicino varia: jab, montante, spazzata, presa se l'altro para troppo
    if(guardOn(o) && !low(o) && q < .3 + L * .12) { I.blk = true; press(f, 'p'); I.blk = false; }
    else if(q < .58) press(f, 'p'); else if(q < .7) { I.dn = true; press(f, 'p'); I.dn = false; } else if(q < .84) { I.dn = true; press(f, 'k'); I.dn = false; } else press(f, 'k');
}

// ═══════════════════════════════════════════════════════════════════════════
// ONLINE: la sala (chi è libero) e l'incontro a due
// ═══════════════════════════════════════════════════════════════════════════
const SALA = { un: null, hb: 0, list: {}, inv: null, wait: null };
const salaRef = () => REF.parent.doc(DOC_ID === 'sfida' ? 'sala' : DOC_ID + '_sala');
const myKey = () => pKey(ME.t, ME.n);
async function openSala() {
    ui(); $r('rissa').classList.remove('hide'); $r('rxPlay').classList.add('hide'); $r('rxSel').classList.remove('hide');
    $r('home').classList.add('hide'); SEL.step = 'sala'; renderSala('Entro nella sala…'); musicPlay('mpsSel');
    try {
        await fb();
        const me = { n: ME.n, k: charOf(SEL.me).nick, f: SEL.me, t: ME.t, at: Date.now(), s: 'L', inv: firebase.firestore.FieldValue.delete() };
        await salaRef().set({ p: { [myKey()]: me } }, { merge: true });
        clearInterval(SALA.hb); SALA.hb = setInterval(() => salaRef().set({ p: { [myKey()]: { at: Date.now() } } }, { merge: true }).catch(() => {}), 45000);
        if(SALA.un) SALA.un();
        SALA.un = salaRef().onSnapshot(s => { SALA.list = (s.data() || {}).p || {}; renderSala(); checkInvite(); }, e => renderSala('Sala non raggiungibile: ' + (e.code || e.message)));
    } catch(e) { renderSala('Sala non raggiungibile: controlla la rete'); }
}
function salaClose(keepPresence) {
    if(SALA.un) { SALA.un(); SALA.un = null; } clearInterval(SALA.hb); SALA.hb = 0;
    if(!keepPresence && ME) { try { salaRef().set({ p: { [myKey()]: firebase.firestore.FieldValue.delete() } }, { merge: true }).catch(() => {}); } catch(e) {} }
}
function renderSala(msg) {
    if(SEL.step !== 'sala') return;
    const now = Date.now(), mk = ME ? myKey() : '';
    const ps = Object.entries(SALA.list).filter(([k, p]) => k !== mk && p && p.at > now - 110000).sort((a, b) => (a[1].s === 'L' ? 0 : 1) - (b[1].s === 'L' ? 0 : 1));
    $r('rxSel').innerHTML = `<div class="rx-h"><button class="rx-back" onclick="RISSA.close()">◀ MENU</button><b>SALA SFIDE</b><span></span></div>
        <div class="rx-t">GIOCATORI IN SALA<small>${msg ? esc(msg) : 'tocca SFIDA su chi è libero · restano qui finché la pagina è aperta'}</small></div>
        <ul class="rx-sala">${ps.length ? ps.map(([k, p]) => { const c = charOf(p.f), free = p.s === 'L';
            return `<li><img src="${esc(c ? c.img : faceSrc(p.n))}" alt=""><span><b style="color:${TEAM[p.t] ? TEAM[p.t].color : '#fff'}">${esc(p.k || nice(p.n))}</b><small>${esc(nice(p.n))} · ${p.t === 'A' ? 'AUTISTI' : p.t === 'O' ? 'OSPITI' : 'INFERMIERI'}</small></span>
                ${free ? `<button class="rx-go on2" onclick="RISSA.challenge('${esc(k)}')">SFIDA</button>` : '<em>IN GARA</em>'}</li>`; }).join('') : '<li class="muted">NESSUNO IN SALA… ASPETTA O GIOCA CONTRO IL COMPUTER</li>'}</ul>
        <div class="rx-mode"><button class="rx-go" onclick="RISSA.mode('cpu')">CONTRO IL COMPUTER<small style="display:block;font-size:.5em;opacity:.8;margin-top:4px">ALLENAMENTO · NIENTE PUNTI</small></button></div>`;
}
const matchRef = id => REF.parent.doc((DOC_ID === 'sfida' ? '' : DOC_ID + '_') + id);
async function challenge(k) {
    const p = SALA.list[k]; if(!p) return;
    const id = 'm_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const me = { key: myKey(), n: ME.n, k: charOf(SEL.me).nick, f: SEL.me, t: ME.t };
    try {
        await matchRef(id).set({ a: me, st: 'invito', at: Date.now(), to: k });
        await salaRef().set({ p: { [k]: { inv: { da: me.key, n: me.n, k: me.k, m: id, at: Date.now() } } } }, { merge: true });
    } catch(e) { toast('Sfida non inviata: rete'); return; }
    showSheet(`<div class="res"><h3>SFIDA INVIATA</h3><p>Aspetto <b>${esc(p.k || nice(p.n))}</b>…</p><button class="btn sec" id="rxNo">ANNULLA</button></div>`);
    let un = null; const stop = () => { if(un) { un(); un = null; } clearTimeout(to); };
    const to = setTimeout(() => { stop(); matchRef(id).set({ st: 'scaduta' }, { merge: true }).catch(() => {}); closeSheet(); toast('NESSUNA RISPOSTA'); }, 30000);
    $r('rxNo').onclick = () => { stop(); matchRef(id).set({ st: 'annullata' }, { merge: true }).catch(() => {}); closeSheet(); };
    un = matchRef(id).onSnapshot(s => { const d = s.data() || {};
        if(d.st === 'no') { stop(); closeSheet(); toast('SFIDA RIFIUTATA'); }
        else if(d.st === 'via' && d.b) { stop(); closeSheet(); startOnline(id, true, d); } });
}
function checkInvite() {
    const mine = SALA.list[myKey()], inv = mine && mine.inv;
    if(!inv || !inv.m || Date.now() - inv.at > 30000 || SALA.seen === inv.m || (R && R.ph !== 'over')) return;
    SALA.seen = inv.m;
    beep(880, .1, 'square', .07); setTimeout(() => beep(1320, .2, 'square', .07), 120); vib([60, 40, 60]);
    showSheet(`<div class="res"><h3 class="go">NUOVA SFIDA!</h3><p><b>${esc(inv.k || nice(inv.n))}</b> ti sfida in MORTAL PS</p><button class="btn" id="rxYes">ACCETTO!</button><button class="btn sec" id="rxNo">NO GRAZIE</button></div>`);
    const clear = () => salaRef().set({ p: { [myKey()]: { inv: firebase.firestore.FieldValue.delete() } } }, { merge: true }).catch(() => {});
    $r('rxNo').onclick = () => { closeSheet(); clear(); matchRef(inv.m).set({ st: 'no' }, { merge: true }).catch(() => {}); };
    $r('rxYes').onclick = async () => {
        closeSheet(); clear();
        if(!gateOk()) { matchRef(inv.m).set({ st: 'no' }, { merge: true }).catch(() => {}); return; }
        try { const s = await matchRef(inv.m).get(), d = s.data() || {};
            if(d.st !== 'invito') { toast('SFIDA NON PIÙ VALIDA'); return; }
            const b = { key: myKey(), n: ME.n, k: charOf(SEL.me).nick, f: SEL.me, t: ME.t };
            await matchRef(inv.m).set({ b, st: 'via' }, { merge: true });
            startOnline(inv.m, false, Object.assign(d, { b }));
        } catch(e) { toast('Non riesco a collegarmi'); }
    };
}
// ── l'incontro online ──
// Ognuno muove il proprio lottatore e decide se È STATO colpito (si fida di quello che vede chi le prende).
// Chi ha lanciato la sfida (host) tiene il tempo e i round.
const NET = { pc: null, dc: null, un: null, mode: '', last: 0, lastRx: 0, q: null, qT: 0, seen: {} };
function netClose() {
    if(NET.un) { NET.un(); NET.un = null; }
    try { NET.dc && NET.dc.close(); } catch(e) {} try { NET.pc && NET.pc.close(); } catch(e) {}
    NET.pc = NET.dc = null; NET.mode = ''; clearTimeout(NET.fallT);
}
function startOnline(id, host, d) { fmUnlock(); gateLand(() => startOnline0(id, host, d)); }
function startOnline0(id, host, d) {
    salaClose(true);
    salaRef().set({ p: { [myKey()]: { s: 'G', at: Date.now() } } }, { merge: true }).catch(() => {});
    const ca = charOf(d.a.f) || ROSTER()[0], cb = charOf(d.b.f) || ROSTER()[1];
    const c0 = Object.assign({}, ca, { nick: d.a.k || ca.nick }), c1 = Object.assign({}, cb, { nick: d.b.k || cb.nick });
    begin({ c0, c1, meSide: host ? 0 : 1, net: { id, host }, arena: ARENAS[hashStr(String(id)) % ARENAS.length] });
    R.ph = 'wait'; R.timers.forEach(clearTimeout); R.timers = []; bigTxt('COLLEGAMENTO…', '#38bdf8', 'attendi l’avversario', 22);
    NET.last = 0; NET.lastRx = Date.now(); NET.seen = {}; NET.mode = '';
    const ref = matchRef(id), force = new URLSearchParams(location.search).get('net');
    // 1) collegamento diretto tra i telefoni
    if(force !== 'fs' && window.RTCPeerConnection) {
        try {
            const pc = NET.pc = new RTCPeerConnection({ iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }] });
            const setup = dc => { NET.dc = dc; dc.onopen = () => { if(!NET.mode) { NET.mode = 'p2p'; netReady(); } }; dc.onmessage = e => netRx(JSON.parse(e.data)); };
            if(host) setup(pc.createDataChannel('f', { ordered: false, maxRetransmits: 0 })); else pc.ondatachannel = e => setup(e.channel);
            const gathered = () => new Promise(res => { if(pc.iceGatheringState === 'complete') return res(); const t = setTimeout(res, 2500); pc.onicegatheringstatechange = () => { if(pc.iceGatheringState === 'complete') { clearTimeout(t); res(); } }; });
            if(host) (async () => { await pc.setLocalDescription(await pc.createOffer()); await gathered(); await ref.set({ off: JSON.stringify(pc.localDescription) }, { merge: true }); })().catch(() => {});
        } catch(e) { NET.pc = null; }
    }
    // 2) Firebase: segnali e, se serve, i messaggi della partita
    NET.un = ref.onSnapshot(async s => {
        const x = s.data() || {};
        try {
            if(NET.pc && !host && x.off && !NET.ansSent) { NET.ansSent = true; const pc = NET.pc; await pc.setRemoteDescription(JSON.parse(x.off)); await pc.setLocalDescription(await pc.createAnswer());
                await new Promise(r => { if(pc.iceGatheringState === 'complete') return r(); const t = setTimeout(r, 2500); pc.onicegatheringstatechange = () => { if(pc.iceGatheringState === 'complete') { clearTimeout(t); r(); } }; });
                await ref.set({ ans: JSON.stringify(pc.localDescription) }, { merge: true }); }
            if(NET.pc && host && x.ans && !NET.ansGot) { NET.ansGot = true; await NET.pc.setRemoteDescription(JSON.parse(x.ans)); }
        } catch(e) { console.warn('Rissa: collegamento diretto non riuscito', e); }
        if(x.net === 'fs' && !NET.mode) { NET.mode = 'fs'; netReady(); }
        const other = x[host ? 'sb' : 'sa'];
        if(other && NET.mode === 'fs') netRx(other);
        if(x.st === 'fine' && R && R.ph !== 'over') netGone();
    }, () => {});
    NET.ansSent = NET.ansGot = false;
    NET.fallT = setTimeout(() => { if(!NET.mode && host) { NET.mode = 'fs'; ref.set({ net: 'fs' }, { merge: true }).catch(() => {}); netReady(); } }, force === 'fs' ? 300 : 7000);
}
function netReady() {
    if(!R) return; R.netTxt = NET.mode === 'p2p' ? 'ONLINE · DIRETTO' : 'ONLINE · VIA FIREBASE';
    R.big = null; NET.lastRx = Date.now();
    if(R.net.host) { R.round = 1; roundIntro(); netSend(snap(), true); }
    else { R.ph = 'intro'; bigTxt('PRONTI…', '#ffd23f', '', 30); }
}
function snap() {
    const f = R.me, s = { x: Math.round(f.x), y: Math.round(f.y), vx: Math.round(f.act === 'walk' ? f.wv : f.act === 'idle' ? 0 : f.vx), vy: Math.round(f.vy), fc: f.face, a: f.act, t: Math.round(f.at), id: f.atkId, la: f.la || '', hp: f.hp, en: Math.round(f.en), fa: Math.round(f.fa), fm: Math.round(f.faMax), dz: f.dz.map(Math.round), hz: f.hz | 0, lg: f.lowG ? 1 : 0, dd: f.dsD || 0, ko: f.ko ? 1 : 0, ev: f.evo ? 1 : 0, pp: f.ppN || 0, fz: Math.round((f.frz || 0) * 10) / 10, bl: f.blN || 0, zp: f.zpN || 0,
        pj: (f.proj || []).map(p => [p.id, Math.round(p.x), Math.round(p.y), p.d, p.kind].join(',')), hp2: R.hitP.slice(-6), ts: Date.now() };   // pj come testo: Firebase non vuole liste dentro liste
    if(R.net.host) Object.assign(s, { ph: R.ph, rd: R.round, w: [R.f[0].wins, R.f[1].wins], tm: Math.round(R.time * 10) / 10 });
    return s;
}
function netSend(m, now) {
    if(!R || !R.net) return;
    if(NET.mode === 'p2p' && NET.dc && NET.dc.readyState === 'open') { try { NET.dc.send(JSON.stringify(m)); } catch(e) {} return; }
    if(NET.mode !== 'fs') return;
    // via Firebase: al massimo un messaggio ogni 350 ms (le altre volte si tiene l'ultimo)
    NET.q = m; const t = Date.now();
    if(now || t - NET.last > 350) { NET.last = t; const q = NET.q; NET.q = null; matchRef(R.net.id).set({ [R.net.host ? 'sa' : 'sb']: q, st: m.bye ? 'fine' : 'via' }, { merge: true }).catch(() => {}); }
}
function netTick(dt) {
    NET.acc = (NET.acc || 0) + dt;
    const sig = R.me.act + R.me.atkId + (R.me.in.l ? 'l' : '') + (R.me.in.r ? 'r' : '') + R.me.hp + (R.me.proj || []).length + R.ph;
    if(NET.mode === 'p2p' && NET.acc > .05) { NET.acc = 0; netSend(snap()); }
    else if(NET.mode === 'fs' && (sig !== NET.sig || NET.acc > 2.5 || NET.q)) { if(sig !== NET.sig || NET.acc > 2.5) { NET.sig = sig; NET.acc = 0; netSend(snap()); } else if(NET.q) netSend(NET.q); }
    if(Date.now() - NET.lastRx > (NET.mode === 'fs' ? 9000 : 5000) && R.ph !== 'over' && R.ph !== 'wait') netGone();
}
function netGone() {
    if(!R || R.ph === 'over') return;
    R.foe.ko = true; R.foe.wins = WIN_ROUNDS; R.ph = 'over';
    bigTxt('AVVERSARIO USCITO', '#4ade80', 'vinci tu', 22); later(() => finish(300, true), 2000);
}
function netRx(s) {
    if(!R || !R.net) return;
    NET.lastRx = Date.now();
    if(s.bye) { netGone(); return; }
    if(s.ts && NET.seenTs && s.ts < NET.seenTs) return; NET.seenTs = s.ts;
    const f = R.foe;
    if((s.pp || 0) !== (f.ppN || 0)) { f.ppN = s.pp || 0; if(s.pp) { say(f, 'PARATA PERFETTA', '#9be7ff'); stagger(R.me); } }   // ha parato all'ultimo istante: io resto sbilanciato
    f.fa = s.fa === undefined ? 100 : s.fa; f.faMax = s.fm || 100; if(s.dz) f.dz = s.dz; f.hz = s.hz; f.lowG = s.lg; f.dsD = s.dd;
    f.frz = s.fz || 0; if((s.bl || 0) !== (f.blN || 0)) { f.blN = s.bl || 0; bloodFx(R.me, f); } if((s.zp || 0) !== (f.zpN || 0)) { f.zpN = s.zp || 0; zapFx(f); }
    if(s.ev && !f.evo && R.ph === 'fight') evolveFx(f); else if(!s.ev && f.evo) { f.evo = false; f.evoT = 0; }
    // è stato colpito da me?
    if(s.hp < f.hp && R.ph === 'fight') {
        const d = f.hp - s.hp, jg2 = f.act === 'hit' || f.act === 'dn'; hitFx(f.x, f.y - [195, 135, 40][s.hz | 0] * SC, Math.min(1, d / 16)); if(d > 8) arenaHit(f.x + R.me.face * 60, f.y - 140, Math.min(1, d / 16));
        R.me.en = Math.min(100, R.me.en + d * 1.15); combo(R.me, d, jg2);
    }
    // posizione e azione
    f.x += (s.x - f.x) * (NET.mode === 'p2p' ? .6 : 1); f.y = s.y; f.vx = s.vx; f.vy = s.vy; f.face = s.fc; f.hp = s.hp; f.en = s.en;
    if(s.ko && !f.ko) { f.ko = true; f.vy = -240; }
    if(!s.ko) f.ko = false;
    const late = s.id !== f.atkId && !MV[s.a] && MV[s.la] && R.ph === 'fight' && !['hit', 'dn', 'ko', 'up'].includes(s.a);   // rete lenta: il colpo è già finito di là, ma qui va visto lo stesso
    if(late) { s.a = s.la; s.t = 0; }
    if(s.id !== f.atkId && mvf(f, s.a)) {   // un attacco nuovo: dopo la carica guardo se mi prende
        f.atkId = s.id; f.rep = NET.mode === 'fs'; f.act = s.a; f.at = s.t; f.hitDone = true;
        const mv = mvf(f, s.a), id = s.id, wait = Math.max(0, mv.st - s.t) / GS;
        if(mv.ac) later(() => { if(R.foe.atkId === id && ATK(R.foe.act) && R.ph === 'fight' && reach(R.foe, R.me, mv)) hit(R.me, R.foe, mv); }, wait + 20);
    } else if(!MV[s.a] || f.act !== s.a) { if(!MV[f.act] || (!MV[s.a] && !(f.rep && !['hit', 'dn', 'ko'].includes(s.a)))) { f.act = s.a; f.at = s.t; } }
    // super dell'altro
    const pj = (s.pj || []).map(p => { const a = String(p).split(','); return [+a[0], +a[1], +a[2], +a[3], a[4]]; }), ids = pj.map(p => p[0]);
    pj.forEach(([id, x, y, d, k]) => { if(!(f.proj || []).some(p => p.id === id) && !NET.seen['p' + id]) { NET.seen['p' + id] = 1; f.proj.push({ id, x, y, d, t: 0, kind: k || projKind(f) }); } });
    f.proj = (f.proj || []).filter(p => ids.includes(p.id) || p.t < .4);
    // le mie super che lo hanno colpito
    (s.hp2 || []).forEach(k => { const [sd, id] = k.split(':'); if(+sd === R.me.side) { const p = (R.me.proj || []).find(p => p.id === +id); if(p) { p.dead = true; R.me.proj = R.me.proj.filter(q => q !== p); } } });
    // tempo e round (li decide l'host)
    if(!R.net.host && s.ph) {
        R.time = s.tm; R.f[0].wins = s.w[0]; R.f[1].wins = s.w[1];
        if(s.rd !== R.round || (s.ph === 'intro' && R.ph !== 'intro' && R.ph !== 'fight')) { R.round = s.rd; if(s.ph === 'intro' || s.ph === 'fight') { roundIntro(); } }
        if(s.ph === 'fight' && R.ph === 'intro') { R.ph = 'fight'; bigTxt('VIA!', '#f97316', '', 54); later(() => { R.big = null; }, 700); }
        if(s.ph === 'ko' && R.ph === 'fight') { R.ph = 'ko'; bigTxt(R.f.some(x => x.hp <= 0) ? 'K.O.!' : 'TEMPO!', '#ef4444', '', 56); R.slow = .35; R.slowT = 1.1; }
        if(s.ph === 'over' && R.ph !== 'over') { R.ph = 'over'; const meWon = R.me.wins > R.foe.wins; bigTxt(meWon ? 'HAI VINTO!' : 'HAI PERSO', meWon ? '#4ade80' : '#f87171', '', 40); jg(meWon ? 'record' : 'over'); later(() => finish(meWon ? 500 : R.me.wins * 100, meWon), 2600); }
    }
}

// ═══════════════════════════════════════════════════════════════════════════
window.RISSA = {
    open() { loadFightMusic(); ARENAS.forEach(a => arImg(a)); GEN_COL.forEach((c, i) => genBody(ROSTER()[0], i)); ui(); SEL.foe = ''; showSel('me'); musicPlay('mpsSel'); loadBodies().then(() => { if(!R && SEL.step && !$r('rxSel').classList.contains('hide') && ($r('rxSel').querySelector('.rx-grid') || SEL.step === 'me')) showSel(SEL.step); }); },
    close, pick,
    mode(m) { if(!SEL.me) return; if(m === 'cpu') { salaClose(); showSel('foe'); } else openSala(); },
    rand() { const ro = ROSTER().filter(c => c.id !== SEL.me); SEL.foe = ro[Math.floor(Math.random() * ro.length)].id; showSel('foe'); later2(() => RISSA.fightCpu(), 500); },
    arena(id) { SEL.force = id; }, lvl(n) { SEL.lvl = n; try { localStorage.setItem('derby118_lvl', n); } catch(e) {} gong(); showSel('foe'); },
    gym() { if(!SEL.foe) SEL.foe = ROSTER().find(c => c.id !== SEL.me).id; RISSA.fightCpu(1); },   // solo per le prove: il prossimo sfondo (nel gioco è sempre a caso)
    rank() { gong(); showRank(); }, back() { gong(); showSel('me'); },
    fightCpu(gym) { if(!SEL.foe) return; fmUnlock(); const o = { c0: charOf(SEL.me), c1: charOf(SEL.foe), cpu: true, gym: gym ? 1 : 0 }; gateLand(() => begin(o)); },
    challenge,
    get R() { return R; }, get FLOOR() { return FLOOR; }, get t() { return { hit, startAct, mvf, arenaHit, ARENAS, MV, loop }; }
};
function later2(fn, ms) { setTimeout(fn, ms); }
})();
