// CODICE ROSSO — sulla superstrada dritta (gioco 6 del Derby). Dal 29/12 è l'unico Codice Rosso: le strade vere sono «Rubato il paziente», codice.js
// Nato dal vecchio "Codice Rosso" di Mat; ora con chiamate della Centrale (facce dei colleghi), paesi veri,
// prima prendi il paziente e poi lo porti all'Ospedale di Stato, punti nella sfida autisti contro infermieri.
(function(){
'use strict';
const $ = id => document.getElementById(id);
let THREE = null, built = false, inited = false, rafId = 0, api = null;

const CSS = `
#ca{position:fixed;inset:0;z-index:300;background:#0a0c13;color:#f2f0ea;font-family:'Saira Condensed','Arial Narrow','Roboto Condensed',sans-serif;overflow:hidden;touch-action:none;
  --night:#0a0c13;--ink:#f2f0ea;--dim:#9095a9;--red:#ff2f3c;--blue:#3d8bff;--amber:#ffb53f;--panel:rgba(14,16,26,.62);--line:rgba(242,240,234,.16);
  --display:'Saira Stencil One','Impact','Arial Black',sans-serif;--hud:'Saira Condensed','Arial Narrow','Roboto Condensed',sans-serif}
#ca.hide{display:none}
#ca [hidden]{display:none!important}
#ca *{box-sizing:border-box}
#ca canvas.cr-c{position:absolute;inset:0;width:100%;height:100%;display:block}
#ca button{font-family:var(--hud);cursor:pointer;border:0}
#ca .cr-ui{position:absolute;inset:0;display:flex;flex-direction:column;gap:10px;pointer-events:none;
  padding-left:max(16px, env(safe-area-inset-left,0px));padding-right:max(16px, env(safe-area-inset-right,0px));
  padding-block:calc(env(safe-area-inset-top,0px) + 12px) calc(env(safe-area-inset-bottom,0px) + 14px)}
#ca .cr-ui button{pointer-events:auto}
#ca .cr-top{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}
#ca .cr-lbl{display:block;font-size:11px;letter-spacing:.2em;color:var(--dim);font-weight:700}
#ca .cr-big{display:block;font-weight:800;font-size:40px;line-height:.95;font-variant-numeric:tabular-nums;text-shadow:0 2px 12px rgba(0,0,0,.7)}
#ca .cr-clock.low .cr-big{color:var(--red);animation:crPulse .5s ease-in-out infinite alternate}
@keyframes crPulse{to{opacity:.55}}
#ca .cr-hp{display:flex;gap:6px;margin-top:7px}
#ca .cr-hp i{width:15px;height:15px;display:block;
  background:linear-gradient(var(--red),var(--red)) center/100% 34% no-repeat,linear-gradient(var(--red),var(--red)) center/34% 100% no-repeat;
  filter:drop-shadow(0 0 4px rgba(255,47,60,.6));transition:opacity .3s}
#ca .cr-hp i.lost{opacity:.16;filter:none}
#ca .cr-right{display:flex;gap:10px;align-items:flex-start}
#ca .cr-score{text-align:right}
#ca .cr-combo{display:block;color:var(--amber);font-weight:800;font-size:16px;min-height:19px;letter-spacing:.06em}
#ca .cr-icon{width:40px;height:40px;border-radius:50%;background:var(--panel);border:1px solid var(--line);color:var(--ink);display:grid;place-items:center;padding:0}
#ca .cr-icon svg{width:16px;height:16px;fill:currentColor}
#ca .cr-route{align-self:center;width:min(320px,100%);display:flex;flex-direction:column;gap:5px;align-items:center}
#ca .cr-routebar{width:100%;height:6px;border-radius:3px;background:rgba(242,240,234,.13);overflow:hidden}
#ca .cr-routebar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#1f5fd0,#8fc0ff);box-shadow:0 0 10px rgba(61,139,255,.7)}
#ca .cr-routebar.pick i{background:linear-gradient(90deg,#c01d2a,#ff8a92);box-shadow:0 0 10px rgba(255,47,60,.7)}
#ca .cr-routetxt{font-size:14px;letter-spacing:.06em;font-weight:700;text-shadow:0 1px 8px rgba(0,0,0,.8);text-align:center}
#ca .cr-routetxt b{font-variant-numeric:tabular-nums}
#ca .cr-radio{align-self:center;display:flex;gap:10px;align-items:center;width:min(360px,100%);background:rgba(10,12,20,.82);border:1px solid rgba(255,47,60,.45);border-radius:10px;padding:7px 10px 7px 7px;
  box-shadow:0 6px 22px rgba(0,0,0,.5);transform:translateY(-8px);opacity:0;transition:opacity .25s,transform .25s}
#ca .cr-radio.on{opacity:1;transform:none}
#ca .cr-radio img{width:46px;height:46px;border-radius:50%;object-fit:cover;background:#222;flex:none;border:2px solid var(--red)}
#ca .cr-radio small{display:block;font-size:10px;letter-spacing:.18em;color:#ff9aa1;font-weight:800}
#ca .cr-radio span{display:block;font-size:16px;line-height:1.15;font-weight:700}
#ca .cr-spacer{flex:1}
#ca .cr-pads{display:flex;justify-content:space-between;align-items:flex-end;gap:8px}
#ca .cr-pg{display:flex;gap:10px;flex:none}
#ca .cr-speedo{flex:1;min-width:0;text-align:center;padding-bottom:4px}
#ca .cr-kmh{font-weight:800;font-size:34px;font-variant-numeric:tabular-nums;line-height:1;text-shadow:0 2px 12px rgba(0,0,0,.7)}
#ca .cr-speedo small{display:block;font-size:11px;letter-spacing:.2em;color:var(--dim);font-weight:700}
#ca .cr-tbar{width:min(140px,100%);height:6px;border-radius:3px;background:rgba(242,240,234,.13);margin:6px auto 0;overflow:hidden}
#ca .cr-tbar i{display:block;height:100%;width:50%;background:var(--blue);box-shadow:0 0 10px var(--blue)}
#ca .cr-driver{display:flex;gap:6px;align-items:center;justify-content:center;margin-top:6px;font-size:11px;letter-spacing:.14em;color:var(--dim);font-weight:700}
#ca .cr-driver img{width:22px;height:22px;border-radius:50%;object-fit:cover}
#ca .cr-pad{width:66px;height:66px;border-radius:50%;border:1.5px solid rgba(242,240,234,.28);background:rgba(16,18,28,.55);color:var(--ink);
  font-weight:800;font-size:13px;letter-spacing:.08em;display:grid;place-items:center;padding:0;backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);touch-action:none}
#ca .cr-pad svg{width:24px;height:24px;fill:currentColor}
#ca .cr-pad.on{background:rgba(242,240,234,.24);transform:scale(.95)}
#ca .cr-pad.turbo{border-color:rgba(61,139,255,.7);color:#bcd6ff}
#ca .cr-pad.turbo.on{background:rgba(61,139,255,.45)}
#ca .cr-pad.siren{border-color:rgba(255,47,60,.7);color:#ffd0d3;background:conic-gradient(rgba(255,47,60,.42) calc(var(--r,1)*360deg),rgba(16,18,28,.55) 0)}
#ca .cr-pad.siren.ready{box-shadow:0 0 16px rgba(255,47,60,.45)}
#ca .cr-keys{display:none}
@media (pointer:fine){
  #ca .cr-pg{display:none}
  #ca .cr-keys{display:block;text-align:center;color:var(--dim);font-size:13px;letter-spacing:.08em;font-weight:500}
}
#ca .cr-toasts{position:absolute;left:0;right:0;top:25%;display:flex;flex-direction:column;align-items:center;gap:4px;pointer-events:none}
#ca .cr-toast{font-family:var(--display);font-size:clamp(16px,4.6vw,22px);letter-spacing:.03em;text-shadow:0 0 18px rgba(0,0,0,.9),0 2px 0 rgba(0,0,0,.5);animation:crTin 1.4s ease-out forwards;white-space:nowrap}
#ca .cr-toast.small{font-family:var(--hud);font-weight:800;font-size:14px;letter-spacing:.1em}
#ca .cr-toast.red{color:var(--red)} #ca .cr-toast.blue{color:#8fc0ff} #ca .cr-toast.amber{color:var(--amber)}
@keyframes crTin{0%{opacity:0;transform:translateY(-6px)}14%{opacity:1;transform:none}72%{opacity:1}100%{opacity:0;transform:translateY(-8px)}}
#ca .cr-flash{position:absolute;inset:0;background:radial-gradient(circle,transparent 40%,rgba(255,30,40,.55));opacity:0;pointer-events:none;transition:opacity .5s}
#ca .cr-flash.hit{opacity:1;transition:none}
#ca .cr-ov{position:absolute;inset:0;z-index:5;display:flex;align-items:center;justify-content:center;overflow-y:auto;
  padding-left:max(16px, env(safe-area-inset-left,0px));padding-right:max(16px, env(safe-area-inset-right,0px));
  padding-block:calc(env(safe-area-inset-top,0px) + 20px) calc(env(safe-area-inset-bottom,0px) + 20px);
  background:linear-gradient(180deg,rgba(8,9,15,.25) 0%,rgba(8,9,15,.55) 45%,rgba(8,9,15,.92) 100%)}
#ca .cr-panel{width:min(430px,100%);display:flex;flex-direction:column;gap:14px}
#ca .cr-lightbar{display:flex;width:120px;height:8px;border-radius:4px;overflow:hidden;gap:4px}
#ca .cr-lightbar i{flex:1;border-radius:4px;background:var(--red);animation:crLb .5s steps(1) infinite}
#ca .cr-lightbar i+i{background:var(--blue);animation-delay:.25s}
@keyframes crLb{50%{opacity:.15}}
#ca .cr-eyebrow{font-weight:700;letter-spacing:.32em;font-size:12px;color:var(--dim)}
#ca h1{font-family:var(--display);font-weight:400;font-size:clamp(54px,17vw,96px);line-height:.86;margin:0;letter-spacing:.01em;color:var(--ink)}
#ca h1 span{color:var(--red);display:block}
#ca h2{font-family:var(--display);font-weight:400;font-size:clamp(38px,11vw,58px);line-height:.92;margin:0;color:var(--ink)}
#ca .cr-lede{font-size:18px;line-height:1.38;color:#d9d6cf;margin:0;max-width:36ch;font-weight:500}
#ca .cr-howto{display:grid;grid-template-columns:auto 1fr;gap:7px 14px;margin:0;font-size:16px;align-items:baseline}
#ca .cr-howto dt{color:var(--amber);font-weight:800;letter-spacing:.08em;font-size:14px}
#ca .cr-howto dd{margin:0;color:#d9d6cf}
#ca .cr-fine{display:none}
@media (pointer:fine){#ca .cr-fine{display:contents}#ca .cr-touch{display:none}}
#ca .cr-row{display:flex;gap:12px;align-items:center;flex-wrap:wrap}
#ca .cr-go{font-family:var(--display);font-size:30px;padding:12px 38px 14px;border-radius:6px;background:var(--red);color:#fff;letter-spacing:.06em;
  box-shadow:0 0 0 3px rgba(255,47,60,.25),0 12px 34px rgba(255,47,60,.35)}
#ca .cr-go:active{transform:translateY(1px)}
#ca .cr-ghost{font-weight:700;font-size:15px;letter-spacing:.1em;padding:12px 16px;border-radius:6px;background:transparent;color:var(--ink);border:1px solid var(--line)}
#ca .cr-best{color:var(--dim);font-size:15px;letter-spacing:.06em}
#ca .cr-best b{color:var(--ink);font-variant-numeric:tabular-nums}
#ca .cr-stats{display:grid;grid-template-columns:1fr 1fr;gap:12px 16px}
#ca .cr-stat{border-top:1px solid var(--line);padding-top:7px}
#ca .cr-stat span{display:block;font-size:11px;letter-spacing:.2em;color:var(--dim);font-weight:700}
#ca .cr-stat b{display:block;font-size:30px;font-weight:800;font-variant-numeric:tabular-nums;line-height:1.05}
#ca .cr-stat.hero{grid-column:1/-1}
#ca .cr-stat.hero b{font-size:52px;color:var(--amber)}
#ca .cr-record{color:var(--amber);font-weight:800;letter-spacing:.14em;font-size:14px}
#ca .cr-derby{color:#ffd0d3;font-weight:700;letter-spacing:.06em;font-size:14px}
/* schermi bassi: niente titolo tagliato, PARTI subito visibile */
#ca .cr-ov{align-items:flex-start} #ca .cr-ov>.cr-panel{margin-block:auto}
@media (orientation:landscape) and (max-height:560px){
  #ca #caMenu .cr-panel{width:min(560px,100%);gap:9px} #ca #caMenu h1{font-size:46px} #ca #caMenu h1 span{display:inline}
  #ca #caMenu .cr-lede,#ca #caMenu .cr-howto{font-size:14px} #ca #caMenu .cr-howto{gap:2px 14px} #ca #caMenu .cr-go{font-size:26px;padding:8px 26px 9px}
}
`;

const HTML = `
<canvas class="cr-c" id="caC" aria-label="Superstrada di notte vista da dietro l'ambulanza"></canvas>
<div class="cr-flash" id="caFlash"></div>
<div class="cr-ui" id="caUi" hidden>
  <div class="cr-top">
    <div class="cr-clock" id="caClock">
      <span class="cr-lbl">TEMPO</span>
      <span class="cr-big" id="caTime">40.0</span>
      <div class="cr-hp" id="caHp" aria-label="Stato del mezzo"><i></i><i></i><i></i></div>
    </div>
    <div class="cr-right">
      <div class="cr-score">
        <span class="cr-lbl">PUNTI</span>
        <span class="cr-big" id="caScore">0</span>
        <span class="cr-combo" id="caCombo"></span>
      </div>
      <button class="cr-icon" id="caPauseBtn" aria-label="Pausa"><svg viewBox="0 0 16 16"><rect x="3" y="2" width="3.5" height="12" rx="1"/><rect x="9.5" y="2" width="3.5" height="12" rx="1"/></svg></button>
    </div>
  </div>
  <div class="cr-route">
    <div class="cr-routebar" id="caRouteBar"><i id="caRouteFill"></i></div>
    <span class="cr-routetxt" id="caRouteTxt"></span>
  </div>
  <div class="cr-radio" id="caRadio"><img id="caRadioImg" alt=""><div><small id="caRadioWho">CENTRALE 118</small><span id="caRadioTxt"></span></div></div>
  <div class="cr-toasts" id="caToasts"></div>
  <div class="cr-spacer"></div>
  <div class="cr-pads">
    <div class="cr-pg">
      <button class="cr-pad" id="caBL" aria-label="Sterza a sinistra"><svg viewBox="0 0 24 24"><path d="M15.5 3.5 7 12l8.5 8.5 1.8-1.8L10.6 12l6.7-6.7z"/></svg></button>
      <button class="cr-pad" id="caBR" aria-label="Sterza a destra"><svg viewBox="0 0 24 24"><path d="M8.5 3.5 17 12l-8.5 8.5-1.8-1.8 6.7-6.7-6.7-6.7z"/></svg></button>
    </div>
    <div class="cr-speedo">
      <span class="cr-kmh" id="caKmh">0</span><small>KM/H</small>
      <div class="cr-tbar"><i id="caTurboFill"></i></div>
      <div class="cr-driver"><img id="caDrvImg" alt=""><span id="caDrvName"></span></div>
    </div>
    <div class="cr-pg">
      <button class="cr-pad siren" id="caBS">SIRENA</button>
      <button class="cr-pad turbo" id="caBT">TURBO</button>
    </div>
  </div>
  <div class="cr-keys">← → sterza · ↓ frena · SPAZIO turbo · S sirena · P pausa</div>
</div>

<div class="cr-ov" id="caMenu">
  <div class="cr-panel">
    <div class="cr-lightbar" aria-hidden="true"><i></i><i></i></div>
    <span class="cr-eyebrow">118 · SAN MARINO · SUPERSTRADA</span>
    <h1>Codice <span>Rosso</span></h1>
    <p class="cr-lede">La Centrale ti chiama: corri in superstrada a prendere il paziente, poi portalo all'Ospedale di Stato prima che scada il tempo. Sfiora le auto per caricare il turbo.</p>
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
      <dt>3 URTI</dt><dd>e l'ambulanza è fuori uso</dd>
    </dl>
    <div class="cr-row">
      <button class="cr-go" id="caStartBtn">PARTI</button>
      <button class="cr-ghost" id="caMute1" aria-pressed="false">AUDIO SÌ</button>
      <button class="cr-ghost" id="caExit1">ESCI</button>
    </div>
    <span class="cr-best" id="caBestMenu"></span>
  </div>
</div>

<div class="cr-ov" id="caPause" hidden>
  <div class="cr-panel">
    <span class="cr-eyebrow">IN PAUSA</span>
    <h2>Mezzo fermo</h2>
    <div class="cr-row">
      <button class="cr-go" id="caResumeBtn">RIPRENDI</button>
      <button class="cr-ghost" id="caMute2" aria-pressed="false">AUDIO SÌ</button>
      <button class="cr-ghost" id="caQuitBtn">ESCI</button>
    </div>
  </div>
</div>

<div class="cr-ov" id="caOver" hidden>
  <div class="cr-panel">
    <div class="cr-lightbar" aria-hidden="true"><i></i><i></i></div>
    <span class="cr-eyebrow" id="caOverEyebrow">FINE TURNO</span>
    <h2 id="caOverTitle">Tempo scaduto</h2>
    <div class="cr-stats">
      <div class="cr-stat hero"><span>PUNTI</span><b id="caSScore">0</b></div>
      <div class="cr-stat"><span>DISTANZA</span><b id="caSDist">0 km</b></div>
      <div class="cr-stat"><span>PAZIENTI ALL'OSPEDALE</span><b id="caSHosp">0</b></div>
      <div class="cr-stat"><span>AUTO SFIORATE</span><b id="caSNear">0</b></div>
      <div class="cr-stat"><span>VELOCITÀ MAX</span><b id="caSTop">0</b></div>
    </div>
    <span class="cr-record" id="caRecord" hidden>NUOVO RECORD</span>
    <span class="cr-derby" id="caDerbyMsg"></span>
    <span class="cr-best" id="caBestOver"></span>
    <div class="cr-row">
      <button class="cr-go" id="caAgainBtn">RIPARTI</button>
      <button class="cr-ghost" id="caExit2">ESCI</button>
    </div>
  </div>
</div>

<div class="cr-ov" id="caErr" hidden>
  <div class="cr-panel"><h2>Motore spento</h2><p style="font-size:18px;line-height:1.4"></p><div class="cr-row"><button class="cr-ghost" id="caExit3">ESCI</button></div></div>
</div>`;

function build() {
    if(built) return; built = true;
    if(!document.querySelector('link[data-cr-font]')) {
        const l = document.createElement('link'); l.rel = 'stylesheet'; l.dataset.crFont = '1';
        l.href = 'https://fonts.googleapis.com/css2?family=Saira+Condensed:wght@500;700;800&family=Saira+Stencil+One&display=swap';
        document.head.appendChild(l);
    }
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    const d = document.createElement('div'); d.id = 'ca'; d.className = 'hide'; d.innerHTML = HTML; document.body.appendChild(d);
    ['caExit1', 'caExit2', 'caExit3'].forEach(id => $(id).addEventListener('click', close));
}
function fail(msg) { const e = $('caErr'); e.querySelector('p').textContent = msg; e.hidden = false; $('caMenu').hidden = true; }

async function open() {
    build();
    $('ca').classList.remove('hide'); $('home').classList.add('hide');
    window.CRA.on = true;
    try { musicStop(); } catch(e) {}
    try { fsOn(); } catch(e) {}
    try { if(!THREE) THREE = await import('./lib/three.module.min.js'); }
    catch(e) { fail('Non riesco a caricare il motore 3D. Controlla la connessione e riprova.'); return; }
    if(!inited) { try { api = init(); inited = true; } catch(e) { console.warn('Codice Rosso', e); fail('Questo telefono non riesce a disegnare il 3D (WebGL).'); return; } }
    api.enter();
}
function close() {
    if(api) api.leave();
    $('ca').classList.add('hide'); $('home').classList.remove('hide');
    window.CRA.on = false;
    try { renderAll(); conShow('menu'); } catch(e) {}
}

// chi guida = chi è entrato nell'app; la Centrale = un collega a caso con la sua faccia
function crew() {
    const me = (typeof ME !== 'undefined' && ME) ? ME : null;
    const all = Object.entries((typeof FACES !== 'undefined' && FACES.f) || {}).filter(([, f]) => f && f.img && f.n);
    return { me, all };
}
const nickOf = n => { try { const fk = faceKeyOf(String(n).toUpperCase()); return (fk && FACES.f[fk] && FACES.f[fk].k) || nice(String(n).split(' ')[0]); } catch(e) { return String(n || ''); } };

// i paesi della chiamata (sempre in superstrada verso l'Ospedale di Stato)
const PLACES = ['DOGANA', 'SERRAVALLE', 'FALCIANO', 'DOMAGNANO', 'FIORENTINO', 'FAETANO', 'ACQUAVIVA', 'CHIESANUOVA', 'MONTEGIARDINO', 'BORGO MAGGIORE', 'CITTÀ', 'CAILUNGO', 'VENTOSO', 'GALAZZANO', 'CERBAIOLA', 'MURATA'];
const CALLS = [
    p => `Codice rosso a ${p}! Dolore toracico, vai!`,
    p => `Caduta dalla scala a ${p}, ti aspettano in strada.`,
    p => `Malore al bar di ${p}, il gestore ti fa segno.`,
    p => `Incidente in moto a ${p}, sbrigati!`,
    p => `Nonna con il fiatone a ${p}: codice giallo che diventa rosso.`,
    p => `Turista svenuto a ${p} dopo 300 scalini. Vai!`,
    p => `Sagra a ${p}, uno ha esagerato con la piadina. Corri!`,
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

const renderer = new THREE.WebGLRenderer({canvas:$('caC'), antialias:true, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1, 2));
const scene=new THREE.Scene();
const FOG=0x262c47;
scene.fog=new THREE.Fog(FOG, 55, 320);
const skyCv=cv(4,256,(x,w,h)=>{
  const g=x.createLinearGradient(0,0,0,h);
  g.addColorStop(0,'#04050b'); g.addColorStop(.22,'#0a0d1a'); g.addColorStop(.36,'#1a1f36'); g.addColorStop(.43,'#262c47'); g.addColorStop(1,'#262c47');
  x.fillStyle=g; x.fillRect(0,0,w,h);
});
const skyTex=ctex(skyCv); scene.background=skyTex;
const camera=new THREE.PerspectiveCamera(65, 1, 0.1, 1300);
const hemi=new THREE.HemisphereLight(0x7080bb, 0x1c1c16, 0.7*PI); scene.add(hemi);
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
const ROAD_LEN=1300, ROAD_TILE=24; roadTex.repeat.set(1, ROAD_LEN/ROAD_TILE); // Mat 24/12: strada fino all'orizzonte (di giorno si vedeva l'erba in fondo)

const grassTex=ctex(cv(256,256,(x,w,h)=>{
  x.fillStyle='#4a6e3a'; x.fillRect(0,0,w,h);
  for(let i=0;i<2600;i++){ const g=60+Math.random()*90|0; x.fillStyle=`rgba(${g*0.6|0},${g+25},${g*0.5|0},.5)`; x.beginPath(); x.arc(Math.random()*w,Math.random()*h,Math.random()*3+.5,0,7); x.fill(); }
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
const drawMtn=day=>cv(2048,640,(x,w,h)=>{
  const s=w/1600, X=u=>(u+800)*s, Y=v=>(450-v)*s;
  x.fillStyle=day?'#8aa0b4':'#181d31'; x.beginPath(); x.moveTo(0,h);
  for(let u=-800;u<=800;u+=16){ const v=34+16*Math.sin(u*0.011)+10*Math.sin(u*0.031+1.3)+5*Math.sin(u*0.08); x.lineTo(X(u),Y(v)); }
  x.lineTo(w,h); x.closePath(); x.fill();
  const u0=-60;
  const pts=[[-330,30],[-260,52],[-200,82],[-150,112],[-105,140],[-70,158],[-50,172],[-28,163],[-4,168],[16,178],[40,166],[64,160],[84,165],[96,156],[101,120],[107,86],[118,62],[148,44],[220,30]];
  const path=new Path2D(); path.moveTo(X(u0-330),h);
  pts.forEach(p=>path.lineTo(X(u0+p[0]),Y(p[1]))); path.lineTo(X(u0+220),h); path.closePath();
  x.fillStyle=day?'#61788c':'#0b0d19'; x.fill(path);
  x.save(); x.beginPath(); pts.forEach((p,i)=>i?x.lineTo(X(u0+p[0]),Y(p[1])):x.moveTo(X(u0+p[0]),Y(p[1]))); x.strokeStyle=day?'rgba(210,222,235,.55)':'rgba(140,160,220,.45)'; x.lineWidth=2.2; x.stroke(); x.restore();
  for(let i=0;i<(day?0:260);i++){
    const u=u0+rand(-260,96), v=rand(40,160);
    if(x.isPointInPath(path,X(u),Y(v)) && x.isPointInPath(path,X(u),Y(v+10))){
      x.fillStyle=Math.random()<.8?'rgba(255,205,130,.85)':'rgba(220,230,255,.7)';
      const r=Math.random()<.85?1.3:2; x.fillRect(X(u),Y(v),r,r);
    }
  }
  function tower(u,v,tw,th){
    const px=X(u0+u), py=Y(v), W=tw*s, H=th*s;
    const glow=x.createRadialGradient(px,py-H/2,0,px,py-H/2,H*1.8);
    glow.addColorStop(0,day?'rgba(255,255,255,0)':'rgba(255,200,120,.35)'); glow.addColorStop(1,'rgba(255,200,120,0)');
    x.fillStyle=glow; x.fillRect(px-H*2,py-H*2.6,H*4,H*4);
    x.fillStyle=day?'#cfc6b4':'#e7bf78'; x.fillRect(px-W/2,py-H,W,H);
    const cw=W/5; for(let k=0;k<3;k++) x.fillRect(px-W/2+k*cw*2,py-H-cw,cw,cw);
    x.fillStyle=day?'#a99f8c':'#c79b55'; x.fillRect(px-W/2,py-H*0.35,W,H*0.35);
    x.fillStyle=day?'#cfc6b4':'#e7bf78'; x.fillRect(px-0.8,py-H*1.7,1.6,H*0.7);
    x.beginPath(); x.moveTo(px,py-H*1.7); x.lineTo(px+W*0.85,py-H*1.55); x.lineTo(px,py-H*1.42); x.fill();
  }
  tower(-50,171,8,22); tower(16,177,9,20); tower(84,164,6,13);
});
const mtnTex=ctex(drawMtn(false)); let mtnDayTex=null;

const road=new THREE.Mesh(new THREE.PlaneGeometry(18,ROAD_LEN), new THREE.MeshPhongMaterial({map:roadTex, shininess:14, specular:0x1a1a1a}));
road.rotation.x=-PI/2; road.position.set(0,0,30-ROAD_LEN/2); scene.add(road);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(1800,1800), new THREE.MeshLambertMaterial({map:grassTex}));
ground.rotation.x=-PI/2; ground.position.set(0,-0.03,-500); scene.add(ground);
const mtn=new THREE.Mesh(new THREE.PlaneGeometry(1600,500), new THREE.MeshBasicMaterial({map:mtnTex, transparent:true, fog:false, depthWrite:false}));
mtn.position.set(0,200,-600); scene.add(mtn);
// FOTO VERA DEL MONTE TITANO come sfondo (Mat 24/12); finché non arriva resta quello disegnato
let titTex=null;
new THREE.TextureLoader().load('titano.webp?v=2',t=>{ t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=maxAniso; titTex=t;
  mtn.geometry.dispose(); mtn.geometry=new THREE.PlaneGeometry(1000,1000*390/1384); mtn.position.set(0,-75+1000*390/1384/2,-600);
  mtn.material.map=t; mtn.material.needsUpdate=true; if(typeof applyDayNight==='function'){ DN.d=undefined; applyDayNight(); } });
const DN={};
const moon=new THREE.Sprite(new THREE.SpriteMaterial({map:moonTex, fog:false, depthWrite:false}));
moon.position.set(150,300,-640); moon.scale.set(90,90,1); scene.add(moon);
{
  const n=600, pos=new Float32Array(n*3);
  for(let i=0;i<n;i++){ const th=rand(-1.9,1.9), el=rand(0.12,1.25), r=1000;
    pos[i*3]=r*Math.cos(el)*Math.sin(th); pos[i*3+1]=r*Math.sin(el); pos[i*3+2]=-r*Math.cos(el)*Math.cos(th); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos,3));
  scene.add(new THREE.Points(g,DN.stars=new THREE.PointsMaterial({color:0xd4dbff,size:1.6,sizeAttenuation:false,fog:false,transparent:true,opacity:.75,depthWrite:false})));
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
{ const list=[]; for(let k=0;k<130;k++){ const z=36-k*6; list.push({x:-9.45,y:0.4,z},{x:9.45,y:0.4,z}); }
  postsGroup.add(instanced(boxG(0.16,0.8,0.16),lam(0x7c818b),list)); }
// colline con case accese ai lati (San Marino di notte): alberi + casette
const treesGroup=new THREE.Group(); scene.add(treesGroup);
{
  const pat=[]; for(let i=0;i<44;i++){ const side=i%2?1:-1; pat.push({x:side*rand(12.5,70), z:-rand(0,120), s:rand(.75,1.8), r:rand(0,6), k:Math.random()<.68?0:1}); }
  const pines=[], bushes=[], housesA=[], housesB=[];
  // Mat 24/12: le copie sono identiche (così quando si ripetono non cambia niente) e arrivano fino all'orizzonte
  for(let p=-1;p<=6;p++) pat.forEach(t=>{ const o={x:t.x,z:t.z-p*120,s:t.s,r:t.r}; (t.k?bushes:pines).push(o); });
  const hp=[]; for(let i=0;i<8;i++){ const side=i%2?1:-1; hp.push({x:side*rand(24,60), z:-(i*15+rand(0,8)), r:rand(-.18,.18), s:rand(.9,1.15), i}); }
  for(let p=-1;p<=6;p++) hp.forEach(h=>(h.i%3===1?housesB:housesA).push({x:h.x,y:0,z:h.z-p*120,r:h.r,s:h.s,c:h.i}));
  const cone=new THREE.ConeGeometry(1.5,5,7); cone.translate(0,3.6,0);
  const trunk=new THREE.CylinderGeometry(.18,.26,1.2,6); trunk.translate(0,.6,0);
  const bush=new THREE.IcosahedronGeometry(1.7,0); bush.translate(0,1.3,0);
  treesGroup.add(instanced(cone,lam(0x1d3828),pines), instanced(trunk,lam(0x3a2a1e),pines), instanced(bush,lam(0x22402c),bushes));
  // CASE VERE (Mat 24/12): intonaco color pastello, zoccolo in pietra, finestre con persiane, portone, tetto a padiglione in coppi
  // e comignolo; di notte si accendono alcune finestre (emissiveMap)
  function facade(floors,cols,lit){ const H=150*floors+40, Wd=128*cols;
    return cv(Wd,H,(x,w,h)=>{
      if(lit){ x.fillStyle='#000'; x.fillRect(0,0,w,h); }
      else { x.fillStyle='#f4efe6'; x.fillRect(0,0,w,h);
        for(let i=0;i<1800;i++){ x.fillStyle=Math.random()<.5?'rgba(0,0,0,.035)':'rgba(255,255,255,.06)'; x.fillRect(Math.random()*w,Math.random()*h,2,2); }
        x.fillStyle='rgba(0,0,0,.08)'; x.fillRect(0,0,w,10);   // gronda
        x.fillStyle='#9b958a'; x.fillRect(0,h-34,w,34); x.fillStyle='rgba(0,0,0,.18)'; for(let k=0;k<w;k+=22) x.fillRect(k,h-34,2,34); }
      for(let f=0;f<floors;f++) for(let c=0;c<cols;c++){
        const cx=64+c*128, top=28+f*150, ground=f===floors-1;
        if(ground&&c===Math.floor(cols/2)){   // portone
          if(lit){ if(Math.random()<.5){ x.fillStyle='#ffb24a'; x.fillRect(cx-16,top+90,32,10); } continue; }
          x.fillStyle='#5a3b24'; x.fillRect(cx-28,top+22,56,128-34+12); x.fillStyle='rgba(255,255,255,.15)'; x.fillRect(cx-28,top+22,56,4);
          x.fillStyle='#d8d2c4'; x.fillRect(cx-34,top+14,68,8); continue; }
        const ww=40, wh=74, wx=cx-ww/2, wy=top+22;
        if(lit){ if(Math.random()<.42){ x.fillStyle=Math.random()<.7?'#ffc46a':'#ffe0a8'; x.fillRect(wx+3,wy+3,ww-6,wh-6); } continue; }
        x.fillStyle='#2b3440'; x.fillRect(wx,wy,ww,wh);
        x.fillStyle='rgba(160,190,220,.35)'; x.fillRect(wx+3,wy+3,ww/2-5,wh-6);
        x.fillStyle='#e9e4d8'; x.fillRect(wx+ww/2-2,wy,4,wh); x.fillRect(wx,wy+wh*.45,ww,3);
        const shut=['#3f6b46','#5b3a26','#3d5b6b'][(cx*7+top)%3];
        x.fillStyle=shut; x.fillRect(wx-20,wy-2,18,wh+4); x.fillRect(wx+ww+2,wy-2,18,wh+4);
        x.fillStyle='rgba(0,0,0,.25)'; for(let k=wy+4;k<wy+wh;k+=8){ x.fillRect(wx-20,k,18,2); x.fillRect(wx+ww+2,k,18,2); }
        x.fillStyle='#d8d2c4'; x.fillRect(wx-6,wy+wh,ww+12,7);   // davanzale
      }
    }); }
  const roofTex=ctex(cv(256,256,(x,w,h)=>{ x.fillStyle='#a8492c'; x.fillRect(0,0,w,h);
    for(let y=0;y<h;y+=16){ for(let k=(y/16%2)*12;k<w;k+=24){ const t=Math.random()*30-15; x.fillStyle=`rgb(${168+t|0},${72+t*.6|0},${44+t*.4|0})`; x.fillRect(k,y,22,14); x.fillStyle='rgba(0,0,0,.22)'; x.fillRect(k,y+12,22,3); } } }));
  roofTex.wrapS=roofTex.wrapT=THREE.RepeatWrapping; roofTex.repeat.set(3,3);
  const HOUSE_COLORS=[0xf3e3c3,0xebcf9c,0xe8c4a8,0xf5f0e6,0xdcbc8c,0xf0d9b0,0xe3b99a];
  DN.houseM=[];
  function houseSet(list,floors,cols,Lz,Dx){
    const Hh=floors*2.9+0.5;
    const mat=new THREE.MeshLambertMaterial({map:ctex(facade(floors,cols,false)),emissive:0xffc46a,emissiveMap:ctex(facade(floors,cols,true)),emissiveIntensity:1});
    DN.houseM.push(mat);
    const bg=new THREE.BoxGeometry(Dx,Hh,Lz); bg.translate(0,Hh/2,0);
    const im=instanced(bg,mat,list); list.forEach((o,i)=>im.setColorAt(i,new THREE.Color(HOUSE_COLORS[(o.c*5+floors)%HOUSE_COLORS.length])));
    const rg=new THREE.ConeGeometry(Math.SQRT1_2*(Lz+0.9),1.9,4,1); rg.rotateY(PI/4); rg.scale(Dx/Lz,1,1); rg.translate(0,Hh+0.95,0);
    const eav=new THREE.BoxGeometry(Dx+0.9,0.18,Lz+0.9); eav.translate(0,Hh+0.02,0);
    const ch=new THREE.BoxGeometry(0.6,1.3,0.6); ch.translate(Dx*0.2,Hh+1.5,Lz*0.25);
    treesGroup.add(im, instanced(rg,new THREE.MeshLambertMaterial({map:roofTex}),list), instanced(eav,lam(0xe9e1d2),list), instanced(ch,lam(0xb7a58c),list));
  }
  houseSet(housesA,2,3,8,6); houseSet(housesB,3,3,8.5,7);
}
const lampsGroup=new THREE.Group(); scene.add(lampsGroup);
{
  const poles=[], arms=[], heads=[], pools=[];
  const glowMat=DN.glow=new THREE.SpriteMaterial({map:glowTex,color:0xffc781,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false});
  for(let k=-2;k<=34;k++){
    const z=-k*20, sx=(k%2===0)?-1:1;
    poles.push({x:sx*10.2,y:4,z}); arms.push({x:sx*9.1,y:7.92,z}); heads.push({x:sx*8.1,y:7.8,z}); pools.push({x:sx*6.8,y:0.03,z});
    const sp=new THREE.Sprite(glowMat); sp.position.set(sx*8.1,7.55,z); sp.scale.set(5,5,1); lampsGroup.add(sp);
  }
  lampsGroup.add(instanced(new THREE.CylinderGeometry(.11,.15,8,6),lam(0x5d626c),poles));
  lampsGroup.add(instanced(boxG(2.4,.12,.12),lam(0x5d626c),arms));
  lampsGroup.add(instanced(boxG(.9,.14,.42),DN.heads=new THREE.MeshBasicMaterial({color:0xffe2b0}),heads));
  const pg=new THREE.PlaneGeometry(12,12); pg.rotateX(-PI/2);
  lampsGroup.add(instanced(pg,DN.pools=new THREE.MeshBasicMaterial({map:poolTex,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:.5}),pools));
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
// cartello del portale: ospedale (blu, H) oppure paese della chiamata (rosso, croce)
let SIGN={kind:'hosp',place:''};
function drawSign(x,w,h){
  const hosp=SIGN.kind==='hosp';
  x.fillStyle=hosp?'#1747a6':'#b3121d'; x.fillRect(0,0,w,h);
  x.strokeStyle='#ffffff'; x.lineWidth=8; x.strokeRect(10,10,w-20,h-20);
  x.fillStyle='#ffffff'; x.fillRect(34,34,h-68,h-68);
  x.fillStyle=hosp?'#1747a6':'#b3121d'; x.textAlign='center'; x.textBaseline='middle';
  if(hosp){ x.font='800 150px "Saira Condensed","Arial Narrow",sans-serif'; x.fillText('H',34+(h-68)/2,h/2+6); }
  else { const c=34+(h-68)/2, a=(h-68)*.36, b=(h-68)*.12; x.fillRect(c-b,h/2-a,2*b,2*a); x.fillRect(c-a,h/2-b,2*a,2*b); }
  x.fillStyle='#ffffff'; x.textAlign='left';
  const title=hosp?'OSPEDALE DI STATO':SIGN.place;
  let fs=86; x.font='800 '+fs+'px "Saira Condensed","Arial Narrow",sans-serif'; while(x.measureText(title).width>w-h-30&&fs>40){ fs-=4; x.font='800 '+fs+'px "Saira Condensed","Arial Narrow",sans-serif'; }
  x.fillText(title,h+8,h*0.40);
  x.font='700 44px "Saira Condensed","Arial Narrow",sans-serif'; x.fillStyle=hosp?'#ffd2d5':'#ffe7a8';
  x.fillText(hosp?'PRONTO SOCCORSO  ·  +TEMPO':'PAZIENTE QUI  ·  CARICA',h+10,h*0.76);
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
// l'ambulanza vera di San Marino Soccorso, la stessa del Simulatore (Mat 21/12: "anche nell'arcade la nostra ambulanza nuova")
const amb=(function(){
  const g=new THREE.Group();
  const ld=new THREE.TextureLoader();
  const tx=f=>{ const t=ld.load('amb/'+f+'.webp?v=2'); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=maxAniso; return t; };
  const S=6/1024, PR=[[0,331],[24,284],[48,257],[96,231],[144,210],[168,191],[216,146],[264,99],[280,66],[296,40],[320,31],[1000,31],[1010,44]];
  const sh=new THREE.Shape(); sh.moveTo(0.03,0.14); PR.forEach(([px,py])=>sh.lineTo(px*S,(470-py)*S)); sh.lineTo(1012*S,0.14); sh.closePath();
  const W=1.96, bev=0.24;   // Mat 24/12: spigoli del tetto più tondi (prima 0,08)
  const eg=new THREE.ExtrudeGeometry(sh,{depth:W-2*bev,bevelEnabled:true,bevelThickness:bev,bevelSize:bev,bevelOffset:-bev,bevelSegments:7,curveSegments:1,steps:1});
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
  const whs=[]; for(const x of [-0.93,0.93]) for(const z of [-3+1.1,-3+4.73]) whs.push(mesh(wheelG(0.37,0.3),TIRE,x,0.37,z,g));
  for(const sd of [-1,1]){ mesh(boxG(0.1,0.32,0.22),lam(0x15171c),sd*1.16,1.55,-3+1.15,g); mesh(boxG(0.18,0.05,0.05),lam(0x15171c),sd*1.06,1.5,-3+1.15,g); }
  const f31=ctex(cv(256,160,(x,w,h)=>{ x.clearRect(0,0,w,h); x.fillStyle='#14306e'; x.font='800 150px "Saira Condensed","Arial Narrow",sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText('F31',w/2,h*0.56); }));
  const roofY=(470-31)*S;
  const fp=mesh(new THREE.PlaneGeometry(1.5,0.94),new THREE.MeshLambertMaterial({map:f31,transparent:true,depthWrite:false}),0,roofY+0.012,0.9,g); fp.rotation.x=-PI/2;
  // lampeggianti veri (Mat 24/12): barra nera sul tetto, calotte trasparenti arrotondate con la luce dentro e bagliore blu
  const mL=new THREE.MeshBasicMaterial({color:0x05102a}), mR=new THREE.MeshBasicMaterial({color:0x05102a});
  const fz=-3+348*S, rz=-3+936*S;
  const lensM=new THREE.MeshPhongMaterial({color:0x6f9cff,transparent:true,opacity:.38,shininess:120,specular:0xffffff,depthWrite:false});
  const baseM=lam(0x17181d), chromeM=new THREE.MeshPhongMaterial({color:0xc9ccd2,shininess:90,specular:0xffffff});
  const gL=new THREE.SpriteMaterial({map:glowTex,color:0x3d7dff,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:0});
  const gR=gL.clone();
  function bar(z,half,len,r){
    mesh(boxG(2*half+len+2*r+0.06,0.06,2*r+0.14),baseM,0,roofY+0.03,z,g);
    for(const sd of [-1,1]){ mesh(boxG(0.05,0.06,2*r+0.1),chromeM,sd*(half+len/2+r+0.02),roofY+0.035,z,g); }
    mesh(boxG(2*half-len-2*r-0.04>0.1?2*half-len-2*r-0.04:0.12,r*1.4,r*1.6),chromeM,0,roofY+0.06+r*0.7,z,g);
    for(const [sd,mc,gm] of [[-1,mL,gL],[1,mR,gR]]){
      const core=new THREE.Mesh(new THREE.CapsuleGeometry(r*0.62,len,4,10),mc); core.rotation.z=PI/2; core.position.set(sd*half,roofY+0.06+r,z); g.add(core);
      const lens=new THREE.Mesh(new THREE.CapsuleGeometry(r,len,4,14),lensM); lens.rotation.z=PI/2; lens.position.copy(core.position); lens.renderOrder=2; g.add(lens);
      const gs=new THREE.Sprite(gm); gs.position.set(sd*half,roofY+0.06+r,z); gs.scale.set(len*3.2,len*2.2,1); g.add(gs);
    }
  }
  bar(fz,0.4,0.4,0.09); bar(rz,0.52,0.22,0.07);   // dentro la parte piatta del tetto (spigoli tondi da 0,24 m)
  const tail=new THREE.MeshBasicMaterial({color:0xb01218,transparent:true,opacity:.0,blending:THREE.AdditiveBlending,depthWrite:false});
  mesh(boxG(0.2,0.55,0.04),tail,-0.92,1.15,3.04,g); mesh(boxG(0.2,0.55,0.04),tail,0.92,1.15,3.04,g);
  const revL=new THREE.MeshBasicMaterial({color:0xf4f2ea,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});
  mesh(boxG(0.16,0.16,0.04),revL,-0.92,0.78,3.05,g); mesh(boxG(0.16,0.16,0.04),revL,0.92,0.78,3.05,g);
  g.rotation.order='YXZ';
  const sh2=mesh(new THREE.PlaneGeometry(3.0,7.0),shadowMat,0,0.04,0,g); sh2.rotation.x=-PI/2;
  const spot=new THREE.SpotLight(0xfff0d0,60,80,0.42,0.6,1.2); spot.position.set(0,1.0,-3.1); spot.target.position.set(0,0,-30); g.add(spot); g.add(spot.target); DN.spot=spot;
  const siren=new THREE.PointLight(0x2f6dff,0,24,1.4); siren.position.set(0,3.6,-1.0); g.add(siren);
  scene.add(g);
  // arcade: tutto spostato sul punto del giocatore (P_Z), fanali posteriori sempre visibili, tutte le ruote girano
  g.children.forEach(o=>{ o.position.z+=P_Z; }); tail.opacity=0.9;
  return {g,mL,mR,gL,gR,wheels:whs,tail,siren};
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
// Mat 21/12: la difficoltà cresce man mano che passa il tempo, un livello ogni 30 s (max 10)
const lvl=()=>Math.min(10,1+Math.floor(G.t/30));
function spawnCar(){
  const r=Math.random(); const slow=G.state==='play'&&G.dist>600&&Math.random()<0.06+0.012*(lvl()-1);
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
  const diff=1+Math.min(G.dist/7000,0.45)+0.03*(lvl()-1);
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

const gantry=(function(){
  const g=new THREE.Group(); const m=lam(0x8d939e);
  mesh(boxG(0.45,7.4,0.45),m,-10.1,3.7,0,g); mesh(boxG(0.45,7.4,0.45),m,10.1,3.7,0,g);
  mesh(boxG(20.6,0.5,0.6),m,0,7.2,0,g);
  mesh(new THREE.PlaneGeometry(12,2.6),new THREE.MeshBasicMaterial({map:signTex}),0,5.75,0.32,g);
  const gl=new THREE.SpriteMaterial({map:glowTex,color:0x8fb8ff,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false});
  for(const x of [-5,0,5]){ const s=new THREE.Sprite(gl); s.position.set(x,7.0,0.6); s.scale.set(3,3,1); g.add(s); }
  g.visible=false; scene.add(g);
  return {g,gl,active:false,z:0};
})();

const sparkMat=new THREE.MeshBasicMaterial({color:0xffb347,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});
const sparks=[]; for(let i=0;i<80;i++){ const m=mesh(boxG(0.09,0.09,0.32),sparkMat,0,-10,0,scene); m.visible=false; sparks.push({m,life:0,max:1,vx:0,vy:0,vz:0}); }
function emit(x,y,z,n,spread){
  spread=spread||1; let k=0;
  for(const s of sparks){ if(k>=n) break; if(s.life>0) continue;
    s.m.position.set(x,y,z); s.vx=rand(-6,6)*spread; s.vy=rand(2,8); s.vz=rand(-4,4)*spread; s.max=s.life=rand(.3,.75); s.m.visible=true; k++; }
}

const P={x:0,vx:0,speed:0,turbo:.5,turboOn:false,damage:0,inv:0,top:0};
const G={state:'menu',t:0,dist:0,scroll:0,score:0,time:40,combo:1,comboT:0,nears:0,hospitals:0,pickups:0,leg:'pick',place:'',nextCP:900,cpStart:0,sirenT:0,sirenCD:0,slow:1,overT:0,pickupT:5,spawnCD:1,shake:0,reason:'',lastBeep:99,fov:65,saved:false};
const input={left:false,right:false,brake:false,turbo:false};
let best=0; try{ best=parseInt(localStorage.getItem('derby118_cra_best')||'0',10)||0; }catch(e){}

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
    // audio vero di Mat quando si sbatte contro un veicolo ("ahi che male")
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
  ['caMute1','caMute2'].forEach(id=>{ const b=$(id); b.textContent=m?'AUDIO NO':'AUDIO SÌ'; b.setAttribute('aria-pressed',String(m)); });
}
setMuted(AU.muted);

const toastBox=$('caToasts');
function toast(text,cls){
  while(toastBox.children.length>=2) toastBox.firstChild.remove();
  const d=document.createElement('div'); d.className='cr-toast '+(cls||''); d.textContent=text; toastBox.appendChild(d);
  setTimeout(()=>d.remove(),1450);
}
function flashHit(){ const f=$('caFlash'); f.classList.add('hit'); requestAnimationFrame(()=>requestAnimationFrame(()=>f.classList.remove('hit'))); }

// la radio della Centrale: un collega (con la sua faccia) che ti parla
let radioTm=0;
function radio(text,who){
  const { me, all } = crew();
  let op = who;
  if(!op){ const others=all.filter(([,f])=>!me||faceKeyOf(String(me.n).toUpperCase())!==faceKeyOf(String(f.n).toUpperCase())); const c=others.length?pick(others):null; op=c?{n:c[1].n,img:c[1].img}:{n:'CENTRALE',img:''}; }
  $('caRadioImg').src=op.img||''; $('caRadioImg').style.visibility=op.img?'visible':'hidden';
  $('caRadioWho').textContent='CENTRALE 118 · '+String(nickOf(op.n)).toUpperCase();
  $('caRadioTxt').textContent=text;
  $('caRadio').classList.add('on'); radioBeep();
  clearTimeout(radioTm); radioTm=setTimeout(()=>$('caRadio').classList.remove('on'),3800);
}
function setSign(sg){ SIGN=sg; if(!gantry.active) redrawSign(); }
function newCall(){
  G.leg='pick'; let p; do{ p=pick(PLACES); }while(p===G.place&&PLACES.length>1); G.place=p;
  setSign({kind:'pick',place:p}); gantry.gl.color.setHex(0xff9aa1);
  radio(pick(CALLS)(p.charAt(0)+p.slice(1).toLowerCase()));
}
function toHospital(){
  G.leg='hosp'; setSign({kind:'hosp',place:''}); gantry.gl.color.setHex(0x8fb8ff);
}

const hud={time:'',score:'',kmh:'',route:'',combo:'',hp:-1,low:null,leg:''};
function updateHud(){
  const tt=Math.max(0,G.time).toFixed(1); if(tt!==hud.time){ hud.time=tt; $('caTime').textContent=tt; }
  const low=G.time<10; if(low!==hud.low){ hud.low=low; $('caClock').classList.toggle('low',low); }
  const sc=String(Math.floor(G.score)); if(sc!==hud.score){ hud.score=sc; $('caScore').textContent=sc; }
  const k=String(Math.round(P.speed*3.6)); if(k!==hud.kmh){ hud.kmh=k; $('caKmh').textContent=k; }
  const cb=G.combo>1?'COMBO x'+G.combo:''; if(cb!==hud.combo){ hud.combo=cb; $('caCombo').textContent=cb; }
  const left=Math.max(0,Math.ceil((G.nextCP-G.dist)/10)*10); const rt=G.leg+left;
  if(rt!==hud.route){ hud.route=rt;
    $('caRouteTxt').innerHTML=G.leg==='pick'?'Paziente a <b>'+G.place+'</b> tra <b>'+left+'</b> m':'Ospedale di Stato tra <b>'+left+'</b> m';
    $('caRouteBar').classList.toggle('pick',G.leg==='pick'); }
  $('caRouteFill').style.width=(clamp((G.dist-G.cpStart)/(G.nextCP-G.cpStart),0,1)*100).toFixed(1)+'%';
  if(P.damage!==hud.hp){ hud.hp=P.damage; [...$('caHp').children].forEach((el,i)=>el.classList.toggle('lost',i>=3-P.damage)); }
  $('caTurboFill').style.width=(P.turbo*100).toFixed(1)+'%';
  $('caBT').classList.toggle('on',P.turboOn);
  const r=1-G.sirenCD/SIREN_CD; const bs=$('caBS'); bs.style.setProperty('--r',r.toFixed(3)); bs.classList.toggle('ready',G.sirenCD<=0);
}

function reset(){
  cars.forEach(retire); pickups.forEach(p=>{p.active=false;p.g.visible=false;}); gantry.active=false; gantry.g.visible=false;
  Object.assign(P,{x:0,vx:0,speed:24,turbo:.5,turboOn:false,damage:0,inv:0,top:0});
  Object.assign(G,{t:0,dist:0,score:0,time:40,combo:1,comboT:0,nears:0,hospitals:0,pickups:0,leg:'pick',place:'',nextCP:900,cpStart:0,sirenT:0,sirenCD:0,slow:1,overT:0,pickupT:5,spawnCD:1.2,lv:0,shake:0,reason:'',lastBeep:99,saved:false});
  for(const k in input) input[k]=false;
  document.querySelectorAll('#ca .cr-pad.on').forEach(b=>b.classList.remove('on'));
}
let wakeLock=null;
function startGame(again){
  // regole del Derby: spento / in turno; RIPARTI costa un gettone come gli altri giochi
  try { if(!gateOk()) return; } catch(e) {}
  if(again){ try { if(CRED>0){ CRED--; credTxt(); } else { toast('INSERISCI UN GETTONE','red'); try{ insertCoinHint(); }catch(e){} return; } } catch(e) {} }
  audioInit(); reset(); G.state='play';
  const { me } = crew();
  $('caDrvImg').src=me?faceSrc(me.n):''; $('caDrvName').textContent=me?'AUTISTA: '+String(nickOf(me.n)).toUpperCase():'';
  $('caMenu').hidden=true; $('caOver').hidden=true; $('caPause').hidden=true; $('caUi').hidden=false;
  if(document.activeElement) document.activeElement.blur();
  try { fsOn(); } catch(e) {}
  toast('CODICE ROSSO','red');
  newCall();
  blip(440,880,.25,'triangle',.15);
  try{ if(navigator.wakeLock) navigator.wakeLock.request('screen').then(w=>wakeLock=w).catch(()=>{}); }catch(e){}
}
function insertCoinHint(){ $('caDerbyMsg').textContent='Esci e inserisci un gettone nel Game Boy per ripartire.'; }
function endGame(reason){
  if(G.state!=='play') return;
  G.state='over'; G.reason=reason; G.overT=0; G.sirenT=0;
  if(reason==='time'){ blip(600,150,.8,'sawtooth',.18); } else { noiseHit(.9,500,.6); }
}
function showOver(){
  const sc=Math.floor(G.score); const isRecord=sc>best;
  if(isRecord){ best=sc; try{ localStorage.setItem('derby118_cra_best',String(best)); }catch(e){} }
  $('caOverEyebrow').textContent=G.reason==='time'?'FINE CORSA':'INCIDENTE';
  $('caOverTitle').textContent=G.reason==='time'?'Tempo scaduto':'Ambulanza fuori uso';
  $('caSScore').textContent=sc.toLocaleString('it-IT');
  $('caSDist').textContent=(G.dist/1000).toFixed(2).replace('.',',')+' km';
  $('caSHosp').textContent=G.hospitals; $('caSNear').textContent=G.nears;
  $('caSTop').textContent=Math.round(P.top*3.6)+' km/h';
  $('caRecord').hidden=!isRecord;
  $('caBestOver').innerHTML='Il tuo record: <b>'+best.toLocaleString('it-IT')+'</b> punti';
  // punti nella sfida autisti contro infermieri
  let msg='';
  if(!G.saved&&sc>0){ G.saved=true;
    try { const ok=!isOver()&&(!window.DC||DC.counts(6)); saveGame(6, Math.min(sc, MAX_SCORE[6]||60000), ok); const me=crew().me; msg=ok&&me?'+'+sc.toLocaleString('it-IT')+' punti per '+(me.t==='A'?'gli AUTISTI':'gli INFERMIERI'):''; } catch(e) {}
  }
  $('caDerbyMsg').textContent=msg;
  $('caUi').hidden=true; $('caOver').hidden=false;
  $('caRadio').classList.remove('on');
  if(wakeLock){ wakeLock.release().catch(()=>{}); wakeLock=null; }
}
function pauseGame(){ if(G.state!=='play') return; G.state='paused'; $('caPause').hidden=false; for(const k in input) input[k]=false; document.querySelectorAll('#ca .cr-pad.on').forEach(b=>b.classList.remove('on')); if(AU.ctx) AU.ctx.suspend(); }
function resumeGame(){ if(G.state!=='paused') return; G.state='play'; $('caPause').hidden=true; if(AU.ctx) AU.ctx.resume(); last=performance.now(); }
function toMenu(){ reset(); G.state='menu'; ['caOver','caPause','caUi','caErr'].forEach(id=>$(id).hidden=true); $('caMenu').hidden=false; updateBestMenu(); if(AU.ctx&&AU.ctx.state==='suspended') AU.ctx.resume(); }
function updateBestMenu(){ $('caBestMenu').innerHTML=best>0?'Il tuo record: <b>'+best.toLocaleString('it-IT')+'</b> punti':'Nessun record ancora. Fai il primo.'; }
function triggerSiren(){
  if(G.state!=='play'||G.sirenCD>0) return;
  G.sirenT=SIREN_DUR; G.sirenCD=SIREN_CD; cars.forEach(c=>c.yielded=false);
  toast('SIRENA','blue');
}
function crashVoice(){
  if(!AU.ctx||!AU.crashBuf) return; const t=AU.ctx.currentTime;
  if(AU.crashSrc){ try{AU.crashSrc.stop();}catch(e){} }
  const src=AU.ctx.createBufferSource(); src.buffer=AU.crashBuf; const g=AU.ctx.createGain(); g.gain.value=1.4;
  src.connect(g); g.connect(AU.master); src.start(t+0.05); AU.crashSrc=src;
}
function hit(c){
  P.damage++; P.inv=1.6; G.shake=1.1; G.combo=1; G.comboT=0;
  const side=Math.sign(c.x-P.x)||1;
  c.state='crashed'; c.vy=rand(5,8); c.vx=side*rand(4,8); c.speed=P.speed*0.92+4; c.spin=side*rand(2,5); c.spinX=rand(-2,2);
  c.blink.forEach(b=>b.material=BLINK_OFF);
  P.speed*=0.5; P.vx=-side*6;
  emit((c.x+P.x)/2,0.9,P_Z-1.5,28,1.3);
  noiseHit(.5,900,.55); blip(160,60,.3,'square',.2);
  flashHit(); crashVoice();
  if(P.damage>=3){ endGame('wreck'); setTimeout(()=>radio('Falco 31, mandiamo il carro attrezzi…'),300); }
  else { toast(P.damage===2?'MEZZO DANNEGGIATO':'URTO!','red'); if(P.damage===2) radio('Ma come guidi?! Attento al mezzo!'); }
}

const camPos=new THREE.Vector3(6,3,10), camLook=new THREE.Vector3(0,1.3,-4), tmpV=new THREE.Vector3(), tmpL=new THREE.Vector3();
// GIORNO E NOTTE AUTOMATICI (Mat 24/12): il cielo segue l'ora vera di San Marino (prova: ?ora=14)
const sunSpr=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xfff2c8,fog:false,depthWrite:false,blending:THREE.AdditiveBlending,transparent:true}));
sunSpr.scale.set(150,150,1); sunSpr.visible=false; scene.add(sunSpr);
function sunPos(date){
  const rad=PI/180, y0=Date.UTC(date.getUTCFullYear(),0,0), N=(date.getTime()-y0)/864e5;
  const decl=-23.44*Math.cos(2*PI/365*(N+10))*rad, lat=43.94*rad;
  const H=((date.getUTCHours()+date.getUTCMinutes()/60+12.46/15)-12)*15*rad;
  return Math.asin(Math.sin(lat)*Math.sin(decl)+Math.cos(lat)*Math.cos(decl)*Math.cos(H));
}
const mixC=(a,b,t)=>new THREE.Color(a).lerp(new THREE.Color(b),clamp(t,0,1));
const qsOra=(()=>{ try{ const v=new URLSearchParams(location.search).get('ora'); return v!==null&&v!==''?+v:null; }catch(e){ return null; } })();
function applyDayNight(){
  let now=new Date(); const fake=window.CRA_ORA!=null?window.CRA_ORA:qsOra;
  if(fake!=null&&!isNaN(fake)){ now=new Date(); now.setHours(Math.floor(fake),Math.round((fake%1)*60),0,0); }
  const deg=sunPos(now)*180/PI, d=clamp((deg+6)/14,0,1), dusk=clamp(1-Math.abs(deg-1)/7,0,1)*(deg>-6?1:0);
  if(DN.d!==undefined&&Math.abs(DN.d-d)<0.01&&Math.abs(DN.dusk-dusk)<0.01) return;
  DN.d=d; DN.dusk=dusk;
  const fog=mixC(FOG,0xb9cfe3,d).lerp(new THREE.Color(0xd9a07c),dusk*0.5);
  scene.fog.color.copy(fog); scene.fog.near=55+60*d; scene.fog.far=320+260*d;
  const top=mixC(0x04050b,0x3d7fd6,d).lerp(new THREE.Color(0x2a3d78),dusk*0.4), mid=mixC(0x1a1f36,0x8fbbe8,d).lerp(new THREE.Color(0xe08a5a),dusk*0.6);
  const x=skyCv.getContext('2d'), g=x.createLinearGradient(0,0,0,256);
  g.addColorStop(0,'#'+top.getHexString()); g.addColorStop(.36,'#'+mid.getHexString()); g.addColorStop(.43,'#'+fog.getHexString()); g.addColorStop(1,'#'+fog.getHexString());
  x.fillStyle=g; x.fillRect(0,0,4,256); skyTex.needsUpdate=true;
  hemi.color.copy(mixC(0x7080bb,0xd6e6ff,d)); hemi.groundColor.copy(mixC(0x1c1c16,0x5a5444,d)); hemi.intensity=(0.7+0.5*d)*PI;
  moonLight.color.copy(mixC(0xa8b6ff,0xfff0d8,d).lerp(new THREE.Color(0xffb070),dusk*0.6)); moonLight.intensity=(0.5+1.3*d)*PI;
  ground.material.color.copy(mixC(0x4a4a4a,0xffffff,d));
  if(titTex){ mtn.material.map=titTex; mtn.material.color.copy(mixC(0x3a4568,0xffffff,d).lerp(new THREE.Color(0xd9906a),dusk*0.35)); }
  else if(d>0.5){ if(!mtnDayTex) mtnDayTex=ctex(drawMtn(true)); mtn.material.map=mtnDayTex; } else mtn.material.map=mtnTex;
  mtn.material.needsUpdate=true;
  moon.visible=d<0.6; moon.material.transparent=true; moon.material.opacity=1-d/0.6; DN.stars.opacity=0.75*(1-d)*(1-d);
  sunSpr.visible=deg>-3; sunSpr.position.set(-260,80+Math.max(deg,0)*14,-640); sunSpr.material.color.copy(mixC(0xffa060,0xfff4d6,clamp(deg/15,0,1)));
  DN.houseM.forEach(m=>{ m.emissiveIntensity=1.1*(1-d)*(1-d); }); DN.heads.color.copy(mixC(0xffe2b0,0x8a8d94,d));
  DN.glow.opacity=1-d; DN.pools.opacity=0.5*(1-d); DN.spot.intensity=60*(1-d*0.9);
}
applyDayNight();
function update(dtReal){
  if((G.dnT=(G.dnT||0)-dtReal)<=0){ G.dnT=20; applyDayNight(); }
  if(G.state==='over'){ G.overT+=dtReal; G.slow=approach(G.slow,0.22,dtReal*2.2); if(G.overT>1.5&&$('caOver').hidden) showOver(); }
  const dt=dtReal*G.slow; G.t+=dt;
  const playing=G.state==='play';
  if(playing){
    const LV=lvl(); if(LV!==G.lv){ if(G.lv){ toast('LIVELLO '+LV,'amber'); blip(660,990,.2,'triangle',.12); } G.lv=LV; }
    const base=Math.min(32+G.dist/110,64)+2*(LV-1);
    let target=base; if(input.brake) target*=0.5;
    P.turboOn=input.turbo&&P.turbo>0.02;
    if(P.turboOn){ target+=24; P.turbo=Math.max(0,P.turbo-0.1*dt); } // Mat 21/12: il turbo dura il triplo (prima 0.3)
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
    const want=Math.min(5+Math.floor(G.dist/380),16)+Math.min(LV-1,6);
    if(G.spawnCD<=0&&active<want){ spawnCar(); G.spawnCD=Math.max(0.14,0.42-G.dist/25000-0.02*(LV-1)); }
    G.pickupT-=dt; if(G.pickupT<=0){ spawnPickup(); G.pickupT=rand(4.5,8); }
    if(!gantry.active&&G.nextCP-G.dist<330){ gantry.active=true; gantry.z=P_Z-(G.nextCP-G.dist); gantry.g.visible=true; }
    if(G.dist>=G.nextCP){
      G.cpStart=G.nextCP;
      if(G.leg==='pick'){
        // paziente a bordo: ora di corsa all'ospedale
        const bonus=Math.max(8,14-G.pickups); G.time+=bonus; G.pickups++; G.score+=250;
        G.nextCP+=900+G.hospitals*150;
        toast('PAZIENTE A BORDO','red'); toast('+'+bonus+' s  ·  +250','amber');
        blip(523,659,.15,'triangle',.18);
        setTimeout(()=>{ if(G.state==='play') radio(pick(['Paziente caricato, vai al Pronto Soccorso!','Ottimo! Ora dritto all\'Ospedale di Stato.','Il PS è avvisato, ti aspettano.'])); },700);
        toHospital();
      } else {
        const bonus=Math.max(10,22-G.hospitals*2); G.time+=bonus; G.hospitals++; G.score+=500;
        G.nextCP+=900+G.hospitals*150;
        toast('PAZIENTE CONSEGNATO','blue'); toast('+'+bonus+' s  ·  +500','amber');
        blip(523,523,.15,'triangle',.18); blip(784,784,.3,'triangle',.18,.15);
        setTimeout(()=>{ if(G.state==='play') newCall(); },1300);
        G.leg='wait';
      }
    }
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
      if(playing&&c.type!=='tractor'&&c.z<-60&&c.z>-230&&Math.abs(c.x-c.tx)<0.1&&Math.random()<0.12*(1+0.2*(lvl()-1))*dt){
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

  if(gantry.active){ gantry.z+=d; gantry.g.position.z=gantry.z; if(gantry.z>40){ gantry.active=false; gantry.g.visible=false; redrawSign(); } }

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
  amb.mL.color.setHex(ph?0x2f7dff:0x05102a); amb.mR.color.setHex(ph?0x05102a:0x2f7dff); amb.gL.opacity=amb.mL.color.b>0.5?0.95:0; amb.gR.opacity=amb.mR.color.b>0.5?0.95:0;
  amb.siren.color.setHex(0x2f6dff); amb.siren.intensity=(G.state==='over'?0.6:(G.sirenT>0?3.2:1.6))*14;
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
  if(G.state==='over'&&!$('caOver').hidden&&e.code==='Enter'){ e.preventDefault(); startGame(true); return; }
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
bindHold($('caBL'),'left'); bindHold($('caBR'),'right'); bindHold($('caBT'),'turbo');
$('caBS').addEventListener('pointerdown',e=>{ e.preventDefault(); triggerSiren(); });
$('ca').addEventListener('contextmenu',e=>e.preventDefault());
$('caStartBtn').addEventListener('click',()=>startGame(false));
$('caAgainBtn').addEventListener('click',()=>startGame(true));
$('caPauseBtn').addEventListener('click',pauseGame);
$('caResumeBtn').addEventListener('click',resumeGame);
$('caQuitBtn').addEventListener('click',()=>{ G.state='menu'; toMenu(); });
$('caMute1').addEventListener('click',()=>setMuted(!AU.muted));
$('caMute2').addEventListener('click',()=>setMuted(!AU.muted));

return {
  enter(){ running=true; DN.d=undefined; applyDayNight(); resize(); toMenu(); last=performance.now(); cancelAnimationFrame(rafId); rafId=requestAnimationFrame(frame); },
  leave(){ running=false; cancelAnimationFrame(rafId); if(G.state==='play'||G.state==='paused'){ G.state='menu'; } reset(); G.state='menu'; try{ if(AU.ctx) AU.ctx.suspend(); }catch(e){} if(wakeLock){ wakeLock.release().catch(()=>{}); wakeLock=null; } $('caRadio').classList.remove('on'); },
  // solo per le prove
  _t:{G,P,input,applyDayNight,DN,startGame,newCall,frame:(ms)=>{ update(ms/1000); renderer.render(scene,camera); }}
};
}

window.CRA = { open, close, on: false, get _t(){ return api && api._t; } };
})();
