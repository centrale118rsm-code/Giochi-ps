// CODICE ROSSO — guida l'ambulanza in 3D sulla superstrada di San Marino (gioco 6 del Derby, 20/12)
// Nato dal vecchio "Codice Rosso" di Mat; ora con chiamate della Centrale (facce dei colleghi), paesi veri,
// prima prendi il paziente e poi lo porti all'Ospedale di Stato, punti nella sfida autisti contro infermieri.
(function(){
'use strict';
const $ = id => document.getElementById(id);
let THREE = null, built = false, inited = false, rafId = 0, api = null;

const CSS = `
#cr{position:fixed;inset:0;z-index:300;background:#0a0c13;color:#f2f0ea;font-family:'Saira Condensed','Arial Narrow','Roboto Condensed',sans-serif;overflow:hidden;touch-action:none;
  --night:#0a0c13;--ink:#f2f0ea;--dim:#9095a9;--red:#ff2f3c;--blue:#3d8bff;--amber:#ffb53f;--panel:rgba(14,16,26,.62);--line:rgba(242,240,234,.16);
  --display:'Saira Stencil One','Impact','Arial Black',sans-serif;--hud:'Saira Condensed','Arial Narrow','Roboto Condensed',sans-serif}
#cr.hide{display:none}
#cr [hidden]{display:none!important}
#cr *{box-sizing:border-box}
#cr canvas.cr-c{position:absolute;inset:0;width:100%;height:100%;display:block}
#cr button{font-family:var(--hud);cursor:pointer;border:0}
#cr .cr-ui{position:absolute;inset:0;display:flex;flex-direction:column;gap:10px;pointer-events:none;
  padding-left:max(16px, env(safe-area-inset-left,0px));padding-right:max(16px, env(safe-area-inset-right,0px));
  padding-block:calc(env(safe-area-inset-top,0px) + 12px) calc(env(safe-area-inset-bottom,0px) + 14px)}
#cr .cr-ui button{pointer-events:auto}
#cr .cr-top{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}
#cr .cr-lbl{display:block;font-size:11px;letter-spacing:.2em;color:var(--dim);font-weight:700}
#cr .cr-big{display:block;font-weight:800;font-size:40px;line-height:.95;font-variant-numeric:tabular-nums;text-shadow:0 2px 12px rgba(0,0,0,.7)}
#cr .cr-clock.low .cr-big{color:var(--red);animation:crPulse .5s ease-in-out infinite alternate}
@keyframes crPulse{to{opacity:.55}}
#cr .cr-hp{display:flex;gap:6px;margin-top:7px}
#cr .cr-hp i{width:15px;height:15px;display:block;
  background:linear-gradient(var(--red),var(--red)) center/100% 34% no-repeat,linear-gradient(var(--red),var(--red)) center/34% 100% no-repeat;
  filter:drop-shadow(0 0 4px rgba(255,47,60,.6));transition:opacity .3s}
#cr .cr-hp i.lost{opacity:.16;filter:none}
#cr .cr-right{display:flex;gap:10px;align-items:flex-start}
#cr .cr-score{text-align:right}
#cr .cr-combo{display:block;color:var(--amber);font-weight:800;font-size:16px;min-height:19px;letter-spacing:.06em}
#cr .cr-icon{width:40px;height:40px;border-radius:50%;background:var(--panel);border:1px solid var(--line);color:var(--ink);display:grid;place-items:center;padding:0}
#cr .cr-icon svg{width:16px;height:16px;fill:currentColor}
#cr .cr-route{align-self:center;width:min(380px,100%);display:flex;flex-direction:column;gap:5px;align-items:center}
#cr .cr-routebar{width:100%;height:6px;border-radius:3px;background:rgba(242,240,234,.13);overflow:hidden}
#cr .cr-routebar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#1f5fd0,#8fc0ff);box-shadow:0 0 10px rgba(61,139,255,.7)}
#cr .cr-routebar.pick i{background:linear-gradient(90deg,#c01d2a,#ff8a92);box-shadow:0 0 10px rgba(255,47,60,.7)}
#cr .cr-routetxt{font-size:14px;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;letter-spacing:.06em;font-weight:700;text-shadow:0 1px 8px rgba(0,0,0,.8);text-align:center}
#cr .cr-routetxt b{font-variant-numeric:tabular-nums}
#cr .cr-radio{align-self:center;display:flex;gap:10px;align-items:center;width:min(360px,100%);background:rgba(10,12,20,.82);border:1px solid rgba(255,47,60,.45);border-radius:10px;padding:7px 10px 7px 7px;
  box-shadow:0 6px 22px rgba(0,0,0,.5);transform:translateY(-8px);opacity:0;transition:opacity .25s,transform .25s}
#cr .cr-radio.on{opacity:1;transform:none}
#cr .cr-radio img{width:46px;height:46px;border-radius:50%;object-fit:cover;background:#222;flex:none;border:2px solid var(--red)}
#cr .cr-radio small{display:block;font-size:10px;letter-spacing:.18em;color:#ff9aa1;font-weight:800}
#cr .cr-radio span{display:block;font-size:16px;line-height:1.15;font-weight:700}
#cr .cr-spacer{flex:1}
#cr .cr-map{position:absolute;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 112px);width:124px;height:124px;border-radius:12px;background:rgba(10,12,20,.72);border:1px solid var(--line);pointer-events:none}
#cr .cr-junc{position:absolute;left:12px;right:146px;bottom:calc(env(safe-area-inset-bottom,0px) + 170px);display:none;flex-direction:column;gap:6px;pointer-events:none}
#cr .cr-junc.on{display:flex}
#cr .cr-junc small{font-size:12px;letter-spacing:.18em;font-weight:800;color:#ffd54a;text-shadow:0 1px 6px #000}
#cr .cr-chips{display:flex;gap:6px}
#cr .cr-chips b{flex:1;min-width:0;background:rgba(23,71,166,.55);border:1.5px solid rgba(255,255,255,.35);border-radius:6px;padding:5px 4px;font-size:13px;line-height:1.1;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#cr .cr-chips b.on{background:#1747a6;border-color:#fff;box-shadow:0 0 12px rgba(143,184,255,.8)}
#cr .cr-pads{display:flex;justify-content:space-between;align-items:flex-end;gap:8px}
#cr .cr-pg{display:flex;gap:10px;flex:none}
#cr .cr-speedo{flex:1;min-width:0;text-align:center;padding-bottom:4px}
#cr .cr-kmh{font-weight:800;font-size:34px;font-variant-numeric:tabular-nums;line-height:1;text-shadow:0 2px 12px rgba(0,0,0,.7)}
#cr .cr-speedo small{display:block;font-size:11px;letter-spacing:.2em;color:var(--dim);font-weight:700}
#cr .cr-tbar{width:min(140px,100%);height:6px;border-radius:3px;background:rgba(242,240,234,.13);margin:6px auto 0;overflow:hidden}
#cr .cr-tbar i{display:block;height:100%;width:50%;background:var(--blue);box-shadow:0 0 10px var(--blue)}
#cr .cr-driver{display:flex;gap:6px;align-items:center;justify-content:center;margin-top:6px;font-size:11px;letter-spacing:.14em;color:var(--dim);font-weight:700}
#cr .cr-driver img{width:22px;height:22px;border-radius:50%;object-fit:cover}
#cr .cr-pad{width:66px;height:66px;border-radius:50%;border:1.5px solid rgba(242,240,234,.28);background:rgba(16,18,28,.55);color:var(--ink);
  font-weight:800;font-size:13px;letter-spacing:.08em;display:grid;place-items:center;padding:0;backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);touch-action:none}
#cr .cr-pad svg{width:24px;height:24px;fill:currentColor}
#cr .cr-pad.on{background:rgba(242,240,234,.24);transform:scale(.95)}
#cr .cr-pad.turbo{border-color:rgba(61,139,255,.7);color:#bcd6ff}
#cr .cr-pad.turbo.on{background:rgba(61,139,255,.45)}
#cr .cr-pad.siren{border-color:rgba(255,47,60,.7);color:#ffd0d3;background:conic-gradient(rgba(255,47,60,.42) calc(var(--r,1)*360deg),rgba(16,18,28,.55) 0)}
#cr .cr-pad.siren.ready{box-shadow:0 0 16px rgba(255,47,60,.45)}
#cr .cr-keys{display:none}
@media (pointer:fine){
  #cr .cr-pg{display:none}
  #cr .cr-keys{display:block;text-align:center;color:var(--dim);font-size:13px;letter-spacing:.08em;font-weight:500}
}
#cr .cr-toasts{position:absolute;left:0;right:0;top:36%;display:flex;flex-direction:column;align-items:center;gap:4px;pointer-events:none}
#cr .cr-toast{font-family:var(--display);font-size:clamp(22px,6.5vw,34px);letter-spacing:.03em;text-shadow:0 0 18px rgba(0,0,0,.9),0 2px 0 rgba(0,0,0,.5);animation:crTin 1.4s ease-out forwards;white-space:nowrap}
#cr .cr-toast.small{font-family:var(--hud);font-weight:800;font-size:18px;letter-spacing:.1em}
#cr .cr-toast.red{color:var(--red)} #cr .cr-toast.blue{color:#8fc0ff} #cr .cr-toast.amber{color:var(--amber)}
@keyframes crTin{0%{opacity:0;transform:translateY(12px) scale(.85)}14%{opacity:1;transform:none}72%{opacity:1}100%{opacity:0;transform:translateY(-18px)}}
#cr .cr-flash{position:absolute;inset:0;background:radial-gradient(circle,transparent 40%,rgba(255,30,40,.55));opacity:0;pointer-events:none;transition:opacity .5s}
#cr .cr-flash.hit{opacity:1;transition:none}
#cr .cr-ov{position:absolute;inset:0;z-index:5;display:flex;align-items:center;justify-content:center;overflow-y:auto;
  padding-left:max(16px, env(safe-area-inset-left,0px));padding-right:max(16px, env(safe-area-inset-right,0px));
  padding-block:calc(env(safe-area-inset-top,0px) + 20px) calc(env(safe-area-inset-bottom,0px) + 20px);
  background:linear-gradient(180deg,rgba(8,9,15,.25) 0%,rgba(8,9,15,.55) 45%,rgba(8,9,15,.92) 100%)}
#cr .cr-panel{width:min(430px,100%);display:flex;flex-direction:column;gap:14px}
#cr .cr-lightbar{display:flex;width:120px;height:8px;border-radius:4px;overflow:hidden;gap:4px}
#cr .cr-lightbar i{flex:1;border-radius:4px;background:var(--red);animation:crLb .5s steps(1) infinite}
#cr .cr-lightbar i+i{background:var(--blue);animation-delay:.25s}
@keyframes crLb{50%{opacity:.15}}
#cr .cr-eyebrow{font-weight:700;letter-spacing:.32em;font-size:12px;color:var(--dim)}
#cr h1{font-family:var(--display);font-weight:400;font-size:clamp(54px,17vw,96px);line-height:.86;margin:0;letter-spacing:.01em;color:var(--ink)}
#cr h1 span{color:var(--red);display:block}
#cr h2{font-family:var(--display);font-weight:400;font-size:clamp(38px,11vw,58px);line-height:.92;margin:0;color:var(--ink)}
#cr .cr-lede{font-size:18px;line-height:1.38;color:#d9d6cf;margin:0;max-width:36ch;font-weight:500}
#cr .cr-howto{display:grid;grid-template-columns:auto 1fr;gap:7px 14px;margin:0;font-size:16px;align-items:baseline}
#cr .cr-howto dt{color:var(--amber);font-weight:800;letter-spacing:.08em;font-size:14px}
#cr .cr-howto dd{margin:0;color:#d9d6cf}
#cr .cr-fine{display:none}
@media (pointer:fine){#cr .cr-fine{display:contents}#cr .cr-touch{display:none}}
#cr .cr-row{display:flex;gap:12px;align-items:center;flex-wrap:wrap}
#cr .cr-go{font-family:var(--display);font-size:30px;padding:12px 38px 14px;border-radius:6px;background:var(--red);color:#fff;letter-spacing:.06em;
  box-shadow:0 0 0 3px rgba(255,47,60,.25),0 12px 34px rgba(255,47,60,.35)}
#cr .cr-go:active{transform:translateY(1px)}
#cr .cr-ghost{font-weight:700;font-size:15px;letter-spacing:.1em;padding:12px 16px;border-radius:6px;background:transparent;color:var(--ink);border:1px solid var(--line)}
#cr .cr-best{color:var(--dim);font-size:15px;letter-spacing:.06em}
#cr .cr-best b{color:var(--ink);font-variant-numeric:tabular-nums}
#cr .cr-stats{display:grid;grid-template-columns:1fr 1fr;gap:12px 16px}
#cr .cr-stat{border-top:1px solid var(--line);padding-top:7px}
#cr .cr-stat span{display:block;font-size:11px;letter-spacing:.2em;color:var(--dim);font-weight:700}
#cr .cr-stat b{display:block;font-size:30px;font-weight:800;font-variant-numeric:tabular-nums;line-height:1.05}
#cr .cr-stat.hero{grid-column:1/-1}
#cr .cr-stat.hero b{font-size:52px;color:var(--amber)}
#cr .cr-record{color:var(--amber);font-weight:800;letter-spacing:.14em;font-size:14px}
#cr .cr-derby{color:#ffd0d3;font-weight:700;letter-spacing:.06em;font-size:14px}
`;

const HTML = `
<canvas class="cr-c" id="crC" aria-label="Superstrada di notte vista da dietro l'ambulanza"></canvas>
<div class="cr-flash" id="crFlash"></div>
<div class="cr-ui" id="crUi" hidden>
  <div class="cr-top">
    <div class="cr-clock" id="crClock">
      <span class="cr-lbl">TEMPO</span>
      <span class="cr-big" id="crTime">40.0</span>
      <div class="cr-hp" id="crHp" aria-label="Stato del mezzo"><i></i><i></i><i></i></div>
    </div>
    <div class="cr-right">
      <div class="cr-score">
        <span class="cr-lbl">PUNTI</span>
        <span class="cr-big" id="crScore">0</span>
        <span class="cr-combo" id="crCombo"></span>
      </div>
      <button class="cr-icon" id="crPauseBtn" aria-label="Pausa"><svg viewBox="0 0 16 16"><rect x="3" y="2" width="3.5" height="12" rx="1"/><rect x="9.5" y="2" width="3.5" height="12" rx="1"/></svg></button>
    </div>
  </div>
  <div class="cr-route">
    <div class="cr-routebar" id="crRouteBar"><i id="crRouteFill"></i></div>
    <span class="cr-routetxt" id="crRouteTxt"></span>
  </div>
  <div class="cr-radio" id="crRadio"><img id="crRadioImg" alt=""><div><small id="crRadioWho">CENTRALE 118</small><span id="crRadioTxt"></span></div></div>
  <div class="cr-toasts" id="crToasts"></div>
  <canvas class="cr-map" id="crMap" width="256" height="256"></canvas>
  <div class="cr-junc" id="crJunc"><small id="crJuncT">INCROCIO</small><div class="cr-chips" id="crChips"></div></div>
  <div class="cr-spacer"></div>
  <div class="cr-pads">
    <div class="cr-pg">
      <button class="cr-pad" id="crBL" aria-label="Sterza a sinistra"><svg viewBox="0 0 24 24"><path d="M15.5 3.5 7 12l8.5 8.5 1.8-1.8L10.6 12l6.7-6.7z"/></svg></button>
      <button class="cr-pad" id="crBR" aria-label="Sterza a destra"><svg viewBox="0 0 24 24"><path d="M8.5 3.5 17 12l-8.5 8.5-1.8-1.8 6.7-6.7-6.7-6.7z"/></svg></button>
    </div>
    <div class="cr-speedo">
      <span class="cr-kmh" id="crKmh">0</span><small>KM/H</small>
      <div class="cr-tbar"><i id="crTurboFill"></i></div>
      <div class="cr-driver"><img id="crDrvImg" alt=""><span id="crDrvName"></span></div>
    </div>
    <div class="cr-pg">
      <button class="cr-pad siren" id="crBS">SIRENA</button>
      <button class="cr-pad turbo" id="crBT">TURBO</button>
    </div>
  </div>
  <div class="cr-keys">← → sterza · ↓ frena · SPAZIO turbo · S sirena · P pausa</div>
</div>

<div class="cr-ov" id="crMenu">
  <div class="cr-panel">
    <div class="cr-lightbar" aria-hidden="true"><i></i><i></i></div>
    <span class="cr-eyebrow">118 · SAN MARINO · SUPERSTRADA</span>
    <h1>Codice <span>Rosso</span></h1>
    <p class="cr-lede">La Centrale ti dà via e castello: parti dall'Ospedale di Stato e a ogni incrocio scegli la corsia giusta, come sulle strade vere. Strada sbagliata = secondi persi. Poi riporta il paziente al Pronto Soccorso.</p>
    <dl class="cr-howto">
      <span class="cr-touch" style="display:contents">
        <dt>◀ ▶</dt><dd>Sterza tra le corsie</dd>
        <dt>TURBO</dt><dd>Tieni premuto per spingere</dd>
        <dt>SIRENA</dt><dd>Le auto davanti si spostano</dd>
      </span>
      <span class="cr-fine">
        <dt>← →</dt><dd>Sterza tra le corsie, ↓ per frenare</dd>
        <dt>SPAZIO</dt><dd>Turbo, tieni premuto</dd>
        <dt>S</dt><dd>Sirena: le auto davanti si spostano</dd>
      </span>
      <dt>INCROCI</dt><dd>Mettiti nella corsia della direzione giusta prima del cartello</dd>
      <dt>3 URTI</dt><dd>e l'ambulanza è fuori uso</dd>
    </dl>
    <div class="cr-row">
      <button class="cr-go" id="crStartBtn">PARTI</button>
      <button class="cr-ghost" id="crMute1" aria-pressed="false">AUDIO SÌ</button>
      <button class="cr-ghost" id="crExit1">ESCI</button>
    </div>
    <span class="cr-best" id="crBestMenu"></span>
  </div>
</div>

<div class="cr-ov" id="crPause" hidden>
  <div class="cr-panel">
    <span class="cr-eyebrow">IN PAUSA</span>
    <h2>Mezzo fermo</h2>
    <div class="cr-row">
      <button class="cr-go" id="crResumeBtn">RIPRENDI</button>
      <button class="cr-ghost" id="crMute2" aria-pressed="false">AUDIO SÌ</button>
      <button class="cr-ghost" id="crQuitBtn">ESCI</button>
    </div>
  </div>
</div>

<div class="cr-ov" id="crOver" hidden>
  <div class="cr-panel">
    <div class="cr-lightbar" aria-hidden="true"><i></i><i></i></div>
    <span class="cr-eyebrow" id="crOverEyebrow">FINE TURNO</span>
    <h2 id="crOverTitle">Tempo scaduto</h2>
    <div class="cr-stats">
      <div class="cr-stat hero"><span>PUNTI</span><b id="crSScore">0</b></div>
      <div class="cr-stat"><span>DISTANZA</span><b id="crSDist">0 km</b></div>
      <div class="cr-stat"><span>PAZIENTI ALL'OSPEDALE</span><b id="crSHosp">0</b></div>
      <div class="cr-stat"><span>AUTO SFIORATE</span><b id="crSNear">0</b></div>
      <div class="cr-stat"><span>VELOCITÀ MAX</span><b id="crSTop">0</b></div>
      <div class="cr-stat"><span>INCROCI GIUSTI</span><b id="crSTurn">0</b></div>
    </div>
    <span class="cr-record" id="crRecord" hidden>NUOVO RECORD</span>
    <span class="cr-derby" id="crDerbyMsg"></span>
    <span class="cr-best" id="crBestOver"></span>
    <div class="cr-row">
      <button class="cr-go" id="crAgainBtn">RIPARTI</button>
      <button class="cr-ghost" id="crExit2">ESCI</button>
    </div>
  </div>
</div>

<div class="cr-ov" id="crErr" hidden>
  <div class="cr-panel"><h2>Motore spento</h2><p style="font-size:18px;line-height:1.4"></p><div class="cr-row"><button class="cr-ghost" id="crExit3">ESCI</button></div></div>
</div>`;

function build() {
    if(built) return; built = true;
    if(!document.querySelector('link[data-cr-font]')) {
        const l = document.createElement('link'); l.rel = 'stylesheet'; l.dataset.crFont = '1';
        l.href = 'https://fonts.googleapis.com/css2?family=Saira+Condensed:wght@500;700;800&family=Saira+Stencil+One&display=swap';
        document.head.appendChild(l);
    }
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    const d = document.createElement('div'); d.id = 'cr'; d.className = 'hide'; d.innerHTML = HTML; document.body.appendChild(d);
    ['crExit1', 'crExit2', 'crExit3'].forEach(id => $(id).addEventListener('click', close));
}
function fail(msg) { const e = $('crErr'); e.querySelector('p').textContent = msg; e.hidden = false; $('crMenu').hidden = true; }

async function open() {
    build();
    $('cr').classList.remove('hide'); $('home').classList.add('hide');
    window.CR.on = true;
    try { musicStop(); } catch(e) {}
    try { fsOn(); } catch(e) {}
    try { if(!THREE) THREE = await import('./lib/three.module.min.js'); }
    catch(e) { fail('Non riesco a caricare il motore 3D. Controlla la connessione e riprova.'); return; }
    if(!inited) { try { api = init(); inited = true; } catch(e) { console.warn('Codice Rosso', e); fail('Questo telefono non riesce a disegnare il 3D (WebGL).'); return; } }
    api.enter();
}
function close() {
    if(api) api.leave();
    $('cr').classList.add('hide'); $('home').classList.remove('hide');
    window.CR.on = false;
    try { renderAll(); conShow('menu'); } catch(e) {}
}

// chi guida = chi è entrato nell'app; la Centrale = un collega a caso con la sua faccia
function crew() {
    const me = (typeof ME !== 'undefined' && ME) ? ME : null;
    const all = Object.entries((typeof FACES !== 'undefined' && FACES.f) || {}).filter(([, f]) => f && f.img && f.n);
    return { me, all };
}
const nickOf = n => { try { const fk = faceKeyOf(String(n).toUpperCase()); return (fk && FACES.f[fk] && FACES.f[fk].k) || nice(String(n).split(' ')[0]); } catch(e) { return String(n || ''); } };

// ── mappa stradale semplificata di San Marino (posizioni indicative in km: x est, y nord) ──
// si guida da un incrocio all'altro: a ogni incrocio si sceglie la corsia (sinistra / dritto / destra)
const NODES = {
    OSP: { n: 'OSPEDALE DI STATO', x: 2.0, y: 2.15 },
    JCA: { n: 'SVINCOLO CAILUNGO', x: 2.35, y: 1.7 },
    BOR: { n: 'BORGO MAGGIORE', x: 1.55, y: 1.35 },
    CIT: { n: 'CITTÀ', x: 1.15, y: 0.35 },
    ACQ: { n: 'ACQUAVIVA', x: 0.1, y: 2.5 },
    CHI: { n: 'CHIESANUOVA', x: -0.5, y: -0.7 },
    FIO: { n: 'FIORENTINO', x: 1.7, y: -1.5 },
    MON: { n: 'MONTEGIARDINO', x: 3.5, y: -2.3 },
    FAE: { n: 'FAETANO', x: 4.3, y: -0.3 },
    DOM: { n: 'DOMAGNANO', x: 3.0, y: 2.3 },
    SER: { n: 'SERRAVALLE', x: 3.9, y: 3.5 },
    DOG: { n: 'DOGANA', x: 4.6, y: 4.9 },
};
const EDGES = [['OSP','JCA'],['JCA','BOR'],['JCA','DOM'],['BOR','CIT'],['BOR','ACQ'],['CIT','FIO'],['CIT','CHI'],['ACQ','CHI'],['FIO','MON'],['DOM','SER'],['DOM','FAE'],['SER','DOG'],['SER','FAE'],['FAE','MON']];
const SUPER = { 'JCA-DOM': 1, 'DOM-SER': 1, 'SER-DOG': 1, 'JCA-BOR': 1 };   // superstrada
// sotto il nome, sui cartelli, come quelli veri
const SIGNSUB = { 'JCA>DOM': 'SERRAVALLE · DOGANA · RIMINI', 'JCA>BOR': 'CITTÀ', 'DOM>SER': 'DOGANA · RIMINI', 'DOM>JCA': 'BORGO · CITTÀ · OSPEDALE', 'SER>DOM': 'BORGO · CITTÀ · OSPEDALE',
    'BOR>JCA': 'OSPEDALE · SERRAVALLE · RIMINI', 'JCA>OSP': 'CAILUNGO', 'SER>DOG': 'RIMINI', 'BOR>CIT': 'CENTRO STORICO', 'DOG>SER': 'BORGO · CITTÀ' };
// indirizzi delle chiamate (via, località, castello, incrocio dove si trova). Mat può mandarne altri.
const ADDR = [
    { v: 'Via Ranco Mauro', l: 'Dogana Bassa', c: 'Serravalle', k: 'DOG' },
    { v: 'Via Tre Settembre', l: 'Dogana', c: 'Serravalle', k: 'DOG' },
    { v: 'Via Falciano', l: 'Falciano', c: 'Serravalle', k: 'DOG' },
    { v: 'Via Olivella', l: 'Serravalle', c: 'Serravalle', k: 'SER' },
    { v: 'Via Galazzano', l: 'Galazzano', c: 'Serravalle', k: 'SER' },
    { v: 'Via Rovereta', l: 'Rovereta', c: 'Serravalle', k: 'SER' },
    { v: 'Via Torraccia', l: 'Torraccia', c: 'Domagnano', k: 'DOM' },
    { v: 'Via Fiorina', l: 'Fiorina', c: 'Domagnano', k: 'DOM' },
    { v: 'Via Ventotto Luglio', l: 'Borgo Maggiore', c: 'Borgo Maggiore', k: 'BOR' },
    { v: 'Via Ventoso', l: 'Ventoso', c: 'Borgo Maggiore', k: 'BOR' },
    { v: 'Via Valdragone di sopra', l: 'Valdragone', c: 'Borgo Maggiore', k: 'BOR' },
    { v: 'Contrada del Collegio', l: 'Centro storico', c: 'Città', k: 'CIT' },
    { v: 'Piazzale Lo Stradone', l: 'Centro storico', c: 'Città', k: 'CIT' },
    { v: 'Via Piana', l: 'Città', c: 'Città', k: 'CIT' },
    { v: 'Via Murata', l: 'Murata', c: 'Città', k: 'CIT' },
    { v: 'Via Gualdicciolo', l: 'Gualdicciolo', c: 'Acquaviva', k: 'ACQ' },
    { v: 'Via Teglio', l: 'Teglio', c: 'Chiesanuova', k: 'CHI' },
    { v: 'Centro', l: 'Fiorentino', c: 'Fiorentino', k: 'FIO' },
    { v: 'Via Cerbaiola', l: 'Cerbaiola', c: 'Montegiardino', k: 'MON' },
    { v: 'Piazza del Massaro', l: 'Faetano', c: 'Faetano', k: 'FAE' },
];
const NB = {}; EDGES.forEach(([a, b]) => { (NB[a] = NB[a] || []).push(b); (NB[b] = NB[b] || []).push(a); });
const km = (a, b) => Math.hypot(NODES[a].x - NODES[b].x, NODES[a].y - NODES[b].y);
const edgeLen = (a, b) => Math.round(Math.max(480, Math.min(1150, km(a, b) * 420)) / 10) * 10;   // metri di gioco
function distTo(t) {   // metri dal nodo t a tutti (Dijkstra, pochi nodi)
    const D = {}; Object.keys(NODES).forEach(k => D[k] = 1e9); D[t] = 0; const Q = new Set(Object.keys(NODES));
    while(Q.size) { let u = null; Q.forEach(k => { if(u === null || D[k] < D[u]) u = k; }); Q.delete(u); (NB[u] || []).forEach(v => { const d = D[u] + edgeLen(u, v); if(d < D[v]) D[v] = d; }); }
    return D;
}
const CALLS = [
    a => `Codice rosso in ${a}! Dolore toracico, vai!`,
    a => `Caduta dalla scala in ${a}, ti aspettano in strada.`,
    a => `Malore in ${a}, il figlio ti fa segno dal cancello.`,
    a => `Incidente in moto in ${a}, sbrigati!`,
    a => `Nonna con il fiatone in ${a}: codice giallo che diventa rosso.`,
    a => `Turista svenuto in ${a} dopo 300 scalini. Vai!`,
    a => `Sagra in ${a}, uno ha esagerato con la piadina. Corri!`,
];
const EVENTS = ['👴 Pensionato a 30 all\'ora!', '🚜 Trattore in superstrada!', '📸 Turista che rallenta per la foto!', '🐑 Gregge di Faetano in arrivo… scherzo, è un furgone'];

function init() {
const rand=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const approach=(v,t,s)=>v<t?Math.min(t,v+s):Math.max(t,v-s);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const PI=Math.PI;
function cv(w,h,draw){ const c=document.createElement('canvas'); c.width=w; c.height=h; draw(c.getContext('2d'),w,h); return c; }
function ctex(c){ const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t; }
const matCache={}, geoCache={};
function lam(color, emissive){ const k=color+'_'+(emissive||0); return matCache[k]||(matCache[k]=new THREE.MeshLambertMaterial({color, emissive:emissive||0})); }
function boxG(w,h,d){ const k=w+'_'+h+'_'+d; return geoCache[k]||(geoCache[k]=new THREE.BoxGeometry(w,h,d)); }
function wheelG(r,w){ const k='w'+r+'_'+w; if(!geoCache[k]){ const g=new THREE.CylinderGeometry(r,r,w,14); g.rotateZ(PI/2); geoCache[k]=g; } return geoCache[k]; }
function mesh(geo,mat,x,y,z,parent){ const m=new THREE.Mesh(geo,mat); m.position.set(x,y,z); if(parent) parent.add(m); return m; }
function radial(size, stops){ return cv(size,size,(x,w)=>{ const g=x.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2); stops.forEach(s=>g.addColorStop(s[0],s[1])); x.fillStyle=g; x.fillRect(0,0,w,w); }); }

const LANES=[-6,-2,2,6], X_LIM=7.55, P_HW=1.05, P_HL=2.55, P_Z=-0.24;
const SIREN_CD=9, SIREN_DUR=3.2;

const renderer = new THREE.WebGLRenderer({canvas:$('crC'), antialias:true, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1, 2));
const scene=new THREE.Scene();
const FOG=0x262c47;
scene.fog=new THREE.Fog(FOG, 55, 320);
scene.background=ctex(cv(4,256,(x,w,h)=>{
  const g=x.createLinearGradient(0,0,0,h);
  g.addColorStop(0,'#04050b'); g.addColorStop(.22,'#0a0d1a'); g.addColorStop(.36,'#1a1f36'); g.addColorStop(.43,'#262c47'); g.addColorStop(1,'#262c47');
  x.fillStyle=g; x.fillRect(0,0,w,h);
}));
const camera=new THREE.PerspectiveCamera(65, 1, 0.1, 1300);
scene.add(new THREE.HemisphereLight(0x7080bb, 0x1c1c16, 0.7*PI));
const moonLight=new THREE.DirectionalLight(0xa8b6ff, 0.5*PI); moonLight.position.set(-30,60,20); scene.add(moonLight);
const maxAniso=renderer.capabilities.getMaxAnisotropy();

const roadTex=ctex(cv(512,512,(x,w,h)=>{
  x.fillStyle='#2c2e35'; x.fillRect(0,0,w,h);
  for(let i=0;i<16000;i++){ x.fillStyle=Math.random()<.5?'rgba(255,255,255,0.04)':'rgba(0,0,0,0.13)'; x.fillRect(Math.random()*w,Math.random()*h,1.6,1.6); }
  const m=w/18;
  x.fillStyle='rgba(0,0,0,.28)'; x.fillRect(0,0,m,h); x.fillRect(17*m,0,m,h);
  x.fillStyle='rgba(0,0,0,.11)';
  for(const lc of [3,7,11,15]) for(const o of [-0.95,0.95]) x.fillRect((lc+o-0.35)*m,0,0.7*m,h);
  x.fillStyle='#ecebe4';
  x.fillRect(0.9*m,0,0.2*m,h); x.fillRect(16.9*m,0,0.2*m,h);
  for(const lx of [5,9,13]){ x.fillRect((lx-0.08)*m,0,0.16*m,h*0.25); x.fillRect((lx-0.08)*m,h*0.5,0.16*m,h*0.25); }
}));
roadTex.wrapT=THREE.RepeatWrapping; roadTex.anisotropy=maxAniso;
const ROAD_LEN=440, ROAD_TILE=24; roadTex.repeat.set(1, ROAD_LEN/ROAD_TILE);

const grassTex=ctex(cv(256,256,(x,w,h)=>{
  x.fillStyle='#16241b'; x.fillRect(0,0,w,h);
  for(let i=0;i<2600;i++){ const g=20+Math.random()*30|0; x.fillStyle=`rgba(${g*0.6|0},${g+10},${g*0.7|0},.5)`; x.beginPath(); x.arc(Math.random()*w,Math.random()*h,Math.random()*3+.5,0,7); x.fill(); }
}));
grassTex.wrapS=grassTex.wrapT=THREE.RepeatWrapping; grassTex.repeat.set(90,90); grassTex.anisotropy=maxAniso;

const glowTex=ctex(radial(128,[[0,'rgba(255,255,255,1)'],[.25,'rgba(255,255,255,.45)'],[1,'rgba(255,255,255,0)']]));
const poolTex=ctex(radial(128,[[0,'rgba(255,214,150,.9)'],[.5,'rgba(255,190,110,.3)'],[1,'rgba(255,180,100,0)']]));
const shadowTex=ctex(radial(128,[[0,'rgba(0,0,0,.75)'],[.6,'rgba(0,0,0,.35)'],[1,'rgba(0,0,0,0)']]));
const shadowMat=new THREE.MeshBasicMaterial({map:shadowTex, transparent:true, depthWrite:false});
const moonTex=ctex(cv(256,256,(x,w)=>{
  const g=x.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);
  g.addColorStop(0,'rgba(240,236,220,1)'); g.addColorStop(.17,'rgba(236,232,214,1)'); g.addColorStop(.19,'rgba(200,210,255,.25)'); g.addColorStop(1,'rgba(160,180,255,0)');
  x.fillStyle=g; x.fillRect(0,0,w,w);
  x.fillStyle='rgba(150,150,140,.25)'; [[118,120,8],[138,134,6],[124,142,4],[140,114,4]].forEach(c=>{x.beginPath();x.arc(c[0],c[1],c[2],0,7);x.fill();});
}));

// Monte Titano con le tre torri illuminate
const mtnTex=ctex(cv(2048,640,(x,w,h)=>{
  const s=w/1600, X=u=>(u+800)*s, Y=v=>(450-v)*s;
  x.fillStyle='#181d31'; x.beginPath(); x.moveTo(0,h);
  for(let u=-800;u<=800;u+=16){ const v=34+16*Math.sin(u*0.011)+10*Math.sin(u*0.031+1.3)+5*Math.sin(u*0.08); x.lineTo(X(u),Y(v)); }
  x.lineTo(w,h); x.closePath(); x.fill();
  const u0=-60;
  const pts=[[-330,30],[-260,52],[-200,82],[-150,112],[-105,140],[-70,158],[-50,172],[-28,163],[-4,168],[16,178],[40,166],[64,160],[84,165],[96,156],[101,120],[107,86],[118,62],[148,44],[220,30]];
  const path=new Path2D(); path.moveTo(X(u0-330),h);
  pts.forEach(p=>path.lineTo(X(u0+p[0]),Y(p[1]))); path.lineTo(X(u0+220),h); path.closePath();
  x.fillStyle='#0b0d19'; x.fill(path);
  x.save(); x.beginPath(); pts.forEach((p,i)=>i?x.lineTo(X(u0+p[0]),Y(p[1])):x.moveTo(X(u0+p[0]),Y(p[1]))); x.strokeStyle='rgba(140,160,220,.45)'; x.lineWidth=2.2; x.stroke(); x.restore();
  for(let i=0;i<260;i++){
    const u=u0+rand(-260,96), v=rand(40,160);
    if(x.isPointInPath(path,X(u),Y(v)) && x.isPointInPath(path,X(u),Y(v+10))){
      x.fillStyle=Math.random()<.8?'rgba(255,205,130,.85)':'rgba(220,230,255,.7)';
      const r=Math.random()<.85?1.3:2; x.fillRect(X(u),Y(v),r,r);
    }
  }
  function tower(u,v,tw,th){
    const px=X(u0+u), py=Y(v), W=tw*s, H=th*s;
    const glow=x.createRadialGradient(px,py-H/2,0,px,py-H/2,H*1.8);
    glow.addColorStop(0,'rgba(255,200,120,.35)'); glow.addColorStop(1,'rgba(255,200,120,0)');
    x.fillStyle=glow; x.fillRect(px-H*2,py-H*2.6,H*4,H*4);
    x.fillStyle='#e7bf78'; x.fillRect(px-W/2,py-H,W,H);
    const cw=W/5; for(let k=0;k<3;k++) x.fillRect(px-W/2+k*cw*2,py-H-cw,cw,cw);
    x.fillStyle='#c79b55'; x.fillRect(px-W/2,py-H*0.35,W,H*0.35);
    x.fillStyle='#e7bf78'; x.fillRect(px-0.8,py-H*1.7,1.6,H*0.7);
    x.beginPath(); x.moveTo(px,py-H*1.7); x.lineTo(px+W*0.85,py-H*1.55); x.lineTo(px,py-H*1.42); x.fill();
  }
  tower(-50,171,8,22); tower(16,177,9,20); tower(84,164,6,13);
}));

const road=new THREE.Mesh(new THREE.PlaneGeometry(18,ROAD_LEN), new THREE.MeshPhongMaterial({map:roadTex, shininess:14, specular:0x1a1a1a}));
road.rotation.x=-PI/2; road.position.set(0,0,30-ROAD_LEN/2); scene.add(road);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(1800,1800), new THREE.MeshLambertMaterial({map:grassTex}));
ground.rotation.x=-PI/2; ground.position.set(0,-0.03,-500); scene.add(ground);
const mtn=new THREE.Mesh(new THREE.PlaneGeometry(1600,500), new THREE.MeshBasicMaterial({map:mtnTex, transparent:true, fog:false, depthWrite:false}));
mtn.position.set(0,200,-600); scene.add(mtn);
const moon=new THREE.Sprite(new THREE.SpriteMaterial({map:moonTex, fog:false, depthWrite:false}));
moon.position.set(150,300,-640); moon.scale.set(90,90,1); scene.add(moon);
{
  const n=600, pos=new Float32Array(n*3);
  for(let i=0;i<n;i++){ const th=rand(-1.9,1.9), el=rand(0.12,1.25), r=1000;
    pos[i*3]=r*Math.cos(el)*Math.sin(th); pos[i*3+1]=r*Math.sin(el); pos[i*3+2]=-r*Math.cos(el)*Math.cos(th); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos,3));
  scene.add(new THREE.Points(g,new THREE.PointsMaterial({color:0xd4dbff,size:1.6,sizeAttenuation:false,fog:false,transparent:true,opacity:.75,depthWrite:false})));
}
// guard rail e spartitraffico centrale della superstrada
const railMat=lam(0x9aa0aa);
[-9.45,9.45].forEach(x=>{ mesh(boxG(0.12,0.32,ROAD_LEN),railMat,x,0.72,30-ROAD_LEN/2,scene); });
const dummy=new THREE.Object3D();
function instanced(geo,mat,list){
  const im=new THREE.InstancedMesh(geo,mat,list.length);
  list.forEach((p,i)=>{ dummy.position.set(p.x,p.y||0,p.z); dummy.rotation.set(0,p.r||0,0); dummy.scale.setScalar(p.s||1); dummy.updateMatrix(); im.setMatrixAt(i,dummy.matrix); });
  im.frustumCulled=false; return im;
}
const postsGroup=new THREE.Group(); scene.add(postsGroup);
{ const list=[]; for(let k=0;k<76;k++){ const z=36-k*6; list.push({x:-9.45,y:0.4,z},{x:9.45,y:0.4,z}); }
  postsGroup.add(instanced(boxG(0.16,0.8,0.16),lam(0x7c818b),list)); }
