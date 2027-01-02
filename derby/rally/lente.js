// ═══ PSRally · LENTE ═══ grafica alta: la scena si disegna su una pellicola HDR, poi bagliori, scia di velocità, contrasto e bordi scuri
export function lente(THREE, REN) {
  const HF = THREE.HalfFloatType, o = { type: HF, depthBuffer: false }, A = new THREE.WebGLRenderTarget(4, 4, { type: HF, samples: 2 }), B = [0, 1, 2, 3].map(() => new THREE.WebGLRenderTarget(4, 4, o));
  const sc = new THREE.Scene(), cm = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); const q = new THREE.Mesh(g); q.frustumCulled = false; sc.add(q);
  const V = 'varying vec2 vU; void main(){ vU=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }', mk = (f, u, t) => new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: 'varying vec2 vU; uniform sampler2D tA;' + f, uniforms: { tA: { value: null }, ...u }, depthTest: false, depthWrite: false, toneMapped: !!t });
  const luci = mk('uniform vec2 uP; uniform float uS; void main(){ vec3 c=vec3(0.); for(int i=0;i<4;i++){ vec2 d=vec2(i==0||i==2?-1.:1.,i<2?-1.:1.); vec3 s=min(texture2D(tA,vU+d*uP).rgb,vec3(9.)); float l=max(s.r,max(s.g,s.b)); c+=s*smoothstep(uS,uS*2.2,l); } gl_FragColor=vec4(c*.25,1.); }', { uP: { value: new THREE.Vector2() }, uS: { value: 1 } });
  const sfoca = mk('uniform vec2 uP; void main(){ vec3 c=texture2D(tA,vU).rgb*.227; c+=(texture2D(tA,vU+uP*1.385).rgb+texture2D(tA,vU-uP*1.385).rgb)*.316; c+=(texture2D(tA,vU+uP*3.231).rgb+texture2D(tA,vU-uP*3.231).rgb)*.0703; gl_FragColor=vec4(c,1.); }', { uP: { value: new THREE.Vector2() } });
  const fine = mk(`uniform sampler2D tB,tC; uniform float uV,uB,uN,uT; uniform vec2 uC;
    void main(){ vec2 d=vU-uC; float l=length(d), k=uV*smoothstep(.22,.80,l)*.050; vec3 c=texture2D(tA,vU).rgb;
      if(k>.0015){ for(int i=1;i<6;i++) c+=texture2D(tA,vU-d*k*float(i)).rgb; c/=6.; }
      c+=(texture2D(tB,vU).rgb*.55+texture2D(tC,vU).rgb*.75)*uB;
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      vec3 x=gl_FragColor.rgb; float y=dot(x,vec3(.3,.59,.11)); x=mix(vec3(y),x,1.08); x=mix(x,x*x*(3.-2.*x),.16); x=pow(max(x,0.),vec3(.94)); x*=mix(vec3(.96,.99,1.05),vec3(1.03,1.,.96),smoothstep(.1,.8,y));
      vec2 e=vU-.5; x*=1.-dot(e,e)*.42; x+=(fract(sin(dot(vU+uT,vec2(12.9898,78.233)))*43758.5453)-.5)*.018*(1.+uN);
      gl_FragColor.rgb=x; }`, { tB: { value: null }, tC: { value: null }, uV: { value: 0 }, uB: { value: 1 }, uN: { value: 0 }, uT: { value: 0 }, uC: { value: new THREE.Vector2(.5, .5) } }, true);
  // ── livello ULTRA: ombre di contatto dalla profondità, raggi del sole tra gli alberi, aria che prende luce, dettaglio nitido ──
  const ZF = 'uniform sampler2D tD; uniform vec2 uNF,uTan; float Z(vec2 u){ float d=texture2D(tD,u).r; return uNF.x*uNF.y/(uNF.y-d*(uNF.y-uNF.x)); } vec3 Pz(vec2 u){ float z=Z(u); return vec3((u*2.-1.)*uTan*z,-z); }', uz = () => ({ tD: { value: null }, uNF: { value: new THREE.Vector2() }, uTan: { value: new THREE.Vector2() } });
  const contatto = mk(ZF + `void main(){ vec3 P=Pz(vU); float z=-P.z; if(z>70.){ gl_FragColor=vec4(1.); return; } vec3 n=normalize(cross(dFdx(P),dFdy(P))); float R=mix(.55,1.5,smoothstep(3.,30.,z)), rs=min(R/(z*uTan.y*2.),.14), a=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*6.283, o=0.;
    for(int i=0;i<9;i++){ float k=(float(i)+.6)/9.; a+=2.4; vec3 v=Pz(vU+vec2(cos(a)*uTan.y/uTan.x,sin(a))*rs*k)-P; float l=dot(v,v); o+=max(0.,dot(v,n)-.02-z*.0035)/(l+.02)*step(l,R*R*2.5)*sqrt(l); } gl_FragColor=vec4(vec3(clamp(1.-o*.30*smoothstep(70.,35.,z),.25,1.)),1.); }`, uz());
  const raggi0 = mk(ZF + 'uniform vec2 uC; uniform float uA; void main(){ float c=step(.99995,texture2D(tD,vU).r); vec2 d=(vU-uC)*vec2(uA,1.); gl_FragColor=vec4(min(texture2D(tA,vU).rgb,vec3(3.))*c*exp(-dot(d,d)*3.2),1.); }', { ...uz(), uC: { value: new THREE.Vector2() }, uA: { value: 1 } }), raggi = mk('uniform vec2 uC; uniform float uL; void main(){ vec2 d=(vU-uC)*uL/8.; vec2 u=vU; vec3 c=vec3(0.); for(int i=0;i<8;i++){ c+=texture2D(tA,u).rgb*(1.-float(i)*.07); u-=d; } gl_FragColor=vec4(c/6.04,1.); }', { uC: { value: new THREE.Vector2() }, uL: { value: .4 } });
  const fine2 = mk(ZF + `uniform sampler2D tB,tC,tO,tG; uniform float uV,uB,uN,uT,uG; uniform vec2 uC,uP; uniform vec3 uSC,uSD; uniform float uNe;
    void main(){ vec2 d=vU-uC; float l=length(d), k=uV*smoothstep(.20,.80,l)*.055; vec3 c=texture2D(tA,vU).rgb, m=c; float z=Z(vU), ao=texture2D(tO,vU).r;
      vec3 v4=(texture2D(tA,vU+vec2(uP.x,0.)).rgb+texture2D(tA,vU-vec2(uP.x,0.)).rgb+texture2D(tA,vU+vec2(0.,uP.y)).rgb+texture2D(tA,vU-vec2(0.,uP.y)).rgb)*.25; c=max(c+clamp((c-v4)*.55,-.12,.12),0.);
      if(k>.0015){ for(int i=1;i<7;i++) c+=texture2D(tA,vU-d*k*float(i)).rgb; c/=7.; }
      c*=mix(vec3(1.),vec3(ao)*vec3(1.,.985,.97)+vec3(.0,.015,.03)*(1.-ao),.92);
      vec3 dir=normalize(vec3((vU*2.-1.)*uTan,-1.)); float aria=(1.-exp(-min(z,1600.)*uNe)), so=pow(max(dot(dir,uSD),0.),5.); c+=uSC*aria*(.010+.15*so)*(1.-uN);
      c+=texture2D(tG,vU).rgb*uG; c+=(texture2D(tB,vU).rgb*.45+texture2D(tC,vU).rgb*.85)*uB;
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      vec3 x=gl_FragColor.rgb; float y=dot(x,vec3(.3,.59,.11)); x=mix(vec3(y),x,mix(.90,1.,uN)); x=pow(max(x,0.),vec3(.86)); x=mix(x,x*x*(3.-2.*x),.26); x*=mix(vec3(.95,1.,1.055),vec3(1.03,1.005,.95),smoothstep(.08,.75,y)); x=x*.985+.008;
      vec2 e=vU-.5; x*=1.-dot(e,e)*.46; x+=(fract(sin(dot(vU+uT,vec2(12.9898,78.233)))*43758.5453)-.5)*.014*(1.+uN);
      gl_FragColor.rgb=x; }`, { ...uz(), tB: { value: null }, tC: { value: null }, tO: { value: null }, tG: { value: null }, uV: { value: 0 }, uB: { value: 1 }, uN: { value: 0 }, uT: { value: 0 }, uG: { value: 0 }, uC: { value: new THREE.Vector2(.5, .5) }, uP: { value: new THREE.Vector2() }, uSC: { value: new THREE.Vector3() }, uSD: { value: new THREE.Vector3(0, 0, 1) }, uNe: { value: .0012 } }, true);
  let U2 = null; const sv = new THREE.Vector3(), ss_ = new THREE.Vector2(), nf = new THREE.Vector2(), tg = new THREE.Vector2();
  function preparaU() { if(U2 && U2.w === W && U2.h === H) return; if(U2) { U2.A.dispose(); U2.A.depthTexture.dispose(); U2.O.forEach(r => r.dispose()); } const A2 = new THREE.WebGLRenderTarget(W, H, { type: HF, samples: 2 }); A2.depthTexture = new THREE.DepthTexture(W, H, THREE.UnsignedIntType); const a = W >> 1, b = H >> 1, f = (w, h, t) => new THREE.WebGLRenderTarget(w, h, { type: t, depthBuffer: false }); U2 = { w: W, h: H, A: A2, O: [f(a, b, THREE.UnsignedByteType), f(a, b, THREE.UnsignedByteType), f(W >> 2, H >> 2, HF), f(W >> 2, H >> 2, HF)] }; }
  const zeta = (m, cam) => { const u = m.uniforms; u.tD.value = U2.A.depthTexture; u.uNF.value.copy(nf); u.uTan.value.copy(tg); };
  function ultra(scena, cam, sole) { preparaU(); nf.set(cam.near, cam.far); const t = Math.tan(cam.fov * Math.PI / 360) / cam.zoom; tg.set(t * cam.aspect, t); REN.setRenderTarget(U2.A); REN.render(scena, cam); REN.shadowMap.autoUpdate = false; const O = U2.O, P = sfoca.uniforms.uP.value, a = W >> 1, b = H >> 1;
    zeta(contatto, cam); passa(contatto, U2.A.texture, O[0]); P.set(1 / a, 0); passa(sfoca, O[0].texture, O[1]); P.set(0, 1 / b); passa(sfoca, O[1].texture, O[0]);
    sv.copy(sole.dir).transformDirection(cam.matrixWorldInverse); const f = -sv.z; let g = 0; if(f > .05 && !sole.notte) { ss_.set(sv.x / f / tg.x * .5 + .5, sv.y / f / tg.y * .5 + .5); g = Math.min(1, (f - .05) * 2.4); zeta(raggi0, cam); raggi0.uniforms.uC.value.copy(ss_); raggi0.uniforms.uA.value = W / H; passa(raggi0, U2.A.texture, O[2]); raggi.uniforms.uC.value.copy(ss_); raggi.uniforms.uL.value = .85; passa(raggi, O[2].texture, O[3]); raggi.uniforms.uL.value = .12; passa(raggi, O[3].texture, O[2]); }
    const u = fine2.uniforms; zeta(fine2, cam); u.tO.value = O[0].texture; u.tG.value = O[2].texture; u.uG.value = g * .22 * (1 - (sole.cop || 0)); u.uSC.value.set(sole.col.r, sole.col.g, sole.col.b); u.uSD.value.copy(sv); u.uP.value.set(1 / W, 1 / H); u.uNe.value = sole.neb || .0012; return U2.A.texture; }
  let W = 0, H = 0, rotto = false, mio = false; const vecchio = REN.debug.onShaderError; REN.debug.onShaderError = (gl, p, v, f) => { const e = gl.getShaderInfoLog(f) || gl.getShaderInfoLog(v) || ''; console.warn('PSRally lente', e.slice(0, 300)); if(mio) rotto = true; }; const S = new THREE.Vector2(), passa = (m, a, t) => { m.uniforms.tA.value = a; q.material = m; REN.setRenderTarget(t); mio = true; REN.render(sc, cm); mio = false; };
  function misura() { REN.getDrawingBufferSize(S); if(S.x === W && S.y === H) return; W = S.x; H = S.y; A.setSize(W, H); const a = Math.max(8, W >> 2), b = Math.max(8, H >> 2); B[0].setSize(a, b); B[1].setSize(a, b); B[2].setSize(a >> 1, b >> 1); B[3].setSize(a >> 1, b >> 1); }
  return {
    get rotto() { return rotto; },
    scatta(scena, cam, { vel = 0, notte = 0, t = 0, cy = .5, sole = null } = {}) { misura(); const sh = REN.shadowMap.autoUpdate; let T0; if(sole) T0 = ultra(scena, cam, sole); else { REN.setRenderTarget(A); REN.render(scena, cam); T0 = A.texture; REN.shadowMap.autoUpdate = false; } const fin = sole ? fine2 : fine;
      luci.uniforms.uP.value.set(1 / W, 1 / H); luci.uniforms.uS.value = notte ? .55 : .95; passa(luci, T0, B[0]); const P = sfoca.uniforms.uP.value;
      P.set(4 / W, 0); passa(sfoca, B[0].texture, B[1]); P.set(0, 4 / H); passa(sfoca, B[1].texture, B[0]); P.set(8 / W, 0); passa(sfoca, B[0].texture, B[2]); P.set(0, 8 / H); passa(sfoca, B[2].texture, B[3]); P.set(18 / W, 0); passa(sfoca, B[3].texture, B[2]); P.set(0, 18 / H); passa(sfoca, B[2].texture, B[3]);
      const u = fin.uniforms; u.tB.value = B[0].texture; u.tC.value = B[3].texture; u.uV.value = vel; u.uN.value = notte; u.uB.value = notte ? .8 : .5; u.uT.value = t % 7; u.uC.value.set(.5, cy); passa(fin, T0, null); REN.shadowMap.autoUpdate = sh; },
    via() { if(U2) { U2.A.dispose(); U2.A.depthTexture.dispose(); U2.O.forEach(r => r.dispose()); U2 = null; } [contatto, raggi0, raggi, fine2].forEach(m => m.dispose()); A.dispose(); B.forEach(b => b.dispose()); g.dispose(); [luci, sfoca, fine].forEach(m => m.dispose()); W = 0; REN.debug.onShaderError = vecchio; }
  };
}
