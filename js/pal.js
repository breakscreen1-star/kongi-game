/* 원정대: 다른 저장 칸에 있는 내 모험가들을 모두 데리고 다닌다. 저마다 자기 모습, 장비, 기술로 싸운다.
   힘은 지금 하는 모험가를 기준으로 재고, 원래 전투력이 강할수록 조금 더 세다. 한 명 늘 때마다 적도 그만큼 튼튼해진다 */
(function () {
'use strict';
const G = Game, E = Eng, W = World, D = Data, F = Fx, It = Items, N = NET, K = G.K, {hit, nearFoes, alive, later, shot, dst, yawTo, ang} = K, r = Math.random, S = k => Snd.play(k), sin = Math.sin, cos = Math.cos, hyp = Math.hypot;
/* H 적 생명력, A 적 공격, W 함께할 때 용병 몇 명 몫인가, X 나눠 받는 경험치 */
const P = D.PAL = {H: .08, A: .015, W: .6, X: .4, M: 4.2};
const CO = [7, 7, 4, 2, 2, 1, 1, 1], CLK = {kn: '#ffb45a', ma: '#7ab8ff', ni: '#b48aff', ne: '#7af0c0', bo: '#d8f08a', mo: '#ff8a4a', mm: '#ff8aa8', hm: '#e8b06a', hs: '#ff8ac0'};
const SAY = ['같이 가자!', '맡겨 둬!', '내가 갈게!', '간다!', '이쪽은 걱정 마!', '우리가 왔다!'], pick = a => a[Math.floor(r() * a.length)];
G.bod = a => a.merc || a.pal; G.palId = c => `pal:${c.c}:${It.heroLook(c)}`;
/* 데려갈 수 있는 모험가 / 지금 데려가는 모험가 */
const rest = () => It.db.ch.map((c, i) => c && c !== G.ch && i !== It.db.cur ? i : -1).filter(i => i >= 0);
G.palRest = rest; G.palMax = () => N.on ? CO[Math.min(7, Math.max(0, N.n - 1))] : 7;
G.pals = () => { const c = G.ch, L = c && c.pal || []; return rest().filter(i => L.includes(i)).slice(0, G.palMax()); };
/* 모델은 한 번에 하나씩 만든다. 아직 없는 사람은 만들어지는 대로 달려온다 */
G.palIds = () => G.pals().map(i => G.palId(It.db.ch[i])).filter(id => Mdl.cache.has(id));
let todo = 0; const make = () => { if (!G.ch || !G.H || G.pv || G.trial || document.getElementById('fade').classList.contains('on') || document.hidden) return; for (const i of G.pals()) { const id = G.palId(It.db.ch[i]); if (!Mdl.cache.has(id)) { E.crowd(id, 4); sync(); const a = G.ally.find(a => a.pal && a.id === id); if (a) { F.pillar(a.x, a.z, a.pk, 2.4, .7); if (a.n % 3 === 0) a.emo = [pick(SAY), G.t + 1.5]; S('join'); } return; } } todo = 0; };
setInterval(() => { if (todo) make(); }, 220);
const stat = c => { const s = G.S; let p = 1; try { p = It.calc(c).pow; } catch (e) {} const q = Math.max(.65, Math.min(1.6, Math.pow(Math.max(1, p) / Math.max(1, s.pow), .2))); return {q, hp: Math.round(s.hp * Math.min(1.2, q) * .9), dodge: s.dodge, dr: s.dr, red: s.red, aspd: 0}; };
/* 자리 채우기. 이미 있는 사람은 그대로 둔다 */
const sync = () => { const old = G.ally.filter(a => a.pal); G.ally = G.ally.filter(a => !a.pal); if (!G.ch || !G.H || G.pv || G.trial) return; const H = G.H; todo = 0; G.pals().forEach((i, n) => { const c = It.db.ch[i]; if (!Mdl.cache.has(G.palId(c))) { todo = 1; return; } const o = old.find(a => a.ch === c), far = D.far(c.c), st = stat(c), e = n * 6.283 / 7 + .4, s = o ? [o.x, o.z] : W.snap(H.x + cos(e) * 1.7, H.z + sin(e) * 1.7), id = G.palId(c);
  const a = o || {pal: 1, ch: c, n: n, yaw: H.yaw, vyaw: H.yaw, vx: 0, vz: 0, an: 'idle', t: r(), hp: st.hp, down: 0, cd: .3 + r() * .5, sk: 2 + r() * 3, ck: {}, rl: 0, lit: [0, 0, 0], s: 1, orb: r() < .5 ? -1 : 1, hurtT: -9, x: s[0], z: s[1]}; if (o) a.hp = Math.max(1, Math.min(st.hp, a.hp / a.st.hp * st.hp));
  a.st = st; a.id = id; a.q = {lv: c.lv, eq: c.eq}; a.pk = CLK[c.c]; a.M = {n: c.n, sp: 7.2, iv: far ? .8 : .6, r: 7.5, shot: far ? a.pk : 0}; a.side = n % 2 ? 1 : -1; a.slot = (n >> 1) + 1; a.pd = n < 3 ? 2.3 : 3.5; a.pe = [-.85, .85, 0, -.36, .36, -1.05, 1.05][n]; const k = E.C(a.pk); a.rim = [k[0], k[1], k[2], .45]; G.ally.push(a); }); };
const m0 = G.setMerc; G.setMerc = () => { m0(); sync(); };
/* ── 싸움 ── */
let fxT = 0; const pw = a => P.M * a.st.q, dm = (a, L, m, o) => { for (const f of L) if (alive(f)) hit(f, m * pw(a), Object.assign({ally: 1, ad: 0, proc: 1, a, x: a.x, z: a.z, kb: .12, k: a.pk}, o)); };
G.palHit = (a, f, swing, front) => { const c = a.ch.c, n = a.n2 = ((a.n2 || 0) + 1) % 3, an = ['a1', 'a2', 'a3'][n]; a.cd = a.M.iv; if (a.M.shot) return swing(a, an, .5, f, () => { const y = yawTo(a, f); a.yaw = y; S(c === 'bo' ? 'arrow' : 'fire'); if (E.heat < .4 && a.n < 3) N.basicFx(Object.assign(ghostOf(a)), {y, c: n}); else shot(a, y, 16, .7, {ghost: 1, own: 1, k: a.pk, kind: 'orb'}); later(Math.min(.35, dst(a, f) / 18), () => dm(a, alive(f) ? nearFoes(f.x, f.z, 1).slice(0, 3) : [], .95)); });
  swing(a, an, .46, f, () => { S('swing'); if (E.heat < .5 || a.n < 2) F.slash(a.x + sin(a.yaw) * .3, a.z + cos(a.yaw) * .3, a.yaw, 2.2, a.pk, n === 1, .9, .18); dm(a, front(a, 2.2, 1.15), 1); }, {lunge: 1.7}); };
/* 기술 이펙트는 친구의 기술을 보여 주는 길을 그대로 쓴다. 자리와 방향만 빌려 주고 몸짓은 따로 한다 */
const ghostOf = a => ({x: a.x, z: a.z, yaw: a.yaw, id: a.id, c: a.ch.c, j: D.job(a.ch), s: 1});
const near = (x, z, R) => nearFoes(x, z, R);
G.palAct = (a, f, d, swing) => { if (a.sk > 0) return 0; const c = a.ch, L = (c.bar || []).filter(k => k && D.SK[k] && D.SK[k].c === c.c && !(a.ck[k] > G.t)).map(k => [k, G.pvShape(k)]).filter(([, s]) => s[0] === 'n' || s[0] === 'c' ? d < s[1] * .9 : s[0] === 'l' ? d < s[1] : s[0] === 'a' && s[2] < 3 ? d < s[1] : 1); if (!L.length) { a.sk = .8; return 0; }
  L.sort((x, y) => D.SK[y[0]].t - D.SK[x[0]].t); const [k, s] = L[r() < .6 ? 0 : Math.floor(r() * L.length)], q = D.SK[k], m = 2.1 + q.t * .75; a.ck[k] = G.t + Math.max(5, q.cd); a.sk = 2.6 + r() * 1.8; if (r() < .12) a.emo = [q.n + '!', G.t + 1.2];
  swing(a, K.SA[k] || (s[0] === 't' ? 'cast' : a.M.shot ? 'cast2' : 'a3'), .62, f, () => { const y = alive(f) ? yawTo(a, f) : a.yaw, x = alive(f) ? f.x : a.x + sin(y) * 3, z = alive(f) ? f.z : a.z + cos(y) * 3; a.yaw = y; /* 큰 이펙트는 한꺼번에 몰리지 않게 나눠 쓴다 */ if (G.t > fxT && E.heat < .6) { fxT = G.t + (E.heat > .3 || E.q0 < 2 ? 1 : .4); N.ghostFx(ghostOf(a), {k, y, x, z, n: 5}); } else F.ring(x, z, 2.4, a.pk, .35);
    if (s[0] === 'b') { a.hp = Math.min(a.st.hp, a.hp + a.st.hp * .3); a.sh = a.st.hp * .15; const H = G.H; if (!H.dead && dst(a, H) < 8) { H.hp = Math.min(G.S.hp, H.hp + G.S.hp * .03); F.heal(H.x, H.z, a.pk); } return; }
    const go = () => { let T; if (s[0] === 'n') T = near(a.x, a.z, s[1]); else if (s[0] === 'c') T = near(a.x, a.z, s[1]).filter(g => Math.abs(ang(y, yawTo(a, g))) < Math.max(.6, s[2])); else if (s[0] === 'l') T = near(a.x + sin(y) * s[1] / 2, a.z + cos(y) * s[1] / 2, s[1] / 2 + .6).filter(g => Math.abs((g.x - a.x) * cos(y) - (g.z - a.z) * sin(y)) < s[2] + g.rd); else T = near(x, z, s[0] === 't' ? 1.6 : Math.min(4.6, s[1])); dm(a, T.slice(0, 14), m / 2, {kb: .2, stun: q.t > 3 ? .3 : 0}); }; later(.12, go); later(.45, go); });
  return 1; };
/* ── 머리 위 막대와 기운 ── */
G.palDraw = (a, dt) => { const k = E.C(a.pk), Q = E.quad, C = E.CELL; Q(C.glow, a.x, .04, a.z, 1.7, 1.7, 0, 1, k[0], k[1], k[2], .16, 1); if (a.sh > 0) Q(C.bub, a.x, 1, a.z, 2.4, 2.4, 0, 0, k[0], k[1], k[2], .35, 1); if (!(a.down > 0) && E.heat < .5 && D.job(a.ch).t > 1 && a.n < 2) { a.buff = null; G.aura(a, D.job(a.ch), {}, D.jobC(a.ch)); }
  if (a.hp < a.st.hp && !(a.down > 0) && G.mode === 'dun') { const q = a.hp / a.st.hp; Q(C.solid, a.x, 2.35, a.z, 1.1, .17, 0, 3, .03, .01, .03, .8, 0); Q(C.solid, a.x, 2.35, a.z, q, .1, 0, 3, k[0] * .8, k[1] * .8, k[2] * .8, 1, 0, -(1 - q) / 2, 0); } };
/* 맞는 피해: 지금 모험가가 맞는 셈을 따르고 한 번에 많아도 생명력의 22%까지 */
G.palHurt = (a, v) => Math.max(1, Math.round(Math.min(a.st.hp * .22, v * .5 * (.88 + r() * .24) * (1 - a.st.red(G.lv)) * (1 - a.st.dr / 100))));
/* ── 경험치 나누기: 지금 모험가보다 레벨이 낮으면 함께 자란다 ── */
const x0 = G.mercXp; G.mercXp = x => { x0(x); const me = G.ch; for (const a of G.ally) if (a.pal) { const c = a.ch; if (c.lv >= me.lv || c.lv >= 99) continue; c.xp += x * P.X * (1 + D.soft(c.reb || 0, .15, 2)) * Math.min(3, 1 + (me.lv - c.lv) * .15); let up = 0; while (c.lv < me.lv && c.xp >= D.need(c.lv)) { c.xp -= D.need(c.lv); c.lv++; c.pts += 5; c.sp++; up = 1; } if (c.lv >= me.lv) c.xp = Math.min(c.xp, D.need(c.lv) - 1); if (up) { a.q.lv = c.lv; a.st = stat(c); a.hp = a.st.hp; F.level(a.x, a.z); E.num('레벨 업!', a.x, 2.5, a.z, a.pk, 1); S('up'); UI.toast(`${c.n}, 레벨 ${c.lv}!`); } } };
/* ── 창 ── */
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
UI.V.pal = () => { const R = rest(), L = (G.ch.pal || []).filter(i => R.includes(i)), mx = G.palMax(); if (!R.length) return '<div class="col card" style="flex:1;padding:16px;text-align:center"><h3>원정대</h3><p>데려갈 다른 모험가가 아직 없다.</p><p class="hint">처음 화면에서 모험가를 더 만들면 여기에 모두 나온다. 저장 칸은 여덟이라 일곱 명까지 데려갈 수 있다.</p></div>';
  return `<div class="col" style="flex:1"><div class="card" style="padding:9px 12px;margin-bottom:8px"><div class="row" style="margin:0;gap:8px"><b style="flex:1">함께 가는 모험가 ${Math.min(L.length, mx)} / ${R.length}명</b><button class="btn sm g" data-a="palall" ${L.length === R.length ? 'disabled' : ''}>모두 데려가기</button><button class="btn sm" data-a="palno" ${L.length ? '' : 'disabled'}>모두 쉬기</button></div><p class="hint" style="margin:6px 0 0">저마다 자기 모습과 기술로 싸우고, 레벨이 낮은 모험가는 경험치를 나눠 받아 함께 자란다. 한 명 늘 때마다 적의 생명력이 8% 는다. 쓰러지면 10초 뒤에 일어난다. 전직 시험과 콜로세움에는 가지 않는다.${N.on ? ` <b>지금 방에서는 ${mx}명까지 데려간다.</b>` : ''}</p></div><div class="mor pals">${R.map(i => { const c = It.db.ch[i], on = L.includes(i), out = on && L.indexOf(i) >= mx; return `<button class="card${on ? ' on' : ''}" data-a="pal" data-v="${i}" aria-pressed="${on}"><canvas width="104" height="104" data-p="hero:${c.c}:${It.heroLook(c)}" data-h="1"></canvas><span><b>${esc(c.n)}</b><small>레벨 ${c.lv} ${D.jobN(c)}</small><small class="wt">${out ? '자리 없음' : on ? '함께 간다' : '쉬는 중'}</small></span></button>`; }).join('')}</div></div>`; };
const set = L => { const was = G.pals().length; G.ch.pal = L; G.setMerc(); G.reparty(); It.save(); const now = G.ally.filter(a => a.pal); S(now.length >= was ? 'join' : 'ui'); };
Object.assign(UI.act, {pal(v) { const i = +v, L = (G.ch.pal || []).filter(q => rest().includes(q)); set(L.includes(i) ? L.filter(q => q !== i) : L.concat(i).sort((a, b) => a - b)); }, palall() { set(rest()); }, palno() { set([]); }});
/* 던전에 들어갈 때 가끔 한마디 */
const e0 = UI.enter; UI.enter = o => { e0(o); if (o && !o.town) { const L = G.ally.filter(a => a.pal); if (L.length) { const a = pick(L); later(1.6, () => { a.emo = [pick(SAY), G.t + 1.8]; }); } } };
})();