// colline con case accese ai lati (San Marino di notte): alberi + casette
const treesGroup=new THREE.Group(); scene.add(treesGroup);
{
  const pat=[]; for(let i=0;i<44;i++){ const side=i%2?1:-1; pat.push({x:side*rand(12.5,70), z:-rand(0,120), s:rand(.75,1.8), r:rand(0,6), k:Math.random()<.68?0:1}); }
  const pines=[], bushes=[], houses=[], wins=[];
  for(let p=-1;p<=3;p++) pat.forEach(t=>{ const o={x:t.x,z:t.z-p*120,s:t.s,r:t.r}; (t.k?bushes:pines).push(o); });
  for(let p=-1;p<=3;p++) for(let i=0;i<8;i++){ const side=i%2?1:-1, x=side*rand(24,60), z=-(i*15+rand(0,8))-p*120, r=rand(-.4,.4), s=rand(.9,1.3);
    houses.push({x,y:0,z,r,s}); wins.push({x:x-side*2.6*s,y:1.6*s,z,r,s}); }
  const cone=new THREE.ConeGeometry(1.5,5,7); cone.translate(0,3.6,0);
  const trunk=new THREE.CylinderGeometry(.18,.26,1.2,6); trunk.translate(0,.6,0);
  const bush=new THREE.IcosahedronGeometry(1.7,0); bush.translate(0,1.3,0);
  const hb=new THREE.BoxGeometry(5,3.4,4); hb.translate(0,1.7,0);
  const roof=new THREE.ConeGeometry(3.9,1.8,4); roof.rotateY(PI/4); roof.translate(0,4.3,0);
  const win=new THREE.BoxGeometry(.2,.9,2.6);
  treesGroup.add(instanced(cone,lam(0x1d3828),pines), instanced(trunk,lam(0x3a2a1e),pines), instanced(bush,lam(0x22402c),bushes),
    instanced(hb,lam(0x8d8577),houses), instanced(roof,lam(0x7a3a2a),houses), instanced(win,new THREE.MeshBasicMaterial({color:0xffcf7a}),wins));
}
const lampsGroup=new THREE.Group(); scene.add(lampsGroup);
{
  const poles=[], arms=[], heads=[], pools=[];
  const glowMat=new THREE.SpriteMaterial({map:glowTex,color:0xffc781,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false});
  for(let k=-2;k<=20;k++){
    const z=-k*20, sx=(k%2===0)?-1:1;
    poles.push({x:sx*10.2,y:4,z}); arms.push({x:sx*9.1,y:7.92,z}); heads.push({x:sx*8.1,y:7.8,z}); pools.push({x:sx*6.8,y:0.03,z});
    const sp=new THREE.Sprite(glowMat); sp.position.set(sx*8.1,7.55,z); sp.scale.set(5,5,1); lampsGroup.add(sp);
  }
  lampsGroup.add(instanced(new THREE.CylinderGeometry(.11,.15,8,6),lam(0x5d626c),poles));
  lampsGroup.add(instanced(boxG(2.4,.12,.12),lam(0x5d626c),arms));
  lampsGroup.add(instanced(boxG(.9,.14,.42),new THREE.MeshBasicMaterial({color:0xffe2b0}),heads));
  const pg=new THREE.PlaneGeometry(12,12); pg.rotateX(-PI/2);
  lampsGroup.add(instanced(pg,new THREE.MeshBasicMaterial({map:poolTex,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:.5}),pools));
}
const streakMat=new THREE.MeshBasicMaterial({color:0xcfe0ff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});
const streaks=[];
for(let i=0;i<40;i++){ const side=Math.random()<.5?-1:1; streaks.push(mesh(boxG(.05,.05,7),streakMat,side*rand(3,14),rand(.4,6),rand(-130,10),scene)); }

