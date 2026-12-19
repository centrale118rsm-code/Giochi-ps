// ═══════════════════════════════════════════════════════════════════════════
// LUPO IN CENTRALE (scelta di Mat, 19/12/2026): gioco a ruoli segreti per quanti giocatori si vuole.
// Tra gli operatori si nascondono i SABOTATORI DEI TURNI. Di notte i sabotatori mandano qualcuno
// in ferie forzate, il medico di guardia protegge, l'ispettore controlla un badge. Di giorno si
// discute in chat e si vota chi trasferire. Vincono gli operatori se trasferiscono tutti i sabotatori,
// i sabotatori se diventano tanti quanti gli altri.
//
// Un solo documento Firebase: derby118/lupo (con ?doc=xxx → zz_xxx_lupo). Chi apre la partita è
// l'HOST: assegna i ruoli e fa avanzare notte e giorno (il suo telefono deve avere il Derby aperto).
// I ruoli e le mosse notturne viaggiano CIFRATI (ECDH P-256 + AES-GCM) tra ogni giocatore e l'host:
// nel documento nessuno può leggere il ruolo degli altri.
// ═══════════════════════════════════════════════════════════════════════════
(function () {
const RID = DOC_ID === 'sfida' ? 'lupo' : DOC_ID + '_lupo';
const MIN_P = 4, PTS = 300, STALE = 20 * 60000;
const ROLES = {
    S: { n: 'SABOTATORE DEI TURNI', ic: '🐺', d: 'Di notte scegli chi mandare in ferie forzate (decide la maggioranza dei sabotatori). Di giorno fingi di essere un operatore qualunque.' },
    M: { n: 'MEDICO DI GUARDIA', ic: '⛑️', d: 'Di notte scegli chi proteggere (anche te stesso): se i sabotatori colpiscono lui, resta in turno.' },
    I: { n: 'ISPETTORE DEI BADGE', ic: '🔍', d: 'Di notte controlli il badge di un collega e scopri se è un sabotatore. Usa bene quello che sai!' },
    O: { n: 'OPERATORE', ic: '🚑', d: 'Di notte indica chi sospetti (non succede niente, serve a non farti scoprire). Di giorno discuti e vota chi trasferire.' },
};
const SPEED = { v: { n: 'VELOCE', night: 60, day: 180, t: 'notte 1 min · giorno 3 min' }, m: { n: 'NORMALE', night: 180, day: 600, t: 'notte 3 min · giorno 10 min' }, l: { n: 'PAUSA LUNGA', night: 1800, day: 14400, t: 'notte 30 min · giorno 4 ore' } };
const EC = { name: 'ECDH', namedCurve: 'P-256' };

let LREF = null, L = null, unsub = null, tick = null, busy = false, sel = null, speed = 'v';
let keys = null, keysFor = '', role = null, mates = [], roleFor = '', showRole = false, inbox = [], lastSt = '', chatOpen = true;

const myKey = () => ME ? pKey(ME.t, ME.n) : '';
const nickOf = n => { const fk = faceKeyOf(String(n).toUpperCase()); return (fk && FACES.f[fk] && FACES.f[fk].k) || nice(String(n).split(' ')[0]); };
const P = () => (L && L.p) || {};
const alive = () => Object.keys(P()).filter(k => P()[k].al !== false);
const isHost = () => L && L.host === myKey();
const now = () => Date.now();

// ── crittografia ──
const b64 = u => btoa(String.fromCharCode(...new Uint8Array(u)));
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function myKeys(gid) {
    if(keys && keysFor === gid) return keys;
    const st = LS.get('lupo_k_' + gid, null);
    if(st) { keys = { priv: await crypto.subtle.importKey('jwk', st.priv, EC, false, ['deriveKey']), pub: st.pub }; keysFor = gid; return keys; }
    const kp = await crypto.subtle.generateKey(EC, true, ['deriveKey']);
    const pub = await crypto.subtle.exportKey('jwk', kp.publicKey), priv = await crypto.subtle.exportKey('jwk', kp.privateKey);
    LS.set('lupo_k_' + gid, { pub, priv }); keys = { priv: kp.privateKey, pub }; keysFor = gid; return keys;
}
const SH = {};
async function shared(pubJwk) {
    const id = pubJwk.x + pubJwk.y; if(SH[id]) return SH[id];
    const pk = await crypto.subtle.importKey('jwk', pubJwk, EC, false, []);
    return (SH[id] = await crypto.subtle.deriveKey({ name: 'ECDH', public: pk }, keys.priv, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']));
}
async function enc(pubJwk, obj) { const k = await shared(pubJwk), iv = crypto.getRandomValues(new Uint8Array(12)); return { iv: b64(iv), ct: b64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, new TextEncoder().encode(JSON.stringify(obj)))) }; }
async function dec(pubJwk, box) { const k = await shared(pubJwk); return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.iv) }, k, unb64(box.ct)))); }

