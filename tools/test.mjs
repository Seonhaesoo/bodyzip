/* 엔진 검증 — node tools/test.mjs */
import * as B from '../engine/body.mjs';
import * as K from '../engine/kcal.mjs';
import * as D from '../engine/dates.mjs';
import { FOODS } from '../data/foods.mjs';
import { EXERCISES } from '../data/exercises.mjs';
import * as X from '../engine/extra.mjs';
import * as I from '../engine/ics.mjs';
import * as G from '../engine/growth.mjs';
import * as P from '../engine/pet.mjs';
import * as CK from '../engine/checkup.mjs';
import * as FV from '../engine/fever.mjs';
import * as TP from '../engine/temp.mjs';
import * as DP from '../engine/diaper.mjs';
import * as MC from '../engine/macro.mjs';
import { makeBundle, makeFasting, makeHeart, makeOvulation, makeSleep, makeAlcohol, makeCaffeine, makeWater } from './bundle.mjs';
import * as FS from '../engine/fasting.mjs';
import * as fs5 from './forms-day.mjs';
import * as HR from '../engine/heart.mjs';
import { WEEKS } from '../data/pregnancy-weeks.mjs';
import { MONTHS as BM } from '../data/baby-months.mjs';
import { GUIDES, GUIDE_CATS } from '../data/guides.mjs';

let pass = 0, fail = 0;
function ok(cond, name, detail = '') { if (cond) pass++; else { fail++; console.log('FAIL', name, detail); } }
const near = (a, b, tol) => Math.abs(a - b) <= tol;

/* BMI */
ok(B.bmi(170, 65) === 22.5, 'BMI 170/65 = 22.5', B.bmi(170, 65));
ok(B.bmiCat(22.5).label === '정상' && B.bmiCat(24).label.startsWith('비만 전단계') && B.bmiCat(18.4).label === '저체중' && B.bmiCat(29.9).label === '1단계 비만' && B.bmiCat(30).label === '2단계 비만' && B.bmiCat(35).key === 'ob3', 'BMI 판정 구간 (대한비만학회 2022)');
{ const r = B.normalRange(170); ok(r.min === 53.5 && r.max === 66.2, '170cm 정상 체중 53.5~66.2', JSON.stringify(r)); }
ok(B.standardWeight(170, 'm') === 63.6 && B.standardWeight(170, 'f') === 60.7, '표준체중 남 63.6 · 여 60.7', [B.standardWeight(170, 'm'), B.standardWeight(170, 'f')]);
ok(B.broca(170) === 63, '브로카 63');
ok(B.toNormal(170, 75).dir === 'lose' && B.toNormal(170, 75).kg === 8.8, '75kg → 8.8kg 감량', JSON.stringify(B.toNormal(170, 75)));
ok(B.toNormal(170, 50).dir === 'gain' && B.toNormal(170, 50).kg === 3.5, '50kg → 3.5kg 증량');
ok(B.toNormal(176, 71).dir === 'ok' && B.toNormal(152, 53).dir === 'ok', 'BMI 22.9로 반올림되는 경계는 정상');
ok(D.iso(D.addMonths(D.utc(2025, 1, 31), 1)) === '2025-02-28' && D.iso(D.addMonths(D.utc(2024, 2, 29), 12)) === '2025-02-28', '달 더하기 말일 처리');
ok(B.weeksFor(8.8) === 19.4, '8.8kg ÷ 500kcal/일 = 19.4주', B.weeksFor(8.8));

/* 기초대사량 */
ok(B.bmr('m', 170, 65, 30) === 1568 && B.bmr('f', 160, 55, 30) === 1239, 'Mifflin 남 1,568 · 여 1,239', [B.bmr('m', 170, 65, 30), B.bmr('f', 160, 55, 30)]);
ok(B.tdee(1568, 'light') === 2156 && B.tdee(1568, 'sedentary') === 1882, '활동대사량', [B.tdee(1568, 'light'), B.tdee(1568, 'sedentary')]);
ok(near(B.bodyFatNavy('m', 175, 85, 38), 17, 1.5), '체지방 남 175/허리85/목38 ≈ 17%', B.bodyFatNavy('m', 175, 85, 38));
ok(near(B.bodyFatNavy('f', 162, 72, 32, 95), 26.5, 1.5), '체지방 여 ≈ 26%', B.bodyFatNavy('f', 162, 72, 32, 95));
ok(B.water(65).ml === 2150, '물 65kg → 2,150ml', B.water(65).ml);

/* 칼로리 */
ok(K.burn(3.0, 60, 30) === 95, '걷기 60kg 30분 = 95kcal', K.burn(3.0, 60, 30));
ok(K.burn(8.3, 70, 60) === 610, '달리기 70kg 1시간 = 610kcal', K.burn(8.3, 70, 60));
ok(K.minutesFor(300, 3.0, 60) === 95, '밥 한 공기 300kcal 걷기 95분');
ok(FOODS.length >= 120 && new Set(FOODS.map((f) => f.slug)).size === FOODS.length, '음식 슬러그 중복 없음 · ' + FOODS.length + '종');
ok(EXERCISES.length >= 30 && new Set(EXERCISES.map((e) => e.slug)).size === EXERCISES.length, '운동 슬러그 중복 없음');

/* 날짜 */
{
  const p = D.pregnancy(D.utc(2026, 3, 5));
  ok(D.iso(p.due) === '2026-12-10', '출산예정일 3/5 → 12/10', D.iso(p.due));
  const w = D.weeksOn(D.utc(2026, 3, 5), D.utc(2026, 9, 8));
  ok(w.weeks === 26 && w.rem === 5 && w.trimester === 2, '9/8은 26주 5일', JSON.stringify(w));
  const c = D.cycle(D.utc(2026, 9, 1), 28);
  ok(D.iso(c.next) === '2026-09-29' && D.iso(c.ovulation) === '2026-09-15' && D.iso(c.fertileStart) === '2026-09-10' && D.iso(c.fertileEnd) === '2026-09-16', '주기 28 배란 9/15 · 가임 9/10~16');
  const a = D.ageOn(D.utc(2025, 1, 31), D.utc(2026, 9, 8));
  ok(a.months === 19 && a.days === 8 && a.totalDays === 585, '2025-01-31 → 2026-09-08 = 19개월 8일 (585일)', JSON.stringify(a));
  const a2 = D.ageOn(D.utc(2024, 3, 15), D.utc(2026, 3, 14));
  ok(a2.months === 23 && a2.days === 27, '생일 하루 전 23개월', JSON.stringify(a2));
  const v = D.vaccineDates(D.utc(2026, 1, 15));
  ok(D.iso(v[1].doses[2].date) === '2026-07-15' && D.iso(v[7].doses[0].date) === '2027-01-15', 'B형간염 3차 6개월 · MMR 12개월', [D.iso(v[1].doses[2].date), D.iso(v[7].doses[0].date)]);
  ok(D.schoolYear(D.utc(2020, 5, 1)) === 2027, '2020년생 초등 입학 2027');
}

/* 추가 엔진 */
{ const r = X.steps(10000, 60, 170); ok(r.stride === 0.71 && r.km === 7.1 && r.minutes === 107 && r.kcal === 337, '만보 60kg/170cm → 7.1km·107분·337kcal', JSON.stringify(r)); }
ok(X.steps(10000, 80, 170).kcal > X.steps(10000, 60, 170).kcal, '무거울수록 칼로리 증가');
{ const b = X.bedtimes(7, 0); ok(b[0].time === '21:45' && b[1].time === '23:15' && b[2].time === '00:45' && b[3].time === '02:15', '7시 기상 취침 후보', JSON.stringify(b)); }
{ const w = X.waketimes(23, 0); ok(w[1].time === '06:45' && w[0].time === '08:15', '23시 취침 기상 후보', JSON.stringify(w)); }
ok(X.bedtimes(0, 30)[1].time === '16:45', '자정 넘는 시각 처리', X.bedtimes(0, 30)[1].time);
{ const c = X.childHeight(175, 162); ok(c.boy === 175 && c.girl === 162 && c.range === 8.5, '중간 부모 키 175/162', JSON.stringify(c)); }
ok(X.childHeight(180, 165).boy === 179 && X.childHeight(180, 165).girl === 166, '중간 부모 키 180/165 → 179·166');
{ const g = X.alcoholGrams(360, 0.165); ok(near(g, 46.9, 0.2), '소주 1병 알코올 ≈ 47g', g); const r = X.bac(g, 70, 'm'); ok(r.peak === 0.089 && r.driveHours === 5.4 && r.soberHours === 7.4, '70kg 남 소주 1병 0.089% · 5.4h · 7.4h (흡수 1.5h 포함)', JSON.stringify(r)); const f = X.bac(g, 55, 'f'); ok(f.peak > r.peak, '여성이 같은 양에 농도 높음', f.peak); ok(X.bac(g, 70, 'm', 8).now === 0 && X.bac(g, 70, 'm', 1).now === 0.089 && X.bac(g, 70, 'm', 2.5).now === 0.074, '분해는 흡수 1.5h 뒤부터');
ok(X.bacLevel(0.45).startsWith('생명이 위험') && X.bac(X.alcoholGrams(50, 0.165), 90, 'm').driveHours === 0, '만취 표시 · 한 잔은 기준 미만'); }
ok(X.bacLevel(0.02).startsWith('단속 기준 미만') && X.bacLevel(0.05).startsWith('면허 정지') && X.bacLevel(0.1).startsWith('면허 취소'), '농도 판정');
/* 느린 분해(0.010%p/h) — 언제쯤 술이 깰까 */
{ const r = X.bac(X.alcoholGrams(360, 0.165), 70, 'm'); ok(r.driveHoursSlow === 7.4 && r.soberHoursSlow === 10.4 && r.driveHoursSlow > r.driveHours && r.soberHoursSlow > r.soberHours, '70kg 남 소주 1병 느린 분해 0.03% 아래 7.4h · 0까지 10.4h', JSON.stringify(r));
  ok(X.bac(X.alcoholGrams(360, 0.165), 70, 'm', 4).nowSlow === 0.064 && X.bac(X.alcoholGrams(360, 0.165), 70, 'm', 4).now === 0.051, '4시간 뒤 농도 빠른 0.051 · 느린 0.064');
  ok(X.bac(X.alcoholGrams(50, 0.165), 90, 'm').driveHoursSlow === 0, '기준 미만이면 느린 쪽도 0');
  const c = X.bacClock(23 * 60, 7.4); ok(c.time === '06:24' && c.nextDay === true && X.bacClock(14 * 60, 5.4).time === '19:24' && X.bacClock(14 * 60, 5.4).nextDay === false, '마지막 잔 23:00 + 7.4h = 다음 날 06:24', JSON.stringify(c)); }
