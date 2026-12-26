/* 화면, 저장, 전투 표시 */
{
const {HERO, AF, CATS, FOES, WORLDS, DIFF, NS, stage, expLv, startLv, catName, power, BASEUP, baseCost, lvCost, catStat, WMAX, EVO, EVO2, MAXLV, Battle, auto} = Game;
const $ = i => document.getElementById(i), svg = (n, k) => `<svg class="${k || ''}"><use href="#i-${n}"/></svg>`, num = n => Math.round(n).toLocaleString('ko-KR');
const cost = n => `<span class="cost">${svg('fish')}${num(n)}</span>`, evOf = l => l >= EVO2 ? 2 : l >= EVO ? 1 : 0;
/* ── 저장 ── */
const KEY = 'kongi-defense-1', fresh = () => ({v: 1, fish: 0, clr: [0, 0, 0, 0], d: 0, w: 0, stars: {}, lv: {soldier: 1, loaf: 1}, deck: ['soldier', 'loaf'], base: {}, coat: 'kongi', friends: false, sfx: true, mus: true, spd: 1, best: 0, seen: {}, tut: 0, kill: 0, pw: 0, ms: {}, day: '', dn: 0, hero: {gong: 0, mu: 0}, hodu: 0, help: 0, up: true, ver: ''});
let D = fresh();
try {
  let raw = localStorage.getItem(KEY); if (!raw && window.KongiUp) raw = KongiUp.get() || null; const s = JSON.parse(raw);
  if (s && s.v === 1) { D = Object.assign(fresh(), s);
    if (s.clear !== undefined && !s.clr) { D.clr = [s.clear, 0, 0, 0]; const t = {}; for (const k in s.stars) t['0-' + k] = s.stars[k]; D.stars = t; D.coat = 'kongi'; D.w = Math.min(9, Math.floor(s.clear / 10)); } // 이전 판 기록 옮기기
    delete D.clear; }
} catch (e) {}
const syncHero = () => { let n = null; for (const h in HERO) if (!D.hero[h] && D.clr[0] >= HERO[h].unlock) { D.hero[h] = 1; n = h; } Art.pum = D.hero; return n; }; D.hero = Object.assign({gong: 0, mu: 0}, D.hero); syncHero();
D.deck = D.deck.filter(k => CATS[k] && D.lv[k]); if (!D.deck.length) D.deck = ['soldier', 'loaf'];
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) {} try { window.KongiUp && KongiUp.put(JSON.stringify(D)); } catch (e) {} };
Art.coat = D.coat; Art.friends = D.friends; Snd.S.sfx = D.sfx; Snd.S.mus = D.mus;
const tap = () => { Snd.init(); Snd.play('tap'); };
let toastT; const toast = m => { const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 1800); };
const openD = d => d === 0 || D.clr[d - 1] >= NS, where = n => `${Math.floor(n / 10) + 1}-${n % 10 + 1}`;
const nStar = () => Object.values(D.stars).reduce((a, b) => a + b, 0), curFish = () => { const d = D.d; return stage(Math.min(NS - 1, D.clr[d]), d).fish; };
/* ── 화면 전환 ── */
let scr = 'title', tab = 'map', B = null, paused = false;
function show(s) { scr = s; ['title', 'hub', 'war'].forEach(k => $(k).hidden = k !== s); closeM(); Snd.music(s === 'war' ? 'battle' : 'menu'); if (s === 'title') { prog(); talk(); } }
const TABS = {map: ['지도', '작전 지도'], army: ['부대', '콩이 부대'], base: ['본부', '본부 강화'], quest: ['임무', '임무와 보상'], more: ['더보기', '도감과 설정']};
$('tabs').innerHTML = Object.keys(TABS).map(k => `<button data-t="${k}">${svg('t-' + k)}<span>${TABS[k][0]}</span></button>`).join('');
$('tabs').onclick = e => { const b = e.target.closest('button'); if (b) { tap(); hub(b.dataset.t); } };
/* 물고기 수가 또르르 올라가게 */
let shown = null, cashQ = 0; const roll = (el, a, b, ms) => { const t0 = performance.now(), id = ++cashQ; const f = () => { if (el.id === 'cash' && id !== el.rq) return; const q = Math.min(1, (performance.now() - t0) / ms); el.textContent = (el.dataset.p || '') + num(a + (b - a) * (1 - Math.pow(1 - q, 3))); if (q < 1 && el.isConnected) setTimeout(f, 30); }; el.rq = id; f(); };
function cash(now) { const el = $('cash'); if (now || shown === null || shown === D.fish) { el.rq = 0; el.textContent = num(D.fish); } else { roll(el, shown, D.fish, 520); if (D.fish > shown) { const p = el.parentNode; p.classList.remove('up'); void p.offsetWidth; p.classList.add('up'); } } shown = D.fish; }
/* 누른 자리에 발자국 */
document.addEventListener('pointerdown', e => { if (scr === 'war' && $('modal').hidden) return; const p = document.createElement('i'); p.className = 'tapp'; p.style.left = e.clientX + 'px'; p.style.top = e.clientY + 'px'; $('app').append(p); setTimeout(() => p.remove(), 520); });
/* 처음 화면의 콩이 한마디 */
const LINES = ['오늘도 츄르를 지키자!', '내 츄르는 내가 지킨다냥', '호두 장군, 어디 있냐!', '식빵 굽기 좋은 날이다냥', '쓰다듬어 줘도 좋아', '출격 전에 간식 하나만!']; let li = 0;
const talk = () => { const s = $('say'); s.hidden = true; void s.offsetWidth; s.textContent = LINES[li++ % LINES.length]; s.hidden = false; };
const prog = () => { const d = [3, 2, 1, 0].find(i => D.clr[i] > 0) || 0, n = nStar(); $('prog').textContent = D.clr[0] ? `${DIFF[d].n} ${D.clr[d] < NS ? where(D.clr[d]) + ' 도전 중' : '모두 성공'} · 별 ${num(n)}개` : '콩이를 콕 눌러 보세요'; };
$('tcv').onclick = () => { Snd.init(); Snd.play('meow'); talk(); };
function hub(k) {
  syncHero(); const first0 = scr !== 'hub', turn = first0 || k && k !== tab;
  const keep = (!k || tab === k) && scr === 'hub' ? $('body').scrollTop : 0; tab = k || tab; const first = scr !== 'hub'; if (first) show('hub');
  $('hubT').textContent = TABS[tab][1]; cash(first0); document.querySelectorAll('#tabs button').forEach(b => { b.classList.toggle('on', b.dataset.t === tab); b.classList.toggle('dot', b.dataset.t === 'quest' && QUEST.some(q => !D.ms[q.id] && q.v() >= q.g)); });
  $('body').className = (tab === 'map' ? 'flat' : '') + (turn ? ' in' : ''); ({map: vMap, army: vArmy, base: vBase, quest: vQuest, more: vMore})[tab](); $('body').scrollTop = keep;
  if (first) setTimeout(daily, 350);
}
const stars = n => [1, 2, 3].map(i => svg('star', i <= n ? 'y' : '')).join('');
/* 지도: 장마다 그림 지도 한 장 */
const nodeAt = (i, wide) => wide ? [7 + i * 9.55, 66 + Math.sin(i * 1.15 + .4) * 15] : [50 + Math.sin(i * 1.32 - .9) * 33, 93 - i * 6.9];
function vMap() {
  const d = D.d, w = D.w, c = D.clr[d], got = [...Array(10)].reduce((a, _, i) => a + (D.stars[`${d}-${w * 10 + i}`] || 0), 0), el = $('body'), wide = el.clientWidth > el.clientHeight * 1.15;
  el.innerHTML = `<div class="dif">${DIFF.map((q, i) => `<button data-d="${i}" class="d${i} ${i === d ? 'on' : ''} ${openD(i) ? '' : 'lk'}">${openD(i) ? '' : svg('lock')}${q.n}</button>`).join('')}</div><div class="map ${wide ? 'wide' : ''}"><canvas></canvas><div class="plq"><button class="ar" id="mp" ${w ? '' : 'disabled'} aria-label="이전 장">${svg('back')}</button><div><b>${w + 1}장 ${WORLDS[w].n}</b><small>${svg('star', 'y')}${got}/30</small></div><button class="ar r" id="mn" ${w < 9 ? '' : 'disabled'} aria-label="다음 장">${svg('back')}</button></div>${WORLDS[w].s.map((s, k) => { const n = w * 10 + k, op = n <= c, [x, y] = nodeAt(k, wide), bs = k === 9 ? WORLDS[w].boss : k === 4 ? ('dog') : ''; return `<button class="nd ${bs ? 'bs' : ''} ${n === c ? 'now' : op ? 'ok' : 'no'}" style="left:${x}%;top:${y}%" data-s="${n}" aria-label="${where(n)} ${s}">${bs ? `<canvas data-f="${bs}"></canvas>` : op ? `<b>${k + 1}</b>` : svg('lock')}${op && n !== c ? `<span>${stars(D.stars[`${d}-${n}`] || 0)}</span>` : ''}${n === c ? '<canvas class="me" data-c="soldier"></canvas>' : ''}</button>`; }).join('')}<div class="pips">${WORLDS.map((_, i) => `<i class="${i === w ? 'on' : ''} ${i * 10 <= c ? 'op' : ''}"></i>`).join('')}</div><button id="bEnd" class="end sun">무한 방어전</button></div>`;
  paintMap(el.querySelector('.map>canvas'), w, wide, c); pics(el);
  el.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { const i = +b.dataset.d; if (!openD(i)) { Snd.init(); Snd.play('no'); return toast(`${DIFF[i - 1].n} 작전 100개를 모두 깨면 열려요 (${D.clr[i - 1]}/100)`); } tap(); D.d = i; D.w = Math.min(9, Math.floor(D.clr[i] / 10)); save(); hub(); });
  const go = q => { const t = D.w + q; if (t < 0 || t > 9) return; tap(); D.w = t; save(); hub(); };
  $('mp').onclick = () => go(-1); $('mn').onclick = () => go(1);
  el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { if (moved) return; const n = +b.dataset.s; if (n > c) { Snd.init(); Snd.play('no'); return toast('앞의 작전을 먼저 이겨야 해요'); } tap(); preStage(n); });
  let sx = null, moved = false; const m = el.querySelector('.map'); m.onpointerdown = e => { sx = e.clientX; moved = false; }; m.onpointerup = e => { if (sx === null) return; const q = e.clientX - sx; sx = null; if (Math.abs(q) > 60) { moved = true; go(q < 0 ? 1 : -1); } };
  $('bEnd').onclick = () => { if (D.clr[0] < 10) { Snd.init(); Snd.play('no'); return toast('이지 1장을 모두 깨면 열려요'); } tap(); modal(`<div class="rib">무한 방어전</div><canvas class="hero" data-c="general"></canvas><p>끝없이 몰려오는 적을 얼마나 버틸 수 있을까요?<br>${D.best ? `최고 기록 <b>${D.best}번째 물결</b>` : '아직 기록이 없어요'}</p><div class="btns"><button id="mx">닫기</button><button id="mg" class="pri">도전</button></div>`); pics($('box')); $('mx').onclick = () => { tap(); closeM(); }; $('mg').onclick = () => { tap(); start({endless: 1, w: D.w, m: power(expLv(D.d, D.clr[D.d])) * .55}); }; };
}
function paintMap(cv, w, wide, c) {
  const r = Math.min(2, devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) return; cv.width = W * r; cv.height = H * r; const x = cv.getContext('2d'), N = Art.SCN[w], k = wide ? Math.min(1, H / 420) : .82, hz = wide ? .44 : .25; x.scale(r, r);
  x.save(); x.scale(k, k); Art.scenery(x, w, W / k, H / k, H * hz / k, 120, 2, 1); x.restore();
  const gy = H * hz; x.fillStyle = Art.lg(x, gy, H, N.g[0], N.g[1]); x.beginPath(); x.moveTo(0, gy + 6); for (let i = 0; i <= 8; i++) x.quadraticCurveTo(W * (i - .5) / 8, gy + (i % 2 ? -4 : 12), W * i / 8, gy + 5); x.lineTo(W, H); x.lineTo(0, H); x.fill();
  for (let i = 0; i < 26; i++) Art.eo(x, Art.rnd(i + w * 40) * W, gy + 16 + Art.rnd(i + 60) * (H - gy), 14 + Art.rnd(i + 9) * 34, 5 + Art.rnd(i + 9) * 9, i % 2 ? 'rgba(255,255,255,.16)' : 'rgba(90,40,60,.06)');
  const t = Art.tile(w, 2), t3 = Art.tile(w, 3), P = [...Array(10)].map((_, i) => { const q = nodeAt(i, wide); return [q[0] / 100 * W, q[1] / 100 * H]; });
  if (!wide) [[.42, 90, -40], [.6, 380, W - 190], [.79, 200, -70], [.93, 60, W - 170]].forEach((q, i) => { const s = i % 2 ? t : t3, dw = 250, sw = 420; x.drawImage(s, (q[1] % Math.max(1, s.width / 2 - sw)) * 2, 0, sw * 2, 448, q[2], H * q[0] - 133, dw, 133); });
  const path = () => { x.beginPath(); x.moveTo(P[0][0] - (wide ? 60 : 0), P[0][1] + (wide ? 0 : 80)); let a = [P[0][0] - (wide ? 60 : 0), P[0][1] + (wide ? 0 : 80)]; P.forEach(q => { if (wide) x.bezierCurveTo((a[0] + q[0]) / 2, a[1], (a[0] + q[0]) / 2, q[1], q[0], q[1]); else x.bezierCurveTo(a[0], (a[1] + q[1]) / 2, q[0], (a[1] + q[1]) / 2, q[0], q[1]); a = q; }); };
  x.lineCap = x.lineJoin = 'round'; path(); x.lineWidth = 34; x.strokeStyle = 'rgba(90,40,50,.22)'; x.save(); x.translate(0, 4); path(); x.stroke(); x.restore(); path(); x.lineWidth = 30; x.strokeStyle = Art.mix(N.p[1], -.12); x.stroke(); path(); x.lineWidth = 24; x.strokeStyle = N.p[0]; x.stroke(); path(); x.setLineDash([2, 13]); x.lineWidth = 5; x.strokeStyle = 'rgba(150,90,70,.4)'; x.stroke(); x.setLineDash([]);
}
function modal(h) { document.querySelectorAll('.cf').forEach(c => c.remove()); { const f = $('frame'); if ($('modal').hidden) { f.style.animation = 'none'; void f.offsetWidth; f.style.animation = ''; } } hy = spin = 0; $('box').innerHTML = h; $('modal').hidden = false; $('box').scrollTop = 0; }
function closeM() { $('modal').hidden = true; }
const pics = root => root.querySelectorAll('canvas[data-c],canvas[data-f]').forEach(c => { const id = c.dataset.c || c.dataset.f; Art.portrait(c, id, !!c.dataset.f, c.dataset.c ? (c.dataset.e ? +c.dataset.e : evOf(D.lv[id] || 1)) : 0, c.dataset.a, .66); });
$('modal').onclick = e => { if (e.target === $('modal') && scr === 'hub') closeM(); };
function preStage(n) {
  const s = stage(n, D.d), ids = [...new Set(s.waves.map(w => w.id))], sv = D.stars[`${s.d}-${n}`];
  modal(`<div class="rib d${s.d}">${DIFF[s.d].n} ${where(n)}</div><h2>${s.name}</h2><div class="sbig">${stars(sv || 0)}</div><div class="foes">${ids.map(i => `<div class="${FOES[i].boss ? 'b' : ''}"><canvas data-f="${i}"></canvas><small>${FOES[i].n}</small></div>`).join('')}</div><p>${sv ? '다시 이기면' : '첫 승리 보상'} ${cost(sv ? s.fish * .4 : s.fish)}<br><small>별 3개: 본부 체력 70% 이상 남기고 ${s.par}초 안에 승리<br>권장 고양이 레벨 ${Math.max(1, Math.round(expLv(s.d, n)))}</small></p><div class="btns"><button id="mx">닫기</button><button id="mg" class="pri">출격</button></div>`);
  pics($('box')); $('mx').onclick = () => { tap(); closeM(); }; $('mg').onclick = () => { tap(); start({stage: n, d: s.d}); };
}
const nm = (id, l) => catName(id, l), rare = id => { const c = CATS[id].cost; return c >= 1000 ? 'r3' : c >= 450 ? 'r2' : c >= 250 ? 'r1' : ''; };
function vArmy() {
  const ids = Object.keys(CATS);
  $('body').innerHTML = `<h3>출격 부대 <b>${D.deck.length}/8</b></h3><div class="slots">${Array.from({length: 8}, (_, i) => D.deck[i] ? `<button class="f ${rare(D.deck[i])}" data-u="${D.deck[i]}" aria-label="${nm(D.deck[i], D.lv[D.deck[i]])}"><canvas data-c="${D.deck[i]}"></canvas></button>` : '<div></div>').join('')}</div><h3>태권 형제 지원군</h3><div class="two">${Object.keys(HERO).map(h => `<button class="hr ${D.hero[h] ? '' : 'lk'}" data-h="${h}"><canvas data-c="${h}"></canvas><span><b>${HERO[h].n}</b><small>${D.hero[h] ? `태권도 ${D.hero[h]}품` : `이지 ${where(HERO[h].unlock - 1)} 승리 후 합류`}</small></span></button>`).join('')}</div><h3>고양이 친구들 <b>${Object.keys(D.lv).length}/${ids.length}</b></h3><div class="grid">${ids.map(id => { const own = D.lv[id], c = CATS[id], open = D.clr[0] >= c.unlock; return `<button class="unit ${rare(id)} ${D.deck.includes(id) ? 'in' : ''} ${own ? '' : open ? 'nw' : 'lk'}" data-u="${id}">${!own && open ? '<em>영입</em>' : own && own < MAXLV && D.fish >= lvCost(id, own) ? '<em class="up">강화</em>' : ''}${D.deck.includes(id) ? '<u>출격</u>' : ''}<canvas data-c="${id}"></canvas><b>${own || open ? nm(id, own || 1) : '???'}</b><small>${own ? own + '레벨' : open ? cost(c.price) : `이지 ${where(c.unlock - 1)} 승리`}</small></button>`; }).join('')}</div>`;
  pics($('body')); $('body').querySelectorAll('[data-h]').forEach(b => b.onclick = () => { tap(); vHero(b.dataset.h); }); $('body').querySelectorAll('[data-u]').forEach(b => b.onclick = () => { tap(); vUnit(b.dataset.u); });
}
function vUnit(id) {
  const c = CATS[id], own = D.lv[id], sl = startLv(id), lv = own || sl, s = catStat(id, lv), nx = own && own < MAXLV ? catStat(id, own + 1) : null, ind = D.deck.includes(id);
  if (!own && D.clr[0] < c.unlock) return toast(`이지 ${where(c.unlock - 1)} 작전을 이기면 만날 수 있어요`);
  const up = own ? lvCost(id, own) : 0, st = (a, b, n) => `<div><small>${a}</small>${b}${n && n !== b ? `<small class="g">+${num(+n.replace(/,/g, '') - +b.replace(/,/g, ''))}</small>` : ''}</div>`, nxE = lv < EVO ? EVO : lv < EVO2 ? EVO2 : 0;
  let ten = 0, tl = own; while (own && tl < MAXLV && tl < own + 10 && ten + lvCost(id, tl) <= D.fish) ten += lvCost(id, tl++);
  modal(`<div class="rib ${rare(id)}">${own ? own + '레벨' : '새 친구'}</div><canvas class="hero" data-c="${id}" data-e="${evOf(lv)}" data-a="idle"></canvas><h2>${nm(id, lv)}</h2><p>${c.d}${own && nxE ? `<br><small>${nxE}레벨에 <b>${nm(id, nxE)}</b>(으)로 진급</small>` : ''}</p>${own && nxE ? `<div class="pg"><i style="width:${(lv - (nxE === EVO ? 0 : EVO)) / (nxE === EVO ? EVO : EVO2 - EVO) * 100}%"></i></div>` : ''}<div class="stat">${st('체력', num(s.hp), nx && num(nx.hp))}${c.heal ? st('회복', num(s.heal), nx && num(nx.heal)) : st('공격', num(s.atk), nx && num(nx.atk))}${st('사거리', String(c.rng))}${st('츄르', String(c.cost))}</div><div class="btns">${own ? `<button id="uu" class="sun" ${own >= MAXLV || D.fish < up ? 'disabled' : ''}>${own >= MAXLV ? '최고 레벨' : '강화 ' + cost(up)}</button>${tl > own + 1 ? `<button id="ut" class="sun">+${tl - own} ${cost(ten)}</button>` : ''}<button id="ud">${ind ? '부대에서 빼기' : '부대에 넣기'}</button>` : `<button id="ub" class="pri" ${D.fish < c.price ? 'disabled' : ''}>${sl}레벨로 영입 ${cost(c.price)}</button>`}<button id="ux">닫기</button></div>`);
  pics($('box')); $('ux').onclick = () => { tap(); closeM(); };
  if (own) {
    $('ud').onclick = () => { tap(); if (ind) { if (D.deck.length < 2) return toast('적어도 한 마리는 있어야 해요'); const syncHero = () => { let n = null; for (const h in HERO) if (!D.hero[h] && D.clr[0] >= HERO[h].unlock) { D.hero[h] = 1; n = h; } Art.pum = D.hero; return n; }; D.hero = Object.assign({gong: 0, mu: 0}, D.hero); syncHero();
D.deck = D.deck.filter(k => k !== id); } else { if (D.deck.length >= 8) return toast('부대가 꽉 찼어요. 먼저 한 마리를 빼 주세요'); D.deck.push(id); } sortDeck(); save(); hub(); vUnit(id); };
    const lift = (t, f) => { if (D.fish < f) return; const e = evOf(D.lv[id]); Snd.init(); Snd.play('up'); D.fish -= f; D.lv[id] = t; save(); hub(); vUnit(id); $('box').querySelector('.hero').classList.add('pop'); if (evOf(t) > e) { Snd.play('win'); toast(`${nm(id, t)}(으)로 진급!`); } };
    $('uu').onclick = () => { if (own < MAXLV) lift(own + 1, up); }; if ($('ut')) $('ut').onclick = () => lift(tl, ten);
  } else $('ub').onclick = () => { if (D.fish < c.price) return; Snd.init(); Snd.play('win'); Snd.play('meow'); D.fish -= c.price; D.lv[id] = sl; if (D.deck.length < 8) D.deck.push(id); sortDeck(); save(); hub(); vUnit(id); toast(`${nm(id, sl)} 합류!`); };
}
function vHero(id) {
  const H = HERO[id], r = D.hero[id]; if (!r) return toast(`이지 ${where(H.unlock - 1)} 작전을 이기면 찾아와요`);
  const c = r < H.max ? H.cost[r] : 0;
  modal(`<div class="rib win">태권도 ${r}품</div><canvas class="hero" data-c="${id}"></canvas><h2>${H.n}</h2><p>${H.d}<br><small>${H.top}</small></p><div class="pum">${Array.from({length: H.max}, (_, i) => `<i class="${i < r ? 'on' : ''}">${i + 1}품</i>`).join('')}</div><p><small>한 판에 한 번 부를 수 있어요. 공민과 무진을 이어서 부르면 <b>쌍발차기</b>!</small></p><div class="btns"><button id="hx">닫기</button>${c ? `<button id="hu" class="pri" ${D.fish < c ? 'disabled' : ''}>승품 심사 ${cost(c)}</button>` : '<button class="pri" disabled>최고 품</button>'}</div>`); pics($('box')); $('hx').onclick = () => { tap(); closeM(); };
  if (c) $('hu').onclick = () => { if (D.fish < c) return; Snd.init(); Snd.play('win'); D.fish -= c; D.hero[id]++; Art.pum = D.hero; Art.clear(); save(); hub(); vHero(id); toast(`${H.s}, 태권도 ${D.hero[id]}품 합격!`); };
}
const sortDeck = () => D.deck.sort((a, b) => CATS[a].cost - CATS[b].cost);
const fm = v => typeof v === 'number' ? num(v) : v;
function vBase() {
  $('body').innerHTML = `<div class="two">${Object.keys(BASEUP).map(k => { const u = BASEUP[k], l = D.base[k] || 0, m = l >= u.max, p = baseCost(l); return `<div class="row"><i class="ico ${k}">${svg({hp: 't-base', income: 'churu', start: 'fish', paw: 'paw', charge: 'bolt', train: 'flag'}[k])}</i><div>${u.n} <b class="lv">${l}단계</b><small>${u.d}<br><b>${fm(u.f(u.v(l)))}</b>${m ? '' : ` ▸ <b class="g">${fm(u.f(u.v(l + 1)))}</b>`}</small></div><button data-b="${k}" class="sun" ${m || D.fish < p ? 'disabled' : ''}>${m ? '최고 단계' : cost(p)}</button></div>`; }).join('')}</div>`;
  $('body').querySelectorAll('[data-b]').forEach(b => b.onclick = () => { const k = b.dataset.b, l = D.base[k] || 0, p = baseCost(l); if (D.fish < p || l >= BASEUP[k].max) return; Snd.init(); Snd.play('up'); D.fish -= p; D.base[k] = l + 1; save(); hub(); });
}
/* 임무 */
const best = () => Math.max(...Object.values(D.lv)), QUEST = [];
const Q = (id, n, gs, v, rs) => gs.forEach((g, i) => QUEST.push({id: id + g, n: n.replace('#', num(g)), g, v, r: rs[i], grp: id}));
DIFF.forEach((q, d) => Q('c' + d, `${q.n} 작전 # 개 승리`.replace('# 개', '#개'), [10, 30, 60, 100], () => D.clr[d], [[500, 1500, 5000, 12000], [9000, 12000, 16000, 25000], [18000, 22000, 28000, 40000], [30000, 36000, 45000, 80000]][d]));
Q('s', '별 #개 모으기', [15, 60, 150, 300, 600, 900, 1200], nStar, [300, 1200, 4000, 12000, 25000, 40000, 100000]);
Q('k', '적 #마리 물리치기', [100, 1000, 5000, 20000, 50000], () => D.kill, [200, 1000, 5000, 15000, 40000]);
Q('u', '고양이 #종 영입', [4, 8, 12, 15], () => Object.keys(D.lv).length, [300, 1500, 5000, 12000]);
Q('l', '고양이 한 마리를 #레벨로', [10, 20, 30, 45, 60], best, [500, 2000, 6000, 15000, 50000]);
Q('p', '발바닥 포격 #번', [10, 100, 500], () => D.pw, [200, 1500, 8000]);
Q('h', '호두 장군 #번 물리치기', [1, 10, 40, 120], () => D.hodu, [500, 4000, 15000, 40000]);
Q('t', '태권 형제 #번 부르기', [5, 40, 150], () => D.help, [600, 6000, 25000]);
Q('w', '무한 방어전 #번째 물결', [10, 25, 50], () => D.best, [800, 5000, 20000]);
function vQuest() {
  const seen = {}, L = QUEST.filter(q => !D.ms[q.id]).filter(q => seen[q.grp] ? false : (seen[q.grp] = 1)).filter(q => !(q.grp[0] === 'c' && !openD(+q.grp[1]))).sort((a, b) => (b.v() >= b.g) - (a.v() >= a.g));
  $('body').innerHTML = `<div class="row gift ${D.day === today() ? '' : 'go2'}"><i class="ico gf">${svg('gift')}</i><div>출석 선물 ${D.dn ? `<b class="lv">${D.dn}일째</b>` : ''}<small>매일 한 번, 7일째에는 가장 크게</small></div><button id="dg" class="sun" ${D.day === today() ? 'disabled' : ''}>${D.day === today() ? '받았어요' : '받기'}</button></div><h3>임무 <b>${Object.keys(D.ms).length}/${QUEST.length}</b></h3>${QUEST.filter(q => !D.ms[q.id] && q.v() >= q.g).length > 1 ? '<button id="qa" class="pri" style="display:block;width:100%;margin-bottom:16px;font-size:19px">보상 모두 받기</button>' : ''}<div class="two">${L.map(q => { const v = Math.min(q.g, q.v()), ok = v >= q.g; return `<div class="row ${ok ? 'done' : ''}"><div>${q.n}<div class="pg"><i style="width:${v / q.g * 100}%"></i><span>${num(v)}/${num(q.g)}</span></div></div><button data-q="${q.id}" class="${ok ? 'pri' : ''}" ${ok ? '' : 'disabled'}>${cost(q.r)}</button></div>`; }).join('') || '<p>모든 임무를 마쳤어요. 콩이가 자랑스러워해요!</p>'}</div>`;
  $('dg').onclick = () => { tap(); daily(1); };
  if ($('qa')) $('qa').onclick = () => { let s = 0; for (const q of QUEST) if (!D.ms[q.id] && q.v() >= q.g) { D.ms[q.id] = 1; s += q.r; } Snd.init(); Snd.play('win'); D.fish += s; save(); hub(); toast(`물고기 ${num(s)}마리를 받았어요`); };
  $('body').querySelectorAll('[data-q]').forEach(b => b.onclick = () => { const q = QUEST.find(z => z.id === b.dataset.q); if (D.ms[q.id] || q.v() < q.g) return; Snd.init(); Snd.play('win'); D.ms[q.id] = 1; D.fish += q.r; save(); hub(); toast(`물고기 ${num(q.r)}마리를 받았어요`); });
}
const today = () => { const t = new Date(); return `${t.getFullYear()}-${t.getMonth() + 1}-${t.getDate()}`; };
function daily() {
  if (D.day === today() || scr !== 'hub' || !$('modal').hidden || !D.clr[0]) return;
  const n = D.dn % 7, R = i => Math.round(curFish() * [.6, .7, .8, 1, 1.1, 1.3, 2.5][i] / 10) * 10 + 50;
  modal(`<div class="rib">출석 선물</div><canvas class="hero" data-c="box"></canvas><div class="days">${[0, 1, 2, 3, 4, 5, 6].map(i => `<div class="${i < n ? 'dn' : i === n ? 'td' : ''}"><small>${i + 1}일</small>${svg('fish')}<b>${num(R(i))}</b></div>`).join('')}</div><div class="btns"><button id="dy" class="pri">선물 받기</button></div>`); pics($('box'));
  $('dy').onclick = () => { Snd.init(); Snd.play('win'); D.day = today(); D.dn = n + 1; D.fish += R(n); save(); closeM(); hub(); toast(`물고기 ${num(R(n))}마리를 받았어요`); };
}
function vMore() {
  const ks = Object.keys(FOES);
  $('body').innerHTML = `<h3>콩이 부대 구성</h3><div class="row"><div>친구들과 함께<small>${D.friends ? '병종마다 다른 고양이가 나와요' : '지금은 모두 콩이로 나와요'}</small></div><button id="fr" class="sw ${D.friends ? 'sun' : ''}" role="switch" aria-checked="${!!D.friends}" aria-label="친구들과 함께"></button></div><h3>콩이 털 무늬</h3><div class="coats">${Object.keys(Art.COATS).map(k => `<button data-k="${k}" class="${D.coat === k ? 'on' : ''}"><canvas></canvas>${Art.COATS[k].n}</button>`).join('')}</div><h3>적 도감 <b>${ks.filter(k => D.seen[k]).length}/${ks.length}</b></h3><div class="grid">${ks.map(k => `<button class="unit ${FOES[k].boss ? 'r3' : ''} ${D.seen[k] ? '' : 'lk'}" data-e="${k}"><canvas data-f="${k}"></canvas><b>${D.seen[k] ? FOES[k].n : '???'}</b></button>`).join('')}</div><h3>설정</h3><div class="two">${[['sfx', '효과음'], ['mus', '배경음악']].map(q => `<div class="row"><div>${q[1]}</div><button data-o="${q[0]}" class="sw ${D[q[0]] ? 'sun' : ''}" role="switch" aria-checked="${!!D[q[0]]}" aria-label="${q[1]}"></button></div>`).join('')}${window.Up && Up.has ? `<div class="row"><div>자동 업데이트<small id="upst">${Up.text()}</small></div><button data-o="up" class="sw ${D.up ? 'sun' : ''}" role="switch" aria-checked="${!!D.up}" aria-label="자동 업데이트"></button></div><div class="row"><div>새 버전 찾기<small>지금 바로 확인해요</small></div><button id="upc">확인</button></div>` : ''}<div class="row"><div>처음부터 다시<small>모은 고양이와 기록이 모두 지워져요</small></div><button id="rs">초기화</button></div></div>`;
  pics($('body')); $('fr').onclick = () => { tap(); D.friends = !D.friends; Art.friends = D.friends; save(); hub(); };
  $('body').querySelectorAll('[data-k]').forEach(b => { const c = b.firstChild; c.width = 156; c.height = 128; const x = c.getContext('2d'); if (!(window.M3 && M3.head(c, b.dataset.k))) { x.scale(2, 2); x.lineJoin = x.lineCap = 'round'; Art.head(x, 37, 37, 23, b.dataset.k, ''); } b.onclick = () => { tap(); D.coat = b.dataset.k; mapCat = null; Art.coat = D.coat; save(); hub(); }; });
  $('body').querySelectorAll('[data-e]').forEach(b => b.onclick = () => { tap(); const k = b.dataset.e, f = FOES[k]; if (!D.seen[k]) return toast('아직 만나지 못한 적이에요'); modal(`<div class="rib ${f.boss ? 'r3' : ''}">${f.boss ? '보스' : f.fly ? '공중' : '지상'}</div><canvas class="hero" data-f="${k}"></canvas><h2>${f.n}</h2><p>${f.d}</p><div class="stat"><div><small>체력</small>${num(f.hp)}</div><div><small>공격</small>${f.atk}</div><div><small>사거리</small>${f.rng}</div><div><small>보상</small>${f.rw}</div></div><div class="btns"><button id="ux">닫기</button></div>`); pics($('box')); $('ux').onclick = () => { tap(); closeM(); }; });
  $('body').querySelectorAll('[data-o]').forEach(b => b.onclick = () => { const k = b.dataset.o; D[k] = !D[k]; if (k === 'up') Up.auto(); else Snd.S[k] = D[k]; tap(); save(); hub(); });
  if ($('upc')) $('upc').onclick = () => { tap(); Up.check(1); };
  $('rs').onclick = () => { tap(); modal('<h2>정말 초기화할까요?</h2><p>되돌릴 수 없어요.</p><div class="btns"><button id="n">그만두기</button><button id="y" class="pri">모두 지우기</button></div>'); $('n').onclick = () => { tap(); closeM(); }; $('y').onclick = () => { const o = {coat: D.coat, friends: D.friends, sfx: D.sfx, mus: D.mus, up: D.up, ver: D.ver}; D = Object.assign(fresh(), o); save(); closeM(); hub('map'); }; };
}
$('bHome').onclick = () => { tap(); show('title'); }; $('bStart').onclick = () => { tap(); Snd.play('meow'); if (!D.clr[0] && !D.tut) start({stage: 0, d: 0}); else hub('map'); };

