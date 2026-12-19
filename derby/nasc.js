// ═══════════════════════════════════════════════════════════════════════════
// NASCONDINO IN CENTRALE (scelta di Mat, 19/12/2026): nascondino in 3D sul piano del pronto soccorso
// (la planimetria di emergenza che ha mandato Mat). Da 1 a quanti giocatori si vuole.
// - Da soli: ALLENAMENTO, cerchi 6 colleghi nascosti (computer) in 2 minuti.
// - In compagnia: chi apre la partita è l'host; 30 s per nascondersi, poi chi cerca ha 3 minuti.
//   Chi viene trovato passa a cercare con lui. Chi resta nascosto fino alla fine vince.
// La mappa (muri e pavimento) NON è nel repository: sta su Firebase, derby118/nasc_mappa.
// Posizioni: derby118/nasc/p/<giocatore> (ognuno scrive la sua, ~4 volte al secondo solo quando si muove),
// stato della partita: derby118/nasc (con ?doc=xxx → zz_xxx_nasc).
// ═══════════════════════════════════════════════════════════════════════════
(function () {
const RID = DOC_ID === 'sfida' ? 'nasc' : DOC_ID + '_nasc';
const HIDE_S = 30, SEEK_S = 180, SOLO_S = 120, SOLO_BOTS = 6, CATCH = 1.35, SEE = 16, PR = .24, WALL_H = 2.5;
const PTS_HIDE = 300, PTS_CATCH = 60, PTS_BOT = 100;
let THREE = null, M = null, G = null;   // M = mappa, G = partita in corso (3D)
let REFS = null, L = null, unsubL = null, unsubP = null, PL = {}, busy = false, hbAt = 0;
const now = () => Date.now();
const myKey = () => ME ? pKey(ME.t, ME.n) : '';
const nickOf = n => { const fk = faceKeyOf(String(n).toUpperCase()); return (fk && FACES.f[fk] && FACES.f[fk].k) || nice(String(n).split(' ')[0]); };

// ── interfaccia ──
const CSS = `
#nasc{position:fixed;inset:0;z-index:700;background:#0b0f0b;color:#e3eac4;font-family:var(--px);overflow:hidden;touch-action:none}
#nasc.hide{display:none}
#nasc canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#nasc .ns-top{position:absolute;left:0;right:0;top:0;display:flex;align-items:center;gap:8px;padding:calc(8px + var(--safe-top,0px)) 10px 8px;background:linear-gradient(rgba(0,0,0,.7),transparent);z-index:3;pointer-events:none}
#nasc .ns-top>*{pointer-events:auto}
#nasc .ns-x{background:rgba(20,34,15,.85);color:#e3eac4;width:34px;height:34px;font:10px var(--px);border-radius:3px;flex-shrink:0}
#nasc .ns-t{flex:1;font-size:9px;line-height:1.5;text-shadow:0 1px 2px #000}
#nasc .ns-t small{display:block;font-size:7px;color:#b7c48a}
#nasc .ns-tm{font-size:16px;text-shadow:0 2px 3px #000;min-width:58px;text-align:right}
#nasc .ns-role{position:absolute;left:50%;top:calc(58px + var(--safe-top,0px));transform:translateX(-50%);z-index:3;padding:7px 12px;border-radius:99px;font-size:8px;white-space:nowrap;pointer-events:none}
#nasc .ns-role.S{background:#8e1d31;color:#fff}#nasc .ns-role.H{background:#23307a;color:#fff}
#nasc .ns-joy{position:absolute;left:18px;bottom:calc(26px + var(--safe-bot,0px));width:132px;height:132px;border-radius:50%;background:rgba(227,234,196,.1);border:2px solid rgba(227,234,196,.35);z-index:3;touch-action:none}
#nasc .ns-joy i{position:absolute;left:50%;top:50%;width:54px;height:54px;margin:-27px 0 0 -27px;border-radius:50%;background:rgba(227,234,196,.5);box-shadow:0 2px 6px rgba(0,0,0,.4)}
#nasc .ns-hint{position:absolute;right:14px;bottom:calc(30px + var(--safe-bot,0px));z-index:3;font-size:7px;line-height:1.6;color:rgba(227,234,196,.7);text-align:right;pointer-events:none}
#nasc .ns-msg{position:absolute;left:50%;top:38%;transform:translate(-50%,-50%);z-index:4;text-align:center;font-size:18px;line-height:1.5;text-shadow:0 3px 0 #000;pointer-events:none;white-space:nowrap}
#nasc .ns-msg small{display:block;font-size:9px;margin-top:8px}
#nasc .ns-blind{position:absolute;inset:0;background:#000;z-index:2;display:flex;align-items:center;justify-content:center;text-align:center;font-size:14px;line-height:1.8}
#nasc .ns-blind.hide,#nasc .ns-msg.hide{display:none}
#nasc .ns-panel{position:absolute;inset:0;z-index:5;overflow:auto;background:#e3eac4;color:#14220f;padding:calc(54px + var(--safe-top,0px)) 12px 20px}
#nasc .ns-panel.hide{display:none}
#nasc .ns-panel h3{font-size:9px;margin:14px 0 8px;color:#2c4226}
#nasc .ns-panel p,#nasc .ns-panel li{font-family:"Plus Jakarta Sans",system-ui,sans-serif;font-size:13px;line-height:1.45}
#nasc .ns-panel li{margin:0 0 6px 16px}
#nasc .ns-btn{display:block;width:100%;padding:13px 8px;margin-top:10px;border-radius:4px;background:#14220f;color:#e3eac4;font:9px/1.4 var(--px)}
#nasc .ns-btn.sec{background:#6f8a4a}
#nasc .ns-btn:disabled{opacity:.4}
#nasc .ns-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(72px,1fr));gap:8px}
#nasc .ns-p{background:#b7c48a;border-radius:4px;padding:7px 3px 5px;text-align:center;font-size:7px;line-height:1.5}
#nasc .ns-p img{width:44px;height:44px;border-radius:50%;object-fit:cover;display:block;margin:0 auto 4px;background:#6f8a4a}
#nasc .ns-p.S{background:#e9b8c0}
#nasc .ns-p small{display:block;font-size:6px;color:#2c4226}
#nasc .ns-ptop{position:absolute;left:0;right:0;top:0;display:flex;align-items:center;gap:8px;padding:calc(8px + var(--safe-top,0px)) 10px 8px;background:#14220f;color:#e3eac4}
#nasc .ns-ptop b{flex:1;font-size:10px}
`;
function build() {
    if($('nasc')) return;
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    const d = document.createElement('div'); d.id = 'nasc'; d.className = 'hide';
    d.innerHTML = `<canvas id="nsCv"></canvas>
        <div class="ns-top"><button class="ns-x" id="nsX">✕</button><div class="ns-t" id="nsT">NASCONDINO<small id="nsSub"></small></div><span class="ns-tm" id="nsTm"></span></div>
        <div class="ns-role hide" id="nsRole"></div>
        <div class="ns-blind hide" id="nsBlind"></div>
        <div class="ns-msg hide" id="nsMsg"></div>
        <div class="ns-joy" id="nsJoy"><i id="nsKnob"></i></div>
        <div class="ns-hint">TRASCINA A DESTRA<br>PER GIRARTI</div>
        <div class="ns-panel" id="nsPanel"><div class="ns-ptop"><button class="ns-x" id="nsX2">✕</button><b>NASCONDINO IN CENTRALE</b></div><div id="nsPBody"></div></div>`;
    document.body.appendChild(d);
    $('nsX').onclick = () => { if(G && !G.over && !confirmQuit()) return; close(); };
    $('nsX2').onclick = close;
    $('nsPBody').addEventListener('click', onPanelClick);
    controls();
}
let quitAt = 0;
function confirmQuit() { if(now() - quitAt < 3500) return true; quitAt = now(); toast('Tocca di nuovo ✕ per uscire'); return false; }

async function open() {
    build();
    if(!ME) { openWho(() => open()); return; }
    $('home').classList.add('hide'); $('nasc').classList.remove('hide');
    try { fsOn(); } catch(e) {}
    try { musicStop(); } catch(e) {}
    panel('<p>Carico la mappa del pronto soccorso…</p>');
    try {
        if(!THREE) THREE = await import('./lib/three.module.min.js');
        await loadMap();
        const app = await fb(), db = app.firestore();
        REFS = { st: db.collection('derby118').doc(RID), p: db.collection('derby118').doc(RID).collection('p') };
        if(unsubL) unsubL(); unsubL = REFS.st.onSnapshot(s => { L = s.exists ? s.data() : null; onState(); }, () => {});
        if(unsubP) unsubP(); unsubP = REFS.p.onSnapshot(s => { s.docChanges().forEach(c => { if(c.type === 'removed') delete PL[c.doc.id]; else PL[c.doc.id] = c.doc.data(); }); onState(); }, () => {});
    } catch(e) { console.warn('Nascondino', e); panel('<p>Non riesco a caricare il gioco: controlla la rete e riprova.</p>'); }
}
function close() {
    if(unsubL) { unsubL(); unsubL = null; } if(unsubP) { unsubP(); unsubP = null; }
    stop3d();
    if(L && REFS && PL[myKey()] && L.st === 'lobby') REFS.p.doc(myKey()).delete().catch(() => {});
    $('nasc').classList.add('hide'); $('home').classList.remove('hide');
    try { renderAll(); conShow('menu'); } catch(e) {}
}

// ── mappa: muri dalla planimetria (Firebase, copia in memoria del telefono) ──
async function loadMap() {
    if(M) return;
    const app = await fb(), ref = app.firestore().collection('derby118').doc('nasc_mappa');
    let c = LS.get('derby118_nasc_mappa', null);
    try { const s = await ref.get(); const d = s.data(); if(d && (!c || c.v !== d.v)) { c = { v: d.v, rows: JSON.parse(d.rows), tex: d.tex, cell: d.cell }; LS.set('derby118_nasc_mappa', c); } } catch(e) { if(!c) throw e; }
    const rows = c.rows, H = rows.length, W = rows[0].length, C = c.cell;
    const grid = new Uint8Array(W * H);   // 0 pavimento, 1 muro, 2 fuori/chiuso, 3 oggetto
    for(let y = 0; y < H; y++) for(let x = 0; x < W; x++) { const ch = rows[y][x]; grid[y * W + x] = ch === '.' ? 0 : ch === '#' ? 1 : 2; }
    M = { W, H, C, grid, tex: c.tex, props: [] };
    addProps();
}
const cellAt = (x, z) => { const cx = Math.floor(x / M.C), cz = Math.floor(z / M.C); return cx < 0 || cz < 0 || cx >= M.W || cz >= M.H ? 2 : M.grid[cz * M.W + cx]; };
const solid = (x, z) => cellAt(x, z) !== 0;
function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; }; }
// armadi e barelle contro i muri (dove nascondersi) + 3 ambulanze in rimessa: sempre uguali per tutti
function addProps() {
    const r = rng(118), { W, H, grid } = M, mark = (x0, y0, w, h, k) => { for(let y = y0; y < y0 + h; y++) for(let x = x0; x < x0 + w; x++) grid[y * W + x] = k; };
    const free = (x0, y0, w, h) => { for(let y = y0; y < y0 + h; y++) for(let x = x0; x < x0 + w; x++) { if(x < 0 || y < 0 || x >= W || y >= H || grid[y * W + x] !== 0) return false; } return true; };
    [[69, 37], [102, 34], [134, 37]].forEach(([cx, cy]) => { const w = 13, h = 29, x0 = cx - 6, y0 = cy - 14; if(free(x0, y0, w, h)) { mark(x0, y0, w, h, 3); M.props.push({ k: 'amb', x0, y0, w, h }); } });
    let tries = 0;
    while(M.props.length < 46 && tries++ < 20000) {
        const x0 = Math.floor(r() * W), y0 = Math.floor(r() * H), big = r() < .45, w = big ? 5 : 4, h = big ? 12 : 4;
        const [ww, hh] = r() < .5 ? [w, h] : [h, w];
        if(!free(x0 - 7, y0 - 7, ww + 14, hh + 14)) {   // vicino a un muro su un lato, il resto libero
            const nearWall = [[x0 - 1, y0, 1, hh], [x0 + ww, y0, 1, hh], [x0, y0 - 1, ww, 1], [x0, y0 + hh, ww, 1]].some(([a, b, c2, d]) => { for(let y = b; y < b + d; y++) for(let x = a; x < a + c2; x++) if(grid[y * W + x] === 1) return true; return false; });
            if(!nearWall || !free(x0, y0, ww, hh)) continue;
            // non chiudere passaggi: davanti all'oggetto almeno 1 m libero
            if(!free(x0 - 6, y0 - 6, ww + 12, hh + 12) && countSolid(x0 - 6, y0 - 6, ww + 12, hh + 12) > (ww + 12) * (hh + 12) * .3) continue;
            if(M.props.some(p => Math.abs(p.x0 - x0) < 14 && Math.abs(p.y0 - y0) < 14)) continue;
            mark(x0, y0, ww, hh, 3); M.props.push({ k: big ? 'bar' : 'arm', x0, y0, w: ww, h: hh });
        }
    }
    M.floorCells = []; for(let i = 0; i < W * H; i++) if(grid[i] === 0) M.floorCells.push(i);
}
function countSolid(x0, y0, w, h) { let n = 0; for(let y = y0; y < y0 + h; y++) for(let x = x0; x < x0 + w; x++) if(x < 0 || y < 0 || x >= M.W || y >= M.H || M.grid[y * M.W + x] !== 0) n++; return n; }
function los(ax, az, bx, bz) {   // si vede da A a B? (i muri e gli armadi bloccano la vista)
    const d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / (M.C * .6));
    for(let i = 1; i < n; i++) { const k = i / n, c = cellAt(ax + (bx - ax) * k, az + (bz - az) * k); if(c === 1 || c === 2 || (c === 3 && false)) return false; if(c === 3) { /* oggetti bassi (barelle) non coprono */ const p = propAt(ax + (bx - ax) * k, az + (bz - az) * k); if(p && p.k !== 'bar') return false; } }
    return true;
}
function propAt(x, z) { const cx = Math.floor(x / M.C), cz = Math.floor(z / M.C); return M.props.find(p => cx >= p.x0 && cx < p.x0 + p.w && cz >= p.y0 && cz < p.y0 + p.h); }
function randFloor(r) { const i = M.floorCells[Math.floor((r || Math.random)() * M.floorCells.length)]; return { x: (i % M.W + .5) * M.C, z: (Math.floor(i / M.W) + .5) * M.C }; }
function spot(r) {   // punto libero con spazio intorno
    for(let k = 0; k < 400; k++) { const p = randFloor(r); if(!solid(p.x + .45, p.z) && !solid(p.x - .45, p.z) && !solid(p.x, p.z + .45) && !solid(p.x, p.z - .45)) return p; }
    return randFloor(r);
}
function hideSpot(r) {   // angolo nascosto: vicino a due muri o dietro un oggetto
    let best = null, bs = -1;
    for(let k = 0; k < 160; k++) { const p = spot(r); let s = 0; [[.5, 0], [-.5, 0], [0, .5], [0, -.5], [.4, .4], [-.4, .4], [.4, -.4], [-.4, -.4]].forEach(([a, b]) => { if(solid(p.x + a, p.z + b)) s++; }); if(s > bs) { bs = s; best = p; } }
    return best;
}

