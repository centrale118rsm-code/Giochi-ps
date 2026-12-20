// CODICE ROSSO — guida l'ambulanza in 3D sulla superstrada di San Marino (gioco 6 del Derby, 20/12)
// Nato dal vecchio "Codice Rosso" di Mat; ora con chiamate della Centrale (facce dei colleghi), paesi veri,
// prima prendi il paziente e poi lo porti all'Ospedale di Stato, punti nella sfida autisti contro infermieri.
(function(){
'use strict';
const $ = id => document.getElementById(id);
let THREE = null, built = false, inited = false, rafId = 0, api = null, ROADS = null;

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
#cr .cr-route{position:relative;align-self:center;width:min(380px,100%);display:flex;flex-direction:column;gap:5px;align-items:center}
#cr .cr-routebar{width:100%;height:6px;border-radius:3px;background:rgba(242,240,234,.13);overflow:hidden}
#cr .cr-routebar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#1f5fd0,#8fc0ff);box-shadow:0 0 10px rgba(61,139,255,.7)}
#cr .cr-routebar.pick i{background:linear-gradient(90deg,#c01d2a,#ff8a92);box-shadow:0 0 10px rgba(255,47,60,.7)}
#cr .cr-routetxt{font-size:14px;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;letter-spacing:.06em;font-weight:700;text-shadow:0 1px 8px rgba(0,0,0,.8);text-align:center}
#cr .cr-routetxt b{font-variant-numeric:tabular-nums}
#cr .cr-radio{position:absolute;left:50%;top:calc(100% + 8px);width:min(300px,calc(100% - 24px));display:flex;gap:8px;align-items:center;
  background:rgba(10,12,20,.72);border-left:3px solid var(--red);border-radius:8px;padding:5px 9px 5px 5px;pointer-events:none;
  transform:translate(-50%,-6px);opacity:0;transition:opacity .25s,transform .25s}
#cr .cr-radio.on{opacity:1;transform:translate(-50%,0)}
#cr .cr-radio img{width:30px;height:30px;border-radius:50%;object-fit:cover;background:#222;flex:none}
#cr .cr-radio div{min-width:0}
#cr .cr-radio small{display:block;font-size:9px;letter-spacing:.16em;color:#ff9aa1;font-weight:800}
#cr .cr-radio span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:13px;line-height:1.2;font-weight:600}
#cr .cr-radio b{color:var(--amber);font-weight:800}
#cr .cr-spacer{flex:1}
#cr .cr-map{position:absolute;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 112px);width:124px;height:124px;border-radius:12px;background:rgba(10,12,20,.72);border:1px solid var(--line);pointer-events:none}
#cr .cr-junc{position:absolute;left:12px;right:146px;bottom:calc(env(safe-area-inset-bottom,0px) + 176px);display:none;flex-direction:column;gap:6px;pointer-events:none}
#cr .cr-junc.on{display:flex}
#cr .cr-junc small{font-size:12px;letter-spacing:.18em;font-weight:800;color:#ffd54a;text-shadow:0 1px 6px #000}
#cr .cr-chips{display:flex;gap:6px}
#cr .cr-chips b{flex:1;min-width:0;background:rgba(23,71,166,.55);border:1.5px solid rgba(255,255,255,.35);border-radius:6px;padding:5px 4px;font-size:13px;line-height:1.1;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#cr .cr-chips b{white-space:nowrap;font-size:12px;padding:4px 4px}
#cr .cr-chips b small{display:block;font-size:10px;color:#cfe0ff;letter-spacing:.04em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#cr .cr-routetxt small{font-size:12px;color:var(--dim);font-weight:600}
#cr .cr-osm{position:absolute;left:6px;bottom:2px;font-size:9px;color:rgba(242,240,234,.45);pointer-events:none}
#cr .cr-chips b.on{background:#1747a6;border-color:#fff;box-shadow:0 0 12px rgba(143,184,255,.8)}
#cr .cr-pads{display:flex;justify-content:space-between;align-items:flex-end;gap:8px}
#cr .cr-pg{display:flex;gap:10px;flex:none}
#cr .cr-speedo{flex:1;min-width:0;text-align:center;padding-bottom:4px}
#cr .cr-kmh{font-weight:800;font-size:34px;font-variant-numeric:tabular-nums;line-height:1;text-shadow:0 2px 12px rgba(0,0,0,.7)}
#cr .cr-speedo small{display:block;font-size:11px;letter-spacing:.2em;color:var(--dim);font-weight:700}
#cr .cr-tbar{width:min(140px,100%);height:6px;border-radius:3px;background:rgba(242,240,234,.13);margin:6px auto 0;overflow:hidden}
#cr .cr-tbar i{display:block;height:100%;width:50%;background:var(--blue);box-shadow:0 0 10px var(--blue)}
#cr .cr-driver{white-space:nowrap;overflow:hidden;display:flex;gap:6px;align-items:center;margin-top:7px;font-size:11px;letter-spacing:.14em;color:var(--dim);font-weight:700}
#cr .cr-driver img{width:22px;height:22px;border-radius:50%;object-fit:cover}
#cr .cr-pad{width:66px;height:66px;border-radius:50%;border:1.5px solid rgba(242,240,234,.28);background:rgba(16,18,28,.55);color:var(--ink);
  font-weight:800;font-size:13px;letter-spacing:.08em;display:grid;place-items:center;padding:0;backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);touch-action:none}
#cr .cr-pad svg{width:24px;height:24px;fill:currentColor}
#cr .cr-pad.on{background:rgba(242,240,234,.24);transform:scale(.95)}
#cr .cr-pad.gas{border-color:rgba(80,200,120,.75);color:#c9f5d6;width:76px;height:76px}
#cr .cr-pad.gas.on{background:rgba(80,200,120,.45)}
#cr .cr-pad.brake{border-color:rgba(255,47,60,.7);color:#ffd0d3}
#cr .cr-pad.brake.on{background:rgba(255,47,60,.4)}
#cr .cr-pad small{display:block;font-size:8px;letter-spacing:.06em;font-weight:700;opacity:.75;margin-top:-14px}
#cr .cr-wheel{width:30px;height:30px;color:rgba(242,240,234,.75);display:block;margin:0 auto 4px;will-change:transform}
#cr .cr-speedo small.r{color:#fff;background:var(--red);border-radius:3px;padding:0 5px;display:inline-block}
#cr .cr-pg{display:flex;gap:8px;align-items:flex-end}
#cr .cr-pad.turbo{border-color:rgba(61,139,255,.7);color:#bcd6ff}
#cr .cr-pad.turbo.on{background:rgba(61,139,255,.45)}
#cr .cr-pad.siren{border-color:rgba(255,47,60,.7);color:#ffd0d3;background:conic-gradient(rgba(255,47,60,.42) calc(var(--r,1)*360deg),rgba(16,18,28,.55) 0)}
#cr .cr-pad.siren.ready{box-shadow:0 0 16px rgba(255,47,60,.45)}
#cr .cr-keys{display:none}
@media (pointer:fine){
  #cr .cr-pg{display:none}
  #cr .cr-keys{display:block;text-align:center;color:var(--dim);font-size:13px;letter-spacing:.08em;font-weight:500}
}
#cr .cr-toasts{position:absolute;left:0;right:0;top:40%;display:flex;flex-direction:column;align-items:center;gap:4px;pointer-events:none}
#cr .cr-toast{font-family:var(--display);font-size:clamp(18px,5vw,26px);letter-spacing:.03em;text-shadow:0 0 18px rgba(0,0,0,.9),0 2px 0 rgba(0,0,0,.5);animation:crTin 1.4s ease-out forwards;white-space:nowrap}
#cr .cr-toast.small{font-family:var(--hud);font-weight:800;font-size:15px;letter-spacing:.1em}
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
<canvas class="cr-c" id="crC" aria-label="Le strade di San Marino di notte viste da dietro l'ambulanza"></canvas>
<div class="cr-flash" id="crFlash"></div>
<div class="cr-ui" id="crUi" hidden>
  <div class="cr-top">
    <div class="cr-clock" id="crClock">
      <span class="cr-lbl">TEMPO</span>
      <span class="cr-big" id="crTime">40.0</span>
      <div class="cr-hp" id="crHp" aria-label="Stato del mezzo"><i></i><i></i><i></i></div>
      <div class="cr-driver"><img id="crDrvImg" alt=""><span id="crDrvName"></span></div>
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
    <div class="cr-radio" id="crRadio"><img id="crRadioImg" alt=""><div><small id="crRadioWho">CENTRALE 118</small><span id="crRadioTxt"></span></div></div>
  </div>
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
      <svg class="cr-wheel" id="crWheel" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16.5" fill="none" stroke="currentColor" stroke-width="4"/><path d="M4 18h11l3 4h4l3-4h11M20 22v14" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>
      <span class="cr-kmh" id="crKmh">0</span><small id="crGear">KM/H</small>
    </div>
    <div class="cr-pg">
      <button class="cr-pad brake" id="crBB">FRENO<small>tieni = retro</small></button>
      <button class="cr-pad gas" id="crBG">GAS</button>
    </div>
  </div>
  <div class="cr-keys">↑ gas · ↓ freno e retromarcia · ← → volante · P pausa</div>
  <div class="cr-osm">© OpenStreetMap contributors</div>
</div>

<div class="cr-ov" id="crMenu">
  <div class="cr-panel">
    <div class="cr-lightbar" aria-hidden="true"><i></i><i></i></div>
    <span class="cr-eyebrow">118 · SAN MARINO · STRADE VERE</span>
    <h1>Codice <span>Rosso</span></h1>
    <p class="cr-lede">Le vie vere di San Marino, con incroci e rotonde. La Centrale ti dà via e castello: parti dall'Ospedale di Stato e trovi la strada da solo, guardando i cartelli. Strada sbagliata = secondi persi. Poi riporta il paziente al Pronto Soccorso.</p>
    <dl class="cr-howto">
      <span class="cr-touch" style="display:contents">
        <dt>GAS</dt><dd>Tieni premuto per accelerare</dd>
        <dt>FRENO</dt><dd>Rallenta. Da fermo, tenuto premuto, va in retromarcia</dd>
        <dt>◀ ▶</dt><dd>Il volante: più lo tieni, più giri. Lascia e torna dritto</dd>
      </span>
      <span class="cr-fine">
        <dt>↑ ↓</dt><dd>Gas e freno (da fermo, freno = retromarcia)</dd>
        <dt>← →</dt><dd>Il volante: più lo tieni, più giri</dd>
      </span>
      <dt>INCROCI</dt><dd>Il cartello blu dice dove porta ogni uscita: rallenta e gira tu. Troppo veloce in curva e finisci sull'erba</dd>
      <dt>MAPPA</dt><dd>In basso a destra: le vie intorno a te e il punto rosso da raggiungere. Arrivato, fermati per caricare</dd>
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
    // le strade vere di San Marino (OpenStreetMap), scaricate una volta
    if(!ROADS) {
        $('crStartBtn').disabled = true; $('crStartBtn').textContent = 'CARICO LE STRADE…';
        try { const r = await fetch('strade-sm.json?v=1'); if(!r.ok) throw new Error(r.status); ROADS = await r.json(); }
        catch(e) { fail('Non riesco a scaricare le strade di San Marino. Controlla la connessione e riprova.'); return; }
        finally { $('crStartBtn').disabled = false; $('crStartBtn').textContent = 'PARTI'; }
    }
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

const CALLS = ['Dolore toracico, codice rosso!','Caduta dalla scala, ti aspettano in strada.','Malore, il figlio ti fa segno dal cancello.','Incidente in moto, sbrigati!','Nonna col fiatone, sta peggiorando.','Turista svenuto dopo 300 scalini.','Sagra: troppa piadina. Corri!'];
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
const P_HW=1.05, P_HL=2.55;
const SIREN_CD=9, SIREN_DUR=3.2;