/* /kcal-need/ 목표 고르기 */
{ const G = (o) => X.kcalGoal({ sex: 'f', cm: 162, kg: 65, age: 30, act: 'light', goal: 'keep', ...o });
  ok(G({}).intake === 1859 && G({ goal: 'slow' }).intake === 1559 && G({ goal: 'lose' }).intake === 1359 && G({ goal: 'gain' }).intake === 2159, '유지·천천히 감량·감량·증량');
  const c = G({ cm: 155, kg: 52, age: 50, goal: 'slow' }); ok(c.intake === 1200 && c.capped && c.add === -282, '감량은 하한선 1,200 아래로 안 내려감', JSON.stringify(c));
  ok(G({ kg: 45, goal: 'lose' }).status === 'under' && G({ kg: 45, goal: 'lose' }).intake === G({ kg: 45 }).intake, '저체중이면 감량 숫자 안 냄');
  ok(G({ cm: 150, kg: 42, age: 25, act: 'sedentary', goal: 'lose' }).status === 'hard', '하한선에 붙으면 감량 숫자 안 냄');
  ok(G({ age: 16, goal: 'lose' }).status === 'minor' && G({ age: 16, goal: 'lose' }).intake === 2000 && G({ age: 18, sex: 'm' }).intake === 2700, '만 18세까지는 나이별 표');
  ok(G({ age: 0 }).status === 'input' && G({ cm: NaN }).bad[0] === 'h' && G({ kg: 900 }).bad[0] === 'w', '빈 칸·엉뚱한 값');
  ok(G({ kg: 70, goal: 'gain' }).over && !G({ goal: 'gain' }).over, 'BMI 25 이상 증량이면 알림'); }
/* 목표 체중까지 — 하한선 */
{ const p = X.goalPlan('f', 162, 65, 30, 58, 500, 'light'); ok(p.bmr === 1352 && p.tdee === 1859 && p.floor === 1352 && p.deficit === 500 && p.intake === 1359 && p.weeks === 15.4 && p.days === 108 && !p.capped && !p.unsafe && p.big === true, '여 30세 162/65→58 500kcal → 1,359kcal · 15.4주 · 10% 초과 안내', JSON.stringify(p));
  const q = X.goalPlan('f', 155, 52, 50, 47, 700, 'light'); ok(q.tdee === 1482 && q.floor === 1200 && q.capped && q.deficit === 282 && q.intake === 1200 && q.weeks === 19.5, '하한선 1,200kcal에 걸리면 결손 282로 제한', JSON.stringify(q));
  const m = X.goalPlan('m', 165, 60, 60, 55, 500, 'light'); ok(m.bmr === 1336 && m.floor === 1500 && m.tdee === 1837 && m.capped && m.deficit === 337 && m.intake === 1500, '남 하한선은 기초대사량(1,336)과 1,500 중 큰 값 → 결손 337', JSON.stringify(m));
  ok(X.goalPlan('m', 175, 85, 35, 75, 300, 'sedentary').floor === 1774, '기초대사량이 1,500보다 크면 기초대사량이 하한');
  const u = X.goalPlan('f', 150, 42, 25, 40, 500, 'sedentary'); ok(u.unsafe && u.weeks === null && u.intake === 1200, '필요 칼로리가 하한선에 붙으면 기간 안 냄', JSON.stringify(u));
  ok(X.goalPlan('f', 162, 65, 30, 65).dir === 'same' && X.goalPlan('f', 162, 65, 30, 70).dir === 'gain' && X.goalPlan('f', 162, 65, 30, 70).weeks === 0, '목표가 같거나 크면 감량 계산 안 함'); }
{ const p = X.dietPlan(75, 66, 500); ok(p.diff === 9 && p.weeks === 19.8 && p.days === 139 && p.perWeek === 0.45, '9kg 감량 500kcal → 19.8주·139일', JSON.stringify(p)); }
/* 감량 계획(/diet/) — 막아야 할 입력과 하한선, 4주마다 다시 셈 */
{ const S = (o) => X.dietSchedule({ sex: 'f', cm: 162, kg: 65, age: 30, target: 60, ...o });
  const a = S({}), g = X.goalPlan('f', 162, 65, 30, 60, 500, 'light');
  ok(a.status === 'ok' && a.intake === g.intake && a.days >= g.days && a.days < g.days * 1.1 && a.marks.at(-1).kg === 60 && a.marks[0].kg === 65, '계획 첫 칼로리는 goalPlan 과 같고 날짜는 조금 더 걸림', JSON.stringify([a.intake, a.days, g.days]));
  ok(S({ age: 15 }).status === 'minor' && S({ age: 18 }).status === 'minor' && S({ age: 19 }).status === 'ok' && S({ pregnant: true }).status === 'doctor', '만 19세 미만·임신이면 계획 안 냄');
  const low = S({ target: 45 }); ok(low.status === 'low' && low.minGoal === 48.6 && low.canFix && S({ target: 48.6 }).status === 'ok' && 48.6 / 1.62 ** 2 >= 18.5, 'BMI 18.5 아래 목표는 48.6kg까지만', JSON.stringify(low));
  ok(S({ target: 70 }).status === 'gain' && S({ target: 65 }).status === 'same' && S({ kg: 47, target: 45 }).status === 'under', '목표가 크거나 같음·이미 저체중');
  ok(S({ kg: NaN }).bad.join() === 'kg' && S({ cm: 1.62 }).bad.join() === 'cm' && S({ age: NaN }).status === 'input', '빈 칸·엉뚱한 값');
  ok(X.dietSchedule({ sex: 'm', cm: 155, kg: 50, age: 70, target: 47, act: 'sedentary' }).status === 'hard', '하한선 때문에 못 줄이면 hard');
  let n = 0, bad = '';
  for (const sex of ['m', 'f']) for (const act of B.ACTIVITY.map((x) => x.key)) for (const cm of [145, 160, 185]) for (const kg of [50, 70, 110, 200]) for (const age of [19, 45, 80]) for (const deficit of [300, 700, 5000]) {
    const m2 = (cm / 100) ** 2, target = Math.max(kg * 0.8, Math.ceil(185 * m2) / 10), p = X.dietSchedule({ sex, act, cm, kg, age, target, deficit });
    if (p.status !== 'ok') continue; n++;
    const rows = X.dietRows(p), drop = p.marks.slice(1).every((m, i) => p.marks[i].kg - m.kg <= 0.75 && m.kg <= p.marks[i].kg);
    if (!drop || p.steps.some((s) => s.intake < s.bmr || s.intake < X.MIN_INTAKE[sex] || s.deficit > 700) || rows.length > 20 || rows[0].day !== 0 || rows.at(-1).day !== p.days) bad = JSON.stringify([sex, act, cm, kg, age, deficit, rows.length]);
  }
  ok(n > 300 && !bad, `계획 ${n}가지 — 하한선·700kcal·표 20줄 안`, bad); }