// scritte sull'ambulanza e cartelli
function drawSideDecal(x,w,h){
  x.clearRect(0,0,w,h);
  x.fillStyle='#d7222c'; x.font='800 130px "Saira Condensed","Arial Narrow",sans-serif'; x.textBaseline='middle';
  x.fillText('118',18,h*0.5);
  x.fillStyle='#1b3f8f'; x.font='800 44px "Saira Condensed","Arial Narrow",sans-serif';
  x.fillText('AMBULANZA',250,h*0.36); x.fillStyle='#55586a'; x.font='700 32px "Saira Condensed","Arial Narrow",sans-serif'; x.fillText('ISS · SAN MARINO',252,h*0.68);
}
function drawRearDecal(x,w,h){
  x.clearRect(0,0,w,h);
  x.fillStyle='#d7222c'; x.font='800 150px "Saira Condensed","Arial Narrow",sans-serif'; x.textAlign='center'; x.textBaseline='middle';
  x.fillText('118',w/2,h*0.45);
  x.fillStyle='#1b3f8f'; x.font='800 38px "Saira Condensed","Arial Narrow",sans-serif'; x.fillText('SAN MARINO',w/2,h*0.86);
}
// cartello del portale: ospedale (blu, H), indirizzo della chiamata (rosso, croce) o incrocio (blu, frecce per corsia)
let SIGN={kind:'hosp'};
const FONT=(w,px)=>w+' '+px+'px "Saira Condensed","Arial Narrow",sans-serif';
function fitText(x,t,maxW,px,w){ let fs=px; x.font=FONT(w||800,fs); while(x.measureText(t).width>maxW&&fs>20){ fs-=2; x.font=FONT(w||800,fs); } return fs; }
function arrowGlyph(x,cx,cy,sz,ang){   // freccia bianca ruotata: ang 0 = dritto, + = sinistra
  x.save(); x.translate(cx,cy); x.rotate(-ang); x.beginPath();
  x.moveTo(0,-sz); x.lineTo(sz*.62,-sz*.25); x.lineTo(sz*.2,-sz*.25); x.lineTo(sz*.2,sz); x.lineTo(-sz*.2,sz); x.lineTo(-sz*.2,-sz*.25); x.lineTo(-sz*.62,-sz*.25); x.closePath(); x.fill(); x.restore();
}
function drawSign(x,w,h){
  x.clearRect(0,0,w,h);
  if(SIGN.kind==='junc'||SIGN.kind==='go'){
    const o=SIGN.opts, n=o.length;
    x.fillStyle='#1747a6'; x.fillRect(0,0,w,h); x.strokeStyle='#fff'; x.lineWidth=7; x.strokeRect(9,9,w-18,h-18);
    for(let i=0;i<n;i++){
      const cw=(w-18)/n, x0=9+i*cw, cx=x0+cw/2;
      if(i){ x.fillStyle='#fff'; x.fillRect(x0-2,18,4,h-36); }
      x.fillStyle=o[i].hosp?'#fff':'#ffffff';
      if(o[i].hosp){ x.fillStyle='#fff'; x.fillRect(cx-cw/2+20,26,54,54); x.fillStyle='#1747a6'; x.font=FONT(800,52); x.textAlign='center'; x.textBaseline='middle'; x.fillText('H',cx-cw/2+47,55); x.fillStyle='#fff'; }
      arrowGlyph(x,cx,58,34,o[i].ang);
      x.textAlign='center'; x.textBaseline='middle'; x.fillStyle='#fff';
      fitText(x,o[i].n,cw-26,n>2?52:66); x.fillText(o[i].n,cx,130);
      if(o[i].sub){ fitText(x,o[i].sub,cw-26,n>2?26:32,700); x.fillStyle='#cfe0ff'; x.fillText(o[i].sub,cx,180); }
    }
    if(SIGN.kind==='go'){ x.fillStyle='#ffd54a'; x.font=FONT(800,30); x.textAlign='left'; x.fillText('PROSEGUI',28,36); }
    return;
  }
  const hosp=SIGN.kind==='hosp';
  x.fillStyle=hosp?'#1747a6':'#b3121d'; x.fillRect(0,0,w,h);
  x.strokeStyle='#ffffff'; x.lineWidth=8; x.strokeRect(10,10,w-20,h-20);
  x.fillStyle='#ffffff'; x.fillRect(34,34,h-68,h-68);
  x.fillStyle=hosp?'#1747a6':'#b3121d'; x.textAlign='center'; x.textBaseline='middle';
  if(hosp){ x.font=FONT(800,150); x.fillText('H',34+(h-68)/2,h/2+6); }
  else { const c=34+(h-68)/2, a=(h-68)*.36, b=(h-68)*.12; x.fillRect(c-b,h/2-a,2*b,2*a); x.fillRect(c-a,h/2-b,2*a,2*b); }
  x.fillStyle='#ffffff'; x.textAlign='left';
  const title=hosp?'OSPEDALE DI STATO':SIGN.addr.v.toUpperCase();
  fitText(x,title,w-h-30,86); x.fillText(title,h+8,h*0.40);
  x.font=FONT(700,44); x.fillStyle=hosp?'#ffd2d5':'#ffe7a8';
  const sub=hosp?'PRONTO SOCCORSO  ·  +TEMPO':(SIGN.addr.l+' · '+SIGN.addr.c).toUpperCase();
  fitText(x,sub,w-h-30,44,700); x.fillText(sub,h+10,h*0.76);
}
const sideCanvas=cv(512,160,drawSideDecal), rearCanvas=cv(256,200,drawRearDecal), signCanvas=cv(1024,222,drawSign);
const sideTex=ctex(sideCanvas), rearTex=ctex(rearCanvas), signTex=ctex(signCanvas);
signTex.anisotropy=maxAniso;
function redrawSign(){ drawSign(signCanvas.getContext('2d'),1024,222); signTex.needsUpdate=true; }
if(document.fonts&&document.fonts.load){
  Promise.all([document.fonts.load('800 100px "Saira Condensed"'),document.fonts.load('700 40px "Saira Condensed"')]).then(()=>{
    drawSideDecal(sideCanvas.getContext('2d'),512,160); drawRearDecal(rearCanvas.getContext('2d'),256,200); redrawSign();
    sideTex.needsUpdate=rearTex.needsUpdate=true;
  }).catch(()=>{});
}

