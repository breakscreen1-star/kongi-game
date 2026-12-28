/* 밤새 지킴이: 자동 전투가 멈추면 알아채고, 저장한 뒤 하던 던전에서 다시 시작한다 */
(function () {
'use strict';
const G = Game, E = Eng, It = Items, N = NET, KEY = 'kongi.run', $ = i => document.getElementById(i), get = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }, put = v => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} };
const run = () => G.auto && G.ch && G.mode === 'dun' && !G.trial && !G.pv && !N.on && $('title').hidden;
const spot = () => G.rift ? {rift: G.rift.n} : G.rush ? {rush: G.rush.n} : {d: G.diff, a: G.act, f: Math.min(3, G.fl)};
let dead = 0;
/* 다시 시작. 짧은 사이에 거듭되면 처음 화면에서 멈춘다 */
UI.rescue = why => { if (dead) return; dead = 1; KERR('멈춰서 저절로 다시 켰다', why); const v = get(); v.h = (v.h || []).filter(t => Date.now() - t < 600e3); v.h.push(Date.now()); if (KBOOT.err) v.err = KBOOT.err; v.go = run() && v.h.length < 5 ? {i: It.db.cur, o: spot()} : null; v.why = why; v.at = Date.now(); put(v); try { if (G.ch) It.save(); } catch (e) {} setTimeout(() => location.reload(), 60);
  /* 다시 켜기가 듣지 않으면(앱 화면 담당이 멈춤) 앱을 통째로 다시 켠다. 옛 본체는 앱에게 화면을 다시 띄우라고 하고, 그래도 안 되면 1분 뒤 또 해 본다 */
  setTimeout(() => { KERR('다시 켜기가 듣지 않았다', why); const u = get(); u.at = Date.now(); put(u); const A = window.KongiApp; try { if (!(A && A.reborn && A.reborn(why + ' 멈춤')) && window.KongiUp && !window.KongiWeb) KongiUp.apply(); } catch (e) {} setTimeout(() => { dead = 0; }, 60e3); }, 8000); };
/* 시작할 때: 멈춰서 다시 켜진 것이면 하던 곳으로 */
const t = setInterval(() => { if (!UI.ready) return; clearInterval(t); const v = get(), gone = location.hash === '#r', q = v.go && Date.now() - v.at < 60e3 ? v.go : gone && v.live && Date.now() - v.lt < 120e3 ? v.live : null; if (gone) { history.replaceState(null, '', location.pathname); v.h = (v.h || []).filter(t => Date.now() - t < 600e3); v.h.push(Date.now()); } v.go = v.live = null; put(v); if (!q || !It.db.ch[q.i] || (v.h || []).length > 4) return; UI.begin(q.i, q.o); setTimeout(() => UI.toast('게임이 멈춰서 하던 곳에서 다시 시작했다'), 2500); }, 100);
/* 지켜보기 */
let fr = -1, fz = 0, gt = -1, still = 0, lost = 0, kill = -1, w = '', idle = 0, n = 0, bad = 0, ft = 0, last = Date.now();
addEventListener('error', () => { bad++; });
setInterval(() => { const now = Date.now(), gap = now - last; last = now; if (document.hidden || dead) { still = lost = ft = 0; return; }
  if (gap > 5000) { still = lost = ft = bad = 0; return; }
  if (!UI.ready || !$('fade')) return; if (E.lost) { if (++lost > 5) UI.rescue('그래픽'); return; } lost = 0;
  /* 화면 그리기가 멈췄으면(접거나 편 뒤) 크기를 다시 맞춰 보고, 그래도 멈춰 있으면 다시 켠다 */
  if (UI.frames === fr) { if (++fz === 3) { E.size(); UI.kick(); } if (fz > 8) { fz = 0; UI.rescue('화면'); return; } } else { fz = 0; fr = UI.frames; }
  if (bad > 100) return UI.rescue('오류'); if (n % 10 === 0) bad = 0;
  if ($('fade').classList.contains('on')) { if (++ft > 40) UI.rescue('이동'); return; } ft = 0;
  if (++n % 5 === 0) { const v = get(), r = run(); if (r) { v.live = {i: It.db.cur, o: spot()}; v.lt = now; put(v); } else if (v.live) { v.live = null; put(v); } }
  if (!run() || UI.cur() || document.querySelector('.dlg')) { still = idle = 0; return; }
  if (G.t === gt) { if (++still > 15) UI.rescue('멈춤'); return; } still = 0; gt = G.t;
  /* 싸움은 도는데 8분 동안 아무것도 못 잡고 층도 그대로면 그 층을 새로 연다 */
  const p = JSON.stringify(spot()); if (G.ch.kills !== kill || p !== w) { kill = G.ch.kills; w = p; idle = 0; } else if (++idle > 480) { idle = 0; G.go(spot()); } }, 1000);
})();
