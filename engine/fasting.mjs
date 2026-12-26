/* 간헐적 단식 시간표 — 단식 시간(12~16)과 첫 끼 또는 마지막 끼 시각 → 먹는 시간·단식 시간. 시각은 모두 0~1439분.
 * 16시간까지만 고르게 한다: 지금까지 연구는 주로 하루 8~12시간 안에 먹는 방식이었다
 * (조윤정, 「간헐적 단식의 임상적 적용」, 비만대사연구학술지 2022;1(1):26-32) */
export const FAST_HOURS = [12, 13, 14, 15, 16];
const DAY_MIN = 1440;
const wrapDay = (m) => ((m % DAY_MIN) + DAY_MIN) % DAY_MIN;
/* 'HH:MM' → 분, 아니면 null */
export function minOf(v) { const t = /^(\d{1,2}):(\d{2})(:\d{2})?$/.exec(String(v == null ? '' : v).trim()); return t && +t[1] < 24 && +t[2] < 60 ? +t[1] * 60 + +t[2] : null; }
export const hhmm = (m) => { const x = wrapDay(m); return String(Math.floor(x / 60)).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0'); };
/* mode 'first' = 첫 끼를 시작하는 시각, 'last' = 마지막 끼를 다 먹는 시각 */
export function fastPlan(fastH, mode, at) {
  const eatMin = (24 - fastH) * 60, start = wrapDay(mode === 'last' ? at - eatMin : at);
  return { fastH, eatH: 24 - fastH, eatMin, start, end: wrapDay(start + eatMin), over: start + eatMin >= DAY_MIN };   /* over: 먹는 시간이 자정에 끝나거나 넘어간다 */
}
export function fastNow(plan, now) {
  const since = wrapDay(now - plan.start), eating = since < plan.eatMin;
  return { eating, left: eating ? plan.eatMin - since : DAY_MIN - since, done: eating ? since : since - plan.eatMin };
}
export const durText = (min) => { const m = Math.max(0, Math.floor(min)), h = Math.floor(m / 60), r = m % 60; return h ? h + '시간' + (r ? ' ' + r + '분' : '') : r + '분'; };
export const clockText = (m) => { const x = wrapDay(m), h = Math.floor(x / 60), r = x % 60, t = (h % 12 || 12) + ':' + String(r).padStart(2, '0'); return x === 0 ? '밤 12:00' : x === 720 ? '낮 12:00' : (h < 12 ? '오전 ' : '오후 ') + t; };
