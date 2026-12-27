/* 브라우저용 엔진 묶음 — engine/*.mjs 를 그대로 읽어 import/export만 걷어낸다. tools/test.mjs 가 서버 결과와 비교한다. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f.includes('/') ? f : path.join('engine', f)), 'utf8');
const strip = (src) => src.split('\n').filter((l) => !/^import /.test(l)).join('\n').replace(/^export (function|const|let)/gm, '$1').replace(/^export \{[^}]*\};?\s*$/gm, '');
const wrap = (name, src, names) => `const ${name} = (() => {\n${src}\nreturn { ${names.join(', ')} };\n})();`;

/* /bmi/ 전용 — 화면 코드(src/js/bmi.js)에 body.mjs 의 계산 함수만 넣는다 */
export const makeBmi = () => read('src/js/bmi.js').replace('/*BODY*/', () => wrap('B', strip(read('body.mjs')), ['readBody', 'bmiOf', 'normalRange', 'standardWeight', 'toNormal']));

/* /fasting/ · /heart-rate/ 전용 (2026-12-26) — 같은 방식으로 필요한 계산만 넣는다 */
export const makeFasting = () => read('src/js/fasting.js').replace('/*FAST*/', () => wrap('E', strip(read('fasting.mjs')), ['FAST_HOURS', 'minOf', 'hhmm', 'fastPlan', 'fastNow', 'durText', 'clockText']));
export const makeHeart = () => read('src/js/heart.js').replace('/*HEART*/', () => wrap('E', strip(read('heart.mjs')), ['HR_ZONES', 'HR_AGE', 'HR_REST', 'HRR_MID', 'HRR_HIGH', 'maxHr', 'zoneRange', 'reserveRange', 'in10']));

/* 배란일·수면·술·카페인·물 (2026-12-26) — 첫 화면을 그리는 스크립트마다 쓰는 계산만 */
const wrapX = () => wrap('X', strip(read('extra.mjs')), ['CYCLE_MIN', 'FALL_ASLEEP', 'DRINKS', 'alcoholGrams', 'ABSORB_H', 'LIMIT_SUSPEND', 'LIMIT_REVOKE', 'bac', 'CAFFEINE', 'caffeineLeft', 'caffeineLimit']);
const wrapS = () => wrap('E', 'const { CYCLE_MIN, FALL_ASLEEP } = X;\n' + strip(read('sleep.mjs')), ['SLEEP_AGES', 'sleepRows', 'hourText', 'dayTime', 'waveSvg', 'rowsHtml']);
const wrapB = (name, names) => wrap(name, strip(read('body.mjs')), names);
export const makeOvulation = () => read('src/js/ovulation.js').replace('/*CYCLE*/', () => [
  wrap('D', strip(read('dates.mjs')), ['utc', 'addDays', 'diffDays', 'iso', 'fmtShort', 'wd', 'daysInMonth', 'cycle']),
  wrap('E', 'const { utc, addDays, diffDays, daysInMonth } = D;\n' + strip(read('cycle.mjs')), ['CYCLE_LEN', 'CYCLES_AHEAD', 'cycleAt', 'cycleSpan', 'dayKind', 'monthHtml']),
  wrap('I', 'const { addDays, iso, cycle } = D;\n' + strip(read('ics.mjs')), ['cycleIcs'])].join('\n'));
export const makeSleep = () => read('src/js/sleep.js').replace('/*SLEEP*/', () => wrapX() + '\n' + wrapS());
export const makeAlcohol = () => read('src/js/alcohol.js').replace('/*DRINK*/', () => [wrapX(), wrapB('B', ['readBody']), wrap('T', strip(read('fasting.mjs')), ['durText', 'clockText']),
  wrap('E', 'const { DRINKS, alcoholGrams, ABSORB_H, LIMIT_SUSPEND, LIMIT_REVOKE } = X;\n' + strip(read('drink.mjs')), ['sumGrams', 'sinceLast', 'up10', 'dayWord', 'curveSvg'])].join('\n'));
