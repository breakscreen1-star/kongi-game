/* 자동 업데이트 화면. 받기와 검사는 앱(Updater.java)이 하고 여기서는 언제 확인하고 언제 바꿀지만 정한다 */
(function () {
'use strict';
const G = Game, It = Items, o = () => It.db.opt, app = window.KongiUp, U = UI.up = {has: !!app, web: !!window.KongiWeb}, $ = i => document.getElementById(i), esc = s => String(s).replace(/[<&]/g, '');
const base = () => { if (window.KongiWeb) return 'web'; const a = (o().upa || VER.u || '').trim(); return !a ? '' : /^https:\/\//.test(a) ? a : /^[\w.-]+\/[\w.-]+$/.test(a) ? `https://raw.githubusercontent.com/${a}/main/` : ''; };
const st = () => { try { return JSON.parse(app.state()); } catch (e) { return {s: 'idle'}; } };
const TXT = {idle: '', check: '새 판을 찾는 중', down: '새 판을 받는 중', ready: '새 판을 받아 두었다', apk: '새 앱을 받아 두었다', latest: '가장 새로운 판이다', fail: '연결하지 못했다', sign: '서명이 맞지 않아 받지 않았다', bad: '문제가 있던 판이라 건너뛰었다'};
let told = 0, hand = 0, t0 = 0;
/* 앱 본체(APK)가 옛것이면 내용 업데이트와 따로 저장소의 apk/ 목록을 받아 설치 창을 띄운다. 미뤄도 게임 내용은 계속 새로워진다. sh: 0 아직, 1 받는 중, 2 물어봤다 */
let sh = 0, sT = 0; const A = window.KongiApp, shell = () => !A ? 0 : A.shell ? A.shell() : A.rate ? 53 : 28; U.old = () => !!app && !U.web && !!A && shell() < (VER.ap || 0); U.back = () => { if (sh === 3) { sh = 2; sT = Date.now(); told = 0; } };
U.on = () => o().up !== 0;
U.row = () => { const q = app ? st() : {}; return !app ? '' : `<b id="upst">${VER.n}${TXT[q.s] ? ' · ' + TXT[q.s] + (q.s === 'down' ? ` ${q.p}%` : '') : ''}</b>`; };
U.addr = () => base() ? (o().upa || VER.u) : '정하지 않음';
U.check = h => { if (!app) return; if (!base()) { if (h) UI.toast('업데이트 주소를 먼저 정하자'); return; } hand = h ? 1 : 0; t0 = Date.now(); told = 0; app.check(base()); };
U.ask = () => { const d = UI.kit.dlg(`<h2>업데이트 주소</h2><p>새 판을 올려 두는 깃허브 저장소를 <b>아이디/저장소</b>로 적는다. 이 앱과 같은 열쇠로 서명한 판만 받는다.</p><input id="upin" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="아이디/저장소" value="${String(o().upa || VER.u || '').replace(/["<&]/g, '')}"><div class="row"><button class="btn" data-k="x">취소</button><button class="btn g" data-k="y">저장하고 확인</button></div>`); d.on = k => { if (k !== 'y') return; const v = $('upin').value.trim(), l = o().upa; o().upa = v; if (v && !base()) { o().upa = l; UI.toast('아이디/저장소 모양으로 적자'); return 1; } It.save(); UI.redraw(); if (v) U.check(1); }; };
const apply = () => { try { localStorage.setItem('kongi.up', VER.n); It.save(); } catch (e) {} app.apply(); };
setInterval(() => { if (!app || !UI.ready) return; const q = st(), e = $('upst'); if (e) e.outerHTML = U.row();
  if (!t0 && U.on()) U.check(0); if (t0 && U.on() && Date.now() - t0 > (UI.titleNow() ? 5 * 60e3 : 3600e3) && (!/check|down|ready|apk/.test(q.s) || q.s === 'apk' && sh === 2 && Date.now() - t0 > 3600e3)) U.check(0);
  if (hand && /latest|fail|sign|bad/.test(q.s) && Date.now() - t0 > 700) { hand = 0; UI.toast(TXT[q.s]); }
  if (U.on() && U.old() && base()) { if (q.s === 'latest' && !hand && (!sh || sh === 1 && Date.now() - sT > 6000)) { sh = 1; sT = Date.now(); app.check(base() + 'apk/'); return; } if (sh === 1 && q.s === 'fail') sh = 2; }
  if (q.s === 'ready') { const T = UI.titleNow(); /* 처음 화면이면 바로 바꾸고, 놀고 있으면 방해하지 않는다 */ if (T && T < 2 && Beach.sel < 0 && !document.querySelector('.dlg')) { if (told !== 2) { told = 2; UI.toast(`새 판 ${q.n}(으)로 바꾼다`); setTimeout(() => { const t = UI.titleNow(); if (t && t < 2 && Beach.sel < 0) apply(); else told = 0; }, 1600); } } else if (!told && !UI.saver) { told = 1; UI.toast(`새 판 ${q.n}을 받아 두었다. 처음 화면으로 나가면 바뀐다`); } }
  if (q.s === 'apk' && UI.titleNow() && told !== 3 && Date.now() - sT > 2500 && !document.querySelector('.dlg')) { told = 3; if (sh) sh = 2; UI.kit.dlg(`<h2>새 앱이 나왔다</h2><p>${esc(q.t || '앱 자체를 바꾸는 판이다.')}</p><p class="hint">저장 기록은 그대로 남는다. 처음에는 휴대폰이 이 앱의 설치를 허용할지 묻는다. 허용한 뒤 돌아오면 이 창이 다시 뜬다.</p><div class="row"><button class="btn" data-k="x">나중에</button><button class="btn g" data-k="y">설치</button></div>`).on = k => { if (k === 'y') { sh = 3; app.install(); } }; } }, 1000);
/* 게임이 제대로 떴다고 알린다. 알리지 못하는 판은 앱이 스스로 되돌린다 */
const w = setInterval(() => { if (!UI.ready) return; clearInterval(w); setTimeout(() => { try { app && app.ok(); } catch (e) {} let p = null; try { p = localStorage.getItem('kongi.up'); localStorage.removeItem('kongi.up'); } catch (e) {} if (p && p !== VER.n) UI.toast(`${VER.n} 판으로 새로워졌다!`); }, 1500); }, 200);
})();