// ── 3D ──
function start3d() {
    if(G) return G;
    const cv = $('nsCv'), R3 = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
    R3.setPixelRatio(Math.min(2, devicePixelRatio || 1));
    const scene = new THREE.Scene(); scene.background = new THREE.Color(0x101820); scene.fog = new THREE.Fog(0x101820, 9, 24);
    const cam = new THREE.PerspectiveCamera(62, 1, .05, 60);
    scene.add(new THREE.HemisphereLight(0xf3f6ff, 0x506070, 1.5));
    const sun = new THREE.DirectionalLight(0xffffff, 1.2); sun.position.set(8, 20, 6); scene.add(sun);
    const { W, H, C } = M;
    // pavimento con la planimetria
    // pavimento: piastrelle + la pianta sotto, leggera (scritte delle stanze)
    const fc = document.createElement('canvas'), PX = 6; fc.width = W * PX; fc.height = H * PX; const fx = fc.getContext('2d');
    fx.fillStyle = '#d9ddd2'; fx.fillRect(0, 0, fc.width, fc.height);
    for(let y = 0; y < H; y += 3) for(let x = 0; x < W; x += 3) { fx.fillStyle = ((x + y) / 3) % 2 ? '#d2d7cb' : '#dde1d6'; fx.fillRect(x * PX, y * PX, 3 * PX, 3 * PX); }
    fx.strokeStyle = 'rgba(90,100,90,.35)'; fx.lineWidth = 1; fx.beginPath();
    for(let x = 0; x <= W; x += 3) { fx.moveTo(x * PX + .5, 0); fx.lineTo(x * PX + .5, fc.height); } for(let y = 0; y <= H; y += 3) { fx.moveTo(0, y * PX + .5); fx.lineTo(fc.width, y * PX + .5); } fx.stroke();
    const tex = new THREE.CanvasTexture(fc); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const pim = new Image(); pim.onload = () => { fx.globalAlpha = .45; fx.globalCompositeOperation = "multiply"; fx.drawImage(pim, 0, 0, fc.width, fc.height); tex.needsUpdate = true; }; pim.src = M.tex;
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(W * C, H * C), new THREE.MeshLambertMaterial({ map: tex, color: 0xeef2e6 }));
    floor.rotation.x = -Math.PI / 2; floor.position.set(W * C / 2, 0, H * C / 2); scene.add(floor);
    // muri: righe di celle unite in blocchi, un solo disegno (InstancedMesh)
    const boxes = [];
    const used = new Uint8Array(W * H);
    for(let y = 0; y < H; y++) for(let x = 0; x < W; x++) {
        const k = M.grid[y * W + x]; if((k !== 1 && k !== 2) || used[y * W + x]) continue;
        let w = 1; while(x + w < W && !used[y * W + x + w] && (M.grid[y * W + x + w] === 1 || M.grid[y * W + x + w] === 2)) w++;
        let h = 1; outer: while(y + h < H) { for(let i = 0; i < w; i++) { const j = (y + h) * W + x + i; if(used[j] || !(M.grid[j] === 1 || M.grid[j] === 2)) break outer; } h++; }
        for(let yy = y; yy < y + h; yy++) for(let xx = x; xx < x + w; xx++) used[yy * W + xx] = 1;
        boxes.push([x, y, w, h]);
    }
    const wallMat = new THREE.MeshLambertMaterial({ color: 0xd9d6cc });
    const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), wallMat, boxes.length), m4 = new THREE.Matrix4();
    boxes.forEach(([x, y, w, h], i) => { m4.makeScale(w * C, WALL_H, h * C); m4.setPosition((x + w / 2) * C, WALL_H / 2, (y + h / 2) * C); im.setMatrixAt(i, m4); });
    scene.add(im);
    // bordo scuro in cima ai muri (si leggono meglio dall'alto)
    const capM = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: 0x55575f }), boxes.length);
    boxes.forEach(([x, y, w, h], i) => { m4.makeScale(w * C + .01, .04, h * C + .01); m4.setPosition((x + w / 2) * C, WALL_H + .02, (y + h / 2) * C); capM.setMatrixAt(i, m4); });
    scene.add(capM);
    // oggetti
    M.props.forEach(p => {
        const w = p.w * C, d = p.h * C, cx = (p.x0 + p.w / 2) * C, cz = (p.y0 + p.h / 2) * C;
        if(p.k === 'amb') {
            const g = new THREE.Group(); g.position.set(cx, 0, cz);
            const body = new THREE.Mesh(new THREE.BoxGeometry(w * .96, 2.2, d * .97), new THREE.MeshLambertMaterial({ color: 0xf8f8f2 })); body.position.y = 1.35; g.add(body);
            const stripe = new THREE.Mesh(new THREE.BoxGeometry(w * .98, .22, d * .98), new THREE.MeshLambertMaterial({ color: 0xd61f2c })); stripe.position.y = 1.2; g.add(stripe);
            const stripe2 = new THREE.Mesh(new THREE.BoxGeometry(w * .985, .12, d * .985), new THREE.MeshLambertMaterial({ color: 0xffc400 })); stripe2.position.y = .95; g.add(stripe2);
            const cab = new THREE.Mesh(new THREE.BoxGeometry(w * .9, .5, .9), new THREE.MeshLambertMaterial({ color: 0x9ec9ff })); cab.position.set(0, 1.85, -d / 2 + .5); g.add(cab);
            const lb = new THREE.Mesh(new THREE.BoxGeometry(w * .6, .14, .25), new THREE.MeshBasicMaterial({ color: 0x2a6bff })); lb.position.set(0, 2.52, -d / 2 + .5); g.add(lb); g.userData.lb = lb;
            [-1, 1].forEach(sx => [-1, 1].forEach(sz => { const wh = new THREE.Mesh(new THREE.CylinderGeometry(.36, .36, .28, 14), new THREE.MeshLambertMaterial({ color: 0x1b1b1f })); wh.rotation.z = Math.PI / 2; wh.position.set(sx * w * .47, .36, sz * d * .32); g.add(wh); }));
            scene.add(g); (G0.lights = G0.lights || []).push(lb);
        } else if(p.k === 'arm') {
            const a = new THREE.Mesh(new THREE.BoxGeometry(w, 1.9, d), new THREE.MeshLambertMaterial({ color: 0x8aa0b4 })); a.position.set(cx, .95, cz); scene.add(a);
        } else {
            const b = new THREE.Mesh(new THREE.BoxGeometry(w, .7, d), new THREE.MeshLambertMaterial({ color: 0x3d7bd9 })); b.position.set(cx, .45, cz); scene.add(b);
            const m = new THREE.Mesh(new THREE.BoxGeometry(w * .9, .12, d * .95), new THREE.MeshLambertMaterial({ color: 0xffffff })); m.position.set(cx, .86, cz); scene.add(m);
        }
    });
    G = Object.assign(G0, { R3, scene, cam, cv, av: {}, me: null, yaw: 0, pitch: .55, last: performance.now(), raf: 0, over: false });
    G0 = {};
    resize(); addEventListener('resize', resize);
    G.raf = requestAnimationFrame(loop);
    return G;
}
let G0 = {};
function stop3d() {
    if(!G) return; cancelAnimationFrame(G.raf); removeEventListener('resize', resize);
    try { G.R3.dispose(); } catch(e) {}
    G = null; G0 = {};
}
function resize() { if(!G) return; const w = innerWidth, h = innerHeight; G.R3.setSize(w, h, false); G.cam.aspect = w / h; G.cam.updateProjectionMatrix(); }
// omino: corpo colorato della squadra, faccia vera sopra (sempre rivolta alla telecamera), nome
function avatar(k, n, t) {
    const g = new THREE.Group(), col = t === 'I' ? 0x2b3a8f : t === 'B' ? 0x6f8a4a : 0xa3243a;
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(.22, .78, 4, 10), new THREE.MeshLambertMaterial({ color: col })); body.position.y = .72; g.add(body);
    const ring = new THREE.Mesh(new THREE.RingGeometry(.28, .36, 24), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .0 })); ring.rotation.x = -Math.PI / 2; ring.position.y = .02; g.add(ring);
    const tx = new THREE.TextureLoader().load(faceSrc(n)); tx.colorSpace = THREE.SRGBColorSpace;
    const face = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx })); face.scale.set(.62, .62, 1); face.position.y = 1.55; g.add(face);
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 48; const c = cv.getContext('2d');
    c.font = '22px "Press Start 2P", monospace'; c.textAlign = 'center'; c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(0, 6, 256, 36); c.fillStyle = '#fff'; c.fillText(nickOf(n).toUpperCase().slice(0, 10), 128, 34);
    const lbl = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true })); lbl.scale.set(1.1, .2, 1); lbl.position.y = 2.02; g.add(lbl);
    G.scene.add(g);
    return { g, body, ring, lbl, k, n, t, x: 0, z: 0, tx: 0, tz: 0, a: 0, ta: 0, bob: 0 };
}
function setRole(av, role) { if(!av || av.role === role) return; av.role = role; av.ring.material.opacity = role === 'S' ? .9 : 0; av.ring.material.color.set(role === 'S' ? 0xff3b5c : 0xffffff); }