// ══ strade vere di San Marino (strade-sm.json, da OpenStreetMap) ══
// mappa: x verso est, y verso nord (metri). Mondo 3D: X = x, Z = -y.
const R=ROADS;
const NN=R.N.length>>1, NX=new Float32Array(NN), NY=new Float32Array(NN);
for(let i=0;i<NN;i++){ NX[i]=R.N[2*i]/10; NY[i]=R.N[2*i+1]/10; }
const EN=R.E.length, EA=new Int32Array(EN), EB=new Int32Array(EN), ECLS=new Uint8Array(EN), EFL=new Uint8Array(EN), ENM=new Int32Array(EN);
const EPT=new Array(EN), ECU=new Array(EN), ELEN=new Float32Array(EN), EBB=new Float32Array(EN*4);
const OUT=[], INC=[]; for(let i=0;i<NN;i++){ OUT.push([]); INC.push([]); }
R.E.forEach((e,k)=>{
  const a=e[0], b=e[1], mid=e[5]||[];
  EA[k]=a; EB[k]=b; ECLS[k]=e[2]; EFL[k]=e[3]; ENM[k]=e[4];
  // curve arrotondate: smussa gli spigoli della via (Chaikin, 2 passate), gli incroci restano dove sono
  let q=[NX[a],NY[a]]; for(let i=0;i<mid.length;i++) q.push(mid[i]/10); q.push(NX[b],NY[b]);
  for(let it=0;it<2&&q.length>4;it++){ const o=[q[0],q[1]]; const m=q.length>>1;
    for(let i=0;i<m-1;i++){ const x0=q[2*i],y0=q[2*i+1],x1=q[2*i+2],y1=q[2*i+3]; if(Math.hypot(x1-x0,y1-y0)<0.6) continue;
      if(i>0) o.push(.75*x0+.25*x1,.75*y0+.25*y1); if(i<m-2) o.push(.25*x0+.75*x1,.25*y0+.75*y1); }
    o.push(q[q.length-2],q[q.length-1]); q=o; }
  const n=q.length>>1, p=new Float32Array(q), cu=new Float32Array(n);
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  for(let i=0;i<n;i++){ const x=p[2*i], y=p[2*i+1]; if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; if(i) cu[i]=cu[i-1]+Math.hypot(x-p[2*i-2],y-p[2*i-1]); }
  EBB[4*k]=x0; EBB[4*k+1]=y0; EBB[4*k+2]=x1; EBB[4*k+3]=y1;
  EPT[k]=p; ECU[k]=cu; ELEN[k]=Math.max(cu[n-1],0.5);
  OUT[a].push(2*k); INC[b].push(2*k);
  if(!(e[3]&1)){ OUT[b].push(2*k+1); INC[a].push(2*k+1); }
});
const WID=[15,9.5,8.5,7.5,6.5,5];            // larghezza della carreggiata per classe
const SPD=[30,25,21,18,14,10];               // velocità di crociera dell'ambulanza (m/s)
const ONEW=k=>(EFL[k]&3)===1;                // senso unico (carreggiata separata), non rotonda
const EW=k=>WID[ECLS[k]]*(ONEW(k)?0.62:1);    // larghezza disegnata e guidabile
const deFrom=de=>de&1?EB[de>>1]:EA[de>>1], deTo=de=>de&1?EA[de>>1]:EB[de>>1], deLen=de=>ELEN[de>>1];
const twoWay=k=>!(EFL[k]&1);
function at(de,s,o){   // punto e direzione a s metri dall'inizio del tratto orientato
  const k=de>>1, L=ELEN[k], p=EPT[k], cu=ECU[k], n=cu.length;
  let u=de&1?L-s:s; if(u<0) u=0; else if(u>cu[n-1]) u=cu[n-1];
  let lo=0, hi=n-1; while(hi-lo>1){ const m=(lo+hi)>>1; if(cu[m]<=u) lo=m; else hi=m; }
  const sl=(cu[hi]-cu[lo])||1e-6, t=(u-cu[lo])/sl;
  const x0=p[2*lo],y0=p[2*lo+1],x1=p[2*hi],y1=p[2*hi+1];
  o.x=x0+(x1-x0)*t; o.y=y0+(y1-y0)*t;
  let hx=(x1-x0)/sl, hy=(y1-y0)/sl; const hl=Math.hypot(hx,hy)||1; hx/=hl; hy/=hl;
  if(de&1){ hx=-hx; hy=-hy; } o.hx=hx; o.hy=hy; return o;
}
// distanza minima da ogni incrocio ai "semi" (Dijkstra all'indietro, rispetta i sensi unici)
function dijkstra(seeds){
  const D=new Float64Array(NN).fill(1e9), hd=[], hn=[];
  const push=(d,n)=>{ let i=hd.length; hd.push(d); hn.push(n); while(i>0){ const p=(i-1)>>1; if(hd[p]<=hd[i]) break; [hd[p],hd[i]]=[hd[i],hd[p]]; [hn[p],hn[i]]=[hn[i],hn[p]]; i=p; } };
  const pop=()=>{ const d=hd[0], n=hn[0], ld=hd.pop(), ln=hn.pop(); if(hd.length){ hd[0]=ld; hn[0]=ln; let i=0; for(;;){ const l=2*i+1, r=l+1; let m=i; if(l<hd.length&&hd[l]<hd[m]) m=l; if(r<hd.length&&hd[r]<hd[m]) m=r; if(m===i) break; [hd[m],hd[i]]=[hd[i],hd[m]]; [hn[m],hn[i]]=[hn[i],hn[m]]; i=m; } } return [d,n]; };
  for(const [n,c] of seeds) if(c<D[n]){ D[n]=c; push(c,n); }
  while(hd.length){ const [d,v]=pop(); if(d>D[v]) continue;
    for(const de of INC[v]){ const u=deFrom(de), nd=d+deLen(de); if(nd<D[u]){ D[u]=nd; push(nd,u); } } }
  return D;
}
function nearestEdge(x,y,maxCls){   // tratto più vicino a un punto: {k, s, d}
  let best={k:0,s:0,d:1e9}; const o={};
  for(let k=0;k<EN;k++){
    if(ECLS[k]>maxCls) continue;
    if(x<EBB[4*k]-best.d||x>EBB[4*k+2]+best.d||y<EBB[4*k+1]-best.d||y>EBB[4*k+3]+best.d) continue;
    const p=EPT[k], cu=ECU[k];
    for(let i=0;i+1<cu.length;i++){
      const ax=p[2*i],ay=p[2*i+1],bx=p[2*i+2],by=p[2*i+3], dx=bx-ax, dy=by-ay, l2=dx*dx+dy*dy||1e-9;
      const t=clamp(((x-ax)*dx+(y-ay)*dy)/l2,0,1), d=Math.hypot(ax+dx*t-x,ay+dy*t-y);
      if(d<best.d) best={k,s:cu[i]+t*Math.sqrt(l2),d};
    }
  }
  return best;
}
const roadName=k=>ENM[k]>=0?R.names[ENM[k]]:(ECLS[k]===0?'Superstrada':'');
// castelli (per i cartelli) e ospedale
const CAST=R.C.map(c=>{ const ne=nearestEdge(c[1]/10,c[2]/10,3); return {n:c[0]==='Città'?'CITTÀ':c[0].toUpperCase(), D:dijkstra([[EA[ne.k],0],[EB[ne.k],0]])}; });
const HOSP=(()=>{ const hx=R.H[0]/10, hy=R.H[1]/10, ne=nearestEdge(hx,hy,5); const o=at(2*ne.k,ne.s,{});
  return {edges:new Set([ne.k]), k:ne.k, s:ne.s, x:o.x, y:o.y, D:dijkstra([[EA[ne.k],ne.s],[EB[ne.k],ELEN[ne.k]-ne.s]])}; })();
// vie delle chiamate: [nome, castello, località, tratti]
const STREETS=R.S.filter(s=>s[1]>=0).map(s=>({v:R.names[s[0]], c:R.C[s[1]][0], l:s[2], edges:s[3]}));

// ── scena ──
const renderer = new THREE.WebGLRenderer({canvas:$('crC'), antialias:true, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1, 2));
const scene=new THREE.Scene();
const FOG=0x1f2540;
scene.fog=new THREE.Fog(FOG, 70, 430);
scene.background=ctex(cv(4,256,(x,w,h)=>{
  const g=x.createLinearGradient(0,0,0,h);
  g.addColorStop(0,'#04050b'); g.addColorStop(.25,'#0a0d1a'); g.addColorStop(.40,'#171c33'); g.addColorStop(.47,'#1f2540'); g.addColorStop(1,'#1f2540');
  x.fillStyle=g; x.fillRect(0,0,w,h);
}));
const camera=new THREE.PerspectiveCamera(65, 1, 0.5, 700);
scene.add(new THREE.HemisphereLight(0x7080bb, 0x1c1c16, 0.75*PI));
const moonLight=new THREE.DirectionalLight(0xa8b6ff, 0.45*PI); moonLight.position.set(-30,60,20); scene.add(moonLight);
const maxAniso=renderer.capabilities.getMaxAnisotropy();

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

// ── asfalto: 4 corsie (superstrada), 2 corsie con riga di mezzo, vicoli senza riga ──
function asphalt(x,w,h){
  x.fillStyle='#2c2e35'; x.fillRect(0,0,w,h);
  for(let i=0;i<9000;i++){ x.fillStyle=Math.random()<.5?'rgba(255,255,255,0.04)':'rgba(0,0,0,0.13)'; x.fillRect(Math.random()*w,Math.random()*h,1.6,1.6); }
}
function roadTexOf(kind){
  const t=ctex(cv(256,512,(x,w,h)=>{
    asphalt(x,w,h);
    x.fillStyle='rgba(0,0,0,.25)'; x.fillRect(0,0,w*.04,h); x.fillRect(w*.96,0,w*.04,h);
    x.fillStyle='#ecebe4';
    const e=kind===0?.035:.05; x.fillRect(w*e,0,w*.016,h); x.fillRect(w*(1-e)-w*.016,0,w*.016,h);
    if(kind===0){ x.fillRect(w*.488,0,w*.01,h); x.fillRect(w*.502,0,w*.01,h);
      for(const lx of [.25,.75]){ x.fillRect(w*lx-w*.006,0,w*.012,h*.3); x.fillRect(w*lx-w*.006,h*.5,w*.012,h*.3); } }
    else if(kind===1){ x.fillRect(w*.492,0,w*.016,h*.3); x.fillRect(w*.492,h*.5,w*.016,h*.3); }
  }));
  t.wrapT=THREE.RepeatWrapping; t.anisotropy=maxAniso; return t;
}
const roadMats=[0,1,2].map(k=>new THREE.MeshLambertMaterial({map:roadTexOf(k)}));
const TILE=[16,12,12];
const texKind=c=>c===0?0:c<=3?1:2;
{
  const pos=[[],[],[]], uv=[[],[],[]], idx=[[],[],[]];
  for(let k=0;k<EN;k++){
    const c=ECLS[k], g=ONEW(k)?2:texKind(c), p=EPT[k], cu=ECU[k], n=cu.length, hw=EW(k)/2, y=0.06-c*0.006;
    const P=pos[g], U=uv[g], I=idx[g], base=P.length/3;
    for(let i=0;i<n;i++){
      // normale media tra i due pezzi vicini (giunti senza buchi)
      let tx=0, ty=0;
      if(i>0){ const dx=p[2*i]-p[2*i-2], dy=p[2*i+1]-p[2*i-1], l=Math.hypot(dx,dy)||1; tx+=dx/l; ty+=dy/l; }
      if(i<n-1){ const dx=p[2*i+2]-p[2*i], dy=p[2*i+3]-p[2*i+1], l=Math.hypot(dx,dy)||1; tx+=dx/l; ty+=dy/l; }
      const tl=Math.hypot(tx,ty)||1; tx/=tl; ty/=tl;
      let mx=ty, my=-tx, sc=1;
      if(i>0&&i<n-1){ const dx=p[2*i+2]-p[2*i], dy=p[2*i+3]-p[2*i+1], l=Math.hypot(dx,dy)||1; sc=1/Math.max(.5,Math.abs(mx*(dy/l)-my*(dx/l))); }
      const px=p[2*i], py=p[2*i+1];
      P.push(px-mx*hw*sc,y,-(py-my*hw*sc), px+mx*hw*sc,y,-(py+my*hw*sc));
      const v=cu[i]/TILE[g]; U.push(0,v,1,v);
      if(i) { const a=base+2*(i-1); I.push(a,a+1,a+2, a+1,a+3,a+2); }
    }
  }
  for(let g=0;g<3;g++){
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos[g],3)); geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv[g],2));
    geo.setIndex(idx[g]); geo.computeVertexNormals();
    const m=new THREE.Mesh(geo,roadMats[g]); m.frustumCulled=false; scene.add(m);
  }
  // piazzole d'asfalto negli incroci (coprono le righe che si incrociano)
  const dp=[], di=[];
  for(let v=0;v<NN;v++){
    const deg=OUT[v].length+INC[v].length; if(deg<3) continue;
    let w=0; for(const de of OUT[v]) w=Math.max(w,EW(de>>1)); for(const de of INC[v]) w=Math.max(w,EW(de>>1));
    const r=w*0.52, b=dp.length/3; dp.push(NX[v],0.07,-NY[v]);
    for(let i=0;i<=14;i++){ const a=i/14*2*PI; dp.push(NX[v]+Math.cos(a)*r,0.07,-NY[v]+Math.sin(a)*r); if(i) di.push(b,b+i+1,b+i); }
  }
  const dg=new THREE.BufferGeometry(); dg.setAttribute('position',new THREE.Float32BufferAttribute(dp,3)); dg.setIndex(di); dg.computeVertexNormals();
  const dm=new THREE.Mesh(dg,lam(0x2c2e35)); dm.frustumCulled=false; scene.add(dm);
}

