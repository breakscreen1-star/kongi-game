/* 웹앱: 설치 기능과 자동 업데이트. 처음 화면일 때만 새 버전으로 바꾼다 */
if ('serviceWorker' in navigator && location.protocol === 'https:' || location.hostname === '127.0.0.1') {
  const had = !!navigator.serviceWorker.controller; let turn = 0;
  navigator.serviceWorker.register('sw.js', {updateViaCache: 'none'}).then(r => { setInterval(() => r.update().catch(() => {}), 6 * 3600e3); document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => {}); }); }).catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) turn = 1; });
  setInterval(() => { if (turn && window.Kongi && Kongi.idle()) { turn = 0; Kongi.save(); Kongi.toast('새 버전으로 바꿀게요'); setTimeout(() => location.reload(), 1200); } }, 1000);
}
