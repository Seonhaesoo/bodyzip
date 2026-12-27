/* 2026-12-27 새 계산기 — 칸 정의와 셈을 한곳에 둔다. 빌드(tools/pages-calc2.mjs)와 화면(src/js/calc2.js)이 같은 함수를 쓴다.
 * run(v) 는 { cap, big, unit, sub, rows, table, warn } 또는 { bad } 를 돌려준다. 넣은 값은 저장하지도 보내지도 않는다 */
const r1 = (x) => Math.round(x * 10) / 10;
const p2 = (n) => String(n).padStart(2, '0');
const comma = (x) => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const between = (x, a, b) => typeof x === 'number' && isFinite(x) && x >= a && x <= b;

/* ---------- 날짜 ---------- */
const DAY = 86400000, WDAY = ['일', '월', '화', '수', '목', '금', '토'];
export const toDate = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); if (!m) return null; const d = new Date(Date.UTC(+m[1], m[2] - 1, +m[3])); return d.getUTCDate() === +m[3] && +m[1] > 1999 && +m[1] < 2100 ? d : null; };
export const plus = (d, n) => new Date(d.getTime() + n * DAY);
export const isoOf = (d) => d.toISOString().slice(0, 10);
const gap = (a, b) => Math.round((b - a) / DAY);
const md = (d) => `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일`;
const sl = (d) => `${d.getUTCMonth() + 1}/${d.getUTCDate()}`;
const mdw = (d) => `${md(d)} (${WDAY[d.getUTCDay()]})`;
const ymdw = (d) => `${d.getUTCFullYear()}년 ${mdw(d)}`;
const dday = (d, today) => { const n = gap(today, d); return n === 0 ? '오늘' : n > 0 ? `${n}일 남음` : `${-n}일 지남`; };

/* ---------- 러닝 ---------- */
export const hms = (sec) => { let s = Math.round(sec); const h = Math.floor(s / 3600); s -= h * 3600; const m = Math.floor(s / 60); s -= m * 60; return h ? `${h}:${p2(m)}:${p2(s)}` : `${m}:${p2(s)}`; };
export const RACES = [['5', '5km'], ['10', '10km'], ['21.0975', '하프'], ['42.195', '풀']];
/* 거리별 예상 기록 — Riegel(1981): T2 = T1 × (D2 ÷ D1)^1.06 */
export const riegel = (sec, d1, d2) => sec * Math.pow(d2 / d1, 1.06);
function pace(v) {
  const dist = v.race === 'x' ? v.dist : +v.race;
  if (!between(dist, 0.4, 200)) return { bad: '거리를 0.4~200km 사이로 넣어 주세요.' };
  const time = v.mode === 'time';
  let sec;   /* 1km 에 걸리는 초 */
  if (time) { const t = (v.hh || 0) * 3600 + (v.mm || 0) * 60 + (v.ss || 0); if (!(t > 0)) return { bad: '걸린 시간을 넣어 주세요.' }; sec = t / dist; } else sec = (v.pm || 0) * 60 + (v.ps || 0);
  if (!between(sec, 120, 1200)) return { bad: time ? '거리와 시간을 다시 봐 주세요. 1km에 2분~20분 사이여야 해요.' : '페이스를 1km에 2분~20분 사이로 넣어 주세요.' };
  const total = sec * dist, kmh = r1(3600 / sec), name = (RACES.find((x) => +x[0] === dist) || [0, `${dist}km`])[1];
  const step = dist > 25 ? 5 : dist > 12 ? 3 : dist > 6 ? 2 : 1, rows = [];
  for (let d = step; d < dist - 0.01; d += step) rows.push([`${d}km`, hms(sec * d)]);
  rows.push([name === `${dist}km` ? name : `${name} (${dist}km)`, hms(total)]);
  return { cap: time ? `${name}를 이 시간에 뛰려면 1km에` : `이 페이스로 ${name}를 뛰면`, big: time ? hms(sec) : hms(total), unit: time ? '/km' : '', sub: `러닝머신은 <b>시속 ${kmh.toFixed(1)}km</b>에 맞추면 돼요. 400m 트랙 한 바퀴는 ${hms(sec * 0.4)}.`,
    table: { title: '지나갈 때 시계', head: ['거리', '걸린 시간'], rows }, table2: { title: '같은 힘으로 다른 거리를 뛰면', head: ['거리', '예상 기록', '1km에'], rows: RACES.filter((x) => +x[0] !== dist).map(([d, l]) => { const t = riegel(total, dist, +d); return [l, hms(t), hms(t / d)]; }) } };
}
/* ---------- 1RM ---------- Epley 1985 w(1+r/30), Brzycki 1993 w×36/(37−r) 의 가운데값 */
export const oneRm = (w, r) => (r === 1 ? w : (w * (1 + r / 30) + w * 36 / (37 - r)) / 2);
const plate = (x) => (Math.round(x / 2.5) * 2.5);
function rm(v) {
  if (!between(v.w, 1, 500)) return { bad: '든 무게를 1~500kg 사이로 넣어 주세요.' };
  if (!between(v.r, 1, 15) || v.r % 1) return { bad: '횟수는 1~15회로 넣어 주세요. 15회가 넘으면 어림이 많이 어긋나요.' };
  const m = oneRm(v.w, v.r);
  const lv = [[95, '2회', '힘 늘리기'], [90, '3~4회', '힘 늘리기'], [85, '5~6회', '힘 늘리기'], [80, '7~8회', '근육 키우기'], [75, '9~10회', '근육 키우기'], [70, '11~12회', '근육 키우기'], [60, '15회 이상', '가볍게·자세 연습']];
  return { cap: '한 번 들 수 있는 무게', big: r1(m).toFixed(1).replace(/\.0$/, ''), unit: 'kg', sub: v.r > 10 ? '10회가 넘으면 어림이 커져요. 5회 안팎으로 잰 값이 더 잘 맞아요.' : '두 가지 공식의 가운데값이에요. 실제로는 5% 안팎 다를 수 있어요.', table: { title: '운동할 때 무게', head: ['1RM의', '무게', '몇 번쯤', '이럴 때'], rows: lv.map(([p, n, w]) => [`${p}%`, `${plate(m * p / 100)}kg`, n, w]) } };
}
/* ---------- 생리 예정일 ---------- */
function period(v, today) {
  const s = toDate(v.start); if (!s) return { bad: '마지막 생리를 시작한 날을 넣어 주세요.' };
  if (s > today) return { bad: '마지막 생리를 시작한 날은 오늘이거나 그 전이어야 해요.' };
  if (!between(v.cycle, 20, 45)) return { bad: '주기는 20~45일 사이로 넣어 주세요.' };
  if (!between(v.len, 1, 10)) return { bad: '생리 기간은 1~10일로 넣어 주세요.' };
  if (gap(s, today) > 400) return { bad: '1년 안에 시작한 날로 넣어 주세요.' };
  let k = 1; const late = gap(plus(s, v.cycle), today);
  while (k < 40 && plus(s, v.cycle * k) < today) k++;
  const next = plus(s, v.cycle * k), rows = [];
  for (let i = 0; i < 6; i++) { const a = plus(s, v.cycle * (k + i)), o = plus(a, -14); rows.push([`<b>${mdw(a)}</b><small>${sl(plus(a, v.len - 1))}까지</small>`, sl(o), `${sl(plus(o, -5))}~${sl(plus(o, 1))}`]); }
  return { cap: '다음 생리 예정일', big: mdw(next), unit: '', sub: `${dday(next, today)}${late > 0 && late < v.cycle ? ` · 지난 예정일은 ${md(plus(s, v.cycle))}이었어요. <b>${late}일 늦었다면</b> <a href="/ovulation/">임신 테스트 날짜</a>를 확인해 보세요.` : ''}`, warn: v.cycle < 24 || v.cycle > 38 ? '주기가 24일보다 짧거나 38일보다 길게 이어지면 산부인과에서 확인해 보는 것이 좋아요.' : '', table: { title: '앞으로 여섯 번', head: ['생리 시작', '배란 예상', '가임기'], rows } };
}
/* ---------- 시험관 ---------- 배양 일수만큼 자란 배아를 넣은 날 = 수정 뒤 n일. 예정일 = 이식일 + 266 − n (ACOG: 5일 배아 261일, 3일 배아 263일) */
export const ivfDue = (transfer, n) => plus(transfer, 266 - n);
function ivf(v, today) {
  const t = toDate(v.date), n = +v.stage; if (!t) return { bad: '이식한 날을 넣어 주세요.' };
  if (Math.abs(gap(t, today)) > 330) return { bad: '이식한 날을 다시 확인해 주세요. 오늘과 1년 넘게 떨어져 있어요.' };
  const due = ivfDue(t, n), lmp = plus(due, -280), d = gap(lmp, today), hcg = plus(t, 14 - n);
  return { cap: '출산예정일', big: ymdw(due), unit: '', sub: d >= 14 && d <= 300 ? `오늘은 <b>임신 ${Math.floor(d / 7)}주 ${d % 7}일</b>이에요. ${dday(due, today)}.` : `이식하는 날은 임신 ${Math.floor((14 + n) / 7)}주 ${(14 + n) % 7}일로 세요.`, table: { title: '앞으로 일정', head: ['언제', '날짜', ''], rows: [['피검사 무렵', md(hcg), '병원이 정한 날이 먼저예요'], ['아기집 보이는 때', md(plus(lmp, 35)), '5주'], ['심장 소리', md(plus(lmp, 49)), '7주 무렵'], ['1차 기형아 검사', `${md(plus(lmp, 77))} ~ ${md(plus(lmp, 97))}`, '11주~13주 6일'], ['정밀 초음파', `${md(plus(lmp, 140))} 무렵`, '20주'], ['임신성 당뇨 검사', `${md(plus(lmp, 168))} ~ ${md(plus(lmp, 202))}`, '24~28주']] } };
}
/* ---------- 교정 나이 ---------- */
function corrected(v, today) {
  const b = toDate(v.birth); if (!b) return { bad: '아기가 태어난 날을 넣어 주세요.' };
  if (b > today) return { bad: '태어난 날은 오늘이거나 그 전이어야 해요.' };
  if (!between(v.week, 22, 36)) return { bad: '이른둥이는 37주보다 먼저 태어난 아기예요. 태어난 주수를 22~36주로 넣어 주세요.' };
  if (!between(v.day, 0, 6)) return { bad: '일은 0~6으로 넣어 주세요.' };
  const early = 280 - (v.week * 7 + v.day), due = plus(b, early), real = gap(b, today), cor = real - early;
  const months = (from) => { let m = (today.getUTCFullYear() - from.getUTCFullYear()) * 12 + today.getUTCMonth() - from.getUTCMonth(); const at = (k) => { const y = from.getUTCFullYear(), mo = from.getUTCMonth() + k, last = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate(); return new Date(Date.UTC(y, mo, Math.min(from.getUTCDate(), last))); }; if (at(m) > today) m--; return [m, gap(at(m), today)]; };
  if (cor < 0) return { cap: '교정 나이', big: `예정일까지 ${-cor}일`, unit: '', sub: `아직 원래 예정일(${ymdw(due)}) 전이에요. 오늘은 임신 ${Math.floor((280 + cor) / 7)}주 ${(280 + cor) % 7}일과 같아요.`, rows: [['태어난 지', `${real}일`], ['먼저 태어난 날수', `${early}일`]] };
  const [m, d] = months(due), [rm2, rd] = months(b);
  if (rm2 >= 60) return { bad: '만 5세까지의 아기만 셈해요.' };
  return { cap: '교정 나이', big: m ? `${m}개월 ${d}일` : `${cor}일`, unit: '', sub: rm2 >= 24 ? '두 돌이 지나면 보통 실제 나이로 봐요.' : '키·몸무게와 발달은 이 나이로 비교하고, <b>예방접종은 태어난 날</b>로 맞춰요.', rows: [['실제 나이', `${rm2}개월 ${rd}일`], ['원래 예정일', ymdw(due)], ['먼저 태어난 날수', `${early}일 (${Math.floor(early / 7)}주 ${early % 7}일)`]] };
}
/* ---------- 혈액형 ---------- */
const GENO = { A: ['AA', 'AO'], B: ['BB', 'BO'], O: ['OO'], AB: ['AB'] };
const pheno = (x, y) => { const s = [x, y].sort().join(''); return s === 'AB' ? 'AB' : s.includes('A') ? 'A' : s.includes('B') ? 'B' : 'O'; };
export function childTypes(a, b) { const out = new Set(); for (const g of GENO[a]) for (const h of GENO[b]) for (const x of g) for (const y of h) out.add(pheno(x, y)); return ['A', 'B', 'O', 'AB'].filter((t) => out.has(t)); }
function blood(v) {
  const can = childTypes(v.f, v.m), no = ['A', 'B', 'O', 'AB'].filter((t) => !can.includes(t));
  const both = v.fr === '-' && v.mr === '-';
  return { cap: `${v.f}형과 ${v.m}형 사이 아이는`, big: can.map((t) => `${t}형`).join(' · '), unit: '', sub: no.length ? `<b>${no.map((t) => `${t}형`).join('·')}</b>은 보통 나오지 않아요.` : '네 가지가 모두 나올 수 있어요.', rows: [['Rh', both ? 'Rh−만 나와요' : 'Rh+와 Rh− 모두 나올 수 있어요']], warn: v.mr === '-' && v.fr === '+' ? '엄마가 Rh−이고 아이가 Rh+일 수 있으면 임신 28주 무렵과 출산 뒤에 주사를 맞는지 산부인과에 꼭 물어보세요.' : '' };
}
/* ---------- 허리둘레 ---------- 복부비만 남 90·여 85cm 이상(대한비만학회), 허리÷키 0.5 이상(NICE) */
function waist(v) {
  if (!between(v.waist, 40, 200)) return { bad: '허리둘레를 40~200cm 사이로 넣어 주세요.' };
  if (!between(v.h, 120, 220)) return { bad: '키를 120~220cm 사이로 넣어 주세요.' };
  const cut = v.sex === 'm' ? 90 : 85, over = v.waist >= cut, wr = Math.round(v.waist / v.h * 100) / 100, half = r1(v.h / 2);
  return { cap: `${v.sex === 'm' ? '남자' : '여자'} 허리 ${v.waist}cm (${r1(v.waist / 2.54)}인치)`, big: over ? '복부비만' : '기준 안', unit: '', tone: over ? 'warn' : '', sub: over ? `기준 ${cut}cm보다 <b>${r1(v.waist - cut)}cm</b> 커요.` : `기준 ${cut}cm까지 <b>${r1(cut - v.waist)}cm</b> 남았어요.`, rows: [['허리 ÷ 키', wr.toFixed(2)], ['내 키의 절반', `${half}cm`], ['키로 보면', v.waist / v.h >= 0.6 ? '많이 큰 편' : v.waist / v.h >= 0.5 ? '조금 큰 편' : '괜찮아요']] };
}
/* ---------- 강아지 임신 ---------- */
function dogpreg(v, today) {
  const d = toDate(v.date); if (!d) return { bad: '교배한 날을 넣어 주세요.' };
  if (Math.abs(gap(d, today)) > 200) return { bad: '교배한 날을 다시 확인해 주세요.' };
  const cat = v.pet === 'cat', mid = cat ? 65 : 63, a = cat ? 62 : 58, b = cat ? 71 : 72, n = gap(d, today), due = plus(d, mid);
  return { cap: '출산 예상일', big: mdw(due), unit: '', sub: `${n >= 0 && n <= b ? `오늘은 <b>${n}일째</b> · ` : ''}${dday(due, today)} · 보통 ${md(plus(d, a))} ~ ${md(plus(d, b))} 사이에 낳아요.`, table: { title: '챙길 때', head: ['언제', '날짜', '할 일'], rows: [['25~35일', `${md(plus(d, 25))} ~ ${md(plus(d, 35))}`, '초음파로 임신 확인'], ['마지막 3주', `${md(plus(d, mid - 21))}부터`, '사료를 조금씩 늘리고 나눠 먹이기'], ['낳기 1~2주 전', `${md(plus(d, mid - 14))} ~`, '병원에서 몇 마리인지 보고, 조용한 자리 마련'], ['낳기 하루 전', `${md(plus(d, mid - 1))} 무렵`, cat ? '숨을 곳을 찾고 밥을 덜 먹어요' : '체온이 37℃대로 떨어져요']] }, warn: n > b && n < 200 ? `${b}일이 지났는데 아직이라면 바로 동물병원에 가세요.` : '' };
}