const dummy=new THREE.Object3D();
function instanced(geo,mat,list){
  const im=new THREE.InstancedMesh(geo,mat,Math.max(1,list.length));
  list.forEach((p,i)=>{ dummy.position.set(p.x,p.y||0,p.z); dummy.rotation.set(0,p.r||0,0); dummy.scale.setScalar(p.s||1); dummy.updateMatrix(); im.setMatrixAt(i,dummy.matrix); });
  im.count=list.length; im.frustumCulled=false; return im;
}
// ── rotonde: isola verde con il cordolo bianco ──
{
  const ring=[]; for(let k=0;k<EN;k++) if(EFL[k]&2) ring.push(k);
  const par=new Map(); const f=x=>{ while(par.get(x)!==x){ par.set(x,par.get(par.get(x))); x=par.get(x); } return x; };
  ring.forEach(k=>{ for(const n of [EA[k],EB[k]]) if(!par.has(n)) par.set(n,n); par.set(f(EA[k]),f(EB[k])); });
  const grp=new Map(); ring.forEach(k=>{ const r=f(EA[k]); if(!grp.has(r)) grp.set(r,[]); grp.get(r).push(k); });
  const isl=[], curb=[];
  grp.forEach(ks=>{
    let sx=0, sy=0, n=0; ks.forEach(k=>{ const p=EPT[k]; for(let i=0;i<p.length;i+=2){ sx+=p[i]; sy+=p[i+1]; n++; } });
    const cx=sx/n, cy=sy/n; let rr=0; ks.forEach(k=>{ const p=EPT[k]; for(let i=0;i<p.length;i+=2) rr+=Math.hypot(p[i]-cx,p[i+1]-cy); }); rr/=n;
    const r=rr-WID[ECLS[ks[0]]]/2-0.2; if(r<1.2) return;
    isl.push({x:cx,z:-cy,s:r}); curb.push({x:cx,z:-cy,s:r+0.35});
  });
  const ig=new THREE.CylinderGeometry(1,1,0.35,28); ig.translate(0,0.18,0);
  const cg=new THREE.CylinderGeometry(1,1,0.22,28); cg.translate(0,0.11,0);
  const mk=(geo,mat,list)=>{ const im=new THREE.InstancedMesh(geo,mat,Math.max(1,list.length)); list.forEach((p,i)=>{ dummy.position.set(p.x,0,p.z); dummy.rotation.set(0,0,0); dummy.scale.set(p.s,1,p.s); dummy.updateMatrix(); im.setMatrixAt(i,dummy.matrix); }); im.count=list.length; im.frustumCulled=false; scene.add(im); };
  mk(cg,lam(0xd9d9d2),curb); mk(ig,lam(0x2f5a2f),isl);
}

// ── edifici veri (pianta OSM, altezza vera se c'è): finestre accese di notte ──
{
  const wallTex=ctex(cv(256,256,(x,w,h)=>{ x.fillStyle='#b9ad98'; x.fillRect(0,0,w,h);
    for(let i=0;i<1500;i++){ x.fillStyle='rgba(0,0,0,.06)'; x.fillRect(Math.random()*w,Math.random()*h,2,2); }
    for(let r=0;r<8;r++) for(let c=0;c<8;c++){ x.fillStyle='#3a3d48'; x.fillRect(c*32+9,r*32+8,14,15); } }));
  const winTex=ctex(cv(256,256,(x,w,h)=>{ x.fillStyle='#000'; x.fillRect(0,0,w,h);
    for(let r=0;r<8;r++) for(let c=0;c<8;c++){ if(Math.random()<0.34){ x.fillStyle=Math.random()<.8?'#ffcf7a':'#cfe0ff'; x.fillRect(c*32+9,r*32+8,14,15); } } }));
  wallTex.wrapS=wallTex.wrapT=winTex.wrapS=winTex.wrapT=THREE.RepeatWrapping;
  const wm=new THREE.MeshLambertMaterial({map:wallTex, emissiveMap:winTex, emissive:0xffffff, side:THREE.DoubleSide});
  const rm=new THREE.MeshLambertMaterial({color:0x5a3b33, side:THREE.DoubleSide});
  const wp=[], wu=[], rp=[];
  let seed=7; const rnd=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; };
  for(const b of R.B){
    const n=(b.length-1)>>1; if(n<3) continue;
    const h=b[0]>0?b[0]/10:5.5+rnd()*6.5, tu=rnd();
    const xs=[], ys=[]; for(let i=0;i<n;i++){ xs.push(b[1+2*i]/10); ys.push(b[2+2*i]/10); }
    let per=tu*24;
    for(let i=0;i<n;i++){
      const j=(i+1)%n, x0=xs[i], y0=ys[i], x1=xs[j], y1=ys[j], l=Math.hypot(x1-x0,y1-y0);
      const u0=per/24, u1=(per+l)/24, v1=h/24; per+=l;
      wp.push(x0,0,-y0, x1,0,-y1, x1,h,-y1, x0,0,-y0, x1,h,-y1, x0,h,-y0);
      wu.push(u0,0, u1,0, u1,v1, u0,0, u1,v1, u0,v1);
    }
    const tri=THREE.ShapeUtils.triangulateShape(xs.map((x,i)=>new THREE.Vector2(x,ys[i])),[]);
    for(const t of tri) for(const i of t) rp.push(xs[i],h,-ys[i]);
  }
  const wg=new THREE.BufferGeometry(); wg.setAttribute('position',new THREE.Float32BufferAttribute(wp,3)); wg.setAttribute('uv',new THREE.Float32BufferAttribute(wu,2)); wg.computeVertexNormals();
  const rg=new THREE.BufferGeometry(); rg.setAttribute('position',new THREE.Float32BufferAttribute(rp,3)); rg.computeVertexNormals();
  const a=new THREE.Mesh(wg,wm), c=new THREE.Mesh(rg,rm); a.frustumCulled=c.frustumCulled=false; scene.add(a,c);
}

