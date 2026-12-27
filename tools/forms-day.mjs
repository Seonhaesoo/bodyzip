/* 배란일·수면·술·카페인·물 계산기의 첫 화면 (2026-12-26) — 답을 크게, 그림으로. 화면 셈은 src/js/{ovulation,sleep,alcohol,caffeine,water}.js 가 같은 엔진으로 이어받는다 */
import * as D from '../engine/dates.mjs';
import * as C from '../engine/cycle.mjs';
import * as S from '../engine/sleep.mjs';
import * as X from '../engine/extra.mjs';
import * as DK from '../engine/drink.mjs';
import * as B from '../engine/body.mjs';
import { durText, clockText } from '../engine/fasting.mjs';
import { num } from '../engine/fmt.mjs';

const seg = (k, opts, on, name) => `<select data-k="${k}" data-seg="tight" aria-label="${name}">${opts.map(([v, t]) => `<option value="${v}"${v === on ? ' selected' : ''}>${t}</option>`).join('')}</select>`;
const stepper = (k, v, name, step = 1, mode = 'numeric') => `<div class="stepper"><button type="button" data-step="-${step}" aria-label="${name} 줄이기">−</button><input data-k="${k}" type="text" inputmode="${mode}" value="${v}" aria-label="${name}"><button type="button" data-step="${step}" aria-label="${name} 늘리기">+</button></div>`;
const cell = (label, inner) => `<div class="ye-f"><span>${label}</span>${inner}</div>`;

