/* 앱을 지워도 남는 저장. 휴대폰의 다운로드 > 콩이마왕토벌 폴더에 한 벌을 더 두고, 다시 깔면 그 파일로 잇는다 */
(function () {
'use strict';
const G = Game, It = Items, app = window.KongiApp, S = k => Snd.play(k), has = () => { try { return !!(app && app.canKeep && app.canKeep()); } catch (e) { return false; } }, esc = UI.kit.esc, any = d => !!(d && Array.isArray(d.ch) && d.ch.some(Boolean));
let last = '', off = 0, asked = 0, t0 = 0;
/* 모험가가 하나도 없는 저장으로 덮어쓰지 않는다 */
const put = UI.keep = force => { if (off || !has() || !any(It.db)) return false; const s = JSON.stringify(It.db); if (s === last && !force) return true; last = s; t0 = Date.now(); try { app.keep(s); return true; } catch (e) { return false; } };
const s0 = It.save; It.save = () => { if (off) return; s0(); if (Date.now() - t0 > 60e3) put(); };
const p0 = window.onAppPause; window.onAppPause = p => { p0(p); if (p) put(); };
const d0 = UI.begin; UI.begin = (i, go) => { d0(i, go); setTimeout(put, 3000); };
UI.keepRow = () => has() ? '<button class="btn sm g" data-a="kput">파일로 저장</button><button class="btn sm g" data-a="kget">파일에서 불러오기</button>' : '';
UI.act.kput = () => { if (put(1)) { S('up'); UI.toast('내 파일 > 다운로드 > 콩이마왕토벌 폴더에 저장했다. 앱을 지워도 남는다'); } return 1; };
UI.act.kget = () => { put(1); app.pick(); return 1; };
/* 다시 깐 뒤 처음 켰을 때: 모험가가 없으면 물어본다 */
UI.keepAsk = () => { if (asked || !has() || any(It.db)) return; asked = 1; setTimeout(() => { if (document.querySelector('.dlg')) return; UI.kit.dlg(`<h2>하던 모험이 있나요?</h2><p>앱을 지웠다가 다시 깔았다면 휴대폰에 남겨 둔 저장 파일로 이어서 할 수 있다.</p><p class="hint">단추를 누르고 <b>다운로드 > 콩이마왕토벌</b> 폴더에서 <b>콩이마왕토벌_저장</b>을 고르면 된다. 여러 개면 날짜가 가장 새로운 것을 고르자.</p><div class="row"><button class="btn" data-k="x">처음부터 하기</button><button class="btn g" data-k="y">저장 파일 고르기</button></div>`).on = k => { if (k === 'y') app.pick(); }; }, 700); };
const names = d => d.ch.filter(Boolean).map(c => `${esc(String(c.n).slice(0, 8))} <small>레벨 ${+c.lv || 1}</small>`).join(' · ');
window.onSaveFile = () => { let d = null; try { d = JSON.parse(app.picked().replace(/^\uFEFF/, '')); } catch (e) {} if (!any(d) || !d.ch.every(c => c === null || c && typeof c === 'object' && Data.CLS[c.c] && c.lv > 0 && Array.isArray(c.bag) && c.eq)) { S('no'); return UI.toast('콩이 마왕토벌 저장 파일이 아니다. 다른 파일을 골라 보자'); }
  const go = () => { off = 1; const s = JSON.stringify(d); try { app.save(s); } catch (e) {} setTimeout(() => location.reload(), 300); };
  UI.kit.dlg(`<h2>이 모험을 이어서 할까?</h2><p>${names(d)}</p>${any(It.db) ? `<p class="hint">지금 있는 모험가(${names(It.db)})는 사라지고 이 저장으로 바뀐다.</p>` : ''}<div class="row"><button class="btn" data-k="x">취소</button><button class="btn g" data-k="y">이어서 하기</button></div>`, any(It.db) ? 'bad' : '').on = k => { if (k === 'y') go(); }; };
setInterval(() => { if (UI.ready && Date.now() - t0 > 180e3) put(); }, 30e3); setTimeout(put, 8000);
})();