// ── prato, alberi e lampioni lungo le strade vere ──
{
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9; for(let i=0;i<NN;i++){ x0=Math.min(x0,NX[i]); x1=Math.max(x1,NX[i]); y0=Math.min(y0,NY[i]); y1=Math.max(y1,NY[i]); }
  const W=x1-x0+1600, H=y1-y0+1600;
  grassTex.repeat.set(W/14,H/14);
  // prato a quadrotti da ~150 m: un solo rettangolo enorme sballa la profondità e copre le strade
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(W,H,Math.ceil(W/150),Math.ceil(H/150)), new THREE.MeshLambertMaterial({map:grassTex}));
  ground.rotation.x=-PI/2; ground.position.set((x0+x1)/2,-0.05,-(y0+y1)/2); scene.add(ground);
  const pines=[], bushes=[], poles=[], heads=[], pools=[]; const o={};
  let seed=11; const rnd=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; };
  for(let k=0;k<EN;k++){
    const c=ECLS[k], L=ELEN[k], hw=EW(k)/2;
    if(c<=3){ for(let s=12,i=0;s<L-6;s+=38,i++){ at(2*k,s,o); const sd=i%2?1:-1, d=hw+1.2;
      const x=o.x+o.hy*d*sd, y=o.y-o.hx*d*sd; poles.push({x,y:3.6,z:-y}); heads.push({x:x-o.hy*1.1*sd,y:7.2,z:-(y+o.hx*1.1*sd)}); pools.push({x:x-o.hy*2.6*sd,y:0.08,z:-(y+o.hx*2.6*sd)}); } }
    if(c>=2){ for(let s=rnd()*30;s<L;s+=26+rnd()*48){ at(2*k,s,o); const sd=rnd()<.5?1:-1, d=hw+3+rnd()*16;
      const t={x:o.x+o.hy*d*sd, z:-(o.y-o.hx*d*sd), s:.8+rnd()*1.1, r:rnd()*6}; (rnd()<.65?pines:bushes).push(t); } }
  }
  const cone=new THREE.ConeGeometry(1.5,5,7); cone.translate(0,3.6,0);
  const trunk=new THREE.CylinderGeometry(.18,.26,1.2,4,1,true); trunk.translate(0,.6,0);
  const bush=new THREE.IcosahedronGeometry(1.7,0); bush.translate(0,1.3,0);
  scene.add(instanced(cone,lam(0x1d3828),pines), instanced(trunk,lam(0x3a2a1e),pines), instanced(bush,lam(0x22402c),bushes));
  scene.add(instanced(new THREE.CylinderGeometry(.11,.15,7.2,5,1,true),lam(0x5d626c),poles));
  scene.add(instanced(boxG(.6,.16,.6),new THREE.MeshBasicMaterial({color:0xffe2b0}),heads));
  const pg=new THREE.PlaneGeometry(11,11); pg.rotateX(-PI/2);
  scene.add(instanced(pg,new THREE.MeshBasicMaterial({map:poolTex,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:.45}),pools));
}
// cielo: luna e stelle seguono la telecamera
const sky=new THREE.Group(); scene.add(sky);
{
  const moon=new THREE.Sprite(new THREE.SpriteMaterial({map:moonTex, fog:false, depthWrite:false}));
  moon.position.set(-250,330,-420); moon.scale.set(70,70,1); sky.add(moon);
  const n=600, pos=new Float32Array(n*3);
  for(let i=0;i<n;i++){ const th=rand(0,2*PI), el=rand(0.15,1.3), r=600; pos[i*3]=r*Math.cos(el)*Math.sin(th); pos[i*3+1]=r*Math.sin(el); pos[i*3+2]=-r*Math.cos(el)*Math.cos(th); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos,3));
  sky.add(new THREE.Points(g,new THREE.PointsMaterial({color:0xd4dbff,size:1.6,sizeAttenuation:false,fog:false,transparent:true,opacity:.75,depthWrite:false})));
}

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
      if(SIGN.sel===i){ x.fillStyle='rgba(255,213,74,.30)'; x.fillRect(x0+5,15,cw-10,h-30); }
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
// l'ambulanza vera di San Marino Soccorso (foto di Mat, 20/12): carrozzeria col profilo vero del Crafter
// (cofano, parabrezza inclinato, tetto alto con spigoli arrotondati) e le foto proiettate sopra; F31 sul tetto
const amb=(function(){
  const g=new THREE.Group();
  const ld=new THREE.TextureLoader();
  const tx=f=>{ const t=ld.load('amb/'+f+'.webp'); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=maxAniso; return t; };
  const S=6/1024, PR=[[0,331],[24,284],[48,257],[96,231],[144,210],[168,191],[216,146],[264,99],[280,66],[296,40],[320,31],[1000,31],[1010,44]];
  const sh=new THREE.Shape(); sh.moveTo(0.03,0.14); PR.forEach(([px,py])=>sh.lineTo(px*S,(470-py)*S)); sh.lineTo(1012*S,0.14); sh.closePath();
  const W=1.96, bev=0.08;
  const eg=new THREE.ExtrudeGeometry(sh,{depth:W-2*bev,bevelEnabled:true,bevelThickness:bev,bevelSize:bev,bevelSegments:3,curveSegments:1,steps:1});
  eg.translate(0,0,-(W-2*bev)/2); eg.rotateY(-PI/2); eg.translate(0,0,-3);
  // ogni faccia prende la foto che la guarda: fianchi, davanti, retro; tetto bianco, sotto scuro
  const P=eg.attributes.position.array, buck={L:[],R:[],F:[],B:[],T:[],D:[]};
  const va=new THREE.Vector3(), vb=new THREE.Vector3(), vc=new THREE.Vector3(), n=new THREE.Vector3();
  for(let i=0;i<P.length;i+=9){
    va.fromArray(P,i); vb.fromArray(P,i+3); vc.fromArray(P,i+6); n.subVectors(vc,vb).cross(vb.clone().sub(va)).normalize(); n.negate();
    const k=n.x<-0.72?'L':n.x>0.72?'R':n.z<-0.3?'F':n.z>0.3?'B':n.y>=0?'T':'D';
    for(let j=0;j<9;j++) buck[k].push(P[i+j]);
  }
  const UV={L:(x,y,z)=>[(z+3)/6,y/2.75], R:(x,y,z)=>[1-(z+3)/6,y/2.64], F:(x,y,z)=>[0.5-x/2.57,y/2.75], B:(x,y,z)=>[0.5+x/2.14,y/2.75], T:()=>[0,0], D:()=>[0,0]};
  const MAT={L:new THREE.MeshLambertMaterial({map:tx('left')}), R:new THREE.MeshLambertMaterial({map:tx('right')}), F:new THREE.MeshLambertMaterial({map:tx('front')}), B:new THREE.MeshLambertMaterial({map:tx('rear')}), T:lam(0xf2f1ec), D:lam(0x1a1b20)};
  for(const k in buck){
    const ps=buck[k]; if(!ps.length) continue; const uv=[];
    for(let i=0;i<ps.length;i+=3) uv.push(...UV[k](ps[i],ps[i+1],ps[i+2]));
    const bg=new THREE.BufferGeometry(); bg.setAttribute('position',new THREE.Float32BufferAttribute(ps,3)); bg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); bg.computeVertexNormals();
    g.add(new THREE.Mesh(bg,MAT[k]));
  }
  // ruote vere sotto, specchietti, F31 sul tetto
  const fw=[]; for(const x of [-0.93,0.93]) for(const z of [-3+1.1,-3+4.73]){ const w=mesh(wheelG(0.37,0.3),TIRE,x,0.37,z,g); if(z<0) fw.push(w); }
  for(const sd of [-1,1]){ mesh(boxG(0.1,0.32,0.22),lam(0x15171c),sd*1.16,1.55,-3+1.15,g); mesh(boxG(0.18,0.05,0.05),lam(0x15171c),sd*1.06,1.5,-3+1.15,g); }
  const f31=ctex(cv(256,160,(x,w,h)=>{ x.clearRect(0,0,w,h); x.fillStyle='#14306e'; x.font='800 150px "Saira Condensed","Arial Narrow",sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText('F31',w/2,h*0.56); }));
  const roofY=(470-31)*S+bev;
  const fp=mesh(new THREE.PlaneGeometry(1.5,0.94),new THREE.MeshLambertMaterial({map:f31,transparent:true,depthWrite:false}),0,roofY+0.012,0.9,g); fp.rotation.x=-PI/2;
  // lampeggianti blu (davanti e dietro sul tetto)
  const mL=new THREE.MeshBasicMaterial({color:0x05102a}), mR=new THREE.MeshBasicMaterial({color:0x05102a});
  const fz=-3+348*S, rz=-3+936*S;
  mesh(boxG(0.62,0.16,0.4),mL,-0.6,roofY+0.08,fz,g); mesh(boxG(0.62,0.16,0.4),mR,0.6,roofY+0.08,fz,g);
  mesh(boxG(0.42,0.14,0.22),mL,-0.78,roofY+0.07,rz,g); mesh(boxG(0.42,0.14,0.22),mR,0.78,roofY+0.07,rz,g);
  const tail=new THREE.MeshBasicMaterial({color:0xb01218,transparent:true,opacity:.0,blending:THREE.AdditiveBlending,depthWrite:false});
  mesh(boxG(0.2,0.55,0.04),tail,-0.92,1.15,3.04,g); mesh(boxG(0.2,0.55,0.04),tail,0.92,1.15,3.04,g);
  const revL=new THREE.MeshBasicMaterial({color:0xf4f2ea,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});
  mesh(boxG(0.16,0.16,0.04),revL,-0.92,0.78,3.05,g); mesh(boxG(0.16,0.16,0.04),revL,0.92,0.78,3.05,g);
  g.rotation.order='YXZ';
  const sh2=mesh(new THREE.PlaneGeometry(3.0,7.0),shadowMat,0,0.04,0,g); sh2.rotation.x=-PI/2;
  const spot=new THREE.SpotLight(0xfff0d0,60,80,0.42,0.6,1.2); spot.position.set(0,1.0,-3.1); spot.target.position.set(0,0,-30); g.add(spot); g.add(spot.target);
  const siren=new THREE.PointLight(0x2f6dff,0,24,1.4); siren.position.set(0,3.6,-1.0); g.add(siren);
  scene.add(g);
  return {g,mL,mR,wheels:[],fw,tail,revL,siren};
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

// ── portale col cartello prima degli incroci e colonna di luce sul punto d'arrivo ──
const gantry=(function(){
  const g=new THREE.Group(); const m=lam(0x8d939e);
  const pl=mesh(boxG(0.4,7.8,0.4),m,-6,3.9,0,g), pr=mesh(boxG(0.4,7.8,0.4),m,6,3.9,0,g);
  const beam=mesh(new THREE.BoxGeometry(1,0.45,0.5),m,0,7.6,0,g);
  const sign=mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:signTex}),0,5.6,0.3,g);
  const gl=new THREE.SpriteMaterial({map:glowTex,color:0x8fb8ff,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false});
  for(const x of [-3,0,3]){ const s=new THREE.Sprite(gl); s.position.set(x,6.6,0.7); s.scale.set(3,3,1); g.add(s); }
  g.visible=false; scene.add(g);
  function place(x,y,hx,hy,w){
    const W=clamp(w+1.6,9,17); pl.position.x=-W/2; pr.position.x=W/2; beam.scale.x=W+0.4;
    const sw=Math.min(W-0.8,13); sign.scale.set(sw,sw*222/1024,1); sign.position.y=7.35-sign.scale.y/2;
    g.position.set(x,0,-y); g.rotation.y=Math.atan2(-hx,hy); g.visible=true;
  }
  return {g,place};
})();
const beacon=(function(){
  const g=new THREE.Group();
  const mat=new THREE.MeshBasicMaterial({color:0xff2f3c,transparent:true,opacity:.32,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false});
  mesh(new THREE.CylinderGeometry(1.6,2.4,140,16,1,true),mat,0,70,0,g);
  const sm=new THREE.SpriteMaterial({map:glowTex,color:0xff2f3c,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,fog:false});
  const glow=new THREE.Sprite(sm); glow.scale.set(16,16,1); glow.position.y=2.5; g.add(glow);
  g.visible=false; scene.add(g);
  return {g,mat,sm};
})();
function setSign(sg){ SIGN=sg; redrawSign(); }

const cars=[];
for(let i=0;i<11;i++) cars.push(makeCar('car'));
for(let i=0;i<4;i++) cars.push(makeCar('van'));
for(let i=0;i<2;i++) cars.push(makeCar('truck'));
for(let i=0;i<1;i++) cars.push(makeCar('tractor'));
// mezzi speciali (richiesta di Mat 20/12): carro attrezzi MENICUCCI fermo di traverso, pattuglie di Gendarmeria e Polizia Civile
function decal(text,bg,fg,band){
  return ctex(cv(512,96,(x,w,h)=>{ x.fillStyle=bg; x.fillRect(0,0,w,h);
    if(band){ x.fillStyle=band; x.fillRect(0,h*0.72,w,h*0.16); }
    x.fillStyle=fg; x.textAlign='center'; x.textBaseline='middle'; fitText(x,text,w-30,64,800); x.fillText(text,w/2,h*0.42); }));
}
function makeTow(){
  const g=new THREE.Group(), Y=lam(0xf2c21a), Wh=lam(0xf0efe8), D=lam(0x1a1b20);
  mesh(boxG(2.3,2.2,2.1),Y,0,1.55,-3.3,g);                       // cabina
  mesh(boxG(2.1,0.8,0.06),GLASS,0,2.0,-4.36,g);
  mesh(boxG(2.4,0.35,6.6),D,0,0.75,0.4,g);                        // telaio
  mesh(boxG(2.5,0.22,6.2),lam(0x9aa0aa),0,1.05,0.7,g);            // pianale
  const car=mesh(boxG(1.9,0.7,4.0),lam(pick(CAR_COLORS)),0,1.55,0.9,g); mesh(boxG(1.7,0.55,1.9),GLASS,0,2.15,1.1,g);  // l'auto caricata
  for(const x of [-1.1,1.1]) for(const z of [-3.2,1.6,2.9]) mesh(wheelG(0.5,0.38),TIRE,x,0.5,z,g);
  const sm=new THREE.MeshLambertMaterial({map:decal('MENICUCCI','#f2c21a','#14161c','#14161c')});
  const sR=mesh(new THREE.PlaneGeometry(2.0,0.5),sm,1.16,1.75,-3.3,g); sR.rotation.y=PI/2;
  const sL=mesh(new THREE.PlaneGeometry(2.0,0.5),sm,-1.16,1.75,-3.3,g); sL.rotation.y=-PI/2;
  const bm=new THREE.MeshLambertMaterial({map:decal('MENICUCCI · SOCCORSO STRADALE','#f0efe8','#c8341f','#f2c21a')});
  const sb=mesh(new THREE.PlaneGeometry(2.4,0.42),bm,0,0.7,3.75,g); mesh(boxG(2.4,0.5,0.12),Wh,0,0.7,3.68,g);
  const sbR=mesh(new THREE.PlaneGeometry(6.0,0.34),bm,1.26,0.75,0.4,g); sbR.rotation.y=PI/2;
  const sbL=mesh(new THREE.PlaneGeometry(6.0,0.34),bm,-1.26,0.75,0.4,g); sbL.rotation.y=-PI/2;
  const blink=[mesh(boxG(0.35,0.22,0.35),BLINK_OFF,-0.7,2.78,-3.3,g),mesh(boxG(0.35,0.22,0.35),BLINK_OFF,0.7,2.78,-3.3,g)];
  const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xffa31a,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false})); glow.scale.set(6,6,1); glow.position.set(0,3,-3.3); g.add(glow);
  // coni arancioni davanti
  for(const [x,z] of [[-1.4,-6.5],[0,-7.5],[1.4,-8.5]]) mesh(new THREE.ConeGeometry(0.25,0.75,10),lam(0xff6a1a),x,0.38,z,g);
  const sh=mesh(new THREE.PlaneGeometry(3.6,9.6),shadowMat,0,0.035,0,g); sh.rotation.x=-PI/2;
  g.visible=false; scene.add(g);
  return {g,type:'tow',special:true,body:[],blink,glow,trailer:null,hw:1.25,hl:4.6,active:false,state:'drive',x:0,y:0,speed:0,cruise:0,vx:0,vy:0,spin:0,spinX:0,blinkT:0};
}
function makePatrol(kind){
  const g=new THREE.Group();
  const gend=kind==='gend', B=lam(gend?0x1b2a55:0xf2f1ec), S=lam(gend?0xc8202c:0x2b62c4);
  mesh(boxG(1.95,0.7,4.5),B,0,0.66,0,g); mesh(boxG(1.75,0.58,2.1),GLASS,0,1.28,0.2,g); mesh(boxG(1.77,0.08,1.9),B,0,1.6,0.2,g);
  mesh(boxG(1.98,0.14,4.52),S,0,0.72,0,g);
  const dm=new THREE.MeshLambertMaterial({map:decal(gend?'GENDARMERIA':'POLIZIA CIVILE',gend?'#1b2a55':'#f2f1ec',gend?'#ffffff':'#1f4fa8',gend?'#c8202c':'#2b62c4'),transparent:true});
  const dR=mesh(new THREE.PlaneGeometry(3.2,0.58),dm,0.99,0.62,0,g); dR.rotation.y=PI/2;
  const dL=mesh(new THREE.PlaneGeometry(3.2,0.58),dm,-0.99,0.62,0,g); dL.rotation.y=-PI/2;
  mesh(boxG(0.4,0.15,0.04),TAIL,-0.68,0.8,2.26,g); mesh(boxG(0.4,0.15,0.04),TAIL,0.68,0.8,2.26,g);
  mesh(boxG(0.42,0.2,0.05),new THREE.MeshBasicMaterial({color:0xfff2cc}),-0.66,0.72,-2.27,g); mesh(boxG(0.42,0.2,0.05),new THREE.MeshBasicMaterial({color:0xfff2cc}),0.66,0.72,-2.27,g);
  const bA=new THREE.MeshBasicMaterial({color:0x05102a}), bB=new THREE.MeshBasicMaterial({color:0x05102a});
  mesh(boxG(0.6,0.16,0.3),bA,-0.36,1.72,0.2,g); mesh(boxG(0.6,0.16,0.3),bB,0.36,1.72,0.2,g);
  for(const x of [-0.92,0.92]) for(const z of [-1.4,1.4]) mesh(wheelG(0.36,0.28),TIRE,x,0.36,z,g);
  const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0x3d7bff,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false})); glow.scale.set(5,5,1); glow.position.set(0,1.9,0.2); g.add(glow);
  const sh=mesh(new THREE.PlaneGeometry(3.2,6.4),shadowMat,0,0.035,0,g); sh.rotation.x=-PI/2;
  g.visible=false; scene.add(g);
  return {g,type:kind,special:true,body:[],blink:[mesh(boxG(.01,.01,.01),BLINK_OFF,0,0,0,g),mesh(boxG(.01,.01,.01),BLINK_OFF,0,0,0,g)],bA,bB,glow,trailer:null,hw:1.0,hl:2.25,active:false,state:'drive',x:0,y:0,speed:0,cruise:0,vx:0,vy:0,spin:0,spinX:0,blinkT:0};
}
const tow=makeTow(); cars.push(tow);
const patrols=[makePatrol('gend'),makePatrol('pc')]; patrols.forEach(p=>cars.push(p));

const sparkMat=new THREE.MeshBasicMaterial({color:0xffb347,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});
const sparks=[]; for(let i=0;i<80;i++){ const m=mesh(boxG(0.09,0.09,0.32),sparkMat,0,-10,0,scene); m.visible=false; sparks.push({m,life:0,max:1,vx:0,vy:0,vz:0}); }
function emit(x,y,z,n,spread){
  spread=spread||1; let k=0;
  for(const s of sparks){ if(k>=n) break; if(s.life>0) continue;
    s.m.position.set(x,y,z); s.vx=rand(-6,6)*spread; s.vy=rand(2,8); s.vz=rand(-4,4)*spread; s.max=s.life=rand(.3,.75); s.m.visible=true; k++; }
}

