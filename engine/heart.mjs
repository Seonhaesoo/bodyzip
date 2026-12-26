/* 운동 심박수 — 최대 심박수 = 220 − 나이(질병관리청 국가건강정보포털 「노인 운동」, 클리블랜드 클리닉).
 * 존 1~5 = 최대 심박수의 50~60·60~70·70~80·80~90·90~100%(클리블랜드 클리닉 「Exercise Heart Rate Zones Explained」).
 * 안정 심박수를 넣으면 여유 심박수(최대 − 안정) × 강도 + 안정: 중강도 40~59%, 고강도 60~89%(질병관리청 같은 글) */
export const HR_ZONES = [
  { z: 1, lo: 50, hi: 60, name: '아주 편하게', talk: '수다를 떨 수 있어요', use: '몸풀기 · 마무리' },
  { z: 2, lo: 60, hi: 70, name: '편하게', talk: '대화가 돼요. 가끔 숨을 골라요', use: '오래 걷기 · 천천히 달리기' },
  { z: 3, lo: 70, hi: 80, name: '조금 힘들게', talk: '짧게만 말해요', use: '숨이 차오르는 달리기' },
  { z: 4, lo: 80, hi: 90, name: '힘들게', talk: '말하기가 버거워요', use: '짧고 빠르게' },
  { z: 5, lo: 90, hi: 100, name: '있는 힘껏', talk: '말이 안 나와요', use: '아주 잠깐' },
];
export const HR_AGE = [15, 100], HR_REST = [30, 120];
export const HRR_MID = [40, 59], HRR_HIGH = [60, 89];
export const maxHr = (age) => 220 - Math.floor(age);
const part = (base, lo, hi, add) => [Math.round(base * lo / 100 + add), Math.round(base * hi / 100 + add)];
export const zoneRange = (age, i) => part(maxHr(age), HR_ZONES[i].lo, HR_ZONES[i].hi, 0);
/* 안정 심박수가 최대보다 높거나 같으면 null */
export function reserveRange(age, rest, [lo, hi]) { const r = maxHr(age) - rest; return r > 0 ? part(r, lo, hi, rest) : null; }
/* 손목에서 10초 센 횟수 */
export const in10 = ([a, b]) => [Math.round(a / 6), Math.round(b / 6)];