// ── interfaccia ──
const CSS = `
#lupo{position:fixed;inset:0;z-index:700;background:var(--gb0,#e3eac4);color:var(--gb4,#14220f);display:flex;flex-direction:column;font-family:var(--px);overflow:hidden}
#lupo.hide{display:none}
#lupo .lu-top{display:flex;align-items:center;gap:8px;padding:calc(8px + var(--safe-top,0px)) 10px 8px;background:var(--gb4);color:var(--gb0);flex-shrink:0}
#lupo .lu-top b{flex:1;font-size:10px;line-height:1.4}
#lupo .lu-top small{display:block;font-size:7px;color:var(--gb1);margin-top:3px}
#lupo .lu-x{background:var(--gb3);color:var(--gb0);width:34px;height:34px;font:10px var(--px);border-radius:3px}
#lupo .lu-tm{font-size:12px;min-width:56px;text-align:right}
#lupo .lu-body{flex:1;overflow:auto;padding:10px 10px 14px;-webkit-overflow-scrolling:touch}
#lupo h3{font-size:9px;margin:14px 0 8px;color:var(--gb3);letter-spacing:.5px}
#lupo p,#lupo li{font-family:"Plus Jakarta Sans",system-ui,sans-serif;font-size:13px;line-height:1.45}
#lupo .lu-card{background:var(--gb1);border-radius:4px;padding:10px;margin-bottom:10px;box-shadow:inset 0 -3px 0 rgba(20,34,15,.2)}
#lupo .lu-role{display:flex;align-items:center;gap:10px;background:var(--gb4);color:var(--gb0);border-radius:4px;padding:10px;cursor:pointer}
#lupo .lu-role .ic{font-size:28px}
#lupo .lu-role b{font-size:9px;line-height:1.5;display:block}
#lupo .lu-role small{display:block;font-family:"Plus Jakarta Sans",system-ui,sans-serif;font-size:12px;line-height:1.4;margin-top:4px;color:var(--gb1)}
#lupo .lu-role.S{background:#6b1424}
#lupo .lu-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:8px}
#lupo .lu-p{position:relative;background:var(--gb1);border-radius:4px;padding:8px 4px 6px;text-align:center;font-size:7px;line-height:1.5;color:var(--gb4);border:2px solid transparent}
#lupo .lu-p img{width:52px;height:52px;border-radius:50%;object-fit:cover;display:block;margin:0 auto 5px;background:var(--gb2)}
#lupo .lu-p .nm{display:block;word-break:break-word}
#lupo .lu-p .tg{display:block;font-size:6px;color:var(--gb2);margin-top:2px}
#lupo .lu-p.dead{opacity:.45}
#lupo .lu-p.dead img{filter:grayscale(1)}
#lupo .lu-p.dead::after{content:"✖";position:absolute;top:6px;left:50%;transform:translateX(-50%);font-size:40px;color:#8e1d31;opacity:.7}
#lupo .lu-p.mine{border-color:var(--gb3)}
#lupo .lu-p.can{cursor:pointer}
#lupo .lu-p.sel{border-color:#8e1d31;background:var(--gb0);box-shadow:0 0 0 2px #8e1d31}
#lupo .lu-p .vc{position:absolute;top:4px;right:4px;background:#8e1d31;color:#fff;border-radius:99px;min-width:18px;padding:3px 4px;font-size:8px}
#lupo .lu-p .mt{position:absolute;top:4px;left:4px;font-size:14px}
#lupo .lu-btn{display:block;width:100%;padding:13px 8px;margin-top:10px;border-radius:4px;background:var(--gb4);color:var(--gb0);font:9px/1.4 var(--px)}
#lupo .lu-btn.sec{background:var(--gb2)}
#lupo .lu-btn:disabled{opacity:.4}
#lupo .lu-sp{display:flex;gap:6px}
#lupo .lu-sp button{flex:1;padding:9px 2px;border-radius:3px;background:var(--gb1);color:var(--gb4);font:7px/1.5 var(--px)}
#lupo .lu-sp button.on{background:var(--gb4);color:var(--gb0)}
#lupo .lu-log li{margin:0 0 6px 16px}
#lupo .lu-news{background:var(--gb4);color:var(--gb0);border-radius:4px;padding:10px;font-size:12px;margin-bottom:10px}
#lupo .lu-news p{margin:0}
#lupo .lu-chat{flex-shrink:0;border-top:3px solid var(--gb3);background:var(--gb1);display:flex;flex-direction:column;max-height:42%}
#lupo .lu-chat.hide{display:none}
#lupo .lu-msgs{overflow:auto;padding:6px 10px;flex:1;min-height:60px}
#lupo .lu-msgs div{font-family:"Plus Jakarta Sans",system-ui,sans-serif;font-size:13px;line-height:1.35;margin:3px 0}
#lupo .lu-msgs b{font-family:var(--px);font-size:8px;margin-right:4px}
#lupo .lu-in{display:flex;gap:6px;padding:6px 8px calc(6px + var(--safe-bot,0px))}
#lupo .lu-in input{flex:1;min-width:0;padding:10px;border-radius:3px;border:2px solid var(--gb3);background:var(--gb0);font-size:15px;color:var(--gb4)}
#lupo .lu-in button{padding:0 12px;border-radius:3px;background:var(--gb4);color:var(--gb0);font:8px var(--px)}
#lupo .lu-win{text-align:center;padding:16px 8px;border-radius:4px;background:var(--gb4);color:var(--gb0);font-size:12px;line-height:1.6}
#lupo .lu-win.S{background:#6b1424}
#lupo .lu-inbox{background:#23307a;color:#fff;border-radius:4px;padding:10px;margin-bottom:10px;font-size:13px}
`;

