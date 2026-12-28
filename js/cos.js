/* 코스튬: 명절과 기념일마다 어울리는 옷. 겉모습만 바뀌고 장비 능력치는 그대로다. 한 번 사면 모든 모험가가 나눠 입는다.
   제철이면 반값, 제철 옷을 제철에 입으면 경험치와 금화 +10%. 첫 벌은 선물이다. 모양은 src/cos.js */
(function () {
'use strict';
const G = Game, E = Eng, D = Data, It = Items, N = NET, S = k => Snd.play(k), r = Math.random, DAY = 864e5, $ = i => document.getElementById(i);
/* 음력 명절은 해마다 날짜가 달라 표로 둔다: [설날, 추석] */
const LU = {2026: ['02-17', '09-25'], 2027: ['02-07', '09-15'], 2028: ['01-27', '10-03'], 2029: ['02-13', '09-22'], 2030: ['02-03', '09-12'], 2031: ['01-23', '10-01'], 2032: ['02-11', '09-19'], 2033: ['01-31', '09-08'], 2034: ['02-19', '09-27'], 2035: ['02-08', '09-16'], 2036: ['01-28', '10-04']};
const at = (y, md) => new Date(y, +md.slice(0, 2) - 1, +md.slice(3)).getTime(), lun = (y, i) => at(y, (LU[y] || ['02-05', '09-20'])[i]);
const east = y => { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114; return new Date(y, Math.floor(n / 31) - 1, n % 31 + 1).getTime(); };
const fix = (a, b) => y => [at(y, a), at(y + (b < a ? 1 : 0), b)], mov = (f, a, b) => y => [f(y) - a * DAY, f(y) + b * DAY];
/* k 모양, n 이름, h 언제 옷인가, d 설명, w 제철(그해의 [첫날, 마지막 날]), fx 걸을 때 흩날리는 것 */
const L = D.COS = [
  {k: 'sheep', n: '복 받을 양', h: '새해', d: '붉은 양의 해, 2027년을 여는 몽실몽실한 양털 옷. 목도리의 방울이 새해 복을 부른다.', w: fix('12-26', '01-20'), c: '#ff8a7a', fx: ['star', '#ffd86a']},
  {k: 'hanbok', n: '색동 설빔', h: '설날', d: '색동 소매에 복주머니를 찬 설빔. 직업에 따라 치마와 족두리, 바지와 복건으로 다르게 입는다.', w: mov(y => lun(y, 0), 14, 10), c: '#ff6a8a', fx: ['star', '#ff9ac0']},
  {k: 'choco', n: '딸기 초코 케이크', h: '밸런타인데이', d: '딸기 시럽이 흘러내리는 초콜릿 옷과 등 뒤의 하트 날개.', w: fix('02-01', '03-16'), c: '#ff9ac0', fx: ['heart', '#ff8ab0']},
  {k: 'chick', n: '갓 깬 병아리', h: '부활절', d: '알에서 막 나온 노란 병아리. 껍데기를 모자처럼 쓰고 다닌다.', w: mov(east, 21, 10), c: '#ffe066', fx: ['leaf', '#fff0a0']},
  {k: 'dino', n: '아기 공룡 잠옷', h: '어린이날', d: '이빨이 삐죽 나온 두건과 통통한 꼬리. 밤에도 벗기 싫은 잠옷이다.', w: fix('04-24', '05-24'), c: '#8ae07a', fx: ['leaf', '#a8f08a']},
  {k: 'melon', n: '수박 물놀이', h: '여름 방학', d: '수박 껍질 모자에 오리 튜브. 물가에 가지 않아도 시원하다.', w: fix('07-01', '08-31'), c: '#6ad8f0', fx: ['glow', '#8ae8ff']},
  {k: 'rabbit', n: '보름달 토끼', h: '추석', d: '등에 보름달을 지고 허리에 송편을 매단 달토끼.', w: mov(y => lun(y, 1), 16, 10), c: '#ffe9a0', fx: ['star', '#fff0b0']},
  {k: 'pumpkin', n: '꼬마 호박 마녀', h: '핼러윈', d: '불 켜진 호박 배와 별이 달린 마녀 모자. 사탕을 안 주면 야옹.', w: fix('10-10', '11-03'), c: '#ff9a3c', fx: ['glow', '#ff9a3c']},
  {k: 'santa', n: '꼬마 산타', h: '성탄절', d: '선물 자루를 멘 산타. 굴뚝은 좁아서 문으로 다닌다.', w: fix('12-01', '12-31'), c: '#ff6a5a', fx: ['snow', '#ffffff']},
  {k: 'deer', n: '빨간 코 루돌프', h: '성탄절', d: '반짝이는 빨간 코로 밤길을 밝힌다. 목의 방울은 진짜 소리가 난다고 우긴다.', w: fix('12-01', '12-31'), c: '#d8a060', fx: ['snow', '#ffffff']},
  {k: 'cake', n: '생일 케이크', h: '생일', d: '이단 케이크에 풍선 셋. 생일이 아니어도 매일이 생일인 것처럼.', w: null, c: '#ffb0d0', fx: ['rect', '#ff9ac0']}];
const by = k => L.find(q => q.k === k), db = It.db; if (!db.cos) db.cos = {};
/* 지금이 제철인가. 하루에 몇 번이면 충분해 1분마다만 다시 본다 */
let sT = 0, sM = {}; const now = () => window.COSNOW || Date.now(), span = q => { if (!q.w) return null; const t = now(), y = new Date(t).getFullYear(); for (const Y of [y - 1, y, y + 1]) { const [a, b] = q.w(Y); if (t < b + DAY) return [a, b, t >= a]; } return null; };
const inS = G.cosIn = k => { if (Math.abs(now() - sT) > 6e4) { sT = now(); sM = {}; for (const q of L) { const p = span(q); sM[q.k] = !!(p && p[2]); } } return !!sM[k]; };
G.cosOn = () => { const k = G.ch && G.ch.cs; return !!k && inS(k); };
const md = t => { const d = new Date(t); return `${d.getMonth() + 1}월 ${d.getDate()}일`; }, price = q => { const p = 4000 + G.ch.lv * 900; return Math.round((inS(q.k) ? p / 2 : p) / 100) * 100; };
/* 제철 옷을 앞에 */
const list = () => L.slice().sort((a, b) => inS(b.k) - inS(a.k) || ((span(a) || [9e15])[0] - (span(b) || [9e15])[0]) * (inS(a.k) ? -1 : 1));
/* ── 상인: 제철 옷을 직접 입고 나온다 ── */
const seat = () => { const q = list()[0], P = Look.PRE.find(p => p.n === '랙돌'); return `mann:kn:n0n0n0n0n0::${P ? P.c : ''}:${q.k}`; }; D.NPC.cos.id = seat();
/* ── 창 ── */
let sel = null; const TH = {}; let tq = [], tm = 0;
const mid = (c, k) => `mann:${c.c}:n0n0n0n0n0::${c.lk || ''}:${k}`;
const thumb = () => { tm = 0; const id = tq.shift(); if (!id) return; const cv = document.querySelector(`#pan canvas[data-cs="${id}"]`); if (cv) { if (!TH[id]) { const o = document.createElement('canvas'); try { o.width = 150; o.height = 176; o.getContext('2d').drawImage(E.photo(id, 150, 176), 0, 0); } catch (e) {} TH[id] = o; if (!Object.values((window.World || {}).npc || {}).some(n => n.id === id)) E.forget(id); } cv.getContext('2d').drawImage(TH[id], 0, 0, cv.width, cv.height); } if (tq.length) tm = setTimeout(thumb, cv ? 40 : 0); };
UI.V.cos = () => { const c = G.ch, A = list(); if (!sel || !by(sel)) sel = c.cs || A[0].k; const q = by(sel), own = db.cos[q.k], on = c.cs === q.k, p = span(q), free = !db.cosf, cost = price(q), v = Object.assign({}, c, {cs: q.k});
  tq = A.map(x => mid(c, x.k)); clearTimeout(tm); tm = setTimeout(thumb, 60); const num = UI.kit.num;
  return `<div class="col card csv"><canvas id="dollc" data-m="${It.heroLook(v).replace(/^/, `view:${c.c}:`)}" width="300" height="360"></canvas><h3 style="color:${Ink(q.c)}">${q.n}</h3><small>${q.h}${p ? p[2] ? ` · <b class="up">제철 (${md(p[1])}까지)</b>` : ` · ${md(p[0])}부터 제철` : ' · 언제나'}</small><p>${q.d}</p>${own ? `<button class="btn ${on ? '' : 'g'}" data-a="cosw" data-v="${on ? '' : q.k}">${on ? '벗기' : '입기'}</button>` : `<button class="btn g" data-a="cosb" data-v="${q.k}" ${free || c.gold >= cost ? '' : 'disabled'}>${free ? '첫 벌은 선물! 받기' : `사기 금화 ${num(cost)}${inS(q.k) ? ' <small>제철 반값</small>' : ''}`}</button>`}${own && It.db.ch.filter(Boolean).length > 1 ? `<button class="btn sm" data-a="cosall" data-v="${q.k}">내 모험가 모두 맞춰 입기</button>` : ''}</div><div class="col" style="flex:1"><p class="hint" style="margin:0 0 6px">겉모습만 바뀌고 장비 능력치는 그대로다. 한 번 사면 모든 모험가가 입을 수 있다. 제철에는 반값이고, <b>제철 옷을 입고 다니면 경험치와 금화를 10% 더 받는다.</b></p><div class="csg">${A.map(x => `<button class="card${x.k === q.k ? ' on' : ''}" data-a="coss" data-v="${x.k}" style="--c:${x.c}"><canvas width="150" height="176" data-cs="${mid(c, x.k)}"></canvas><b>${x.n}</b><small>${c.cs === x.k ? '<b class="up">입는 중</b>' : db.cos[x.k] ? '가지고 있다' : x.h}</small>${inS(x.k) ? '<em>제철</em>' : ''}</button>`).join('')}</div></div>`; };
const wear = (c, k) => { if (k) c.cs = k; else delete c.cs; }, done = () => { G.calc(); G.setMerc(); It.save(); };
Object.assign(UI.act, {coss(v) { sel = v; }, cosb(v) { const q = by(v), c = G.ch; if (!q || db.cos[v]) return; if (db.cosf) { const p = price(q); if (c.gold < p) return; c.gold -= p; S('gold'); } else db.cosf = 1; db.cos[v] = 1; wear(c, v); done(); S('awake'); UI.toast(`${q.n} 코스튬을 입었다!`); }, cosw(v) { if (v && !db.cos[v]) return; wear(G.ch, v); done(); S(v ? 'wear' : 'doff'); }, cosall(v) { if (!db.cos[v]) return; for (const c of It.db.ch) if (c) wear(c, v); done(); S('awake'); UI.toast('모두 옷을 맞춰 입었다!'); }});
/* ── 입고 다닐 때 흩날리는 것 ── */
let ft = 0; const d0 = G.draw; G.draw = dt => { d0(dt); const H = G.H, k = G.ch && G.ch.cs; if (!k || !H || H.dead || E.mute || E.heat > .5) return; ft -= dt; if (ft > 0) return; ft = H.mv ? .22 : .5; const q = by(k); if (!q) return; const [t, c] = q.fx, x = H.x + r() * 1.6 - .8, z = H.z + r() * 1.6 - .8; if (t === 'snow') E.p({c: 'glow', x, y: 2.6 + r() * .6, z, vy: -1.1, vx: r() * .6 - .3, s: .2, s1: .14, l: 1.9, k: c, a: .9}); else if (t === 'rect') E.p({c: 'rect', x, y: 2.4, z, vy: -1, vx: r() - .5, s: .13, h: 1.5, l: 1.6, k: ['#ff9ac0', '#ffd84a', '#8ad8f0'][Math.floor(r() * 3)], add: 0, vr: 4}); else if (t === 'leaf') E.p({c: 'leaf', x, y: 2.2, z, vy: -.9, vx: r() - .5, s: .2, l: 1.6, k: c, add: 0, vr: 3}); else E.p({c: t, x, y: .3 + r() * 1.4, z, vy: .7, s: .24, s1: .05, l: .9, k: c}); };
/* ── 제철이 되면 마을에서 한 번 알린다 ── */
const e0 = UI.enter; UI.enter = o => { e0(o); if (!o || !o.town || !G.ch) return; const A = L.filter(q => inS(q.k)); if (!A.length) return; const key = A.map(q => q.k).join() + new Date(now()).getFullYear(); if (db.cosn === key) return; db.cosn = key; It.save(); setTimeout(() => { if (G.mode === 'town') UI.toast(`코스튬 상인 리본: ${A[0].h} 옷이 제철이다! ${db.cosf ? '지금 반값이다냥' : '첫 벌은 선물로 준다냥'}`); }, 2600); };
UI.cosStep = () => { while (tq.length) { clearTimeout(tm); thumb(); } };
})();
