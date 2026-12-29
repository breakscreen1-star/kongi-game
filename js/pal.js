/* 원정대: 다른 저장 칸에 있는 내 모험가들을 모두 데리고 다닌다. 저마다 자기 모습, 장비, 기술로 싸운다.
   힘은 지금 하는 모험가를 기준으로 재고, 원래 전투력이 강할수록 조금 더 세다. 한 명 늘 때마다 적도 그만큼 튼튼해진다 */
(function () {
'use strict';
const G = Game, E = Eng, W = World, D = Data, F = Fx, It = Items, N = NET, K = G.K, {hit, nearFoes, alive, later, shot, dst, yawTo, ang} = K, r = Math.random, S = k => Snd.play(k), sin = Math.sin, cos = Math.cos, hyp = Math.hypot;
/* 한 명(전투력 비율 1)마다 H 적 생명력, A 적 공격, C 몰려오는 수, R 경험치와 금화, F 좋은 장비 확률, W 함께할 때 용병 몇 명 몫인가, X 나눠 받는 경험치 */
const P = D.PAL = {H: .36, A: .07, C: .08, R: .05, F: 6, W: 2.6, X: .4, M: 4.2};
const CO = [8, 8, 4, 2, 2, 1, 1, 1, 1, 1], CLK = {kn: '#ffb45a', ma: '#7ab8ff', ni: '#b48aff', ne: '#7af0c0', bo: '#d8f08a', mo: '#ff8a4a', mm: '#ff8aa8', hm: '#e8b06a', hs: '#ff8ac0', kd: '#8ab4ff'};
const SAY = ['같이 가자!', '맡겨 둬!', '내가 갈게!', '간다!', '이쪽은 걱정 마!', '우리가 왔다!'], pick = a => a[Math.floor(r() * a.length)];
G.bod = a => a.merc || a.pal; G.palId = c => `pal:${c.c}:${It.heroLook(c)}`;
/* 데려갈 수 있는 모험가 / 지금 데려가는 모험가 */
const rest = () => It.db.ch.map((c, i) => c && c !== G.ch && i !== It.db.cur ? i : -1).filter(i => i >= 0);
G.palRest = rest; G.palMax = () => N.on ? CO[Math.min(CO.length - 1, Math.max(0, N.n - 1))] : It.SN - 1;
G.pals = () => { const c = G.ch, L = c && c.pal || []; return rest().filter(i => L.includes(i)).slice(0, G.palMax()); };
/* 모델은 한 번에 하나씩 만든다. 아직 없는 사람은 만들어지는 대로 달려온다 */
G.palIds = () => G.pals().map(i => G.palId(It.db.ch[i])).filter(id => Mdl.cache.has(id));
let todo = 0; const make = () => { if (!G.ch || !G.H || G.pv || G.trial || document.getElementById('fade').classList.contains('on') || document.hidden) return; for (const i of G.pals()) { const id = G.palId(It.db.ch[i]); if (!Mdl.cache.has(id)) { E.crowd(id, 4); sync(); const a = G.ally.find(a => a.pal && a.id === id); if (a) { F.pillar(a.x, a.z, a.pk, 2.4, .7); if (a.n % 3 === 0) a.emo = [pick(SAY), G.t + 1.5]; S('join'); } return; } } todo = 0; };
setInterval(() => { if (todo) make(); }, 220);
/* 원정대의 힘을 모두 더한 값. 적은 이 값에 비례해 강해진다 */
const QV = new Map(); G.palSum = () => { let s = 0; for (const i of G.pals()) { const c = It.db.ch[i]; if (!QV.has(c)) stat(c); s += QV.get(c) || 1; } return s; };
const stat = c => { const s = G.S; let p = 1; try { p = It.calc(c).pow; } catch (e) {} const q = Math.max(.65, Math.min(1.6, Math.pow(Math.max(1, p) / Math.max(1, s.pow), .2))); QV.set(c, q); return {q, hp: Math.round(s.hp * Math.min(1.2, q) * .9), dodge: s.dodge, dr: s.dr, red: s.red, aspd: 0}; };
/* 자리 채우기. 이미 있는 사람은 그대로 둔다 */
const sync = () => { const old = G.ally.filter(a => a.pal); G.ally = G.ally.filter(a => !a.pal); if (!G.ch || !G.H || G.pv || G.trial) return; const H = G.H; todo = 0; G.pals().forEach((i, n) => { const c = It.db.ch[i]; if (!Mdl.cache.has(G.palId(c))) { todo = 1; return; } const o = old.find(a => a.ch === c), far = D.far(c.c), st = stat(c), e = n * 6.283 / 9 + .4, s = o ? [o.x, o.z] : W.snap(H.x + cos(e) * 1.7, H.z + sin(e) * 1.7), id = G.palId(c);
  const a = o || {pal: 1, ch: c, n: n, yaw: H.yaw, vyaw: H.yaw, vx: 0, vz: 0, an: 'idle', t: r(), hp: st.hp, down: 0, cd: .3 + r() * .5, sk: 2 + r() * 3, ck: {}, rl: 0, lit: [0, 0, 0], s: 1, orb: r() < .5 ? -1 : 1, hurtT: -9, x: s[0], z: s[1]}; if (o) a.hp = Math.max(1, Math.min(st.hp, a.hp / a.st.hp * st.hp));
  a.st = st; a.id = id; a.q = {lv: c.lv, eq: c.eq}; a.pk = CLK[c.c]; a.M = {n: c.n, sp: 7.2, iv: far ? .8 : .6, r: 7.5, shot: far ? a.pk : 0}; a.side = n % 2 ? 1 : -1; a.slot = (n >> 1) + 1; const k = E.C(a.pk); a.rim = [k[0], k[1], k[2], .45]; G.ally.push(a); }); };
const m0 = G.setMerc; G.setMerc = () => { m0(); sync(); };
/* ── 싸움 ── */
let fxT = 0; const pw = a => P.M * a.st.q, dm = (a, L, m, o) => { for (const f of L) if (alive(f)) hit(f, m * pw(a), Object.assign({ally: 1, ad: 0, proc: 1, a, x: a.x, z: a.z, kb: .12, k: a.pk}, o)); };
G.palHit = (a, f, swing, front) => { const c = a.ch.c, n = a.n2 = ((a.n2 || 0) + 1) % 3, an = ['a1', 'a2', 'a3'][n]; a.cd = a.M.iv; if (a.M.shot) return swing(a, an, .5, f, () => { const y = yawTo(a, f); a.yaw = y; S(c === 'bo' ? 'arrow' : 'fire'); if (E.heat < .4 && a.n < 3) N.basicFx(Object.assign(ghostOf(a)), {y, c: n}); else shot(a, y, 16, .7, {ghost: 1, own: 1, k: a.pk, kind: 'orb'}); later(Math.min(.35, dst(a, f) / 18), () => dm(a, alive(f) ? nearFoes(f.x, f.z, 1).slice(0, 3) : [], .95)); });
  swing(a, an, .46, f, () => { S('swing'); if (E.heat < .5 || a.n < 2) F.slash(a.x + sin(a.yaw) * .3, a.z + cos(a.yaw) * .3, a.yaw, 2.2, a.pk, n === 1, .9, .18); dm(a, front(a, 2.2, 1.15), 1); }, {lunge: 1.7}); };
/* 기술 이펙트는 친구의 기술을 보여 주는 길을 그대로 쓴다. 자리와 방향만 빌려 주고 몸짓은 따로 한다 */
const ghostOf = a => ({x: a.x, z: a.z, yaw: a.yaw, id: a.id, c: a.ch.c, j: D.job(a.ch), s: 1});
const near = (x, z, R) => nearFoes(x, z, R);
/* 기술 고르기: 모인 적에게는 넓은 기술, 보스와 정예에게는 센 기술, 다치거나 둘러싸이면 몸을 지키는 기술 */
G.palAct = (a, f, d, swing) => { if (a.sk > 0) return 0; const c = a.ch, crowd = near(f.x, f.z, 3).length, tough = f.boss || f.el.length, me = a.hp / a.st.hp; let k = null, s = null, bs = 0; for (const q of c.bar || []) { const D0 = q && D.SK[q]; if (!D0 || D0.c !== c.c || a.ck[q] > G.t) continue; const h = G.pvShape(q), t = h[0]; if (t === 'n' || t === 'c' ? d > h[1] * .85 : t === 'l' ? d > h[1] : t === 'a' && h[2] < 3 ? d > h[1] : 0) continue; const w = t === 'b' ? (me < .65 ? 6 : 0) + (near(a.x, a.z, 3.5).length > 3 ? 3 : 0) : t === 't' || t === 's' ? (tough ? 4 : 1.5) + D0.t * .5 : crowd * 1.1 + (tough ? 1.5 : 0) + D0.t * .5 - (D0.t > 3 && !tough && crowd < 4 ? 4 : 0); const v = w * (D0.m ? .35 + .65 * It.skW(c, q) : 1); if (v * (.8 + r() * .4) > bs) { bs = v; k = q; s = h; } } if (!k) { a.sk = .6; return 0; }
  const q = D.SK[k], m = 2.1 + q.t * .75; a.ck[k] = G.t + Math.max(5, q.cd); a.sk = 2.4 + r() * 1.6; if (r() < .12) a.emo = [q.n + '!', G.t + 1.2];
  swing(a, K.SA[k] || (s[0] === 't' ? 'cast' : a.M.shot ? 'cast2' : 'a3'), .62, f, () => { const y = alive(f) ? yawTo(a, f) : a.yaw, x = alive(f) ? f.x : a.x + sin(y) * 3, z = alive(f) ? f.z : a.z + cos(y) * 3; a.yaw = y; /* 큰 이펙트는 한꺼번에 몰리지 않게 나눠 쓴다 */ if (G.t > fxT && E.heat < .6) { fxT = G.t + (E.heat > .3 || E.q0 < 2 ? 1 : .4); N.ghostFx(ghostOf(a), {k, y, x, z, n: 5}); } else F.ring(x, z, 2.4, a.pk, .35);
    if (s[0] === 'b') { a.hp = Math.min(a.st.hp, a.hp + a.st.hp * .3); a.sh = a.st.hp * .15; const H = G.H; if (!H.dead && dst(a, H) < 8) { H.hp = Math.min(G.S.hp, H.hp + G.S.hp * .03); F.heal(H.x, H.z, a.pk); } return; }
    const go = () => { let T; if (s[0] === 'n') T = near(a.x, a.z, s[1]); else if (s[0] === 'c') T = near(a.x, a.z, s[1]).filter(g => Math.abs(ang(y, yawTo(a, g))) < Math.max(.6, s[2])); else if (s[0] === 'l') T = near(a.x + sin(y) * s[1] / 2, a.z + cos(y) * s[1] / 2, s[1] / 2 + .6).filter(g => Math.abs((g.x - a.x) * cos(y) - (g.z - a.z) * sin(y)) < s[2] + g.rd); else T = near(x, z, s[0] === 't' ? 1.6 : Math.min(4.6, s[1])); dm(a, T.slice(0, 14), m / 2, {kb: .2, stun: q.t > 3 ? .3 : 0}); }; later(.12, go); later(.45, go); });
  return 1; };
/* ══ 저마다의 두뇌 ══
   성격(ROLE)마다 노리는 적이 다르고, 서로 맡은 쪽(dir)으로 흩어져 스스로 찾아가 싸운다. 콩이에게 매이지 않지만 위급하면 돌아와 지킨다.
   guard 위협받는 사람 곁, rush 적 무리로 먼저 돌격, hunt 정예와 활잡이 사냥, snipe 먼 적, area 가장 많이 모인 곳, care 다친 사람과 쓰러진 사람 */
const ROLE = {kn: 'guard', mm: 'guard', mo: 'rush', ni: 'hunt', bo: 'snipe', ma: 'area', ne: 'area', hs: 'hunt', kd: 'rush', hm: 'care'}, TAU = Math.PI * 2, LEASH = 11.5;
let gT = -1, grid = new Map(), base = r() * TAU; const gk = (x, z) => Math.round(x / 3) * 1000 + Math.round(z / 3);
/* 적이 어디에 모여 있는지 0.25초에 한 번만 센다 */
const count = (x, z) => { if (G.t > gT + .25 || G.t < gT) { gT = G.t; grid.clear(); const H = G.H; for (const f of G.foesIn(H.x, H.z, 20)) if (alive(f)) { const k = gk(f.x, f.z); grid.set(k, (grid.get(k) || 0) + 1); } } return grid.get(gk(x, z)) || 0; };
const say = (a, t, p) => { if (r() < (p || 1) && !(a.emo && a.emo[1] > G.t)) a.emo = [t, G.t + 1.3]; };
function sense(a) { const H = G.H, hq = H.dead ? 0 : H.hp / G.S.hp, me = a.hp / a.st.hp, ro = ROLE[a.ch.c], dh = dst(a, H), T = G.ally.filter(o => o.pal), i = T.indexOf(a); a.dir = base + G.t * .04 + i * TAU / T.length; a.leash = hq < .3 ? 7 : LEASH;
  /* 물약과 후퇴 */
  if (me < .4 && G.t > (a.po || 0)) { a.po = G.t + 16; a.hp = Math.min(a.st.hp, a.hp + a.st.hp * .45); F.heal(a.x, a.z, '#ff6a7a'); say(a, '물약!', .5); }
  if (me < .25) a.run1 = 1; else if (me > .5) a.run1 = 0;
  if (dh > a.leash + 4) a.back = 1; else if (dh < a.leash * .6) a.back = 0;
  /* 쓰러진 동료 일으키기 */
  if (a.res && (!(a.res.down > 1.2) || dst(a.res, H) > 16)) a.res = null; if (!a.res && !a.run1) for (const o of G.ally) if (o !== a && o.down > 2 && dst(a, o) < (ro === 'care' ? 14 : 8) && !G.ally.some(q => q.res === o)) { a.res = o; say(a, '내가 일으킬게!'); break; }
  /* 노릴 적 */
  const near3 = hq < .5 ? near(H.x, H.z, 3.6) : [], guard = near3.length && (ro === 'guard' || ro === 'care' || T.filter(o => dst(o, H) < dh).length < 2); if (guard) say(a, '내가 막을게!', .15);
  const L = guard ? near3 : G.foesIn(H.x, H.z, a.leash + 3), C = []; for (const f of L) { if (!alive(f) || f.hide) continue; const d = dst(a, f), h = dst(f, H); if (h > a.leash && !f.boss || !f.seen && (hq < .35 || d > 11)) continue; let s = d * (ro === 'rush' ? .4 : .6) - (f === a.f ? 2.4 : 0) - (f.boss && f.seen ? 5 : 0);
    for (const o of T) if (o !== a && o.f && !(o.down > 0)) { if (o.f === f) s += f.boss ? .3 : f.el.length ? 1.3 : 4.5; else if (Math.abs(o.f.x - f.x) + Math.abs(o.f.z - f.z) < 5) s += 3; }
    if (h > 2.5) s += Math.abs(ang(a.dir, Math.atan2(f.z - H.z, f.x - H.x))) * 2.2; const ai = f.d.ai, far = ai === 'r' || ai === 'l', e = f.el.length;
    if (ro === 'hunt') s -= (e ? 4 : 0) + (far ? 3.5 : 0) + (1 - f.hp / f.mhp) * 2; else if (ro === 'snipe') s -= (far ? 4 : 0) + (f.d.fly ? 2.5 : 0) + Math.min(h, 10) * .25; else if (ro === 'area') s -= Math.min(6, count(f.x, f.z)) * .9; else if (ro === 'rush') s -= Math.min(6, count(f.x, f.z)) * .5 + (f.seen ? 0 : 1.5); else s += h * .35 - (f.ta && f.ta.st ? f.ta.hp < f.ta.st.hp * .5 ? 3 : 0 : 2);
    C.push([s, f]); }
  let b = null; if (C.length) { C.sort((p, q) => p[0] - q[0]); b = C[0][1]; for (let k = 0; k < Math.min(3, C.length); k++) if (W.los(a.x, a.z, C[k][1].x, C[k][1].z)) { b = C[k][1]; break; } } if (b && b !== a.f && b.el.length && ro === 'hunt') say(a, '저건 내 거!', .3); a.f = a.back || a.res && !guard ? null : b;
  /* 싸울 적이 없으면 맡은 쪽을 스스로 살피러 간다 */
  if (!a.f && !a.res) { let g = null, gd = 1e9; if (!a.back && !a.run1) for (const f of G.foesIn(H.x, H.z, 24)) if (alive(f) && !f.boss) { const d = dst(a, f) + Math.abs(ang(a.dir, Math.atan2(f.z - H.z, f.x - H.x))) * 4; if (d < gd) { gd = d; g = f; } } const hv = hyp(H.vx || 0, H.vz || 0); let x, z; if (a.back || a.run1) { x = H.x + cos(a.dir) * 2; z = H.z + sin(a.dir) * 2; } else if (g) { const d = dst(g, H), k = Math.min(1, (a.leash - 1.5) / d); x = H.x + (g.x - H.x) * k; z = H.z + (g.z - H.z) * k; } else { const R = 6 + sin(G.t * .5 + i * 2) * 2, m = hv > 2 ? .9 : 0; x = H.x + (H.vx || 0) * m + cos(a.dir) * R; z = H.z + (H.vz || 0) * m + sin(a.dir) * R; } const p = W.free(x, z, .4) ? [x, z] : W.snap(x, z); a.goal = hyp(p[0] - H.x, p[1] - H.z) < a.leash + 3 ? p : [H.x, H.z]; } }
/* 마을에서는 저마다 돌아다닌다 */
const stroll = (a, dt, go) => { const H = G.H; a.tw = (a.tw || 0) - dt; if (a.tw <= 0 || !a.goal || hyp(a.goal[0] - H.x, a.goal[1] - H.z) > 9) { a.tw = 3 + r() * 6; const e = r() * TAU, d = 2.5 + r() * 5, x = H.x + cos(e) * d, z = H.z + sin(e) * d; a.goal = W.free(x, z, .5) ? [x, z] : W.snap(x, z); } return go(a.goal[0], a.goal[1], dst(a, H) > 9 ? 1 : .5, .6); };
G.palBrain = (a, dt, {swing, basic, path, top}) => { const H = G.H, town = G.mode === 'town', far = !!a.M.shot, ro = ROLE[a.ch.c];
  /* 갈 곳까지 벽을 돌아서. 길이 없으면 잠시 뒤 콩이 곁으로 옮겨 온다 */
  const go = (x, z, v, stop, face) => { const d = hyp(x - a.x, z - a.z); if (d < (stop || .5)) { a.lost = 0; return [0, 0, face]; } const p = path(a, x, z); if (!p) { a.lost = (a.lost || 0) + dt; return [0, 0, face]; } a.lost = Math.max(0, (a.lost || 0) - dt * 2); const l = Math.max(.01, hyp(p[0] - a.x, p[1] - a.z)), q = top * v * Math.min(1, d * .8 + .3); return [(p[0] - a.x) / l * q, (p[1] - a.z) / l * q, face]; };
  if (town) { a.f = null; return stroll(a, dt, go); }
  a.th = (a.th || 0) - dt; if (a.th <= 0 || a.f && !alive(a.f)) { a.th = .26 + r() * .14; sense(a); }
  if (a.res) { const o = a.res; if (dst(a, o) < 1.5) { a.rsT = (a.rsT || 0) + dt; if (r() < .3) E.p({c: 'heart', x: o.x + r() - .5, y: .4, z: o.z + r() - .5, vy: 1.5, s: .3, l: .6, k: '#ff9ad0'}); if (a.rsT > 1.1) { a.rsT = 0; o.down = 1; a.res = null; say(a, '일어나!'); } return [0, 0, yawTo(a, o)]; } a.rsT = 0; return go(o.x, o.z, 1.35, .6); }
  const f = a.f; if (!f) return a.goal ? go(a.goal[0], a.goal[1], a.back ? 1.5 : 1.1, .8) : [0, 0];
  const d = dst(a, f) - f.rd, y = yawTo(a, f), see = W.los(a.x, a.z, f.x, f.z), R = far ? ro === 'snipe' ? 7.4 : 6 : 1.35, reach = far ? 8.2 : R + 1.5, face = see && d < reach + 2.5 ? y : undefined;
  /* 다쳤으면 가장 가까운 적의 반대쪽으로 물러나며 싸운다 */
  if (a.run1) { const n = K.target(a.x, a.z, 4.5); if (n) { const e = yawTo(n, a), x = a.x + sin(e) * 2.5, z = a.z + cos(e) * 2.5; if (far && see && a.cd <= 0) { basic(a, f); return 1; } return W.free(x, z, .4) ? [sin(e) * top * 1.1, cos(e) * top * 1.1] : go(H.x, H.z, 1.3); } }
  if (see && a.sk <= 0 && d < 8 && G.palAct(a, f, d, swing)) return 1;
  a.dc = (a.dc || 0) - dt; if (!far && see && d >= reach && d < 7.5 && a.cd <= .12 && a.dc <= 0) { a.dc = ro === 'rush' ? .7 : 1.1; a.yaw = y; basic(a, f); if (a.act) { a.act.lunge = 1; a.act.far = 1; a.act.gh = E.heat < .4; F.puff(a.x, a.z, '#c8b8a0', 3, .8, .1); } return 1; }
  if (see && d < reach && a.cd <= 0 && Math.abs(ang(a.yaw, y)) < 1) { /* 몇 번 때리면 굴러서 옆이나 뒤를 잡는다 */ a.nb = (a.nb || 0) + 1; if (!far && a.nb > 3 && a.rl <= 0 && r() < (ro === 'hunt' || ro === 'rush' ? .4 : .15)) { a.nb = 0; const e = y + (r() < .5 ? .7 : -.7), v = 9; if (W.free(a.x + sin(e) * 2.4, a.z + cos(e) * 2.4, .4)) { a.rl = 2; a.inv = .35; a.yaw = e; a.act = {an: 'roll', d: .4, t: 0, roll: 1, vx: sin(e) * v, vz: cos(e) * v}; return 1; } } basic(a, f); return 1; }
  /* 큰 적은 저마다 다른 쪽에서 에워싼다 */
  const tough = f.boss || f.el.length, e0 = Math.atan2(a.z - f.z, a.x - f.x), dd = tough ? ang(e0, a.dir) : 0;
  if (far && see) { const n = K.target(a.x, a.z, 3.4); if (n) { const e = yawTo(n, a), s = a.orb * .7; return [(sin(e) + cos(e) * s) * top * .9, (cos(e) - sin(e) * s) * top * .9, y]; } if (d > R + .6) return go(f.x, f.z, 1.1, R, face); a.ot = (a.ot || 0) - dt; if (a.ot <= 0) { a.ot = 1 + r() * 1.4; a.orb = r() < .5 ? -1 : 1; } const s = tough && Math.abs(dd) > .35 ? Math.sign(dd) * 3.2 : a.orb * 2.2, b = d < R - 1.6 ? -2.4 : 0; return [cos(y) * s + sin(y) * b, -sin(y) * s + cos(y) * b, y]; }
  if (d > R + .25 || !see) { if (tough && see && d < 7) { const q = f.rd + R; return go(f.x + cos(a.dir) * q, f.z + sin(a.dir) * q, 1.3, .3, face); } return go(f.x, f.z, 1.3, .2, face); }
  a.ot = (a.ot || 0) - dt; if (a.ot <= 0) { a.ot = .6 + r() * .8; a.orb = r() < .5 ? -1 : 1; } const s = tough && Math.abs(dd) > .3 ? Math.sign(dd) * 4 : a.orb * 2.4, b = d < R * .6 ? -1.6 : 0; return [cos(y) * s + sin(y) * b, -sin(y) * s + cos(y) * b, y]; };
/* ── 머리 위 막대와 기운 ── */
G.palDraw = (a, dt) => { const k = E.C(a.pk), Q = E.quad, C = E.CELL; Q(C.glow, a.x, .04, a.z, 1.7, 1.7, 0, 1, k[0], k[1], k[2], .16, 1); if (a.sh > 0) Q(C.bub, a.x, 1, a.z, 2.4, 2.4, 0, 0, k[0], k[1], k[2], .35, 1); if (!(a.down > 0) && E.heat < .5 && D.job(a.ch).t > 1 && a.n < 2 && !(a.ch.cs && G.mode === 'town')) { a.buff = null; G.aura(a, D.job(a.ch), {}, D.jobC(a.ch)); }
  if (a.hp < a.st.hp && !(a.down > 0) && G.mode === 'dun') { const q = a.hp / a.st.hp; Q(C.solid, a.x, 2.35, a.z, 1.1, .17, 0, 3, .03, .01, .03, .8, 0); Q(C.solid, a.x, 2.35, a.z, q, .1, 0, 3, k[0] * .8, k[1] * .8, k[2] * .8, 1, 0, -(1 - q) / 2, 0); } };
/* 맞는 피해: 지금 모험가가 맞는 셈을 따르고 한 번에 많아도 생명력의 22%까지 */
G.palHurt = (a, v) => Math.max(1, Math.round(Math.min(a.st.hp * .22, v * .5 * (.88 + r() * .24) * (1 - a.st.red(G.lv)) * (1 - a.st.dr / 100))));
/* ── 경험치 나누기: 지금 모험가보다 레벨이 낮으면 함께 자란다 ── */
const x0 = G.mercXp; G.mercXp = x => { x0(x); const me = G.ch; for (const a of G.ally) if (a.pal) { const c = a.ch; if (c.lv >= me.lv || c.lv >= 99) continue; c.xp += x * P.X * (1 + D.soft(c.reb || 0, .15, 2)) * Math.min(3, 1 + (me.lv - c.lv) * .15); let up = 0; while (c.lv < me.lv && c.xp >= D.need(c.lv)) { c.xp -= D.need(c.lv); c.lv++; c.pts += 5; c.sp += D.spLv(c.lv, c); up = 1; } if (c.lv >= me.lv) c.xp = Math.min(c.xp, D.need(c.lv) - 1); if (up) { a.q.lv = c.lv; a.st = stat(c); a.hp = a.st.hp; F.level(a.x, a.z); E.num('레벨 업!', a.x, 2.5, a.z, a.pk, 1); S('up'); UI.toast(`${c.n}, 레벨 ${c.lv}!`); } } };
/* ── 창 ── */
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
UI.V.pal = () => { const R = rest(), L = (G.ch.pal || []).filter(i => R.includes(i)), mx = G.palMax(); if (!R.length) return `<div class="col card" style="flex:1;padding:16px;text-align:center"><h3>원정대</h3><p>데려갈 다른 모험가가 아직 없다.</p><p class="hint">처음 화면에서 모험가를 더 만들면 여기에 모두 나온다. 모험가 칸은 ${It.SN}개라 ${It.SN - 1}명까지 데려갈 수 있다.</p></div>`;
  return `<div class="col" style="flex:1"><div class="card" style="padding:9px 12px;margin-bottom:8px"><div class="row" style="margin:0;gap:8px"><b style="flex:1">함께 가는 모험가 ${Math.min(L.length, mx)} / ${R.length}명</b><button class="btn sm g" data-a="palall" ${L.length === R.length ? 'disabled' : ''}>모두 데려가기</button><button class="btn sm" data-a="palno" ${L.length ? '' : 'disabled'}>모두 쉬기</button></div><p class="hint" style="margin:6px 0 0">저마다 스스로 판단해 흩어져 싸우고, 레벨이 낮은 모험가는 경험치를 나눠 받아 함께 자란다. 한 명 늘 때마다 적도 그 힘에 맞춰 강해지고 더 많이 몰려오며, 경험치·금화·좋은 장비 확률도 는다. 쓰러지면 10초 뒤에 일어난다. 전직 시험과 콜로세움에는 가지 않는다.${N.on ? ` <b>지금 방에서는 ${mx}명까지 데려간다.</b>` : ''}</p></div><div class="mor pals">${R.map(i => { const c = It.db.ch[i], on = L.includes(i), out = on && L.indexOf(i) >= mx; return `<button class="card${on ? ' on' : ''}" data-a="pal" data-v="${i}" aria-pressed="${on}"><canvas width="104" height="104" data-p="hero:${c.c}:${It.heroLook(c)}" data-h="1"></canvas><span><b>${esc(c.n)}</b><small>레벨 ${c.lv} ${D.jobN(c)}</small><small class="wt">${out ? '자리 없음' : on ? '함께 간다' : '쉬는 중'}</small></span></button>`; }).join('')}</div></div>`; };
const set = L => { const was = G.pals().length; G.ch.pal = L; G.setMerc(); G.reparty(); It.save(); const now = G.ally.filter(a => a.pal); S(now.length >= was ? 'join' : 'ui'); };
Object.assign(UI.act, {pal(v) { const i = +v, L = (G.ch.pal || []).filter(q => rest().includes(q)); set(L.includes(i) ? L.filter(q => q !== i) : L.concat(i).sort((a, b) => a - b)); }, palall() { set(rest()); }, palno() { set([]); }});
/* 던전에 들어갈 때 가끔 한마디 */
const e0 = UI.enter; UI.enter = o => { e0(o); if (o && !o.town) { const L = G.ally.filter(a => a.pal); if (L.length) { const a = pick(L); later(1.6, () => { a.emo = [pick(SAY), G.t + 1.8]; }); } } };
})();