const TIRE=lam(0x111216), GLASS=lam(0x172234,0x03060c);
const amb=(function(){
  const g=new THREE.Group();
  const W=lam(0xf2f1ec), R=lam(0xd7222c), D=lam(0x17191f), Y=lam(0xf3c623);
  mesh(boxG(2.2,2.05,3.3),W,0,1.5,0.72,g);
  mesh(boxG(2.1,1.3,1.55),W,0,1.1,-1.72,g);
  mesh(boxG(2.08,0.55,0.42),W,0,0.78,-2.68,g);
  const ws=mesh(boxG(1.86,0.62,0.06),GLASS,0,1.48,-2.44,g); ws.rotation.x=-0.35;
  mesh(boxG(2.12,0.48,0.9),GLASS,0,1.5,-1.78,g);
  mesh(boxG(2.24,0.3,3.32),R,0,1.12,0.72,g);
  mesh(boxG(2.24,0.08,3.32),Y,0,0.92,0.72,g);
  mesh(boxG(2.14,0.3,1.57),R,0,1.0,-1.72,g);
  mesh(boxG(2.26,0.26,0.3),D,0,0.42,-2.8,g);
  mesh(boxG(2.26,0.26,0.25),D,0,0.42,2.42,g);
  mesh(boxG(0.04,1.55,0.02),D,0,1.45,2.38,g);
  mesh(boxG(0.7,0.45,0.02),GLASS,-0.5,2.05,2.38,g); mesh(boxG(0.7,0.45,0.02),GLASS,0.5,2.05,2.38,g);
  mesh(boxG(1.92,0.12,0.44),D,0,2.59,-0.7,g);
  const mL=new THREE.MeshBasicMaterial({color:0x2a0507}), mR=new THREE.MeshBasicMaterial({color:0x05102a});
  mesh(boxG(0.82,0.22,0.38),mL,-0.48,2.75,-0.7,g); mesh(boxG(0.82,0.22,0.38),mR,0.48,2.75,-0.7,g);
  mesh(boxG(0.3,0.16,0.16),mL,-0.92,2.6,2.3,g); mesh(boxG(0.3,0.16,0.16),mR,0.92,2.6,2.3,g);
  const head=new THREE.MeshBasicMaterial({color:0xfff2cc});
  mesh(boxG(0.42,0.2,0.05),head,-0.7,0.86,-2.9,g); mesh(boxG(0.42,0.2,0.05),head,0.7,0.86,-2.9,g);
  const tail=new THREE.MeshBasicMaterial({color:0xb01218});
  mesh(boxG(0.22,0.46,0.05),tail,-0.95,0.95,2.38,g); mesh(boxG(0.22,0.46,0.05),tail,0.95,0.95,2.38,g);
  const sideMat=new THREE.MeshLambertMaterial({map:sideTex,transparent:true});
  const sR=mesh(new THREE.PlaneGeometry(2.7,0.84),sideMat,1.112,1.75,0.85,g); sR.rotation.y=PI/2;
  const sL=mesh(new THREE.PlaneGeometry(2.7,0.84),sideMat,-1.112,1.75,0.85,g); sL.rotation.y=-PI/2;
  mesh(new THREE.PlaneGeometry(1.15,0.9),new THREE.MeshLambertMaterial({map:rearTex,transparent:true}),0,1.32,2.385,g);
  const wheels=[]; for(const x of [-1.0,1.0]) for(const z of [-1.62,1.45]) wheels.push(mesh(wheelG(0.42,0.32),TIRE,x,0.42,z,g));
  const sh=mesh(new THREE.PlaneGeometry(3.4,6.6),shadowMat,0,0.04,-0.25,g); sh.rotation.x=-PI/2;
  const spot=new THREE.SpotLight(0xfff0d0,60,80,0.42,0.6,1.2); spot.position.set(0,1.0,-2.9); spot.target.position.set(0,0,-30); g.add(spot); g.add(spot.target);
  const siren=new THREE.PointLight(0xff2030,0,24,1.4); siren.position.set(0,3.6,-0.7); g.add(siren);
  scene.add(g);
  return {g,mL,mR,wheels,tail,siren};
})();