function build() {
    if($('lupo')) return;
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    const d = document.createElement('div'); d.id = 'lupo'; d.className = 'hide';
    d.innerHTML = `<div class="lu-top"><button class="lu-x" id="luX">✕</button><b id="luTitle">LUPO IN CENTRALE<small id="luSub"></small></b><span class="lu-tm" id="luTm"></span></div>
        <div class="lu-body" id="luBody"></div>
        <div class="lu-chat hide" id="luChat"><div class="lu-msgs" id="luMsgs"></div>
        <div class="lu-in"><input id="luIn" maxlength="200" placeholder="Scrivi agli altri…" enterkeyhint="send"><button id="luSend">INVIA</button></div></div>`;
    document.body.appendChild(d);
    $('luX').onclick = close;
    $('luSend').onclick = sendChat;
    $('luIn').onkeydown = e => { if(e.key === 'Enter') sendChat(); };
    $('luBody').addEventListener('click', onClick);
}

async function open() {
    build();
    if(!ME) { openWho(() => open()); return; }
    $('home').classList.add('hide'); $('lupo').classList.remove('hide');
    try { fsOn(); } catch(e) {}
    $('luBody').innerHTML = '<p>Collegamento…</p>';
    try {
        const app = await fb(); LREF = app.firestore().collection('derby118').doc(RID);
        if(unsub) unsub();
        unsub = LREF.onSnapshot(s => { L = s.exists ? s.data() : null; onDoc(); }, e => { $('luBody').innerHTML = `<p>Errore di rete (${esc(e && e.code || '')}). Riprova.</p>`; });
    } catch(e) { $('luBody').innerHTML = '<p>Non riesco a collegarmi: controlla la rete.</p>'; }
    clearInterval(tick); tick = setInterval(onTick, 1000);
    if(SND) try { musicStop(); } catch(e) {}
}
function close() {
    if(unsub) { unsub(); unsub = null; } clearInterval(tick); tick = null;
    $('lupo').classList.add('hide'); $('home').classList.remove('hide');
    try { renderAll(); conShow('menu'); } catch(e) {}
}