/* ---------- 작은 그림 ---------- */
const svg = (inner) => `<svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true">${inner}</svg>`;
const cup = (c, lid) => svg(`<path d="M9 10h14l-1.6 18a1.5 1.5 0 0 1-1.5 1.4h-7.8a1.5 1.5 0 0 1-1.5-1.4z" fill="${c}"/><rect x="7.5" y="6.5" width="17" height="4" rx="1.6" fill="${lid}"/><path d="M10 17h12l-.6 6H10.6z" fill="#fff" opacity=".55"/>`);
const mug = (c, in2) => svg(`<path d="M6 11h16v11a5 5 0 0 1-5 5h-6a5 5 0 0 1-5-5z" fill="${c}"/><ellipse cx="14" cy="11" rx="8" ry="2.6" fill="${in2}"/><path d="M22 14h2.5a3.5 3.5 0 0 1 0 7H22" fill="none" stroke="${c}" stroke-width="2.4"/>`);
const can = (c, band, tall = 0) => svg(`<rect x="${10 - (tall ? 0 : 1)}" y="${tall ? 4 : 8}" width="${tall ? 12 : 14}" height="${tall ? 25 : 20}" rx="2.5" fill="${c}"/><rect x="${tall ? 10 : 9}" y="${tall ? 13 : 15}" width="${tall ? 12 : 14}" height="6" fill="${band}"/><path d="M12 ${tall ? 4 : 8}h8" stroke="#8A948E" stroke-width="2"/>`);
const ICON = {
  americano: cup('#6B4630', '#3B2A20'), latte: cup('#C99B6B', '#8A5A35'), decaf: cup('#A08C7A', '#5F6B64'), mix: mug('#E3B04B', '#7A4B2A'), espresso: mug('#B9643A', '#3B2A20'),
  canned: can('#8A5A35', '#F0D9B8'), energy: can('#3B7DB5', '#F2D04B', 1), 'energy-large': can('#2B3A33', '#7CC45A', 1), cola: can('#C23B2E', '#FFFFFF'),
  'green-tea': mug('#8CB07A', '#C9D98A'), 'black-tea': mug('#C8794F', '#8E3B1F'), chocolate: svg('<rect x="6" y="8" width="20" height="17" rx="2" fill="#6B4630"/><path d="M12.7 8v17M19.3 8v17M6 16.5h20" stroke="#A67C5B" stroke-width="1.4"/>'),
  soju: svg('<path d="M13.5 3h5v7c0 2 3 3.5 3 7v10a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2V17c0-3.5 3-5 3-7z" fill="#3F9C6B"/><rect x="13" y="2" width="6" height="3" rx="1" fill="#C7CEC9"/><rect x="10.5" y="18" width="11" height="6" fill="#F4F7F2"/>'),
  'soju-shot': svg('<path d="M9 9h14l-2 16a1.5 1.5 0 0 1-1.5 1.3h-7A1.5 1.5 0 0 1 11 25z" fill="#CFE6DC"/><path d="M9.8 15h12.4L21 25a1.5 1.5 0 0 1-1.5 1.3h-7A1.5 1.5 0 0 1 11 25z" fill="#8CC4A8"/>'),
  beer: svg('<path d="M7 9h15v18a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z" fill="#E9B23C"/><path d="M22 13h3a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-3" fill="none" stroke="#D49A24" stroke-width="2.4"/><path d="M6 9.5a3.5 3.5 0 0 1 4-3.4 4.5 4.5 0 0 1 8 0 3.5 3.5 0 0 1 5 3.4c0 2-2 2.5-3 2.5H9c-1.5 0-3-.5-3-2.5z" fill="#FFF8E4" stroke="#E3D3A4" stroke-width=".8"/>'),
  'beer-can': can('#E9B23C', '#FFF8E4'),
  makgeolli: svg('<path d="M13 3h6v5c0 2 4 4 4 8v11a2 2 0 0 1-2 2H11a2 2 0 0 1-2-2V16c0-4 4-6 4-8z" fill="#F3EFE2" stroke="#CFC6AC" stroke-width="1"/><rect x="12.5" y="2" width="7" height="3.5" rx="1" fill="#5B9A5A"/><rect x="9" y="17" width="14" height="6" fill="#9CC48A"/>'),
  wine: svg('<path d="M10 3h12c1 7-1 13-6 13S9 10 10 3z" fill="#EADFE2"/><path d="M9.9 8h12.2c0 5-2 8-6.1 8s-6.1-3-6.1-8z" fill="#9B2D46"/><path d="M16 16v10M11 28h10" stroke="#A9A0A2" stroke-width="2" stroke-linecap="round"/>'),
  whisky: svg('<path d="M7 9h18l-1.5 17a2 2 0 0 1-2 1.8h-11a2 2 0 0 1-2-1.8z" fill="#EFE7DA"/><path d="M7.8 17h16.4l-.7 9a2 2 0 0 1-2 1.8h-11a2 2 0 0 1-2-1.8z" fill="#C9822E"/><rect x="12" y="14" width="7" height="7" rx="1" fill="#fff" opacity=".75"/>'),
};
const tile = (k, icon, name, sub, n) => `<div class="dkt${n ? ' has' : ''}" data-dk="${k}"><div class="dk-n">${ICON[icon]}<span><b>${name}</b><small>${sub}</small></span></div>${stepper(k, n, name, 1, 'decimal')}</div>`;

