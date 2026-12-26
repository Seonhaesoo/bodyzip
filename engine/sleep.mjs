/* 눕는 시각·일어날 시각(/sleep/) — 주기 90분 × n + 잠드는 15분(extra.mjs bedtimes·waketimes 와 같은 셈)에 나이별 권장 시간을 겹친다.
 * 권장 시간: 미국 질병통제예방센터(CDC) 「About Sleep」 — 6~12세 9~12시간, 13~17세 8~10시간, 18~60세 7시간 이상(61~64세 7~9, 65세 이상 7~8) */
import { CYCLE_MIN, FALL_ASLEEP } from './extra.mjs';

export const SLEEP_AGES = [
  { key: 'adult', label: '18세 이상', lo: 7, hi: 9, main: 5, text: '7시간 이상' },
  { key: 'teen', label: '13~17세', lo: 8, hi: 10, main: 6, text: '8~10시간' },
  { key: 'kid', label: '6~12세', lo: 9, hi: 12, main: 7, text: '9~12시간' },
];
const wrapDay = (m) => ((m % 1440) + 1440) % 1440;
/* mode 'wake' = min 에 일어나려면 언제 누울지, 'bed' = min 에 누우면 언제 일어날지. 권장에 맞는 줄(main)이 답 */
export function sleepRows(min, mode, ageKey) {
  const a = SLEEP_AGES.find((x) => x.key === ageKey) || SLEEP_AGES[0];
  return [a.main + 1, a.main, a.main - 1, a.main - 2].map((n) => {
    const span = n * CYCLE_MIN + FALL_ASLEEP, hours = n * CYCLE_MIN / 60;
    return { cycles: n, hours, time: wrapDay(mode === 'bed' ? min + span : min - span), main: n === a.main, fit: hours < a.lo ? 'short' : hours > a.hi ? 'long' : 'ok' };
  });
}
export const hourText = (h) => Math.floor(h) + '시간' + (h % 1 ? ' ' + Math.round(h % 1 * 60) + '분' : '');
export function dayTime(min) {
  const x = wrapDay(min), h = Math.floor(x / 60), r = x % 60;
  return (h < 1 ? '밤 ' : h < 5 ? '새벽 ' : h < 11 ? '아침 ' : h < 12 ? '오전 ' : h < 13 ? '낮 ' : h < 18 ? '오후 ' : h < 21 ? '저녁 ' : '밤 ') + (h % 12 || 12) + ':' + String(r).padStart(2, '0');
}
/* 한 주기 = 물결 하나 */
export function waveSvg(n) {
  const w = 280 / n; let p = 'M10 30';
  for (let i = 0; i < n; i++) p += `q${(w / 2).toFixed(1)} 34 ${w.toFixed(1)} 0`;
  return `<svg viewBox="0 0 300 54" aria-hidden="true"><path d="${p}"/><circle cx="10" cy="30" r="5"/><circle cx="290" cy="30" r="5"/></svg>`;
}
export const rowsHtml = (rows) => rows.map((r) => `<li class="${r.main ? 'on ' : ''}${r.fit}"><b>${dayTime(r.time)}</b><span class="sl-seg" aria-hidden="true">${'<i></i>'.repeat(r.cycles)}</span><span>${hourText(r.hours)}${r.fit === 'short' ? '<small>모자라요</small>' : r.fit === 'long' ? '<small>길어요</small>' : ''}</span></li>`).join('');
