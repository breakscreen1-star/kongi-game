/* 끝없는 보스전: 졸개 없이 보스만 잇달아 나온다. 단계마다 세기가 정해져 있어(B0 × GR^단계) 강해진 만큼 더 높이 오른다. 단계에 끝이 없다.
   x: 이 단계가 지금의 나에게 얼마나 벅찬지(1이면 보통 보스). 공격, 한 번에 맞는 양, 보상이 모두 x를 따른다 */
(function () {
'use strict';
const G = Game, D = Data, It = Items, E = Eng, W = World, F = Fx, N = NET, S = k => Snd.play(k), r = Math.random, pick = a => a[Math.floor(r() * a.length)], {later, dst} = G.K;
const RU = D.RU = {B0: 350, GR: 1.06, T: 150, OPEN: 4, ORI: 50, STAR: 10, IT: 5};
const MODS = [['단단한', b => { b.hp = b.mhp *= 1.35; }], ['난폭한', b => { b.at *= 1.25; }], ['재빠른', b => { b.sp *= 1.4; }], ['거대한', b => { b.s *= 1.22; b.rd *= 1.15; b.hp = b.mhp *= 1.2; b.at *= 1.1; }], ['성난', b => { b.rage = 1; }]];
const rec = G.rushRec = c => c.rush || (c.rush = {b: 0, s: 0, t: 0});
const cnt = n => n % 10 === 0 ? 3 : n % 5 === 0 ? 2 : 1, dif = lv => { const L = [30, 54, 80]; return L.filter(q => lv >= q).length; };
const bossK = () => Object.keys(D.BOSS).filter(k => k !== 'uncleb' || D.UNC);
/* 지금의 나에게 보통 보스가 가지는 생명력(직업 보정은 뺀다) */
const mine = () => D.fhp(G.lv) * 4.4 * G.hpK * G.bo / (G.clf || 1);
const ease = n => RU.B0 * Math.pow(RU.GR, n - 1) / G.rush.m;
/* 던전 밖에서 셈한다: 나에게 알맞은 단계 */
G.rushPar = () => { const K = ['lv', 'diff', 'hpK', 'bo', 'pa', 'ma', 'mp', 'pk', 'pg', 'hc', 'pf', 'self', 'dx', 'rift', 'trial', 'pv', 'rush', 'mb', 'clf'], o = {}; for (const k of K) o[k] = G[k]; let m = 1; try { G.rift = G.trial = G.pv = null; G.rush = {x: 1}; G.lv = G.ch.lv; G.diff = dif(G.lv); G.hpK = D.DIFF[G.diff].hp; G.power(); m = mine(); } finally { for (const k of K) G[k] = o[k]; } return Math.max(1, Math.floor(1 + Math.log(m / RU.B0) / Math.log(RU.GR))); };
G.rushMax = () => Math.max(1, rec(G.ch).b + 1, G.rushPar() - 12);
/* 층 짓기 앞부분(build에서 부른다) */
G.rushSet = o => { const n = Math.max(1, Math.floor(o.rush)); G.rush = {n, x: 1, m: 1, t: 0, L: [], st: 'wait', best0: rec(G.ch).b, got: 0, from: n}; const K = bossK(); while (G.rush.L.length < 5) { const k = pick(K); if (!G.rush.L.includes(k)) G.rush.L.push(k); } rec(G.ch).s = n; G.diff = dif(G.ch.lv); G.lv = G.ch.lv; G.hpK = D.DIFF[G.diff].hp; };
/* 세기 정하기: G.power가 끝난 뒤 */
G.rushPow = () => { const q = G.rush; q.h0 = G.hpK; q.a0 = G.pa; q.m0 = G.ma; q.m = mine(); setX(); };
const setX = () => { const q = G.rush, x = q.x = ease(q.n), a = Math.pow(Math.max(.1, x), x < 1 ? .75 : .45); G.hpK = q.h0 * x; G.pa = q.a0 * a; G.ma = q.m0 * Math.pow(a, .8); q.c = Math.min(2.4, x < 1 ? .4 + .6 * x : .55 + .45 * Math.sqrt(x)); q.rw = Math.max(.05, Math.min(8, .9 * Math.pow(x, .7))); q.it = Math.max(1, Math.round(5 * Math.min(1, Math.sqrt(x)))); q.ori = Math.min(1.5, x); };
/* 보스 부르기 */
const call = () => { const q = G.rush, H = G.H; if (!q || H.dead) return; const c = cnt(q.n), hp = [1, .62, .5][c - 1], at = [1, .8, .7][c - 1], md = q.n < 6 ? 0 : q.n < 40 ? 1 : q.n < 100 ? 2 : 3; q.st = 'fight'; q.t = 0;
  for (let i = 0; i < c; i++) { const k = q.L[(q.n + i) % q.L.length], M = MODS.slice(), nm = [], a0 = r() * 6.28; let p = null; for (let j = 0; j < 14 && !p; j++) { const a = a0 + j * .9 + i * 2.1, d = 7.5 - j * .25, x = H.x + Math.cos(a) * d, z = H.z + Math.sin(a) * d; if (W.free(x, z, 1.1) && W.way(H.x, H.z, x, z)) p = [x, z]; } if (!p) p = W.snap(W.boss.x + i * 1.5, W.boss.z); const b = G.mk.boss(k, p[0], p[1], 1, null); b.rushb = 1; b.boss = Object.assign({}, b.boss, {add: null, pt: b.boss.pt.filter(t => t !== 'crows')}); b.hp = b.mhp = Math.round(b.mhp * hp); b.at *= at; for (let j = 0; j < md; j++) { const m = M.splice(Math.floor(r() * M.length), 1)[0]; m[1](b); nm.push(m[0]); } b.hp = b.mhp = Math.max(1, Math.round(b.mhp)); b.n = (nm.length ? nm.slice(0, 2).join(' ') + ' ' : '') + b.n; b.cd = 1.4 + i * .8; F.pillar(p[0], p[1], '#ff4a2c', 6, 1); F.ring(p[0], p[1], 5, '#ff8a4a', .6); if (!i) q.b = b; }
  G.total += c; E.shake(.5); G.wake(q.b); for (const f of G.foes) f.seen = 1; };
const ready = () => { const q = G.rush, c = cnt(q.n); q.st = 'wait'; UI.banner(`${q.n}단계`, 1, c > 1 ? `보스 ${c}마리가 한꺼번에 나온다!` : q.x < .35 ? '몸풀기 상대다' : q.x > 2 ? '아주 벅찬 상대다' : '보스가 온다'); later(1.7, call); };
G.rushGo = () => { const h = G.H, s = W.snap(W.boss.x, W.boss.z); h.x = s[0]; h.z = s[1]; later(1.2, ready); };
/* 보스 하나를 쓰러뜨렸다(bossDown에서 부른다) */
G.rushDown = b => { const q = G.rush, L = G.foes.filter(f => f.boss && f !== b && !f.dead && f.hp > 0); if (L.length) { G.boss = L[0]; UI.bossIn(L[0], 1); return; } if (q.st !== 'fight') return; q.st = 'clear'; const c = G.ch, R = rec(c), n = q.n, fast = q.t < 6 && n + 1 < G.rushPar() - 6, step = fast ? 3 : 1;
  if (n > R.b) { R.b = n; R.t = Math.round(q.t); const lv = c.lv, g = Math.round((60 + lv * 30) * (1 + n * .02)), s = Math.round(4 + lv * .15 + n * .1), P = b; q.got++; G.drop({k: 'gold', v: g}, P.x, P.z); G.drop({k: 'shard', v: s}, P.x, P.z); if (n % RU.IT === 0) G.drop({k: 'item', it: It.make(D.ilv(c, lv + 1), 3, c.c)}, P.x, P.z); if (n % RU.STAR === 0) { c.star = (c.star || 0) + 1; UI.toast(`${n}단계 첫 돌파! 별의 힘 1점을 얻었다`); } if (n % RU.ORI === 0) { G.drop({k: 'item', it: It.ori(c)}, P.x, P.z); UI.toast(`${n}단계 첫 돌파! 태초 장비가 나타났다`); } }
  It.save(); const h = G.H; h.hp = Math.min(G.S.hp, h.hp + G.S.hp * .35); h.mp = Math.min(G.S.mp, h.mp + G.S.mp * .35); for (const a of G.ally) if (a.merc) { if (a.down > 0) a.down = .1; a.hp = a.st.hp; } const sd = W.sd; if (fast) UI.toast('단숨에 끝냈다! 세 단계를 건너뛴다');
  later(3.4, () => { if (W.sd !== sd || G.rush !== q || h.dead) return; const m = n + step; if (Math.floor((m - 1) / 5) !== Math.floor((n - 1) / 5)) return G.go({rush: m}); q.n = m; rec(c).s = m; setX(); ready(); }); };
/* 시간: 다 되면 끝 */
const u0 = G.update; G.update = dt => { u0(dt); const q = G.rush; if (q && N.on && !q.out) { q.out = 1; UI.toast('보스전은 혼자서만 할 수 있다. 마을로 돌아간다냥'); G.go({town: 1}); return; } if (!q || q.st !== 'fight' || G.H.dead) return; q.t += dt; const l = RU.T - q.t; if (l < 10 && Math.ceil(l) !== q.lt) { q.lt = Math.ceil(l); if (l > 0) S('tick'); } if (l <= 0) { q.st = 'end'; G.foes.forEach(f => { f.dead = 1; f.hp = 0; }); G.boss = null; UI.bossOut(); G.zones = G.zones.filter(z => !z.src && z.kind !== 'tel'); G.shots = G.shots.filter(s => s.own); G.H.inv = 9; UI.rushEnd(1); } };
G.rushLeft = () => { const q = G.rush, l = Math.max(0, Math.ceil(RU.T - q.t)); return `${Math.floor(l / 60)}:${String(l % 60).padStart(2, '0')}`; };
G.rushOk = c => c.prog[0] >= RU.OPEN;
})();
