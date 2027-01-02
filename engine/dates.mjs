/* 날짜 계산 — 출산예정일(네겔레 법칙: 마지막 생리 시작일 + 280일), 임신 주수, 배란일·가임기, 아기 개월수, 예방접종 일정. 모두 UTC 날짜로 계산해 시간대 오차를 없앤다. */

export const utc = (y, m, d) => new Date(Date.UTC(y, m - 1, d));
export const addDays = (dt, n) => new Date(dt.getTime() + n * 86400000);
export const diffDays = (a, b) => Math.round((b.getTime() - a.getTime()) / 86400000);
export const iso = (dt) => dt.toISOString().slice(0, 10);
export const fmt = (dt) => `${dt.getUTCFullYear()}년 ${dt.getUTCMonth() + 1}월 ${dt.getUTCDate()}일`;
export const fmtShort = (dt) => `${dt.getUTCMonth() + 1}월 ${dt.getUTCDate()}일`;
export const WD = ['일', '월', '화', '수', '목', '금', '토'];
export const wd = (dt) => WD[dt.getUTCDay()] + '요일';
export const daysInMonth = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();

/* ---------- 임신 ---------- */
export function pregnancy(lmp) {
  const due = addDays(lmp, 280);
  const conception = addDays(lmp, 14);
  return { lmp, due, conception, trimester2: addDays(lmp, 14 * 7), trimester3: addDays(lmp, 28 * 7), fullTerm: addDays(lmp, 37 * 7) };
}
/* 초기 0~13주 · 중기 14~27주 · 후기 28주부터 */
export const TRIMESTER_KO = ['초기', '중기', '후기'];
/* 어느 날짜의 임신 주수 (주, 일) */
export function weeksOn(lmp, date) {
  const d = diffDays(lmp, date);
  return { days: d, weeks: Math.floor(d / 7), rem: ((d % 7) + 7) % 7, trimester: d < 14 * 7 ? 1 : d < 28 * 7 ? 2 : 3 };
}
/* 생리주기가 28일이 아니면 그 차이만큼 뒤로(길 때)·앞으로(짧을 때) 옮긴 기준일. 여기에 280일을 더하면 예정일, 주수도 여기서부터 센다. */
export const DUE_CYCLE = { min: 21, max: 40, base: 28 };
/* 입력값 → 주기. 빈칸은 28, 21~40 사이 정수가 아니면 null */
export function dueCycle(v) {
  const s = String(v ?? '').trim().replace(/\s*일$/, '');
  if (!s) return DUE_CYCLE.base;
  const n = /^\d{1,3}$/.test(s) ? Number(s) : NaN;
  return n >= DUE_CYCLE.min && n <= DUE_CYCLE.max ? n : null;
}
export const lmpForCycle = (lmp, len = DUE_CYCLE.base) => addDays(lmp, len - DUE_CYCLE.base);
/* 병원에서 알려 준 예정일 → 0주 0일로 세는 날 */
export const lmpFromDue = (due) => addDays(due, -280);
/* 오늘 임신 중일 수 있는 예정일인지: 40주 넘게 남았으면 early, 3주 넘게 지났으면(43주 넘음) late */
export function dueCheck(due, date) {
  const left = diffDays(date, due);
  return left > 280 ? 'early' : left < -21 ? 'late' : 'ok';
}
/* 주수별 일정에 날짜를 붙인 것 */
export const milestoneDates = (lmp) => MILESTONES.map((m) => ({ ...m, date: addDays(lmp, m.week * 7) }));
export const MILESTONES = [
  { week: 4, label: '생리 예정일 지남 · 임신 테스트기 확인 가능' },
  { week: 6, label: '초음파로 아기집·심장 박동 확인' },
  { week: 8, label: '입덧이 심해지는 시기 · 산모수첩 발급' },
  { week: 11, label: '1차 기형아 검사(목덜미 투명대, 11~13주)' },
  { week: 14, label: '임신 중기 시작 · 입덧이 잦아드는 시기' },
  { week: 16, label: '2차 기형아 검사(쿼드, 15~20주)' },
  { week: 20, label: '정밀 초음파(20~24주) · 태동 느끼기 시작' },
  { week: 24, label: '임신성 당뇨 검사(24~28주)' },
  { week: 28, label: '임신 후기 시작 · 2주 간격 진료 · 백일해(Tdap) 접종(27~36주)' },
  { week: 32, label: '태아 위치 확인 · 출산 준비물 정리' },
  { week: 35, label: 'GBS(B군 연쇄상구균) 검사(35~37주)' },
  { week: 37, label: '만삭 · 37~41주는 정상 만삭 범위' },
  { week: 40, label: '출산예정일' },
];