/* ---------- 당화혈색소 ---------- 평균 혈당 = 28.7 × A1C − 46.7 (ADAG 2008), 전단계 5.7~6.4%·당뇨병 6.5% 이상 */
export const eag = (a) => Math.round(28.7 * a - 46.7 + 1e-9);
function a1c(v) {
  if (!between(v.a, 3, 18)) return { bad: '당화혈색소를 3~18% 사이로 넣어 주세요. 예: 5.8' };
  const a = r1(v.a), k = a >= 6.5 ? 2 : a >= 5.7 ? 1 : 0;
  return { cap: `당화혈색소 ${a.toFixed(1)}%`, big: ['정상', '당뇨 전단계', '당뇨병 범위'][k], unit: '', tone: k ? 'warn' : '', sub: `지난 두세 달 평균 혈당으로 바꾸면 <b>${eag(a)}mg/dL</b>쯤이에요.`, bar: { at: Math.max(2, Math.min(98, (a - 4) / 6 * 100)), cls: 'a1c', labels: ['정상 5.6까지', '전단계 5.7~6.4', '6.5부터'] }, warn: k === 2 ? '한 번의 수치로 정해지지 않아요. 내과에서 다시 재 보세요.' : k === 1 ? '몸무게를 5~7% 줄이고 꾸준히 걸으면 돌아올 수 있는 구간이에요. 1년에 한 번은 다시 재세요.' : '', table: { title: '수치별 평균 혈당', head: ['당화혈색소', '평균 혈당', ''], rows: [5, 5.6, 6, 6.5, 7, 8, 9, 10].map((x) => Object.assign([`${x}%`, `${eag(x)}mg/dL`, x >= 6.5 ? '당뇨병 범위' : x >= 5.7 ? '전단계' : '정상'], { on: x === a })) } };
}
/* ---------- 콩팥 ---------- CKD-EPI 2021 (혈청 크레아티닌), KDIGO 단계 */
export const egfr = (sex, age, cr) => { const f = sex === 'f', k = f ? 0.7 : 0.9, al = f ? -0.241 : -0.302; return 142 * Math.pow(Math.min(cr / k, 1), al) * Math.pow(Math.max(cr / k, 1), -1.2) * Math.pow(0.9938, age) * (f ? 1.012 : 1); };
const CKD = [[90, 'G1', '정상이거나 높아요'], [60, 'G2', '조금 낮아요'], [45, 'G3a', '낮아요'], [30, 'G3b', '꽤 낮아요'], [15, 'G4', '많이 낮아요'], [0, 'G5', '아주 낮아요']];
function kidney(v) {
  if (!between(v.age, 18, 110)) return { bad: '나이를 18~110세로 넣어 주세요. 어린이는 다른 식을 써요.' };
  if (!between(v.cr, 0.2, 15)) return { bad: '크레아티닌을 0.2~15mg/dL 사이로 넣어 주세요. 예: 0.9' };
  const g = Math.round(egfr(v.sex, v.age, v.cr)), c = CKD.find((x) => g >= x[0]);
  return { cap: '사구체여과율(콩팥이 거르는 힘)', big: String(g), unit: '', tone: g < 60 ? 'warn' : '', sub: `${c[1]}단계 · <b>${c[2]}</b>`, warn: g < 60 ? '건강검진에서는 60 아래를 다시 확인할 수치로 봐요. 물을 적게 마셨거나 운동한 다음 날에도 낮아질 수 있으니 내과에서 소변검사와 함께 다시 재 보세요.' : g < 90 ? '60~89는 소변에 단백질이 나오지 않으면 대개 병으로 보지 않아요.' : '', table: { title: '단계', head: ['단계', '수치', ''], rows: CKD.map(([lo, k, t], i) => Object.assign([k, i ? (lo ? `${lo}~${CKD[i - 1][0] - 1}` : '15 미만') : '90 이상', t], { on: k === c[1] })) } };
}
/* ---------- 빈혈 ---------- WHO 2024 */
export const HB = { m: ['남자 (15세부터)', 13], f: ['여자 (15세부터)', 12], p1: ['임신 1~13주', 11], p2: ['임신 14~27주', 10.5], p3: ['임신 28주부터', 11], k1: ['6~23개월', 10.5], k2: ['2~4세', 11], k3: ['5~11세', 11.5], k4: ['12~14세', 12] };
function anemia(v) {
  if (!between(v.hb, 3, 25)) return { bad: '혈색소를 3~25g/dL 사이로 넣어 주세요. 예: 11.8' };
  const [n, cut] = HB[v.who], low = v.hb < cut;
  return { cap: `${n} 혈색소 ${v.hb}g/dL`, big: low ? '빈혈 범위' : '기준 안', unit: '', tone: low ? 'warn' : '', sub: low ? `기준 ${cut.toFixed(1)}보다 <b>${r1(cut - v.hb).toFixed(1)}</b> 낮아요.` : `빈혈 기준은 ${cut.toFixed(1)}보다 낮을 때예요.`, warn: v.hb < 8 ? '많이 낮은 수치예요. 숨이 차거나 어지러우면 바로 병원에 가세요.' : low ? '철분이 모자란 것인지 다른 까닭인지는 피검사로 확인해요. 철분제는 진료를 받고 드세요.' : (v.who === 'm' && v.hb > 16.5) || (v.who === 'f' && v.hb > 15.5) ? '건강검진 정상 범위(남 16.5, 여 15.5)보다 높아요. 내과에서 한 번 확인해 보세요.' : '', table: { title: '누구에게 얼마부터 빈혈일까', head: ['누구', '이보다 낮으면'], rows: Object.keys(HB).map((k) => Object.assign([HB[k][0], HB[k][1].toFixed(1)], { on: k === v.who })) } };
}
/* ---------- 병역 ---------- 병역판정 신체검사 등 검사규칙 별표 2 (국방부령 제1139호, 2024-02-01). 키·몸무게·BMI 모두 소수 둘째 자리부터 버린다 */
const cut1 = (x) => Math.floor(x * 10 + 1e-9) / 10;
export function military(h0, w0) {
  const h = cut1(h0), w = cut1(w0), b = cut1(w / (h / 100) ** 2);
  const g = h <= 140 ? 6 : h < 146 ? 5 : h < 159 || h >= 204 ? 4 : b < 15 || b >= 40 ? 4 : b < 18.5 || b >= 30 ? 3 : b < 20 || b >= 25 ? 2 : 1;
  return { h, w, b, g, byHeight: h < 159 || h >= 204 };
}
const MIL = { 1: '현역', 2: '현역', 3: '현역', 4: '보충역', 5: '전시근로역', 6: '병역면제' };
function mil(v) {
  if (!between(v.h, 100, 230)) return { bad: '키를 100~230cm 사이로 넣어 주세요.' };
  if (!between(v.w, 25, 250)) return { bad: '몸무게를 25~250kg 사이로 넣어 주세요.' };
  const r = military(v.h, v.w), m2 = (r.h / 100) ** 2, up = (b) => (Math.ceil(b * m2 * 10 - 1e-9) / 10).toFixed(1);
  return { cap: r.byHeight ? `키 ${r.h}cm` : `BMI ${r.b.toFixed(1)}`, big: `${r.g}급`, unit: MIL[r.g], sub: r.byHeight ? '이 키는 몸무게와 상관없이 등급이 정해져요.' : '키와 몸무게만 본 등급이에요. 다른 병이 있으면 더 낮은 등급으로 정해져요.', table: r.byHeight ? null : { title: `키 ${r.h}cm이면`, head: ['등급', '몸무게', 'BMI'], rows: [['4급', `${up(15)}kg 아래`, '15 미만', 4, r.b < 15], ['3급', `${up(15)}kg부터`, '15~18.4', 3, r.b >= 15 && r.b < 18.5], ['2급', `${up(18.5)}kg부터`, '18.5~19.9', 2, r.b >= 18.5 && r.b < 20], ['1급', `${up(20)}kg부터`, '20~24.9', 1, r.b >= 20 && r.b < 25], ['2급', `${up(25)}kg부터`, '25~29.9', 2, r.b >= 25 && r.b < 30], ['3급', `${up(30)}kg부터`, '30~39.9', 3, r.b >= 30 && r.b < 40], ['4급', `${up(40)}kg부터`, '40 이상', 4, r.b >= 40]].map((x) => Object.assign(x.slice(0, 3), { on: x[4] })) } };
}
/* ---------- 비만약 ---------- 식약처 허가사항(위고비 2026-08·10월, 마운자로 2026-10월 변경분) — 어른 기준 */
function drug(v) {
  if (!between(v.h, 120, 220)) return { bad: '키를 120~220cm 사이로 넣어 주세요.' };
  if (!between(v.w, 30, 300)) return { bad: '몸무게를 30~300kg 사이로 넣어 주세요.' };
  const b = r1(v.w / (v.h / 100) ** 2), ill = v.ill === 'y', ok = b >= 30 || (b >= 27 && ill), m2 = (v.h / 100) ** 2;
  return { cap: `BMI ${b.toFixed(1)}`, big: ok ? '허가 기준 안' : '허가 기준 밖', unit: '', sub: b >= 30 ? 'BMI 30 이상이면 함께 앓는 병이 없어도 기준에 들어가요.' : b >= 27 ? (ill ? 'BMI 27~29.9에 관련된 병이 있어 기준에 들어가요.' : 'BMI 27~29.9는 고혈압·당뇨 같은 관련 병이 있어야 기준에 들어가요.') : 'BMI가 27보다 낮으면 살 빼는 약으로 허가된 대상이 아니에요.', rows: [['BMI 27이 되는 몸무게', `${r1(27 * m2)}kg`], ['BMI 30이 되는 몸무게', `${r1(30 * m2)}kg`]], warn: '기준에 들어가도 처방은 의사가 정해요. 임신했거나 준비 중이면 쓰지 않아요.' };
}
/* ---------- 단백질 ---------- 2025 한국인 영양소 섭취기준 권장섭취량(g/일) */
export const PROTEIN = [['19~29세', 65, 55], ['30~49세', 65, 50], ['50~64세', 60, 50], ['65~74세', 60, 50], ['75세 이상', 60, 50]];
export const PROTEIN_KIDS = [['1~2세', 20, 20], ['3~5세', 25, 25], ['6~8세', 35, 35], ['9~11세', 50, 45], ['12~14세', 60, 55], ['15~18세', 65, 55]];
const PFOOD = [['달걀', 6, '개', '1개 6g'], ['닭가슴살', 23, '덩이', '100g 23g'], ['두부', 8, '번', '100g(1/3모) 8g'], ['우유', 6, '컵', '200mL 6g']];
export const PACT = { base: [0.91, 0.91], gym: [1.4, 2], old: [1, 1.2] };
function protein(v) {
  if (!between(v.w, 25, 250)) return { bad: '몸무게를 25~250kg 사이로 넣어 주세요.' };
  const [a, b] = PACT[v.act], lo = Math.round(v.w * a), hi = Math.round(v.w * b), n = v.act === 'base' ? lo : Math.round((lo + hi) / 2);
  return { cap: '하루 단백질', big: lo === hi ? `${lo}` : `${lo}~${hi}`, unit: 'g', sub: `세 끼로 나누면 한 끼에 <b>${Math.round(n / 3)}g</b>쯤이에요.`, table: { title: `${n}g을 한 가지로만 채우면`, head: ['먹을 것', '얼마나', '단백질'], rows: PFOOD.map(([k, g, u, t]) => [k, k === '닭가슴살' ? `${Math.round(n / g * 10) * 10}g` : k === '두부' ? `${r1(n / g / 3)}모` : `${Math.round(n / g)}${u}`, t]) }, warn: '콩팥이 좋지 않으면 단백질을 늘리기 전에 의사와 상의하세요.' };
}
/* ---------- 소아 비만도 ---------- 질병관리청 2017 성장도표 BMI 백분위. env 는 engine/kids.mjs */
function obesity(v, today, env) {
  if (!env) return { bad: '계산을 불러오지 못했어요. 새로고침해 주세요.' };
  const b = toDate(v.birth); if (!b) return { bad: '아이 생일을 넣어 주세요.' };
  let m = (today.getUTCFullYear() - b.getUTCFullYear()) * 12 + today.getUTCMonth() - b.getUTCMonth(); if (today.getUTCDate() < b.getUTCDate()) m--;
  if (m < 36 || m > 227) return { bad: '만 3세부터 18세까지 볼 수 있어요. 더 어리면 <a href="/baby/percentile/">아기 성장 백분위</a>에서 봐 주세요.' };
  if (!between(v.h, 75, 210)) return { bad: '키를 75~210cm 사이로 넣어 주세요.' };
  if (!between(v.w, 8, 180)) return { bad: '몸무게를 8~180kg 사이로 넣어 주세요.' };
  const bmi = env.kidsBmi(v.h, v.w), c = env.kidsCheck('bmi', v.sex, m, bmi), m2 = (v.h / 100) ** 2, val = (z) => r1(env.kidsValue('bmi', v.sex, m, z) * m2);
  if (bmi < 8 || bmi > 60) return { bad: '키와 몸무게를 다시 봐 주세요.' };
  const lo = val(-1.6449), hi = val(1.0364), top = Math.min(val(1.6449), r1(25 * m2)), name = { obese: '비만', over: '과체중', under: '저체중', mid: '정상' }[c.band.key];
  return { cap: `만 ${Math.floor(m / 12)}세 ${m % 12}개월 · BMI ${bmi.toFixed(1)}`, big: name, unit: '', tone: name === '정상' ? '' : 'warn', sub: `또래 100명 가운데 가벼운 쪽에서 <b>${Math.max(1, Math.min(99, Math.round(c.pct)))}번째</b>쯤이에요.`, bar: { at: Math.max(2, Math.min(98, c.pct)), cls: 'kid', labels: ['저체중', '정상', '과체중·비만'] }, rows: [['이 키의 정상 몸무게', `${lo}~${hi}kg`], ['과체중', `${hi}kg부터`], ['비만', `${top}kg부터`]], warn: name === '비만' || name === '과체중' ? '크는 아이는 굶기지 말고 몸무게를 그대로 두면서 키가 크게 하는 것이 보통이에요. 소아청소년과에서 함께 정하세요.' : name === '저체중' ? '키와 몸무게가 함께 잘 늘고 있는지 소아청소년과에서 확인해 보세요.' : '' };
}
/* ---------- 초콜릿 ---------- Merck Veterinary Manual: 테오브로민+카페인 mg/g 과 mg/kg 증상 */
export const CHOCO = [['milk', '밀크', 2.3], ['dark', '다크', 5.6], ['cocoa', '코코아 가루', 28.5], ['bake', '제빵용(무가당)', 15.5], ['white', '화이트', 0.04]];
function choco(v) {
  if (!between(v.kg, 0.5, 90)) return { bad: '강아지 몸무게를 0.5~90kg 사이로 넣어 주세요.' };
  if (!between(v.g, 1, 3000)) return { bad: '먹은 양을 1~3,000g 사이로 넣어 주세요. 판 초콜릿 한 개는 보통 40~100g이에요.' };
  const c = CHOCO.find((x) => x[0] === v.kind), dose = v.g * c[2] / v.kg, k = dose >= 60 ? 3 : dose >= 40 ? 2 : dose >= 20 ? 1 : 0, at = (x) => { const g = x * v.kg / c[2]; return g > 3000 ? '3kg 넘게' : `${g < 10 ? r1(g) : comma(Math.round(g))}g`; };
  return { cap: `몸무게 1kg에 ${dose < 10 ? r1(dose) : Math.round(dose)}mg`, big: ['증상이 나올 양보다 적어요', '토하거나 설사할 수 있어요', '심장이 위험할 수 있어요', '경련이 올 수 있어요'][k], unit: '', tone: k ? 'warn' : '', sub: k ? '<b>지금 바로 동물병원에 전화하세요.</b> 먹은 시각, 포장지, 먹은 양을 알려 주세요.' : '그래도 처음 먹었거나 심장이 약한 아이라면 병원에 전화로 물어보세요.', warn: '집에서 억지로 토하게 하지 마세요. 증상은 6~12시간 뒤에 나오기도 해요. 떨거나 숨이 가쁘면 적게 먹었어도 바로 가세요.', table: { title: `${v.kg}kg 강아지에게 ${c[1]} 초콜릿`, head: ['증상', '이만큼부터'], rows: [['토함·설사·물을 많이 마심', at(20)], ['심장이 빨리 뜀', at(40)], ['경련', at(60)]] } };
}
/* ---------- 마음 검사 ---------- */
const HELP = '<a href="tel:109">109</a>(자살예방상담) · <a href="tel:1577-0199">1577-0199</a>(정신건강상담), 하루 내내 받아요.';
/* 임신 초기 피검사(β-hCG) — 48시간에 최소로 느는 폭: 처음 값 1,500 미만 49%, 1,500~3,000 40%, 3,000 초과 33% (AAFP 2019) */
export const hcgMin = (a) => (a < 1500 ? 0.49 : a <= 3000 ? 0.4 : 0.33);
function hcg(v) {
  if (!between(v.a, 1, 500000) || !between(v.b, 0, 500000)) return { bad: '두 번의 피검사 수치를 넣어 주세요. 단위는 mIU/mL이에요.' };
  if (!between(v.t, 12, 240)) return { bad: '두 검사 사이를 12~240시간으로 넣어 주세요. 이틀이면 48이에요.' };
  const r = v.b / v.a, two = Math.pow(r, 48 / v.t) - 1, need = hcgMin(v.a), ok = two >= need;
  if (v.b <= v.a) return { cap: '두 번째 수치가', big: v.b === v.a ? '그대로예요' : '줄었어요', unit: '', tone: 'warn', sub: `${comma(v.a)} → ${comma(v.b)}`, warn: '이 숫자만으로 정해지는 것은 없어요. 병원에 전화해 다시 검사할 날을 잡으세요. 배가 몹시 아프거나 피가 많이 나면 바로 가세요.' };
  const dbl = v.t * Math.LN2 / Math.log(r), days = dbl / 24, over = v.b > 6000;
  return { cap: '두 배가 되는 데', big: dbl < 72 ? String(Math.round(dbl)) : r1(days).toFixed(1), unit: dbl < 72 ? '시간' : '일', tone: ok || over ? '' : 'warn', sub: `이틀에 <b>${Math.round(two * 100)}%</b>씩 늘고 있어요. ${ok ? '초기 임신에서 보는 가장 느린 폭보다 빨라요.' : `이 구간에서 보는 가장 느린 폭(${need * 100}%)보다 느려요.`}`, rows: [['이틀 뒤 예상', comma(Math.round(v.b * (1 + two)))], ['이 구간의 최소 폭', `이틀에 ${need * 100}%`]], warn: over ? '6,000을 넘으면 원래 천천히 늘어요. 이때부터는 숫자보다 초음파로 봐요.' : ok ? '잘 늘고 있어도 아기집 자리는 초음파로 봐야 알 수 있어요.' : '느려도 괜찮은 임신이 있고, 이 숫자만으로 정해지지 않아요. 병원에서 다시 재 보세요. 배가 몹시 아프거나 피가 많이 나면 바로 가세요.' };
}
/* 골밀도 T점수 — WHO: −1.0 이상 정상, −2.5 초과 −1.0 미만 골감소증, −2.5 이하 골다공증 */
function bone(v) {
  if (!between(v.t, 0, 7)) return { bad: 'T점수를 0~7 사이로 넣어 주세요. 빼기 표시는 위에서 고르면 돼요.' };
  const t = v.sg === 'p' ? v.t : -v.t, k = t <= -2.5 ? 2 : t < -1 ? 1 : 0, sh = (x) => `${x > 0 ? '+' : x < 0 ? '−' : ''}${Math.abs(x).toFixed(1)}`;
  return { cap: `T점수 ${sh(t)}`, big: ['정상', '골감소증', '골다공증 범위'][k], unit: '', tone: k ? 'warn' : '', sub: ['뼈가 튼튼한 편이에요.', `골다공증(−2.5)까지 ${(t + 2.5).toFixed(1)} 남았어요. 지금부터 지키면 돼요.`, '작은 충격에도 부러질 수 있어요. 약으로 줄일 수 있으니 진료를 받으세요.'][k], warn: '허리뼈와 엉덩이뼈 가운데 <b>가장 낮은 값</b>으로 봐요. 생리를 하는 여성과 50세가 안 된 남성은 T점수가 아니라 Z점수로 봐요.' , table: { title: 'T점수 보는 법', head: ['T점수', '뜻'], rows: [['−1.0 이상', '정상'], ['−1.1 ~ −2.4', '골감소증'], ['−2.5 이하', '골다공증']].map((r, i) => Object.assign(r, { on: i === k })) } };
}
/* 인슐린 저항성 HOMA-IR = 공복 인슐린 × 공복혈당 ÷ 405. 2.34는 한국 어른(당뇨 없는 사람) 연구값 */
function homa(v) {
  if (!between(v.g, 40, 400)) return { bad: '공복혈당을 40~400mg/dL 사이로 넣어 주세요.' };
  if (!between(v.i, 0.5, 200)) return { bad: '공복 인슐린을 0.5~200μU/mL 사이로 넣어 주세요.' };
  const h = v.g * v.i / 405, hi = h >= 2.34;
  return { cap: 'HOMA-IR', big: h.toFixed(2), unit: '', tone: hi ? 'warn' : '', sub: hi ? '한국 어른 연구에서 나온 기준 2.34보다 <b>높아요</b>. 인슐린이 잘 듣지 않는 편이에요.' : '한국 어른 연구에서 나온 기준 2.34보다 <b>낮아요</b>.', warn: hi ? '허리둘레를 줄이고, 밥 먹고 걷고, 근력 운동을 하면 내려가요. 약이 필요한지는 의사와 정하세요.' : '', rows: [['이 혈당에서 2.34가 되는 인슐린', `${r1(2.34 * 405 / v.g)}μU/mL`]] };
}
/* 간섬유화 FIB-4 = 나이 × AST ÷ (혈소판[10⁹/L] × √ALT). 1.3(65세부터 2.0) 미만 낮음, 2.67 초과 높음 */
export const fib4 = (age, ast, alt, plt) => age * ast / (plt * Math.sqrt(alt));
function fib(v) {
  if (!between(v.age, 18, 110)) return { bad: '나이를 18~110세로 넣어 주세요.' };
  if (!between(v.ast, 3, 3000) || !between(v.alt, 3, 3000)) return { bad: 'AST와 ALT를 3~3,000 사이로 넣어 주세요.' };
  if (!between(v.plt, 10, 1500)) return { bad: '혈소판은 천 단위로 넣어 주세요. 결과표에 250이나 250,000이라고 적혀 있으면 250이에요.' };
  const f = fib4(v.age, v.ast, v.alt, v.plt), lo = v.age >= 65 ? 2 : 1.3, k = f > 2.67 ? 2 : f >= lo ? 1 : 0;
  return { cap: 'FIB-4', big: f.toFixed(2), unit: '', tone: k ? 'warn' : '', sub: ['간이 굳었을 가능성이 <b>낮은 편</b>이에요.', '이 숫자만으로는 알기 어려운 <b>가운데 구간</b>이에요. 간 탄력도 검사(파이브로스캔)를 물어보세요.', '간이 굳었는지 확인해야 하는 <b>높은 구간</b>이에요. 소화기내과에 가 보세요.'][k], warn: v.age < 35 ? '35세가 안 되면 이 계산이 잘 맞지 않아요.' : '감기나 약, 술 때문에 AST·ALT가 잠깐 올랐을 때는 높게 나와요. 나은 뒤에 다시 넣어 보세요.', rows: [['낮음', `${lo.toFixed(1)} 미만${v.age >= 65 ? ' (65세부터)' : ''}`], ['가운데', `${lo.toFixed(1)}~2.67`], ['높음', '2.67 초과']] };
}
/* 아이 잠 — 미국수면의학회 2016, 낮잠 포함 하루 합계 */
export const KSLEEP = [['i', '4~12개월', 12, 16, 6.5, 2], ['t', '1~2세', 11, 14, 7, 1], ['p', '3~5세', 10, 13, 7, 0], ['s', '6~12세', 9, 12, 7, 0], ['h', '13~18세', 8, 10, 7, 0]];
function ksleep(v) {
  if (!between(v.night, 0, 16) || !between(v.nap, 0, 12) || v.night + v.nap > 24) return { bad: '밤잠은 0~16시간, 낮잠은 0~12시간으로 넣어 주세요.' };
  const g = KSLEEP.find((x) => x[0] === v.age), s = r1(v.night + v.nap), k = s < g[2] ? -1 : s > g[3] ? 1 : 0, clock = (h) => { const m = Math.round((((7 - h) % 24) + 24) % 24 * 60); const hh = Math.floor(m / 60); return `${hh >= 18 ? '저녁' : hh >= 12 ? '낮' : '밤'} ${hh % 12 || 12}시${m % 60 ? ` ${m % 60}분` : ''}`; };
  const lo = g[2] - v.nap, hi = g[3] - v.nap;
  return { cap: `${g[1]} · 하루 ${s}시간`, big: k < 0 ? `${r1(g[2] - s)}시간 모자라요` : k > 0 ? '조금 많이 자요' : '알맞게 자요', unit: '', tone: k < 0 ? 'warn' : '', sub: `이 나이에는 낮잠까지 더해 하루 <b>${g[2]}~${g[3]}시간</b>을 권해요.`, warn: k > 0 ? '크느라 많이 자는 날도 있어요. 깨워도 축 처지거나 먹지 않으면 소아과에 가 보세요.' : '', rows: lo > 4 && hi < 16 ? [['아침 7시에 일어난다면', `${clock(hi)} ~ ${clock(lo)}에 재우기`]] : [] };
}
/* 운동 소모 칼로리 — 값은 data/exercises.mjs 와 같아야 한다(test.mjs 에서 맞춰 봄) */
export const BURN = [['walking', '걷기 (보통, 시속 4km)', 3], ['brisk-walking', '빠르게 걷기 (시속 5.6km)', 4.3], ['stairs', '계단 오르기', 8], ['running-8', '달리기 (시속 8km)', 8.3], ['running-10', '달리기 (시속 10km)', 9.8], ['jogging', '조깅 (시속 6.5km)', 6], ['cycling', '자전거 (보통, 시속 16~19km)', 6.8], ['spinning', '스피닝 · 실내 자전거 (격렬)', 8.5], ['swimming', '수영 (자유형, 보통)', 5.8], ['hiking', '등산', 6], ['jump-rope', '줄넘기 (보통)', 11], ['aerobics', '에어로빅 · 홈트 (고강도)', 7.3], ['hiit', '크로스핏 · 인터벌', 8], ['weight', '헬스 (웨이트, 보통)', 3.5], ['weight-hard', '헬스 (웨이트, 격렬)', 6], ['squat', '스쿼트 · 맨몸 운동 (보통)', 5], ['pilates', '필라테스', 3], ['yoga', '요가 (하타)', 2.5], ['stretching', '스트레칭', 2.3], ['soccer', '축구', 7], ['basketball', '농구', 6.5], ['badminton', '배드민턴', 5.5], ['tennis', '테니스', 7.3], ['table-tennis', '탁구', 4], ['golf', '골프 (걸어서)', 4.8], ['bowling', '볼링', 3], ['dance', '춤 (댄스, 보통)', 5], ['kickboxing', '킥복싱 · 복싱 (샌드백)', 7.5], ['skating', '인라인 · 스케이트', 7], ['skiing', '스키 · 보드', 7], ['cleaning', '청소 (집안일)', 3.3]];
function burn(v) {
  if (!between(v.kg, 20, 250)) return { bad: '몸무게를 20~250kg 사이로 넣어 주세요.' };
  if (!between(v.min, 1, 1440)) return { bad: '시간을 1~1,440분 사이로 넣어 주세요.' };
  const e = BURN.find((x) => x[0] === v.ex), k = e[2] * 3.5 * v.kg / 200 * v.min, near = ['walking', 'running-8', 'cycling', 'swimming', 'stairs', 'jump-rope'].filter((s) => s !== v.ex).slice(0, 5).map((s) => BURN.find((x) => x[0] === s));
  return { cap: `${e[1]} ${Math.round(v.min)}분`, big: comma(Math.round(k)), unit: 'kcal', sub: `밥 ${r1(k / 300)}공기만큼이에요. 이만큼 써서 살 1kg을 빼려면 ${comma(Math.ceil(7700 / k))}번 해야 해요.`, table: { title: '같은 칼로리를 다른 운동으로', head: ['운동', '시간'], rows: near.map((x) => [x[1], `${Math.round(k / (x[2] * 3.5 * v.kg / 200))}분`]) } };
}
export const PHQ_Q = ['일 또는 여가 활동을 하는 데 흥미나 즐거움을 느끼지 못함', '기분이 가라앉거나, 우울하거나, 희망이 없음', '잠이 들거나 계속 잠을 자는 것이 어려움, 또는 잠을 너무 많이 잠', '피곤하다고 느끼거나 기운이 거의 없음', '입맛이 없거나 과식을 함', '자신을 부정적으로 봄 — 혹은 자신이 실패자라고 느끼거나 자신 또는 가족을 실망시킴', '신문을 읽거나 텔레비전 보는 것과 같은 일에 집중하는 것이 어려움', '다른 사람들이 주목할 정도로 너무 느리게 움직이거나 말을 함. 또는 반대로 평상시보다 많이 움직여서, 너무 안절부절 못하거나 들떠 있음', '자신이 죽는 것이 더 낫다고 생각하거나 어떤 식으로든 자신을 해칠 것이라고 생각함'];
export const GAD_Q = ['초조하거나 불안하거나 조마조마하게 느낀다', '걱정하는 것을 멈추거나 조절할 수가 없다', '여러 가지 것들에 대해 걱정을 너무 많이 한다', '편하게 있기가 어렵다', '너무 안절부절못해서 가만히 있기가 힘들다', '쉽게 짜증이 나거나 쉽게 성을 내게 된다', '마치 끔찍한 일이 생길 것처럼 두렵게 느껴진다'];
const answers = (v, n) => { const a = []; for (let i = 1; i <= n; i++) if (/^[0-3]$/.test(v['q' + i])) a.push(+v['q' + i]); return a; };
function phq(v) {
  const a = answers(v, 9), dark = +v.q9 > 0, sos = `<b>지금 많이 힘들다면 혼자 있지 말고 전화하세요.</b> ${HELP}`;
  if (a.length < 9) return { wait: `${a.length} / 9`, warn: dark ? sos : '' };
  const s = a.reduce((x, y) => x + y, 0), k = s >= 20 || dark ? 3 : s >= 10 ? 2 : s >= 5 ? 1 : 0;
  return { cap: `${s}점 (27점 만점)`, big: ['우울 증상이 거의 없어요', '가벼운 우울 증상', '중간 정도 우울 증상', '심한 우울 증상이 의심돼요'][k], unit: '', tone: k > 1 ? 'warn' : '', sub: ['지금처럼 잘 자고, 자주 걷고, 사람을 만나세요.', '2주 뒤에 다시 해 보세요. 점수가 오르면 상담을 받아 보세요.', '정신건강의학과나 가까운 정신건강복지센터에서 이야기해 보세요.', '혼자 버티지 말고 되도록 빨리 정신건강의학과에 가 보세요.'][k], warn: dark ? sos : k > 1 ? `상담 전화는 ${HELP}` : '' };
}
function gad(v) {
  const a = answers(v, 7); if (a.length < 7) return { wait: `${a.length} / 7` };
  const s = a.reduce((x, y) => x + y, 0), k = s >= 15 ? 3 : s >= 10 ? 2 : s >= 5 ? 1 : 0;
  return { cap: `${s}점 (21점 만점)`, big: ['불안이 거의 없어요', '가벼운 불안', '중간 정도 불안', '심한 불안'][k], unit: '', tone: k > 1 ? 'warn' : '', sub: ['지금은 걱정할 만한 점수가 아니에요.', '커피를 줄이고 잠을 챙긴 뒤 2주 뒤에 다시 해 보세요.', '10점부터는 상담을 받아 보라고 권해요.', '일상이 힘들 수 있는 점수예요. 정신건강의학과에 가 보세요.'][k], warn: k > 1 ? `상담 전화는 ${HELP}` : '' };
}

