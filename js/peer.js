/* 함께하기: 친구가 쓴 기술을 그 친구의 전직과 갈래 그대로 보여 준다(규약 18).
   친구마다 꼭두각시 하나를 두고, 진짜 기술 함수를 꼭두각시의 몸으로 돌린다. 그동안 G.gh가 켜져 있어 피해, 밀기, 상태 이상, 소식은 나가지 않는다.
   기술이 남긴 할 일, 바닥 효과, 투사체도 같은 몸으로 돌도록 감싼다. 적은 원본을 비추는 껍데기라서 무엇을 써도 진짜 적은 그대로다.
   오류가 나거나 화면이 붐비면 예전의 간단한 그림(net.js ghost)으로 돌아간다 */
(function () {
'use strict';
const G = Game, E = Eng, W = World, D = Data, N = NET, K = G.K, hyp = Math.hypot, MAX = 46;
/* 직업마다 적어 두는 힘과 셈. 친구 것이 내 것에 섞이지 않게 바꿔 끼운다 */
const KEYS = 'armN baN boQ brN btN dhN ebN egN gnM gnN hmG hmH hmP hoN hsC hsG hsQ hsT huN iceN jdN kdG kdT kdU kmT knB knR mhN mmB mmG moB moF moP moV neA neG neS niA niC niD niK paM paN raN rageN relN rgN rjN shrN stlN temN trN vjM vjN wsN shr hue'.split(' ');
const no = () => {}, U = new Set(); let depth = 0;
const run = (u, f, a) => { if (G.gh) return f(...a); const o = G.swap(u, u.S, u.C), my = KEYS.map(k => G[k]), foes = G.foes, ally = G.ally, send = N.send, on = N.on, sk = E.shake, num = E.num, ts = UI.toast, mv = W.move, ta = N.cli;
  KEYS.forEach((k, i) => { G[k] = u.g[i]; }); G.gh = u; G.foes = clones(u, foes); G.ally = u.al; N.send = no; N.cli = 0; E.shake = v => sk(v * .3); E.num = no; UI.toast = no; W.move = no;
  try { return f(...a); } catch (e) { u.bad = (u.bad || 0) + 1; if (u.bad < 4) console.error('친구 기술', u.C.c, u.k, e.message); return false; }
  finally { KEYS.forEach((k, i) => { u.g[i] = G[k]; G[k] = my[i]; }); G.gh = null; G.foes = foes; G.ally = ally; N.send = send; N.cli = ta; E.shake = sk; E.num = num; UI.toast = ts; W.move = mv; u.al.length = 0; G.swap(...o); } };
/* 껍데기는 장면마다 한 번 만든다 */
let ct = -1, cf = null, cl = []; const clones = (u, L) => { if (ct !== G.t || cf !== L) { ct = G.t; cf = L; cl = []; const h = [...U]; for (const f of L) if (!f.dead && h.some(q => Math.abs(f.x - q.x) < 16 && Math.abs(f.z - q.z) < 16)) cl.push(Object.create(f)); } return cl; };
const see = u => E.near(u.x, u.z, 7);
G.gw = f => { const u = G.gh; return (...a) => run(u, f, a); };
G.gz = o => { const u = G.gh; u.zn++; for (const k of ['tick', 'end']) if (o[k]) { const f = o[k]; o[k] = (...a) => run(u, f, a); } const e = o.end, d = o.draw; let done = 0; const dn = () => { if (!done) { done = 1; u.zn--; } }; o.end = (...a) => { dn(); if (e) return e(...a); }; if (d) o.draw = (...a) => { if (see(u) && !(u.bad > 3)) return run(u, d, a); }; o.own = 1; };
G.gs = s => { const u = G.gh; s.ghost = 1; s.own = 1; s.pup = u; if (s.dr) { const f = s.dr; s.dr = (...a) => run(u, f, a); } if (s.burst) { const f = s.burst; s.burst = (...a) => run(u, f, a); } };
{ const g = G.dot; if (g) G.dot = (...a) => G.gh ? 0 : g(...a); }
const mk = p => { const u = {x: p.x, z: p.z, y: 0, yaw: p.yaw || 0, an: 'idle', t: 0, s: 1, hp: 1e9, mp: 1e9, sh: 0, shT: 0, cd: {}, cdM: {}, buff: {}, act: null, inv: 0, vx: 0, vz: 0, rs: 0, rollCd: 0, potCd: 0, dead: 0, lit: [0, 0, 0], g: KEYS.map(() => 0), al: [], zn: 0, p}; U.add(u); return u; };
/* 친구 p가 m.k를 썼다. 그대로 보여 줄 수 있으면 true */
N.puppet = (p, m) => { const s = D.SK[m.k], f = G.SK[m.k]; if (!s || !f || s.c !== p.c || p.x === undefined || G.gh || document.hidden) return false; let n = 0; for (const u of U) n += u.zn; if (n > MAX || N.P.size > 4 && !E.near(p.x, p.z, 3)) return false;
  const u = p.pu && p.pu.C.c === p.c ? p.pu : p.pu = mk(p); U.add(u); if (u.bad > 3) return false; const j = p.j && p.j.t ? p.j : {p: -1, t: 0}, C = u.C = {c: p.c, lv: p.l || 1, job: j, sk: Object.assign(u.C ? u.C.sk : {}, {[m.k]: m.n}), pa: {}, eq: {}, bar: [], key: null, reb: 0};
  u.S = Object.assign(Object.create(G.S), {ev: D.nw(C) ? D.nwE(C) : {}, job: j, key: null, tr: null, leg: {}, set2: 0, hp: 1e9, mp: 1e9, area: 0, pp: [0, 0, 0]}); u.k = m.k; u.x = p.x; u.z = p.z; u.yaw = m.y; u.dead = 0; u.act = null; u.y = 0; u.id = p.id || `hero:${p.c}:n0n0n0n0n0`;
  p.yaw = m.y; p.t = 0; p.spin = 0; p.at = p.ad = .5; p.ga = K.SA[m.k] || 'cast';
  const v = run(u, () => { const a = {x: m.x, z: m.z, yaw: m.y, t: K.target(m.x, m.z, 5) || K.target(p.x, p.z, 11, m.y)}; return f(1, m.n || 1, a); }, []); if (u.act && K.SA[m.k] && u.act.an === undefined) u.act.an = K.SA[m.k]; return v !== false; };
/* 동작 돌리기: game.js updHero의 동작 부분에서 움직임만 뺀 것. 자리는 친구가 알려 준 곳을 따른다 */
const step = (u, dt) => { const p = u.p; u.x = p.x; u.z = p.z; u.dead = p.dead ? 1 : 0; u.inv -= dt; for (const k in u.buff) if (u.buff[k] > 0) u.buff[k] -= dt; for (const k in u.cd) if (u.cd[k] > 0) u.cd[k] -= dt; const A = u.act; if (!A) { u.yaw = p.yaw; return; } if (u.dead) { u.act = null; return; }
  A.t += dt; if (A.vx !== undefined && A.each) { A.ec = (A.ec || 0) - dt; if (A.ec <= 0) { A.ec = .045; A.each(); } } if (A.spin) { u.yaw += dt * 19; A.n -= dt; if (A.n <= 0) { A.n += A.iv; A.tick(); } } if (A.tick2) { A.n -= dt; if (A.n <= 0) { A.n += A.iv; A.tick2(); } } if (A.each2) A.each2(); if (!A.done && A.f && A.t >= A.d * A.at) { A.done = 1; A.f(); }
  p.yaw = u.yaw; p.y = u.y || 0; if (A.spin) { p.ga = 'spin'; p.at = p.ad = 1; p.spin = .06; } else { p.spin = 0; p.ga = A.k === 'dash' ? 'dash' : A.an || 'a1'; if (A.k === 'flurry' || A.k === 'rush') p.ga = Math.floor(A.t / (A.iv * (A.k === 'rush' ? 2 : 1))) % 2 ? 'a2' : 'a1'; p.ad = 1; p.at = Math.max(.02, 1 - (A.hold || Math.min(1, A.t / A.d)) + dt); }
  if (A.t >= A.d) { if (u.act === A) u.act = null; p.at = 0; p.spin = 0; p.y = 0; if (A.fin) A.fin(); } };
{ const g = G.update; G.update = dt => { g(dt); if (!U.size) return; for (const u of U) { if (![...N.P.values()].includes(u.p)) { U.delete(u); continue; } if (u.p.w !== W.sd) { u.act = null; u.zn = 0; continue; } if (u.act || u.zn) run(u, step, [u, dt]); else step(u, dt); } }; }
{ const g = G.go; G.go = (...a) => { for (const u of U) { u.zn = 0; u.act = null; } return g(...a); }; }
})();
