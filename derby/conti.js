// ═══════════════════════════════════════════════════════════════════════════
// CONTI DEL DERBY (20/12/2026, richiesta di Mat dal Portale Admin › Giochi)
//  - giochi accesi o spenti uno per uno          sfida.giochi = { 1:true, 2:false, … }
//  - gettoni al giorno (limite)                  sfida.coinGiorno = N (0 o assente = senza limite)
//  - salvadanaio di ognuno                       sfida.svOn = true → per inserire un gettone serve averne nel salvadanaio
//                                                sfida.svStart = gettoni di partenza; sfida.svDono = { id, n } regalo a tutti
//    documento derby118/sv_<chiave> { dk:'sv', n, t, c (gettoni), day, used (usati oggi), dono, at }
//  - registro: accessi, tempo, partite e punteggi
//    documento derby118/att_<AAAAMMGG>_<chiave> { dk:'att_AAAAMMGG', n, t, day, ses:{id:{a,e}}, ev:[…], ms, gp, sc, coins }
// Con ?doc=prova tutto va nei documenti zz_prova_… (come la sfida di prova).
// Si aggancia alle funzioni della pagina (insertCoin, conGo, saveGame, conShow, credTxt, renderAll) senza cambiarle.
// ═══════════════════════════════════════════════════════════════════════════
(function () {
'use strict';
const PFX = DOC_ID === 'sfida' ? '' : DOC_ID + '_';
const dayId = (d = new Date()) => d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
const GAMES = [1, 2, 3, 6];
const DC = window.DC = { sv: null, key: '', unsub: null, sid: 0, sday: '', cur: null, hb: 0 };
const FV = () => firebase.firestore.FieldValue;
const db = () => REF.firestore;
const myKey = () => ME ? pKey(ME.t, ME.n) : '';
DC.limit = () => { const v = Math.round(+(DOC && DOC.coinGiorno)); return v > 0 && v <= 99 ? v : 0; };
DC.svOn = () => !!(DOC && DOC.svOn);
DC.svStart = () => { const r = DOC && DOC.svStart; if(r === undefined || r === null || r === '') return 10; const v = Math.round(+r); return v >= 0 && v <= 99 ? v : 10; };
DC.gameOn = n => !(DOC && DOC.giochi && DOC.giochi[n] === false);
DC.strict = () => DC.limit() > 0 || DC.svOn();

// ── salvadanaio: si crea alla prima apertura, poi si ascolta in diretta (l'admin può aggiungere gettoni) ──
async function svOpen() {
    const k = myKey(); if(!k || k === DC.key || !DOC) return;   // aspetta le regole (gettoni di partenza)
    if(DC.unsub) { try { DC.unsub(); } catch(e) {} DC.unsub = null; }
    DC.key = k; DC.sv = null;
    try {
        await fb();
        const ref = db().collection('derby118').doc(PFX + 'sv_' + k);
        await db().runTransaction(async tx => {
            const s = await tx.get(ref), o = s.exists ? s.data() : null, today = dayId(), dono = DOC && DOC.svDono;
            const up = { dk: PFX + 'sv', n: ME.n, t: ME.t, at: Date.now() };
            if(!o) Object.assign(up, { c: DC.svStart(), day: today, used: 0, dono: dono && dono.id || '' });
            else {
                if(o.day !== today) Object.assign(up, { day: today, used: 0 });
                if(dono && dono.id && o.dono !== dono.id) Object.assign(up, { c: Math.min(999, (o.c || 0) + (+dono.n || 0)), dono: dono.id });
            }
            tx.set(ref, up, { merge: true });
        });
        DC.unsub = ref.onSnapshot(s => { if(DC.key !== k) return; DC.sv = s.exists ? s.data() : null; try { credTxt(); } catch(e) {} }, () => {});
    } catch(e) { console.warn('Derby: salvadanaio non letto', e && (e.code || e.message)); DC.key = ''; }
}
// un regalo nuovo dall'admin arriva anche a chi ha la pagina già aperta
let lastDono = '';
function checkDono() { const d = DOC && DOC.svDono; if(d && d.id && d.id !== lastDono) { lastDono = d.id; if(DC.sv && DC.sv.dono !== d.id) { DC.key = ''; svOpen(); } } }

// ── registro ──
function attRef() { return db().collection('derby118').doc(PFX + 'att_' + dayId() + '_' + myKey()); }
async function att(patch) {
    if(!ME) return;
    try { await fb(); await attRef().set(Object.assign({ dk: PFX + 'att_' + dayId(), n: ME.n, t: ME.t, day: dayId(), at: Date.now() }, patch), { merge: true }); }
    catch(e) { console.warn('Derby: registro non scritto', e && (e.code || e.message)); }
}
function ev(o) { o.at = Date.now(); return FV().arrayUnion(o); }
function sesTick() {
    if(!ME || document.hidden) return;
    const now = Date.now();
    if(!DC.sid || DC.sday !== dayId() || DC.skey !== myKey()) { DC.sid = now; DC.sday = dayId(); DC.skey = myKey(); att({ ses: { [DC.sid]: { a: now, e: now } }, ev: ev({ k: 'in' }) }); return; }
    att({ ses: { [DC.sid]: { e: now } } });
}
document.addEventListener('visibilitychange', () => {
    if(document.hidden) { if(DC.sid && ME) { leaveGame(); att({ ses: { [DC.sid]: { e: Date.now() } } }); } DC.sid = 0; }
    else sesTick();
});
window.addEventListener('pagehide', () => { if(DC.sid && ME) { leaveGame(); att({ ses: { [DC.sid]: { e: Date.now() } } }); } });
DC.hb = setInterval(sesTick, 60000);

function gameStart(n) { DC.cur = { g: n, a: Date.now(), live: true }; att({ ev: ev({ k: 'gioco', g: n }) }); }
function gamePlayed(g, s, counted) {
    const now = Date.now(), c = DC.cur, d = c && c.g === g ? Math.max(0, now - c.a) : 0;
    DC.cur = { g, a: now, live: false };   // se rigioca (CONTINUE? / RIPARTI) il tempo riparte da qui
    att({ ev: ev({ k: 'fine', g, s: Math.max(0, Math.round(s || 0)), d: Math.round(d / 1000), c: !!counted }), ms: FV().increment(d), gp: FV().increment(1), sc: FV().increment(counted && s > 0 ? Math.round(s) : 0) });
}
function leaveGame() {   // uscito dal gioco senza finire la partita
    const c = DC.cur; DC.cur = null;
    if(!c || !c.live) return;
    const d = Date.now() - c.a; if(d < 3000) return;
    att({ ev: ev({ k: 'esce', g: c.g, d: Math.round(d / 1000) }), ms: FV().increment(d) });
}

// ── agganci alle funzioni della pagina ──
const _ic = insertCoin;
insertCoin = function () {
    if(CRED >= 9 || !DC.strict()) { if(CRED < 9 && ME) coinLog(); return _ic.apply(this, arguments); }
    if(!ME) { openWho(); return; }
    if(!DC.sv) { toast('APRO IL SALVADANAIO…'); svOpen(); return; }
    const lim = DC.limit(), sv = DC.sv;
    if(lim && sv.day === dayId() && (sv.used || 0) >= lim) { coinNo(`Oggi hai già usato i tuoi <b>${lim} ${lim === 1 ? 'gettone' : 'gettoni'}</b>. Domani si ricomincia!`, 'GETTONI FINITI'); return; }
    if(DC.svOn() && (sv.c || 0) <= 0) { coinNo('Il tuo salvadanaio è vuoto. I gettoni li aggiunge l’area admin.', 'SALVADANAIO VUOTO'); return; }
    const nd = sv.day !== dayId(); if(nd) { sv.used = 0; sv.day = dayId(); }   // pagina aperta da ieri
    sv.used = (sv.used || 0) + 1; if(DC.svOn()) sv.c = (sv.c || 0) - 1;
    (async () => { try { await fb(); await db().collection('derby118').doc(PFX + 'sv_' + myKey()).set(Object.assign({ used: nd ? 1 : FV().increment(1), day: dayId(), at: Date.now() }, DC.svOn() ? { c: FV().increment(-1) } : {}), { merge: true }); } catch(e) { console.warn('Derby: gettone non scalato', e && (e.code || e.message)); } })();
    coinLog();
    return _ic.apply(this, arguments);
};
function coinLog() { att({ coins: FV().increment(1), ev: ev({ k: 'coin' }) }); }
function coinNo(txt, title) {
    beep(150, .2, 'square', .06);
    const b = $('coinBox'); if(b) { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); }
    showSheet(`<div class="res"><h3 class="go">${title}</h3><p>${txt}</p><button class="btn" onclick="closeSheet()">OK</button></div>`);
}
const _cg = conGo;
conGo = function (what) {
    const m = /^g(\d)$/.exec(what || '');
    if(m && !DC.gameOn(+m[1])) { conBlip(150); showSheet(`<div class="res"><h3 class="go">GIOCO SPENTO</h3><p>${esc(GAME_NM[+m[1]] || 'Questo gioco')} ora è spento dall’area admin.</p><button class="btn" onclick="closeSheet()">OK</button></div>`); return; }
    const before = CRED, r = _cg.apply(this, arguments);
    if(m && CRED < before) gameStart(+m[1]);
    return r;
};
const _sg = saveGame;
saveGame = function (game, score, counted) { try { if(ME) gamePlayed(game, score, counted); } catch(e) {} return _sg.apply(this, arguments); };
const _cs = conShow;
conShow = function (id) { if(id === 'menu' || id === 'boot') { try { leaveGame(); } catch(e) {} } return _cs.apply(this, arguments); };
const _ct = credTxt;
credTxt = function () {
    const r = _ct.apply(this, arguments);
    if(DC.strict() && ME) LS.set('derby118_cred', { k: myKey(), c: CRED });
    const el = $('piggy'); if(el) {
        const sv = DC.sv, lim = DC.limit(), on = DC.strict() && ME;
        el.classList.toggle('hide', !on);
        if(on) el.textContent = (DC.svOn() ? 'SALV ' + String(sv ? Math.max(0, sv.c || 0) : '--').padStart(2, '0') : '') + (DC.svOn() && lim ? ' · ' : '') + (lim ? 'OGGI ' + (sv ? Math.max(0, lim - (sv.day === dayId() ? sv.used || 0 : 0)) : '-') + '/' + lim : '');
    }
    return r;
};
const _ra = renderAll;
renderAll = function () {
    const r = _ra.apply(this, arguments);
    try {
        document.querySelectorAll('#menu li[data-go^="g"]').forEach(li => li.classList.toggle('off', !DC.gameOn(+li.dataset.go.slice(1))));
        checkDono();
        if(ME && DC.key !== myKey()) { svOpen(); sesTick(); }
        restoreCred();
    } catch(e) {}
    return r;
};
// con i limiti accesi i crediti già inseriti non si perdono chiudendo la pagina
let credDone = false;
function restoreCred() {
    if(credDone || !DOC || !ME || !DC.strict()) return; credDone = true;
    const s = LS.get('derby118_cred', null); if(s && s.k === myKey() && s.c > 0 && !CRED) { CRED = Math.min(9, s.c); credTxt(); }
}
const st = document.createElement('style');
st.textContent = '#menu li.off{opacity:.4;text-decoration:line-through}#menu li.off small::after{content:" · SPENTO"}.piggy{display:block;font-family:var(--px);font-size:7px;color:#ffd23f;white-space:nowrap;margin-top:2px}.piggy.hide{display:none}';
document.head.appendChild(st);
if(ME) { svOpen(); sesTick(); }
renderAll();
})();
