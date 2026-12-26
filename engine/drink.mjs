/* 술이 깨는 곡선(/alcohol/) — 농도 셈은 extra.mjs bac() 그대로. 여기서는 여러 술을 더하고, 늦게 깨는 쪽을 앞세워 시각과 그림으로 바꾼다.
 * '운전해도 되는 시각'은 어디에서도 내지 않는다 */
import { DRINKS, alcoholGrams, ABSORB_H, LIMIT_SUSPEND, LIMIT_REVOKE } from './extra.mjs';

export const sumGrams = (counts) => DRINKS.reduce((s, d) => s + (counts[d.key] || 0) * alcoholGrams(d.ml, d.abv), 0);
/* 마지막 잔이 지금보다 몇 분 전인지. 앞뒤 12시간 가운데 가까운 쪽으로 보고, 음수면 아직 오지 않은 시각 */
export const sinceLast = (endMin, nowMin) => ((nowMin - endMin + 720) % 1440 + 1440) % 1440 - 720;
/* 시각은 늘 늦은 쪽 10분으로 올린다 */
export const up10 = (min) => Math.ceil(min / 10 - 1e-9) * 10;
const DAYS = { '-2': '그저께', '-1': '어제', 0: '오늘', 1: '내일', 2: '모레' };
/* 오늘 0시부터 센 분 → 오늘·내일 */
export function dayWord(min) { const d = Math.floor(min / 1440); return DAYS[d] || (d > 0 ? d + '일 뒤' : -d + '일 전'); }
/* r: bac() 결과 · endMin: 마지막 잔 시각(분) · since: 지금까지 지난 분(null 이면 지금 표시 안 함) */
export function curveSvg(r, endMin, since) {
  const L = 8, R = 292, T = 16, B = 118, X = Math.max(4, r.soberHoursSlow * 1.04), top = Math.max(0.1, r.peak * 1.12);
  const x = (h) => +(L + (R - L) * h / X).toFixed(1), y = (v) => +(B - (B - T) * v / top).toFixed(1);
  const pk = y(r.peak), slow = `${x(ABSORB_H)} ${pk}L${x(r.soberHoursSlow)} ${B}`, fast = `${x(r.soberHours)} ${B}L${x(ABSORB_H)} ${pk}`;
  /* 글자가 곡선과 겹치면 왼쪽(곡선 아래)으로 */
  const lab = (v, t) => { const left = r.peak > v && x(ABSORB_H + (r.peak - v) / 0.01) > 212; return `<text class="lt" x="${left ? L + 4 : R}" y="${y(v) - 4}" text-anchor="${left ? 'start' : 'end'}">${t}</text>`; };
  const line = (v, t) => `<line class="lim" x1="${L}" x2="${R}" y1="${y(v)}" y2="${y(v)}"/>${lab(v, t)}`;
  const step = [1, 2, 3, 4, 6, 8, 12, 24].find((s) => X / s <= 6) || 48, first = Math.ceil(endMin / 60) * 60 - endMin; let ticks = '';
  for (let h = first / 60; h <= X; h += step) { const c = ((endMin / 60 + h) % 24 + 24) % 24, px = x(h); if (px > 284 || px < 14) continue; ticks += `<line class="tk" x1="${px}" x2="${px}" y1="${B}" y2="${B + 4}"/><text x="${px}" y="${B + 16}" text-anchor="middle">${Math.round(c) % 24}시</text>`; }
  let now = '';
  if (since !== null && since >= 0 && since / 60 <= X) { const h = since / 60, v = Math.max(0, r.peak - 0.01 * Math.max(0, h - ABSORB_H)), px = x(h); now = `<g class="now"><line x1="${px}" x2="${px}" y1="${T - 4}" y2="${B}"/><circle cx="${px}" cy="${y(v)}" r="5"/><text x="${Math.min(280, Math.max(20, px))}" y="${T - 6}" text-anchor="middle">지금</text></g>`; }
  return `<svg viewBox="0 0 300 138" aria-hidden="true"><path class="ar" d="M${L} ${B}L${L} ${pk}L${slow}Z"/><path class="bd" d="M${slow}L${fast}Z"/>${line(LIMIT_REVOKE, '0.08% 면허 취소')}${line(LIMIT_SUSPEND, '0.03% 면허 정지')}<path class="ln" d="M${L} ${pk}L${slow}"/><line class="ax" x1="${L}" x2="${R}" y1="${B}" y2="${B}"/>${ticks}${now}</svg>`;
}