/* ---------- 악력·왕복오래달리기 — 국민체력100 건강체력 기준(한국스포츠개발원 2018, nfa.kspo.or.kr 체력관리정보)을 그대로 옮김.
 * [나이부터, 나이까지, 남 위험 상한, 남 건강 하한, 여 위험 상한, 여 건강 하한] */
export const GRIP = [[13, 13, 38.3, 44.8, 33.5, 43.3], [14, 14, 41.4, 48.2, 33.6, 43.8], [15, 15, 44.1, 51.3, 33, 43.4], [16, 16, 46.1, 53.6, 32.3, 43.1], [17, 17, 47.1, 54.6, 33.4, 44.9], [18, 18, 47.7, 55.1, 35, 47.1], [19, 29, 43.3, 58.2, 35.5, 47.6], [30, 39, 46.4, 59, 34.6, 45.7], [40, 49, 47.4, 59, 33.8, 44.1], [50, 59, 46.7, 58, 32.9, 42.3], [60, 64, 45.3, 56.2, 31.6, 40.5]];
export const GRIP_OLD = [[65, 69, 29, 34, 17.9, 21.8], [70, 74, 26.4, 31.9, 16.9, 20.5], [75, 120, 23.5, 28.5, 14.9, 19]];
export const SHUTTLE = [[13, 13, 21, 35, 14, 23], [14, 14, 24, 41, 14, 23], [15, 15, 25, 43, 14, 23], [16, 16, 25, 44, 14, 23], [17, 17, 25, 44, 14, 24], [18, 18, 25, 44, 14, 25], [19, 24, 30, 46, 13, 22], [25, 29, 25, 39, 12, 20], [30, 34, 22, 35, 11, 18], [35, 39, 20, 32, 10, 18], [40, 44, 19, 31, 10, 17], [45, 49, 17, 28, 9, 16], [50, 54, 14, 25, 8, 14], [55, 59, 11, 21, 7, 12], [60, 64, 9, 18, 6, 11]];
export const ageSpan = (r) => (r[1] > 100 ? `${r[0]}세 이상` : r[0] === r[1] ? `${r[0]}세` : `${r[0]}~${r[1]}세`);
const fitRow = (list, age, sex) => { const r = list.find((x) => age >= x[0] && age <= x[1]); return r ? { span: ageSpan(r), lo: sex === 'm' ? r[2] : r[4], hi: sex === 'm' ? r[3] : r[5] } : null; };
const fitOf = (x, f) => (x >= f.hi ? ['건강', ''] : x <= f.lo ? ['위험', 'warn'] : ['개선', 'mid']);
function grip(v) {
  if (!between(v.age, 13, 110) || v.age % 1) return { bad: '나이를 13살부터 넣어 주세요.' };
  if (!between(v.g, 1, 120)) return { bad: '악력을 1~120kg 사이로 넣어 주세요.' };
  const old = v.age >= 65; if (!old && !between(v.w, 25, 250)) return { bad: '몸무게를 25~250kg 사이로 넣어 주세요.' };
  const f = fitRow(old ? GRIP_OLD : GRIP, v.age, v.sex), x = old ? v.g : r1(v.g / v.w * 100 + 1e-9), t = fitOf(x, f);
  const kg = (p) => (old ? p : Math.ceil(p * v.w / 10 - 1e-9) / 10), need = kg(f.hi), who = `${f.span} ${v.sex === 'm' ? '남자' : '여자'}`;
  return { cap: `${who}, 악력 ${v.g}kg`, big: t[0], unit: '구역', tone: t[1], sub: t[0] === '건강' ? '또래 기준으로 힘이 좋은 편이에요.' : `<b>${r1(need - v.g)}kg</b> 더 세지면 건강 구역이에요.`, rows: [...(old ? [] : [['몸무게에 견준 악력', `${x}%`]]), ['건강 구역', `${need}kg부터`], ['위험 구역', old ? `${f.lo}kg까지` : `${Math.floor(f.lo * v.w / 10 + 1e-9) / 10}kg까지`]] };
}
function shuttle(v) {
  if (!between(v.age, 13, 64) || v.age % 1) return { bad: '기준표가 13살부터 64살까지예요. 그 사이 나이를 넣어 주세요.' };
  if (!between(v.n, 0, 250) || v.n % 1) return { bad: '횟수를 0~250 사이로 넣어 주세요.' };
  const f = fitRow(SHUTTLE, v.age, v.sex), t = fitOf(v.n, f);
  return { cap: `${f.span} ${v.sex === 'm' ? '남자' : '여자'}, ${v.n}회`, big: t[0], unit: '구역', tone: t[1], sub: t[0] === '건강' ? '또래 기준으로 심폐 체력이 좋은 편이에요.' : `<b>${f.hi - v.n}번</b> 더 뛰면 건강 구역이에요.`, rows: [['건강 구역', `${f.hi}회부터`], ['위험 구역', `${f.lo}회까지`], ['뛴 거리', `${comma(v.n * 20)}m`]] };
}
/* ---------- 대사증후군 ---------- 다섯 가지 가운데 셋 이상 (질병관리청 국가건강정보포털, 수치는 서울시 대사증후군 관리사업 안내) */
function metab(v) {
  const m = v.sex === 'm', wc = m ? 90 : 85, hc = m ? 40 : 50, has = (x) => isFinite(x), out = (x, a, b) => has(x) && !between(x, a, b);
  if (out(v.waist, 40, 200) || out(v.sbp, 60, 260) || out(v.dbp, 30, 160) || out(v.glu, 30, 600) || out(v.tg, 10, 5000) || out(v.hdl, 5, 200)) return { bad: '숫자를 다시 확인해 주세요. 모르는 칸은 비워도 돼요.' };
  const bp = v.bpm === 'y' || v.sbp >= 130 || v.dbp >= 85 ? 1 : has(v.sbp) && has(v.dbp) ? 0 : null;
  const L = [['허리둘레', has(v.waist) ? (v.waist >= wc ? 1 : 0) : null, `${wc}cm 이상`], ['혈압', bp, '130/85 이상'], ['공복혈당', v.gm === 'y' ? 1 : has(v.glu) ? (v.glu >= 100 ? 1 : 0) : null, '100 이상'], ['중성지방', has(v.tg) ? (v.tg >= 150 ? 1 : 0) : null, '150 이상'], ['HDL 콜레스테롤', has(v.hdl) ? (v.hdl < hc ? 1 : 0) : null, `${hc} 미만`]];
  const n = L.filter((x) => x[1] === 1).length, un = L.filter((x) => x[1] === null).length, yes = n >= 3, dunno = !yes && n + un >= 3;
  if (un === 5) return { bad: '검진 결과표에서 아는 숫자만 넣어 보세요.' };
  return { cap: `다섯 가지 중 ${n}가지 해당`, big: yes ? '대사증후군' : dunno ? '아직 몰라요' : '아니에요', unit: '', tone: yes ? 'warn' : '', sub: yes ? '심장병과 당뇨병 위험이 높아진 상태예요. 병원에서 한 번 상담해 보세요.' : dunno ? `빈칸 <b>${un}개</b>를 채우면 알 수 있어요.` : n ? `<b>${3 - n}가지</b>가 더 겹치면 대사증후군이에요. 걸린 것부터 관리해 보세요.` : '걸린 것이 하나도 없어요.', rows: L.map(([a, b, c]) => [`${a} <small>${c}</small>`, b === null ? '모름' : b ? '<b class="c2-hit">해당</b>' : '괜찮아요']) };
}
/* ---------- 모유 보관 ---------- 미국 보건복지부 여성건강국(womenshealth.gov) 표. [키, 이름, 시간, 달, 덧붙일 말, 언제부터] */
export const MILK = [['room', '실온 (25℃까지)', 4, 0, '더운 방이면 더 빨리 먹이세요.', '짠'], ['bag', '아이스팩 넣은 가방', 24, 0, '그 뒤에는 냉장고나 냉동실로 옮겨요.', '짠'], ['fridge', '냉장고 (4℃)', 96, 0, '문 쪽 말고 안쪽에 두세요. 나흘 안에 못 먹이면 처음부터 얼려요.', '짠'], ['freezer', '냉동실 (−18℃)', 0, 6, '늦어도 열두 달 안에는 먹여요.', '짠'], ['thaw', '냉장고에서 녹인 것', 24, 0, '다시 얼리지 마세요.', '다 녹은'], ['warm', '데웠거나 실온이 된 것', 2, 0, '다시 얼리지 마세요.', '데운'], ['left', '먹다 남은 것', 2, 0, '시간이 지나면 버려요.', '다 먹은']];
const hourKo = (h) => (h === 0 ? '밤 12시' : h === 12 ? '낮 12시' : h < 6 ? `새벽 ${h}시` : h < 12 ? `오전 ${h}시` : h < 18 ? `오후 ${h - 12}시` : `저녁 ${h - 12}시`);
function milk(v, today) {
  const d = toDate(v.date), r = MILK.find((x) => x[0] === v.where) || MILK[0], h = +v.hour; if (!d || !(h >= 0 && h < 24)) return { bad: '날짜를 넣어 주세요.' };
  let e, eh = h; if (r[3]) { e = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + r[3], 1)); const last = new Date(Date.UTC(e.getUTCFullYear(), e.getUTCMonth() + 1, 0)).getUTCDate(); e = plus(e, Math.min(d.getUTCDate(), last) - 1); } else { const t = h + r[2]; e = plus(d, Math.floor(t / 24)); eh = t % 24; }
  const past = gap(today, e) < 0;
  return { cap: r[1], big: r[3] ? `${ymdw(e)}까지` : `${mdw(e)}<br>${hourKo(eh)}까지`, unit: '', tone: past ? 'warn' : '', sub: past ? '<b>이미 지났어요.</b> 먹이지 말고 버리세요.' : r[4], rows: [[`${r[5]} 때`, `${md(d)} ${hourKo(h)}`], ['둘 수 있는 시간', r[3] ? '여섯 달까지가 좋아요' : r[2] === 96 ? '나흘' : `${r[2]}시간`]] };
}
/* ---------- 나이별 평균 키·몸무게 ---------- 국민건강보험공단 건강검진통계 2024 (KOSIS 350-DT_35007_N130·N132, 전국). 새 해 값은 2월쯤 나온다. [키, 이름, 남 키, 남 몸무게, 여 키, 여 몸무게] */
export const AVG = [['19', '19세 이하', 174.23, 75.45, 161.86, 60.25], ['20', '20대', 174.19, 76.81, 161.83, 58.57], ['30', '30대', 174.55, 79.76, 161.91, 60.19], ['40', '40대', 173.87, 78.36, 160.93, 60.19], ['50', '50대', 171.14, 73.89, 158.3, 58.9], ['60', '60대', 168.29, 69.84, 155.57, 57.96], ['70', '70대', 165.81, 66.86, 152.85, 57.1], ['80', '80세 이상', 163.76, 63.53, 149.29, 53.68], ['all', '전체', 171.56, 74.72, 158.37, 58.78]];
function avg(v) {
  const r = AVG.find((x) => x[0] === v.age) || AVG[2], m = v.sex === 'm', h = r1(m ? r[2] : r[4]), w = r1(m ? r[3] : r[5]), who = `${r[1]} ${m ? '남자' : '여자'}`;
  if ((isFinite(v.h) && !between(v.h, 100, 230)) || (isFinite(v.w) && !between(v.w, 25, 250))) return { bad: '키와 몸무게를 다시 확인해 주세요. 비워 두어도 평균은 나와요.' };
  const cmp = (a, b, u, up, dn) => { const d = r1(a - b); return d === 0 ? '평균과 같아요' : `평균보다 ${Math.abs(d)}${u} ${d > 0 ? up : dn}`; }, has = isFinite(v.h);
  return { cap: `${who} 평균`, big: `${h.toFixed(1)}cm<br>${w.toFixed(1)}kg`, unit: '', tone: '', sub: '', rows: [...(has ? [['내 키', cmp(v.h, h, 'cm', '커요', '작아요')]] : []), ...(isFinite(v.w) ? [['내 몸무게', cmp(v.w, w, 'kg', '무거워요', '가벼워요')]] : []), ['평균 키와 몸무게의 BMI', (w / (h / 100) ** 2).toFixed(1)], ...(has && isFinite(v.w) ? [['내 BMI', (v.w / (v.h / 100) ** 2).toFixed(1)]] : [])] };
}
/* ---------- 혈액검사 결과 보기 ---------- 질병관리청 국가건강정보포털 「총혈구검사」「임상 화학 검사」의 성인 참고범위. [키, 이름, 단위, [남 아래, 위], [여 아래, 위], 높을 때, 낮을 때, 묶음]. 혈당·콜레스테롤·간수치·혈색소·요산은 검진 기준이 따로 있어 그 쪽으로 보낸다 */
export const BLOOD = [
  ['wbc', '백혈구 (WBC)', '/µL', [4000, 10000], 0, '감염, 염증, 다친 뒤, 심한 운동이나 스트레스, 임신 때 높아질 수 있어요. 드물게 혈액암에서도 높아요.', '심한 감염, 영양 부족, 약, 항암치료, 혈액 질환에서 낮아질 수 있어요.', '혈구'],
  ['neu', '호중구', '%', [40, 72], 0, '감염, 염증, 스테로이드 약에서 높아질 수 있어요.', '골수 질환, 약, 항암치료, 심한 감염에서 낮아질 수 있어요.', '혈구'],
  ['lym', '림프구', '%', [20, 45], 0, '바이러스 감염, 간염, 결핵에서 높아질 수 있어요. 드물게 혈액암에서도 높아요.', '자가면역질환, 영양 부족, 면역억제제에서 낮아질 수 있어요.', '혈구'],
  ['eos', '호산구', '%', [0, 7], 0, '알레르기, 피부질환, 기생충 감염에서 높아질 수 있어요.', '', '혈구'],
  ['rbc', '적혈구 (RBC)', '백만/µL', [4.2, 5.4], [3.8, 5.2], '탈수, 흡연, 폐질환에서 높아질 수 있어요.', '출혈, 빈혈, 만성질환에서 낮아질 수 있어요.', '혈구'],
  ['hct', '적혈구 용적률 (Hct)', '%', [41, 51], [36, 45], '탈수, 흡연, 폐질환에서 높아질 수 있어요.', '빈혈에서 낮아져요. 임신 중에도 낮아질 수 있어요.', '혈구'],
  ['mcv', '적혈구 크기 (MCV)', 'fL', [80, 96], 0, '비타민 B12·엽산 부족, 술, 간질환에서 커질 수 있어요.', '철이 모자란 빈혈, 만성질환 빈혈에서 작아질 수 있어요.', '혈구'],
  ['plt', '혈소판 (PLT)', '/µL', [150000, 450000], 0, '출혈, 철이 모자란 빈혈, 운동 뒤, 스트레스에서 높아질 수 있어요. 골수 질환일 때도 있어요.', '골수에서 덜 만들어질 때 낮아질 수 있어요. 피가 뭉쳐 실제보다 낮게 재지기도 해서 다시 재 보는 일이 많아요.', '혈구'],
  ['bun', '요소질소 (BUN)', 'mg/dL', [10, 26], 0, '콩팥 기능이 떨어졌을 때, 탈수, 위장관 출혈, 심부전에서 높아질 수 있어요.', '임신, 영양 부족, 심한 간질환에서 낮아질 수 있어요.', '콩팥·전해질'],
  ['na', '나트륨 (Na)', 'mmol/L', [135, 145], 0, '몸의 물이 소변으로 많이 빠져나갈 때 높아질 수 있어요.', '설사, 땀을 많이 흘렸을 때, 이뇨제, 물을 너무 많이 마셨을 때, 심부전에서 낮아질 수 있어요.', '콩팥·전해질'],
  ['k', '칼륨 (K)', 'mmol/L', [3.5, 5.5], 0, '콩팥 기능이 떨어졌을 때, 탈수, 당뇨, 칼륨을 너무 많이 먹었을 때 높아질 수 있어요. 심장 박동에 영향을 주니 바로 병원에 물어보세요.', '구토, 설사, 이뇨제에서 낮아질 수 있어요. 심장 박동에 영향을 주니 바로 병원에 물어보세요.', '콩팥·전해질'],
  ['cl', '염소 (Cl)', 'mEq/L', [98, 110], 0, '탈수나 과호흡에서 높아질 수 있어요.', '계속 토했을 때, 나트륨이 낮을 때 함께 낮아질 수 있어요.', '콩팥·전해질'],
  ['ca', '칼슘 (Ca)', 'mg/dL', [8.8, 10.5], 0, '부갑상선 항진증, 갑상선 항진증, 비타민 D를 너무 많이 먹었을 때 높아질 수 있어요. 암이 뼈로 옮겼을 때도 높아요.', '비타민 D 부족, 칼슘을 적게 먹을 때, 콩팥병, 알부민이 낮을 때 낮아질 수 있어요.', '콩팥·전해질'],
  ['p', '인 (P)', 'mg/dL', [2.5, 4.5], 0, '콩팥병, 부갑상선 기능 저하에서 높아질 수 있어요.', '영양 부족, 술, 제산제를 오래 먹을 때, 비타민 D 부족에서 낮아질 수 있어요.', '콩팥·전해질'],
  ['tp', '총단백', 'g/dL', [6, 8], 0, '탈수에서 높아질 수 있어요.', '간질환, 콩팥병, 영양 부족에서 낮아질 수 있어요.', '간·단백질'],
  ['alb', '알부민', 'g/dL', [3.3, 5.2], 0, '탈수에서 높아질 수 있어요.', '간질환, 콩팥병, 영양 부족에서 낮아질 수 있어요.', '간·단백질'],
  ['alp', '알칼리인산분해효소 (ALP)', 'IU/L', [30, 115], 0, '쓸개즙이 잘 빠지지 않을 때, 뼈 질환에서 높아질 수 있어요. 자라는 아이는 원래 어른보다 높아요.', '', '간·단백질'],
  ['ldh', '젖산탈수소효소 (LDH)', 'IU/L', [100, 225], 0, '간, 심장, 혈액 등 여러 곳이 상했을 때 높아질 수 있어요. 이것만으로는 어디인지 알 수 없어요.', '', '간·단백질'],
  ['bil', '총빌리루빈', 'mg/dL', [0.2, 1.2], 0, '간질환, 쓸개길이 막혔을 때, 적혈구가 많이 깨질 때 높아질 수 있어요. 눈이나 피부가 노래지면 바로 병원에 가세요.', '', '간·단백질']];