const CAR_COLORS=[0x3567d6,0xdedcd6,0x222429,0xb3302a,0x6b7a8f,0xd8a422,0x2d7a59,0x7f4cbf,0x9aa3ad,0x12345a];
const TAIL=new THREE.MeshBasicMaterial({color:0xff2a2a}), BLINK_ON=new THREE.MeshBasicMaterial({color:0xffa31a}), BLINK_OFF=lam(0x3a2a10), BUMP=lam(0x1a1b20);
const BASE=lam(0x888888);
function makeCar(type){
  const g=new THREE.Group(); const body=[]; const blink=[]; let hw,hl,trailer=null;
  if(type==='car'){
    body.push(mesh(boxG(2.0,0.68,4.2),BASE,0,0.64,0,g));
    mesh(boxG(1.74,0.6,2.0),GLASS,0,1.27,0.3,g);
    body.push(mesh(boxG(1.76,0.08,1.8),BASE,0,1.6,0.3,g));
    mesh(boxG(0.42,0.15,0.04),TAIL,-0.68,0.8,2.11,g); mesh(boxG(0.42,0.15,0.04),TAIL,0.68,0.8,2.11,g);
    blink.push(mesh(boxG(0.14,0.12,0.04),BLINK_OFF,-0.94,0.62,2.11,g),mesh(boxG(0.14,0.12,0.04),BLINK_OFF,0.94,0.62,2.11,g));
    mesh(boxG(2.04,0.18,0.12),BUMP,0,0.38,2.12,g);
    for(const x of [-0.92,0.92]) for(const z of [-1.35,1.35]) mesh(wheelG(0.36,0.28),TIRE,x,0.36,z,g);
    hw=1.0; hl=2.1;
  } else if(type==='van'){
    body.push(mesh(boxG(2.1,1.85,4.8),BASE,0,1.24,0,g));
    mesh(boxG(1.9,0.7,0.06),GLASS,0,1.66,-2.42,g);
    mesh(boxG(2.12,0.55,1.1),GLASS,0,1.62,-1.65,g);
    mesh(boxG(0.22,0.5,0.04),TAIL,-0.88,1.0,2.41,g); mesh(boxG(0.22,0.5,0.04),TAIL,0.88,1.0,2.41,g);
    blink.push(mesh(boxG(0.2,0.14,0.04),BLINK_OFF,-0.88,1.36,2.41,g),mesh(boxG(0.2,0.14,0.04),BLINK_OFF,0.88,1.36,2.41,g));
    mesh(boxG(2.14,0.2,0.12),BUMP,0,0.4,2.42,g);
    for(const x of [-0.96,0.96]) for(const z of [-1.6,1.6]) mesh(wheelG(0.38,0.3),TIRE,x,0.38,z,g);
    hw=1.05; hl=2.4;
  } else if(type==='tractor'){
    body.push(mesh(boxG(1.7,1.0,2.4),BASE,0,1.1,-0.3,g));
    mesh(boxG(1.4,1.3,1.3),GLASS,0,2.2,0.4,g);
    mesh(boxG(1.6,.08,1.5),BUMP,0,2.9,0.4,g);
    mesh(new THREE.CylinderGeometry(.08,.08,1,6),BUMP,.5,2.3,-1.0,g);
    mesh(wheelG(0.85,0.5),TIRE,-1.0,0.85,0.7,g); mesh(wheelG(0.85,0.5),TIRE,1.0,0.85,0.7,g);
    mesh(wheelG(0.5,0.35),TIRE,-.9,0.5,-1.2,g); mesh(wheelG(0.5,0.35),TIRE,.9,0.5,-1.2,g);
    mesh(boxG(0.2,0.2,0.04),TAIL,-0.7,1.0,0.95,g); mesh(boxG(0.2,0.2,0.04),TAIL,0.7,1.0,0.95,g);
    blink.push(mesh(boxG(0.2,0.2,0.2),BLINK_OFF,0,3.05,0.4,g),mesh(boxG(0.01,0.01,0.01),BLINK_OFF,0,0,0,g));
    hw=1.15; hl=1.6;
  } else {
    body.push(mesh(boxG(2.3,2.3,2.0),BASE,0,1.6,-3.45,g));
    mesh(boxG(2.1,0.8,0.06),GLASS,0,2.1,-4.46,g);
    trailer=mesh(boxG(2.45,3.0,7.0),BASE,0,2.15,0.9,g);
    mesh(boxG(2.2,0.36,9.0),BUMP,0,0.62,-0.05,g);
    mesh(boxG(0.24,0.3,0.04),TAIL,-1.0,0.9,4.42,g); mesh(boxG(0.24,0.3,0.04),TAIL,1.0,0.9,4.42,g);
    blink.push(mesh(boxG(0.22,0.16,0.04),BLINK_OFF,-1.0,1.24,4.42,g),mesh(boxG(0.22,0.16,0.04),BLINK_OFF,1.0,1.24,4.42,g));
    for(const x of [-1.05,1.05]) for(const z of [-3.6,2.3,3.5]) mesh(wheelG(0.48,0.36),TIRE,x,0.48,z,g);
    hw=1.22; hl=4.5;
  }
  const sh=mesh(new THREE.PlaneGeometry(hw*2+1.2,hl*2+1.4),shadowMat,0,0.035,0,g); sh.rotation.x=-PI/2;
  g.visible=false; scene.add(g);
  return {g,type,body,blink,trailer,hw,hl,active:false,state:'drive',x:0,tx:0,y:0,z:0,speed:0,cruise:0,lane:0,vx:0,vy:0,spin:0,spinX:0,blinkT:0,yielded:false};
}
const cars=[];
for(let i=0;i<13;i++) cars.push(makeCar('car'));
for(let i=0;i<5;i++) cars.push(makeCar('van'));
for(let i=0;i<4;i++) cars.push(makeCar('truck'));
for(let i=0;i<2;i++) cars.push(makeCar('tractor'));

function laneFree(idx,z,gap,self){
  const lx=LANES[idx];
  for(const c of cars){ if(!c.active||c===self||c.state!=='drive') continue;
    if(Math.abs(c.x-lx)<2.6||Math.abs(c.tx-lx)<0.1){ if(Math.abs(c.z-z)<gap+c.hl) return false; } }
  return true;
}
function spawnCar(){
  const r=Math.random(); const slow=G.state==='play'&&G.dist>600&&Math.random()<0.06;
  const want=slow?'tractor':r<0.68?'car':r<0.86?'van':'truck';
  let c=cars.find(k=>!k.active&&k.type===want)||(slow?null:cars.find(k=>!k.active&&k.type!=='tractor'));
  if(!c) return;
  const z=-330-rand(0,50);
  const order=[0,1,2,3].sort(()=>Math.random()-.5);
  const busy=new Set(); for(const o of cars){ if(o.active&&o.state==='drive'&&Math.abs(o.z-z)<o.hl+18) busy.add(o.lane); }
  if(busy.size>=3) return;
  const idx=order.find(i=>!busy.has(i)&&laneFree(i,z,20,null));
  if(idx===undefined) return;
  c.active=true; c.state='drive'; c.lane=idx; c.x=c.tx=LANES[idx]; c.y=0; c.z=z; c.yielded=false; c.blinkT=0;
  const diff=1+Math.min(G.dist/7000,0.45);
  c.cruise=c.type==='tractor'?rand(6,8.5):(c.type==='truck'?rand(12,17):rand(14,27))*diff; c.speed=c.cruise;
  const col=c.type==='tractor'?pick([0x2f8a3c,0xc8341f,0x2a5bb0]):pick(CAR_COLORS); c.body.forEach(m=>m.material=lam(col));
  if(c.trailer) c.trailer.material=lam(pick([0xe9e7e1,0xd0cec8,0x2c5aa8,0x7d1f22,0x2f6b4a]));
  c.g.rotation.set(0,0,0); c.g.visible=true;
  if(c.type==='tractor') setTimeout(()=>{ if(G.state==='play') toast(pick(EVENTS.slice(0,2)),'small'); },1500);
}
function retire(c){ c.active=false; c.g.visible=false; c.blink.forEach(b=>b.material=BLINK_OFF); }

const PICK_DEF={ kit:{color:0xff4050}, time:{color:0xffb53f}, turbo:{color:0x3d8bff} };
function makePickup(type){
  const g=new THREE.Group(); const inner=new THREE.Group(); g.add(inner);
  if(type==='kit'){
    mesh(boxG(1.1,1.1,1.1),lam(0xf4f4f0,0x202020),0,0,0,inner);
    const rm=new THREE.MeshBasicMaterial({color:0xe0202c});
    mesh(boxG(0.3,0.86,1.14),rm,0,0,0,inner); mesh(boxG(0.86,0.3,1.14),rm,0,0,0,inner);
    mesh(boxG(1.14,0.86,0.3),rm,0,0,0,inner); mesh(boxG(1.14,0.3,0.86),rm,0,0,0,inner);
  } else if(type==='time'){
    const c=mesh(new THREE.CylinderGeometry(0.68,0.68,0.22,20),new THREE.MeshBasicMaterial({color:0xffb53f}),0,0,0,inner); c.rotation.x=PI/2;
    const f=mesh(new THREE.CylinderGeometry(0.54,0.54,0.24,20),new THREE.MeshBasicMaterial({color:0x2a1d08}),0,0,0,inner); f.rotation.x=PI/2;
    const hm=new THREE.MeshBasicMaterial({color:0xffe2a8});
    mesh(boxG(0.08,0.42,0.3),hm,0,0.17,0,inner); const h2=mesh(boxG(0.08,0.3,0.3),hm,0.11,-0.05,0,inner); h2.rotation.z=-1.1;
  } else {
    mesh(new THREE.OctahedronGeometry(0.75,0),new THREE.MeshBasicMaterial({color:0x3d8bff}),0,0,0,inner);
    mesh(new THREE.OctahedronGeometry(0.45,0),new THREE.MeshBasicMaterial({color:0xcfe3ff}),0,0,0,inner);
  }
  const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:PICK_DEF[type].color,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:.8}));
  glow.scale.set(3.6,3.6,1); g.add(glow);
  g.visible=false; scene.add(g);
  return {g,inner,type,active:false,x:0,z:0};
}
const pickups=[]; ['kit','kit','time','time','time','turbo','turbo','turbo'].forEach(t=>pickups.push(makePickup(t)));
function spawnPickup(){
  const type=(P.damage>0&&Math.random()<0.45)?'kit':(Math.random()<0.55?'time':'turbo');
  const p=pickups.find(k=>!k.active&&k.type===type); if(!p) return;
  const z=-320; const order=[0,1,2,3].sort(()=>Math.random()-.5);
  const idx=order.find(i=>laneFree(i,z,10,null)); if(idx===undefined) return;
  p.active=true; p.x=LANES[idx]; p.z=z; p.g.visible=true;
}

const gantry=(function(){ /* portale con cartello */
  const g=new THREE.Group(); const m=lam(0x8d939e);
  mesh(boxG(0.45,8.6,0.45),m,-10.1,4.3,0,g); mesh(boxG(0.45,8.6,0.45),m,10.1,4.3,0,g);
  mesh(boxG(20.6,0.5,0.6),m,0,8.4,0,g);
  mesh(new THREE.PlaneGeometry(17,3.69),new THREE.MeshBasicMaterial({map:signTex}),0,6.3,0.32,g);
  // frecce dipinte sulle corsie prima dell'incrocio
  const arrows=[]; for(let i=0;i<4;i++){ const t=ctex(cv(64,160,()=>{})); const am=new THREE.Mesh(new THREE.PlaneGeometry(1.5,3.8),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,opacity:.9})); am.rotation.x=-PI/2; am.position.set(LANES[i],0.05,22); g.add(am); arrows.push({am,t}); }
  const gl=new THREE.SpriteMaterial({map:glowTex,color:0x8fb8ff,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false});
  for(const x of [-5,0,5]){ const s=new THREE.Sprite(gl); s.position.set(x,7.0,0.6); s.scale.set(3,3,1); g.add(s); }
  g.visible=false; scene.add(g);
  return {g,gl,arrows,active:false,z:0};
})();

const sparkMat=new THREE.MeshBasicMaterial({color:0xffb347,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});
const sparks=[]; for(let i=0;i<80;i++){ const m=mesh(boxG(0.09,0.09,0.32),sparkMat,0,-10,0,scene); m.visible=false; sparks.push({m,life:0,max:1,vx:0,vy:0,vz:0}); }
function emit(x,y,z,n,spread){
  spread=spread||1; let k=0;
  for(const s of sparks){ if(k>=n) break; if(s.life>0) continue;
    s.m.position.set(x,y,z); s.vx=rand(-6,6)*spread; s.vy=rand(2,8); s.vz=rand(-4,4)*spread; s.max=s.life=rand(.3,.75); s.m.visible=true; k++; }
}

