// ═══ PSRally · LENTE ═══ grafica alta: la scena si disegna su una pellicola HDR, poi bagliori, scia di velocità, contrasto e bordi scuri
export function lente(THREE, REN) {
  const HF = THREE.HalfFloatType, o = { type: HF, depthBuffer: false }, A = new THREE.WebGLRenderTarget(4, 4, { type: HF, samples: 4 }), B = [0, 1, 2, 3].map(() => new THREE.WebGLRenderTarget(4, 4, o));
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
  let W = 0, H = 0, rotto = false, mio = false; const vecchio = REN.debug.onShaderError; REN.debug.onShaderError = (gl, p, v, f) => { const e = gl.getShaderInfoLog(f) || gl.getShaderInfoLog(v) || ''; console.warn('PSRally lente', e.slice(0, 300)); if(mio) rotto = true; }; const S = new THREE.Vector2(), passa = (m, a, t) => { m.uniforms.tA.value = a; q.material = m; REN.setRenderTarget(t); mio = true; REN.render(sc, cm); mio = false; };
  function misura() { REN.getDrawingBufferSize(S); if(S.x === W && S.y === H) return; W = S.x; H = S.y; A.setSize(W, H); const a = Math.max(8, W >> 2), b = Math.max(8, H >> 2); B[0].setSize(a, b); B[1].setSize(a, b); B[2].setSize(a >> 1, b >> 1); B[3].setSize(a >> 1, b >> 1); }
  return {
    get rotto() { return rotto; },
    scatta(scena, cam, { vel = 0, notte = 0, t = 0, cy = .5 } = {}) { misura(); REN.setRenderTarget(A); REN.render(scena, cam); const sh = REN.shadowMap.autoUpdate; REN.shadowMap.autoUpdate = false;
      luci.uniforms.uP.value.set(1 / W, 1 / H); luci.uniforms.uS.value = notte ? .55 : .95; passa(luci, A.texture, B[0]); const P = sfoca.uniforms.uP.value;
      P.set(4 / W, 0); passa(sfoca, B[0].texture, B[1]); P.set(0, 4 / H); passa(sfoca, B[1].texture, B[0]); P.set(8 / W, 0); passa(sfoca, B[0].texture, B[2]); P.set(0, 8 / H); passa(sfoca, B[2].texture, B[3]); P.set(18 / W, 0); passa(sfoca, B[3].texture, B[2]); P.set(0, 18 / H); passa(sfoca, B[2].texture, B[3]);
      const u = fine.uniforms; u.tB.value = B[0].texture; u.tC.value = B[3].texture; u.uV.value = vel; u.uN.value = notte; u.uB.value = notte ? .8 : .5; u.uT.value = t % 7; u.uC.value.set(.5, cy); passa(fine, A.texture, null); REN.shadowMap.autoUpdate = sh; },
    via() { A.dispose(); B.forEach(b => b.dispose()); g.dispose(); [luci, sfoca, fine].forEach(m => m.dispose()); W = 0; REN.debug.onShaderError = vecchio; }
  };
}