// ── documento cambiato ──
async function onDoc() {
    const me = myKey();
    if(L && L.id) {
        try { await myKeys(L.id); } catch(e) {}
        // il mio ruolo (cifrato per me dall'host)
        if(L.r && L.r[me] && roleFor !== L.id && P()[L.host]) {
            try { const o = await dec(P()[L.host].pk, L.r[me]); role = o.r; mates = o.m || []; roleFor = L.id; showRole = true; inbox = LS.get('lupo_in_' + L.id, []); } catch(e) { console.warn('Lupo: ruolo non leggibile', e); }
        }
        if(roleFor !== L.id && !(L.r && L.r[me])) { role = null; mates = []; }
        // risposta dell'ispettore
        const ib = L.inb && L.inb[me];
        if(ib && P()[L.host] && !inbox.some(x => x.r === ib.r)) {
            try { const o = await dec(P()[L.host].pk, ib); inbox.push({ r: ib.r, x: o.x }); LS.set('lupo_in_' + L.id, inbox); vib([40, 30, 40]); } catch(e) {}
        }
    }
    const stKey = L ? L.id + L.st + L.rnd : '';
    if(stKey !== lastSt) { if(lastSt) { vib([60, 40, 60]); try { beep(L && L.st === 'night' ? 300 : 880, .15, 'square', .06); } catch(e) {} } lastSt = stKey; sel = null; }
    if(L && L.st === 'end') givePoints();
    render();
    if(isHost()) hostStep();
}
function onTick() {
    const el = $('luTm'); if(!el) return;
    if(L && L.dl && (L.st === 'night' || L.st === 'day')) { const s = Math.max(0, Math.ceil((L.dl - now()) / 1000)); el.textContent = s >= 3600 ? Math.floor(s / 3600) + 'h' + String(Math.floor(s % 3600 / 60)).padStart(2, '0') : Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
    else el.textContent = '';
    if(isHost()) hostStep();
}

// ── disegno ──
function tile(k, o) {
    const p = P()[k], dead = p.al === false, me = k === myKey();
    const cls = ['lu-p', dead ? 'dead' : '', me ? 'mine' : '', o.can ? 'can' : '', sel === k ? 'sel' : ''].join(' ');
    const rv = L.rv && L.rv[k] ? ROLES[L.rv[k]].ic + ' ' + ROLES[L.rv[k]].n.split(' ')[0] : '';
    return `<div class="${cls}" data-k="${k}">${o.vc ? `<span class="vc">${o.vc}</span>` : ''}${mates.includes(k) && role === 'S' ? '<span class="mt">🐺</span>' : ''}
        <img src="${faceSrc(p.n)}" alt=""><span class="nm">${esc(nickOf(p.n).toUpperCase())}</span><span class="tg">${me ? 'TU' : rv || (p.t === 'A' ? 'AUTISTA' : 'INFERMIERE')}</span></div>`;
}
function roleBox() {
    if(!role) return '';
    const R = ROLES[role];
    if(!showRole) return `<div class="lu-role" data-act="role"><span class="ic">🂠</span><div><b>IL TUO RUOLO È NASCOSTO</b><small>Tocca per vederlo (occhio a chi ti guarda il telefono)</small></div></div>`;
    const ms = role === 'S' && mates.length > 1 ? `<small>Gli altri sabotatori: ${mates.filter(k => k !== myKey()).map(k => esc(nickOf((P()[k] || {}).n || k))).join(', ')}</small>` : '';
    return `<div class="lu-role ${role}" data-act="role"><span class="ic">${R.ic}</span><div><b>${R.n}</b><small>${R.d}</small>${ms}<small>Tocca per nascondere</small></div></div>`;
}
function newsBox() {
    const lg = (L.log || []).slice(-3).reverse();
    return lg.length ? `<div class="lu-news">${lg.map((x, i) => `<p style="${i ? 'opacity:.7;font-size:11px;margin-top:6px' : ''}">${esc(x)}</p>`).join('')}</div>` : '';
}
function render() {
    const B = $('luBody'), me = myKey(), sub = $('luSub');
    $('luChat').classList.add('hide');
    if(!L || !L.st || (L.st === 'lobby' && !Object.keys(P()).length) || stale()) {
        sub.textContent = 'NESSUNA PARTITA APERTA';
        B.innerHTML = `${rules()}<h3>VELOCITÀ</h3>${speedSel()}<button class="lu-btn" data-act="create">APRI UNA PARTITA</button>
            <p style="margin-top:10px">Chi apre la partita la guida: il suo telefono deve restare con il Derby aperto finché si gioca.</p>`;
        return;
    }
    const ps = Object.keys(P()), inG = !!P()[me];
    if(L.st === 'lobby') {
        sub.textContent = 'SALA D\'ATTESA · ' + ps.length + ' GIOCATORI';
        B.innerHTML = `<div class="lu-card"><p>Host: <b>${esc(nickOf((P()[L.host] || {}).n || ''))}</b> · ${SPEED[L.sp || 'v'].n} (${SPEED[L.sp || 'v'].t})</p></div>
            <div class="lu-grid">${ps.map(k => tile(k, {})).join('')}</div>
            ${inG ? `<button class="lu-btn sec" data-act="leave">ESCI DALLA PARTITA</button>` : `<button class="lu-btn" data-act="join">ENTRA NELLA PARTITA</button>`}
            ${isHost() ? `<h3>VELOCITÀ</h3>${speedSel(L.sp)}<button class="lu-btn" data-act="start" ${ps.length < MIN_P ? 'disabled' : ''}>AVVIA (${ps.length < MIN_P ? 'servono almeno ' + MIN_P + ' giocatori' : ps.length + ' giocatori'})</button>` : '<p style="margin-top:10px">Aspetta che l\'host avvii la partita.</p>'}
            ${rules()}`;
        return;
    }
    if(L.st === 'end') {
        sub.textContent = 'PARTITA FINITA';
        const w = L.win === 'S';
        B.innerHTML = `<div class="lu-win ${L.win}">${w ? '🐺 HANNO VINTO I SABOTATORI DEI TURNI!' : '🚑 HANNO VINTO GLI OPERATORI!'}<br><small style="font-size:8px">${inG && role ? (((role === 'S') === w) ? `HAI VINTO: +${PTS} PUNTI ALLA TUA SQUADRA` : 'HAI PERSO') : ''}</small></div>
            ${newsBox()}<h3>TUTTI I RUOLI</h3><div class="lu-grid">${ps.map(k => tile(k, {})).join('')}</div>
            <button class="lu-btn" data-act="create">NUOVA PARTITA</button>`;
        return;
    }
    const meAlive = inG && P()[me].al !== false, night = L.st === 'night';
    sub.textContent = (night ? '🌙 NOTTE ' : '☀️ GIORNO ') + L.rnd + ' · VIVI ' + alive().length + '/' + ps.length + (isHost() ? ' · SEI L\'HOST' : '');
    let act = '';
    const hostOk = L.hb && now() - L.hb < 90000;
    const waitHost = !hostOk && !isHost() ? `<p style="color:#8e1d31;margin-top:8px">L'host (${esc(nickOf((P()[L.host] || {}).n || ''))}) non ha il Derby aperto: la partita va avanti quando torna.</p>` : '';
    let vc = {};
    if(!inG) act = '<p>Stai guardando: la partita era già cominciata.</p>';
    else if(!meAlive) act = '<p>Sei stato tolto dal turno: guardi la partita fino alla fine (senza scrivere).</p>';
    else if(night) {
        const done = L.a && L.a[me] && L.a[me].r === L.rnd;
        const q = { S: 'Chi mandi in ferie forzate?', M: 'Chi proteggi stanotte?', I: 'Di chi controlli il badge?', O: 'Di chi sospetti?' }[role] || 'Scegli un collega';
        act = done ? '<p>✔ Scelta fatta. Aspetta che finisca la notte.</p>' : `<p><b>${q}</b> Tocca una faccia e conferma.</p><button class="lu-btn" data-act="night" ${sel ? '' : 'disabled'}>CONFERMA${sel ? ': ' + esc(nickOf(P()[sel].n).toUpperCase()) : ''}</button>`;
    } else {
        Object.values(L.v || {}).forEach(v => { if(v.r === L.rnd) vc[v.to] = (vc[v.to] || 0) + 1; });
        const mv = L.v && L.v[me] && L.v[me].r === L.rnd ? L.v[me].to : null;
        act = `<p><b>Chi trasferiamo?</b> Parlate in chat e votate (si può cambiare voto). Con il pareggio non si trasferisce nessuno.</p>
            ${mv ? `<p>Il tuo voto: <b>${esc(nickOf(P()[mv].n))}</b></p>` : ''}<button class="lu-btn" data-act="vote" ${sel && sel !== mv ? '' : 'disabled'}>VOTA${sel ? ': ' + esc(nickOf(P()[sel].n).toUpperCase()) : ''}</button>`;
    }
    const canPick = k => inG && meAlive && P()[k].al !== false && (night ? (role === 'S' ? !mates.includes(k) : role === 'M' ? true : k !== me) && !(L.a && L.a[me] && L.a[me].r === L.rnd) : k !== me);
    const ib = inbox.length ? `<div class="lu-inbox">🔍 ${inbox.slice(-3).map(x => esc(x.x)).join('<br>')}</div>` : '';
    B.innerHTML = `${roleBox()}${newsBox()}${ib}<div class="lu-card">${act}${waitHost}</div>
        <div class="lu-grid">${ps.map(k => tile(k, { can: canPick(k), vc: vc[k] })).join('')}</div>
        ${isHost() ? '<button class="lu-btn sec" data-act="skip">HOST: CHIUDI ADESSO LA ' + (night ? 'NOTTE' : 'GIORNATA') + '</button><button class="lu-btn sec" data-act="abort">HOST: ANNULLA LA PARTITA</button>' : ''}`;
    // chat solo di giorno
    if(!night) {
        $('luChat').classList.remove('hide');
        $('luIn').disabled = !(inG && meAlive); $('luIn').placeholder = inG && meAlive ? 'Scrivi agli altri…' : 'Solo chi è in turno può scrivere';
        const msgs = Object.entries(L.c || {}).filter(([, m]) => m.r === L.rnd).sort((a, b) => a[0] < b[0] ? -1 : 1).slice(-60);
        const box = $('luMsgs'), atEnd = box.scrollTop + box.clientHeight >= box.scrollHeight - 30;
        box.innerHTML = msgs.length ? msgs.map(([, m]) => `<div><b>${esc(nickOf((P()[m.k] || {}).n || '?').toUpperCase())}</b>${esc(m.x)}</div>`).join('') : '<div style="opacity:.6">Nessun messaggio. Chi sospettate?</div>';
        if(atEnd) box.scrollTop = box.scrollHeight;
    }
}
function speedSel(cur) { cur = cur || speed; return `<div class="lu-sp">${Object.entries(SPEED).map(([k, s]) => `<button data-sp="${k}" class="${k === cur ? 'on' : ''}">${s.n}<br><small style="font-size:6px">${s.t}</small></button>`).join('')}</div>`; }
function rules() {
    return `<h3>COME SI GIOCA</h3><ul class="lu-log">
        <li>Tra gli operatori si nascondono i <b>sabotatori dei turni</b> 🐺 (uno ogni 4-5 giocatori).</li>
        <li><b>Notte</b>: tutti scelgono una faccia. I sabotatori mandano qualcuno in ferie forzate, il medico ⛑️ protegge, l'ispettore 🔍 scopre se uno è sabotatore.</li>
        <li><b>Giorno</b>: si scopre chi è stato colpito, si discute in chat e si vota chi trasferire.</li>
        <li>Vincono gli operatori se trasferiscono tutti i sabotatori; vincono i sabotatori se diventano tanti quanti gli altri.</li>
        <li>Chi vince porta ${PTS} punti alla sua squadra (autisti o infermieri). Nessun limite di giocatori, minimo ${MIN_P}.</li></ul>`;
}
// partita abbandonata: l'host non si fa vivo da 3 minuti in sala d'attesa, da 20 minuti durante il gioco
function isStale(d) { return !!(d && d.st && d.st !== 'end' && now() - (d.hb || d.at || 0) > (d.st === 'lobby' ? 180000 : STALE)); }
function stale() { return isStale(L); }

// ── tocchi ──
async function onClick(e) {
    const sp = e.target.closest('[data-sp]');
    if(sp) { speed = sp.dataset.sp; if(L && L.st === 'lobby' && isHost()) LREF.update({ sp: speed }).catch(() => {}); else render(); return; }
    const t = e.target.closest('.lu-p.can'); if(t) { sel = t.dataset.k; render(); return; }
    const a = e.target.closest('[data-act]'); if(!a || busy) return;
    const act = a.dataset.act, me = myKey();
    if(act === 'role') { showRole = !showRole; render(); return; }
    busy = true;
    try {
        if(act === 'create') await create();
        else if(act === 'join') { const k = await myKeys(L.id); await LREF.update({ ['p.' + me]: { n: ME.n, t: ME.t, pk: k.pub, at: now() } }); }
        else if(act === 'leave') {
            const rest = Object.keys(P()).filter(k => k !== me);
            const up = { ['p.' + me]: firebase.firestore.FieldValue.delete() };
            if(L.host === me) { if(rest.length) up.host = rest[0]; else up.st = 'end'; }
            await LREF.update(up);
        }
        else if(act === 'start') await hostStart();
        else if(act === 'night' && sel) { const k = await myKeys(L.id); const box = await enc(P()[L.host].pk, { t: sel, r: L.rnd }); await LREF.update({ ['a.' + me]: { r: L.rnd, iv: box.iv, ct: box.ct } }); sel = null; }
        else if(act === 'vote' && sel) { await LREF.update({ ['v.' + me]: { to: sel, r: L.rnd } }); sel = null; }
        else if(act === 'skip' && isHost()) await hostResolve(true);
        else if(act === 'abort' && isHost()) { if(confirmAbort()) await LREF.update({ st: 'end', win: '', log: (L.log || []).concat(['Partita annullata dall\'host.']) }); }
    } catch(err) { console.warn('Lupo', err); toast('Non riuscito: controlla la rete'); }
    busy = false; render();
}
let abortAt = 0;
function confirmAbort() { if(now() - abortAt < 4000) return true; abortAt = now(); toast('Tocca di nuovo per annullare'); return false; }
async function sendChat() {
    const x = $('luIn').value.trim().slice(0, 200), me = myKey();
    if(!x || !L || L.st !== 'day' || !P()[me] || P()[me].al === false) return;
    $('luIn').value = '';
    try { await LREF.update({ ['c.' + now() + '_' + Math.random().toString(36).slice(2, 6)]: { k: me, x, r: L.rnd } }); } catch(e) { toast('Messaggio non inviato'); }
}

// ── host ──
async function create() {
    const gid = now().toString(36) + Math.random().toString(36).slice(2, 6), me = myKey();
    const k = await myKeys(gid);
    await LREF.firestore.runTransaction(async tx => {
        const s = await tx.get(LREF), d = s.exists ? s.data() : null;
        if(d && d.st && d.st !== 'end' && !isStale(d) && Object.keys(d.p || {}).length) throw new Error('già aperta');
        tx.set(LREF, { id: gid, st: 'lobby', host: me, sp: speed, at: now(), hb: now(), rnd: 0, p: { [me]: { n: ME.n, t: ME.t, pk: k.pub, at: now() } }, r: {}, a: {}, v: {}, c: {}, inb: {}, rv: {}, log: [] });
    }).catch(e => { if(String(e.message).includes('già aperta')) toast('C\'è già una partita aperta'); else throw e; });
}
async function hostStart() {
    const ks = Object.keys(P()); if(ks.length < MIN_P) return;
    await myKeys(L.id);
    const n = ks.length, nS = n <= 5 ? 1 : n <= 8 ? 2 : Math.round(n / 4.5);
    const order = ks.slice(); for(let i = order.length - 1; i > 0; i--) { const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1); [order[i], order[j]] = [order[j], order[i]]; }
    const roles = {}; order.forEach((k, i) => roles[k] = i < nS ? 'S' : i === nS ? 'I' : (i === nS + 1 && n >= 5) ? 'M' : 'O');
    const sab = ks.filter(k => roles[k] === 'S');
    LS.set('lupo_h_' + L.id, roles);
    const r = {}; for(const k of ks) r[k] = await enc(P()[k].pk, { r: roles[k], m: roles[k] === 'S' ? sab : [] });
    const al = {}; ks.forEach(k => al['p.' + k + '.al'] = true);
    await LREF.update(Object.assign({ r, st: 'night', rnd: 1, dl: now() + SPEED[L.sp || 'v'].night * 1000, hb: now(), a: {}, v: {}, c: {}, inb: {}, rv: {}, log: [`La partita comincia: ${n} giocatori, ${nS} sabotator${nS > 1 ? 'i' : 'e'} tra voi. Prima notte…`] }, al));
}
let hbAt = 0;
async function hostStep() {
    if(!L || busy || !isHost() || L.st === 'end') return;
    if(now() - hbAt > 30000) { hbAt = now(); LREF.update({ hb: now() }).catch(() => {}); }   // "l'host c'è"
    if(L.st !== 'night' && L.st !== 'day') return;
    const al = alive();
    const all = L.st === 'night' ? al.every(k => L.a && L.a[k] && L.a[k].r === L.rnd) : al.every(k => L.v && L.v[k] && L.v[k].r === L.rnd);
    if(all || now() >= L.dl) { busy = true; try { await hostResolve(false); } catch(e) { console.warn('Lupo host', e); } busy = false; }
}
function winner(P2, roles) {
    const al = Object.keys(P2).filter(k => P2[k].al !== false), s = al.filter(k => roles[k] === 'S').length;
    return s === 0 ? 'O' : s >= al.length - s ? 'S' : '';
}
async function hostResolve(force) {
    const roles = LS.get('lupo_h_' + L.id, null);
    if(!roles) { toast('Ruoli non trovati su questo telefono'); return; }
    await myKeys(L.id);
    const st = L.st, rnd = L.rnd, P2 = JSON.parse(JSON.stringify(P())), al = Object.keys(P2).filter(k => P2[k].al !== false);
    const log = (L.log || []).slice(-30), up = { hb: now() }, nm = k => nickOf(P2[k].n);
    if(st === 'night') {
        const acts = {};
        for(const k of al) { const b = L.a && L.a[k]; if(b && b.r === rnd) try { const o = await dec(P2[k].pk, b); if(o.r === rnd && P2[o.t]) acts[k] = o.t; } catch(e) {} }
        // sabotatori: vince la scelta più votata (pareggio: a caso)
        const cnt = {}; al.filter(k => roles[k] === 'S' && acts[k]).forEach(k => cnt[acts[k]] = (cnt[acts[k]] || 0) + 1);
        const top = Math.max(0, ...Object.values(cnt)), cand = Object.keys(cnt).filter(k => cnt[k] === top && roles[k] !== 'S');
        const victim = cand.length ? cand[Math.floor(Math.random() * cand.length)] : null;
        const doc = al.find(k => roles[k] === 'M'), saved = doc && acts[doc];
        const insp = al.find(k => roles[k] === 'I');
        if(insp && acts[insp] && P2[acts[insp]]) up['inb.' + insp] = Object.assign({ r: rnd }, await enc(P2[insp].pk, { x: `Notte ${rnd}: ${nm(acts[insp])} ${roles[acts[insp]] === 'S' ? 'È UN SABOTATORE! 🐺' : 'non è un sabotatore.'}` }));
        if(victim && victim !== saved) { P2[victim].al = false; up['p.' + victim + '.al'] = false; up['rv.' + victim] = roles[victim]; log.push(`☀️ Giorno ${rnd}: stanotte ${nm(victim)} è stato mandato in ferie forzate. Era ${ROLES[roles[victim]].n}.`); }
        else log.push(`☀️ Giorno ${rnd}: notte tranquilla, nessuno è stato mandato in ferie${victim ? ' (il medico ha salvato qualcuno!)' : ''}.`);
        const w = winner(P2, roles);
        if(w) return finish(w, roles, log, up);
        Object.assign(up, { st: 'day', dl: now() + SPEED[L.sp || 'v'].day * 1000, v: {}, log });
    } else {
        const cnt = {}; al.forEach(k => { const v = L.v && L.v[k]; if(v && v.r === rnd && P2[v.to] && P2[v.to].al !== false) cnt[v.to] = (cnt[v.to] || 0) + 1; });
        const top = Math.max(0, ...Object.values(cnt)), cand = Object.keys(cnt).filter(k => cnt[k] === top);
        if(top > 0 && cand.length === 1) { const k = cand[0]; P2[k].al = false; up['p.' + k + '.al'] = false; up['rv.' + k] = roles[k]; log.push(`🚐 Votazione: ${nm(k)} viene trasferito con ${top} vot${top > 1 ? 'i' : 'o'}. Era ${ROLES[roles[k]].n}.`); }
        else log.push(top ? '🚐 Votazione in pareggio: nessuno viene trasferito.' : '🚐 Nessun voto: nessuno viene trasferito.');
        const w = winner(P2, roles);
        if(w) return finish(w, roles, log, up);
        Object.assign(up, { st: 'night', rnd: rnd + 1, dl: now() + SPEED[L.sp || 'v'].night * 1000, a: {}, c: {}, log: log.concat([`🌙 Notte ${rnd + 1}…`]) });
    }
    await LREF.firestore.runTransaction(async tx => { const s = await tx.get(LREF), d = s.data(); if(!d || d.st !== st || d.rnd !== rnd) return; tx.update(LREF, up); });
}
async function finish(w, roles, log, up) {
    log.push(w === 'S' ? '🐺 I sabotatori dei turni hanno preso la centrale!' : '🚑 Tutti i sabotatori sono stati trasferiti: la centrale è salva!');
    Object.assign(up, { st: 'end', win: w, rv: roles, log, end: now() });
    const st = L.st, rnd = L.rnd;
    await LREF.firestore.runTransaction(async tx => { const s = await tx.get(LREF), d = s.data(); if(!d || d.st !== st || d.rnd !== rnd) return; tx.update(LREF, up); });
}
// a fine partita chi ha vinto porta i punti alla sua squadra (una volta per partita)
function givePoints() {
    const me = myKey(); if(!L.win || !P()[me] || !role || roleFor !== L.id) return;
    const done = LS.get('lupo_pts', []); if(done.includes(L.id)) return;
    LS.set('lupo_pts', done.concat([L.id]).slice(-30));
    if((role === 'S') === (L.win === 'S')) { try { saveGame(4, PTS, !isOver()); } catch(e) {} }
}

window.LUPO = { open, close, get open_() { return !$('lupo') || !$('lupo').classList.contains('hide'); } };
})();