const P={x:0,vx:0,speed:0,turbo:.5,turboOn:false,damage:0,inv:0,top:0};
const G={state:'menu',t:0,dist:0,scroll:0,score:0,time:40,combo:1,comboT:0,nears:0,hospitals:0,pickups:0,right:0,wrong:0,phase:'pick',addr:null,target:null,D:null,remMax:0,cp:null,heading:null,edgeL:1,nextCP:900,cpStart:0,sirenT:0,sirenCD:0,slow:1,overT:0,pickupT:5,spawnCD:1,shake:0,reason:'',lastBeep:99,fov:65,saved:false};
const input={left:false,right:false,brake:false,turbo:false};
let best=0; try{ best=parseInt(localStorage.getItem('derby118_cr_best')||'0',10)||0; }catch(e){}

// ── audio (si spegne col tasto ♪ del Game Boy) ──
const AU={ctx:null,muted:false};
try { AU.muted = (typeof SND !== 'undefined') ? !SND : false; } catch(e) {}
function audioInit(){
  if(AU.ctx){ if(AU.ctx.state==='suspended') AU.ctx.resume(); return; }
  const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return;
  try{
    const ctx=new AC(); AU.ctx=ctx;
    AU.master=ctx.createGain(); AU.master.gain.value=AU.muted?0:0.55; AU.master.connect(ctx.destination);
    AU.ef=ctx.createBiquadFilter(); AU.ef.type='lowpass'; AU.ef.frequency.value=600; AU.ef.Q.value=3;
    AU.eg=ctx.createGain(); AU.eg.gain.value=0; AU.ef.connect(AU.eg); AU.eg.connect(AU.master);
    AU.e1=ctx.createOscillator(); AU.e1.type='sawtooth'; AU.e1.frequency.value=60; AU.e1.connect(AU.ef); AU.e1.start();
    AU.e2=ctx.createOscillator(); AU.e2.type='square'; AU.e2.frequency.value=30; const g2=ctx.createGain(); g2.gain.value=.35; AU.e2.connect(g2); g2.connect(AU.ef); AU.e2.start();
    AU.sg=ctx.createGain(); AU.sg.gain.value=0; AU.sg.connect(AU.master);
    AU.so=ctx.createOscillator(); AU.so.type='triangle'; AU.so.frequency.value=440; AU.so.connect(AU.sg); AU.so.start();
    const len=ctx.sampleRate; const buf=ctx.createBuffer(1,len,ctx.sampleRate); const d=buf.getChannelData(0);
    for(let i=0;i<len;i++) d[i]=Math.random()*2-1; AU.noise=buf;
  }catch(e){ AU.ctx=null; }
}
function noiseHit(dur,freq,gain,type){
  if(!AU.ctx) return; const ctx=AU.ctx, t=ctx.currentTime;
  const s=ctx.createBufferSource(); s.buffer=AU.noise; const f=ctx.createBiquadFilter(); f.type=type||'lowpass'; f.frequency.value=freq;
  const g=ctx.createGain(); g.gain.setValueAtTime(gain,t); g.gain.exponentialRampToValueAtTime(0.001,t+dur);
  s.connect(f); f.connect(g); g.connect(AU.master); s.start(t); s.stop(t+dur+0.05);
}
function blip(f1,f2,dur,type,gain,delay){
  if(!AU.ctx) return; const ctx=AU.ctx, t=ctx.currentTime+(delay||0);
  const o=ctx.createOscillator(); o.type=type||'sine'; o.frequency.setValueAtTime(f1,t); o.frequency.exponentialRampToValueAtTime(f2,t+dur);
  const g=ctx.createGain(); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(gain||.2,t+0.01); g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  o.connect(g); g.connect(AU.master); o.start(t); o.stop(t+dur+0.05);
}
function radioBeep(){ blip(1400,1400,.06,'square',.08); blip(1050,1050,.06,'square',.08,.08); noiseHit(.18,2400,.12,'bandpass'); }
function audioUpdate(){
  if(!AU.ctx) return; const t=AU.ctx.currentTime; const f=45+P.speed*1.5+(P.turboOn?28:0);
  AU.e1.frequency.setTargetAtTime(f,t,.08); AU.e2.frequency.setTargetAtTime(f/2+0.7,t,.08);
  AU.ef.frequency.setTargetAtTime(380+P.speed*15+(P.turboOn?500:0),t,.1);
  AU.eg.gain.setTargetAtTime(G.state==='play'?0.11:G.state==='menu'?0.045:0.02,t,.2);
  const on=G.sirenT>0&&G.state==='play';
  AU.sg.gain.setTargetAtTime(on?0.085:0,t,.04);
  if(on) AU.so.frequency.setTargetAtTime(Math.floor(G.t*2.2)%2?587:440,t,.01);
}
function setMuted(m){
  AU.muted=m; if(AU.master) AU.master.gain.value=m?0:0.55;
  ['crMute1','crMute2'].forEach(id=>{ const b=$(id); b.textContent=m?'AUDIO NO':'AUDIO SÌ'; b.setAttribute('aria-pressed',String(m)); });
}
setMuted(AU.muted);

const toastBox=$('crToasts');
function toast(text,cls){
  while(toastBox.children.length>=3) toastBox.firstChild.remove();
  const d=document.createElement('div'); d.className='cr-toast '+(cls||''); d.textContent=text; toastBox.appendChild(d);
  setTimeout(()=>d.remove(),1450);
}
function flashHit(){ const f=$('crFlash'); f.classList.add('hit'); requestAnimationFrame(()=>requestAnimationFrame(()=>f.classList.remove('hit'))); }

// la radio della Centrale: un collega (con la sua faccia) che ti parla
let radioTm=0;
function radio(text,who){
  const { me, all } = crew();
  let op = who;
  if(!op){ const others=all.filter(([,f])=>!me||faceKeyOf(String(me.n).toUpperCase())!==faceKeyOf(String(f.n).toUpperCase())); const c=others.length?pick(others):null; op=c?{n:c[1].n,img:c[1].img}:{n:'CENTRALE',img:''}; }
  $('crRadioImg').src=op.img||''; $('crRadioImg').style.visibility=op.img?'visible':'hidden';
  $('crRadioWho').textContent='CENTRALE 118 · '+String(nickOf(op.n)).toUpperCase();
  $('crRadioTxt').textContent=text;
  $('crRadio').classList.add('on'); radioBeep();
  clearTimeout(radioTm); radioTm=setTimeout(()=>$('crRadio').classList.remove('on'),3800);
}
function setSign(sg){ SIGN=sg; redrawSign(); }
// ── navigazione: da incrocio a incrocio, come in strada ──
function nodeVec(a,b){ return {x:NODES[b].x-NODES[a].x, y:NODES[b].y-NODES[a].y}; }
function optsFor(cp){
  let ks=(NB[cp.at]||[]).filter(k=>k!==cp.prev); if(!ks.length) ks=(NB[cp.at]||[]).slice();
  const h=cp.prev?nodeVec(cp.prev,cp.at):(G.heading||{x:0,y:1});
  const o=ks.map(k=>{ const d=nodeVec(cp.at,k); const ang=Math.atan2(h.x*d.y-h.y*d.x, h.x*d.x+h.y*d.y);
    return {k, n:NODES[k].n==='SVINCOLO CAILUNGO'?'SUPERSTRADA':NODES[k].n, sub:SIGNSUB[cp.at+'>'+k]||'', hosp:k==='OSP', ang:Math.max(-1.3,Math.min(1.3,ang))}; });
  o.sort((p,q)=>q.ang-p.ang);   // da sinistra a destra
  // dopo una strada sbagliata, alla rotonda si può tornare indietro
  if(G.uturn&&cp.prev&&o.length<3&&!o.some(q=>q.k===cp.prev)) o.push({k:cp.prev,n:'INVERSIONE',sub:'TORNA A '+(NODES[cp.prev].n==='SVINCOLO CAILUNGO'?'SUPERSTRADA':NODES[cp.prev].n),hosp:false,ang:-2.7});
  if(o.length===2&&o[1].ang>-2){ if(o[0].ang-o[1].ang<0.5){ o[0].ang=Math.max(o[0].ang,.5); o[1].ang=Math.min(o[1].ang,-.5); } }
  return o;
}
function zoneIdx(n){ if(n<=1) return 0; if(n===2) return P.x<0?0:1; return P.x<-4?0:P.x>4?2:1; }
function laneOpt(n,lane){ if(n<=1) return 0; if(n===2) return lane<2?0:1; return lane===0?0:lane===3?2:1; }
function setLaneArrows(opts){
  gantry.arrows.forEach((a,i)=>{ const c=a.t.image, x=c.getContext('2d'); x.clearRect(0,0,64,160);
    if(opts){ const o=opts[laneOpt(opts.length,i)]; x.fillStyle='rgba(240,240,232,.92)'; x.save(); x.translate(32,80); x.scale(1,2.2); arrowGlyph(x,0,0,26,o.ang); x.restore(); }
    a.t.needsUpdate=true; });
}
function prepSign(){
  const cp=G.cp; if(!cp) return; if(cp.type==='dec'&&cp.at===G.target&&G.phase!=='wait') cp.type='arr';
  if(cp.type==='arr'){ setLaneArrows(null); if(G.phase==='hosp'){ setSign({kind:'hosp'}); gantry.gl.color.setHex(0x8fb8ff); } else { setSign({kind:'pick',addr:G.addr}); gantry.gl.color.setHex(0xff9aa1); } return; }
  cp.opts=optsFor(cp); gantry.gl.color.setHex(0x8fb8ff);
  setSign({kind:cp.opts.length>1?'junc':'go',opts:cp.opts}); setLaneArrows(cp.opts.length>1?cp.opts:null);
}
function setTarget(t){ G.target=t; G.D=distTo(t); G.remMax=0; }
function newCall(){
  let a; do{ a=pick(ADDR); }while(G.addr&&a.v===G.addr.v&&ADDR.length>1); G.addr=a; G.phase='pick'; setTarget(a.k);
  const at=G.cp?G.cp.at:'OSP'; G.time+=Math.ceil(G.D[at]/48)+10;
  radio(pick(CALLS)(a.v+', '+a.l+(a.l!==a.c?' ('+a.c+')':'')));
}
function passCP(){
  const cp=G.cp; if(cp.type==='dec'&&cp.at===G.target&&G.phase!=='wait') cp.type='arr';
  if(cp.type==='arr'){
    if(G.phase==='pick'){
      G.pickups++; G.score+=250; toast('PAZIENTE A BORDO','red'); toast('+250','amber'); blip(523,659,.15,'triangle',.18);
      G.phase='hosp'; setTarget('OSP'); const b=Math.ceil(G.D[cp.at]/48)+8; G.time+=b;
      setTimeout(()=>{ if(G.state==='play') radio(pick(['Paziente caricato, vai al Pronto Soccorso!','Ottimo! Ora all\'Ospedale di Stato, il PS è avvisato.','Carico fatto: torna a Cailungo!'])+' (+'+b+' s)'); },700);
    } else {
      G.hospitals++; G.score+=500; toast('PAZIENTE CONSEGNATO','blue'); toast('+500','amber');
      blip(523,523,.15,'triangle',.18); blip(784,784,.3,'triangle',.18,.15);
      setTimeout(()=>{ if(G.state==='play') newCall(); },1100);
      G.phase='wait';
    }
    G.cp={type:'dec',at:cp.at,prev:null}; G.nextCP+=440;
    return;
  }
  const opts=cp.opts||optsFor(cp), i=opts.length>1?zoneIdx(opts.length):0, nx=opts[i].k, L=edgeLen(cp.at,nx);
  if(opts.length>1&&G.phase!=='wait'){
    const best=Math.min(...opts.map(o=>G.D[o.k]+edgeLen(cp.at,o.k))), ok=G.D[nx]+L<=best+1;   // la migliore tra quelle possibili lì
    G.uturn=!ok;
    if(ok){ G.score+=60; G.right++; toast('GIUSTO · '+opts[i].n,'small'); blip(880,1175,.12,'triangle',.12); }
    else { G.time=Math.max(0.5,G.time-5); G.wrong++; toast('STRADA SBAGLIATA  −5 s','red'); blip(300,180,.3,'square',.15);
      setTimeout(()=>{ if(G.state==='play') radio(pick(['Ricalcolo il percorso… hai preso per '+opts[i].n+'!','Ma dove vai?! Quella è per '+opts[i].n+'. Ricalcolo.','No no no, '+opts[i].n+' è dall\'altra parte! Ricalcolo.'])); },300); }
  }
  G.heading=nodeVec(cp.at,nx); G.from=cp.at; G.edgeL=L;
  G.cp={type:nx===G.target&&G.phase!=='wait'?'arr':'dec',at:nx,prev:cp.at}; G.nextCP+=L;
}
// mappa piccola come un navigatore (nord in alto): strade, tu, il punto da raggiungere. Il percorso non lo dice: lo devi sapere tu!
const MAPB=(()=>{ const xs=Object.values(NODES).map(n=>n.x), ys=Object.values(NODES).map(n=>n.y); return {x0:Math.min(...xs),x1:Math.max(...xs),y0:Math.min(...ys),y1:Math.max(...ys)}; })();
function mp(n){ const S=256, pad=26, sc=Math.min((S-2*pad)/(MAPB.x1-MAPB.x0),(S-2*pad)/(MAPB.y1-MAPB.y0)); return {x:pad+(n.x-MAPB.x0)*sc+((S-2*pad)-(MAPB.x1-MAPB.x0)*sc)/2, y:S-pad-(n.y-MAPB.y0)*sc}; }
function drawMap(){
  const c=$('crMap'), x=c.getContext('2d'); x.clearRect(0,0,256,256);
  x.lineCap='round';
  EDGES.forEach(([a,b])=>{ const p=mp(NODES[a]), q=mp(NODES[b]); const sup=SUPER[a+'-'+b]||SUPER[b+'-'+a];
    x.strokeStyle=sup?'#c9d2ea':'#7d8499'; x.lineWidth=sup?10:5; x.beginPath(); x.moveTo(p.x,p.y); x.lineTo(q.x,q.y); x.stroke(); });
  x.font='700 15px "Saira Condensed",sans-serif'; x.textAlign='center'; x.fillStyle='#dfe3ee';
  Object.entries(NODES).forEach(([k,n])=>{ if(k==='JCA') return; const p=mp(n); x.fillStyle='#dfe3ee'; x.beginPath(); x.arc(p.x,p.y,4,0,7); x.fill();
    x.fillStyle='rgba(223,227,238,.85)'; x.fillText(k==='OSP'?'H':n.n.split(' ')[0].slice(0,8),Math.max(30,Math.min(226,p.x)),p.y+(k==='BOR'||k==='CIT'?17:-8)); });
  if(G.target){ const p=mp(NODES[G.target]); x.fillStyle=G.phase==='hosp'?'#3d8bff':'#ff2f3c'; x.beginPath(); x.arc(p.x,p.y-14,11,PI,0); x.lineTo(p.x,p.y); x.closePath(); x.fill(); x.fillStyle='#fff'; x.beginPath(); x.arc(p.x,p.y-14,4.5,0,7); x.fill(); }
  // tu
  let me=null; const cp=G.cp;
  if(cp){ if(cp.prev){ const a=mp(NODES[cp.prev]), b=mp(NODES[cp.at]); const f=clamp(1-(G.nextCP-G.dist)/(G.edgeL||1),0,1); me={x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f}; } else me=mp(NODES[cp.at]); }
  if(me){ x.fillStyle=Math.floor(G.t*4)%2?'#ffffff':'#ff2f3c'; x.strokeStyle='#000'; x.lineWidth=3; x.beginPath(); x.arc(me.x,me.y,8,0,7); x.fill(); x.stroke(); }
}
const hud={time:'',score:'',kmh:'',route:'',combo:'',hp:-1,low:null,junc:''};
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function updateHud(){
  const tt=Math.max(0,G.time).toFixed(1); if(tt!==hud.time){ hud.time=tt; $('crTime').textContent=tt; }
  const low=G.time<10; if(low!==hud.low){ hud.low=low; $('crClock').classList.toggle('low',low); }
  const sc=String(Math.floor(G.score)); if(sc!==hud.score){ hud.score=sc; $('crScore').textContent=sc; }
  const k=String(Math.round(P.speed*3.6)); if(k!==hud.kmh){ hud.kmh=k; $('crKmh').textContent=k; }
  const cb=G.combo>1?'COMBO x'+G.combo:''; if(cb!==hud.combo){ hud.combo=cb; $('crCombo').textContent=cb; }
  const toCP=Math.max(0,G.nextCP-G.dist), cp=G.cp||{};
  const rem=G.D?Math.max(0,toCP+(cp.type==='arr'?0:(G.D[cp.at]||0))):0; G.remMax=Math.max(G.remMax||0,rem);
  const rkm=(rem/1000).toFixed(1).replace('.',',');
  const rt=G.phase+(G.addr&&G.addr.v)+rkm;
  if(rt!==hud.route){ hud.route=rt;
    $('crRouteTxt').innerHTML=G.phase==='pick'?'<b>'+rkm+' km</b> · 📍 <b>'+esc(G.addr.v)+'</b> · '+esc(G.addr.l)+(G.addr.l!==G.addr.c?' ('+esc(G.addr.c)+')':''):G.phase==='hosp'?'<b>'+rkm+' km</b> · 🏥 <b>Ospedale di Stato</b>':'Rientro… nuova chiamata in arrivo';
    $('crRouteBar').classList.toggle('pick',G.phase==='pick'); }
  const jOn=cp.type==='dec'&&cp.opts&&cp.opts.length>1&&toCP<330&&G.phase!=='wait';
  const jz=jOn?zoneIdx(cp.opts.length):-1, jk=jOn?cp.at+jz+Math.ceil(toCP/10):'';
  if(jk!==hud.junc){ hud.junc=jk; $('crJunc').classList.toggle('on',jOn);
    if(jOn){ $('crJuncT').textContent='INCROCIO TRA '+Math.ceil(toCP/10)*10+' m · SCEGLI LA CORSIA'; $('crChips').innerHTML=cp.opts.map((o,i)=>'<b class="'+(i===jz?'on':'')+'">'+(o.ang<-2?'↩ ':o.ang>.35?'↖ ':o.ang<-.35?'↗ ':'↑ ')+esc(o.ang<-2?'INDIETRO':o.n)+'</b>').join(''); } }
  drawMap();
  $('crRouteFill').style.width=(G.remMax?clamp(1-rem/G.remMax,0,1)*100:0).toFixed(1)+'%';
  if(P.damage!==hud.hp){ hud.hp=P.damage; [...$('crHp').children].forEach((el,i)=>el.classList.toggle('lost',i>=3-P.damage)); }
  $('crTurboFill').style.width=(P.turbo*100).toFixed(1)+'%';
  $('crBT').classList.toggle('on',P.turboOn);
  const r=1-G.sirenCD/SIREN_CD; const bs=$('crBS'); bs.style.setProperty('--r',r.toFixed(3)); bs.classList.toggle('ready',G.sirenCD<=0);
}

