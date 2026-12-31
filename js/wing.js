/* 순간이동 날개: 지도에서 고른 곳이나 아무 데로 순식간에 옮겨 간다.
   내릴 자리는 언제나 W.land / W.lands 를 거친다: 바닥이고, 몸이 벽·기둥·물에 닿지 않고, 층의 시작점에서 걸어서 이어진 곳만 돌려준다. 그런 곳이 없으면 null이고 날개도 쓰지 않는다 */
(function () {
'use strict';
const G = Game, E = Eng, W = World, D = Data, F = Fx, It = Items, N = NET, {act, later, zone} = G.K, S = k => Snd.play(k), Q = E.quad, CE = E.CELL, TC = .45, CD = 1, hyp = Math.hypot;
D.WGMAX = 99; D.WGR = 60; /* 한 번에 갈 수 있는 거리(걸음). 가까운 방 사이가 27걸음쯤, 한 층 입구에서 계단까지가 보통 280걸음이다 */ D.wgCost = c => 100 + c.lv * 10;
const l0 = G.load; G.load = c => { const r = l0(c), h = G.ch; if (h.wg === undefined) h.wg = 5; return r; };
/* ── 내릴 자리 고르기 ── */
let RG = null, RT = null, RL = []; /* RT: 시작점에서 걸어서 닿는 칸 */
const reach = () => { if (RG === W.G && RT && RT.length === W.N * W.N && RT.sd === W.sd) return RT; const n = W.N, g = W.G, t = new Uint8Array(n * n), s = Math.floor(W.start.x / 2) + Math.floor(W.start.z / 2) * n; RL = []; if (g[s] === 1) { RL.push(s); t[s] = 1; } for (let h = 0; h < RL.length; h++) { const c = RL[h], x = c % n; for (const k of [1, -1, n, -n]) { if (k === 1 && x === n - 1 || k === -1 && !x) continue; const q = c + k; if (q >= 0 && q < n * n && !t[q] && g[q] === 1) { t[q] = 1; RL.push(q); } } } RG = g; RT = t; RT.sd = W.sd; return t; };
/* 몸 둘레 여덟 방향이 모두 비고, 네 쪽 가운데 적어도 한 쪽으로는 한 걸음을 뗄 수 있어야 한다 */
const good = W.landOk = (x, z, seen) => { if (!(x > 0 && z > 0 && x < W.N * 2 && z < W.N * 2)) return false; const c = Math.floor(x / 2) + Math.floor(z / 2) * W.N; if (!reach()[c] || seen && !W.seen[c] || !W.free(x, z, .45)) return false; for (const b of W.brk) if (!b.off && hyp(b.x - x, b.z - z) < .8) return false; return W.free(x + .8, z, .4) || W.free(x - .8, z, .4) || W.free(x, z + .8, .4) || W.free(x, z - .8, .4); };
/* 짚은 곳에서 가장 가까운 내릴 자리. min: 이만큼은 떨어져서, R: 여기까지 찾는다 */
W.land = (x, z, o) => { o = o || {}; const mn = o.min || 0, R = (o.R || 3) + mn; if (!mn && good(x, z, o.seen)) return [x, z]; for (let r = Math.max(.4, mn); r <= R; r += .4) { const n = Math.max(8, Math.ceil(r * 6)), a0 = o.a || 0; for (let i = 0; i < n; i++) { const a = a0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 6.2832 / n, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r; if (good(X, Z, o.seen)) return [X, Z]; } } return null; };
/* 아무 데나: 지금 자리에서 되도록 멀고 적과 겹치지 않는 곳. 좁은 곳에서는 거리를 줄여 가며 찾는다 */
W.lands = (x, z, mx) => { reach(); /* mx: 여기까지만. 먼 칸을 미리 덜어 내야 넓은 층에서도 자리를 찾는다 */ const L = mx ? RL.filter(c => hyp(c % W.N * 2 + 1 - x, Math.floor(c / W.N) * 2 + 1 - z) < mx - 1.5) : RL; for (const far of [14, 8, 4, 0]) for (let t = 0; t < 60; t++) { const c = L[Math.floor(Math.random() * L.length)]; if (c === undefined) return null; const X = c % W.N * 2 + .6 + Math.random() * .8, Z = Math.floor(c / W.N) * 2 + .6 + Math.random() * .8; if (hyp(X - x, Z - z) < far || !good(X, Z)) continue; if (t < 40 && G.foes.some(f => !f.dead && hyp(f.x - X, f.z - Z) < 4)) continue; return [X, Z]; } return null; };
/* ── 쓰기 ── */
let busy = 0, cd = 0;
G.wingNo = () => { const c = G.ch; return !c || !G.H || G.H.dead ? '지금은 쓸 수 없다냥' : G.pv ? '콜로세움에서는 쓸 수 없다냥' : G.trial ? '시험을 치르는 동안에는 쓸 수 없다냥' : !(c.wg > 0) ? '순간이동 날개가 없다. 마을 잡화 상점에서 살 수 있다냥' : ''; };
const puff = (x, z) => { F.ring(x, z, 2.6, '#a8ffd8', .4); F.pillar(x, z, '#a8ffd8', 2.2, .5); for (let i = 0; i < 12; i++) { const a = i * .524; E.p({c: 'spark', x: x + Math.cos(a) * .4, y: .8, z: z + Math.sin(a) * .4, vx: Math.cos(a) * 3, vy: 2.5, vz: Math.sin(a) * 3, s: .5, s1: .05, l: .5, k: i % 2 ? '#d8fff0' : '#8affc8'}); } };
/* t: [x, z] 고른 곳, 없으면 아무 데나. 성공해 옮겨 갔을 때만 한 장이 준다 */
G.wing = t => { const c = G.ch, h = G.H, no = m => { S('no'); UI.toast(m); return false; }, w = G.wingNo(); if (w) return no(w); if (busy || h.act && h.act.hard) return false; if (cd > G.t && cd < G.t + CD + 1) return no('날개가 아직 떨린다. 잠깐만 기다리자냥'); if (t && !good(t[0], t[1])) return no('그곳에는 내려설 수 없다냥'); /* 표시 곁으로 비켜 내리는 만큼은 봐준다 */ if (t && hyp(t[0] - h.x, t[1] - h.z) > D.WGR + 6) return no(`너무 멀다. 날개로는 ${D.WGR}걸음까지 갈 수 있다냥`); if (!t && !W.lands(h.x, h.z, D.WGR)) return no('내려설 곳을 찾지 못했다냥');
  const sd = W.sd, x = h.x, z = h.z; busy = 1; G.nav = null; h.inv = Math.max(h.inv, TC + .3); h.vx = h.vz = 0; S('port'); h.emo = ['파닥!', G.t + 1];
  zone({kind: 'x', l: TC + .1, draw(q, k) { Q(CE.swirl, h.x, 1.2, h.z, 2.6, 3.4, G.t * 9, 0, .5, 1, .8, .8, 1); Q(CE.ring, x, .06, z, 3 * k, 3 * k, 0, 1, .5, 1, .8, .8, 1); }}); act(TC, 9, null, {an: 'win', k: 'wing'});
  later(TC, () => { busy = 0; if (h.dead || G.H !== h || G.ch !== c || W.sd !== sd || G.trial || G.pv || !(c.wg > 0)) return; /* 그사이 지형이 바뀌지 않았는지 한 번 더 본다 */ const p = t ? good(t[0], t[1]) ? t : W.land(t[0], t[1]) : W.lands(h.x, h.z, D.WGR); if (!p) return no('내려설 곳이 막혔다. 날개는 그대로다냥'); c.wg--; cd = G.t + CD; puff(h.x, h.z); h.act = null; h.x = p[0]; h.z = p[1]; h.y = 0; h.vx = h.vz = 0; h.inv = Math.max(h.inv, 1.5); G.nav = null; G.pilotReset(); W.explore(h.x, h.z); W.flow(h.x, h.z); E.camTo(h.x, h.z, 0, true);
    let i = 0; for (const a of G.ally) { const s = W.land(h.x, h.z, {min: 1.3 + (i % 3) * .5, a: i++ * 1.3}) || p; a.x = s[0]; a.z = s[1]; a.vx = a.vz = 0; a.act = a.leap = a.f = null; a.lost = a.far = 0; }
    puff(h.x, h.z); S('port'); S('meow'); It.save(); }); return true; };
const g0 = G.go; G.go = o => { busy = 0; cd = 0; return g0(o); };
/* 지도 표시마다 얼마나 떨어져 내릴지 */
G.wingAt = m => m.t === 'here' ? W.land(m.x, m.z, {seen: 1}) : W.land(m.x, m.z, {min: {boss: 6, elite: 4, mob: 3.5}[m.t] || 1, R: 5, a: Math.atan2(G.H.z - m.z, G.H.x - m.x)});
UI.act.wguse = () => { UI.close(); const w = G.wingNo(); if (w) { S('no'); UI.toast(w); } else UI.bigMap(1); return 1; };
UI.act.wgrnd = () => { UI.close(); G.wing(); return 1; };
UI.act.wgbuy = n => { const c = G.ch; n = Math.min(+n, D.WGMAX - (c.wg || 0)); const p = D.wgCost(c) * n; if (n < 1 || c.gold < p) return; c.gold -= p; c.wg = (c.wg || 0) + n; S('gold'); It.save(); };
})();
