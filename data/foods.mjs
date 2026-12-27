/* 음식 칼로리 — 1인분 기준 대략값 (식품의약품안전처 식품영양성분 DB·외식 영양성분 자료를 반올림). 조리법·양에 따라 ±20% 차이 */
export const FOODS_ASOF = '2026년';
export const FOOD_CATS = ['밥·면', '라면', '국·찌개·탕', '고기·구이', '분식', '패스트푸드', '빵·디저트', '음료·커피', '술', '과일', '과자·간식', '아이스크림', '유제품·계란', '채소·반찬'];
const F = (slug, name, serving, kcal, cat, per100 = null) => ({ slug, name, serving, kcal, cat, per100 });
/* 검색어 별칭 — 홈 검색창에서 '치킨', '커피'처럼 짧게 쳐도 찾히게 */
export const FOOD_ALIAS = { 'rose-tteokbokki': ['로제떡볶이'], 'dakgangjeong': ['닭강정'], 'yukhoe': ['육회'], 'yubu-chobap': ['유부초밥'], 'cheonggukjang': ['청국장'], 'eomuktang': ['오뎅탕'], 'maesaengi-guk': ['매생이'], 'millefeuille-nabe': ['밀푀유'], 'patjuk': ['동지팥죽'], 'nurungji-tang': ['누룽지', '눌은밥'], 'smoked-duck': ['훈제 오리'], 'raw-oyster': ['굴'], 'flounder-sashimi': ['광어', '광어회'], 'galchi': ['갈치', '갈치구이'], 'squid': ['오징어'], 'dried-squid': ['마른오징어', '마른 오징어'], 'octopus': ['문어'], 'kkomak': ['꼬막', '꼬막찜'], 'scallop': ['가리비'], 'prawn': ['대하', '새우'], 'baked-sweet-potato': ['군고구마'], 'danhobak': ['단호박'], 'cabbage-steamed': ['양배추'], 'broccoli': ['브로콜리'], 'cucumber': ['오이'], 'carrot': ['당근'], 'cherry-tomato': ['방울토마토'], 'chamoe': ['참외'], 'konjac': ['곤약'], 'kkultteok': ['꿀떡'], 'chapssaltteok': ['찹쌀떡'], 'baekseolgi': ['백설기'], 'croffle': ['크로플'], 'madeleine': ['마들렌'], 'yogurt-icecream': ['요거트아이스크림', '요아정'], 'cappuccino': ['카푸치노'], 'hot-chocolate': ['핫초코', '코코아'], 'yuja-tea': ['유자차'], 'ssanghwa-tea': ['쌍화차', '쌍화탕'], donggeurangttaeng: ['완자전', '육원전'], sanjeok: ['꼬치전', '꼬치산적'], chestnut: ['밤 칼로리', '생밤', '군밤', '밤 1개', '밤 5개', '밤 10개'], jujube: ['대추'], hongsi: ['연시'], yugwa: ['한과'], 'jogi-gui': ['굴비', '조기 구이'], toranguk: ['토란'], 'gosari-namul': ['고사리'], 'doraji-namul': ['도라지'], 'dongtae-jeon': ['명태전', '생선전'], 'hobak-jeon': ['애호박전'], 'fried-chicken': ['치킨', '후라이드', '치킨 한 마리'], 'yangnyeom-chicken': ['양념치킨', '양념 치킨'], 'chicken-piece': ['치킨 한 조각', '치킨 조각'], rice: ['밥', '쌀밥', '공기밥'], ramen: ['라면'], americano: ['아메리카노', '커피'], latte: ['라떼', '라테'], beer: ['맥주'], soju: ['소주'], samgyeopsal: ['삼겹살'], pizza: ['피자 한 판'], 'pizza-slice': ['피자'], hamburger: ['햄버거', '버거'], bigmac: ['빅맥'], tteokbokki: ['떡볶이'], kimbap: ['김밥'], jajangmyeon: ['짜장면', '자장면'], jjamppong: ['짬뽕'], cola: ['콜라'], 'boiled-egg': ['달걀', '계란'], banana: ['바나나'], apple: ['사과'], 'bubble-tea': ['버블티'], donkatsu: ['돈까스', '돈가스'], 'french-fries': ['감자튀김', '감튀'], 'ice-cream': ['아이스크림'], chocolate: ['초콜릿', '초콜렛'], 'sweet-potato': ['고구마'], 'chicken-breast': ['닭가슴살', '닭가슴'], milk: ['우유'], 'cup-ramen': ['컵라면'], jokbal: ['족발'], bossam: ['보쌈'], 'kimchi-jjigae': ['김치찌개'], 'doenjang-jjigae': ['된장찌개'], samgyetang: ['삼계탕'], bibimbap: ['비빔밥'], naengmyeon: ['냉면'], mandu: ['만두'], cake: ['케이크', '케익'], bread: ['식빵', '빵'], wine: ['와인'], makgeolli: ['막걸리'], highball: ['하이볼'], watermelon: ['수박'], grapes: ['포도'], tangerine: ['귤'] };
export const FOODS = [
  F('rice', '밥 한 공기', '210g', 300, '밥·면', 143), F('brown-rice', '현미밥 한 공기', '210g', 310, '밥·면', 148), F('kimbap', '김밥 한 줄', '230g', 330, '분식', 143),
  F('bibimbap', '비빔밥', '1인분 500g', 560, '밥·면'), F('kimchi-fried-rice', '김치볶음밥', '1인분 400g', 620, '밥·면'), F('curry-rice', '카레라이스', '1인분', 600, '밥·면'),
  F('bulgogi-bowl', '불고기덮밥', '1인분', 620, '밥·면'), F('jeyuk-bowl', '제육덮밥', '1인분', 720, '밥·면'), F('omurice', '오므라이스', '1인분', 660, '밥·면'), F('gyudon', '규동', '1인분', 680, '밥·면'),
  F('ramen', '라면 한 봉지', '120g', 500, '밥·면'), F('cup-ramen', '컵라면 (큰컵)', '110g', 470, '밥·면'), F('jajangmyeon', '짜장면', '1인분', 700, '밥·면'), F('jjamppong', '짬뽕', '1인분', 690, '밥·면'),
  F('naengmyeon', '물냉면', '1인분', 480, '밥·면'), F('bibim-naengmyeon', '비빔냉면', '1인분', 560, '밥·면'), F('kalguksu', '칼국수', '1인분', 470, '밥·면'), F('udon', '우동', '1인분', 420, '밥·면'),
  F('pasta', '크림 파스타', '1인분', 780, '밥·면'), F('tomato-pasta', '토마토 파스타', '1인분', 540, '밥·면'), F('japchae', '잡채', '1접시 150g', 220, '밥·면'), F('kongguksu', '콩국수', '1인분', 520, '밥·면'),
  F('kimchi-jjigae', '김치찌개', '1인분', 250, '국·찌개·탕'), F('doenjang-jjigae', '된장찌개', '1인분', 150, '국·찌개·탕'), F('sundubu', '순두부찌개', '1인분', 230, '국·찌개·탕'), F('budae-jjigae', '부대찌개', '1인분', 520, '국·찌개·탕'),
  F('seolleongtang', '설렁탕', '1인분', 460, '국·찌개·탕'), F('gamjatang', '감자탕', '1인분', 700, '국·찌개·탕'), F('samgyetang', '삼계탕', '1인분', 920, '국·찌개·탕'), F('yukgaejang', '육개장', '1인분', 400, '국·찌개·탕'),
  F('galbitang', '갈비탕', '1인분', 520, '국·찌개·탕'), F('miyeokguk', '미역국', '1인분', 110, '국·찌개·탕'), F('haejangguk', '해장국 (선지·뼈)', '1인분', 480, '국·찌개·탕'), F('tteokguk', '떡국', '1인분', 480, '국·찌개·탕'),
  F('samgyeopsal', '삼겹살', '1인분 200g', 660, '고기·구이', 330), F('moksal', '목살', '1인분 200g', 540, '고기·구이', 270), F('galbi', '소갈비 (양념)', '1인분 200g', 640, '고기·구이'), F('bulgogi', '불고기', '1인분 200g', 440, '고기·구이'),
  F('beef-sirloin', '소고기 등심', '1인분 150g', 390, '고기·구이', 260), F('chicken-breast', '닭가슴살', '100g', 110, '고기·구이', 110), F('fried-chicken', '후라이드 치킨 한 마리', '약 900g', 1900, '고기·구이'), F('yangnyeom-chicken', '양념치킨 한 마리', '약 950g', 2300, '고기·구이'),
  F('chicken-piece', '치킨 한 조각', '약 80g', 210, '고기·구이'), F('jokbal', '족발', '1인분 300g', 800, '고기·구이'), F('bossam', '보쌈', '1인분 250g', 600, '고기·구이'), F('dakgalbi', '닭갈비', '1인분', 650, '고기·구이'),
  F('gopchang', '곱창구이', '1인분 200g', 700, '고기·구이'), F('duck', '오리고기 (구이)', '1인분 200g', 560, '고기·구이'), F('eel', '장어구이', '1인분 200g', 580, '고기·구이'), F('grilled-mackerel', '고등어구이', '1토막 150g', 300, '고기·구이'),
  F('tteokbokki', '떡볶이', '1인분 300g', 450, '분식'), F('rabokki', '라볶이', '1인분', 620, '분식'), F('sundae', '순대', '1인분 200g', 380, '분식'), F('twigim', '튀김 (모둠)', '5개', 450, '분식'),
  F('mandu', '군만두', '6개', 420, '분식'), F('hotteok', '호떡', '1개', 230, '분식'), F('odeng', '어묵 꼬치', '1개', 60, '분식'), F('gimmari', '김말이', '3개', 240, '분식'),
  F('hamburger', '햄버거 (불고기버거)', '1개', 500, '패스트푸드'), F('bigmac', '빅맥', '1개', 580, '패스트푸드'), F('french-fries', '감자튀김 (중)', '1개', 330, '패스트푸드'), F('pizza-slice', '피자 한 조각 (페퍼로니)', '1조각', 280, '패스트푸드'),
  F('pizza', '피자 한 판 (라지)', '8조각', 2200, '패스트푸드'), F('hotdog', '핫도그', '1개', 300, '패스트푸드'), F('sandwich', '샌드위치 (햄·치즈)', '1개', 350, '패스트푸드'), F('subway', '써브웨이 샌드위치 (15cm)', '1개', 380, '패스트푸드'),
  F('donkatsu', '돈가스', '1인분', 700, '패스트푸드'), F('chicken-nugget', '치킨너겟', '6개', 270, '패스트푸드'), F('tacos', '타코', '2개', 400, '패스트푸드'), F('kebab', '케밥', '1개', 560, '패스트푸드'),
  F('bread', '식빵 1장', '35g', 100, '빵·디저트', 280), F('croissant', '크루아상', '1개 60g', 250, '빵·디저트'), F('bagel', '베이글', '1개 90g', 260, '빵·디저트'), F('cake', '조각 케이크 (생크림)', '1조각 100g', 350, '빵·디저트'),
  F('chocolate', '초콜릿 (밀크)', '1개 35g', 190, '빵·디저트', 540), F('ice-cream', '아이스크림 (콘)', '1개', 260, '빵·디저트'), F('donut', '도넛 (글레이즈드)', '1개', 240, '빵·디저트'), F('macaron', '마카롱', '1개', 100, '빵·디저트'),
  F('waffle', '와플 (크림)', '1개', 420, '빵·디저트'), F('cookie', '쿠키 (초코칩)', '1개 30g', 150, '빵·디저트'), F('red-bean-bread', '단팥빵', '1개', 280, '빵·디저트'), F('cream-bread', '크림빵', '1개', 300, '빵·디저트'),
  F('americano', '아메리카노', '1잔 355ml', 10, '음료·커피'), F('latte', '카페라떼', '1잔 355ml', 180, '음료·커피'), F('caramel-macchiato', '카라멜 마키아토', '1잔', 250, '음료·커피'), F('mocha', '카페모카', '1잔', 300, '음료·커피'),
  F('bubble-tea', '버블티 (밀크티)', '1잔 500ml', 400, '음료·커피'), F('cola', '콜라', '1캔 355ml', 150, '음료·커피'), F('zero-cola', '제로 콜라', '1캔', 0, '음료·커피'), F('orange-juice', '오렌지주스', '1잔 200ml', 90, '음료·커피'),
  F('sikhye', '식혜', '1캔 240ml', 120, '음료·커피'), F('sports-drink', '이온음료', '1병 500ml', 130, '음료·커피'), F('energy-drink', '에너지드링크', '1캔 250ml', 110, '음료·커피'), F('milk-tea', '밀크티', '1잔', 240, '음료·커피'),
  F('soju', '소주 1병', '360ml', 400, '술'), F('soju-shot', '소주 1잔', '50ml', 55, '술'), F('beer', '맥주 500ml', '1잔', 200, '술'), F('beer-can', '맥주 1캔', '355ml', 140, '술'),
  F('makgeolli', '막걸리 1병', '750ml', 350, '술'), F('wine', '와인 1잔', '150ml', 125, '술'), F('whisky', '위스키 1잔', '30ml', 70, '술'), F('highball', '하이볼', '1잔', 150, '술'),
  F('apple', '사과 1개', '250g', 130, '과일', 52), F('banana', '바나나 1개', '120g', 100, '과일', 88), F('orange', '오렌지 1개', '200g', 90, '과일', 45), F('grapes', '포도 1송이', '300g', 180, '과일', 60),
  F('watermelon', '수박 1조각', '300g', 90, '과일', 30), F('strawberry', '딸기 10개', '150g', 50, '과일', 35), F('mango', '망고 1개', '300g', 180, '과일', 60), F('persimmon', '단감 1개', '200g', 115, '과일', 57),
  F('tangerine', '귤 1개', '100g', 40, '과일', 40), F('kiwi', '키위 1개', '90g', 50, '과일', 55), F('avocado', '아보카도 1개', '200g', 320, '과일', 160), F('pear', '배 1개', '400g', 180, '과일', 45),
  F('saewookkang', '새우깡 1봉', '90g', 450, '과자·간식', 500), F('pocachip', '포카칩 1봉', '66g', 370, '과자·간식', 560), F('chocopie', '초코파이 1개', '39g', 165, '과자·간식', 420), F('honey-butter', '허니버터칩 1봉', '60g', 340, '과자·간식'),
  F('popcorn', '팝콘 (영화관 중)', '1통', 600, '과자·간식'), F('almond', '아몬드 한 줌', '30g', 180, '과자·간식', 600), F('protein-bar', '단백질바', '1개 50g', 200, '과자·간식'), F('tteok', '떡 (인절미 5개)', '100g', 220, '과자·간식', 220),
  F('sweet-potato', '찐 고구마 1개', '150g', 245, '과자·간식', 163), F('corn', '옥수수 1개', '200g', 200, '과자·간식', 100), F('boiled-egg', '삶은 달걀 1개', '50g', 75, '유제품·계란', 150), F('fried-egg', '달걀 프라이 1개', '55g', 100, '유제품·계란'),
  F('milk', '우유 1잔', '200ml', 125, '유제품·계란', 63), F('yogurt', '플레인 요거트', '1개 85g', 60, '유제품·계란'), F('cheese', '슬라이스 치즈 1장', '20g', 65, '유제품·계란', 325), F('soy-milk', '두유 1팩', '190ml', 120, '유제품·계란'),
  F('tofu', '두부 반 모', '150g', 130, '채소·반찬', 85), F('kimchi', '배추김치', '1접시 50g', 15, '채소·반찬', 30), F('salad', '샐러드 (드레싱 포함)', '1접시', 180, '채소·반찬'), F('gyeran-mari', '계란말이', '1접시 100g', 170, '채소·반찬'),
  F('spinach', '시금치나물', '1접시 60g', 40, '채소·반찬'), F('bean-sprouts', '콩나물무침', '1접시 60g', 35, '채소·반찬'), F('gim', '조미김 1봉', '5g', 25, '채소·반찬'), F('dubu-jorim', '두부조림', '1접시', 150, '채소·반찬'),
];
import { FOODS_MORE } from './foods-more.mjs';
import { BRANDS, BRAND_ALIAS } from './foods-brand.mjs';
FOODS.push(...FOODS_MORE);
/* 상표 음식 — 이미 있던 이름은 제조사 신고값으로 바꾸고, 없던 것은 더한다 */
for (const b of BRANDS) { const old = FOODS.find((f) => f.slug === b.slug); if (old) Object.assign(old, b, { cat: old.cat }); else FOODS.push({ ...b }); }
for (const [k, v] of Object.entries(BRAND_ALIAS)) FOOD_ALIAS[k] = [...(FOOD_ALIAS[k] || []), ...v];
export const foodBySlug = Object.fromEntries(FOODS.map((f) => [f.slug, f]));
