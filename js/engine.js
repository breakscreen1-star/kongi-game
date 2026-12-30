/* 그리기 엔진: 조명, 캐릭터 무리, 소품, 이펙트 */
(function () {
'use strict';
const T = THREE, V3 = (x, y, z) => new T.Vector3(x, y, z), rnd = Math.random, TAU = Math.PI * 2;
const E = window.Eng = {};
/* 화소 셈 줄이기: 꺼져 있거나 닿지 않는 점조명은 건너뛰고, 그림자는 네 귀퉁이가 같으면 거기서 끝낸다. 보이는 결과는 같다 */
{ const K = T.ShaderChunk, sub = (k, a, b) => { const s = K[k].replace(a, b); if (s === K[k]) console.warn('셰이더 고침 실패', k); K[k] = s; };
  sub('lights_fragment_begin', /(getPointLightInfo\( pointLight[\s\S]*?)(RE_Direct\( directLight[^;]*;)/, '$1if ( directLight.visible ) { $2 }');
  sub('shadowmap_pars_fragment', /shadow = \(\s*texture2DCompare\( shadowMap, shadowCoord\.xy \+ vec2\( dx0, dy0 \)[\s\S]*?\) \* \( 1\.0 \/ 17\.0 \);/, m => { const L = m.match(/texture2DCompare\([\s\S]*?shadowCoord\.z \)/g), c = [0, 2, 14, 16].filter(i => L[i]); return `float c4 = ${c.map(i => L[i]).join(' + ')}; if ( c4 < .5 || c4 > 3.5 ) shadow = c4 * .25; else shadow = ( c4 + ${L.filter((q, i) => !c.includes(i)).join(' + ')} ) / 17.0;`; }); }
let R, scene, cam, sun, hemi, lamps = [], cv;
const U = E.uni = {uHero: {value: V3(0, 0, 0)}, uDark: {value: new T.Vector3(9, 20, .06)}, uTime: {value: 0}, uFog: {value: new T.Color('#0a0810')}, uRim: {value: new T.Color('#6a7aa8')}};
E.init = c => {
  cv = c; R = E.R = new T.WebGLRenderer({canvas: c, antialias: true, powerPreference: 'high-performance', stencil: false}); R.debug.checkShaderErrors = false; R.setClearColor('#07050c'); R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.25; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.info.autoReset = false;
  scene = E.scene = new T.Scene(); cam = E.cam = new T.PerspectiveCamera(32, 1, 1, 90);
  hemi = new T.HemisphereLight('#8a92c8', '#3a2a3c', .7); sun = new T.DirectionalLight('#b8c4ff', 1.2); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, {left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 60}); sun.shadow.bias = -.002; sun.shadow.normalBias = .03; scene.add(hemi, sun, sun.target);
  for (let i = 0; i < 4; i++) { const p = new T.PointLight('#ffb060', 0, 12, 1.5); lamps.push(p); scene.add(p); } FXB.init(); E.lost = false; c.addEventListener('webglcontextlost', e => { e.preventDefault(); E.lost = true; KBOOT.panel('화면을 다시 준비하는 중이다냥…'); });
  /* 연결이 돌아오면 three가 그림을 모두 다시 올린다. 다시 켜지 않고 하던 자리에서 잇는다 */
  c.addEventListener('webglcontextrestored', () => { R.shadowMap.needsUpdate = true; E.lost = false; E.size(); KBOOT.hide(); });
};
const LIFT = E.LIFT = [1.5, 1.1, .6]; E.mood = m => { hemi.color.set(m.sky); hemi.groundColor.set(m.gnd); { /* 어두운 방일수록 많이 올린다. 등불 둘레만 밝고 나머지가 까맣던 것을 고르게 편다 */ const dk = m.dark[0] < 900, k = dk ? 1 : 0; hemi.intensity = m.hi + k * LIFT[0] * Math.max(.4, 1.25 - m.hi); } sun.color.set(m.sun); sun.intensity = m.si + (m.dark[0] < 900 ? LIFT[1] * Math.max(.3, 1.8 - m.si) : 0); U.uFog.value.set(m.fog); R.setClearColor(new T.Color(m.fog).multiplyScalar(m.dark[0] < 900 ? 1.7 : 1)); if (m.dark[0] < 900) U.uFog.value.offsetHSL(0, 0, .03); U.uDark.value.set(...m.dark); if (m.dark[0] < 900) { U.uDark.value.y += 4; U.uDark.value.z = Math.max(m.dark[2], LIFT[2]); } U.uRim.value.set(m.rim); E.lamp = m.lamp; };
/* 화면 크기와 화질 */
let pr = 1.6, W = 1, H = 1; E.q = 1; E.px = 2.6;
E.size = () => { W = innerWidth; H = innerHeight; /* 접는 폰이나 태블릿처럼 넓은 화면은 화소 수로 한 번 더 묶는다 */ R.setPixelRatio(Math.min(pr, window.devicePixelRatio || 1, Math.max(1, Math.sqrt(E.px * 1e6 / (W * H))))); R.setSize(W, H, false); cam.aspect = W / H; const tall = H > W; cam.fov = tall ? 44 : 31; cam.updateProjectionMatrix(); E.dist = tall ? 19 : 17.4; };
E.setPR = v => { v = Math.max(.8, Math.min(2.4, v)); if (Math.abs(v - pr) > .04) { pr = v; E.size(); } }; E.getPR = () => pr;
/* 화소마다 셈하는 점조명 수: 켜고 끄면 밝기가 달라지므로 어느 화질이든 넷 */
E.lamps = n => lamps.forEach((p, i) => { p.visible = i < n; });
E.shadow = q => { sun.castShadow = q > 0; const s = q > 1 ? 1024 : 768; if (sun.shadow.mapSize.x !== s) { sun.shadow.mapSize.set(s, s); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } } };
/* 카메라: 45도로 내려다본다 */
const look = V3(0, 0, 0); let shk = 0, zoom = 1; E.shake = v => { if (E.noShake) return; shk = Math.min(1.2, Math.max(shk, v)); }; E.zoom = z => { zoom = z; };
const PITCH = .775;
/* 사용자가 손가락으로 맞춘 카메라. z 거리(배), p 내려다보는 각(라디안), r 옆으로 돈 각. ux,uz 는 주인공에서 카메라로 가는 땅 위의 방향이고 화면 오른쪽은 (uz, -ux)다.
   이동 막대, 기술 겨누기, 작은 지도, 화면 밖 거르기가 모두 이 방향을 쓴다. ap, ad 는 벽을 피해 실제로 쓰는 각과 거리(배) */
const CA = E.ca = {z: 1, p: PITCH, r: 0, ux: .7071, uz: .7071, ap: PITCH, ad: 1, lp: PITCH}, lim = (v, a, b) => Math.max(a, Math.min(b, v)); E.PITCH = PITCH;
E.camSet = (o, snap) => { o = o || {}; const f = (v, d) => Number.isFinite(v) ? v : d; CA.z = lim(f(o.z, 1), .28, 1.5); CA.p = lim(f(o.p, PITCH), .1, 1.35); CA.r = f(o.r, 0) % (Math.PI * 2); const a = Math.PI / 4 + CA.r; CA.ux = Math.sin(a); CA.uz = Math.cos(a); if (snap) { CA.ap = CA.lp = CA.p; CA.ad = 1; } cullAt = null; };
/* 카메라와 주인공 사이에 벽이 서면 벽에 닿기 전까지 당기고, 너무 가까우면 벽 위로 올려다 본다. 벽 높이는 칸마다 다르다(기본 방향의 앞쪽 벽은 낮아서 걸리지 않는다) */
const dodge = (d, dt, snap) => { let p = CA.p, m = 1; const w = window.World; if (w && w.H && w.cell) { const c = Math.cos(p), t = Math.tan(p); for (let q = .5; q < d * c; q += .35) { const y = .8 + t * q; if (y > 2.9) break; const X = Math.floor((look.x + CA.ux * q) / 2), Z = Math.floor((look.z + CA.uz * q) / 2), h = X >= 0 && Z >= 0 && X < w.N && Z < w.N && !w.G[X + Z * w.N] ? w.H[X + Z * w.N] : 0; if (!(h > y - .15)) continue; const n = (q - .5) / c; if (n > 3.6) m = n / d; else p = Math.min(1.15, Math.max(p, Math.atan((h - .5) / Math.max(.5, q - .3)))); break; } } /* 마을에서 낮고 멀리 보면 천막과 가게 지붕이 앞을 덮어 조금 당긴다 */ if (window.Game && Game.mode === 'town') m = Math.min(m, (8.5 + 30 * Math.max(0, p - .25)) / (d * Math.cos(p))); const go = (v, g, up) => snap ? g : v + (g - v) * (1 - Math.exp(-(dt || .016) * (up ? 9 : 2.2))); if (Math.abs(CA.ap - p) > .002 || Math.abs(CA.ad - m) > .002) cullAt = null; CA.ap = CA.p !== CA.lp ? Math.max(p, CA.ap + CA.p - CA.lp) : go(CA.ap, p, p > CA.ap); CA.lp = CA.p; CA.ad = go(CA.ad, m, m < CA.ad); };
/* 처음 화면처럼 카메라를 마음대로 둘 때: {p: 자리, t: 보는 곳, fov, sun: 해 자리} */
E.free = v => { const on = !!v; if (on !== !!E.view) { cam.far = on ? 900 : 90; cam.near = on ? .5 : 1; E.view = v; if (!on) E.size(); cullAt = null; } E.view = v; if (!v) return; let ox = 0, oy = 0; if (shk > .01) { ox = (rnd() - .5) * shk * .7; oy = (rnd() - .5) * shk * .7; shk *= .9; } look.set(v.t[0], 0, v.t[2]); if (cam.fov !== v.fov) { cam.fov = v.fov; } cam.updateProjectionMatrix(); cam.position.set(v.p[0] + ox, v.p[1] + oy, v.p[2] - ox); cam.lookAt(v.t[0] + ox * .5, v.t[1] + oy * .5, v.t[2] - ox * .5); cam.updateMatrixWorld(); };
E.camTo = (x, z, dt, snap) => { const k = snap ? 1 : 1 - Math.exp(-dt * 7); look.x += (x - look.x) * k; look.z += (z - look.z) * k; const d0 = E.dist * zoom * CA.z; dodge(d0, dt, snap); const d = d0 * CA.ad, sk = Math.min(1, CA.z + .15); let ox = 0, oy = 0; if (shk > .01) { ox = (rnd() - .5) * shk * sk; oy = (rnd() - .5) * shk * sk; shk *= Math.exp(-dt * 7); } const cx = Math.cos(CA.ap) * d, cy = Math.sin(CA.ap) * d; cam.position.set(look.x + CA.ux * cx + CA.uz * ox, Math.max(.3, cy + .8 + oy), look.z + CA.uz * cx - CA.ux * ox); cam.lookAt(look.x + CA.uz * ox * .6, .8 + oy * .6, look.z - CA.ux * ox * .6); cam.updateMatrixWorld(); E.look = look; seeGround(); };
const pv = V3(0, 0, 0); E.toScreen = (x, y, z) => { pv.set(x, y, z).project(cam); return [(pv.x * .5 + .5) * W, (.5 - pv.y * .5) * H, pv.z]; };
/* 화면에 보이는 땅(사다리꼴)을 카메라에서 바로 셈한다. 폴더블처럼 네모난 화면이나 확대에도 맞는다 */
const VG = {t: -15, b: 10, wt: 14, wb: 14}; const seeGround = () => { const e = cam.position, h = cam.fov * Math.PI / 360, th = Math.tan(h), f = V3(look.x - e.x, .8 - e.y, look.z - e.z).normalize(), rt = V3(CA.uz, 0, -CA.ux), u = V3().crossVectors(rt, f).normalize(), at = (sx, sy) => { const d = f.clone().addScaledVector(rt, sx * th * cam.aspect).addScaledVector(u, sy * th), l = Math.hypot(d.x, d.z) || 1, k = d.y < 0 ? Math.min(-e.y / d.y, 46 / l) : 46 / l, X = e.x + d.x * k - look.x, Z = e.z + d.z * k - look.z; return [X * CA.uz - Z * CA.ux, X * CA.ux + Z * CA.uz]; }, a = at(1, 1), b = at(1, -1); VG.t = Math.min(a[1], b[1]); VG.b = Math.max(a[1], b[1]); VG.wt = Math.abs(a[0]); VG.wb = Math.abs(b[0]); }; E.VG = VG;
const near = (x, z, r) => { if (E.view) return true; const dx = x - look.x, dz = z - look.z, a = Math.abs(dx * CA.uz - dz * CA.ux), b = dx * CA.ux + dz * CA.uz; if (b < VG.t - r || b > VG.b + r + 1.8) return false; const k = Math.max(0, Math.min(1, (b - VG.t) / (VG.b - VG.t))); return a < VG.wt + (VG.wb - VG.wt) * k + r; }; E.near = near;

/* ── 재질 ── */
const VH = `attribute vec4 aC; attribute vec4 aB; attribute vec4 iL;
#ifdef BONES
uniform highp sampler2D uB; attribute vec4 iA; attribute vec4 iP; attribute vec4 iT; attribute vec4 iR;
mat4 bone(float f){ int x=int(aB.x+.5)*3, y=int(f+.5); return transpose(mat4(texelFetch(uB,ivec2(x,y),0),texelFetch(uB,ivec2(x+1,y),0),texelFetch(uB,ivec2(x+2,y),0),vec4(0.,0.,0.,1.))); }
#endif
uniform vec3 uHero; uniform vec3 uDark; varying vec3 vCol; varying vec4 vI; varying vec3 vBL; varying vec4 vTi; varying vec4 vRi; varying float vDk; varying vec3 vLp;
`, FH = `uniform vec3 uFog; uniform vec3 uRim; varying vec3 vCol; varying vec4 vI; varying vec3 vBL; varying vec4 vTi; varying vec4 vRi; varying float vDk; varying vec3 vLp;
float hsh(vec3 p){ p=fract(p*.3183+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
/* 네모 칸이 보이지 않게 이은 무늬. 사라지는 모습이 깨진 화소처럼 보이지 않는다 */
float nsh(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(hsh(i),hsh(i+vec3(1,0,0)),f.x),mix(hsh(i+vec3(0,1,0)),hsh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hsh(i+vec3(0,0,1)),hsh(i+vec3(1,0,1)),f.x),mix(hsh(i+vec3(0,1,1)),hsh(i+vec3(1,1,1)),f.x),f.y),f.z); }
`;
const BN = `#ifdef BONES
 mat4 bm=bone(iA.x); if(iA.z>.001) bm=bm*(1.-iA.z)+bone(iA.y)*iA.z; if(iP.w>.001){ mat4 bp=bone(iP.x); if(iP.z>.001) bp=bp*(1.-iP.z)+bone(iP.y)*iP.z; bm=bm*(1.-iP.w)+bp*iP.w; } vec3 objectNormal=mat3(bm)*normal;
#else
 vec3 objectNormal=normal;
#endif
`, BV = `#ifdef BONES
 vec3 transformed=(bm*vec4(position,1.)).xyz;
#else
 vec3 transformed=position;
#endif
`;
const VEND = `vCol=aC.rgb*aC.rgb; vI=vec4(aB.y,aB.z,aB.w,0.); vBL=iL.rgb; vLp=position;
#ifdef BONES
 vI.w=iA.w; vTi=iT; vRi=iR;
#else
 vTi=vec4(1.,1.,1.,0.); vRi=vec4(0.);
#endif
 vec4 wq=vec4(transformed,1.);
#ifdef USE_INSTANCING
 wq=instanceMatrix*wq;
#endif
 vDk=mix(1.,uDark.z,smoothstep(uDark.x,uDark.y,distance(wq.xz,uHero.xz)));
`;
function patch(m, bones, gh) {
  if (bones) m.defines = gh ? {BONES: 1, GHOST: 1} : {BONES: 1}; m.onBeforeCompile = s => { Object.assign(s.uniforms, U); if (bones) s.uniforms.uB = {value: bones};
    s.vertexShader = VH + s.vertexShader.replace('#include <beginnormal_vertex>', BN).replace('#include <begin_vertex>', BV + VEND);
    s.fragmentShader = FH + s.fragmentShader.replace('#include <color_fragment>', `diffuseColor.rgb*=vCol*vTi.rgb; float edge=0.;
 #ifndef GHOST
 if(vTi.w>.001){ float h=clamp((nsh(vLp*.3)-.5)*1.5+.5,0.,1.); if(h<vTi.w) discard; edge=smoothstep(vTi.w+.16,vTi.w,h); }
 if(vI.z<.99){ if(mod(gl_FragCoord.x+gl_FragCoord.y,2.)<.5) discard; }
 #else
 diffuseColor.a=1.-vTi.w;
 #endif
`).replace('#include <opaque_fragment>', `
 vec3 Vd=normalize(vViewPosition); float nv=clamp(dot(normal,Vd),0.,1.); vec3 dc=diffuseColor.rgb;
 outgoingLight+=dc*vBL+dc*vI.x*1.6;
 #if NUM_DIR_LIGHTS > 0
 { vec3 hv=normalize(directionalLights[0].direction+Vd); outgoingLight+=directionalLights[0].color*pow(max(dot(normal,hv),0.),42.)*vI.y*.8; }
 #endif
 #if NUM_POINT_LIGHTS > 0
 { vec3 ld=pointLights[0].position+vViewPosition; vec3 hv=normalize(normalize(ld)+Vd); outgoingLight+=pointLights[0].color*.05*pow(max(dot(normal,hv),0.),30.)*vI.y; }
 #endif
 #ifdef BONES
 /* 털과 얼굴이 하얗게 날아가지 않게 아주 밝은 곳만 색을 지키며 누른다 */ { float mx=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b)); if(mx>.5) outgoingLight*=(.5+.42*(1.-exp(-(mx-.5)/.42)))/mx; }
 #endif
 float rm=pow(1.-nv,3.); outgoingLight+=rm*(uRim*.35*(dc+.15)+vRi.rgb*vRi.w);
 outgoingLight=mix(outgoingLight,vec3(1.3,1.2,1.1),vI.w*.36)+edge*vec3(3.,1.1,.25);
 outgoingLight=mix(uFog*.35,outgoingLight,vDk);
 #ifdef GHOST
 outgoingLight=vRi.rgb*(rm*.9+.1);
 #endif
 #include <opaque_fragment>`); };
  m.customProgramCacheKey = () => bones ? gh ? 'chrg' : 'chr' : 'prp'; return m;
}
const depthMat = b => { const d = new T.MeshDepthMaterial({depthPacking: T.RGBADepthPacking}); d.defines = {BONES: 1}; d.onBeforeCompile = s => { s.uniforms.uB = {value: b}; s.vertexShader = VH.replace('uniform vec3 uHero; uniform vec3 uDark;', '').replace(/varying [^;]+;/g, '') + s.vertexShader.replace('#include <begin_vertex>', BN + BV); }; d.customProgramCacheKey = () => 'chrd'; return d; };
/* ── 캐릭터 무리: 종류마다 그리기 호출 한 번 ── */
const crowds = new Map(), mt = new T.Matrix4(), qt = new T.Quaternion(), up = V3(0, 1, 0), sc = V3(1, 1, 1), ps = V3(0, 0, 0), eu = new T.Euler(0, 0, 0, 'YXZ');
const BL = {atk: .08, a1: .07, a2: .07, a3: .07, k1: .08, k2: .08, k3: .08, k4: .08, k5: .08, cast: .07, cast2: .07, slam: .07, spin: .08, dash: .06, roll: .06, hurt: .05, kb: .05, idle: .22, rdy: .18, walk: .13, die: .06};
/* 그림자를 그릴 때만 가장 가벼운 도형 구간으로 바꾼다 */
const lowShadow = m => { const l = m.geometry.userData.lv; if (!l) return; let a = 0, b = 0; m.onBeforeShadow = (r, o, c, sc, g) => { a = g.drawRange.start; b = g.drawRange.count; g.setDrawRange(l[2][0], l[2][1]); }; m.onAfterShadow = (r, o, c, sc, g) => { g.setDrawRange(a, b); }; };
/* 내 캐릭터와 가까이서 보는 화면(시작 화면, 꾸미기, 장비창)은 원래 도형, 나머지는 싸움터용 도형 */
E.me = ''; E.fine = 1;
class Crowd {
  constructor(id, cap, gh) { const b = this.b = Mdl.get(id); let g = b.geo; /* 잔상은 같은 도형을 비쳐 보이게 한 번 더 그린다 */ if (gh) { g = new T.BufferGeometry(); g.setIndex(b.geo.index); for (const k in b.geo.attributes) if (!/^i[APTLR]$/.test(k)) g.setAttribute(k, b.geo.attributes[k]); g.setDrawRange(...b.geo.userData.lv[1]); g.userData = {lv: b.geo.userData.lv}; } this.g = g; this.gh = gh; this.id = id; this.pal = /^pal:/.test(id); this.herd = /^foe/.test(id) && !!b.geo.userData.lv[3]; this.cap = cap; this.n = 0; const at = k => { const a = new T.InstancedBufferAttribute(new Float32Array(cap * 4), 4); a.setUsage(T.DynamicDrawUsage); g.setAttribute(k, a); return a; }; this.A = at('iA'); this.Pv = at('iP'); this.Ti = at('iT'); this.L = at('iL'); this.Rm = at('iR');
    const m = this.m = new T.InstancedMesh(g, patch(new T.MeshLambertMaterial(gh ? {map: b.map, transparent: true, depthWrite: false, blending: T.AdditiveBlending} : {map: b.map}), b.bones, gh), cap); m.customDepthMaterial = depthMat(b.bones); m.castShadow = !gh; m.receiveShadow = !gh; m.frustumCulled = false; m.matrixAutoUpdate = false; m.count = 0; if (!gh) lowShadow(m); m.instanceMatrix.setUsage(T.DynamicDrawUsage); scene.add(m); }
  push(o) { if (this.n >= this.cap) return; const i = this.n++; ps.set(o.x, o.y || 0, o.z); eu.set(o.pitch || 0, o.vyaw === undefined ? o.yaw || 0 : o.vyaw, o.roll || 0); qt.setFromEuler(eu); const s = o.s || 1; sc.set(s * (o.sq || 1), s / (o.sq || 1), s * (o.sq || 1)); mt.compose(ps, qt, sc).toArray(this.m.instanceMatrix.array, i * 16);
    const a = this.b.anim[o.an] || this.b.anim.idle, f = a[2] ? ((o.t % 1 + 1) % 1) * a[1] : Math.min(.9999, Math.max(0, o.t)) * (a[1] - 1), f0 = Math.floor(f); let A = a[0] + f0, B = a[0] + (a[2] ? (f0 + 1) % a[1] : Math.min(a[1] - 1, f0 + 1)), k = f - f0;
    /* 동작이 바뀌면 방금 자세에서 새 자세로 부드럽게 넘어간다 */
    if (o._an !== o.an || o._t > o.t + .5 && !a[2]) { if (o._c && o._id === this.id) { if (!(o._bw > .55)) o._p = o._c; o._bd = o._bt = o.bl || BL[o.an] || .15; } else o._bt = 0; o._an = o.an; } o._id = this.id; o._t = o.t; let w = 0; if (o._bt > 0) { w = o._bt / o._bd; w = w * w * (3 - 2 * w); o._bt -= E.dt; } o._bw = w; const c = o._c = [A, B, k], p = o._p; w > 0 && p ? this.Pv.setXYZW(i, p[0], p[1], p[2], w) : this.Pv.setXYZW(i, 0, 0, 0, 0);
    this.A.setXYZW(i, A, B, k, o.flash || 0); const t = o.tint; t ? this.Ti.setXYZW(i, t[0], t[1], t[2], o.diss || 0) : this.Ti.setXYZW(i, 1, 1, 1, o.diss || 0); const l = o.lit; l ? this.L.setXYZW(i, l[0], l[1], l[2], 0) : this.L.setXYZW(i, 0, 0, 0, 0); const r = o.rim; r ? this.Rm.setXYZW(i, r[0], r[1], r[2], r[3]) : this.Rm.setXYZW(i, 0, 0, 0, 0); }
  end() { if (!this.gh) { if (this.pal) this.m.castShadow = E.q0 > 1 && E.heat < .3; const l = this.g.userData.lv[E.view || E.big || E.fine && E.heat < .6 && this.id === E.me ? 0 : this.herd && this.n > (E.q0 > 1 ? 12 : 5) && E.q0 < 3 ? 3 : 1]; if (this.g.drawRange.start !== l[0]) this.g.setDrawRange(l[0], l[1]); } this.m.count = this.n; this.m.visible = this.n > 0; if (this.n) for (const a of [this.A, this.Pv, this.Ti, this.L, this.Rm, this.m.instanceMatrix]) { a.clearUpdateRanges ? (a.clearUpdateRanges(), a.addUpdateRange(0, this.n * a.itemSize)) : 0; a.needsUpdate = true; } this.n = 0; }
  free() { scene.remove(this.m); if (this.gh) { for (const k of Object.keys(this.g.attributes)) this.g.deleteAttribute(k); this.g.setIndex(null); this.g.dispose(); } else for (const k of ['iA', 'iP', 'iT', 'iL', 'iR']) this.b.geo.deleteAttribute(k); this.m.material.dispose(); this.m.customDepthMaterial.dispose(); this.m.dispose(); }
}
E.cr = () => [...crowds.values()]; E.crowd = (id, cap) => { let c = crowds.get(id); if (!c) crowds.set(id, c = new Crowd(id, cap || (id.startsWith('foe') ? 64 : id === 'paw' ? 6 : 24))); return c; };
E.ghost = (id, o) => { if (E.mute || !near(o.x, o.z, 2)) return; const k = id + '|g'; let c = crowds.get(k); if (!c) crowds.set(k, c = new Crowd(id, 24, 1)); c.push(o); };
/* 화면이 가려진 동안 한 번 그려 두어 그림과 도형을 미리 올린다 */
E.warm = (ids, hero) => { const o = () => ({x: look.x, y: -70, z: look.z, an: 'idle', t: 0, s: .01}); for (const id of ids) if (crowds.has(id)) crowds.get(id).push(o()); if (hero) { const k = hero + '|g'; let c = crowds.get(k); if (!c) crowds.set(k, c = new Crowd(hero, 24, 1)); c.push(o()); } };
E.forget = id => { const q = crowds.get(id + '|g'); if (q) { q.free(); crowds.delete(id + '|g'); } const c = crowds.get(id); if (c) { c.free(); crowds.delete(id); } Mdl.forget(id); };
/* 장비 모양(스타일)이 바뀌면 사람 모형을 버린다. 다음에 그릴 때 새 모양으로 다시 굽는다 */ E.restyle = () => { for (const id of [...Mdl.cache.keys()]) if (/^(hero|view|face|mann|pal|merc|npc|cat):/.test(id)) E.forget(id); }; /* 당겨서 볼 때 동료가 카메라와 주인공 사이에 서면 그리지 않는다 */ const veil = (id, o) => { if (CA.z > .75 || E.view || !/^(hero|merc|pal|npc|cat|town)/.test(id)) return false; const h = U.uHero.value, X = o.x - h.x, Z = o.z - h.z; if (X * X + Z * Z < .04) return false; const b = X * CA.ux + Z * CA.uz; return b > .25 && b < E.dist * CA.z + 1 && Math.abs(X * CA.uz - Z * CA.ux) < 1.9; }; E.draw = (id, o) => { if (o && veil(id, o)) return; if (!E.mute && near(o.x, o.z, 2)) E.crowd(id).push(o); };
E.keep = ids => { for (const [k, c] of crowds) if (!ids.has(k)) { c.free(); crowds.delete(k); } Mdl.drop(ids); };
/* ── 고정 소품 ── */
let props = []; const propMat = () => patch(new T.MeshLambertMaterial({}), null);
E.clearWorld = () => { for (const p of props) { scene.remove(p); if (p.isInstancedMesh) { p.geometry.dispose(); p.dispose(); } else { p.geometry.dispose(); } if (p.material.map && !p.material.keep) p.material.map.dispose(); p.material.dispose(); } props = []; };
E.addMesh = m => { scene.add(m); props.push(m); return m; };
E.addProps = (id, list) => { if (!list.length) return; const g = Mdl.prop(id).clone(), m = new T.InstancedMesh(g, propMat(), list.length), L = new T.InstancedBufferAttribute(new Float32Array(list.length * 4), 4); g.setAttribute('iL', L); list.forEach(o => { ps.set(o.x, o.y || 0, o.z); qt.setFromAxisAngle(up, o.yaw || 0); sc.setScalar(o.s || 1); o.mt = mt.compose(ps, qt, sc).toArray(new Array(16)); }); m.userData = {pid: id, list, L, big: /house|cattower|tent|stall|boxtank/.test(id) ? 4 : 1}; m.count = 0; m.castShadow = !/gravel|grass|bone$/.test(id); m.receiveShadow = true; { const l = g.userData.lv; g.setDrawRange(...l[1]); if (m.castShadow) lowShadow(m); } m.frustumCulled = false; E.addMesh(m); cullAt = null; return m; };
/* 화면 근처의 소품만 그린다 */
let cullAt = null; const cull = () => { if (cullAt && Math.abs(cullAt[0] - look.x) + Math.abs(cullAt[1] - look.z) < 1.2) return; cullAt = [look.x, look.z]; for (const m of props) { const u = m.userData; if (!u.list) continue; let n = 0; for (const o of u.list) if (!o.hid && near(o.x, o.z, 3 + u.big)) { m.instanceMatrix.array.set(o.mt, n * 16); const l = o.lit || [0, 0, 0]; u.L.setXYZW(n, l[0], l[1], l[2], 0); n++; } m.count = n; m.visible = n > 0; for (const [a, k] of [[m.instanceMatrix, 16], [u.L, 4]]) { a.clearUpdateRanges(); if (n) { a.addUpdateRange(0, n * k); a.needsUpdate = true; } } } };
E.hideProp = o => { o.hid = 1; cullAt = null; };
/* 지형: 구운 조명 aL을 더한다 */
E.landMat = (map, sp) => { const m = new T.MeshLambertMaterial({map, vertexColors: true}); m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = 'attribute vec3 aL; uniform vec3 uHero; uniform vec3 uDark; varying vec3 vBL; varying float vDk;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvBL=aL; vDk=mix(1.,uDark.z,smoothstep(uDark.x,uDark.y,distance(position.xz,uHero.xz)));'); s.fragmentShader = 'uniform vec3 uFog; varying vec3 vBL; varying float vDk;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `outgoingLight+=diffuseColor.rgb*vBL;
 #if NUM_POINT_LIGHTS > 0
 { vec3 ld=pointLights[0].position+vViewPosition; vec3 hv=normalize(normalize(ld)+normalize(vViewPosition)); outgoingLight+=pointLights[0].color*${(sp || .02).toFixed(3)}*pow(max(dot(normal,hv),0.),14.)*diffuseColor.g; }
 #endif
 outgoingLight=mix(uFog*.35,outgoingLight,vDk);\n#include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'land' + sp; return m; };
E.liquidMat = o => new T.ShaderMaterial({uniforms: Object.assign({a: {value: new T.Color(o.a)}, b: {value: new T.Color(o.b)}, c: {value: new T.Color(o.c)}, sp: {value: o.sp || 1}}, U), vertexShader: 'varying vec3 w; uniform vec3 uHero,uDark; varying float k; void main(){ w=position; k=mix(1.,uDark.z,smoothstep(uDark.x,uDark.y,distance(position.xz,uHero.xz))); gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform vec3 a,b,c,uFog; uniform float uTime,sp; varying vec3 w; varying float k; float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
 void main(){ vec2 p=w.xz; float t=uTime*sp; float q=n(p*.8+vec2(t*.3,t*.2))*.6+n(p*2.1-vec2(t*.4,-t*.25))*.4; float l=smoothstep(.06,0.,abs(q-.5)); vec3 o=mix(a,b,smoothstep(.3,.7,q))+c*l; gl_FragColor=vec4(mix(uFog*.35,o,k),1.); #include <colorspace_fragment>\n }`.replace('1.); #include', '1.);\n#include')});

/* ── 이펙트: 네모 한 장짜리 입자를 한 번에 그린다 ── */
const CELL = {glow: 0, spark: 1, smoke: 2, ring: 3, star: 4, flame: 5, shard: 6, leaf: 7, slash: 8, paw: 9, snow: 10, bolt: 11, disc: 12, cone: 13, crack: 14, swirl: 15, shuri: 16, beam: 17, rect: 18, blade: 19, note: 20, bub: 21, skull: 22, heart: 23, rune: 24, arrow: 25, solid: 26, line: 27, claw: 22, fur: 28, bang: 29, fish: 30, shock: 31};
const GL = '0123456789+kMBT.', WORD = ['회피', '막음', '면역', '레벨 업!', '충격', '빙결', '흘림!', '짝!', '하나!', '둘!', '셋!!', '공민!', '무진!', '콩이!', '호두!', '맴매!!', '별의 지혜!', '태초 성장!', '좋아!', '머리!', '손목!', '허리!']; /* 그림판은 8칸 × 12줄. 32~47 숫자와 k·M·B·T, 48~63 낱말, 64~89 단위 글자 a~z, 90부터 새 낱말 */ const gC = g => { const i = GL.indexOf(g); if (i >= 0) return 32 + i; const c = g.charCodeAt(0) - 97; return c >= 0 && c < 26 ? 64 + c : -1; }, wC = i => i < 16 ? 48 + i : 74 + i; const FXB = {n: 0, cap: 1700, k: 1};
FXB.init = () => {
  const S = 128, c = document.createElement('canvas'); c.width = 1024; c.height = 1536; const x = c.getContext('2d'), at = (i, f) => { x.save(); x.beginPath(); x.rect((i % 8) * S, (i >> 3) * S, S, S); x.clip(); x.translate((i % 8) * S + 64, (i >> 3) * S + 64); x.fillStyle = x.strokeStyle = '#fff'; x.lineCap = x.lineJoin = 'round'; f(); x.restore(); };
  const rad = (r, st, sq) => { const g = x.createRadialGradient(0, 0, 0, 0, 0, r); st.forEach(q => g.addColorStop(q[0], `rgba(255,255,255,${q[1]})`)); x.fillStyle = g; x.fillRect(-64, -64, 128, 128); };
  at(0, () => rad(62, [[0, 1], [.18, .62], [.45, .2], [1, 0]])); at(1, () => rad(60, [[0, 1], [.25, 1], [.4, .35], [1, 0]]));
  at(2, () => { for (let i = 0; i < 16; i++) { const a = i * 2.4, r = (i % 4) * 8; x.save(); x.translate(Math.cos(a) * r, Math.sin(a) * r); const g = x.createRadialGradient(0, 0, 0, 0, 0, 32); g.addColorStop(0, 'rgba(255,255,255,.26)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(-40, -40, 80, 80); x.restore(); } });
  at(3, () => { x.lineWidth = 5; x.shadowColor = '#fff'; x.shadowBlur = 12; for (let i = 0; i < 2; i++) { x.beginPath(); x.arc(0, 0, 50, 0, TAU); x.stroke(); } });
  at(4, () => { rad(30, [[0, 1], [.3, .5], [1, 0]]); x.fillStyle = '#fff'; [0, 1].forEach(k => { x.save(); x.rotate(k * Math.PI / 2); x.beginPath(); x.moveTo(-60, 0); x.quadraticCurveTo(0, 5, 60, 0); x.quadraticCurveTo(0, -5, -60, 0); x.fill(); x.restore(); }); });
  at(5, () => { const g = x.createRadialGradient(0, 22, 2, 0, 10, 54); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.5, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(4, -60); x.bezierCurveTo(10, -26, 46, -8, 36, 28); x.bezierCurveTo(28, 58, -28, 58, -36, 28); x.bezierCurveTo(-42, 2, -10, -14, 4, -60); x.fill(); });
  at(6, () => { x.beginPath(); x.moveTo(0, -52); x.lineTo(22, -4); x.lineTo(6, 52); x.lineTo(-18, 8); x.fill(); }); at(7, () => { x.beginPath(); x.moveTo(0, -50); x.quadraticCurveTo(44, 0, 0, 50); x.quadraticCurveTo(-44, 0, 0, -50); x.fill(); });
  at(8, () => { for (let i = 0; i < 26; i++) { x.globalAlpha = .05 + i * .012; x.beginPath(); x.arc(0, 0, 61 - i * .1, -2.2 + i * .02, .75 - i * .012); x.arc(-i * .15, i * .15, 40 + i * .72, .6, -2.1, true); x.fill(); } });
  at(9, () => { x.beginPath(); x.ellipse(0, 22, 32, 25, 0, 0, TAU); x.fill(); [[-42, -6, 11, 15], [-16, -32, 12, 17], [16, -32, 12, 17], [42, -6, 11, 15]].forEach(q => { x.beginPath(); x.ellipse(q[0], q[1], q[2], q[3], 0, 0, TAU); x.fill(); }); });
  at(10, () => { x.lineWidth = 6; for (let i = 0; i < 6; i++) { x.save(); x.rotate(i * TAU / 6); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -52); x.moveTo(0, -30); x.lineTo(14, -44); x.moveTo(0, -30); x.lineTo(-14, -44); x.stroke(); x.restore(); } });
  at(11, () => { x.shadowColor = '#fff'; x.shadowBlur = 14; x.lineWidth = 5; for (let k = 0; k < 2; k++) { x.beginPath(); x.moveTo(-64, 0); [[-44, 14], [-26, -12], [-8, 16], [10, -14], [28, 10], [44, -10], [64, 0]].forEach(q => x.lineTo(...q)); x.stroke(); } });
  at(12, () => { rad(62, [[0, .25], [.7, .3], [.88, .5], [.93, 1], [.98, 1], [1, 0]]); }); at(13, () => { const g = x.createRadialGradient(0, 0, 4, 0, 0, 62); g.addColorStop(0, 'rgba(255,255,255,.2)'); g.addColorStop(.92, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,1)'); x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, 62, -Math.PI / 2 - .6, -Math.PI / 2 + .6); x.fill(); });
  at(14, () => { x.lineWidth = 5; for (let i = 0; i < 9; i++) { let a = i * TAU / 9, px = 0, py = 0; x.lineWidth = 7; for (let k = 1; k < 5; k++) { const b = a + Math.sin(i * 7 + k * 3) * .4, r = k * 14; x.globalAlpha = 1 - k * .15; x.beginPath(); x.moveTo(px, py); px = Math.cos(b) * r; py = Math.sin(b) * r; x.lineTo(px, py); x.stroke(); x.lineWidth *= .7; } } });
  at(15, () => { x.lineWidth = 6; for (let k = 0; k < 3; k++) { x.save(); x.rotate(k * TAU / 3); x.beginPath(); for (let i = 0; i < 30; i++) { const a = i * .11, r = 8 + i * 1.8; x.globalAlpha = 1; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.stroke(); x.restore(); } });
  at(16, () => { for (let i = 0; i < 4; i++) { x.save(); x.rotate(i * Math.PI / 2); x.beginPath(); x.moveTo(0, -58); x.quadraticCurveTo(12, -20, 18, -10); x.lineTo(-10, -10); x.quadraticCurveTo(-8, -30, 0, -58); x.fill(); x.restore(); } x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(0, 0, 8, 0, TAU); x.fill(); });
  at(17, () => { const g = x.createLinearGradient(-64, 0, 64, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.38, 'rgba(255,255,255,.25)'); g.addColorStop(.5, 'rgba(255,255,255,1)'); g.addColorStop(.62, 'rgba(255,255,255,.25)'); g.addColorStop(1, 'rgba(255,255,255,0)'); for (let i = 0; i < 128; i++) { x.globalAlpha = Math.pow(i / 127, 1.2); x.fillStyle = g; x.fillRect(-64, i - 64, 128, 1); } });
  at(18, () => { x.globalAlpha = .35; x.fillRect(-60, -60, 120, 120); x.globalAlpha = 1; x.lineWidth = 6; x.strokeRect(-59, -59, 118, 118); }); at(19, () => { x.beginPath(); x.moveTo(0, -60); x.quadraticCurveTo(12, -10, 6, 34); x.lineTo(-6, 34); x.quadraticCurveTo(-12, -10, 0, -60); x.fill(); x.fillRect(-14, 34, 28, 6); x.fillRect(-3, 40, 6, 18); });
  at(20, () => { x.font = '900 100px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('♪', 0, 6); }); at(21, () => { x.lineWidth = 5; x.beginPath(); x.arc(0, 0, 46, 0, TAU); x.stroke(); x.globalAlpha = .18; x.fill(); x.globalAlpha = 1; x.beginPath(); x.arc(-18, -18, 9, 0, TAU); x.fill(); });
  at(23, () => { x.beginPath(); x.moveTo(0, 44); x.bezierCurveTo(-70, -8, -36, -58, 0, -22); x.bezierCurveTo(36, -58, 70, -8, 0, 44); x.fill(); });
  at(24, () => { x.lineWidth = 3.4; [60, 50, 24].forEach(r => { x.beginPath(); x.arc(0, 0, r, 0, TAU); x.stroke(); }); for (let k = 0; k < 2; k++) { x.beginPath(); for (let i = 0; i < 4; i++) { const a = k * Math.PI / 3 + i * TAU / 3; x.lineTo(Math.cos(a) * 50, Math.sin(a) * 50); } x.stroke(); } x.font = '900 13px sans-serif'; for (let i = 0; i < 12; i++) { x.save(); x.rotate(i * TAU / 12); x.fillRect(-2, -58, 4, 5); x.restore(); } });
  at(25, () => { x.beginPath(); x.moveTo(0, -58); x.lineTo(30, -10); x.lineTo(12, -14); x.lineTo(12, 58); x.lineTo(-12, 58); x.lineTo(-12, -14); x.lineTo(-30, -10); x.fill(); }); at(26, () => x.fillRect(-64, -64, 128, 128)); at(27, () => { const g = x.createLinearGradient(0, -64, 0, 64); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(-64, -64, 128, 128); });
  at(22, () => { [[-24, .92], [0, 1.08], [24, .86]].forEach(([o, k]) => { x.beginPath(); x.moveTo(o + 24, -58 * k); x.quadraticCurveTo(o + 9, -6, o - 20, 58 * k); x.quadraticCurveTo(o - 5, -2, o + 24, -58 * k); x.shadowColor = '#fff'; x.shadowBlur = 7; x.fill(); }); });
  at(28, () => { for (let i = 0; i < 7; i++) { x.save(); x.rotate((i - 3) * .2); x.beginPath(); x.moveTo(-5, 34); x.quadraticCurveTo(-3, -16, 3 + i - 3, -52 + Math.abs(i - 3) * 7); x.quadraticCurveTo(8, -10, 5, 34); x.fill(); x.restore(); } });
  at(29, () => { x.beginPath(); for (let i = 0; i < 24; i++) { const a = i * TAU / 24, q = i % 2 ? 24 : 44 + (i * 7 % 5) * 4; x.lineTo(Math.cos(a) * q, Math.sin(a) * q); } x.closePath(); x.globalAlpha = .55; x.fill(); x.globalAlpha = 1; x.lineWidth = 3; x.stroke(); x.scale(.52, .52); x.fill(); });
  at(30, () => { x.beginPath(); x.moveTo(-50, 0); x.quadraticCurveTo(-10, -40, 28, -4); x.lineTo(56, -26); x.lineTo(56, 28); x.lineTo(28, 5); x.quadraticCurveTo(-10, 40, -50, 0); x.fill(); });
  at(31, () => { x.lineWidth = 4; for (let i = 0; i < 40; i++) { const a = i * TAU / 40, q = 42 + (i * 13 % 7) * 1.6; x.globalAlpha = .85; x.beginPath(); x.moveTo(Math.cos(a) * 34, Math.sin(a) * 34); x.lineTo(Math.cos(a) * (q + 8), Math.sin(a) * (q + 8)); x.stroke(); } });
  const txs = () => { const tx = (i, s, z) => at(i, () => { x.clearRect(-64, -64, 128, 128); x.font = `900 ${z}px ${window.UiArt && UiArt.cl ? '"Black Han Sans"' : 'Bagel'},"Noto Sans KR",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = z * .17; x.strokeStyle = '#120810'; x.strokeText(s, 0, 4); x.fillText(s, 0, 4); }); [...GL].forEach((g, i) => tx(32 + i, g, 104)); for (let i = 0; i < 26; i++) tx(64 + i, String.fromCharCode(97 + i), 100); WORD.forEach((w, i) => tx(wC(i), w, w.length > 5 ? 24 : w.length > 3 ? 34 : 50)); }; txs(); /* 스타일을 바꾸면 피해 숫자의 글꼴도 바꾼다 */ E.font = () => { txs(); FXB.tex.needsUpdate = true; };
  const t = FXB.tex = new T.CanvasTexture(c); t.anisotropy = 1; t.premultiplyAlpha = true;
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const at4 = k => { const a = new T.InstancedBufferAttribute(new Float32Array(FXB.cap * 4), 4); a.setUsage(T.DynamicDrawUsage); g.setAttribute(k, a); return a; }; FXB.P = at4('iP'); FXB.S = at4('iS'); FXB.C = at4('iC'); FXB.D = at4('iD');
  const mat = new T.ShaderMaterial({uniforms: {tx: {value: t}, uK: {value: .55}}, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendEquation: T.AddEquation, side: T.DoubleSide,
    vertexShader: `attribute vec4 iP,iS,iC,iD; varying vec2 u; varying vec4 c; void main(){ float cell=iP.w; vec2 q=position.xy; vec2 cu=vec2(mod(cell,8.),floor(cell/8.)); u=(cu+vec2(q.x+.5,.5-q.y)*.97+.015)/vec2(8.,12.); u.y=1.-u.y; c=iC; float s=sin(iS.z),k=cos(iS.z); vec2 r=vec2(q.x*iS.x,q.y*iS.y); vec4 p;
 if(iS.w<.5){ r=vec2(r.x*k-r.y*s,r.x*s+r.y*k); p=viewMatrix*vec4(iP.xyz,1.); p.xy+=r; p.xyz*=1.-min(.6,.02+iS.x*.55/max(1.,-p.z)); }
 else if(iS.w<1.5){ r=vec2(r.x*k-r.y*s,r.x*s+r.y*k); p=viewMatrix*vec4(iP.x+r.x,iP.y,iP.z-r.y,1.); }
 else if(iS.w<2.5){ vec3 a=iP.xyz,b=iD.xyz; vec3 m=mix(a,b,q.y+.5); vec3 cd=normalize(cross(b-a,cameraPosition-m)); p=viewMatrix*vec4(m+cd*r.x,1.); }
 else { p=viewMatrix*vec4(iP.xyz,1.); p.xy+=iD.xy+r; p.xyz*=.8; }
 gl_Position=projectionMatrix*p; }`, fragmentShader: `uniform sampler2D tx; uniform float uK; varying vec2 u; varying vec4 c; void main(){ vec4 t=texture2D(tx,u); if(t.a<.004) discard; gl_FragColor=vec4(t.rgb*c.rgb,t.a*c.a);
#include <colorspace_fragment>
 /* 빛이 겹겹이 쌓여도 하얗게 날아가지 않고 제 색에 머문다 */ gl_FragColor.a=max(gl_FragColor.a,uK*min(1.,max(gl_FragColor.r,max(gl_FragColor.g,gl_FragColor.b))));
 }`}); E.fxK = mat.uniforms.uK; mat.toneMapped = false; const m = FXB.m = new T.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = 10; scene.add(m); g.instanceCount = 0; FXB.g = g;
};
/* add=1이면 빛처럼 더해지고 0이면 덮는다 */
E.quad = (cell, x, y, z, w, h, rot, type, r, g, b, a, add, dx, dy, dz) => { if (E.mute || FXB.n >= FXB.cap) return; if (add) a *= FXB.k; const i = FXB.n++; FXB.P.setXYZW(i, x, y, z, cell); FXB.S.setXYZW(i, w, h, rot, type); FXB.C.setXYZW(i, r * a, g * a, b * a, add ? 0 : a); FXB.D.setXYZW(i, dx || 0, dy || 0, dz || 0, 0); };
E.CELL = CELL;
const col = {}, C = c => col[c] || (col[c] = (() => { const q = new T.Color(c); return [q.r, q.g, q.b]; })()); E.C = C;
const parts = []; const pool = [];
/* 입자 하나 만들기 */
/* 부담 줄이기. heat: 화면이 밀리는 정도(0~1, ui.js가 프레임 시간으로 정한다), pl: 화질별 입자 한도
   입자가 한도의 절반을 넘으면 넘은 만큼 새 입자를 덜 만든다. 큰 빛과 고리는 그대로 두어 타격감은 남는다 */
E.heat = 0; E.pl = 700;
E.p = o => { const n = parts.length, lim = E.pl * (1 - .6 * E.heat); /* 밀릴 때는 넓게 덮는 연기부터 줄인다 */ if (E.heat > .2 && o.c === 'smoke' && rnd() < E.heat * .6) return; if (n > 1100 || E.mute && Math.random() > .3 || n > lim * .5 && Math.random() * lim * .5 < n - lim * .5) return; const p = pool.pop() || {}; p.cell = CELL[o.c || 'glow']; p.x = o.x; p.y = o.y === undefined ? 1 : o.y; p.z = o.z; p.vx = o.vx || 0; p.vy = o.vy || 0; p.vz = o.vz || 0; p.g = o.g || 0; p.dr = o.dr || 0; p.L = p.t = o.l || .5; p.s0 = o.s === undefined ? .5 : o.s; p.s1 = o.s1 === undefined ? p.s0 : o.s1; p.h = o.h || 1; p.rot = o.rot || 0; p.vr = o.vr || 0; p.ty = o.ty || 0; const k = C(o.k || '#fff'); p.r = k[0]; p.gr = k[1]; p.b = k[2]; p.a = o.a === undefined ? 1 : o.a; p.add = o.add === undefined ? 1 : o.add; p.dl = o.dl || 0; p.fi = o.fi || 0; p.dx = o.dx || 0; p.dy = o.dy || 0; p.dz = o.dz || 0; p.fl = o.floor || 0; parts.push(p); return p; };
const step = dt => { const ex = 1 / (1 + Math.max(0, parts.length - 50) / 120); for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; if (p.dl > 0) { p.dl -= dt; continue; } p.t -= dt; if (p.t <= 0) { pool.push(p); parts[i] = parts[parts.length - 1]; parts.pop(); continue; } if (p.dr) { const k = Math.exp(-p.dr * dt); p.vx *= k; p.vy *= k; p.vz *= k; } p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.fl && p.y < .06) { p.y = .06; p.vy *= -.4; p.vx *= .6; p.vz *= .6; } p.rot += p.vr * dt; const q = 1 - p.t / p.L, s = p.s0 + (p.s1 - p.s0) * (1 - (1 - q) * (1 - q)); let a = p.a * (p.fi && q < p.fi ? q / p.fi : Math.min(1, (1 - q) * 1.8)) * (p.add ? ex : 1); E.quad(p.cell, p.x, p.y, p.z, s, s * p.h, p.rot, p.ty, p.r, p.gr, p.b, a, p.add, p.dx, p.dy, p.dz); } };
E.clearFx = () => { while (parts.length) pool.push(parts.pop()); nums.length = 0; };
/* 피해 숫자 */
const nums = []; const kr = n => Data.num(n);
E.num = (v, x, y, z, k, big) => { if (nums.length > 46) nums.shift(); const s = typeof v === 'number' ? kr(v) : v; if (WORD.indexOf(s) < 0 && [...s].some(q => gC(q) < 0)) return; nums.push({s, w: WORD.indexOf(s), x: x + rnd() * .5 - .25, y, z: z + rnd() * .5 - .25, c: C(k || '#fff'), z0: big ? .62 : .4, t: 0, vx: (rnd() - .5) * 1.4, big}); };
const drawNums = dt => { for (let i = nums.length - 1; i >= 0; i--) { const n = nums[i]; n.t += dt; const L = n.big ? .95 : .72; if (n.t > L) { nums.splice(i, 1); continue; } const q = n.t / L, y = n.y + (1 - Math.pow(1 - q, 3)) * 1.25, a = Math.min(1, (1 - q) * 3), z = n.z0 * (q < .12 ? 1.7 - q * 5.8 : 1), c = n.c; if (n.w >= 0) { E.quad(wC(n.w), n.x, y, n.z, z * 3.6, z * 3.6, 0, 3, c[0], c[1], c[2], a, 0); continue; } /* 점은 좁게, M은 넓게 벌린다 */ const st = z * .56, W = g => g === '.' ? .5 : g === 'M' || g === 'm' || g === 'w' ? 1.3 : g === 'i' || g === 'l' || g === 'j' ? .6 : 1; let o = 0; for (const g of n.s) o -= W(g) * st / 2; for (let k = 0; k < n.s.length; k++) { const g = n.s[k], w = W(g) * st; E.quad(gC(g), n.x, y, n.z, z, z, 0, 3, c[0], c[1], c[2], a, 0, o + w / 2 + n.vx * q, 0); o += w; } } };
/* 빛: 0번은 영웅 등불, 나머지는 번쩍임 */
const fl = []; E.flashAt = (x, y, z, c, i, l) => { if (fl.length > 5) fl.shift(); fl.push({x, y, z, c, i, l, t: l}); };
const steady = []; E.light = (x, y, z, c, i) => { if (steady.length < 3) steady.push({x, y, z, c, i}); };
/* 그래픽이 밀린 장수를 센다. 앞에 보낸 두 장을 아직 못 그렸으면 이번 장은 보내지 않는다. 쌓아 두면 휴대폰의 그리기 담당이 통째로 막힌다(1.22~1.24의 멈춤) */
const FQ = [], IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || /Mac/.test(navigator.platform || '') && navigator.maxTouchPoints > 1; /* 아이폰은 그리기가 밀리면 브라우저가 알아서 장면을 늦춘다. 여기서 또 세면 그림만 멈춰 보일 수 있어 세지 않는다 */ E.gq = () => FQ.length; E.gj = 0; E.gs = 0; const jam = () => { const g = R.getContext(), n = performance.now(); if (E.lost || !g.fenceSync) { FQ.length = 0; return 0; } while (FQ.length) { const s = g.clientWaitSync(FQ[0][0], 0, 0); if (s === g.TIMEOUT_EXPIRED && n - FQ[0][1] < 10000) break; g.deleteSync(FQ.shift()[0]); } if (FQ.length) E.gj = Math.max(E.gj, n - FQ[0][1]); if (FQ.length < 2) return 0; E.gs++; return 1; }, sent = () => { const g = R.getContext(); if (IOS || E.lost || !g.fenceSync) return; const s = g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE, 0); if (s) { FQ.push([s, performance.now()]); g.flush(); } };
E.render = (dt, hx, hz) => {
  E.dt = dt; U.uTime.value += dt; U.uHero.value.set(hx, 0, hz); sun.position.set(look.x - 9, 22, look.z + 3); sun.target.position.set(look.x - 1.5, 0, look.z - 1.5); if (E.view) { const v = E.view, o = v.o || [0, 0]; sun.position.set(o[0] + v.sun[0], v.sun[1], o[1] + v.sun[2]); sun.target.position.set(o[0], 0, o[1]); }
  const L = E.lamp || ['#ffb870', 26, 11]; lamps[0].color.set(L[0]); lamps[0].intensity = L[1] * (E.view ? 1 : .82) * (1 + Math.sin(U.uTime.value * 9) * .04); lamps[0].distance = L[2]; lamps[0].position.set(hx + 1, 3.1, hz + 1); let k = 1; for (let i = fl.length - 1; i >= 0; i--) { const f = fl[i]; f.t -= dt; if (f.t <= 0) { fl.splice(i, 1); continue; } if (k < 4) { const p = lamps[k++]; p.color.set(f.c); p.intensity = f.i * f.t / f.l; p.distance = 13; p.position.set(f.x, f.y, f.z); } } for (const s of steady) if (k < 4) { const p = lamps[k++]; p.color.set(s.c); p.intensity = s.i; p.distance = 10; p.position.set(s.x, s.y, s.z); } steady.length = 0; while (k < 4) lamps[k++].intensity = 0;
  /* 많이 밀리면 그림자는 두 장에 한 번만 새로 그린다 */ { const S = R.shadowMap; S.autoUpdate = false; E.shN = (E.shN || 0) + 1; if (E.view || E.shEv && E.heat < .3 || E.shN % 2 || E.shF) { S.needsUpdate = true; E.shF = 0; } }
  step(dt); drawNums(dt); if (E.skip || !E.view && jam()) { FXB.n = 0; for (const c of crowds.values()) c.n = 0; return; } for (const c of crowds.values()) c.end(); FXB.g.instanceCount = FXB.n; for (const a of [FXB.P, FXB.S, FXB.C, FXB.D]) { a.clearUpdateRanges(); a.addUpdateRange(0, FXB.n * 4); a.needsUpdate = true; } /* 빛이 겹겹이 쌓이면 하얗게 날아가지 않게 전체를 누른다 */ { const t = Math.max(.2, Math.min(1, 1.08 - FXB.n / 470)); FXB.k += (t - FXB.k) * .25; } FXB.n = 0; if (E.skip) { for (const c of crowds.values()) c.n = 0; return; } cull(); R.info.reset(); R.render(scene, cam); if (!E.view) sent();
};
E.parts = parts;
/* 창에 넣을 모델: 주 화면 한구석에 그린 뒤 옮겨 담는다 */
const HH = {gong: 2.45, mu: 2.2, dog: 3.4, loaf: 1.7, scare: 4.6, octo: 3.3, snow: 4.1, choco: 4.2, vac: 5.2, medic: 2.3, snipe: 2.3, carrier: 3.3, tub: 3.6, puffer: 3, scoop: 4.6}, pc = new T.PerspectiveCamera(24, 1, .1, 60), fg = new T.Color(), sv = [];
E.model = (cvs, id, p) => { p = p || {}; R.shadowMap.needsUpdate = true; E.shF = 1; const w = cvs.width, h = cvs.height, had = crowds.has(id), c = E.crowd(id), dk = U.uDark.value.clone(), hs = U.uHero.value.clone(), rm = U.uRim.value.clone(); sv.length = 0; scene.children.forEach(q => { sv.push(q.visible); if (!q.isLight && q !== sun.target) q.visible = false; });
  c.n = 0; const pdt = E.dt; E.dt = 0; E.big = 1; c.push({x: 0, z: 0, yaw: p.yaw === undefined ? .35 : p.yaw, an: p.an || 'idle', t: p.t === undefined ? .1 : p.t, s: 1, lit: p.lit || [.3, .27, .27], rim: p.rim || [1, .72, .36, 1]}); c.end(); E.big = 0; E.dt = pdt; const H2 = HH[id.split(':')[1]] || (/^(hero|view|face):ma/.test(id) ? 2.75 : 2.15), y = p.head ? H2 * (/^(hero|view):ma/.test(id) ? .5 : id[0] === 'f' && id[1] === 'a' ? .74 : .68) : H2 * .5, d = (p.head ? H2 * 1.6 : Math.max(H2 * 2.75, H2 * 1.5 / (w / h) * 1.25)) * (p.far || 1);
  U.uDark.value.set(90, 99, 1); U.uHero.value.set(0, 0, 0); const hi = hemi.intensity, si = sun.intensity, sx = sun.position.clone(), st = sun.target.position.clone(), hc = hemi.color.clone(), sc0 = sun.color.clone(); hemi.color.set('#ffe9d8'); sun.color.set('#fff0dc'); hemi.intensity = 1.25; sun.intensity = 2.1; sun.position.set(4, 9, 9); sun.target.position.set(0, 0, 0); lamps.forEach(l => l.intensity = 0); pc.aspect = w / h; pc.position.set(0, y + d * .16, d); pc.lookAt(0, y, 0); pc.updateProjectionMatrix();
  const P = R.getPixelRatio(), k = Math.min(1, cv.width / w, cv.height / h), vw = Math.floor(w * k), vh = Math.floor(h * k); R.getClearColor(fg); R.setClearColor(p.bg || (window.UiArt && UiArt.cl ? '#120d18' : window.UiArt && UiArt.dk ? '#48716a' : '#c9ebe0')); R.setScissorTest(true); R.setScissor(0, 0, vw / P, vh / P); R.setViewport(0, 0, vw / P, vh / P); R.render(scene, pc); const x = cvs.getContext('2d'); x.clearRect(0, 0, w, h); x.drawImage(cv, 0, cv.height - vh, vw, vh, 0, 0, w, h);
  R.setScissorTest(false); R.setViewport(0, 0, W, H); R.setClearColor(fg); hemi.intensity = hi; sun.intensity = si; hemi.color.copy(hc); sun.color.copy(sc0); sun.position.copy(sx); sun.target.position.copy(st); U.uDark.value.copy(dk); U.uHero.value.copy(hs); scene.children.forEach((q, i) => { if (i < sv.length) q.visible = sv[i]; }); c.m.count = 0; if (!had && !p.keep) { c.free(); crowds.delete(id); } };
E.photo = (id, w, h, head) => { const o = document.createElement('canvas'); o.width = w; o.height = h; E.model(o, id, {head}); return o; };
})();