export const bloodRange = (r, f) => { const x = (f && r[4]) || r[3], n = (a) => a.toLocaleString('en-US'); return x[0] ? `${n(x[0])}~${n(x[1])}` : `${n(x[1])} 이하`; };
function cbc(v) {
  const r = BLOOD.find((x) => x[0] === v.item) || BLOOD[0], f = v.sex === 'f', x = (f && r[4]) || r[3], rng = bloodRange(r, f), who = r[4] ? (f ? ' · 여자' : ' · 남자') : '';
  const rows = [['참고 범위', `${rng} ${r[2]}`]]; let n = v.val;
  if (!isFinite(n)) return { cap: `${r[1].split(' (')[0]} 참고 범위${who}`, big: rng, unit: r[2], tone: '', sub: '결과지에 적힌 숫자를 넣으면 높은지 낮은지 보여 드려요.', rows: [...(r[5] ? [['높으면', r[5]]] : []), ...(r[6] ? [['낮으면', r[6]]] : [])] };
  if (r[0] === 'wbc' && n < 200) n = Math.round(n * 1000); if (r[0] === 'plt' && n < 3000) n = Math.round(n * 1000);
  if (n > x[1] * 20 || (r[2] === '%' && n > 100)) return { bad: '숫자가 너무 커요. 고른 항목과 단위가 결과지와 같은지 봐 주세요.' };
  const st = n > x[1] ? '높아요' : n < x[0] ? '낮아요' : '범위 안이에요', why = n > x[1] ? r[5] : n < x[0] ? r[6] : '';
  if (n !== v.val) rows.unshift(['바꿔 읽으면', `${n.toLocaleString('en-US')} ${r[2]}`]);
  return { cap: `${r[1].split(' (')[0]} ${v.val.toLocaleString('en-US')}${who}`, big: st, unit: '', tone: why ? 'warn' : st === '낮아요' ? '' : 'ok', sub: why || (st === '범위 안이에요' ? '참고 범위에 들어가요.' : '근거로 쓴 자료에는 낮을 때 설명이 없어요. 걱정되면 병원에 물어보세요.'), rows };
}
/* ---------- 니코틴 의존도 ---------- 파거스트롬 검사(FTND) 여섯 문항, 구간은 국민건강보험공단이 옮긴 한국건강증진개발원 보건소 금연클리닉 상담 매뉴얼(0~3, 4~6, 7~10). 보기의 차례가 곧 점수 */
export const FTND_Q = ['아침에 일어나서 첫 담배를 언제 피우나요?', '금연 구역에서 담배를 참기 어렵나요?', '하루 중 아침 첫 담배가 가장 맛있나요?', '하루에 몇 개비 피우나요?', '오후보다 오전에 더 자주 피우나요?', '아파서 누워 있는 날에도 피우나요?'];
function ftnd(v) {
  const a = answers(v, 6); if (a.length < 6) return { wait: `${a.length} / 6` };
  const s = a.reduce((x, y) => x + y, 0), k = s >= 7 ? 2 : s >= 4 ? 1 : 0;
  return { cap: `${s}점 (10점 만점)`, big: ['의존도가 낮아요', '의존도가 중간이에요', '의존도가 높아요'][k], unit: '', tone: k > 1 ? 'warn' : '', sub: ['마음먹고 끊어 볼 만한 때예요. 담배와 라이터부터 치워 보세요.', s === 6 ? '6점부터는 니코틴 패치나 껌, 금연 상담을 함께 쓰는 것이 좋아요.' : '혼자 참기보다 상담을 받으며 끊는 것이 좋아요.', '의지만으로는 힘들어요. 병원이나 보건소에서 약과 상담을 함께 받으세요.'][k], rows: [['무료 금연상담전화', '<a href="tel:1544-9030">1544-9030</a>'], ['보건소 금연클리닉', '가까운 보건소에서 무료']] };
}
/* ---------- 정상 맥박 ---------- 쉬고 있을 때 1분 맥박. MedlinePlus(미국 국립의학도서관) 「Pulse」 나이별 범위. [키, 이름, 아래, 위] */
export const PULSE = [['nb', '신생아 (한 달까지)', 70, 190], ['inf', '1~11개월', 80, 160], ['a1', '1~2세', 80, 130], ['a3', '3~4세', 80, 120], ['a5', '5~6세', 75, 115], ['a7', '7~9세', 70, 110], ['ad', '10세부터 어른', 60, 100]];
/* 누른 시각(ms)들 → 1분 맥박. 3초 넘게 쉬면 그 뒤부터 다시 센다. 여섯 번부터 답한다 */
export function tapBpm(ts) { let a = 0; for (let i = 1; i < ts.length; i++) if (ts[i] - ts[i - 1] > 3000) a = i; const n = ts.length - a; return { n, bpm: n >= 6 ? Math.round(60000 * (n - 1) / (ts[ts.length - 1] - ts[a])) : null }; }
function pulse(v) {
  const r = PULSE.find((x) => x[0] === v.age) || PULSE[6], ad = r[0] === 'ad', rng = `${r[2]}~${r[3]}`;
  if (!isFinite(v.bpm)) return { cap: `${r[1]} 정상 맥박`, big: rng, unit: '회', tone: '', sub: '쉬고 있을 때 1분 동안 뛰는 수예요. 위 단추를 눌러 재거나 숫자를 넣어 보세요.', rows: [] };
  if (!between(v.bpm, 25, 260)) return { bad: '맥박을 25~260 사이로 넣어 주세요.' };
  const hi = v.bpm > r[3], lo = v.bpm < r[2];
  const sub = hi ? '움직인 뒤, 긴장, 커피, 열, 탈수 때도 빨라져요. 10분 쉬고 다시 재 보세요. 그래도 빠르면 병원에서 확인하세요.' : lo ? (ad ? (v.bpm >= 40 ? '운동을 많이 하는 사람은 40~60회도 흔하고, 잘 때도 느려져요. 어지럽거나 기운이 없으면 병원에 가세요.' : '많이 느린 편이에요. 다시 재 보고 그대로면 병원에서 심전도를 받아 보세요.') : '다시 재 보고 그대로면 소아청소년과에 물어보세요.') : '쉬고 있을 때라면 정상 범위예요.';
  return { cap: `${r[1]} · 1분에 ${Math.round(v.bpm)}회`, big: hi ? '빨라요' : lo ? (ad && v.bpm >= 50 ? '조금 느려요' : '느려요') : '정상이에요', unit: '', tone: hi || (lo && !(ad && v.bpm >= 50)) ? 'warn' : lo ? '' : 'ok', sub, rows: [['정상 범위', `${rng}회`]], warn: hi || lo ? '가슴이 아프거나 숨이 차거나 쓰러질 것 같으면 바로 119에 전화하세요.' : '' };
}
/* ---------- 골격근지수(SMI)·근감소증 ---------- 아시아 근감소증 연구회 2025년 합의(AWGS 2025, Nature Aging). 인바디처럼 전기로 재는 기계(BIA) 기준. [남, 여] — 이 값보다 작으면 적은 편. 근육량과 악력이 함께 낮아야 근감소증 */
export const SMI = { mid: { n: '50~64세', m: [7.6, 34], f: [5.7, 20] }, old: { n: '65세 이상', m: [7, 28], f: [5.7, 18] } };
function smi(v) {
  const g = SMI[v.age === 'old' ? 'old' : 'mid'], [cut, gc] = g[v.sex === 'f' ? 'f' : 'm'], who = `${v.age === 'yng' ? '50세 미만' : g.n} ${v.sex === 'f' ? '여자' : '남자'}`;
  if (v.how === 'kg' && (!between(v.h, 120, 220) || !between(v.asm, 5, 60))) return { bad: '키와, 두 팔·두 다리 근육량을 더한 값을 넣어 주세요. 예: 172, 22.5' };
  const x = v.how === 'kg' ? v.asm / (v.h / 100) ** 2 : v.smi;
  if (!between(x, 2, 15)) return { bad: '골격근지수를 다시 확인해 주세요. 보통 5~10 사이 숫자예요. 골격근량(kg)이 아니라 SMI 라고 적힌 칸이에요.' };
  const low = Math.round(x * 100) / 100 < cut, has = between(v.grip, 1, 100), weak = has && v.grip < gc, y = v.age === 'yng';
  return { cap: `${who} · 골격근지수 ${x.toFixed(1)}`, big: low && weak && !y ? '근감소증 기준에 들어요' : low ? '근육이 적은 편' : weak ? '근육량은 괜찮고 힘이 약해요' : '근육량이 괜찮아요', unit: '', tone: low || weak ? 'warn' : 'ok',
    sub: `기준 ${cut.toFixed(1)}보다 <b>${Math.abs(x - cut).toFixed(1)}</b> ${low ? '낮아요' : '높아요'}.${low && weak && !y ? ' 병원에서 정확히 재 보세요.' : low && !has ? ' 악력도 함께 약하면 근감소증을 의심해요.' : ''}`,
    rows: [['근육량 기준', `${cut.toFixed(1)}부터`], ['악력 기준', `${gc}kg부터`], ...(has ? [['내 악력', `${v.grip}kg · ${weak ? '약한 편' : '괜찮아요'}`]] : [])], warn: y ? '50세 미만은 따로 정한 기준이 없어 50~64세 기준과 견주었어요.' : '' };
}
/* ---------- 내 체력 등급 ---------- 국민체력100 인증기준(국민체육진흥공단, nfa.kspo.or.kr, 2026-12-27 확인)을 프로그램으로 옮김.
 * [나이부터, 나이까지, 남 [1등급, 2등급, 3등급], 여 [...]] — 값 차례는 FIT_ITEMS 와 같다. 멀리뛰기는 3등급 기준이 없다. 3m 돌아오기만 작을수록 좋다 */
