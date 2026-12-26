/* 웹 앱: 홈 화면에 설치해 쓰는 판. 파일은 sw.js가 담아 두고 새 판도 거기서 받는다. 안드로이드 앱이나 다른 곳에서는 아무 일도 하지 않는다 */
(function () {
'use strict';
if (window.KongiApp || window.KongiUp || !/\.github\.io$/.test(location.hostname) || !navigator.serviceWorker) return;
const s = {s: 'idle', n: '', p: 0}; let reg = null, hot = 0; const sw = navigator.serviceWorker;
const seen = w => { if (!w) return; const f = () => { if (w.state === 'installed' && sw.controller) { s.s = 'ready'; } else if (w.state === 'redundant' && s.s === 'down') s.s = 'fail'; }; if (w.state === 'installing') s.s = 'down'; w.addEventListener('statechange', f); f(); };
const go = sw.register('sw.js', {updateViaCache: 'none'}).then(r => { reg = r; r.addEventListener('updatefound', () => { if (sw.controller) seen(r.installing); }); if (r.waiting) seen(r.waiting); }).catch(() => { s.s = 'fail'; });
sw.addEventListener('controllerchange', () => { if (hot) location.reload(); });
window.KongiWeb = 1; window.KongiUp = {state: () => JSON.stringify(s), ok() {}, install() {}, apply() { if (!reg || !reg.waiting) return location.reload(); hot = 1; reg.waiting.postMessage('go'); },
  check() { const b = () => s.s === 'ready' || s.s === 'down'; if (!b()) s.s = 'check'; go.then(() => fetch('ver.json?t=' + Date.now(), {cache: 'no-store'})).then(r => r.json()).then(v => { s.n = v.n; if (b()) return; if (v.c <= VER.c) { s.s = 'latest'; return; } return reg.update().then(() => { if (s.s === 'check') { if (reg.waiting) s.s = 'ready'; else if (reg.installing) seen(reg.installing); else s.s = 'fail'; } }); }).catch(() => { if (!b()) s.s = 'fail'; }); }};
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
/* 자동 전투 중에는 휴대폰이 화면을 끄지 않게 한다 */
let lock = null, busy = 0; setInterval(() => { const on = navigator.wakeLock && window.Game && Game.ch && !document.hidden && document.getElementById('title').hidden; if (on && !lock && !busy) { busy = 1; navigator.wakeLock.request('screen').then(l => { lock = l; l.addEventListener('release', () => { lock = null; }); }).catch(() => {}).then(() => { busy = 0; }); } else if (!on && lock) { lock.release().catch(() => {}); lock = null; } }, 3000);
})();
