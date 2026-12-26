/* 배란일 달력(/ovulation/) — 규칙적이면 dates.mjs cycle() 과 같은 셈, 들쭉날쭉하면 달력 주기법.
 * 달력 주기법: 최근 6번 이상의 주기에서 가장 짧은 주기 − 18 = 가임기 첫날(주기 며칠째), 가장 긴 주기 − 11 = 가임기 마지막 날.
 * 세계보건기구 필리핀 사무소가 낸 필리핀 보건부 「The Philippine Family Planning Handbook 2023」 237~238쪽 (예: 26일·33일이면 8~22일째) */
import { utc, addDays, diffDays, daysInMonth } from './dates.mjs';

export const CYCLE_LEN = [20, 45], CYCLES_AHEAD = 3;
/* n번째(0부터) 주기 — 규칙적일 때 */
export function cycleAt(lmp, len, n) {
  const start = addDays(lmp, len * n), next = addDays(start, len), ov = addDays(next, -14);
  return { start, next, ov, from: addDays(ov, -5), to: addDays(ov, 1) };
}
/* 들쭉날쭉할 때 — 이번 주기만. 다음 생리와 배란은 하루가 아니라 범위 */
export function cycleSpan(lmp, lo, hi) {
  return { start: lmp, from: addDays(lmp, lo - 18 - 1), to: addDays(lmp, hi - 11 - 1), ovFrom: addDays(lmp, lo - 14), ovTo: addDays(lmp, hi - 14), nextFrom: addDays(lmp, lo), nextTo: addDays(lmp, hi) };
}
/* 그날이 무슨 날인지 — start(마지막 생리 시작) · period(생리 예정) · ov(배란 예상) · fertile(가임기) · both(생리 예정과 가임기가 겹침) · '' */
export function dayKind(date, s) {
  const d = diffDays(s.lmp, date);
  if (d < 0) return '';
  if (d === 0) return 'start';
  if (s.irregular) {
    const f = d >= s.lo - 19 && d <= s.hi - 12, p = d >= s.lo && d <= s.hi;
    return f && p ? 'both' : f ? 'fertile' : p ? 'period' : '';
  }
  const k = Math.floor(d / s.len), r = d % s.len;
  if (r === 0) return k <= CYCLES_AHEAD ? 'period' : '';
  if (k >= CYCLES_AHEAD) return '';
  return r === s.len - 14 ? 'ov' : r >= s.len - 19 && r <= s.len - 13 ? 'fertile' : '';
}
export const KIND_TEXT = { start: '시작', period: '생리', ov: '배란', fertile: '가임', both: '겹침' };
const KIND_LONG = { start: '마지막 생리 시작일', period: '생리 예정', ov: '배란 예상', fertile: '가임기', both: '가임기이면서 생리 예정' };
/* 달력 한 달 — 숫자와 정해진 글자만 넣는다 */
export function monthHtml(y, m, s, today) {
  const first = utc(y, m, 1), n = daysInMonth(y, m), out = [];
  for (let i = 0; i < first.getUTCDay(); i++) out.push('<i></i>');
  for (let d = 1; d <= n; d++) {
    const dt = utc(y, m, d), k = dayKind(dt, s), now = today && diffDays(today, dt) === 0;
    out.push(`<span class="${k}${now ? ' now' : ''}" role="listitem" aria-label="${m}월 ${d}일${now ? ' 오늘' : ''}${k ? ' ' + KIND_LONG[k] : ''}"><b>${d}</b><small>${k ? KIND_TEXT[k] : now ? '오늘' : ''}</small></span>`);
  }
  return out.join('');
}
