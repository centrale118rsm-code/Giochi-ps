// ═══ Codice Rosso · gente che passeggia (Mat 29/12) ═══
// Persone in 3D che camminano sui marciapiedi e, più rade, a bordo strada: solo intorno a chi guida, riusate a giro.
// Si fermano a guardare se passa la sirena e si spostano se l'ambulanza sale sul marciapiede. Nessun urto: non si investe nessuno.
const PI = Math.PI, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
export function monta(THREE, C) {
  const { viali, bordo, floorAt, P, G, W, ora } = C, N = 26, g = new THREE.Group();
  // Ogni persona nasce dalla sua figura fotografica (rally/gente.webp): la sagoma viene gonfiata in un corpo 3D,
  // davanti la foto, dietro i colori dei vestiti senza dettagli e i capelli; gambe e busto li muove lo shader.
  const TIPI = [5, 13, 16, 17, 19, 20, 21], CAP = 4, LUNGHI = 1.74, CW = 192, CH = 384, IM = []; let pronto = false;
  const COM = `attribute vec2 aF; attribute float aR; uniform float uCa; varying float vRe; varying float vAl;`, MOTO = `
    vRe = aR; vAl = position.y; { float sg = position.x > 0. ? 1. : -1., ph = aF.x + (sg > 0. ? 3.14159 : 0.), y = position.y;
    float kx = mix(1., clamp(abs(position.x) / .07, 0., 1.), smoothstep(uCa - .05, uCa + .04, y)), w = (1. - smoothstep(.76, .95, y)) * kx, kn = 1. - smoothstep(.40, .53, y);
    float a = sin(ph) * .40 * aF.y * w, g = -(.05 + pow(max(0., cos(ph)), 1.4) * .85) * aF.y * kn;
    vec3 q = transformed; q.x -= sg * .028 * w * min(1., aF.y); q.y -= .47; q.yz = vec2(q.y * cos(g) - q.z * sin(g), q.y * sin(g) + q.z * cos(g)); q.y += .47 - .87; q.yz = vec2(q.y * cos(a) - q.z * sin(a), q.y * sin(a) + q.z * cos(a)); q.y += .87;
    float tw = sin(aF.x) * .09 * aF.y * smoothstep(.85, 1.3, y) * (1. - smoothstep(1.42, 1.5, y)); q.xz = vec2(q.x * cos(tw) + q.z * sin(tw), q.z * cos(tw) - q.x * sin(tw)); transformed = q; }`;
  const muovi = (s, ca) => { s.uniforms.uCa = { value: ca }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + COM).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + MOTO); };
  function corpi(img) {
    const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height; const x2 = cv.getContext('2d', { willReadFrequently: true }); x2.drawImage(img, 0, 0); const W0 = img.width, D = x2.getImageData(0, 0, W0, img.height).data, T = new Uint8Array(D);
    const op = (x, y) => D[(y * W0 + x) * 4 + 3] > 127;
    for(const t of TIPI) { const ox = t % 8 * CW, oy = (t >> 3) * CH;   // il colore dei bordi si allarga nel vuoto: niente aloni
      for(let y = 0; y < CH; y++) { let u = -1; const R = []; for(let x = 0; x < CW; x++) if(op(ox + x, oy + y)) R.push(x); if(!R.length) continue; let k = 0; for(let x = 0; x < CW; x++) { while(k + 1 < R.length && Math.abs(R[k + 1] - x) <= Math.abs(R[k] - x)) k++; u = R[k]; if(u === x) continue; const a = ((oy + y) * W0 + ox + x) * 4, b = ((oy + y) * W0 + ox + u) * 4; T[a] = D[b]; T[a + 1] = D[b + 1]; T[a + 2] = D[b + 2]; } } }
    const tx = new THREE.DataTexture(T, W0, img.height, THREE.RGBAFormat); tx.colorSpace = THREE.SRGBColorSpace; tx.generateMipmaps = true; tx.minFilter = THREE.LinearMipmapLinearFilter; tx.magFilter = THREE.LinearFilter; tx.anisotropy = 4; tx.needsUpdate = true;
    for(const t of TIPI) { const ox = t % 8 * CW, oy = (t >> 3) * CH, riga = y => { const r = []; let a = -1; for(let x = 0; x <= CW; x++) { const o = x < CW && op(ox + x, oy + y); if(o && a < 0) a = x; if(!o && a >= 0) { if(x - a > 3) r.push([a, x]); a = -1; } } return r; };
      let y0 = 0, y1 = CH - 1; while(!riga(y0).length) y0++; while(!riga(y1).length) y1--; const H = y1 - y0, sc = LUNGHI / H; let cx = 0, nc = 0, ca = 0;
      for(let y = y1 - Math.round(H * .1); y > y0 + H * .5; y--) { const r = riga(y).filter(q => q[1] - q[0] > 12); if(r.length >= 2) { cx += (r[r.length - 1][0] + r[r.length - 2][1]) / 2; nc++; } else { ca = (y1 - y) * sc; break; } } cx = nc ? cx / nc : CW / 2; if(!ca) ca = .75;
      const NX = 16, NY = 32, dx = CW / NX, dy = H / NY, Z = new Float32Array((NX + 1) * (NY + 1)), id = (i, j) => j * (NX + 1) + i;
      for(let j = 0; j <= NY; j++) { const yy = Math.min(y1, Math.round(y0 + j * dy)), r = riga(yy), h = (y1 - yy) * sc; for(let i = 0; i <= NX; i++) { const x = cx + (i - NX / 2) * dx; for(const [a, b] of r) if(x > a && x < b) { const c = (a + b) / 2, w = (b - a) / 2, e = Math.sqrt(1 - ((x - c) / w) ** 2); Z[id(i, j)] = Math.min(h > 1.48 ? .115 : .16, w * sc * (h > 1.48 ? .95 : h < ca ? .9 : .6)) * e; } } }
      { const Q = Z.slice(); for(let j = 1; j < NY; j++) for(let i = 0; i <= NX; i++) if(Q[id(i, j)]) { const a = Q[id(i, j - 1)], b = Q[id(i, j + 1)]; Z[id(i, j)] = (Q[id(i, j)] * 2 + (a || Q[id(i, j)]) + (b || Q[id(i, j)])) / 4; } }
      const pos = [], uv = [], re = [], ix = []; for(const f of [0, 1]) for(let j = 0; j <= NY; j++) for(let i = 0; i <= NX; i++) { const px = cx + (i - NX / 2) * dx, py = y0 + j * dy, h = (y1 - py) * sc, z = Z[id(i, j)] * (h < .1 && !f ? 2 : 1); pos.push(-(px - cx) * sc, h, f ? z : -z); uv.push((ox + Math.min(CW - .6, Math.max(.6, px))) / W0, (oy + py) / img.height); re.push(f); }
      for(const f of [0, 1]) for(let j = 0; j < NY; j++) for(let i = 0; i < NX; i++) { let pieno = false; for(let y = Math.floor(y0 + j * dy); y <= y0 + (j + 1) * dy + 1 && !pieno; y++) for(let x = Math.floor(cx + (i - NX / 2) * dx); x <= cx + (i + 1 - NX / 2) * dx + 1; x++) if(x >= 0 && x < CW && y < CH && op(ox + x, oy + y)) { pieno = true; break; } if(!pieno) continue;
        const o = f * (NX + 1) * (NY + 1), a = o + id(i, j), b = a + 1, c = a + NX + 1, d = c + 1; if(f) ix.push(a, b, c, b, d, c); else ix.push(a, c, b, b, c, d); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setAttribute('aR', new THREE.Float32BufferAttribute(re, 1)); geo.setIndex(ix); geo.computeVertexNormals();
      const fa = new THREE.InstancedBufferAttribute(new Float32Array(CAP * 2), 2); fa.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('aF', fa);
      const cap = [0, 0, 0]; let n = 0; { const y = Math.round(y0 + H * .03), r = riga(y).sort((a, b) => b[1] - b[0] - a[1] + a[0])[0]; for(let x = r[0] + 3; x < r[1] - 3; x++) { const q = ((oy + y) * W0 + ox + x) * 4; for(const k of [0, 1, 2]) cap[k] += D[q + k]; n++; } } const cc = new THREE.Color().setRGB(cap[0] / n / 255, cap[1] / n / 255, cap[2] / n / 255, THREE.SRGBColorSpace);
      const gs = [[], [], []]; for(let h = 1.12; h < 1.34; h += .02) { const y = Math.round(y1 - h / sc); for(const [a, b] of riga(y)) for(let x = a + 3; x < b - 3; x++) if(Math.abs(x - cx) * sc > .13) { const q = ((oy + y) * W0 + ox + x) * 4; for(const k of [0, 1, 2]) gs[k].push(D[q + k]); } }   // colore della giacca, preso di lato
      const md = a => a.sort((p, q) => p - q)[a.length >> 1] / 255 || .2, gi = new THREE.Color().setRGB(md(gs[0]), md(gs[1]), md(gs[2]), THREE.SRGBColorSpace);
      const mat = new THREE.MeshLambertMaterial({ map: tx, alphaTest: .5 }); mat.onBeforeCompile = s => { muovi(s, ca); s.uniforms.uCap = { value: cc }; s.uniforms.uGi = { value: gi }; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vRe; varying float vAl; uniform vec3 uCap; uniform vec3 uGi; uniform float uCa;').replace('#include <map_fragment>', '#include <map_fragment>\nif(vRe > .5) diffuseColor.rgb = mix(mix(texture2D(map, vMapUv, 2.4).rgb, uGi * clamp(dot(texture2D(map, vMapUv, 1.).rgb, vec3(.33)) / max(.004, dot(uGi, vec3(.33))), .7, 1.12), smoothstep(uCa + .04, uCa + .07, vAl)), uCap * .62, smoothstep(1.475, 1.5, vAl));').replace('#include <color_fragment>', '#ifdef USE_COLOR\n diffuseColor.rgb *= mix(vColor, vec3(1.3), smoothstep(1.44, 1.48, vAl));\n#endif'); }; mat.customProgramCacheKey = () => 'cr-gente';
      const dep = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tx, alphaTest: .5 }); dep.onBeforeCompile = s => muovi(s, ca); dep.customProgramCacheKey = () => 'cr-gente-o';
      const m = new THREE.InstancedMesh(geo, mat, CAP); m.customDepthMaterial = dep; m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); for(let i = 0; i < CAP; i++) { m.setMatrixAt(i, NIENTE); m.setColorAt(i, new THREE.Color(1, 1, 1)); } m.userData = { fa, posti: Array(CAP).fill(null) }; g.add(m); IM.push(m); }
    pronto = true;
  }
  const NIENTE = new THREE.Matrix4().makeScale(0, 0, 0); { const im = new Image(); im.onload = () => { try { corpi(im); } catch(e) { console.warn('gente', e); } }; im.src = new URL('../rally/gente.webp?v=1', import.meta.url).href; }
  // tutti i percorsi in una griglia da 80 m: [percorso, metro d'inizio]
  const VIE = viali.map(l => ({ l, m: 1 })).concat(bordo.map(l => ({ l, m: .22 }))), GR = new Map();
  VIE.forEach((v, n) => { v.s = [0]; for(let i = 1; i < v.l.length; i++) v.s.push(v.s[i - 1] + Math.hypot(v.l[i][0] - v.l[i - 1][0], v.l[i][1] - v.l[i - 1][1])); v.L = v.s[v.s.length - 1]; for(let i = 0; i + 1 < v.l.length; i++) for(let a = v.s[i]; a < v.s[i + 1]; a += 12) { const t = (a - v.s[i]) / (v.s[i + 1] - v.s[i]), x = lerp(v.l[i][0], v.l[i + 1][0], t), y = lerp(v.l[i][1], v.l[i + 1][1], t), k = Math.floor(x / 80) * 100003 + Math.floor(y / 80); let q = GR.get(k); if(!q) GR.set(k, q = []); q.push(n, a, x, y); } });
  const punto = (v, s, o) => { let i = 0, j = v.s.length - 1; while(j - i > 1) { const m = (i + j) >> 1; if(v.s[m] <= s) i = m; else j = m; } const a = v.l[i], b = v.l[j], d = (v.s[j] - v.s[i]) || 1, t = clamp((s - v.s[i]) / d, 0, 1); o.x = lerp(a[0], b[0], t); o.y = lerp(a[1], b[1], t); o.dx = (b[0] - a[0]) / d; o.dy = (b[1] - a[1]) / d; };
  const U = Array.from({ length: N }, (_, i) => ({ i, on: false })), R = Math.random, col = new THREE.Color(), pesca = a => a[R() * a.length | 0], o = {};
  const veste = u => { const L = []; IM.forEach((m, n) => m.userData.posti.forEach((q, i) => { if(!q) L.push([n, i]); })); if(!L.length) return false; const [n, i] = pesca(L); u.m = IM[n]; u.k = i; u.m.userData.posti[i] = u; const c = 1.05 + R() * .55; u.m.setColorAt(i, col.setRGB(c * (.93 + R() * .1), c * (.93 + R() * .1), c * (.93 + R() * .1))); u.m.instanceColor.needsUpdate = true; return true; };
  const nasce = (u, vicino) => { const a = Math.floor(P.x / 80), b = Math.floor(P.y / 80), L = []; for(let i = a - 1; i <= a + 1; i++) for(let j = b - 1; j <= b + 1; j++) { const q = GR.get(i * 100003 + j); if(q) for(let e = 0; e < q.length; e += 4) { const d = Math.hypot(q[e + 2] - P.x, q[e + 3] - P.y); if(d > (vicino ? 9 : 45) && d < 115 && R() < VIE[q[e]].m) L.push(e, q); } } if(!L.length) return false;
    const e = (R() * L.length / 2 | 0) * 2, q = L[e + 1], n = L[e]; u.v = VIE[q[n]]; u.s = clamp(q[n + 1] + R() * 8, .5, u.v.L - .5); u.dir = R() < .5 ? 1 : -1; u.vel = 1.05 + R() * .5; u.f = R() * 6; u.lat = u.dir * (.12 + R() * .2); u.sp = 0; u.h = null; u.z = null; u.fermo = 0; u.alt = .93 + R() * .13; if(!veste(u)) return false; u.on = true; return true; };
  const base = new THREE.Matrix4(), E = new THREE.Euler(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3();
  const via = u => { if(!u.m) return; u.m.setMatrixAt(u.k, NIENTE); u.m.instanceMatrix.needsUpdate = true; u.m.userData.posti[u.k] = null; u.m = null; };
  let primo = true, px = 1e9, py = 1e9; 
  function passo(dt) {
    if(!pronto) return;
    dt = Math.min(dt, .06); const h = ora(), quanti = Math.round(N * (h >= 7 && h < 20 ? 1 : h >= 20 && h < 23 ? .55 : .25) * (W.kind === 'pioggia' ? .4 : 1)); const salto = Math.hypot(P.x - px, P.y - py) > 60; px = P.x; py = P.y; if(salto) { primo = true; for(const u of U) if(u.on) { u.on = false; via(u); } }
    let nuovi = 0; for(const u of U) { if(!u.on) { if(u.i < quanti && (primo || nuovi < 1) && nasce(u, primo)) nuovi++; else continue; }
      punto(u.v, u.s, o); const X = o.x + o.dy * u.lat, Y = o.y - o.dx * u.lat, d = Math.hypot(X - P.x, Y - P.y); if(d > 135 || (u.i >= quanti && d > 60)) { u.on = false; via(u); continue; }
      // la sirena fa fermare e voltare; se il mezzo arriva addosso ci si scansa
      const guarda = G.sirenOn && G.state !== 'menu' && d < 24 && Math.abs(P.speed) > 3; let v = u.vel * (guarda ? 0 : 1); if(d < 5.2 && Math.abs(P.speed) > .5) { const nx = (X - P.x) / (d || 1), ny = (Y - P.y) / (d || 1); u.fx = (u.fx || 0) + nx * dt * 9; u.fy = (u.fy || 0) + ny * dt * 9; v = 2.4; } else { u.fx = (u.fx || 0) * (1 - Math.min(1, dt * .8)); u.fy = (u.fy || 0) * (1 - Math.min(1, dt * .8)); }
      { const q = Math.hypot(u.fx, u.fy); if(q > 4.5) { u.fx *= 4.5 / q; u.fy *= 4.5 / q; } }
      u.sp += (v - u.sp) * Math.min(1, dt * 4); u.s += u.sp * u.dir * dt; if(u.s < .4) { u.s = .4; u.dir = 1; u.lat = Math.abs(u.lat); } else if(u.s > u.v.L - .4) { u.s = u.v.L - .4; u.dir = -1; u.lat = -Math.abs(u.lat); }
      u.f += u.sp * dt * 4.75; let th = Math.atan2(-o.dx * u.dir, o.dy * u.dir); if(guarda) th = Math.atan2(-(P.x - X), P.y - Y); if(u.h == null) u.h = th; { let q = th - u.h; while(q > PI) q -= 2 * PI; while(q < -PI) q += 2 * PI; u.h += q * Math.min(1, dt * 5); }
      const x = X + u.fx, y = Y + u.fy, zt = floorAt(x, y, (u.z ?? 1e4)).z; u.z = u.z == null ? zt : u.z + (zt - u.z) * Math.min(1, dt * 10);
      const am = clamp(u.sp / 1.25, 0, 1.5), bob = Math.abs(Math.cos(u.f)) * .022 * am - .012 * am; base.compose(V.set(x, u.z + bob, -y), Q.setFromEuler(E.set(0, u.h, 0)), S.set(u.alt, u.alt, u.alt)); u.m.setMatrixAt(u.k, base); u.m.userData.fa.setXY(u.k, u.f, am); u.x = x; u.y = y;
    }
    primo = false; for(const m of IM) { m.instanceMatrix.needsUpdate = true; m.userData.fa.needsUpdate = true; }
  }
  return { g, passo, U, vie: VIE.length };
}
