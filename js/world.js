import * as T from '../vendor/three.module.min.js';
import * as M from './model.js';

const FAR = 30000;
const SKY = /* glsl */`
uniform vec3 uSun; uniform float uSunR, uLight, uHeat, uGlow, uT;
float hash(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float vnoise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  float a=hash(vec3(i,1.)), b=hash(vec3(i+vec2(1,0),1.)), c=hash(vec3(i+vec2(0,1),1.)), d=hash(vec3(i+vec2(1,1),1.));
  return mix(mix(a,b,f.x),mix(c,d,f.x),f.y); }
float fbm(vec2 p){ float s=0., a=.5; for(int i=0;i<4;i++){ s+=a*vnoise(p); p=p*2.03+7.1; a*=.5; } return s; }
vec3 sky(vec3 d){
  float up=max(d.y,0.), sh=uSun.y, day=smoothstep(-.12,.22,sh)*uLight, dusk=exp(-pow(sh*5.,2.))*uLight;
  float near=max(dot(d,uSun),0.);
  vec3 night=mix(vec3(.13,.19,.32),vec3(.025,.045,.115),pow(up,.42))*(1.+uGlow*2.2);
  vec3 blue=mix(vec3(.66,.82,.9),vec3(.14,.4,.72),pow(up,.52));
  vec3 c=mix(night,blue,day);
  c+=dusk*(vec3(1.,.42,.16)*pow(1.-up,5.)*(.28+.72*pow(near,3.))+vec3(.5,.16,.3)*pow(1.-up,2.)*.3);
  c=mix(c,mix(vec3(1.,.62,.28),vec3(.93,.3,.1),pow(up,.6)),uHeat*(.35+.65*day));
  return c;
}`;

const V = (a, b, c) => new T.Vector3(a, b, c);
const lam = (c, o = {}) => new T.MeshLambertMaterial({ color: c, ...o });