const AVG=14;   // m/s medi per il tempo concesso a ogni chiamata
const P={de:0,s:0,prev:-1,off:2,speed:0,turbo:.5,turboOn:false,damage:0,inv:0,top:0,x:0,y:0,hx:0,hy:1};
const G={state:'menu',t:0,dist:0,score:0,time:0,combo:1,comboT:0,nears:0,hospitals:0,pickups:0,right:0,wrong:0,phase:'wait',addr:null,tgt:null,jn:null,remMax:0,sirenT:0,sirenCD:0,slow:1,overT:0,spawnCD:1,shake:0,reason:'',lastBeep:99,fov:65,saved:false,camYaw:0,mapT:0};
const input={left:false,right:false,brake:false,gas:false};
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
    // sirena bitonale (due note alternate, timbro "a tromba": quadra + triangolo filtrati)
    AU.sf=ctx.createBiquadFilter(); AU.sf.type='lowpass'; AU.sf.frequency.value=2600; AU.sf.Q.value=.7; AU.sf.connect(AU.sg);
    AU.so=ctx.createOscillator(); AU.so.type='square'; AU.so.frequency.value=440; const gq=ctx.createGain(); gq.gain.value=.45; AU.so.connect(gq); gq.connect(AU.sf); AU.so.start();
    AU.so2=ctx.createOscillator(); AU.so2.type='triangle'; AU.so2.frequency.value=440; AU.so2.connect(AU.sf); AU.so2.start();
    AU.sHi=-1;
    const len=ctx.sampleRate; const buf=ctx.createBuffer(1,len,ctx.sampleRate); const d=buf.getChannelData(0);
    for(let i=0;i<len;i++) d[i]=Math.random()*2-1; AU.noise=buf;
    const loop=(type,f,q)=>{ const src=ctx.createBufferSource(); src.buffer=buf; src.loop=true; const fl=ctx.createBiquadFilter(); fl.type=type; fl.frequency.value=f; fl.Q.value=q; const g=ctx.createGain(); g.gain.value=0; src.connect(fl); fl.connect(g); g.connect(AU.master); src.start(); return g; };
    AU.squeal=loop('bandpass',2300,9); AU.grass=loop('lowpass',260,1);
    // audio vero di Mat per gli incidenti contro un altro veicolo
    fetch('amb/incidente.mp3?v=1').then(r=>r.arrayBuffer()).then(a=>new Promise((ok,ko)=>ctx.decodeAudioData(a,ok,ko))).then(b=>{AU.crashBuf=b;}).catch(()=>{});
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
function crashVoice(){
  if(!AU.ctx||!AU.crashBuf) return; const t=AU.ctx.currentTime;
  if(AU.crashSrc){ try{AU.crashSrc.stop();}catch(e){} }
  const src=AU.ctx.createBufferSource(); src.buffer=AU.crashBuf; const g=AU.ctx.createGain(); g.gain.value=1.4;
  src.connect(g); g.connect(AU.master); src.start(t+0.05); AU.crashSrc=src;
}
function radioBeep(){ blip(1400,1400,.06,'square',.08); blip(1050,1050,.06,'square',.08,.08); noiseHit(.18,2400,.12,'bandpass'); }
function audioUpdate(){
  if(!AU.ctx) return; const t=AU.ctx.currentTime; const f=45+Math.abs(P.speed)*1.5+(input.gas&&G.state==='play'?10:0);
  AU.e1.frequency.setTargetAtTime(f,t,.08); AU.e2.frequency.setTargetAtTime(f/2+0.7,t,.08);
  AU.ef.frequency.setTargetAtTime(380+Math.abs(P.speed)*15+(input.gas&&G.state==='play'?250:0),t,.1);
  AU.eg.gain.setTargetAtTime(G.state==='play'?0.11:G.state==='menu'?0.045:0.02,t,.2);
  const pl=G.state==='play';
  if(AU.squeal){ AU.squeal.gain.setTargetAtTime(pl&&P.road<=0.4?clamp((Math.abs(P.alat||0)-5.2)*0.09,0,0.22):0,t,.05);
    AU.grass.gain.setTargetAtTime(pl&&P.road>0.4?clamp(Math.abs(P.speed)*0.02,0,0.35):0,t,.08); }
  const on=G.sirenT>0&&G.state==='play';
  AU.sg.gain.setTargetAtTime(on?0.07:0,t,.04);
  if(on){ // bitonale delle ambulanze italiane (DM 1980): Sol 392 Hz e Mi 660 Hz alternati
    const hi=Math.floor(G.t/0.75)%2;
    if(hi!==AU.sHi){ AU.sHi=hi; const f=hi?660:392;
      [AU.so,AU.so2].forEach(o=>{ o.frequency.cancelScheduledValues(t); o.frequency.setTargetAtTime(f,t,.012); }); }
  }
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
  $('crRadioImg').src=op.img||''; $('crRadioImg').style.display=op.img?'':'none';
  $('crRadioWho').textContent='CENTRALE 118 · '+String(nickOf(op.n)).toUpperCase();
  const m=String(text).match(/^(.*?)\s*(\(\+\d+ s\))?$/);
  $('crRadioTxt').innerHTML=esc(m[1])+(m[2]?' <b>'+m[2].slice(1,-1)+'</b>':'');
  $('crRadio').classList.add('on'); radioBeep();
  clearTimeout(radioTm); radioTm=setTimeout(()=>$('crRadio').classList.remove('on'),Math.min(4200,1800+text.length*35));
}

// ══ navigazione sulle strade vere ══
const T1={}, T2={}, T3={}, T4={};
const PS_PRE=['Codice rosso','Chiamata'];
function junction(de){   // l'incrocio alla fine del tratto: uscite ordinate da sinistra a destra
  const v=deTo(de), r=de^1; at(de,deLen(de),T1); const hx=T1.hx, hy=T1.hy;
  const opts=[];
  for(const od of OUT[v]){ if(od===r) continue; at(od,Math.min(14,deLen(od)),T2);
    const dx=T2.x-NX[v], dy=T2.y-NY[v]; opts.push({de:od,k:od>>1,ang:Math.atan2(hx*dy-hy*dx,hx*dx+hy*dy)}); }
  opts.sort((a,b)=>b.ang-a.ang);
  let def=-1, ds=1e9;
  opts.forEach((p,i)=>{ if(p.u) return; const sc=Math.abs(p.ang)+(ENM[p.k]>=0&&ENM[p.k]===ENM[de>>1]?-.35:0)+ECLS[p.k]*.04; if(sc<ds){ ds=sc; def=i; } });
  if(def<0) def=0;
  const J={v,de,opts,def,sel:def,prompted:false,user:false,bestC:0};
  if(!opts.length){ J.dead=true; return J; }
  evalJ(J); return J;
}
function optCost(T,p){ return T.edges.has(p.k)?0:deLen(p.de)+T.D[deTo(p.de)]; }
function evalJ(J){
  const T=G.tgt; J.prompted=false;
  if(!T||G.phase==='wait'){ J.sel=J.def; return; }
  J.opts.forEach(p=>p.c=optCost(T,p));
  J.bestC=Math.min(...J.opts.map(p=>p.c));
  const nonU=J.opts;
  const need=J.opts[J.def].c>J.bestC+5;
  const sig=nonU.filter(p=>ECLS[p.k]<=3).length>=2;
  const near=T.D[J.v]<450;
  J.prompted=J.user||need||(nonU.length>=2&&(sig||near));
  if(J.prompted) labelJ(J);
}
function labelJ(J){   // come i cartelli veri: per ogni uscita i castelli che si raggiungono prima da lì
  J.opts.forEach(p=>{ p.cs=[]; p.hosp=false; });
  CAST.forEach(c=>{ let bi=0, bc=1e9; J.opts.forEach((p,i)=>{ const cc=deLen(p.de)+c.D[deTo(p.de)]; if(cc<bc){ bc=cc; bi=i; } }); J.opts[bi].cs.push([bc,c.n]); });
  { let bi=0, bc=1e9; J.opts.forEach((p,i)=>{ const cc=optCost(HOSP,p); if(cc<bc){ bc=cc; bi=i; } }); J.opts[bi].hosp=true; }
  J.opts.forEach(p=>{
    p.cs.sort((a,b)=>a[0]-b[0]); const nm=roadName(p.k), cs=p.cs.slice(0,2).map(c=>c[1]).join(' · ');
    const rb=!!(EFL[p.k]&2);
    p.n=p.u?'INVERSIONE':(cs||(nm?nm.toUpperCase():rb?'ROTONDA':'STRADA'));
    p.sub=p.u?'TORNA INDIETRO':(cs?(nm?nm.toUpperCase():rb?'ROTONDA':''):'');
    p.chip=p.u?'Inversione':(nm||(rb?'Rotonda':'Strada'));
    p.cst=p.u?'':cs;
  });
  drawJSign(J);
}
function drawJSign(J){
  const o=J.opts.slice(0,4);
  setSign({kind:'junc',sel:-1,opts:o.map(p=>({n:p.n,sub:p.sub,hosp:p.hosp,ang:p.u?2.6:clamp(p.ang,-1.5,1.5)}))});
}
// sei passato da un incrocio: guardiamo dove sei andato davvero
function judgePass(J,de){
  if(!J||J.dead||!G.tgt||G.phase==='wait'||J.opts.length<2) return;
  const T=G.tgt, cost=o=>optCost(T,o);
  const best=Math.min(...J.opts.map(cost)), mine=cost({de,k:de>>1});
  const nm=roadName(de>>1)||(EFL[de>>1]&2?'la rotonda':'quella strada');
  if(mine<=best+Math.max(60,best*0.05)){ if(J.prompted){ G.score+=60; G.right++; toast('GIUSTO','small'); blip(880,1175,.12,'triangle',.12); } }
  else { G.time=Math.max(0.5,G.time-5); G.wrong++; toast('STRADA SBAGLIATA  −5 s','red'); blip(300,180,.3,'square',.15);
    setTimeout(()=>{ if(G.state==='play') radio(pick(['Non è '+nm+'! Torna indietro.','Ma dove vai?! Non '+nm+'.','No, '+nm+' no! Gira appena puoi.'])); },300); }
}
function setTarget(T){
  G.tgt=T; G.remMax=0;
  if(G.jn&&!G.jn.dead) evalJ(G.jn);
  if(T){ beacon.g.position.set(T.x,0,-T.y); beacon.g.visible=true; const col=T.kind==='hosp'?0x3d8bff:0xff2f3c; beacon.mat.color.setHex(col); beacon.sm.color.setHex(col); }
  else beacon.g.visible=false;
}
function pickStreet(){
  const from=deTo(P.de); let last=null;
  for(let i=0;i<45;i++){
    const st=pick(STREETS); if(G.addr&&st.v===G.addr.v) continue;
    const seeds=[]; st.edges.forEach(k=>{ seeds.push([EA[k],0],[EB[k],0]); });
    const D=dijkstra(seeds), d=D[from]; last={st,D,d};
    if(d>700&&d<(i<30?2800:6000)) return last;
  }
  return last;
}
function newCall(){
  const r=pickStreet(), st=r.st;
  let lk=st.edges[0]; st.edges.forEach(k=>{ if(ELEN[k]>ELEN[lk]) lk=k; });
  at(2*lk,ELEN[lk]/2,T3);
  G.addr={v:st.v,l:st.l||st.c,c:st.c};
  G.phase='pick'; setTarget({edges:new Set(st.edges),D:r.D,x:T3.x,y:T3.y,kind:'pick'});
  const b=Math.ceil(r.d/AVG)+8; G.time+=b;
  radio(pick(CALLS)+' (+'+b+' s)');
}
function arrive(){
  if(G.phase==='pick'){
    G.pickups++; G.score+=250; toast('PAZIENTE A BORDO','red'); toast('+250','amber'); blip(523,659,.15,'triangle',.18);
    G.phase='hosp'; setTarget({edges:HOSP.edges,D:HOSP.D,x:HOSP.x,y:HOSP.y,kind:'hosp'});
    const b=Math.ceil((deLen(P.de)-P.s+HOSP.D[deTo(P.de)])/AVG)+8; G.time+=b;
    setTimeout(()=>{ if(G.state==='play') radio(pick(['Caricato: al Pronto Soccorso!','Ora all\'Ospedale di Stato.','Carico fatto: torna a Cailungo!'])+' (+'+b+' s)'); },700);
  } else if(G.phase==='hosp'){
    G.hospitals++; G.score+=500; toast('PAZIENTE CONSEGNATO','blue'); toast('+500','amber');
    blip(523,523,.15,'triangle',.18); blip(784,784,.3,'triangle',.18,.15);
    G.phase='wait'; setTarget(null);
    setTimeout(()=>{ if(G.state==='play') newCall(); },1100);
  }
}

