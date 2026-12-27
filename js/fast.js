/* 배속: 화면 한 장을 그리는 사이에 게임 시간을 여러 번 진행한다. 이동·적·기술·용병·재등장이 모두 같은 비율로 빨라진다 */
(function () {
'use strict';
const G = Game, E = Eng, N = NET, o = Items.db.opt, H = .05; let ex = 0, act = 1, w = 0, wr = 0, ws = 0, sh = '';
const F = UI.fast = {L: [1, 2, 3, 5, 10, 20, 30, 50], /* 함께할 때는 방장이 고른 배속을 모두가 쓴다. 3배까지 */ on: () => N.cli ? (N.spd || 1) > 1 && !G.pv : (o.spd || 1) > 1 && !o.spdOff && !(N.on && G.pv),
  /* 지금 쓰는 배수. 마을에서는 다니기 쉽게 3배까지만 */
  n: () => !F.on() ? 1 : N.on ? Math.min(3, N.cli ? N.spd : o.spd) : G.mode === 'town' && !G.nav ? Math.min(3, o.spd) : o.spd, real: () => act};
const el = document.createElement('button'); el.id = 'spd'; el.setAttribute('aria-label', '배속 켜고 끄기'); el.hidden = true; document.getElementById('acts').append(el);
el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (N.cli) return UI.toast('함께할 때 빠르기는 방장이 정한다'); o.spdOff = o.spdOff ? 0 : 1; Snd.play('ui'); Items.save(); show(); });
const show = () => { const v = (N.cli ? N.spd > 1 : (o.spd || 1) > 1) && G.mode !== 'title', n = F.n(), t = n > 1 ? `×${n}` : '×1', s = v ? t + (n > 1 && act < n * .85 ? `<i>실제 ×${act < 10 ? act.toFixed(1) : Math.round(act)}</i>` : '') : ''; if (s === sh) return; sh = s; el.hidden = !v; el.innerHTML = `<span>${s}</span>`; el.classList.toggle('on', n > 1); };
F.show = show;
const s0 = UI.step; UI.step = (raw, real) => {
  const n = F.n(), dt = Math.min(.05, raw / 1000); let done = 0;
  if (n > 1 && !G.pause && G.ch && G.H && !G.H.dead && !E.lost && G.mode !== 'title') {
    ex = Math.min(ex + dt * (n - 1), .05 * n); const t0 = performance.now(), lim = UI.eco() || UI.hot() > 1 ? n >= 30 ? 16 : 12 : UI.hot() ? 20 : n >= 30 ? 45 : n >= 10 ? 30 : 20, /* 손을 떼고 있거나 뜨거우면 쉬는 틈을 둔다 */ m = G.mode, ch = G.ch, sk = E.skip, q = G.inp && G.inp.atk; E.skip = 1; E.mute = 1; /* 그리기는 건너뛰고 계산만 한다 */
    try { while (ex > .004) { const h = Math.min(H, ex); G.update(h); if (G.pause || G.mode !== m || G.ch !== ch) { ex = 0; break; } G.draw(h); E.render(h, G.H.x, G.H.z); ex -= h; done += h; if (G.H.dead) { ex = 0; break; } if (performance.now() - t0 > lim) { ex = 0; break; } } } finally { E.skip = sk; E.mute = 0; }
    ws += done + dt; wr += (real || raw) / 1000; w += raw; if (w > 700) { act = Math.max(1, ws / Math.max(.01, wr)); w = wr = ws = 0; }
  } else { ex = 0; act = 1; w = wr = ws = 0; }
  s0(raw, real); show(); };
})();