/* ---------- 배란일 ---------- */
/* 날짜별 쪽은 시작일(day0)을 넣어 연다 — 기억하기 칸이 없고 저장한 값도 읽거나 지우지 않는다 */
export function ovulationForm(today, day0 = null) {
  const lmp = day0 || D.addDays(today, -10), c = C.cycleAt(lmp, 28, 0), n = [1, 2, 3].map((k) => C.cycleAt(lmp, 28, k - 1)), y = c.from.getUTCFullYear(), m = c.from.getUTCMonth() + 1, day = (d) => `${D.fmtShort(d)} (${D.wd(d)[0]})`;
  return `<form class="quick live calc dv ov" data-ovulation>
<div class="ye-grid g2"><label class="ye-f"><span>마지막 생리 시작일</span><input data-k="lmp" type="date" value="${D.iso(lmp)}"></label><div data-reg>${cell('생리 주기 (일)', stepper('len', 28, '생리 주기'))}</div></div>
${seg('reg', [['1', '주기가 규칙적'], ['0', '들쭉날쭉해요']], '1', '주기가 규칙적인지')}
<div class="ye-grid g2" data-irr hidden>${cell('가장 짧았던 주기', stepper('lo', 26, '가장 짧았던 주기'))}${cell('가장 길었던 주기', stepper('hi', 33, '가장 길었던 주기'))}</div>
<p class="sub warn" data-out="bad" aria-live="polite" hidden></p>
<div data-ok><div class="res"><small data-out="cap">이번 가임기</small><div class="res-big"><b data-out="main">${D.fmtShort(c.from)} ~ ${D.fmtShort(c.to)}</b></div><p data-out="tip" hidden></p></div>
<div class="ov-two"><div class="k-ov"><small>배란 예상</small><b data-out="ov">${day(c.ov)}</b></div><div class="k-period"><small>다음 생리 예정</small><b data-out="next">${day(c.next)}</b></div></div>
<div class="ov-cal"><div class="ov-h"><button type="button" data-mon="-1" aria-label="이전 달">‹</button><b data-out="mon">${y}년 ${m}월</b><button type="button" data-mon="1" aria-label="다음 달">›</button></div><div class="ov-w" aria-hidden="true">${[...'일월화수목금토'].map((w) => `<span>${w}</span>`).join('')}</div><div class="ov-d" role="list" data-out="cal">${C.monthHtml(y, m, { lmp, len: 28 }, today)}</div></div>
<p class="ov-no"><b>어림한 날짜예요. 피임에는 쓸 수 없어요.</b></p>
<div class="ov-test"><b>임신 테스트는 언제?</b><p data-out="test">생리가 늦어진 첫날인 <b>${D.fmtShort(c.next)}</b>부터 해 볼 수 있어요.</p></div>
<div data-next3><div class="calc-lab">앞으로 세 번</div><div class="tbl ov-t"><table><thead><tr><th>가임기</th><th>배란 예상</th><th>생리 예정</th></tr></thead><tbody data-out="rows">${n.map((r) => `<tr><td>${D.fmtShort(r.from)} ~ ${D.fmtShort(r.to)}</td><td>${D.fmtShort(r.ov)}</td><td>${D.fmtShort(r.next)}</td></tr>`).join('')}</tbody></table></div><div class="live-foot"><a data-out="ics" href="/ovulation/" hidden>내 캘린더에 넣기 (.ics) →</a></div></div></div>
${day0 ? '' : '<div class="ye-checks"><label><input type="checkbox" data-keep-cycle><span>이 기기에 기억하기 · 체크를 풀면 지워요</span></label></div>\n'}</form>`;
}