/* ---------- 생리주기 ---------- */
export function cycle(lmp, len = 28) {
  const next = addDays(lmp, len);
  const ovulation = addDays(next, -14);
  return { lmp, len, next, ovulation, fertileStart: addDays(ovulation, -5), fertileEnd: addDays(ovulation, 1), period2: addDays(lmp, len * 2) };
}

/* ---------- 아기 ---------- */
export function ageOn(birth, date) {
  let months = (date.getUTCFullYear() - birth.getUTCFullYear()) * 12 + (date.getUTCMonth() - birth.getUTCMonth());
  let anchor = new Date(Date.UTC(birth.getUTCFullYear(), birth.getUTCMonth() + months, Math.min(birth.getUTCDate(), daysInMonth(birth.getUTCFullYear(), birth.getUTCMonth() + months + 1))));
  if (anchor > date) { months -= 1; anchor = new Date(Date.UTC(birth.getUTCFullYear(), birth.getUTCMonth() + months, Math.min(birth.getUTCDate(), daysInMonth(birth.getUTCFullYear(), birth.getUTCMonth() + months + 1)))); }
  const days = diffDays(anchor, date);
  const total = diffDays(birth, date);
  return { months, days, totalDays: total, weeks: Math.floor(total / 7), years: Math.floor(months / 12), remMonths: months % 12 };
}
/* 생일로 센 개월(소수 한 자리) — 달력으로 센다. 일수 ÷ 30.4375 를 반올림하면 돌날 '12개월'이라 적고 11개월 안내가 나온다. 화면의 개월과 안내는 이 값 하나로 고른다 */
export function babyMonths(birth, date) {
  const a = ageOn(birth, date), len = diffDays(addMonths(birth, a.months), addMonths(birth, a.months + 1));
  return Math.floor((a.months + a.days / len) * 10 + 1e-6) / 10;
}
/* 달 더하기 — 29~31일생은 그 달 말일로 (1월 31일 + 1개월 = 2월 28일) */
export function addMonths(dt, m) {
  const y = dt.getUTCFullYear(), mo = dt.getUTCMonth() + m;
  const yy = y + Math.floor(mo / 12), mm = ((mo % 12) + 12) % 12;
  return new Date(Date.UTC(yy, mm, Math.min(dt.getUTCDate(), daysInMonth(yy, mm + 1))));
}
/* 국가예방접종 표준 일정(질병관리청) — 개월 기준 접종 시기 */
export const VACCINES = [
  { name: 'BCG (결핵)', doses: [[0, '생후 4주 이내']] },
  { name: 'B형간염', doses: [[0, '출생 직후'], [1, '1개월'], [6, '6개월']] },
  { name: 'DTaP (디프테리아·파상풍·백일해)', doses: [[2, '2개월'], [4, '4개월'], [6, '6개월'], [15, '15~18개월'], [48, '만 4~6세']] },
  { name: 'IPV (소아마비)', doses: [[2, '2개월'], [4, '4개월'], [6, '6~18개월'], [48, '만 4~6세']] },
  { name: 'Hib (뇌수막염)', doses: [[2, '2개월'], [4, '4개월'], [6, '6개월'], [12, '12~15개월']] },
  { name: '폐렴구균 (PCV)', doses: [[2, '2개월'], [4, '4개월'], [6, '6개월'], [12, '12~15개월']] },
  { name: '로타바이러스', doses: [[2, '2개월'], [4, '4개월'], [6, '6개월 (5가 백신만)']] },
  { name: 'MMR (홍역·유행성이하선염·풍진)', doses: [[12, '12~15개월'], [48, '만 4~6세']] },
  { name: '수두', doses: [[12, '12~15개월']] },
  { name: 'A형간염', doses: [[12, '12~35개월'], [18, '1차 6개월 뒤']] },
  { name: '일본뇌염 (불활성화)', doses: [[12, '12~23개월 1·2차'], [24, '24~35개월'], [72, '만 6세'], [144, '만 12세']] },
  { name: '인플루엔자', doses: [[6, '6개월부터 매년 (첫해 2회)']] },
  { name: 'Tdap · HPV', doses: [[132, '만 11~12세']] },
];
/* 영유아 건강검진 8차(2021년 개편) + 구강검진 4회 — 기간 시작 시점 */
export const CHECKUPS = [
  { key: 1, label: '1차 (생후 14~35일)', days: 14 },
  { key: 2, label: '2차 (4~6개월)', m: 4 },
  { key: 3, label: '3차 (9~12개월)', m: 9 },
  { key: 4, label: '4차 (18~24개월)', m: 18, dental: '1차 (18~29개월)' },
  { key: 5, label: '5차 (30~36개월)', m: 30, dental: '2차 (30~41개월)' },
  { key: 6, label: '6차 (42~48개월)', m: 42, dental: '3차 (42~53개월)' },
  { key: 7, label: '7차 (54~60개월)', m: 54, dental: '4차 (54~65개월)' },
  { key: 8, label: '8차 (66~71개월)', m: 66 },
];
/* 시기별 한 줄 — [시작 개월, 표시, [[백신, 이 개월이 되기 전날까지 권장 시기], …], 검진 회차, 구강검진 회차]. 1차 검진만 생후 14일 시작
 * 질병관리청 「표준 예방접종 일정표(2026)」·영유아 건강검진 시기와 맞춘 값. 독감은 6개월부터 해마다라 '지금'에서는 뺀다(end 7) */
