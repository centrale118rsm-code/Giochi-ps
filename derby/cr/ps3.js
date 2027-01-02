// ═══ Codice Rosso · grafica PS3 (Mat 29/12) ═══
// File a parte come ps1.js: veste il Simulatore con la grafica di PSRally senza toccare guida, strade e urti.
// Cielo con nuvole e sole veri, ombre, asfalto e prato rifatti, alberi veri, auto con carrozzeria e riflessi,
// panorama fino al Titano, ambulanza e abitacolo di PSRally, bagliori e scia di velocità (lente.js).
// Si accende e si spegne al volo: i pezzi vecchi restano al loro posto, solo nascosti (layers), per PS1 e grafica leggera.
import { lente } from '../rally/lente.js?v=20';
import { officina, MEZZI } from '../rally/mezzo.js?v=20';
import { effetti } from '../rally/effetti.js?v=11';

const PI = Math.PI, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const vn = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, r = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); }, su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v); return lerp(lerp(r(i, j), r(i + 1, j), su), lerp(r(i, j + 1), r(i + 1, j + 1), su), sv); };
const bosco = (x, z) => vn(x * .012 + 7, z * .012 + 3) * .65 + vn(x * .04, z * .04) * .35;

// ── immagini: quasi tutte già di PSRally ──
export async function carica(THREE, aniso) {
  const TX = {}, L = new THREE.TextureLoader(), lin = { nuvole: 1 };
  const U = { prato: 'rally/prato', roccia: 'rally/roccia', ghiaia: 'rally/ghiaia', nuvole: 'rally/nuvole', alberi: 'rally/alberi', asfalto: 'cr/asfalto', abit: 'rally/abitacolo', volante: 'rally/volante', braccia: 'rally/braccia', leva: 'rally/leva', ambRu: 'rally/amb-ruota', ambL: 'amb/left', ambR: 'amb/right', ambF: 'amb/front', ambB: 'amb/rear' };
  await Promise.all(Object.entries(U).map(async ([k, u]) => {
    const t = await L.loadAsync(u + '.webp?v=' + (u.startsWith('amb/') ? 2 : u.startsWith('cr/') ? 1 : k === 'braccia' ? 12 : 5)); TX[k] = t;
    if(!lin[k]) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso;
    if(['prato', 'roccia', 'ghiaia', 'nuvole', 'asfalto'].includes(k)) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  }));
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  TX.glow = new THREE.CanvasTexture(c); return TX;
}

// ── l'aria secondo l'altezza vera del sole (gradi): notte, crepuscolo, sole basso, mattina, mezzogiorno ──
const ARIA = [
  { d: -9, sole: 0x9db8ff, solI: .85, su: 0x071022, giu: 0x1c2a45, amb: 0x7088bc, terra: 0x2a2e38, ambI: 1.0, neb: 0x131d30, nebD: .00062, nuv: .42, luce: .32 },
  { d: -2, sole: 0xc8a0a0, solI: .8, su: 0x22365f, giu: 0xb87860, amb: 0x8a98c0, terra: 0x3c3438, ambI: 1.05, neb: 0x6b6270, nebD: .00052, nuv: .5, luce: .5 },
  { d: 6, sole: 0xffa860, solI: 2.7, su: 0x3f669e, giu: 0xf2bb88, amb: 0xaebbd6, terra: 0x6d5540, ambI: 1.15, neb: 0xd6b698, nebD: .00036, nuv: .5, luce: .92 },
  { d: 20, sole: 0xffe2b4, solI: 3.2, su: 0x3f7cbe, giu: 0xd3dee6, amb: 0xbfd2e6, terra: 0x7a6a4c, ambI: 1.55, neb: 0xbfcfda, nebD: .00026, nuv: .52, luce: 1.02 },
  { d: 46, sole: 0xfff3dc, solI: 3.7, su: 0x2f74c4, giu: 0xcfe2ee, amb: 0xc4dcf4, terra: 0x8f7f5c, ambI: 1.6, neb: 0xc6d9e6, nebD: .00022, nuv: .4, luce: 1.1 },
];