// ── comandi: levetta a sinistra, trascinare a destra per girarsi (tastiera: frecce/WASD) ──
const IN = { jx: 0, jz: 0, keys: {} };
function controls() {
    const joy = $('nsJoy'), knob = $('nsKnob'); let jid = null, cx = 0, cy = 0;
    joy.addEventListener('pointerdown', e => { jid = e.pointerId; const r = joy.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; joy.setPointerCapture(e.pointerId); mv(e); e.preventDefault(); });
    const mv = e => { if(e.pointerId !== jid) return; let dx = e.clientX - cx, dy = e.clientY - cy; const d = Math.hypot(dx, dy), m = 52; if(d > m) { dx *= m / d; dy *= m / d; } knob.style.transform = `translate(${dx}px,${dy}px)`; IN.jx = dx / m; IN.jz = dy / m; };
    const up = e => { if(e.pointerId !== jid) return; jid = null; knob.style.transform = ''; IN.jx = IN.jz = 0; };
    joy.addEventListener('pointermove', mv); joy.addEventListener('pointerup', up); joy.addEventListener('pointercancel', up);
    const cv = $('nsCv'); let lid = null, lx = 0, ly = 0;
    cv.addEventListener('pointerdown', e => { if(lid !== null) return; lid = e.pointerId; lx = e.clientX; ly = e.clientY; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', e => { if(e.pointerId !== lid || !G) return; G.yaw -= (e.clientX - lx) * .0085; G.pitch = Math.max(.15, Math.min(1.25, G.pitch + (e.clientY - ly) * .005)); lx = e.clientX; ly = e.clientY; });
    const lu = e => { if(e.pointerId === lid) lid = null; };
    cv.addEventListener('pointerup', lu); cv.addEventListener('pointercancel', lu);
    addEventListener('keydown', e => { if(!$('nasc') || $('nasc').classList.contains('hide')) return; IN.keys[e.key.toLowerCase()] = true; });
    addEventListener('keyup', e => { IN.keys[e.key.toLowerCase()] = false; });
}

// ── ciclo di gioco ──
function loop(t) {
    if(!G) return;
    G.raf = requestAnimationFrame(loop);
    const dt = Math.min(.05, (t - G.last) / 1000); G.last = t;
    const me = G.me;
    if(me && !G.frozen) {
        const K = IN.keys; let fx = IN.jx + ((K.d || K.arrowright) ? 1 : 0) - ((K.a || K.arrowleft) ? 1 : 0), fz = IN.jz + ((K.s || K.arrowdown) ? 1 : 0) - ((K.w || K.arrowup) ? 1 : 0);
        if(K.q) G.yaw += dt * 2.2; if(K.e) G.yaw -= dt * 2.2;
        const l = Math.hypot(fx, fz);
        if(l > .08) {
            if(l > 1) { fx /= l; fz /= l; }
            const sp = (me.role === 'S' ? 3.3 : 3.0) * dt, s = Math.sin(G.yaw), c = Math.cos(G.yaw);
            const vx = (fx * c + fz * s) * sp, vz = (-fx * s + fz * c) * sp;
            move(me, vx, vz); me.a = Math.atan2(vx, vz); me.bob += dt * 10;
        }
    }
    // gli altri: vanno verso l'ultima posizione ricevuta
    Object.values(G.av).forEach(a => { if(a === me) return; const k = Math.min(1, dt * 8); a.x += (a.tx - a.x) * k; a.z += (a.tz - a.z) * k; if(Math.hypot(a.tx - a.x, a.tz - a.z) > .02) a.bob += dt * 10; a.a += angDiff(a.ta, a.a) * k; });
    // chi si vede (muri e armadi nascondono)
    Object.values(G.av).forEach(a => {
        a.g.position.set(a.x, Math.abs(Math.sin(a.bob)) * .05, a.z); a.body.rotation.y = a.a; a.lbl.visible = a !== me;
        a.g.visible = a === me || !me || (Math.hypot(a.x - me.x, a.z - me.z) < SEE && los(me.x, me.z, a.x, a.z) && !a.gone);
    });
    if(G.lights) G.lights.forEach((l, i) => l.material.color.setHex((Math.floor(t / 300) + i) % 2 ? 0x2a6bff : 0xff2a2a));
    // telecamera dietro e sopra, si avvicina se dietro c'è un muro
    if(me) {
        // dall'alto e dietro: si vede il pavimento con la pianta, i muri non coprono il proprio omino
        const s = Math.sin(G.yaw), c = Math.cos(G.yaw);
        let h2 = 3 + G.pitch * 1.1;
        for(let d = .4; d <= h2; d += .1) if(solid(me.x + s * d, me.z + c * d)) { h2 = Math.max(.6, d - .3); break; }
        const camY = 5.4 + G.pitch * 1.6 + (3 - h2) * .4;
        G.cam.position.set(me.x + s * h2, camY, me.z + c * h2); G.cam.lookAt(me.x - s * .8, .9, me.z - c * .8);
    }
    if(G.tick) G.tick(dt);
    G.R3.render(G.scene, G.cam);
}
const angDiff = (a, b) => { let d = a - b; while(d > Math.PI) d -= Math.PI * 2; while(d < -Math.PI) d += Math.PI * 2; return d; };
function move(a, vx, vz) {
    const ok = (x, z) => !solid(x + PR, z) && !solid(x - PR, z) && !solid(x, z + PR) && !solid(x, z - PR) && !solid(x + PR * .7, z + PR * .7) && !solid(x - PR * .7, z - PR * .7) && !solid(x + PR * .7, z - PR * .7) && !solid(x - PR * .7, z + PR * .7);
    if(ok(a.x + vx, a.z)) a.x += vx; if(ok(a.x, a.z + vz)) a.z += vz;
}
function msg(t, ms) { const m = $('nsMsg'); m.innerHTML = t; m.classList.remove('hide'); clearTimeout(msg.t); if(ms) msg.t = setTimeout(() => m.classList.add('hide'), ms); }
function hud(sub, time, role) {
    $('nsSub').textContent = sub; $('nsTm').textContent = time;
    const r = $('nsRole'); if(role) { r.className = 'ns-role ' + role[0]; r.textContent = role[1]; } else r.className = 'ns-role hide';
}
const fmtT = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
function panel(html) { $('nsPanel').classList.remove('hide'); $('nsPBody').innerHTML = html; }
function hidePanel() { $('nsPanel').classList.add('hide'); }

// ═══ ALLENAMENTO DA SOLO: trova 6 colleghi nascosti ═══
function soloStart() {
    hidePanel(); start3d();
    G.mode = 'solo'; G.over = false; G.frozen = false;
    const r = rng(Date.now() & 0xffffffff);
    const me = avatar(myKey(), ME.n, ME.t); const p0 = spot(r); me.x = me.tx = p0.x; me.z = me.tz = p0.z; G.av[me.k] = me; G.me = me; setRole(me, 'S');
    const ids = Object.keys(FACES.f || {}).filter(id => (FACES.f[id].n || '') && faceKeyOf(ME.n) !== id).sort(() => r() - .5).slice(0, SOLO_BOTS);
    ids.forEach(id => { const f = FACES.f[id], a = avatar('bot_' + id, f.n, 'B'); let p; for(let k = 0; k < 30; k++) { p = hideSpot(r); if(Math.hypot(p.x - me.x, p.z - me.z) > 7) break; } a.x = a.tx = p.x; a.z = a.tz = p.z; a.bot = true; G.av[a.k] = a; setRole(a, 'H'); });
    G.t0 = performance.now(); G.found = 0; G.pts = 0;
    msg('TROVALI TUTTI!<small>' + SOLO_BOTS + ' colleghi nascosti nel pronto soccorso</small>', 2600);
    G.tick = () => {
        if(G.over) return;
        const left = SOLO_S - (performance.now() - G.t0) / 1000;
        Object.values(G.av).forEach(a => { if(!a.bot || a.gone || a.role === 'S') return;
            if(Math.hypot(a.x - me.x, a.z - me.z) < CATCH && los(me.x, me.z, a.x, a.z)) { a.gone = true; G.found++; G.pts += PTS_BOT + Math.max(0, Math.round(left)); msg('TROVATO ' + esc(nickOf(a.n).toUpperCase()) + '!', 1400); beep(880, .12, 'square', .06); later(() => beep(1320, .15, 'square', .06), 120); vib(30); }
            else if(Math.hypot(a.x - me.x, a.z - me.z) < 4 && !a.moved && los(me.x, me.z, a.x, a.z) && Math.random() < .01) { a.moved = true; const p = hideSpot(Math.random); a.tx = p.x; a.tz = p.z; }   // a volte scappa!
        });
        hud('ALLENAMENTO · TROVATI ' + G.found + '/' + SOLO_BOTS, fmtT(Math.max(0, left)), ['S', 'CERCHI TU']);
        if(G.found >= SOLO_BOTS || left <= 0) soloEnd();
    };
}
function later(f, ms) { setTimeout(f, ms); }
function soloEnd() {
    G.over = true; const pts = G.found ? Math.min(MAX_SCORE[5] || 900, G.pts) : 0;
    try { saveGame(5, pts, !isOver()); } catch(e) {}
    const found = G.found;
    setTimeout(() => { stop3d(); panel(`<h3>FINE ALLENAMENTO</h3><p>Hai trovato <b>${found} colleghi su ${SOLO_BOTS}</b>.</p><p style="font-size:20px;font-family:var(--px)">${pts} PUNTI</p>
        <button class="ns-btn" data-act="solo">RIGIOCA</button><button class="ns-btn sec" data-act="lobby">GIOCA CON GLI ALTRI</button>`); }, 900);
}

// ═══ IN COMPAGNIA ═══
function stale(d) { return !!(d && d.st && d.st !== 'end' && now() - (d.hb || d.at || 0) > (d.st === 'lobby' ? 180000 : 60000)); }
const active = () => Object.entries(PL).filter(([, p]) => L && p.gid === L.id && now() - (p.at || 0) < 20000).map(([k]) => k);
const roleOf = k => L && ((L.seek || []).includes(k) || (L.found && L.found[k])) ? 'S' : 'H';
function onState() {
    if(!M) return;
    const me = myKey();
    if(G && G.mode === 'solo') return;
    if(!L || !L.st || L.st === 'end' || stale(L)) {
        if(G && G.mode === 'multi' && L && L.st === 'end') return showEnd();
        if(G && G.mode === 'multi') stop3d();
        return panelMenu();
    }
    const inG = PL[me] && PL[me].gid === L.id;
    if(L.st === 'lobby') {
        if(G) stop3d();
        const ps = active();
        panel(`<p>Host: <b>${esc(nickOf((PL[L.host] || {}).n || ''))}</b> · ${ps.length} giocator${ps.length === 1 ? 'e' : 'i'} pronti</p>
            <div class="ns-grid">${ps.map(k => `<div class="ns-p"><img src="${faceSrc(PL[k].n)}" alt="">${esc(nickOf(PL[k].n).toUpperCase())}<small>${PL[k].t === 'I' ? 'INFERMIERE' : 'AUTISTA'}</small></div>`).join('')}</div>
            ${inG ? '<button class="ns-btn sec" data-act="leave">ESCI DALLA SALA</button>' : '<button class="ns-btn" data-act="join">ENTRA</button>'}
            ${L.host === me ? `<button class="ns-btn" data-act="start" ${ps.length < 2 ? 'disabled' : ''}>VIA! (${ps.length < 2 ? 'serve almeno un altro giocatore' : ps.length + ' giocatori'})</button>` : '<p style="margin-top:10px">Aspetta che l\'host dia il via.</p>'}
            ${rules()}`);
        if(L.host === me) hostTick();
        return;
    }
    // hide / seek
    if(!inG) { if(!G || G.mode !== 'multi') joinRunning(); return; }
    if(!G || G.mode !== 'multi' || G.gid !== L.id) startMulti();
    syncAvatars();
}
function panelMenu() {
    panel(`<p>Nascondino 3D nel nostro pronto soccorso: rimessa ambulanze, guardiole, ambulatori, camere e scala D.</p>
        <button class="ns-btn" data-act="solo">ALLENAMENTO DA SOLO</button>
        <button class="ns-btn" data-act="create">APRI UNA PARTITA CON GLI ALTRI</button>
        ${rules()}`);
}
function rules() {
    return `<h3>COME SI GIOCA</h3><ul>
        <li><b>Da soli</b>: hai 2 minuti per trovare 6 colleghi nascosti. Più sei veloce, più punti.</li>
        <li><b>In compagnia</b>: uno (o due, se siete tanti) cerca. Gli altri hanno <b>30 secondi</b> per nascondersi mentre lui ha lo schermo nero.</li>
        <li>Poi chi cerca ha <b>3 minuti</b>: per trovare qualcuno basta arrivargli vicino e vederlo. Chi viene trovato passa a cercare.</li>
        <li>Muri, armadi e ambulanze nascondono: si vede solo chi è davanti a te.</li>
        <li>Chi resta nascosto fino alla fine porta ${PTS_HIDE} punti alla sua squadra; chi cerca ${PTS_CATCH} per ogni collega trovato.</li>
        <li>Levetta a sinistra per camminare, trascina a destra per girarti.</li></ul>`;
}
async function onPanelClick(e) {
    const b = e.target.closest('[data-act]'); if(!b || busy) return; const act = b.dataset.act, me = myKey();
    if(act === 'solo') { soloStart(); return; }
    if(act === 'lobby') { stop3d(); onState(); return; }
    busy = true;
    try {
        if(act === 'create') {
            const gid = now().toString(36) + Math.random().toString(36).slice(2, 5); let gidOk = true;
            await REFS.st.firestore.runTransaction(async tx => { const s = await tx.get(REFS.st), d = s.exists ? s.data() : null;
                if(d && d.st && d.st !== 'end' && !stale(d)) throw new Error('aperta');
                tx.set(REFS.st, { id: gid, st: 'lobby', host: me, at: now(), hb: now(), seek: [], found: {} }); }).catch(err => { if(String(err.message).includes('aperta')) { toast('C\'è già una partita: entra in quella'); gidOk = false; } else throw err; });
            if(gidOk) await joinDoc(null, gid);
        }
        else if(act === 'join') await joinDoc();
        else if(act === 'leave') { await REFS.p.doc(me).delete(); if(L.host === me) { const rest = active().filter(k => k !== me); await REFS.st.update(rest.length ? { host: rest[0] } : { st: 'end' }); } }
        else if(act === 'start') await hostStart();
        else if(act === 'again') { stop3d(); L = Object.assign({}, L, { st: 'end' }); panelMenu(); }
    } catch(err) { console.warn('Nascondino', err); toast('Non riuscito: controlla la rete'); }
    busy = false;
}
async function joinDoc(pos, gid) { const p = pos || spot(Math.random); await REFS.p.doc(myKey()).set({ n: ME.n, t: ME.t, gid: gid || (L && L.id) || '', x: +p.x.toFixed(2), z: +p.z.toFixed(2), a: 0, at: now() }); }
async function joinRunning() {   // si può entrare anche a partita iniziata: si nasconde (o cerca, se manca poco)
    if(busy) return; busy = true;
    try { await joinDoc(); } catch(e) {}
    busy = false;
}
async function hostStart() {
    const ps = active(); if(ps.length < 2) return;
    const nS = ps.length >= 7 ? 2 : 1, sh = ps.slice().sort(() => Math.random() - .5), seek = sh.slice(0, nS);
    await REFS.st.update({ st: 'hide', seek, found: {}, t0: now(), dlH: now() + HIDE_S * 1000, dlS: now() + (HIDE_S + SEEK_S) * 1000, hb: now(), n0: ps.length });
}
function hostTick() {
    if(!L || L.host !== myKey() || L.st === 'end') return;
    if(now() - hbAt > 15000) { hbAt = now(); REFS.st.update({ hb: now() }).catch(() => {}); }
    if(L.st === 'hide' && now() >= L.dlH) REFS.st.update({ st: 'seek', hb: now() }).catch(() => {});
    if(L.st === 'seek') {
        const act = active(), hiders = act.filter(k => roleOf(k) === 'H');
        if(now() >= L.dlS || (hiders.length === 0 && act.length)) REFS.st.update({ st: 'end', end: now(), win: hiders }).catch(() => {});
    }
}
function startMulti() {
    hidePanel(); start3d(); G.mode = 'multi'; G.gid = L.id; G.over = false; G.lastSend = 0; G.sent = { x: 0, z: 0, a: 0 };
    const me = myKey(), p = PL[me];
    const a = avatar(me, ME.n, ME.t); a.x = a.tx = p.x; a.z = a.tz = p.z; G.av[me] = a; G.me = a;
    G.tick = multiTick;
}
function syncAvatars() {
    if(!G || G.mode !== 'multi') return;
    const me = myKey(), act = active();
    act.forEach(k => { if(k === me) return; const p = PL[k]; let a = G.av[k]; if(!a) { a = G.av[k] = avatar(k, p.n, p.t); a.x = p.x; a.z = p.z; } a.tx = p.x; a.tz = p.z; a.ta = p.a || 0; });
    Object.keys(G.av).forEach(k => { if(k !== me && !act.includes(k)) { G.scene.remove(G.av[k].g); delete G.av[k]; } });
    Object.values(G.av).forEach(a => setRole(a, roleOf(a.k)));
}
function multiTick() {
    if(!L || !G.me) return;
    const me = G.me, k = myKey(), role = roleOf(k), t = now();
    if(L.host === k) hostTick();
    // chi cerca, durante i 30 secondi: schermo nero, fermo
    const blind = L.st === 'hide' && role === 'S';
    G.frozen = blind; $('nsBlind').classList.toggle('hide', !blind);
    if(blind) $('nsBlind').innerHTML = `<div>CERCHI TU!<br><span style="font-size:40px">${Math.max(0, Math.ceil((L.dlH - t) / 1000))}</span><br><small style="font-size:9px">GLI ALTRI SI STANNO NASCONDENDO</small></div>`;
    const hiders = active().filter(x => roleOf(x) === 'H').length;
    if(L.st === 'hide') hud('NASCONDETEVI! · ' + hiders + ' DA TROVARE', fmtT(Math.max(0, (L.dlH - t) / 1000)), role === 'S' ? ['S', 'CERCHI TU'] : ['H', 'NASCONDITI!']);
    else hud('CACCIA APERTA · ' + hiders + ' ANCORA NASCOSTI', fmtT(Math.max(0, (L.dlS - t) / 1000)), role === 'S' ? ['S', 'CERCHI TU'] : ['H', 'NON FARTI TROVARE']);
    // invio della mia posizione (solo se mi sono mosso)
    const moved = Math.hypot(me.x - G.sent.x, me.z - G.sent.z) > .12 || Math.abs(angDiff(me.a, G.sent.a)) > .4;
    if((moved && t - G.lastSend > 240) || t - G.lastSend > 6000) {
        G.lastSend = t; G.sent = { x: me.x, z: me.z, a: me.a };
        REFS.p.doc(k).set({ n: ME.n, t: ME.t, gid: L.id, x: +me.x.toFixed(2), z: +me.z.toFixed(2), a: +me.a.toFixed(2), at: t }, { merge: true }).catch(() => {});
    }
    // trovato! (lo decide chi cerca)
    if(L.st === 'seek' && role === 'S') Object.values(G.av).forEach(a => {
        if(a === me || roleOf(a.k) !== 'H' || (G.claimed && G.claimed[a.k])) return;
        if(Math.hypot(a.x - me.x, a.z - me.z) < CATCH && los(me.x, me.z, a.x, a.z)) {
            (G.claimed = G.claimed || {})[a.k] = 1;
            REFS.st.update({ ['found.' + a.k]: { by: k, at: t } }).catch(() => {});
            msg('TROVATO ' + esc(nickOf(a.n).toUpperCase()) + '!', 1500); beep(880, .12, 'square', .06); vib(30);
        }
    });
    if(L.found && L.found[k] && !G.wasFound) { G.wasFound = true; msg('TI HANNO TROVATO!<small>ora cerchi anche tu</small>', 2500); vib([60, 40, 60]); }
}
function showEnd() {
    if(!G || G.over) return; G.over = true;
    const k = myKey(), win = L.win || [], wasSeek = (L.seek || []).includes(k), caught = Object.values(L.found || {}).filter(f => f.by === k).length;
    let pts = 0; if(win.includes(k)) pts = PTS_HIDE; else pts = Math.min(600, caught * PTS_CATCH);
    const done = LS.get('nasc_pts', []); if(pts > 0 && !done.includes(L.id)) { LS.set('nasc_pts', done.concat([L.id]).slice(-30)); try { saveGame(5, pts, !isOver()); } catch(e) {} }
    stop3d();
    const nm = x => esc(nickOf((PL[x] || {}).n || x));
    panel(`<h3>FINE PARTITA</h3>
        <p>${win.length ? 'Sono rimasti nascosti: <b>' + win.map(nm).join(', ') + '</b>' : 'Trovati tutti!'}</p>
        <p>${win.includes(k) ? 'Ce l\'hai fatta, non ti hanno trovato' : wasSeek ? 'Hai cercato' : 'Ti hanno trovato'}${caught ? ' · hai trovato ' + caught + ' collegh' + (caught > 1 ? 'i' : 'a') : ''}.</p>
        <p style="font-size:20px;font-family:var(--px)">+${pts} PUNTI</p>
        <button class="ns-btn" data-act="again">NUOVA PARTITA</button><button class="ns-btn sec" data-act="solo">ALLENAMENTO DA SOLO</button>`);
}

window.NASC = { open, close, _g: () => G };
})();
