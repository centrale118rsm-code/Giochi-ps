// Codice Rosso · motore grafico "PlayStation 1" (Mat 28/12)
// File a parte, caricato dal Simulatore (codice.js). Fa sembrare il gioco un titolo PS1 senza toccare la guida:
//  · immagine disegnata a bassa risoluzione (~240 righe) e ingrandita a pixel netti
//  · vertici agganciati alla griglia dei pixel (i poligoni "tremano" come sulla PS1)
//  · texture senza filtro (pixel netti); niente texture affini: sui prati da 25 m le deformavano troppo (Mat 28/12)
//  · colori a 15 bit (32 livelli per canale) con retinatura ordinata 4×4
//  · nebbia e orizzonte più vicini, come allora
// Si accende e si spegne al volo (uniform condivisi: niente ricompilazione dei materiali).

const ROWS = 330;            // righe dell'immagine interna (Mat 28/12: a 240 era troppo sgranata sul telefono)

export function ps1Install(THREE, { renderer, scene, camera, canvas }) {
  const U = { uPS1: { value: 0 }, uRes: { value: new THREE.Vector2(320, 240) } };
  const done = new WeakSet(), texDone = new WeakMap();
  let on = false, base = renderer.getPixelRatio();

  function patch(m) {
    if (done.has(m)) return; done.add(m);
    if (m.userData.noPs1) return;   // cartelli e targhe: restano nitidi e fermi
    if (!(m.isMeshLambertMaterial || m.isMeshBasicMaterial || m.isMeshPhongMaterial || m.isMeshStandardMaterial)) return;
    const prev = m.onBeforeCompile;
    m.onBeforeCompile = (sh, r) => {
      if (prev) prev(sh, r);
      sh.uniforms.uPS1 = U.uPS1; sh.uniforms.uRes = U.uRes;
      sh.vertexShader = 'uniform float uPS1;\nuniform vec2 uRes;\nvarying float vPsW;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
        vPsW = 1.0;
        if (uPS1 > 0.5 && gl_Position.w > 0.0) {
          vec2 psH = uRes * 0.5;
          vec2 ndc = gl_Position.xy / gl_Position.w;
          gl_Position.xy = floor(ndc * psH + 0.5) / psH * gl_Position.w;
        }`);
      sh.fragmentShader = 'uniform float uPS1;\nvarying float vPsW;\n' +
        'float psBayer(vec2 p){ int x=int(mod(p.x,4.0)), y=int(mod(p.y,4.0)); int i=x+y*4;\n' +
        ' float m[16]=float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.); return m[i]/16.0; }\n' +
        sh.fragmentShader
          .replace('#include <map_fragment>', `#ifdef USE_MAP
              vec4 sampledDiffuseColor = texture2D( map, vMapUv / vPsW );
              diffuseColor *= sampledDiffuseColor;
            #endif`)
          .replace('#include <dithering_fragment>', `#include <dithering_fragment>
            if (uPS1 > 0.5) gl_FragColor.rgb = floor(clamp(gl_FragColor.rgb, 0.0, 1.0) * 31.0 + 0.5 + (psBayer(gl_FragCoord.xy) - 0.5) * 0.6) / 31.0;`);
    };
    // three.js riconosce gli shader dal testo di onBeforeCompile: qui è uguale per tutti, quindi va aggiunto quello di prima,
    // altrimenti due materiali diversi finiscono con lo stesso disegno (banchine a righe nella grafica PS3)
    const chiave = prev ? prev.toString() + (m.defines ? JSON.stringify(m.defines) : '') : ''; m.customProgramCacheKey = () => 'ps1' + chiave;
    m.needsUpdate = true;
  }
  function tex(t) {
    if (!t || !t.isTexture || t.userData.keep) return;
    if (texDone.get(t) === on) return; texDone.set(t, on);
    if (on) { t.userData.psMag = t.userData.psMag ?? t.magFilter; t.userData.psMin = t.userData.psMin ?? t.minFilter; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.anisotropy = 1; }
    else if (t.userData.psMag != null) { t.magFilter = t.userData.psMag; t.minFilter = t.userData.psMin; }
    t.needsUpdate = true;
  }
  function sweep() {
    scene.traverse(o => { const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : null; if (!ms) return;
      for (const m of ms) { patch(m); tex(m.map); tex(m.emissiveMap); } });
    if (scene.background && scene.background.isTexture) tex(scene.background);
  }
  function size() {
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
    const pr = on ? Math.min(base, ROWS / Math.min(w, h)) : base;
    if (Math.abs(renderer.getPixelRatio() - pr) > 1e-4) { renderer.setPixelRatio(pr); renderer.setSize(w, h, false); }
    const v = new THREE.Vector2(); renderer.getDrawingBufferSize(v); U.uRes.value.copy(v);
    canvas.style.imageRendering = on ? 'pixelated' : '';
  }
  let sweepT = 0;
  const api = {
    get on() { return on; },
    set(v) { on = !!v; U.uPS1.value = on ? 1 : 0; size(); sweep(); camera.far = on ? 360 : 700; camera.updateProjectionMatrix(); },
    resize: size,
    frame(dt) {
      sweepT -= dt; if (sweepT <= 0) { sweepT = 1; sweep(); }   // auto, persone e texture nuove
      if (on && scene.fog) { scene.fog.near = Math.min(scene.fog.near, 45); scene.fog.far = Math.min(scene.fog.far, 330); }
    }
  };
  base = renderer.getPixelRatio();
  return api;
}