export function ps3Install(THREE, TX, C) {
  const { renderer: REN, scene, camera, canvas, cars, amb, P, G, W: METEO, DN, hemi, sun, sky, rain, GH, roadClear, surfZ, floorAt, inBuild, inLot, NET, inCab } = C;
  let on = false, T = 0, basso = false;
  const gruppo = new THREE.Group(); gruppo.visible = false; scene.add(gruppo); scene.add(sun.target);
  const col = h => new THREE.Color(h), tela = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

  // ══ luci e nebbia condivise da tutti i materiali ══
  const U = { uT: { value: 0 }, uSole: { value: new THREE.Vector3(0, 1, 0) }, uSoleC: { value: col(0) }, uSu: { value: col(0) }, uGiu: { value: col(0) }, uNeb: { value: col(0) }, uNebD: { value: .0003 }, uLuce: { value: col(0) }, uNuv: { value: TX.nuvole }, uCop: { value: .5 }, uNotte: { value: 0 }, uFin: { value: 0 }, uBag: { value: 0 }, uPio: { value: 0 }, uFaro: { value: new THREE.Vector3() }, uFaroD: { value: new THREE.Vector3(0, 0, -1) } };
  const NEB = new THREE.FogExp2(0xffffff, .0003), VECCHIA = scene.fog, SFONDO = scene.background;
  const NEB_V = 'varying float vDist;', NEB_F = 'uniform vec3 uNeb; uniform float uNebD; varying float vDist; vec3 neb(vec3 c){ float f=1.-exp(-uNebD*uNebD*vDist*vDist); return mix(c,uNeb,f); }';
  const FARO = 'uniform vec3 uFaro; uniform vec3 uFaroD; uniform float uNotte; float faro(vec3 p){ if(uNotte<.05) return 0.; vec3 d=p-uFaro; float l=length(d); return uNotte*smoothstep(.80,.97,dot(d/l,uFaroD))*22./(8.+l*.55+l*l*.012); }';
  const FINE = '\n#include <tonemapping_fragment>\n\n#include <colorspace_fragment>\n';
  const CIEL = 'uniform vec3 uSole,uSoleC,uSu,uGiu; uniform float uCop; vec3 ciel(vec3 d){ float h=max(d.y,0.); vec3 c=mix(uGiu,uSu,1.-exp(-h*3.4)); float s=max(dot(d,uSole),0.); c+=uSoleC*(pow(s,9.)*.18+pow(s,220.)*.9); return c; }';
  const sh = o => { const m = new THREE.ShaderMaterial(o); for(const k in U) if(!(k in m.uniforms)) m.uniforms[k] = U[k]; return m; };

  // ══ materiali: asfalto, prato, muri, tetti ══
  const POS_V = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP; varying vec3 vNN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=(modelMatrix*vec4(position,1.)).xyz; vNN=normalize(mat3(modelMatrix)*normal);'); };
  const TESTA = `#include <common>
    varying vec3 vP; varying vec3 vNN; uniform sampler2D tA,tB,tC,uNuv; uniform float uBag,uPio,uFin; ${CIEL} vec3 lucido=vec3(0.);
    vec3 du(sampler2D t, vec2 p, float n){ return mix(texture2D(t,p).rgb, texture2D(t,p.yx*.37+.31).rgb, n); }`;
  // rilievo ricavato dal disegno, solo da vicino
  const RILIEVO = k => `#include <normal_fragment_maps>
    { float hh=dot(diffuseColor.rgb,vec3(.33)), vic=clamp(1.-length(vViewPosition)/38.,0.,1.); vec3 pp=-vViewPosition, dx=dFdx(pp), dy=dFdy(pp), r1=cross(dy,normal), r2=cross(normal,dx); float dt=dot(dx,r1); vec2 dh=clamp(vec2(dFdx(hh),dFdy(hh))*${k}*vic,-.02,.02); normal=normalize(abs(dt)*normal-sign(dt)*(dh.x*r1+dh.y*r2)); }`;
  const morbido = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', '{ float lm=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b)); if(lm>.45) outgoingLight*=(.45+(lm-.45)/(1.+(lm-.45)*2.2))/lm; }\n#include <opaque_fragment>'); };
  const uscita = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight+=lucido;\n#include <opaque_fragment>'); };
  const FAB = {
    strada: riga => { const m = new THREE.MeshLambertMaterial({ map: TX.asfalto, side: riga ? THREE.FrontSide : THREE.DoubleSide }); m.defines = { RIGA: riga ? 1 : 0 };
      m.onBeforeCompile = s => { Object.assign(s.uniforms, U, { tA: { value: TX.asfalto }, tB: { value: TX.ghiaia }, tC: { value: TX.roccia } }); POS_V(s); if(riga) s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aCop; varying float vCop;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCop=aCop;');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', TESTA + (riga ? '\nvarying float vCop;' : '')).replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n{ vec3 su=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz); if(dot(normal,su)<0.) normal=-normal; normal=normalize(normal+su*.25); }').replace('#include <map_fragment>', `
          vec2 w=vP.xz; float n1=texture2D(uNuv,w*.021).r, n2=texture2D(uNuv,w*.13+.4).r, n4=texture2D(uNuv,w*.55).r, nm=smoothstep(.35,.6,n1);
          vec3 a=du(tA,w*.23,nm*.6); float l=dot(a,vec3(.33)); a=mix(vec3(l),a,.15)*vec3(1.62,1.52,1.38); a*=.80+.40*n1; a*=.88+.24*n2;
          a=mix(a,a*.62,smoothstep(.53,.57,texture2D(uNuv,w*vec2(.031,.043)+.7).r)*.55);
          float cr=1.-smoothstep(.004,.016,abs(texture2D(uNuv,w*.085+.2).r-.44)); a*=1.-.55*cr*smoothstep(.45,.6,n1);
          float m=0.;
          #if RIGA==1
            vec4 t=texture2D(map,vMapUv); m=smoothstep(.42,.62,min(t.r,min(t.g,t.b))); m*=.55+.45*smoothstep(.28,.5,n4); float cop=1.-smoothstep(.25,.6,vCop); m*=cop;
            float e=min(vMapUv.x,1.-vMapUv.x); float sp=1.-smoothstep(.0,.055,e+(n2-.5)*.06); a=mix(a,du(tB,w*.33,nm)*vec3(.62,.58,.52),sp*.75*cop);
            float ru=abs(abs(vMapUv.x-.5)*4.-1.); a*=1.-.13*smoothstep(.62,.3,abs(ru-.42)*2.);
          #endif
          vec3 co=mix(a,vec3(.80,.79,.74)*(.8+.3*n2),m);
          float poz=smoothstep(.50,.62,n1*.62+n2*.45); float bg=uBag*(.42+.58*poz); co*=1.-.50*bg*(1.-m*.5);
          vec3 V=normalize(vP-cameraPosition); vec3 Nn=normalize(vec3((n4-.5)*mix(.16,.03,poz),1.,(n2-.5)*mix(.16,.03,poz))); vec3 rf=reflect(V,Nn); rf.y=abs(rf.y); float fr=pow(1.-max(dot(-V,Nn),0.),4.);
          lucido=ciel(rf)*(bg*(fr*.80+.04)+(1.-uBag)*fr*.10);
          diffuseColor.rgb=co;`).replace('#include <normal_fragment_maps>', RILIEVO('.16')); uscita(s); }; return m; },
    prato: () => { const m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
      m.onBeforeCompile = s => { Object.assign(s.uniforms, U, { uRect: C.TER ? C.TER.rect : { value: new THREE.Vector4() }, tA: { value: TX.prato }, tB: { value: TX.roccia }, tC: { value: TX.ghiaia } }); POS_V(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aB; varying vec2 vB;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvB=aB;');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', TESTA + '\nuniform vec4 uRect; varying vec2 vB;').replace('#include <map_fragment>', `
          if(vB.y<.5&&vP.x>uRect.x&&vP.z>uRect.y&&vP.x<uRect.z&&vP.z<uRect.w) discard;
          vec2 w=vP.xz; float n1=texture2D(uNuv,w*.021).r, n2=texture2D(uNuv,w*.13+.4).r, n3=texture2D(uNuv,w*.0043).r, nm=smoothstep(.35,.6,n1);
          vec3 er=du(tA,w*.16,nm)*vec3(.92,.97,.72); er=mix(er,er.ggg*vec3(1.42,1.16,.62),.30*smoothstep(.25,.7,n3)+.07*n2); er*=.72+.62*n3;
          float rip=1.-abs(normalize(vNN).y); vec3 ro=du(tB,vec2(abs(vNN.x)>abs(vNN.z)?w.y:w.x,vP.y*1.4)*.13,nm)*vec3(.95,.9,.8);
          vec3 co=mix(er,ro,smoothstep(.24,.44,rip+(n2-.5)*.12));
          if(vB.y>.5){ float n4=texture2D(uNuv,w*.6).r; float bo=1.-smoothstep(.10,.95,vB.x+(n2-.5)*1.5+(n4-.5)*.9); vec3 gh=mix(du(tC,w*.42,.3)*vec3(.62,.56,.46),vec3(.20,.165,.115),.45)*(.8+.4*n1); co=mix(co,gh,bo*.8); co*=1.-.22*(1.-smoothstep(0.,.5,abs(vB.x))); }
          diffuseColor.rgb=co*(1.-.24*uPio);`).replace('#include <normal_fragment_maps>', RILIEVO('.20')); uscita(s); }; return m; },
    banchina: () => { const m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, map: TX.ghiaia });
      m.onBeforeCompile = s => { Object.assign(s.uniforms, U, { tA: { value: TX.ghiaia }, tB: { value: TX.prato }, tC: { value: TX.roccia } }); POS_V(s);
        s.fragmentShader = s.fragmentShader.replace('#include <common>', TESTA).replace('#include <map_fragment>', `
          vec2 w=vP.xz; float n1=texture2D(uNuv,w*.021).r, n2=texture2D(uNuv,w*.13+.4).r, n4=texture2D(uNuv,w*.6).r; if(vMapUv.x+(n2-.5)*1.1+(n4-.5)*.6>.86) discard;
          diffuseColor.rgb=mix(du(tA,w*.30,.3)*vec3(.74,.68,.58),du(tB,w*.16,.3)*vec3(.8,.82,.6),smoothstep(.2,.8,vMapUv.x+(n4-.5)))*(.75+.45*n1)*(1.-.3*uPio);`).replace('#include <normal_fragment_maps>', RILIEVO('.20')); uscita(s); }; return m; },
    muro: o => { const m = new THREE.MeshLambertMaterial({ map: o.map, vertexColors: true, side: THREE.DoubleSide, emissive: 0xffffff });
      m.onBeforeCompile = s => { Object.assign(s.uniforms, U, { tA: { value: TX.nuvole }, tB: { value: TX.nuvole }, tC: { value: TX.nuvole } }); POS_V(s);
        s.fragmentShader = s.fragmentShader.replace('#include <common>', TESTA).replace('#include <color_fragment>', `#include <color_fragment>
          float n1=texture2D(uNuv,vec2(vP.x+vP.z,vP.y)*vec2(.05,.09)).r; float sc=dot(diffuseColor.rgb,vec3(.33)); diffuseColor.rgb*=.80+.40*n1;
          { vec3 V=normalize(vP-cameraPosition), N=normalize(vNN); if(dot(N,V)>0.) N=-N; vec3 rf=reflect(V,N); float ve=smoothstep(.055,.018,sc); float fr=.10+.65*pow(1.-max(dot(-V,N),0.),3.); lucido=ciel(rf)*ve*fr*.75; }`)
          .replace('#include <emissivemap_fragment>', `{ vec2 q=vMapUv*4., qi=floor(q), qf=fract(q); float hs=fract(sin(dot(qi+floor(vP.xz/18.),vec2(12.98,78.23)))*43758.5); float fi=smoothstep(.34,.38,qf.x)*smoothstep(.70,.66,qf.x)*smoothstep(.26,.30,qf.y)*smoothstep(.76,.72,qf.y); totalEmissiveRadiance=mix(vec3(1.,.62,.26),vec3(.75,.85,1.),step(.93,hs))*fi*step(.60,hs)*(.35+hs*.65)*uFin; }`); uscita(s); if(C.DN) morbido(s); }; return m; },
    tetto: o => { const m = new THREE.MeshLambertMaterial({ map: o.map, vertexColors: true, side: THREE.DoubleSide });
      m.onBeforeCompile = s => { Object.assign(s.uniforms, U, { tA: { value: TX.nuvole }, tB: { value: TX.nuvole }, tC: { value: TX.nuvole } }); POS_V(s);
        s.fragmentShader = s.fragmentShader.replace('#include <common>', TESTA).replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=(.62+.75*texture2D(uNuv,vP.xz*.045).r)*(1.-.25*uPio);').replace('#include <normal_fragment_maps>', RILIEVO('.18')); uscita(s); }; return m; },
  };
  // ogni pezzo di mondo segnato in codice.js (userData.ps3) prende il suo materiale nuovo; quello vecchio resta da parte
  const COP = new Map(), NUOVI = new Map(), PEZZI = [], TESS = [], QUANTO = { r: 950, j: 950, s: 950, g: 1000, b: 420, c: 1500 };
  function materiali() {
    scene.traverse(o => { if(!o.isMesh || o.userData.ps3m) return; const v = o.material, k = v && v.userData && v.userData.ps3; if(!k) return;
      if(!NUOVI.has(v)) NUOVI.set(v, k === 'strada' ? FAB.strada(true) : k === 'incrocio' ? FAB.strada(false) : FAB[k](v));
      if(k === 'strada' && !o.geometry.attributes.aCop) { const q = o.geometry.attributes.position; if(!COP.has(q)) { const a = new Float32Array(q.count); for(let i = 0; i < q.count; i++) a[i] = roadClear(q.getX(i), -q.getZ(i)) < -.45 ? 1 : 0; COP.set(q, new THREE.BufferAttribute(a, 1)); } o.geometry.setAttribute('aCop', COP.get(q)); }   // bordo dentro un'altra strada: niente riga
      o.userData.ps3m = { v, n: NUOVI.get(v) }; PEZZI.push(o); if(o.userData.kind) TESS.push(o); if(!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); });
  }
  const mappe = () => NUOVI.forEach((n, v) => { const k = v.userData.ps3; if((k === 'strada' || k === 'muro' || k === 'tetto') && n.map !== v.map) { n.map = v.map; n.needsUpdate = true; } });

  // ══ cielo ══
  const cielo = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 20), sh({ side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: {}, vertexShader: 'varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
    fragmentShader: `varying vec3 vD; uniform sampler2D uNuv; uniform float uT,uNotte; uniform vec3 uNeb; ${CIEL}
      float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
      void main(){ vec3 d=normalize(vD); vec3 c=ciel(d); float h=max(d.y,0.);
        if(uNotte>.05){ vec2 g=vec2(atan(d.z,d.x)*60.,d.y*95.); vec2 id=floor(g); float r=h21(id); vec2 f=fract(g)-.5; c+=uNotte*vec3(.9,.95,1.1)*step(.982,r)*smoothstep(.22,.0,length(f))*(.6+.4*sin(uT*3.+r*90.))*smoothstep(.03,.25,h); float mo=dot(d,uSole); c+=uNotte*(vec3(1.5,1.55,1.6)*smoothstep(.99955,.9997,mo)+vec3(.12,.15,.22)*pow(max(mo,0.),90.)); }
        else c+=uSoleC*3.*smoothstep(.99935,.9996,dot(d,uSole));
        vec2 u=d.xz/(d.y+.16); float a=texture2D(uNuv,u*.10+uT*.0016).r, b=texture2D(uNuv,u*.27+vec2(.3,uT*.0024)).r; float k=a*.7+b*.38; float q=smoothstep(1.02-uCop,1.32-uCop,k+.12); float omb=smoothstep(.2,.95,k-texture2D(uNuv,(u+uSole.xz*.25)*.10+uT*.0016).r*.55);
        vec3 nu=mix(uSoleC*.92+uSu*.25,uSu*.45+uGiu*.42,omb); nu=mix(nu,uSoleC*1.5,pow(max(dot(d,uSole),0.),14.)*.5); nu=mix(nu,uGiu*.8,uNotte); c=mix(c,nu,q*smoothstep(.0,.16,h)*.93); c=mix(uNeb,c,smoothstep(-.02,.16,d.y)); gl_FragColor=vec4(c,1.); ${FINE} }` }));
  cielo.frustumCulled = false; cielo.renderOrder = -10; gruppo.add(cielo);

  // ══ San Marino intera sullo sfondo (100 m), col Titano e le Tre Torri; da vicino lascia il posto al terreno vero ══
  const Q = C.QUOTE;
  if(Q) { const S = 4, w = Math.floor((Q.w - 1) / S), h = Math.floor((Q.h - 1) / S), p = [], c = [], ix = [], k0 = new THREE.Color(), qz = (i, j) => Q.z[clamp(j * S, 0, Q.h - 1) * Q.w + clamp(i * S, 0, Q.w - 1)] - C.ZB;
    for(let j = 0; j <= h; j++) for(let i = 0; i <= w; i++) { const x = Q.x0 + i * S * Q.d, z = -(Q.y1 - j * S * Q.d); p.push(x, qz(i, j), z); const rip = Math.hypot(qz(Math.min(w, i + 1), j) - qz(Math.max(0, i - 1), j), qz(i, Math.min(h, j + 1)) - qz(i, Math.max(0, j - 1))) / (2 * S * Q.d), f = vn((x + z * .3) * .0042, (z - x * .2) * .0042), bo = bosco(x, z);
      if(rip > .55) k0.setRGB(.40, .37, .32); else if(bo > .52) k0.setRGB(.075, .115, .045); else if(f < .4) k0.setRGB(.17, .21, .08); else if(f < .62) k0.setRGB(.27, .25, .12); else k0.setRGB(.13, .19, .065); const k = .85 + .3 * vn(x * .02, z * .02); c.push(k0.r * k, k0.g * k, k0.b * k); }
    for(let j = 0; j < h; j++) for(let i = 0; i < w; i++) { const k = j * (w + 1) + i; ix.push(k, k + w + 1, k + 1, k + w + 2, k + 1, k + w + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals();
    const m = new THREE.MeshLambertMaterial({ vertexColors: true }); m.onBeforeCompile = s => { s.uniforms.uNuv = U.uNuv; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vR; varying vec2 vW2;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR=distance(position.xz,cameraPosition.xz); vW2=position.xz; transformed.y-=2.+16.*(1.-smoothstep(700.,1150.,vR));');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vR; varying vec2 vW2; uniform sampler2D uNuv;').replace('#include <color_fragment>', 'if(vR<640.) discard;\n#include <color_fragment>\nfloat q1=texture2D(uNuv,vW2*.0031).r, q2=texture2D(uNuv,vW2*.017).r; diffuseColor.rgb*=.45+.7*q1+.45*q2;'); };
    const e = new THREE.Mesh(g, m); e.frustumCulled = false; gruppo.add(e);
    // le Tre Torri sul crinale
    const B = { p: [], n: [], u: [] }, M = new THREE.Matrix4(), box = (w, h, d, x, y, z) => { const b = new THREE.BoxGeometry(w, h, d).toNonIndexed(), a = b.attributes; b.translate(x, y + h / 2, z); b.applyMatrix4(M); for(let i = 0; i < a.position.count; i++) { B.p.push(a.position.getX(i), a.position.getY(i), a.position.getZ(i)); B.n.push(a.normal.getX(i), a.normal.getY(i), a.normal.getZ(i)); B.u.push(a.uv.getX(i) * w / 9, a.uv.getY(i) * h / 9); } };
    const merli = (w, d, y, x = 0, z = 0) => { for(let a = -w / 2 + .7; a <= w / 2 - .6; a += 2.1) { box(1.1, 1.5, .7, x + a, y, z - d / 2 + .3); box(1.1, 1.5, .7, x + a, y, z + d / 2 - .3); } for(let a = -d / 2 + 2; a <= d / 2 - 1.6; a += 2.1) { box(.7, 1.5, 1.1, x - w / 2 + .3, y, z + a); box(.7, 1.5, 1.1, x + w / 2 - .3, y, z + a); } };
    for(const [x, y, t] of [[-900, -600, 0], [-725, -875, 1], [-650, -1125, 2]]) { M.compose(new THREE.Vector3(x, GH(x, y) - 4, -y), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), .45), new THREE.Vector3(1.4, 1.4, 1.4));
      if(t === 0) { box(34, 13, 26, 0, 0, 0); merli(34, 26, 13); box(11, 30, 11, 4, 0, -2); box(13, 2, 13, 4, 27, -2); merli(13, 13, 29, 4, -2); box(7, 20, 7, -13, 0, 8); } else if(t === 1) { box(22, 9, 16, 0, 0, 0); merli(22, 16, 9); box(10, 25, 9, -2, 0, 0); box(12, 2, 11, -2, 23, 0); merli(12, 11, 25, -2, 0); box(26, 5, 4, 20, 0, 0); } else { box(7.5, 25, 7.5, 0, 0, 0); box(9, 2, 9, 0, 23, 0); merli(9, 9, 25); } }
    const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(B.p, 3)); tg.setAttribute('normal', new THREE.Float32BufferAttribute(B.n, 3)); tg.setAttribute('uv', new THREE.Float32BufferAttribute(B.u, 2));
    const pm = new THREE.MeshLambertMaterial({ map: TX.roccia, color: 0xe8dcc4 }); pm.onBeforeCompile = s => { s.uniforms.uFin = U.uFin; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uFin;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.66,.3)*uFin*.7;'); }; gruppo.add(new THREE.Mesh(tg, pm)); }

  // ══ banchina di terra e ghiaia tra asfalto e prato ══
  for(const m of C.bordiM || []) TESS.push(m);
  if(!C.TER) { const S = C.bordi, p = [], u = [], ix = []; for(let q = 0, prima = [-1, -1]; q < S.length; q += 8) { const i = S[q], x = S[q + 1], y = S[q + 2], mx = S[q + 3], my = S[q + 4], hw = S[q + 5], z = S[q + 6]; if(!i) prima = [-1, -1];
      [-1, 1].forEach((sd, k) => { const D = hw + 1.5, X = x + mx * D * sd, Y = y + my * D * sd; if(S[q + 7] || roadClear(X, Y) < .9) { prima[k] = -1; return; } const n = p.length / 3, g = Math.max(GH(X, Y) + .03, z - 1.0); if(g > z + .5) { prima[k] = -1; return; } p.push(x + mx * (hw - .15) * sd, z + .012, -(y + my * (hw - .15) * sd), X, g, -Y); u.push(0, 0, 1, 0); if(prima[k] >= 0) { const a = prima[k]; if(sd > 0) ix.push(a, a + 1, n, n, a + 1, n + 1); else ix.push(a, n, a + 1, n, n + 1, a + 1); } prima[k] = n; }); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); g.computeVertexNormals();
    C.addTiles(g, FAB.banchina(), 'b', gruppo).forEach(m => { m.receiveShadow = true; TESS.push(m); }); }

  // ══ alberi, siepi ed erba: sagome vere che guardano chi guida, con la loro ombra ══
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0], 3)); pg.setIndex([0, 1, 2, 0, 2, 3]);
  const sagomaM = (tex, nc, nr, o) => sh({ side: THREE.DoubleSide, uniforms: { tM: { value: tex } }, vertexShader: `attribute vec4 aP; attribute vec3 aQ; varying vec2 vU; varying float vC; varying vec3 vW; uniform float uT; ${NEB_V} void main(){ vec3 c=aP.xyz; vec2 f=normalize(cameraPosition.xz-c.xz); vec3 r=vec3(f.y,0.,-f.x); float w=${o.vento.toFixed(3)}*position.y*position.y*sin(uT*1.7+c.x*.3+c.z*.21); vec3 p=c+r*(position.x*aP.w+w)+vec3(0.,position.y*aQ.x,0.); vW=p; vC=aQ.z*(.72+.34*position.y); float t=aQ.y; vU=(vec2(mod(t,${nc}.),${nr - 1}.-floor(t/${nc}.))+vec2(position.x+.5,position.y))/vec2(${nc}.,${nr}.); vec4 q=viewMatrix*vec4(p,1.); vDist=-q.z; gl_Position=projectionMatrix*q; }`,
    fragmentShader: `uniform sampler2D tM; uniform vec3 uLuce; varying vec2 vU; varying float vC; varying vec3 vW; ${NEB_F} ${FARO} void main(){ vec4 t=texture2D(tM,vU); if(t.a<${o.taglio}) discard; vec3 c=t.rgb*vC; c*=uLuce*${o.forza}+vec3(1.,.93,.8)*faro(vW)*.55; gl_FragColor=vec4(neb(c),1.); ${FINE} }` });
  const ombraM = (tex, nc, nr) => sh({ side: THREE.DoubleSide, uniforms: { tM: { value: tex } }, vertexShader: `attribute vec4 aP; attribute vec3 aQ; varying vec2 vU; uniform vec3 uSole; void main(){ vec3 c=aP.xyz; vec2 f=normalize(uSole.xz); vec3 r=vec3(f.y,0.,-f.x); vec3 p=c+r*position.x*aP.w+vec3(0.,position.y*aQ.x,0.); float t=aQ.y; vU=(vec2(mod(t,${nc}.),${nr - 1}.-floor(t/${nc}.))+vec2(position.x+.5,position.y))/vec2(${nc}.,${nr}.); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
    fragmentShader: '#include <common>\n#include <packing>\nuniform sampler2D tM; varying vec2 vU; void main(){ if(texture2D(tM,vU).a<.45) discard; gl_FragColor=packDepthToRGBA(gl_FragCoord.z); }' });
  { let seme = 118; const rnd = () => { seme = (seme * 16807) % 2147483647; return seme / 2147483647; }, rr = (a, b) => a + (b - a) * rnd(), A = [], TIPI = [9.5, 11, 10, 10.5, 8.8, 3.2, 2.3, 7], pianta = (x, y, z, t, k) => { const h = TIPI[t] * k; A.push({ x, y: y - .12, z, w: rnd() < .5 ? h : -h, h, t, c: rr(.8, 1.15) }); };
    for(const a of C.viali || []) pianta(a.x, a.z + .1, -a.y, a.t, a.k);
    for(const a of C.pines) pianta(a.x, a.y, a.z, rnd() < .42 ? 4 : rnd() < .4 ? 3 : [0, 1, 2, 7][rnd() * 4 | 0], a.s * .72 + .1);
    for(const a of C.bushes) pianta(a.x, a.y, a.z, rnd() < .75 ? 5 : 6, a.s * .8 + .1);
    // boschi e filari dietro la strada
    const o = {}; for(let k = 0; k < C.EN; k++) { const L = C.ELEN[k]; for(let s = rnd() * 14; s < L; s += rr(5, 17)) { C.at(2 * k, s, o); const sd = rnd() < .5 ? 1 : -1, d = 11 + rnd() ** 1.4 * 95, x = o.x + o.hy * d * sd, y = o.y - o.hx * d * sd, b = bosco(x, -y); if(b < .47 && rnd() < .72) continue; if(roadClear(x, y) < 5.5 || inBuild(x, y, 3) || inLot(x, y) || Math.hypot(x - C.PS_POS.cx, y - C.PS_POS.cy) < 28) continue; pianta(x, GH(x, y), -y, b > .5 ? [0, 1, 1, 7, 0, 3][rnd() * 6 | 0] : rnd() < .45 ? 5 : rnd() < .5 ? 4 : [0, 2, 7, 3][rnd() * 4 | 0], rr(.7, 1.2)); } }
    const M = sagomaM(TX.alberi, 4, 2, { vento: .10, forza: '1.65', taglio: '.42' }), O = ombraM(TX.alberi, 4, 2), B = new Map(); for(const a of A) { const k = Math.floor(a.x / 160) * 4096 + Math.floor(a.z / 160); (B.get(k) || B.set(k, []).get(k)).push(a); }
    for(const l of B.values()) { const g = new THREE.InstancedBufferGeometry(); g.index = pg.index; g.setAttribute('position', pg.attributes.position); const p = new Float32Array(l.length * 4), q = new Float32Array(l.length * 3); let cx = 0, cy = 0, cz = 0; l.forEach((a, i) => { p.set([a.x, a.y, a.z, a.w], i * 4); q.set([a.h, a.t, a.c], i * 3); cx += a.x; cy += a.y; cz += a.z; }); cx /= l.length; cy /= l.length; cz /= l.length; let R = 0; for(const a of l) R = Math.max(R, Math.hypot(a.x - cx, a.y - cy, a.z - cz) + a.h);
      g.setAttribute('aP', new THREE.InstancedBufferAttribute(p, 4)); g.setAttribute('aQ', new THREE.InstancedBufferAttribute(q, 3)); g.instanceCount = l.length; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(cx, cy, cz), R); const e = new THREE.Mesh(g, M); e.matrixAutoUpdate = false; e.castShadow = true; e.customDepthMaterial = O; e.userData.kind = 'c'; gruppo.add(e); TESS.push(e); }
  }
  // erba alta ai bordi: una riserva che si sposta con chi guida, a caselle da 16 m
  const ERBA = (() => { const N = 7, K = 60, n = N * N * K, p = new Float32Array(n * 4), q = new Float32Array(n * 3), ho = new Array(N * N).fill('');
    const TA = tela(512, 128, (x, w, h) => { for(let t = 0; t < 4; t++) for(let i = 0; i < 46; i++) { const cx = t * 128 + 64 + (Math.random() - .5) * 78, hh = (.35 + Math.random() * .6) * h, b = (Math.random() - .5) * 46, g = x.createLinearGradient(0, h, 0, h - hh), A = t === 3 ? ['#6d5a2c', '#cdb274'] : t === 2 ? ['#4a5426', '#a79a50'] : ['#33471c', Math.random() > .5 ? '#7f9a44' : '#96a552']; g.addColorStop(0, A[0]); g.addColorStop(1, A[1]); x.fillStyle = g; x.beginPath(); x.moveTo(cx - 2.6, h); x.quadraticCurveTo(cx + b * .3, h - hh * .6, clamp(cx + b, t * 128 + 3, t * 128 + 125), h - hh); x.quadraticCurveTo(cx + b * .3 + 3, h - hh * .5, cx + 2.6, h); x.fill(); } });
    const g = new THREE.InstancedBufferGeometry(); g.index = pg.index; g.setAttribute('position', pg.attributes.position); const aP = new THREE.InstancedBufferAttribute(p, 4), aQ = new THREE.InstancedBufferAttribute(q, 3); g.setAttribute('aP', aP); g.setAttribute('aQ', aQ); g.instanceCount = n;
    const e = new THREE.Mesh(g, sagomaM(TA, 4, 1, { vento: .12, forza: '1.05', taglio: '.5' })); e.frustumCulled = false; gruppo.add(e);
    return { e, passo(X, Y) { const a0 = Math.floor(X / 16), b0 = Math.floor(Y / 16); let nuove = 0; for(let b = b0 - 3; b <= b0 + 3; b++) for(let a = a0 - 3; a <= a0 + 3; a++) { const c = ((b % N + N) % N) * N + (a % N + N) % N, k = a + '_' + b; if(ho[c] === k) continue; if(nuove >= 6 && ho[c] !== '' && Math.hypot(a - a0, b - b0) > 1.5) continue; ho[c] = k; nuove++; let s = Math.abs(a * 7919 + b * 104729) % 2147483646 + 1; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
        for(let i = 0; i < K; i++) { const x = (a + r()) * 16, y = (b + r()) * 16, d = roadClear(x, y), o = c * K + i, h = d > 1.95 && !(d > 14 && r() < .6) && !inLot(x, y) && !inBuild(x, y, .2) ? .26 + r() * .5 : 0; p.set([x, h ? surfZ(x, y) - .05 : -999, -y, h * 1.5], o * 4); q.set([h, r() < .3 ? 2 + (r() * 2 | 0) : r() * 2 | 0, .75 + r() * .4], o * 3); } } if(nuove) aP.needsUpdate = aQ.needsUpdate = true; } }; })();

  // ══ lampioni accesi ══
  { const n = C.heads.length, e = new THREE.InstancedMesh(new THREE.BoxGeometry(1.25, .07, .09), new THREE.MeshLambertMaterial({ color: 0x6a6f78 }), n), o = new THREE.Object3D(); C.heads.forEach((h, i) => { o.position.set((h.x + h.px) / 2, h.y + .02, (h.z + h.pz) / 2); o.rotation.y = -Math.atan2(h.z - h.pz, h.x - h.px); o.updateMatrix(); e.setMatrixAt(i, o.matrix); }); e.frustumCulled = false; gruppo.add(e); }
  const lamp = (() => { const g = new THREE.BufferGeometry(), p = new Float32Array(C.heads.length * 3); C.heads.forEach((h, i) => p.set([h.x, h.y - .1, h.z], i * 3)); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const e = new THREE.Points(g, new THREE.PointsMaterial({ map: TX.glow, color: 0xffc070, size: 4.2, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); e.frustumCulled = false; gruppo.add(e); return e; })();

  // ══ traffico: carrozzerie vere (sezioni lungo il profilo), vernice con riflessi, vetri, fari ══
  const RIF = f => `{ vec3 Nw=inverseTransformDirection(normal,viewMatrix), Vw=inverseTransformDirection(normalize(vViewPosition),viewMatrix); float nv=max(dot(Nw,Vw),0.); vec3 rf=reflect(-Vw,Nw); float h=max(rf.y,0.); float al=texture2D(uNuv,vec2(atan(rf.x,rf.z)*.55+(cameraPosition.x+cameraPosition.z)*.012,rf.y*.35)).r, nu=texture2D(uNuv,rf.xz/(h+.35)*.16+cameraPosition.xz*.0045).r;
      vec3 ci=mix(uGiu,uSu,1.-exp(-h*3.4)); ci=mix(ci,vec3(1.)*dot(uGiu,vec3(.4)),smoothstep(.45,.75,nu)*.7); ci=mix(uGiu*vec3(.16,.17,.10),ci,smoothstep(-.02,.05,rf.y-al*.30)); ci+=uSoleC*pow(max(dot(rf,uSole),0.),260.)*3.; float ve=smoothstep(.09,.02,dot(diffuseColor.rgb,vec3(.33)))*smoothstep(.62,.72,vO.y); outgoingLight=mix(outgoingLight,ci,clamp(${f}+.55*pow(1.-nv,5.)+ve*.26,0.,.8)); }
#include <opaque_fragment>`;
  const vernice = (map, c) => { const m = new THREE.MeshPhongMaterial({ map, color: c, shininess: 70, specular: 0x26282c }); m.onBeforeCompile = s => { for(const k of ['uSole', 'uSoleC', 'uSu', 'uGiu', 'uNuv', 'uFin']) s.uniforms[k] = U[k]; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;');
    // nel disegno il verde puro vuol dire «qui va la vernice»: tutto il resto (vetri, fari, targhe) tiene il suo colore
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vO; uniform vec3 uSole,uSoleC,uSu,uGiu; uniform sampler2D uNuv; uniform float uFin; float luceT=0.;').replace('#include <map_fragment>', 'vec4 t=texture2D(map,vMapUv); float mv=smoothstep(.25,.7,(t.g-max(t.r,t.b))/max(t.g,.03)); luceT=(1.-mv)*smoothstep(.55,.8,max(t.r,t.g))*step(vO.y,1.15); diffuseColor.rgb=mix(t.rgb,diffuse*t.g,mv);').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*luceT*uFin*1.6;').replace('#include <opaque_fragment>', RIF('.05')); }; return m; };
  const SAG = {   // profilo: z, tetto, sotto, mezza larghezza; vetri: inizio parabrezza, inizio e fine tetto, fine lunotto, cintura
    berlina: { alt: 1.45, Z: [-2.12, -2.04, -1.9, -1.5, -1.0, -.72, -.4, -.05, .35, .8, 1.15, 1.45, 1.75, 1.98, 2.08], T: [.62, .80, .88, .95, 1.0, 1.05, 1.26, 1.40, 1.45, 1.43, 1.34, 1.16, 1.06, 1.0, .84], W: [.70, .82, .87, .89, .90, .90, .90, .90, .90, .90, .90, .89, .87, .83, .74], v: [-.80, -.05, .80, 1.45, .96] },
    utilitaria: { alt: 1.52, Z: [-1.92, -1.86, -1.7, -1.35, -.95, -.6, -.3, .05, .5, 1.0, 1.35, 1.6, 1.8, 1.9, 1.94], T: [.66, .84, .93, 1.0, 1.06, 1.24, 1.42, 1.50, 1.52, 1.50, 1.45, 1.34, 1.08, .92, .70], W: [.70, .81, .86, .88, .89, .89, .89, .89, .89, .89, .89, .88, .86, .83, .76], v: [-.98, -.08, 1.30, 1.80, .99] },
    suv: { alt: 1.70, Z: [-2.15, -2.10, -1.95, -1.5, -1.05, -.7, -.35, .05, .6, 1.2, 1.65, 1.9, 2.05, 2.12, 2.16], T: [.74, .96, 1.05, 1.12, 1.17, 1.38, 1.58, 1.68, 1.70, 1.68, 1.62, 1.48, 1.18, 1.02, .78], W: [.74, .86, .91, .94, .95, .95, .95, .95, .95, .95, .95, .94, .92, .88, .80], v: [-1.08, -.05, 1.60, 2.05, 1.12] },
    furgone: { alt: 2.10, Z: [-2.42, -2.36, -2.2, -1.95, -1.7, -1.4, -1.1, -.7, 0, .8, 1.6, 2.1, 2.3, 2.38, 2.42], T: [.80, 1.04, 1.18, 1.28, 1.52, 1.84, 2.02, 2.08, 2.10, 2.10, 2.10, 2.08, 2.04, 1.90, 1.60], W: [.78, .90, .95, .98, .99, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, .99, .97, .94], v: [-1.98, -1.05, 2.0, 2.42, 1.26], chiuso: true },
    cabina: { alt: 2.75, Z: [-1.05, -1.02, -.96, -.88, -.8, -.7, -.55, -.35, -.1, .2, .5, .75, .92, 1.0, 1.03], T: [1.5, 1.9, 2.25, 2.48, 2.60, 2.66, 2.70, 2.73, 2.75, 2.75, 2.74, 2.72, 2.70, 2.6, 2.4], W: [1.02, 1.08, 1.12, 1.14, 1.15, 1.15, 1.15, 1.15, 1.15, 1.15, 1.15, 1.15, 1.14, 1.12, 1.08], v: [-1.06, -.80, .45, 9, 1.55], chiuso: true, dritta: true },
  };
  const interp = (S, A, z) => { const Z = S.Z; let i = 0; while(i < Z.length - 2 && z > Z[i + 1]) i++; return lerp(A[i], A[i + 1], clamp((z - Z[i]) / (Z[i + 1] - Z[i]), 0, 1)); };
  function carrozza(S) { const Z0 = S.Z[0], Z1 = S.Z[S.Z.length - 1], NZ = 34, NT = 22, V = S.v[4], zs = Array.from({ length: NZ }, (_, i) => lerp(Z0, Z1, i / (NZ - 1) - .04 * Math.sin(2 * PI * i / (NZ - 1)))), lar = (y, z) => interp(S, S.W, z) * (y < V ? 1 : lerp(1, S.dritta ? .97 : S.chiuso ? .90 : .74, Math.pow(clamp((y - V) / (S.alt - V), 0, 1), 1.15))) * (y < .42 ? .97 : 1);
    const pt = (i, j) => { const z = zs[clamp(i, 0, NZ - 1)], yT = interp(S, S.T, z), yB = S.dritta ? .62 : .26 + .12 * ss(Z0 + .5, Z0, z) + .14 * ss(Z1 - .5, Z1, z), a = clamp(j / NT, 0, 1), s = a < .5 ? -1 : 1, t = a < .5 ? a * 2 : 2 - a * 2, rr = Math.min(.11, (yT - yB) * .3); let x, y; if(t < .7) { y = yB + (yT - rr - yB) * t / .7; x = lar(y, z); } else { const q = (t - .7) / .3, w = lar(yT - rr, z), c = Math.min(1, q / .42); y = yT - rr + rr * Math.sin(c * PI / 2) + (q > .42 ? .02 * (q - .42) : 0); x = q < .42 ? w - rr * (1 - Math.cos(c * PI / 2)) : (w - rr) * (1 - (q - .42) / .58); } return [s * x, y, z]; };
    const G = { L: [], F: [], B: [], T: [] }, N = { L: [], F: [], B: [], T: [] }, nor = (i, j) => { const a = pt(i + 1, j), b = pt(i - 1, j), c = pt(i, j + 1), d = pt(i, j - 1), u = a.map((v, k) => v - b[k]), v = c.map((q, k) => q - d[k]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1, s = n[0] * a[0] + n[1] * (a[1] - .7) < 0 ? -1 : 1; return n.map(q => q / l * s); };
    const tri = (A, nn) => { const n = nn ? [0, 1, 2].map(k => nn[0][k] + nn[1][k] + nn[2][k]) : [0, 0, A[0][2] < 0 ? -3 : 3], z = (A[0][2] + A[1][2] + A[2][2]) / 3, y = (A[0][1] + A[1][1] + A[2][1]) / 3, k = !nn ? (z < 0 ? 'F' : 'B') : Math.abs(n[0]) > 1.7 ? 'L' : n[2] < -.55 && z < S.v[1] && (y > V - .04 || z < Z0 + .16) ? 'F' : n[2] > .55 && z > S.v[2] && (y > V - .04 || z > Z1 - .16) ? 'B' : 'T';
      // la faccia guarda sempre fuori
      const u = A[1].map((v, q) => v - A[0][q]), v = A[2].map((w, q) => w - A[0][q]), g = (u[1] * v[2] - u[2] * v[1]) * n[0] + (u[2] * v[0] - u[0] * v[2]) * n[1] + (u[0] * v[1] - u[1] * v[0]) * n[2], o = g < 0 ? [0, 2, 1] : [0, 1, 2]; for(const q of o) { G[k].push(...A[q]); N[k].push(...(nn ? nn[q] : n.map(w => w / 3))); } };
    for(let i = 0; i < NZ - 1; i++) for(let j = 0; j < NT; j++) { const a = [pt(i, j), pt(i, j + 1), pt(i + 1, j), pt(i + 1, j + 1)], n = [nor(i, j), nor(i, j + 1), nor(i + 1, j), nor(i + 1, j + 1)]; tri([a[0], a[1], a[2]], [n[0], n[1], n[2]]); tri([a[3], a[2], a[1]], [n[3], n[2], n[1]]); }
    for(const i of [0, NZ - 1]) { const c = [0, (interp(S, S.T, zs[i]) + .4) / 2, zs[i]]; for(let j = 0; j < NT; j++) tri([c, pt(i, j), pt(i, j + 1)]); tri([c, pt(i, NT), pt(i, 0)]); }
    // un foglio solo: sopra il fianco (metà alta), sotto muso | coda | tetto
    const p = [], n = [], u = [], LG = Z1 - Z0, UV = { L: q => [(q[2] - Z0) / LG * .96 + .02, .5 + clamp(q[1] / S.alt, 0, 1) * .48 + .01], F: q => [.01 + (.5 - q[0] / 2.4) * .31, clamp(q[1] / S.alt, 0, 1) * .48 + .01], B: q => [.34 + (.5 + q[0] / 2.4) * .31, clamp(q[1] / S.alt, 0, 1) * .48 + .01], T: () => [.85, .25] };
    for(const k in G) for(let i = 0; i < G[k].length; i += 3) { const q = G[k].slice(i, i + 3); p.push(...q); u.push(...UV[k](q)); } for(const k in N) for(const v of N[k]) n.push(v);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); return g; }
  function foglio(S, ruote, liv) { const Z0 = S.Z[0], LG = S.Z[S.Z.length - 1] - Z0, A = S.alt, V = S.v[4];
    return tela(1024, 512, x => { x.fillStyle = '#00ff00'; x.fillRect(0, 0, 1024, 512); const X = z => ((z - Z0) / LG * .96 + .02) * 1024, Y = y => 256 - (y / A * .48 + .01) * 512, vet = '#0d1216', scu = '#1a1b1e';
      const g0 = x.createLinearGradient(0, Y(V), 0, Y(.3)); g0.addColorStop(0, 'rgba(0,255,0,1)'); g0.addColorStop(.45, 'rgba(0,225,0,1)'); g0.addColorStop(.5, 'rgba(0,175,0,1)'); g0.addColorStop(1, 'rgba(0,205,0,1)'); x.fillStyle = g0; x.fillRect(0, Y(V), 1024, 256 - Y(V));
      if(liv) { x.fillStyle = liv.f; x.fillRect(0, Y(.86), 1024, Y(.58) - Y(.86)); x.fillStyle = liv.t; x.font = '800 52px "Barlow Condensed","Arial Narrow",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(liv.n, 512, Y(.72)); }
      // vetri di fianco: dentro il profilo del tetto
      const giro = (a, b) => { x.beginPath(); x.moveTo(X(a), Y(V + .02)); for(let q = 0; q <= 14; q++) { const z = lerp(a, b, q / 14); x.lineTo(X(z), Y(Math.max(V + .02, interp(S, S.T, z) - .13))); } x.lineTo(X(b), Y(V + .02)); x.closePath(); x.fill(); }; x.fillStyle = vet; const a = S.v[0] + .18, b = S.dritta ? .45 : S.chiuso ? -.35 : S.v[3] - .30, m = lerp(a, b, S.chiuso ? .9 : .50); giro(a, m - .03); if(!S.chiuso) giro(m + .05, b);
      x.strokeStyle = 'rgba(0,70,0,1)'; x.lineWidth = 2.5; const riga = (z, y0, y1) => { x.beginPath(); x.moveTo(X(z), Y(y0)); x.lineTo(X(z), Y(y1)); x.stroke(); }; riga(m, V, .38); riga(a + .02, V, .5); if(!S.chiuso) riga(b - .12, V, .62); else if(!S.dritta) { riga(1.15, A - .2, .38); x.strokeRect(X(-.2), Y(A - .22), X(1.1) - X(-.2), Y(.5) - Y(A - .22)); }
      x.fillStyle = scu; for(const z of S.chiuso ? [m - .22] : [m - .24, b - .34]) x.fillRect(X(z), Y(V - .1), X(.17) - X(0), 6); x.fillRect(0, Y(.36), 1024, 60);
      for(const [z, r] of ruote) { x.fillStyle = '#050506'; x.beginPath(); x.ellipse(X(z), Y(r), (r + .07) / LG * .96 * 1024, (r + .07) / A * .48 * 512, 0, 0, 7); x.fill(); }
      // muso e coda
      const FX = q => (.01 + (.5 - q / 2.4) * .31) * 1024, BX = q => (.34 + (.5 + q / 2.4) * .31) * 1024, YY = y => 512 - (y / A * .48 + .01) * 512, tra = (F, y0, y1, w0, w1) => { x.beginPath(); x.moveTo(F(-w0), YY(y0)); x.lineTo(F(-w1), YY(y1)); x.lineTo(F(w1), YY(y1)); x.lineTo(F(w0), YY(y0)); x.closePath(); x.fill(); }, re = (F, q0, q1, y0, y1) => x.fillRect(Math.min(F(q0), F(q1)), YY(y1), Math.abs(F(q1) - F(q0)), YY(y0) - YY(y1));
      const w = S.W[7]; x.fillStyle = vet; tra(FX, V + .03, A - .10, w - .07, w * (S.chiuso ? .88 : .72)); tra(BX, V + .05, A - .12, w - .14, w * (S.chiuso ? .80 : .70)); if(liv) { x.fillStyle = liv.f; re(BX, -.6, .6, .68, .84); }
      x.fillStyle = scu; const fy = Math.min(V - .30, .70); re(FX, -.42, .42, fy - .10, fy + .06); re(FX, -.78, .78, .26, .42); re(BX, -.80, .80, .26, .44); x.fillStyle = '#f6f3e6'; for(const s of [-1, 1]) re(FX, s * (w - .34), s * (w - .08), fy - .04, fy + .12); x.fillStyle = '#ff2a18'; for(const s of [-1, 1]) re(BX, s * (w - .24), s * (w - .06), fy + .02, S.chiuso ? fy + .42 : fy + .18);
      x.fillStyle = '#eef2f6'; re(FX, -.24, .24, .44, .54); re(BX, -.24, .24, .58, .69); x.fillStyle = '#2a4a8a'; re(BX, -.24, -.19, .58, .69); x.fillStyle = '#22262e'; x.font = '700 15px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('RSM', FX(0), YY(.49)); x.fillText('RSM', BX(.02), YY(.635)); }); }
  const gomma = new THREE.MeshLambertMaterial({ color: 0x17181a }), cerchio = new THREE.MeshLambertMaterial({ map: TX.ambRu }), nero = new THREE.MeshLambertMaterial({ color: 0x141518 }), rossoM = new THREE.MeshBasicMaterial({ color: 0xff2414 }), spento = new THREE.MeshLambertMaterial({ color: 0x5a3208 }), arancio = new THREE.MeshBasicMaterial({ color: 0xffa020 }), faroM = new THREE.SpriteMaterial({ map: TX.glow, color: 0xfff0d0, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }), codaM = new THREE.SpriteMaterial({ map: TX.glow, color: 0xff3020, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false });
  const ruotaG = {}; const ruota = (r, w) => ruotaG[r] || (ruotaG[r] = (() => { const l = new THREE.LatheGeometry([[-.5, .9], [-.42, 1], [.42, 1], [.5, .9]].map(([x, q]) => new THREE.Vector2(r * q, x * w)), 20); l.rotateZ(PI / 2); return { l, d: new THREE.CircleGeometry(r * .92, 20) }; })());
  const GEO = {}, FOG = {}, geoDi = t => GEO[t] || (GEO[t] = carrozza(SAG[t]));
  const RU = { berlina: [[-1.32, .33], [1.28, .33]], utilitaria: [[-1.2, .32], [1.22, .32]], suv: [[-1.36, .37], [1.34, .37]], furgone: [[-1.62, .36], [1.58, .36]], cabina: [[-.1, .48]] };
  function vestiAuto(c, i) { const g = new THREE.Group(), t = c.type === 'car' ? ['berlina', 'utilitaria', 'suv', 'utilitaria'][i % 4] : c.type === 'van' ? 'furgone' : c.type === 'gend' ? 'suv' : c.type === 'pc' ? 'berlina' : c.type === 'truck' ? 'cabina' : null; c.g.traverse(o => { if(o.isMesh) o.userData.vecchio = true; }); if(!t && c.type !== 'tow') { c.g.traverse(o => { if(o.isMesh) { o.userData.vecchio = false; if(!o.material.transparent) o.castShadow = true; } }); return null; }
    const liv = c.type === 'gend' ? { f: '#c8202c', t: '#ffffff', n: 'GENDARMERIA' } : c.type === 'pc' ? { f: '#2b62c4', t: '#ffffff', n: 'POLIZIA CIVILE' } : null;
    if(c.type === 'tow') { c.g.traverse(o => { if(o.isMesh) { o.userData.vecchio = false; if(!o.material.transparent) o.castShadow = true; } }); const k = c.g.children[4], v = c.g.children[5]; for(const o of [k, v]) o.userData.vecchio = true; const m = new THREE.Mesh(geoDi('utilitaria'), vernice(FOG.utilitaria || (FOG.utilitaria = foglio(SAG.utilitaria, RU.utilitaria)), k.material.color.getHex())); m.position.set(0, 1.15, .9); m.castShadow = true; g.add(m); g.userData.ps3 = true; c.g.add(g); return { g }; }
    const S = SAG[t], ck = liv ? c.type : t, map = FOG[ck] || (FOG[ck] = foglio(S, RU[t], liv)), m = new THREE.Mesh(geoDi(t), vernice(map, c.type === 'gend' ? 0x1b2a55 : c.type === 'pc' ? 0xf2f1ec : 0x888888)), dz = t === 'cabina' ? -3.45 : 0; m.position.z = dz; m.castShadow = true; g.add(m); const w = S.W[7], ruote = [], met = (z, r, x) => { for(const s of [-1, 1]) { const b = new THREE.Group(), G = ruota(r, .24); b.position.set(s * x, r, z); const a = new THREE.Mesh(G.l, gomma), d = new THREE.Mesh(G.d, cerchio); d.position.x = s * .112; d.rotation.y = s * PI / 2; b.add(a, d); g.add(b); ruote.push([b, r]); } };
    for(const [z, r] of RU[t]) met(z + dz, r, w - .11); const pia = new THREE.Mesh(new THREE.BoxGeometry(w * 1.7, .24, (S.Z[14] - S.Z[0]) * .8), nero); pia.position.set(0, .38, dz); g.add(pia);
    let rim = null, coda = S.Z[14] + dz; const y = Math.min(S.v[4] - .30, .70) + .1;
    if(c.type === 'truck') { for(const z of [2.3, 3.5]) met(z, .48, 1.02); rim = new THREE.Mesh(new THREE.BoxGeometry(2.45, 2.75, 7.0), new THREE.MeshPhongMaterial({ map: C.telone || (C.telone = tela(512, 256, x => { x.fillStyle = '#fff'; x.fillRect(0, 0, 512, 256); for(let i = 0; i < 32; i++) { x.fillStyle = i % 2 ? 'rgba(0,0,0,.10)' : 'rgba(0,0,0,.03)'; x.fillRect(i * 16, 0, 16, 256); } x.fillStyle = 'rgba(20,30,50,.75)'; x.font = '800 74px "Barlow Condensed","Arial Narrow",sans-serif'; x.textAlign = 'center'; x.fillText('TRE MONTI', 256, 130); x.font = '600 34px "Barlow Condensed","Arial Narrow",sans-serif'; x.fillText('TRASPORTI', 256, 176); x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(0, 238, 512, 18); })), shininess: 30, specular: 0x1a1b1e })); rim.position.set(0, 2.2, .9); rim.castShadow = true; g.add(rim); const te = new THREE.Mesh(new THREE.BoxGeometry(2.2, .3, 8.6), nero); te.position.set(0, .68, .1); g.add(te); coda = 4.42; }
    const pz = (x, q, z, a, b, m) => { const e = new THREE.Mesh(new THREE.BoxGeometry(a, b, .04), m); e.position.set(x, q, z); g.add(e); return e; }, luci = []; if(c.type === 'truck') for(const s of [-1, 1]) pz(s, .82, coda, .24, .16, rossoM); const fr = c.special ? [] : [-1, 1].map(s => pz(s * (w - .15), y - .12, coda + .005, .15, .07, spento));
    const lu = (x, q, z, M, s) => { const e = new THREE.Sprite(M); e.position.set(x, q, z); e.scale.set(s, s, 1); g.add(e); luci.push(e); }; for(const s of [-1, 1]) { lu(s * (w - .21), y - .04, S.Z[0] + dz - .12, faroM, 1.5); lu(s * (w - .15), y, coda + .1, codaM, .8); }
    if(c.bA) for(const [s, M] of [[-1, c.bA], [1, c.bB]]) { const e = new THREE.Mesh(new THREE.CapsuleGeometry(.08, .34, 4, 10), M); e.rotation.z = PI / 2; e.position.set(s * .32, S.alt + .09, .1); g.add(e); }
    g.userData.ps3 = true; g.traverse(o => { o.userData.ps3 = true; }); c.g.add(g); return { g, m, rim, ruote, fr, luci }; }
  const AUTO = cars.map(vestiAuto);
  // auto in sosta davanti all'ospedale: stesse carrozzerie, una mesh per tipo e colore
  { const Q = new Map(), o = new THREE.Object3D(), K = new THREE.Matrix4(); for(const q of C.soste || []) { const k = q.t + q.c; (Q.get(k) || (Q.set(k, []), Q.get(k))).push(q); } const pos = q => { o.position.set(q.x, q.z, -q.y); o.rotation.set(q.rx, q.ry, 0, 'YXZ'); o.updateMatrix(); return o.matrix; }, fila = (geo, mat, l, f) => { const m = new THREE.InstancedMesh(geo, mat, l.length); l.forEach((q, i) => m.setMatrixAt(i, f(q))); m.computeBoundingSphere(); m.castShadow = m.receiveShadow = true; m.userData.ps3 = true; gruppo.add(m); }, RT = [];
    for(const l of Q.values()) { const t = l[0].t; fila(geoDi(t), vernice(FOG[t] || (FOG[t] = foglio(SAG[t], RU[t])), l[0].c), l, pos); for(const q of l) for(const [z, r] of RU[t]) for(const s of [-1, 1]) RT.push({ q, s, z, r, x: SAG[t].W[7] - .11 }); }
    const su = (e, d) => K.copy(pos(e.q)).multiply(new THREE.Matrix4().makeTranslation(e.s * (e.x + d), e.r, e.z)).multiply(new THREE.Matrix4().makeRotationY(d ? e.s * PI / 2 : 0)).multiply(new THREE.Matrix4().makeScale(e.r / .34, e.r / .34, e.r / .34)); if(RT.length) { const G = ruota(.34, .24); fila(G.l, gomma, RT, e => su(e, 0)); fila(G.d, cerchio, RT, e => su(e, .112)); } }

  // ══ l'ambulanza e quelle degli altri: i modelli di PSRally ══
  const OFF = officina(THREE, TX, { basso }), io = OFF.crea('f31', { abitacolo: true, cielo: U }); gruppo.add(io.root); amb.g.traverse(o => { if(o.isMesh || (o.isSprite && !o.userData.myTag)) o.userData.vecchio = true; }); amb.fire.userData.vecchio = false;
  const ALTRI = new Map(); function altra(g) { if(ALTRI.has(g)) return; g.traverse(o => { if(o.isMesh) o.userData.vecchio = true; else if(o.isSprite) o.userData.vecchio = o.material.sizeAttenuation !== false; }); const m = OFF.crea('f31', { cielo: U }); m.root.traverse(o => { o.userData.ps3 = true; }); m.root.userData.ps3 = true; g.add(m.root); ALTRI.set(g, m); velo(g); }
  C.parcheggiate.forEach(altra);
  // i pezzi vecchi si nascondono coi layers: la loro .visible resta di codice.js
  function velo(g) { g.traverse(o => { if(o.userData.vecchio) o.layers.mask = on ? 0 : 1; }); }

  // ══ schizzi, polvere, fumo delle gomme, segni; gocce sul parabrezza ══
  const FX = effetti(THREE, gruppo, { U, alt: (x, z) => floorAt(x, -z, (P.zs || 0) + 1).z, C: { polvere: .5 } }, { basso }), seg = [{}, {}];
  const cab = io.cab; cab.v2 = FX.vetro(cab.vc);
  // pioggia: righe d'acqua intorno alla telecamera, inclinate dalla velocità
  const pio = (() => { const n = 1300, p = new Float32Array(n * 6), e = new Float32Array(n * 2); for(let i = 0; i < n; i++) { const x = Math.random(), y = Math.random(), z = Math.random(); p.set([x, y, z, x, y, z], i * 6); e[i * 2 + 1] = 1; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aE', new THREE.BufferAttribute(e, 1)); const uV = { value: new THREE.Vector2() };
    const m = new THREE.LineSegments(g, sh({ transparent: true, depthWrite: false, uniforms: { uV }, vertexShader: 'attribute float aE; uniform float uT; uniform vec2 uV; varying float vA; void main(){ vec3 B=vec3(26.,15.,26.); vec3 v=vec3(1.4,-13.,.8); vec3 p=mod(position*B+v*uT-cameraPosition,B)-B*.5+cameraPosition; p-=(v-vec3(uV.x,0.,uV.y))*aE*.034; vA=(1.-aE*.8); vec4 q=viewMatrix*vec4(p,1.); vA*=smoothstep(.4,1.6,-q.z)*smoothstep(15.,5.,-q.z); gl_Position=projectionMatrix*q; }', fragmentShader: `uniform float uPio,uNotte; varying float vA; void main(){ gl_FragColor=vec4(mix(vec3(.74,.80,.86),vec3(.32,.38,.48),uNotte),vA*uPio*.42); ${FINE} }` })); m.frustumCulled = false; m.renderOrder = 5; m.visible = false; gruppo.add(m); return { m, uV }; })();

  // ══ ombre ══
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, near: 1, far: 190 }); sun.shadow.bias = -.0012; sun.shadow.normalBias = .05; sun.shadow.radius = 2.2;

  // ══ luce secondo ora e tempo ══
  const Ca = new THREE.Color(), Cb = new THREE.Color(), GR = new THREE.Color(), grigio = (c, k) => { const l = c.r * .3 + c.g * .5 + c.b * .2; c.lerp(GR.setRGB(l * .92, l * .97, l * 1.02), k); };
  let spotI = 60;
  function clima(deg, az, tempo) { let i = 0; while(i < ARIA.length - 2 && deg > ARIA[i + 1].d) i++; const A = ARIA[i], B = ARIA[i + 1], t = clamp((deg - A.d) / (B.d - A.d), 0, 1), c = k => Ca.setHex(A[k]).lerp(Cb.setHex(B[k]), t), n = k => lerp(A[k], B[k], t), p = tempo === 'pioggia' ? 1 : 0, f = tempo === 'nebbia' ? 1 : 0, cop = clamp(p * .8 + f * .75, 0, 1), notte = 1 - ss(-7, -1, deg);
    U.uSu.value.copy(c('su')); U.uGiu.value.copy(c('giu')); U.uNeb.value.copy(c('neb')); grigio(U.uSu.value, cop); U.uSu.value.lerp(U.uGiu.value, cop * .5).multiplyScalar(1 - p * .28); grigio(U.uGiu.value, cop * .8); U.uGiu.value.multiplyScalar(1 - p * .22); grigio(U.uNeb.value, cop * .8); U.uNeb.value.multiplyScalar(1 - p * .18);
    U.uNebD.value = n('nebD') + p * .0022 + f * .0125; NEB.color.copy(U.uNeb.value); NEB.density = U.uNebD.value; U.uCop.value = clamp(n('nuv') + p * .5 + f * .3, 0, 1.05); U.uNotte.value = notte; U.uFin.value = 1 - ss(-3, 5, deg - cop * 3); U.uBag.value = p; U.uPio.value = p;
    const li = n('solI') * (1 - cop * .86); sun.color.copy(c('sole')); grigio(sun.color, cop * .9); sun.intensity = li; U.uSoleC.value.copy(sun.color).multiplyScalar(li / 3); hemi.color.copy(c('amb')); grigio(hemi.color, cop * .5); hemi.groundColor.copy(c('terra')); hemi.intensity = n('ambI') * 1.25 * (1 + cop * .25); U.uLuce.value.copy(sun.color).lerp(hemi.color, .45 + cop * .4).multiplyScalar(n('luce') * (1 - cop * .28));
    const el = (notte > .5 ? 38 : Math.max(deg, 4)) * PI / 180, a = notte > .5 ? 140 * PI / 180 : az; U.uSole.value.set(Math.sin(a) * Math.cos(el), Math.sin(el), -Math.cos(a) * Math.cos(el));
    pio.m.visible = !!p; lamp.visible = U.uFin.value > .1; lamp.material.opacity = U.uFin.value; faroM.opacity = .07 + .78 * U.uFin.value; codaM.opacity = .7 * U.uFin.value; spotI = 620 * U.uFin.value; DN.pools.opacity = .55 * U.uFin.value; DN.heads.color.setHex(0x9a9da4).lerp(Cb.setHex(0xffe0b0).multiplyScalar(1.6), U.uFin.value); cab.luce(notte);
    for(const m of io.guscio.children) if(m.material && m.material.emissive && m.material.isMeshPhongMaterial && m.material.map) { m.material.emissive.setHex(0xffffff); m.material.emissiveMap = m.material.map; m.material.emissiveIntensity = .12 * notte; } }

  // ══ telecamera dentro l'abitacolo ══
  let dentro = false, giri = .2, marcia = 'N', tf = 0, danni = 0, spor = 0, vT = 0, vX = 1e9, vZ = 0, sc = 0, navT = 0;
  const E = new THREE.Euler(0, 0, 0, 'YXZ'), V3 = new THREE.Vector3(), VMAR = [0, 7, 14, 22, 31, 40, 60];
  function cambio(v, dt) { const a = Math.abs(v) * 1; if(v < -.2) marcia = 'R'; else if(a < .4) marcia = C.input.gas ? '1' : 'N'; else { let m = 1; while(m < 6 && a > VMAR[m]) m++; const k = +marcia || 1; marcia = String(m < k && a > VMAR[m] * .86 ? k : m); } const k = +marcia || 1, r = marcia === 'N' ? .16 : clamp(.22 + .7 * (a - VMAR[k - 1] * .55) / (VMAR[k] - VMAR[k - 1] * .55), .16, .98); giri += (r - giri) * Math.min(1, dt * 6); }
  function tergi(dt, piove) { const p0 = tf, on_ = piove || tf > .02; if(on_) tf = (p0 + dt * 1.15) % 1; if(tf < p0 && !piove) tf = 0; const f = Math.sin(tf * PI), g = Math.sin(p0 * PI), an = q => { const o = -1.42 + q * 1.75; return Math.atan2(-Math.cos(o), -Math.sin(o)); }; cab.terg.forEach(t => { t.visible = !!on_; t.rotation.z = -1.42 + f * 1.75; if(on_) cab.v2.spazzola((t.position.x - (cab.mid - cab.larg * .51)) / (cab.larg * 1.02) * cab.vc.width, cab.vc.height, 30, cab.vc.height * .78, an(g), an(f)); }); }

  // lo schermo del cruscotto fa da navigatore: la mappa del gioco, la meta e i chilometri
  let tN = null, visto = false; function naviga(a) { if(!visto) { visto = true; cab.nota([], ''); io.root.traverse(o => { for(const m of o.material ? [].concat(o.material) : []) { const c = m.map && m.map.image; if(c && c.width === 412 && c.height === 232) tN = m.map; } }); } if(!tN) return; const mp = C.mappa && C.mappa.style.display !== 'none';
    const y = tN.image.getContext('2d'); y.setTransform(1, 0, 0, 1, 0, 0); y.fillStyle = '#0c1a28'; y.fillRect(0, 0, 412, 232); if(mp) y.drawImage(C.mappa, 0, 10, 256, 215, 22, 60, 205, 172); y.fillStyle = '#15518a'; y.fillRect(0, 0, 412, 58); y.textBaseline = 'alphabetic'; y.textAlign = 'left'; y.fillStyle = '#fff'; y.font = '800 42px "Barlow Condensed",sans-serif'; const km = a[1] || '', w = km ? Math.min(130, y.measureText(km).width) : 0; if(km) y.fillText(km, 12, 43, 130); y.fillStyle = '#d6e8f8'; y.font = '600 32px "Barlow Condensed",sans-serif'; y.fillText(a[0], 12 + (w ? w + 14 : 0), 41, 388 - (w ? w + 14 : 0)); tN.needsUpdate = true; }

  // ══ ogni fotogramma, dopo update() ══
  function passo(dt) { if(!on) return; T += dt; U.uT.value = T; const gioca = G.state !== 'menu';
    // mondo: si disegna solo quello che sta abbastanza vicino
    const salto = Math.abs(camera.position.x - vX) + Math.abs(camera.position.z - vZ) > 60;   // partenza o ripartenza altrove: subito
    if((vT -= dt) <= 0 || salto) { vT = .4; mappe(); const x = vX = camera.position.x, z = vZ = camera.position.z, k = U.uNebD.value > .008 ? .32 : basso ? .75 : 1; for(const m of TESS) { const b = m.geometry.boundingSphere; m.visible = Math.hypot(b.center.x - x, b.center.z - z) - b.radius < (QUANTO[m.userData.kind] || 1e9) * k; } }
    if(!basso) ERBA.passo(P.x, P.y); const X = P.x, Z = -P.y, Y = P.zs || 0, s = U.uSole.value;
    // il centro delle ombre va a scatti di un punto della mappa, così i bordi non tremano
    const f = 9, q = 68 / 2048 * 4, ox = Math.round((X + P.hx * f) / q) * q, oz = Math.round((Z - P.hy * f) / q) * q; sun.target.position.set(ox, Y, oz); sun.position.set(ox + s.x * 95, Y + s.y * 95, oz + s.z * 95);
    if(DN.spot) { DN.spot.intensity = spotI; DN.spot.angle = .72; DN.spot.penumbra = 1; DN.spot.distance = 110; DN.spot.decay = 1.3; DN.spot.position.set(0, 2.3, -2.7); }
    U.uFaro.value.set(X + P.hx * 2.7, Y + 1.4, Z - P.hy * 2.7); U.uFaroD.value.set(P.hx, -.05, -P.hy).normalize();
    // la mia ambulanza
    const low = amb.g.userData.low || 0; io.root.visible = amb.g.visible; io.root.position.copy(amb.g.position); io.root.position.y += low; io.guscio.position.y = -low; io.root.rotation.copy(amb.g.rotation);
    for(const r of io.ruote) { r.b.rotation.x -= P.speed / io.T.wr * dt; if(r.ant) r.a.rotation.y = P.steer || 0; }
    const lit = G.sirenOn || G.state === 'menu'; io.luci(lit, T, C.input.brake && gioca && P.speed > .1); const tn = amb.g.userData.tinta ?? 0xffffff, rm = amb.g.userData.rim; for(const m of io.guscio.children) if(m.material && m.material.isMeshPhongMaterial && m.material.map && m.material.emissive) m.material.color.setHex(tn); io.ruote[0].b.children[1].material.color.setHex(rm && rm !== 'argento' ? { nero: 0x3a3b40, oro: 0xffc94a, rosso: 0xff5a5a, blu: 0x6a9cff }[rm] || 0xffffff : 0xffffff);
    const v = Math.abs(P.speed), fuori = P.road > .4 && !P.inLot; spor = clamp(spor + (fuori && v > 4 ? dt * .035 : U.uPio.value ? -dt * .02 : 0), 0, .8); io.u.sp.value = spor; io.u.dan.value += ((P.damage || 0) * .24 - io.u.dan.value) * Math.min(1, dt * 5);
    if((P.damage || 0) > danni && gioca) FX.botto(X + P.hx * 2.6, Y + .4, Z - P.hy * 2.6, 26, 'asfalto'); danni = P.damage || 0;
    // gli altri
    for(const id in NET.others) altra(NET.others[id].g); for(const [g, m] of ALTRI) { if(!g.parent) { m.via(); ALTRI.delete(g); continue; } if(!g.visible) continue; m.luci(!C.parcheggiate.includes(g), T + 1.3, false); const px = g.userData.px ?? g.position.x, pz = g.userData.pz ?? g.position.z, d = Math.hypot(g.position.x - px, g.position.z - pz); g.userData.px = g.position.x; g.userData.pz = g.position.z; if(d > 0 && d < 5) for(const r of m.ruote) r.b.rotation.x -= d / m.T.wr; }
    cars.forEach((c, i) => { const a = AUTO[i]; if(!a || !c.active) return; if(a.fr) { if(!c.special) a.m.material.color.copy(c.body[0].material.color); if(a.rim) a.rim.material.color.copy(c.trailer.material.color); for(const [b, r] of a.ruote) b.rotation.x -= (c.speed || 0) / r * dt; a.fr.forEach((b, k) => { b.material = c.blink[k].material === C.BLINK_ON ? arancio : spento; }); } });
    // schizzi
    if(gioca && !G.hold && v > 2) { const bx = X - P.hx * 1.75, bz = Z + P.hy * 1.75, rx = P.hy, rz = P.hx, lim = C.aLat(), slip = clamp(Math.abs(P.alat || 0) / lim - .86, 0, .14) * 4 + (C.input.brake && v > 9 ? .5 : 0); sc += dt * 60; const n = Math.min(3, sc | 0); sc -= n; for(let i = 0; i < n; i++) for(const k of [-1, 1]) FX.ruota(bx + rx * k * .92, Y, bz + rz * k * .92, P.hx * P.speed, -P.hy * P.speed, v, fuori ? 'erba' : 'asfalto', slip, U.uPio.value > 0); [-1, 1].forEach((k, i) => FX.segno(seg[i], bx + rx * k * .92, bz + rz * k * .92, rx, rz, fuori ? .22 : slip > .42 ? .42 * slip : 0, .12)); }
    FX.passo(dt, canvas.height / (2 * Math.tan(camera.fov * PI / 360)));
    pio.uV.value.set(P.hx * P.speed, -P.hy * P.speed);
    // dentro
    const cd = inCab() && G.state !== 'menu'; if(cd !== dentro) { dentro = cd; io.prima(cd); camera.near = cd ? .08 : .5; camera.updateProjectionMatrix(); cab.v2.pulisci(); }
    cambio(P.speed, dt);
    if(cd) { const sh = G.shake || 0, tr = (Math.random() - .5), asp = camera.aspect, fov = asp < 1 ? 74 : 58; if(camera.fov !== fov) { camera.fov = G.fov = fov; } camera.near = .08; cab.quadro(asp, fov); if(asp > 1) { const t = Math.tan(fov * PI / 360), su = Math.tan(cab.pic) / t / 2; if(su > .17) { cab.yc -= (su - .16) * cab.h; cab.pic = Math.atan(.32 * t); } }   // orizzonte al 34% dall'alto, come in PSRally: più strada
      io.root.updateMatrixWorld(true); V3.copy(io.occhio); io.body.localToWorld(V3); V3.y += tr * sh * .05 + (fuori ? Math.sin(T * 31) * .012 * Math.min(1, v / 8) : 0); camera.position.copy(V3); const r = io.root.rotation; E.set(r.x * .9 - cab.pic + tr * sh * .02, r.y + (P.steer || 0) * .10 + clamp(C.LOOK.yaw, -1.2, 1.2), r.z * .8); camera.quaternion.setFromEuler(E); camera.updateProjectionMatrix();
      const w = P.wheel || 0; cab.gira(w * 1.9); cab.leva(marcia === 'N' ? 0 : marcia === 'R' ? 'R' : +marcia, dt); cab.cruscotto(v * 3.6, giri, marcia); cab.segui(camera, w * 8 - clamp(C.LOOK.yaw, -1.2, 1.2) * -1100, tr * sh * 7); if((navT -= dt) <= 0) { navT = .2; naviga(C.nav()); }
      if(U.uPio.value && Math.random() < dt * (8 + v * .5)) cab.v2.sporca(1 + Math.random() * 2, false); tergi(dt, U.uPio.value > 0); if(cab.v2.passo(dt) || cab.v2.vivo) cab.vt.needsUpdate = true; cab.crepe((P.damage || 0) * .27); }
    cielo.visible = true; }

  // ══ disegno: con la lente (bagliori, scia) oppure diretto; se il telefono fatica si alleggerisce da solo ══
  let LE = null, senza = false, scala = 1; const TETTO = Math.min(devicePixelRatio || 1, 2), PROVA = [], LSK = 'derby118_cr_ps3q'; try { const q = +localStorage.getItem(LSK); if(q >= 1) senza = true; if(q >= 2) basso = true; } catch(e) {}
  const salva = () => { try { localStorage.setItem(LSK, basso ? 2 : senza ? 1 : 0); } catch(e) {} };
  function misura() { const w = innerWidth, h = innerHeight; REN.setPixelRatio((basso ? Math.min(1.25, TETTO) : TETTO) * scala); REN.setSize(w, h, false); }
  function fluido(dt) { if(G.state !== 'play' || dt > .3) { PROVA.length = 0; return; } PROVA.push(dt); if(PROVA.length < 80) return; const m = PROVA.sort((a, b) => a - b)[40]; PROVA.length = 0;
    if(m > .026) { if(scala > .72) scala -= .14; else if(!senza) { senza = true; scala = .9; } else if(!basso) { basso = true; ombre(); ERBA.e.visible = false; } else if(scala > .65) scala -= .1; else return; salva(); misura(); } else if(m < .0175 && scala < 1) { scala = Math.min(1, scala + .06); misura(); } }
  function ombre() { const s = !basso; if(sun.castShadow !== s) sun.castShadow = s; ERBA.e.visible = s; }
  function scatta() { if(senza || (LE && LE.rotto)) { camera.layers.enable(1); REN.render(scene, camera); camera.layers.set(0); return; } if(!LE) LE = lente(THREE, REN); camera.layers.set(0); const v = Math.abs(P.speed);
    LE.scatta(scene, camera, { vel: G.state === 'play' ? clamp((v - 15) / 30, 0, .85) : 0, notte: U.uNotte.value > .5 ? 1 : 0, t: T, cy: dentro ? .66 : .56 });
    if(dentro) { camera.layers.set(1); REN.autoClear = false; const u = REN.shadowMap.autoUpdate, b = scene.background; REN.shadowMap.autoUpdate = false; REN.clearDepth(); REN.render(scene, camera); REN.shadowMap.autoUpdate = u; REN.autoClear = true; camera.layers.set(0); } }

  function accendi(v) { v = !!v; if(v === on) return; on = v; gruppo.visible = on; materiali(); for(const o of PEZZI) { o.material = on ? o.userData.ps3m.n : o.userData.ps3m.v; o.receiveShadow = true; const k = o.material === o.userData.ps3m.n && o.userData.ps3m.v.userData.ps3; o.castShadow = k === 'muro' || k === 'tetto'; if(!on) o.visible = true; }
    for(const m of C.vecchi) m.layers.mask = on ? 0 : 1; sky.visible = !on; scene.fog = on ? NEB : VECCHIA; scene.background = on ? null : SFONDO; rain.m.layers.mask = on ? 0 : 1; velo(scene); AUTO.forEach(a => { if(a) a.g.visible = on; }); for(const m of ALTRI.values()) m.root.visible = on;
    REN.toneMapping = on ? THREE.ACESFilmicToneMapping : THREE.NoToneMapping; REN.toneMappingExposure = 1.35; REN.shadowMap.enabled = on; REN.shadowMap.type = THREE.PCFSoftShadowMap; sun.castShadow = on && !basso; camera.far = on ? 9000 : 700; camera.near = .5; dentro = false; io.prima(false); camera.updateProjectionMatrix();
    if(on) { misura(); ombre(); vT = 0; } else { sun.target.position.set(0, 0, 0); sun.target.updateMatrixWorld(); if(DN.spot) { DN.spot.position.set(0, 1, -3.1); DN.spot.angle = .42; DN.spot.penumbra = .6; DN.spot.distance = 80; DN.spot.decay = 1.2; } if(LE) { LE.via(); LE = null; } } }
  return { get on() { return on; }, set: accendi, clima, passo, scatta, misura, fluido, alta() { senza = basso = false; scala = 1; salva(); if(on) { ombre(); misura(); } }, _p: { io, FX, U, ALTRI, AUTO, get stato() { return { senza, basso, scala, rotto: LE && LE.rotto }; }, forza(a, b) { senza = a; basso = b; if(on) { ombre(); misura(); } } } };
}
