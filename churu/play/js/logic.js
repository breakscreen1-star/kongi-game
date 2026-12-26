/* 콩이 대작전: 츄르를 지켜라 — 전투 규칙과 데이터 (화면과 분리되어 있어 혼자서도 돌아간다) */
(function (G) {
'use strict';
// rng 사거리, itv 공격 간격, wind 선딜, spd 이동, cd 재출격, kb 밀려나는 횟수
const CATS = {
  soldier:{n:'콩이 보병',n2:'콩이 상사',hp:130,atk:15,rng:46,itv:1.0,wind:.3,spd:62,cost:50,cd:2.2,kb:3,air:1,d:'낚싯대 장난감을 휘두르는 기본 병사. 싸고 빨리 나오며 공중의 적도 때려요.'},
  loaf:{n:'식빵 방패냥',n2:'토스트 철벽냥',hp:560,atk:5,rng:40,itv:1.6,wind:.35,spd:44,cost:100,cd:4,kb:1,d:'식빵 자세로 앞을 막아요. 공격은 약하지만 아주 단단해요.'},
  claw:{n:'우다다 특공냥',n2:'새벽 우다다냥',hp:200,atk:36,rng:44,itv:.8,wind:.2,spd:125,cost:170,cd:5,kb:3,air:1,d:'새벽 세 시의 속도로 달려들어 빠르게 할퀴어요.'},
  box:{n:'박스 전차냥',n2:'택배 중전차냥',hp:430,atk:50,rng:140,itv:2.2,wind:.5,spd:40,cost:320,cd:8,kb:2,area:1,d:'종이 상자 전차. 포탄 하나로 여러 적을 한꺼번에 맞혀요.'},
  medic:{n:'츄르 의무냥',n2:'츄르 군의관냥',hp:230,atk:0,heal:46,rng:150,itv:2.4,wind:.5,spd:42,cost:260,cd:10,kb:3,d:'앞줄 뒤에서 츄르를 나눠 주어 다친 아군을 회복시켜요.'},
  snipe:{n:'캣닢 저격냥',n2:'캣닢 명사수냥',hp:150,atk:105,rng:290,itv:3.0,wind:.6,spd:36,cost:400,cd:9,kb:3,air:1,airx:2,d:'먼 거리에서 적 하나를 정확히 쏴요. 공중의 적에게 피해 2배.'},
  bomb:{n:'태엽쥐 폭탄냥',n2:'왕태엽쥐 폭탄냥',hp:110,atk:290,rng:34,itv:1,wind:.15,spd:145,cost:220,cd:7,kb:1,area:1,boom:90,d:'태엽쥐를 타고 돌진해 터져요. 한 번뿐이지만 주변을 크게 날려요.'},
  balloon:{n:'풍선 폭격냥',n2:'열기구 폭격냥',hp:300,atk:64,rng:70,itv:1.9,wind:.4,spd:66,cost:450,cd:11,kb:2,area:1,fly:1,d:'하늘에서 털실 폭탄을 떨어뜨려요. 지상의 근접 적은 닿지 못해요.'},
  laser:{n:'레이저 포인터냥',n2:'쌍레이저 포인터냥',hp:260,atk:52,rng:220,itv:2.6,wind:.6,spd:38,cost:420,cd:11,kb:3,area:1,air:1,slow:2.2,d:'빨간 점으로 줄지어 선 적을 꿰뚫고, 맞은 적을 느리게 만들어요.'},
  fat:{n:'뚱냥 중전차',n2:'초거대 뚱냥',hp:2100,atk:120,rng:64,itv:2.8,wind:.7,spd:27,cost:750,cd:18,kb:1,area:1,d:'배로 밀어붙이는 육중한 고양이. 한 번 뜨면 좀처럼 밀리지 않아요.'},
  tower:{n:'캣타워 자주포',n2:'캣타워 열차포',hp:330,atk:270,rng:400,min:150,itv:4.6,wind:.9,spd:23,cost:1000,cd:22,kb:2,area:1,blast:80,d:'가장 먼 곳까지 쏘는 대포. 너무 가까운 적은 맞히지 못해요.'},
  ice:{n:'빙수 냉기냥',n2:'눈꽃빙수 냉기냥',hp:320,atk:58,rng:165,itv:2.3,wind:.5,spd:40,cost:480,cd:11,kb:2,area:1,air:1,slow:3,d:'차가운 빙수를 끼얹어 넓은 범위의 적을 오래 느리게 만들어요.'},
  ninja:{n:'그림자 닌자냥',n2:'달그림자 닌자냥',hp:380,atk:120,rng:56,itv:.9,wind:.2,spd:110,cost:620,cd:12,kb:4,air:1,bossx:2,d:'소리 없이 파고들어요. 보스에게 피해 2배.'},
  rocket:{n:'로켓 콩이',n2:'은하 로켓 콩이',hp:700,atk:230,rng:110,itv:2.4,wind:.5,spd:60,cost:1250,cd:26,kb:2,area:1,air:1,fly:1,d:'참치캔 로켓을 타고 날며 넓게 폭격해요.'},
  general:{n:'콩이 대장',n2:'전설의 콩이 대장',hp:2600,atk:260,rng:120,itv:1.6,wind:.4,spd:46,cost:1800,cd:45,kb:2,area:1,air:1,max:1,d:'콩이가 직접 나서요. 한 번에 한 마리만 싸울 수 있는 최강 병력.'}
};
const UNLOCK = {soldier: [0, 0], loaf: [0, 0], claw: [2, 150], box: [4, 320], medic: [7, 600], snipe: [10, 900], bomb: [13, 1000], balloon: [17, 1300], laser: [22, 1800], ice: [27, 2200], fat: [32, 2800], ninja: [38, 3400], tower: [45, 4500], rocket: [55, 6000], general: [65, 8000]};
for (const k in UNLOCK) [CATS[k].unlock, CATS[k].price] = UNLOCK[k];
const FOES = {
  mouse:{n:'생쥐 보병',hp:95,atk:11,rng:40,itv:1.0,wind:.3,spd:48,kb:3,rw:16,d:'이쑤시개를 든 졸병. 숫자로 밀어붙여요.'},
  cuke:{n:'오이 돌격대',hp:170,atk:24,rng:40,itv:1.0,wind:.25,spd:92,kb:2,rw:26,d:'등 뒤에 몰래 놓이던 그 오이. 빠르게 달려와요.'},
  crow:{n:'까마귀 정찰대',hp:170,atk:20,rng:52,itv:1.2,wind:.3,spd:66,kb:3,fly:1,air:1,rw:36,d:'하늘을 나는 적. 근접 지상 병력 일부는 닿지 못해요.'},
  spray:{n:'분무기 사수',hp:210,atk:27,rng:180,itv:2.1,wind:.5,spd:34,kb:3,air:1,rw:48,d:'멀리서 물을 칙칙 뿌려요. 빨리 붙어야 해요.'},
  robo:{n:'로봇청소기',hp:1050,atk:24,rng:40,itv:1.4,wind:.4,spd:30,kb:1,rw:85,d:'묵묵히 다가오는 방패. 뒤의 적을 지켜 줘요.'},
  alarm:{n:'알람시계',hp:230,atk:120,rng:36,itv:1,wind:.3,spd:84,kb:1,area:1,boom:80,rw:46,d:'가까이 오면 울리며 터져요. 방패냥으로 받아 내세요.'},
  raccoon:{n:'너구리 도적',hp:560,atk:62,rng:46,itv:1.3,wind:.35,spd:56,kb:3,rw:90,d:'쓰레기통 뚜껑과 몽둥이로 무장한 싸움꾼.'},
  dryer:{n:'드라이기 포병',hp:720,atk:54,rng:150,itv:2.4,wind:.6,spd:32,kb:2,area:1,air:1,push:26,rw:125,d:'뜨거운 바람으로 여러 고양이를 한꺼번에 밀어내요.'},
  needle:{n:'주사기 창병',hp:900,atk:150,rng:96,itv:2.2,wind:.55,spd:44,kb:2,rw:150,d:'한 방이 몹시 아파요. 값싼 병력으로 받아 내세요.'},
  drone:{n:'손톱깎이 드론',hp:620,atk:72,rng:130,itv:1.8,wind:.4,spd:52,kb:2,fly:1,air:1,rw:140,d:'날아다니며 발톱을 노려요. 저격냥이 특효예요.'},
  bee:{n:'꿀벌 편대',hp:120,atk:20,rng:40,itv:.9,wind:.2,spd:88,kb:2,fly:1,air:1,rw:30,d:'붕붕 떼로 몰려와요. 공중을 때릴 수 있는 병력을 준비하세요.'},
  hog:{n:'고슴도치 척후병',hp:300,atk:42,rng:42,itv:1.1,wind:.25,spd:76,kb:2,rw:52,d:'몸을 말고 굴러와 가시로 찔러요.'},
  crab:{n:'꽃게 방패병',hp:760,atk:38,rng:44,itv:1.2,wind:.3,spd:34,kb:1,rw:78,d:'단단한 등딱지로 버티며 집게로 꼬집어요.'},
  lemon:{n:'레몬 투척병',hp:330,atk:38,rng:190,itv:2.6,wind:.6,spd:32,kb:3,area:1,air:1,rw:74,d:'고양이가 싫어하는 신 즙을 멀리서 던져요.'},
  onion:{n:'양파 연막병',hp:420,atk:32,rng:90,itv:2,wind:.5,spd:42,kb:2,area:1,air:1,slow:1,rw:82,d:'매운 연기로 여러 고양이를 느리게 만들어요.'},
  jelly:{n:'해파리 풍선',hp:560,atk:44,rng:70,itv:1.7,wind:.4,spd:38,kb:2,fly:1,air:1,slow:1,rw:88,d:'둥실둥실 떠다니며 찌릿하게 쏴요.'},
  dog:{n:'호두 장군',boss:1,hp:5200,atk:120,rng:104,itv:2.2,wind:.7,spd:30,kb:3,area:1,air:1,push:12,rw:600,d:'곱슬곱슬 흰 털의 라이벌. 콩이가 가는 곳마다 나타나 우렁차게 짖고, 지면 다음을 기약하며 달아나요.'},
  carrier:{n:'이동장 요새',boss:1,hp:7600,atk:200,rng:84,itv:2.6,wind:.7,spd:20,kb:2,area:1,rw:800,d:'병원으로 데려가는 공포의 상자. 문짝으로 덥석 물어요.'},
  tub:{n:'목욕통 전함',boss:1,hp:8000,atk:115,rng:200,itv:2.8,wind:.8,spd:18,kb:3,area:1,air:1,rw:1000,d:'거품 대포를 쏘는 전함. 사거리가 길어요.'},
  scare:{n:'허수아비 대장',boss:1,hp:5600,atk:120,rng:130,itv:2.1,wind:.6,spd:22,kb:3,area:1,air:1,rw:700,d:'논을 지키는 밀짚모자 대장. 갈퀴를 휘둘러요.'},
  snow:{n:'눈사람 장군',boss:1,hp:6200,atk:100,rng:190,itv:3,wind:.7,spd:18,kb:3,area:1,air:1,slow:1,rw:800,d:'커다란 눈덩이를 던져 고양이를 꽁꽁 얼려요.'},
  octo:{n:'문어 포장마차',boss:1,hp:7600,atk:110,rng:120,itv:1.3,wind:.4,spd:20,kb:3,area:1,air:1,rw:900,d:'여덟 다리로 쉴 새 없이 두드려요.'},
  scoop:{n:'모래삽 거인',boss:1,hp:8500,atk:190,rng:100,itv:3,wind:.9,spd:17,kb:2,area:1,push:40,rw:950,d:'화장실 모래밭의 주인. 한 삽에 모두 퍼내요.'},
  choco:{n:'초콜릿 골렘',boss:1,hp:11500,atk:170,rng:90,itv:2.2,wind:.6,spd:16,kb:2,area:1,rw:1000,d:'고양이에게는 위험한 초콜릿 덩어리. 매우 단단해요.'},
  puffer:{n:'복어 제독',boss:1,hp:5600,atk:85,rng:140,itv:2.4,wind:.7,spd:24,kb:3,area:1,air:1,fly:1,rw:1100,d:'헤엄치며 가시를 쏘는 제독. 공중 공격이 꼭 필요해요.'},
  vac:{n:'청소기 대마왕',boss:1,hp:13000,atk:190,rng:150,itv:2.6,wind:.8,spd:17,kb:4,area:1,air:1,push:-30,rw:2000,d:'모든 것을 빨아들이는 최종 보스. 고양이를 끌어당겨요.'}
};
const WORLDS = [
  {n:'우리 동네 골목',boss:'dog',r:['mouse','cuke','crow','spray','robo'],s:['담벼락 앞','빨래 널린 길','감나무 아래','생선 가게','옥상 결투','골목 삼거리','놀이터 모래밭','분식집 뒤편','주차장 그늘','호두 장군의 집']},
  {n:'황금 들녘',boss:'scare',r:['mouse','bee','hog','spray','raccoon'],s:['논두렁 길','메뚜기 풀밭','고구마 밭','물레방아','원두막 결투','호박 덩굴','코스모스 길','볏단 창고','노을 언덕','허수아비 대장']},
  {n:'비린내 항구',boss:'tub',r:['cuke','crab','crow','spray','alarm'],s:['방파제 입구','그물 창고','멸치 말리는 곳','등대 아래','어시장 결투','컨테이너 골목','얼음 창고','크레인 밑','새벽 경매장','목욕통 전함']},
  {n:'하얀 눈 마을',boss:'snow',r:['mouse','hog','robo','spray','dryer'],s:['첫눈 내린 길','고드름 처마','썰매 언덕','꽁꽁 연못','군고구마 결투','눈꽃 숲','온돌방 앞','눈보라 고개','얼음 다리','눈사람 장군']},
  {n:'벚꽃 공원',boss:'carrier',r:['bee','hog','raccoon','alarm','needle'],s:['꽃길 입구','돗자리 언덕','오리 연못','솜사탕 수레','벤치 결투','꽃비 내리는 길','자전거 길','분수대','동물병원 앞','이동장 요새']},
  {n:'반짝 야시장',boss:'octo',r:['cuke','raccoon','onion','crow','dryer'],s:['등불 거리','어묵 수레','붕어빵 골목','풍선 가게','꼬치 결투','금붕어 뜨기','뽑기 가게','달고나 골목','불꽃놀이 언덕','문어 포장마차']},
  {n:'모래 화장실 사막',boss:'scoop',r:['hog','robo','lemon','alarm','needle'],s:['모래 언덕','선인장 숲','신기루 오아시스','스핑크스냥','모래성 결투','뼈다귀 계곡','회오리 모래','파묻힌 상자','태양의 문','모래삽 거인']},
  {n:'달콤 간식 왕국',boss:'choco',r:['bee','lemon','onion','robo','raccoon'],s:['쿠키 들판','젤리 숲','우유 강','사탕 기둥','푸딩 결투','마카롱 언덕','크림 폭포','캐러멜 늪','케이크 성문','초콜릿 골렘']},
  {n:'깊은 참치 바다',boss:'puffer',r:['crab','jelly','spray','onion','needle'],s:['산호 정원','미역 숲','조개 광장','가라앉은 배','소용돌이 결투','해파리 골짜기','보물 동굴','참치 떼의 길','심해 계단','복어 제독']},
  {n:'참치캔 달나라',boss:'vac',r:['drone','needle','robo','dryer','raccoon'],s:['착륙 지점','캔따개 분화구','고요한 털 바다','중력 없는 골목','드론 격납고','은색 사막','지구가 보이는 언덕','먼지 폭풍','대마왕의 성문','청소기 대마왕']}
];
const DIFF = [{n:'이지'},{n:'노말'},{n:'하드'},{n:'지옥'}];
const lvMul = l => 1 + .13 * (l - 1);
const EVO = 10, EVO2 = 30, MAXLV = 60;
const evMul = l => l >= EVO2 ? 1.7 : l >= EVO ? 1.3 : 1, power = l => { const a = Math.floor(l), f = l - a, p = x => 1 + .13 * (x - 1); return p(l) * (l >= EVO2 ? 1.7 : l >= EVO ? 1.3 : 1); };
function catStat(id, lv) {
  const c = CATS[id], m = lvMul(lv) * evMul(lv), ev = lv >= EVO2 ? 2 : lv >= EVO ? 1 : 0;
  return Object.assign({}, c, {id, lv, ev, hp: Math.round(c.hp * m), atk: Math.round(c.atk * m), heal: c.heal ? Math.round(c.heal * m) : 0, spd: c.spd * (1 + ev * .08)});
}
const catName = (id, lv) => (lv >= EVO2 ? '전설의 ' : '') + (lv >= EVO ? CATS[id].n2.replace('전설의 ', '') : CATS[id].n);
const lvCost = (id, lv) => Math.round((28 + CATS[id].cost * .07) * Math.pow(lv, 1.2) / 5) * 5;
/* 난이도 d, 작전 n에서 기대하는 고양이 레벨 — 적의 힘과 보상이 모두 여기서 나온다 */
const expLv = (d, n) => d === 0 ? 1 + n * .2 : [0, 21, 33, 45][d] + n * .12;
const startLv = id => Math.max(1, Math.floor(expLv(0, CATS[id].unlock) * .85));
const BASEUP = {
  hp:{n:'캣타워 튼튼하게',d:'본부 체력이 늘어나요',max:60,v:l=>1500+600*l,f:v=>v},
  income:{n:'츄르 공장',d:'츄르가 더 빨리 모여요',max:30,v:l=>1+.03*l,f:v=>'+'+Math.round((v-1)*100)+'%'},
  start:{n:'비상 간식',d:'더 많은 츄르로 시작해요',max:15,v:l=>60+40*l,f:v=>v},
  paw:{n:'발바닥 힘',d:'쿵! 더 세게 내려찍어요',max:60,v:l=>120+75*l,f:v=>v},
  charge:{n:'발바닥 충전',d:'더 자주 쓸 수 있어요',max:10,v:l=>42-2*l,f:v=>v+'초'},
  train:{n:'훈련소',d:'더 빨리 다시 출격해요',max:12,v:l=>1-.03*l,f:v=>Math.round((1-v)*100)+'% 단축'}
};
const baseCost = l => Math.round(90 * Math.pow(l + 1, 1.38) / 10) * 10;
const WMAX = 8;
const wal = l => ({cap: 300 + 300 * (l - 1) + (l > 5 ? 400 * (l - 5) : 0), inc: 24 + 11 * (l - 1), up: 110 + 130 * (l - 1)});
/* 작전 만들기: w = {적, 첫 등장, 간격, 마릿수, 배율, 본부 체력% 이하일 때} */
const BOSSX = {dog:.75, scare:.75, tub:.6, snow:.65, carrier:.7, octo:.7, scoop:.6, choco:.55, puffer:.48, vac:.5};
const DM = [1.2, 2.3, 3.5, 4.3];
function stage(n, d) {
  d = d || 0; const w = Math.floor(n / 10), k = n % 10, C = WORLDS[w], W = [];
  const m = power(expLv(d, n)) * (n < 2 && !d ? .9 : w === 3 && !d || w === 6 && d ? .9 : 1) * DM[d];
  const dens = (.8 + k * .022 + Math.min(w, 6) * .02) * [1, 1.05, 1.1, 1.16][d];
  const add = (id, t, g, c, x, hp, hid) => W.push({id, t, g, c: c || 1e9, m: m * (x || 1), hp: hp || 0, hid});
  const cnt = Math.min(5, w ? 2 + ((k + 1) >> 1) : 1 + ((k + 1) >> 1));
  for (let i = 0; i < cnt; i++) { const id = C.r[i]; add(id, [4, 14, 24, 34, 46][i], Math.max(4.5, FOES[id].rw * .44 / dens), 0); }
  if (k === 0 && !w) add('mouse', 40, 6, 0);
  // 라이벌 호두 장군: 5번은 결투, 10번은 난입, 가끔 깜짝 등장
  if (k === 4) add('dog', 42, 0, 1, w ? .5 : .28);
  if (k === 9) { add(C.boss, 42, 0, 1, BOSSX[C.boss] * (w === 3 && d ? (d === 2 ? .66 : .78) : (w === 7 || w === 6) && d > 1 ? .8 : 1)); if (w) add('dog', 88, 0, 1, d === 3 ? .2 : .3, 0, 1); if (d === 3) { const b2 = WORLDS[(w + 5) % 10 || 1].boss; add(b2, 120, 0, 1, BOSSX[b2] * .2); } }
  if (w && k === (w % 2 ? 7 : 2)) add('dog', 62, 0, 1, .32, 0, 1);
  add(C.r[0], 0, .7, 3 + (k >> 1), 1, 60);
  const boss = k === 9 || k === 4;
  const L = expLv(d, n), gain = 62 * Math.pow(Math.max(L, 1), 1.2) * 8 * (d ? .12 : .2) * 1.45;
  return {n, d, w, k, name: C.s[k], len: 1000 + 40 * (k >> 1) + Math.min(w, 5) * 25, hp: Math.round((1000 + 230 * k) * m * (boss ? 1.2 : 1)), waves: W,
    fish: Math.round(gain * (k === 9 ? 1.8 : k === 4 ? 1.3 : 1) / 5) * 5, boss, par: 100 + k * 11 + Math.min(w, 6) * 10};
}
const NS = 100;
/* 특별 지원: 한 판에 한 번. rank = 품 */
const HERO = {
  gong:{n:'태권 소년 공민',s:'공민',max:4,unlock:5,cost:[0,1500,8000,30000],d:'초록 악어를 타고 돌격해 앞차기와 돌려차기를 날려요.',top:'4품이 되면 뛰어 뒤차기까지'},
  mu:{n:'태권 소년 무진',s:'무진',max:3,unlock:15,cost:[0,3000,18000],d:'아기 콩이 인형을 던져 적을 멈추고, 수박을 먹고 힘내서 아군을 회복시켜요.',top:'품이 오를수록 더 오래 멈추고 더 많이 회복'}
};

const AF = .4; // 때린 뒤 여운
class Battle {
  constructor(o) { // o:{stage|endless, deck:[ids], lv:{id:lv}, base:{hp:..}}
    this.o = o; this.t = 0; this.ev = []; this.seq = 1;
    this.endless = !!o.endless;
    this.st = this.endless ? {w: o.w || 0, len: 1100, hp: 1, waves: [], name: '무한 방어전'} : stage(o.stage, o.d);
    const b = o.base || {}, v = k => BASEUP[k].v(b[k] || 0);
    this.len = this.st.len; this.cx = 90; this.ex = this.len - 90;
    this.hp = this.hpMax = v('hp'); this.ehp = this.ehpMax = this.st.hp;
    this.money = v('start'); this.incMul = v('income'); this.wl = 1;
    this.pawDmg = v('paw'); this.pawT = v('charge'); this.paw = this.pawT * .5; this.train = v('train');
    this.deck = o.deck.map(id => catStat(id, o.lv[id] || 1));
    this.cdl = this.deck.map(() => 0);
    this.cats = []; this.foes = []; this.pend = []; this.rolls = []; this.acts = []; this.hero = Object.assign({}, o.hero); this.used = {};
    this.pow = power(Math.max(1, this.deck.reduce((a, c) => a + c.lv, 0) / Math.max(1, this.deck.length)));
    this.w = this.st.waves.map(w => ({w, left: w.c, next: w.t, on: !w.hp}));
    this.over = 0; this.kills = 0; this.wave = 0; this.nextWave = 3; this.shake = 0;
  }
  emit(k, d) { this.ev.push(Object.assign({k}, d)); }
  get wallet() { return wal(this.wl); }
  canUp() { return this.wl < WMAX && this.money >= this.wallet.up; }
  upWallet() { if (!this.canUp() || this.over) return false; this.money -= this.wallet.up; this.wl++; this.emit('up'); return true; }
  can(i) {
    const c = this.deck[i];
    return c && !this.over && this.cdl[i] <= 0 && this.money >= c.cost && this.cats.length < 40 && !(c.max && this.cats.filter(u => u.s.id === c.id).length >= c.max);
  }
  spawn(i) {
    if (!this.can(i)) return false;
    const c = this.deck[i]; this.money -= c.cost; this.cdl[i] = c.cd * this.train;
    this.cats.push(this.mk(c, 1, this.cx + 6)); this.emit('spawn', {id: c.id}); return true;
  }
  mk(s, dir, x) {
    return {id: this.seq++, s, dir, x, hp: s.hp, hpm: s.hp, st: 'walk', t: 0, cool: 0, k: 0, z: (this.seq * 7) % 5, slow: 0, anim: this.seq * .37 % 1, hit: 0};
  }
  foe(id, m) {
    if (this.foes.length >= 34 && !FOES[id].boss) return;
    const f = FOES[id], s = Object.assign({}, f, {id, tier: this.endless ? Math.floor(this.wave / 4) : this.st.w, hp: Math.round(f.hp * m), atk: Math.round(f.atk * m)});
    this.foes.push(this.mk(s, -1, this.ex - 6));
    if (f.boss) { this.emit('boss', {id}); for (const c of this.cats) if (c.x > this.cx + 60) this.knock(c, id === 'dog' ? 45 : 110); }
  }
  firePaw() {
    if (this.paw < this.pawT || this.over) return false;
    this.paw = 0; const x2 = this.cx + 640;
    this.emit('paw', {x: this.cx, x2});
    for (const f of this.foes) if (f.x < x2) { this.hurt(f, this.pawDmg); if (f.hp > 0) this.knock(f, f.s.boss ? 25 : 80); }
    return true;
  }
  knock(u, d) { if (u.st === 'dead') return; u.st = 'kb'; u.t = 0; u.kd = d; }
  hurt(u, d) {
    if (u.hp <= 0) return;
    const a = u.hp, seg = u.hpm / u.s.kb; u.hp -= d; u.hit = .12;
    this.emit('dmg', {x: u.x, d, foe: u.dir < 0, fly: u.s.fly, big: u.s.boss});
    if (u.s.id === 'dog' && u.s.tier >= 6 && !u.ate && u.hp > 0 && u.hp < u.hpm * .5) { u.ate = 1; u.hp += u.hpm * .28; this.emit('snack', {x: u.x}); }
    if (u.hp <= 0) {
      u.st = 'dead'; if (u.s.id === 'dog') { this.kills++; const g = Math.round(u.s.rw * this.incMul); this.money = Math.min(this.wallet.cap, this.money + g); this.emit('coin', {x: u.x, g}); this.emit('flee', {x: u.x}); return; } this.emit('die', {x: u.x, id: u.s.id, foe: u.dir < 0, fly: u.s.fly, boss: u.s.boss});
      if (u.dir < 0) { this.kills++; const g = Math.round(u.s.rw * this.incMul); this.money = Math.min(this.wallet.cap, this.money + g); this.emit('coin', {x: u.x, g}); }
      return;
    }
    if (Math.ceil(a / seg) > Math.ceil(u.hp / seg)) this.knock(u, u.s.boss ? 40 : 55);
  }
  hitBase(dir, d) {
    if (dir > 0) { if (this.endless) return; this.ehp -= d; this.emit('base', {foe: 1, d}); if (this.ehp <= 0) { this.ehp = 0; this.end(1); } }
    else { this.hp -= d; this.emit('base', {foe: 0, d}); if (this.hp <= 0) { this.hp = 0; this.end(-1); } }
  }
  end(r) { if (!this.over) { this.over = r; this.emit('over', {r}); } }
  stars() { return this.over < 1 ? 0 : 1 + (this.hp >= this.hpMax * .7 ? 1 : 0) + (this.t <= this.st.par ? 1 : 0); }
  sees(u, e) { return e.hp > 0 && (!e.s.fly || u.s.air || u.s.fly); }
  dist(u, e) { return (e.x - u.x) * u.dir; }
  target(u, L) {
    let b = null, bd = 1e9;
    for (const e of L) { if (!this.sees(u, e)) continue; const d = this.dist(u, e); if (d > -30 && d <= u.s.rng && d >= (u.s.min || -30) && d < bd) { bd = d; b = e; } }
    return b;
  }
  baseIn(u) { if (u.dir > 0 && this.endless) return false; const d = u.dir > 0 ? this.ex - 26 - u.x : u.x - this.cx - 26; return d <= u.s.rng; }
  strike(u, L) {
    const s = u.s;
    if (s.id === 'dog' && s.tier >= 3 && (u.nth = (u.nth || 0) + 1) % 3 === 0) { this.rolls.push({x: u.x - 40, x0: u.x, d: Math.round(s.atk * .8), hit: new Set()}); this.emit('roll', {x: u.x}); return; }
    if (s.heal) {
      let n = 0; for (const c of this.cats) if (c !== u && c.hp > 0 && c.hp < c.hpm && Math.abs(c.x - u.x) <= s.rng) { c.hp = Math.min(c.hpm, c.hp + s.heal + c.hpm * .03); this.emit('heal', {x: c.x, fly: c.s.fly}); n++; }
      return;
    }
    const t = this.target(u, L), bi = this.baseIn(u);
    if (!t && !bi) return;
    this.emit('atk', {id: s.id, x: u.x, dir: u.dir, x2: t ? t.x : (u.dir > 0 ? this.ex : this.cx), rng: s.rng, fly: s.fly, tf: t && t.s.fly, ev: s.ev});
    if (s.blast) { this.pend.push({t: .7, x: t ? t.x : this.ex, r: s.blast, d: s.atk, dir: u.dir, u}); return; }
    if (s.boom) {
      for (const e of L) if (this.sees(u, e) && Math.abs(e.x - u.x) <= s.boom) this.hurt(e, s.atk);
      if (bi) this.hitBase(u.dir, s.atk);
      this.emit('boom', {x: u.x, r: s.boom}); u.hp = 0; u.st = 'dead'; return;
    }
    if (s.area) { for (const e of L) { const d = this.dist(u, e); if (this.sees(u, e) && d > -30 && d <= s.rng + 12) this.dealt(u, e); } if (bi) this.hitBase(u.dir, s.atk); }
    else if (t) this.dealt(u, t); else this.hitBase(u.dir, s.atk);
  }
  dealt(u, e) {
    const s = u.s; this.hurt(e, Math.round(s.atk * (s.airx && e.s.fly ? s.airx : 1) * (s.bossx && e.s.boss ? s.bossx : 1)));
    if (e.hp <= 0) return;
    if (s.slow) e.slow = Math.max(e.slow, s.slow);
    if (s.push && e.st !== 'kb') e.x += u.dir * s.push;
    if (e.dir > 0) e.x = Math.max(this.cx, Math.min(this.ex - 30, e.x));
  }
  upd(u, L, dt) {
    if (u.hit > 0) u.hit -= dt;
    if (u.slow > 0) u.slow -= dt;
    if (u.stun > 0) { u.stun -= dt; if (u.st !== 'kb') { u.st = 'idle'; return; } }
    const sm = u.slow > 0 ? .45 : 1, s = u.s; u.anim += dt * sm;
    if (u.st === 'kb') {
      const T = .5, q = u.t / T; u.t += dt; u.x -= u.dir * u.kd * dt / T * Math.max(0, 1.7 * (1 - q) + .15);
      u.x = u.dir > 0 ? Math.max(this.cx, u.x) : Math.min(this.ex, u.x);
      if (u.t >= T) { u.st = 'walk'; u.t = 0; } return;
    }
    if (u.cool > 0) u.cool -= dt * sm;
    if (u.st === 'wind') {
      u.t += dt * sm; if (u.t >= s.wind) { u.st = 'idle'; u.cool = s.itv - s.wind; u.af = AF; this.strike(u, L); } return;
    }
    if (u.af > 0) { u.af -= dt; return; }
    let go = true;
    if (s.heal) {
      const near = this.cats.some(c => c !== u && !c.s.heal && c.x > u.x + 50);
      const hurt = this.cats.some(c => c !== u && c.hp > 0 && c.hp < c.hpm && Math.abs(c.x - u.x) <= s.rng);
      const foeNear = L.some(e => e.hp > 0 && e.x - u.x < 150);
      if (hurt && u.cool <= 0) { u.st = 'wind'; u.t = 0; return; }
      go = near && !foeNear && u.x < this.ex - 150;
    } else if (this.target(u, L) || this.baseIn(u)) {
      if (u.cool <= 0) { u.st = 'wind'; u.t = 0; return; }
      go = false;
    }
    if (this.endless && u.dir > 0 && u.x > this.len * .55) go = false;
    u.st = go ? 'walk' : 'idle';
    if (go) u.x += u.dir * s.spd * sm * dt;
  }
  step(dt) {
    for (const u of this.cats) u.px = u.x; for (const u of this.foes) u.px = u.x; for (const a of this.acts) a.px = a.x; for (const r of this.rolls) r.px = r.x;
    if (this.over) { // 승부가 난 뒤에도 하던 동작은 끝까지
      for (const u of this.cats.concat(this.foes)) { u.anim += dt; if (u.hit > 0) u.hit -= dt; if (u.af > 0) u.af -= dt; if (u.st === 'kb') { u.t += dt; if (u.t >= .5) u.st = 'idle'; } else u.st = 'idle'; }
      for (const a of this.acts) this.acting(a, dt); this.acts = this.acts.filter(a => !a.out); return;
    }
    this.t += dt;
    const wl = this.wallet; this.money = Math.min(wl.cap, this.money + wl.inc * this.incMul * dt);
    this.paw = Math.min(this.pawT, this.paw + dt);
    for (let i = 0; i < this.cdl.length; i++) if (this.cdl[i] > 0) this.cdl[i] -= dt;
    if (this.endless) this.endlessWaves(); else for (const q of this.w) {
      if (!q.on) { if (this.ehp / this.ehpMax * 100 <= q.w.hp) { q.on = true; q.next = this.t; } else continue; }
      if (q.left > 0 && this.t >= q.next) { this.foe(q.w.id, q.w.m); q.left--; q.next = this.t + (q.w.g || 1e9); }
    }
    for (const p of this.pend) { p.t -= dt; if (p.t <= 0) {
      const L = p.dir > 0 ? this.foes : this.cats;
      for (const e of L) if (e.hp > 0 && !e.s.fly && Math.abs(e.x - p.x) <= p.r) this.hurt(e, p.d);
      if (p.dir > 0 && p.x + p.r >= this.ex) this.hitBase(1, p.d);
      this.emit('boom', {x: p.x, r: p.r});
    } }
    this.pend = this.pend.filter(p => p.t > 0);
    for (const r of this.rolls) { r.x -= 270 * dt; for (const c of this.cats) if (c.hp > 0 && !c.s.fly && !r.hit.has(c.id) && Math.abs(c.x - r.x) < 24) { r.hit.add(c.id); this.hurt(c, r.d); if (c.hp > 0) this.knock(c, 34); } }
    this.rolls = this.rolls.filter(r => r.x > this.cx && r.x > r.x0 - 460);
    for (const a of this.acts) if (!this.over) this.acting(a, dt); this.acts = this.acts.filter(a => !a.out);
    for (const u of this.cats) if (u.hp > 0) this.upd(u, this.foes, dt);
    for (const u of this.foes) if (u.hp > 0) this.upd(u, this.cats, dt);
    this.cats = this.cats.filter(u => u.hp > 0); this.foes = this.foes.filter(u => u.hp > 0);
  }
  /* 특별 지원 부르기 */
  canHero(id) { return !this.over && this.hero[id] > 0 && !this.used[id]; }
  callHero(id) {
    if (!this.canHero(id)) return false; this.used[id] = 1; const k = this.hero[id];
    this.acts.push({id, rank: k, p: this.pow * (1 + .28 * (k - 1)), x: this.cx - 30, st: 'run', t: 0, n: 0, bit: new Set()}); this.emit('hero', {id}); return true;
  }
  blow(a, x1, x2, dmg, kd, stun) { let n = 0; if (this.over) return n; for (const f of this.foes) if (f.hp > 0 && f.x >= x1 && f.x <= x2) { n++; this.hurt(f, Math.round(dmg * a.p * (f.s.id === 'dog' ? 2 : 1))); if (f.hp > 0) { if (kd) this.knock(f, f.s.boss ? kd * .35 : kd); if (stun) f.stun = Math.max(f.stun || 0, f.s.boss ? stun * .5 : stun); } } if (!this.endless && x2 > this.ex - 20) this.hitBase(1, Math.round(dmg * a.p * .7)); return n; }
  acting(a, dt) {
    a.t += dt; const go = s => { a.st = s; a.t = 0; a.done = 0; }, once = (t, f) => { if (!a.done && a.t >= t) { a.done = 1; f(); } };
    let near = this.ex - 60; for (const f of this.foes) if (f.hp > 0) near = Math.min(near, f.x);
    if (a.id === 'gong') switch (a.st) {
      case 'run': { a.x += 360 * dt; for (const f of this.foes) if (f.hp > 0 && !a.bit.has(f.id) && Math.abs(f.x - a.x - 40) < 42) { a.bit.add(f.id); this.hurt(f, Math.round(70 * a.p * (f.s.id === 'dog' ? 2 : 1))); if (f.hp > 0) this.knock(f, f.s.boss ? 20 : 90); this.emit('bite', {x: f.x, fly: f.s.fly}); } const boss = this.foes.find(f => f.s.boss && f.x - a.x < 90); if (a.x > this.ex - 120 || boss || a.t > 2.6) { this.emit('hop', {x: a.x}); go('hop'); } break; }
      case 'hop': a.x += 60 * dt; if (a.t > .35) go('k1'); break;
      case 'k1': once(.28, () => { this.emit('kick', {x: a.x, n: 1}); this.blow(a, a.x - 30, a.x + 150, 90, 100); }); if (a.t > .6) go('k2'); break;
      case 'k2': once(.3, () => { this.emit('kick', {x: a.x, n: 2}); this.blow(a, a.x - 60, a.x + 200, 130, 50); }); if (a.t > .75) go(a.rank >= 4 ? 'k3' : 'wait'); break;
      case 'k3': once(.5, () => { this.emit('kick', {x: a.x, n: 3}); this.blow(a, a.x - 60, a.x + 280, 300, 170); }); if (a.t > 1) go('wait'); break;
    } else switch (a.st) {
      case 'run': { a.x += 260 * dt; if (a.x > near - 130 || a.x > this.ex - 200 || a.t > 3) go('toss'); break; }
      case 'toss': if (!a.tx) a.tx = Math.min(this.ex - 40, near + 60); once(.35, () => this.emit('toss', {x: a.x, x2: a.tx})); if (a.t > .5) go('k2'); break;
      case 'k2': once(.3, () => { this.emit('kick', {x: a.x, n: 2}); this.blow(a, a.x - 40, a.x + 180, 70, 40); }); if (a.t > .75) go('doll'); break;
      case 'doll': once(.3, () => { this.emit('doll', {x: a.tx}); this.blow(a, a.tx - 170, a.tx + 170, 150, 0, 2.4 + a.rank * .7); }); if (a.t > .9) go('eat'); break;
      case 'eat': once(.55, () => { for (const c of this.cats) if (c.hp > 0) { c.hp = Math.min(c.hpm, c.hp + c.hpm * (.3 + .12 * a.rank)); c.slow = 0; this.emit('heal', {x: c.x, fly: c.s.fly}); } this.hp = Math.min(this.hpMax, this.hp + this.hpMax * .04 * a.rank); this.emit('melon', {x: a.x}); }); if (a.t > 1.1) go('wait'); break;
    }
    if (a.st === 'wait') { const o = this.acts.find(q => q !== a && q.st !== 'bye'); if (o && o.st === 'wait') { for (const q of [a, o]) { q.st = 'duo'; q.t = 0; q.done = 0; } a.lead = 1; this.emit('duo', {x: Math.max(a.x, o.x)}); } else if (!o && a.t > 1.6) go('bye'); }
    if (a.st === 'duo') { if (a.lead) once(1, () => { this.emit('duohit', {}); this.blow(a, -99, 1e5, 380, 200, 1.5); for (const f of this.foes) if (f.s.id === 'dog' && f.hp > 0) this.hurt(f, f.hp + 1); }); if (a.t > 1.7) go('bye'); }
    if (a.st === 'bye' && a.t > 1) a.out = 1;
  }
  endlessWaves() {
    if (this.t < this.nextWave) return;
    this.wave++; const n = this.wave, m = Math.pow(1.08, n) * .95 * (this.o.m || 1); this.nextWave = this.t + 14;
    this.emit('wave', {n});
    const pool = ['mouse','cuke','bee','crow','spray','hog','robo','alarm','crab','raccoon','lemon','onion','jelly','dryer','needle','drone'].slice(0, 2 + Math.min(14, n));
    const c = 3 + Math.min(7, n >> 2);
    for (let i = 0; i < c; i++) this.w.push({w: {id: pool[(n * 3 + i * 5) % pool.length], m}, at: this.t + i * 1.1});
    if (n % 8 === 0) this.w.push({w: {id: WORLDS[(n / 8 - 1) % 10].boss, m: m * .5}, at: this.t + 4});
    if (!this.q) { this.q = 1; const s = this.step; this.step = function (dt) { s.call(this, dt); const r = []; for (const q of this.w) if (this.t >= q.at) this.foe(q.w.id, q.w.m); else r.push(q); this.w = r; }; }
  }
}
/* 자동 전투 */
function auto(b) {
  if (b.over) return;
  let front = b.ex; for (const f of b.foes) front = Math.min(front, f.x);
  const danger = front < b.cx + (b.ex - b.cx) * .35, near = b.foes.filter(f => f.x < b.cx + 640).length;
  if (b.paw >= b.pawT && (near >= 4 || (near && front < b.cx + 170))) b.firePaw();
  const bs = b.foes.some(f => f.s.boss && f.x < b.ex - 120); if ((danger && near >= 4) || (bs && b.cats.length > 2)) { if (b.canHero('gong')) b.callHero('gong'); else if (b.canHero('mu')) b.callHero('mu'); }
  const tank = b.cats.filter(c => c.s.id === 'loaf' || c.s.id === 'fat').length;
  if (!danger && b.wl < 6 && (tank >= 1 || !b.foes.length) && b.wl <= 1 + b.t / 9) { if (b.canUp()) { b.upWallet(); return; } if (b.t > 6 && b.cats.length > 3 && b.wl < 4) return; }
  const idx = b.deck.map((c, i) => i).sort((x, y) => b.deck[y].cost - b.deck[x].cost);
  if (tank < 3) for (const i of idx) if (b.deck[i].id === 'loaf' && b.can(i)) { b.spawn(i); return; }
  const healers = b.cats.filter(c => c.s.heal).length;
  for (const i of idx) {
    const c = b.deck[i]; if (c.id === 'loaf' && tank >= 5) continue; if (c.heal && healers >= 2) continue;
    if (c.cost < 60 && !danger && b.cats.length > 14) continue;
    if (b.can(i)) { b.spawn(i); return; }
    if (!danger && b.cats.length >= 6 && b.cdl[i] <= 0 && c.cost <= b.wallet.cap && !(c.max && b.cats.some(u => u.s.id === c.id)) && c.cost > 300 && b.money > c.cost * .5) return;
  }
}
G.Game = {HERO, AF, CATS, FOES, WORLDS, DIFF, NS, stage, expLv, startLv, catName, power, EVO2, BASEUP, baseCost, lvCost, catStat, wal, WMAX, EVO, MAXLV, Battle, auto};
})(typeof window !== 'undefined' ? window : globalThis);