/* ---------- 수면 ---------- */
export function sleepForm(wake = 420) {
  const rows = S.sleepRows(wake, 'wake', 'adult'), m = rows.find((r) => r.main), hh = (x) => `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`;
  return `<form class="quick live calc dv sl" data-sleep>
${seg('mode', [['wake', '일어날 시각으로'], ['bed', '지금 자면']], 'wake', '계산 방법')}
<div data-for="wake"><div class="sl-q" role="group" aria-label="자주 고르는 기상 시각">${[360, 390, 420, 450, 480].map((t) => `<button type="button" data-t="${hh(t)}"${t === wake ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"'}>${Math.floor(t / 60)}${t % 60 ? ':30' : '시'}</button>`).join('')}</div><label class="sl-at"><span>다른 시각</span><input data-k="wake" type="time" value="${hh(wake)}" aria-label="일어날 시각"></label></div>
<div data-for="bed" hidden><label class="sl-at"><span>눕는 시각 <small data-out="nowtag">지금</small></span><input data-k="bed" type="time" aria-label="눕는 시각"></label></div>
<p class="sub warn" data-out="bad" hidden>시각을 넣어 주세요.</p>
<div data-ok><div class="res sl-res"><small data-out="cap">${S.dayTime(wake)}에 일어나려면</small><div class="res-big"><b data-out="main">${S.dayTime(m.time)}</b><span class="unit" data-out="unit">에 누우세요</span></div><div data-out="wave">${S.waveSvg(m.cycles)}</div><p><b data-out="hours">${S.hourText(m.hours)}</b> 자요 (잠드는 15분 빼고)</p></div>
<div class="calc-lab" data-out="lab">다른 시각에 눕는다면</div>
<ul class="sl-r" data-out="rows">${S.rowsHtml(rows)}</ul></div>
<div class="calc-lab">누가 자나요?</div>
${seg('age', S.SLEEP_AGES.map((a) => [a.key, a.label]), 'adult', '나이')}
<p class="sub" data-out="need">권장 수면은 하루 <b>${S.SLEEP_AGES[0].text}</b>이에요.</p>
</form>`;
}
export const sleepAges = [['0~3개월', '14~17시간'], ['4~12개월', '12~16시간 (낮잠 포함)'], ['1~2세', '11~14시간 (낮잠 포함)'], ['3~5세', '10~13시간 (낮잠 포함)'], ['6~12세', '9~12시간'], ['13~17세', '8~10시간'], ['18~60세', '7시간 이상'], ['61~64세', '7~9시간'], ['65세 이상', '7~8시간']];

/* ---------- 술 ---------- */
const AL = { soju: ['소주', '1병 · 360ml'], beer: ['맥주', '500ml'], makgeolli: ['막걸리', '1병 · 750ml'], wine: ['와인', '1잔 · 150ml'], 'soju-shot': ['소주 잔', '1잔 · 50ml'], 'beer-can': ['맥주 캔', '355ml'], whisky: ['위스키', '1잔 · 30ml'] };
export function alcoholForm() {
  const r = X.bac(DK.sumGrams({ soju: 1 }), 70, 'm'), end = 23 * 60, dur = DK.up10(r.soberHoursSlow * 60), t = (k) => tile(k, k, ...AL[k], k === 'soju' ? 1 : 0);
  return `<form class="quick live calc dv al" data-alcohol>
<div class="dk-g">${['soju', 'beer', 'makgeolli', 'wine'].map(t).join('')}</div>
<div class="al-me">${seg('sex', [['m', '남'], ['f', '여']], 'm', '성별')}${cell('몸무게 (kg)', '<input data-k="w" type="text" inputmode="decimal" value="70" aria-label="몸무게">')}${cell('마지막 잔', '<input data-k="end" type="time" value="23:00" aria-label="마지막 잔 시각">')}</div>
<p class="sub warn" data-out="bad" aria-live="polite" hidden></p>
<div data-ok><div class="res"><small data-out="cap">다 깨려면 (늦게 깨는 사람)</small><div class="res-big"><b data-out="main">다음 날 ${clockText(end + dur)}쯤</b></div><p data-out="after">마지막 잔 뒤 <b data-out="dur">${durText(dur)}</b></p><p>최고 농도 <b data-out="peak">${r.peak}%</b> · <span data-out="level">면허 취소 수준</span></p></div>
<p class="al-no"><b>운전해도 되는 시각이 아니에요</b></p>
<p class="al-sos" data-out="sos" hidden><b>생명이 위험할 수 있는 양이에요.</b> 깨워도 반응이 없거나 숨이 느리면 바로 119에 전화하세요.</p>
<div class="al-c" data-out="curve">${DK.curveSvg(r, end, null)}</div>
<p class="sub" data-out="read">진한 선은 늦게 깨는 사람, 옅은 띠는 사람마다 다른 폭이에요. 이보다 더 늦게 깨기도 해요. 점선 아래로 내려가도 술을 마셨다면 운전하지 마세요.</p></div>
<details class="birth dk-m"><summary>다른 술 넣기 (소주 잔 · 맥주 캔 · 위스키) ▾</summary><div class="dk-g">${['soju-shot', 'beer-can', 'whisky'].map(t).join('')}</div></details>
<p class="sub">넣은 값은 저장하지 않아요.</p>
</form>`;
}

/* ---------- 카페인 ---------- */
const CF = { americano: ['아메리카노', '355ml'], mix: ['믹스커피', '1봉'], canned: ['캔커피', '200ml'], energy: ['에너지드링크', '250ml'], cola: ['콜라', '355ml'], 'green-tea': ['녹차', '1잔'], latte: ['카페라떼', '톨'], 'black-tea': ['홍차', '1잔'], espresso: ['에스프레소', '1샷'], 'energy-large': ['에너지 큰 캔', '355ml'], chocolate: ['초콜릿', '50g'], decaf: ['디카페인', '1잔'] };
/* 상세 쪽은 (음료, 잔 수)를 넣어 그 값으로 연다 */
export function caffeineForm(k0 = 'americano', n0 = 2) {
  const mg = Object.fromEntries(X.CAFFEINE.map((c) => [c.key, c.mg])), t = (k) => tile(k, k, CF[k][0], `${CF[k][1]} · ${mg[k]}mg`, k === k0 ? n0 : 0), sum = Math.round(mg[k0] * n0), left = 400 - sum, main = ['americano', 'latte', 'mix', 'canned', 'energy', 'cola'];
  return `<form class="quick live calc dv cf" data-caffeine>
${seg('limit', [['400', '성인'], ['300', '임신·수유'], ['teen', '청소년']], '400', '누가 마셨나요')}
<div data-teen hidden>${cell('몸무게 (kg)', stepper('kg', 50, '몸무게', 1, 'decimal'))}</div>
<div class="res${left < 0 ? ' over' : ''}"><small>오늘 카페인</small><div class="res-big"><span class="num" data-out="total">${num(sum)}</span><span class="unit">mg <i data-out="lim">/ 하루 400mg까지</i></span></div><div class="cf-bar" data-out="bar">${left < 0 ? `<i style="width:${(40000 / sum).toFixed(1)}%"></i><i class="ex" style="width:${(-left / sum * 100).toFixed(1)}%"></i>` : `<i style="width:${(sum / 4).toFixed(1)}%"></i>`}</div><p data-out="say">${left < 0 ? `하루 기준보다 <b>${num(-left)}mg</b> 많아요. 오늘은 여기까지` : left ? `<b>${left}mg</b> 남았어요` : '<b>하루 기준</b>을 다 채웠어요'}</p><p class="cf-bed" data-out="bedline">밤 11:00에 잘 때 <b>${X.caffeineLeft(sum, 9)}mg</b> 남아요</p></div>
<p class="sub warn" data-out="bad" aria-live="polite" hidden></p>
<div class="dk-g">${main.map(t).join('')}</div>
<details class="birth dk-m"${main.includes(k0) ? '' : ' open'}><summary>차 · 에스프레소 · 큰 캔 · 초콜릿 ▾</summary><div class="dk-g">${['green-tea', 'black-tea', 'espresso', 'energy-large', 'chocolate', 'decaf'].map(t).join('')}</div></details>
<div class="ye-grid g2"><label class="ye-f"><span>마지막으로 마신 시각</span><input data-k="last" type="time" value="14:00"></label><label class="ye-f"><span>잘 시각</span><input data-k="bed" type="time" value="23:00"></label></div>
<p class="sub">남는 양은 모두 마지막 시각에 마셨다고 보고 많은 쪽으로 어림했어요.</p>
</form>`;
}

/* ---------- 물 ---------- */
export const cupsHtml = (ml) => B.cupList(ml).map((v) => `<i style="--f:${v}"></i>`).join('');
/* 금연 — 모은 돈을 크게, 몸의 변화는 줄 위에 */
/* 상세 쪽은 days(끊은 지 며칠)를 넣어 연다 — 그때는 기억하기 칸이 없고 저장한 값도 건드리지 않는다 */
export function quitForm(today, days = 0) {
  const n = days || 30, q = X.quitStats(n), m = (d) => num(X.quitStats(d).money) + '원', st = X.quitStage(n);
  return `<form class="quick live calc dv qt" data-quit${days ? ` data-n="${days}"` : ''}>
${seg('mode', [['done', '이미 끊었어요'], ['plan', '이제 끊을래요']], 'done', '끊었는지')}
<div class="ye-grid g2 qt-g"><label class="ye-f"><span data-out="dl">끊은 날</span><input data-k="date" type="date" value="${D.iso(D.addDays(today, -n))}"></label>${cell('하루 개비', stepper('per', 20, '하루 개비'))}<label class="ye-f"><span>한 갑 가격 (원)</span><input data-k="price" type="text" inputmode="numeric" value="4500"></label></div>
<p class="sub warn" data-out="bad" aria-live="polite" hidden></p>
<div data-ok><div class="res"><small data-out="lab">끊은 지 ${num(n)}일, 모은 돈</small><div class="res-big"><span class="num" data-out="money">${num(q.money)}</span><span class="unit">원</span></div><p data-out="say">담배 ${num(q.cigs)}개비를 안 피웠어요</p></div>
<div class="qt-m"><div><small>한 달이면</small><b data-out="m1">${m(30)}</b></div><div><small>1년이면</small><b data-out="y1">${m(365)}</b></div><div><small>5년이면</small><b data-out="y5">${m(1825)}</b></div></div>
<h2 class="qt-h">몸은 이렇게 돌아와요</h2>
<ol class="qt-l">${X.QUIT_STAGES.map((s) => `<li data-days="${s.days}" class="${s === st ? 'on' : s.days < n ? 'done' : ''}"><b>${s.label}</b><span>${s.text}</span><small>${s === st ? '지금 여기' : ''}</small></li>`).join('')}</ol></div>
${days ? '' : `<label class="qt-k"><input type="checkbox" data-keep> 이 기기에 기억하기<small>다음에 오면 며칠째인지 바로 보여 드려요. 서버로 보내지 않아요</small></label>`}
</form>`;
}

export function waterForm(keep) {
  const w = B.water(60), a = B.waterAi('f', '30');
  return `<form class="quick live calc dv wt" data-water>
<div class="ye-grid g2">${cell('몸무게 (kg)', stepper('w', 60, '몸무게', 1, 'decimal'))}${cell('성별', seg('sex', [['f', '여'], ['m', '남']], 'f', '성별'))}</div>
<p class="sub warn" data-out="bad" aria-live="polite" hidden></p>
<div data-ok><div class="res"><small>하루 물, 음식에 든 것까지 합쳐</small><div class="res-big"><span class="num" data-out="ml">${num(w.ml)}</span><span class="unit">ml쯤</span></div><p>몸무게 1kg에 33ml로 어림한 값이에요</p></div></div>
<div class="wt-ai"><div class="wt-h"><b>그중 마실 양은?</b><select data-k="band" aria-label="나이">${B.WATER_AI.map((r) => `<option value="${r.key}"${r.key === '30' ? ' selected' : ''}>${r.label}</option>`).join('')}</select></div><div class="wt-c" aria-hidden="true" data-out="cups">${cupsHtml(a.drink)}</div><p><b data-out="drink">${num(a.drink)}ml</b> · 200ml 컵 <b data-out="n">${a.drink / 200}잔</b></p><p class="sub">물·차·커피·우유를 모두 합친 <span data-out="who">${a.label} 여성</span>의 나라 기준이에요. 나머지는 밥·국·과일에서 들어와요.</p></div>
<p class="sub">몸무게로 정해 둔 공식 기준은 없어요. 땀을 많이 흘린 날은 더 드세요.</p>
${keep}
</form>`;
}
