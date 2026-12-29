// ═══════════════════════════════════════════════════════════════════════════
// CONTI DEL DERBY (20/12/2026, rifatto 21/12 su richiesta di Mat)
//  - giochi accesi o spenti uno per uno            sfida.giochi = { 1:true, 2:false, … }
//  - GETTONI D'ORO: ogni giorno oroGiorno (def 3) nel salvadanaio personale, si accumulano fino a oroMax (def 45).
//    Solo una partita giocata con l'ORO porta punti alla squadra. oroGiorno = 0 → niente oro, tutto conta come prima.
//  - GETTONI D'ARGENTO: illimitati, si gioca senza punti alla squadra (resta il record personale).
//  - fanno punti solo: 1 Acchiappa il collega, 2 Turni in frantumi, 3 Mortal PS ONLINE. Codice Rosso mai.
//  - regalo a tutti: sfida.svDono = { id, n } → n gettoni d'oro a ognuno quando riapre il Derby
//    salvadanaio derby118/sv_<chiave> { dk:'sv', n, t, oro, od (giorno dell'ultimo accredito), used (ori usati oggi), day, dono }
//  - registro derby118/att_<AAAAMMGG>_<chiave> { dk:'att_AAAAMMGG', n, t, day, ses:{id:{a,e}}, ev:[…], ms, gp, sc, coins, oro }
//  - sala delle coppe, scadenza della sfida sopra la barra, icona sul telefono (manifest.json + sw.js)
// Con ?doc=prova tutto va nei documenti zz_prova_… (come la sfida di prova).
// Si aggancia per nome alle funzioni della pagina (insertCoin, useCoin, conGo, saveGame, conShow, credTxt, renderAll).
// ═══════════════════════════════════════════════════════════════════════════
(function () {
'use strict';
const PFX = DOC_ID === 'sfida' ? '' : DOC_ID + '_';
const dayId = (d = new Date()) => d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
const dayNum = id => Math.round(new Date(+id.slice(0, 4), +id.slice(4, 6) - 1, +id.slice(6, 8)).getTime() / 864e5);
const SCORING = [1, 2, 3];
const DC = window.DC = { sv: null, key: '', unsub: null, sid: 0, sday: '', cur: null, gold: 0, run: null, prompt: null };
const FV = () => firebase.firestore.FieldValue;
const db = () => REF.firestore;
const myKey = () => ME ? pKey(ME.t, ME.n) : '';
const num = (v, d, lo, hi) => { if(v === undefined || v === null || v === '') return d; v = Math.round(+v); return v >= lo && v <= hi ? v : d; };
DC.oroGiorno = () => num(DOC && DOC.oroGiorno, 3, 0, 20);
DC.oroMax = () => num(DOC && DOC.oroMax, 45, 1, 999);
DC.oroOn = () => !OSPITE && DC.oroGiorno() > 0;
DC.gameOn = n => !(DOC && DOC.giochi && DOC.giochi[n] === false);
const svRef = () => db().collection('derby118').doc(PFX + 'sv_' + myKey());

// ── gettoni d'oro inseriti nella console (restano sul telefono) ──
function goldLoad() { const g = LS.get('derby118_gold', null); DC.gold = g && g.k === myKey() ? Math.max(0, Math.min(9, g.c | 0)) : 0; }
function goldSave() { if(ME) LS.set('derby118_gold', { k: myKey(), c: DC.gold }); }

// ── salvadanaio: ogni giorno arrivano gli ori (anche per i giorni in cui non hai aperto), fino al massimo ──
async function svOpen() {
    if(OSPITE) return;   // salvadanaio e registro sono solo dei colleghi
    const k = myKey(); if(!k || k === DC.key || !DOC) return;
    if(DC.unsub) { try { DC.unsub(); } catch(e) {} DC.unsub = null; }
    DC.key = k; DC.sv = null; goldLoad();
    try {
        await fb();
        const ref = svRef();
        await db().runTransaction(async tx => {
            const s = await tx.get(ref), o = s.exists ? s.data() : null, today = dayId(), dono = DOC && DOC.svDono, per = DC.oroGiorno(), max = DC.oroMax();
            const up = { dk: PFX + 'sv', n: ME.n, t: ME.t, at: Date.now() };
            let oro = o && typeof o.oro === 'number' ? o.oro : null;
            if(oro === null) { oro = per; up.od = today; }
            else if(o.od !== today) { const days = Math.max(0, dayNum(today) - dayNum(o.od || today)); if(days) oro = Math.max(oro, Math.min(max, oro + days * per)); up.od = today; }
            if(!o || o.day !== today) Object.assign(up, { day: today, used: 0 });
            if(dono && dono.id && (!o || o.dono !== dono.id)) { if(o) oro = Math.min(999, oro + (+dono.n || 0)); up.dono = dono.id; }
            up.oro = oro;
            tx.set(ref, up, { merge: true });
        });
        DC.unsub = ref.onSnapshot(s => { if(DC.key !== k) return; DC.sv = s.exists ? s.data() : null; try { credTxt(); } catch(e) {} }, () => {});
    } catch(e) { console.warn('Derby: salvadanaio non letto', e && (e.code || e.message)); DC.key = ''; }
}
let lastDono = '', lastDay = dayId();
function checkDono() { const d = DOC && DOC.svDono; if(d && d.id && d.id !== lastDono) { lastDono = d.id; if(DC.sv && DC.sv.dono !== d.id) { DC.key = ''; svOpen(); } } }
setInterval(() => { if(dayId() !== lastDay) { lastDay = dayId(); DC.key = ''; svOpen(); } }, 60000);   // a mezzanotte arrivano gli ori nuovi

// ── registro ──
function attRef() { return db().collection('derby118').doc(PFX + 'att_' + dayId() + '_' + myKey()); }
async function att(patch) {
    if(!ME || OSPITE) return;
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
setInterval(sesTick, 60000);

function gameStart(n) { DC.cur = { g: n, a: Date.now(), live: true }; att({ ev: ev({ k: 'gioco', g: n, o: !!(DC.run && DC.run.g === n) }) }); }
function gamePlayed(g, s, counted) {
    const now = Date.now(), c = DC.cur, d = c && c.g === g ? Math.max(0, now - c.a) : 0;
    DC.cur = { g, a: now, live: false };   // se rigioca (CONTINUE? / RIVINCITA) il tempo riparte da qui
    att({ ev: ev({ k: 'fine', g, s: Math.max(0, Math.round(s || 0)), d: Math.round(d / 1000), c: !!counted }), ms: FV().increment(d), gp: FV().increment(1), sc: FV().increment(counted && s > 0 ? Math.round(s) : 0) });
}
function leaveGame() {   // uscito dal gioco senza finire la partita: l'oro non usato torna nella console
    if(DC.run && !DC.run.used) { DC.gold = Math.min(9, DC.gold + 1); goldSave(); DC.run = null; try { credTxt(); } catch(e) {} }
    const c = DC.cur; DC.cur = null;
    if(!c || !c.live) return;
    const d = Date.now() - c.a; if(d < 3000) return;
    att({ ev: ev({ k: 'esce', g: c.g, d: Math.round(d / 1000) }), ms: FV().increment(d) });
}

// ── la partita conta per la squadra? ──
DC.counts = (g, online) => {
    if(OSPITE) return false;   // 29/12: gli ospiti non danno punti alle squadre
    if(!SCORING.includes(g)) return false;
    if(!DC.oroOn()) return g !== 3 || online !== false;   // senza oro: come prima
    if(!(DC.run && DC.run.g === g && !DC.run.used)) return false;
    return g !== 3 || !!online;
};

// ── fessura: ORO (dal salvadanaio) o ARGENTO (illimitato) ──
const _ic = insertCoin;
insertCoin = function () {
    if(CRED + DC.gold >= 9) return _ic.apply(this, arguments);   // "MAX 9 CREDITI"
    if(!ME || !DC.oroOn() || !DC.sv || !(DC.sv.oro > 0) || isOver()) { if(ME) coinLog(false); return _ic.apply(this, arguments); }
    beep(988, .05, 'square', .05);
    showSheet(`<div class="res"><h3 class="go">QUALE GETTONE?</h3>
        <button class="btn coin-o" id="coinGold">🟡 ORO · FA PUNTI<small>Nel salvadanaio ne hai ${DC.sv.oro}</small></button>
        <button class="btn sec coin-a" id="coinSilver" style="margin-top:8px">⚪ ARGENTO · SOLO PER GIOCARE<small>Illimitati, senza punti per la squadra</small></button></div>`);
    $('coinSilver').onclick = () => { closeSheet(); coinLog(false); _ic(); };
    $('coinGold').onclick = () => { closeSheet(); takeGold(); };
};
function takeGold(now) {   // now = parte subito, senza l'animazione del gettone
    const sv = DC.sv; if(!sv || !(sv.oro > 0)) return;
    sv.oro--; const nd = sv.day !== dayId(); if(nd) { sv.used = 0; sv.day = dayId(); } sv.used = (sv.used || 0) + 1;
    (async () => { try { await fb(); await svRef().set({ oro: FV().increment(-1), used: nd ? 1 : FV().increment(1), day: dayId(), at: Date.now() }, { merge: true }); } catch(e) { console.warn('Derby: oro non scalato', e && (e.code || e.message)); } })();
    coinLog(true);
    if(now) { DC.gold++; goldSave(); credTxt(); beep(1319, .08, 'square', .07); return; }
    const c = $('coin'); if(c) { c.classList.add('gold'); c.classList.remove('drop'); void c.offsetWidth; c.classList.add('drop'); }
    try { acOk(); } catch(e) {}
    setTimeout(() => { DC.gold++; goldSave(); credTxt(); if(c) c.classList.remove('gold'); beep(1319, .08, 'square', .07); setTimeout(() => beep(1760, .3, 'square', .07), 90); vib([20, 40, 20]); }, 420);
}
function coinLog(gold) { att(Object.assign({ coins: FV().increment(1), ev: ev({ k: 'coin', o: !!gold }) }, gold ? { oro: FV().increment(1) } : {})); }
function coinNo(txt, title) {
    beep(150, .2, 'square', .06);
    const b = $('coinBox'); if(b) { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); }
    showSheet(`<div class="res"><h3 class="go">${title}</h3><p>${txt}</p><button class="btn" onclick="closeSheet()">OK</button></div>`);
}
// ── per giocare: nei giochi a punti si usa prima l'ORO, se c'è; negli altri l'ARGENTO ──
const _uc = useCoin;
useCoin = function (game) {
    const g = +game || 0, scoring = SCORING.includes(g) && DC.oroOn() && !isOver();
    if(scoring && DC.run && DC.run.g === g && !DC.run.used) return true;   // l'oro di prima non è ancora stato usato (es. Mortal PS contro il computer)
    DC.run = null;
    if(scoring && DC.gold > 0) { DC.gold--; goldSave(); DC.run = { g, used: false }; credTxt(); return true; }
    if(!CRED && ME) { coinLog(false); CRED++; credTxt(); beep(988, .06, 'square', .06); if(scoring) toast('GETTONE D’ARGENTO: SI GIOCA SENZA PUNTI'); }   // 24/12: l'argento è illimitato, quindi entra da solo
    return _uc.apply(this, arguments);
};
const _cg = conGo;
conGo = function (what) {
    const m = /^g(\d)$/.exec(what || '');
    if(m && !DC.gameOn(+m[1])) { conBlip(150); showSheet(`<div class="res"><h3 class="go">GIOCO SPENTO</h3><p>${esc(GAME_NM[+m[1]] || 'Questo gioco')} ora è spento dall’area admin.</p><button class="btn" onclick="closeSheet()">OK</button></div>`); return; }
    // 24/12: nei giochi a punti, se non c'è già un gettone, si sceglie qui e si parte subito (prima bisognava trovare la fessura)
    if(m && !DC.ask && ME && !CRED && !DC.gold && !DC.run && SCORING.includes(+m[1]) && DC.oroOn() && DC.sv && DC.sv.oro > 0 && !isOver() && gateOk()) {
        showSheet(`<div class="res"><h3 class="go">CHE GETTONE USI?</h3>
            <button class="btn coin-o" id="goGold">🟡 ORO · VALE PUNTI<small>${m[1] === '3' ? 'Solo nella sfida online. ' : ''}Nel salvadanaio ne hai ${DC.sv.oro}</small></button>
            <button class="btn sec coin-a" id="goSilver" style="margin-top:8px">⚪ ARGENTO · ALLENAMENTO<small>Illimitati, senza punti per la squadra</small></button></div>`);
        const go = () => { DC.ask = true; try { conGo(what); } finally { DC.ask = false; } };
        $('goGold').onclick = () => { closeSheet(); if(DC.gold) return go(); takeGold(true); go(); }; $('goSilver').onclick = () => { closeSheet(); go(); };
        return;
    }
    const c0 = CRED, g0 = DC.gold, r = _cg.apply(this, arguments);
    if(m && (CRED < c0 || DC.gold < g0 || (DC.run && DC.run.g === +m[1]))) gameStart(+m[1]);
    return r;
};
const _sg = saveGame;
saveGame = function (game, score, counted) {
    try { if(ME) gamePlayed(game, score, counted); } catch(e) {}
    if(counted && DC.run && DC.run.g === game) { DC.run.used = true; DC.run = null; }
    // Mortal PS contro il computer: niente record (i punti sono su un'altra scala), conta solo l'online
    if(game === 3 && !counted && !(window.RISSA && RISSA.R && RISSA.R.net)) score = 0;
    return _sg.call(this, game, score, counted);
};
const _cs = conShow;
conShow = function (id) { if(id === 'menu' || id === 'boot') { try { leaveGame(); } catch(e) {} } return _cs.apply(this, arguments); };
const _ct = credTxt;
credTxt = function () {
    const r = _ct.apply(this, arguments), g = DC.gold;
    if(g) document.querySelectorAll('.credit').forEach(e => e.textContent += ' + ' + g + ' ORO');
    $('coinSlot').classList.toggle('need', !CRED && !g);
    const bm = $('bootMsg'); if(bm && derbyOn() && (CRED || g)) bm.textContent = 'PREMI IL TASTO A';
    const el = $('piggy'); if(el) {
        const on = DC.oroOn() && ME;
        el.classList.toggle('hide', !on);
        if(on) el.textContent = 'SALVADANAIO ' + (DC.sv ? Math.max(0, DC.sv.oro || 0) : '--');
    }
    return r;
};
// ── scadenza della sfida sopra la barra ──
function renderEnd() {
    const el = $('vtEnd'); if(!el) return;
    const s = startMs(), e = endMs(), f = t => new Date(t).toLocaleString('it-IT', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).toUpperCase();
    el.textContent = !s ? 'LA SFIDA PARTE CON LA PRIMA PARTITA D’ORO' : Date.now() < e ? 'SFIDA FINO A ' + f(e) : 'SFIDA FINITA ' + f(e);
}
// ── sala delle coppe ──
function cupsList() {
    const d = DOC || {}, L = (d.storico || []).filter(x => x && x.fin && x.tot).map(x => Object.assign({}, x));
    if(isOver() && d.tot) {   // la sfida appena finita: la coppa c'è subito, anche prima della nuova sfida
        const mv = Object.values(d.p || {}).filter(x => x && x.n).sort((a, b) => (b.s || 0) - (a.s || 0))[0];
        L.push({ start: startMs(), end: endMs(), tot: d.tot, gp: d.gp || {}, premio: d.premio || '', mvp: mv ? { n: mv.n, t: mv.t, s: mv.s || 0 } : null, now: true });
    }
    L.forEach(x => { const A = (x.tot && x.tot.A) || 0, I = (x.tot && x.tot.I) || 0; x.w = A === I ? '' : A > I ? 'A' : 'I'; x.A = A; x.I = I; });
    return L;
}
window.renderCups = function () {
    const L = cupsList(), cA = L.filter(x => x.w === 'A').length, cI = L.filter(x => x.w === 'I').length, box = $('cupsBox');
    const dt = t => t ? new Date(t).toLocaleDateString('it-IT', { day: 'numeric', month: 'short' }).toUpperCase() : '?';
    const cup = (w, big) => `<svg class="cup${big ? ' big' : ''}" viewBox="0 0 32 32" shape-rendering="crispEdges"><g fill="${w === 'A' ? '#e11d48' : w === 'I' ? '#2563eb' : '#94a3b8'}"><rect x="8" y="4" width="16" height="3"/><rect x="7" y="7" width="18" height="8"/><rect x="9" y="15" width="14" height="3"/><rect x="11" y="18" width="10" height="2"/><rect x="14" y="20" width="4" height="4"/><rect x="10" y="24" width="12" height="2"/><rect x="8" y="26" width="16" height="3"/><rect x="3" y="7" width="4" height="2"/><rect x="3" y="9" width="2" height="5"/><rect x="5" y="13" width="3" height="2"/><rect x="25" y="7" width="4" height="2"/><rect x="27" y="9" width="2" height="5"/><rect x="24" y="13" width="3" height="2"/></g><rect x="10" y="8" width="3" height="5" fill="#fff" opacity=".55"/><rect x="13" y="10" width="6" height="3" fill="#ffd23f"/></svg>`;
    const head = `<div class="cups-tot"><div class="cA">${cup('A', 1)}<b>${cA}</b>AUTISTI</div><div class="cI">${cup('I', 1)}<b>${cI}</b>INFERMIERI</div></div>`;
    if(!box) return;
    if(!L.length) { const e = endMs(); box.innerHTML = head + `<p class="cups-none">ANCORA NESSUNA COPPA.<br><br>LA PRIMA VA A CHI VINCE QUESTA SFIDA${e ? ' (FINO AL ' + dt(e) + ')' : ''}.</p>`; return; }
    box.innerHTML = head + L.slice().reverse().map((x, i) => `<div class="cupc ${x.w}">${cup(x.w)}<div class="cupt"><b>${x.w ? 'VINCONO GLI ' + TEAM[x.w].up : 'PAREGGIO'}${x.now ? ' · NUOVA!' : ''}</b>
        <small>SFIDA ${L.length - i} · ${dt(x.start)} – ${dt(x.end)}</small><small>${fmt(x.A)} A ${fmt(x.I)}</small>${x.premio ? `<small>PREMIO: ${esc(x.premio)}</small>` : ''}${x.mvp ? `<small>MVP: ${esc(nice(x.mvp.n))} · ${fmt(x.mvp.s)}</small>` : ''}</div></div>`).join('');
};
// ── icona sul telefono (app installata: niente barra del browser) ──
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); DC.prompt = e; });
window.addEventListener('appinstalled', () => { DC.prompt = null; toast('ICONA AGGIUNTA!'); });
if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
DC.install = function () {
    const standalone = matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone;
    if(standalone) { showSheet(`<div class="res"><h3 class="go">GIÀ INSTALLATO</h3><p>Stai già usando il Derby dall’icona sul telefono.</p><button class="btn" onclick="closeSheet()">OK</button></div>`); return; }
    if(DC.prompt) { const p = DC.prompt; DC.prompt = null; p.prompt(); return; }
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
    showSheet(`<div class="res"><h3 class="go">ICONA SUL TELEFONO</h3>${ios
        ? '<p>1. Apri questa pagina con <b>Safari</b>.<br>2. Tocca <b>Condividi</b> (il quadrato con la freccia).<br>3. Scegli <b>Aggiungi alla schermata Home</b>.</p>'
        : '<p>1. Se il Derby è aperto dall’app dei turni, tocca <b>⋮</b> in alto a destra e scegli <b>Apri in Chrome</b>.<br>2. In Chrome tocca <b>⋮</b> e poi <b>Installa app</b> (o <b>Aggiungi a schermata Home</b>).<br>3. Apri il Derby dall’icona: si vede a tutto schermo, senza la barra bianca.</p>'}
        <p style="font-size:.8em;opacity:.8">Indirizzo: centrale118rsm-code.github.io/Giochi-ps/derby/</p><button class="btn" onclick="closeSheet()">OK</button></div>`);
};
const _ra = renderAll;
renderAll = function () {
    const r = _ra.apply(this, arguments);
    try {
        document.querySelectorAll('#menu li[data-go^="g"]').forEach(li => li.classList.toggle('off', !DC.gameOn(+li.dataset.go.slice(1))));
        document.querySelectorAll('#menu small.pt').forEach(x => x.classList.toggle('hide', !DC.oroOn() && !x.classList.contains('nopt')));
        checkDono(); renderEnd();
        const L = cupsList(), cn = $('cupsN'); if(cn) cn.textContent = 'AUT ' + L.filter(x => x.w === 'A').length + ' · INF ' + L.filter(x => x.w === 'I').length;
        if(ME && !OSPITE && DC.key !== myKey()) { svOpen(); sesTick(); }
    } catch(e) {}
    return r;
};
const st = document.createElement('style');
st.textContent = `#menu li.off{opacity:.4;text-decoration:line-through}#menu li.off small::after{content:" · SPENTO"}
.piggy{display:block;font-family:var(--px);font-size:7px;color:#b8860b;white-space:nowrap;margin-top:2px}.piggy.hide{display:none}
#menu li small.pt{color:#8a6d00}#menu li small.pt.nopt{color:var(--gb2,#888)}#menu li small.pt.hide{display:none}
.vs-end{font-family:var(--px);font-size:7px;text-align:center;letter-spacing:.03em;margin:0 0 5px;color:var(--gb4,#333);opacity:.85}
.coin.gold{filter:sepia(1) saturate(4) hue-rotate(-12deg) brightness(1.15)}
.btn small{display:block;font-size:.7em;opacity:.8;margin-top:3px;font-weight:600}.btn.coin-o{background:linear-gradient(180deg,#facc15,#ca8a04);color:#1a1300}
.rank li.grp{flex-wrap:wrap;line-height:1.5}.rank li.grp small{display:block;width:100%;font-size:.8em;line-height:1.7;opacity:.75;margin-top:3px}
.rank li[data-r="1"] .pos{color:#d4a017}.rank li[data-r="2"] .pos{color:#9ca3af}.rank li[data-r="3"] .pos{color:#c2703d}
.cups-tot{display:flex;justify-content:space-around;margin:6px 0 10px;font-family:var(--px);font-size:7px;text-align:center}
.cups-tot b{display:block;font-size:16px;margin:2px 0}.cup{width:34px;height:34px;flex:none}.cup.big{width:42px;height:42px;display:block;margin:0 auto}
.cupc{display:flex;gap:8px;align-items:center;padding:8px 4px;border-bottom:2px solid var(--gb1,#ccc);font-family:var(--px)}
.cupt b{display:block;font-size:8px;line-height:1.5}.cupt small{display:block;font-size:6.5px;line-height:1.6;opacity:.85}
.cups-none{font-family:var(--px);font-size:7px;line-height:1.7;text-align:center;margin-top:14px}`;
document.head.appendChild(st);
goldLoad();
if(ME) { svOpen(); sesTick(); }
renderAll();
})();
