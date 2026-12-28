/* 태초 장비가 싸움터에서 하는 일: 성장치 모으기, 단계가 오르는 순간, 몸을 감싸는 빛 */
(function () {
'use strict';
const G = Game, D = Data, It = Items, E = Eng, F = Fx, r = Math.random, CE = E.CELL, Q = E.quad;
const worn = () => { const c = G.ch, L = []; for (const s in c.eq) if (c.eq[s] && c.eq[s].r === 7) L.push(c.eq[s]); if (c.merc && c.mc && c.mc[c.merc]) for (const s in c.mc[c.merc].eq) { const i = c.mc[c.merc].eq[s]; if (i && i.r === 7) L.push(i); } return L; };
const kk = G.keyKill; G.keyKill = f => { kk(f); if (!G.ch || f.pvp || G.trial || G.pv) return; const x = (f.boss ? 60 : f.el.length ? 6 : f.minion ? .3 : 1) * [1, 1.3, 1.7, 2.2][G.diff], up = []; for (const i of worn()) if (It.gexp(i, x, G.ch)) up.push(i); if (!up.length) return; G.calc(); if (up.some(i => !Object.values(G.ch.eq).includes(i))) { const a = G.ally.find(a => a.merc); if (a) a.st = It.mcalc(G.ch, G.ch.merc); }
  const h = G.H, i = up[0]; F.level(h.x, h.z); F.pillar(h.x, h.z, '#7dffe4', 4, 1.2); F.ring(h.x, h.z, 5, '#ffffff', .5); Snd.play('awake'); E.num('태초 성장!', h.x, 2.9, h.z, '#7dffe4', 1); UI.banner(`${i.n} ${i.gs}단계`, 0, `${D.ORN[i.gs]}${D.ORU[i.gs] ? ' · ' + D.ORU[i.gs] : ''}${up.length > 1 ? ` · 다른 태초 ${up.length - 1}개도 자랐다` : ''}`); It.save(); };
/* 입은 개수만큼 밝아지는 빛 */
const g0 = G.draw; G.draw = dt => { g0(dt); const h = G.H, n = G.S && G.S.ori || 0; if (!n || !h || h.dead || G.mode === 'title') return; const t = G.t, a = Math.min(1, .3 + n * .09), R = 1.5 + n * .13; if (!(G.relN && G.relN())) { Q(CE.glow, h.x, .05, h.z, R * 1.7, R * 1.7, 0, 1, .25, 1, .85, .3 * a, 1); Q(CE.ring, h.x, .06, h.z, R, R, t * .6, 1, .5, 1, .9, .55 * a, 1); if (n > 3) Q(CE.rune, h.x, .055, h.z, R * 1.35, R * 1.35, -t * .4, 1, .7, .6, 1, .4 * a, 1); }
  const m = n > 7 ? 4 : n > 5 ? 3 : n > 3 ? 2 : 1; for (let i = 0; i < m; i++) { const e = t * 1.7 + i * 6.283 / m; Q(CE.star, h.x + Math.cos(e) * .95, 1.1 + Math.sin(t * 2.3 + i * 1.7) * .45, h.z + Math.sin(e) * .95, .36, .36, t * 2, 0, .75, 1, .95, .9, 1); } if (r() < dt * n * 1.6) E.p({c: 'spark', x: h.x + r() * 1.2 - .6, y: .2, z: h.z + r() * 1.2 - .6, vy: 1.6, s: .26, s1: .04, l: .9, k: r() < .5 ? '#7dffe4' : r() < .5 ? '#ffe08a' : '#b89aff'}); };
})();