ok(X.dietPlan(5, 0, 1000).days === 39 && X.dietPlan(5, 0, 300).days === 129, '5kg 1000/300kcal 39·129일');
ok(X.KCAL_NEED.length === 11 && X.KCAL_NEED[6][1] === 2600 && X.KCAL_NEED[6][2] === 2000, '권장 칼로리 19~29세 2,600/2,000');
/* 데이터 */
ok(WEEKS.length === 42 && WEEKS.every((w, i) => w.w === i + 1 && w.baby && w.mom), '임신 주차 42주 연속');
ok(BM.length >= 20 && BM.every((m, i) => i === 0 || m.m > BM[i - 1].m) && BM[0].m === 0 && BM[BM.length - 1].m === 36, '아기 개월 0~36 오름차순');
ok(BM.every((m, i) => i === 0 || (parseFloat(m.h) > parseFloat(BM[i - 1].h) && parseFloat(m.w) > parseFloat(BM[i - 1].w))), '개월별 평균 키·몸무게 단조 증가');
ok(new Set(GUIDES.map((g) => g.slug)).size === GUIDES.length && GUIDES.every((g) => g.body.length > 600 && g.desc.length > 30), '서재 슬러그 고유·본문 길이');
ok(new Set(FOODS.map((f) => f.slug)).size === FOODS.length && FOODS.length >= 250, '음식 슬러그 고유 · 250개 이상', FOODS.length);
ok(GUIDES.every((g) => !/href="\/(?!bmi|bmr|bodyfat|food|exercise|water|due-date|ovulation|baby|pregnancy|guide|steps|sleep|child-height|alcohol|diet|kcal-need|method|pet|checkup|bp|glucose|cholesterol|ldl|hdl|triglyceride|liver|uric|today|weight|caffeine|quit-smoking|embed|kids|heart-rate|fasting)/.test(g.body)), '서재 내부 링크 경로');
{ const text = (g) => g.body.replace(/<[^>]+>/g, '').length, extra = GUIDES.filter((g) => g.published >= '2026-09-13');
  ok(GUIDES.every((g) => g.cat in GUIDE_CATS && /^\d{4}-\d{2}-\d{2}$/.test(g.published)), '서재 갈래·게시일', GUIDES.filter((g) => !(g.cat in GUIDE_CATS)).map((g) => g.slug).join(','));
  ok(extra.every((g) => text(g) >= 2500 && g.title.includes(' — ') && g.desc.length >= 40 && Array.isArray(g.links) && g.links.length >= 1 && g.links.every((k) => /^\/[a-z0-9/-]*\/$/.test(k.href) && k.title)), `추가 서재 ${extra.length}편 분량·제목·계산 링크`, extra.filter((g) => text(g) < 2500).map((g) => `${g.slug}:${text(g)}`).join(',')); }

/* 캘린더 내보내기 */
{ const b = D.utc(2025, 6, 15), ics = I.babyIcs(b, { now: D.utc(2026, 9, 8) }), ev = I.babyEvents(b);
  ok(ics.startsWith('BEGIN:VCALENDAR\r\n') && ics.endsWith('END:VCALENDAR\r\n'), 'ics 시작·끝');
  ok((ics.match(/BEGIN:VEVENT/g) || []).length === ev.length && ev.length === 13 + D.CHECKUPS.length + 4 + 3, `ics 항목 수 = 접종일 13 + 검진 ${D.CHECKUPS.length} + 이유식 4 + 기념일 3`, ev.length);
  ok(ics.split('\r\n').every((l) => unescape(encodeURIComponent(l)).length <= 75), 'ics 줄 길이 75옥텟 이하');
  ok(ics.includes('DTSTART;VALUE=DATE:20250815') && ics.includes('DTSTART;VALUE=DATE:20260615') && ics.includes('TRIGGER:-PT15H'), '2개월 접종 8/15 · 첫돌 · 알림');
  ok(ev.every((e, i) => i === 0 || e.date >= ev[i - 1].date), 'ics 날짜순');
  ok(D.CHECKUPS.length === 8 && D.iso(D.checkupDates(b)[0].date) === '2025-06-29' && D.iso(D.checkupDates(b)[1].date) === '2025-10-15', '영유아 건강검진 1차 14일 · 2차 4개월');
  const g = I.gcalUrl('💉 DTaP 2개월', D.utc(2025, 8, 15), '설명', 'https://bodyzip.com/baby/2025-06-15/');
  ok(g.startsWith('https://calendar.google.com/calendar/render?action=TEMPLATE&text=') && g.includes('dates=20250815/20250816') && g.includes('ctz=Asia%2FSeoul') === false && g.includes('ctz=Asia/Seoul'), '구글 캘린더 링크', g);
}

/* 성장 백분위 */
ok(G.round('weight', G.valueAt('weight', 'm', 12, 0)) === 9.65 && G.round('length', G.valueAt('length', 'f', 24, 0)) === 85.7 && G.round('head', G.valueAt('head', 'm', 0, 0)) === 34.5, 'WHO 중간값 남 12개월 9.65kg · 여 24개월 85.7cm · 남 0개월 머리 34.5cm', [G.valueAt('weight', 'm', 12, 0), G.valueAt('length', 'f', 24, 0)]);
{ const r = G.growthCheck('weight', 'm', 12, 9.65); ok(Math.abs(r.pct - 50) < 0.6 && r.band.key === 'mid', '중간값은 50백분위', JSON.stringify(r)); }
ok(G.growthCheck('weight', 'm', 12, 7.7).pct < 4 && G.growthCheck('weight', 'm', 12, 7.7).band.key !== 'mid' && G.growthCheck('weight', 'm', 12, 12.0).pct > 96, '남 12개월 7.7kg ≈ 3백분위 · 12.0kg ≈ 97백분위', [G.growthCheck('weight', 'm', 12, 7.7).pct, G.growthCheck('weight', 'm', 12, 12.0).pct]);
ok(Math.abs(G.cdf(1.2816) - 0.9) < 0.001 && Math.abs(G.cdf(-1.8808) - 0.03) < 0.001, '정규분포 누적');
ok(G.rankText(62.3) === '상위 38%' && G.rankText(3) === '하위 3%' && G.rankText(50) === '상위 50%', '아기 백분위 상위·하위 표기', [G.rankText(62.3), G.rankText(3)]);
ok(near(G.lmsMean(1, 100, 0.05), 100, 0.01) && G.lmsMean(-1, 30, 0.15) > 30.3 && G.lmsMean(0, 10, 0.1) > 10, 'LMS 평균 — L=1 이면 중앙값과 같고 L<1 이면 더 큼', [G.lmsMean(1, 100, 0.05), G.lmsMean(-1, 30, 0.15)]);
{ const w = G.lms('weight', 'm', 12), h = G.lms('length', 'm', 12); ok(G.lmsMean(...w) > w[1] && G.lmsMean(...w) - w[1] < 0.2 && Math.abs(G.lmsMean(...h) - h[1]) < 0.05, '남 12개월 — 몸무게 평균은 50백분위보다 조금 크고 키는 거의 같음', [G.lmsMean(...w), w[1], G.lmsMean(...h), h[1]]); }
ok(G.percentileRow('length', 'm', 6).length === 9 && G.percentileRow('length', 'm', 6)[4][0] === 50, '백분위표 9칸');
/* 혈압 기록 (가정혈압 135/85) */
{ const BL = await import('../engine/bplog.mjs');
  const day = 86400000, now = Date.UTC(2026, 8, 10, 3), list = [];
  for (let i = 0; i < 6; i++) { list.push({ t: now - i * day - 3 * 3600e3, s: 138, d: 86, p: 72, slot: 'am' }); list.push({ t: now - i * day - 3600e3, s: 126, d: 80, p: 0, slot: 'pm' }); }
  list.push({ t: now - 10 * day, s: 170, d: 100, p: 0, slot: 'am' });
  const a = BL.homeAvg(list, now);
  ok(a.n === 12 && a.s === 132 && a.d === 83 && a.p === 72 && a.days === 6 && a.enough && a.over === false, '7일 평균 132/83 · 12회 · 6일 · 10일 전 값 제외', JSON.stringify(a));
  ok(a.am.s === 138 && a.am.d === 86 && a.pm.s === 126 && a.pm.n === 6, '아침·저녁 평균 따로');
  ok(BL.homeAvg(list.map((r) => ({ ...r, d: r.d + 3 })), now).over === true, '이완기 평균 86이면 가정혈압 기준 이상');
  ok(BL.readingTag(182, 100).key === 'crisis' && BL.readingTag(130, 120).key === 'crisis' && BL.readingTag(136, 80).key === 'high' && BL.readingTag(88, 58).key === 'low' && BL.readingTag(122, 78).key === 'ok', '한 번 잰 값 표시 180/120 · 135/85 · 90/60');
  ok(BL.slotOf(6) === 'am' && BL.slotOf(11) === 'am' && BL.slotOf(14) === 'etc' && BL.slotOf(22) === 'pm' && BL.slotOf(2) === 'pm', '시간대 나누기');
  ok(BL.bpValid(120, 80) && !BL.bpValid(80, 90) && !BL.bpValid(300, 80), '입력 범위');
}
/* 메타 API 일시 오류 재시도 (가짜 fetch · 기다리지 않음) */
{ const MF = await import('./meta-fetch.mjs');
  const res = (status, body) => ({ status, ok: status < 400, text: async () => (typeof body === 'string' ? body : JSON.stringify(body)) });
  const run = async (seq) => {
    let n = 0; const waits = [];
    const out = await MF.metaPost('https://graph.test/v1.0/1/threads', { text: 'x' }, { waits: [20, 60, 120], sleep: async (s) => { waits.push(s); }, fetch: async () => { const s = seq[Math.min(n++, seq.length - 1)]; if (s === 'net') throw new Error('fetch failed'); return s; } });
    return { out, n, waits };
  };
  const T = res(500, { error: { message: 'An unexpected error has occurred.', type: 'OAuthException', is_transient: true, code: 2 } }), OK = res(200, { id: '123' });
  { const r = await run([T, T, OK]); ok(r.out.id === '123' && r.n === 3 && r.waits.join() === '20,60', '일시 오류 2번 → 20초·60초 기다려 3번째에 성공', JSON.stringify(r)); }
  { const r = await run([res(400, { error: { message: 'Session has expired', code: 190 } }), OK]); ok(r.out.error && r.out.error.code === 190 && r.n === 1 && !r.waits.length, '토큰 만료(190)는 기다리지 않고 바로 실패'); }
  { const r = await run([res(400, { error: { message: 'Invalid parameter', code: 100 } }), OK]); ok(r.out.error && r.n === 1, '잘못된 값(100)도 바로 실패'); }
  { const r = await run(['net', OK]); ok(r.out.id === '123' && r.n === 2, '네트워크 끊김은 다시 시도'); }
  { const r = await run([T]); ok(r.out.error && r.n === 4 && r.waits.join() === '20,60,120', '끝까지 일시 오류면 4번 시도 뒤 마지막 오류', JSON.stringify(r.waits)); }
  { const r = await run([res(502, '<html>Bad Gateway</html>'), OK]); ok(r.out.id === '123' && r.n === 2, 'JSON 아닌 502 응답도 다시 시도'); }
  { const r = await run([res(400, { error: { message: 'Media ID is not available', code: 9007, error_subcode: 2207027 } }), OK]); ok(r.out.id === '123' && r.n === 2, '미디어 처리 중(9007)은 기다렸다 게시'); }
  { let msg = ''; try { await run(['net']); } catch (e) { msg = e.message; } ok(msg === 'fetch failed', '네트워크가 끝까지 안 되면 예외'); }
  { const r = await run([res(500, { error: { message: 'Param text must be at most 500 characters long.', type: 'THApiException', code: 100 } }), OK]); ok(r.out.error && r.n === 1 && !r.waits.length, 'HTTP 500이어도 잘못된 값(100)은 다시 시도하지 않음'); }
}
/* 추석 음식 칼로리 (접시 · 한 상 예시 · 새 음식) */
{ const CH = await import('./pages-chuseok.mjs');
  ok(CH.ITEMS.length >= 30 && CH.ITEMS.every((it) => it.kcal > 0), '추석 접시 음식 전부 칼로리 있음', CH.ITEMS.length);
  ok(CH.PRESETS.every((p) => CH.presetTotal(p) > 300), '한 상 예시 합계', CH.PRESETS.map(CH.presetTotal).join());
  ok(CH.nextChuseok(D.utc(2026, 9, 11)).d === 25 && CH.nextChuseok(D.utc(2026, 9, 27)).y === 2026 && CH.nextChuseok(D.utc(2026, 9, 28)).y === 2027, '추석 9/25 · 사흘 지나면 다음 해 날짜');
  const off = FOODS.filter((f) => f.per100 && /\d+\s*g/.test(f.serving)).filter((f) => Math.abs(f.per100 * +f.serving.match(/(\d+(?:\.\d+)?)\s*g/)[1] / 100 - f.kcal) > Math.max(8, f.kcal * 0.06));
  ok(off.length === 0, '1인분 g × 100g당 kcal 이 1인분 kcal 과 맞음 (6% 안)', off.map((f) => f.slug).join());
}
/* 임신 중 체중 증가 (IOM 2009) */
{ const PW = await import('../engine/pregweight.mjs');
  ok(PW.pwCat(18.4).key === 'under' && PW.pwCat(18.5).key === 'normal' && PW.pwCat(24.9).key === 'normal' && PW.pwCat(25).key === 'over' && PW.pwCat(29.9).key === 'over' && PW.pwCat(30).key === 'obese', 'BMI 구간 WHO 18.5·25·30');
  ok(PW.gainRange('normal', 13).join() === '0.5,2' && PW.gainRange('normal', 40).join() === '11.5,16' && PW.gainRange('under', 40).join() === '12.5,18' && PW.gainRange('over', 40).join() === '7,11.5' && PW.gainRange('obese', 40).join() === '5,9', '13주 = 1분기 0.5~2kg · 40주 = IOM 총량');
  { const g = PW.gainRange('normal', 20); ok(g.join() === '3.4,5.6', '정상 20주 3.4~5.6kg', g); }
  { const dev = PW.PW_CATS.map((c) => [Math.abs((c.total[0] - 0.5) / 27 - c.weekly[0]), Math.abs((c.total[1] - 2) / 27 - c.weekly[1])]); ok(dev.every(([a, b]) => a <= 0.06 && b <= 0.03) && dev.filter(([a]) => a > 0.03).length === 1, '주차별 기울기는 IOM 주당 권고와 0.03kg 안, 정상 하한만 0.06kg 안 (계산 기준 문구와 같은 사실)', JSON.stringify(dev)); }
  { const r = PW.pregWeight(160, 55, 62, 24, false); ok(r.bmi === 21.5 && r.cat.key === 'normal' && r.target.join() === '66.5,71' && r.range.join() === '5,7.7' && r.status === 'within', '160cm 55kg 24주 62kg → 정상 · 범위 안', JSON.stringify(r)); }
  ok(PW.pregWeight(160, 55, 70, 24, false).status === 'above' && PW.pregWeight(160, 55, 56, 24, false).status === 'below', '범위 밖 판정');
  ok(PW.pregWeight(160, 55, 0, 0, true).total.join() === '17,25' && PW.pregWeight(160, 45, 0, 0, true).total === null, '쌍둥이 정상 17~25 · 저체중은 권고치 없음');
}
/* 분유 수유량 (미국소아과학회 1kg당 165ml · 하루 960ml) */
{ const FM = await import('../engine/formula.mjs');
  ok(FM.dailyFor(4) === 660 && FM.dailyFor(3.3) === 540 && FM.dailyFor(6) === 960 && FM.dailyFor(9) === 960, '하루 총량 4kg 660 · 3.3kg 540 · 6kg 이상 960 상한', [FM.dailyFor(4), FM.dailyFor(3.3), FM.dailyFor(6)]);
  ok(Math.abs(75 / 0.453 - FM.ML_PER_KG) < 1, '1파운드당 75ml ≈ 1kg당 165ml');
  ok(FM.formulaPlan(3, 3.3).stage === 'week1' && FM.formulaPlan(3, 3.3).per[1] === 60, '생후 1주 안은 1회 30~60ml');
  { const p = FM.formulaPlan(76, 5.6); ok(p.stage === 'weight' && p.feeds === 6 && p.daily === 920 && p.per === 150, '2개월 반 5.6kg → 하루 920ml · 6회 · 1회 150ml', JSON.stringify(p)); }
  { const p = FM.formulaPlan(76, 5.6, 5); ok(p.feeds === 5 && p.per === 180, '횟수를 5회로 바꾸면 1회 180ml', p.per); }
  { const p = FM.formulaPlan(140, 7.5); ok(p.capped && p.daily === 960 && p.per === 190, '4개월 7.5kg은 960ml 상한 · 5회 · 1회 190ml', JSON.stringify(p)); }
  { const p = FM.formulaPlan(200, 8); ok(p.stage === 'solids' && p.feeds.join() === '4,5' && p.daily.join() === '720,960', '6개월 이후 이유식 2회 + 분유 4~5회', JSON.stringify(p)); }
  ok(FM.formulaPlan(380, 10).stage === 'milk', '돌 이후는 생우유');
  { const r = FM.perRange(2.5, 5.6); ok(r.feeds.join() === '6,7' && r.per.join() === '130,150' && r.daily === 920 && FM.formulaPlan(76, 5.6).range.per.join() === '130,150', '2개월 5.6kg 1회량 범위 130~150ml (6~7회)', JSON.stringify(r));
    const c = FM.perRange(5.5, 7.5); ok(c.feeds.join() === '4,5' && c.per.join() === '190,240' && c.daily === 960, '5개월 7.5kg은 960ml 상한 · 4~5회 · 190~240ml', JSON.stringify(c));
    ok([0, 1, 2, 3, 4, 5].every((m) => [3, 5, 7, 9].every((kg) => { const x = FM.perRange(m, kg), p = FM.formulaPlan((m + 0.5) * 30.4375, kg).per; return x.per[0] <= p && p <= x.per[1]; })), '기준 1회량은 늘 범위 안'); }
  { const k1 = (x) => Math.round(x * 10) / 10, typ = (mo) => k1((G.valueAt('weight', 'm', mo, 0) + G.valueAt('weight', 'f', mo, 0)) / 2);
    const bad = [0, 1, 2, 3, 4, 5].filter((m) => { const f = BM.find((x) => x.m === m).feed; return !f.includes(`약 ${FM.r10(FM.dailyFor(typ(m + 0.5)) / FM.FEEDS[m])}ml`) || !f.includes(FM.FEEDS_TEXT[m]); })
      .concat([6, 7, 8, 9, 10, 11].filter((m) => { const [a, b] = FM.SOLIDS[m].feeds; return !BM.find((x) => x.m === m).feed.includes(`분유 ${a === b ? a : `${a}~${b}`}회`); }));
    ok(!bad.length, '개월별 발달 페이지 분유량 = 분유 계산기 (0~11개월)', bad); }
  ok(FM.FEEDS_RANGE.every(([a, b], i) => a <= FM.FEEDS[i] && FM.FEEDS[i] <= b) && Object.values(FM.SOLIDS).every((s) => s.solids.endsWith('회')), '기준 횟수는 범위 안 · 이유식 라벨은 회로 끝남');
}
/* 아이 키 백분위 (2017 소아청소년 성장도표, 만 3~18세) */
{ const KD = await import('../engine/kids.mjs');
  ok(KD.kidsRound(KD.kidsValue('height', 'm', 120, 0)) === 138.8 && KD.kidsRound(KD.kidsValue('height', 'f', 216, 0)) === 160.6 && KD.kidsRound(KD.kidsValue('weight', 'm', 216, 0)) === 66.7, '성장도표 중간값 남 10세 138.8cm · 여 18세 160.6cm · 남 18세 66.7kg', [KD.kidsValue('height', 'm', 120, 0), KD.kidsValue('height', 'f', 216, 0)]);
  { const r = KD.kidsCheck('height', 'm', 120, 138.8); ok(Math.abs(r.pct - 50) < 0.6 && r.band.key === 'mid', '아이 중간값은 50백분위', JSON.stringify(r)); }
  { const a = KD.kidsCheck('height', 'm', 120, 128.4).pct, b = KD.kidsCheck('height', 'm', 120, 150.2).pct; ok(a > 2.5 && a < 3.5 && b > 96.5 && b < 97.5, '남 10세 3·97백분위 = 표 값 128.4·150.2cm', [a, b]); }
  ok(KD.kidsCheck('bmi', 'f', 204, 25.2).band.key === 'obese' && KD.kidsCheck('bmi', 'm', 144, 22).band.key === 'mid', 'BMI 25 이상은 백분위와 무관하게 비만 · 남 12세 22는 정상');
  ok(KD.kidsBand('bmi', 86, 20).key === 'over' && KD.kidsBand('bmi', 4, 14).key === 'under' && KD.kidsBand('height', 2.9).key === 'low2', '판정 구간 85 · 5 · 3');
  ok(KD.trackAdult('m', 120, 138.8) === KD.kidsRound(KD.kidsValue('height', 'm', 216, 0)), '50백분위를 따라가면 18세 중간값', KD.trackAdult('m', 120, 138.8));
  ok(KD.gradeMonths(1) === 86 && KD.gradeMonths(12) === 218 && KD.gradesForAge(10).join() === '4,5' && KD.gradeFor(110) === 3, '학년 나이 초1 86개월 · 만 10세 = 초4~초5', KD.gradesForAge(10));
  ok(KD.kidsRank(57.9) === '상위 42%' && KD.kidsRank(8.2) === '하위 8%' && KD.kidsRank(99.95) === '상위 0.1%', '상위·하위 표기', [KD.kidsRank(57.9), KD.kidsRank(8.2), KD.kidsRank(99.95)]);
  { const [lo, hi] = KD.kidsHeightRange('m', 10); ok(lo === 125 && hi > 150 && hi < 165, '남 10세 키 페이지 범위', [lo, hi]); }
  { const a = KD.adultHeight('m', 175, 162, 120, 138.8), X2 = await import('../engine/extra.mjs');
    ok(a.mph === 175 && a.lo === 166.5 && a.hi === 183.5 && a.track === KD.trackAdult('m', 120, 138.8) && a.inRange === true && a.mph === X2.childHeight(175, 162).boy && KD.MPH_RANGE === X2.childHeight(175, 162).range, '예상 성인 키 — 중간 부모 키 175(166.5~183.5) · 아이 키 예측 페이지와 같은 값', JSON.stringify(a));
    ok(KD.adultHeight('f', 175, 162).mph === 162 && KD.adultHeight('f', 175, 162).track === null && KD.adultHeight('m', 0, 162, 120, 138.8).mph === null && KD.adultHeight('m', 175, 162, 210, 170).track === null, '부모 키가 없으면 중간 부모 키 없음 · 만 17세부터는 백분위 추적 없음');
    const w = KD.kidsLms('weight', 'm', 120), h = KD.kidsLms('height', 'm', 120), G2 = await import('../engine/growth.mjs');
    ok(G2.lmsMean(...w) - w[1] > 0.5 && Math.abs(G2.lmsMean(...h) - h[1]) < 0.3, '남 10세 — 몸무게 평균은 50백분위보다 0.5kg 넘게 크고 키는 0.3cm 안', [G2.lmsMean(...w), w[1], G2.lmsMean(...h), h[1]]); }
  ok(KD.kidsLms('height', 'm', 30)[1] === KD.kidsLms('height', 'm', 36)[1] && KD.kidsLms('height', 'f', 300)[1] === KD.kidsLms('height', 'f', 227)[1], '범위 밖은 끝값');
}
/* 반려동물 */
ok(P.dogAge(1) === 15 && P.dogAge(2) === 24 && P.dogAge(5, 'small') === 36 && P.dogAge(5, 'large') === 42 && P.catAge(5) === 36 && P.catAge(0.5) === 8, '나이 환산', [P.dogAge(5, 'small'), P.dogAge(5, 'large'), P.catAge(5)]);
{ const f = P.petFood('dog', 5, 'neutered'); ok(f.rer === 234 && f.der === 374 && f.grams === 101, '5kg 중성화 성견 RER 234 · DER 374 · 101g', JSON.stringify(f)); }
ok(P.petFood('cat', 4, 'neutered').grams === 64, '4kg 중성화 고양이 64g', P.petFood('cat', 4, 'neutered').grams);
{ const v = P.petVaccineDates('dog', D.utc(2026, 6, 1)); ok(v.length === 7 && D.iso(v[0].doses[0].date) === '2026-07-13' && v[6].doses.length === 3, '강아지 접종 6주 = 7/13 · 연간 3회', JSON.stringify(v[0])); }
/* 캘린더 추가분 */
{ const pe = I.pregnancyEvents(D.utc(2026, 4, 21)); ok(pe.length === 13 && D.iso(pe[pe.length - 1].date) === '2027-01-26' && pe[pe.length - 1].summary.includes('출산예정일'), '임신 일정 13개 · 예정일 1/26', pe.length); }
{ const ce = I.cycleEvents(D.utc(2026, 9, 1), 28, 6); ok(ce.length === 18 && ce.filter((e) => e.summary.includes('생리')).length === 6 && D.iso(ce.find((e) => e.summary.includes('생리')).date) === '2026-09-29', '생리주기 18개 · 다음 생리 9/29'); ok(I.cycleIcs(D.utc(2026, 9, 1), 30).includes('DTSTART;VALUE=DATE:20261001'), '30일 주기 다음 생리 10/1'); }
{ const pv = I.petEvents('dog', D.utc(2026, 6, 1)); ok(pv.length === 7 + 3 + 3 && pv.some((e) => e.rrule) && I.petIcs('dog', D.utc(2026, 6, 1)).includes('RRULE:FREQ=MONTHLY;COUNT=36'), '강아지 캘린더 13개 · 매달 반복', pv.length); }
ok(I.babyEvents(D.utc(2025, 6, 15)).filter((e) => e.kind === 'food').length === 4, '이유식 4단계 일정');
/* 카페인 · 금연 */
ok(X.caffeineLeft(300, 5) === 150 && X.caffeineLeft(300, 10) === 75 && X.caffeineLimit('teen', 50) === 125 && X.caffeineLimit('300') === 300, '카페인 반감기·기준');
{ const qs = X.quitStats(30, 20, 4500); ok(qs.cigs === 600 && qs.money === 135000 && qs.lifeText === '8일 8시간' && X.quitStage(30).label === '1~9개월' && X.quitStage(2.5).label === '48시간' && X.quitStage(7).label === '1주', '금연 30일 600개비·135,000원·8일 8시간', JSON.stringify(qs)); }

/* 건강검진 수치 */
ok(CK.bloodPressure(119, 79).key === 'normal' && CK.bloodPressure(125, 78).key === 'attention' && CK.bloodPressure(130, 80).key === 'pre' && CK.bloodPressure(140, 90).key === 'stage1' && CK.bloodPressure(160, 100).key === 'stage2' && CK.bloodPressure(180, 120).key === 'crisis', '혈압 구간 (대한고혈압학회 2026)');
ok(CK.bloodPressure(135, 75).key === 'pre' && CK.bloodPressure(118, 85).key === 'pre', '수축기·이완기 중 높은 쪽으로 판정');
ok(CK.bloodPressure(145, 85).isolated === true && CK.bloodPressure(145, 95).isolated === false, '수축기 단독 고혈압');
ok(CK.glucose(99).key === 'normal' && CK.glucose(100).key === 'pre' && CK.glucose(125).key === 'pre' && CK.glucose(126).key === 'dm' && CK.glucose(65).key === 'low', '공복혈당 구간');
ok(CK.hba1c(5.6).key === 'normal' && CK.hba1c(5.7).key === 'pre' && CK.hba1c(6.5).key === 'dm', '당화혈색소 구간');
ok(CK.totalChol(199).key === 'ok' && CK.totalChol(200).key === 'border' && CK.totalChol(240).key === 'high', '총콜레스테롤');
ok(CK.ldl(99).key === 'ok' && CK.ldl(130).key === 'border' && CK.ldl(160).key === 'high' && CK.ldl(190).key === 'veryhigh', 'LDL 구간');
ok(CK.hdl(39).key === 'low' && CK.hdl(45).key === 'ok' && CK.hdl(60).key === 'good', 'HDL 구간');
ok(CK.triglyceride(149).key === 'ok' && CK.triglyceride(150).key === 'border' && CK.triglyceride(200).key === 'high' && CK.triglyceride(500).key === 'veryhigh', '중성지방 구간');
ok(CK.ldlEstimate(200, 50, 100) === 130 && CK.ldlEstimate(200, 50, 400) === null, 'Friedewald LDL 추정');
{ const l = CK.liver(60, 30); ok(l.key === 'mild' && l.ratio === 2 && l.alcoholHint === true, 'AST/ALT 2배 → 음주 의심', JSON.stringify(l)); }
ok(CK.liver(30, 30).key === 'ok' && CK.liver(150, 120).key === 'moderate' && CK.liver(300, 250).key === 'severe', '간수치 구간');
ok(CK.uric(7.0, 'm').key === 'ok' && CK.uric(7.5, 'm').key === 'high' && CK.uric(6.5, 'f').key === 'high' && CK.uric(9.5, 'm').key === 'veryhigh', '요산 남녀 기준');
ok(CK.ggt(50, 'm').key === 'ok' && CK.ggt(50, 'f').key === 'mild', '감마지티피 남녀 기준');
{ const s1 = CK.summary({ sys: 118, dia: 76, glucose: 92, ldl: 95 }); ok(s1.worst === 0 && s1.rows.length === 3 && s1.text.includes('정상'), '종합 — 모두 정상', JSON.stringify(s1.text));
  const s2 = CK.summary({ sys: 165, dia: 105, glucose: 130 }); ok(s2.worst === 3 && s2.text.includes('진료'), '종합 — 진료 필요'); }

/* 어린이 해열제 — 식약처 허가 용법(의약품안전나라)과 같은지, 라벨 상한을 넘지 않는지 */
{ const a = FV.feverDose('apap', 10, 12); ok(a.ok && a.mg[0] === 100 && a.mg[1] === 150 && a.ml[0] === 3.2 && a.ml[1] === 4.6 && a.dayMg === 750 && a.label.ml === '3.5', '아세트아미노펜 10kg 100~150mg · 3.2~4.6mL · 하루 750mg', JSON.stringify(a)); }
{ const a = FV.feverDose('apap', 50, 144); ok(a.ok && a.mg[1] === 640 && a.dayMg === 3200, '아세트아미노펜 1회 640mg(만 12세 칸)·하루 5회 상한', JSON.stringify(a)); }
ok(!FV.feverDose('apap', 5, 0).ok && !FV.feverDose('apap', 40, 156).ok, '아세트아미노펜 4개월 미만·13세 이상은 계산하지 않음');
{ const i = FV.feverDose('ibu', 10, 12); ok(i.ok && i.mg[0] === 50 && i.mg[1] === 100 && i.ml[1] === 5 && i.dayMg === 400, '이부프로펜 1~2세 50~100mg · 하루 400mg', JSON.stringify(i)); }
ok(!FV.feverDose('ibu', 8, 6).ok && !FV.feverDose('ibu', 9, 36).ok, '이부프로펜 1세 미만·라벨과 안 겹치는 몸무게는 계산하지 않음');
{ const d = FV.feverDose('dexi', 10, 12); ok(d.ok && d.mg[0] === 50 && d.mg[1] === 70 && d.ml[0] === 4.2 && d.ml[1] === 5.8 && d.dayMg === 280, '덱시부프로펜 10kg 50~70mg · 4.2~5.8mL · 하루 280mg', JSON.stringify(d)); }
ok(FV.feverDose('dexi', 60, 144).mg[1] === 300 && FV.feverDose('dexi', 60, 144).dayMg === 1200 && !FV.feverDose('dexi', 7, 4).ok, '덱시부프로펜 1회 300·하루 1,200mg 상한, 6개월 미만 제외');
{ let bad = 0; for (let kg = 3; kg <= 80; kg += 0.5) for (const a of FV.FEVER_AGES) for (const k of ['apap', 'ibu', 'dexi']) { const r = FV.feverDose(k, kg, a.mo); if (!r.ok) continue; const D2 = FV.FEVER_DRUGS[k];
    const hiMg = r.ml[1] * D2.mgPerMl; if (hiMg > r.mg[1] + 1e-6 || r.mg[1] > D2.perKg[1] * kg + 1e-6 || r.dayMg > D2.maxDoses * r.mg[1] || (D2.maxDay && r.dayMg > D2.maxDay) || (r.band && (r.mg[1] > r.band.hi || r.dayMg > r.band.day)) || r.ml[0] > r.ml[1]) bad++; }
  ok(bad === 0, '해열제 — 모든 몸무게·나이에서 mL·하루량이 라벨 상한 안', bad); }

/* 아기 체온 — 대한소아청소년과학회(직장 38·겨드랑이 37.3 미열·38.0 진찰·39.0 고열·3개월 미만·3~36개월 39)와 서울대병원(37.8 발열·35.5 저체온) 기준 */
{ const k = (t, s, a) => TP.tempCheck(t, s, a).key;
  ok(k(36.8, 'axilla', 'y3') === 'normal' && k(37.2, 'axilla', 'y3') === 'normal' && k(37.3, 'axilla', 'y3') === 'mild' && k(37.9, 'axilla', 'y3') === 'mild' && k(38.0, 'axilla', 'y3') === 'fever', '겨드랑이 37.3 미열 · 38.0 열');
  ok(k(37.7, 'ear', 'y3') === 'normal' && k(37.8, 'ear', 'y3') === 'mild' && k(38.0, 'forehead', 'y3') === 'fever' && k(37.9, 'rectal', 'y3') === 'normal' && k(38.0, 'rectal', 'y3') === 'fever', '귀·이마 37.8 미열, 항문 37.9 정상·38.0 열');
  ok(k(37.8, 'axilla', 'u3') === 'urgent' && k(37.4, 'axilla', 'u3') === 'mild' && k(37.9, 'rectal', 'u3') === 'normal' && k(38.0, 'rectal', 'u3') === 'urgent' && k(37.8, 'ear', 'u3') === 'urgent', '생후 3개월 미만 열이면 바로 진료');
  ok(k(39.0, 'ear', 'm3') === 'urgent' && k(38.9, 'ear', 'm3') === 'fever' && k(39.5, 'ear', 'y3') === 'fever' && TP.tempCheck(39.5, 'ear', 'y3').label === '고열', '3~36개월 39℃ 바로 진료, 3세 이상 39℃ 고열');
  ok(k(35.5, 'ear', 'y3') === 'low' && k(35.6, 'ear', 'y3') === 'normal' && !TP.tempCheck(NaN, 'ear', 'y3').ok && !TP.tempCheck(29, 'ear', 'y3').ok && !TP.tempCheck(45, 'ear', 'y3').ok, '35.5 이하 저체온 · 엉뚱한 값 거름');
  let bad = 0; for (let t = 34; t <= 42.001; t += 0.1) for (const s of TP.TEMP_SITES) { const ks = TP.TEMP_AGES.map((a) => TP.tempCheck(t, s.key, a.key).key); const rank = { low: 0, normal: 1, mild: 2, fever: 3, urgent: 4 };
    if (rank[ks[0]] < rank[ks[1]] || rank[ks[1]] < rank[ks[2]]) bad++; }
  ok(bad === 0, '체온 — 어린 나이일수록 판정이 가볍게 나오지 않음', bad); }

/* 기저귀 단계 (2026-11-28) */
{ ok(DP.diaperStep(3.3).main.key === 1 && DP.diaperStep(4.5).main.key === 2 && DP.diaperStep(7).main.key === 2 && DP.diaperStep(7.6).main.key === 3, '기저귀 — 겹치는 구간은 아래 단계 상한 1kg 안이면 위 단계', [DP.diaperStep(4.5).main.key, DP.diaperStep(7).main.key, DP.diaperStep(7.6).main.key].join());
  ok(DP.diaperStep(30).over && DP.diaperStep(20).main.key === 6, '기저귀 — 범위 밖');
  let gap = 0; for (let w = 0; w <= 25; w += 0.1) if (!DP.diaperStep(w).fits.length) gap++; ok(gap === 0, '기저귀 — 0~25kg 빈 구간 없음', gap);
  const o = DP.diaperOutgrow(G, 'm', 4, 7); ok(o && o.month > 4 && o.month < 12 && o.step.key === 2, '기저귀 — 4개월 7kg 남아(2단계)는 돌 전에 2단계 상한', JSON.stringify(o));
  ok(DP.typicalStep(G, 'm', 12).main.key === 3 && DP.perDayFor(0).day[0] === 10 && DP.perDayFor(30).day[1] === 6, '기저귀 — 12개월 남아 보통 3단계 · 하루 개수'); }

/* 출산예정일 — 생리주기 보정 · 병원 예정일로 거꾸로 (2026-12-26) */
{ const l = D.utc(2026, 8, 3), due = (len) => D.iso(D.pregnancy(D.lmpForCycle(l, len)).due);
  ok(due(28) === '2027-05-10' && due(undefined) === '2027-05-10' && D.iso(D.lmpForCycle(l)) === '2026-08-03', '주기 28일(기본)은 예전 예정일 그대로', due(28));
  ok(due(35) === '2027-05-17' && due(21) === '2027-05-03' && due(40) === '2027-05-22', '주기 35일 7일 뒤 · 21일 7일 앞 · 40일 12일 뒤', [due(35), due(21), due(40)]);
  let bad = 0; for (let n = 21; n <= 40; n++) if (D.diffDays(l, D.pregnancy(D.lmpForCycle(l, n)).due) !== 280 + (n - 28)) bad++; ok(bad === 0, '예정일 = 마지막 생리 + 280 + (주기 − 28), 21~40일 전부', bad);
  ok(D.dueCycle('') === 28 && D.dueCycle(null) === 28 && D.dueCycle(' 35 ') === 35 && D.dueCycle('30일') === 30 && D.dueCycle('21') === 21 && D.dueCycle('40') === 40, '주기 입력 — 빈칸은 28');
  ok(['20', '41', '0', '-30', '30.5', 'abc', '999'].every((v) => D.dueCycle(v) === null), '주기 입력 — 범위 밖·엉뚱한 값 거름');
  const h = D.lmpFromDue(D.utc(2027, 5, 17)), w = D.weeksOn(h, D.utc(2026, 12, 26));
  ok(D.iso(h) === '2026-08-10' && D.iso(D.pregnancy(h).due) === '2027-05-17' && w.weeks === 19 && w.rem === 5 && w.trimester === 2, '병원 예정일 5/17 → 0주 0일은 8/10 · 12/26은 19주 5일(중기)', [D.iso(h), w.weeks, w.rem]);
  ok(D.iso(D.lmpFromDue(D.utc(2028, 12, 6))) === '2028-03-01' && D.iso(D.lmpFromDue(D.utc(2028, 12, 5))) === '2028-02-29', '거꾸로 세기 — 윤년 2월', [D.iso(D.lmpFromDue(D.utc(2028, 12, 6))), D.iso(D.lmpFromDue(D.utc(2028, 12, 5)))]);
  const m = D.milestoneDates(h), at = (n) => D.iso(m.find((x) => x.week === n).date);
  ok(m.length === D.MILESTONES.length && at(11) === '2026-10-26' && at(24) === '2027-01-25' && at(37) === '2027-04-26' && at(40) === '2027-05-17', '병원 예정일 기준 11·24·37·40주 날짜', [at(11), at(24), at(37), at(40)]);
  const t = D.utc(2026, 12, 26), k = (n) => D.dueCheck(D.addDays(t, n), t);
  ok(k(280) === 'ok' && k(281) === 'early' && k(0) === 'ok' && k(-21) === 'ok' && k(-22) === 'late', '예정일 — 40주 넘게 남거나 3주 넘게 지나면(43주 넘음) 다시 확인');
  const W = {}; new Function('window', makeBundle())(W); const Z = W.Bodyzip;
  ok(Z.iso(Z.pregnancy(Z.lmpForCycle(l, 35)).due) === '2027-05-17' && Z.dueCycle('41') === null && Z.iso(Z.lmpFromDue(Z.utc(2027, 5, 17))) === '2026-08-10' && Z.milestoneDates(h).length === 13 && Z.dueCheck(t, t) === 'ok', '출산예정일 — 브라우저 묶음도 같은 값'); }

/* 탄단지 (2026-11-28) */
{ const p = MC.macroPlan(2000); ok(p.range.carb.join() === '250,325' && p.range.protein.join() === '50,100' && p.range.fat.join() === '33,67' && p.pick.protein === 100, '탄단지 — 2,000kcal 범위·배분', JSON.stringify(p.range));
  ok(MC.SPLITS.every((s) => s.carb + s.protein + s.fat === 100 && ['carb', 'protein', 'fat'].every((k) => s[k] >= MC.AMDR_2025[k][0] && s[k] <= MC.AMDR_2025[k][1])), '탄단지 — 예시 배분 모두 합 100·범위 안'); }

/* 간헐적 단식 시간표 (2026-12-26) */
{ const p = FS.fastPlan(16, 'first', 720), q = FS.fastPlan(16, 'last', 60);
  ok(p.end === 1200 && p.eatMin === 480 && !p.over && q.start === 1020 && q.end === 60 && q.over, '단식 — 16:8 첫 끼 12시→20시 · 마지막 끼 새벽 1시→17시 시작', [p, q]);
  const n = (pl, m) => { const x = FS.fastNow(pl, m); return `${x.eating ? 'E' : 'F'}${x.left}/${x.done}`; };
  ok(n(p, 720) === 'E480/0' && n(p, 1199) === 'E1/479' && n(p, 1200) === 'F960/0' && n(p, 0) === 'F720/240' && n(p, 719) === 'F1/959' && n(q, 0) === 'E60/420' && n(q, 60) === 'F960/0', '단식 — 경계 시각·자정 넘기기', [n(p, 0), n(q, 0)]);
  let bad = 0; for (const h of FS.FAST_HOURS) for (const mode of ['first', 'last']) for (let at = 0; at < 1440; at += 7) for (let t = 0; t < 1440; t += 11) { const pl = FS.fastPlan(h, mode, at), x = FS.fastNow(pl, t); if (x.left <= 0 || x.left + x.done !== (x.eating ? pl.eatMin : h * 60) || (mode === 'last' && pl.end !== at)) bad++; } ok(bad === 0, '단식 — 지난 시간 + 남은 시간 = 구간 길이', bad);
  ok(FS.minOf('23:59') === 1439 && FS.minOf('') === null && FS.minOf('24:00') === null && FS.minOf('ab') === null && FS.hhmm(-30) === '23:30' && FS.durText(440) === '7시간 20분' && FS.durText(60) === '1시간' && FS.clockText(0) === '밤 12:00' && FS.clockText(720) === '낮 12:00' && FS.clockText(1230) === '오후 8:30', '단식 — 시각 읽기·쓰기');
  ok(Math.max(...FS.FAST_HOURS) === 16 && !/^(import|export) /m.test(makeFasting()) && makeFasting().includes('function fastPlan') && makeHeart().includes('const zoneRange'), '단식·심박수 — 화면 코드에 계산이 들어감'); }

/* 운동 심박수 (2026-12-26) */
{ const z = (a, i) => HR.zoneRange(a, i).join('~');
  ok(z(40, 1) === '108~126' && z(40, 4) === '162~180' && HR.maxHr(75) === 145, '심박수 — 40세 존2 108~126(클리블랜드 클리닉 예)', z(40, 1));
  ok(HR.reserveRange(75, 80, HR.HRR_MID).join() === '106,118' && HR.reserveRange(100, 120, HR.HRR_MID) === null, '심박수 — 최대 145·안정 80이면 여유 심박수 중강도 106~118(질병관리청 예)', HR.reserveRange(75, 80, HR.HRR_MID)); }

/* 학년별 한눈에 (2026-12-26) */
{ const KD = await import('../engine/kids.mjs'), md = (s, g) => KD.kidsRound(KD.kidsValue('height', s, KD.gradeMonths(g), 0));
  ok(['m', 'f'].every((s) => KD.GRADES.every((_, i) => { const n = KD.gradesNear(s, md(s, i + 1)); return n.side === 0 && n.list.includes(i + 1) && n.list.every((g, k) => !k || g === n.list[k - 1] + 1); })), '학년 — 평균 키를 넣으면 그 학년이 나옴');
  ok(KD.gradesNear('f', 80).side === -1 && KD.gradesNear('f', 190).side === 1 && KD.gradesNear('f', 139).list.every((g) => Math.abs(md('f', g) - 139) <= 3.5), '학년 — 범위 밖·139cm', [KD.gradesNear('f', 139), KD.gradesNear('m', 139)]);
  const W = {}; new Function('window', makeBundle())(W); ok(W.Bodyzip.gradesNear('m', 139).list.join() === KD.gradesNear('m', 139).list.join(), '학년 — 브라우저 묶음도 같은 값'); }
/* 휴대폰 점검에서 나온 것 (2026-12-26) — 바꿔 넣은 혈압, 단위를 붙인 키·몸무게 */
{ const sw = CK.bloodPressure(80, 120), sm = CK.summary({ sys: 80, dia: 120 }), eq = CK.bloodPressure(100, 100);
  ok(sw.key === 'ask' && eq.key === 'ask' && !sw.high && sw.pulse === null && !/119|위기/.test(sw.label + sw.note) && sm.worst === 0 && /확인/.test(sm.text) && CK.summary({ sys: 80, dia: 120, glucose: 130 }).worst === 3, '혈압 — 두 칸이 바뀌면 판정하지 않고 되묻기', [sw, sm.text]);
  ok(CK.bloodPressure(180, 100).key === 'crisis' && CK.bloodPressure(130, 120).key === 'crisis' && CK.bloodPressure(121, 120).key === 'crisis', '혈압 — 바로 넣은 180/100·130/120 은 그대로 위기');
  ok(B.readBody('170cm') === 170 && B.readBody(' 65 kg ') === 65 && B.readBody('65,5킬로') === 65.5 && B.readBody('173.5') === 173.5 && ['', 'abc', '1m70', '-5', '1700', null].every((v) => B.readBody(v) === null), '키·몸무게 읽기 — 단위·쉼표 허용, 못 읽으면 null'); }

/* 키만 알 때의 평균 몸무게 · 검색어의 답 (2026-12-26) */
{ const KD = await import('../engine/kids.mjs'), W = {}; new Function('window', makeBundle())(W);
  const m = KD.weightForHeight('m', 139), f = KD.weightForHeight('f', 139);
  ok(m.months >= 120 && m.months <= 122 && m.weight > 35 && m.weight < 36.5 && f.weight > 34 && f.weight < 35 && [m, f].every((r) => r.lo < r.weight && r.weight < r.hi), '139cm 평균 몸무게 — 남 만 10세·여 만 10세', [m, f]);
  ok(KD.weightForHeight('f', 90) === null && KD.weightForHeight('f', 170) === null && KD.weightForHeight('m', 0) === null && KD.weightForHeight('m', NaN) === null, '키별 몸무게 — 범위 밖은 null');
  ok(['m', 'f'].every((s) => { let p = 0; for (let c = 97; c <= 160; c++) { const w = KD.weightForHeight(s, c).weight; if (w < p) return false; p = w; } return true; }), '키별 몸무게 — 키가 크면 늘 같거나 늘어남');
  ok(W.Bodyzip.weightForHeight('m', 139).weight === m.weight, '키별 몸무게 — 브라우저 묶음도 같은 값'); }

/* 분유 — 생일로 센 개월과 안내가 같은 숫자를 쓴다 (2026-12-26 점검) */
{ const FM = await import('../engine/formula.mjs'), T = D.utc(2026, 12, 26), plan = (b, t = T, kg = 8) => FM.formulaPlan(D.diffDays(b, t), kg, 0, D.babyMonths(b, t)), stageOf = (m) => m >= 12 ? 'milk' : m >= 6 ? 'solids' : 'weight';
  ok(D.babyMonths(D.utc(2025, 12, 26), T) === 12 && plan(D.utc(2025, 12, 26)).stage === 'milk', '첫돌 당일 — 12개월 · 우유 안내', plan(D.utc(2025, 12, 26)));
  ok(D.babyMonths(D.utc(2026, 6, 26), T) === 6 && plan(D.utc(2026, 6, 26)).stage === 'solids' && D.babyMonths(D.utc(2026, 6, 27), T) === 5.9 && plan(D.utc(2026, 6, 27)).stage === 'weight', '6개월 되는 날과 하루 전 — 6 / 5.9', D.babyMonths(D.utc(2026, 6, 27), T));
  let bad = []; for (let i = 7; i < 500; i++) { const b = D.addDays(T, -i), m = D.babyMonths(b, T); if (plan(b).stage !== stageOf(m) || Math.floor(m) !== D.ageOn(b, T).months) bad.push(D.iso(b)); }
  ok(!bad.length, '생후 7~500일 — 보이는 개월과 안내가 늘 같음', bad.slice(0, 5)); }

/* 반려동물 — 나이에 챙길 것 (AVMA 2023) */
{ const a = P.petCare('dog', 13, 'small'), b = P.petCare('dog', 5, 'small'), c = P.petCare('cat', 11), d = P.petCare('dog', 7, 'large'), e = P.petCare('dog', 0.5);
  ok(a.senior && /두 번/.test(a.tips[0][1]) && a.stage === '노령기' && !b.senior && b.left === 5 && c.senior && d.senior && !P.petCare('dog', 7, 'medium').senior && e.tips[1][0] === '접종', '반려동물 — 크기별 노령기 10·8·7살, 고양이 11살', [a, b, e]); }

/* 아기 개월수 — 다음 접종·검진 (질병관리청 2026 표준 일정) */
{ const b = D.utc(2026, 9, 17), at = (y, m, d) => D.babyPlan(b, D.utc(y, m, d)), a = at(2026, 12, 26), W = {}; new Function('window', makeBundle())(W);
  ok(!a.nowShots.length && a.nextShot.at === '4개월' && D.iso(a.nextShot.from) === '2027-01-17' && a.nextShot.left === 22 && a.nextCheck.check === 2 && !a.nowCheck, '아기 3개월 — 다음 접종·검진 4개월(D-22)', [a.nextShot, a.nextCheck]);
  const c = at(2027, 1, 17), e = at(2027, 9, 17), g = at(2040, 1, 1), h = at(2026, 10, 1);
  ok(c.nowShots.length === 5 && c.nowCheck.check === 2 && c.nextShot.at === '6개월' && c.nextCheck.check === 3, '4개월 되는 날 — 접종 5가지·검진 2차', c.nowShots);
  ok(e.nowShots.length === 7 && e.nowShots.includes('소아마비 3차') && e.nowShots.includes('A형간염 1차') && e.nowCheck.check === 3, '첫돌 — 접종 6가지와 소아마비 3차(6~18개월)', e.nowShots);
  ok(!g.nowShots.length && !g.nextShot && !g.nextCheck && h.nowCheck.check === 1 && at(2026, 10, 22).nowCheck.check === 1 && !at(2026, 10, 23).nowCheck, '만 13세는 남은 일정 없음 · 1차 검진 14~35일');
  const starts = [...new Set(D.VACCINES.flatMap((v) => v.doses.map((x) => x[0])))].sort((x, y) => x - y).join(), plan = D.BABY_PLAN.filter((r) => r.shots.length).map((r) => r.m).join();
  ok(starts === plan && D.CHECKUPS.every((k) => D.BABY_PLAN.some((r) => r.check === k.key && (k.days != null ? r.d === k.days : r.m === k.m))), '아기 일정표와 접종·검진 자료의 시작 시기가 같음', [starts, plan]);
  ok(W.Bodyzip.babyPlan(b, D.utc(2027, 1, 17)).nowShots.join() === c.nowShots.join(), '아기 일정 — 브라우저 묶음도 같은 값'); }

/* 배란일·수면·술·카페인·물 첫 화면 (2026-12-26) */
{ const CY = await import('../engine/cycle.mjs'), L = D.utc(2026, 12, 16), i = (d) => D.iso(d);
  let bad = []; for (let len = 20; len <= 45; len++) { const a = CY.cycleAt(L, len, 0), b = D.cycle(L, len), n = CY.cycleAt(L, len, 1); if (i(a.ov) !== i(b.ovulation) || i(a.from) !== i(b.fertileStart) || i(a.to) !== i(b.fertileEnd) || i(a.next) !== i(b.next) || i(n.start) !== i(b.next)) bad.push(len);
    const s = { lmp: L, len }; for (let k = 0; k <= len * 3; k++) { const dt = D.addDays(L, k), c = CY.cycleAt(L, len, Math.floor(k / len)), w = k === 0 ? 'start' : k % len === 0 ? 'period' : i(dt) === i(c.ov) ? 'ov' : dt >= c.from && dt <= c.to ? 'fertile' : ''; if (CY.dayKind(dt, s) !== w) bad.push([len, k]); } }
  ok(!bad.length, '배란일 — 주기 20~45일 모두 원래 계산과 같고 달력 칸도 같음', bad.slice(0, 4));
  const r = CY.cycleSpan(L, 26, 33), nth = (d) => D.diffDays(L, d) + 1;
  ok(nth(r.from) === 8 && nth(r.to) === 22 && D.diffDays(L, r.nextFrom) === 26 && D.diffDays(L, r.nextTo) === 33, '들쭉날쭉한 주기 — 26·33일이면 8~22일째(안내서 예)', [nth(r.from), nth(r.to)]);
  ok(i(CY.cycleSpan(L, 28, 28).from) === i(CY.cycleAt(L, 28, 0).from) && CY.dayKind(D.addDays(L, 26), { lmp: L, irregular: true, lo: 25, hi: 40 }) === 'both' && CY.dayKind(D.addDays(L, -1), { lmp: L, len: 28 }) === '', '들쭉날쭉 — 겹치는 날·시작 전');
  const h = CY.monthHtml(2028, 2, { lmp: L, len: 28 }, L); ok((h.match(/<span/g) || []).length === 29 && (h.match(/<i>/g) || []).length === 2, '달력 — 2028년 2월 29일, 화요일 시작'); }
{ const SL = await import('../engine/sleep.mjs'), hh = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); let bad = [];
  for (let m = 0; m < 1440; m += 5) { const w = SL.sleepRows(m, 'wake', 'adult').map((r) => hh(r.time)).join(), b = SL.sleepRows(m, 'bed', 'adult').map((r) => hh(r.time)).join(); if (w !== X.bedtimes(Math.floor(m / 60), m % 60).map((r) => r.time).join() || b !== X.waketimes(Math.floor(m / 60), m % 60).map((r) => r.time).join()) bad.push(m); }
  ok(!bad.length, '수면 — 하루 모든 시각에서 원래 계산과 같음', bad.slice(0, 4));
  ok(SL.SLEEP_AGES.every((a) => { const r = SL.sleepRows(420, 'wake', a.key).find((x) => x.main); return r.fit === 'ok' && r.hours >= a.lo && r.hours <= a.hi; }) && SL.sleepRows(420, 'wake', 'adult')[2].fit === 'short' && SL.dayTime(1395) === '밤 11:15' && SL.dayTime(45) === '밤 12:45' && SL.dayTime(720) === '낮 12:00', '수면 — 답은 나이별 권장 시간 안, 6시간은 모자람'); }
{ const DK = await import('../engine/drink.mjs'), r = X.bac(DK.sumGrams({ soju: 1 }), 70, 'm');
  ok(near(DK.sumGrams({ soju: 1, beer: 2, x: 3 }), X.alcoholGrams(360, 0.165) + X.alcoholGrams(1000, 0.045), 1e-9) && DK.sumGrams({}) === 0, '술 — 여러 술 더하기');
  ok(DK.sinceLast(1380, 480) === 540 && DK.sinceLast(1380, 1236) === -144 && DK.sinceLast(10, 1430) === -20 && DK.sinceLast(1430, 10) === 20 && DK.sinceLast(600, 600) === 0, '술 — 마지막 잔이 어제인지 오늘인지');
  ok(DK.up10(r.soberHoursSlow * 60) === 630 && DK.up10(620) === 620 && DK.dayWord(-1) === '어제' && DK.dayWord(0) === '오늘' && DK.dayWord(1500) === '내일' && DK.dayWord(4400) === '3일 뒤', '술 — 늦은 쪽 10분으로 올림, 날 이름');
  let bad = []; for (const g of [1, 8, 47, 200, 900]) for (const kg of [30, 70, 200]) for (const s of ['m', 'f']) for (const t of [null, -30, 0, 200, 9999]) { const b = X.bac(g, kg, s), v = DK.curveSvg(b, 1380, t); if (/NaN|undefined|Infinity/.test(v) || b.soberHoursSlow < b.soberHours) bad.push([g, kg, s, t]); } ok(!bad.length, '술 — 곡선에 깨진 값 없음', bad[0]);
  const src = makeAlcohol() + fs5.alcoholForm(); ok(!/운전(할 수 있|해도 됩|해도 돼|해도 괜찮| 가능)/.test(src.replace(/\/\*[\s\S]*?\*\//g, '')), '술 — 운전해도 된다는 말이 없음'); }
{ ok(B.waterAi('m', '19').drink === 1200 && B.waterAi('f', '75').total === 1800 && B.WATER_AI.every((r) => [r.m, r.f].every(([a, b]) => a < b)) && B.cupList(900).join() === '1,1,1,1,0.5' && B.cupList(1000).length === 5, '물 — 2025 섭취기준 값·컵 수', B.cupList(900));
  for (const [n, js] of [['배란일', makeOvulation()], ['수면', makeSleep()], ['술', makeAlcohol()], ['카페인', makeCaffeine()], ['물', makeWater()]]) { let e = ''; try { new Function(js); new Function('document', js)({ querySelector: () => null }); } catch (x) { e = x.message; } ok(!e && !/^\s*(import|export) /m.test(js), n + ' — 화면 스크립트가 탈 없이 읽힘', e); } }

/* 새 계산기 (2026-12-27) — 공식 사례와 경계값 */
{
  const C = await import('../engine/calc2.mjs'), KD2 = await import('../engine/kids.mjs'), day = C.toDate('2026-12-27');
  const go = (k, v) => C.CALCS[k].run(v, day, KD2);
  ok(C.hms(3600) === '1:00:00' && go('pace', { race: '10', mode: 'pace', pm: 6, ps: 0 }).big === '1:00:00' && go('pace', { race: '42.195', mode: 'time', hh: 4, mm: 0, ss: 0 }).big.startsWith('5:41'), '러닝 — 6분 페이스 10km 1시간, 서브4는 5:41');
  ok(C.oneRm(100, 1) === 100 && Math.abs(C.oneRm(100, 10) - 133.33) < 0.1, '1RM — 1회는 그대로, 100kg 10회 133.3');
  ok(Math.round(C.eag(6)) === 126 && Math.round(C.eag(7)) === 154, '당화혈색소 — ADAG 6% 126, 7% 154');
  ok(Math.round(C.egfr('m', 50, 1)) === 92 && Math.round(C.egfr('f', 60, 0.8)) === 84, '신장 — CKD-EPI 2021');
  for (const [h, w, g] of [[139, 50, 6], [140, 50, 6], [140.1, 50, 5], [146, 50, 4], [159, 50.6, 1], [204, 90, 4], [170, 43.3, 4], [170, 43.4, 3], [170, 53.5, 2], [170, 57.8, 1], [170, 72.3, 2], [170, 86.7, 3], [170, 115.6, 4]]) ok(C.military(h, w).g === g, `병역 별표 2 — ${h}cm ${w}kg ${g}급`);
  ok([...C.childTypes('AB', 'O')].sort().join() === 'A,B' && C.childTypes('O', 'O').join() === 'O' && C.childTypes('A', 'B').length === 4, '혈액형 조합');
  ok(C.isoOf(C.ivfDue(C.toDate('2026-01-10'), 5)) === '2026-09-28' && C.isoOf(C.ivfDue(C.toDate('2026-01-10'), 3)) === '2026-09-30', '시험관 — 261·263일');
  const phq = (v9) => C.draw(go('phq', Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => ['q' + i, i === 9 ? v9 : 0]))));
  ok(phq(1).includes('109') && !phq(0).includes('심한'), '우울 검사 — 9번에 하루라도 답하면 109 안내');
  ok(go('drug', { h: 170, w: 80, ill: 'n' }).big.includes('밖') && !go('drug', { h: 170, w: 80, ill: 'y' }).big.includes('밖'), '비만약 — 27~29.9는 관련 병이 있어야');
  ok(go('choco', { kg: 5, g: 131, kind: 'milk' }).big.includes('경련') && go('choco', { kg: 5, g: 43, kind: 'milk' }).tone === '', '초콜릿 — 60mg/kg, 20mg/kg 아래');
  { const { EXERCISES: XE } = await import('../data/exercises.mjs'), KC = await import('../engine/kcal.mjs'); ok(C.BURN.every(([s, n, m]) => XE.some((e) => e.slug === s && e.name === n && e.met === m)) && go('burn', { ex: 'walking', kg: 60, min: 30 }).big === String(KC.burn(3, 60, 30)), '운동 칼로리 — 표와 계산기가 같은 값'); }
  ok(go('hcg', { a: 100, b: 200, t: 48 }).big === '48' && go('hcg', { a: 100, b: 149, t: 48 }).tone === '' && go('hcg', { a: 100, b: 148, t: 48 }).tone === 'warn' && go('hcg', { a: 100, b: 80, t: 48 }).big.includes('줄었'), '피검사 — 두 배 48시간, 49% 경계');
  ok([[1, '정상'], [1.1, '골감소증'], [2.4, '골감소증'], [2.5, '골다공증 범위']].every(([t, w]) => go('bone', { sg: 'm', t }).big === w), '골밀도 — 1.0·2.5 경계');
  ok(go('homa', { g: 100, i: 8.1 }).big === '2.00' && Math.abs(C.fib4(50, 40, 36, 200) - 1.6667) < 0.001 && go('fib', { age: 70, ast: 30, alt: 25, plt: 230 }).tone === '', '인슐린 저항성·FIB-4');
  ok(go('ksleep', { age: 't', night: 9, nap: 1.5 }).tone === 'warn' && go('ksleep', { age: 't', night: 10, nap: 1 }).big.includes('알맞'), '아이 잠 — 1~2세 11시간');
  { const B = { sex: 'm', waist: 91, sbp: 128, dbp: 82, glu: 103, tg: 160, hdl: 48, bpm: 'n', gm: 'n' }, M = (o) => C.CALCS.metab.run({ ...B, ...o }).big;
    ok(M({}) === '대사증후군' && M({ waist: 89.9 }) === '아니에요' && M({ waist: NaN }) === '아직 몰라요' && M({ tg: 149, dbp: 85 }) === '대사증후군' && M({ tg: 149, hdl: NaN, bpm: 'y' }) === '대사증후군' && M({ sex: 'f', tg: 100 }) === '대사증후군', '대사증후군 — 세 가지부터, 빈칸은 모름, 약은 한 가지');
    const K = (w, date, hour) => C.CALCS.milk.run({ where: w, date, hour }, day);
    ok(K('room', '2026-12-27', '22').big === '12월 28일 (월)<br>새벽 2시까지' && K('fridge', '2026-12-27', '9').big === '12월 31일 (목)<br>오전 9시까지' && K('freezer', '2026-08-31', '9').big === '2027년 2월 28일 (일)까지' && K('fridge', '2026-12-20', '9').sub.includes('지났'), '모유 보관 — 실온 4시간·냉장 나흘·냉동 여섯 달'); }
  { const r = C.CALCS.avg.run({ sex: 'm', age: '30', h: 172, w: 70 }), t = JSON.stringify(r); ok(r.big.startsWith('174.6cm<br>79.8kg') && t.includes('2.6cm 작아요') && t.includes('9.8kg 가벼워요') && !C.CALCS.avg.run({ sex: 'f', age: '80', h: NaN, w: NaN }).bad, '평균 키 — 30대 남자 174.6cm·79.8kg', r.big); }
  { const B = (item, val, sex) => C.CALCS.cbc.run({ item, val, sex: sex || 'm' }); ok(B('wbc', 6.5).big === '범위 안이에요' && B('wbc', 12000).big === '높아요' && B('plt', 120).big === '낮아요' && B('plt', 250000).tone === 'ok' && B('hct', 40).big === '낮아요' && B('hct', 40, 'f').big === '범위 안이에요' && B('na', 145).tone === 'ok' && B('neu', 120).bad && B('k', NaN).big === '3.5~5.5' && B('eos', 0).tone === 'ok' && C.readVals('cbc', () => '250,000').val === 250000, '혈액검사 — 천 단위·남녀·경계·빈칸'); }
  { const F = (x) => C.CALCS.ftnd.run(Object.fromEntries(x.map((n, i) => ['q' + (i + 1), String(n)]))); ok(F([3, 1, 1, 3, 1, 1]).cap.startsWith('10점') && F([3, 1, 1, 2, 0, 0]).tone === 'warn' && F([3, 1, 1, 1, 0, 0]).sub.startsWith('6점') && F([2, 0, 0, 1, 0, 0]).big === '의존도가 낮아요' && F([1, 0]).wait, '니코틴 의존도 점수'); }
  { const S = (v, x) => CK.summary(v, x), H = CK.summaryHtml({ sys: 135, dia: 86, glucose: 130, total: 180 }); ok(S({ sys: 125, dia: 75 }).worst === 1 && S({ uric: 2 }).worst === 0 && S({ ggt: 5 }).worst === 0 && S({ hdl: 35 }).worst === 1 && S({ hb: 12.5 }).worst === 2 && S({ hb: 12.5 }, 'f').worst === 0 && S({ gfr: 59 }).worst === 2 && S({ gfr: 60 }).worst === 0 && H.includes('2가지를 챙기세요') && H.indexOf('공복혈당') < H.indexOf('>혈압<') && H.includes('/cholesterol/') && CK.summaryHtml({}).includes('c2-bad'), '검진 결과지 — 챙길 것부터, 낮은 요산은 세지 않기'); }
  { const P = (age, bpm) => C.CALCS.pulse.run({ age, bpm }), t = (n, ms, z = 0) => Array.from({ length: n }, (_, i) => z + i * ms); ok(P('ad', 60).tone === 'ok' && P('ad', 100).tone === 'ok' && P('ad', 101).tone === 'warn' && P('ad', 55).tone === '' && P('ad', 38).tone === 'warn' && P('inf', 150).tone === 'ok' && P('ad', 5).bad && P('ad', NaN).big === '60~100' && C.tapBpm(t(6, 1000)).bpm === 60 && C.tapBpm(t(5, 1000)).bpm === null && C.tapBpm([...t(4, 500), ...t(7, 800, 9000)]).bpm === 75, '맥박 — 경계와 눌러 재기'); }
  { const S = (o) => C.CALCS.smi.run({ sex: 'm', age: 'mid', how: 'smi', smi: 7.4, grip: NaN, ...o }); ok(S({}).tone === 'warn' && S({ smi: 7.6 }).tone === 'ok' && S({ age: 'old' }).tone === 'ok' && S({ grip: 30 }).big.startsWith('근감소증') && S({ age: 'old', grip: 28 }).tone === 'ok' && S({ sex: 'f', smi: 5.6 }).tone === 'warn' && S({ how: 'kg', h: 172, asm: 22.5 }).cap.endsWith('7.6') && S({ smi: 33 }).bad && !S({ age: 'yng', grip: 20 }).big.startsWith('근감소증'), '골격근지수 — 2025 기준 경계'); }
  { const F = (o) => C.CALCS.fit.run({ sex: 'm', grp: 'adult', age: 30, w: 70, ...o }); ok(F({ sit: 47 }).big === '1등급' && F({ sit: 46 }).big === '2등급' && F({ sit: 34 }).tone === 'warn' && F({ jump: 203 }).big === '2등급 아래' && F({ g: 43.8 }).big === '1등급' && F({ g: 43.7 }).sub.includes('0.1kg') && F({ jump: 200, sit: 35 }).big !== '모두 2등급 아래' && F({ age: 66, grp: 'old', tug: 5.3 }).big === '1등급' && F({ age: 66, grp: 'old', tug: 6.8 }).big === '3등급 아래' && F({ sex: 'f', age: 15, grp: 'teen', flex: 9.5 }).big === '3등급' && F({ age: 15, sit: 30 }).bad && F({}).bad && F({ sit: 47, run: 30 }).unit === '3등급 아래', '체력 등급 — 경계'); }
  { const A = FOODS.filter((f) => f.label), B = A.filter((f) => f.label.carb != null), m = (f) => +/([\d.]+)(?:g|ml)$/.exec(f.serving)[1]; ok(A.length === 105 && A.every((f) => Math.abs(f.per100 * m(f) / 100 - f.kcal) <= Math.max(8, f.kcal * 0.02) && f.label.na != null && f.label.sugar != null) && B.length > 70 && B.every((f) => Math.abs(4 * (f.label.carb + f.label.protein) + 9 * f.label.fat - f.kcal) <= Math.max(20, f.kcal * 0.12)) && FOODS.filter((f) => f.slug === 'chocopie').length === 1, '상표 음식 — 탄단지 합과 100g당 값이 열량과 맞음', B.filter((f) => Math.abs(4 * (f.label.carb + f.label.protein) + 9 * f.label.fat - f.kcal) > Math.max(20, f.kcal * 0.12)).map((f) => f.slug).join()); }
  { const G = (v) => C.CALCS.grip.run(v), S = (v) => C.CALCS.shuttle.run(v), g = G({ sex: 'm', age: 35, w: 70, g: 38 });
    ok(g.big === '개선' && g.sub.includes('3.3kg') && G({ sex: 'm', age: 35, w: 70, g: 41.3 }).big === '건강' && G({ sex: 'm', age: 35, w: 70, g: 41.2 }).big !== '건강', '악력 — 35세 남 70kg 은 41.3kg 부터 건강');
    ok(G({ sex: 'f', age: 75, w: NaN, g: 14.9 }).big === '위험' && G({ sex: 'f', age: 75, w: NaN, g: 19 }).big === '건강' && G({ sex: 'm', age: 12, w: 40, g: 20 }).bad, '악력 — 75세 여, 12세는 기준 없음');
    ok(S({ sex: 'm', age: 17, n: 44 }).big === '건강' && S({ sex: 'm', age: 17, n: 25 }).big === '위험' && S({ sex: 'f', age: 18, n: 24 }).big === '개선' && S({ sex: 'm', age: 65, n: 9 }).bad, '셔틀런 구역'); }
  { const F = await import('../engine/fever.mjs'), h = F.feverCards(10, 12, 22 * 60 + 10); ok(h.includes('<b>3.2~4.6</b>') && h.includes('내일 새벽 2시 10분') && h.includes('내일 새벽 4시 10분') && h.includes('5번, 모두 23.4mL까지') && (F.feverCards(5, 2).match(/fv-c off/g) || []).length === 3, '해열제 카드 — 10kg 1세, 밤 10시 10분에 먹이면'); }
  const { TOOLS } = await import('./tools-list.mjs'), { PAGES } = await import('./pages-calc2.mjs');
  ok(PAGES.every((p) => TOOLS.some((t) => t.url === p.url)) && new Set(TOOLS.map((t) => t.url)).size === TOOLS.length, '새 계산기는 모두 목록에 있고 주소가 겹치지 않는다');
}

/* 화면 코드(live.js)가 부르는 엔진 함수가 묶음(engine.js)에 다 들어 있는지 — 빠지면 칸을 바꿔도 답이 안 나온다 (2026-12-27 검진 결과지에서 겪음) */
{ const { makeBundle } = await import('./bundle.mjs'), { readFileSync } = await import('node:fs'), w = {};
  new Function('window', makeBundle())(w);
  const src = readFileSync(new URL('../src/js/live.js', import.meta.url), 'utf8'), used = [...new Set([...src.matchAll(/\bM\.([A-Za-z_]\w*)/g)].map((m) => m[1]))], miss = used.filter((k) => !(k in w.Bodyzip) && !new RegExp('!M\\.' + k + '\\b|M\\.' + k + ' &&').test(src));
  ok(used.length > 30 && !miss.length, '화면 코드가 쓰는 함수가 묶음에 다 있다', miss.join(', ')); }

console.log(`test: ${pass} pass, ${fail} fail`);
if (fail) process.exit(1);