function reset(){
  cars.forEach(retire); pickups.forEach(p=>{p.active=false;p.g.visible=false;}); gantry.active=false; gantry.g.visible=false;
  Object.assign(P,{x:0,vx:0,speed:24,turbo:.5,turboOn:false,damage:0,inv:0,top:0});
  Object.assign(G,{t:0,dist:0,score:0,time:0,combo:1,comboT:0,nears:0,hospitals:0,pickups:0,right:0,wrong:0,phase:'pick',addr:null,target:null,D:null,remMax:0,uturn:false,cp:{type:'dec',at:'OSP',prev:null},heading:{x:0,y:-1},edgeL:1,nextCP:300,cpStart:0,sirenT:0,sirenCD:0,slow:1,overT:0,pickupT:5,spawnCD:1.2,shake:0,reason:'',lastBeep:99,saved:false});
  for(const k in input) input[k]=false;
  document.querySelectorAll('#cr .cr-pad.on').forEach(b=>b.classList.remove('on'));
}
let wakeLock=null;
function startGame(again){
  // regole del Derby: spento / in turno; RIPARTI costa un gettone come gli altri giochi
  try { if(!gateOk()) return; } catch(e) {}
  if(again){ try { if(CRED>0){ CRED--; credTxt(); } else { toast('INSERISCI UN GETTONE','red'); try{ insertCoinHint(); }catch(e){} return; } } catch(e) {} }
  audioInit(); reset(); G.state='play';
  const { me } = crew();
  $('crDrvImg').src=me?faceSrc(me.n):''; $('crDrvName').textContent=me?'AUTISTA: '+String(nickOf(me.n)).toUpperCase():'';
  $('crMenu').hidden=true; $('crOver').hidden=true; $('crPause').hidden=true; $('crUi').hidden=false;
  if(document.activeElement) document.activeElement.blur();
  try { fsOn(); } catch(e) {}
  toast('CODICE ROSSO','red');
  newCall();
  blip(440,880,.25,'triangle',.15);
  try{ if(navigator.wakeLock) navigator.wakeLock.request('screen').then(w=>wakeLock=w).catch(()=>{}); }catch(e){}
}
function insertCoinHint(){ $('crDerbyMsg').textContent='Esci e inserisci un gettone nel Game Boy per ripartire.'; }
function endGame(reason){
  if(G.state!=='play') return;
  G.state='over'; G.reason=reason; G.overT=0; G.sirenT=0;
  if(reason==='time'){ blip(600,150,.8,'sawtooth',.18); } else { noiseHit(.9,500,.6); }
}
function showOver(){
  const sc=Math.floor(G.score); const isRecord=sc>best;
  if(isRecord){ best=sc; try{ localStorage.setItem('derby118_cr_best',String(best)); }catch(e){} }
  $('crOverEyebrow').textContent=G.reason==='time'?'FINE CORSA':'INCIDENTE';
  $('crOverTitle').textContent=G.reason==='time'?'Tempo scaduto':'Ambulanza fuori uso';
  $('crSScore').textContent=sc.toLocaleString('it-IT');
  $('crSDist').textContent=(G.dist/1000).toFixed(2).replace('.',',')+' km';
  $('crSHosp').textContent=G.hospitals; $('crSNear').textContent=G.nears;
  $('crSTop').textContent=Math.round(P.top*3.6)+' km/h';
  $('crSTurn').textContent=G.right+' su '+(G.right+G.wrong);
  $('crRecord').hidden=!isRecord;
  $('crBestOver').innerHTML='Il tuo record: <b>'+best.toLocaleString('it-IT')+'</b> punti';
  // punti nella sfida autisti contro infermieri
  let msg='';
  if(!G.saved&&sc>0){ G.saved=true;
    try { const ok=!isOver(); saveGame(6, Math.min(sc, MAX_SCORE[6]||60000), ok); const me=crew().me; msg=ok&&me?'+'+sc.toLocaleString('it-IT')+' punti per '+(me.t==='A'?'gli AUTISTI':'gli INFERMIERI'):''; } catch(e) {}
  }
  $('crDerbyMsg').textContent=msg;
  $('crUi').hidden=true; $('crOver').hidden=false;
  $('crRadio').classList.remove('on');
  if(wakeLock){ wakeLock.release().catch(()=>{}); wakeLock=null; }
}
function pauseGame(){ if(G.state!=='play') return; G.state='paused'; $('crPause').hidden=false; for(const k in input) input[k]=false; document.querySelectorAll('#cr .cr-pad.on').forEach(b=>b.classList.remove('on')); if(AU.ctx) AU.ctx.suspend(); }
function resumeGame(){ if(G.state!=='paused') return; G.state='play'; $('crPause').hidden=true; if(AU.ctx) AU.ctx.resume(); last=performance.now(); }
function toMenu(){ reset(); G.state='menu'; ['crOver','crPause','crUi','crErr'].forEach(id=>$(id).hidden=true); $('crMenu').hidden=false; updateBestMenu(); if(AU.ctx&&AU.ctx.state==='suspended') AU.ctx.resume(); }
function updateBestMenu(){ $('crBestMenu').innerHTML=best>0?'Il tuo record: <b>'+best.toLocaleString('it-IT')+'</b> punti':'Nessun record ancora. Fai il primo.'; }
function triggerSiren(){
  if(G.state!=='play'||G.sirenCD>0) return;
  G.sirenT=SIREN_DUR; G.sirenCD=SIREN_CD; cars.forEach(c=>c.yielded=false);
  toast('SIRENA','blue');
}
function hit(c){
  P.damage++; P.inv=1.6; G.shake=1.1; G.combo=1; G.comboT=0;
  const side=Math.sign(c.x-P.x)||1;
  c.state='crashed'; c.vy=rand(5,8); c.vx=side*rand(4,8); c.speed=P.speed*0.92+4; c.spin=side*rand(2,5); c.spinX=rand(-2,2);
  c.blink.forEach(b=>b.material=BLINK_OFF);
  P.speed*=0.5; P.vx=-side*6;
  emit((c.x+P.x)/2,0.9,P_Z-1.5,28,1.3);
  noiseHit(.5,900,.55); blip(160,60,.3,'square',.2);
  flashHit();
  if(P.damage>=3){ endGame('wreck'); setTimeout(()=>radio('Falco 31, mandiamo il carro attrezzi…'),300); }
  else { toast(P.damage===2?'MEZZO DANNEGGIATO':'URTO!','red'); if(P.damage===2) radio('Ma come guidi?! Attento al mezzo!'); }
}

