/* 자동 업데이트 화면. 받기와 검사는 앱(Updater.java)이 하고, 여기서는 언제 확인하고 언제 바꿀지만 정한다 */
(function () {
'use strict';
const app = window.KongiUp, U = window.Up = {has: !!app}, K = () => window.Kongi;
const TXT = {check: '새 버전을 찾고 있어요', down: '새 버전을 받고 있어요', ready: '새 버전을 받아 두었어요', apk: '새 앱을 설치해야 해요', latest: '가장 새로운 버전이에요', fail: '인터넷에 연결하지 못했어요', sign: '확인되지 않은 파일이라 받지 않았어요', bad: '문제가 있던 버전이라 건너뛰었어요'};
const st = () => { try { return JSON.parse(app.state()); } catch (e) { return {}; } };
let t0 = 0, hand = 0, told = 0;
U.text = () => { const q = app ? st() : {}; return `지금 버전 ${VER.n}` + (TXT[q.s] ? ` · ${TXT[q.s]}${q.s === 'down' ? ` ${q.p}%` : ''}` : ''); };
U.check = h => { if (!app) return; hand = h ? 1 : 0; t0 = Date.now(); if (told < 2) told = 0; app.check(VER.u); };
U.auto = () => { if (app) app.auto(!!K().D.up); };
/* 게임이 제대로 떴다고 알린다. 알리지 못하는 버전은 앱이 스스로 되돌린다 */
U.ok = () => { if (!app) return; try { app.ok(); } catch (e) {} const D = K().D; if (D.ver && D.ver !== VER.n) K().toast(`${VER.n} 버전으로 새로워졌어요!`); if (D.ver !== VER.n) { D.ver = VER.n; K().save(); } };
U.tick = () => {
  const D = K().D, q = st(), e = document.getElementById('upst'); if (e) e.textContent = U.text();
  if (D.up && (!t0 || Date.now() - t0 > 6 * 3600e3)) return U.check(0);
  if (hand && /latest|fail|sign|bad|apk/.test(q.s) && Date.now() - t0 > 700) { hand = 0; K().toast(TXT[q.s]); }
  if (q.s === 'ready' && (D.up || hand || told)) {
    /* 처음 화면이면 바로 바꾸고, 놀고 있으면 방해하지 않는다 */
    if (K().idle()) { if (told !== 2) { told = 2; K().toast(`새 버전(${q.n})으로 바꿀게요`); setTimeout(() => { if (K().idle()) { K().save(); app.apply(); } else told = 0; }, 1600); } }
    else if (!told) { told = 1; K().toast(`새 버전(${q.n})을 받았어요. 처음 화면으로 나가면 바뀌어요`); }
  }
};
U.start = () => { if (!app) return; U.auto(); setInterval(U.tick, 1000); };
})();