export const BABY_PLAN = [
  { m: 0, at: '태어나서', shots: [['BCG', 1], ['B형간염 1차', 1]] },
  { d: 14, at: '14~35일', shots: [], check: 1, until: 36 },
  { m: 1, at: '1개월', shots: [['B형간염 2차', 2]] },
  { m: 2, at: '2개월', shots: [['DTaP 1차', 3], ['소아마비 1차', 3], ['뇌수막염(Hib) 1차', 3], ['폐렴구균 1차', 3], ['로타바이러스 1차', 3]] },
  { m: 4, at: '4개월', shots: [['DTaP 2차', 5], ['소아마비 2차', 5], ['뇌수막염(Hib) 2차', 5], ['폐렴구균 2차', 5], ['로타바이러스 2차', 5]], check: 2, end: 7 },
  { m: 6, at: '6개월', shots: [['B형간염 3차', 7], ['DTaP 3차', 7], ['소아마비 3차', 19], ['뇌수막염(Hib) 3차', 7], ['폐렴구균 3차', 7], ['로타바이러스 3차(5가만)', 7], ['독감(해마다)', 7]] },
  { m: 9, at: '9개월', shots: [], check: 3, end: 13 },
  { m: 12, at: '12개월(돌)', shots: [['MMR 1차', 16], ['수두', 16], ['뇌수막염(Hib) 4차', 16], ['폐렴구균 4차', 16], ['A형간염 1차', 36], ['일본뇌염 1·2차', 24]] },
  { m: 15, at: '15개월', shots: [['DTaP 4차', 19]] },
  { m: 18, at: '18개월', shots: [['A형간염 2차', 36]], check: 4, end: 25, dental: 1 },
  { m: 24, at: '24개월(두 돌)', shots: [['일본뇌염 3차', 36]] },
  { m: 30, at: '30개월', shots: [], check: 5, end: 37, dental: 2 },
  { m: 42, at: '42개월', shots: [], check: 6, end: 49, dental: 3 },
  { m: 48, at: '만 4세', shots: [['DTaP 5차', 84], ['소아마비 4차', 84], ['MMR 2차', 84]] },
  { m: 54, at: '54개월', shots: [], check: 7, end: 61, dental: 4 },
  { m: 66, at: '66개월', shots: [], check: 8, end: 72 },
  { m: 72, at: '만 6세', shots: [['일본뇌염 4차', 84]] },
  { m: 132, at: '만 11세', shots: [['Tdap 6차', 156], ['HPV', 156]] },
  { m: 144, at: '만 12세', shots: [['일본뇌염 5차', 156]] },
];
/* 생일과 오늘 → 줄마다 날짜와 지남·지금·앞으로, 지금 맞을 시기인 접종, 다음 접종·검진 */
export function babyPlan(birth, today) {
  const rows = BABY_PLAN.map((r) => {
    const from = r.d != null ? addDays(birth, r.d) : addMonths(birth, r.m), open = (end) => from <= today && today < addMonths(birth, end);
    const shots = r.shots.map(([name, end]) => ({ name, now: open(end) }));
    const checkNow = !!r.check && from <= today && today < (r.until ? addDays(birth, r.until) : addMonths(birth, r.end));
    return { at: r.at, from, left: diffDays(today, from), shots, check: r.check || 0, dental: r.dental || 0, checkNow, state: from > today ? 'next' : shots.some((s) => s.now) || checkNow ? 'now' : 'past' };
  });
  const nowShots = [].concat(...rows.map((r) => r.shots.filter((s) => s.now).map((s) => s.name)));
  return { rows, nowShots, nextShot: rows.find((r) => r.left > 0 && r.shots.length) || null, nowCheck: rows.find((r) => r.checkNow) || null, nextCheck: rows.find((r) => r.left > 0 && r.check) || null };
}
export const checkupDates = (birth) => CHECKUPS.map((c) => ({ ...c, date: c.days != null ? addDays(birth, c.days) : addMonths(birth, c.m) }));
export function vaccineDates(birth) {
  return VACCINES.map((v) => ({ name: v.name, doses: v.doses.map(([m, label]) => ({ label, date: addMonths(birth, m) })) }));
}
export const GROWTH = [
  [0, '신생아: 하루 16~18시간 잠, 2~3시간마다 수유. 배꼽 관리와 황달 관찰.'],
  [1, '목을 잠깐 가누고 소리에 반응. 100일 전후로 밤잠이 길어지기 시작.'],
  [3, '뒤집기 시도, 손을 입에 가져감. 이유식은 4~6개월 사이에 시작.'],
  [6, '앉기 시작, 이유식 본격. 낯가림이 시작되는 시기.'],
  [9, '기어 다니고 잡고 서기. 손가락으로 집기, 옹알이가 말에 가까워짐.'],
  [12, '첫 걸음·첫 단어. 돌 이후 생우유·일반식 전환.'],
  [18, '뛰고 계단 오르기, 두 단어 말. 자기 주장이 세지는 시기.'],
  [24, '두 돌: 문장으로 말하기 시작, 배변 훈련 준비.'],
  [36, '세 돌: 어린이집·유치원 적응, 또래 놀이.'],
];
export function growthText(months) {
  let t = GROWTH[0][1];
  for (const [m, s] of GROWTH) if (months >= m) t = s;
  return t;
}
/* 초등학교 입학 연도: 만 6세가 되는 해의 다음 해 3월 (출생연도 + 7) */
export const schoolYear = (birth) => birth.getUTCFullYear() + 7;
