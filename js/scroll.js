/* 귀환권: 던전에서 마을로 돌아오고, 마을에 열린 푸른 문으로 그 층에 다시 간다. 주머니 단추에서 쓴다 */
(function () {
'use strict';
const G = Game, E = Eng, W = World, D = Data, F = Fx, It = Items, N = NET, K = G.K, {act, later, zone} = K, S = k => Snd.play(k), Q = E.quad, CE = E.CELL, $ = i => document.getElementById(i), TC = 1.6;
D.TPMAX = 99; D.tpCost = c => 200 + c.lv * 20;
/* 함께하기 손님이 혼자 마을로 오면 돌아갈 층 대신 친구들 곁으로 간다. 그때는 bk가 비어 있다 */
const name = b => N.cli ? '친구들 곁' : !b ? '던전' : b.rift ? `균열 ${b.rift}단계` : b.rush ? `보스전 ${b.rush}단계` : `${D.ACT[b.a].n} ${b.f === 3 ? '보스 방' : b.f + 1 + '층'}`;
const l0 = G.load; G.load = c => { const r = l0(c), h = G.ch; if (h.tp === undefined) h.tp = 3; return r; };
let busy = 0;
G.recall = () => { const c = G.ch, h = G.H, no = t => { S('no'); UI.toast(t); return false; }; if (!c || h.dead || busy) return false; if (G.mode === 'town') return no('이미 마을이다냥'); if (G.pv) return no('콜로세움에서는 쓸 수 없다냥'); if (G.trial) return no('시험을 치르는 동안에는 쓸 수 없다냥'); if (!(c.tp > 0)) return no('귀환권이 없다. 마을 잡화 상점에서 살 수 있다냥');
  if (document.querySelector('.dlg') || h.act && h.act.hard) return false; const sd = W.sd, x = h.x, z = h.z; busy = 1; h.inv = Math.max(h.inv, TC + 1); S('port'); S('meow'); h.emo = ['집에 가자냥~', G.t + 1.6]; h.vx = h.vz = 0; F.ring(x, z, 3, '#7fb8ff', .5);
  zone({kind: 'x', l: TC + .2, draw(q, k) { const u = Math.min(1, k * 4); Q(CE.rune, x, .06, z, 5 * u, 5 * u, G.t * 1.4, 1, .4, .7, 1, .9, 1); Q(CE.swirl, x, 1.3, z, 3 * u, 4.2 * u, -G.t * 5, 0, .35, .65, 1, .75, 1); if (Math.random() < .8) { const e = Math.random() * 6.28; E.p({c: 'spark', x: x + Math.cos(e) * 1.5, y: .1, z: z + Math.sin(e) * 1.5, vy: 4, s: .4, s1: .05, l: .6, k: '#a8d8ff'}); } }});
  act(TC, 9, null, {an: 'win', k: 'recall'}); later(TC, () => { busy = 0; if (h.dead || G.H !== h || G.mode === 'town' || W.sd !== sd || G.trial || G.pv) return; if (!(c.tp > 0)) return; c.tp--; /* 손님은 혼자만 마을로 간다. 방장과 친구들은 던전에 남아 계속 싸운다 */ if (N.cli) { N.alone(); It.save(); return; } c.bk = G.rift ? {rift: G.rift.n} : G.rush ? {rush: G.rush.n} : {d: G.diff, a: G.act, f: G.fl}; if (G.won && !G.rift) c.bk = null; G.go({town: 1}); }); return true; };
/* 마을에 열린 문. 한 번 지나가거나 다른 던전으로 떠나면 닫힌다 */
const g0 = G.go; G.go = o => { busy = 0; const c = G.ch; if (c && !o.town && !o.pvp && !(o.trial && o.trial.train)) c.bk = null; W.back = null; return g0(o); };
const door = () => { if (G.mode !== 'town' || !G.ch || !(N.cli ? N.away : G.ch.bk)) return null; if (!W.back) { const p = W.snap(28.2, 30.2); W.back = {x: p[0], z: p[1]}; } return W.back; };
const n0 = G.near; G.near = () => { const b = door(), h = G.H; if (b && !h.dead && Math.hypot(b.x - h.x, b.z - h.z) < 1.7) return {k: 'back', n: N.cli ? '친구들 곁으로' : name(G.ch.bk) + (G.ch.bk.rift || G.ch.bk.rush ? '로' : '으로')}; return n0(); };
const u0 = G.use; G.use = () => { const n = G.near(); if (!n || n.k !== 'back') return u0(); if (N.cli) { if (G.t > (N.bkT || 0)) { N.bkT = G.t + 2; S('port'); N.send({a: 'bk'}); UI.toast('친구들을 찾아가는 중…'); } return; } const b = G.ch.bk; S('port'); G.go(b.rift ? {rift: b.rift} : b.rush ? {rush: b.rush} : {d: b.d, a: b.a, f: b.f}); };
const d0 = G.draw; G.draw = dt => { d0(dt); const b = door(); if (b) { F.portal(b.x, b.z, '#5ad8ff', G.t); Q(CE.swirl, b.x, 1.35, b.z, 2.1, 2.9, -G.t * 3, 0, .3, .8, 1, .8, 1); Q(CE.glow, b.x, 1.3, b.z, 2.8, 3.4, 0, 0, .2, .6, 1, .4, 1); } };
UI.tpName = name; UI.backDoor = door;
UI.act.tpuse = () => { UI.close(); G.recall(); return 1; };
UI.act.tpbuy = n => { const c = G.ch; n = Math.min(+n, D.TPMAX - (c.tp || 0)); const p = D.tpCost(c) * n; if (n < 1 || c.gold < p) return; c.gold -= p; c.tp = (c.tp || 0) + n; S('gold'); It.save(); };
})();