const camPos=new THREE.Vector3(6,3,10), camLook=new THREE.Vector3(0,1.3,-4), tmpV=new THREE.Vector3(), tmpL=new THREE.Vector3();
function update(dtReal){
  if(G.state==='over'){ G.overT+=dtReal; G.slow=approach(G.slow,0.22,dtReal*2.2); if(G.overT>1.5&&$('crOver').hidden) showOver(); }
  const dt=dtReal*G.slow; G.t+=dt;
  const playing=G.state==='play';
  if(playing){
    const base=Math.min(32+G.dist/110,64);
    let target=base; if(input.brake) target*=0.5;
    P.turboOn=input.turbo&&P.turbo>0.02;
    if(P.turboOn){ target+=24; P.turbo=Math.max(0,P.turbo-0.3*dt); }
    P.speed=approach(P.speed,target,(P.speed<target?(P.turboOn?26:12):28)*dt);
    const s=(input.right?1:0)-(input.left?1:0);
    P.vx+=(s*(8+P.speed*0.09)-P.vx)*Math.min(1,9*dt);
    P.x+=P.vx*dt;
    if(Math.abs(P.x)>X_LIM){
      const sg=Math.sign(P.x); P.x=sg*X_LIM;
      if(s===sg||Math.abs(P.vx)>3){ P.speed*=(1-0.7*dt); G.shake=Math.max(G.shake,.25); if(Math.random()<0.7) emit(P.x+sg*1.1,0.7,P_Z+rand(-2,2),2,0.6); }
      if(P.vx*sg>0) P.vx=0;
    }
    if(P.inv>0) P.inv-=dt;
    P.top=Math.max(P.top,P.speed);
    G.time-=dt; G.score+=P.speed*dt*(P.turboOn?1.5:1)*0.5;
    if(G.time<10&&G.time>0){ const sec=Math.ceil(G.time); if(sec!==G.lastBeep){ G.lastBeep=sec; blip(990,990,.08,'square',.08); } }
    if(G.time<=0){ G.time=0; endGame('time'); }
    if(G.comboT>0){ G.comboT-=dt; if(G.comboT<=0) G.combo=1; }
    if(G.sirenT>0) G.sirenT-=dt; if(G.sirenCD>0) G.sirenCD=Math.max(0,G.sirenCD-dt);
    if(P.damage>=2&&Math.random()<dt*4) emit(P.x+rand(-.6,.6),1.3,P_Z-2.4,2,0.4);
    G.spawnCD-=dt;
    const active=cars.reduce((n,c)=>n+(c.active?1:0),0);
    const want=Math.min(5+Math.floor(G.dist/380),16);
    if(G.spawnCD<=0&&active<want){ spawnCar(); G.spawnCD=Math.max(0.18,0.42-G.dist/25000); }
    G.pickupT-=dt; if(G.pickupT<=0){ spawnPickup(); G.pickupT=rand(4.5,8); }
    if((!gantry.active||gantry.cp!==G.cp)&&G.nextCP-G.dist<330){ prepSign(); gantry.cp=G.cp; gantry.active=true; gantry.z=P_Z-(G.nextCP-G.dist); gantry.g.visible=true; }
    if(G.dist>=G.nextCP){ G.cpStart=G.nextCP; passCP(); }
  } else if(G.state==='menu'){
    P.speed=approach(P.speed,20,10*dt); P.x+=(Math.sin(G.t*.35)*2.2-P.x)*Math.min(1,dt); P.vx=Math.cos(G.t*.35)*0.8; P.turboOn=false;
  } else {
    P.speed=approach(P.speed,0,18*dt); P.vx*=0.95; P.turboOn=false;
  }
  const d=P.speed*dt; if(playing) G.dist+=d; G.scroll+=d;

  for(const c of cars){
    if(!c.active) continue;
    if(c.state==='drive'){
      let ahead=null, bestGap=1e9;
      for(const o of cars){ if(o===c||!o.active||o.state!=='drive') continue; if(Math.abs(o.x-c.x)<1.9&&o.z<c.z){ const gap=c.z-o.z; if(gap<bestGap){bestGap=gap;ahead=o;} } }
      if(ahead&&bestGap<c.hl+ahead.hl+7) c.speed=Math.min(c.speed,ahead.speed); else c.speed=approach(c.speed,c.cruise,4*dt);
      if(playing&&c.type!=='tractor'&&c.z<-60&&c.z>-230&&Math.abs(c.x-c.tx)<0.1&&Math.random()<0.12*dt){
        const idx=c.lane+(Math.random()<.5?-1:1);
        if(idx>=0&&idx<4&&laneFree(idx,c.z,16,c)){ c.lane=idx; c.tx=LANES[idx]; c.blinkT=1.6; }
      }
      if(G.sirenT>0&&!c.yielded&&c.z<-6&&c.z>-150&&Math.abs(c.x-P.x)<2.8){
        c.yielded=true;
        const cands=[c.lane-1,c.lane+1,c.lane-2,c.lane+2].filter(i=>i>=0&&i<4&&Math.abs(LANES[i]-P.x)>=2.8&&laneFree(i,c.z,9,c));
        cands.sort((a,b)=>Math.abs(LANES[b]-P.x)-Math.abs(LANES[a]-P.x));
        if(cands.length){ c.lane=cands[0]; c.tx=LANES[c.lane]; c.blinkT=1.4; } else { c.cruise+=8; }
      }
      c.x+=(c.tx-c.x)*Math.min(1,1.7*dt);
      c.g.rotation.y=-(c.tx-c.x)*0.07;
      if(c.type==='tractor'){ const on=Math.floor(G.t*3)%2===0; c.blink[0].material=on?BLINK_ON:BLINK_OFF; }
      else if(c.blinkT>0){ c.blinkT-=dt; const on=Math.floor(c.blinkT*5)%2===0; const sideIdx=c.tx<c.x?0:1;
        c.blink[sideIdx].material=on?BLINK_ON:BLINK_OFF; c.blink[1-sideIdx].material=BLINK_OFF; if(c.blinkT<=0) c.blink.forEach(b=>b.material=BLINK_OFF); }
    } else {
      c.vy-=22*dt; c.y+=c.vy*dt; if(c.y<0){ c.y=0; c.vy*=-0.3; c.vx*=0.6; c.spin*=0.6; c.spinX*=0.5; }
      c.x+=c.vx*dt; c.speed=Math.max(0,c.speed-7*dt);
      c.g.rotation.y+=c.spin*dt; c.g.rotation.z+=c.spinX*dt*0.6;
    }
    const prevZ=c.z;
    c.z+=(P.speed-c.speed)*dt;
    if(playing&&c.state==='drive'){
      const dx=Math.abs(c.x-P.x), dz=Math.abs(c.z-P_Z);
      if(P.inv<=0&&dx<c.hw+P_HW-0.1&&dz<c.hl+P_HL-0.15){ hit(c); }
      else if(prevZ<P_Z&&c.z>=P_Z){
        const gap=dx-(c.hw+P_HW);
        if(gap<1.15&&P.inv<=0){
          G.combo=Math.min(G.combo+1,8); G.comboT=3; G.nears++;
          const pts=40*G.combo; G.score+=pts; P.turbo=Math.min(1,P.turbo+0.13);
          toast('SFIORATA +'+pts,'amber'); noiseHit(.28,1600,.35,'bandpass');
        }
      }
    }
    if(c.z>45||c.z<-470) retire(c);
    else c.g.position.set(c.x,c.y,c.z);
  }

  for(const p of pickups){
    if(!p.active) continue;
    p.z+=d; p.inner.rotation.y+=2.4*dtReal; p.g.position.set(p.x,1.25+Math.sin(G.t*4+p.x)*0.18,p.z);
    if(playing&&Math.abs(p.x-P.x)<1.7&&Math.abs(p.z-P_Z)<2.8){
      p.active=false; p.g.visible=false;
      if(p.type==='kit'){ if(P.damage>0){ P.damage--; toast('MEZZO RIPARATO','red'); } else { G.score+=150; toast('KIT +150','red'); } blip(660,990,.2,'sine',.2); }
      else if(p.type==='time'){ G.time+=4; toast('+4 s','amber'); blip(880,1320,.18,'sine',.2); }
      else { P.turbo=Math.min(1,P.turbo+0.4); toast('TURBO','blue'); blip(330,990,.25,'sawtooth',.12); }
      emit(p.x,1.2,P_Z-2,12,0.8);
    } else if(p.z>25){ p.active=false; p.g.visible=false; }
  }

  if(gantry.active){ gantry.z+=d; gantry.g.position.z=gantry.z; if(gantry.z>40){ gantry.active=false; gantry.g.visible=false; } }

  for(const s of sparks){
    if(s.life<=0) continue;
    s.life-=dtReal; if(s.life<=0){ s.m.visible=false; continue; }
    s.vy-=18*dtReal; s.m.position.x+=s.vx*dtReal; s.m.position.y=Math.max(0.05,s.m.position.y+s.vy*dtReal); s.m.position.z+=(s.vz+P.speed*0.75)*dt;
    s.m.scale.setScalar(s.life/s.max);
  }

  roadTex.offset.y=(G.scroll/ROAD_TILE)%1;
  grassTex.offset.y=(G.scroll/20)%1;
  postsGroup.position.z=G.scroll%6; treesGroup.position.z=G.scroll%120; lampsGroup.position.z=G.scroll%40;
  const tv=P.turboOn?1:0; streakMat.opacity+= (tv*0.55-streakMat.opacity)*Math.min(1,6*dtReal);
  if(streakMat.opacity>0.01) for(const m of streaks){ m.position.z+=P.speed*1.3*dt; if(m.position.z>14) m.position.z-=140; }

  amb.g.position.x=P.x;
  amb.g.rotation.y=-P.vx*0.03; amb.g.rotation.z=P.vx*0.012;
  amb.g.position.y=(P.damage>0&&playing)?Math.abs(Math.sin(G.t*30))*0.02*P.damage:0;
  amb.wheels.forEach(w=>w.rotation.x-=P.speed*dt/0.42);
  amb.g.visible=P.inv>0&&playing?Math.floor(G.t*16)%2===0:true;
  const rate=G.sirenT>0?10:5; const ph=Math.floor(G.t*rate)%2===0;
  amb.mL.color.setHex(ph?0xff2233:0x2a0507); amb.mR.color.setHex(ph?0x05102a:0x2f7dff);
  amb.siren.color.setHex(ph?0xff2233:0x2f6dff); amb.siren.intensity=(G.state==='over'?0.6:(G.sirenT>0?3.2:1.6))*14;
  amb.tail.color.setHex(input.brake&&playing?0xff3b3b:0xb01218);

  const asp=camera.aspect; const k=clamp((1-asp)/0.55,0,1);
  let fov=62+22*k+clamp((P.speed-25)*0.3,0,12)+(P.turboOn?7:0);
  if(G.state==='menu'){
    tmpV.set(P.x+5.2*Math.sin(G.t*0.22),2.4+k*0.8,7.4+k*2.5); tmpL.set(P.x*0.6,1.2,-3);
    fov=55+22*k;
  } else {
    tmpV.set(P.x*0.78,4.0+1.6*k,8.8+2.0*k); tmpL.set(P.x*0.9,1.4,-14);
  }
  const lr=Math.min(1,(G.state==='menu'?1.5:4)*dtReal);
  camPos.lerp(tmpV,lr); camLook.lerp(tmpL,lr);
  G.fov+=(fov-G.fov)*Math.min(1,3*dtReal);
  if(Math.abs(camera.fov-G.fov)>0.01){ camera.fov=G.fov; camera.updateProjectionMatrix(); }
  G.shake=Math.max(0,G.shake-2.4*dtReal);
  camera.position.set(camPos.x+(Math.random()-.5)*G.shake*0.6,camPos.y+(Math.random()-.5)*G.shake*0.4,camPos.z);
  camera.lookAt(camLook);

  if(G.state==='play') updateHud();
  audioUpdate();
}

let last=performance.now(), running=false;
function frame(now){
  if(!running) return;
  rafId=requestAnimationFrame(frame);
  let dt=(now-last)/1000; last=now; if(dt>0.05) dt=0.05; if(dt<0) dt=0;
  if(G.state!=='paused') update(dt);
  renderer.render(scene,camera);
}
function resize(){ const w=innerWidth, h=innerHeight; renderer.setSize(w,h,false); camera.aspect=w/h; camera.updateProjectionMatrix(); }
addEventListener('resize',()=>{ if(running) resize(); });
document.addEventListener('visibilitychange',()=>{ if(document.hidden&&running) pauseGame(); });

const KEYS={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowDown:'brake',Space:'turbo',ArrowUp:'turbo',KeyW:'turbo'};
addEventListener('keydown',e=>{
  if(!running) return;
  if(G.state==='menu'&&(e.code==='Enter'||e.code==='Space')){ e.preventDefault(); startGame(false); return; }
  if(G.state==='over'&&!$('crOver').hidden&&e.code==='Enter'){ e.preventDefault(); startGame(true); return; }
  if(e.code==='KeyP'||e.code==='Escape'){ if(G.state==='play') pauseGame(); else if(G.state==='paused') resumeGame(); return; }
  if(G.state!=='play') return;
  if(e.code==='KeyS'){ e.preventDefault(); triggerSiren(); return; }
  const k=KEYS[e.code]; if(k){ e.preventDefault(); input[k]=true; }
});
addEventListener('keyup',e=>{ const k=KEYS[e.code]; if(k) input[k]=false; });
addEventListener('blur',()=>{ for(const k in input) input[k]=false; });
function bindHold(el,key){
  const down=e=>{ e.preventDefault(); try{ el.setPointerCapture(e.pointerId); }catch(_){} input[key]=true; el.classList.add('on'); };
  const up=()=>{ input[key]=false; el.classList.remove('on'); };
  el.addEventListener('pointerdown',down); el.addEventListener('pointerup',up); el.addEventListener('pointercancel',up); el.addEventListener('lostpointercapture',up);
}
bindHold($('crBL'),'left'); bindHold($('crBR'),'right'); bindHold($('crBT'),'turbo');
$('crBS').addEventListener('pointerdown',e=>{ e.preventDefault(); triggerSiren(); });
$('cr').addEventListener('contextmenu',e=>e.preventDefault());
$('crStartBtn').addEventListener('click',()=>startGame(false));
$('crAgainBtn').addEventListener('click',()=>startGame(true));
$('crPauseBtn').addEventListener('click',pauseGame);
$('crResumeBtn').addEventListener('click',resumeGame);
$('crQuitBtn').addEventListener('click',()=>{ G.state='menu'; toMenu(); });
$('crMute1').addEventListener('click',()=>setMuted(!AU.muted));
$('crMute2').addEventListener('click',()=>setMuted(!AU.muted));

return {
  enter(){ running=true; resize(); toMenu(); last=performance.now(); cancelAnimationFrame(rafId); rafId=requestAnimationFrame(frame); },
  leave(){ running=false; cancelAnimationFrame(rafId); if(G.state==='play'||G.state==='paused'){ G.state='menu'; } reset(); G.state='menu'; try{ if(AU.ctx) AU.ctx.suspend(); }catch(e){} if(wakeLock){ wakeLock.release().catch(()=>{}); wakeLock=null; } $('crRadio').classList.remove('on'); },
  // solo per le prove
  _t:{G,P,input,startGame,newCall,distTo,NODES,frame:(ms)=>{ update(ms/1000); renderer.render(scene,camera); }}
};
}

window.CR = { open, close, on: false, get _t(){ return api && api._t; } };
})();