export const FITG = {
  teen: [[13,13,[[50,51.8,61,9.6],[40,46.4,49,5.3],[30,41,36,1]],[[32,44.7,48,16.6],[25,40.5,37,12],[19,36.3,25,7.4]]], [14,14,[[56,55,60,10.9],[46,49.8,48,6.5],[36,44.6,37,2.1]],[[34,44.7,47,18.2],[26,40.4,36,13.4],[19,36.1,24,8.6]]], [15,15,[[56,58.7,49,11.9],[46,53,39,6.9],[36,47.3,29,1.9]],[[32,44.2,48,19.1],[26,40.2,36,14.3],[19,36.2,23,9.5]]], [16,16,[[57,61.8,49,13.8],[47,55.5,38,8.9],[36,49.2,27,4]],[[32,43.5,41,18.9],[25,39,30,13.7],[19,34.5,19,8.5]]], [17,17,[[59,62.6,46,14],[48,56.4,36,9],[37,50.2,25,4]],[[35,45.7,41,18.9],[27,41.2,29,13.5],[19,36.7,18,8.1]]], [18,18,[[61,61.8,53,14.8],[49,56,41,9.7],[37,50.2,29,4.6]],[[40,48.4,41,19.5],[30,43.6,29,14.1],[21,38.8,16,8.7]]]],
  adult: [[19,24,[[62,62.6,55,16.1,229],[52,57.2,48,11.1,213],[41,51.8,42,6.1]],[[30,46.8,36,19.7,162],[25,42.4,30,14.9,149],[19,38,23,10.1]]], [25,29,[[54,62.4,51,14.9,223],[44,57,45,10.1,208],[34,51.6,38,5.3]],[[28,47,33,18.5,156],[23,42.6,27,13.8,144],[17,38.2,21,9.1]]], [30,34,[[49,62.6,47,14.2,219],[40,57.2,41,9.4,204],[31,51.8,35,4.6]],[[26,49.6,31,18.2,154],[21,45.2,25,13.8,142],[16,40.8,19,9.4]]], [35,39,[[45,62.1,45,14,214],[37,56.6,39,9.3,199],[28,51.1,33,4.6]],[[25,47.5,31,18.9,155],[20,43.1,25,14.5,144],[15,38.7,19,10.1]]], [40,44,[[42,62.8,44,14.2,209],[35,57.2,38,9.5,195],[27,51.6,32,4.8]],[[24,47.1,30,18.8,153],[20,42.8,25,14.6,142],[15,38.5,19,10.4]]], [45,49,[[40,62,41,13.6,202],[32,56.7,36,9.1,188],[24,51.4,30,4.6]],[[23,46.2,28,18.9,148],[18,41.9,22,14.8,136],[14,37.6,16,10.7]]], [50,54,[[35,60.5,38,13.9,192],[28,55.3,32,9.3,177],[21,50.1,26,4.7]],[[21,44.7,24,19.5,138],[16,40.6,19,15.6,126],[12,36.5,13,11.7]]], [55,59,[[31,59.4,35,13.3,183],[25,54.2,29,8.6,168],[18,49,23,3.9]],[[18,43.2,20,19.5,129],[14,39.2,15,15.7,117],[11,35.2,9,11.9]]], [60,64,[[26,56.8,31,11.8,170],[20,51.7,25,7.1,154],[15,46.6,19,2.3]],[[15,41.9,17,19.6,120],[12,38,12,15.7,107],[9,34.1,7,11.8]]]],
  old: [[65,69,[[122,55.3,25,11.4,5.3],[109,50.1,21,6.6,6],[97,44.9,17,1.8,6.7]],[[117,40.6,22,19.1,5.6],[104,36.4,19,15.2,6.3],[90,32.2,16,11.3,7]]], [70,74,[[116,53.6,22,9.2,5.6],[103,48.3,19,4.4,6.4],[90,43.1,15,-0.4,7.2]],[[111,38.4,20,17.3,6.1],[97,34.1,17,13.3,7],[82,29.8,14,9.3,7.9]]], [75,79,[[112,50.6,20,7.5,6.1],[97,45.2,17,2.7,7],[83,39.8,14,-2.1,7.9]],[[103,36.2,18,15.2,6.8],[87,31.8,15,11.2,7.8],[71,27.4,12,7.2,8.8]]], [80,84,[[105,47.5,18,5.3,6.9],[89,42,15,0.4,7.9],[73,36.5,11,-4.5,8.9]],[[93,34.4,15,13.1,7.6],[75,29.9,13,9,8.7],[57,25.4,10,4.9,9.8]]], [85,120,[[94,45.4,16,3.7,7.5],[77,39.6,13,-1.2,8.6],[59,33.8,10,-6.1,9.7]],[[76,32.7,14,10.8,8.6],[58,27.9,11,6.5,9.8],[41,23.1,9,2.2,11]]]],
};
export const FIT_ITEMS = {
  teen: [['run', '20m 셔틀런', '회'], ['g', '악력', 'kg', 'rel'], ['curl', '윗몸말아올리기', '회'], ['flex', '앉아 윗몸 앞으로 굽히기', 'cm']],
  adult: [['run', '20m 셔틀런', '회'], ['g', '악력', 'kg', 'rel'], ['sit', '교차 윗몸일으키기', '회'], ['flex', '앉아 윗몸 앞으로 굽히기', 'cm'], ['jump', '제자리멀리뛰기', 'cm']],
  old: [['step', '2분 제자리 걷기', '회'], ['g', '악력', 'kg', 'rel'], ['chair', '30초 앉았다 일어서기', '회'], ['flex', '앉아 윗몸 앞으로 굽히기', 'cm'], ['tug', '3m 돌아오기', '초', 'low']],
};
const FIT_LIM = { run: [0, 250], g: [1, 120], curl: [0, 200], sit: [0, 200], flex: [-40, 60], jump: [20, 400], step: [0, 300], chair: [0, 100], tug: [2, 60] };
function fit(v) {
  if (!between(v.age, 13, 110) || v.age % 1) return { bad: '나이를 13살부터 넣어 주세요.' };
  const k = v.grp, span = { teen: [13, 18], adult: [19, 64], old: [65, 110] }[k]; if (v.age < span[0] || v.age > span[1]) return { bad: `위에서 고른 나이대와 달라요. ${k === 'old' ? '65세부터' : `${span[0]}~${span[1]}세로`} 넣거나 나이대를 바꿔 주세요.` };
  const r = FITG[k].find((x) => v.age >= x[0] && v.age <= x[1]), g = r[v.sex === 'f' ? 3 : 2], got = [];
  for (const [i, [key, name, unit, how]] of FIT_ITEMS[k].entries()) {
    const x = v[key]; if (!isFinite(x)) continue;
    if (!between(x, ...FIT_LIM[key])) return { bad: `${name} 숫자를 다시 확인해 주세요.` };
    if (how === 'rel' && !between(v.w, 25, 250)) return { bad: '악력은 몸무게와 견주어 봐요. 몸무게도 넣어 주세요.' };
    const y = how === 'rel' ? r1(x / v.w * 100 + 1e-9) : x, low = how === 'low', pass = (c) => (low ? y <= c : y >= c), cuts = g.map((q) => q[i]).filter((c) => c !== undefined), at = cuts.findIndex(pass);
    const n = at < 0 ? cuts.length + 1 : at + 1, next = n > 1 ? cuts[n - 2] : null, d = next === null ? 0 : how === 'rel' ? Math.ceil(((next - 0.05) * v.w / 100 - x) * 10 - 1e-9) / 10 : r1(Math.abs(next - x));
    got.push({ name, n, last: at < 0, t: at < 0 ? `${cuts.length}등급 아래` : `${n}등급`, more: next === null ? '' : `${d}${unit} ${low ? '줄이면' : '더 하면'} ${n - 1}등급` });
  }
  const who = `${ageSpan(r)} ${v.sex === 'f' ? '여자' : '남자'}`; if (!got.length) return { bad: '잰 것을 하나라도 넣어 주세요.' };
  const lo = Math.max(...got.map((x) => x.n)), w = got.filter((x) => x.n === lo), one = got.length === 1, all = got.every((x) => x.t === w[0].t);
  return { cap: one ? `${who} · ${w[0].name}` : `${who} · 가장 약한 것`, big: one ? w[0].t : all ? `모두 ${w[0].t}` : w[0].name, unit: one || all ? '' : w[0].t, tone: w.some((x) => x.last) ? 'warn' : lo === 1 ? 'ok' : '', sub: w[0].more ? `${w[0].name} <b>${w[0].more}</b>이에요.` : '또래 가운데 체력이 아주 좋은 편이에요.', rows: one ? [] : got.map((x) => [x.name, `${x.t}${x.more ? `<br><small>${x.more}</small>` : ''}`]) };
}
export const CALCS = {
  pace: { run: pace, fields: [['race', '거리', 'seg', '10', [...RACES, ['x', '직접']]], ['dist', '몇 km', 'num', '15', { show: ['race', 'x'] }], ['mode', '무엇을 알고 있나요', 'seg', 'pace', [['pace', '페이스'], ['time', '걸린 시간']]], ['pm', '1km에 (분)', 'num', '6', { show: ['mode', 'pace'] }], ['ps', '(초)', 'num', '0', { show: ['mode', 'pace'] }], ['hh', '시간', 'num', '1', { show: ['mode', 'time'] }], ['mm', '분', 'num', '0', { show: ['mode', 'time'] }], ['ss', '초', 'num', '0', { show: ['mode', 'time'] }]] },
  rm: { run: rm, fields: [['w', '든 무게 (kg)', 'step', '60', 2.5], ['r', '몇 번 들었나요', 'step', '5', 1]] },
  period: { run: period, fields: [['start', '마지막 생리 시작일', 'date', -20], ['cycle', '주기 (일)', 'step', '28', 1], ['len', '생리 기간 (일)', 'step', '5', 1]] },
  ivf: { run: ivf, fields: [['date', '이식한 날', 'date', -14], ['stage', '배아', 'seg', '5', [['5', '5일 배양'], ['3', '3일 배양'], ['6', '6일 배양']]]] },
  corrected: { run: corrected, fields: [['birth', '태어난 날', 'date', -150], ['week', '태어난 주수', 'step', '32', 1], ['day', '며칠', 'step', '0', 1]] },
  blood: { run: blood, fields: [['f', '아빠', 'seg', 'A', [['A', 'A형'], ['B', 'B형'], ['O', 'O형'], ['AB', 'AB형']]], ['fr', '아빠 Rh', 'seg', '+', [['+', 'Rh+'], ['-', 'Rh−']]], ['m', '엄마', 'seg', 'B', [['A', 'A형'], ['B', 'B형'], ['O', 'O형'], ['AB', 'AB형']]], ['mr', '엄마 Rh', 'seg', '+', [['+', 'Rh+'], ['-', 'Rh−']]]] },
  grip: { run: grip, fields: [['sex', '성별', 'seg', 'm', [['m', '남자'], ['f', '여자']]], ['age', '나이', 'num', '35'], ['w', '몸무게 (kg)', 'step', '70', 1], ['g', '악력 (kg)', 'step', '38', 1]] },
  shuttle: { run: shuttle, fields: [['sex', '성별', 'seg', 'm', [['m', '남자'], ['f', '여자']]], ['age', '나이', 'num', '17'], ['n', '왕복 횟수', 'step', '40', 1]] },
  metab: { run: metab, fields: [['sex', '성별', 'seg', 'm', [['m', '남자'], ['f', '여자']]], ['waist', '허리둘레 (cm)', 'num', '91'], ['sbp', '위 혈압', 'num', '128'], ['dbp', '아래 혈압', 'num', '82'], ['glu', '공복혈당', 'num', '103'], ['tg', '중성지방', 'num', '160'], ['hdl', 'HDL', 'num', '48'], ['bpm', '혈압약', 'seg', 'n', [['n', '안 먹어요'], ['y', '먹어요']]], ['gm', '당뇨약', 'seg', 'n', [['n', '안 먹어요'], ['y', '먹어요']]]] },
  milk: { run: milk, fields: [['where', '어디에 두나요', 'sel', 'fridge', MILK.map((x) => [x[0], x[1]])], ['date', '날짜', 'date', 0], ['hour', '시각', 'sel', '9', Array.from({ length: 24 }, (_, h) => [String(h), hourKo(h)])]] },
  avg: { run: avg, fields: [['sex', '성별', 'seg', 'm', [['m', '남자'], ['f', '여자']]], ['age', '나이', 'sel', '30', AVG.map((x) => [x[0], x[1]])], ['h', '내 키 (cm)', 'num', '172'], ['w', '내 몸무게 (kg)', 'num', '70']] },
  cbc: { run: cbc, fields: [['item', '검사 항목', 'sel', 'wbc', BLOOD.map((x) => [x[0], x[1]])], ['sex', '성별', 'seg', 'm', [['m', '남자'], ['f', '여자']], { show: ['item', 'rbc', 'hct'] }], ['val', '결과지 숫자', 'num', '']] },
  ftnd: { run: ftnd, quiz: FTND_Q, fields: FTND_Q.map((q, i) => ['q' + (i + 1), q, 'ans', '']) },
  pulse: { run: pulse, fields: [['age', '나이', 'sel', 'ad', PULSE.map((x) => [x[0], x[1]])], ['bpm', '1분 맥박', 'num', '']] },
  smi: { run: smi, fields: [['sex', '성별', 'seg', 'm', [['m', '남자'], ['f', '여자']]], ['age', '나이', 'seg', 'mid', [['yng', '50세 미만'], ['mid', '50~64세'], ['old', '65세 이상']]], ['how', '아는 숫자', 'seg', 'smi', [['smi', '골격근지수 (SMI)'], ['kg', '팔다리 근육량']]], ['smi', '골격근지수', 'num', '7.4', { show: ['how', 'smi'] }], ['h', '키 (cm)', 'num', '172', { show: ['how', 'kg'] }], ['asm', '두 팔 + 두 다리 (kg)', 'num', '22.5', { show: ['how', 'kg'] }], ['grip', '악력 (kg, 몰라도 돼요)', 'num', '']] },
  fit: { run: fit, fields: [['sex', '성별', 'seg', 'm', [['m', '남자'], ['f', '여자']]], ['grp', '나이대', 'seg', 'adult', [['teen', '13~18세'], ['adult', '19~64세'], ['old', '65세부터']]], ['age', '만 나이', 'num', '30'], ['w', '몸무게 (kg)', 'num', '70'], ['g', '악력 (kg)', 'num', '40'], ['run', '20m 셔틀런 (회)', 'num', '35', { show: ['grp', 'teen', 'adult'] }], ['curl', '윗몸말아올리기 (회)', 'num', '', { show: ['grp', 'teen'] }], ['sit', '교차 윗몸일으키기 (회)', 'num', '42', { show: ['grp', 'adult'] }], ['jump', '제자리멀리뛰기 (cm)', 'num', '', { show: ['grp', 'adult'] }], ['step', '2분 제자리 걷기 (회)', 'num', '', { show: ['grp', 'old'] }], ['chair', '30초 앉았다 일어서기', 'num', '', { show: ['grp', 'old'] }], ['tug', '3m 돌아오기 (초)', 'num', '', { show: ['grp', 'old'] }], ['flex', '윗몸 앞으로 굽히기 (cm)', 'num', '']] },
  waist: { run: waist, fields: [['sex', '성별', 'seg', 'm', [['m', '남자'], ['f', '여자']]], ['waist', '허리둘레 (cm)', 'num', '86'], ['h', '키 (cm)', 'num', '172']] },
  dogpreg: { run: dogpreg, fields: [['pet', '누구인가요', 'seg', 'dog', [['dog', '강아지'], ['cat', '고양이']]], ['date', '교배한 날', 'date', -30]] },
  a1c: { run: a1c, fields: [['a', '당화혈색소 (%)', 'step', '5.8', 0.1]] },
  egfr: { run: kidney, fields: [['sex', '성별', 'seg', 'm', [['m', '남자'], ['f', '여자']]], ['age', '나이', 'num', '50'], ['cr', '크레아티닌 (mg/dL)', 'step', '1', 0.1]] },
  anemia: { run: anemia, fields: [['who', '누구인가요', 'sel', 'f', Object.keys(HB).map((k) => [k, HB[k][0]])], ['hb', '혈색소 (g/dL)', 'step', '11.8', 0.1]] },
  mil: { run: mil, fields: [['h', '키 (cm)', 'num', '174'], ['w', '몸무게 (kg)', 'step', '70', 1]] },
  drug: { run: drug, fields: [['h', '키 (cm)', 'num', '165'], ['w', '몸무게 (kg)', 'step', '78', 1], ['ill', '고혈압·당뇨·고지혈증·수면무호흡·심장병이 있나요', 'seg', 'n', [['n', '없어요'], ['y', '있어요']]]] },
  protein: { run: protein, fields: [['w', '몸무게 (kg)', 'step', '60', 1], ['act', '어떤 편인가요', 'seg', 'base', [['base', '보통'], ['gym', '근력 운동'], ['old', '65세 이상']]]] },
  obesity: { run: obesity, kids: true, fields: [['sex', '성별', 'seg', 'm', [['m', '남자아이'], ['f', '여자아이']]], ['birth', '생일', 'date', -3650], ['h', '키 (cm)', 'num', '140'], ['w', '몸무게 (kg)', 'step', '38', 1]] },
  hcg: { run: hcg, fields: [['a', '첫 번째 수치', 'num', '120'], ['b', '두 번째 수치', 'num', '260'], ['t', '두 검사 사이 (시간)', 'step', '48', 12]] },
  bone: { run: bone, fields: [['sg', 'T점수 앞에', 'seg', 'm', [['m', '− 빼기'], ['p', '+ 또는 없음']]], ['t', 'T점수', 'step', '1.8', 0.1]] },
  homa: { run: homa, fields: [['g', '공복혈당 (mg/dL)', 'step', '100', 1], ['i', '공복 인슐린 (μU/mL)', 'step', '8', 1]] },
  fib: { run: fib, fields: [['age', '나이', 'num', '52'], ['plt', '혈소판 (천)', 'num', '230'], ['ast', 'AST', 'num', '38'], ['alt', 'ALT', 'num', '45']] },
  ksleep: { run: ksleep, fields: [['age', '나이', 'sel', 't', KSLEEP.map((x) => [x[0], x[1]])], ['night', '밤잠 (시간)', 'step', '9', 0.5], ['nap', '낮잠 (시간)', 'step', '1.5', 0.5]] },
  burn: { run: burn, fields: [['ex', '무슨 운동', 'sel', 'walking', BURN.map((x) => [x[0], x[1]])], ['kg', '몸무게 (kg)', 'step', '60', 1], ['min', '시간 (분)', 'step', '30', 10]] },
  choco: { run: choco, fields: [['kg', '강아지 몸무게 (kg)', 'step', '5', 1], ['kind', '무슨 초콜릿', 'sel', 'milk', CHOCO.map((x) => [x[0], x[1]])], ['g', '먹은 양 (g)', 'step', '30', 5]] },
  phq: { run: phq, quiz: PHQ_Q, fields: PHQ_Q.map((q, i) => ['q' + (i + 1), q, 'ans', '']) },
  gad: { run: gad, quiz: GAD_Q, fields: GAD_Q.map((q, i) => ['q' + (i + 1), q, 'ans', '']) },
};
/* 칸 → 값 */
export function readVals(key, get) { const o = {}; for (const [k, , kind] of CALCS[key].fields) { const s = String(get(k) == null ? '' : get(k)).trim().replace(/,/g, ''); o[k] = kind === 'num' || kind === 'step' ? (/^\d{1,6}(\.\d*)?$/.test(s) ? +s : NaN) : s; } if (key === 'pace') for (const k of ['pm', 'ps', 'hh', 'mm', 'ss']) if (!isFinite(o[k])) o[k] = 0; if (key === 'corrected' && !isFinite(o.day)) o.day = 0; return o; }
/* 결과 → HTML. 빌드와 화면이 같은 것을 그린다 */
const tb = (t) => (t ? `<div class="c2-t"><b>${t.title}</b><div class="tbl"><table><thead><tr>${t.head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${t.rows.map((r) => `<tr${r.on ? ' class="on"' : ''}>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>` : '');
export function draw(o) {
  if (o.wait) return `${o.warn ? `<p class="c2-w">${o.warn}</p>` : ''}<p class="c2-bad">답한 질문 <b>${o.wait}</b> · 모두 고르면 결과가 나와요.</p>`;
  if (o.bad) return `<p class="c2-bad">${o.bad}</p>`;
  return `<div class="res${o.tone ? ' ' + o.tone : ''}"><small>${o.cap}</small><div class="res-big"><b>${o.big}</b>${o.unit ? `<span class="unit">${o.unit}</span>` : ''}</div>${o.sub ? `<p>${o.sub}</p>` : ''}${o.bar ? `<div class="c2-bar ${o.bar.cls}"><i style="left:${o.bar.at}%"></i></div><p class="c2-bl">${o.bar.labels.map((l) => `<span>${l}</span>`).join('')}</p>` : ''}</div>${o.rows ? `<dl class="c2-r">${o.rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>` : ''}${o.warn ? `<p class="c2-w">${o.warn}</p>` : ''}${tb(o.table)}${tb(o.table2)}`;
}
