/* 화면 보호: 자동 전투로 두고 한동안 손대지 않으면 그림을 멈추고 어두운 요약 화면만 띄운다. 싸움은 그대로 이어진다 */
(function () {
'use strict';
const G = Game, E = Eng, D = Data, It = Items, N = NET, $ = i => document.getElementById(i), kr = n => D.num(Math.floor(n));
let t0 = Date.now(), on = 0, el = null, s0 = null, mv = 0, best = [];
const dim = v => { try { window.KongiApp && KongiApp.dim && KongiApp.dim(!!v); } catch (e) {} };
const esc = s => String(s).replace(/[<>&"]/g, c => ({'<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;'}[c]));
const can = () => { const o = It.db.opt, m = o.sv === undefined ? 3 : o.sv; return m > 0 && G.auto && G.ch && G.mode === 'dun' && $('title').hidden && !(G.trial && G.trial.train) && !UI.cur() ? m * 60e3 : 0; };
const place = () => { const e = $('mapn') || {}; return G.rift ? `균열 ${G.rift.n}단계` : G.rush ? `보스전 ${G.rush.n}단계` : G.trial ? '전직 시험' : G.pv ? '콜로세움' : `${D.ACT[G.act].n} ${G.fl === 3 ? '보스' : G.fl + 1 + '층'}`; };
const show = () => { if (on) return; on = 1; UI.saver = 1; const c = G.ch; s0 = {t: Date.now(), k: c.kills, g: c.gold, lv: c.lv, sh: c.shard, bag: new Set(c.bag.concat(Object.values(c.eq)).filter(Boolean).map(i => i.id)), d: 0}; best = []; if (!el) { el = document.createElement('div'); el.id = 'svr'; document.body.append(el); el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); hide(); }); } el.innerHTML = '<div class="bx"><b class="ck"></b><p class="st"></p><div class="lv"><span></span><i><u></u></i></div><div class="hp"><i><u></u></i></div><div class="gr"></div><div class="lg"></div><small>화면을 누르면 돌아간다</small></div>'; el.hidden = false; E.skip = 1; $('gl').style.visibility = 'hidden'; /* 가려진 그림판을 겹쳐 그리지 않게 한다 */ dim(1); mv = 0; draw(); };
const hide = () => { if (!on) return; on = 0; UI.saver = 0; el.hidden = true; E.skip = 0; $('gl').style.visibility = ''; dim(0); t0 = Date.now(); };
dim(0); UI.saverOn = show; UI.saverOff = hide;
const draw = () => { const c = G.ch, h = G.H; if (!c || !h) return hide(); const d = new Date(), q = s => el.querySelector(s), m = Math.floor((Date.now() - s0.t) / 60e3); q('.ck').textContent = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  const bad = h.dead ? N.on ? '쓰러졌다. 곧 친구 곁에서 일어난다' : '콩이가 쓰러졌다! 눌러서 확인하자' : !G.auto ? '자동 전투가 멈췄다. 눌러서 확인하자' : G.mode === 'town' ? '야영지에서 쉬는 중' : ''; const st = q('.st'); st.className = 'st' + (h.dead || !G.auto ? ' bad' : ''); st.textContent = bad || `${place()} · 자동 전투 ${m < 1 ? '중' : m < 60 ? m + '분째' : Math.floor(m / 60) + '시간 ' + m % 60 + '분째'}`;
  q('.lv span').textContent = `${c.n} · 레벨 ${c.lv}${c.lv > s0.lv ? ` (+${c.lv - s0.lv})` : ''}`; q('.lv u').style.width = Math.min(100, c.xp / D.need(c.lv) * 100) + '%'; q('.hp u').style.width = Math.max(0, Math.min(100, h.hp / G.S.hp * 100)) + '%';
  for (const i of c.bag.concat(Object.values(c.eq))) if (i && !s0.bag.has(i.id)) { s0.bag.add(i.id); s0.d++; if (i.r > 2) best.unshift(i); }
  q('.gr').innerHTML = [['처치', kr(c.kills - s0.k)], ['금화', (c.gold >= s0.g ? '+' : '-') + kr(Math.abs(c.gold - s0.g))], ['장비', kr(s0.d)], ['전투력', kr(G.S.pow)]].map(v => `<div><b>${v[1]}</b>${v[0]}</div>`).join(''); q('.lg').innerHTML = best.slice(0, 3).map(i => `<span style="color:${D.RAR[i.r].c}">${esc(i.n)}</span>`).join('');
  /* 번인을 막으려고 자리를 조금씩 옮긴다 */
  if (mv++ % 12 === 0) { const b = q('.bx'); b.style.transform = `translate(${Math.round((Math.random() - .5) * Math.max(0, innerWidth - 380) * .8)}px,${Math.round((Math.random() - .5) * Math.max(0, innerHeight - 270) * .8)}px)`; } };
for (const e of ['pointerdown', 'touchstart', 'keydown', 'wheel']) addEventListener(e, () => { t0 = Date.now(); if (on && e === 'keydown') hide(); }, {capture: true, passive: true});
setInterval(() => { if (document.hidden) return; if (on) return draw(); const m = can(); if (!m) { if (!G.auto || G.mode !== 'dun') t0 = Math.max(t0, Date.now() - 20e3); return; } if (Date.now() - t0 > m) show(); }, 1000);
const back = window.onAppBack; window.onAppBack = () => { if (on) { hide(); return true; } return back(); };
})();