// ── traffico sulle strade vere ──
function carPose(c){ at(c.de,c.s,T4); c.x=T4.x+T4.hy*c.off; c.y=T4.y-T4.hx*c.off; const a=c.skew||0, ca=Math.cos(a), sa=Math.sin(a); c.hx=T4.hx*ca-T4.hy*sa; c.hy=T4.hx*sa+T4.hy*ca; }
function baseOff(c){ const k=c.de>>1, cl=ECLS[k]; if(ONEW(k)||(EFL[k]&2)) return c.fast?-0.9:0.9; return cl===0?(c.fast?1.9:5.2):WID[cl]/4; }
function spawnCar(){
  const r=Math.random(), want=r<0.04?'tractor':r<0.72?'car':r<0.9?'van':'truck';
  const c=cars.find(k=>!k.active&&k.type===want)||cars.find(k=>!k.active&&!k.special&&k.type!=='tractor'); if(!c) return;
  let de=-1, s=0;
  if(Math.random()<0.6&&G.jn&&!G.jn.dead){
    const a=rand(80,230), nx=G.jn.opts[G.jn.sel].de;
    if(P.s+a<deLen(P.de)-3){ de=P.de; s=P.s+a; } else { de=nx; s=a-(deLen(P.de)-P.s); if(s>deLen(de)-3) return; }
    if(Math.random()<0.5&&twoWay(de>>1)){ s=deLen(de)-s; de^=1; }
  } else {
    for(let i=0;i<25;i++){ const k=Math.floor(Math.random()*EN); if(ECLS[k]>4) continue;
      const mx=(EBB[4*k]+EBB[4*k+2])/2, my=(EBB[4*k+1]+EBB[4*k+3])/2, d=Math.hypot(mx-P.x,my-P.y);
      if(d>130&&d<340){ de=2*k+((Math.random()<.5&&twoWay(k))?1:0); s=rand(0,deLen(de)); break; } }
    if(de<0) return;
  }
  for(const o of cars) if(o.active&&o.de===de&&Math.abs(o.s-s)<14) return;
  const cl=ECLS[de>>1];
  c.active=true; c.state='drive'; c.de=de; c.s=s; c.fast=Math.random()<.4; c.off=baseOff(c); c.yieldT=0; c.blinkT=0; c.lonPrev=null;
  c.cruise=c.type==='tractor'?rand(6,8):SPD[cl]*(c.type==='truck'?rand(.4,.55):rand(.45,.72)); c.speed=c.cruise;
  const col=c.type==='tractor'?pick([0x2f8a3c,0xc8341f,0x2a5bb0]):pick(CAR_COLORS); c.body.forEach(m=>m.material=lam(col));
  if(c.trailer) c.trailer.material=lam(pick([0xe9e7e1,0xd0cec8,0x2c5aa8,0x7d1f22,0x2f6b4a]));
  carPose(c); c.yaw=Math.atan2(-c.hx,c.hy); c.g.rotation.set(0,c.yaw,0); c.g.visible=true;
}
function retire(c){ c.parked=false; c.patrol=false; c.active=false; c.g.visible=false; c.blink.forEach(b=>b.material=BLINK_OFF); }
// carro attrezzi fermo di traverso sulla tua strada: lascia un varco a sinistra o a destra
function spawnTow(){
  if(tow.active) return false;
  const k=P.de>>1; if(ECLS[k]>3||!twoWay(k)) return false;
  const L=deLen(P.de); if(L-P.s<150) return false;
  const hw=EW(k)/2, side=Math.random()<.5?1:-1;
  tow.active=true; tow.state='drive'; tow.parked=true; tow.de=P.de; tow.s=P.s+rand(120,Math.min(200,L-25)); tow.speed=tow.cruise=0;
  tow.off=side*(hw*0.38); tow.skew=side*(ECLS[k]<=1?0.55:0.35); tow.lonPrev=null; tow.yieldT=0;
  carPose(tow); tow.yaw=Math.atan2(-tow.hx,tow.hy); tow.g.rotation.set(0,tow.yaw,0); tow.g.position.set(tow.x,0,-tow.y); tow.g.visible=true;
  const nm=roadName(k)||'questa strada';
  radio('Menicucci di traverso in '+nm+': passa '+(side>0?'a sinistra':'a destra')+'.');
  return true;
}
// pattuglie che arrivano di corsa nel senso opposto
function spawnPatrol(){
  const c=patrols.find(p=>!p.active); if(!c) return false;
  const k=P.de>>1; if(!twoWay(k)||ECLS[k]>4) return false;
  const L=deLen(P.de); if(L-P.s<120) return false;
  c.active=true; c.state='drive'; c.parked=false; c.skew=0; c.de=P.de^1; c.s=L-Math.min(L-5,P.s+rand(110,260)); c.fast=false; c.off=baseOff(c); c.yieldT=0; c.lonPrev=null;
  c.cruise=c.speed=Math.max(24,SPD[ECLS[k]]*1.25); c.patrol=true;
  carPose(c); c.yaw=Math.atan2(-c.hx,c.hy); c.g.rotation.set(0,c.yaw,0); c.g.position.set(c.x,0,-c.y); c.g.visible=true;
  toast(c.type==='gend'?'🚓 GENDARMERIA!':'🚓 POLIZIA CIVILE!','small');
  return true;
}
function hit(c){
  if(c.parked){   // contro il carro attrezzi: si sbatte e si riparte, lui resta lì
    P.damage++; P.inv=1.6; G.shake=1.3; G.combo=1; G.comboT=0; P.speed*=0.25;
    emit((c.x+P.x)/2,1.0,-(c.y+P.y)/2,30,1.4); noiseHit(.6,700,.6); blip(140,50,.35,'square',.22); flashHit(); crashVoice();
    if(P.damage>=3){ endGame('wreck'); setTimeout(()=>radio('Falco 31, ironia della sorte: vi viene a prendere proprio Menicucci…'),300); }
    else { toast('CONTRO IL CARRO ATTREZZI!','red'); radio(pick(['Menicucci ti saluta! Occhio al mezzo!','Ma non l\'hai visto il carro attrezzi?!'])); }
    return;
  }
  P.damage++; P.inv=1.6; G.shake=1.1; G.combo=1; G.comboT=0;
  c.state='crashed'; c.vy=rand(5,8); const sp=P.speed*0.8+4; c.vx=P.hx*sp+rand(-3,3); c.vz=-P.hy*sp+rand(-3,3); c.spin=rand(-5,5); c.spinX=rand(-2,2);
  c.wx=c.x; c.wz=-c.y; c.wy=0; c.crT=G.t;
  c.blink.forEach(b=>b.material=BLINK_OFF);
  P.speed*=0.45;
  emit((c.x+P.x)/2,0.9,-(c.y+P.y)/2,28,1.3);
  noiseHit(.5,900,.55); blip(160,60,.3,'square',.2);
  flashHit(); crashVoice();
  if(P.damage>=3){ endGame('wreck'); setTimeout(()=>radio('Falco 31, mandiamo il carro attrezzi…'),300); }
  else { toast(P.damage===2?'MEZZO DANNEGGIATO':'URTO!','red'); if(P.damage===2) radio('Ma come guidi?! Attento al mezzo!'); }
}

// mappa piccola come un navigatore, girata nel verso di marcia: vie vere, tu, il punto d'arrivo (la strada la devi sapere tu!)
const MCOL=['#c9d2ea','#b9c2da','#a3abc4','#8d95ad','#6f768c','#5a6074'], MW=[7,5.5,5,4.5,3.5,2.5];
function drawMap(){
  const c=$('crMap'), x=c.getContext('2d'); x.setTransform(1,0,0,1,0,0); x.clearRect(0,0,256,256);
  const sc=0.5, rad=330, cx=128, cy=158;
  x.save(); x.beginPath(); x.arc(128,128,126,0,7); x.clip();
  x.translate(cx,cy); x.rotate(-PI/2-Math.atan2(-P.hy,P.hx));
  x.lineCap=x.lineJoin='round';
  for(let cl=5;cl>=0;cl--){
    x.strokeStyle=MCOL[cl]; x.lineWidth=MW[cl]; x.beginPath();
    for(let k=0;k<EN;k++){
      if(ECLS[k]!==cl||EBB[4*k+2]<P.x-rad||EBB[4*k]>P.x+rad||EBB[4*k+3]<P.y-rad||EBB[4*k+1]>P.y+rad) continue;
      const p=EPT[k]; x.moveTo((p[0]-P.x)*sc,-(p[1]-P.y)*sc); for(let i=2;i<p.length;i+=2) x.lineTo((p[i]-P.x)*sc,-(p[i+1]-P.y)*sc);
    }
    x.stroke();
  }
  const T=G.tgt;
  if(T){
    const col=T.kind==='hosp'?'#3d8bff':'#ff2f3c';
    // la via della chiamata tutta colorata: il punto d'arrivo è su quella strada, non su quelle vicine
    x.strokeStyle=col; x.lineWidth=7; x.shadowColor=col; x.shadowBlur=8; x.beginPath();
    for(const k of T.edges){ const p=EPT[k]; x.moveTo((p[0]-P.x)*sc,-(p[1]-P.y)*sc); for(let i=2;i<p.length;i+=2) x.lineTo((p[i]-P.x)*sc,-(p[i+1]-P.y)*sc); }
    x.stroke(); x.shadowBlur=0;
    let dx=(T.x-P.x)*sc, dy=-(T.y-P.y)*sc; const dl=Math.hypot(dx,dy), far=dl>112;
    x.fillStyle=col;
    if(far){ // fuori dalla mappa: freccia sul bordo che indica la direzione
      const a=Math.atan2(dy,dx); x.save(); x.translate(Math.cos(a)*112,Math.sin(a)*112); x.rotate(a);
      x.beginPath(); x.moveTo(11,0); x.lineTo(-7,-9); x.lineTo(-3,0); x.lineTo(-7,9); x.closePath(); x.fill(); x.restore(); }
    else { // punto esatto: cerchio centrato sul punto, senza spilli spostati
      x.beginPath(); x.arc(dx,dy,9,0,7); x.fill(); x.strokeStyle='#fff'; x.lineWidth=2.5; x.stroke();
      x.fillStyle='#fff'; x.beginPath(); x.arc(dx,dy,3,0,7); x.fill(); }
  }
  x.restore();
  x.fillStyle='#ffffff'; x.strokeStyle='#ff2f3c'; x.lineWidth=3; x.beginPath(); x.moveTo(cx,cy-13); x.lineTo(cx+9,cy+9); x.lineTo(cx,cy+4); x.lineTo(cx-9,cy+9); x.closePath(); x.fill(); x.stroke();
}
const hud={time:'',score:'',kmh:'',route:'',combo:'',hp:-1,low:null,junc:'',gear:null,wh:null};
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function remToTarget(){ const T=G.tgt; if(!T) return 0; if(T.edges.has(P.de>>1)) return Math.max(0,Math.hypot(T.x-P.x,T.y-P.y)); return deLen(P.de)-P.s+T.D[deTo(P.de)]; }
function arrowOf(p){ return p.u?'↩':p.ang>1.1?'←':p.ang>.35?'↖':p.ang<-1.1?'→':p.ang<-.35?'↗':'↑'; }
function updateHud(){
  const tt=Math.max(0,G.time).toFixed(1); if(tt!==hud.time){ hud.time=tt; $('crTime').textContent=tt; }
  const low=G.time<10; if(low!==hud.low){ hud.low=low; $('crClock').classList.toggle('low',low); }
  const sc=String(Math.floor(G.score)); if(sc!==hud.score){ hud.score=sc; $('crScore').textContent=sc; }
  const k=String(Math.round(Math.abs(P.speed)*3.6)); if(k!==hud.kmh){ hud.kmh=k; $('crKmh').textContent=k; }
  const gr=P.speed<-0.1||P.rev>0.35?'R':''; if(gr!==hud.gear){ hud.gear=gr; const e=$('crGear'); e.textContent=gr?'RETRO':'KM/H'; e.classList.toggle('r',!!gr); }
  const wh=Math.round(P.wheel*40); if(wh!==hud.wh){ hud.wh=wh; $('crWheel').style.transform='rotate('+(-wh*3)+'deg)'; }
  const cb=G.combo>1?'COMBO x'+G.combo:''; if(cb!==hud.combo){ hud.combo=cb; $('crCombo').textContent=cb; }
  const rem=remToTarget(); G.remMax=Math.max(G.remMax||0,rem);
  const rkm=(rem/1000).toFixed(1).replace('.',','), nm=roadName(P.de>>1);
  const lost=P.road>3; const rt=G.phase+(G.addr&&G.addr.v)+rkm+nm+lost;
  if(rt!==hud.route){ hud.route=rt;
    $('crRouteTxt').innerHTML=(G.phase==='pick'?'<b>'+rkm+' km</b> · 📍 <b>'+esc(G.addr.v)+'</b> · '+esc(G.addr.l)+(G.addr.l!==G.addr.c?' ('+esc(G.addr.c)+')':''):G.phase==='hosp'?'<b>'+rkm+' km</b> · 🏥 <b>Ospedale di Stato</b>':'Rientro… nuova chiamata in arrivo')+'<br><small>'+(lost?'fuori strada · torna sull\'asfalto':'sei in '+esc(nm||'strada senza nome'))+'</small>';
    $('crRouteBar').classList.toggle('pick',G.phase==='pick'); }
  const J=G.jn, toN=deLen(P.de)-P.s;
  const jOn=!!(J&&!J.dead&&J.prompted&&P.road<3&&toN<Math.max(110,P.speed*5)&&G.phase!=='wait');
  const jk=jOn?J.v+'_'+J.sel+'_'+Math.ceil(toN/10):'';
  if(jk!==hud.junc){ hud.junc=jk; $('crJunc').classList.toggle('on',jOn);
    if(jOn){ $('crJuncT').textContent=(J.opts.some(p=>EFL[p.k]&2)?'ROTONDA':'INCROCIO')+' TRA '+Math.max(10,Math.ceil(toN/10)*10)+' m';
      $('crChips').innerHTML=J.opts.slice(0,4).map(p=>'<b>'+arrowOf(p)+' '+esc(p.cst||p.chip)+'</b>').join(''); } }
  if(jOn&&G.gantryFor!==J){ G.gantryFor=J; const L=deLen(P.de); at(P.de,Math.max(Math.min(P.s+20,L),L-26),T3); gantry.place(T3.x,T3.y,T3.hx,T3.hy,EW(P.de>>1)); }
  if((G.mapT=(G.mapT+1)%2)===0) drawMap();
  $('crRouteFill').style.width=(G.remMax?clamp(1-rem/G.remMax,0,1)*100:0).toFixed(1)+'%';
  if(P.damage!==hud.hp){ hud.hp=P.damage; [...$('crHp').children].forEach((el,i)=>el.classList.toggle('lost',i>=3-P.damage)); }

}

