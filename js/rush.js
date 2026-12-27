/* 끝없는 보스전: 졸개 없이 보스만 잇달아 나온다. 보스는 콩이의 전투력을 거의 그대로 따라오고(환생으로 아무리 세져도), 단계마다 GR배씩 더 세진다. 단계에 끝이 없다.
   x: 보통 보스의 몇 배인가(X0 × GR^(단계-1)). 공격, 한 번에 맞는 양, 보상이 모두 x를 따른다.
   k: 스스로 맞추는 값. 셈보다 훨씬 빨리 잡으면 오르고, 지면 내려간다 */
(function () {
'use strict';
const G = Game, D = Data, It = Items, E = Eng, W = World, F = Fx, N = NET, S = k => Snd.play(k), r = Math.random, pick = a => a[Math.floor(r() * a.length)], {later, dst} = G.K;
const RU = D.RU = {X0: 1.1, GR: 1.01, EX: .17, T0: 38, T: 240, OPEN: 4, ORI: 50, STAR: 10, IT: 5};
const MODS = [['단단한', b => { b.hp = b.mhp *= 1.35; }], ['난폭한', b => { b.at *= 1.25; }], ['재빠른', b => { b.sp *= 1.4; }], ['거대한', b => { b.s *= 1.22; b.rd *= 1.15; b.hp = b.mhp *= 1.2; b.at *= 1.1; }], ['성난', b => { b.rage = 1; }]];
const rec = G.rushRec = c => c.rush && c.rush.v === 2 ? c.rush : c.rush = {v: 2, b: 0, s: 0, t: 0, k: 1};
/* 갓 시작한 콩이(40레벨 아래)에게만 조금 봐준다 */
const xOf = G.rushX = n => RU.X0 * Math.min(1, .5 + Math.max(0, G.ch.lv - 8) * .0157) * Math.pow(RU.GR, n - 1);
/* 이 단계를 깨는 데 걸려야 할 시간 */
const need = q => RU.T0 * Math.pow(q.x, .9) * [1, 1.24, 1.5][cnt(q.n) - 1];
const cnt = n => n % 10 === 0 ? 3 : n % 5 === 0 ? 2 : 1, dif = lv => { const L = [30, 54, 80]; return L.filter(q => lv >= q).length; };
const bossK = () => Object.keys(D.BOSS).filter(k => k !== 'uncleb' || D.UNC);
G.rushMax = () => rec(G.ch).b + 1;
/* 층 짓기 앞부분(build에서 부른다) */
G.rushSet = o => { const n = Math.max(1, Math.floor(o.rush)); G.rush = {n, x: 1, m: 1, t: 0, L: [], st: 'wait', best0: rec(G.ch).b}; const K = bossK(); while (G.rush.L.length < 5) { const k = pick(K); if (!G.rush.L.includes(k)) G.rush.L.push(k); } rec(G.ch).s = n; G.diff = dif(G.ch.lv); G.lv = G.ch.lv; G.hpK = D.DIFF[G.diff].hp; };
/* 세기 정하기: G.power가 끝난 뒤 */
G.rushPow = () => { const q = G.rush; q.h0 = G.hpK; q.a0 = G.pa; q.m0 = G.ma; q.f = Math.pow(Math.max(1, G.pf / D.FOL.z), RU.EX); setX(); };
const setX = () => { const q = G.rush, x = q.x = xOf(q.n), a = Math.pow(Math.max(.1, x), x < 1 ? .75 : .45); G.hpK = q.h0 * x * q.f * rec(G.ch).k; G.pa = q.a0 * a; G.ma = q.m0 * Math.pow(a, .8); q.c = Math.min(2.4, x < 1 ? .4 + .6 * x : .55 + .45 * Math.sqrt(x)); q.rw = Math.max(.05, Math.min(8, .9 * Math.pow(x, .7))); q.it = Math.max(1, Math.round(5 * Math.min(1, Math.sqrt(x)))); q.ori = Math.min(1.5, x); };
/* 보스 부르기 */
const call = () => { const q = G.rush, H = G.H; if (!q || H.dead) return; const c = cnt(q.n), hp = [1, .62, .5][c - 1], at = [1, .8, .7][c - 1], md = q.n < 6 ? 0 : q.n < 40 ? 1 : q.n < 100 ? 2 : 3; q.st = 'fight'; q.t = 0; q.aw = 0;
  for (let i = 0; i < c; i++) { const k = q.L[(q.n + i) % q.L.length], M = MODS.slice(), nm = [], a0 = r() * 6.28; let p = null; for (let j = 0; j < 14 && !p; j++) { const a = a0 + j * .9 + i * 2.1, d = 7.5 - j * .25, x = H.x + Math.cos(a) * d, z = H.z + Math.sin(a) * d; if (W.free(x, z, 1.1) && W.way(H.x, H.z, x, z)) p = [x, z]; } if (!p) p = W.snap(W.boss.x + i * 1.5, W.boss.z); const b = G.mk.boss(k, p[0], p[1], 1, null); b.rushb = 1; b.boss = Object.assign({}, b.boss, {add: null, pt: b.boss.pt.filter(t => t !== 'crows')}); b.hp = b.mhp = Math.round(b.mhp * hp); b.at *= at; for (let j = 0; j < md; j++) { const m = M.splice(Math.floor(r() * M.length), 1)[0]; m[1](b); nm.push(m[0]); } b.hp = b.mhp = Math.max(1, Math.round(b.mhp)); b.n = (nm.length ? nm.slice(0, 2).join(' ') + ' ' : '') + b.n; b.cd = 1.4 + i * .8; F.pillar(p[0], p[1], '#ff4a2c', 6, 1); F.ring(p[0], p[1], 5, '#ff8a4a', .6); if (!i) q.b = b; }
  G.total += c; E.shake(.5); G.wake(q.b); for (const f of G.foes) f.seen = 1; };
const ready = () => { const q = G.rush, c = cnt(q.n); q.st = 'wait'; UI.banner(`${q.n}단계`, 1, c > 1 ? `보스 ${c}마리가 한꺼번에 나온다!` : `보통 보스의 ${q.x.toFixed(q.x < 10 ? 2 : 0)}배`); later(1.7, call); };
G.rushGo = () => { const h = G.H, s = W.snap(W.boss.x, W.boss.z); h.x = s[0]; h.z = s[1]; later(1.2, ready); };
/* 보스 하나를 쓰러뜨렸다(bossDown에서 부른다) */
G.rushDown = b => { const q = G.rush, L = G.foes.filter(f => f.boss && f !== b && !f.dead && f.hp > 0); if (L.length) { G.boss = L[0]; UI.bossIn(L[0], 1); return; } if (q.st !== 'fight') return; q.st = 'clear'; const c = G.ch, R = rec(c), n = q.n;
  { const e = need(q) * .55; if (q.t < e) R.k = Math.min(1e30, R.k * Math.min(2.5, Math.pow(e / Math.max(.5, q.t), .8))); }
  if (n > R.b) { R.b = n; R.t = Math.round(q.t); const lv = c.lv, g = Math.round((60 + lv * 30) * (1 + n * .02)), s = Math.round(4 + lv * .15 + n * .1), P = b; G.drop({k: 'gold', v: g}, P.x, P.z); G.drop({k: 'shard', v: s}, P.x, P.z); if (n % RU.IT === 0) G.drop({k: 'item', it: It.make(D.ilv(c, lv + 1), 3, c.c)}, P.x, P.z); if (n % RU.STAR === 0) { c.star = (c.star || 0) + 1; UI.toast(`${n}단계 첫 돌파! 별의 힘 1점을 얻었다`); } if (n % RU.ORI === 0) { G.drop({k: 'item', it: It.ori(c)}, P.x, P.z); UI.toast(`${n}단계 첫 돌파! 태초 장비가 나타났다`); } }
  It.save(); const h = G.H; h.hp = Math.min(G.S.hp, h.hp + G.S.hp * .35); h.mp = Math.min(G.S.mp, h.mp + G.S.mp * .35); for (const a of G.ally) if (a.merc) { if (a.down > 0) a.down = .1; a.hp = a.st.hp; } const sd = W.sd;
  later(3.4, () => { if (W.sd !== sd || G.rush !== q || h.dead) return; const m = n + 1; if (Math.floor((m - 1) / 5) !== Math.floor((n - 1) / 5)) return G.go({rush: m}); q.n = m; rec(c).s = m; setX(); ready(); }); };
/* 시간: 다 되면 끝 */
const u0 = G.update; G.update = dt => { u0(dt); const q = G.rush; if (q && N.on && !q.out) { q.out = 1; UI.toast('보스전은 혼자서만 할 수 있다. 마을로 돌아간다냥'); G.go({town: 1}); return; } if (!q || q.st !== 'fight' || G.H.dead) return; q.t += dt;
  /* 각성: 셈보다 훨씬 빨리 깎이면 그 자리에서 콩이의 힘에 맞춰 강해진다 */
  for (const b of G.foes) if (b.rushb && !b.dead && b.hp > 0 && !b.aw && b.hp < b.mhp * .7) { b.aw = 1; const e = need(q) * .3, t = Math.max(.4, q.t - (b.t0 || 0)); if (t < e * .5) { const k = Math.min(1e9, e * .9 / t), R = rec(G.ch), n = b.hp / b.mhp; b.mhp = Math.round(b.mhp * k); b.hp = Math.round(b.mhp * Math.min(1, n + .15)); b.at *= Math.min(2.2, Math.pow(k, .25)); b.sp *= 1.12; if (!q.aw) { q.aw = 1; R.k = Math.min(1e30, R.k * k); } if (k > 3) b.aw = 0, b.t0 = q.t; b.n = b.n.startsWith('각성한') ? b.n : '각성한 ' + b.n; UI.toast('보스가 콩이의 힘에 맞서 각성했다!'); S('boss'); F.pillar(b.x, b.z, '#ff4aff', 6, 1); F.ring(b.x, b.z, 6, '#ff6aff', .6); E.shake(.6); if (G.boss === b) UI.bossIn(b, 1); } }
  const l = RU.T - q.t; if (l < 10 && Math.ceil(l) !== q.lt) { q.lt = Math.ceil(l); if (l > 0) S('tick'); } if (l <= 0) { q.st = 'end'; G.rushLose(); G.foes.forEach(f => { f.dead = 1; f.hp = 0; }); G.boss = null; UI.bossOut(); G.zones = G.zones.filter(z => !z.src && z.kind !== 'tel'); G.shots = G.shots.filter(s => s.own); G.H.inv = 9; UI.rushEnd(1); } };
G.rushLeft = () => { const q = G.rush, l = Math.max(0, Math.ceil(RU.T - q.t)); return `${Math.floor(l / 60)}:${String(l % 60).padStart(2, '0')}`; };
G.rushLose = () => { const R = rec(G.ch); R.k = Math.max(.5, R.k * .8); };
G.rushOk = c => c.prog[0] >= RU.OPEN;
})();
