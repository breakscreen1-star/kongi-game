/* 효과음과 배경음악 — 파일 없이 합성 */
(function () {
'use strict';
let ac, sfx, mus, timer, song = null, step = 0, next = 0, last = {};
const S = {sfx: true, mus: true};
function init() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  const cp = ac.createDynamicsCompressor(); cp.connect(ac.destination);
  sfx = ac.createGain(); sfx.gain.value = .5; sfx.connect(cp); mus = ac.createGain(); mus.gain.value = .16; mus.connect(cp);
}
function tone(f, d, o) {
  o = o || {}; const t = o.t || ac.currentTime, a = ac.createOscillator(), g = ac.createGain(); a.type = o.w || 'square'; a.frequency.setValueAtTime(f, t); if (o.to) a.frequency.exponentialRampToValueAtTime(o.to, t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.v || .3, t + .008); g.gain.exponentialRampToValueAtTime(.001, t + d); a.connect(g); g.connect(o.out || sfx); a.start(t); a.stop(t + d + .02);
}
let nb; function noise(d, o) {
  o = o || {}; const t = o.t || ac.currentTime; if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const q = nb.getChannelData(0); for (let i = 0; i < q.length; i++) q[i] = Math.random() * 2 - 1; }
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nb; f.type = o.k || 'lowpass'; f.frequency.setValueAtTime(o.f || 1200, t); if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + d);
  g.gain.setValueAtTime(o.v || .4, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f); f.connect(g); g.connect(o.out || sfx); s.start(t); s.stop(t + d);
}
const FX = {
  tap() { tone(520, .06, {v: .16, w: 'triangle'}); }, no() { tone(170, .12, {v: .2}); },
  meow() { const b = 520 + Math.random() * 220; tone(b, .1, {w: 'sawtooth', to: b * 1.5, v: .1}); tone(b * 1.5, .2, {w: 'sawtooth', to: b * .8, v: .1, t: ac.currentTime + .09}); },
  hit() { noise(.06, {f: 2400, v: .16}); tone(190 + Math.random() * 60, .06, {to: 90, v: .14}); },
  shot() { noise(.12, {f: 3000, to: 400, v: .26}); tone(300, .12, {to: 80, v: .16}); }, boom() { noise(.45, {f: 1100, to: 80, v: .55}); tone(110, .4, {to: 34, v: .4, w: 'sine'}); },
  laser() { tone(1500, .2, {to: 420, v: .12, w: 'sawtooth'}); }, heal() { [660, 880, 1100].forEach((f, i) => tone(f, .14, {t: ac.currentTime + i * .06, v: .1, w: 'sine'})); },
  coin() { tone(988, .06, {v: .09}); tone(1319, .16, {t: ac.currentTime + .06, v: .09}); }, up() { [523, 659, 784, 1047].forEach((f, i) => tone(f, .13, {t: ac.currentTime + i * .06, v: .16})); },
  paw() { noise(.7, {f: 900, to: 50, v: .8}); tone(90, .6, {to: 28, v: .6, w: 'sine'}); }, boss() { [0, .22, .44].forEach(q => tone(196, .2, {t: ac.currentTime + q, to: 180, v: .22, w: 'sawtooth'})); noise(1, {f: 300, to: 60, v: .5}); },
  base() { noise(.14, {f: 700, v: .4}); tone(130, .12, {to: 60, v: .24}); }, win() { [523, 523, 523, 698, 880, 784, 880, 1047].forEach((f, i) => tone(f, i === 7 ? .7 : .16, {t: ac.currentTime + [0, .12, .24, .36, .6, .78, .9, 1.02][i], v: .2})); },
  lose() { [440, 392, 349, 262].forEach((f, i) => tone(f, .34, {t: ac.currentTime + i * .24, v: .18, w: 'triangle'})); }
};
const GAP = {hit: .05, coin: .07, meow: .08, shot: .06, base: .12, heal: .2};
function play(k) { if (!S.sfx || !ac || ac.state !== 'running') return; const t = ac.currentTime; if (last[k] && t - last[k] < (GAP[k] || .03)) return; last[k] = t; FX[k](); }
const N = n => 440 * Math.pow(2, (n - 69) / 12);
const SONG = {
  menu: {b: .21, m: [72,0,76,79,0,76,72,0,74,0,77,81,0,77,74,0,71,0,74,79,0,74,71,0,72,76,79,84,0,79,0,0], l: [48,55,52,55,50,57,53,57,43,50,47,50,48,55,52,55]},
  battle: {b: .15, m: [69,0,72,69,76,0,74,72,74,0,71,74,67,0,0,0,69,0,72,69,79,0,76,74,76,74,72,71,69,0,0,0,77,0,76,74,72,0,74,76,74,0,72,71,67,0,71,0,69,72,76,72,81,0,79,76,74,71,68,71,69,0,0,0], l: [45,57,45,57,43,55,43,55,45,57,45,57,40,52,44,56,41,53,41,53,43,55,43,55,45,57,45,57,40,52,45,45]},
  boss: {b: .13, m: [64,0,65,64,0,71,0,70,64,0,65,64,0,72,71,68,64,0,65,64,0,71,0,74,76,0,74,71,68,0,65,0], l: [40,40,52,40,41,41,53,41,40,40,52,40,44,44,56,47]}
};
function sched() {
  if (!song || !S.mus || !ac || ac.state !== 'running') return; const s = SONG[song];
  if (next < ac.currentTime - .5) next = ac.currentTime + .05;
  while (next < ac.currentTime + .25) {
    const m = s.m[step % s.m.length]; if (m) tone(N(m), s.b * 1.6, {t: next, v: .5, out: mus, w: 'square'});
    if (step % 2 === 0) tone(N(s.l[(step >> 1) % s.l.length]), s.b * 1.8, {t: next, v: .9, out: mus, w: 'triangle'});
    if (song !== 'menu') { if (step % 4 === 0) tone(120, .1, {t: next, to: 40, v: 1, out: mus, w: 'sine'}); if (step % 4 === 2) noise(.07, {t: next, k: 'highpass', f: 4000, v: .5, out: mus}); }
    step++; next += s.b;
  }
}
window.Snd = {S, init, play, music(k) { if (song !== k) { song = k; step = 0; next = 0; } if (!timer) timer = setInterval(sched, 80); }, pause(p) { if (ac) p ? ac.suspend() : ac.resume(); }};
})();