function placeStart(){
  // si parte dal Pronto Soccorso dell'Ospedale di Stato, sulla corsia di destra
  P.de=2*HOSP.k; if(!OUT[EA[HOSP.k]].includes(P.de)) P.de=2*HOSP.k+1;
  P.s=P.de&1?ELEN[HOSP.k]-HOSP.s:HOSP.s; P.prev=-1; P.off=ONEW(HOSP.k)?0:EW(HOSP.k)/4;
  at(P.de,P.s,T3); P.hx=T3.hx; P.hy=T3.hy; P.h=Math.atan2(P.hy,P.hx); P.x=T3.x+P.hy*P.off; P.y=T3.y-P.hx*P.off;
  P.wheel=0; P.steer=0; P.rev=0; P.pend=null; P.road=0; P.lat=P.off; P.contro=false; P.offT=-9; P.alat=0; P.acc=0;
  G.jn=junction(P.de); G.camYaw=Math.atan2(-P.hx,P.hy); trackRoad();
}
function reset(){
  cars.forEach(retire); gantry.g.visible=false; G.gantryFor=null;
  Object.assign(P,{speed:0,turbo:.5,turboOn:false,damage:0,inv:0,top:0});
  Object.assign(G,{t:0,dist:0,score:0,time:0,combo:1,comboT:0,nears:0,hospitals:0,pickups:0,right:0,wrong:0,phase:'wait',addr:null,tgt:null,remMax:0,sirenT:0,sirenCD:0,slow:1,overT:0,spawnCD:1.2,towT:rand(18,30),polT:rand(10,20),shake:0,reason:'',lastBeep:99,saved:false});
  setTarget(null); placeStart();
  for(const k in input) input[k]=false;
  document.querySelectorAll('#cr .cr-pad.on').forEach(b=>b.classList.remove('on'));
}
// posizione dell'ambulanza: segue la strada e taglia un po' le curve negli incroci
const PJ={};
function projEdge(k,x,y){   // distanza dal centro del tratto k e posizione lungo il tratto (dal suo inizio A)
  const p=EPT[k], cu=ECU[k]; let bd=1e9, bs=0;
  for(let i=0;i+1<cu.length;i++){
    const ax=p[2*i],ay=p[2*i+1],dx=p[2*i+2]-ax,dy=p[2*i+3]-ay,l2=dx*dx+dy*dy||1e-9;
    const t=clamp(((x-ax)*dx+(y-ay)*dy)/l2,0,1), d=Math.hypot(ax+dx*t-x,ay+dy*t-y);
    if(d<bd){ bd=d; bs=cu[i]+t*Math.sqrt(l2); }
  }
  PJ.d=bd; PJ.s=bs; return PJ;
}
// su quale tratto sei: il più vicino tra il tuo e quelli che partono dai suoi due incroci
function trackRoad(){
  const k0=P.de>>1, cand=new Set([k0]);
  for(const v of [EA[k0],EB[k0]]){ for(const d of OUT[v]) cand.add(d>>1); for(const d of INC[v]) cand.add(d>>1); }
  let bk=k0, bd=1e9, bs=0, braw=1e9;
  for(const k of cand){ projEdge(k,P.x,P.y); const d=PJ.d-(k===k0?0.9:0); if(d<bd){ bd=d; bk=k; bs=PJ.s; braw=PJ.d; } }
  if(braw>EW(bk)/2+25&&G.t-(P.lostT||-9)>0.4){ P.lostT=G.t; const ne=nearestEdge(P.x,P.y,5); if(ne.d<braw){ bk=ne.k; bs=ne.s; braw=ne.d; } }
  at(2*bk,bs,T4); const dot=T4.hx*P.hx+T4.hy*P.hy;
  let de=2*bk+(dot<0?1:0);
  if(bk===k0&&Math.abs(dot)<0.35) de=P.de;
  P.road=Math.max(0,braw-EW(bk)/2);
  let lat=(P.x-T4.x)*T4.hy-(P.y-T4.y)*T4.hx; if(de&1) lat=-lat; P.lat=P.off=lat;
  if(de!==P.de){
    const old=P.de, pd=P.pend;
    // la svolta si giudica solo quando sei davvero entrato nella strada nuova (in mezzo all'incrocio il tratto più vicino cambia spesso)
    if(pd&&pd.de===old&&deFrom(de)===deTo(old)){ judgePass(pd.J,old); P.pend=null; }
    if(P.pend&&deFrom(de)===P.pend.J.v) P.pend.de=de;
    else if(P.pend&&deTo(de)===P.pend.J.v) P.pend=null;
    else if((de>>1)!==(old>>1)&&deFrom(de)===deTo(old)) P.pend={J:G.jn,de};
    P.prev=old; P.de=de; G.jn=junction(de); gantry.g.visible=false; G.gantryFor=null; hud.junc='';
  }
  P.s=clamp(de&1?ELEN[bk]-bs:bs,0,deLen(P.de));
  if(P.pend&&P.pend.de===P.de&&P.s>=Math.min(12,deLen(P.de)*0.6)){ judgePass(P.pend.J,P.de); P.pend=null; }
  P.contro=!twoWay(P.de>>1)&&(P.de&1)===1;
}
function pathPoint(d,o){
  let de=P.de, s=P.s+d;
  if(s<0){ if(P.prev>=0){ de=P.prev; s+=deLen(de); if(s<0) s=0; } else s=0; }
  else if(s>deLen(de)){ const J=G.jn; if(J&&J.opts.length){ s-=deLen(de); de=J.opts[J.sel].de; if(s>deLen(de)) s=deLen(de); } else s=deLen(de); }
  return at(de,s,o);
}
function pose(){
  const a=pathPoint(-3.5,T1), b=pathPoint(3.5,T2);
  let hx=b.x-a.x, hy=b.y-a.y; const l=Math.hypot(hx,hy);
  if(l<0.3){ at(P.de,P.s,T3); hx=T3.hx; hy=T3.hy; } else { hx/=l; hy/=l; }
  const cx=(a.x+b.x)/2, cy=(a.y+b.y)/2;
  P.hx=hx; P.hy=hy; P.x=cx+hy*P.off; P.y=cy-hx*P.off;
}
const angWrap=a=>{ while(a>PI) a-=2*PI; while(a<-PI) a+=2*PI; return a; };

