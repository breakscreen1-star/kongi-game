/* 마을 사람, 의뢰, 소모품 */
(function () {
'use strict';
const G = Game, D = Data, It = Items, r = Math.random, ri = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = a => a[Math.floor(r() * a.length)];
/* 이름표 글자와 색은 미니맵에서도 그대로 쓴다 */
D.NPC = {
  elder: {n: '촌장 누룽지', j: '이야기 의뢰', s: '촌', c: '#ffd86a', id: 'npc:elder', x: 25, z: 20.2, yaw: 0, t: '어서 오너라, 콩이. 마왕이 삼킨 츄르를 되찾을 이는 너뿐이구나.'},
  hunt: {n: '사냥꾼 호피', j: '사냥 의뢰', s: '사', c: '#ff9a5a', id: 'npc:hunt', x: 32.4, z: 23.4, yaw: -.9, t: '이 녀석들 머릿수가 끝도 없다. 솜씨 좋은 발톱이 필요해.'},
  shop: {n: '츄르 상인 솜이', j: '잡화', s: '잡', c: '#ff9ad0', id: 'npc:medic', x: 17.2, z: 26.4, yaw: 1.1, t: '어서 와! 물약도, 힘이 솟는 츄르도 다 있어.'},
  wpn: {n: '무기상 발톱', j: '무기', s: '무', c: '#ff7a6a', id: 'npc:wpn', x: 18.4, z: 30.4, yaw: 1.4, t: '날이 무디면 마음도 무뎌진다냥. 좋은 물건만 골랐지.'},
  arm: {n: '갑옷상 철모', j: '방어구', s: '갑', c: '#7fb8ff', id: 'npc:arm', x: 15.6, z: 22.4, yaw: 1, t: '튼튼한 갑옷은 거짓말을 하지 않습니다!'},
  jew: {n: '보석상 루나', j: '장신구', s: '보', c: '#d8a0ff', id: 'npc:jew', x: 22.6, z: 33, yaw: 2.4, t: '반짝이는 건 다 이유가 있어요. 어울리는 걸 찾아 드릴게요.'},
  blk: {n: '암시장 먹물', j: '진귀한 물건', s: '암', c: '#a88aff', id: 'npc:blk', x: 33.6, z: 29.6, yaw: -1.4, t: '쉿. 어디서 났는지는 묻지 마라. 전설만 다룬다.'},
  smith: {n: '대장장이 식빵', j: '강화', s: '대', c: '#ffb45a', id: 'npc:loaf', x: 30.6, z: 17.6, yaw: .3, t: ''},
  gamble: {n: '점술사 빙수', j: '점술', s: '점', c: '#8adcff', id: 'npc:ice', x: 21.4, z: 13.8, yaw: .5, t: ''},
  merc: {n: '용병대장 캣닢', j: '용병', s: '용', c: '#8ae05a', id: 'npc:snipe', x: 35, z: 20.2, yaw: .2, t: '동료는 고르는 것보다 키우는 게 어렵지.'},
  box: {n: '창고지기 우유', j: '창고', s: '창', c: '#e0d0b0', id: 'npc:box', x: 29.4, z: 32.6, yaw: -2.6, t: '무엇이든 맡겨 두세요. 먼지 한 톨 안 묻게 지킬게요.'},
  star: {n: '별지기 은하', j: '환생', s: '별', c: '#fff0a0', id: 'npc:star', x: 27.6, z: 12.4, yaw: -.2, t: '별은 몇 번이고 다시 태어난단다. 너도 그럴 수 있지.'}
};
D.NPC.cos = {n: '코스튬 상인 리본', j: '코스튬', s: '옷', c: '#ff9ae0', id: 'npc:elder', x: 21.8, z: 28.4, yaw: 1.2, t: '계절마다 어울리는 옷이 있는 법! 오늘은 뭘 입어 볼까냥?'};
D.NPC.job = {n: '전직 스승 달묘', j: '전직', s: '전', c: '#8affd8', id: 'npc:job', x: 32.6, z: 14.6, yaw: -.5, t: '길은 셋, 걷는 것은 하나. 발톱이 준비되면 말하거라.'};
D.NPC.colo = {n: '투기장 주인 사자갈기', j: '콜로세움', s: '투', c: '#ffcf5a', id: 'npc:colo', x: 38.2, z: 22.4, yaw: -1.3, t: '함성이 들리느냐? 발톱으로 이름을 새길 자만 저 문을 지나거라.'};
D.SHOPS = {wpn: ['wp'], arm: ['hd', 'ar', 'gl', 'bt'], jew: ['am', 'rg'], shop: null, blk: null};
/* 소모품: 던전에서 보내는 시간만 줄어든다 */
D.FX = {pow: ['호랑이 츄르', '10분 동안 모든 피해 +30%', '#ff8a5a', 'p_fist', 9], def: ['거북 츄르', '10분 동안 받는 피해 -30%', '#7fc0ff', 'p_shield', 9], gold: ['황금 츄르', '10분 동안 금화 +60%', '#ffd86a', 'orb1', 7], wise: ['현자의 츄르', '10분 동안 경험치 +50%', '#8adcff', 'm_skill', 9], luck: ['네잎 츄르', '10분 동안 좋은 장비 발견 +60%', '#8ae05a', 'orb0', 12]};
G.fx = k => G.ch && G.ch.fx && G.ch.fx[k] > 0;
/* 의뢰 만들기 */
const KIND = {kill: '적 물리치기', mob: '물리치기', elite: '정예 물리치기', boss: '보스 물리치기', brk: '항아리와 상자 부수기', chest: '보물 상자 열기', churu: '잃어버린 츄르 찾기', floor: '층 돌파하기', gold: '금화 모으기'};
const rew = (lv, k, o) => Object.assign({g: Math.round((120 + lv * 70) * k), x: Math.round(D.xp(lv) * 34 * k), s: Math.round((3 + lv * .3) * k)}, o);
const GV = {
  elder(i, lv) { if (i < 20) { const a = D.ACT[i], b = a.bn || D.BOSS[a.boss].n; return {t: 'boss', k: i, n: 1, h: `${a.n}의 주인`, d: `${a.in} ${b}만 쓰러뜨리면 그 땅에도 평화가 올 게다.`, w: `${a.n} 보스 ${b} 물리치기`, rw: rew(Math.max(lv, 4 + i), 3, {it: i % 4 === 3 ? 3 : 2}), at: i}; } return {t: 'floor', n: 4, h: '끝나지 않은 싸움', d: '마왕의 그림자가 아직 남아 있구나. 더 깊은 곳을 살펴 다오.', w: '아무 층이나 돌파하기', rw: rew(lv, 3, {it: 3})}; },
  hunt(i, lv) { const c = i % 3; if (c === 1) return {t: 'elite', n: 6 + Math.min(14, i), h: '이름 붙은 놈들', d: '빛나는 이름을 단 놈들이 무리를 이끌고 있다. 우두머리부터 잡아라.', w: '정예 물리치기', rw: rew(lv, 1.5, {it: 2})}; const L = D.ACT[Math.min(19, Math.floor(G.ch.prog[G.ch.d || 0] / 4))].mob, k = pick(L); if (c === 2) return {t: 'mob', k, n: 40, h: `${D.FOE[k].n} 사냥`, d: `${D.FOE[k].n} 떼가 길을 막았다. 싹 정리해 줘.`, w: `${D.FOE[k].n} 물리치기`, rw: rew(lv, 1.3)}; return {t: 'kill', n: 120 + Math.min(380, i * 30), h: '숨 돌릴 틈 없이', d: '밤마다 불어난다. 셀 수 없을 만큼 쓰러뜨려 다오.', w: '적 물리치기', rw: rew(lv, 1.4)}; },
  shop(i, lv) { return {t: 'churu', n: 12 + Math.min(18, i * 2), h: '흩어진 츄르', d: '적들이 우리 가게 츄르를 훔쳐 갔어! 쓰러뜨리면 가끔 떨어뜨릴 거야. 되찾아 줄래?', w: '츄르 되찾기', rw: rew(lv, 1.1, {pot: 4, fx: pick(['pow', 'def', 'gold', 'wise', 'luck'])})}; },
  smith(i, lv) { return {t: 'brk', n: 30 + Math.min(70, i * 8), h: '쓸 만한 고철', d: '항아리와 상자 속에 좋은 쇳조각이 숨어 있다냥. 부숴서 모아 와라.', w: '항아리와 상자 부수기', rw: rew(lv, 1, {s: Math.round(20 + lv * 1.4)})}; },
  box(i, lv) { return {t: 'chest', n: 5 + Math.min(10, i), h: '주인 없는 상자', d: '던전에 버려진 상자를 열어 목록을 만들고 있어요. 도와주시겠어요?', w: '보물 상자 열기', rw: rew(lv, 1.3, {it: 2})}; },
  merc(i, lv) { return {t: 'floor', n: 3, h: '함께 걷는 길', d: '동료와 함께 깊은 곳을 돌파해 봐라. 용병도 부쩍 자랄 거다.', w: '아무 층이나 돌파하기', rw: rew(lv, 1.6, {mx: 1})}; },
  star(i, lv) { return {t: 'elite', n: 10, h: '별을 삼킨 자들', d: '정예들이 떨어진 별 조각을 품고 있어. 되찾아 오면 네게 힘을 나눠 줄게.', w: '정예 물리치기', rw: rew(lv, 1.6, {star: i % 3 === 2 ? 1 : 0, it: 2})}; }
};
G.givers = Object.keys(GV);
const Qs = () => { const c = G.ch; if (!c.q) c.q = {a: {}, n: {}, o: {}}; return c.q; };
/* 그 사람이 지금 내줄 의뢰, 진행 중인 의뢰, 끝낸 의뢰 */
G.quest = k => { if (!GV[k] || !G.ch) return null; const q = Qs(); if (q.a[k]) return q.a[k]; if (!q.o[k]) { const i = q.n[k] || 0; q.o[k] = Object.assign(GV[k](i, G.ch.lv), {c: 0, k0: k}); const o = q.o[k]; if (o.t === 'boss' && G.ch.prog[0] >= o.k * 4 + 4) o.c = 1; } return q.o[k]; };
G.qState = k => { if (!GV[k]) return 0; const q = Qs(), a = q.a[k]; return a ? a.c >= a.n ? 3 : 2 : 1; };
G.qTake = k => { const q = Qs(), o = G.quest(k); q.a[k] = o; delete q.o[k]; It.save(); };
G.qList = () => Object.values(Qs().a);
G.ev = (t, d, n) => { if (!G.ch || !G.ch.q) return; for (const k in G.ch.q.a) { const q = G.ch.q.a[k]; if (q.c >= q.n) continue; let v = 0; if (q.t === t) v = q.t === 'boss' || q.t === 'mob' ? q.k === d ? 1 : 0 : n || 1; else if (t === 'mob' && q.t === 'kill') v = 1; else if (t === 'mob' && q.t === 'churu') { if (r() < .16) { v = 1; UI.toast(`츄르를 되찾았다 (${q.c + 1}/${q.n})`); } } if (!v) continue; { const o = q.c; q.c = Math.min(q.n, q.c + v); if (q.n < 25 || Math.floor(o / q.n * 10) !== Math.floor(q.c / q.n * 10)) UI.qProg(q); } if (q.c >= q.n) { UI.banner('의뢰 완료', 0, `${D.NPC[k].n}에게 돌아가 보상을 받자`); Snd.play('up'); It.save(); } } };
G.qPay = k => { const c = G.ch, q = Qs(), a = q.a[k]; if (!a || a.c < a.n) return null; const w = a.rw, out = [[`금화 ${D.num(w.g)}`, '#ffd86a'], [`경험치 ${D.num(w.x)}`, '#8adcff'], [`강화 조각 ${D.num(w.s)}`, '#6fe0ff']]; let it = null; c.gold += w.g; c.shard += w.s; if (w.it) { it = w.it === 3 ? It.make(D.ilv(c, c.lv + 1), 3, c.c) : It.make(D.ilv(c, c.lv + 1), 2, c.c); It.lock(c, it); if (c.bag.length < It.cap(c)) { it.nw = 1; c.bag.push(it); } else { c.box = c.box || []; c.box.push(it); out.push(['가방이 가득 차 장비는 창고로 보냈다', '#ffb0a0']); } } if (w.pot) { { const g = It.potG(c.lv), n = w.pot * 3; It.potAdd(c, 'h' + g, n); It.potAdd(c, 'm' + g, n); out.push([`${D.POT['h' + g][0]} ${n}개`, '#ff8a9a'], [`${D.POT['m' + g][0]} ${n}개`, '#8ac8ff']); } } if (w.fx) { c.fx = c.fx || {}; c.fx[w.fx] = (c.fx[w.fx] || 0) + 600; out.push([D.FX[w.fx][0], D.FX[w.fx][2]]); } if (w.star) { c.star += 1; out.push(['별의 힘 1점', '#fff0a0']); } if (w.mx) { G.mercXp(w.x * 2); out.push(['용병 경험치', '#8ae05a']); } delete q.a[k]; q.n[k] = (q.n[k] || 0) + 1; G.K.gain(w.x); It.save(); return {out, it, a}; };
G.qWord = q => `${q.w} ${Math.min(q.c, q.n)}/${q.n}`;
})();