export function createWorld(canvas) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, logarithmicDepthBuffer: true, preserveDrawingBuffer: !!window.__film });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
  renderer.toneMapping = T.NoToneMapping;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(55, 1, .3, 90000);
  const U = { uSun: { value: V(0, 1, 0) }, uSunR: { value: .0047 }, uLight: { value: 1 }, uHeat: { value: 0 }, uGlow: { value: 0 }, uT: { value: 0 } };

  /* sky dome with stars, clouds and the Sun's disc */
  const dome = new T.Mesh(new T.SphereGeometry(60000, 48, 32), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, depthTest: false, uniforms: { ...U },
    vertexShader: `varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: SKY + `varying vec3 vD; void main(){ vec3 d=normalize(vD), c=sky(d);
      float day=smoothstep(-.14,.06,uSun.y)*uLight;
      vec3 g=floor(d*210.); float s=hash(g); vec3 q=fract(d*210.)-.5;
      c+=step(.994,s)*smoothstep(.36,.0,length(q))*(.45+2.2*pow(hash(g+3.),3.))*(1.-day)*(1.-uHeat)*step(0.,d.y)*(1.-min(uGlow,.7));
      float a=acos(clamp(dot(d,uSun),-1.,1.));
      if(d.y>0.){ vec2 p=d.xz/(d.y+.12); float f=smoothstep(.52,.86,fbm(p*1.3+vec2(uT*.01,0.)))*smoothstep(.02,.2,d.y)*(1.-uHeat);
        c=mix(c,mix(vec3(.06,.08,.14),vec3(1.),day)*(.75+.25*uLight),f*.5); }
      float vis=smoothstep(uSunR*1.02,uSunR*.985,a)*uLight, lim=sqrt(max(0.,1.-pow(min(a/uSunR,1.),2.)));
      vec3 hot=mix(vec3(1.,.97,.88),mix(vec3(1.,.55,.16),vec3(1.,.93,.7),pow(lim,.6)),uHeat);
      float gran=mix(1.,.93+.14*fbm(d.xy*46.+uT*.02),uHeat);
      c+=(vec3(1.,.8,.5)*exp(-a*mix(16.,5.,uHeat))*.6+vec3(1.,.9,.7)*exp(-a*110.)*.5)*uLight*smoothstep(-.1,.05,uSun.y)*(1.-uHeat*.5);
      c=mix(c,hot*gran,vis); gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`.replace('#include <colorspace_fragment>', '') }));
  dome.renderOrder = -10; dome.frustumCulled = false; scene.add(dome);

  /* the Moon, lit by the same Sun so its phase is right */
  const tex = new T.TextureLoader().load('img/moon.jpg'); tex.anisotropy = 8;
  const moonU = { ...U, map: { value: tex }, uFade: { value: 1 } };
  const moon = new T.Mesh(new T.SphereGeometry(1, 96, 64), new T.ShaderMaterial({ uniforms: moonU, depthTest: false, depthWrite: false,
    vertexShader: `varying vec3 vN,vW; varying vec2 vU; void main(){ vU=uv; vN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: SKY + `uniform sampler2D map; uniform float uFade; varying vec3 vN,vW; varying vec2 vU; void main(){
      vec3 n=normalize(vN), d=normalize(vW-cameraPosition); vec3 t=texture2D(map,vU).rgb; t=pow(t,vec3(.85));
      float l=smoothstep(-.02,.42,dot(n,uSun)); float day=smoothstep(-.12,.22,uSun.y)*uLight;
      vec3 lit=t*(l*vec3(1.42,1.36,1.24)+vec3(.022,.03,.05)*(1.-day));
      vec3 c=lit*mix(1.,.62,day)+sky(d)*mix(.35,.8,day);
      gl_FragColor=vec4(c,1.); }` }));
  moon.renderOrder = -9; scene.add(moon);
  const halo = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, blending: T.AdditiveBlending, uniforms: { o: { value: 0 }, k: { value: 1 } }, vertexShader: `varying vec2 p; void main(){ p=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`, fragmentShader: `uniform float o,k; varying vec2 p; void main(){ float d=length(p), e=max(d-k,0.)/(1.-k); gl_FragColor=vec4(vec3(.55,.68,1.)*o*pow(max(1.-e,0.),3.)*step(k*.96,d),1.); }` })); halo.renderOrder = -9.5; scene.add(halo);

  /* a torn Moon: grains that spread round the orbit */
  const N = window.innerWidth < 700 ? 40000 : 80000, pg = new T.BufferGeometry(), A = new Float32Array(N * 4), P0 = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const g = () => (Math.random() + Math.random() + Math.random()) / 1.5 - 1; A.set([Math.random() * 2 - 1, g(), g() * .16, Math.random()], i * 4); }
  pg.setAttribute('position', new T.BufferAttribute(P0, 3)); pg.setAttribute('a', new T.BufferAttribute(A, 4));
  const ringU = { ...U, uD: { value: 2.6 }, uS: { value: .27 }, uTh: { value: 0 }, uP: { value: 0 }, uPx: { value: 1 }, uLat: { value: M.K.lat * Math.PI / 180 } };
  const ring = new T.Points(pg, new T.ShaderMaterial({ uniforms: ringU, blending: T.AdditiveBlending, depthWrite: false, depthTest: false,
    vertexShader: `attribute vec4 a; uniform float uD,uS,uTh,uP,uPx,uLat; uniform vec3 uSun; varying float vL,vA;
      void main(){ float r=uD+uS*a.y*mix(1.,2.1,uP), th=uTh+a.x*3.1416*pow(uP,1.6)+ (1.-uP)*a.x*uS/uD - (r-uD)*uP*3.;
        vec3 m=vec3(r*cos(th),r*sin(th),uS*a.z*mix(4.,.35,uP)); vec3 o=vec3(cos(uLat),0.,sin(uLat)), v=m-o;
        float up=v.x*o.x+v.z*o.z, no=-v.x*o.z+v.z*o.x; vec3 d=normalize(vec3(-v.y,up,no));
        // Earth's shadow on the ring
        vec3 s=vec3(0.); s.y=-uSun.x; s.x=uSun.y*o.x-uSun.z*o.z; s.z=uSun.y*o.z+uSun.z*o.x; float al=dot(m,s); float sh=al<0.&&length(m-al*s)<1.?.04:1.;
        vL=sh*(.45+.75*a.w); vA=smoothstep(0.,.2,uP); vec4 p=viewMatrix*vec4(cameraPosition+d*${FAR}.,1.); gl_Position=projectionMatrix*p; gl_PointSize=uPx*(1.+1.3*a.w*a.w); }`,
    fragmentShader: `varying float vL,vA; void main(){ float q=length(gl_PointCoord-.5); if(q>.5) discard; gl_FragColor=vec4(vec3(.93,.9,.84)*vL,vA*.5); }` }));
  ring.renderOrder = -8; ring.frustumCulled = false; scene.add(ring);

  /* land */
  const height = (x, z) => {
    const shore = -200 + 22 * Math.sin(x * .011) + 9 * Math.sin(x * .037 + 1); // coast line
    const t = (z - shore); let h = t < 0 ? Math.max(-60, t * .16) : 2.2 * (1 - Math.exp(-t * .06)) + Math.max(0, t - 30) * .075 + Math.max(0, t - 120) ** 1.35 * .03;
    if (t > 40) h += 1.6 * Math.sin(x * .03 + z * .02) + Math.abs(x) * .012;
    return h;
  };
  const lg = new T.PlaneGeometry(2600, 1500, 170, 110); lg.rotateX(-Math.PI / 2); lg.translate(0, 0, -420);
  { const p = lg.attributes.position, col = [], c = new T.Color();
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), h = height(x, z); p.setY(i, h);
      const n = .5 + .5 * Math.sin(x * .13 + Math.sin(z * .17) * 2);
      c.set(h < -.5 ? '#a39773' : h < 2.3 ? '#dcc793' : h < 9 ? '#7d9a55' : '#5f8347').multiplyScalar(.93 + .1 * n); col.push(c.r, c.g, c.b); }
    lg.setAttribute('color', new T.Float32BufferAttribute(col, 3)); lg.computeVertexNormals(); }
  const landMat = lam('#fff', { vertexColors: true, flatShading: true }), land = new T.Mesh(lg, landMat); land.receiveShadow = true; scene.add(land);
  const bed = new T.Mesh(new T.CircleGeometry(45000, 64).rotateX(-Math.PI / 2), lam('#8f8463')); bed.position.y = -61; scene.add(bed);
  // far mountains, tall enough to measure a kilometre tide against
  const mts = new T.Group(); scene.add(mts); const mm = lam('#6f7f8c', { flatShading: true });
  for (const [x, z, h, w] of [[-8200, -15000, 1050, 3400], [-11500, -16000, 700, 3600], [-5600, -16800, 520, 3000], [9800, -19000, 820, 4200], [13500, -18000, 560, 3800]]) {
    const g = new T.ConeGeometry(w, h + 80, 9, 5), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = .22 * Math.sin(p.getX(i) * .003 + p.getZ(i) * .0041 + h); p.setX(i, p.getX(i) * (1 + k)); p.setY(i, p.getY(i) * (1 - .12 * Math.abs(k))); }
    g.computeVertexNormals(); const m = new T.Mesh(g, mm); m.position.set(x, h / 2 - 60, z); m.rotation.y = h; mts.add(m); }

  /* town */
  const town = new T.Group(); scene.add(town); const wins = lam('#26313d', { emissive: '#ffc561', emissiveIntensity: 0 });
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const walls = ['#f3e7d2', '#e9c9a1', '#d9e2e0', '#e6ae8d', '#f6f1e6', '#c9d6c4'].map(c => lam(c)), roofs = ['#b9502f', '#a4452c', '#7a3f35', '#54616b'].map(c => lam(c));
  const box = (w, h, d, m) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.castShadow = b.receiveShadow = true; return b; };
  const house = (x, z) => { const w = 8 + rnd() * 5, d = 7 + rnd() * 3, h = 5.5 + (rnd() * 3 | 0) * 3, y = Math.min(height(x, z), height(x + 4, z), height(x - 4, z)) - .4, g = new T.Group();
    const b = box(w, h, d, walls[rnd() * walls.length | 0]); b.position.y = h / 2; g.add(b);
    const rf = new T.Mesh(new T.CylinderGeometry(.01, d * .74, 3.4, 4, 1).rotateY(Math.PI / 4), roofs[rnd() * roofs.length | 0]); rf.scale.x = w / d; rf.position.y = h + 1.7; rf.castShadow = true; g.add(rf);
    for (let f = 0; f * 3 + 2 < h; f++) for (let k = -1; k <= 1; k++) for (const side of [1, -1]) if (rnd() > .18) { const q = new T.Mesh(new T.PlaneGeometry(1.2, 1.5), wins); q.position.set(k * w * .29, 2.1 + f * 3, side * (d / 2 + .03)); if (side < 0) q.rotation.y = Math.PI; g.add(q); }
    g.position.set(x, y, z); g.rotation.y = (rnd() - .5) * .5; town.add(g); };
  for (let i = 0; i < 74; i++) { const x = -190 + rnd() * 380, z = -168 + rnd() * 118; if (Math.abs(x) < 9 || height(x, z) < 1.6) continue; let ok = true; town.children.forEach(o => { if (Math.hypot(o.position.x - x, o.position.z - z) < 13.5) ok = false; }); if (ok) house(x, z); }
  { // church with a spire, for height
    const g = new T.Group(), b = box(9, 26, 9, walls[4]); b.position.y = 13; const s = new T.Mesh(new T.ConeGeometry(6.6, 17, 4).rotateY(Math.PI / 4), roofs[3]); s.position.y = 34; s.castShadow = true; const n = box(12, 10, 22, walls[4]); n.position.set(0, 5, 14); const r = new T.Mesh(new T.CylinderGeometry(.01, 8.4, 6, 4).rotateY(Math.PI / 4), roofs[3]); r.scale.z = 1.8; r.position.set(0, 13, 14); g.add(b, s, n, r); g.position.set(58, height(58, -118) - .5, -118); town.add(g); }
  const lampMat = new T.MeshBasicMaterial({ color: '#fff3c4' });
  { const g = new T.Group(); const rock = new T.Mesh(new T.DodecahedronGeometry(17, 1), lam('#7c7468', { flatShading: true })); rock.scale.y = .55; rock.position.y = -2; g.add(rock);
    for (let i = 0; i < 5; i++) { const s = new T.Mesh(new T.CylinderGeometry(3.3 - i * .28, 3.6 - i * .28, 6, 20), lam(i % 2 ? '#c8382c' : '#f6f2ea')); s.position.y = 9.5 + i * 6; s.castShadow = true; g.add(s); }
    const l = new T.Mesh(new T.CylinderGeometry(1.7, 1.7, 3, 12), lampMat); l.position.y = 38; const cap = new T.Mesh(new T.ConeGeometry(2.6, 3, 12), lam('#c8382c')); cap.position.y = 41; g.add(l, cap); g.position.set(-128, 0, -262); town.add(g); }
  { const g = new T.Group(), wood = lam('#8a6a48'); const p = box(5, .6, 78, wood); p.position.set(0, 3, -234); g.add(p); for (let i = 0; i < 9; i++) for (const s of [-2, 2]) { const q = box(.5, 14, .5, wood); q.position.set(s, -3.6, -200 - i * 9); g.add(q); } town.add(g); }
  const treeM = [lam('#4f7a3c'), lam('#3f6a38'), lam('#6a8f45')], trunk = lam('#6b4d36'), ig = new T.IcosahedronGeometry(1, 1);
  for (let i = 0; i < 150; i++) { const x = -330 + rnd() * 660, z = -175 + rnd() * 215, h = height(x, z); if (h < 2.4 || (Math.abs(x) < 26 + (z + 60) * .5 && z > -60)) continue; let ok = true; town.children.forEach(o => { if (o.position.lengthSq() && Math.hypot(o.position.x - x, o.position.z - z) < 8) ok = false; }); if (!ok) continue;
    const s = 2.2 + rnd() * 2.6, c = new T.Mesh(ig, treeM[rnd() * 3 | 0]); c.scale.set(s, s * 1.25, s); c.position.set(x, h + s * 1.7, z); c.castShadow = true; const t = new T.Mesh(new T.CylinderGeometry(.3, .4, s * 1.4, 6), trunk); t.position.set(x, h + s * .5, z); town.add(c, t); }
  const boats = []; for (const [x, z, s] of [[46, -290, 1], [-52, -345, 1.15], [120, -420, 1.3], [16, -520, 1.4]]) { const g = new T.Group(), hull = new T.Mesh(new T.SphereGeometry(4, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), lam(s > 1.2 ? '#2f5f8f' : '#b5432f')); hull.scale.set(.5, .5, 1.25); hull.position.y = 1.1; const mast = box(.22, 11, .22, trunk); mast.position.y = 6; const sh = new T.Shape(); sh.moveTo(0, 0); sh.lineTo(0, 9); sh.lineTo(4.4, 0); const sail = new T.Mesh(new T.ShapeGeometry(sh), lam('#fdf8ec', { side: T.DoubleSide })); sail.position.y = 2; sail.rotation.y = Math.PI / 2; sail.castShadow = true; g.add(hull, mast, sail); g.scale.setScalar(s); g.position.set(x, 0, z); g.rotation.y = 1.2 + x * .02; scene.add(g); boats.push(g); }

  /* you, on a deck that floats if it has to */
  const deck = new T.Group(); scene.add(deck); const plank = [lam('#a9855c'), lam('#9b7850'), lam('#b38f66')];
  for (let i = 0; i < 9; i++) { const p = box(9, .22, .62, plank[i % 3]); p.position.set(0, 0, -2.6 + i * .66); deck.add(p); }
  for (const s of [-4.2, 4.2]) { const b = new T.Mesh(new T.CylinderGeometry(.55, .55, 6, 14).rotateX(Math.PI / 2), lam('#c96f2b')); b.position.set(s, -.5, 0); deck.add(b); }
  const kid = new T.Group(), skin = lam('#c98f68'), shirt = lam('#d8342b'), jean = lam('#33507a'), hair = lam('#2b1d16');
  const cap = (r, l, m, x, y, z, rx = 0, rz = 0) => { const c = new T.Mesh(new T.CapsuleGeometry(r, l, 6, 14), m); c.position.set(x, y, z); c.rotation.set(rx, 0, rz); c.castShadow = true; kid.add(c); return c; };
  cap(.1, .5, jean, -.12, .4, 0); cap(.1, .5, jean, .12, .4, 0); cap(.165, .36, shirt, 0, .96, 0); cap(.13, .2, lam('#f2b33d'), 0, 1.02, .2); cap(.055, .3, shirt, -.24, 1.03, -.12, .75, -.3); cap(.055, .3, shirt, .24, 1.03, -.12, .75, .3);
  const head = new T.Mesh(new T.SphereGeometry(.2, 20, 16), skin); head.position.y = 1.55; const hr = new T.Mesh(new T.SphereGeometry(.225, 20, 14, 0, 7, 0, 1.75), hair); hr.position.set(0, 1.58, .035); hr.rotation.x = .5; kid.add(head, hr);
  const sheet = new T.Mesh(new T.PlaneGeometry(.62, .42), lam('#fbfbf7', { side: T.DoubleSide })); sheet.position.set(0, 1.08, -.36); sheet.rotation.x = -.7; kid.add(sheet); kid.position.set(-1.7, .1, -1.6); kid.scale.setScalar(1.12); deck.add(kid);

  /* the sea: also ice, and also lava */
  const seaU = { ...U, uMoon: { value: V(0, 1, 0) }, uML: { value: 0 }, uIce: { value: 0 }, uLava: { value: 0 } };
  const sea = new T.Mesh(new T.CircleGeometry(45000, 96).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: seaU,
    vertexShader: `#include <common>
      #include <logdepthbuf_pars_vertex>
      varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w;
      #include <logdepthbuf_vertex>
      }`,
    fragmentShader: `#include <common>
      #include <logdepthbuf_pars_fragment>
      ` + SKY + `uniform vec3 uMoon; uniform float uML,uIce,uLava; varying vec3 vW;
      vec2 grad(vec2 p){ float e=.6; float a=fbm(p); return vec2(fbm(p+vec2(e,0.))-a,fbm(p+vec2(0.,e))-a)/e; }
      void main(){
        #include <logdepthbuf_fragment>
        vec3 v=vW-cameraPosition; float L=length(v); v/=L; float fade=1./(1.+L*.004);
        vec2 g=grad(vW.xz*.12+vec2(uT*.35,uT*.22))*.8*fade+grad(vW.xz*.021-vec2(uT*.05,0.))*.5/(1.+L*.0006);
        vec3 n=normalize(vec3(-g.x,1.,-g.y)); vec3 r=reflect(v,n); r.y=abs(r.y); float fr=.03+.97*pow(1.-max(dot(-v,n),0.),5.);
        float day=smoothstep(-.12,.22,uSun.y)*uLight;
        vec3 deep=mix(vec3(.016,.038,.08)*(1.+uGlow*1.4),vec3(.03,.24,.33),day);
        vec3 c=mix(deep,sky(r),clamp(fr,0.,1.)*.92);
        c+=vec3(1.,.85,.6)*pow(max(dot(r,uSun),0.),420.)*2.4*uLight*step(0.,uSun.y);
        c+=vec3(.85,.9,1.)*pow(max(dot(r,uMoon),0.),mix(160.,26.,min(1.,uML*.18)))*min(.75,.2+uML*.12)*step(0.,uMoon.y)*(1.-day*.85)*step(.001,uML);
        float k=fbm(vW.xz*.03); vec3 ice=mix(vec3(.62,.74,.82),vec3(.92,.96,.98),smoothstep(.35,.6,k))*mix(.16,1.,day); c=mix(c,ice,uIce);
        float q=fbm(vW.xz*.05/(1.+L*.0008)+vec2(uT*.04,uT*.03)), w=smoothstep(.40,.60,q); vec3 lava=mix(vec3(1.,.62,.12)*1.15,vec3(.2,.035,.015),w)+vec3(.35,.06,0.)*(1.-w); c=mix(c,lava,uLava);
        c=mix(c,sky(normalize(vec3(v.x,.012,v.z))),smoothstep(3000.,40000.,L)*.9); gl_FragColor=vec4(c,1.); }` }));
  scene.add(sea);
  const steam = new T.Points(new T.BufferGeometry(), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: U.uT, o: { value: 0 }, y: { value: 0 }, px: { value: 1 } },
    vertexShader: `#include <common>
#include <logdepthbuf_pars_vertex>
attribute float s; uniform float uT,y,px; varying float a; void main(){ float k=fract(s*7.3+uT*.09*(.6+s)); vec3 p=position; p.y=y+k*120.; p.x+=sin(uT*.3+s*40.)*18.*k; a=sin(k*3.14); vec4 q=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*q; gl_PointSize=min(px*420.,px*46000./-q.z*(.4+k));
#include <logdepthbuf_vertex>
}`,
    fragmentShader: `#include <common>
#include <logdepthbuf_pars_fragment>
uniform float o; varying float a; void main(){
#include <logdepthbuf_fragment>
 float d=length(gl_PointCoord-.5); gl_FragColor=vec4(1.,.95,.88,smoothstep(.5,0.,d)*.11*a*o); }` }));
  { const n = 260, p = new Float32Array(n * 3), s = new Float32Array(n); for (let i = 0; i < n; i++) { p.set([(rnd() - .5) * 1500, 0, -230 - rnd() * 1100], i * 3); s[i] = rnd(); } steam.geometry.setAttribute('position', new T.BufferAttribute(p, 3)); steam.geometry.setAttribute('s', new T.BufferAttribute(s, 1)); steam.frustumCulled = false; scene.add(steam); }

  const hemi = new T.HemisphereLight('#cfe4f5', '#7c7355', 1), sunL = new T.DirectionalLight('#fff', 1); scene.add(hemi, sunL, sunL.target);
  sunL.castShadow = true; sunL.shadow.mapSize.set(2048, 2048); Object.assign(sunL.shadow.camera, { left: -210, right: 210, top: 170, bottom: -170, near: 10, far: 1400 }); sunL.shadow.bias = -.0006; sunL.shadow.normalBias = .6;

  /* state */
  const S = { mode: 'moon', D: M.K.moonD, s: M.K.moonR, t: 0, run: true, speed: 1, water: 0, tear: 0, heat: 0, look: { x: 0, y: 0 }, th: 0, ang: .5 };
  let pw = 1, ph = 1;
  let top = 0, bot = 0; const frame = (t, b) => { top = t; bot = b; resize(pw, ph); };
  function resize(w, h) { pw = w; ph = h; const pr = window.__film ? 1 : Math.min(devicePixelRatio || 1, 1.75); renderer.setPixelRatio(pr); renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w / h < .9 ? 86 : 76; if (top || bot) cam.setViewOffset(w, h, 0, (bot - top) / 2, w, h); else cam.clearViewOffset(); cam.updateProjectionMatrix(); ringU.uPx.value = pr * Math.max(.9, h / 800); steam.material.uniforms.px.value = pr * h / 900; }
  const ease = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
  const tmp = V(0, 0, 0), black = new T.Color('#1c1512'), base = new T.Color('#fff');

  function set(mode, D, s) { S.mode = mode; S.D = D; S.s = s; }
  function morph(D, s) { S.th0 = S.th; S.t0 = S.t; S.D = D; S.s = s; } // change the distance, keep the Moon where it is
  // Start the scene when there is something to see: night, with the Moon about to cross the view
  function begin(ahead = cam.aspect < .9 ? .28 : .5) { const o = M.opening(S.mode, S.D, S.s, ahead); S.t = S.t0 = o.t; S.th0 = o.th; S.tear = 0; S.pitch = undefined; }
  function step(dt) {
    // Time runs at about an hour a second; slower when the Moon whips round.
    const w = S.mode === 'sun' ? 1 / 24 : Math.abs(1 / M.month(S.D, S.s) - 1 / 24), seen = S.mode === 'sun' ? S.sunDir : S.moonDir;
    const away = seen && (seen[1] < -.08 || seen[2] > -.12), rate = Math.min(3, Math.max(.08, 4.2 / (360 * w))) * (away ? 5 : 1);
    if (S.run) S.t += dt * rate * S.speed;
    U.uT.value += dt;
    let light = 1, hot = 0, water = 0, ice = 0, lava = 0;
    const sun = M.sunAt(S.t); let sd = sun.dir, sr = .0047; S.sunDir = sd;
    if (S.mode === 'sun') {
      const temp = M.groundTemp(S.D, S.s); S.temp = temp; sr = Math.asin(Math.min(.999, S.s / (S.D - 1)));
      hot = Math.max(0, Math.min(1, (temp - 60) / 500)); lava = temp > 1100 ? 1 : 0; ice = temp < -8 ? 1 : 0; if (temp > 100 && !lava) water = -90;
      moon.visible = halo.visible = false; ring.visible = false; seaU.uML.value = 0; U.uGlow.value = ease(U.uGlow.value, 0, 2, dt);
    } else {
      const q = M.moonAt(S.t, S.D, S.s, S.t0, S.th0); S.ang = q.angle; S.moonDir = q.dir; S.th = q.th;
      const torn = M.fate(S.D, S.s) === 'ring'; S.tear = ease(S.tear, torn ? 1 : 0, torn ? .22 : 2.5, dt); const p = S.tear;
      water = M.tide(S.D, S.s, q.zenith) * (1 - Math.min(1, p * 1.05));
      const R = FAR * Math.sin(q.angle * Math.PI / 360) * Math.max(0, 1 - p * 1.35);
      moon.visible = R > 1; ring.visible = p > .02; ringU.uP.value = p; ringU.uD.value = S.D; ringU.uS.value = S.s; ringU.uTh.value = q.th;
      tmp.set(...q.dir); moon.position.copy(cam.position).addScaledVector(tmp, FAR); moon.scale.set(R, R, R * (1 + p)); moon.lookAt(cam.position); moon.rotateY(-Math.PI / 2);
      seaU.uMoon.value.copy(tmp); halo.visible = moon.visible; halo.position.copy(moon.position); halo.lookAt(cam.position); const HR = R + 1400 + R * .5; halo.scale.setScalar(HR); halo.material.uniforms.k.value = R / HR; halo.material.uniforms.o.value = .55 * Math.max(0, 1 - Math.max(0, sd[1] + .1) * 5) * (S.phase ?? 1); const lit = Math.max(0, .5 - .5 * (q.dir[0] * sd[0] + q.dir[1] * sd[1] + q.dir[2] * sd[2])); S.phase = lit;
      const ml = lit * M.moonlight(S.D, S.s) * Math.max(0, Math.min(1, q.dir[1] * 6 + .3)) * (1 - p); seaU.uML.value = ml; U.uGlow.value = ease(U.uGlow.value, Math.min(.8, .03 * ml ** .55), 3, dt);
      // eclipse: how much of the Sun the Moon covers from here
      const a = Math.acos(Math.max(-1, Math.min(1, q.dir[0] * sd[0] + q.dir[1] * sd[1] + q.dir[2] * sd[2]))), rm = q.angle * Math.PI / 360 * (1 - p); light = 1 - .985 * Math.max(0, Math.min(1, (rm + sr - a) / (2 * sr)));
    }
    S.light = ease(S.light ?? 1, light, 9, dt); U.uLight.value = S.light; U.uSun.value.set(...sd); U.uSunR.value = ease(U.uSunR.value, sr, 3, dt);
    S.heat = ease(S.heat, hot, 1.2, dt); U.uHeat.value = S.heat; seaU.uLava.value = ease(seaU.uLava.value, lava, .55, dt); seaU.uIce.value = ease(seaU.uIce.value, ice, .8, dt);
    steam.material.uniforms.o.value = ease(steam.material.uniforms.o.value, S.mode === 'sun' && hot > .05 ? 1 : 0, 1, dt); steam.visible = steam.material.uniforms.o.value > .02;
    { const next = ease(S.water, water, S.mode === 'sun' ? .5 : 5, dt), calm = (S.water < -1 ? 45 : S.water < 55 ? 12 : 60 + S.water) * dt; S.water = S.mode === 'moon' && S.water > -70 && next > S.water ? Math.min(next, S.water + calm) : next; } // slow enough to watch the town go under if (lava) S.water = ease(S.water, 0, 4, dt);
    const bob = Math.sin(U.uT.value * .9) * .12; sea.position.set(0, S.water, 0); steam.material.uniforms.y.value = S.water;
    boats.forEach((b, i) => { const g = height(b.position.x, b.position.z) + .4; b.position.y = Math.max(g, S.water + .12 * Math.sin(U.uT.value * 1.1 + i)); const dry = S.water < g; b.rotation.z = ease(b.rotation.z, dry ? .5 : .05 * Math.sin(U.uT.value + i), 3, dt); b.visible = seaU.uLava.value < .3; });
    const home = height(0, 34) + .5, float = S.water + 1.1; deck.position.set(0, Math.max(home, float + bob), 34); deck.rotation.z = float > home ? .012 * Math.sin(U.uT.value * .8) : 0; S.afloat = float > home;
    const portrait = cam.aspect < .9; cam.position.set(portrait ? .4 : .5, deck.position.y + 2.5, 34 + (portrait ? 6.4 : 4.6));
    const half = Math.atan(Math.tan(cam.fov * Math.PI / 360) * Math.max(.2, (ph - top - bot) / ph)), low = half * .52; let aim = low;
    if (S.mode === 'moon' && S.moonDir && S.tear < .5 && Math.abs(S.moonDir[0]) < .8 && S.moonDir[2] < 0 && S.moonDir[1] > 0) aim = Math.max(low, Math.min(half - .045, Math.asin(S.moonDir[1]) / Math.max(.86, Math.cos(Math.asin(S.moonDir[0]) * .5)) + S.ang * Math.PI / 360 - half + .015));
    if (S.mode === 'sun') aim = Math.min(half - .045, low * 1.5);
    S.pitch = S.fixPitch ?? ease(S.pitch ?? low, aim, 1.1, dt); const base_y = S.pitch; cam.rotation.set(0, 0, 0); cam.rotation.order = 'YXZ'; cam.rotation.y = -S.look.x; cam.rotation.x = base_y + S.look.y;
    dome.position.copy(cam.position);
    // light
    const day = Math.max(0, Math.min(1, (sd[1] + .06) * 3.2)) * S.light, ml = Math.min(1.5, .3 * (seaU.uML.value || 0) ** .35), useMoon = day < .06 && S.mode === 'moon' && S.moonDir[1] > .02;
    tmp.set(...(useMoon ? S.moonDir : sd)); if (tmp.y < .06) tmp.y = .06; sunL.position.copy(tmp).multiplyScalar(600).add(V(0, 0, -90)); sunL.target.position.set(0, 0, -90);
    sunL.color.set(useMoon ? '#b9ccf2' : sd[1] < .3 ? '#ffc58a' : '#fff1da'); sunL.intensity = useMoon ? ml : day * 2.5;
    hemi.intensity = .62 * (1 - day) + day * 1.35 + ml * .45 + S.heat * .5; hemi.color.set(day > .1 ? '#cfe4f5' : '#5c78b0').lerp(new T.Color('#ff9a55'), S.heat); hemi.groundColor.set('#7c7355');
    wins.emissiveIntensity = (1 - Math.min(1, day * 2.4)) * (1 - S.heat); lampMat.color.set(day < .3 ? '#fff0b0' : '#dfe6e6');
    const ch = seaU.uLava.value; landMat.color.copy(base).lerp(black, ch * .92); landMat.emissive.set('#ff4a12'); landMat.emissiveIntensity = ch * .2; bed.material.color.set('#8f8463').lerp(black, ch); town.visible = ch < .82; town.scale.y = 1 - ch * .5;
    mm.color.set('#6f7f8c').lerp(new T.Color('#9db4c6'), day * .35).lerp(new T.Color('#3a1a12'), S.heat);
    renderer.render(scene, cam);
  }
  const spot = new T.Vector3(); // where the Moon is on screen, for its label
  const where = () => { if (!S.moonDir) return null; spot.copy(cam.position).add(tmp.set(...S.moonDir).multiplyScalar(1000)); spot.project(cam); return spot.z < 1 && S.moonDir[2] < .2 ? { x: (spot.x + 1) / 2 * pw, y: (1 - spot.y) / 2 * ph } : null; };
  return { frame, where, S, set, morph, begin, step, resize, renderer, cam, scene, height };
}