// ── guida da simulatore: gas, freno/retromarcia, volante ──
const WB=3.66, STEER_MAX=0.6, A_LAT=7.5, V_MAX=38, V_REV=6;
function steerLimit(v){ v=Math.abs(v); if(v<2) return STEER_MAX; return Math.min(STEER_MAX,Math.atan(WB*A_LAT/(v*v))*1.12); }
function drive(dt){
  const v=P.speed, off=P.road>0.4;
  G.sirenT=1;   // sirena sempre accesa: le auto vicine accostano da sole
  // volante: tenendo premuto gira sempre di più, lasciando torna dritto da solo
  const want=(input.left?1:0)-(input.right?1:0);
  if(want) P.wheel=clamp(P.wheel+want*(P.wheel*want<0?4.2:1.9)*dt,-1,1);
  else P.wheel=approach(P.wheel,0,(2.2+Math.abs(v)*0.06)*dt);
  let a=0;
  if(input.brake){
    if(v>0.15) a=-11.5;
    else { P.rev+=dt; a=P.rev>0.35?-3.2:-v/Math.max(dt,1e-3); }
  } else P.rev=0;
  if(input.gas){
    if(v<-0.15) a=11.5;
    else a=v<8?5.6:v<16?4.4:v<26?3.0:1.7;
  }
  // attrito, aria, erba
  a-=Math.sign(v)*(0.35+0.00055*v*v)*(input.gas||input.brake?0.5:1.6);
  if(off){ a-=Math.sign(v)*(2.2+Math.abs(v)*0.22); if(Math.abs(v)>4&&Math.random()<dt*8) G.shake=Math.max(G.shake,0.18); }
  let nv=v+a*dt;
  if(!input.gas&&!input.brake&&v!==0&&Math.sign(nv)!==Math.sign(v)) nv=0;
  if(input.brake&&v>0&&nv<0) nv=0;
  if(input.gas&&v<0&&nv>0) nv=0;
  P.speed=clamp(nv,-V_REV,V_MAX); P.acc=a;
  if(off&&Math.abs(P.speed)>6&&G.t-(P.offT||-9)>3.5){ P.offT=G.t; toast('FUORI STRADA','red'); }
  if(P.contro&&Math.abs(P.speed)>3&&G.t-(P.wrongT2||-9)>5){ P.wrongT2=G.t; toast('CONTROMANO!','red'); }
}
let wakeLock=null;
function startGame(again){
  // regole del Derby: spento / in turno; RIPARTI costa un gettone come gli altri giochi
  try { if(!gateOk()) return; } catch(e) {}
  if(again){ try { if(CRED>0){ CRED--; credTxt(); } else { toast('INSERISCI UN GETTONE','red'); try{ insertCoinHint(); }catch(e){} return; } } catch(e) {} }
  audioInit(); reset(); G.state='play';
  const { me } = crew();
  const fs0=me?faceSrc(me.n):''; $('crDrvImg').src=fs0||''; $('crDrvImg').style.display=fs0?'':'none'; $('crDrvName').textContent=me?String(nickOf(me.n)).toUpperCase():'';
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

const camPos=new THREE.Vector3(), camLook=new THREE.Vector3(), tmpV=new THREE.Vector3(), tmpL=new THREE.Vector3();
let camInit=false;
function update(dtReal){
  if(G.state==='over'){ G.overT+=dtReal; G.slow=approach(G.slow,0.22,dtReal*2.2); if(G.overT>1.5&&$('crOver').hidden) showOver(); }
  const dt=dtReal*G.slow; G.t+=dt;
  const playing=G.state==='play';
  if(playing){
    drive(dt);
    if(P.inv>0) P.inv-=dt;
    P.top=Math.max(P.top,P.speed);
    G.time-=dt; G.score+=Math.max(0,P.speed)*dt*0.3;
    if(G.time<10&&G.time>0){ const sec=Math.ceil(G.time); if(sec!==G.lastBeep){ G.lastBeep=sec; blip(990,990,.08,'square',.08); } }
    if(G.time<=0){ G.time=0; endGame('time'); }
    if(G.comboT>0){ G.comboT-=dt; if(G.comboT<=0) G.combo=1; }
    if(G.sirenT>0) G.sirenT-=dt; if(G.sirenCD>0) G.sirenCD=Math.max(0,G.sirenCD-dt);
    if(P.damage>=2&&Math.random()<dt*4) emit(P.x+rand(-.6,.6),1.3,-P.y,2,0.4);
    G.towT-=dt; if(G.towT<=0){ G.towT=spawnTow()?rand(35,60):4; }
    G.polT-=dt; if(G.polT<=0){ G.polT=spawnPatrol()?rand(25,45):3; }
    G.spawnCD-=dt;
    const active=cars.reduce((n,c)=>n+(c.active?1:0),0);
    if(G.spawnCD<=0&&active<11){ spawnCar(); G.spawnCD=rand(0.5,1.1); }
  } else if(G.state==='menu'){
    P.speed=0;
  } else {
    P.speed=approach(P.speed,0,18*dt); P.wheel=approach(P.wheel,0,3*dt); P.turboOn=false;
  }
  if(G.state!=='menu'){
    // modello a bicicletta: il muso gira in base a velocità e angolo delle ruote davanti
    P.steer=P.wheel*steerLimit(P.speed);
    const yr=P.speed*Math.tan(P.steer)/WB; P.h+=yr*dt; P.alat=P.speed*yr;
    P.hx=Math.cos(P.h); P.hy=Math.sin(P.h);
    P.x+=P.hx*P.speed*dt; P.y+=P.hy*P.speed*dt; if(playing) G.dist+=Math.abs(P.speed*dt);
    trackRoad();
  }
  if(playing&&G.tgt){
    const T=G.tgt, onT=T.edges.has(P.de>>1), dT=Math.hypot(T.x-P.x,T.y-P.y);
    if((onT&&(P.s>=Math.min(deLen(P.de)*0.5,30)||deLen(P.de)<20))||dT<16){
      if(Math.abs(P.speed)<8) arrive();
      else if(G.t-(G.slowT||-9)>4){ G.slowT=G.t; toast(G.phase==='hosp'?'FRENA: SEI AL PRONTO SOCCORSO':'FRENA: SEI ARRIVATO','small'); }
    }
  }

  // traffico
  for(const c of cars){
    if(!c.active) continue;
    if(c.state==='drive'&&c.parked){
      const on=Math.floor(G.t*3)%2===0; c.blink[0].material=on?BLINK_ON:BLINK_OFF; c.blink[1].material=on?BLINK_OFF:BLINK_ON; c.glow.material.opacity=on?.9:.3;
      const dp=Math.hypot(c.x-P.x,c.y-P.y);
      if(dp>260&&(P.de!==c.de||P.s>c.s+40)){ retire(c); c.parked=false; continue; }
      if(playing){
        const rx=c.x-P.x, ry=c.y-P.y, lon=rx*P.hx+ry*P.hy, lat=rx*P.hy-ry*P.hx;
        const cr=Math.abs(c.hx*P.hx+c.hy*P.hy), sr=Math.sqrt(Math.max(0,1-cr*cr)), eLat=cr*c.hw+sr*c.hl, eLon=cr*c.hl+sr*c.hw;
        if(P.inv<=0&&Math.abs(lat)<P_HW+eLat-0.2&&Math.abs(lon)<P_HL+eLon-0.4) hit(c);
        else if(c.lonPrev!==null&&c.lonPrev>0&&lon<=0&&P.inv<=0){ G.score+=150; toast('EVITATO MENICUCCI +150','amber'); blip(660,990,.2,'triangle',.15); }
        c.lonPrev=lon;
      }
      continue;
    }
    if(c.state==='drive'){
      if(c.patrol){ const on=Math.floor(G.t*8)%2===0; c.bA.color.setHex(on?0x2f7dff:0x05102a); c.bB.color.setHex(on?0x05102a:0x2f7dff); c.glow.material.opacity=on?1:.35; }
      let lim=c.cruise;
      for(const o of cars){ if(o!==c&&o.active&&o.state==='drive'&&o.de===c.de&&o.s>c.s&&o.s-c.s<o.hl+c.hl+6) lim=Math.min(lim,o.speed*0.9); }
      if(P.de===c.de&&P.s>c.s&&P.s-c.s<14) lim=Math.min(lim,Math.max(0,P.speed));
      const dp=Math.hypot(c.x-P.x,c.y-P.y);
      if(G.sirenT>0&&dp<70&&c.yieldT<=0&&!c.patrol){ c.yieldT=4; c.blinkT=1.6; }
      const ccl=ECLS[c.de>>1];
      let toff=baseOff(c);
      if(c.yieldT>0){ c.yieldT-=dt; toff=EW(c.de>>1)/2-1.0; lim=Math.min(lim,c.cruise*0.45); }
      c.speed=approach(c.speed,lim,7*dt); c.off+=(toff-c.off)*Math.min(1,2*dt);
      c.s+=c.speed*dt;
      let gd=0; while(c.s>deLen(c.de)&&gd++<3){ c.s-=deLen(c.de);
        let o=OUT[deTo(c.de)].filter(x=>x!==(c.de^1)&&ECLS[x>>1]<=4); if(!o.length) o=OUT[deTo(c.de)].filter(x=>x!==(c.de^1)); if(!o.length) o=[c.de^1];
        let tot=0; const w=o.map(x=>{ const v=1/(1+ECLS[x>>1]*1.5); tot+=v; return v; }); let r=Math.random()*tot, i=0; while(i<o.length-1&&(r-=w[i])>0) i++;
        c.de=o[i]; }
      carPose(c);
      const yaw=Math.atan2(-c.hx,c.hy); c.yaw+=angWrap(yaw-c.yaw)*Math.min(1,6*dt);
      c.g.position.set(c.x,0,-c.y); c.g.rotation.set(0,c.yaw,0);
      if(c.type==='tractor'){ const on=Math.floor(G.t*3)%2===0; c.blink[0].material=on?BLINK_ON:BLINK_OFF; }
      else if(c.blinkT>0){ c.blinkT-=dt; const on=Math.floor(c.blinkT*5)%2===0; c.blink[1].material=on?BLINK_ON:BLINK_OFF; if(c.blinkT<=0) c.blink.forEach(b=>b.material=BLINK_OFF); }
      if(dp>480){ retire(c); continue; }
      // urti e sfiorate (nel verso di marcia dell'ambulanza)
      if(playing){
        const rx=c.x-P.x, ry=c.y-P.y, lon=rx*P.hx+ry*P.hy, lat=rx*P.hy-ry*P.hx;
        const cr=Math.abs(c.hx*P.hx+c.hy*P.hy), sr=Math.sqrt(Math.max(0,1-cr*cr));
        const eLat=cr*c.hw+sr*c.hl, eLon=cr*c.hl+sr*c.hw;
        if(P.inv<=0&&Math.abs(lat)<P_HW+eLat-0.12&&Math.abs(lon)<P_HL+0.45+eLon-0.2){ hit(c); continue; }
        if(c.lonPrev!==null&&c.lonPrev>0&&lon<=0&&Math.abs(lat)-(P_HW+eLat)<1.2&&P.inv<=0&&dp<12){
          G.combo=Math.min(G.combo+1,8); G.comboT=3; G.nears++;
          const pts=40*G.combo; G.score+=pts; P.turbo=Math.min(1,P.turbo+0.13);
          toast('SFIORATA +'+pts,'amber'); noiseHit(.28,1600,.35,'bandpass');
        }
        c.lonPrev=lon;
      }
    } else {
      c.vy-=22*dt; c.wy+=c.vy*dt; if(c.wy<0){ c.wy=0; c.vy*=-0.3; c.vx*=0.6; c.vz*=0.6; c.spin*=0.6; c.spinX*=0.5; }
      c.wx+=c.vx*dt; c.wz+=c.vz*dt; c.vx*=1-dt*0.8; c.vz*=1-dt*0.8;
      c.g.position.set(c.wx,c.wy,c.wz); c.g.rotation.y+=c.spin*dt; c.g.rotation.z+=c.spinX*dt*0.6;
      if(Math.hypot(c.wx-P.x,-c.wz-P.y)>300||G.t-c.crT>8) retire(c);
    }
  }

  for(const s of sparks){
    if(s.life<=0) continue;
    s.life-=dtReal; if(s.life<=0){ s.m.visible=false; continue; }
    s.vy-=18*dtReal; s.m.position.x+=s.vx*dtReal; s.m.position.y=Math.max(0.05,s.m.position.y+s.vy*dtReal); s.m.position.z+=s.vz*dtReal;
    s.m.scale.setScalar(s.life/s.max);
  }
  if(gantry.g.visible&&(!G.jn||!G.jn.prompted)) gantry.g.visible=false;
  if(beacon.g.visible){ const pu=0.26+0.1*Math.sin(G.t*4); beacon.mat.opacity=pu; }

  // ambulanza
  const yaw=Math.atan2(-P.hx,P.hy);
  amb.g.position.set(P.x,(P.damage>0&&playing)?Math.abs(Math.sin(G.t*30))*0.02*P.damage:0,-P.y);
  P.roll=approach(P.roll||0,playing?-clamp(P.alat*0.007,-0.07,0.07):0,0.25*dtReal);
  P.pitch=approach(P.pitch||0,playing?clamp(P.acc*0.0045,-0.05,0.03):0,0.2*dtReal);
  amb.g.rotation.set(P.pitch,yaw,P.roll);
  amb.fw.forEach(w=>w.rotation.y=P.steer||0);
  amb.revL.opacity=playing&&P.speed<-0.1?0.9:0;
  amb.g.visible=P.inv>0&&playing?Math.floor(G.t*16)%2===0:true;
  const rate=G.sirenT>0?10:5; const ph=Math.floor(G.t*rate)%2===0;
  amb.mL.color.setHex(ph?0x2f7dff:0x05102a); amb.mR.color.setHex(ph?0x05102a:0x2f7dff);
  amb.siren.intensity=(G.state==='over'?0.6:(G.sirenT>0?3.2:1.6))*14;
  amb.tail.opacity=input.brake&&playing&&P.speed>0.1?0.95:0;

  // telecamera dietro e sopra, gira con la strada
  const asp=camera.aspect; const kk=clamp((1-asp)/0.55,0,1);
  let fov=60+20*kk+clamp((P.speed-20)*0.3,0,10)+(P.turboOn?6:0);
  G.camYaw+=angWrap(yaw-G.camYaw)*Math.min(1,3.2*dtReal);
  const fx=-Math.sin(G.camYaw), fz=-Math.cos(G.camYaw);   // avanti nel mondo
  if(G.state==='menu'){
    const a=G.t*0.18; tmpV.set(P.x+Math.sin(a)*11,4.2+kk*1.5,-P.y+Math.cos(a)*11); tmpL.set(P.x,1.4,-P.y); fov=55+20*kk;
  } else {
    const back=9.5+2.5*kk, up=4.3+1.6*kk;
    tmpV.set(P.x-fx*back,up,-P.y-fz*back); tmpL.set(P.x+fx*14,1.3,-P.y+fz*14);
  }
  if(!camInit){ camPos.copy(tmpV); camLook.copy(tmpL); camInit=true; }
  const lr=Math.min(1,(G.state==='menu'?2:7)*dtReal);
  camPos.lerp(tmpV,lr); camLook.lerp(tmpL,Math.min(1,lr*1.4));
  G.fov+=(fov-G.fov)*Math.min(1,3*dtReal);
  if(Math.abs(camera.fov-G.fov)>0.01){ camera.fov=G.fov; camera.updateProjectionMatrix(); }
  G.shake=Math.max(0,G.shake-2.4*dtReal);
  camera.position.set(camPos.x+(Math.random()-.5)*G.shake*0.6,camPos.y+(Math.random()-.5)*G.shake*0.4,camPos.z);
  camera.lookAt(camLook);
  sky.position.copy(camera.position);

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

const KEYS={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowDown:'brake',KeyS:'brake',ArrowUp:'gas',KeyW:'gas',Space:'gas'};
addEventListener('keydown',e=>{
  if(!running) return;
  if(G.state==='menu'&&(e.code==='Enter'||e.code==='Space')){ e.preventDefault(); startGame(false); return; }
  if(G.state==='over'&&!$('crOver').hidden&&e.code==='Enter'){ e.preventDefault(); startGame(true); return; }
  if(e.code==='KeyP'||e.code==='Escape'){ if(G.state==='play') pauseGame(); else if(G.state==='paused') resumeGame(); return; }
  if(G.state!=='play') return;
  const k=KEYS[e.code]; if(k){ e.preventDefault(); input[k]=true; }
});
addEventListener('keyup',e=>{ const k=KEYS[e.code]; if(k) input[k]=false; });
addEventListener('blur',()=>{ for(const k in input) input[k]=false; });
function bindHold(el,key){
  const down=e=>{ e.preventDefault(); try{ el.setPointerCapture(e.pointerId); }catch(_){} input[key]=true; el.classList.add('on'); };
  const up=()=>{ input[key]=false; el.classList.remove('on'); };
  el.addEventListener('pointerdown',down); el.addEventListener('pointerup',up); el.addEventListener('pointercancel',up); el.addEventListener('lostpointercapture',up);
}
bindHold($('crBL'),'left'); bindHold($('crBR'),'right'); bindHold($('crBG'),'gas'); bindHold($('crBB'),'brake');
$('cr').addEventListener('contextmenu',e=>e.preventDefault());
$('crStartBtn').addEventListener('click',()=>startGame(false));
$('crAgainBtn').addEventListener('click',()=>startGame(true));
$('crPauseBtn').addEventListener('click',pauseGame);
$('crResumeBtn').addEventListener('click',resumeGame);
$('crQuitBtn').addEventListener('click',()=>{ G.state='menu'; toMenu(); });
$('crMute1').addEventListener('click',()=>setMuted(!AU.muted));
$('crMute2').addEventListener('click',()=>setMuted(!AU.muted));
reset();

return {
  enter(){ running=true; resize(); toMenu(); last=performance.now(); cancelAnimationFrame(rafId); rafId=requestAnimationFrame(frame); },
  leave(){ running=false; cancelAnimationFrame(rafId); G.state='menu'; reset(); try{ if(AU.ctx) AU.ctx.suspend(); }catch(e){} if(wakeLock){ wakeLock.release().catch(()=>{}); wakeLock=null; } $('crRadio').classList.remove('on'); },
  // solo per le prove
  _t:{AU,hit,crashVoice,trackRoad,junction,optCost,WB,steerLimit,EW,at,update,cars,G,P,input,startGame,newCall,STREETS,HOSP,deLen,deTo,ECLS,EFL,camera,renderer,scene,step:(ms)=>update(ms/1000),frame:(ms)=>{ update(ms/1000); renderer.render(scene,camera); },
      bestSel(){ const J=G.jn; if(!J||!G.tgt) return -1; let bi=0; J.opts.forEach((p,i)=>{ if(optCost(G.tgt,p)<optCost(G.tgt,J.opts[bi])) bi=i; }); return bi; }}
};
}


window.CR = { open, close, on: false, get _t(){ return api && api._t; } };
})();