export const makeCaffeine = () => read('src/js/caffeine.js').replace('/*CAF*/', () => [wrapX(), wrapB('B', ['readBody']), wrapS()].join('\n'));
export const makeWater = () => read('src/js/water.js').replace('/*WATER*/', () => wrapB('E', ['readBody', 'water', 'waterAi', 'cupList']));

export function makeBundle() {
  const parts = [
    wrap('F', strip(read('fmt.mjs')), ['num', 'won', 'pct']),
    wrap('B', strip(read('body.mjs')), ['BMI_CATS', 'bmi', 'bmiCat', 'bmiOf', 'normalRange', 'standardWeight', 'broca', 'toNormal', 'weeksFor', 'bmr', 'bmrHB', 'ACTIVITY', 'tdee', 'bodyFatNavy', 'bodyFatCat', 'water', 'protein']),
    wrap('K', strip(read('kcal.mjs')), ['burn', 'minutesFor', 'bowls', 'RICE_BOWL']),
    wrap('D', strip(read('dates.mjs')), ['utc', 'addDays', 'diffDays', 'iso', 'fmt', 'fmtShort', 'wd', 'pregnancy', 'TRIMESTER_KO', 'weeksOn', 'MILESTONES', 'DUE_CYCLE', 'dueCycle', 'lmpForCycle', 'lmpFromDue', 'dueCheck', 'milestoneDates', 'cycle', 'ageOn', 'babyMonths', 'addMonths', 'VACCINES', 'CHECKUPS', 'checkupDates', 'vaccineDates', 'babyPlan', 'growthText', 'schoolYear']),
    wrap('P', 'const { addDays, addMonths } = D;\n' + strip(read('pet.mjs')), ['DOG_SIZES', 'dogAge', 'dogAgeLog', 'catAge', 'petStage', 'seniorAt', 'petCare', 'RER', 'DOG_FACTORS', 'CAT_FACTORS', 'KCAL_PER_100G', 'petFood', 'DOG_VACCINES', 'CAT_VACCINES', 'petVaccineDates', 'heartwormStart', 'neuterAdvice']),
    wrap('I', 'const { VACCINES, CHECKUPS, MILESTONES, addDays, addMonths, iso, cycle } = D; const { DOG_VACCINES, CAT_VACCINES } = P;\n' + strip(read('ics.mjs')), ['monthLabel', 'FOOD_STAGES', 'babyEvents', 'babyIcs', 'gcalUrl', 'pregnancyEvents', 'pregnancyIcs', 'cycleEvents', 'cycleIcs', 'petEvents', 'petIcs']),
    wrap('G', strip(read('data/who-lms.mjs')) + '\n' + strip(read('growth.mjs')), ['MEASURES', 'PCTS', 'MAX_MONTH', 'lms', 'zscore', 'valueAt', 'cdf', 'band', 'growthCheck', 'round', 'percentileRow', 'monthsFromDays', 'lmsMean', 'rankText']),
    wrap('X', 'const { burn } = K; const { weeksFor, bmr, tdee } = B;\n' + strip(read('extra.mjs')), ['STRIDE', 'steps', 'bedtimes', 'waketimes', 'childHeight', 'DRINKS', 'alcoholGrams', 'ABSORB_H', 'ELIM_FAST', 'ELIM_SLOW', 'LIMIT_SUSPEND', 'LIMIT_REVOKE', 'bac', 'bacClock', 'bacLevel', 'dietPlan', 'MIN_INTAKE', 'GOAL_DEFICITS', 'KCAL_GOALS', 'kcalGoal', 'goalPlan', 'dietSchedule', 'dietRows', 'KCAL_NEED', 'CAFFEINE', 'caffeineLeft', 'caffeineLimit', 'QUIT_STAGES', 'quitStage', 'quitStats', 'MIN_PER_CIG']),
    wrap('CK', strip(read('checkup.mjs')), ['BP_LEVELS', 'bloodPressure', 'glucose', 'hba1c', 'glucoseAfter', 'totalChol', 'ldl', 'hdl', 'triglyceride', 'ldlEstimate', 'LIVER_REF', 'liver', 'ggt', 'uric', 'CHECK_ITEMS', 'summary', 'summaryHtml']),
    wrap('KD', 'const { cdf, rankText } = G;\n' + strip(read('data/kdca-lms.mjs')) + '\n' + strip(read('kids.mjs')), ['KIDS_MEASURES', 'KIDS_PCTS', 'KIDS_AGES', 'KIDS_START', 'KIDS_END', 'kidsLms', 'kidsZ', 'kidsValue', 'kidsRound', 'kidsBand', 'kidsCheck', 'kidsRow', 'trackAdult', 'kidsBmi', 'weightForHeight', 'GRADES', 'GRADE_NAMES', 'gradeMonths', 'ageLabel', 'gradeFor', 'gradesNear', 'gradesForAge', 'kidsHeightRange', 'kidsRank', 'MPH_RANGE', 'adultHeight']),
    wrap('FM', strip(read('formula.mjs')), ['ML_PER_KG', 'DAY_MAX', 'FIRST_WEEK', 'FEEDS', 'FEEDS_RANGE', 'FEEDS_TEXT', 'SOLIDS', 'SOLID_PER', 'MILK_12', 'r10', 'feedsFor', 'dailyFor', 'perRange', 'solidsDaily', 'formulaPlan']),
    wrap('PW', strip(read('pregweight.mjs')), ['PW_CATS', 'FIRST_TRI', 'EXTRA_KCAL', 'PW_STATUS', 'pwBmi', 'pwCat', 'pwCatBy', 'trimester', 'gainRange', 'pregWeight']),
    wrap('BL', 'const { bloodPressure } = CK;\n' + strip(read('bplog.mjs')), ['HOME_LIMIT', 'LOW_BP', 'SLOT_NAME', 'slotOf', 'bpValid', 'homeAvg', 'readingTag']),
    wrap('FV', strip(read('fever.mjs')), ['FEVER_AGES', 'feverAge', 'FEVER_DRUGS', 'APAP_LABEL', 'DEXI_LABEL', 'labelRow', 'feverDose', 'feverAll', 'feverCards']),
    wrap('TP', strip(read('temp.mjs')), ['TEMP_SITES', 'TEMP_AGES', 'FEVER_AT', 'HIGH_AT', 'ANY_FEVER', 'LOW_AT', 'tempCheck']),
    wrap('MC', strip(read('macro.mjs')), ['AMDR_2025', 'AMDR_2020', 'KCAL_PER_G', 'SPLITS', 'gramsOf', 'macroPlan']),   /* 2026-11-28 탄단지 */
    wrap('DP', strip(read('diaper.mjs')), ['DIAPER_STEPS', 'stepRange', 'DIAPER_PER_DAY', 'perDayFor', 'diaperStep', 'diaperOutgrow', 'typicalStep']),   /* 2026-11-28 기저귀 단계 */
    `window.Bodyzip = Object.assign({}, F, B, K, D, X, P, I, G, CK, KD, FM, PW, BL, FV, TP, DP, MC);`,
  ];
  return `/* 바디집 계산 엔진 — 브라우저용, 빌드 때 engine/*.mjs 에서 생성 */\n(function(){\n${parts.join('\n')}\n})();\n`;
}

/* 새 계산기 공통 (2026-12-27) — engine/calc2.mjs 한 벌 */
export const makeCalc2 = () => read('src/js/calc2.js').replace('/*CALC*/', () => wrap('E', strip(read('calc2.mjs')), ['CALCS', 'tapBpm', 'readVals', 'draw', 'isoOf', 'plus']));
