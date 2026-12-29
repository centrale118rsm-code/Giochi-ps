// CODICE ROSSO — guida l'ambulanza in 3D sulla superstrada di San Marino (gioco 6 del Derby, 20/12)
// Nato dal vecchio "Codice Rosso" di Mat; ora con chiamate della Centrale (facce dei colleghi), paesi veri,
// prima prendi il paziente e poi lo porti all'Ospedale di Stato, punti nella sfida autisti contro infermieri.
(function(){
'use strict';
const $ = id => document.getElementById(id);
let THREE = null, built = false, inited = false, rafId = 0, api = null, ROADS = null, POSTI = null, QUOTE = null, PS1M = null, PS3M = null, PS3TX = null;

const CSS = `
#cr{position:fixed;inset:0;z-index:300;background:#0a0c13;color:#f2f0ea;font-family:'Saira Condensed','Arial Narrow','Roboto Condensed',sans-serif;overflow:hidden;touch-action:none;
  --night:#0a0c13;--ink:#f2f0ea;--dim:#9095a9;--red:#ff2f3c;--blue:#3d8bff;--amber:#ffb53f;--panel:rgba(14,16,26,.62);--line:rgba(242,240,234,.16);
  --display:'Saira Stencil One','Impact','Arial Black',sans-serif;--hud:'Saira Condensed','Arial Narrow','Roboto Condensed',sans-serif}
#cr.hide{display:none}
#cr [hidden]{display:none!important}
#cr *{box-sizing:border-box}
#cr canvas.cr-c{position:absolute;inset:0;width:100%;height:100%;display:block}
#cr button{font-family:var(--hud);cursor:pointer;border:0}
#cr .cr-ui{position:absolute;inset:0;isolation:isolate;display:flex;flex-direction:column;gap:10px;pointer-events:none;
  padding-left:max(16px, env(safe-area-inset-left,0px));padding-right:max(16px, env(safe-area-inset-right,0px));
  padding-block:calc(env(safe-area-inset-top,0px) + 12px) calc(env(safe-area-inset-bottom,0px) + 14px)}
#cr .cr-ui button{pointer-events:auto}
#cr .cr-ui::before{content:"";position:absolute;left:0;right:0;top:0;height:calc(env(safe-area-inset-top,0px) + 230px);background:linear-gradient(rgba(6,8,14,.62),rgba(6,8,14,.35) 60%,transparent);pointer-events:none;z-index:-1}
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
#cr .cr-sirbtn{width:52px;height:52px;border-color:rgba(61,139,255,.6);color:#9fc2ff}
#cr .cr-sirbtn svg{width:26px;height:26px}
#cr .cr-sirbtn.on{background:#1f5fd0;color:#fff;border-color:#fff;box-shadow:0 0 18px rgba(61,139,255,.9);animation:crSir .5s steps(2) infinite}
@keyframes crSir{50%{background:#c01d2a;box-shadow:0 0 18px rgba(255,47,60,.9)}}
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
#cr.inclina #crBL,#cr.inclina #crBR{display:none}
/* grafica PS3: scritte e pannelli come in PSRally, schermo libero al centro */
#cr.ps3{--hud:'Barlow Condensed','Arial Narrow',sans-serif;font-family:var(--hud)}
#cr.ps3 .cr-ui::before{height:120px;background:linear-gradient(rgba(6,10,18,.42),transparent)}
#cr.ps3 .cr-lbl,#cr.ps3 .cr-driver,#cr.ps3 .cr-speedo small{color:#fff;opacity:.82;letter-spacing:.12em;text-shadow:0 1px 4px rgba(0,0,0,.9)}
#cr.ps3 .cr-big{font-size:44px;line-height:.9;text-shadow:0 1px 3px rgba(0,0,0,.75),0 4px 16px rgba(0,0,0,.45)}
#cr.ps3 .cr-icon{background:linear-gradient(180deg,rgba(38,50,68,.78),rgba(10,16,26,.82));border-color:rgba(255,255,255,.3);box-shadow:inset 0 1px 0 rgba(255,255,255,.25),0 3px 10px rgba(0,0,0,.4)}
#cr.ps3 .cr-sirbtn.on{background:linear-gradient(180deg,#4a90ff,#1450b8);border-color:#cfe2ff}
#cr.ps3 .cr-routetxt{background:linear-gradient(180deg,rgba(20,30,46,.72),rgba(8,13,22,.78));border:1px solid rgba(255,255,255,.18);border-radius:7px;padding:4px 14px 5px;font-size:16px;letter-spacing:.03em}
#cr.ps3 .cr-routebar{height:5px;background:rgba(8,13,22,.6)}
#cr.ps3 .cr-pad{background:radial-gradient(circle at 50% 28%,rgba(255,255,255,.26),rgba(18,26,40,.58) 62%);border-color:rgba(255,255,255,.42);box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 5px 16px rgba(0,0,0,.4)}
#cr.ps3 .cr-pad.gas{background:radial-gradient(circle at 50% 26%,rgba(190,255,210,.42),rgba(16,82,44,.68) 64%);border-color:rgba(150,240,180,.85);color:#fff}
#cr.ps3 .cr-pad.brake{background:radial-gradient(circle at 50% 26%,rgba(255,190,190,.40),rgba(104,18,26,.68) 64%);border-color:rgba(255,150,155,.85);color:#fff}
#cr.ps3 .cr-pad.on{transform:scale(.93);filter:brightness(1.4)}
#cr.ps3 .cr-map{background:linear-gradient(180deg,rgba(18,28,42,.72),rgba(8,13,22,.8));border-color:rgba(255,255,255,.28);box-shadow:0 5px 18px rgba(0,0,0,.4)}
#cr.ps3 .cr-kmh{font-size:42px;line-height:.86}
#cr.ps3 .cr-speedo small.r{letter-spacing:0;padding:0 2px;font-size:9px;opacity:1}
@media (max-width:400px) and (orientation:portrait){#cr.ps3 .cr-pads,#cr.ps3 .cr-pg{gap:5px} #cr.ps3 .cr-pad{width:60px;height:60px} #cr.ps3 .cr-pad.gas{width:72px;height:72px} #cr.ps3 .cr-kmh{font-size:34px}}
#cr.ps3 .cr-racetag{bottom:calc(env(safe-area-inset-bottom,0px) + 250px)}
#cr.ps3 .cr-toast{font-family:var(--hud);font-weight:800;letter-spacing:.05em}
#cr.ps3 .cr-wheel{display:none}
#cr.ps3.dentro .cr-speedo{visibility:hidden}
#cr.ps3 .cr-go{font-family:var(--hud);font-weight:800;border-radius:8px;background:linear-gradient(180deg,#ff5a63,#c8121f);box-shadow:inset 0 1px 0 rgba(255,255,255,.45),0 8px 24px rgba(0,0,0,.45)}
#cr.ps3 .cr-ghost{border-radius:8px;border-color:rgba(255,255,255,.34);background:linear-gradient(180deg,rgba(52,68,92,.72),rgba(14,20,32,.8));box-shadow:inset 0 1px 0 rgba(255,255,255,.2)}
#cr .cr-ov:not(#crGar)>.cr-panel{margin-block:auto}
#cr .cr-ov{align-items:flex-start} #cr #crGar{align-items:flex-end}
@media (orientation:landscape) and (max-height:560px){
  #cr.ps3 #crMenu{justify-content:flex-start;background:linear-gradient(90deg,rgba(6,10,18,.86) 0%,rgba(6,10,18,.62) 42%,transparent 66%)}
  #cr.ps3 #crMenu .cr-panel{width:min(400px,50%);gap:10px}
  #cr.ps3 #crMenu h1{font-size:54px} #cr.ps3 #crMenu h1 span{display:inline}
  #cr.ps3 #crMenu .cr-row{order:1;gap:8px} #cr.ps3 #crMenu .cr-best{order:2} #cr.ps3 #crMenu .cr-lede,#cr.ps3 #crMenu .cr-howto{order:3;font-size:14px}
  #cr.ps3 #crMenu .cr-go{font-size:24px;padding:9px 26px 10px;flex-basis:100%} #cr.ps3 #crMenu .cr-ghost{font-size:14px;padding:9px 12px;letter-spacing:.05em}
}
@media (orientation:landscape){
  #cr.ps3 .cr-route{position:absolute;left:50%;top:calc(env(safe-area-inset-top,0px) + 10px);transform:translateX(-50%);width:min(340px,40vw)}
  #cr.ps3 .cr-ui::before{height:84px}
  #cr.ps3 .cr-speedo{position:absolute;left:calc(env(safe-area-inset-left,0px) + 18px);bottom:calc(env(safe-area-inset-bottom,0px) + 98px);text-align:left}
  #cr.ps3.inclina .cr-speedo{bottom:calc(env(safe-area-inset-bottom,0px) + 22px)}
  #cr.ps3 .cr-pads{justify-content:space-between}
  #cr.ps3.inclina .cr-pads{justify-content:flex-end}
  #cr.ps3.dentro .cr-map{visibility:hidden}
  #cr.ps3.dentro .cr-routetxt{display:none} #cr.ps3.dentro .cr-radio{top:14px}
  #cr.ps3 .cr-junc{left:172px;right:184px;bottom:calc(env(safe-area-inset-bottom,0px) + 18px)}
  #cr.ps3 .cr-racetag{bottom:calc(env(safe-area-inset-bottom,0px) + 84px)}
  #cr.ps3 .cr-osm{left:50%;transform:translateX(-50%)}
}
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
#cr .cr-ov.cr-soft{background:rgba(6,8,14,.72);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px)}
#cr .cr-load{position:absolute;left:50%;top:42%;transform:translateX(-50%);display:flex;flex-direction:column;gap:6px;align-items:center;pointer-events:none;font-weight:800;letter-spacing:.14em;font-size:14px;text-shadow:0 1px 8px #000}
#cr .cr-load i{display:block;width:180px;height:8px;border-radius:4px;background:rgba(255,255,255,.18);overflow:hidden}
#cr .cr-load b{display:block;height:100%;width:0;background:var(--red)}
#cr .cr-say{position:absolute;left:50%;top:calc(env(safe-area-inset-top,0px) + 250px);transform:translateX(-50%);width:min(320px,calc(100% - 24px));background:#fff;color:#14161c;border-radius:14px;padding:8px 12px;font-size:15px;font-weight:700;line-height:1.25;pointer-events:none;box-shadow:0 6px 20px rgba(0,0,0,.4)}
#cr .cr-say::after{content:"";position:absolute;left:30px;bottom:-9px;border:9px solid transparent;border-top-color:#fff;border-bottom:0}
#cr .cr-say .who{display:block;font-size:10px;letter-spacing:.16em;color:#c01d2a;font-weight:800}
#cr .cr-cnurse{margin:0;font-size:16px;line-height:1.35;color:#cfd6e6}
#cr .cr-q>span{display:block;font-weight:800;font-size:20px;margin-bottom:10px}
#cr .cr-opts{display:flex;flex-direction:column;gap:8px}
#cr .cr-opts button{pointer-events:auto;text-align:left;font:inherit;font-weight:700;font-size:16px;padding:12px 14px;border-radius:8px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.06);color:var(--ink)}
#cr .cr-opts button.ok{background:#1f7a3a;border-color:#7be09a} #cr .cr-opts button.no{background:#8a1b24;border-color:#ff8a92}
#cr .cr-cstep{font-size:12px;letter-spacing:.16em;color:var(--dim);font-weight:700}
#cr .cr-pag{display:flex;flex-direction:column;gap:8px}
#cr #crGar{align-items:flex-end;padding-top:0;background:linear-gradient(180deg,rgba(8,9,15,0) 0%,rgba(8,9,15,0) 34%,rgba(8,9,15,.9) 46%,rgba(8,9,15,.97) 100%)}
#cr #crGar .cr-panel{max-height:62vh;overflow-y:auto;padding-top:6px}
#cr .cr-garhd{display:flex;justify-content:space-between;align-items:baseline;gap:10px}
#cr .cr-cred{font-weight:800;font-size:18px;color:#ffd54a;white-space:nowrap}
#cr .cr-gar{display:flex;flex-direction:column;gap:10px}
#cr .cr-gar .ins{grid-column:1/3;display:flex;gap:6px;align-items:center;flex-wrap:wrap}
#cr .cr-gar .ins button{pointer-events:auto;font:inherit;font-weight:800;font-size:13px;min-width:34px;padding:6px 9px;border-radius:6px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.06);color:var(--ink)}
#cr .cr-gar .ins button.on{border-color:#ffd54a;background:rgba(255,213,74,.18)} #cr .cr-gar .ins button:disabled{opacity:.3}
#cr .cr-gar .ins .buy{margin-left:auto;border-color:#ffb300;color:#ffd54a}
#cr .cr-gar div{display:grid;grid-template-columns:1fr auto;gap:2px 10px;align-items:center;border-bottom:1px solid rgba(255,255,255,.12);padding-bottom:8px}
#cr .cr-gar b{font-size:19px} #cr .cr-gar small{grid-column:1/3;font-size:12px;color:var(--dim);font-weight:600}
#cr .cr-gar .lv{display:flex;gap:4px} #cr .cr-gar .lv i{width:26px;height:10px;border-radius:3px;background:rgba(255,255,255,.15)} #cr .cr-gar .lv i.on{background:linear-gradient(90deg,#ffb300,#ff6a00);box-shadow:0 0 8px rgba(255,160,0,.6)}
#cr .cr-liv{display:flex;gap:8px;flex-wrap:wrap}
#cr .cr-liv button{pointer-events:auto;font:inherit;font-weight:800;font-size:14px;padding:8px 12px;border-radius:6px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.06);color:var(--ink)}
#cr .cr-liv button.on{border-color:#ffd54a;box-shadow:0 0 10px rgba(255,213,74,.6)} #cr .cr-liv button:disabled{opacity:.35}
#cr .cr-racetag{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 150px);z-index:3;padding:7px 14px;border-radius:999px;background:rgba(10,12,20,.82);border:1px solid rgba(255,47,60,.55);font-weight:800;font-size:13px;letter-spacing:.1em;color:#ffd0d4;pointer-events:none;white-space:nowrap}
#cr .cr-racetag.me{border-color:#ffd54a;color:#ffd54a;background:rgba(60,40,0,.85)}
#cr .cr-racebtn{border-color:rgba(255,47,60,.6);color:#ffb3b9}
#cr .cr-lvtxt{font-size:13px;color:var(--dim);font-weight:600;line-height:1.35;min-height:2.6em}
#cr .cr-racelist{display:flex;flex-direction:column;gap:6px;min-height:40px}
#cr .cr-racelist div{display:flex;justify-content:space-between;padding:9px 12px;border:1px solid var(--line);border-radius:8px;font-weight:800;letter-spacing:.06em}
#cr .cr-racelist small{color:var(--dim);font-weight:700}
#cr .cr-online{position:absolute;left:12px;top:calc(env(safe-area-inset-top,0px) + 120px);font-size:11px;font-weight:800;letter-spacing:.12em;color:#9fc2ff;text-shadow:0 1px 6px #000;pointer-events:none;max-width:45%;line-height:1.35}
#cr .cr-pag div{display:flex;justify-content:space-between;align-items:center;font-size:18px;font-weight:700;border-bottom:1px solid rgba(255,255,255,.12);padding-bottom:6px}
#cr .cr-pag small{display:block;font-size:12px;color:var(--dim);font-weight:600}
#cr .cr-pag .st{color:#ffd54a;font-size:22px;letter-spacing:.08em} #cr .cr-pag .st i{color:rgba(255,255,255,.2);font-style:normal}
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
      <button class="cr-icon cr-sirbtn" id="crSirBtn" aria-label="Sirena" aria-pressed="false"><svg viewBox="0 0 24 24"><path d="M7 18v-6a5 5 0 0 1 10 0v6h1.5a1 1 0 0 1 1 1V21h-15v-2a1 1 0 0 1 1-1zM11 3h2v3h-2zM4.2 6.6l1.4-1.4 2.1 2.1-1.4 1.4zM16.3 7.3l2.1-2.1 1.4 1.4-2.1 2.1z"/></svg></button>
      <button class="cr-icon cr-vis" id="crVista" aria-label="Cambia visuale: da fuori o al volante" aria-pressed="false"><svg viewBox="0 0 24 24"><path d="M12 5C6 5 2 12 2 12s4 7 10 7 10-7 10-7-4-7-10-7zm0 11.5a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9zm0-2.2a2.3 2.3 0 1 0 0-4.6 2.3 2.3 0 0 0 0 4.6z"/></svg></button>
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
  <div class="cr-keys">↑ gas · ↓ freno e retromarcia · ← → volante · E sirena · P pausa</div>
  <div class="cr-osm">© OpenStreetMap contributors</div>
</div>

<div class="cr-ov" id="crMenu">
  <div class="cr-panel">
    <div class="cr-lightbar" aria-hidden="true"><i></i><i></i></div>
    <span class="cr-eyebrow">118 · SAN MARINO · SIMULATORE · STRADE VERE</span>
    <h1>Codice <span>Rosso</span></h1>
    <p class="cr-lede">Le vie vere di San Marino, con incroci e rotonde. La Centrale ti dà via e castello: parti dall'Ospedale di Stato e trovi la strada da solo, guardando i cartelli. Strada sbagliata = secondi persi. Poi riporta il paziente al Pronto Soccorso.</p>
    <dl class="cr-howto">
      <span class="cr-touch" style="display:contents">
        <dt>GAS</dt><dd>Tieni premuto per accelerare</dd>
        <dt>FRENO</dt><dd>Rallenta. Da fermo, tenuto premuto, va in retromarcia</dd>
        <dt>◀ ▶</dt><dd>Il volante: più lo tieni, più giri. Lascia e torna dritto. Con STERZO: INCLINA giri il telefono come un volante</dd>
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
      <button class="cr-go" id="crStartBtn">GIOCA DA SOLO</button>
      <button class="cr-ghost" id="crGarBtn">GARAGE</button>
      <button class="cr-ghost cr-racebtn" id="crRaceBtn">⚔ SFIDA ONLINE</button>
      <button class="cr-ghost" id="crMute1" aria-pressed="false">AUDIO SÌ</button>
      <button class="cr-ghost" id="crTilt1">STERZO: FRECCE</button>
      <button class="cr-ghost" id="crGfx1" >GRAFICA PS3</button>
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
      <button class="cr-ghost" id="crTilt2">STERZO: FRECCE</button>
      <button class="cr-ghost" id="crGfx2" >GRAFICA PS3</button>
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

<div class="cr-load" id="crLoad" hidden><span id="crLoadT">CARICO IL PAZIENTE…</span><i><b id="crLoadB"></b></i></div>
<div class="cr-say" id="crSay" hidden><span class="who" id="crSayWho">PAZIENTE</span><span id="crSayTxt"></span></div>

<div class="cr-ov cr-soft" id="crCons" hidden>
  <div class="cr-panel">
    <span class="cr-eyebrow">PRONTO SOCCORSO · OSPEDALE DI STATO</span>
    <h2>Le consegne</h2>
    <p class="cr-cnurse" id="crConsNurse"></p>
    <div class="cr-q"><span id="crConsQ"></span><div class="cr-opts" id="crConsOpts"></div></div>
    <span class="cr-cstep" id="crConsStep"></span>
  </div>
</div>

<div class="cr-ov cr-soft" id="crPag" hidden>
  <div class="cr-panel">
    <span class="cr-eyebrow">PAGELLA DELLA MISSIONE</span>
    <h2 id="crPagT">Paziente consegnato</h2>
    <div class="cr-pag" id="crPagRows"></div>
    <div class="cr-stat hero"><span>PUNTI MISSIONE</span><b id="crPagPts">0</b></div>
    <div class="cr-row"><button class="cr-go" id="crPagGo">PROSSIMA CHIAMATA</button></div>
  </div>
</div>

<div class="cr-ov" id="crGar" hidden>
  <div class="cr-panel">
    <div class="cr-garhd"><span class="cr-eyebrow">IL TUO GARAGE · <span id="crGarWho"></span></span><span class="cr-cred" id="crGarCr"></span></div>
    <p class="cr-cnurse" style="font-size:13px">Compra i pezzi con i crediti delle sfide (o trovali per strada: parcheggi, parchi, officine, distributori) e scegli cosa montare. Tutto resta salvato sul tuo nome.</p>
    <div class="cr-gar" id="crGarRows"></div>
    <span class="cr-eyebrow">LIVREA</span>
    <div class="cr-liv" id="crGarLiv"></div>
    <span class="cr-eyebrow">CERCHI</span>
    <div class="cr-liv" id="crGarRim"></div>
    <span class="cr-eyebrow">ASSETTO</span>
    <div class="cr-liv" id="crGarLow"></div>
    <div class="cr-row"><button class="cr-go" id="crGarClose">FATTO</button></div>
  </div>
</div>
<div class="cr-online" id="crOnline" hidden></div>
<div class="cr-racetag" id="crRaceTag" hidden></div>

<div class="cr-ov" id="crSolo" hidden>
  <div class="cr-panel">
    <span class="cr-eyebrow">DA SOLO · CONTRO IL COMPUTER</span>
    <h2>Chi arriva prima?</h2>
    <p class="cr-cnurse">Come la sfida online, ma contro le ambulanze del computer: tutti partite dal Pronto Soccorso verso la stessa chiamata. Chi carica il paziente e lo porta al Pronto Soccorso vince. Speronando chi ce l'ha glielo rubi, e loro possono rubarlo a te.</p>
    <span class="cr-eyebrow">DIFFICOLTÀ</span>
    <div class="cr-liv" id="crSoloLv"></div>
    <small class="cr-lvtxt" id="crSoloLvTxt"></small>
    <span class="cr-eyebrow">AVVERSARI</span>
    <div class="cr-liv" id="crSoloN"></div>
    <div class="cr-row"><button class="cr-go" id="crSoloGo">VIA!</button><button class="cr-ghost" id="crSoloClose">INDIETRO</button></div>
  </div>
</div>
<div class="cr-ov" id="crRace" hidden>
  <div class="cr-panel">
    <span class="cr-eyebrow">SFIDA ONLINE · CODICE ROSSO</span>
    <h2>Chi arriva prima?</h2>
    <p class="cr-cnurse">Tutti partite dal Pronto Soccorso verso la stessa chiamata. Il primo che si ferma accanto al paziente lo carica; vince chi lo porta al Pronto Soccorso. Gli altri possono <b>rubargli il paziente speronandolo</b>.</p>
    <div class="cr-racelist" id="crRaceList"></div>
    <span class="cr-eyebrow">DIFFICOLTÀ</span>
    <div class="cr-liv" id="crRaceLv"></div>
    <small class="cr-lvtxt" id="crRaceLvTxt"></small>
    <span class="cr-best" id="crRaceMsg"></span>
    <div class="cr-row">
      <button class="cr-go" id="crRaceGo">ENTRA</button>
      <button class="cr-ghost" id="crRaceClose">INDIETRO</button>
    </div>
  </div>
</div>
<div class="cr-ov" id="crRaceEnd" hidden>
  <div class="cr-panel">
    <span class="cr-eyebrow">SFIDA FINITA</span>
    <h2 id="crRaceWin">—</h2>
    <p class="cr-cnurse" id="crRaceWinTxt"></p>
    <div class="cr-row"><button class="cr-go" id="crRaceAgain">ALTRA SFIDA</button><button class="cr-ghost" id="crRaceOut">MENU</button></div>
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

// grafica PS3 (Mat 29/12): file a parte con le immagini di PSRally; se non arriva si gioca con quella leggera
let ps3P = null, OSPM = null, BORM = null, GENM = null;
function ps3Load() {
    if(PS3TX) return Promise.resolve(true);
    return ps3P || (ps3P = (async () => {
        try { const m = await import('./cr/ps3.js?v=3'); PS3TX = await m.carica(THREE, 8); PS3M = m; return true; }
        catch(e) { console.warn('ps3', e); ps3P = null; return false; }
    })());
}
async function open() {
    build();
    $('cr').classList.remove('hide'); $('home').classList.add('hide');
    window.CR.on = true;
    try { musicStop(); } catch(e) {}
    try { fsOn(); } catch(e) {}
    try { if(!THREE) THREE = await import('./lib/three.module.min.js'); }
    catch(e) { fail('Non riesco a caricare il motore 3D. Controlla la connessione e riprova.'); return; }
    // motore grafico "PlayStation 1" (file a parte): se non arriva si gioca con la grafica moderna
    const gfx3 = (() => { try { return (localStorage.getItem('derby118_cr_gfx3') || 'ps3') === 'ps3'; } catch(e) { return true; } })();
    const carico3 = gfx3 && !inited ? ps3Load() : null;   // si scarica insieme alle strade
    // l'Ospedale di Stato com'è davvero (foto di Mat 29/12): se il file non arriva resta la pianta semplice
    if(!OSPM) { try { OSPM = await import('./cr/ospedale.js?v=2'); } catch(e) { console.warn('ospedale', e); OSPM = {}; } }
    if(!BORM) { try { BORM = await import('./cr/bordi.js?v=2'); } catch(e) { console.warn('bordi', e); BORM = {}; } }
    if(!GENM) { try { GENM = await import('./cr/gente.js?v=1'); } catch(e) { console.warn('gente', e); GENM = {}; } }
    if(!PS1M) { try { PS1M = await import('./cr/ps1.js?v=3'); } catch(e) { console.warn('ps1', e); PS1M = {}; } }
    // le strade vere di San Marino (OpenStreetMap), scaricate una volta
    if(!ROADS) {
        $('crStartBtn').disabled = true; $('crStartBtn').textContent = 'CARICO LE STRADE…';
        try { const r = await fetch('strade-sm.json?v=3'); if(!r.ok) throw new Error(r.status); ROADS = await r.json(); }
        catch(e) { fail('Non riesco a scaricare le strade di San Marino. Controlla la connessione e riprova.'); return; }
        finally { $('crStartBtn').disabled = false; $('crStartBtn').textContent = 'GIOCA DA SOLO'; }
    }
    // insegne vere e posti dei pezzi rari (parcheggi, parchi, officine…): se mancano si gioca lo stesso
    // salite e discese vere (Mat 27/12): quote ogni 25 m; se mancano si gioca in piano
    if(!QUOTE) { try {
        const [j, b] = await Promise.all([fetch('quote-sm.json?v=1').then(r => r.json()), fetch('quote-sm.png?v=1').then(r => r.blob())]);
        const im = await createImageBitmap(b, {colorSpaceConversion: 'none', premultiplyAlpha: 'none'});
        const c = document.createElement('canvas'); c.width = j.w; c.height = j.h; const x = c.getContext('2d', {willReadFrequently: true}); x.drawImage(im, 0, 0);
        const d = x.getImageData(0, 0, j.w, j.h).data, z = new Float32Array(j.w * j.h);
        for(let i = 0; i < z.length; i++) z[i] = (d[4*i] * 256 + d[4*i+1]) / 10;
        QUOTE = Object.assign(j, {z});
    } catch(e) { console.warn('quote', e); QUOTE = {}; } }
    if(!POSTI) { try { const r = await fetch('posti-sm.json?v=1'); POSTI = r.ok ? await r.json() : {p:[],l:[]}; } catch(e) { POSTI = {p:[],l:[]}; } }
    if(carico3) { $('crStartBtn').disabled = true; $('crStartBtn').textContent = 'CARICO LA GRAFICA…'; await carico3; $('crStartBtn').disabled = false; $('crStartBtn').textContent = 'GIOCA DA SOLO'; }
    if(!window.CR.on) return;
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

// i pazienti (Mat 20/12: "quando arrivo sul target c'è il paziente, a volte cose comiche")
// call = radio della Centrale, say = cosa dice quando lo carichi, chi/cosa/par = consegne giuste per l'infermiere
const SCENES = [
  {id:'nonna', call:'Nonna con dolore allo stomaco dopo la sagra.', say:'«Ne ho mangiate solo tre… di piadine. Col salame.»', who:'Donna di 84 anni, lucida', what:'Dolore addominale dopo un pasto abbondante', par:'PA 150/90 · FC 96 · SpO2 97%'},
  {id:'babbo', call:'Babbo Natale caduto dal tetto! Polso dolorante.', say:'«Il camino era più stretto dell\'anno scorso. Ho le renne parcheggiate in doppia fila.»', who:'Uomo di 70 anni (dice di averne 1.750), barba bianca', what:'Caduta da 2 metri, sospetta frattura del polso', par:'PA 135/85 · FC 88 · SpO2 98%'},
  {id:'turista', call:'Turista svenuto dopo 300 scalini.', say:'«Ho fatto la salita per un selfie. Il selfie è venuto mosso.»', who:'Uomo di 45 anni, turista tedesco', what:'Lipotimia sotto sforzo, si è ripreso', par:'PA 100/60 · FC 110 · SpO2 98%'},
  {id:'pigiama', call:'Uomo in pigiama, si è chiuso fuori di casa ed è scivolato.', say:'«Il gatto ha chiuso la porta. Lo giuro, è stato il gatto.»', who:'Uomo di 58 anni, in pigiama, con un gatto', what:'Scivolato sul ghiaccio, dolore alla caviglia', par:'PA 130/80 · FC 84 · SpO2 99%'},
  {id:'ciclista', call:'Ciclista a terra in salita, si tiene la gamba.', say:'«Mi ha superato un trattore. In salita. Non mi riprenderò mai.»', who:'Uomo di 39 anni, ciclista con casco', what:'Caduta dalla bici, escoriazioni e dolore al ginocchio', par:'PA 125/75 · FC 102 · SpO2 99%'},
  {id:'sposo', call:'Sposo svenuto al matrimonio!', say:'«Ha detto sì… e poi ha visto il conto del ristorante.»', who:'Uomo di 32 anni, in abito da sposo', what:'Svenimento per emozione, nessun trauma', par:'PA 105/65 · FC 92 · SpO2 98%'},
  {id:'dolore', call:'Dolore toracico, codice rosso!', say:'«Mi stringe qui, nel petto… e mi manca un po\' l\'aria.»', who:'Uomo di 62 anni, iperteso', what:'Dolore toracico da 30 minuti, sudato', par:'PA 160/95 · FC 104 · SpO2 94% · ECG fatto'},
];
const FUNNY_PAR=['PA 300/10 · FC 7 · SpO2 140%','Non ho misurato niente, ma sembrava contento','PA "bella" · FC "veloce" · SpO2 "ok"'];
const NURSE_OK=['Perfetto, consegne chiare. Lo prendo io!','Grazie, così si lavora. Box 3 libero.','Ottimo! Glielo dico al medico subito.'];
const NURSE_KO=['Mmm… ricontrolliamo insieme, va.','Ma sei sicuro? Scrivo "da verificare".','Va bene… dopo ne parliamo davanti a un caffè.'];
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
// Mat 27/12 "rotonde fatte tutte bene": ogni rotonda chiusa diventa un cerchio vero (centro e raggio medi dei dati),
// i suoi incroci si spostano sul cerchio e ogni pezzo è un arco in senso antiorario
if(!R._rb){ R._rb=true; R._rings=[];
  const ks=[]; R.E.forEach((e,k)=>{ if(e[3]&2) ks.push(k); });
  const par=new Map(), f=x=>{ while(par.get(x)!==x){ par.set(x,par.get(par.get(x))); x=par.get(x); } return x; };
  ks.forEach(k=>{ const e=R.E[k]; for(const n of [e[0],e[1]]) if(!par.has(n)) par.set(n,n); par.set(f(e[0]),f(e[1])); });
  const grp=new Map(); ks.forEach(k=>{ const r=f(R.E[k][0]); if(!grp.has(r)) grp.set(r,[]); grp.get(r).push(k); });
  const ptsOf=e=>{ const q=[[NX[e[0]],NY[e[0]]]], m=e[5]||[]; for(let i=0;i<m.length;i+=2) q.push([m[i]/10,m[i+1]/10]); q.push([NX[e[1]],NY[e[1]]]); return q; };
  grp.forEach(g=>{
    let sx=0, sy=0, n=0; g.forEach(k=>ptsOf(R.E[k]).forEach(p=>{ sx+=p[0]; sy+=p[1]; n++; })); const cx=sx/n, cy=sy/n;
    let rs=0, r2=0; g.forEach(k=>ptsOf(R.E[k]).forEach(p=>{ const d=Math.hypot(p[0]-cx,p[1]-cy); rs+=d; r2+=d*d; })); const r=rs/n, sd=Math.sqrt(Math.max(0,r2/n-r*r));
    if(r<5||r>70||sd/r>0.3) return;
    // anello chiuso? ogni nodo deve avere un pezzo che entra e uno che esce
    const deg=new Map(); g.forEach(k=>{ const e=R.E[k]; deg.set(e[0],(deg.get(e[0])||0)+1); deg.set(e[1],(deg.get(e[1])||0)+1); });
    for(const v of deg.values()) if(v%2) return;
    g.forEach(k=>{ const e=R.E[k], q=ptsOf(e); let A=0; for(let i=0;i<q.length;i++){ const j=(i+1)%q.length; A+=q[i][0]*q[j][1]-q[j][0]*q[i][1]; } if(A<-4){ const t=e[0]; e[0]=e[1]; e[1]=t; } });
    R._rings.push({cx,cy,r,k:g[0],ks:g});
    const nodes=new Set(); g.forEach(k=>{ nodes.add(R.E[k][0]); nodes.add(R.E[k][1]); });
    nodes.forEach(v=>{ const a=Math.atan2(NY[v]-cy,NX[v]-cx); NX[v]=cx+Math.cos(a)*r; NY[v]=cy+Math.sin(a)*r; });
    g.forEach(k=>{ const e=R.E[k], ta=Math.atan2(NY[e[0]]-cy,NX[e[0]]-cx), tb=Math.atan2(NY[e[1]]-cy,NX[e[1]]-cx);
      let sw=tb-ta; while(sw<=0.02) sw+=2*PI; if(e[0]===e[1]) sw=2*PI;
      const m=Math.max(2,Math.ceil(sw*r/2.5)), mid=[]; for(let i=1;i<m;i++){ const t=ta+sw*i/m; mid.push(Math.round((cx+Math.cos(t)*r)*10),Math.round((cy+Math.sin(t)*r)*10)); }
      e[5]=mid; });
  });
}
const EN=R.E.length, EA=new Int32Array(EN), EB=new Int32Array(EN), ECLS=new Uint8Array(EN), EFL=new Uint8Array(EN), ENM=new Int32Array(EN);
const EPT=new Array(EN), ECU=new Array(EN), ELEN=new Float32Array(EN), EBB=new Float32Array(EN*4);
const OUT=[], INC=[]; for(let i=0;i<NN;i++){ OUT.push([]); INC.push([]); }
R.E.forEach((e,k)=>{
  let a=e[0], b=e[1], mid=e[5]||[];
  // Mat 27/12: niente contromano nelle rotonde. Qualche pezzo di rotonda nei dati gira in senso orario: lo si rigira
  if(e[3]&2){ const q=[NX[a],NY[a]]; for(let i=0;i<mid.length;i++) q.push(mid[i]/10); q.push(NX[b],NY[b]); const m=q.length>>1; let A=0;
    for(let i=0;i<m;i++){ const j=(i+1)%m; A+=q[2*i]*q[2*j+1]-q[2*j]*q[2*i+1]; }
    if(A<-4){ [a,b]=[b,a]; const r=[]; for(let i=mid.length-2;i>=0;i-=2) r.push(mid[i],mid[i+1]); mid=r; } }
  EA[k]=a; EB[k]=b; ECLS[k]=e[2]; EFL[k]=e[3]; ENM[k]=e[4];
  // curve arrotondate: smussa gli spigoli della via (Chaikin, 2 passate), gli incroci restano dove sono
  let q=[NX[a],NY[a]]; for(let i=0;i<mid.length;i++) q.push(mid[i]/10); q.push(NX[b],NY[b]);
  for(let it=0;it<3&&q.length>4;it++){ const o=[q[0],q[1]]; const m=q.length>>1;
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
// ══ salite e discese vere di San Marino (Mat 27/12): quote ogni 25 m (quote-sm.png), in metri sopra l'origine ══
const QZ=QUOTE&&QUOTE.z?QUOTE:null;
// Mat 28/12 "le strade non sono omogenee": le quote ogni 25 m hanno gobbe e gradini; si lisciano (circa 35 m) una volta sola,
// così strade e prato seguono la stessa superficie morbida e le salite vere restano
if(QZ&&!QZ._sm){ const w=QZ.w, h=QZ.h; let a=Float32Array.from(QZ.z), b=new Float32Array(w*h);
  for(let it=0;it<4;it++){ for(let j=0;j<h;j++) for(let i=0;i<w;i++){ const q=j*w+i; b[q]=(a[i?q-1:q]+2*a[q]+a[i<w-1?q+1:q])/4; }
    for(let j=0;j<h;j++) for(let i=0;i<w;i++){ const q=j*w+i; a[q]=(b[j?q-w:q]+2*b[q]+b[j<h-1?q+w:q])/4; } }
  QZ.z=a; QZ._sm=true; }
const HT0=(x,y)=>{ if(!QZ) return 0; let fx=(x-QZ.x0)/QZ.d, fy=(QZ.y1-y)/QZ.d; fx=Math.max(0,Math.min(QZ.w-1.001,fx)); fy=Math.max(0,Math.min(QZ.h-1.001,fy));
  const i=fx|0, j=fy|0, ax=fx-i, ay=fy-j, w=QZ.w, z=QZ.z, a=j*w+i; return (z[a]*(1-ax)+z[a+1]*ax)*(1-ay)+(z[a+w]*(1-ax)+z[a+w+1]*ax)*ay; };
const ZB=HT0(0,0), HT=(x,y)=>HT0(x,y)-ZB;
const NZ=new Float32Array(NN); for(let i=0;i<NN;i++) NZ[i]=HT(NX[i],NY[i]);
// le quote ogni 25 m non vedono i tornanti: nessuna via oltre il 19% tra un incrocio e l'altro (le salite vere di San Marino arrivano lì)
const GMAX=0.19;
for(let it=0;it<60;it++){ let ch=0; for(let k=0;k<EN;k++){ const a=EA[k], b=EB[k], L=ELEN[k], d=NZ[b]-NZ[a], mx=GMAX*L; if(Math.abs(d)>mx){ const e=(Math.abs(d)-mx)/2*Math.sign(d); NZ[a]+=e; NZ[b]-=e; ch++; } } if(!ch) break; }
// profilo di ogni via: quota vera lisciata su ~25 m (niente gobbe), ponti e gallerie in linea retta tra i due capi
const EZ=new Array(EN);
for(let k=0;k<EN;k++){ const p=EPT[k], cu=ECU[k], n=cu.length, L=cu[n-1]||1, za=NZ[EA[k]], zb=NZ[EB[k]], z=new Float32Array(n);
  if(EFL[k]&12){ for(let i=0;i<n;i++) z[i]=za+(zb-za)*cu[i]/L; }
  else { const raw=new Float32Array(n); for(let i=0;i<n;i++) raw[i]=HT(p[2*i],p[2*i+1]);
    const RW=(EFL[k]&2)?0:Math.min(25,L/3);
    for(let i=0;i<n;i++){ if(RW<=0){ z[i]=raw[i]; continue; } let sw=0, sz=0; for(let j=0;j<n;j++){ const d=Math.abs(cu[j]-cu[i]); if(d>=RW) continue; const w=1-d/RW; sw+=w; sz+=w*raw[j]; } z[i]=sz/sw; }
    const e0=za-z[0], e1=zb-z[n-1]; for(let i=0;i<n;i++){ const t=cu[i]/L; z[i]+=e0*(1-t)+e1*t; }
    if(!(EFL[k]&2)){ const g=GMAX*1.1; for(let i=1;i<n;i++){ const ds=cu[i]-cu[i-1]; z[i]=Math.max(z[i-1]-g*ds,Math.min(z[i-1]+g*ds,z[i])); }
      z[n-1]=zb; for(let i=n-2;i>0;i--){ const ds=cu[i+1]-cu[i]; z[i]=Math.max(z[i+1]-g*ds,Math.min(z[i+1]+g*ds,z[i])); } z[0]=za; } }
  EZ[k]=z; }
const WID=[19,13,12,10.5,9,7];              // larghezza della carreggiata per classe (Mat 27/12: strade più grandi, prima 15/9,5/8,5/7,5/6,5/5)
const SPD=[30,25,21,18,14,10];               // velocità di crociera dell'ambulanza (m/s)
const ONEW=k=>(EFL[k]&3)===1;                // senso unico (carreggiata separata), non rotonda
// larghezza uguale per tutta la via: vale la classe più lunga tra i pezzi con lo stesso nome (Mat 28/12: strade omogenee)
const ECW=(()=>{ const c=Uint8Array.from(ECLS), T=new Map(); for(let k=0;k<EN;k++){ if(ENM[k]<0||EFL[k]&2||ECLS[k]===0||ECLS[k]===5) continue; let t=T.get(ENM[k]); if(!t) T.set(ENM[k],t=new Float64Array(6)); t[ECLS[k]]+=ELEN[k]; }
  for(let k=0;k<EN;k++){ const t=T.get(ENM[k]); if(!t||EFL[k]&2||ECLS[k]===0||ECLS[k]===5) continue; let b=ECLS[k]; for(let i=1;i<5;i++) if(t[i]>t[b]) b=i; c[k]=b; } return c; })();
const EW=k=>WID[ECW[k]]*(ONEW(k)?0.62:(EFL[k]&2)?0.72:1);    // larghezza disegnata e guidabile
// Mat 28/12 "un groviglio di strade": dove due vie si scavalcano davvero (ponte o galleria nei dati) devono stare a quote diverse.
// Il ponte sale e la via sotto scende, con rampe dolci (8%) che continuano anche sulle strade collegate.
let fineEdge=null;
const DECK=[];   // campate dei ponti: {k tratto sopra, s0, s1, hw, z}
{ const lev=k=>EFL[k]&8?2:EFL[k]&4?0:1, GAP=5.8, SLP=0.08, FLAT=12, CR=[];
  const sp=[]; for(let k=0;k<EN;k++) if(EFL[k]&12) sp.push(k);
  for(const k of sp) for(let l=0;l<EN;l++){ if(lev(l)===lev(k)||(EFL[l]&12&&l<k)||EBB[4*l]>EBB[4*k+2]||EBB[4*l+2]<EBB[4*k]||EBB[4*l+1]>EBB[4*k+3]||EBB[4*l+3]<EBB[4*k+1]) continue;
    const p=EPT[k], q=EPT[l], c=ECU[k], e=ECU[l];
    for(let i=0;i+1<c.length;i++) for(let j=0;j+1<e.length;j++){ const ax=p[2*i],ay=p[2*i+1],ux=p[2*i+2]-ax,uy=p[2*i+3]-ay, bx=q[2*j],by=q[2*j+1],vx=q[2*j+2]-bx,vy=q[2*j+3]-by, D=ux*vy-uy*vx; if(Math.abs(D)<1e-9) continue;
      const t=((bx-ax)*vy-(by-ay)*vx)/D, w=((bx-ax)*uy-(by-ay)*ux)/D; if(t<0||t>1||w<0||w>1) continue;
      const sk=c[i]+t*(c[i+1]-c[i]), sl=e[j]+w*(e[j+1]-e[j]);
      const share=[EA[k],EB[k]].some(n=>(n===EA[l]&&sl<8)||(n===EB[l]&&ELEN[l]-sl<8)); if(share) continue;   // si toccano già in un incrocio
      const sn=Math.max(0.35,Math.abs(D)/((Math.hypot(ux,uy)*Math.hypot(vx,vy))||1));
      CR.push(lev(k)>lev(l)?{u:k,su:sk,d:l,sd:sl,sn}:{u:l,su:sl,d:k,sd:sk,sn}); } }
  // più punti sui tratti vicini agli scavalchi, altrimenti la rampa non si può piegare
  const zAt=(k,s)=>{ const c=ECU[k], z=EZ[k]; let i=0; while(i<c.length-2&&c[i+1]<s) i++; return z[i]+(z[i+1]-z[i])*Math.max(0,Math.min(1,(s-c[i])/((c[i+1]-c[i])||1e-6))); };
  const fine=new Set(); fineEdge=k=>{ if(fine.has(k)) return; fine.add(k); const p=EPT[k], c=ECU[k], z=EZ[k], P=[p[0],p[1]], C=[0], Z=[z[0]];
    for(let i=1;i<c.length;i++){ const m=Math.max(1,Math.ceil((c[i]-c[i-1])/5)); for(let q=1;q<=m;q++){ const t=q/m; P.push(p[2*i-2]+(p[2*i]-p[2*i-2])*t,p[2*i-1]+(p[2*i+1]-p[2*i-1])*t); C.push(c[i-1]+(c[i]-c[i-1])*t); Z.push(z[i-1]+(z[i]-z[i-1])*t); } }
    EPT[k]=Float32Array.from(P); ECU[k]=Float32Array.from(C); EZ[k]=Float32Array.from(Z); };
  const lift=(list)=>{ // list: [tratto, s, quanto]; la quota extra cala con la distanza lungo le strade
    const F=(d,h)=>Math.max(0,h-Math.max(0,d-FLAT)*SLP), nd=new Map(), hd=[], ed=new Map();
    const put=(n,h)=>{ if(h>0.02&&h>(nd.get(n)||0)){ nd.set(n,h); hd.push([h,n]); } };
    for(const [k,s0,h] of list){ if(!ed.has(k)) ed.set(k,[]); ed.get(k).push([s0,h]); put(EA[k],F(s0,h)); put(EB[k],F(ELEN[k]-s0,h)); }
    while(hd.length){ let b=0; for(let i=1;i<hd.length;i++) if(hd[i][0]>hd[b][0]) b=i; const [h,n]=hd.splice(b,1)[0]; if(h<nd.get(n)) continue;
      for(const de of OUT[n].concat(INC[n])){ const k=de>>1, m=EA[k]===n?EB[k]:EA[k]; put(m,h-ELEN[k]*SLP); } }
    const touch=new Set(ed.keys()); nd.forEach((h,n)=>{ for(const de of OUT[n].concat(INC[n])) touch.add(de>>1); });
    return {nd,ed,touch,F,off:(k,s)=>{ let h=Math.max((nd.get(EA[k])||0)-s*SLP,(nd.get(EB[k])||0)-(ELEN[k]-s)*SLP,0); for(const [s0,h0] of ed.get(k)||[]) h=Math.max(h,F(Math.abs(s-s0),h0)); return h; }}; };
  for(let it=0;it<4;it++){ const up=[], dn=[];
    for(const c of CR){ const need=GAP-(zAt(c.u,c.su)-zAt(c.d,c.sd)); if(need<0.15) continue; const br=EFL[c.u]&8?(EFL[c.d]&4?0.5:0.6):0; up.push([c.u,c.su,need*br]); dn.push([c.d,c.sd,need*(1-br)]); }
    if(!up.length) break;
    const U=lift(up), D=lift(dn); new Set([...U.touch,...D.touch]).forEach(k=>{ fineEdge(k); const c=ECU[k], z=EZ[k]; for(let i=0;i<c.length;i++) z[i]+=U.off(k,c[i])-D.off(k,c[i]); });
    U.nd.forEach((h,n)=>{ NZ[n]+=h; }); D.nd.forEach((h,n)=>{ NZ[n]-=h; }); }
  for(const c of CR){ const hu=EW(c.u)/2, hd=EW(c.d)/2, h=Math.min(34,(hd+hu*Math.sqrt(1-c.sn*c.sn))/c.sn+1.5); fineEdge(c.u); DECK.push({k:c.u,s0:Math.max(0,c.su-h),s1:Math.min(ELEN[c.u],c.su+h),hw:hu,gap:zAt(c.u,c.su)-zAt(c.d,c.sd),d:c.d,sc:c.su,sd:c.sd}); }
  // Mat 28/12 "in quasi tutte le vie sprofonda": due vie che si toccano di fianco devono stare alla stessa quota,
  // altrimenti l'asfalto di quella più alta copre l'altra. Si avvicinano metà per una, con rampe dolci.
  const cell=24, pr=new Set(CR.map(c=>c.u*EN+c.d).concat(CR.map(c=>c.d*EN+c.u)));
  const CX=CR.map(c=>{ const q=ECU[c.u], p=EPT[c.u]; let i=0; while(i<q.length-1&&q[i]<c.su) i++; return [p[2*i],p[2*i+1]]; });   // vicino a un ponte le quote diverse sono volute
  const zS=(k,s)=>{ const c=ECU[k], z=EZ[k]; let lo=0, hi=c.length-1; while(hi-lo>1){ const m=(lo+hi)>>1; if(c[m]<=s) lo=m; else hi=m; } return z[lo]+(z[hi]-z[lo])*Math.max(0,Math.min(1,(s-c[lo])/((c[hi]-c[lo])||1e-6))); };
  const GR=new Map(); for(let k=0;k<EN;k++){ const p=EPT[k], w=EW(k)/2+10.1; for(let i=0;i+3<p.length;i+=2) for(let a=Math.floor((Math.min(p[i],p[i+2])-w)/cell);a<=Math.floor((Math.max(p[i],p[i+2])+w)/cell);a++) for(let b=Math.floor((Math.min(p[i+1],p[i+3])-w)/cell);b<=Math.floor((Math.max(p[i+1],p[i+3])+w)/cell);b++){ const q=a*100003+b; let l=GR.get(q); if(!l) GR.set(q,l=[]); l.push(k,p[i],p[i+1],p[i+2]-p[i],p[i+3]-p[i+1],ECU[k][i>>1]); } }
  // le vie che toccano il punto (x,y) della via k: coppie [via, metri dall'inizio]
  const links=(k,x,y)=>{ const l=GR.get(Math.floor(x/cell)*100003+Math.floor(y/cell)); if(!l) return null; let r=null; const h=EW(k)/2+0.6;
    for(let q=0;q<l.length;q+=6){ const m=l[q]; if(m===k) continue; const w=h+EW(m)/2, ax=l[q+1]-x, ay=l[q+2]-y, dx=l[q+3], dy=l[q+4], l2=dx*dx+dy*dy||1e-9; let t=-(ax*dx+ay*dy)/l2; t=t<0?0:t>1?1:t; const ex=ax+dx*t, ey=ay+dy*t, d=ex*ex+ey*ey; if(d>w*w||pr.has(k*EN+m)) continue;
      if(!r) r=new Map(); const o=r.get(m); if(!o||d<o[0]) r.set(m,[d,l[q+5]+t*Math.sqrt(l2)]); }
    if(!r) return null; const out=[]; r.forEach((v,m)=>out.push(m,v[1])); out.br=CX.some(c=>Math.abs(c[0]-x)<70&&Math.abs(c[1]-y)<70); return out; };
  const pullL=(L,z)=>{ let r=0; if(L) for(let q=0;q<L.length;q+=2){ const e=zS(L[q],L[q+1])-z; if(Math.abs(e)>Math.abs(r)&&!(L.br&&Math.abs(e)>2)) r=e; } return r; };
  const todo=new Set(), LK=new Map();
  for(let k=0;k<EN;k++){ const c=ECU[k], p=EPT[k]; let hit=false; for(let i=0;i+1<c.length&&!hit;i++){ const m=Math.max(1,Math.ceil((c[i+1]-c[i])/5)); for(let q=0;q<m;q++){ const t=(q+0.5)/m; if(Math.abs(pullL(links(k,p[2*i]+(p[2*i+2]-p[2*i])*t,p[2*i+1]+(p[2*i+3]-p[2*i+1])*t),EZ[k][i]+(EZ[k][i+1]-EZ[k][i])*t))>0.12){ hit=true; break; } } } if(hit) todo.add(k); }
  todo.forEach(k=>{ fineEdge(k); const p=EPT[k], S=ECU[k]; const l=[]; for(let i=0;i<S.length;i++) l.push(links(k,p[2*i],p[2*i+1])); LK.set(k,l); });
  for(let it=0;it<10;it++){ const OF=new Map(), nu=new Map();
    for(const [k,lk] of LK){ const c=ECU[k], z=EZ[k], n=c.length, up=new Float32Array(n), dn=new Float32Array(n); for(let i=0;i<n;i++){ const e=pullL(lk[i],z[i])*0.5; if(e>0.03) up[i]=e; else if(e<-0.03) dn[i]=-e; }
      for(const a of [up,dn]){ for(let i=1;i<n;i++) a[i]=Math.max(a[i],a[i-1]-(c[i]-c[i-1])*0.06); for(let i=n-2;i>=0;i--) a[i]=Math.max(a[i],a[i+1]-(c[i+1]-c[i])*0.06); }
      const o=new Float32Array(n); for(let i=0;i<n;i++) o[i]=up[i]-dn[i]; OF.set(k,o); for(const [v,e] of [[EA[k],o[0]],[EB[k],o[n-1]]]) if(e){ const q=nu.get(v)||[0,0]; q[0]+=e; q[1]++; nu.set(v,q); } }
    OF.forEach((o,k)=>{ const z=EZ[k]; for(let i=0;i<z.length;i++) z[i]+=o[i]; });
    // l'incrocio in fondo si sposta uguale per tutte le vie che ci arrivano
    const tk=new Set(); nu.forEach((q,v)=>{ NZ[v]+=q[0]/q[1]; for(const de of OUT[v].concat(INC[v])) tk.add(de>>1); });
    for(const k of new Set([...tk,...todo])){ fineEdge(k); const c=ECU[k], z=EZ[k], n=c.length, L=c[n-1]||1, R=Math.min(40,L), a=NZ[EA[k]]-z[0], b=NZ[EB[k]]-z[n-1]; for(let i=0;i<n;i++) z[i]+=a*Math.max(0,1-c[i]/R)+b*Math.max(0,1-(L-c[i])/R); }
    tk.forEach(k=>todo.add(k));
    // niente gradini: pendenze entro il massimo, spostando gli incroci quanto basta
    for(let r=0;r<20;r++){ let ch=0; for(const k of todo){ if(EFL[k]&12) continue; const a=EA[k], b=EB[k], d=NZ[b]-NZ[a], mx=GMAX*ELEN[k]; if(a!==b&&Math.abs(d)>mx+0.01){ const e=(Math.abs(d)-mx)/2*Math.sign(d); NZ[a]+=e; NZ[b]-=e; ch++; for(const de of OUT[a].concat(INC[a],OUT[b],INC[b])) todo.add(de>>1); } } if(!ch) break; }
    for(const k of todo){ const c=ECU[k], z=EZ[k], n=c.length, g=GMAX*1.1; z[0]=NZ[EA[k]]; z[n-1]=NZ[EB[k]]; for(let i=1;i<n-1;i++){ const ds=(c[i]-c[i-1])*g; z[i]=Math.max(z[i-1]-ds,Math.min(z[i-1]+ds,z[i])); } for(let i=n-2;i>0;i--){ const ds=(c[i+1]-c[i])*g; z[i]=Math.max(z[i+1]-ds,Math.min(z[i+1]+ds,z[i])); } } }
}
const inDeck=(k,s)=>{ for(const d of DECK) if(d.k===k&&s>=d.s0&&s<=d.s1) return true; return false; };
const deFrom=de=>de&1?EB[de>>1]:EA[de>>1], deTo=de=>de&1?EA[de>>1]:EB[de>>1], deLen=de=>ELEN[de>>1];
const twoWay=k=>!(EFL[k]&1);
function at(de,s,o){   // punto e direzione a s metri dall'inizio del tratto orientato
  const k=de>>1, L=ELEN[k], p=EPT[k], cu=ECU[k], n=cu.length;
  let u=de&1?L-s:s; if(u<0) u=0; else if(u>cu[n-1]) u=cu[n-1];
  let lo=0, hi=n-1; while(hi-lo>1){ const m=(lo+hi)>>1; if(cu[m]<=u) lo=m; else hi=m; }
  const sl=(cu[hi]-cu[lo])||1e-6, t=(u-cu[lo])/sl;
  const x0=p[2*lo],y0=p[2*lo+1],x1=p[2*hi],y1=p[2*hi+1];
  o.x=x0+(x1-x0)*t; o.y=y0+(y1-y0)*t;
  const zz=EZ[k], z0=zz[lo], z1=zz[hi]; o.z=z0+(z1-z0)*t; o.gz=(z1-z0)/sl*(de&1?-1:1);   // quota e pendenza (+ = salita)
  let hx=(x1-x0)/sl, hy=(y1-y0)/sl; const hl=Math.hypot(hx,hy)||1; hx/=hl; hy/=hl;
  if(de&1){ hx=-hx; hy=-hy; } o.hx=hx; o.hy=hy; return o;
}
// Mat 28/12 "strade che si montano sopra": ogni incrocio ha un piano inclinato unico; le strade che ci arrivano
// lo raggiungono dolcemente (anche di traverso), così nessuna strada passa sopra l'altra nell'incrocio
const NGX=new Float32Array(NN), NGY=new Float32Array(NN), NRJ=new Float32Array(NN);
{ const o={};
  for(let v=0;v<NN;v++){ const ks=new Set(); for(const d of OUT[v]) ks.add(d>>1); for(const d of INC[v]) ks.add(d>>1); if(ks.size<2) continue;
    let hwM=0; for(const k of ks) hwM=Math.max(hwM,EW(k)/2); const R=hwM*1.6+5; NRJ[v]=R;
    let sxx=0.5, sxy=0, syy=0.5, sxz=0, syz=0;
    for(const k of ks){ if(EA[k]===EB[k]) continue; const de=EA[k]===v?2*k:2*k+1, L=ELEN[k]; at(de,Math.min(R*0.8,L*0.45),o);
      const dx=o.x-NX[v], dy=o.y-NY[v], dz=o.z-NZ[v]; sxx+=dx*dx; sxy+=dx*dy; syy+=dy*dy; sxz+=dx*dz; syz+=dy*dz; }
    const det=sxx*syy-sxy*sxy; NGX[v]=(sxz*syy-syz*sxy)/det; NGY[v]=(syz*sxx-sxz*sxy)/det; }
  for(let k=0;k<EN;k++){ if(EA[k]===EB[k]) continue; const p=EPT[k], cu=ECU[k], z=EZ[k], n=cu.length, L=cu[n-1];
    for(const end of [0,1]){ const v=end?EB[k]:EA[k], R=Math.min(NRJ[v],L*0.5); if(!R) continue;
      for(let i=0;i<n;i++){ const d=end?L-cu[i]:cu[i]; if(d>=R) continue; const t=d/R, w=t*t*(3-2*t);
        const zp=NZ[v]+NGX[v]*(p[2*i]-NX[v])+NGY[v]*(p[2*i+1]-NY[v]); z[i]=zp*(1-w)+z[i]*w; } } } }
// niente gobbe: dove la pendenza cambia di colpo il profilo si liscia, lasciando fermi i due incroci
for(let k=0;k<EN;k++){ if(EFL[k]&14||ELEN[k]<12) continue; { const c=ECU[k], z=EZ[k]; let g0=null, bad=false; for(let i=1;i<c.length;i++){ const l=c[i]-c[i-1]; if(l<0.5) continue; const g=(z[i]-z[i-1])/l; if(g0!==null&&Math.abs(g-g0)>0.025) bad=true; g0=g; } if(!bad) continue; }
  fineEdge(k); const c=ECU[k], n=c.length, L=c[n-1]; let z=EZ[k]; if(n<4) continue; const E0=Math.min(6,L*0.2);
  for(let it=0;it<40;it++){ const q=z.slice(); for(let i=1;i<n-1;i++){ if(c[i]<E0||L-c[i]<E0) continue; const a=c[i]-c[i-1], b=c[i+1]-c[i]; if(a+b<1e-3) continue; const m=(z[i-1]*b+z[i+1]*a)/(a+b); q[i]=z[i]+(m-z[i])*0.6; } z=q; }
  EZ[k]=z; }
// pendenza di traverso vicino a un incrocio (per i bordi della carreggiata)
function sideSlope(k,i,mx,my){ const cu=ECU[k], L=cu[cu.length-1]; let best=0, bw=1;
  for(const end of [0,1]){ const v=end?EB[k]:EA[k], R=Math.min(NRJ[v],L*0.5); if(!R) continue; const d=end?L-cu[i]:cu[i]; if(d>=R) continue;
    const t=d/R, w=t*t*(3-2*t); if(w<bw){ bw=w; best=(1-w)*(NGX[v]*mx+NGY[v]*my); } }
  return best; }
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
// Pronto Soccorso: si entra da Via Vittorio Scialoja (viali dell'ospedale), il punto è l'ingresso del PS
// Mat 29/12: il Pronto Soccorso vero è dentro il padiglione curvo dell'ospedale (cr/ospedale.js), attraversato da Via La Toscana
const PSN=OSPM&&OSPM.PS&&Math.hypot(R.H[0]/10+302.2,R.H[1]/10-1133)<=5?OSPM.PS:null;
const HOSP=(()=>{ const hx=R.H[0]/10, hy=R.H[1]/10; let ne=nearestEdge(PSN?PSN.x:hx,PSN?PSN.y:hy,5);
  if(PSN){ const o=at(2*ne.k,ne.s,{}), sd=[[EA[ne.k],ne.s]]; if(!(EFL[ne.k]&1)) sd.push([EB[ne.k],ELEN[ne.k]-ne.s]); return {edges:new Set([ne.k]),k:ne.k,s:ne.s,x:o.x,y:o.y,D:dijkstra(sd),sd}; }
  const edges=new Set(); for(let k=0;k<EN;k++){ if(ENM[k]>=0&&/Scialoja/.test(R.names[ENM[k]])) edges.add(k); }
  // il punto sulla Via Scialoja più vicino al Pronto Soccorso
  if(edges.size){ let b={d:1e9}; const tmp={}; for(const k of edges){ const p=EPT[k], cu=ECU[k];
      for(let i=0;i+1<cu.length;i++){ const ax=p[2*i],ay=p[2*i+1],dx=p[2*i+2]-ax,dy=p[2*i+3]-ay,l2=dx*dx+dy*dy||1e-9; const t=clamp(((hx-ax)*dx+(hy-ay)*dy)/l2,0,1), d=Math.hypot(ax+dx*t-hx,ay+dy*t-hy);
        if(d<b.d) b={k,s:cu[i]+t*Math.sqrt(l2),d}; } }
    ne=b; } else edges.add(ne.k);
  const o=at(2*ne.k,ne.s,{});
  return {edges, k:ne.k, s:ne.s, x:o.x, y:o.y, D:dijkstra([[EA[ne.k],ne.s],[EB[ne.k],ELEN[ne.k]-ne.s]])}; })();
// ingresso del Pronto Soccorso: pensilina a bordo strada, dal lato dell'ospedale; via palazzi e alberi lì sopra
const PS_POS=(()=>{ const o=at(2*HOSP.k,HOSP.s,{}), hw=EW(HOSP.k)/2; const sd=((R.H[0]/10-o.x)*o.hy-(R.H[1]/10-o.y)*o.hx)>=0?1:-1;
  return {x:o.x+o.hy*(hw+1.4)*sd, y:o.y-o.hx*(hw+1.4)*sd, cx:o.x+o.hy*(hw+4.2)*sd, cy:o.y-o.hx*(hw+4.2)*sd, hx:o.hx, hy:o.hy, sd}; })();
// vie delle chiamate: [nome, castello, località, tratti]
const STREETS=R.S.filter(s=>s[1]>=0).map(s=>({v:R.names[s[0]], c:R.C[s[1]][0], l:s[2], edges:s[3]}));

// ── scena ──
// grafica: 'ps3' (Mat 29/12, come PSRally, la prima volta), 'ps1' o 'moderna' (= leggera)
let GFX='ps3'; try{ GFX=localStorage.getItem('derby118_cr_gfx3')||'ps3'; }catch(e){}
const renderer = new THREE.WebGLRenderer({canvas:$('crC'), antialias:GFX!=='ps1', powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1, 2));
const scene=new THREE.Scene();
const FOG=0x1f2540;
scene.fog=new THREE.Fog(FOG, 70, 430);
const skyCv=document.createElement('canvas'); skyCv.width=4; skyCv.height=256;
const skyTex=new THREE.CanvasTexture(skyCv); skyTex.colorSpace=THREE.SRGBColorSpace; scene.background=skyTex;
const camera=new THREE.PerspectiveCamera(65, 1, 0.5, 700);
const hemi=new THREE.HemisphereLight(0x7080bb, 0x1c1c16, 0.75*PI); scene.add(hemi);
const moonLight=new THREE.DirectionalLight(0xa8b6ff, 0.45*PI); moonLight.position.set(-30,60,20); scene.add(moonLight);
const DN={};   // giorno e notte: materiali che cambiano con l'ora vera
const maxAniso=renderer.capabilities.getMaxAnisotropy();

const grassTex=ctex(cv(256,256,(x,w,h)=>{
  x.fillStyle='#4a7a3c'; x.fillRect(0,0,w,h);
  for(let i=0;i<2600;i++){ const g=60+Math.random()*90|0; x.fillStyle=`rgba(${g*0.6|0},${g+20},${g*0.45|0},.5)`; x.beginPath(); x.arc(Math.random()*w,Math.random()*h,Math.random()*3+.5,0,7); x.fill(); }
}));
grassTex.wrapS=grassTex.wrapT=THREE.RepeatWrapping; grassTex.repeat.set(90,90); grassTex.anisotropy=maxAniso;
// texture realistiche create con Higgsfield (Mat 27/12): si caricano dopo, finché non arrivano restano quelle disegnate
const crImg=(n,cb)=>{ const im=new Image(); im.onload=()=>cb(im); im.src='cr/'+n+'.webp?v=1'; };
crImg('erba',im=>{ grassTex.image=im; grassTex.needsUpdate=true; });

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

// una superficie grande quanto la mappa, divisa in quadri da 400 m: si disegnano solo quelli inquadrati (telefoni più fluidi)
function addTiles(geo,mat,kind,dove){ const p=geo.attributes.position.array, ix=geo.index?geo.index.array:Uint32Array.from({length:p.length/3},(_,i)=>i), M=new Map(), nate=[];
  for(let i=0;i<ix.length;i+=3){ const a=3*ix[i], q=Math.floor(p[a]/400)*10007+Math.floor(p[a+2]/400); let l=M.get(q); if(!l) M.set(q,l=[]); l.push(ix[i],ix[i+1],ix[i+2]); }
  M.forEach(l=>{ let x0=1e9,y0=1e9,z0=1e9,x1=-1e9,y1=-1e9,z1=-1e9; for(const v of l){ const x=p[3*v],y=p[3*v+1],z=p[3*v+2]; if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; if(z<z0)z0=z; if(z>z1)z1=z; }
    const g=new THREE.BufferGeometry(); g.userData=geo.userData; for(const n in geo.attributes) g.setAttribute(n,geo.attributes[n]); g.setIndex(l);
    g.boundingSphere=new THREE.Sphere(new THREE.Vector3((x0+x1)/2,(y0+y1)/2,(z0+z1)/2),Math.hypot(x1-x0,y1-y0,z1-z0)/2+1);
    const m=new THREE.Mesh(g,mat); m.userData.kind=kind; (dove||scene).add(m); nate.push(m); }); return nate; }
const SOLID=[];   // superfici disegnate su cui si guida: [punti, triangoli, a chi appartengono]
const BOSS=[], JR=new Float32Array(EN*2), ANG=[], BRA=[];   // per cr/bordi.js: pendenza di traverso, dove comincia l'incrocio, angoli, imbocchi
let BORDI=null;   // copia dei bordi per la banchina della grafica PS3
const SKIRT=[];   // bordi delle strade, per la scarpata
let JPTS=[];   // vertici di incroci e rotonde (per abbassare il prato sotto l'asfalto)
// ── asfalto: 4 corsie (superstrada), 2 corsie con riga di mezzo, vicoli senza riga ──
let ASPH=null; const roadRedraw=[];
crImg('asfalto',im=>{ ASPH=im; roadRedraw.forEach(f=>f()); });
function asphalt(x,w,h){
  if(ASPH){ for(let y=0;y<h;y+=w) x.drawImage(ASPH,0,y,w,w); x.fillStyle='rgba(20,22,28,.25)'; x.fillRect(0,0,w,h); return; }
  x.fillStyle='#2c2e35'; x.fillRect(0,0,w,h);
  for(let i=0;i<9000;i++){ x.fillStyle=Math.random()<.5?'rgba(255,255,255,0.04)':'rgba(0,0,0,0.13)'; x.fillRect(Math.random()*w,Math.random()*h,1.6,1.6); }
}
function roadTexOf(kind){
  const draw=(x,w,h)=>{
    asphalt(x,w,h);
    x.fillStyle='rgba(0,0,0,.25)'; x.fillRect(0,0,w*.04,h); x.fillRect(w*.96,0,w*.04,h);
    x.fillStyle='#ecebe4';
    const e=kind===0?.035:.05; x.fillRect(w*e,0,w*.016,h); x.fillRect(w*(1-e)-w*.016,0,w*.016,h);
    if(kind===0){ x.fillRect(w*.488,0,w*.01,h); x.fillRect(w*.502,0,w*.01,h);
      for(const lx of [.25,.75]){ x.fillRect(w*lx-w*.006,0,w*.012,h*.3); x.fillRect(w*lx-w*.006,h*.5,w*.012,h*.3); } }
    else if(kind===1){ x.fillRect(w*.492,0,w*.016,h*.3); x.fillRect(w*.492,h*.5,w*.016,h*.3); }
  };
  const c=cv(256,512,draw), t=ctex(c); roadRedraw.push(()=>{ draw(c.getContext('2d'),256,512); t.needsUpdate=true; });
  t.wrapT=THREE.RepeatWrapping; t.anisotropy=maxAniso; return t;
}
const groundMat=new THREE.MeshLambertMaterial({map:grassTex, side:THREE.DoubleSide}); groundMat.userData.ps3='prato';
// il prato a maglie larghe (e la sua scarpata) si toglie dove c'è quello fitto di TER
groundMat.onBeforeCompile=sh=>{ sh.uniforms.uRect=TER?TER.rect:{value:new THREE.Vector4()}; sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aB; varying vec3 vTe;').replace('#include <begin_vertex>','#include <begin_vertex>\nvTe=vec3(position.xz,aB.y);');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform vec4 uRect; varying vec3 vTe;').replace('#include <map_fragment>','if(vTe.z<.5&&vTe.x>uRect.x&&vTe.y>uRect.y&&vTe.x<uRect.z&&vTe.y<uRect.w) discard;\n#include <map_fragment>'); };
const roadMats=[0,1,2].map(k=>{ const m=new THREE.MeshLambertMaterial({map:roadTexOf(k)}); m.userData.ps3='strada'; return m; });
const TILE=[16,12,12];
const texKind=c=>c===0?0:c<=4?1:2;
{
  // dove una via continua nella successiva con un'altra larghezza si passa dall'una all'altra in 20 m, senza gradino
  const joinW=(v,k)=>{ const s=new Set(); for(const d of OUT[v]) s.add(d>>1); for(const d of INC[v]) s.add(d>>1); if(s.size!==2) return 0; const o=[...s].find(x=>x!==k); return o===undefined||(EFL[o]|EFL[k])&2?0:(EW(o)+EW(k))/4; };
  const pos=[[],[],[]], uv=[[],[],[]], idx=[[],[],[]], own=[[],[],[]];
  for(let k=0;k<EN;k++){
    const c=ECLS[k], g=(ONEW(k)||(EFL[k]&2))?2:texKind(c), p=EPT[k], cu=ECU[k], n=cu.length, hw0=EW(k)/2, ta=joinW(EA[k],k), tb=joinW(EB[k],k), y0=0.06-c*0.006, ez=EZ[k];
    const P=pos[g], U=uv[g], I=idx[g], base=P.length/3;
    for(let i=0;i<n;i++){
      // normale media tra i due pezzi vicini (giunti senza buchi)
      let tx=0, ty=0;
      if(i>0){ const dx=p[2*i]-p[2*i-2], dy=p[2*i+1]-p[2*i-1], l=Math.hypot(dx,dy)||1; tx+=dx/l; ty+=dy/l; }
      if(i<n-1){ const dx=p[2*i+2]-p[2*i], dy=p[2*i+3]-p[2*i+1], l=Math.hypot(dx,dy)||1; tx+=dx/l; ty+=dy/l; }
      const tl=Math.hypot(tx,ty)||1; tx/=tl; ty/=tl;
      let mx=ty, my=-tx, sc=1;
      if(i>0&&i<n-1){ const dx=p[2*i+2]-p[2*i], dy=p[2*i+3]-p[2*i+1], l=Math.hypot(dx,dy)||1; sc=1/Math.max(.5,Math.abs(mx*(dy/l)-my*(dx/l))); }
      let hw=hw0; { const q=Math.min(20,cu[n-1]/2)||1, a=cu[i], b=cu[n-1]-cu[i]; if(ta&&a<q) hw=ta+(hw0-ta)*a/q; else if(tb&&b<q) hw=tb+(hw0-tb)*b/q; }
      const px=p[2*i], py=p[2*i+1], y=y0+ez[i], ss=sideSlope(k,i,mx,my)*hw*sc;
      P.push(px-mx*hw*sc,y-ss,-(py-my*hw*sc), px+mx*hw*sc,y+ss,-(py+my*hw*sc));
      const v=cu[i]/TILE[g]; U.push(0,v,1,v);
      if(i) { const a=base+2*(i-1), ow=DECK.length&&inDeck(k,(cu[i]+cu[i-1])/2)?k+EN:k; I.push(a,a+1,a+2, a+1,a+3,a+2); own[g].push(ow,ow); }
      BOSS.push(ss); SKIRT.push(i,px,py,mx,my,hw*sc,y,(EFL[k]&2)||cu[i]<12||cu[n-1]-cu[i]<12||inDeck(k,cu[i])?1:0);   // la scarpata si fa dopo, quando c'è il prato
    }
  }
  for(let g=0;g<3;g++){
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos[g],3)); geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv[g],2));
    geo.setIndex(idx[g]); geo.computeVertexNormals();
    addTiles(geo,roadMats[g],"r"); SOLID.push([pos[g],idx[g],own[g]]);
  }
  // incroci (Mat 27/12 "smussa gli angoli"): un pezzo d'asfalto che unisce i bordi delle strade con curve raccordate,
  // non più un disco; copre anche le righe dentro l'incrocio come nella realtà
  const dp=[], du=[], di=[], o={};
  for(let v=0;v<NN;v++){
    const arms=[], seen=new Set();
    for(const de of OUT[v]) if(!seen.has(de>>1)){ seen.add(de>>1); arms.push(de); }
    for(const de of INC[v]) if(!seen.has(de>>1)){ seen.add(de>>1); arms.push(de^1); }
    if(arms.length<2||arms.some(de=>EFL[de>>1]&2)) continue;   // le rotonde hanno la loro corona d'asfalto
    if(arms.length===2){ at(arms[0],Math.min(3,deLen(arms[0])/2),o); const a0=Math.atan2(o.hy,o.hx); at(arms[1],Math.min(3,deLen(arms[1])/2),o); const a1=Math.atan2(o.hy,o.hx);
      let dA=Math.abs(a0-a1); if(dA>PI) dA=2*PI-dA; if(dA>PI*0.86) continue; }   // quasi dritto: non serve
    let hwM=0; for(const de of arms) hwM=Math.max(hwM,EW(de>>1)/2);
    const A=arms.map(de=>{ const hw=EW(de>>1)/2, r=Math.min(hwM*1.15+1.2,deLen(de)*0.45); at(de,r,o);
      JR[de^0]=r; return {de, r, hw, x:o.x, y:o.y, z:o.z, hx:o.hx, hy:o.hy, ang:Math.atan2(o.y-NY[v],o.x-NX[v])}; });
    // piano inclinato che passa per l'incrocio e per l'inizio di ogni strada (salite vere)
    const gx=NGX[v], gy=NGY[v], zp=(x,y)=>NZ[v]+gx*(x-NX[v])+gy*(y-NY[v])+0.085;
    A.sort((a,b)=>a.ang-b.ang);
    // chi deve dare la precedenza: tutti tranne le due strade più importanti e più dritte tra loro
    if(A.length>2){ let bs=-1e9, pa=0, pb=1; for(let i=0;i<A.length;i++) for(let j=i+1;j<A.length;j++){ const q=-(A[i].hx*A[j].hx+A[i].hy*A[j].hy)-0.55*(ECLS[A[i].de>>1]+ECLS[A[j].de>>1]); if(q>bs){ bs=q; pa=i; pb=j; } }
      A.forEach((a,i)=>{ const k=a.de>>1, ow=EFL[k]&1; BRA.push({de:a.de,k,r:a.r,hw:a.hw,L:ELEN[k],stop:i!==pa&&i!==pb&&ECLS[k]<5&&!(ow&&!(a.de&1)),tutta:!!ow}); }); }
    const poly=[];
    for(let i=0;i<A.length;i++){ const a=A[i], b=A[(i+1)%A.length], p0=poly.length+2;
      const Lx=a.x-a.hy*a.hw, Ly=a.y+a.hx*a.hw, Rx=a.x+a.hy*a.hw, Ry=a.y-a.hx*a.hw;   // bordo sinistro e destro guardando fuori dall'incrocio
      poly.push(Rx,Ry,Lx,Ly);
      const bRx=b.x+b.hy*b.hw, bRy=b.y-b.hx*b.hw;
      // angolo tra il bordo sinistro di questa strada e il bordo destro della prossima: punto d'incontro dei due bordi
      const dx1=-a.hx, dy1=-a.hy, dx2=-b.hx, dy2=-b.hy, den=dx1*dy2-dy1*dx2;
      let ok=false, Cx=0, Cy=0;
      if(Math.abs(den)>0.05){ const t=((bRx-Lx)*dy2-(bRy-Ly)*dx2)/den, u=((bRx-Lx)*dy1-(bRy-Ly)*dx1)/den; if(t>0&&u>0&&t<hwM*4&&u<hwM*4){ ok=true; Cx=Lx+dx1*t; Cy=Ly+dy1*t; } }
      if(ok) for(let s2=1;s2<6;s2++){ const t=s2/6, w0=(1-t)*(1-t), w1=2*t*(1-t), w2=t*t; poly.push(w0*Lx+w1*Cx+w2*bRx, w0*Ly+w1*Cy+w2*bRy); }
      ANG.push({p:poly.slice(p0).concat([bRx,bRy]), cx:NX[v], cy:NY[v], na:[-a.hy,a.hx], nb:[b.hy,-b.hx], ha:a.hw, hb:b.hw, ka:a.de>>1, ea:a.de&1, sa:a.de&1?2:1, kb:b.de>>1, eb:b.de&1, sb:b.de&1?1:2, riga:ECLS[a.de>>1]<5||ECLS[b.de>>1]<5});
    }
    const base=dp.length/3, m=poly.length>>1; dp.push(NX[v],NZ[v]+0.085,-NY[v]); du.push(NX[v]/6,NY[v]/6);
    for(let i=0;i<m;i++){ dp.push(poly[2*i],zp(poly[2*i],poly[2*i+1]),-poly[2*i+1]); du.push(poly[2*i]/6,poly[2*i+1]/6); }
    for(let i=0;i<m;i++) di.push(base,base+1+((i+1)%m),base+1+i);
  }
  // corona d'asfalto di ogni rotonda: copre gli imbocchi
  for(const rg of (R._rings||[])){ const hw=WID[ECLS[rg.k]]*0.72/2, r0=Math.max(0.5,rg.r-hw), r1=rg.r+hw+0.6, n=48, base=dp.length/3;
    for(let i=0;i<n;i++){ const a=i/n*2*PI, c=Math.cos(a), sn=Math.sin(a);
      let zr=0, bd=1e9; for(const k of rg.ks){ const p=EPT[k], z=EZ[k]; for(let q=0;q<z.length;q++){ const d=(p[2*q]-rg.cx-c*rg.r)**2+(p[2*q+1]-rg.cy-sn*rg.r)**2; if(d<bd){ bd=d; zr=z[q]; } } }
      zr+=0.1;   // stessa quota dell'anello
      for(const rr of [r0,r1]){ const x=rg.cx+c*rr, y=rg.cy+sn*rr; dp.push(x,zr,-y); du.push(x/6,y/6); } }
  JPTS=dp;
    for(let i=0;i<n;i++){ const a=base+2*i, b=base+2*((i+1)%n); di.push(a,a+1,b, b,a+1,b+1); } }
  const dg=new THREE.BufferGeometry(); dg.setAttribute('position',new THREE.Float32BufferAttribute(dp,3)); dg.setAttribute('uv',new THREE.Float32BufferAttribute(du,2)); dg.setIndex(di); dg.computeVertexNormals();
  const jt=ctex(cv(256,256,(x,w,h)=>asphalt(x,w,h))); jt.wrapS=jt.wrapT=THREE.RepeatWrapping; jt.anisotropy=maxAniso;
  roadRedraw.push(()=>{ asphalt(jt.image.getContext('2d'),256,256); jt.needsUpdate=true; });
  const jm=new THREE.MeshLambertMaterial({map:jt,side:THREE.DoubleSide}); jm.userData.ps3='incrocio'; addTiles(dg,jm,"j"); SOLID.push([dp,di,-1]);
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
    let cx=sx/n, cy=sy/n; let rr=0; ks.forEach(k=>{ const p=EPT[k]; for(let i=0;i<p.length;i+=2) rr+=Math.hypot(p[i]-cx,p[i+1]-cy); }); rr/=n;
    const RG=(R._rings||[]).find(g=>ks.includes(g.k)); if(RG){ cx=RG.cx; cy=RG.cy; rr=RG.r; }   // rotonda rifatta tonda: stesso centro
    const r=rr-EW(ks[0])/2-0.2; if(r<1.2) return;
    let zt=-1e9; ks.forEach(k=>{ for(const z of EZ[k]) zt=Math.max(zt,z); });   // sopra l'anello anche in salita
    isl.push({x:cx,y:zt,z:-cy,s:r}); curb.push({x:cx,y:zt,z:-cy,s:r+0.35});
  });
  const ig=new THREE.CylinderGeometry(1,1,4.35,28); ig.translate(0,0.35-2.17,0);
  const cg=new THREE.CylinderGeometry(1,1,0.6,28); cg.translate(0,0.22-0.3,0);
  const mk=(geo,mat,list)=>{ const im=new THREE.InstancedMesh(geo,mat,Math.max(1,list.length)); list.forEach((p,i)=>{ dummy.position.set(p.x,p.y,p.z); dummy.rotation.set(0,0,0); dummy.scale.set(p.s,1,p.s); dummy.updateMatrix(); im.setMatrixAt(i,dummy.matrix); }); im.count=list.length; im.frustumCulled=false; scene.add(im); };
  mk(cg,lam(0xd9d9d2),curb); mk(ig,lam(0x2f5a2f),isl);
}

// distanza dal bordo dell'asfalto più vicino (griglia da 40 m): per non mettere alberi e pali sulla strada (Mat 27/12)
const RZ={z:0};
const roadClear=(()=>{ const C=40, G=new Map(), key=(i,j)=>i*100003+j;
  for(let k=0;k<EN;k++){ const p=EPT[k], hw=EW(k)/2+2;
    for(let i=0;i+3<p.length;i+=2){ const x0=Math.min(p[i],p[i+2])-hw, x1=Math.max(p[i],p[i+2])+hw, y0=Math.min(p[i+1],p[i+3])-hw, y1=Math.max(p[i+1],p[i+3])+hw;
      for(let a=Math.floor(x0/C);a<=Math.floor(x1/C);a++) for(let b=Math.floor(y0/C);b<=Math.floor(y1/C);b++){ const kk=key(a,b); let l=G.get(kk); if(!l) G.set(kk,l=[]); if(l[l.length-2]!==k||l[l.length-1]!==i) l.push(k,i); } } }
  return (x,y,zref)=>{ const l=G.get(key(Math.floor(x/C),Math.floor(y/C))); RZ.z=0; if(!l) return 99; let best=99, ze=1e9, zb=0;
    for(let n=0;n<l.length;n+=2){ const k=l[n], i=l[n+1], p=EPT[k]; const ax=p[i],ay=p[i+1],dx=p[i+2]-ax,dy=p[i+3]-ay,l2=dx*dx+dy*dy||1e-9;
      const t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/l2)); const d=Math.hypot(ax+dx*t-x,ay+dy*t-y)-EW(k)/2; if(d<best){ best=d; const z=EZ[k]; RZ.z=z[i>>1]+(z[(i>>1)+1]-z[i>>1])*t; }
      if(zref!==undefined&&d<=0){ const z=EZ[k], zz=z[i>>1]+(z[(i>>1)+1]-z[i>>1])*t, e=Math.abs(zz-zref); if(e<ze){ ze=e; zb=zz; } } }
    if(ze<1e9){ RZ.z=zb; if(best>0) best=0; }   // su un cavalcavia: la strada alla quota di chi chiede, non quella sopra o sotto
    return best; }; })();
// ── Mat 29/12 "ci sono dislivelli di metri, cadi giù dalle strade": il terreno vicino alle strade si calcola punto per punto.
// TER.z(x,y) = quota della via più vicina (anche di traverso) appena sotto l'asfalto, che sfuma nella collina in 24 m; con più vie
// vicine conta di più quella più attaccata. Si disegna a maglie da 2,5 m solo intorno a chi guida: quadri da 75 m riusati a giro ──
const TER=(()=>{ if(!QZ) return null; const C=32, FAR=25.5, G=new Map(), S=[], o=[]; let nk=0;
  for(let k=0;k<EN;k++){ const p=EPT[k], cu=ECU[k], z=EZ[k], hw=EW(k)/2, w=FAR+hw;
    for(let i=0;i+1<cu.length;i++){ const ax=p[2*i], ay=p[2*i+1], dx=p[2*i+2]-ax, dy=p[2*i+3]-ay, L=Math.hypot(dx,dy); if(L<1e-3||(DECK.length&&inDeck(k,(cu[i]+cu[i+1])/2))) continue;
      const ux=dx/L, uy=dy/L, n=S.length; S.push(k,ax,ay,ux,uy,L,z[i],z[i+1],sideSlope(k,i,uy,-ux),sideSlope(k,i+1,uy,-ux),hw,cu[i]);
      for(let a=Math.floor((Math.min(ax,ax+dx)-w)/C);a<=Math.floor((Math.max(ax,ax+dx)+w)/C);a++) for(let b=Math.floor((Math.min(ay,ay+dy)-w)/C);b<=Math.floor((Math.max(ay,ay+dy)+w)/C);b++){ const q=a*100003+b; let l=G.get(q); if(!l) G.set(q,l=[]); l.push(n); } } }
  const F=Float32Array.from(S), cK=new Int32Array(64), cS=new Float32Array(64), cC=new Float32Array(64), cD=new Float32Array(64), cZ=new Float32Array(64), me={d:99}; S.length=0;
  me.spiana=null; me.z=(x,y,piano)=>{ if(me.spiana){ const q=me.spiana(x,y); if(q!==null){ me.d=roadClear(x,y); return piano?q:q-0.12; } } const l=G.get(Math.floor(x/C)*100003+Math.floor(y/C)); me.d=99; if(!l) return HT(x,y); nk=0;
    for(let e=0;e<l.length;e++){ const n=l[e], rx=x-F[n+1], ry=y-F[n+2], ux=F[n+3], uy=F[n+4], L=F[n+5], hw=F[n+10], a=rx*ux+ry*uy, lat=rx*uy-ry*ux, u=a<0?-a:a>L?a-L:0, dl=Math.abs(lat)-hw; if(dl>FAR||u>FAR) continue;
      const d=u>0?Math.hypot(dl>0?dl:0,u):dl; if(d>FAR) continue; const c=Math.hypot(lat,u), k=F[n], s=F[n+11]+(a<0?0:a>L?L:a); let j=0; while(j<nk&&!(cK[j]===k&&Math.abs(cS[j]-s)<40)) j++;
      if(j<nk){ if(cC[j]<=c) continue; } else { if(nk>=64) continue; nk++; }
      const t=Math.max(-4/L,Math.min(1+4/L,a/L)), tc=t<0?0:t>1?1:t; cK[j]=k; cS[j]=s; cC[j]=c; cD[j]=d; cZ[j]=F[n+6]+(F[n+7]-F[n+6])*t+(F[n+8]+(F[n+9]-F[n+8])*tc)*Math.max(-hw-1,Math.min(hw+1,lat)); }
    if(!nk) return HT(x,y); let sw=0, sz=0, dm=99; for(let j=0;j<nk;j++){ const d=cD[j], q=(d>0?d:0)+0.12, w=1/(q*q*q); sw+=w; sz+=w*cZ[j]; if(d<dm) dm=d; } me.d=dm;
    let t=(dm-1.5)/(FAR-1.5); t=t<0?0:t; t=t*t*(3-2*t); return (sz/sw-(piano?0:dm<-1.3?0.25:0.05))*(1-t)+HT(x,y)*t; };
  // quadri a maglia fitta intorno a chi guida
  const N=30, ST=2.5, T=N*ST, M=N+1, RR=3, PR=2*RR+3, slot=[], ON=new Map(), rect={value:new THREE.Vector4(0,0,0,0)}; me.rect=rect; me.on=ON; me.N=N; me.ST=ST; me.T=T;
  me.nasce=(mat,dove)=>{ const ix=[]; for(let j=0;j<N;j++) for(let i=0;i<N;i++){ const a=j*M+i, b=a+1, c=a+M, d=c+1; ix.push(a,c,b, b,c,d); } const I=new THREE.Uint16BufferAttribute(ix,1);
    for(let q=0;q<PR*PR;q++){ const g=new THREE.BufferGeometry(), A=(n,w)=>{ const a=new THREE.BufferAttribute(new Float32Array(M*M*w),w); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n,a); return a; };
      const e={i:1e9,j:1e9,k:'',z:new Float32Array(M*M),pos:A('position',3),nor:A('normal',3),uv:A('uv',2),aB:A('aB',2),g}; g.setIndex(I); g.setDrawRange(0,0); g.boundingSphere=new THREE.Sphere(); const m=new THREE.Mesh(g,mat); m.userData.kind='f'; m.matrixAutoUpdate=false; dove.add(m); e.m=m; slot.push(e); } };
  const E=new Float32Array((M+2)*(M+2));
  const riempi=(e,a,b)=>{ if(e.k) ON.delete(e.k); e.i=a; e.j=b; e.k=a*100003+b; const x0=a*T, y0=b*T, W=M+2, P=e.pos.array, NR=e.nor.array, U=e.uv.array, B=e.aB.array; let lo=1e9, hi=-1e9;   // riga 0 = nord
    for(let j=-1;j<=M;j++) for(let i=-1;i<=M;i++){ const z=me.z(x0+i*ST,y0+T-j*ST); E[(j+1)*W+i+1]=z; if(i>=0&&j>=0&&i<M&&j<M) B[2*(j*M+i)]=me.d; }
    for(let j=0;j<M;j++) for(let i=0;i<M;i++){ const q=j*M+i, w=(j+1)*W+i+1, x=x0+i*ST, y=y0+T-j*ST, z=E[w]; e.z[q]=z; let v=z; if(inLot(x,y)) v-=0.25; if(z<lo) lo=z; if(z>hi) hi=z;
      P[3*q]=x; P[3*q+1]=v; P[3*q+2]=-y; U[2*q]=x/14; U[2*q+1]=y/14; B[2*q+1]=1; const nx=E[w-1]-E[w+1], nz=E[w-W]-E[w+W], l=Math.hypot(nx,2*ST,nz); NR[3*q]=nx/l; NR[3*q+1]=2*ST/l; NR[3*q+2]=nz/l; }
    for(const n of ['pos','nor','uv','aB']) e[n].needsUpdate=true; e.g.boundingSphere.center.set(x0+T/2,(lo+hi)/2,-(y0+T/2)); e.g.boundingSphere.radius=Math.hypot(T*0.71,(hi-lo)/2)+1; ON.set(e.k,e); };
  let ca=1e9, cb=1e9;
  me.passo=(x,y)=>{ if(!slot.length) return; const a=Math.floor(x/T), b=Math.floor(y/T), mv=a!==ca||b!==cb; let lib=1;
    for(let r=0;r<=RR+1;r++) for(let j=b-r;j<=b+r;j++) for(let i=a-r;i<=a+r;i++){ if(Math.max(Math.abs(i-a),Math.abs(j-b))!==r) continue; const e=slot[((j%PR)+PR)%PR*PR+((i%PR)+PR)%PR]; if(e.i!==i||e.j!==j){ if(r>RR&&(mv||lib--<=0)) { e.g.setDrawRange(0,0); continue; } riempi(e,i,j); } if(mv||r>RR) e.g.setDrawRange(0,r<=RR?Infinity:0); }
    if(mv){ ca=a; cb=b; rect.value.set((a-RR)*T+9,-(b+RR+1)*T+9,(a+RR+1)*T-9,-(b-RR)*T-9); } };
  return me; })();
// ── prato in salita e discesa: griglia da 25 m con le quote vere, abbassata sotto ogni strada e incrocio
// (così l'erba non spunta mai sull'asfalto). GH(x,y) = quota del prato, uguale ai triangoli disegnati ──
// Mat 28/12: vicino alle strade la griglia è più fitta (12,5 m) e il prato si appoggia alla strada e poi sfuma nella collina:
// niente fossi e gradini ai lati
const GQ=(()=>{ const x0=QZ?QZ.x0:-6000, y1=QZ?QZ.y1:7000, d=QZ?QZ.d:200, w=QZ?QZ.w:61, h=QZ?QZ.h:66, K=QZ?2:1, e=d/K, W=(w-1)*K+1, H=(h-1)*K+1, z=new Float32Array(W*H), RF=new Uint8Array(w*h);
  if(QZ) for(let j=0;j<H;j++) for(let i=0;i<W;i++){ const ci=Math.min(w-2,Math.floor(i/K)), cj=Math.min(h-2,Math.floor(j/K)), ax=i/K-ci, ay=j/K-cj, a=cj*w+ci, q=QZ.z; z[j*W+i]=(ax+ay<=1?q[a]+(q[a+1]-q[a])*ax+(q[a+w]-q[a])*ay:q[a+w+1]+(q[a+w]-q[a+w+1])*(1-ax)+(q[a+1]-q[a+w+1])*(1-ay))-ZB; }
  const FAR=30, ND=new Float32Array(W*H).fill(99), NR=new Float32Array(W*H), o={};
  if(QZ) for(let k=0;k<EN;k++){ const L=ELEN[k], hw=EW(k)/2; for(let s=0;s<=L;s+=5){ if(DECK.length&&inDeck(k,s)) continue; at(2*k,s,o); const fx=(o.x-x0)/e, fy=(y1-o.y)/e, r=(FAR+hw)/e;
      for(let j=Math.max(0,Math.ceil(fy-r));j<=Math.min(H-1,fy+r);j++) for(let i=Math.max(0,Math.ceil(fx-r));i<=Math.min(W-1,fx+r);i++){ const dd=Math.hypot(i-fx,j-fy)*e-hw, q=j*W+i; if(dd<ND[q]){ ND[q]=dd; NR[q]=o.z; } } } }
  const mark=(i,j)=>{ for(let b=Math.max(0,Math.ceil(j/K)-1);b<=Math.min(h-2,Math.floor(j/K));b++) for(let a=Math.max(0,Math.ceil(i/K)-1);a<=Math.min(w-2,Math.floor(i/K));a++) RF[b*w+a]=1; };
  for(let j=0;j<H;j++) for(let i=0;i<W;i++){ const q=j*W+i; if(ND[q]>=FAR) continue; let t=Math.max(0,(ND[q]-5)/(FAR-5)); t=t*t*(3-2*t); z[q]=TER?TER.z(x0+i*e,y1-j*e)-0.1:(NR[q]-0.2)*(1-t)+z[q]*t; mark(i,j); }
  const low=(x,y,zr)=>{ const i=Math.floor((x-x0)/e), j=Math.floor((y1-y)/e); if(i<0||j<0||i>=W-1||j>=H-1) return;
    for(const a of [j*W+i, j*W+i+1, (j+1)*W+i, (j+1)*W+i+1]) if(z[a]>zr){ z[a]=zr; mark(a%W,Math.floor(a/W)); } };
  for(let k=0;k<EN;k++){ const p=EPT[k], cu=ECU[k], ez=EZ[k], n=cu.length, hw=EW(k)/2+0.6;
    for(let i=0;i<n-1;i++){ const ax=p[2*i], ay=p[2*i+1], dx=p[2*i+2]-ax, dy=p[2*i+3]-ay, L=Math.hypot(dx,dy)||1e-6, nx=-dy/L, ny=dx/L, m=Math.ceil(L/3);
      for(let s2=0;s2<=m;s2++){ const t=s2/m, cx=ax+dx*t, cy=ay+dy*t, zr=ez[i]+(ez[i+1]-ez[i])*t-0.2;
        for(const off of [-hw,-hw/2,0,hw/2,hw]) low(cx+nx*off,cy+ny*off,zr); } } }
  for(let i=0;i<JPTS.length;i+=3) low(JPTS[i],-JPTS[i+2],JPTS[i+1]-0.3);
  return {x0,y1,d,w,h,z,K,e,W,H,RF}; })();
function GH(x,y){ if(!TER) return GHC(x,y); const T=TER.T, a=Math.floor(x/T), b=Math.floor(y/T), e=TER.on.get(a*100003+b); if(!e) return TER.z(x,y);
  const N=TER.N, M=N+1, z=e.z, fx=(x-a*T)/TER.ST, fy=((b+1)*T-y)/TER.ST, i=Math.min(N-1,fx|0), j=Math.min(N-1,fy|0), ax=fx-i, ay=fy-j, q=j*M+i;
  return ax+ay<=1 ? z[q]+(z[q+1]-z[q])*ax+(z[q+M]-z[q])*ay : z[q+M+1]+(z[q+M]-z[q+M+1])*(1-ax)+(z[q+1]-z[q+M+1])*(1-ay); }
function GHC(x,y){ const G=GQ; let fx=(x-G.x0)/G.d, fy=(G.y1-y)/G.d; fx=Math.max(0,Math.min(G.w-1.001,fx)); fy=Math.max(0,Math.min(G.h-1.001,fy));
  const K=G.K, W=G.W, z=G.z; let i=fx|0, j=fy|0, ax=fx-i, ay=fy-j, a, q=K;
  if(G.RF[j*G.w+i]){ fx*=K; fy*=K; i=fx|0; j=fy|0; ax=fx-i; ay=fy-j; a=j*W+i; q=1; } else a=j*K*W+i*K;
  const v=q*W; return ax+ay<=1 ? z[a]+(z[a+q]-z[a])*ax+(z[a+v]-z[a])*ay : z[a+v+q]+(z[a+v]-z[a+v+q])*(1-ax)+(z[a+q]-z[a+v+q])*(1-ay); }
// scarpata d'erba ai lati di ogni strada: scende (o sale) dal bordo dell'asfalto fino al prato, a 45°
{ const sp=[], su=[], si=[], need=[];
  for(let q=0;q<SKIRT.length;q+=8){ const i=SKIRT[q], px=SKIRT[q+1], py=SKIRT[q+2], mx=SKIRT[q+3], my=SKIRT[q+4], hw=SKIRT[q+5], y=SKIRT[q+6], nj=SKIRT[q+7], sb=sp.length/3;
    for(const sd of [-1,1]){ const ex=px+mx*hw*sd, ey=py+my*hw*sd; let D=hw+3, g=GHC(px+mx*D*sd,py+my*D*sd);
      let nd=!nj&&y-g>0.3; let dz=Math.min(40,Math.max(2,(y-g)*1.7));
      // la scarpata non deve mai coprire un'altra strada lì sotto (Mat 28/12: strade che si montano sopra)
      for(let q=1;q<=8;q++){ const t=q/8*dz; if(roadClear(px+mx*(hw+t)*sd,py+my*(hw+t)*sd)<0.4){ dz=Math.max(0.6,t-1.2); break; } }
      need.push(nd); D=hw+dz; g=GHC(px+mx*D*sd,py+my*D*sd); const yo=g-0.3;
      const ox=px+mx*D*sd, oy=py+my*D*sd; sp.push(ex,y-0.03,-ey, ox,yo,-oy); su.push(ex/14,ey/14, ox/14,oy/14); }
    if(i){ const a=sb-4, nb=need.length;
      // un pezzo di scarpata che finirebbe sull'asfalto di un'altra via non si disegna
      const free=(e0,o0,e1,o1)=>{ for(const u of [0.25,0.5,0.75]) for(const w of [0.3,0.65,1]){ const X=j=>sp[3*e0+j]*(1-u)*(1-w)+sp[3*o0+j]*(1-u)*w+sp[3*e1+j]*u*(1-w)+sp[3*o1+j]*u*w; if(roadClear(X(0),-X(2))<-0.35) return false; } return true; };
      if((need[nb-2]||need[nb-4])&&free(a,a+1,a+4,a+5)) si.push(a,a+1,a+4, a+1,a+5,a+4); if((need[nb-1]||need[nb-3])&&free(a+2,a+3,a+6,a+7)) si.push(a+2,a+6,a+3, a+3,a+6,a+7); } }   // solo dove la strada sta sopra il prato
  const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(sp,3)); geo.setAttribute('uv',new THREE.Float32BufferAttribute(su,2)); geo.setIndex(si); geo.computeVertexNormals();
  addTiles(geo,groundMat,"s"); BORDI=SKIRT.slice(); SKIRT.length=0; if(!TER) SOLID.push([sp,si,-2]); }
// Mat 28/12 "ci si infila sotto le strade": l'ambulanza poggia sui triangoli davvero disegnati (asfalto, incroci, scarpate), in una griglia da 15 m
const mkFloor=SOLID=>{ const C=15; let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9, nt=0; for(const [p,ix] of SOLID){ nt+=ix.length/3; for(let i=0;i<p.length;i+=3){ x0=Math.min(x0,p[i]); x1=Math.max(x1,p[i]); y0=Math.min(y0,-p[i+2]); y1=Math.max(y1,-p[i+2]); } }
  const w=Math.floor((x1-x0)/C)+1, h=Math.floor((y1-y0)/C)+1, T=new Float32Array(nt*9), O=new Int32Array(nt), st=new Int32Array(w*h+1); let n=0;
  for(const [p,ix,ow] of SOLID) for(let i=0;i<ix.length;i+=3,n++){ O[n]=typeof ow==='number'?ow:ow[i/3]; for(let j=0;j<3;j++){ const q=3*ix[i+j]; T[9*n+3*j]=p[q]; T[9*n+3*j+1]=-p[q+2]; T[9*n+3*j+2]=p[q+1]; } }
  const each=(t,f)=>{ const q=9*t, a=Math.floor((Math.min(T[q],T[q+3],T[q+6])-x0)/C), b=Math.floor((Math.max(T[q],T[q+3],T[q+6])-x0)/C), c=Math.floor((Math.min(T[q+1],T[q+4],T[q+7])-y0)/C), d=Math.floor((Math.max(T[q+1],T[q+4],T[q+7])-y0)/C);
    for(let j=Math.max(0,c);j<=Math.min(h-1,d);j++) for(let i=Math.max(0,a);i<=Math.min(w-1,b);i++) f(j*w+i); };
  for(let t=0;t<nt;t++) each(t,c=>st[c+1]++); for(let i=0;i<w*h;i++) st[i+1]+=st[i];
  const L=new Int32Array(st[w*h]), at0=st.slice(); for(let t=0;t<nt;t++) each(t,c=>{ L[at0[c]++]=t; }); SOLID.length=0;
  return {C,x0,y0,w,h,T,O,st,L}; };
const FLOOR=mkFloor(SOLID); let FLOOR2=null;   // il secondo: marciapiedi
const FL={z:0,own:-3,max:0}, STEP=1.3;   // own: ≥0 tratto di strada, -1 incrocio, -2 scarpata, -3 prato
// superficie più alta sotto il mezzo; i ponti contano solo se zref è già alla loro quota. Niente muri sull'erba: sulle scarpate si sale sempre
// (Mat 28/12, video: contro i terrapieni si restava bloccati); max = la più alta, ponti esclusi
function floorAt(x,y,zref){ const g=GH(x,y); FL.z=g; FL.own=-3; FL.max=g; pianoF(FLOOR,x,y,zref); if(FLOOR2) pianoF(FLOOR2,x,y,zref); return FL; }
function pianoF(F,x,y,zref){ const i=Math.floor((x-F.x0)/F.C), j=Math.floor((y-F.y0)/F.C); if(i<0||j<0||i>=F.w||j>=F.h) return;
  const T=F.T, c=j*F.w+i; let lo=1e9, lown=-3;
  for(let q=F.st[c];q<F.st[c+1];q++){ const t=F.L[q], a=9*t, x3=T[a+6], y3=T[a+7], ux=T[a]-x3, uy=T[a+1]-y3, vx=T[a+3]-x3, vy=T[a+4]-y3, D=ux*vy-uy*vx; if(D<1e-7&&D>-1e-7) continue;
    const px=x-x3, py=y-y3, u=(px*vy-py*vx)/D, v=(ux*py-uy*px)/D; if(u<-1e-4||v<-1e-4||u+v>1.0001) continue;
    const z=T[a+8]+u*(T[a+2]-T[a+8])+v*(T[a+5]-T[a+8]); let o=F.O[t]; const dk=o>=EN; if(dk) o-=EN;
    if(!dk&&z>FL.max) FL.max=z;
    if((!dk||z<=zref+STEP)&&z>FL.z){ FL.z=z; FL.own=o; } }
}
// piazzale del PS: sopra il prato e sopra le scarpate delle strade intorno
const lotZ=(x,y)=>PSN&&OSP&&OSP.stanza(x,y)?OSP.piano(x)-0.055:Math.max(surfZ(x,y),floorAt(x,y,0).max);
// cavalcavia: soletta di cemento, parapetti e spalle
{ const pos=[], idx=[], o={}; const quad=(a,b,c,d)=>{ const n=pos.length/3; pos.push(...a,...b,...c,...d); idx.push(n,n+1,n+2,n,n+2,n+3); };
  for(const d of DECK){ if(d.gap<3) continue; const m=Math.max(2,Math.ceil((d.s1-d.s0)/4)), w=d.hw+0.35, V=(q,sd,dz)=>[q.x+q.hy*w*sd,q.z+dz,-(q.y-q.hx*w*sd)];
    const Q=[]; for(let i=0;i<=m;i++) Q.push({...at(2*d.k,d.s0+(d.s1-d.s0)*i/m,o)});
    for(let i=0;i<m;i++){ const a=Q[i], b=Q[i+1]; quad(V(a,-1,-0.9),V(a,1,-0.9),V(b,1,-0.9),V(b,-1,-0.9));
      for(const sd of [-1,1]){ quad(V(a,sd,-0.9),V(b,sd,-0.9),V(b,sd,0.85),V(a,sd,0.85));
        const I=(q,dz)=>[q.x+q.hy*(w-0.3)*sd,q.z+dz,-(q.y-q.hx*(w-0.3)*sd)]; quad(I(a,0),I(b,0),I(b,0.85),I(a,0.85)); quad(I(a,0.85),I(b,0.85),V(b,sd,0.85),V(a,sd,0.85)); } }
    for(const q of [Q[0],Q[m]]){ let g=1e9; for(const sd of [-1,0,1]) g=Math.min(g,GH(q.x+q.hy*w*sd,q.y-q.hx*w*sd)); if(q.z-0.9>g) quad(V(q,-1,-0.1),V(q,1,-0.1),V(q,1,g-q.z-0.5),V(q,-1,g-q.z-0.5)); } }
  const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); geo.setIndex(idx); geo.computeVertexNormals();
  const m=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({color:0x9a9a94,side:THREE.DoubleSide})); m.frustumCulled=false; scene.add(m); }
// quota sotto la soletta di un ponte che passa sopra (x,y) per chi sta a quota z; 1e9 se sopra non c'è niente
function deckOver(x,y,z){ let r=1e9; const o={}; for(const d of DECK){ if(d.gap<3) continue; at(2*d.k,d.sc,o); const dx=x-o.x, dy=y-o.y; if(dx*dx+dy*dy>2500) continue; const s=d.sc+dx*o.hx+dy*o.hy; if(s<d.s0||s>d.s1) continue;
    at(2*d.k,s,o); if(Math.abs((x-o.x)*o.hy-(y-o.y)*o.hx)<d.hw+1&&o.z>z+3) r=Math.min(r,o.z-0.9); } return r; }
// quota del terreno o dell'asfalto sotto un punto qualsiasi (ambulanze degli altri, persone, insegne)
function surfZ(x,y,zref){ const d=roadClear(x,y,zref); if(d>=40) return GH(x,y); const zr=RZ.z+0.06, g=TER?GH(x,y):Math.max(GH(x,y),zr-Math.max(0,d)); if(d>=1.5) return g; return d<=0?zr:zr+(g-zr)*(d/1.5); }
const BPOLY=[], BGRID=new Map(), BC=30, bkey=(x,y)=>Math.floor(x/BC)*100003+Math.floor(y/BC);
// ── Pronto Soccorso nuovo (Mat 27/12): nella curva di Via Scialoja, davanti all'ospedale, un piazzale con il parcheggio
// delle ambulanze e l'edificio del PS con il passaggio coperto dove si entra con l'ambulanza ──
const FERME=[];   // ambulanze parcheggiate al PS
let PSL=(()=>{ const ox=PSN?-356:PS_POS.cx, oy=PSN?1189.6:PS_POS.cy, X0=-90, Y0=-4, NXc=120, NYc=100, ok=new Uint8Array(NXc*NYc), id=(i,j)=>j*NXc+i;
  // il piazzale = tutto l'interno della curva (riempimento da un punto in mezzo), staccato 0,2 m dall'asfalto
  const free=(i,j)=>roadClear(ox+X0+i+0.5,oy+Y0+j+0.5)>0.2;
  let si=-1, sj=-1; for(let r=0;r<12&&si<0;r++) for(let a=0;a<16;a++){ const i=Math.round(-X0-30+Math.cos(a/16*2*PI)*r*2), j=Math.round(-Y0+25+Math.sin(a/16*2*PI)*r*2); if(i>=0&&j>=0&&i<NXc&&j<NYc&&free(i,j)){ si=i; sj=j; break; } }
  if(si<0) return null;
  const st=[[si,sj]]; ok[id(si,sj)]=1; let n=0, open=false, cx=0, cy=0;
  while(st.length){ const [i,j]=st.pop(); n++; cx+=i; cy+=j; for(const [a,b] of [[i+1,j],[i-1,j],[i,j+1],[i,j-1]]){ if(a<0||b<0||a>=NXc||b>=NYc){ open=true; continue; } if(!ok[id(a,b)]&&free(a,b)){ ok[id(a,b)]=1; st.push([a,b]); } } }
  if(open||n<600) return null;
  cx=cx/n; cy=cy/n;
  const inL=(x,y)=>{ const i=Math.floor(x-ox-X0), j=Math.floor(y-oy-Y0); return i>=0&&j>=0&&i<NXc&&j<NYc&&ok[id(i,j)]===1; };
  if(PSN) return {ok,ox,oy,X0,Y0,NXc,NYc,inL};
  // edificio: lato lungo come Via Scialoja davanti all'ospedale; passaggio coperto da parte a parte
  const ux=PS_POS.hx, uy=PS_POS.hy; let nx=-uy, ny=ux;
  const fits=(px,py,L,W,m)=>{ for(let a=-L/2-m;a<=L/2+m;a+=1.5) for(let b=-W/2-m;b<=W/2+m;b+=1.5){ const x=px+ux*a+nx*b, y=py+uy*a+ny*b; if(!inL(x,y)||roadClear(x,y)<2.5) return false; } return true; };
  let B=null;
  for(const [L,W] of [[24,13],[20,12],[17,11]]){ let bd=1e9;
    for(let j=0;j<NYc;j+=1) for(let i=0;i<NXc;i+=1){ if(!ok[id(i,j)]) continue; const px=ox+X0+i+0.5, py=oy+Y0+j+0.5; if(!fits(px,py,L,W,1)) continue;
      const d=Math.hypot(i-cx,j-cy); if(d<bd){ bd=d; B={x:px,y:py,L,W}; } }
    if(B) break; }
  if(!B) return null;
  // il lato verso la strada dell'ospedale guarda le piazzole
  if((PS_POS.x-B.x)*nx+(PS_POS.y-B.y)*ny<0){ nx=-nx; ny=-ny; }
  // piazzole lungo il lato del PS: in fila, col muso verso l'uscita (davanti a te c'è il piazzale, dietro la telecamera è libera)
  const rows=[]; for(const sd of [1,-1]){ const row=[]; for(const k of [-1,0,1]){ const cxb=B.x+ux*k*8+nx*sd*(B.W/2+3.0), cyb=B.y+uy*k*8+ny*sd*(B.W/2+3.0);
      let good=true; for(const [p,q] of [[-3.8,-1.7],[3.8,-1.7],[-3.8,1.7],[3.8,1.7],[0,0]]){ const x=cxb+ux*p+nx*q, y=cyb+uy*p+ny*q; if(!inL(x,y)||roadClear(x,y)<1) good=false; }
      if(good) row.push({x:cxb,y:cyb,k}); } rows.push(row); }
  let fw=1; { let a=0, b=0; for(let t=12;t<45;t+=3){ if(inL(B.x+ux*t+nx*(B.W/2+3),B.y+uy*t+ny*(B.W/2+3))) a++; if(inL(B.x-ux*t+nx*(B.W/2+3),B.y-uy*t+ny*(B.W/2+3))) b++; } if(b>a) fw=-1; }
  rows.forEach(r=>r.sort((p,q)=>(q.k-p.k)*fw));
  const bays=rows[0].map(b=>({x:b.x,y:b.y,hx:ux*fw,hy:uy*fw})), parked=rows[1].length>=1?rows[1].map(b=>({x:b.x,y:b.y,hx:ux*fw,hy:uy*fw})):[];
  // muri del PS per gli urti (il passaggio in mezzo resta libero)
  const BW=2.6;
  for(const sd of [1,-1]){ const xs=[], ys=[]; for(const [a,b] of [[-B.L/2,BW],[B.L/2,BW],[B.L/2,B.W/2],[-B.L/2,B.W/2]]){ xs.push(B.x+ux*a+nx*b*sd); ys.push(B.y+uy*a+ny*b*sd); }
    const bp={xs:Float32Array.from(xs),ys:Float32Array.from(ys),x0:Math.min(...xs),x1:Math.max(...xs),y0:Math.min(...ys),y1:Math.max(...ys)}, k=BPOLY.length; BPOLY.push(bp);
    for(let a=Math.floor((bp.x0-2)/BC);a<=Math.floor((bp.x1+2)/BC);a++) for(let c=Math.floor((bp.y0-2)/BC);c<=Math.floor((bp.y1+2)/BC);c++){ const kk=a*100003+c; let l=BGRID.get(kk); if(!l) BGRID.set(kk,l=[]); l.push(k); } }
  return {ok,ox,oy,X0,Y0,NXc,NYc,inL,B,ux,uy,nx,ny,bays,parked,BW};
})();
// Ospedale di Stato (cr/ospedale.js): il piazzale davanti alla pensilina è asfalto, le sagome servono per gli urti
const OSP=(()=>{ try{ if(!OSPM||!OSPM.zona||Math.hypot(R.H[0]/10+302.2,R.H[1]/10-1133)>5) return null; const z=OSPM.zona({roadClear}); if(PSL&&PSL.inL) z.parcheggio(PSL.inL); if(TER) TER.spiana=z.spiana;
  for(const l of z.sagome){ const xs=l.map(p=>p[0]), ys=l.map(p=>p[1]), bp={xs:Float32Array.from(xs),ys:Float32Array.from(ys),x0:Math.min(...xs),x1:Math.max(...xs),y0:Math.min(...ys),y1:Math.max(...ys)}, k=BPOLY.length; BPOLY.push(bp);
    for(let a=Math.floor((bp.x0-2)/BC);a<=Math.floor((bp.x1+2)/BC);a++) for(let c=Math.floor((bp.y0-2)/BC);c<=Math.floor((bp.y1+2)/BC);c++){ const kk=a*100003+c; let q=BGRID.get(kk); if(!q) BGRID.set(kk,q=[]); q.push(k); } }
  return z; }catch(e){ console.warn('ospedale',e); return null; } })();
let OSPG=null;
if(PSN){ if(!PSL) PSL={inL:()=>false}; if(OSP) Object.assign(PSL,{bays:OSP.bays,parked:OSP.parked,nuovo:true}); else PSL=null; }
const inLot=(x,y)=>(!!PSL&&PSL.inL(x,y))||(!!OSP&&OSP.inL(x,y));

// piante degli edifici tenuti, per gli urti (Mat 27/12: contro le case si sbatte)
// ── edifici veri (pianta OSM, altezza vera se c'è): finestre accese di notte ──
// Mat 27/12 "le case come nella realtà": stessa pianta e posto veri, ma intonaco a colori, piani da 3,1 m,
// finestre con persiane una ogni 3,2 m, tetto a padiglione in coppi per le case, tetto piano per i palazzi grandi
{
  const FW=3.2, FH=3.1;   // modulo: una finestra per piano
  const wallTex=ctex(cv(256,256,(x,w,h)=>{ x.fillStyle='#f4f0e8'; x.fillRect(0,0,w,h);
    for(let i=0;i<2600;i++){ x.fillStyle=Math.random()<.5?'rgba(0,0,0,.045)':'rgba(255,255,255,.08)'; x.fillRect(Math.random()*w,Math.random()*h,2,2); }
    for(let r=0;r<4;r++) for(let c=0;c<4;c++){ const X=c*64, Y=r*64, op=Math.random();
      x.fillStyle='rgba(0,0,0,.10)'; x.fillRect(X,Y+60,64,4);                     // marcapiano
      x.fillStyle='#e9e3d6'; x.fillRect(X+19,Y+14,26,36);                          // cornice
      x.fillStyle='#2b2f38'; x.fillRect(X+22,Y+17,20,30);                          // vetro
      x.fillStyle='rgba(255,255,255,.18)'; x.fillRect(X+24,Y+19,6,26);
      const sh=['#3f5e3a','#5a3b2a','#6a6f58','#3f5e3a'][(r+c)%4];                // persiane
      if(op<0.3){ x.fillStyle=sh; x.fillRect(X+22,Y+17,20,30); x.fillStyle='rgba(0,0,0,.25)'; for(let k=0;k<7;k++) x.fillRect(X+22,Y+19+k*4,20,1.4); }
      else { x.fillStyle=sh; x.fillRect(X+11,Y+17,9,30); x.fillRect(X+44,Y+17,9,30); x.fillStyle='rgba(0,0,0,.25)'; for(let k=0;k<7;k++){ x.fillRect(X+11,Y+19+k*4,9,1.2); x.fillRect(X+44,Y+19+k*4,9,1.2); } }
      x.fillStyle='#d9d2c3'; x.fillRect(X+18,Y+49,28,3); } }));               // davanzale
  const winTex=ctex(cv(256,256,(x,w,h)=>{ x.fillStyle='#000'; x.fillRect(0,0,w,h);
    for(let r=0;r<4;r++) for(let c=0;c<4;c++){ if(Math.random()<0.4){ x.fillStyle=Math.random()<.8?'#ffcf7a':'#cfe0ff'; x.fillRect(c*64+22,r*64+17,20,30); } } }));
  const roofTex=ctex(cv(128,128,(x,w,h)=>{ x.fillStyle='#ffffff'; x.fillRect(0,0,w,h);
    for(let r=0;r<16;r++) for(let c=0;c<8;c++){ const X=c*16+(r%2?8:0), Y=r*8; x.fillStyle='rgba(0,0,0,'+(0.08+Math.random()*0.12)+')'; x.fillRect(X,Y+5,16,3); x.fillStyle='rgba(255,255,255,.12)'; x.fillRect(X+2,Y,5,5); } }));
  wallTex.wrapS=wallTex.wrapT=winTex.wrapS=winTex.wrapT=roofTex.wrapS=roofTex.wrapT=THREE.RepeatWrapping;
  const wms=[0,1,2,3].map(()=>new THREE.MeshLambertMaterial({map:wallTex, emissiveMap:winTex, emissive:0xffffff, vertexColors:true, side:THREE.DoubleSide})); wms.forEach(m=>m.userData.ps3='muro'); DN.wins=wms; DN.win=wms[0];
  const rm=new THREE.MeshLambertMaterial({map:roofTex, vertexColors:true, side:THREE.DoubleSide}); rm.userData.ps3='tetto';
  // facciate vere (Higgsfield): 0 crema/persiane verdi, 1 ocra/persiane marroni, 2 rosa con balconi, 3 pietra (centro storico)
  const photoCol=new THREE.Color(1,1,1);
  wms.forEach((m,i)=>crImg('facciata'+i,im=>{ const t=new THREE.Texture(im); t.colorSpace=THREE.SRGBColorSpace; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=maxAniso; t.needsUpdate=true; m.map=t; m.userData.photo=true; m.needsUpdate=true; if(m.userData.geo) setCols(m.userData.geo,true); }));
  crImg('tetto',im=>{ const t=new THREE.Texture(im); t.colorSpace=THREE.SRGBColorSpace; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=maxAniso; t.needsUpdate=true; rm.map=t; rm.needsUpdate=true; if(rm.userData.geo) setCols(rm.userData.geo,true); });
  function setCols(g,photo){ const a=g.getAttribute('color'), src=photo?g.userData.cp:g.userData.cd; a.array.set(src); a.needsUpdate=true; }
  const CIT=(R.C||[]).find(c=>/Citt/.test(c[0])), cx0=CIT?CIT[1]/10:1e9, cy0=CIT?CIT[2]/10:1e9;
  const fm=new THREE.MeshLambertMaterial({color:0x8c8a84, side:THREE.DoubleSide});
  // intonaci tipici: crema, ocra, rosa antico, giallo, bianco, pietra del Titano
  const WALLC=[0xf1e6cf,0xe8cf9f,0xe6b8a0,0xf0dc9a,0xf6f2ea,0xd8cdb8,0xe9d3b5,0xcfc6b5].map(c=>new THREE.Color(c));
  const ROOFC=[0xb5654a,0xa4553a,0x9a5a45,0xb97a5a].map(c=>new THREE.Color(c));
  const W4=[0,1,2,3].map(()=>({p:[],u:[],c:[],cp:[]})), rp=[], ru=[], rc=[], rcp=[], fp=[];
  let seed=7; const rnd=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; };
  let BSKIP=0; window.CR_BSKIP=()=>BSKIP;
  for(const b of R.B){
    const n=(b.length-1)>>1; if(n<3) continue;
    const xs=[], ys=[]; let mx=0,my=0, A=0;
    for(let i=0;i<n;i++){ xs.push(b[1+2*i]/10); ys.push(b[2+2*i]/10); mx+=xs[i]; my+=ys[i]; } mx/=n; my/=n;
    for(let i=0;i<n;i++){ const j=(i+1)%n; A+=xs[i]*ys[j]-xs[j]*ys[i]; } A=Math.abs(A)/2;
    const r1=rnd(), r2=rnd(), r3=rnd();
    if(OSP&&A>5000&&Math.hypot(mx+350,my-1135)<60) continue;   // l'ospedale lo disegna cr/ospedale.js
    if(Math.hypot(mx-PS_POS.cx,my-PS_POS.cy)<16) continue;
    if(inLot(mx,my)||xs.some((x,i)=>inLot(x,ys[i]))) continue;   // il piazzale del PS resta libero
    { let bad=roadClear(mx,my)<1?99:0; for(let i=0;i<n&&!bad;i++) if(roadClear(xs[i],ys[i])<-1.5) bad++; if(bad){ BSKIP++; continue; } }   // niente case sull'asfalto
    // altezza: quella vera, altrimenti dai piani tipici per la grandezza della pianta (A < 40 m²: garage/baracca)
    { const bp={xs:Float32Array.from(xs),ys:Float32Array.from(ys),x0:Math.min(...xs),x1:Math.max(...xs),y0:Math.min(...ys),y1:Math.max(...ys)}, id=BPOLY.length; BPOLY.push(bp);
      for(let a=Math.floor((bp.x0-2)/BC);a<=Math.floor((bp.x1+2)/BC);a++) for(let c=Math.floor((bp.y0-2)/BC);c<=Math.floor((bp.y1+2)/BC);c++){ const kk=a*100003+c; let l=BGRID.get(kk); if(!l) BGRID.set(kk,l=[]); l.push(id); } }
    const fl=b[0]>0?Math.max(1,Math.round(b[0]/10/FH)):A<40?1:A<160?2+(r1<.4?1:0):A<500?3+(r1<.5?1:0):4+Math.floor(r1*2);
    const h=b[0]>0?b[0]/10:fl*FH+0.4;
    const col=A<40?WALLC[7]:WALLC[Math.floor(r2*7)], dk=0.9+r3*0.12;
    const old=Math.hypot(mx-cx0,my-cy0)<550;
    const ft=old?(r1<.75?3:0):A<160?(r2<.55?0:1):A<600?[0,1,2][Math.floor(r2*3)]:2, Wt=W4[ft], pk=0.88+r3*0.17;
    let per=Math.floor(r1*4)*FW;
    // in salita: la casa sta alla quota media del terreno e i muri scendono fino al punto più basso
    let bz=0, bmin=1e9; for(let i=0;i<n;i++){ const g=GH(xs[i],ys[i]); bz+=g; bmin=Math.min(bmin,g); } bz/=n; const BOT=Math.min(-0.6,bmin-bz-0.6), vb=BOT/(FH*4);
    const L0=W4.map(w=>w.p.length), Lr=rp.length, Lf=fp.length;
    for(let i=0;i<n;i++){
      const j=(i+1)%n, x0=xs[i], y0=ys[i], x1=xs[j], y1=ys[j], l=Math.hypot(x1-x0,y1-y0);
      const u0=per/(FW*4), u1=(per+l)/(FW*4), v1=h/(FH*4); per+=l;
      Wt.p.push(x0,BOT,-y0, x1,BOT,-y1, x1,h,-y1, x0,BOT,-y0, x1,h,-y1, x0,h,-y0);
      Wt.u.push(u0,vb, u1,vb, u1,v1, u0,vb, u1,v1, u0,v1);
      for(let k=0;k<6;k++){ Wt.c.push(col.r*dk,col.g*dk,col.b*dk); Wt.cp.push(pk,pk,pk*0.98); }
    }
    // tetto: a padiglione (coppi) per le case fino a ~450 m², piano con cornice per i palazzi grandi
    if(A<450&&n<=14){
      const rh=Math.min(3.2,0.9+Math.sqrt(A)*0.17), rcol=ROOFC[Math.floor(r2*4)], ov=0.45;
      for(let i=0;i<n;i++){ const j=(i+1)%n;
        const ex0=xs[i]+(xs[i]-mx)*ov/Math.max(2,Math.hypot(xs[i]-mx,ys[i]-my)), ey0=ys[i]+(ys[i]-my)*ov/Math.max(2,Math.hypot(xs[i]-mx,ys[i]-my));
        const ex1=xs[j]+(xs[j]-mx)*ov/Math.max(2,Math.hypot(xs[j]-mx,ys[j]-my)), ey1=ys[j]+(ys[j]-my)*ov/Math.max(2,Math.hypot(xs[j]-mx,ys[j]-my));
        const l=Math.hypot(ex1-ex0,ey1-ey0), d=Math.hypot((ex0+ex1)/2-mx,(ey0+ey1)/2-my);
        rp.push(ex0,h-0.1,-ey0, ex1,h-0.1,-ey1, mx,h+rh,-my); ru.push(0,0, l/4,0, l/8,Math.hypot(d,rh)/2);
        for(let k=0;k<3;k++){ rc.push(rcol.r,rcol.g,rcol.b); rcp.push(pk*1.02,pk,pk*0.97); }
      }
    } else {
      const tri=THREE.ShapeUtils.triangulateShape(xs.map((x,i)=>new THREE.Vector2(x,ys[i])),[]);
      for(const t of tri) for(const i of t) fp.push(xs[i],h,-ys[i]);
      for(let i=0;i<n;i++){ const j=(i+1)%n; fp.push(xs[i],h,-ys[i], xs[j],h,-ys[j], xs[j],h+0.7,-ys[j], xs[i],h,-ys[i], xs[j],h+0.7,-ys[j], xs[i],h+0.7,-ys[i]); }
    }
    W4.forEach((w,i)=>{ for(let q=L0[i]+1;q<w.p.length;q+=3) w.p[q]+=bz; }); for(let q=Lr+1;q<rp.length;q+=3) rp[q]+=bz; for(let q=Lf+1;q<fp.length;q+=3) fp[q]+=bz;
  }
  const geo=(p,u,c)=>{ const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); if(u) g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2)); if(c) g.setAttribute('color',new THREE.Float32BufferAttribute(c,3)); g.computeVertexNormals(); return g; };
  W4.forEach((w,i)=>{ if(!w.p.length) return; const g=geo(w.p,w.u,w.c); g.userData.cd=new Float32Array(w.c); g.userData.cp=new Float32Array(w.cp); wms[i].userData.geo=g;
    if(wms[i].userData.photo) setCols(g,true); addTiles(g,wms[i],'c'); });   // a quadri: si disegnano solo le case inquadrate
  const rg=geo(rp,ru,rc); rg.userData.cd=new Float32Array(rc); rg.userData.cp=new Float32Array(rcp); rm.userData.geo=rg; if(rm.map&&rm.map.isTexture&&!rm.map.isCanvasTexture) setCols(rg,true);
  addTiles(rg,rm,'c'); addTiles(geo(fp),fm,'c');
}

// ── prato, alberi e lampioni lungo le strade vere ──
let VERDE=[], ARREDO=null;
{
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9; for(let i=0;i<NN;i++){ x0=Math.min(x0,NX[i]); x1=Math.max(x1,NX[i]); y0=Math.min(y0,NY[i]); y1=Math.max(y1,NY[i]); }
  grassTex.repeat.set(1,1);
  // prato con le salite vere, a pezzi da 20×20 celle (500 m): ognuno si disegna solo se è nell'inquadratura
  const gm=groundMat; DN.ground=gm;
  if(TER) TER.nasce(gm,scene);
  const G=GQ, CH=20;
  for(let cj=0;cj<G.h-1;cj+=CH) for(let ci=0;ci<G.w-1;ci+=CH){
    const nw=Math.min(CH,G.w-1-ci), nh=Math.min(CH,G.h-1-cj), pos=[], uv=[], idx=[];
    for(let j=0;j<=nh;j++) for(let i=0;i<=nw;i++){ const x=G.x0+(ci+i)*G.d, y=G.y1-(cj+j)*G.d; pos.push(x,G.z[(cj+j)*G.K*G.W+(ci+i)*G.K]-0.02,-y); uv.push(x/14,y/14); }
    const K=G.K, fv=new Map(), V=(i,j)=>{ if(i%K===0&&j%K===0) return j/K*(nw+1)+i/K; const q=j*4096+i; let v=fv.get(q); if(v===undefined){ v=pos.length/3; const gi=ci*K+i, gj=cj*K+j, x=G.x0+gi*G.e, y=G.y1-gj*G.e; pos.push(x,G.z[gj*G.W+gi]-0.02,-y); uv.push(x/14,y/14); fv.set(q,v); } return v; };
    for(let j=0;j<nh;j++) for(let i=0;i<nw;i++){ if(G.RF[(cj+j)*G.w+ci+i]){ for(let v=0;v<K;v++) for(let u=0;u<K;u++){ const a=V(i*K+u,j*K+v), b=V(i*K+u+1,j*K+v), c=V(i*K+u,j*K+v+1), d=V(i*K+u+1,j*K+v+1); idx.push(a,c,b, b,c,d); } continue; }
      const a=j*(nw+1)+i, b=a+1, c=a+nw+1, d=c+1; idx.push(a,c,b, b,c,d); }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere();
    const me=new THREE.Mesh(g,gm); me.userData.kind='g'; scene.add(me); }
  const pines=[], bushes=[], poles=[], heads=[], pools=[]; const o={};
  let seed=11; const rnd=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; };
  for(let k=0;k<EN;k++){
    const c=ECLS[k], L=ELEN[k], hw=EW(k)/2;
    if(c<=3){ for(let s=12,i=0;s<L-6;s+=38,i++){ at(2*k,s,o); const sd=i%2?1:-1, d=hw+1.2;
      const x=o.x+o.hy*d*sd, y=o.y-o.hx*d*sd; if(roadClear(x,y)<0.8||inLot(x,y)) continue; const gz=o.z-GH(x,y)>2?surfZ(x,y,o.z):Math.min(GH(x,y),o.z); if(inDeck(k,s)) continue; poles.push({x,y:gz+3.6,z:-y}); heads.push({px:x,pz:-y,x:x-o.hy*1.1*sd,y:gz+7.2,z:-(y+o.hx*1.1*sd)}); if(Math.abs(o.gz)<0.025) pools.push({x:x-o.hy*2.6*sd,y:o.z+0.14,z:-(y+o.hx*2.6*sd)}); } }
    if(c>=2){ for(let s=rnd()*30;s<L;s+=26+rnd()*48){ at(2*k,s,o); const sd=rnd()<.5?1:-1, d=hw+3+rnd()*16;
      const t={x:o.x+o.hy*d*sd, z:-(o.y-o.hx*d*sd), s:.8+rnd()*1.1, r:rnd()*6}; if(Math.hypot(t.x-PS_POS.cx,-t.z-PS_POS.cy)<22||roadClear(t.x,-t.z)<1.5+1.5*t.s||inLot(t.x,-t.z)) continue; t.y=GH(t.x,-t.z); (rnd()<.65?pines:bushes).push(t); } }
  }
  const cone=new THREE.ConeGeometry(1.5,5,7); cone.translate(0,3.6,0);
  const trunk=new THREE.CylinderGeometry(.18,.26,1.2,4,1,true); trunk.translate(0,.6,0);
  const bush=new THREE.IcosahedronGeometry(1.7,0); bush.translate(0,1.3,0);
  VERDE=[instanced(cone,lam(0x1d3828),pines), instanced(trunk,lam(0x3a2a1e),pines), instanced(bush,lam(0x22402c),bushes)]; scene.add(...VERDE); ARREDO={pines,bushes,heads};
  scene.add(instanced(new THREE.CylinderGeometry(.11,.15,7.2,5,1,true),lam(0x8a8f98),poles));
  DN.heads=new THREE.MeshBasicMaterial({color:0xffe2b0}); scene.add(instanced(boxG(.6,.16,.6),DN.heads,heads));
  const pg=new THREE.PlaneGeometry(11,11); pg.rotateX(-PI/2);
  DN.pools=new THREE.MeshBasicMaterial({map:poolTex,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:.45});
  scene.add(instanced(pg,DN.pools,pools));
}

// ── targhe con il nome della via (Mat 27/12): su un palo all'inizio di ogni via, agli incroci dove il nome cambia.
// Sono migliaia: se ne disegnano solo le 16 più vicine (riciclate mentre guidi) ──
const VIE=(()=>{ const out=[], seen=new Set(), o={};
  for(let k=0;k<EN;k++){ if(ENM[k]<0) continue; const nm=R.names[ENM[k]];
    for(const end of [0,1]){ const v=end?EB[k]:EA[k], deg=OUT[v].length+INC[v].length; if(deg<3) continue;
      let other=false; for(const d of OUT[v].concat(INC[v])){ const kk=d>>1; if(kk!==k&&ENM[kk]!==ENM[k]) other=true; } if(!other) continue;
      const key=v+'|'+ENM[k]; if(seen.has(key)) continue; seen.add(key);
      const de=end?2*k+1:2*k, L=ELEN[k]; if(L<14) continue; at(de,Math.min(9,L*0.4),o); const hw=EW(k)/2+1.1;
      const x=o.x+o.hy*hw, y=o.y-o.hx*hw; if(roadClear(x,y)<0.5) continue;
      out.push({x,y,yaw:Math.atan2(-o.hx,o.hy),nm}); } }
  return out; })();
const vieSigns=(()=>{ const pool=[], poleG=new THREE.CylinderGeometry(.05,.05,3.2,6), plateG=new THREE.PlaneGeometry(3.6,0.9), back=lam(0x9a9ea6);
  for(let i=0;i<16;i++){ const g=new THREE.Group(); const pole=new THREE.Mesh(poleG,back); pole.position.y=1.6; g.add(pole);
    const cvs=document.createElement('canvas'); cvs.width=512; cvs.height=128; const tx=new THREE.CanvasTexture(cvs); tx.colorSpace=THREE.SRGBColorSpace; tx.anisotropy=maxAniso; tx.userData.keep=true;
    const mat=new THREE.MeshBasicMaterial({map:tx}); mat.userData.noPs1=true; for(const r of [0,PI]){ const pl=new THREE.Mesh(plateG,mat); pl.position.set(0,3.0,0); pl.rotation.y=-PI/4+r; g.add(pl); }  // due facce: la scritta non è mai a specchio   // di sbieco: si legge da tutte e due le strade
    g.visible=false; scene.add(g); pool.push({g,cvs,tx,nm:null,id:-1}); }
  function draw(p,nm){ const c=p.cvs.getContext('2d'); c.fillStyle='#f5f4ef'; c.fillRect(0,0,512,128); c.strokeStyle='#1d2a5a'; c.lineWidth=8; c.strokeRect(10,10,492,108);
    c.fillStyle='#1d2a5a'; let px=58; c.font=FONT(800,px); while(c.measureText(nm).width>460&&px>24){ px-=2; c.font=FONT(800,px); } c.textAlign='center'; c.textBaseline='middle'; c.fillText(nm,256,68); p.tx.needsUpdate=true; }
  let t=0;
  return function(dt){ if((t-=dt)>0) return; t=0.5;
    const near=[]; for(let i=0;i<VIE.length;i++){ const v=VIE[i], d=Math.abs(v.x-P.x)+Math.abs(v.y-P.y); if(d<220) near.push([d,i]); }
    near.sort((a,b)=>a[0]-b[0]); const want=new Set(near.slice(0,pool.length).map(n=>n[1]));
    const free=pool.filter(p=>!want.has(p.id)); for(const p of pool) if(want.has(p.id)) want.delete(p.id);
    for(const p of free){ p.g.visible=false; p.id=-1; }
    for(const id of want){ const p=free.pop(); if(!p) break; const v=VIE[id]; p.id=id; if(p.nm!==v.nm){ p.nm=v.nm; draw(p,v.nm); }
      p.g.position.set(v.x,v.z??(v.z=surfZ(v.x,v.y)),-v.y); p.g.rotation.set(0,v.yaw,0); p.g.visible=true; } }; })();
// cielo: luna e stelle seguono la telecamera
const sky=new THREE.Group(); scene.add(sky);
{
  const moon=new THREE.Sprite(new THREE.SpriteMaterial({map:moonTex, fog:false, depthWrite:false}));
  moon.position.set(-250,330,-420); moon.scale.set(70,70,1); sky.add(moon); DN.moon=moon;
  const sun=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex, color:0xfff4d6, fog:false, depthWrite:false, blending:THREE.AdditiveBlending, transparent:true}));
  sun.scale.set(70,70,1); sun.material.opacity=.8; sky.add(sun); DN.sun=sun;
  const n=600, pos=new Float32Array(n*3);
  for(let i=0;i<n;i++){ const th=rand(0,2*PI), el=rand(0.15,1.3), r=600; pos[i*3]=r*Math.cos(el)*Math.sin(th); pos[i*3+1]=r*Math.sin(el); pos[i*3+2]=-r*Math.cos(el)*Math.cos(th); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos,3));
  DN.stars=new THREE.PointsMaterial({color:0xd4dbff,size:1.6,sizeAttenuation:false,fog:false,transparent:true,opacity:.75,depthWrite:false});
  sky.add(new THREE.Points(g,DN.stars));
}
// sole vero su San Marino all'ora del telefono (altezza e direzione), per giorno, tramonto e notte
function sunPos(date){
  const rad=PI/180, y0=Date.UTC(date.getUTCFullYear(),0,0), N=(date.getTime()-y0)/864e5;
  const decl=-23.44*Math.cos(2*PI/365*(N+10))*rad, lat=43.94*rad;
  const H=((date.getUTCHours()+date.getUTCMinutes()/60+12.46/15)-12)*15*rad;
  const el=Math.asin(Math.sin(lat)*Math.sin(decl)+Math.cos(lat)*Math.cos(decl)*Math.cos(H));
  const az=Math.atan2(-Math.sin(H),Math.tan(decl)*Math.cos(lat)-Math.sin(lat)*Math.cos(H));   // 0 = nord, verso est
  return {el,az};
}
const mixC=(a,b,t)=>{ const A=new THREE.Color(a), B=new THREE.Color(b); return A.lerp(B,clamp(t,0,1)); };
const qsOra=(()=>{ try{ const v=new URLSearchParams(location.search).get('ora'); return v!==null&&v!==''?+v:null; }catch(e){ return null; } })();
// meteo: sereno, pioggia (strada bagnata: meno tenuta e frenata) o nebbia (si vede poco)
const W={kind:'sereno'};
let PS3=null;   // grafica PS3, montata in fondo
const rain=(function(){
  const n=1400, pos=new Float32Array(n*6), sp=new Float32Array(n);
  for(let i=0;i<n;i++){ const x=rand(-40,40), y=rand(0,30), z=rand(-40,40); pos.set([x,y,z,x-0.15,y-0.9,z],i*6); sp[i]=rand(22,30); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const m=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0xaab8cc,transparent:true,opacity:.45,fog:false}));
  m.frustumCulled=false; m.visible=false; scene.add(m);
  return {m,pos,sp,n,
    step(dt,cx,cz){ if(!m.visible) return; const p=pos; for(let i=0;i<n;i++){ const o=i*6; let y=p[o+1]-sp[i]*dt; if(y<0) y+=30; p[o+1]=y; p[o+4]=y-0.9; }
      m.position.set(cx,(P.zs||0)-6,cz); g.attributes.position.needsUpdate=true; }};
})();
function setWeather(k){
  W.kind=k; rain.m.visible=k==='pioggia'; DN.d=undefined; applyDayNight();
  if(k==='pioggia') setTimeout(()=>{ if(G.state==='play') radio('Piove: strada bagnata, frena prima!'); },1500);
  if(k==='nebbia') setTimeout(()=>{ if(G.state==='play') radio('Nebbia fitta: occhio agli incroci.'); },1500);
}
function applyDayNight(){
  let now=new Date(); const fake=window.CR_ORA!=null?window.CR_ORA:qsOra;
  if(fake!=null&&!isNaN(fake)){ now=new Date(); now.setHours(Math.floor(fake),Math.round((fake%1)*60),0,0); }
  const {el,az}=sunPos(now), deg=el*180/PI;
  const d=clamp((deg+6)/14,0,1), dusk=clamp(1-Math.abs(deg-1)/7,0,1)*(deg>-6?1:0);
  if(DN.d!==undefined&&Math.abs(DN.d-d)<0.01&&Math.abs(DN.dusk-dusk)<0.01){ if(PS3&&PS3.on) PS3.clima(deg,az,W.kind); return; }
  DN.d=d; DN.dusk=dusk;
  const wet=W.kind==='pioggia', fogW=W.kind==='nebbia';
  const fog=mixC(0x1f2540,0xb7cde4,d).lerp(new THREE.Color(0xd9a07c),dusk*0.55);
  if(wet) fog.lerp(new THREE.Color(d>0.5?0x8a929c:0x1a1d26),0.6); if(fogW) fog.lerp(new THREE.Color(d>0.5?0xc9ccd0:0x3a3d46),0.75);
  scene.fog.color.copy(fog); scene.fog.near=fogW?8:wet?40:70+80*d; scene.fog.far=fogW?120:wet?260:430+320*d;
  const top=mixC(0x04050b,0x3d7fd6,d).lerp(new THREE.Color(0x2a3d78),dusk*0.4), mid=mixC(0x171c33,0x8fbbe8,d).lerp(new THREE.Color(0xe08a5a),dusk*0.6);
  if(wet||fogW){ top.lerp(fog,0.7); mid.lerp(fog,0.85); }
  const x=skyCv.getContext('2d'), g=x.createLinearGradient(0,0,0,256);
  g.addColorStop(0,'#'+top.getHexString()); g.addColorStop(.38,'#'+mid.getHexString()); g.addColorStop(.47,'#'+fog.getHexString()); g.addColorStop(1,'#'+fog.getHexString());
  x.fillStyle=g; x.fillRect(0,0,4,256); skyTex.needsUpdate=true;
  hemi.color.copy(mixC(0x7080bb,0xd6e6ff,d)); hemi.groundColor.copy(mixC(0x1c1c16,0x5a5444,d)); hemi.intensity=(0.75+0.45*d)*PI*(wet?0.8:1);
  moonLight.color.copy(mixC(0xa8b6ff,0xfff0d8,d).lerp(new THREE.Color(0xffb070),dusk*0.6)); moonLight.intensity=(0.45+1.35*d)*PI*(wet||fogW?0.45:1);
  if(d>0.05){ const r=100, ce=Math.cos(Math.max(el,0.12)); moonLight.position.set(r*ce*Math.sin(az),r*Math.sin(Math.max(el,0.12)),-r*ce*Math.cos(az)); }
  else moonLight.position.set(-30,60,20);
  DN.sun.visible=deg>-3&&!wet&&!fogW; { const r=560, e=Math.max(el,0.03); DN.sun.position.set(r*Math.cos(e)*Math.sin(az),r*Math.sin(e),-r*Math.cos(e)*Math.cos(az)); DN.sun.material.color.copy(mixC(0xffa060,0xfff4d6,clamp(deg/15,0,1))); }
  DN.moon.visible=d<0.6&&!wet&&!fogW; DN.moon.material.opacity=1-d/0.6; DN.moon.material.transparent=true; DN.stars.opacity=0.75*(1-d)*(1-d);
  DN.wins.forEach(m=>m.emissiveIntensity=0.06+0.94*(1-d)); if(DN.insegne) DN.insegne.forEach(m=>m.emissiveIntensity=0.12+0.6*(1-d)); DN.pools.opacity=0.45*(1-d); DN.heads.color.copy(mixC(0xffe2b0,0x8a8d94,d));
  DN.ground.color.copy(mixC(0x4d4d4d,0xffffff,d));
  if(DN.spot) DN.spot.intensity=60*(1-d*0.9);
  if(PS3&&PS3.on) PS3.clima(deg,az,W.kind);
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
  const fw=[]; for(const x of [-0.93,0.93]) for(const z of [-3+1.1,-3+4.73]){ const w=mesh(wheelG(0.37,0.3),TIRE,x,0.37,z,g); if(z<0) fw.push(w); }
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
  // garage: livrea (tinta sulle foto), cerchi colorati, assetto più basso, fiammate dallo scarico
  const tintables=[]; g.traverse(o=>{ if(o.isMesh&&o.material&&o.material.map&&o.material!==fp.material) tintables.push(o.material); });
  const rimM=lam(0xc0c4cc), rims=[]; for(const x of [-1.09,1.09]) for(const z of [-3+1.1,-3+4.73]){ const r=mesh(new THREE.CylinderGeometry(0.2,0.2,0.04,12),rimM,x,0.37,z,g); r.rotation.z=PI/2; r.visible=false; rims.push(r); }
  const fire=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xff7a1a,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false})); fire.position.set(0.7,0.35,3.3); fire.scale.set(1.2,1.2,1); fire.visible=false; g.add(fire);
  function setTint(c){ g.userData.tinta=c; tintables.forEach(m=>m.color.setHex(c)); }
  const RIMC={argento:0xc0c4cc,nero:0x1c1d22,oro:0xffc400,rosso:0xd0262f,blu:0x2f6dff};
  function setTune(lv,o){ o=o||{}; const rc=o.rim&&o.rim!=='std'?o.rim:(lv.gom>=3?'oro':'argento'); rims.forEach(r=>{ r.visible=lv.gom>=2||(o.rim&&o.rim!=='std'); }); rimM.color.setHex(RIMC[rc]||0xc0c4cc);
    g.userData.rim=lv.gom>=3||(o.rim&&o.rim!=='std')?rc:null; g.userData.low=lv.sos*0.04+(o.low?0.1:0); g.userData.fire=lv.sca>=3; }
  return {g,mL,mR,gL,gR,wheels:[],fw,tail,revL,siren,setTint,setTune,fire};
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
  const sign=mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:signTex}),0,5.6,0.3,g); signTex.userData.keep=true; sign.material.userData.noPs1=true;
  const gl=new THREE.SpriteMaterial({map:glowTex,color:0x8fb8ff,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false});
  for(const x of [-3,0,3]){ const s=new THREE.Sprite(gl); s.position.set(x,6.6,0.7); s.scale.set(3,3,1); g.add(s); }
  g.visible=false; scene.add(g);
  function place(x,y,hx,hy,w){
    const W=clamp(w+1.6,9,17); pl.position.x=-W/2; pr.position.x=W/2; beam.scale.x=W+0.4;
    const sw=Math.min(W-0.8,13); sign.scale.set(sw,sw*222/1024,1); sign.position.y=7.35-sign.scale.y/2;
    g.position.set(x,surfZ(x,y),-y); g.rotation.y=Math.atan2(-hx,hy); g.visible=true;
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

// ── insegne delle attività vere (dati OpenStreetMap/Overture): totem illuminati a bordo strada ──
const LMK_STYLE={M:['#ffffff','#c8202c','#1d2a55'],F:['#ffd200','#14306e','#14306e'],S:['#1f7a3a','#ffffff','#ffffff'],H:['#1f5fd0','#ffffff','#ffffff'],B:['#ff7a00','#ffffff','#16351f']};
const BRAND={IP:['#14306e','#ffd200'],Eni:['#ffd200','#111111'],'Enilive Station':['#ffd200','#111111'],Tamoil:['#f26b21','#ffffff'],TotalErg:['#e4002b','#ffffff'],'Brico io':['#ff7a00','#ffffff']};
const landmarks=[];
{
  const o={};
  for(const [name,xd,yd,k] of (POSTI&&POSTI.l)||[]){
    let x=xd/10, y=yd/10; const ne=nearestEdge(x,y,5);
    at(2*ne.k,ne.s,o); const hw=EW(ne.k)/2;
    // se il punto cade sulla strada lo sposto di lato, fuori dall'asfalto
    let sd=((x-o.x)*o.hy-(y-o.y)*o.hx)>=0?1:-1; if(ne.d<hw+4){ x=o.x+o.hy*(hw+4.5)*sd; y=o.y-o.hx*(hw+4.5)*sd; }
    const st=LMK_STYLE[k]||LMK_STYLE.M, br=BRAND[name]||null, bg=br?br[0]:st[0], fg=br?br[1]:st[1];
    const big=k==='M'||k==='B'||k==='H', W=big?9:5.5, Hh=big?3.2:2.4, top=big?11:7.5;
    const label=k==='H'?'PRONTO SOCCORSO':name.replace(/ (Srl|S\.r\.l\.?)$/i,'');
    const tx=ctex(cv(512,Math.round(512*Hh/W),(c,w,h)=>{ c.fillStyle=bg; c.fillRect(0,0,w,h); c.strokeStyle=fg; c.lineWidth=10; c.strokeRect(8,8,w-16,h-16);
      c.fillStyle=fg; c.textAlign='center'; c.textBaseline='middle';
      if(k==='H'){ c.font=FONT(800,h*0.62); c.fillText('H',h*0.42,h*0.52); fitText(c,label,w-h*0.95,h*0.36,800); c.fillText(label,w/2+h*0.3,h*0.55); }
      else { fitText(c,label.toUpperCase(),w-60,h*0.5,800); c.fillText(label.toUpperCase(),w/2,h*0.55); } }));
    const g=new THREE.Group(); const pm=lam(0x6c717c);
    mesh(boxG(0.35,top-Hh/2,0.35),pm,-W*0.32,(top-Hh/2)/2,0,g); mesh(boxG(0.35,top-Hh/2,0.35),pm,W*0.32,(top-Hh/2)/2,0,g);
    const mt=new THREE.MeshLambertMaterial({map:tx,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:.55});
    const f=mesh(new THREE.PlaneGeometry(W,Hh),mt,0,top,0.12,g); const b=mesh(new THREE.PlaneGeometry(W,Hh),mt,0,top,-0.12,g); b.rotation.y=PI;
    mesh(boxG(W+0.2,Hh+0.2,0.2),lam(0x2a2d34),0,top,0,g);
    g.position.set(x,surfZ(x,y),-y); g.rotation.y=Math.atan2(-o.hx,o.hy);   // il pannello guarda chi arriva
    scene.add(g); landmarks.push({name,k,x,y,mt});
  }
}

// persone semplici (pazienti, parenti, infermiere): pezzi colorati, braccio che saluta
function makePerson(o){
  const g=new THREE.Group(), skin=lam(o.skin||0xe8b896), top=lam(o.top||0x3a6ea5), leg=lam(o.leg||0x2a2d34);
  const legs=new THREE.Group(); g.add(legs);
  mesh(boxG(0.17,0.82,0.2),leg,-0.12,0.41,0,legs); mesh(boxG(0.17,0.82,0.2),leg,0.12,0.41,0,legs);
  mesh(boxG(0.52,0.66,0.28),top,0,1.15,0,g);
  const aL=new THREE.Group(); aL.position.set(-0.33,1.45,0); g.add(aL); mesh(boxG(0.13,0.62,0.15),top,0,-0.29,0,aL); mesh(boxG(0.12,0.12,0.13),skin,0,-0.62,0,aL);
  const aR=new THREE.Group(); aR.position.set(0.33,1.45,0); g.add(aR); mesh(boxG(0.13,0.62,0.15),top,0,-0.29,0,aR); mesh(boxG(0.12,0.12,0.13),skin,0,-0.62,0,aR);
  const head=new THREE.Mesh(new THREE.SphereGeometry(0.17,12,10),skin); head.position.set(0,1.67,0); g.add(head);
  if(o.hair!==null){ const h=new THREE.Mesh(new THREE.SphereGeometry(0.18,12,8,0,PI*2,0,PI*0.55),lam(o.hair||0x3a2a1e)); h.position.set(0,1.69,0); g.add(h); }
  if(o.beard){ mesh(boxG(0.3,0.22,0.12),lam(0xf4f4f0),0,1.56,-0.12,g); }
  if(o.hat){ const c=new THREE.Mesh(new THREE.ConeGeometry(0.18,0.35,10),lam(o.hat)); c.position.set(0,1.95,0); g.add(c); mesh(new THREE.SphereGeometry(0.06,6,6),lam(0xffffff),0,2.12,0,g); }
  if(o.helmet){ const h=new THREE.Mesh(new THREE.SphereGeometry(0.2,10,8,0,PI*2,0,PI*0.5),lam(o.helmet)); h.position.set(0,1.7,0); h.rotation.z=0.35; g.add(h); }
  if(o.dress){ const d=new THREE.Mesh(new THREE.ConeGeometry(0.45,1.1,12),lam(o.dress)); d.position.set(0,0.62,0); g.add(d); legs.visible=false; }
  if(o.stripes){ for(let i=0;i<4;i++) mesh(boxG(0.53,0.05,0.29),lam(0xffffff),0,0.9+i*0.16,0,g); }
  g.scale.setScalar(o.scale||1.25);
  return {g,aL,aR,legs,head};
}
const sceneG=new THREE.Group(); scene.add(sceneG);
const SC={people:[],busy:false};
function prop(kind){
  const g=new THREE.Group();
  if(kind==='piadina'){ const d=mesh(new THREE.CylinderGeometry(0.22,0.22,0.03,14),lam(0xf0d9a0),0,0,0,g); d.rotation.x=PI/2; }
  if(kind==='sacco'){ mesh(new THREE.SphereGeometry(0.45,10,8),lam(0x7a4a2a),0,0.4,0,g); }
  if(kind==='scala'){ for(const x of [-0.25,0.25]) mesh(boxG(0.06,3.4,0.06),lam(0xb0b4bb),x,1.7,0,g); for(let i=0;i<8;i++) mesh(boxG(0.5,0.05,0.05),lam(0xb0b4bb),0,0.3+i*0.4,0,g); g.rotation.x=-0.25; }
  if(kind==='bici'){ for(const z of [-0.5,0.5]){ const w=mesh(new THREE.TorusGeometry(0.33,0.03,6,16),lam(0x111111),0,0.33,z,g); w.rotation.y=PI/2; } mesh(boxG(0.04,0.04,1.0),lam(0xd8202c),0,0.55,0,g); g.rotation.z=PI/2-0.1; g.position.y=0.05; }
  if(kind==='gatto'){ mesh(boxG(0.18,0.16,0.32),lam(0xe08a2a),0,0,0,g); mesh(boxG(0.15,0.14,0.14),lam(0xe08a2a),0,0.08,-0.2,g); }
  if(kind==='camera'){ mesh(boxG(0.16,0.11,0.08),lam(0x15171c),0,0,0,g); }
  if(kind==='renna'){ mesh(boxG(0.5,0.6,1.3),lam(0x8a5a32),0,0.95,0,g); for(const x of [-0.17,0.17]) for(const z of [-0.45,0.45]) mesh(boxG(0.1,0.7,0.1),lam(0x6a4426),x,0.35,z,g);
    mesh(boxG(0.3,0.32,0.4),lam(0x8a5a32),0,1.45,-0.75,g); mesh(new THREE.SphereGeometry(0.07,6,6),lam(0xff2020),0,1.42,-0.97,g); for(const x of [-0.12,0.12]) mesh(boxG(0.04,0.45,0.04),lam(0xd8c8a0),x,1.85,-0.7,g); }
  return g;
}
function buildScene(sc,x,y,hx,hy){
  clearScene();
  const g=new THREE.Group(); g.position.set(x,surfZ(x,y),-y); g.rotation.y=Math.atan2(-hx,hy); sceneG.add(g);
  const add=(p,px,pz,ry)=>{ p.g.position.set(px,0,pz); if(ry) p.g.rotation.y=ry; g.add(p.g); SC.people.push(p); return p; };
  let pat, by;
  if(sc.id==='nonna'){ pat=add(makePerson({top:0x7a4a6a,leg:0x3a3030,hair:0xd8d8d8,skin:0xe8c0a0}),0,0,PI/2); const pd=prop('piadina'); pd.position.set(0,-0.62,0.05); pat.aR.add(pd); pat.aR.rotation.x=-1.2;
    by=add(makePerson({top:0x2fa86a,leg:0x2a3a6a}),1.2,0.6,PI/2); }
  else if(sc.id==='babbo'){ pat=add(makePerson({top:0xc8202c,leg:0xc8202c,hair:0xf4f4f0,beard:true,hat:0xc8202c}),0,0,PI/2); pat.g.rotation.z=PI/2; pat.g.position.y=0.25;
    const sa=prop('sacco'); sa.position.set(0.9,0,0.8); g.add(sa); const la=prop('scala'); la.position.set(-1.6,0,0.4); g.add(la); const re=prop('renna'); re.position.set(2.6,0,-1.5); re.rotation.y=0.6; g.add(re);
    by=add(makePerson({top:0x2f5fa8,leg:0x2a2d34,hair:0x5a3a20}),1.4,-0.6,PI/2); }
  else if(sc.id==='turista'){ pat=add(makePerson({top:0xf2c21a,leg:0xd8c8a0,hair:0xe0c070}),0,0,PI/2); pat.g.rotation.z=PI/2; pat.g.position.y=0.25; const c=prop('camera'); c.position.set(0,1.25,-0.16); pat.g.add(c);
    by=add(makePerson({top:0xff7a9a,leg:0x2a2d34,hair:0xe0c070}),1.2,0.5,PI/2); }
  else if(sc.id==='pigiama'){ pat=add(makePerson({top:0x5a7fc8,leg:0x5a7fc8,stripes:true,hair:0x2a2a2a}),0,0,PI/2); const gt=prop('gatto'); gt.position.set(0,-0.55,-0.1); pat.aL.add(gt); pat.aL.rotation.x=-1.0; by=null; }
  else if(sc.id==='ciclista'){ pat=add(makePerson({top:0x18c0c8,leg:0x15171c,helmet:0xffd200}),0,0,PI/2); pat.legs.rotation.x=-PI/2; pat.g.position.y=-0.4; const b=prop('bici'); b.position.set(1.0,0,0.6); g.add(b);
    by=add(makePerson({top:0x8a5a32,leg:0x2a3a6a,hair:0x2a2a2a}),1.6,-0.6,PI/2); }
  else if(sc.id==='sposo'){ pat=add(makePerson({top:0x15171c,leg:0x15171c,hair:0x2a1a10}),0,0,PI/2); pat.g.rotation.z=PI/2; pat.g.position.y=0.25;
    by=add(makePerson({dress:0xf6f6f2,top:0xf6f6f2,hair:0x8a5a2a}),1.0,0.6,PI/2); }
  else { pat=add(makePerson({top:0xb0b4bb,leg:0x2a2d34,hair:0x9a9a9a}),0,0,PI/2); pat.aR.rotation.x=-0.6; pat.aR.rotation.z=0.9;
    by=add(makePerson({top:0xc8341f,leg:0x2a2d34,hair:0x4a3020}),1.3,0.5,PI/2); }
  SC.pat=pat; SC.by=by; SC.g=g; SC.sc=sc;
}
function clearScene(){ while(sceneG.children.length) sceneG.remove(sceneG.children[0]); SC.people=[]; SC.pat=SC.by=SC.g=null; }
// infermiere del Pronto Soccorso sotto la pensilina (Via Scialoja)
if(OSP) try{ const t=ctex(cv(256,256,(x,w,h)=>asphalt(x,w,h))); t.wrapS=t.wrapT=THREE.RepeatWrapping; roadRedraw.push(()=>{ asphalt(t.image.getContext('2d'),256,256); t.needsUpdate=true; });
  const am=new THREE.MeshLambertMaterial({map:t,color:0xd6d6d6,side:THREE.DoubleSide}); am.userData.ps3='incrocio';
  OSPG=OSPM.monta(THREE,OSP,{GH,lotZ,roadClear,asfalto:am,aniso:maxAniso}); scene.add(OSPG.g); DN.wins.push(OSPG.muro); DN.insegne=OSPG.insegne.map(m=>m.material); }catch(e){ console.warn('ospedale',e); }
// marciapiedi, guardrail e segnaletica degli incroci (cr/bordi.js)
let BORM_=null; if(TER&&BORM&&BORM.monta) try{ BORM_=BORM.monta(THREE,{BORDI,SS:BOSS,at,GH,SUOLO:(x,y)=>TER.z(x,y,true),roadClear,inBuild,inLot,inDeck,EN,EFL,ECLS,JR,ANG,BRA,addTiles,aniso:maxAniso});
  FLOOR2=mkFloor(BORM_.solidi); }catch(e){ console.warn('bordi',e); }
const psNurse=PSL&&PSL.nuovo?psNuovo():PSL?psBuild():(function(){
  const g=new THREE.Group(); const n=makePerson({top:0xf4f4f0,leg:0xf4f4f0,hair:0x3a2a1e}); mesh(boxG(0.53,0.08,0.29),lam(0x1f5fd0),0,1.46,0,n.g); g.add(n.g);
  const can=new THREE.Group(); g.add(can);
  const red=lam(0xc8202c); mesh(boxG(7,0.35,3.2),red,0,3.3,-0.6,can);
  for(const x of [-3.2,3.2]) mesh(boxG(0.18,3.3,0.18),lam(0xd9d9d2),x,1.65,-2,can);
  const t=ctex(cv(512,64,(c,w,h)=>{ c.fillStyle='#c8202c'; c.fillRect(0,0,w,h); c.fillStyle='#fff'; c.textAlign='center'; c.textBaseline='middle'; c.font=FONT(800,46); c.fillText('PRONTO SOCCORSO',w/2,h*0.55); }));
  const tp=mesh(new THREE.PlaneGeometry(6.8,0.34),new THREE.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.6}),0,3.3,-2.21,can); tp.rotation.y=PI;
  mesh(boxG(7.2,3.2,0.3),lam(0xe6e2d8),0,1.6,1.1,can); mesh(boxG(2.4,2.4,0.05),GLASS,0,1.2,0.94,can);
  // la pensilina guarda la strada; l'infermiere aspetta sul bordo
  const P0=PS_POS; g.position.set(P0.cx,surfZ(P0.cx,P0.cy),-P0.cy); g.rotation.y=Math.atan2(-P0.hx,P0.hy)+(P0.sd>0?PI/2:-PI/2);
  n.g.position.set(0,0,-2.2);
  scene.add(g); return {g,p:n,x:P0.x,y:P0.y};
})();

// Pronto Soccorso nuovo: piazzale, piazzole, ambulanze parcheggiate, edificio con il passaggio coperto e l'infermiere dentro
// gente che passeggia (cr/gente.js)
let GENTE=null;
function piazzaleM(){
  // piazzale d'asfalto (celle da 1 m alla quota del terreno)
  { const pos=[], uv=[], idx=[], {ok,ox,oy,X0,Y0,NXc,NYc}=PSL, vid=new Map();
    const V=(i,j)=>{ const k=j*(NXc+1)+i; let v=vid.get(k); if(v===undefined){ const x=ox+X0+i, y=oy+Y0+j; v=pos.length/3; pos.push(x,lotZ(x,y)+0.07,-y); uv.push(x/6,y/6); vid.set(k,v); } return v; };
    for(let j=0;j<NYc;j++) for(let i=0;i<NXc;i++) if(ok[j*NXc+i]===1){ const a=V(i,j), b=V(i+1,j), c=V(i,j+1), d=V(i+1,j+1); idx.push(a,b,c, b,d,c); }
    const gg=new THREE.BufferGeometry(); gg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); gg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); gg.setIndex(idx); gg.computeVertexNormals();
    const t=ctex(cv(256,256,(x,w,h)=>asphalt(x,w,h))); t.wrapS=t.wrapT=THREE.RepeatWrapping; roadRedraw.push(()=>{ asphalt(t.image.getContext('2d'),256,256); t.needsUpdate=true; });
    const pm=new THREE.MeshLambertMaterial({map:t,color:0xd6d6d6,side:THREE.DoubleSide}); pm.userData.ps3='incrocio'; scene.add(new THREE.Mesh(gg,pm)); }
}
// PS nel padiglione (Mat 29/12): quattro ambulanze schierate contro il muro, l'infermiere aspetta alla porta a vetri
function ferma(b){ const c=amb.g.clone(true), rm=[]; c.traverse(o=>{ if(o.isLight) o.visible=false; if(o.userData.myTag) rm.push(o); }); rm.forEach(o=>o.parent.remove(o));
  const z=q=>lotZ(b.x+b.hx*q,b.y+b.hy*q); c.position.set(b.x,lotZ(b.x,b.y)+0.06,-b.y); c.rotation.set(Math.atan2(z(2)-z(-2),4),Math.atan2(-b.hx,b.hy),0,'YXZ'); scene.add(c); FERME.push(c);
  const xs=[], ys=[]; for(const [p,q] of [[-1.2,-3.1],[1.2,-3.1],[1.2,3.1],[-1.2,3.1]]){ xs.push(b.x+b.hy*p+b.hx*q); ys.push(b.y-b.hx*p+b.hy*q); }
  const bp={xs:Float32Array.from(xs),ys:Float32Array.from(ys),x0:Math.min(...xs),x1:Math.max(...xs),y0:Math.min(...ys),y1:Math.max(...ys)}, k=BPOLY.length; BPOLY.push(bp);
  for(let i=Math.floor((bp.x0-2)/BC);i<=Math.floor((bp.x1+2)/BC);i++) for(let j=Math.floor((bp.y0-2)/BC);j<=Math.floor((bp.y1+2)/BC);j++){ const kk=i*100003+j; let l=BGRID.get(kk); if(!l) BGRID.set(kk,l=[]); l.push(k); } }
function psNuovo(){ if(PSL.ok) piazzaleM(); PSL.parked.forEach(ferma);
  const n=makePerson({top:0xf4f4f0,leg:0xf4f4f0,hair:0x3a2a1e}); mesh(boxG(0.53,0.08,0.29),lam(0x1f5fd0),0,1.46,0,n.g);
  const x=-313.9, y=1168.6; n.g.position.set(x,lotZ(x,y)+0.06,-y); n.g.rotation.y=PI*0.72; scene.add(n.g);
  return {g:n.g,p:n,x:OSP.arrivo.x,y:OSP.arrivo.y,inside:true,nuovo:true}; }
function psBuild(){
  const {B,ux,uy,nx,ny,bays,parked,BW}=PSL, sN=nx*(-uy)+ny*ux;
  piazzaleM();
  // righe bianche delle piazzole
  { const pos=[]; const seg=(x0,y0,x1,y1,w)=>{ const l=Math.hypot(x1-x0,y1-y0)||1, px=-(y1-y0)/l*w/2, py=(x1-x0)/l*w/2, z0=lotZ(x0,y0)+0.11, z1=lotZ(x1,y1)+0.11;
      pos.push(x0-px,z0,-(y0-py), x1-px,z1,-(y1-py), x1+px,z1,-(y1+py), x0-px,z0,-(y0-py), x1+px,z1,-(y1+py), x0+px,z0,-(y0+py)); };
    for(const b of bays.concat(parked)){ const tx=b.hy, ty=-b.hx;   // riquadro della piazzola
      for(const sd of [-1,1]){ seg(b.x+tx*1.75*sd-b.hx*3.8,b.y+ty*1.75*sd-b.hy*3.8,b.x+tx*1.75*sd+b.hx*3.8,b.y+ty*1.75*sd+b.hy*3.8,0.14);
        seg(b.x-tx*1.75+b.hx*3.8*sd,b.y-ty*1.75+b.hy*3.8*sd,b.x+tx*1.75+b.hx*3.8*sd,b.y+ty*1.75+b.hy*3.8*sd,0.14); } }
    const gg=new THREE.BufferGeometry(); gg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); gg.computeVertexNormals();
    scene.add(new THREE.Mesh(gg,new THREE.MeshBasicMaterial({color:0xf2f2ec,side:THREE.DoubleSide}))); }
  // quote sotto l'edificio
  let zmin=1e9, zmax=-1e9; for(let a=-B.L/2;a<=B.L/2;a+=2) for(let b=-B.W/2;b<=B.W/2;b+=2){ const z=lotZ(B.x+ux*a+nx*b,B.y+uy*a+ny*b); zmin=Math.min(zmin,z); zmax=Math.max(zmax,z); }
  const g=new THREE.Group(); g.position.set(B.x,zmin,-B.y); g.rotation.y=Math.atan2(uy,ux); scene.add(g);
  const P2=(a,h,b)=>[a,h,-b*sN];
  const top=zmax-zmin, ceil=top+4.7, roof=top+8.2, base=-2;
  const wallT=ctex(cv(256,256,(x,w,h)=>{ x.fillStyle=OSPG?'#b58570':'#ece8df'; x.fillRect(0,0,w,h); x.fillStyle=OSPG?'#e9e8e4':'#c8202c'; x.fillRect(0,h*0.06,w,h*0.1); if(OSPG){ x.fillRect(0,0,14,h); x.fillRect(128,0,14,h); }
    for(let c=0;c<4;c++){ x.fillStyle='#2b3442'; x.fillRect(c*64+12,h*0.32,40,h*0.22); x.fillStyle='rgba(255,255,255,.25)'; x.fillRect(c*64+14,h*0.33,8,h*0.2); } }));
  wallT.wrapS=wallT.wrapT=THREE.RepeatWrapping;
  const wallM=new THREE.MeshLambertMaterial({map:wallT}), whiteM=lam(0xece8df), redM=lam(0xc8202c), inM=lam(0xd9dde2), floorM=lam(0x8f949b);
  const box=(L,H,W,a,h,b,m)=>{ const bx=new THREE.Mesh(new THREE.BoxGeometry(L,H,W),m); bx.position.set(...P2(a,h,b)); g.add(bx); return bx; };
  // due blocchi ai lati del passaggio (urti in PSL) e il tetto sopra il passaggio
  for(const sd of [1,-1]){ const w=B.W/2-BW, bc=(B.W/2+BW)/2*sd; const m=box(B.L,roof-base,w,0,(roof+base)/2,bc,wallM);
    m.geometry.attributes.uv.array.forEach((v,i,a)=>{ a[i]=i%2?v*(roof-base)/8:v*(i<16?w:B.L)/8; }); m.geometry.attributes.uv.needsUpdate=true;
    box(B.L+0.3,0.5,w+0.3,0,roof+0.25,bc,whiteM); }
  box(B.L,roof-ceil,BW*2,0,(roof+ceil)/2,0,whiteM); box(B.L+0.3,0.5,BW*2+0.1,0,roof+0.25,0,whiteM);
  box(B.L+0.1,0.9,B.W+0.4,0,ceil+0.45,0,redM);                                     // fascia rossa
  box(B.L-0.2,0.05,BW*2-0.1,0,ceil-0.03,0,inM);                                     // soffitto chiaro
  // luci del soffitto e porta a vetri verso il passaggio
  const lm=new THREE.MeshBasicMaterial({color:0xfdfcf4});
  for(let a=-B.L/2+3;a<B.L/2-2;a+=4.5) box(1.6,0.06,0.5,a,ceil-0.08,0,lm);
  for(const sd of [1,-1]){ const p=new THREE.Mesh(new THREE.PlaneGeometry(4,3),GLASS); p.position.set(...P2(0,1.6+(lotZ(B.x,B.y)-zmin),(BW-0.02)*sd)); p.rotation.y=(sd*sN>0)?PI:0; g.add(p); }
  // scritta PRONTO SOCCORSO e croce sopra i due ingressi
  const st=ctex(cv(1024,128,(c,w,h)=>{ c.fillStyle='#c8202c'; c.fillRect(0,0,w,h); c.fillStyle='#fff'; c.textAlign='center'; c.textBaseline='middle'; c.font=FONT(800,96); c.fillText('PRONTO SOCCORSO',w/2,h*0.56); }));
  const sm=new THREE.MeshLambertMaterial({map:st,emissive:0xffffff,emissiveMap:st,emissiveIntensity:.7});
  for(const sd of [1,-1]){ const p=new THREE.Mesh(new THREE.PlaneGeometry(Math.min(11,B.W-1),1.3),sm); p.position.set(sd*(B.L/2+0.06),ceil+1.9,0); p.rotation.y=sd>0?PI/2:-PI/2; g.add(p); }
  // ambulanze parcheggiate nelle piazzole in più
  for(let i=0;i<parked.length;i++){ const b=parked[i], c=amb.g.clone(true), rm=[]; c.traverse(o=>{ if(o.isLight) o.visible=false; if(o.userData.myTag) rm.push(o); }); rm.forEach(o=>o.parent.remove(o));
    c.position.set(b.x,lotZ(b.x,b.y)+0.06,-b.y); c.rotation.y=Math.atan2(-b.hx,b.hy); scene.add(c); FERME.push(c);
    const xs=[], ys=[]; for(const [p,q] of [[-1.2,-3.1],[1.2,-3.1],[1.2,3.1],[-1.2,3.1]]){ xs.push(b.x+b.hy*p+b.hx*q); ys.push(b.y-b.hx*p+b.hy*q); }
    const bp={xs:Float32Array.from(xs),ys:Float32Array.from(ys),x0:Math.min(...xs),x1:Math.max(...xs),y0:Math.min(...ys),y1:Math.max(...ys)}, k=BPOLY.length; BPOLY.push(bp);
    const kk=bkey((bp.x0+bp.x1)/2,(bp.y0+bp.y1)/2); let l=BGRID.get(kk); if(!l) BGRID.set(kk,l=[]); l.push(k); }
  // l'infermiere aspetta dentro, accanto alla porta a vetri
  const n=makePerson({top:0xf4f4f0,leg:0xf4f4f0,hair:0x3a2a1e}); mesh(boxG(0.53,0.08,0.29),lam(0x1f5fd0),0,1.46,0,n.g);
  const nx0=B.x+nx*(BW-0.7), ny0=B.y+ny*(BW-0.7); n.g.position.set(nx0,lotZ(nx0,ny0)+0.07,-ny0); n.g.rotation.y=Math.atan2(nx,-ny)+PI; scene.add(n.g);
  return {g,p:n,x:B.x,y:B.y,inside:true};
}

const cars=[];
for(let i=0;i<22;i++) cars.push(makeCar('car'));   // Mat 27/12: più traffico
for(let i=0;i<7;i++) cars.push(makeCar('van'));
for(let i=0;i<4;i++) cars.push(makeCar('truck'));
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
  spread=spread||1; let k=0; const fl=P.zs||0; y+=fl;
  for(const s of sparks){ if(k>=n) break; if(s.life>0) continue;
    s.fl=fl; s.m.position.set(x,y,z); s.vx=rand(-6,6)*spread; s.vy=rand(2,8); s.vz=rand(-4,4)*spread; s.max=s.life=rand(.3,.75); s.m.visible=true; k++; }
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
    AU.squeal=loop('bandpass',2300,9); AU.grass=loop('lowpass',260,1); AU.rain=loop('highpass',3200,0.5);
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
  if(!AU.ctx) return; const t=AU.ctx.currentTime; const f=(45+Math.abs(P.speed)*1.5+(input.gas&&G.state==='play'?10:0))*(1+0.06*TUNE.mot);
  AU.e1.frequency.setTargetAtTime(f,t,.08); AU.e2.frequency.setTargetAtTime(f/2+0.7,t,.08);
  AU.ef.frequency.setTargetAtTime(380+Math.abs(P.speed)*15+(input.gas&&G.state==='play'?250:0),t,.1);
  AU.eg.gain.setTargetAtTime(G.state==='play'?0.11:G.state==='menu'?0.045:0.02,t,.2);
  const pl=G.state==='play';
  if(AU.squeal){ AU.squeal.gain.setTargetAtTime(pl&&P.road<=0.4?clamp((Math.abs(P.alat||0)-5.2)*0.09,0,0.22):0,t,.05);
    AU.rain.gain.setTargetAtTime(W.kind==='pioggia'&&G.state!=='menu'?0.06:0,t,.5);
    AU.grass.gain.setTargetAtTime(pl&&P.road>0.4?clamp(Math.abs(P.speed)*0.02,0,0.35):0,t,.08); }
  const on=G.sirenT>0&&G.state==='play';
  AU.sg.gain.setTargetAtTime(on?0.07:0,t,.04);
  if(on){ // bitonale delle ambulanze italiane (DM 1980): Sol 392 Hz e Mi 660 Hz alternati
    const hi=Math.floor(G.t/0.6)%2;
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
  if(!J||J.dead||!G.tgt||G.phase==='wait'||J.opts.length<2||LV>=2) return;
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
  if(T){ beacon.g.position.set(T.x,surfZ(T.x,T.y),-T.y); beacon.g.visible=AID.beacon(); const col=T.kind==='hosp'?0x3d8bff:0xff2f3c; beacon.mat.color.setHex(col); beacon.sm.color.setHex(col); }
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
function raceStreet(si){ const st=STREETS[si]; const seeds=[]; st.edges.forEach(k=>{ seeds.push([EA[k],0],[EB[k],0]); }); const D=dijkstra(seeds); return {st,D,d:D[deTo(P.de)]}; }
function newCall(rc){
  const r=rc?raceStreet(rc.si):pickStreet(), st=r.st;
  let lk=st.edges[0]; st.edges.forEach(k=>{ if(ELEN[k]>ELEN[lk]) lk=k; });
  at(2*lk,ELEN[lk]/2,T3);
  G.addr={v:st.v,l:st.l||st.c,c:st.c};
  G.phase='pick'; G.callK=lk; G.callD=null; setTarget({edges:new Set(st.edges),D:r.D,x:T3.x,y:T3.y,kind:'pick'});
  const b=Math.ceil(r.d/AVG)+8; G.time+=b;
  let sc=pick(SCENES); if(G.lastSc&&sc.id===G.lastSc&&SCENES.length>1) sc=SCENES[(SCENES.indexOf(sc)+1)%SCENES.length]; if(rc) sc=SCENES.find(x=>x.id===rc.sc)||sc; G.lastSc=sc.id; G.sc=sc;
  { const hw=EW(lk)/2+1.7; buildScene(sc,T3.x+T3.hy*hw,T3.y-T3.hx*hw,T3.hx,T3.hy); G.tgt.x=T3.x+T3.hy*(hw-2.5); G.tgt.y=T3.y-T3.hx*(hw-2.5); beacon.g.position.set(G.tgt.x,surfZ(G.tgt.x,G.tgt.y),-G.tgt.y); }
  G.ms={t0:G.t,budget:b,hits:P.damage,off:0,wrong:G.wrong,contro:0};
  if(rc){ G.time=999; radio('SFIDA: '+sc.call); } else radio(sc.call+' (+'+b+' s)');
}
// fermo accanto al paziente: si carica (2 s), lui dice la sua battuta
function startLoad(){
  G.hold='load'; G.holdT=0; P.speed=0; for(const k in input) input[k]=false; document.querySelectorAll('#cr .cr-pad.on').forEach(b=>b.classList.remove('on'));
  $('crLoadT').textContent='CARICO IL PAZIENTE…'; $('crLoad').hidden=false;
  if(G.sc){ $('crSayWho').textContent='PAZIENTE'; $('crSayTxt').textContent=G.sc.say; $('crSay').hidden=false; }
}
function stepLoad(dt){
  G.holdT+=dt; $('crLoadB').style.width=Math.min(100,G.holdT/2.2*100)+'%';
  if(SC.pat){ const tx=P.x+P.hx*-3.6, ty=P.y+P.hy*-3.6; const pg=SC.pat.g, wp=new THREE.Vector3(); pg.getWorldPosition(wp);
    const k=Math.min(1,dt*1.6); const nx=wp.x+(tx-wp.x)*k, nz=wp.z+(-ty-wp.z)*k; SC.g.worldToLocal(wp.set(nx,wp.y,nz)); pg.position.x=wp.x; pg.position.z=wp.z;
    if(G.holdT>1.7) pg.visible=false; }
  if(G.holdT>=2.2){ $('crLoad').hidden=true; G.hold=false; arrive(); setTimeout(()=>$('crSay').hidden=true,2600); }
}
function arrive(fromRace){
  if(RACE.run&&!fromRace){
    const me=myKeyCR(), d=RACE.d||{};
    if(G.phase==='pick'){ G.phase='claim';   // in attesa: non ricarica di nuovo
      raceClaim(x=>x.id===RACE.id&&!x.holder&&!x.win,{holder:me,hAt:Date.now(),hN:1}).then(ok=>{ if(ok) return; const h=RACE.d&&RACE.d.holder;
        if(h&&h!==me){ toast('TROPPO TARDI: L\'HA GIÀ PRESO '+raceName(h),'red'); if(G.phase==='claim'){ G.phase='chase'; setTarget(null); clearScene(); } } else if(G.phase==='claim') G.phase='pick'; }); return; }
    if(G.phase==='hosp'){ if(d.holder===me) raceClaim(x=>x.id===RACE.id&&x.holder===me&&!x.win,{win:me,winN:meInfo().k||meInfo().n,st:'end',hb:Date.now()}); return; }
    return;
  }
  if(G.phase==='pick'){
    G.pickups++; G.score+=250; toast('PAZIENTE A BORDO','red'); toast('+250','amber'); blip(523,659,.15,'triangle',.18);
    setTimeout(()=>{ if(G.phase!=='pick') clearScene(); },3000);
    G.phase='hosp'; setTarget({edges:HOSP.edges,D:HOSP.D,x:psNurse.x,y:psNurse.y,kind:'hosp'});
    if(RACE.run) return;
    const b=Math.ceil((deLen(P.de)-P.s+HOSP.D[deTo(P.de)])/AVG)+14; G.time+=b; if(G.ms) G.ms.budget2=b;
    setTimeout(()=>{ if(G.state==='play') radio(pick(['Caricato: al Pronto Soccorso!','Ora all\'Ospedale di Stato.','Carico fatto: torna a Cailungo!'])+' (+'+b+' s)'); },700);
  } else if(G.phase==='hosp'){
    G.hospitals++; G.score+=500; toast('PAZIENTE CONSEGNATO','blue'); toast('+500','amber');
    blip(523,523,.15,'triangle',.18); blip(784,784,.3,'triangle',.18,.15);
    G.phase='wait'; setTarget(null);
    openCons();
  }
}
// consegne all'infermiere del PS: tre domande, la risposta giusta viene dalla chiamata
function openCons(){
  G.hold='cons'; P.speed=0; for(const k in input) input[k]=false;
  const sc=G.sc||SCENES[0], others=SCENES.filter(o=>o!==sc);
  const sh=a=>a.map(v=>[Math.random(),v]).sort((a,b)=>a[0]-b[0]).map(v=>v[1]);
  G.cq={i:0,ok:0,qs:[
    {q:'Chi è il paziente?', opts:sh([sc.who,...sh(others).slice(0,2).map(o=>o.who)]), a:sc.who},
    {q:'Cosa è successo?', opts:sh([sc.what,...sh(others).slice(0,2).map(o=>o.what)]), a:sc.what},
    {q:'Parametri vitali', opts:sh([sc.par,pick(FUNNY_PAR),pick(others).par]), a:sc.par}]};
  $('crConsNurse').textContent='L\'infermiere del triage ti aspetta con la cartellina: «Dimmi tutto.»';
  $('crCons').hidden=false; consQ();
}
function consQ(){
  const c=G.cq, q=c.qs[c.i];
  $('crConsQ').textContent=q.q; $('crConsStep').textContent='DOMANDA '+(c.i+1)+' DI 3';
  $('crConsOpts').innerHTML=q.opts.map((o,i)=>'<button data-i="'+i+'">'+esc(o)+'</button>').join('');
}
$('crConsOpts').addEventListener('click',e=>{
  const b=e.target.closest('button[data-i]'); if(!b||G.hold!=='cons'||G.cqLock) return;
  const c=G.cq, q=c.qs[c.i], ok=q.opts[+b.dataset.i]===q.a; if(ok) c.ok++;
  b.classList.add(ok?'ok':'no'); if(!ok){ const r=[...$('crConsOpts').children].find(x=>q.opts[+x.dataset.i]===q.a); if(r) r.classList.add('ok'); }
  blip(ok?880:300,ok?1175:180,.15,ok?'triangle':'square',.12); G.cqLock=true;
  setTimeout(()=>{ G.cqLock=false; c.i++; if(c.i<c.qs.length) consQ(); else { $('crCons').hidden=true; openPag(); } },ok?650:1300);
});
function stars(n){ return '★'.repeat(n)+'<i>'+'★'.repeat(3-n)+'</i>'; }
function openPag(){
  G.hold='pag'; const m=G.ms||{t0:G.t,budget:60,hits:0,off:0,wrong:0,contro:0};
  const used=G.t-m.t0, bud=m.budget+(m.budget2||0), sT=used<bud*0.6?3:used<bud*0.9?2:1;
  const errs=(P.damage-m.hits)*2+(G.wrong-m.wrong)+(m.off>4?1:0)+(m.off>12?1:0)+(m.contro>3?1:0), sG=errs===0?3:errs<=2?2:1;
  const ok=G.cq?G.cq.ok:0, sC=ok===3?3:ok===2?2:1;
  const pts=(sT+sG+sC)*60+(ok===3?150:0);
  G.score+=pts;
  const nurse=ok>=2?pick(NURSE_OK):pick(NURSE_KO);
  $('crPagT').textContent=sT+sG+sC>=8?'Missione perfetta!':sT+sG+sC>=6?'Bel lavoro':'Paziente consegnato';
  $('crPagRows').innerHTML=
    '<div><span>Tempo<small>'+Math.round(used)+' s su '+Math.round(bud)+' s</small></span><span class="st">'+stars(sT)+'</span></div>'+
    '<div><span>Guida<small>'+(errs===0?'nessun errore':'urti, strade sbagliate o fuori strada')+'</small></span><span class="st">'+stars(sG)+'</span></div>'+
    '<div><span>Consegne<small>'+ok+' giuste su 3 · «'+esc(nurse)+'»</small></span><span class="st">'+stars(sC)+'</span></div>';
  $('crPagPts').textContent='+'+pts; $('crPag').hidden=false;
  blip(523,659,.12,'triangle',.14); blip(784,1046,.2,'triangle',.14,.12);
  clearTimeout(G.pagTm); G.pagTm=setTimeout(closePag,9000);
}
function closePag(){ clearTimeout(G.pagTm); if(G.hold!=='pag') return; $('crPag').hidden=true; G.hold=false; if(G.state==='play') newCall(); }
$('crPagGo').addEventListener('click',closePag);

// ══ GARAGE: pezzi rari e livelli (Mat 20/12) ══
const PARTS={
  mot:{n:'MOTORE', p:['Centralina rimappata','Turbina maggiorata','Pistoni forgiati']},
  sca:{n:'SCARICO', p:['Collettore in acciaio','Marmitta sportiva','Terminale in titanio']},
  gom:{n:'GOMME', p:['Mescola morbida','Cerchi in lega','Gomme da pista']},
  sos:{n:'SOSPENSIONI', p:['Molle ribassate','Ammortizzatori a gas','Assetto regolabile']},
};
const NEED=[1,2,3];   // pezzi per passare al livello 1, 2, 3
const LIVREE=[{id:'std',n:'CLASSICA',need:0,tint:0xffffff},{id:'ghiaccio',n:'GHIACCIO',need:0,tint:0xcfe9ff},{id:'menta',n:'MENTA',need:0,tint:0xc8f2d4},{id:'sabbia',n:'SABBIA',need:0,tint:0xf2e2c4},
  {id:'notte',n:'NOTTE',need:4,tint:0x9fb0d6},{id:'viola',n:'VIOLA',need:6,tint:0xd9c2ff},{id:'oro',n:'ORO',need:8,tint:0xffdf8a},{id:'fuoco',n:'FUOCO',need:12,tint:0xff9a7a}];
const PRICE=[300,600,1000];   // crediti per comprare il livello 1, 2, 3
const RIMS=[['std','DI SERIE'],['argento','ARGENTO'],['nero','NERI'],['oro','ORO'],['rosso','ROSSI'],['blu','BLU']];
const myKeyCR=()=>{ try{ return (typeof ME!=='undefined'&&ME&&typeof pKey==='function')?pKey(ME.t,ME.n):'ospite'; }catch(e){ return 'ospite'; } };
const garDocId=()=>{ try{ return DOC_ID==='sfida'?'cr_garage':DOC_ID+'_cr_garage'; }catch(e){ return 'cr_garage'; } };
let GAR=null;
function garNew(){ return {lv:{mot:0,sca:0,gom:0,sos:0}, on:null, pz:{mot:0,sca:0,gom:0,sos:0}, tot:0, liv:'std', cr:0, rim:'std', low:false, rev:0}; }
function garFix(){ GAR=Object.assign(garNew(),GAR); if(!GAR.on) GAR.on=Object.assign({},GAR.lv); for(const k in GAR.lv) GAR.on[k]=Math.min(GAR.on[k]||0,GAR.lv[k]); }
const garNewer=(a,b)=>(a.rev||0)!==(b.rev||0)?(a.rev||0)>(b.rev||0):(a.tot||0)>(b.tot||0);
function garLoad(){
  try{ GAR=JSON.parse(localStorage.getItem('derby118_cr_gar_'+myKeyCR())||'null'); }catch(e){} if(!GAR) GAR=garNew(); garFix();
  applyTune();
  (async()=>{ try{ const app=await fb(); const d=await app.firestore().collection('derby118').doc(garDocId()).get(); const g=d.exists&&d.data().g&&d.data().g[myKeyCR()];
    if(g&&garNewer(g,GAR)){ GAR=g; garFix(); localStorage.setItem('derby118_cr_gar_'+myKeyCR(),JSON.stringify(GAR)); applyTune(); if(!$('crGar').hidden) garOpen(); } }catch(e){} })();
}
function garSave(){
  GAR.rev=(GAR.rev||0)+1;
  try{ localStorage.setItem('derby118_cr_gar_'+myKeyCR(),JSON.stringify(GAR)); }catch(e){}
  (async()=>{ try{ const app=await fb(); await app.firestore().collection('derby118').doc(garDocId()).set({g:{[myKeyCR()]:GAR}},{merge:true}); }catch(e){} })();
}
const garLevels=()=>GAR?GAR.lv.mot+GAR.lv.sca+GAR.lv.gom+GAR.lv.sos:0;
function applyTune(){
  if(!GAR) return; const on=GAR.on||GAR.lv; Object.assign(TUNE,on);
  const L=LIVREE.find(l=>l.id===GAR.liv)||LIVREE[0]; amb.setTint(L.tint); amb.setTune(on,{rim:GAR.rim,low:GAR.low});
}
function addPiece(cat,n){
  const L=GAR.lv[cat]; if(L>=3){ G.score+=300; toast(PARTS[cat].n+' GIÀ AL MASSIMO · +300','amber'); return; }
  GAR.pz[cat]+=n; GAR.tot+=n; let up=false;
  while(GAR.lv[cat]<3&&GAR.pz[cat]>=NEED[GAR.lv[cat]]){ GAR.pz[cat]-=NEED[GAR.lv[cat]]; GAR.lv[cat]++; GAR.on[cat]=GAR.lv[cat]; up=true; }
  if(GAR.lv[cat]>=3) GAR.pz[cat]=0;
  applyTune(); garSave();
  if(up){ toast(PARTS[cat].n+' LIVELLO '+GAR.lv[cat]+'!','amber'); blip(523,1046,.4,'triangle',.18); blip(784,1568,.4,'triangle',.14,.15);
    setTimeout(()=>{ if(G.state==='play') radio(pick(['Ma cos\'hai montato su quel mezzo?!','Bel lavoro in officina! Ora vola.','La F31 è più cattiva di prima.'])); },600); }
}
function garCredit(n){ if(!GAR) garLoad(); GAR.cr=(GAR.cr||0)+n; garSave(); }
function garOpen(){
  if(!GAR) garLoad();
  $('crGarWho').textContent=String(myKeyCR()).replace(/^[AI]_/,'').replace(/_/g,' ');
  $('crGarCr').textContent='🪙 '+(GAR.cr||0).toLocaleString('it-IT')+' crediti';
  $('crGarRows').innerHTML=Object.keys(PARTS).map(k=>{ const L=GAR.lv[k], on=GAR.on[k], nx=L<3?NEED[L]:0;
    const ins=[0,1,2,3].map(i=>'<button data-k="'+k+'" data-i="'+i+'" class="'+(i===on?'on':'')+'" '+(i>L?'disabled':'')+'>'+(i?'LV '+i:'DI SERIE')+'</button>').join('');
    const buy=L<3?'<button class="buy" data-buy="'+k+'" '+((GAR.cr||0)<PRICE[L]?'disabled':'')+'>COMPRA LV '+(L+1)+' · 🪙 '+PRICE[L]+'</button>':'';
    return '<div><b>'+PARTS[k].n+'</b><span class="lv">'+[0,1,2].map(i=>'<i class="'+(i<L?'on':'')+'"></i>').join('')+'</span><small>'+
      (on?'Montato: '+PARTS[k].p[on-1]:'Montato: di serie')+(L<3?' · prossimo: '+PARTS[k].p[L]+' (pezzi trovati '+GAR.pz[k]+'/'+nx+')':' · tutto comprato')+'</small><span class="ins">'+ins+buy+'</span></div>'; }).join('');
  const tl=garLevels();
  $('crGarLiv').innerHTML=LIVREE.map(l=>'<button data-l="'+l.id+'" class="'+(GAR.liv===l.id?'on':'')+'" '+(tl<l.need?'disabled':'')+'>'+l.n+(tl<l.need?' · '+l.need+' livelli':'')+'</button>').join('');
  $('crGarRim').innerHTML=RIMS.map(([id,n])=>'<button data-r="'+id+'" class="'+((GAR.rim||'std')===id?'on':'')+'">'+n+'</button>').join('');
  $('crGarLow').innerHTML='<button data-w="0" class="'+(GAR.low?'':'on')+'">NORMALE</button><button data-w="1" class="'+(GAR.low?'on':'')+'">RIBASSATO</button>';
  $('crGar').hidden=false; $('crMenu').hidden=true; G.gar=true;
}
$('crGarRows').addEventListener('click',e=>{
  const b=e.target.closest('button'); if(!b||b.disabled) return;
  if(b.dataset.buy){ const k=b.dataset.buy, L=GAR.lv[k]; if(L>=3||(GAR.cr||0)<PRICE[L]) return; GAR.cr-=PRICE[L]; GAR.lv[k]=L+1; GAR.on[k]=L+1;
    blip(523,1046,.4,'triangle',.18); blip(784,1568,.4,'triangle',.14,.15); }
  else if(b.dataset.k){ GAR.on[b.dataset.k]=Math.min(+b.dataset.i,GAR.lv[b.dataset.k]); blip(660,660,.06,'square',.06); }
  else return;
  applyTune(); garSave(); garOpen();
});
$('crGarLiv').addEventListener('click',e=>{ const b=e.target.closest('button[data-l]'); if(!b||b.disabled) return; GAR.liv=b.dataset.l; applyTune(); garSave(); garOpen(); });
$('crGarRim').addEventListener('click',e=>{ const b=e.target.closest('button[data-r]'); if(!b) return; GAR.rim=b.dataset.r; applyTune(); garSave(); garOpen(); });
$('crGarLow').addEventListener('click',e=>{ const b=e.target.closest('button[data-w]'); if(!b) return; GAR.low=b.dataset.w==='1'; applyTune(); garSave(); garOpen(); });
$('crGarBtn').addEventListener('click',garOpen);
$('crGarClose').addEventListener('click',()=>{ $('crGar').hidden=true; $('crMenu').hidden=false; G.gar=false; });

// pezzi sparsi: 5 alla volta nei posti veri vicini (parcheggi, parchi, piazze, officine, distributori)
const SPOTS=((POSTI&&POSTI.p)||[]).map(([k,xd,yd,n])=>{ const x=xd/10, y=yd/10, ne=nearestEdge(x,y,5); if(ne.d>220) return null; const o=at(2*ne.k,ne.s,{}), hw=EW(ne.k)/2;
  const sd=((x-o.x)*o.hy-(y-o.y)*o.hx)>=0?1:-1, off=Math.min(ne.d,hw+3.5);
  return {k,n,x:o.x+o.hy*off*sd,y:o.y-o.hx*off*sd}; }).filter(Boolean);
const SPOT_N={P:'nel parcheggio',V:'al parco',Q:'in piazza',B:'al distributore',O:'davanti all\'officina',R:'ai ricambi',S:'allo stadio'};
const pieceTex=c=>ctex(cv(128,128,(x,w)=>{ x.fillStyle=c; x.beginPath(); x.arc(64,64,58,0,7); x.fill(); x.strokeStyle='#fff'; x.lineWidth=8; x.stroke(); x.fillStyle='#fff'; x.font=FONT(800,64); x.textAlign='center'; x.textBaseline='middle'; x.fillText('⚙',64,68); }));
const PIECE_TEX={n:pieceTex('#1f7a3a'),g:pieceTex('#c99400')};
const pieces=[]; for(let i=0;i<5;i++){ const g=new THREE.Group();
  const box=mesh(boxG(1.0,0.8,1.0),lam(0x2a2d34),0,0.9,0,g); const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:PIECE_TEX.n,depthWrite:false})); sp.position.y=2.3; sp.scale.set(1.8,1.8,1); g.add(sp);
  const beam=mesh(new THREE.CylinderGeometry(0.5,0.9,26,10,1,true),new THREE.MeshBasicMaterial({color:0x7be09a,transparent:true,opacity:.22,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}),0,13,0,g);
  g.visible=false; scene.add(g); pieces.push({g,box,sp,beam,on:false}); }
function spawnPiece(pc){
  const near=SPOTS.filter(s=>{ const d=Math.hypot(s.x-P.x,s.y-P.y); return d>250&&d<1600&&!pieces.some(o=>o.on&&o.spot===s); });
  if(!near.length) return false;
  const sp=pick(near), cats=Object.keys(PARTS).filter(k=>!GAR||GAR.lv[k]<3), cat=cats.length?pick(cats):pick(Object.keys(PARTS)), gold=Math.random()<0.15;
  Object.assign(pc,{on:true,spot:sp,cat,gold}); pc.g.position.set(sp.x,surfZ(sp.x,sp.y),-sp.y); pc.g.visible=true;
  pc.sp.material.map=gold?PIECE_TEX.g:PIECE_TEX.n; pc.beam.material.color.setHex(gold?0xffd54a:0x7be09a); pc.box.material=lam(gold?0xc99400:0x2a2d34);
  return true;
}
function stepPieces(dt){
  for(const pc of pieces){
    if(!pc.on){ pc.wait=(pc.wait||0)-dt; if(pc.wait<=0&&G.state==='play'){ if(!spawnPiece(pc)) pc.wait=5; } continue; }
    pc.box.rotation.y+=dt*1.5; pc.sp.position.y=2.3+Math.sin(G.t*3)*0.25;
    const d=Math.hypot(pc.spot.x-P.x,pc.spot.y-P.y);
    if(d>2400){ pc.on=false; pc.g.visible=false; pc.wait=1; continue; }
    if(d<6.5&&G.state==='play'&&!G.hold){
      pc.on=false; pc.g.visible=false; pc.wait=rand(8,20);
      const L=GAR.lv[pc.cat], nm=PARTS[pc.cat].p[Math.min(L,2)];
      toast((pc.gold?'PEZZO D\'ORO: ':'PEZZO RARO: ')+nm.toUpperCase(),'amber'); G.score+=pc.gold?200:100;
      blip(660,1320,.25,'triangle',.16); blip(990,1980,.25,'triangle',.12,.12); emit(pc.spot.x,1.2,-pc.spot.y,24,1);
      addPiece(pc.cat,pc.gold?2:1);
    }
  }
}
function resetPieces(){ pieces.forEach((pc,i)=>{ pc.on=false; pc.g.visible=false; pc.wait=1+i*1.5; }); }

// ══ MULTIGIOCATORE: una partita sola per tutti, vedi le altre ambulanze (Mat 20/12) ══
// ognuno scrive la sua posizione ogni 2,5 s in derby118/cr_live/p/<chi> (meno scritture = meno quota Firebase);
// gli altri si muovono in mezzo stimando la strada da velocità e sterzo
const NET={ref:null,unsub:null,others:{},lastW:0,lastSent:null,on:false};
const liveId=()=>{ try{ return DOC_ID==='sfida'?'cr_live':DOC_ID+'_cr_live'; }catch(e){ return 'cr_live'; } };
function ghostMake(){
  const g=amb.g.clone(true); const rm=[]; g.traverse(o=>{ if(o.isLight) o.visible=false; if(o.userData.myTag) rm.push(o); }); rm.forEach(o=>o.parent.remove(o)); scene.add(g);
  return Object.assign({g},nameTag(g));
}
// nome sopra l'ambulanza (Mat 27/12): grandezza fissa sullo schermo, leggibile da vicino e da lontano
function nameTag(g){
  const cvs=document.createElement('canvas'); cvs.width=256; cvs.height=64; const tx=new THREE.CanvasTexture(cvs); tx.userData.keep=true; tx.colorSpace=THREE.SRGBColorSpace;
  const lab=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,depthWrite:false,depthTest:false,transparent:true,sizeAttenuation:false,fog:false}));
  lab.scale.set(0.2,0.05,1); lab.position.y=3.9; lab.renderOrder=10; g.add(lab);
  return {cvs,tx,lab};
}
const myTag=(()=>{ const t=nameTag(amb.g); t.lab.userData.myTag=true; t.lab.position.y=3.6; t.lab.scale.set(0.16,0.04,1); t.lab.visible=false; return t; })();
function ghostLabel(o,txt,col){ const c=o.cvs.getContext('2d'); c.clearRect(0,0,256,64); c.fillStyle='rgba(10,12,20,.7)'; c.beginPath(); c.roundRect(4,8,248,48,12); c.fill(); c.fillStyle=col; c.font=FONT(800,34); c.textAlign='center'; c.textBaseline='middle'; c.fillText(txt,128,34); o.tx.needsUpdate=true; }
async function netStart(){
  if(NET.on) return; NET.on=true;
  try{ const app=await fb(); const db=app.firestore(); NET.ref=db.collection('derby118').doc(liveId()).collection('p');
    const since=Date.now()-60000;
    NET.unsub=NET.ref.where('at','>',since).onSnapshot(qs=>{ qs.docChanges().forEach(ch=>{ const id=ch.doc.id; if(id===myKeyCR()) return; const d=ch.doc.data();
      let o=NET.others[id]; if(!o){ o=NET.others[id]=Object.assign(ghostMake(),{id}); ghostLabel(o,String(d.k||d.n||id).toUpperCase(),d.t==='I'?'#ff9aa1':'#9fc2ff'); o.x=d.x; o.y=d.y; o.h=d.h; }
      Object.assign(o,{d,seen:performance.now()}); }); },()=>{});
  }catch(e){ NET.on=false; }
}
function netStop(){ try{ if(NET.unsub) NET.unsub(); }catch(e){} NET.unsub=null; NET.on=false;
  for(const id in NET.others){ scene.remove(NET.others[id].g); } NET.others={};
  if(NET.ref) NET.ref.doc(myKeyCR()).set({at:0},{merge:true}).catch(()=>{}); $('crOnline').hidden=true; }
function netStep(dt){
  if(!NET.on) return;
  const now=performance.now();
  if(NET.ref&&G.state==='play'&&now-NET.lastW>(RACE.run&&!RACE.local?400:2500)){
    const moved=(RACE.run&&!RACE.local)||!NET.lastSent||Math.hypot(P.x-NET.lastSent.x,P.y-NET.lastSent.y)>2||now-NET.lastW>15000;
    if(moved){ NET.lastW=now; NET.lastSent={x:P.x,y:P.y};
      let k='', n=''; try{ n=ME?ME.n:''; k=nickOf(n); }catch(e){}
      NET.ref.doc(myKeyCR()).set({n,k,t:(typeof ME!=='undefined'&&ME&&ME.t)||'',x:+P.x.toFixed(1),y:+P.y.toFixed(1),h:+P.h.toFixed(3),v:+P.speed.toFixed(1),yr:+((P.speed*Math.tan(P.steer||0)/WB)||0).toFixed(3),s:G.sirenOn?1:0,lv:GAR?GAR.lv:null,liv:GAR?GAR.liv:'std',at:Date.now()}).catch(()=>{}); }
  }
  let n=0, names=[];
  for(const id in NET.others){ const o=NET.others[id], d=o.d;
    if(o.bot){ o.g.visible=true; o.g.position.set(o.x,(o.g.position.y?floorAt(o.x,o.y,o.g.position.y).z:surfZ(o.x,o.y)),-o.y); o.g.rotation.set(0,Math.atan2(-Math.cos(o.vh),Math.sin(o.vh)),0); continue; }
    const age=(Date.now()-d.at)/1000;
    if(!d.at||age>12){ o.g.visible=false; continue; }
    n++; names.push(String(d.k||d.n||'').toUpperCase());
    // stima: dove dovrebbe essere adesso, poi ci arriva morbido
    const t=Math.min(age,RACE.run?1.5:4), hh=d.h+d.yr*t, ex=d.x+(Math.abs(d.yr)>1e-3?(Math.sin(hh)-Math.sin(d.h))*d.v/d.yr:Math.cos(d.h)*d.v*t), ey=d.y+(Math.abs(d.yr)>1e-3?(Math.cos(d.h)-Math.cos(hh))*d.v/d.yr:Math.sin(d.h)*d.v*t);
    const k=Math.min(1,dt*(RACE.run?6:2.5)); o.x+=(ex-o.x)*k; o.y+=(ey-o.y)*k; o.h+=angWrap(hh-o.h)*k;
    o.g.visible=true; o.g.position.set(o.x,(o.g.position.y?floorAt(o.x,o.y,o.g.position.y).z:surfZ(o.x,o.y)),-o.y); o.g.rotation.set(0,Math.atan2(-Math.cos(o.h),Math.sin(o.h)),0); o.lab.visible=Math.hypot(o.x-camera.position.x,-o.y-camera.position.z)<300;
  }
  const txt=n?'ONLINE CON TE: '+names.slice(0,5).join(', ')+(n>5?' e altri '+(n-5):''):'';
  if(txt!==NET.txt){ NET.txt=txt; $('crOnline').textContent=txt; $('crOnline').hidden=!txt; }
}

// ══ SFIDA ONLINE (Mat 27/12): stessa chiamata per tutti, il primo carica il paziente, vince chi lo porta al PS;
// gli altri gli rubano il paziente speronandolo. Doc derby118/cr_race (con ?doc → zz_<doc>_cr_race):
// {id, st:'lobby'|'run'|'end', host, hb, p:{chi:{n,k,t,at}}, call:{si,sc}, holder, hAt, hN, win, winN}
const RACE={ref:null,unsub:null,d:null,run:false,id:null,stealT:0,lastHolder:null,hbT:0,local:false};
// difficoltà (Mat 27/12): si sceglie creando la sfida; ESPERTO = nessun aiuto
const DIFF=[
  {n:'FACILE',d:'Tutti gli aiuti e poco traffico; da solo, avversari lenti.',bot:10.5,traf:0.6,cr:1},
  {n:'NORMALE',d:'Mappa, frecce agli incroci e cartelli.',bot:14,traf:1,cr:1.5},
  {n:'DIFFICILE',d:'Solo la mappa: niente frecce né cartelli agli incroci. Più traffico.',bot:17,traf:1.2,cr:2},
  {n:'ESPERTO',d:'Nessun aiuto: solo l\'indirizzo. Niente mappa, frecce, cartelli, distanza né colonna luminosa.',bot:19.5,traf:1.35,cr:3}];
let LV=1, LVSEL=1;
const AID={junc:()=>LV<=1, map:()=>LV<=2, beacon:()=>LV<=2, km:()=>LV<=2};
const raceDocId=()=>{ try{ return DOC_ID==='sfida'?'cr_race':DOC_ID+'_cr_race'; }catch(e){ return 'cr_race'; } };
const RACE_STALE=180000;
function raceAlive(d){ return d&&(d.st==='lobby'||d.st==='run')&&Date.now()-(d.hb||0)<RACE_STALE; }
function racePlayers(d){ const p=(d&&d.p)||{}; return Object.keys(p).filter(k=>p[k]&&Date.now()-(p[k].at||0)<RACE_STALE); }
function raceName(key){ const d=RACE.d, q=d&&d.p&&d.p[key]; return String((q&&(q.k||q.n))||key).replace(/^[AI]_/,'').replace(/_/g,' ').toUpperCase(); }
async function raceRef(){ if(RACE.ref) return RACE.ref; const app=await fb(); RACE.db=app.firestore(); RACE.ref=RACE.db.collection('derby118').doc(raceDocId()); return RACE.ref; }
function deepMerge(a,b){ for(const k in b){ const v=b[k]; if(v&&typeof v==='object'&&!Array.isArray(v)){ if(!a[k]||typeof a[k]!=='object') a[k]={}; deepMerge(a[k],v); } else a[k]=v; } return a; }
async function raceWrite(obj){ if(RACE.local){ if(RACE.d){ deepMerge(RACE.d,obj); raceOn(RACE.d); } return; } try{ await (await raceRef()).set(obj,{merge:true}); }catch(e){ console.warn('sfida',e); } }
// scrittura "chi prima arriva": con Firebase vero è una transazione, così due giocatori non vincono insieme
async function raceClaim(ok,obj){
  if(RACE.local){ if(!RACE.d||!ok(RACE.d)) return false; deepMerge(RACE.d,obj); raceOn(RACE.d); return true; }
  const ref=await raceRef();
  try{ if(RACE.db&&RACE.db.runTransaction) return await RACE.db.runTransaction(async tr=>{ const sn=await tr.get(ref), d=sn.exists?sn.data():{}; if(!ok(d)) return false; tr.set(ref,obj,{merge:true}); return true; }); }catch(e){ console.warn('sfida',e); return false; }
  if(!ok(RACE.d||{})) return false; await ref.set(obj,{merge:true}); return true;
}
async function raceListen(){
  if(RACE.unsub) return; const ref=await raceRef();
  RACE.unsub=ref.onSnapshot(sn=>{ const d=sn&&sn.exists===false?null:(sn.data?sn.data():null); raceOn(d); },()=>{});
  try{ const sn=await ref.get(); if(sn.exists) raceOn(sn.data()); else raceOn(null); }catch(e){}
}
function raceStopListen(){ try{ if(RACE.unsub) RACE.unsub(); }catch(e){} RACE.unsub=null; }
function raceOpen(){ if(RACE.local){ RACE.local=false; RACE.d=null; RACE.ref=null; } $('crMenu').hidden=true; $('crRace').hidden=false; raceListen(); raceRender(); }
function raceClose(){ $('crRace').hidden=true; $('crMenu').hidden=false; if(!RACE.run) raceStopListen(); }
function raceRender(){
  const d=RACE.d, me=myKeyCR(), alive=raceAlive(d), pl=alive?racePlayers(d):[], inIt=pl.includes(me);
  $('crRaceList').innerHTML=pl.length?pl.map(k=>'<div><span>'+esc(raceName(k))+(k===d.host?' ★':'')+'</span><small>'+(k===me?'TU':'PRONTO')+'</small></div>').join(''):'<div><small>Nessuno in attesa: crea tu la sfida.</small></div>';
  const b=$('crRaceGo'); let msg='';
  if(!alive){ b.textContent='CREA LA SFIDA'; b.disabled=false; msg='Gli altri la vedono qui e possono entrare.'; }
  else if(d.st==='run'){ b.textContent=inIt?'IN CORSO…':'IN CORSO: ASPETTA'; b.disabled=true; msg='C\'è una sfida in corso: aspetta che finisca.'; }
  else if(!inIt){ b.textContent='ENTRA'; b.disabled=false; msg='Sfida aperta da '+raceName(d.host)+'.'; }
  else if(d.host===me){ b.textContent=pl.length>=2?'VIA!':'ASPETTO ALTRI…'; b.disabled=pl.length<2; msg=pl.length<2?'Serve almeno un altro giocatore.':'Quando siete pronti premi VIA!'; }
  else { b.textContent='ASPETTO IL VIA'; b.disabled=true; msg=raceName(d.host)+' darà il via.'; }
  $('crRaceMsg').textContent=msg;
  // difficoltà: la sceglie chi crea la sfida; gli altri la vedono
  const canLv=!alive||(d.st==='lobby'&&d.host===me), lv=alive&&d.lv!=null?d.lv:LVSEL;
  lvRender('crRaceLv','crRaceLvTxt',lv,!canLv);
}
function lvRender(id,tid,lv,ro){
  $(id).innerHTML=DIFF.map((x,i)=>'<button data-v="'+i+'" class="'+(i===lv?'on':'')+'" '+(ro&&i!==lv?'disabled':'')+'>'+x.n+'</button>').join('');
  $(tid).textContent=DIFF[lv].d;
}
function meInfo(){ let n='', k=''; try{ n=ME?ME.n:''; k=nickOf(n); }catch(e){} return {n,k,t:(typeof ME!=='undefined'&&ME&&ME.t)||'',at:Date.now()}; }
async function raceGo(){
  const d=RACE.d, me=myKeyCR(); audioInit();
  if(!raceAlive(d)){ RACE.local=false; RACE.id='r'+Date.now().toString(36); await (await raceRef()).set({id:RACE.id,st:'lobby',lv:LVSEL,host:me,hb:Date.now(),p:{[me]:meInfo()},call:null,holder:null,hAt:0,hN:0,win:null,winN:'',t0:0}); return; }
  if(d.st!=='lobby') return;
  const pl=racePlayers(d);
  if(!pl.includes(me)){ await raceWrite({p:{[me]:meInfo()}}); return; }
  if(d.host===me&&pl.length>=2){
    const r=pickStreet(); const si=STREETS.indexOf(r.st), sc=pick(SCENES).id;
    await raceWrite({st:'run',hb:Date.now(),call:{si,sc},holder:null,hAt:0,hN:0,win:null,winN:'',t0:Date.now()+3500});
  }
}
function raceOn(d){
  RACE.d=d; const me=myKeyCR();
  if(!$('crRace').hidden) raceRender();
  if(!d) return;
  const inIt=d.p&&d.p[me];
  if(d.st==='run'&&inIt&&!RACE.run&&RACE.started!==d.id+':'+d.t0) raceStart(d);
  if(!RACE.run) return;
  if(d.id!==RACE.id) return;
  // chi ha il paziente
  if(d.holder!==RACE.lastHolder){ const prev=RACE.lastHolder; RACE.lastHolder=d.holder; raceHolderChanged(prev,d.holder); }
  if(d.win&&!RACE.ended){ RACE.ended=true; raceEnd(d); }
}
function raceStart(d){
  LV=d.lv!=null?d.lv:1;
  RACE.started=d.id+':'+d.t0; RACE.id=d.id; RACE.run=true; RACE.ended=false; RACE.lastHolder=null; RACE.stealT=0;
  $('crRace').hidden=true; $('crRaceEnd').hidden=true;
  startGame(false,{si:d.call.si,sc:d.call.sc});
  G.hold='race'; G.raceT0=d.t0;
  toast('SFIDA! PRONTI…','red');
}
function raceTick(dt){
  if(!RACE.run) return;
  const d=RACE.d, me=myKeyCR(), now=Date.now();
  if(G.hold==='race'){ const left=(G.raceT0-now)/1000; const n=Math.ceil(left);
    if(n!==RACE.cnt&&n>0&&n<=3){ RACE.cnt=n; toast(String(n),'amber'); blip(660,660,.12,'square',.1); }
    if(left<=0){ G.hold=false; RACE.cnt=0; toast('VIA!','red'); blip(990,1320,.3,'square',.14); } }
  // battito: il mio "ci sono" ogni 20 s, l'host tiene viva la sfida
  if(!RACE.local&&now-RACE.hbT>20000){ RACE.hbT=now; const o={p:{[me]:meInfo()}}; if(d&&d.host===me) o.hb=now; raceWrite(o); }
  // speronata: sbatti contro chi ha il paziente e glielo rubi
  if(d&&d.holder&&d.holder!==me&&!d.win&&G.state==='play'&&!G.hold){
    const o=NET.others[d.holder];
    if(o&&o.g.visible&&Math.hypot(o.x-P.x,o.y-P.y)<6.4&&(Math.abs(P.speed)>2||G.t-(P.ambT||-9)<0.5)&&now-RACE.stealT>2500&&now-(d.hAt||0)>4000){
      RACE.stealT=now; const hv=d.holder, hn=d.hN||0;
      G.shake=1; noiseHit(.5,900,.55); blip(160,60,.3,'square',.2); flashHit(); crashVoice(); P.speed*=0.6;
      raceClaim(x=>x.id===RACE.id&&x.holder===hv&&(x.hN||0)===hn&&!x.win,{holder:me,hAt:Date.now(),hN:hn+1});
    }
  }
  const tag=$('crRaceTag'); if(G.hold==='end'){ tag.hidden=true; return; } let txt='', mine=false;
  if(G.hold==='race') txt='SFIDA · PRONTI…';
  else if(d&&d.holder===me){ txt='🚑 HAI TU IL PAZIENTE · AL PRONTO SOCCORSO!'; mine=true; }
  else if(d&&d.holder) txt='🚑 CE L\'HA '+raceName(d.holder)+' · SPERONALO!';
  else txt='SFIDA · PRIMO AL PAZIENTE';
  if(txt!==RACE.tag){ RACE.tag=txt; tag.textContent=txt; tag.classList.toggle('me',mine); }
  tag.hidden=false;
}
function raceHolderChanged(prev,now){
  const me=myKeyCR();
  for(const id in NET.others){ const o=NET.others[id], d=o.d||{}; ghostLabel(o,(id===now?'🚑 ':'')+String(d.k||d.n||id).toUpperCase(),id===now?'#ff5a64':(d.t==='I'?'#ff9aa1':'#9fc2ff')); }
  if(now===me){
    if(G.phase!=='hosp'){ clearScene(); G.phase='pick'; arrive(true); }
    if(prev&&prev!==me){ toast('HAI RUBATO IL PAZIENTE!','amber'); radio('Paziente rubato a '+raceName(prev)+'! Corri al Pronto Soccorso.'); }
  } else if(now){
    if(G.phase==='hosp'||G.phase==='pick'||G.phase==='claim'){ if(G.phase==='hosp'){ toast('TI HANNO RUBATO IL PAZIENTE!','red'); radio(raceName(now)+' ti ha speronato e ha preso il paziente!'); }
      else { clearScene(); radio(raceName(now)+' ha caricato il paziente: inseguilo e speronalo!'); }
      G.phase='chase'; setTarget(null); }
  }
}
function raceEnd(d){
  const me=myKeyCR(), won=d.win===me;
  G.hold='end'; P.speed=0; $('crRaceTag').hidden=true;
  $('crRaceWin').textContent=won?'HAI VINTO!':'Vince '+raceName(d.win);
  let txt=won?'Paziente consegnato per primo al Pronto Soccorso.':raceName(d.win)+' ha portato il paziente al Pronto Soccorso.';
  // crediti per il garage: chi vince ne prende di più, conta anche la difficoltà
  const cr=Math.round((won?200:40)*DIFF[LV].cr); garCredit(cr); txt+=' +'+cr+' crediti per il garage.';
  if(RACE.local&&won){ const el=Math.max(0,(Date.now()-(G.raceT0||Date.now()))/1000), pts=Math.round((1000+Math.max(0,240-el)*6)*(1+0.5*LV)*(0.8+0.2*RACE.nb));
    G.score+=pts; txt+=' Punti: '+pts.toLocaleString('it-IT')+'.'; soloSave(); }
  $('crRaceWinTxt').textContent=txt;
  $('crRaceAgain').textContent=RACE.local?'RIGIOCA':'ALTRA SFIDA';
  if(won){ blip(523,523,.15,'triangle',.18); blip(784,784,.3,'triangle',.18,.15); blip(1046,1046,.4,'triangle',.18,.35); } else blip(400,200,.5,'sawtooth',.12);
  setTimeout(()=>{ $('crUi').hidden=true; $('crRaceEnd').hidden=false; },1200);
}
function raceLeave(){
  botsClear();
  if(RACE.run&&!RACE.local){ const me=myKeyCR(), d=RACE.d; if(d&&d.id===RACE.id){ const o={p:{[me]:{at:0}}}; if(d.host===me&&!d.win) o.st='end'; raceWrite(o); } }
  RACE.run=false; RACE.tag=''; $('crRaceTag').hidden=true; $('crRaceEnd').hidden=true;
}
$('crRaceBtn').addEventListener('click',raceOpen);
$('crRaceClose').addEventListener('click',raceClose);
$('crRaceGo').addEventListener('click',()=>{ $('crRaceGo').disabled=true; raceGo().finally(()=>raceRender()); });
$('crRaceAgain').addEventListener('click',async()=>{ if(RACE.local){ if(!soloPay()){ $('crRaceWinTxt').textContent='Esci e inserisci un gettone nel Game Boy per rigiocare.'; return; } raceLeave(); soloGo(); return; } const d=RACE.d; raceLeave(); G.state='menu'; toMenu(); if(d&&d.host===myKeyCR()) await raceWrite({st:'end'}); raceOpen(); });
$('crRaceOut').addEventListener('click',()=>{ const loc=RACE.local; raceLeave(); if(!loc) raceStopListen(); RACE.local=false; G.state='menu'; toMenu(); });

// ══ DA SOLO CONTRO IL COMPUTER (Mat 27/12): stesse regole della sfida online, la sfida resta in memoria
// (RACE.local) e gli avversari sono ambulanze guidate dal computer sul grafo vero delle strade ══
const SOLO={lv:1,n:2}, BOTS=[], T5={}; let BOT_HD=null;
try{ const raw=localStorage.getItem('derby118_cr_lv'), v=raw==null?-1:+raw; if(v>=0&&v<=3){ SOLO.lv=LVSEL=v; } }catch(e){}
function soloOpen(){ $('crMenu').hidden=true; $('crSolo').hidden=false; soloRender(); }
function soloRender(){
  lvRender('crSoloLv','crSoloLvTxt',SOLO.lv,false);
  $('crSoloN').innerHTML=[1,2,3].map(n=>'<button data-n="'+n+'" class="'+(n===SOLO.n?'on':'')+'">'+n+'</button>').join('');
}
function lvPick(v){ SOLO.lv=LVSEL=v; try{ localStorage.setItem('derby118_cr_lv',String(v)); }catch(e){} }
$('crSoloLv').addEventListener('click',e=>{ const b=e.target.closest('button[data-v]'); if(!b) return; lvPick(+b.dataset.v); soloRender(); });
$('crSoloN').addEventListener('click',e=>{ const b=e.target.closest('button[data-n]'); if(!b) return; SOLO.n=+b.dataset.n; soloRender(); });
$('crSoloGo').addEventListener('click',()=>{ $('crSolo').hidden=true; soloGo(); });
$('crSoloClose').addEventListener('click',()=>{ $('crSolo').hidden=true; $('crMenu').hidden=false; });
$('crRaceLv').addEventListener('click',e=>{ const b=e.target.closest('button[data-v]'); if(!b||b.disabled) return; lvPick(+b.dataset.v);
  const d=RACE.d; if(raceAlive(d)&&d.st==='lobby'&&d.host===myKeyCR()) raceWrite({lv:LVSEL}); raceRender(); });
function soloPay(){ try{ if(CRED>0){ CRED--; credTxt(); return true; } return false; }catch(e){ return true; } }
function botNames(n){
  let pool=[]; try{ pool=crew().all.map(([,f])=>String(nickOf(f.n)||'').toUpperCase()).filter(Boolean); }catch(e){}
  const mine=String(meInfo().k||'').toUpperCase(); pool=[...new Set(pool)].filter(x=>x!==mine);
  const out=[]; while(out.length<n&&pool.length) out.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
  const alt=['FALCO 32','FALCO 33','FALCO 34']; while(out.length<n) out.push(alt[out.length]); return out;
}
function soloGo(){
  if(RACE.run) raceLeave();
  placeStart(); const r=pickStreet(), me=myKeyCR(), names=botNames(SOLO.n), p={[me]:meInfo()};
  names.forEach((nm,i)=>{ p['cpu'+i]={n:nm,k:nm,t:'',at:Date.now(),cpu:1}; });
  RACE.local=true; RACE.nb=SOLO.n; RACE.started=null; RACE.lastHolder=null;
  RACE.d={id:'solo'+Date.now().toString(36),st:'run',lv:SOLO.lv,host:me,hb:Date.now(),p,call:{si:STREETS.indexOf(r.st),sc:pick(SCENES).id},holder:null,hAt:0,hN:0,win:null,winN:'',t0:Date.now()+3500};
  raceOn(RACE.d);
  if(RACE.run) botsMake(names); else RACE.local=false;
}
function soloSave(){
  const sc=Math.floor(G.score); if(sc>best){ best=sc; try{ localStorage.setItem('derby118_cr_best',String(best)); }catch(e){} }
  try{ const ok=!isOver()&&(!window.DC||DC.counts(6)); saveGame(6,Math.min(sc,MAX_SCORE[6]||60000),ok); }catch(e){}
}
function botsClear(){ for(const o of BOTS){ scene.remove(o.g); delete NET.others[o.id]; } BOTS.length=0; }
function botsMake(names){
  botsClear();
  names.forEach((nm,i)=>{ const id='cpu'+i, o=Object.assign(ghostMake(),{id,bot:true,k:[1.04,0.97,0.91][i]*(0.97+Math.random()*0.06),d:{k:nm,n:nm,t:'',at:Date.now()},de:P.de,s:0,v:0,load:0,free:false,stealT:0,loaded:false});
    // in fila dietro di te (anche sul tratto prima, se serve)
    let back=P.s-24-11*i; if(back<1){ const v=deFrom(P.de), inc=INC[v].filter(e=>e!==(P.de^1)); if(inc.length){ o.de=inc[0]; back=Math.max(1,deLen(o.de)+back); } else back=Math.max(0.5,back); } o.s=back;
    at(o.de,o.s,T5); const off=ONEW(o.de>>1)?0:EW(o.de>>1)/4; o.x=T5.x+T5.hy*off; o.y=T5.y-T5.hx*off; o.vh=Math.atan2(T5.hy,T5.hx);
    ghostLabel(o,nm,'#ffd27a'); NET.others[id]=o; BOTS.push(o); });
}
function botGoal(o){
  const d=RACE.d; if(!d||d.win) return null;
  if(!BOT_HD) BOT_HD=dijkstra(HOSP.sd||[[EA[HOSP.k],HOSP.s],[EB[HOSP.k],ELEN[HOSP.k]-HOSP.s]]);
  if(!d.holder){ const k=G.callK; if(k==null) return null; if(!G.callD) G.callD=dijkstra([[EA[k],ELEN[k]/2],[EB[k],ELEN[k]/2]]); return {k,a:ELEN[k]/2,D:G.callD,kind:'pick'}; }
  return {k:HOSP.k,a:HOSP.s,D:BOT_HD,kind:d.holder===o.id?'hosp':'block'};
}
function botSnap(o){   // dal fuoristrada (inseguimento) torna su una strada, nel verso giusto
  const ne=nearestEdge(o.x,o.y,5), k=ne.k; at(2*k,ne.s,T5);
  let de=Math.cos(o.vh)*T5.hx+Math.sin(o.vh)*T5.hy>=0?2*k:2*k+1;
  if(!OUT[deFrom(de)].includes(de)) de^=1;
  o.de=de; o.s=de&1?ELEN[k]-ne.s:ne.s; o.free=false;
}
function botStep(dt){
  const d=RACE.d; if(!RACE.local||!RACE.run||!d) return;
  const now=Date.now(), me=myKeyCR(), sp=DIFF[LV].bot, R=[16,30,45,60][LV];
  for(const o of BOTS){
    o.d.at=now;
    if(G.hold==='race'||G.hold==='end'||d.win){ o.v=0; continue; }
    if(o.load>0){ o.load-=dt; if(o.load<=0) raceClaim(x=>!x.holder&&!x.win,{holder:o.id,hAt:now,hN:1}); continue; }
    const g=botGoal(o); if(!g) continue;
    // inseguimento: se hai tu il paziente ed è vicino, ti viene addosso
    const dist=Math.hypot(P.x-o.x,P.y-o.y);
    if(d.holder===me&&now-(d.hAt||0)>2500&&dist<(o.free?R*1.6:R)){
      o.free=true; const a=Math.atan2(P.y-o.y,P.x-o.x); o.vh+=angWrap(a-o.vh)*Math.min(1,dt*3.5);
      o.v+=clamp(sp*1.08-o.v,-8*dt,4*dt); o.x+=Math.cos(o.vh)*o.v*dt; o.y+=Math.sin(o.vh)*o.v*dt;
      if(dist<6.4&&now-(d.hAt||0)>4000&&now-o.stealT>2500&&G.state==='play'&&!G.hold){
        o.stealT=now; const hn=d.hN||0;
        G.shake=1; noiseHit(.5,900,.55); blip(160,60,.3,'square',.2); flashHit(); crashVoice(); P.speed*=0.5;
        raceClaim(x=>x.holder===me&&(x.hN||0)===hn&&!x.win,{holder:o.id,hAt:now,hN:hn+1});
      }
      continue;
    }
    if(o.free) botSnap(o);
    // sulla strada: verso il paziente, il PS o (se ce l'ha un altro) l'ingresso del PS per sbarrargli la strada
    const onG=(o.de>>1)===g.k, L=deLen(o.de);
    const rem=onG?((o.de&1?ELEN[g.k]-g.a:g.a)-o.s):(L-o.s+g.D[deTo(o.de)]);
    let vt=sp*o.k*(ECLS[o.de>>1]>=4?0.75:1);
    if(g.kind==='block'&&rem<70) vt=0; else vt=Math.min(vt,Math.max(3,Math.abs(rem)*0.5));
    o.v+=clamp(vt-o.v,-8*dt,3.5*dt); o.s+=o.v*dt;
    if(onG&&rem<4&&rem>-12){
      if(g.kind==='pick'&&!o.loaded){ o.loaded=true; o.load=2.2; o.v=0; }
      else if(g.kind==='hosp'){ o.v=0; raceClaim(x=>x.holder===o.id&&!x.win,{win:o.id,winN:o.d.k,st:'end',hb:now}); }
    }
    let guard=0;
    while(o.s>deLen(o.de)&&guard++<6){
      o.s-=deLen(o.de); const v=deTo(o.de); let opts=OUT[v].filter(p=>p!==(o.de^1)); if(!opts.length) opts=OUT[v];
      let best=opts[0], bc=1e18; for(const p of opts){ const c=(p>>1)===g.k?0:deLen(p)+g.D[deTo(p)]; if(c<bc){ bc=c; best=p; } }
      o.de=best;
    }
    at(o.de,Math.min(o.s,deLen(o.de)),T5); const off=ONEW(o.de>>1)?0:EW(o.de>>1)/4;
    o.x=T5.x+T5.hy*off; o.y=T5.y-T5.hx*off; o.vh+=angWrap(Math.atan2(T5.hy,T5.hx)-o.vh)*Math.min(1,dt*6);
  }
  for(const o of BOTS){ o.g.visible=true; o.g.position.set(o.x,(o.g.position.y?floorAt(o.x,o.y,o.g.position.y).z:surfZ(o.x,o.y)),-o.y); o.lab.visible=Math.hypot(o.x-camera.position.x,-o.y-camera.position.z)<300; o.g.rotation.set(0,Math.atan2(-Math.cos(o.vh),Math.sin(o.vh)),0); }
}

// ── traffico sulle strade vere ──
function carPose(c){ at(c.de,c.s,T4); c.x=T4.x+T4.hy*c.off; c.y=T4.y-T4.hx*c.off; c.z=T4.z+0.06; c.gz=T4.gz; const a=c.skew||0, ca=Math.cos(a), sa=Math.sin(a); c.hx=T4.hx*ca-T4.hy*sa; c.hy=T4.hx*sa+T4.hy*ca; }
function baseOff(c){ const k=c.de>>1, cl=ECLS[k]; if(EFL[k]&2) return 0.6; if(ONEW(k)) return c.fast?-0.9:0.9; return cl===0?WID[0]*(c.fast?0.125:0.375):WID[cl]/4; }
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
  carPose(tow); tow.yaw=Math.atan2(-tow.hx,tow.hy); tow.g.rotation.set(Math.atan(tow.gz),tow.yaw,0,'YXZ'); tow.g.position.set(tow.x,tow.z,-tow.y); tow.g.visible=true;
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
  carPose(c); c.yaw=Math.atan2(-c.hx,c.hy); c.g.rotation.set(Math.atan(c.gz),c.yaw,0,'YXZ'); c.g.position.set(c.x,c.z,-c.y); c.g.visible=true;
  toast(c.type==='gend'?'🚓 GENDARMERIA!':'🚓 POLIZIA CIVILE!','small');
  return true;
}
function hit(c){
  if(c.parked){   // contro il carro attrezzi: si sbatte e si riparte, lui resta lì
    P.damage++; P.inv=1.6; G.shake=1.3; G.combo=1; G.comboT=0; P.speed*=0.25;
    emit((c.x+P.x)/2,1.0,-(c.y+P.y)/2,30,1.4); noiseHit(.6,700,.6); blip(140,50,.35,'square',.22); flashHit(); crashVoice();
    if(P.damage>=3&&RACE.run) P.damage=2; else if(P.damage>=3){ endGame('wreck'); setTimeout(()=>radio('Falco 31, ironia della sorte: vi viene a prendere proprio Menicucci…'),300); }
    else { toast('CONTRO IL CARRO ATTREZZI!','red'); radio(pick(['Menicucci ti saluta! Occhio al mezzo!','Ma non l\'hai visto il carro attrezzi?!'])); }
    return;
  }
  P.damage++; P.inv=1.6; G.shake=1.1; G.combo=1; G.comboT=0;
  c.state='crashed'; c.vy=rand(5,8); const sp=P.speed*0.8+4; c.vx=P.hx*sp+rand(-3,3); c.vz=-P.hy*sp+rand(-3,3); c.spin=rand(-5,5); c.spinX=rand(-2,2);
  c.wx=c.x; c.wz=-c.y; c.wy=0; c.wy0=c.z||0; c.crT=G.t;
  c.blink.forEach(b=>b.material=BLINK_OFF);
  P.speed*=0.45;
  emit((c.x+P.x)/2,0.9,-(c.y+P.y)/2,28,1.3);
  noiseHit(.5,900,.55); blip(160,60,.3,'square',.2);
  flashHit(); crashVoice();
  if(P.damage>=3&&RACE.run) P.damage=2; else if(P.damage>=3){ endGame('wreck'); setTimeout(()=>radio('Falco 31, mandiamo il carro attrezzi…'),300); }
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
  for(const pc of pieces){ if(!pc.on) continue; const dx=(pc.spot.x-P.x)*sc, dy=-(pc.spot.y-P.y)*sc; if(Math.hypot(dx,dy)>118) continue;
    x.fillStyle=pc.gold?'#ffd54a':'#7be09a'; x.beginPath(); x.arc(dx,dy,5.5,0,7); x.fill(); x.strokeStyle='#14161c'; x.lineWidth=2; x.stroke(); }
  for(const id in NET.others){ const o=NET.others[id]; if(!o.g.visible) continue; const dx=(o.x-P.x)*sc, dy=-(o.y-P.y)*sc; if(Math.hypot(dx,dy)>118) continue;
    const hv=RACE.run&&RACE.d&&RACE.d.holder===id; x.fillStyle=hv?'#ff2f3c':'#4aa8ff'; x.beginPath(); x.arc(dx,dy,hv?8:6,0,7); x.fill(); x.strokeStyle='#fff'; x.lineWidth=2; x.stroke(); }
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
  const tt=RACE.run?Math.max(0,(Date.now()-(G.raceT0||Date.now()))/1000).toFixed(1):Math.max(0,G.time).toFixed(1); if(tt!==hud.time){ hud.time=tt; $('crTime').textContent=tt; }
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
    const km=AID.km()?'<b>'+rkm+' km</b> · ':'';
    $('crRouteTxt').innerHTML=(G.phase==='pick'?km+'📍 <b>'+esc(G.addr.v)+'</b> · '+esc(G.addr.l)+(G.addr.l!==G.addr.c?' ('+esc(G.addr.c)+')':''):G.phase==='hosp'?km+'🏥 <b>Ospedale di Stato</b>':G.phase==='chase'?'⚔ <b>Insegui chi ha il paziente</b> ('+(AID.map()?'puntino rosso':'🚑 sopra il mezzo')+')':'Rientro… nuova chiamata in arrivo')+'<br><small>'+(lost&&LV<3?'fuori strada · torna sull\'asfalto':'sei in '+esc(nm||'strada senza nome'))+'</small>';
    $('crRouteBar').classList.toggle('pick',G.phase==='pick'); }
  const J=G.jn, toN=deLen(P.de)-P.s;
  const jOn=!!(AID.junc()&&J&&!J.dead&&J.prompted&&P.road<3&&toN<Math.max(110,P.speed*5)&&G.phase!=='wait');
  const jk=jOn?J.v+'_'+J.sel+'_'+Math.ceil(toN/10):'';
  if(jk!==hud.junc){ hud.junc=jk; $('crJunc').classList.toggle('on',jOn);
    if(jOn){ $('crJuncT').textContent=(J.opts.some(p=>EFL[p.k]&2)?'ROTONDA':'INCROCIO')+' TRA '+Math.max(10,Math.ceil(toN/10)*10)+' m';
      $('crChips').innerHTML=J.opts.slice(0,4).map(p=>'<b>'+arrowOf(p)+' '+esc(p.cst||p.chip)+'</b>').join(''); } }
  // Mat 27/12: il cartello ricompariva davanti a te. Ora sta fermo 26 m prima dell'incrocio (uno per incrocio)
  // e, se sei già troppo vicino o la via è corta, non compare: restano le frecce in alto
  if(jOn&&G.gantryFor!==P.de){ G.gantryFor=P.de; const L=deLen(P.de), sp=L-26;
    if(sp>=P.s+15){ at(P.de,sp,T3); gantry.place(T3.x,T3.y,T3.hx,T3.hy,EW(P.de>>1)); } else gantry.g.visible=false; }
  if((G.mapT=(G.mapT+1)%2)===0&&AID.map()) drawMap();
  const mOn=AID.map(); if(mOn!==hud.map){ hud.map=mOn; $('crMap').style.display=mOn?'':'none'; }
  $('crRouteFill').style.width=(G.remMax&&AID.km()?clamp(1-rem/G.remMax,0,1)*100:0).toFixed(1)+'%';
  if(P.damage!==hud.hp){ hud.hp=P.damage; [...$('crHp').children].forEach((el,i)=>el.classList.toggle('lost',i>=3-P.damage)); }

}

function placeStart(){
  // si parte dal Pronto Soccorso dell'Ospedale di Stato, sulla corsia di destra
  P.de=2*HOSP.k; if(!OUT[EA[HOSP.k]].includes(P.de)) P.de=2*HOSP.k+1;
  P.s=P.de&1?ELEN[HOSP.k]-HOSP.s:HOSP.s; P.prev=-1; P.off=ONEW(HOSP.k)?0:EW(HOSP.k)/4;
  at(P.de,P.s,T3); P.hx=T3.hx; P.hy=T3.hy; P.h=Math.atan2(P.hy,P.hx); P.x=T3.x+P.hy*P.off; P.y=T3.y-P.hx*P.off;
  P.wheel=0; P.steer=0; P.rev=0; P.pend=null; P.road=0; P.lat=P.off; P.contro=false; P.offT=-9; P.alat=0; P.acc=0;
  // Mat 27/12: si parte dal parcheggio delle ambulanze del PS, in Via Scialoja (in sfida ognuno nella sua piazzola)
  if(PSL&&PSL.bays.length){ let bi=0; try{ if(RACE.d&&RACE.d.p){ const ks=Object.keys(RACE.d.p).sort(); bi=Math.max(0,ks.indexOf(myKeyCR())); } }catch(e){}
    const b=PSL.bays[bi%PSL.bays.length]; P.x=b.x; P.y=b.y; P.hx=b.hx; P.hy=b.hy; P.h=Math.atan2(P.hy,P.hx); P.wasLot=true; P.inLot=true; }
  G.jn=junction(P.de); G.camYaw=Math.atan2(-P.hx,P.hy); trackRoad();
}
function reset(){
  cars.forEach(retire); gantry.g.visible=false; G.gantryFor=null;
  Object.assign(LOOK,{yaw:0,up:0,hold:0}); Object.assign(P,{speed:0,turbo:.5,turboOn:false,damage:0,inv:0,top:0});
  Object.assign(G,{t:0,dist:0,score:0,time:0,combo:1,comboT:0,nears:0,hospitals:0,pickups:0,right:0,wrong:0,phase:'wait',addr:null,tgt:null,remMax:0,sirenT:0,sirenCD:0,slow:1,overT:0,spawnCD:1.2,towT:rand(18,30),polT:rand(10,20),shake:0,reason:'',lastBeep:99,saved:false});
  setTarget(null); placeStart(); setSiren(false); clearScene(); resetPieces(); G.hold=false; ['crLoad','crSay','crCons','crPag','crRaceTag'].forEach(id=>$(id).hidden=true); clearTimeout(G.pagTm);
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
  if(inLot(P.x,P.y)){ P.inLot=P.wasLot=true; P.road=0; P.contro=false; return; }   // sul piazzale del PS: asfalto, nessuna via
  P.inLot=false;
  if(P.wasLot){ P.wasLot=false; const ne=nearestEdge(P.x,P.y,5); if(ne&&ne.k>=0){ at(2*ne.k,ne.s,T4); const dt0=T4.hx*P.hx+T4.hy*P.hy; P.de=2*ne.k+(dt0<0&&twoWay(ne.k)?1:0); P.s=P.de&1?ELEN[ne.k]-ne.s:ne.s; P.pend=null; G.jn=junction(P.de); } }
  const k0=P.de>>1, cand=new Set([k0]);
  for(const v of [EA[k0],EB[k0]]){ for(const d of OUT[v]) cand.add(d>>1); for(const d of INC[v]) cand.add(d>>1); }
  let bk=k0, bd=1e9, bs=0, braw=1e9;
  for(const k of cand){ projEdge(k,P.x,P.y); const d=PJ.d-(k===k0?0.9:0); if(d<bd){ bd=d; bk=k; bs=PJ.s; braw=PJ.d; } }
  if(braw>EW(bk)/2+25&&G.t-(P.lostT||-9)>0.4){ P.lostT=G.t; const ne=nearestEdge(P.x,P.y,5); if(ne.d<braw){ bk=ne.k; bs=ne.s; braw=ne.d; } }
  // sei sull'asfalto di un'altra via (anche se il centro più vicino è di questa): conta quella sotto le ruote
  let onA=false; if(braw>EW(bk)/2&&P.zs!=null){ const f=floorAt(P.x,P.y,P.zs); if(f.own>=0){ bk=f.own; projEdge(bk,P.x,P.y); bs=PJ.s; braw=PJ.d; onA=true; } else if(f.own===-1) onA=true; }
  at(2*bk,bs,T4); const dot=T4.hx*P.hx+T4.hy*P.hy;
  let de=2*bk+(dot<0?1:0);
  if(bk===k0&&Math.abs(dot)<0.35) de=P.de;
  P.road=onA?0:Math.max(0,braw-EW(bk)/2);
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
// dito (o mouse) sullo schermo fuori dai tasti: gira la visuale
const LOOK={yaw:0,up:0,on:false,id:null,x:0,y:0,hold:0};
{ const el=$('crC'); el.style.touchAction='none';
  el.addEventListener('pointerdown',e=>{ if(G.state!=='play'||LOOK.on) return; LOOK.on=true; LOOK.id=e.pointerId; LOOK.x=e.clientX; LOOK.y=e.clientY; try{ el.setPointerCapture(e.pointerId); }catch(_){} });
  el.addEventListener('pointermove',e=>{ if(!LOOK.on||e.pointerId!==LOOK.id) return; const k=3.4/Math.min(innerWidth,520);
    LOOK.yaw=clamp(LOOK.yaw-(e.clientX-LOOK.x)*k,-PI,PI); LOOK.up=clamp(LOOK.up+(e.clientY-LOOK.y)*k*3,-2.5,6); LOOK.x=e.clientX; LOOK.y=e.clientY; });
  const end=e=>{ if(e.pointerId!==LOOK.id) return; LOOK.on=false; LOOK.id=null; LOOK.hold=0.8; };
  for(const n of ['pointerup','pointercancel','lostpointercapture']) el.addEventListener(n,end); }
const angWrap=a=>{ while(a>PI) a-=2*PI; while(a<-PI) a+=2*PI; return a; };

// ── urti (Mat 27/12): contro le case e contro le altre ambulanze si sbatte davvero ──
// il mezzo è due cerchi (muso e coda, raggio 1,3 m); si spinge fuori e si perde velocità
const CR_R=1.3, CR_F=1.6;
function inBuild(cx,cy){ const l=BGRID.get(bkey(cx,cy)); if(!l) return false;
  for(const id of l){ const b=BPOLY[id]; if(cx<b.x0||cx>b.x1||cy<b.y0||cy>b.y1) continue; const xs=b.xs, ys=b.ys; let inside=false;
    for(let i=0,j=xs.length-1;i<xs.length;j=i++){ if(((ys[i]>cy)!==(ys[j]>cy))&&(cx<(xs[j]-xs[i])*(cy-ys[i])/(ys[j]-ys[i])+xs[i])) inside=!inside; } if(inside) return true; }
  return false; }
function pushOutB(cx,cy){   // spinta per uscire dalle case vicine a (cx,cy)
  const l=BGRID.get(bkey(cx,cy)); if(!l) return null; let ox=0, oy=0, hit=false;
  for(const id of l){ const b=BPOLY[id]; if(cx<b.x0-CR_R||cx>b.x1+CR_R||cy<b.y0-CR_R||cy>b.y1+CR_R) continue;
    const xs=b.xs, ys=b.ys, n=xs.length; let inside=false, best=1e9, bx=0, by=0;
    for(let i=0,j=n-1;i<n;j=i++){ const xi=xs[i],yi=ys[i],xj=xs[j],yj=ys[j];
      if(((yi>cy)!==(yj>cy))&&(cx<(xj-xi)*(cy-yi)/(yj-yi)+xi)) inside=!inside;
      const dx=xj-xi, dy=yj-yi, l2=dx*dx+dy*dy||1e-9, t=clamp(((cx-xi)*dx+(cy-yi)*dy)/l2,0,1), px=xi+dx*t, py=yi+dy*t, d=Math.hypot(cx-px,cy-py);
      if(d<best){ best=d; bx=px; by=py; } }
    const pen=inside?best+CR_R:CR_R-best; if(pen<=0) continue;
    let nx=cx-bx, ny=cy-by; const nl=Math.hypot(nx,ny)||1e-6; nx/=nl; ny/=nl; if(inside){ nx=-nx; ny=-ny; }
    ox+=nx*pen; oy+=ny*pen; hit=true; }
  return hit?[ox,oy]:null;
}
function bump(nx,ny,what){   // effetto dell'urto: velocità contro la parete
  const vn=P.speed*(P.hx*nx+P.hy*ny); if(vn>=-0.3) return;
  const imp=-vn; P.speed=imp>4?-P.speed*0.2:P.speed*0.35;
  if(imp>3&&G.t-(P.bumpT||-9)>0.6){ P.bumpT=G.t; G.shake=Math.max(G.shake,Math.min(1.3,imp/10)); noiseHit(.35+imp/60,500+imp*20,Math.min(.6,.15+imp/40)); blip(120,50,.25,'square',.15);
    emit(P.x+P.hx*CR_F,1.0,-(P.y+P.hy*CR_F),Math.min(30,4+imp*2),1);
    if(imp>7){ flashHit(); crashVoice(); }
    if(imp>11&&P.inv<=0){ P.damage++; P.inv=1.6; G.combo=1; G.comboT=0;
      if(P.damage>=3&&RACE.run) P.damage=2; else if(P.damage>=3){ endGame('wreck'); setTimeout(()=>radio('Falco 31, contro un muro?! Mandiamo il carro attrezzi…'),300); return; }
      toast(what,'red'); } } }
// guardrail: ferma solo chi arriva dalla strada, mai chi sta rientrando (niente muri che bloccano fuori strada)
const GT={};
function guardrail(){ const k=P.de>>1, g=BORM_&&!P.inLot&&BORM_.guard.get(k); if(!g) return;
  for(const f of [CR_F,-CR_F]){ const x=P.x+P.hx*f, y=P.y+P.hy*f; projEdge(k,x,y); const s=PJ.s; at(2*k,s,GT); if(Math.abs(GT.z-P.zs)>3) continue; const lat=(x-GT.x)*GT.hy-(y-GT.y)*GT.hx;
    for(let i=0;i<g.length;i+=4){ if(s<g[i]||s>g[i+1]) continue; const sd=g[i+2], o=lat*sd-(EW(k)/2+g[i+3]-1.1); if(o<=0||o>1.4) continue;
      P.x-=GT.hy*sd*o; P.y+=GT.hx*sd*o; const v=(P.hx*GT.hy-P.hy*GT.hx)*sd*P.speed; if(v>7) bump(-GT.hy*sd,GT.hx*sd,'CONTRO IL GUARDRAIL!'); else if(v>0){ P.speed*=0.985; const c=P.hx*GT.hx+P.hy*GT.hy; if(Math.abs(c)>0.5){ const t=Math.atan2(GT.hy*Math.sign(c),GT.hx*Math.sign(c)); let d=t-P.h; while(d>PI) d-=2*PI; while(d<-PI) d+=2*PI; P.h+=d*0.05; P.hx=Math.cos(P.h); P.hy=Math.sin(P.h); } } } } }
function collideWorld(){
  guardrail();
  // case
  let tx=0, ty=0, hb=false;
  for(const f of [CR_F,-CR_F]){ const o=pushOutB(P.x+P.hx*f,P.y+P.hy*f); if(o){ tx+=o[0]; ty+=o[1]; hb=true; } }
  if(hb){ P.x+=tx; P.y+=ty; const l=Math.hypot(tx,ty)||1; bump(tx/l,ty/l,'CONTRO UN EDIFICIO!'); }
  // altre ambulanze (avversari del computer e colleghi online)
  for(const id in NET.others){ const o=NET.others[id]; if(!o.g.visible||Math.abs(o.g.position.y-P.zs)>3) continue;   // uno sul ponte e uno sotto non si toccano
    const oh=o.bot?o.vh:o.h, ohx=Math.cos(oh), ohy=Math.sin(oh); let best=1e9, dx=0, dy=0;
    for(const f of [CR_F,-CR_F]) for(const g of [CR_F,-CR_F]){ const ax=P.x+P.hx*f, ay=P.y+P.hy*f, bx=o.x+ohx*g, by=o.y+ohy*g, d=Math.hypot(ax-bx,ay-by); if(d<best){ best=d; dx=ax-bx; dy=ay-by; } }
    const pen=2*CR_R-best; if(pen<=0) continue;
    const l=Math.hypot(dx,dy)||1e-6, nx=dx/l, ny=dy/l;
    if(o.bot){ P.x+=nx*pen*0.5; P.y+=ny*pen*0.5; o.x-=nx*pen*0.5; o.y-=ny*pen*0.5; o.v*=0.4; } else { P.x+=nx*pen; P.y+=ny*pen; }
    if(P.speed*(P.hx*nx+P.hy*ny)<-1) P.ambT=G.t;
    bump(nx,ny,'CONTRO UN\'AMBULANZA!'); }
}

// ── guida da simulatore: gas, freno/retromarcia, volante ──
// TUNE: livelli 0-3 del garage (motore, scarico, gomme, sospensioni)
const WB=3.66, STEER_MAX=0.62, V_REV=7;
const TUNE={mot:0,sca:0,gom:0,sos:0};
const vMax=()=>44+3*TUNE.mot+1.5*TUNE.sca;
const aLat=()=>(10.5+0.8*TUNE.gom+0.6*TUNE.sos)*(W.kind==='pioggia'?0.8:1);
function steerLimit(v){ v=Math.abs(v); if(v<2) return STEER_MAX; return Math.min(STEER_MAX,Math.atan(WB*aLat()/(v*v))*1.12); }
// quota e pendenza sotto l'ambulanza (Mat 27/12: salite e discese vere): sull'asfalto il profilo della via, fuori il prato
const TZ={};
function elevP(){
  let zr=null, gr=0; P.side=0;
  if(P.inLot){ P.zt=lotZ(P.x,P.y)+0.07; P.gz=(lotZ(P.x+P.hx*2.5,P.y+P.hy*2.5)-lotZ(P.x-P.hx*2.5,P.y-P.hy*2.5))/5; if(P.zs==null||Math.abs(P.zs-P.zt)>6) P.zs=P.zt; return; }
  if(P.de!=null&&P.de>=0&&(P.road||0)<40){ at(P.de,P.s,TZ); zr=TZ.z+0.06; gr=TZ.gz*((TZ.hx*P.hx+TZ.hy*P.hy)<0?-1:1); }
  if(P.zs==null||(zr!==null&&P.road<=0&&Math.abs(P.zs-zr)>6)) P.zs=zr!==null?zr:GH(P.x,P.y)+1;
  // appoggio sotto il centro, davanti, dietro e ai lati: il mezzo segue la superficie e non ci affonda mai
  const rf=P.zs, gz0=P.gz||0, F=(a,b)=>floorAt(P.x+P.hx*a+P.hy*b,P.y+P.hy*a-P.hx*b,rf+Math.max(0,gz0*a)).z, c=F(0,0), f=F(2.2,0), r=F(-2.2,0), dx=F(0,0.9), sx=F(0,-0.9);
  P.zt=Math.max(c,(f+r)/2,(dx+sx)/2)+0.01; P.gz=clamp((f-r)/4.4,-0.5,0.5); P.side=clamp((dx-sx)/1.8,-0.35,0.35);
  let up=0; for(const a of [2.5,-2.5]) for(const b of [0.95,-0.95]) up=Math.max(up,F(a,b)-(P.zt+P.gz*a+P.side*b)); P.zt+=Math.min(up,0.8);   // nessuno spigolo sotto l'asfalto
  if(P.zs==null||Math.abs(P.zs-P.zt)>6) P.zs=P.zt;
}
const TILT={m:0,on:false,a:0,g:0,z:0};   // m: 0 frecce, 1 inclina, 2 inclina veloce
function drive(dt){
  const v=P.speed, off=P.road>0.4;
  G.sirenT=G.sirenOn?1:0;   // sirena accesa: le auto davanti accostano
  // volante: tenendo premuto gira sempre di più, lasciando torna dritto da solo
  const want=(input.left?1:0)-(input.right?1:0);
  if(!want&&TILT.on){ P.wheel=approach(P.wheel,TILT.a,7*dt); }
  else if(want) P.wheel=clamp(P.wheel+want*(P.wheel*want<0?5.5:3.0)*dt,-1,1);
  else P.wheel=approach(P.wheel,0,(3.4+Math.abs(v)*0.05)*dt);
  const pw=1+0.1*TUNE.mot+0.05*TUNE.sca, VM=vMax();
  let a=0;
  if(input.brake){
    if(v>0.15) a=-(15+TUNE.gom)*(W.kind==='pioggia'?0.78:1);
    else { P.rev+=dt; a=P.rev>0.3?-4:-v/Math.max(dt,1e-3); }
  } else P.rev=0;
  if(input.gas){
    if(v<-0.15) a=15;
    else a=(v<8?7.4:v<16?6.2:v<26?4.6:v<36?3.0:1.8)*pw;
  }
  // attrito, aria, erba (le sospensioni aiutano sullo sterrato)
  a-=Math.sign(v)*(0.3+0.00045*v*v)*(input.gas||input.brake?0.5:1.2);
  if(off){ a-=Math.sign(v)*(1.8-0.35*TUNE.sos+Math.abs(v)*(0.2-0.03*TUNE.sos)); if(Math.abs(v)>4&&Math.random()<dt*8) G.shake=Math.max(G.shake,0.18);
    // Mat 27/12: sull'erba il mezzo rallenta davvero: oltre ~30 km/h (+5 per livello sospensioni) frena forte
    const om=8.5+1.4*TUNE.sos; if(Math.abs(v)>om) a-=Math.sign(v)*(Math.abs(v)-om)*2.2; }
  { const gm=off?0.18:0.35; a-=9.81*0.8*clamp(P.gz||0,-gm,gm); }   // in salita rallenta, in discesa prende velocità
  let nv=v+a*dt;
  if(!input.gas&&!input.brake&&v!==0&&Math.sign(nv)!==Math.sign(v)) nv=0;
  if(!input.gas&&!input.brake&&Math.abs(v)<0.05) nv=0;   // da fermo non scivola (freno a mano)
  if(input.brake&&v>0&&nv<0) nv=0;
  if(input.gas&&v<0&&nv>0) nv=0;
  P.speed=clamp(nv,-V_REV,VM); P.acc=a;
  if(off&&Math.abs(P.speed)>6&&G.t-(P.offT||-9)>3.5){ P.offT=G.t; toast('FUORI STRADA','red'); }
  if(P.contro&&Math.abs(P.speed)>3&&G.t-(P.wrongT2||-9)>5){ P.wrongT2=G.t; toast('CONTROMANO!','red'); }
}
// traffico che cambia con l'ora vera: di notte poche auto, nelle ore di punta tante
function trafficMax(){ const h=new Date().getHours()+(window.CR_ORA!=null?0:0); const H=window.CR_ORA!=null?window.CR_ORA:h;
  const n=H<6?5:H<7?10:H<9.5?26:H<12?18:H<14.5?22:H<17?18:H<19.5?26:H<22?14:8;
  return Math.min(31,Math.round(n*DIFF[LV].traf)); }
let wakeLock=null;
function startGame(again,rc){
  // regole del Derby: spento / in turno; RIPARTI costa un gettone come gli altri giochi
  try { if(!gateOk()) return; } catch(e) {}
  if(again){ try { if(CRED>0){ CRED--; credTxt(); } else { toast('INSERISCI UN GETTONE','red'); try{ insertCoinHint(); }catch(e){} return; } } catch(e) {} }
  audioInit(); if(!GAR) garLoad(); reset(); G.state='play'; netStart();
  const { me } = crew();
  const fs0=me?faceSrc(me.n):''; $('crDrvImg').src=fs0||''; $('crDrvImg').style.display=fs0?'':'none'; $('crDrvName').textContent=me?String(nickOf(me.n)).toUpperCase():'';
  ghostLabel(myTag,me?String(nickOf(me.n)).toUpperCase():'TU','#ffffff'); myTag.lab.visible=true;
  $('crMenu').hidden=true; $('crOver').hidden=true; $('crPause').hidden=true; $('crUi').hidden=false;
  if(document.activeElement) document.activeElement.blur();
  try { fsOn(); } catch(e) {}
  if(TILT.m){ if(TILT.on) tiltZero(); else tiltApri(); tiltOrizz(); }
  toast('CODICE ROSSO','red');
  { const r=Math.random(); setWeather(rc?'sereno':r<0.62?'sereno':r<0.82?'pioggia':'nebbia'); }
  newCall(rc);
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
    try { const ok=!isOver()&&(!window.DC||DC.counts(6)); saveGame(6, Math.min(sc, MAX_SCORE[6]||60000), ok); const me=crew().me; msg=ok&&me?'+'+sc.toLocaleString('it-IT')+' punti per '+(me.t==='A'?'gli AUTISTI':'gli INFERMIERI'):''; } catch(e) {}
  }
  $('crDerbyMsg').textContent=msg;
  $('crUi').hidden=true; $('crOver').hidden=false;
  $('crRadio').classList.remove('on');
  if(wakeLock){ wakeLock.release().catch(()=>{}); wakeLock=null; }
}
function pauseGame(){ if(G.state!=='play') return; G.state='paused'; $('crPause').hidden=false; for(const k in input) input[k]=false; document.querySelectorAll('#cr .cr-pad.on').forEach(b=>b.classList.remove('on')); if(AU.ctx) AU.ctx.suspend(); }
function resumeGame(){ if(G.state!=='paused') return; G.state='play'; $('crPause').hidden=true; if(TILT.on) tiltZero(); if(AU.ctx) AU.ctx.resume(); last=performance.now(); }
function toMenu(){ myTag.lab.visible=false; reset(); G.state='menu'; ['crOver','crPause','crUi','crErr'].forEach(id=>$(id).hidden=true); $('crMenu').hidden=false; updateBestMenu(); if(AU.ctx&&AU.ctx.state==='suspended') AU.ctx.resume(); }
function updateBestMenu(){ $('crBestMenu').innerHTML=best>0?'Il tuo record: <b>'+best.toLocaleString('it-IT')+'</b> punti':'Nessun record ancora. Fai il primo.'; }
function setSiren(on){
  G.sirenOn=on; const b=$('crSirBtn'); b.classList.toggle('on',on); b.setAttribute('aria-pressed',String(on));
  if(on){ cars.forEach(c=>{ c.yieldT=0; }); } blip(on?880:440,on?1320:300,.12,'square',.07);
}
function triggerSiren(){
  if(G.state!=='play'||G.sirenCD>0) return;
  G.sirenT=SIREN_DUR; G.sirenCD=SIREN_CD; cars.forEach(c=>c.yielded=false);
  toast('SIRENA','blue');
}

const camPos=new THREE.Vector3(), camLook=new THREE.Vector3(), tmpV=new THREE.Vector3(), tmpL=new THREE.Vector3();
let camInit=false;
function update(dtReal){
  if(TER) TER.passo(P.x,P.y);
  if(GENTE) GENTE.passo(dtReal);
  if(G.state==='over'){ G.overT+=dtReal; G.slow=approach(G.slow,0.22,dtReal*2.2); if(G.overT>1.5&&$('crOver').hidden) showOver(); }
  const dt=dtReal*G.slow; G.t+=dt;
  const playing=G.state==='play';
  if(playing){
    if(G.hold){ P.speed=0; P.wheel=0; } else drive(dt);
    if(RACE.local) botStep(dt);
    if(P.inv>0) P.inv-=dt;
    P.top=Math.max(P.top,P.speed);
    if(!G.hold) G.time-=dt; G.score+=Math.max(0,P.speed)*dt*0.3;
    if(G.time<10&&G.time>0){ const sec=Math.ceil(G.time); if(sec!==G.lastBeep){ G.lastBeep=sec; blip(990,990,.08,'square',.08); } }
    if(RACE.run) G.time=999; else if(G.time<=0){ G.time=0; endGame('time'); }
    if(G.comboT>0){ G.comboT-=dt; if(G.comboT<=0) G.combo=1; }
    if(G.sirenT>0) G.sirenT-=dt; if(G.sirenCD>0) G.sirenCD=Math.max(0,G.sirenCD-dt);
    if(P.damage>=2&&Math.random()<dt*4) emit(P.x+rand(-.6,.6),1.3,-P.y,2,0.4);
    G.towT-=dt; if(G.towT<=0){ G.towT=spawnTow()?rand(35,60):4; }
    G.polT-=dt; if(G.polT<=0){ G.polT=spawnPatrol()?rand(25,45):3; }
    G.spawnCD-=dt;
    const active=cars.reduce((n,c)=>n+(c.active?1:0),0);
    if(G.spawnCD<=0&&active<trafficMax()){ spawnCar(); G.spawnCD=rand(0.25,0.6); }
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
    if(playing) collideWorld();
    trackRoad();
  }
  if(playing&&G.tgt&&!G.hold){
    const T=G.tgt, dT=Math.hypot(T.x-P.x,T.y-P.y), R0=G.phase==='hosp'?(psNurse.nuovo?9:psNurse.inside?6:16):14;
    if(dT<R0){
      if(Math.abs(P.speed)<1.5){ if(G.phase==='pick') startLoad(); else arrive(); }
      else if(G.t-(G.slowT||-9)>4){ G.slowT=G.t; toast(G.phase==='hosp'?(psNurse.inside?'FERMATI DENTRO IL PRONTO SOCCORSO':'FERMATI DAVANTI AL PRONTO SOCCORSO'):'FERMATI ACCANTO AL PAZIENTE','small'); }
    } else if(dT<60&&G.t-(G.nearT||-9)>8){ G.nearT=G.t; toast(G.phase==='hosp'?(psNurse.inside?psNurse.nuovo?'PRONTO SOCCORSO: SEGUI LA STRADA FIN DENTRO':'PRONTO SOCCORSO: ENTRA NEL PASSAGGIO COPERTO':'PRONTO SOCCORSO: FERMATI SOTTO LA PENSILINA'):'IL PAZIENTE È LÌ: ACCOSTA E FERMATI','small'); }
  }
  if(G.hold==='load') stepLoad(dt);
  stepPieces(dt); netStep(dtReal); raceTick(dtReal); vieSigns(dtReal);
  // statistiche della missione per la pagella
  if(playing&&G.ms&&!G.hold){ if(P.road>0.4) G.ms.off+=dt; if(P.contro&&Math.abs(P.speed)>3) G.ms.contro+=dt; }
  // il parente saluta, il paziente si lamenta
  if(SC.by){ SC.by.aR.rotation.z=-2.4+Math.sin(G.t*9)*0.5; } if(psNurse){ psNurse.p.aR.rotation.z=G.phase==='hosp'?-2.4+Math.sin(G.t*7)*0.4:0; }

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
      if(G.sirenT>0&&dp<110&&c.yieldT<=0&&!c.patrol){ const ahead=(c.x-P.x)*P.hx+(c.y-P.y)*P.hy; if(ahead>-6){ c.yieldT=4.5; c.blinkT=1.6; } }
      const ccl=ECLS[c.de>>1];
      let toff=baseOff(c);
      if(c.yieldT>0){ c.yieldT-=dt; toff=EW(c.de>>1)/2-1.0; lim=Math.min(lim,c.cruise*0.45); }
      c.speed=approach(c.speed,lim,7*dt); c.off+=(toff-c.off)*Math.min(1,2*dt);
      c.s+=c.speed*dt;
      let gd=0; while(c.s>deLen(c.de)&&gd++<3){ c.s-=deLen(c.de);
        let o=OUT[deTo(c.de)].filter(x=>x!==(c.de^1)&&ECLS[x>>1]<=4); if(!o.length) o=OUT[deTo(c.de)].filter(x=>x!==(c.de^1)); if(!o.length){ if(OUT[deTo(c.de)].includes(c.de^1)) o=[c.de^1]; else { retire(c); break; } }
        let tot=0; const w=o.map(x=>{ const v=1/(1+ECLS[x>>1]*1.5); tot+=v; return v; }); let r=Math.random()*tot, i=0; while(i<o.length-1&&(r-=w[i])>0) i++;
        c.de=o[i]; }
      if(!c.active) continue;
      carPose(c);
      const yaw=Math.atan2(-c.hx,c.hy); c.yaw+=angWrap(yaw-c.yaw)*Math.min(1,6*dt);
      c.g.position.set(c.x,c.z,-c.y); c.g.rotation.set(Math.atan(c.gz),c.yaw,0,'YXZ');
      if(c.type==='tractor'){ const on=Math.floor(G.t*3)%2===0; c.blink[0].material=on?BLINK_ON:BLINK_OFF; }
      else if(c.blinkT>0){ c.blinkT-=dt; const on=Math.floor(c.blinkT*5)%2===0; c.blink[1].material=on?BLINK_ON:BLINK_OFF; if(c.blinkT<=0) c.blink.forEach(b=>b.material=BLINK_OFF); }
      if(dp>480){ retire(c); continue; }
      // urti e sfiorate (nel verso di marcia dell'ambulanza)
      if(playing){
        const rx=c.x-P.x, ry=c.y-P.y, lon=rx*P.hx+ry*P.hy, lat=rx*P.hy-ry*P.hx;
        const cr=Math.abs(c.hx*P.hx+c.hy*P.hy), sr=Math.sqrt(Math.max(0,1-cr*cr));
        const eLat=cr*c.hw+sr*c.hl, eLon=cr*c.hl+sr*c.hw;
        if(Math.abs((c.z||0)-P.zs)>3){ c.lonPrev=null; continue; }   // uno sul ponte e uno sotto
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
      c.g.position.set(c.wx,c.wy0+c.wy,c.wz); c.g.rotation.y+=c.spin*dt; c.g.rotation.z+=c.spinX*dt*0.6;
      if(Math.hypot(c.wx-P.x,-c.wz-P.y)>300||G.t-c.crT>8) retire(c);
    }
  }

  for(const s of sparks){
    if(s.life<=0) continue;
    s.life-=dtReal; if(s.life<=0){ s.m.visible=false; continue; }
    s.vy-=18*dtReal; s.m.position.x+=s.vx*dtReal; s.m.position.y=Math.max((s.fl||0)+0.05,s.m.position.y+s.vy*dtReal); s.m.position.z+=s.vz*dtReal;
    s.m.scale.setScalar(s.life/s.max);
  }
  if(gantry.g.visible&&(!G.jn||!G.jn.prompted)) gantry.g.visible=false;
  if(beacon.g.visible){ const pu=0.26+0.1*Math.sin(G.t*4); beacon.mat.opacity=pu; }

  // ambulanza
  const yaw=Math.atan2(-P.hx,P.hy);
  elevP(); { const e=P.zt-P.zs; P.zs+=e>0?(e<0.6?e:Math.max(0.6,e*Math.min(1,14*dtReal))):e*Math.min(1,25*dtReal); }   // in salita subito, mai sotto l'asfalto
  amb.g.position.set(P.x,P.zs+((P.damage>0&&playing)?Math.abs(Math.sin(G.t*30))*0.02*P.damage:0)-(amb.g.userData.low||0),-P.y);
  // fiammata quando molli il gas ad alta velocità (scarico al livello 3)
  if(amb.g.userData.fire){ if(playing&&!input.gas&&P.wasGas&&P.speed>14) P.fireT=0.35; P.wasGas=input.gas; P.fireT=(P.fireT||0)-dtReal; amb.fire.visible=P.fireT>0&&Math.random()<0.8; if(amb.fire.visible&&Math.random()<0.3) noiseHit(.08,500,.18); } else amb.fire.visible=false;
  P.roll=approach(P.roll||0,playing?-clamp(P.alat*0.007,-0.07,0.07):0,0.25*dtReal);
  P.pitch=approach(P.pitch||0,playing?clamp(P.acc*0.0045,-0.05,0.03):0,0.2*dtReal);
  amb.g.rotation.set(P.pitch+Math.atan(P.gz||0),yaw,P.roll+Math.atan(P.side||0),'YXZ');
  amb.fw.forEach(w=>w.rotation.y=P.steer||0);
  amb.revL.opacity=playing&&P.speed<-0.1?0.9:0;
  amb.g.visible=P.inv>0&&playing?Math.floor(G.t*16)%2===0:true;
  const lit=G.sirenOn||G.state==='menu'; const ph=Math.floor(G.t*9)%2===0;
  amb.mL.color.setHex(lit&&ph?0x2f7dff:0x05102a); amb.mR.color.setHex(lit&&!ph?0x2f7dff:0x05102a); amb.gL.opacity=amb.mL.color.b>0.5?0.95:0; amb.gR.opacity=amb.mR.color.b>0.5?0.95:0;
  amb.siren.intensity=lit?3.2*14:0;
  amb.tail.opacity=input.brake&&playing&&P.speed>0.1?0.95:0;

  // telecamera dietro e sopra, gira con la strada
  const asp=camera.aspect; const kk=clamp((1-asp)/0.55,0,1);
  let fov=60+20*kk+clamp((P.speed-20)*0.3,0,10)+(P.turboOn?6:0);
  G.camYaw+=angWrap(yaw-G.camYaw)*Math.min(1,3.2*dtReal);
  // visuale col dito (Mat 28/12): trascinando si guarda intorno, lasciando torna dietro il mezzo
  if(!LOOK.on&&(LOOK.hold-=dtReal)<=0){ const q=Math.min(1,(Math.abs(P.speed)>2?3.2:1.2)*dtReal); LOOK.yaw-=LOOK.yaw*q; LOOK.up-=LOOK.up*q; }
  const cy=G.camYaw+(G.state==='menu'?0:LOOK.yaw), fx=-Math.sin(cy), fz=-Math.cos(cy);   // avanti nel mondo
  if(G.state==='menu'){
    const a=G.t*0.18; if(PSL&&PSL.nuovo){   // davanti al muso, verso l'uscita del PS, con le ambulanze schierate dietro
      const b=P.h+0.12+Math.sin(G.t*0.22)*0.3, r=(G.gar?8.6:8.2)+kk*1.2, l=!G.gar&&camera.aspect>1?2.6:0; tmpV.set(P.x+Math.cos(b)*r,P.zs+2.2,-(P.y+Math.sin(b)*r)); tmpL.set(P.x+Math.sin(b)*l,P.zs+(l?1.25:G.gar?.6:-.2),-(P.y-Math.cos(b)*l)); fov=(l?48:58)+8*kk; }
    else if(G.gar){   // garage: dal lato opposto alla pensilina del PS, oscillando
      const b=Math.atan2(P.y-PS_POS.cy,P.x-PS_POS.cx)+Math.sin(G.t*0.45)*0.95, r=13;
      tmpV.set(P.x+Math.cos(b)*r,P.zs+3.6+kk*1.2,-(P.y+Math.sin(b)*r)); tmpL.set(P.x,P.zs-0.5-kk*1.0,-P.y); fov=50+16*kk; }
    else if(PS3&&PS3.on){   // menu PS3: dal lato aperto del piazzale, con l'ambulanza a destra delle scritte se lo schermo è largo
      const b=Math.atan2(P.y-PS_POS.cy,P.x-PS_POS.cx)+Math.sin(G.t*0.22)*0.9, r=9.5, l=camera.aspect>1?2.9:0; tmpV.set(P.x+Math.cos(b)*r,P.zs+2.1,-(P.y+Math.sin(b)*r)); tmpL.set(P.x+Math.sin(b)*l,P.zs+(l?1.2:-.4),-(P.y-Math.cos(b)*l)); fov=l?46:62; }
    else { tmpV.set(P.x+Math.sin(a)*11,P.zs+4.2+kk*1.5,-P.y+Math.cos(a)*11); tmpL.set(P.x,P.zs+1.4,-P.y); fov=55+20*kk; }
  } else {
    const back=9.5+2.5*kk, up=4.3+1.6*kk+LOOK.up, gz=clamp(P.gz||0,-0.3,0.3)*Math.cos(LOOK.yaw);
    tmpV.set(P.x-fx*back,P.zs+up-gz*back*0.8,-P.y-fz*back); tmpL.set(P.x+fx*14,P.zs+1.3+gz*14,-P.y+fz*14);
  }
  { const gc=GH(tmpV.x,-tmpV.z)+1.6; if(tmpV.y<gc) tmpV.y=gc; }
  // mai dentro o dietro un terrapieno: la telecamera si alza finché l'ambulanza si vede
  if(G.state!=='menu'){ const az=P.zs+1.6; let y=tmpV.y; for(const t of [1,0.75,0.5,0.3]){ const z=floorAt(P.x+(tmpV.x-P.x)*t,P.y+(-tmpV.z-P.y)*t,P.zs+4).max+(t===1?1.3:0.4); y=Math.max(y,az+(z-az)/t); } tmpV.y=Math.min(y,Math.max(tmpV.y,P.zs+13)); }
  // dietro c'è un muro (PS, case): la telecamera si avvicina e sale un po' invece di finirci dentro
  if(G.state!=='menu'){ const ax=P.x, ay=P.y, bx=tmpV.x, by=-tmpV.z; let f=1; for(let q=1;q<=6;q++){ const t=q/6; if(inBuild(ax+(bx-ax)*t,ay+(by-ay)*t)){ f=Math.max(0.25,(q-1)/6); break; } }
    if(f<1){ tmpV.x=ax+(bx-ax)*f; tmpV.z=-(ay+(by-ay)*f); tmpV.y+=1.5*(1-f); } }   // la telecamera non entra mai nella collina
  if(G.state!=='menu'){ const dk=Math.min(deckOver(tmpV.x,-tmpV.z,P.zs),deckOver(P.x,P.y,P.zs)); if(tmpV.y>dk-0.5) tmpV.y=dk-0.5; }   // sotto un ponte la telecamera si abbassa
  // dentro il Pronto Soccorso: sotto il soffitto e mai oltre i muri
  if(PSL&&PSL.nuovo&&Math.abs(P.x+327)<45&&Math.abs(P.y-1173)<45){ const f=OSP.vista(P.x,P.y,tmpV.x,-tmpV.z); if(f<1){ const q=Math.max(0.15,f-0.07); tmpV.x=P.x+(tmpV.x-P.x)*q; tmpV.z=-(P.y+(-tmpV.z-P.y)*q); }
    if(OSP.coperto(tmpV.x,-tmpV.z)||(OSP.coperto(P.x,P.y)&&Math.hypot(tmpV.x-P.x,tmpV.z+P.y)<14)) tmpV.y=Math.min(tmpV.y,OSP.soffitto(P.x)-0.55); }
  if(!camInit){ camPos.copy(tmpV); camLook.copy(tmpL); camInit=true; }
  const lr=Math.min(1,(G.state==='menu'?2:LOOK.on?16:7)*dtReal);
  camPos.lerp(tmpV,lr); camLook.lerp(tmpL,Math.min(1,lr*1.4));
  G.fov+=(fov-G.fov)*Math.min(1,3*dtReal);
  if(Math.abs(camera.fov-G.fov)>0.01){ camera.fov=G.fov; camera.updateProjectionMatrix(); }
  G.shake=Math.max(0,G.shake-2.4*dtReal);
  camera.position.set(camPos.x+(Math.random()-.5)*G.shake*0.6,camPos.y+(Math.random()-.5)*G.shake*0.4,camPos.z);
  camera.lookAt(camLook);
  sky.position.copy(camera.position); rain.step(dtReal,camera.position.x,camera.position.z);

  if((G.dnT=(G.dnT||0)-dtReal)<=0){ G.dnT=20; applyDayNight(); }
  if(G.state==='play') updateHud();
  audioUpdate();
}

let last=performance.now(), running=false;
function frame(now){
  if(!running) return;
  rafId=requestAnimationFrame(frame);
  let dt=(now-last)/1000; last=now; const vero=dt; if(dt>0.05) dt=0.05; if(dt<0) dt=0;
  if(G.state!=='paused') update(dt);
  if(PS3&&PS3.on){ PS3.passo(G.state==='paused'?0:dt); PS3.scatta(); PS3.fluido(vero); return; }
  if(PSX) PSX.frame(dt);
  renderer.render(scene,camera);
}
function resize(){ const w=innerWidth, h=innerHeight; renderer.setSize(w,h,false); camera.aspect=w/h; camera.updateProjectionMatrix(); if(PS3&&PS3.on) PS3.misura(); else if(PSX) PSX.resize(); }
const PSX=PS1M&&PS1M.ps1Install?PS1M.ps1Install(THREE,{renderer,scene,camera,canvas:$('crC')}):null;
if(BORM_&&GENM&&GENM.monta) try{ GENTE=GENM.monta(THREE,{viali:BORM_.viali,bordo:BORM_.bordo,floorAt,P,G,W,ora:()=>window.CR_ORA!=null?+window.CR_ORA:new Date().getHours()}); scene.add(GENTE.g); }catch(e){ console.warn('gente',e); }
// monta la grafica PS3 (una volta sola)
function ps3Monta(){ if(PS3||!PS3M) return !!PS3;
  try{ PS3=PS3M.ps3Install(THREE,PS3TX,{renderer,scene,camera,canvas:$('crC'),cars,amb,P,G,W,DN,hemi,sun:moonLight,sky,rain,GH,roadClear,surfZ,floorAt,inLot,NET,LOOK,input,aLat,at,EN,ELEN,PS_POS,TER,ZB,addTiles,BLINK_ON,
    inBuild:(x,y,m)=>inBuild(x,y)||(m?inBuild(x+m,y)||inBuild(x-m,y)||inBuild(x,y+m)||inBuild(x,y-m):false), QUOTE:QZ, bordi:BORDI, bordiM:BORM_?BORM_.fogli:[], viali:(BORM_?BORM_.alberi:[]).concat(OSP&&OSP.VERDI?OSP.VERDI.map((q,i)=>({x:q[0],y:q[1],z:lotZ(q[0],q[1])+0.3,t:[1,7,2][i%3],k:.68})):[]), vecchi:OSPG?VERDE.concat(OSPG.semplici):VERDE, soste:OSPG?OSPG.soste:[], ...ARREDO, parcheggiate:FERME, inCab:()=>VISTA===1, nav:navText, mappa:$('crMap')}); BORDI=null; }
  catch(e){ console.warn('ps3',e); PS3M=null; PS3=null; }
  return !!PS3; }
// schermo del navigatore nell'abitacolo: dove devi andare e quanto manca (la strada la sai tu)
function navText(){ if(!G.tgt) return ['IN ATTESA','']; const n=G.phase==='hosp'?'Ospedale di Stato':G.phase==='pick'&&G.addr?G.addr.v:'Insegui'; return [n, AID.km()?(remToTarget()/1000).toFixed(1).replace('.',',')+' km':'']; }
let VISTA=0;
function setVista(v){ VISTA=v?1:0; try{ localStorage.setItem('derby118_cr_vista',String(VISTA)); }catch(e){} $('cr').classList.toggle('dentro',VISTA===1&&GFX==='ps3'); $('crVista').setAttribute('aria-pressed',String(!!VISTA)); camInit=false; }
$('crVista').addEventListener('click',()=>setVista(!VISTA));
const GFXN={ps3:'GRAFICA PS3',ps1:'GRAFICA PS1',moderna:'GRAFICA LEGGERA'};
async function cambiaGfx(){ const g=GFX==='ps3'?'ps1':GFX==='ps1'?'moderna':'ps3';
  if(g==='ps3'&&!PS3){ const bs=['crGfx1','crGfx2'].map($); bs.forEach(b=>{ b.disabled=true; b.textContent='CARICO…'; }); await ps3Load(); bs.forEach(b=>b.disabled=false); }
  setGfx(g); if(g==='ps3'&&PS3) PS3.alta(); }   // scelta a mano: si riparte dalla qualità piena
function setGfx(g){ if(g==='ps3'&&!ps3Monta()) g='moderna'; else if(g==='ps1'&&!PSX) g='moderna';
  GFX=g; try{ localStorage.setItem('derby118_cr_gfx3',g); }catch(e){}
  if(PS3&&PS3.on&&g!=='ps3') PS3.set(false);
  if(PSX) PSX.set(g==='ps1');
  if(g==='ps3') PS3.set(true); else if(PSX) PSX.resize();
  DN.d=undefined; applyDayNight(); $('cr').classList.toggle('ps3',g==='ps3'); setVista(g==='ps3'?VISTA:0);
  // scritte a pixel come nei giochi PS1 (font VT323 del Derby)
  if(!document.getElementById('crPs1Css')){ const st=document.createElement('style'); st.id='crPs1Css';
    st.textContent='#cr.ps1 .cr-ui, #cr.ps1 .cr-ui *, #cr.ps1 .cr-ov, #cr.ps1 .cr-ov *{font-family:"VT323",monospace!important;letter-spacing:.02em} #cr.ps1 .cr-ui b, #cr.ps1 .cr-ov h2, #cr.ps1 .cr-big{font-weight:400!important}';
    document.head.appendChild(st); }
  $('cr').classList.toggle('ps1',g==='ps1'&&!!PSX);
  ['crGfx1','crGfx2'].forEach(id=>{ const b=$(id); if(b){ b.textContent=GFXN[g]; b.removeAttribute('aria-pressed'); } }); }
['crGfx1','crGfx2'].forEach(id=>{ const b=$(id); if(b) b.addEventListener('click',cambiaGfx); });
addEventListener('resize',()=>{ if(running) resize(); });
document.addEventListener('visibilitychange',()=>{ if(document.hidden&&running) pauseGame(); });

// ══ STERZO INCLINANDO IL TELEFONO, come in PSRally (a scelta: di base restano le frecce) ══
// conta la pendenza del lato lungo; lo zero è come tieni il telefono alla partenza
function tiltEv(e){ if(e.beta==null||e.gamma==null) return; const R=PI/180, b=e.beta*R, c=e.gamma*R, k=((screen.orientation&&screen.orientation.angle!=null?screen.orientation.angle:window.orientation)||0)*R;
  const r=Math.asin(clamp(-Math.cos(b)*Math.sin(c)*Math.cos(k)-Math.sin(b)*Math.sin(k),-1,1)); TILT.g+=(r-TILT.g)*.5;
  if(!TILT.on){ TILT.on=true; TILT.g=r; tiltZero(); $('cr').classList.add('inclina'); }
  const x=TILT.g-TILT.z, a=Math.max(0,Math.abs(x)-.026)/((TILT.m===2?22:34)*R); TILT.a=Math.sign(x)*Math.min(1,Math.pow(a,1.2)); }
function tiltZero(){ TILT.z=clamp(TILT.g,-.22,.22); }
function tiltVia(){ removeEventListener('deviceorientation',tiltEv); TILT.on=false; TILT.a=0; $('cr').classList.remove('inclina'); try{ screen.orientation.unlock(); }catch(e){} }
async function tiltApri(){ if(!TILT.m) return; const D_=window.DeviceOrientationEvent; 
  try{ if(D_&&D_.requestPermission) await D_.requestPermission(); }catch(e){} if(!TILT.m||!running) return;
  removeEventListener('deviceorientation',tiltEv); addEventListener('deviceorientation',tiltEv);
  // senza sensore (o permesso negato) le frecce restano sullo schermo
  clearTimeout(TILT.t); TILT.t=setTimeout(()=>{ if(TILT.m&&!TILT.on&&running) toast('INCLINAZIONE NON DISPONIBILE: USA LE FRECCE','amber'); },2500); }
// il telefono resta in orizzontale, altrimenti lo schermo girerebbe insieme allo sterzo (vale solo a schermo intero)
async function tiltOrizz(){ if(!TILT.m) return; try{ const el=document.documentElement; if(!document.fullscreenElement&&el.requestFullscreen) await el.requestFullscreen({navigationUI:'hide'}); }catch(e){} try{ await screen.orientation.lock('landscape'); }catch(e){} }
function tiltSet(m){ TILT.m=m; try{ localStorage.setItem('derby118_cr_tilt',String(m)); }catch(e){} ['crTilt1','crTilt2'].forEach(id=>{ $(id).textContent=['STERZO: FRECCE','STERZO: INCLINA','STERZO: INCLINA VELOCE'][m]; }); if(!m) tiltVia(); }
['crTilt1','crTilt2'].forEach(id=>$(id).addEventListener('click',()=>{ tiltSet((TILT.m+1)%3); if(TILT.m){ tiltApri(); tiltOrizz(); } }));

const KEYS={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowDown:'brake',KeyS:'brake',ArrowUp:'gas',KeyW:'gas',Space:'gas'};
addEventListener('keydown',e=>{
  if(!running) return;
  if(G.state==='menu'&&!$('crMenu').hidden&&(e.code==='Enter'||e.code==='Space')){ e.preventDefault(); soloOpen(); return; }
  if(G.state==='over'&&!$('crOver').hidden&&e.code==='Enter'){ e.preventDefault(); startGame(true); return; }
  if((e.code==='KeyE'||e.code==='KeyH')&&G.state==='play'){ e.preventDefault(); setSiren(!G.sirenOn); return; }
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
$('crStartBtn').addEventListener('click',soloOpen);
$('crAgainBtn').addEventListener('click',()=>startGame(true));
$('crPauseBtn').addEventListener('click',pauseGame);
$('crSirBtn').addEventListener('pointerdown',e=>{ e.preventDefault(); if(G.state==='play') setSiren(!G.sirenOn); });
$('crResumeBtn').addEventListener('click',resumeGame);
$('crQuitBtn').addEventListener('click',()=>{ if(RACE.run){ const loc=RACE.local; raceLeave(); if(!loc) raceStopListen(); RACE.local=false; } G.state='menu'; toMenu(); });
$('crMute1').addEventListener('click',()=>setMuted(!AU.muted));
$('crMute2').addEventListener('click',()=>setMuted(!AU.muted));
reset(); try{ VISTA=+localStorage.getItem('derby118_cr_vista')||0; }catch(e){} setGfx(GFX); try{ tiltSet(clamp(+localStorage.getItem('derby118_cr_tilt')||0,0,2)); }catch(e){ tiltSet(0); }

return {
  enter(){ running=true; garLoad(); resize(); toMenu(); last=performance.now(); cancelAnimationFrame(rafId); rafId=requestAnimationFrame(frame); },
  leave(){ tiltVia(); raceLeave(); raceStopListen(); netStop(); running=false; cancelAnimationFrame(rafId); G.state='menu'; reset(); try{ if(AU.ctx) AU.ctx.suspend(); }catch(e){} if(wakeLock){ wakeLock.release().catch(()=>{}); wakeLock=null; } $('crRadio').classList.remove('on'); },
  // solo per le prove
  _t:{trackRoad,floorAt,roadClear,GQ,TER,GENTE:()=>GENTE,BOR:()=>BORM_,LOOK,DECK,at2:at,PSX,setGfx,PS_POS,HOSP,ENM,names:R.names,EPT,BPOLY2:()=>BPOLY,GH,HT,surfZ,elevP,EZ,NZ,EA,EB,OUT,INC,VIE,BPOLY,collideWorld,get LV(){ return LV; },beaconVis:()=>beacon.g.visible,psNurse,RACE,raceGo,raceOpen,GAR:()=>GAR,addPiece,pieces,SPOTS,NET,garOpen,openPag,closePag,SC,psNurse,startLoad,setWeather,W,trafficMax,applyDayNight,DN,landmarks,nearestEdge,hit,crashVoice,trackRoad,junction,optCost,WB,steerLimit,EW,at,update,cars,G,P,input,startGame,newCall,STREETS,HOSP,deLen,deTo,ECLS,EFL,camera,renderer,scene,step:(ms)=>update(ms/1000),frame:(ms)=>{ update(ms/1000); if(PS3&&PS3.on){ PS3.passo(ms/1000); PS3.scatta(); } else renderer.render(scene,camera); }, get PS3(){ return PS3; }, setVista, cambiaGfx, TILT, tiltSet, tiltApri,
      bestSel(){ const J=G.jn; if(!J||!G.tgt) return -1; let bi=0; J.opts.forEach((p,i)=>{ if(optCost(G.tgt,p)<optCost(G.tgt,J.opts[bi])) bi=i; }); return bi; }}
};
}


window.CR = { open, close, on: false, get _t(){ return api && api._t; } };
})();