/* ── 전투 ── */
const cv = $('cv'), cx = cv.getContext('2d'); let cw = 0, ch = 0, dpr = 1, S = 1, cam = 0, hold = 0, zoom = 1, sh = 0, hitC = 0, hitF = 0, banner = null, autoOn = false, autoT = 0, opt = null, acc = 0, pawFx = null, tut = 0;
const GH = 78; // 지면 아래 높이
function resize() {
  dpr = Math.min(2, devicePixelRatio || 1); [cv, $('tcv')].forEach(c => { const w = Math.round(c.clientWidth * dpr), h = Math.round(c.clientHeight * dpr); if (w && (c.width !== w || c.height !== h)) { c.width = w; c.height = h; } });
  cw = cv.clientWidth; ch = cv.clientHeight; S = Math.max(.55, Math.min(1.5, Math.min(ch / 330, cw / (ch > cw ? 310 : 385))));
}
if (window.ResizeObserver) new ResizeObserver(() => { if (scr === 'war') { resize(); clampCam(); } }).observe($('field'));
const vw = () => cw / (S * zoom), clampCam = () => { const L = B ? B.len : 0, v = vw(); cam = v >= L ? (L - v) / 2 : Math.max(0, Math.min(L - v, cam)); };
function start(o) {
  opt = o; B = new Battle(Object.assign({deck: D.deck, lv: D.lv, base: D.base, hero: D.hero}, o)); says = []; runs = []; heroBtns(); FX.clear(); sh = hitC = hitF = 0; pawFx = null; paused = false; hold = 0; zoom = 1; acc = 0; show('war'); resize(); cam = 0; clampCam();
  banner = {t: 2, s: o.endless ? '무한 방어전' : `${where(o.stage)} ${B.st.name}`}; tut = !D.tut && o.stage === 0 && !o.d ? 1 : 0; tip(tut ? '아래 콩이 보병을 눌러 출격시키세요' : '');
  $('deck').innerHTML = Array.from({length: 8}, (_, i) => B.deck[i] ? `<button class="cd ${rare(B.deck[i].id)}" data-i="${i}" aria-label="${nm(B.deck[i].id, B.deck[i].lv)}"><canvas data-c="${B.deck[i].id}"></canvas><u></u><small>${B.deck[i].cost}</small></button>` : '<div class="cd no"></div>').join('');
  resize(); clampCam(); pics($('deck')); pics($('heroes')); cards = [...document.querySelectorAll('button.cd')].map(b => ({b, u: b.querySelector('u'), on: null})); hud(1); setAuto(autoOn); combo = 0; { const k = Math.min(2.5, Math.ceil(S * dpr * 2) / 2), L = B.deck.map(c => [c.id, false, c.ev]), I = B.endless ? ['mouse', 'cuke', 'bee', 'crow'] : [...new Set(B.st.waves.map(w => w.id))]; Art.warm(L.concat(I.map(i => [i, true, undefined])), k); }
}
let cards = [];
const tip = m => { $('tip').hidden = !m; $('tip').textContent = m || ''; };
$('deck').onpointerdown = e => { const b = e.target.closest('button'); if (!b || !B) return; Snd.init(); const i = +b.dataset.i; if (B.spawn(i)) { Snd.play('meow'); if (tut === 1) { tut = 2; tip('츄르가 모이면 식빵 방패냥도 앞에 세워 보세요'); } else if (tut === 2 && B.deck[i].id === 'loaf') { tut = 3; tip('왼쪽 아래 공장을 키우면 츄르가 더 빨리 모여요'); } } else Snd.play('no'); };
$('deck').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { const b = e.target.closest('button'); if (b && B.spawn(+b.dataset.i)) Snd.play('meow'); } };
$('bWal').onclick = () => { Snd.init(); if (B.upWallet()) { Snd.play('up'); if (tut === 3) { tut = 4; tip('발바닥 포격이 빛나면 눌러서 적을 날려 버리세요'); } } else Snd.play('no'); };
$('bPaw').onclick = () => { Snd.init(); if (!B.firePaw()) Snd.play('no'); else if (tut === 4) { tut = 0; tip(''); } };
$('bSpd').onclick = () => { tap(); D.spd = D.spd % 3 + 1; save(); hud(1); };
function setAuto(v) { autoOn = v; $('bAuto').classList.toggle('on', v); } $('bAuto').onclick = () => { tap(); setAuto(!autoOn); if (autoOn) { tut = 0; tip(''); } };
$('bPause').onclick = () => { tap(); pause(); };
function pause() {
  if (!B || B.over || paused || scr !== 'war') return; paused = true; modal('<h2>잠깐 쉬는 중</h2><div class="btns"><button id="pq">작전 포기</button><button id="pr">다시 시작</button><button id="pc" class="pri">계속하기</button></div>');
  $('pc').onclick = () => { tap(); paused = false; closeM(); }; $('pr').onclick = () => { tap(); start(opt); }; $('pq').onclick = () => { tap(); B = null; hub('map'); };
}
/* 손가락으로 화면 이동·확대 */
const pt = new Map(); let pd = 0;
$('field').addEventListener('pointerdown', e => { if (e.target.closest('button')) return; pt.set(e.pointerId, [e.clientX, e.clientY]); try { $('field').setPointerCapture(e.pointerId); } catch (_) {} pd = 0; });
$('field').addEventListener('pointermove', e => { const p = pt.get(e.pointerId); if (!p) return; if (pt.size === 1) { cam -= (e.clientX - p[0]) / (S * zoom); hold = 5; } p[0] = e.clientX; p[1] = e.clientY; if (pt.size === 2) { const [a, b] = [...pt.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pd) zoomTo(zoom * d / pd, (a[0] + b[0]) / 2); pd = d; } clampCam(); });
['pointerup', 'pointercancel'].forEach(k => $('field').addEventListener(k, e => { pt.delete(e.pointerId); pd = 0; }));
$('field').addEventListener('wheel', e => { e.preventDefault(); if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { cam += e.deltaX / S; hold = 5; } else zoomTo(zoom * (e.deltaY > 0 ? .92 : 1.08), e.offsetX); clampCam(); }, {passive: false});
function zoomTo(z, x) { const w = cam + x / (S * zoom); zoom = Math.max(.6, Math.min(1.5, z)); cam = w - x / (S * zoom); hold = 5; clampCam(); }
addEventListener('keydown', e => { if (scr !== 'war' || !B) return; if (/^[1-8]$/.test(e.key)) { if (B.spawn(e.key - 1)) Snd.play('meow'); } else if (e.key === 'z') B.callHero('gong'); else if (e.key === 'x') B.callHero('mu'); else if (e.key === 'q') $('bWal').click(); else if (e.key === 'e') $('bPaw').click(); else if (e.key === 'Escape') paused ? $('pc') && $('pc').click() : pause(); });
/* 위쪽·아래쪽 표시 */
let hs = {};
const put = (id, k, v) => { if (hs[id + k] !== v) { hs[id + k] = v; k === 'cls' ? $(id).className = v : $(id).textContent = v; } };
function hud(f) {
  if (f) hs = {}; const w = B.wallet; put('mon', 't', String(Math.floor(B.money))); put('cap', 't', '/' + w.cap); { const p = Math.round(B.money / w.cap * 50) * 2; if (hs.pp !== p) { hs.pp = p; $('churu').style.setProperty('--p', p + '%'); } } put('wl', 't', String(B.wl)); put('wup', 't', B.wl >= WMAX ? '최고' : w.up + ' 츄르'); put('bWal', 'cls', B.canUp() ? 'ok' : ''); put('bSpd', 't', D.spd + '배속');
  document.querySelectorAll('#heroes button').forEach(b => { const v = B.canHero(b.dataset.h) ? 'ok' : 'us'; if (b.className !== v) b.className = v; }); const r = B.paw >= B.pawT; put('bPaw', 'cls', r ? 'ok' : ''); put('pt', 't', r ? '준비 완료' : Math.ceil(B.pawT - B.paw) + '초');
  cards.forEach((c, i) => { const on = B.can(i); if (on !== c.on) { c.on = on; c.b.classList.toggle('off', !on); } const d = B.deck[i], v = Math.max(0, B.cdl[i] / (d.cd * B.train)); if (v || c.v) { c.v = v; c.u.style.transform = `scaleY(${v.toFixed(3)})`; } });
}
/* 태권 형제 부르기 단추 */
let says = [], runs = [];
function heroBtns() { $('heroes').innerHTML = Object.keys(HERO).filter(h => D.hero[h]).map(h => `<button data-h="${h}" aria-label="${HERO[h].n} 부르기"><canvas data-c="${h}"></canvas><small>${HERO[h].s}</small></button>`).join(''); pics($('heroes')); }
$('heroes').onpointerdown = e => { const b = e.target.closest('button'); if (!b || !B) return; e.preventDefault(); Snd.init(); if (!B.callHero(b.dataset.h)) Snd.play('no'); };
$('heroes').onkeydown = e => { const b = e.target.closest('button'); if (b && B && (e.key === 'Enter' || e.key === ' ')) B.callHero(b.dataset.h); };
const say = (s, x, y, d, u) => says.push({s, x, y, t: d || 2, u});
function bubble(q) { const a = Math.min(1, q.t * 4), x = q.u ? q.u.x : q.x; cx.save(); cx.globalAlpha = a; cx.translate(x, q.y); cx.font = '17px Jua, sans-serif'; cx.textAlign = 'center'; const w = cx.measureText(q.s).width + 24, X = Math.max(cam + w / 2 + 6, Math.min(cam + vw() - w / 2 - 6, x)); cx.translate(X - x, 0); cx.beginPath(); cx.roundRect(-w / 2, -30, w, 32, 14); cx.moveTo(-7, 1); cx.lineTo(0, 12); cx.lineTo(9, 1); cx.fillStyle = '#fff'; cx.strokeStyle = '#4f2c2a'; cx.lineWidth = 3; cx.stroke(); cx.fill(); cx.fillStyle = '#4f2c2a'; cx.fillText(q.s, 0, -8); cx.restore(); }
const put2 = (p, x, y, r, sx, sy) => { cx.save(); cx.translate(x, y); if (r) cx.rotate(r); if (sx) cx.scale(sx, sy === undefined ? sx : sy); cx.drawImage(p.c, -p.ox, -p.oy, p.w, p.h); cx.restore(); };
const shade = (x, r, a) => { cx.fillStyle = `rgba(58,34,51,${a || .2})`; cx.beginPath(); cx.ellipse(x, 4, r, 6, 0, 0, 7); cx.fill(); };
const DUR = {hop: .35, k1: .6, k2: .75, k3: 1, toss: .5, doll: .9, eat: 1.1, duo: 1.7, bye: 1};
/* 합동기는 둘이 한자리에 모여 화면을 가로지른다 */
const duoX = a => { if (a.gx === undefined) { const W = vw(), m = Math.max(...B.acts.filter(q => q.st === 'duo').map(q => q.x)); a.gx = Math.max(W * .2, Math.min(B.len - W * .82, m)); } return a.gx; };
function drawHero(a, T, sc, dt) {
  const f = Math.min(1, acc * 30), u = a.px === undefined ? 1 : f, d = DUR[a.st]; let x = a.px === undefined ? a.x : a.px + (a.x - a.px) * u, t = d ? Math.min(1, (a.t + acc) / d) : 0, an = a.st, al = 1;
  if (an === 'run') { an = a.id === 'gong' ? 'ride' : 'walk'; t = (a.t + acc) * (a.id === 'gong' ? 2.6 : 2.3) % 1; if (Math.random() < .5) FX.smoke(x - 30, 0, 1, '#f0e2c8', 16, 40); } else if (an === 'wait') { an = 'idle'; t = (a.t + acc) * 1.1 % 1; } else if (an === 'bye') { an = 'bow'; al = Math.min(1, (1 - t) * 5); }
  if (a.st === 'duo') { const m = Math.max(0, Math.min(1, (t - .3) / .36)), e = m * m * (3 - 2 * m), j = Math.min(1, t / .26), k = j * j * (3 - 2 * j); x += (duoX(a) - (a.id === 'mu' ? 46 : 0) - x) * k + e * vw() * .62; if (t > .36 && t < .7) { const c = a.id === 'gong' ? '#ff6a4a' : '#5ab4ff'; for (let i = 0; i < 3; i++) add({k: 'gl', x: x - i * 12, y: -72 - Math.random() * 24, r: 40 - i * 6, c, d: .3}); FX.sparks(x - 20, -66, 2, [c, '#fff'], 160); } }
  if (a.st === 'bye' && a.gx !== undefined) x = a.gx - (a.id === 'mu' ? 46 : 0) + vw() * .62;
  a.vx = x; shade(x, 30 - (an === 'k3' || an === 'duo' ? 10 : 0)); cx.globalAlpha = al; cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = .4 * al; cx.drawImage(FX.glow(a.id === 'gong' ? '#ff8a4a' : '#6ac0ff'), x - 70, -26, 140, 44); cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = al; put2(Art.live(a.id, an, t, .95, Math.min(2.5, sc * 1.25)), x, 8, 0, 1.28); cx.globalAlpha = 1;
  if (a.st === 'doll' || a.st === 'eat' && a.t < .35) { const q = a.st === 'doll' ? a.t + acc : .9, z = a.st === 'eat' ? 1 - a.t / .35 : 1, p = Art.live('doll', 'idle', T % 1, .35, sc), y = q < .3 ? -620 * (1 - q / .3 * (q / .3)) : 0, k = q < .3 ? 0 : Math.exp(-(q - .3) * 7) * Math.cos((q - .3) * 26); shade(a.tx, 60 * z, .25); put2(p, a.tx, y + 6, q < .3 ? (.3 - q) * 1.6 : 0, z * (1 + k * .24), z * (1 - k * .3)); }
}
/* 호두 장군 달아나기, 털뭉치 */
function drawRuns(dt, T, sc) {
  for (const r of runs) { r.t += dt; const q = r.t; let x = r.x, y = 0, yaw = -.68, an = 'kb', t = .3; if (q < .42) { const k = q / .42; x += k * 50; y = -Math.sin(k * Math.PI) * 64; t = .15 + k * .6; } else if (q < .95) { x += 50; an = 'idle'; t = .1; yaw = -.68 + Math.max(0, q - .7) / .25 * 1.6; } else { const k = q - .95; x += 50 + k * k * 260 + k * 150; an = 'walk'; t = q * 3.1 % 1; yaw = .92; if (Math.random() < .6) FX.smoke(x - 34, 0, 1, '#f0e2c8', 22, 50); } r.vx = x; if (q > 2.7) { r.out = 1; continue; } cx.globalAlpha = Math.min(1, (2.7 - q) * 3); shade(x, 44); put2(Art.live('dog', an, t, yaw, sc, 1), x, y + 4); cx.globalAlpha = 1; } runs = runs.filter(r => !r.out);
  for (const r of B.rolls) { const x = (r.px || r.x) + (r.x - (r.px || r.x)) * Math.min(1, acc * 30), p = Art.sprite('ball', false, 0, 'kb', 0, sc); shade(x, 22); cx.save(); cx.translate(x, -20 - Math.abs(Math.sin((r.x0 - x) * .03)) * 12); cx.rotate((x - r.x0) / 24); cx.drawImage(p.c, -p.ox, -p.oy + 24, p.w, p.h); cx.restore(); if (Math.random() < .4) FX.smoke(x + 18, 0, 1, '#fff6e6', 12, 30); }
}
const yOf = f => f ? -92 : 0, add = FX.add, shk = v => { sh = Math.max(sh, v); };
const hudX = () => cam + vw() - 90 / (S * zoom), hudY = () => -(ch / (S * zoom) - GH + 24) + 30 / (S * zoom);
let combo = 0, comboT = 0;
function events() {
  for (const e of B.ev) {
    const y0 = yOf(e.fly);
    if (e.k === 'dmg') { const big = e.big || e.d > (B.avg = (B.avg || e.d) * .96 + e.d * .04) * 2.2; add({k: 'n', x: e.x + Math.random() * 20 - 10, dx: (Math.random() - .5) * 26, y: y0 - (e.big ? 130 : 64), s2: num(e.d), c: e.foe ? (big ? '#ffd23e' : '#fff') : '#ff9a90', z: big ? 21 : 15, d: .75}); Snd.play('hit'); if (e.foe) FX.hit(e.x - 6, y0 - 34 - Math.random() * 16, big ? '#ff9a3c' : '#ffd76a', big); else add({k: 'gl', x: e.x, y: y0 - 34, r: 26, c: '#ff6a5a', d: .14}); }
    else if (e.k === 'atk') shot(e);
    else if (e.k === 'spawn') { add({k: 'rg', x: B.cx + 6, y: 4, r: 44, c: '#fff2a8', w: 6, d: .35, sy: .3}); FX.smoke(B.cx + 6, 0, 4, '#fff4dc', 18, 40); }
    else if (e.k === 'die') {
      FX.smoke(e.x, y0 - 26, e.boss ? 16 : 6, e.foe ? '#e6dcf0' : '#fff2d8', e.boss ? 60 : 24, e.boss ? 120 : 50); FX.sparks(e.x, y0 - 30, e.boss ? 40 : 8, ['#fff', '#ffe07a', '#c9a8ff'], e.boss ? 520 : 240); if (!e.foe) add({k: 'gh', x: e.x, y: y0 - 30, d: 1.3});
      if (e.foe) { combo++; comboT = 1.6; }
      if (e.boss) { FX.boom(e.x, -60, 95); setTimeout(() => { if (B) { FX.boom(e.x - 40, -30, 60); FX.boom(e.x + 46, -90, 60); } }, 180 / D.spd); FX.firework(e.x, -150, '#ffd23e'); FX.confetti(e.x, -60, 40, 460); shk(20); F0('#fff6d0', .8); FX.slow = 1.1; Snd.play('paw'); banner = {t: 1.6, s: FOES[e.id].n + ' 격파!'}; }
    }
    else if (e.k === 'coin') { const n = Math.min(7, 1 + (e.g / 40 | 0)); for (let i = 0; i < n; i++) add({k: 'cn', x: e.x + Math.random() * 30 - 15, y: -30 - Math.random() * 20, x2: hudX(), y2: hudY(), d: .55 + i * .07}); add({k: 'n', x: e.x, y: -92, s2: '+' + e.g, c: '#ffe04a', z: 17, d: .9}); Snd.play('coin'); }
    else if (e.k === 'boom') { FX.boom(e.x, -22, e.r); add({k: 'ck', x: e.x, y: 4, r: e.r * 1.1, d: .9}); shk(9); Snd.play('boom'); }
    else if (e.k === 'heal') { add({k: 'gl', x: e.x, y: y0 - 30, r: 46, c: '#8fff9a', d: .4}); add({k: 'rg', x: e.x, y: y0 + 2, r: 30, c: '#a8ffb0', w: 5, d: .5, sy: .3}); for (let i = 0; i < 6; i++) add({k: 'sk', x: e.x + Math.random() * 40 - 20, y: y0 - 6, vx: 0, vy: -80 - Math.random() * 70, c: '#c8ffb0', d: .7, g: -30, w: 3}); add({k: 'n', x: e.x, y: y0 - 70, s2: '츄르!', c: '#b0ff8a', z: 16, d: .8}); Snd.play('heal'); }
    else if (e.k === 'base') { const X = e.foe ? B.ex + 10 : B.cx - 10; if (e.foe) hitF = .25; else { hitC = .25; F0('#ff3a2a', .22); } Snd.play('base'); FX.hit(X, -50 - Math.random() * 40, e.foe ? '#ffb02e' : '#ff5a4a', 1); FX.debris(X, -60, 4, e.foe ? ['#d9c8e8', '#8a7a9a', '#ffd23e'] : ['#ffb86a', '#fff', '#c98a4a'], 200); add({k: 'n', x: X, y: -140, s2: num(e.d), c: e.foe ? '#ffe48a' : '#ff8f84', z: 19, d: .8}); shk(e.foe ? 3 : 6); }
    else if (e.k === 'boss') { D.seen[e.id] = 1; banner = {t: 2.4, s: FOES[e.id].n + ' 등장!', r: 1}; F0('#ff2a3a', .55); shk(18); Snd.play('boss'); Snd.music('boss'); if (e.id === 'dog') { const f = B.foes[B.foes.length - 1]; setTimeout(() => { if (B && f) say(['콩이, 결투다!', '이번엔 안 봐준다!', '왈왈! 나 호두 장군이다!', '츄르는 내 거야!'][Math.floor(Math.random() * 4)], 0, -172, 2.2, f); }, 700 / D.spd); } for (let i = 0; i < 3; i++) setTimeout(() => { if (B) add({k: 'rg', x: B.ex, y: -40, r: 380, c: ['#ff5a4a', '#ffd23e', '#ff8a3c'][i], w: 14, d: .8, sy: .7}); }, i * 160); FX.smoke(B.ex, -20, 14, '#8a5a78', 60, 120); }
    else if (e.k === 'flee') { D.hodu++; runs.push({x: e.x, t: 0}); FX.smoke(e.x, -30, 12, '#fff6e6', 46, 110); FX.sparks(e.x, -60, 26, ['#fff', '#ffe07a'], 380); shk(14); FX.slow = .5; Snd.play('boss'); setTimeout(() => { if (B && runs.length) say('두고 보자, 콩이!', 0, -168, 2, {get x() { return runs.length ? runs[runs.length - 1].vx || e.x : e.x; }}); }, 500 / D.spd); banner = {t: 1.7, s: '호두 장군이 달아났다!'}; }
    else if (e.k === 'snack') { say('간식 먹고 힘내자!', e.x, -168, 1.6); for (let i = 0; i < 9; i++) add({k: 'sk', x: e.x + Math.random() * 80 - 40, y: -20, vx: 0, vy: -90 - Math.random() * 80, c: '#ffcf8a', d: .8, g: -30, w: 4}); Snd.play('heal'); }
    else if (e.k === 'roll') { Snd.play('shot'); FX.smoke(e.x - 40, -10, 6, '#fff6e6', 26, 70); }
    else if (e.k === 'hero') { D.help++; banner = {t: 1.7, s: HERO[e.id].n + ' 출동!'}; F0(e.id === 'gong' ? '#ffb06a' : '#8fd0ff', .5); Snd.play('win'); hold = 0; const a = B.acts[B.acts.length - 1]; if (a) say(e.id === 'gong' ? '가자, 악어야!' : '콩이야, 내가 도와줄게!', 0, -172, 1.5, {get x() { return a.vx || a.x; }}); }
    else if (e.k === 'bite') { FX.hit(e.x, y0 - 30, '#8fe07a', 1); FX.debris(e.x, y0 - 30, 5, ['#fff', '#7cd06a'], 260); shk(7); Snd.play('hit'); }
    else if (e.k === 'hop') { FX.smoke(e.x, -10, 14, '#c8f0c0', 44, 100); add({k: 'n', x: e.x, y: -110, s2: '악어 출렁!', c: '#a8f08a', z: 18, d: .9}); }
    else if (e.k === 'kick') { const r = [0, 96, 130, 190][e.n], X = e.x + 46 + e.n * 10, C = ['', '#ffd23e', '#ff8a3c', '#ff4a5a'][e.n]; FX.slash(X, -52, r * .62, C, 0, 1); FX.hit(X + 26, -48, C, 1); add({k: 'rg', x: X, y: -44, r, c: C, w: 12, d: .35, sy: .8}); add({k: 'n', x: X + 10, y: -120, s2: ['', '앞차기!', '돌려차기!', '뛰어 뒤차기!'][e.n], c: '#fff', z: 22 + e.n * 2, d: .9}); shk(6 + e.n * 5); if (e.n > 2) { F0('#fff0d0', .7); FX.boom(X + 90, -40, 80); FX.slow = .5; } Snd.play(e.n > 2 ? 'paw' : 'boom'); }
    else if (e.k === 'toss') { add({k: 'n', x: e.x, y: -128, s2: '콩이 인형, 커져라!', c: '#ffe07a', z: 20, d: 1.1}); FX.sparks(e.x + 20, -110, 14, ['#ffd23e', '#fff'], 300); Snd.play('up'); }
    else if (e.k === 'doll') { shk(22); F0('#ffe9b0', .55); add({k: 'ck', x: e.x, y: 6, r: 150, d: 1.4}); [0, 1].forEach(i => add({k: 'rg', x: e.x, y: 4, r: 170 + i * 60, c: i ? '#ffb86a' : '#fff0b0', w: 14, d: .5 + i * .2, sy: .3})); FX.smoke(e.x, 0, 16, '#f6e2c0', 60, 170); FX.debris(e.x, 0, 14, ['#ffd23e', '#ffb0c0', '#fff'], 420); add({k: 'n', x: e.x, y: -190, s2: '쿵!', c: '#ffd23e', z: 34, d: 1}); Snd.play('paw'); }
    else if (e.k === 'melon') { for (let i = 0; i < 16; i++) add({k: 'sk', x: e.x + Math.random() * 90 - 45, y: -10, vx: 0, vy: -90 - Math.random() * 130, c: i % 2 ? '#ff7a7f' : '#8fe07a', d: 1, g: -20, w: 4}); add({k: 'n', x: e.x, y: -130, s2: '수박 힘!', c: '#ff9aa0', z: 22, d: 1.1}); }
    else if (e.k === 'duo') { banner = {t: 1.6, s: '형제 합동기 쌍발차기!', r: 1}; F0('#ffffff', .6); FX.slow = .5; Snd.play('boss'); for (let i = 0; i < 20; i++) add({k: 'gl', x: e.x + Math.random() * 160 - 80, y: -Math.random() * 120, r: 30, c: i % 2 ? '#ff7a4a' : '#5ab4ff', d: .5 + Math.random() * .4}); }
    else if (e.k === 'duohit') { const W = vw(); F0('#fff', 1); shk(34); FX.slow = .8; Snd.play('paw'); Snd.play('boom'); for (let i = 0; i < 7; i++) { const X = cam + W * (i + .5) / 7; FX.boom(X, -40 - (i % 2) * 40, 80, i % 2 ? undefined : ['#fff', '#bfe4ff', '#5ab4ff', '#cfe0f0']); add({k: 'ck', x: X, y: 8, r: 110, d: 1.3}); } add({k: 'rg', x: cam + W / 2, y: -60, r: W, c: '#fff', w: 26, d: .6, sy: .5}); FX.confetti(cam + W / 2, -90, 40, 620); }
    else if (e.k === 'wave') banner = {t: 1.3, s: e.n + '번째 물결'};
    else if (e.k === 'paw') { D.pw++; pawFx = {t: 0, x1: e.x + 90, x2: Math.min(e.x2, B.ex), hit: 0}; Snd.play('paw'); FX.slow = .35; }
    else if (e.k === 'up') { add({k: 'gl', x: B.cx - 34, y: -90, r: 130, c: '#ff9ab8', d: .5}); FX.sparks(B.cx - 34, -120, 18, ['#ffb0c8', '#fff', '#ffd23e'], 260); }
    else if (e.k === 'over') over(e.r);
  }
  B.ev.length = 0; for (const f of B.foes) if (!D.seen[f.s.id]) D.seen[f.s.id] = 1;
}
const F0 = (c, v) => { FX.fc = c; FX.flash = Math.max(FX.flash, v); };
const drops = (e, x, y, x2, y2, n, c, r) => { for (let i = 0; i < n; i++) add({k: 'dr', x, y, x2: x2 + Math.random() * 44 - 22, y2: y2 + Math.random() * 24 - 12, d: .2 + i * .02, r: r * (.6 + Math.random() * .6), c}); };
function shot(e) {
  const y1 = yOf(e.fly) - 32, y2 = yOf(e.tf) - 32, d = e.dir, X = e.x2, ev = e.ev || 0, L = (t, f) => setTimeout(() => { if (B && !paused) f(); }, t / D.spd);
  switch (e.id) {
    case 'soldier': FX.slash(e.x + 30, y2, 26, ev > 1 ? '#c79aff' : ev ? '#8fd0ff' : '#ffe9a0', 0, d); break;
    case 'loaf': add({k: 'rg', x: e.x + 30, y: -20, r: 34, c: '#ffe0a0', w: 6, d: .25, sy: 1}); FX.debris(e.x + 26, -24, 4, ['#f4d29a', '#c98544'], 130); break;
    case 'claw': for (let i = 0; i < 3; i++) FX.slash(e.x + 34, y2 - 10 + i * 9, 30 - i * 3, ev > 1 ? '#d8a8ff' : ev ? '#ffe680' : '#cfeaff', -.2 + i * .2, d); break;
    case 'box': FX.muzzle(e.x + 56, -72, 1, '#ffb02e', 16); add({k: 'arc', x: e.x + 56, y: -72, x2: X, y2: y2, h: 16, d: .13, c: '#ffcf5a', r: 7}); L(130, () => FX.boom(X, y2 + 6, 42)); shk(4); Snd.play('shot'); break;
    case 'snipe': FX.muzzle(e.x + 62, -24, 1, '#8fffb0', 14); add({k: 'bm', x: e.x + 62, y: -24, x2: X, y2, d: .2, c: ev > 1 ? '#ffd23e' : '#7dff9a', w: 3.4}); FX.hit(X, y2, '#a8ffb0', 1); FX.smoke(X, y2, 3, '#9fe08a', 16, 40); Snd.play('shot'); break;
    case 'balloon': add({k: 'arc', x: e.x + 10, y: -70, x2: e.x + 34, y2: e.tf ? y2 : -10, h: 6, d: .16, c: '#ff9ac0', r: 8}); L(160, () => { FX.boom(e.x + 34, e.tf ? y2 : -14, 46, ['#fff0f6', '#ff9ac0', '#ff5a90', '#a86a8a']); }); Snd.play('shot'); break;
    case 'laser': (ev ? [-6, 6] : [0]).forEach(k => add({k: 'bm', x: e.x + 40, y: -22 + k, x2: e.x + e.rng, y2: (e.tf ? y2 : -26) + k, d: .36, c: '#ff2e5a', w: 7})); FX.sparks(X, y2, 14, ['#ff6a8a', '#fff'], 320); shk(3); Snd.play('laser'); break;
    case 'ice': drops(e, e.x + 26, -44, X, y2, 9, '#c8f4ff', 7); L(150, () => { add({k: 'gl', x: X, y: y2, r: 100, c: '#8fe4ff', d: .4}); add({k: 'rg', x: X, y: 2, r: 78, c: '#d8f8ff', w: 8, d: .5, sy: .3}); for (let i = 0; i < 9; i++) add({k: 'ic', x: X - 58 + i * 14, y: 6 + (i % 3) * 3, r: 20 + Math.random() * 18, w: (i - 4) * .1, c: i % 2 ? '#a8e8ff' : '#6fc8f4', d: .8}); FX.sparks(X, y2, 12, ['#fff', '#a8ecff'], 240); }); Snd.play('laser'); break;
    case 'ninja': { const c = ev > 1 ? '#ff8a6a' : '#b99aff'; FX.slash(e.x + 42, y2, 44, c, -.3, d); L(60, () => FX.slash(e.x + 46, y2, 40, '#fff', .7, d)); add({k: 'bm', x: e.x - 20, y: y2 + 24, x2: e.x + 90, y2: y2 - 28, d: .16, c, w: 2.6}); add({k: 'bm', x: e.x - 20, y: y2 - 24, x2: e.x + 90, y2: y2 + 26, d: .2, c, w: 2.6}); const u = Art.sprite('ninja', false, ev, 'atk', .7, 2); for (let i = 1; i < 4; i++) add({k: 'im', im: u.c, x: e.x - i * 22 - u.w / 2, y: -u.oy, w: u.w, h: u.h, d: .14 + i * .05}); break; }
    case 'fat': add({k: 'rg', x: e.x + 50, y: 4, r: 100, c: '#ffe0a0', w: 12, d: .4, sy: .3}); add({k: 'ck', x: e.x + 56, y: 4, r: 74, d: .7}); FX.smoke(e.x + 50, 0, 8, '#ead8c0', 34, 90); FX.hit(X, y2, '#ffb02e', 1); shk(9); Snd.play('boom'); break;
    case 'tower': FX.muzzle(e.x + 44, -128, 1, '#ff9a2e', 30); FX.smoke(e.x + 44, -128, 8, '#d8ccd0', 34, 70); add({k: 'arc', x: e.x + 48, y: -130, x2: X, y2: -10, h: 130, d: .7, c: '#ff8a3c', r: 12, tc: '#ff9a5a'}); shk(7); Snd.play('boom'); break;
    case 'rocket': for (let i = 0; i < 3; i++) add({k: 'arc', x: e.x + 50, y: y1, x2: X - 30 + i * 30, y2: y2, h: 20 + i * 20, d: .16 + i * .05, c: '#ffb02e', r: 7, tc: '#ff8a5a'}); L(180, () => { FX.boom(X, y2, 66, ['#fff', '#8fe4ff', '#5a8aff', '#5a5a80']); FX.boom(X - 34, y2 + 10, 40); }); shk(7); Snd.play('boom'); break;
    case 'general': { const c = ['#ffe36e', '#8ff4ff', '#ffb05a'][ev]; FX.slash(e.x + 40, -56, 100, c, -.1, d); L(50, () => FX.slash(e.x + 56, -50, 84, '#fff', .3, d)); add({k: 'gl', x: e.x + 80, y: -50, r: 150, c, d: .3}); for (let i = 0; i < 4; i++) add({k: 'bt', x: e.x + 70 + i * 26, y: -240, x2: e.x + 60 + i * 28, y2: 4, c, w: 4, d: .22 + i * .04, j: 34}); add({k: 'ck', x: e.x + 100, y: 4, r: 90, d: .8}); FX.sparks(e.x + 90, -30, 20, [c, '#fff'], 420); shk(10); Snd.play('boom'); break; }
    case 'bomb': case 'alarm': FX.boom(e.x, -26, 96); FX.sparks(e.x, -30, 24, ['#fff', '#ffd23e', '#ff6a3c'], 560); F0('#ffe9b0', .25); shk(12); break;
    case 'medic': add({k: 'gl', x: e.x, y: -40, r: 90, c: '#9aff9a', d: .5}); add({k: 'rg', x: e.x, y: 2, r: 140, c: '#b8ffb0', w: 6, d: .6, sy: .25}); break;
    case 'crow': case 'bee': case 'hog': case 'crab': FX.slash(e.x - 26, y2, 22, '#ffd0a0', 0, d); break;
    case 'mouse': case 'cuke': FX.slash(e.x - 26, y2, 20, '#fff0c0', 0, d); break;
    case 'raccoon': FX.slash(e.x - 34, y2, 34, '#ffc08a', 0, d); break;
    case 'spray': drops(e, e.x - 26, -62, X, y2, 8, '#6fd0ff', 5); Snd.play('shot'); break;
    case 'tub': FX.muzzle(e.x - 78, -92, -1, '#bfeaff', 26); drops(e, e.x - 84, -92, X, y2, 22, '#e6fbff', 11); L(200, () => { add({k: 'rg', x: X, y: 0, r: 90, c: '#bfeaff', w: 9, d: .5, sy: .35}); FX.smoke(X, -10, 9, '#e6fbff', 34, 90); }); shk(5); Snd.play('boom'); break;
    case 'dryer': for (let i = 0; i < 2; i++) add({k: 'gs', x: e.x - 36, y: -54 + i * 18, x2: e.x - e.rng, d: .4 + i * .1, c: '#ff8a4c'}); FX.sparks(e.x - 50, -48, 10, ['#ffb35a', '#ff6a3c'], 330, Math.PI, 0); break;
    case 'needle': add({k: 'bm', x: e.x - 30, y: -40, x2: X, y2, d: .14, c: '#8ffff0', w: 3}); FX.hit(X, y2, '#ff8ab0', 1); break;
    case 'drone': FX.slash(X + 14, y2, 30, '#dff0ff', 0, d); add({k: 'bt', x: e.x - 16, y: y1, x2: X, y2, c: '#ff6a6a', w: 3, d: .16}); break;
    case 'lemon': add({k: 'arc', x: e.x - 20, y: -46, x2: X, y2: -14, h: 60, d: .26, c: '#ffe836', r: 8, tc: '#fff07a'}); L(260, () => { add({k: 'gl', x: X, y: -16, r: 80, c: '#fff04a', d: .3}); add({k: 'rg', x: X, y: 0, r: 50, c: '#fff48a', w: 6, d: .4, sy: .3}); FX.sparks(X, -16, 14, ['#ffe836', '#fff'], 260); }); break;
    case 'onion': FX.smoke(e.x - 40, -26, 10, '#c98ae0', 36, 60); FX.smoke(X, -26, 6, '#d9a8ee', 30, 50); break;
    case 'jelly': for (let i = 0; i < 3; i++) add({k: 'bt', x: e.x - 10, y: y1 + 10, x2: X + i * 12 - 12, y2, c: '#ffe36e', w: 3.4, d: .24}); add({k: 'gl', x: X, y: y2, r: 60, c: '#ffe36e', d: .22}); Snd.play('laser'); break;
    case 'dog': for (let i = 0; i < 3; i++) L(i * 70, () => add({k: 'rg', x: e.x - 70 - i * 20, y: -84, r: 110, c: '#ffe0a0', w: 9, d: .35, sy: .9})); shk(6); Snd.play('boss'); break;
    case 'snow': add({k: 'arc', x: e.x - 40, y: -96, x2: X, y2: -14, h: 70, d: .3, c: '#eaf8ff', r: 17, tc: '#fff'}); L(300, () => { FX.boom(X, -14, 56, ['#fff', '#bfeaff', '#7fc8f8', '#c8dcf0']); for (let i = 0; i < 7; i++) add({k: 'ic', x: X - 48 + i * 16, y: 6, r: 18 + Math.random() * 16, w: (i - 3) * .12, c: '#a8e4ff', d: .9}); shk(8); }); Snd.play('boom'); break;
    case 'puffer': for (let i = 0; i < 12; i++) add({k: 'bm', x: e.x - 30, y: y1 - 10 + i * 3, x2: X + i * 12 - 66, y2: y2 - 20 + (i % 4) * 14, d: .2, c: '#ffd27a', w: 2.2}); FX.hit(X, y2, '#ffd27a', 1); shk(4); Snd.play('shot'); break;
    case 'vac': for (let i = 0; i < 4; i++) add({k: 'gs', x: e.x - e.rng - 40, y: -50 + i * 16, x2: e.x - 80, d: .42 + i * .05, c: '#c8a8ff'}); add({k: 'gl', x: e.x - 80, y: -20, r: 130, c: '#b07aff', d: .4}); FX.sparks(X, -20, 18, ['#e0ccff', '#fff'], 340, 0, 0); shk(9); Snd.play('boom'); break;
    case 'octo': for (let i = 0; i < 3; i++) FX.hit(X - 24 + i * 24, y2 + i * 6, '#ff8a7a', 1); add({k: 'rg', x: X, y: 4, r: 60, c: '#ffb0a0', w: 7, d: .3, sy: .3}); shk(4); Snd.play('hit'); break;
    case 'scoop': case 'choco': case 'scare': case 'carrier': add({k: 'rg', x: X, y: 4, r: 100, c: '#ffe0a0', w: 12, d: .4, sy: .3}); add({k: 'ck', x: X, y: 4, r: 84, d: .8}); FX.smoke(X, 0, 9, e.id === 'choco' ? '#b88a6a' : '#e8d4b0', 36, 100); FX.debris(X, -6, 10, e.id === 'choco' ? ['#7c4526', '#ffb4d2'] : ['#e8c88a', '#c9a060'], 300); shk(10); Snd.play('boom'); break;
  }
}
const T0 = performance.now(); let lastT = T0;
function text(s, x, y, sz, col, w) { cx.font = `${sz}px Jua,sans-serif`; cx.textAlign = 'center'; cx.lineWidth = w || sz * .26; cx.strokeStyle = Art.INK; cx.strokeText(s, x, y); cx.fillStyle = col; cx.fillText(s, x, y); }
function bar(x, y, w, h, p, col) { Art.rr(cx, x - w / 2 - 2, y - 2, w + 4, h + 4, h / 2 + 2, Art.INK, 0); if (p > 0) Art.rr(cx, x - w / 2, y, Math.max(h, w * p), h, h / 2, col, 0); }
let dtD = 0, mapCat = null;
function drawUnit(u, T, sc) {
  const s = u.s, foe = u.dir < 0, fr = Math.min(1, acc * 30), X0 = u.x, ta = u.anim + (u.stun > 0 ? T % 1e3 : acc); if (u.px !== undefined) u.x = u.px + (u.x - u.px) * fr; let an = 'idle', t = ta * (s.fly ? .9 : .5), y = yOf(s.fly) + (u.z - 2) * 3.4, lean = 0, sqz = 0; u.age = Math.min(1, (u.age || 0) + dtD * 3.4);
  if (u.st === 'walk') { an = 'walk'; t = ta * Math.max(.8, Math.min(2.2, s.spd / (s.boss ? 44 : 31))); lean = .035; } else if (u.st === 'wind') { an = 'atk'; t = Math.min(.64, (u.t + acc) / s.wind * .64); lean = -.05 * Math.min(1, t * 2.4); } else if (u.af > 0) { an = 'atk'; t = Math.min(.995, .66 + (1 - (u.af - acc) / AF) * .34); lean = .07 * Math.max(0, 1 - (t - .66) * 5); } else if (u.st === 'kb') { an = 'kb'; t = Math.min(.99, (u.t + acc) / .5); { const q = Math.min(1, t / .72), h = s.boss ? 22 : 36; y -= q < 1 ? Math.sin(q * Math.PI) * h : Math.sin((t - .72) / .28 * Math.PI) * h * .2; lean = -.3 * Math.sin(Math.min(1, t * 1.15) * Math.PI); sqz = t > .72 ? Math.sin((t - .72) / .28 * Math.PI) * .12 : 0; } }
  const p = Art.sprite(s.id, foe, s.ev, an, t, sc);
  cx.fillStyle = 'rgba(58,34,51,.2)'; cx.beginPath(); cx.ellipse(u.x, (u.z - 2) * 3.4 + 2, s.boss || s.id === 'fat' || s.id === 'tower' ? 52 : 20, 5, 0, 0, 7); cx.fill();
  if (s.boss || s.ev > 1 || s.id === 'general') { cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = .34 + Math.sin(T * 5) * .12; const r = s.boss ? 100 : s.id === 'general' ? 74 : 40; cx.drawImage(FX.glow(s.boss ? '#ff3a4a' : '#ffc23e'), u.x - r, (s.fly ? y : 0) - r * .34, r * 2, r * .68); cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over'; }
  if (u.st === 'wind' && (s.blast || s.boss || s.id === 'laser' || s.id === 'general')) { const q = u.t / s.wind, X = u.x + u.dir * (s.boss ? 50 : 40), Y = y - (s.blast ? 124 : s.boss ? 60 : s.id === 'general' ? 80 : 22); cx.globalCompositeOperation = 'lighter'; const r = 12 + q * (s.boss ? 70 : 34); cx.globalAlpha = q * .9; cx.drawImage(FX.glow(s.boss ? '#ff6a4a' : s.id === 'laser' ? '#ff3a6a' : '#ffe07a'), X - r, Y - r, r * 2, r * 2); cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over'; }
  u.ln = (u.ln || 0) + (lean - (u.ln || 0)) * Math.min(1, dtD * 14); u.sq = (u.sq || 0) + ((u.hit > 0 ? .1 : 0) + sqz - (u.sq || 0)) * Math.min(1, dtD * 22); const g0 = 1 - Math.pow(1 - u.age, 3), pop = u.age < 1 ? g0 * (1 + Math.sin(u.age * Math.PI) * .14) : 1, sx = (1 + u.sq) * pop, sy = (1 - u.sq * .8) * pop; cx.save(); cx.translate(u.x, y); cx.rotate(u.ln * u.dir); cx.scale(sx, sy); cx.drawImage(p.c, -p.ox, -p.oy, p.w, p.h); if (u.hit > 0) { cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = Math.min(.75, u.hit * 6); cx.drawImage(p.c, -p.ox, -p.oy, p.w, p.h); } cx.restore();
  if (u.stun > 0) { [0, 1, 2].forEach(i => { const a = T * 5 + i * 2.1; Art.star(cx, u.x + Math.cos(a) * 20, y - (Art.BIG[s.id] || 72) - 4 + Math.sin(a) * 6, 5, '#ffd23e', 1); }); }
  if (u.slow > 0) { cx.globalAlpha = .8; [0, 1, 2].forEach(i => { const a = T * 4 + i * 2.1; Art.star(cx, u.x + Math.cos(a) * 18, y - (Art.BIG[s.id] || 72) + Math.sin(a) * 5, 4, '#ff8fa8', 1); }); cx.globalAlpha = 1; }
  if (u.hp < u.hpm) bar(u.x, y - (Art.BIG[s.id] || 76) - 8, s.boss ? 90 : 34, s.boss ? 7 : 4, u.hp / u.hpm, foe ? '#ef4f45' : '#7fd04d'); u.x = X0;
}
function draw(dt, T, real) {
  follow(dt);
  const k = S * zoom * dpr, gy = (ch / (S * zoom)) - GH; cx.setTransform(k, 0, 0, k, 0, 0);
  if (sh > 0) { cx.translate((Math.random() - .5) * sh, (Math.random() - .5) * sh * .6); sh = Math.max(0, sh - dt * 34); }
  dtD = dt; const W = vw(), H = ch / (S * zoom); cx.lineJoin = cx.lineCap = 'round'; Art.scenery(cx, B.st.w, W + 8, H + 8, gy, cam, T); cx.translate(-cam, gy + 24);
  hitC = Math.max(0, hitC - dt); hitF = Math.max(0, hitF - dt);
  cx.save(); cx.translate(B.cx - 34, 0); Art.catBase(cx, hitC, T); cx.restore(); bar(B.cx - 34, -192, 92, 9, B.hp / B.hpMax, '#7fd04d'); text(num(B.hp), B.cx - 34, -198, 15, '#fff');
  if (!B.endless) { cx.save(); cx.translate(B.ex + 34, 0); Art.foeBase(cx, B.st.w, hitF, T, B.ehp / B.ehpMax); cx.restore(); bar(B.ex + 34, -192, 92, 9, B.ehp / B.ehpMax, '#ef4f45'); text(num(B.ehp), B.ex + 34, -198, 15, '#fff'); }
  const sc = Math.min(2.5, Math.ceil(k * 2) / 2), all = [...B.foes, ...B.cats].sort((a, b) => a.z - b.z || a.id - b.id); for (const u of all) if (u.x > cam - 130 && u.x < cam + W + 190) drawUnit(u, T, sc);
  drawRuns(dt, T, sc); for (const a of B.acts) drawHero(a, T, sc, dt);
  FX.draw(cx, dt, text); for (const q of says) { q.t -= dt; if (q.t > 0) bubble(q); } says = says.filter(q => q.t > 0);
  if (pawFx) { const p = pawFx; p.t += dt; if (!p.hit && p.t > .1) { p.hit = 1; const n = Math.max(2, Math.round((p.x2 - p.x1) / 190)); shk(24); F0('#fff2d0', .75); for (let i = 0; i <= n; i++) { const X = p.x1 + (p.x2 - p.x1) * i / n; add({k: 'ck', x: X, y: 8, r: 120, d: 1.2}); add({k: 'rg', x: X, y: 6, r: 170, c: '#fff0b0', w: 16, d: .55, sy: .28}); add({k: 'gl', x: X, y: -20, r: 190, c: '#ffd27a', d: .35}); FX.smoke(X, 0, 8, '#f0dcc0', 46, 150); FX.debris(X, 0, 9, ['#ffd23e', '#ff9ab0', '#c9a27a'], 420); } } const n = Math.max(2, Math.round((p.x2 - p.x1) / 190)); for (let i = 0; i <= n; i++) { const q = p.t - i * .05; if (q < 0) continue; const y = q < .1 ? -520 * (1 - q / .1) : q < .4 ? 0 : -(q - .4) * 1500; if (y > -700) Art.giantPaw(cx, p.x1 + (p.x2 - p.x1) * i / n, y - 8, 1.05); } if (p.t > 1.4) pawFx = null; }
  cx.setTransform(dpr, 0, 0, dpr, 0, 0); if (FX.flash > 0) { cx.globalAlpha = Math.min(.85, FX.flash); cx.fillStyle = FX.fc; cx.fillRect(0, 0, cw, ch); cx.globalAlpha = 1; FX.flash -= dt * 2.6; }
  if (B.hp < B.hpMax * .35 && !B.over) { const g = cx.createRadialGradient(cw / 2, ch / 2, Math.min(cw, ch) * .35, cw / 2, ch / 2, Math.max(cw, ch) * .72); g.addColorStop(0, 'rgba(255,40,40,0)'); g.addColorStop(1, `rgba(255,40,40,${.3 + Math.sin(T * 6) * .14})`); cx.fillStyle = g; cx.fillRect(0, 0, cw, ch); }
  if (comboT > 0) { comboT -= dt; if (combo > 2) { const z = 1 + Math.max(0, comboT - 1.35) * 2; cx.save(); cx.translate(cw - 74, 92); cx.rotate(-.08); cx.scale(z, z); cx.globalAlpha = Math.min(1, comboT * 2); text(combo + '연속!', 0, 0, 25, combo > 19 ? '#ff7a5a' : combo > 9 ? '#ffb03a' : '#ffe36e'); cx.restore(); } } else combo = 0;
  // 작은 지도
  cx.setTransform(dpr, 0, 0, dpr, 0, 0); const mw = Math.min(260, cw * .56), mx = (cw - mw) / 2, my = cw < 621 ? 67 : 17, m = x => mx + x / B.len * mw; Art.rr(cx, mx - 6, my - 2, mw + 12, 17, 9, '#6a3f38', 0); Art.rr(cx, mx - 4, my, mw + 8, 13, 7, '#fffaf0', 0); Art.rr(cx, m(Math.max(0, cam)), my + 1, Math.min(mw, vw() / B.len * mw), 11, 6, '#ffd3dc', 0); for (const u of B.cats) Art.el(cx, m(u.x), my + 6.5, 3, 3, '#4da44e', 0); for (const u of B.foes) Art.el(cx, m(u.x), my + 6.5, u.s.boss ? 5 : 2.6, u.s.boss ? 5 : 2.6, '#e2474f', 0); if (!mapCat && D.coat) { mapCat = document.createElement('canvas'); mapCat.width = mapCat.height = 72; if (!(window.M3 && M3.head(mapCat, D.coat))) { const q = mapCat.getContext('2d'); q.scale(1.2, 1.2); Art.head(q, 30, 32, 19, D.coat, ''); } } cx.drawImage(mapCat, mx - 25, my - 8, 28, 28);
  if (banner) { { const b = real * (1 + (D.spd - 1) * .35); banner.t -= b; banner.a = (banner.a || 0) + b; } const a = Math.min(1, banner.t * 4); if (a <= 0) banner = null; else {
    const q = Math.min(1, banner.a / .3), z = 1 + 2.2 * Math.pow(q - 1, 3) + 1.2 * Math.pow(q - 1, 2), sz = Math.min(30, (cw - 104) / banner.s.length * 1.12), h = sz * 1.72; cx.save(); cx.translate(cw / 2, Math.max(ch * .36, cw < 621 ? 216 : 118)); cx.scale(z, z); cx.globalAlpha = a; cx.font = `${sz}px Jua,sans-serif`; const w = cx.measureText(banner.s).width / 2 + 26, C = banner.r ? ['#f4617f', '#b93c5a'] : ['#ffab4a', '#c4731c'];
    [-1, 1].forEach(d => { cx.beginPath(); cx.moveTo(d * (w - 12), -h / 2 + 8); cx.lineTo(d * (w + 22), -h / 2 + 8); cx.lineTo(d * (w + 11), 8); cx.lineTo(d * (w + 22), h / 2 + 8); cx.lineTo(d * (w - 12), h / 2 + 8); cx.closePath(); cx.fillStyle = C[1]; cx.fill(); }); Art.rr(cx, -w, -h / 2, w * 2, h, 13, C[0], 0); Art.rr(cx, -w + 5, -h / 2 + 4, w * 2 - 10, 5, 3, 'rgba(255,255,255,.4)', 0); cx.strokeStyle = 'rgba(255,255,255,.75)'; cx.lineWidth = 2; cx.setLineDash([7, 6]); cx.beginPath(); cx.roundRect(-w + 5, -h / 2 + 5, w * 2 - 10, h - 10, 9); cx.stroke(); cx.setLineDash([]); cx.textAlign = 'center'; cx.lineJoin = 'round'; cx.lineWidth = sz * .2; cx.strokeStyle = C[1]; cx.strokeText(banner.s, 0, sz * .35); cx.fillStyle = '#fff'; cx.fillText(banner.s, 0, sz * .35); cx.restore(); } }
}
let GT = 0;
/* 필살기를 쓰는 동안 카메라가 태권 형제를 따라간다 */
function chase(dt) {
  const A = B.acts.filter(q => q.st !== 'wait' && (q.st !== 'bye' || q.gx !== undefined)), a = A[A.length - 1]; if (!a) return false;
  const at = q => q.px === undefined ? q.x : q.px + (q.x - q.px) * Math.min(1, acc * 30), x = at(a), W = vw();
  const c = a.gx !== undefined || a.st === 'duo' ? duoX(a) + W * .31 : A.length > 1 && Math.abs(at(A[0]) - x) < W * .66 ? (at(A[0]) + x) / 2 : a.st === 'toss' || a.st === 'doll' ? (x + (a.tx || x)) / 2 : x + W * (a.st === 'run' ? .16 : .12);
  cam += (c - W / 2 - cam) * (1 - Math.exp(-dt * 11)); clampCam(); return true;
}
function follow(dt) {
  if (hold > 0) { hold -= dt / (B.over ? 1 : D.spd); return; } if (chase(dt)) return; let f = B.cx; for (const c of B.cats) f = Math.max(f, c.x); for (const a of B.acts) f = Math.max(f, a.x); let e = B.ex; for (const q of B.foes) e = Math.min(e, q.x);
  const near = B.foes.length && e < f + 420 ? (f + e) / 2 : f + 60; cam += (near - vw() * .5 - cam) * (1 - Math.exp(-dt * 2.2)); clampCam();
}
function over(r) {
  tip(''); const n = opt.stage, d = opt.d || 0, id = `${d}-${n}`, st = B.stars(); let h, got; D.kill += B.kills;
  if (B.endless) { got = Math.round((B.wave * B.wave * 2.2 + B.wave * 40) * Math.max(1, curFish() / 1500)); const nb = B.wave > D.best; if (nb) D.best = B.wave; h = `<div class="rib">방어전 종료</div><canvas class="hero" data-c="general" data-a="atk"></canvas><h2>${B.wave}번째 물결</h2><p>${nb ? '최고 기록이에요!<br>' : ''}쓰러뜨린 적 ${B.kills}마리</p>`; }
  else if (r > 0) {
    const s = stage(n, d), first = !D.stars[id]; got = Math.round(s.fish * (first ? 1 : .4)); D.stars[id] = Math.max(D.stars[id] || 0, st); const was = D.clr[d]; D.clr[d] = Math.max(was, n + 1); D.tut = 1; if (n % 10 === 9 && was < n + 1 && n < NS - 1) D.w = Math.floor((n + 1) / 10);
    const nh = syncHero(), nw = d === 0 && was < n + 1 && Object.keys(CATS).find(k => CATS[k].unlock === n + 1);
    h = `<div class="rib win">작전 성공!</div><div class="sbig">${stars(st)}</div><canvas class="hero" data-c="${nh || nw || 'general'}"></canvas><p>${nh ? `<b>${HERO[nh].n}</b>이 콩이를 도우러 왔어요!<br>` : ''}${nw ? `<b>${nm(nw, startLv(nw))}</b>을(를) 영입할 수 있어요<br>` : ''}${Math.round(B.t)}초, 본부 체력 ${Math.round(B.hp / B.hpMax * 100)}%${n === NS - 1 && was < NS ? `<br><b>${d < 3 ? DIFF[d + 1].n + ' 난이도가 열렸어요!' : '모든 츄르를 되찾았어요. 콩이 만세!'}</b>` : ''}</p>`;
  } else { got = Math.round(stage(n, d).fish * .35 * (.3 + .7 * (1 - B.ehp / B.ehpMax))); h = '<div class="rib los">후퇴!</div><canvas class="hero" data-c="soldier" data-a="kb"></canvas><p>고양이를 강화하거나 부대를 바꿔 다시 도전하세요</p>'; }
  D.fish += got; save(); setTimeout(() => {
    if (scr !== 'war') return; Snd.play(r > 0 ? 'win' : 'lose'); const nx = r > 0 && n < NS - 1;
    modal(h + `<div class="got">${svg('fish')}<b data-p="+">+${num(got)}</b></div><div class="btns"><button id="oa">부대로</button><button id="or">다시</button>${nx ? '<button id="on" class="pri">다음 작전</button>' : '<button id="om" class="pri">지도로</button>'}</div>`); pics($('box')); roll($('box').querySelector('.got b'), 0, got, 900); if (r > 0) for (let i = 0; i < 26; i++) { const c = document.createElement('i'); c.className = 'cf'; c.style.cssText = `left:${Math.random() * 100}%;background:${['#ff9db0', '#ffd45e', '#9fdcf5', '#a8e59a', '#d3b4f5'][i % 5]};animation-delay:${(Math.random() * -2.6).toFixed(2)}s;animation-duration:${(2.2 + Math.random() * 1.6).toFixed(2)}s`; $('modal').append(c); }
    $('oa').onclick = () => { tap(); B = null; hub('army'); }; $('or').onclick = () => { tap(); start(opt); }; if (nx) $('on').onclick = () => { tap(); start({stage: n + 1, d}); }; else $('om').onclick = () => { tap(); if (n === NS - 1 && r > 0 && d < 3) { D.d = d + 1; D.w = Math.min(9, Math.floor(D.clr[d + 1] / 10)); save(); } B = null; hub('map'); };
  }, 1300);
  if (r > 0) { FX.boom(B.ex + 20, -70, 120); for (let i = 1; i < 7; i++) setTimeout(() => { if (!B) return; if (i < 4) FX.boom(B.ex + Math.random() * 80 - 20, -30 - Math.random() * 100, 60); FX.firework(cam + vw() * Math.random(), -160 - Math.random() * 130, ['#ff7a9a', '#ffd23e', '#7de0ff', '#a8f08a', '#c79aff'][i % 5]); FX.confetti(cam + vw() * i / 7, -20, 16, 520); Snd.play('boom'); }, i * 190); F0('#fff', .9); FX.slow = .9; sh = 26; Snd.play('paw'); } else { FX.boom(B.cx - 24, -70, 110); FX.boom(B.cx, -30, 70); F0('#ff4a3a', .6); FX.slow = .8; sh = 24; Snd.play('boom'); }
}
/* 처음 화면 그림 */
function drawTitle(T) {
  const c = $('tcv'), x = c.getContext('2d'), W = c.clientWidth, H = c.clientHeight; if (!W) return; const s = Math.max(.72, Math.min(1.8, Math.min(W / (H > W * 1.2 ? 430 : 560), H / 400))), k = s * dpr; x.setTransform(k, 0, 0, k, 0, 0); const w = W / s, h = H / s, tall = H > W * 1.2, gy = h - (tall ? h * .37 : Math.max(118, h * .27)); Art.scenery(x, 0, w, h, gy, T * 14, T); x.lineCap = x.lineJoin = 'round';
  const n = tall ? w * .82 : Math.max(430, Math.min(w, 860)), U = [['balloon', -.36, -150, .95], ['rocket', .36, -140, .95], ['tower', -.31, 0, 1.05], ['fat', .3, 4, 1.05], ['ninja', -.2, 14, 1.1], ['ice', .17, 16, 1.1], ['general', 0, 34, 1.75], ['loaf', -.41, 42, 1.1], ['box', -.21, 52, 1.25], ['medic', .42, 44, 1.1], ['soldier', .22, 58, 1.3]];
  x.fillStyle = Art.rg(x, w / 2, gy - 30, 10, 220, 'rgba(255,255,230,.75)', 'rgba(255,255,230,0)'); x.fillRect(w / 2 - 220, gy - 250, 440, 440);
  const sy = $('say'); if (!sy.hidden) { sy.style.left = W / 2 + (tall ? 0 : Math.max(196, 150 * s)) + 'px'; sy.style.top = (gy - (tall ? 176 : 122)) * s + 'px'; }
  U.forEach((q, i) => { const p = Art.sprite(q[0], false, 0, q[0] === 'general' || q[0] === 'loaf' || q[0] === 'box' ? 'idle' : 'walk', T * (q[0] === 'general' ? .6 : 1) + i * .17, Math.min(3, Math.ceil(k * q[3] * 2) / 2)), bx = w / 2 + q[1] * n, by = gy + 22 + q[2] * .8 + (q[2] < -99 ? Math.sin(T + i) * 6 : 0); if (q[2] > -99) { x.fillStyle = 'rgba(90,40,50,.18)'; x.beginPath(); x.ellipse(bx, by, 34 * q[3], 6, 0, 0, 7); x.fill(); } x.save(); x.translate(bx, by); x.scale(q[3], q[3]); x.drawImage(p.c, -p.ox, -p.oy, p.w, p.h); x.restore(); });
}
function loop(now) {
  Art.frame(); const dt = Math.min(.05, (now - lastT) / 1000), T = (now - T0) / 1000; lastT = now;
  if (scr === 'title') drawTitle(T);
  else if (scr === 'war' && B) {
    if (!paused) { acc += dt * (B.over ? 1 : D.spd) * (FX.slow > 0 ? .22 : 1); FX.slow = Math.max(0, FX.slow - dt * D.spd); let g = 0; while (acc >= 1 / 30 && g++ < 6) { acc -= 1 / 30; if (autoOn && (autoT += 1 / 30) > .27) { autoT = 0; auto(B); } B.step(1 / 30); } if (g >= 6) acc = 0; events(); }
    // 연출도 전투와 같은 시계를 쓴다 (배속, 느린 동작 모두)
    if (B) { const v = paused ? 0 : dt * (B.over ? 1 : D.spd) * (FX.slow > 0 ? .5 : 1); GT += v; draw(v, GT, paused ? 0 : dt); hud(); }
  }
  if (scr === 'war') Art.warmStep(paused ? 12 : 5);
  if (!$('modal').hidden && window.M3 && now - heroT > 30) { heroT = now; const h = $('box').querySelector('canvas.hero'); if (h) { const id = h.dataset.c || h.dataset.f, foe = !!h.dataset.f, a = h.dataset.a, q = (T * .9) % 4.4, an = a === 'kb' ? 'kb' : a === 'atk' ? 'atk' : q < 3.4 ? 'walk' : 'atk', t = an === 'atk' ? (a === 'atk' ? (T * .8) % 1 : Math.min(1, q - 3.4)) : an === 'kb' ? .5 : (T * 1.1) % 1; if (drag === null) { spin *= .93; hy += spin; } Art.portrait(h, id, foe, foe ? 0 : h.dataset.e ? +h.dataset.e : evOf(D.lv[id] || 1), an, t, (foe ? -.4 : .4) + Math.sin(T * .7) * .35 + hy); } }
  requestAnimationFrame(loop);
}
/* 창 속 3D 모델은 손가락으로 돌려 볼 수 있다 */
let heroT = 0, hy = 0, spin = 0, drag = null; $('box').addEventListener('pointerdown', e => { if (e.target.classList.contains('hero')) { drag = e.clientX; e.target.setPointerCapture(e.pointerId); } }); $('box').addEventListener('pointermove', e => { if (drag !== null) { spin = (e.clientX - drag) * .014; hy += spin; drag = e.clientX; } }); ['pointerup', 'pointercancel'].forEach(k => $('box').addEventListener(k, () => drag = null));
addEventListener('resize', () => { resize(); if (scr === 'hub' && tab === 'map') hub(); if (B) clampCam(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); Snd.pause(true); } else Snd.pause(false); });
addEventListener('pointerdown', () => Snd.init());
window.onAppBack = () => { if (scr === 'war') { if (paused) $('pc').click(); else pause(); return true; } if (!$('modal').hidden) { closeM(); return true; } if (scr === 'hub') { show('title'); return true; } return false; };
prog(); talk();
window.__t = {get B() { return B; }, get D() { return D; }, start, hub, setAuto}; 
window.Kongi = {get D() { return D; }, save, toast, idle: () => scr === 'title' && $('modal').hidden}; if (window.Up) Up.start();
resize(); Snd.music('menu'); (document.fonts && document.fonts.load ? document.fonts.load('20px Jua', '콩') : Promise.resolve()).catch(() => {}).then(() => { Art.clear(); requestAnimationFrame(loop); if (window.Up) setTimeout(Up.ok, 1500); });
}
