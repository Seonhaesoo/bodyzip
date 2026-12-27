/* 추가 페이지 — 서재(guide) · 임신 주차 · 아기 개월별 발달 · 걸음 수 · 수면 · 아이 키 · 혈중알코올 · 다이어트 기간 · 나이별 권장 칼로리
 * build.mjs 가 조각 함수를 ctx 로 넘겨 호출한다 */
import * as B from '../engine/body.mjs';
import * as K from '../engine/kcal.mjs';
import * as D from '../engine/dates.mjs';
import * as X from '../engine/extra.mjs';
import { valueAt } from '../engine/growth.mjs';
import { kidsValue, kidsRound } from '../engine/kids.mjs';
import { num } from '../engine/fmt.mjs';
import { sleepForm as sleepFirst, sleepAges, alcoholForm } from './forms-day.mjs';
import { FOODS } from '../data/foods.mjs';
import { EXERCISES } from '../data/exercises.mjs';
import { WEEKS } from '../data/pregnancy-weeks.mjs';
import { MONTHS as BM } from '../data/baby-months.mjs';
import { GUIDES, GUIDE_CATS } from '../data/guides.mjs';

export const STEPS = []; for (let s = 1000; s <= 30000; s += 1000) STEPS.push(s);
export const WAKES = []; for (let m = 5 * 60; m <= 10 * 60; m += 30) WAKES.push(m);
export const FATHERS = []; for (let h = 160; h <= 190; h++) FATHERS.push(h);
export const MOTHERS = []; for (let h = 150; h <= 175; h++) MOTHERS.push(h);
export const DIET_KG = []; for (let k = 1; k <= 30; k++) DIET_KG.push(k);
export const DRINK_PAGES = ['soju', 'beer', 'makgeolli', 'wine'];
export const DRINK_COUNTS = [1, 2, 3, 4, 5];
export const BABY_MONTHS = BM.map((x) => x.m);
const hhmm = (min) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;
const slot = (min) => hhmm(min).replace(':', '-');
const EX = Object.fromEntries(EXERCISES.map((e) => [e.slug, e]));
const wk = (w) => w <= 13 ? 1 : w <= 27 ? 2 : 3;
const GUIDE_EDITED = '2026-10-03';   /* 서재 문장 다듬기(약 200곳) — 업데이트 기록 2026-10-03 */

const GUIDE_NEAR = {
  'alcohol-bac': 'alcohol-weight liver-numbers sleep-cycle', 'alcohol-weight': 'alcohol-bac liver-numbers waist-belly', 'sleep-cycle': 'caffeine-limit baby-sleep', 'caffeine-limit': 'sleep-cycle pregnancy-food', 'sodium': 'bp-lifestyle blood-pressure-home',
  'child-height': 'growth-spurt growth-percentile', 'growth-spurt': 'child-height growth-percentile', 'growth-percentile': 'formula-enough child-height growth-spurt', 'baby-food': 'formula-enough growth-percentile', 'formula-enough': 'baby-food growth-percentile baby-sleep', 'baby-sleep': 'formula-enough baby-food', 'baby-vaccines': 'baby-food baby-sleep',
  'pregnancy-weeks': 'due-date-change pregnancy-food ovulation-irregular', 'due-date-change': 'pregnancy-weeks pregnancy-food', 'pregnancy-food': 'pregnancy-weeks caffeine-limit due-date-change', 'ovulation-irregular': 'pregnancy-weeks due-date-change',
  'walk-vs-run': 'steps-goal exercise-intensity calorie-burn', 'steps-goal': 'walk-vs-run exercise-intensity', 'exercise-intensity': 'walk-vs-run steps-goal', 'calorie-burn': 'walk-vs-run steps-goal', 'protein-muscle': 'muscle-bmr bmr-diet', 'muscle-bmr': 'protein-muscle bmr-diet', 'waist-belly': 'bmi-korea bodyfat-tape', 'weight-fluctuation': 'diet-plateau sodium',
  'prediabetes': 'hba1c checkup-read', 'hba1c': 'prediabetes checkup-read', 'cholesterol-four': 'triglyceride-high checkup-read', 'triglyceride-high': 'cholesterol-four alcohol-weight', 'bp-lifestyle': 'blood-pressure-home sodium', 'blood-pressure-home': 'bp-lifestyle sodium', 'liver-numbers': 'alcohol-bac checkup-read', 'uric-gout': 'alcohol-weight checkup-read',
};

export function buildExtra(ctx) {
  const { write, shell, crumb, tiles, list, section, table, lead, ad, TODAY, SISTERS, babyMin, babyChain } = ctx;
  const pager = (prev, next) => `<div class="pager">${prev ? `<a href="${prev[0]}">← ${prev[1]}</a>` : '<span></span>'}${next ? `<a href="${next[0]}">${next[1]} →</a>` : '<span></span>'}</div>`;
  const wrapChips = (items) => `<div class="chips" style="flex-wrap:wrap;overflow:visible">${items.map((c) => c.on ? `<span class="chip on" style="min-width:0;padding:4px 9px">${c.label}</span>` : `<a class="chip" style="min-width:0;padding:4px 9px" href="${c.href}">${c.label}</a>`).join('')}</div>`;
  const NOTE = (s) => `<p class="note">${s} <a href="/method/">계산 기준 보기</a></p>`;

  /* ---------- 서재 ---------- */
  for (const g of GUIDES) {
    const url = `/guide/${g.slug}/`;
    /* 내용이 이어지는 글을 먼저, 그다음 같은 갈래. 모자라도 동떨어진 글은 넣지 않는다 */
    const near = (GUIDE_NEAR[g.slug] || '').split(' ').map((k) => GUIDES.find((x) => x.slug === k)).filter(Boolean), others = [...near, ...GUIDES.filter((x) => x.slug !== g.slug && x.cat === g.cat && !near.includes(x))].slice(0, 4);
    const chars = g.body.replace(/<[^>]+>/g, '').length;
    /* 고친 날 — 글마다 g.updated 가 있으면 그 날, 없으면 처음 쓴 날과 서재 문장을 다듬은 날(2026-10-03) 가운데 늦은 날. 빌드하는 날짜를 찍지 않는다 */
    const mod = g.updated || (g.published > GUIDE_EDITED ? g.published : GUIDE_EDITED);
    const body = `
${crumb([['/guide/', '서재'], [null, g.title.split(' — ')[0]]])}
<h1 class="title">${g.title}</h1>
<p class="meta">${GUIDE_CATS[g.cat]} · 읽는 시간 약 ${Math.max(1, Math.round(chars / 500))}분 · 처음 쓴 날 ${g.published}${mod !== g.published ? ` · 고친 날 ${mod}` : ''}</p>
<div class="doc">${g.body}</div>
${g.links && g.links.length ? section('계산해 보기', null, list(g.links.map((k) => ({ href: k.href, title: k.title })))) : ''}
${ad()}
${section('다른 글', null, list(others.map((o) => ({ href: `/guide/${o.slug}/`, title: o.title.split(' — ')[0], sub: o.desc.length > 60 ? o.desc.slice(0, 60) + '…' : o.desc }))))}
<p class="note">이 글은 공개된 학회 기준과 공식을 풀어 쓴 일반 정보이며, 개인의 상태에 따라 맞지 않을 수 있습니다. 의학적 진단·치료·처방을 대신하지 않으므로 증상이 있거나 결과가 걱정되면 의료기관에서 상담하세요. 반려동물에 관한 내용은 수의사의 판단이 우선합니다. 바디집은 1인 운영 사이트이며, 글에 쓴 기준은 <a href="/method/">계산 기준과 출처</a>, 만드는 방식은 <a href="/editorial/">편집 원칙</a>에 있습니다. 틀린 곳은 인스타그램 <a href="https://www.instagram.com/sajucheop/" target="_blank" rel="noopener">@sajucheop</a>으로 알려 주세요.</p>`;
    write(url, shell({ url, title: `${g.title} — 바디집 서재`, desc: g.desc, body, nav: 'guide', ld: { '@context': 'https://schema.org', '@type': 'Article', headline: g.title, description: g.desc, inLanguage: 'ko', datePublished: g.published, dateModified: mod, author: { '@type': 'Organization', name: '바디집' }, publisher: { '@type': 'Organization', name: '바디집' }, mainEntityOfPage: `https://bodyzip.com${url}` } }));
  }
  const guideItem = (g) => ({ href: `/guide/${g.slug}/`, title: g.title.split(' — ')[0], sub: g.desc.length > 70 ? g.desc.slice(0, 70) + '…' : g.desc });
  write('/guide/', shell({ url: '/guide/', title: '서재 — 검진 수치·다이어트·운동·임신·육아·반려동물을 풀어 쓴 글', desc: `건강검진 결과지와 혈압·혈당·당화혈색소·중성지방 읽는 법, BMI 한국 기준과 허리둘레, 기초대사량과 근육, 걸음 수와 운동 강도, 카페인·나트륨, 출산예정일·배란일, 성장 백분위와 사춘기, 반려동물 체형까지 ${GUIDES.length}편.`, nav: 'guide', body: `
${crumb([['/', '홈'], [null, '서재']])}
<h1 class="title">서재</h1>
<p class="meta">계산기가 쓰는 기준과 공식을 풀어 쓴 글 · ${GUIDES.length}편 · ${Object.values(GUIDE_CATS).join(' · ')}</p>
${lead('"검진 결과지의 이 숫자는 무슨 뜻인가", "왜 한국은 BMI 23부터 과체중인가", "기초대사량보다 적게 먹으면 왜 안 빠지나" 같은, 숫자만 봐서는 풀리지 않는 질문을 하나씩 정리했습니다. 학회와 공공기관이 공개한 기준을 바탕으로 쓰고, 각 글 끝에 관련 계산기를 연결해 두었습니다.')}
${Object.entries(GUIDE_CATS).map(([k, label]) => { const gs = GUIDES.filter((g) => g.cat === k); return gs.length ? section(label, `${gs.length}편`, list(gs.map(guideItem))) : ''; }).join('\n')}
${ad()}` }));

  /* ---------- 임신 주차 ---------- */
  const weekUrl = (w) => `/pregnancy/week/${w}/`;
  for (const x of WEEKS) {
    const w = x.w, url = weekUrl(w);
    const lmp = D.addDays(TODAY, -7 * w), due = D.addDays(lmp, 280), left = D.diffDays(TODAY, due);
    const prev = w > 1 ? [weekUrl(w - 1), `${w - 1}주`] : null, next = w < 42 ? [weekUrl(w + 1), `${w + 1}주`] : null;
    const sizeText = x.size !== '—' ? `아기는 ${x.size} 크기(${[x.len, x.wt].filter(Boolean).join(' · ')}). ` : (x.len ? `아기 키 약 ${x.len}, 몸무게 ${x.wt}. ` : '');
    const title = x.size !== '—' ? `임신 ${w}주 — 아기 크기 ${x.size}(${[x.len, x.wt].filter(Boolean).join('·')}), 엄마 몸의 변화와 검사·할 일` : `임신 ${w}주 — ${w <= 2 ? '수정 전 준비 기간' : '예정일 이후 관찰'}, 엄마 몸의 변화와 검사·할 일`;
    const desc = `임신 ${w}주(${['초기', '중기', '후기'][wk(w) - 1]}): ${x.baby} ${x.mom}${x.check ? ` 검사·할 일: ${x.check}.` : ''}`.slice(0, 200);
    const body = `
${crumb([['/due-date/', '임신'], ['/pregnancy/week/', '주차별'], [null, `${w}주`]])}
<h1 class="title">임신 ${w}주</h1>
<p class="meta">${w >= 37 ? '만삭' : w >= 28 ? '후기' : w >= 14 ? '중기' : '초기'} · 주수는 마지막 생리 시작일 기준${w >= 20 ? ' · 길이는 20주부터 머리~발' : ''}</p>
${tiles([{ label: '아기 크기', value: x.size }, { label: w < 20 ? '길이 (머리~엉덩이)' : '길이 (머리~발)', value: x.len || '—' }, { label: '몸무게', value: x.wt || '—' }])}
${lead(`임신 ${w}주는 ${['초기', '중기', '후기'][wk(w) - 1]}입니다. ${sizeText}${x.baby}`)}
<form class="quick live calc c2" data-live="week" style="margin-top:14px"><div class="live-head"><b>오늘 ${w}주라면</b><span>주·일을 바꾸면 바로</span></div><div class="ye-grid g2"><div class="ye-f"><span>지금 몇 주</span><div class="stepper"><button type="button" data-step="-1" aria-label="지금 몇 주 줄이기">−</button><input data-k="w" type="text" inputmode="numeric" value="${w}" aria-label="지금 몇 주"><button type="button" data-step="1" aria-label="지금 몇 주 늘리기">+</button></div></div><div class="ye-f"><span>며칠</span><div class="stepper"><button type="button" data-step="-1" aria-label="며칠 줄이기">−</button><input data-k="d" type="text" inputmode="numeric" value="0" aria-label="며칠"><button type="button" data-step="1" aria-label="며칠 늘리기">+</button></div></div></div><div class="res" aria-live="polite"><small>출산예정일</small><div class="res-big"><b data-out="due"></b></div><p data-out="left"></p></div><dl class="c2-r"><div><dt>마지막 생리 시작일</dt><dd data-out="lmp"></dd></div></dl><div class="live-foot"><a data-out="link" href="/due-date/">이 생리일의 전체 일정 →</a></div></form>
${section('아기', null, `<div class="doc"><p>${x.baby}</p></div>`)}
${section('엄마', null, `<div class="doc"><p>${x.mom}</p></div>`)}
${section('이번 주 검사·할 일', null, `<div class="callout">${x.check ? `<b>${x.check}</b>` : '이번 주에 정해진 검사는 없습니다. 정기 진료 일정(28주까지 4주, 36주까지 2주, 이후 매주)을 확인하세요.'}</div>`)}
${ad()}
${section('오늘 기준으로 보면', `${D.fmtShort(TODAY)}에 ${w}주 0일이라면`, tiles([{ label: '출산예정일', value: `${due.getUTCFullYear()}.${due.getUTCMonth() + 1}.${due.getUTCDate()}` }, { label: left >= 0 ? '남은 날' : '지난 날', value: `${Math.abs(left)}일` }, { label: '마지막 생리 시작', value: `${lmp.getUTCFullYear()}.${lmp.getUTCMonth() + 1}.${lmp.getUTCDate()}` }]))}
${pager(prev, next)}
${section('주차별 안내', null, wrapChips(WEEKS.map((y) => ({ label: `${y.w}주`, href: weekUrl(y.w), on: y.w === w }))))}
${section('이어서', null, list([{ href: `/pregnancy/card/?w=${w}`, title: '임신 디데이 카드 만들기', sub: `${w}주 · D-${Math.max(0, 280 - 7 * w)} · 카톡·인스타용 이미지` }, { href: '/due-date/', title: '출산예정일 계산기', sub: '마지막 생리일로 예정일·검사 일정' }, ...(w >= 4 && w <= 40 ? [{ href: `/pregnancy/weight/week/${w}/`, title: `임신 ${w}주 체중 증가`, sub: '임신 전보다 몇 kg · BMI별' }] : []), { href: '/guide/pregnancy-weeks/', title: '임신 주수 세는 법', sub: '왜 4주인데 아기는 2주인가' }, { href: '/baby/month/0/', title: '신생아 0개월 발달', sub: '태어난 뒤 첫 달' }]))}
${NOTE('아기 크기·몸무게는 주차별 평균 참고값이며 개인차가 큽니다. 검사 시기는 국내 산부인과의 일반적인 일정으로, 병원마다 다를 수 있습니다.')}`;
    write(url, shell({ url, title, desc, body, nav: 'preg', scripts: ['/js/engine.js', '/js/live.js'] }));
  }
  write('/pregnancy/week/', shell({ url: '/pregnancy/week/', title: '임신 주차별 안내 1~42주 — 아기 크기·엄마 몸의 변화·검사 일정', desc: '임신 1주부터 42주까지 주차별로 아기 크기(과일 비유·길이·몸무게), 엄마 몸의 변화, 이번 주 검사와 할 일을 정리했습니다. 오늘 몇 주인지 넣으면 출산예정일도 바로.', nav: 'preg', scripts: ['/js/engine.js', '/js/live.js'], body: `
${crumb([['/due-date/', '임신'], [null, '주차별']])}
<h1 class="title">임신 주차별 안내</h1>
<p class="meta">1~42주 · 아기 크기 · 엄마 몸의 변화 · 검사와 할 일</p>
<form class="quick live calc c2" data-live="week" style="margin-top:14px"><div class="live-head"><b>지금 몇 주?</b><span>주·일을 넣으면 예정일이 바로</span></div><div class="ye-grid g2"><div class="ye-f"><span>지금 몇 주</span><div class="stepper"><button type="button" data-step="-1" aria-label="지금 몇 주 줄이기">−</button><input data-k="w" type="text" inputmode="numeric" value="20" aria-label="지금 몇 주"><button type="button" data-step="1" aria-label="지금 몇 주 늘리기">+</button></div></div><div class="ye-f"><span>며칠</span><div class="stepper"><button type="button" data-step="-1" aria-label="며칠 줄이기">−</button><input data-k="d" type="text" inputmode="numeric" value="0" aria-label="며칠"><button type="button" data-step="1" aria-label="며칠 늘리기">+</button></div></div></div><div class="res" aria-live="polite"><small>출산예정일</small><div class="res-big"><b data-out="due"></b></div><p data-out="left"></p></div><dl class="c2-r"><div><dt>마지막 생리 시작일</dt><dd data-out="lmp"></dd></div></dl><div class="live-foot"><a data-out="wlink" href="/pregnancy/week/20/">이 주차 안내 →</a></div></form>
${lead('임신 주수는 마지막 생리 시작일을 0주 0일로 셉니다. 주차를 누르면 그 주 아기의 크기와 엄마 몸의 변화, 받아야 할 검사가 나옵니다. 13주까지 초기, 27주까지 중기, 그 뒤 후기이고 37주부터 만삭입니다.')}
${[[1, 13, '초기 — 기관이 만들어지는 시기'], [14, 27, '중기 — 가장 편한 시기, 정밀 초음파·임당 검사'], [28, 42, '후기 — 출산 준비']].map(([a, b, t]) => section(t, null, wrapChips(WEEKS.filter((y) => y.w >= a && y.w <= b).map((y) => ({ label: `${y.w}주`, href: weekUrl(y.w) }))))).join('\n')}
${ad()}
${section('많이 보는 주차', null, list([8, 12, 16, 20, 24, 28, 32, 36].map((w) => { const y = WEEKS[w - 1]; return { href: weekUrl(w), title: `임신 ${w}주`, sub: y.check || y.baby.slice(0, 40), value: y.size }; })))}` }));

  /* ---------- 임신 디데이 카드 ---------- */
  write('/pregnancy/card/', shell({ og: 'pregcard', url: '/pregnancy/card/', title: '임신 디데이 카드 만들기 — 출산예정일 D-day·주수·태명 이미지 (카톡·인스타 공유)', desc: '출산예정일을 넣으면 오늘 기준 D-day, 임신 주수, 아기 크기, 태명이 들어간 카드 이미지를 만들어 저장하거나 카카오톡·인스타그램으로 바로 공유할 수 있습니다. 회원 가입 없음, 이미지는 기기 안에서만 만들어집니다.', nav: 'preg', scripts: ['/js/engine.js', '/js/card.js'], body: `
${crumb([['/due-date/', '임신'], [null, '디데이 카드']])}
<h1 class="title">임신 디데이 카드</h1>
<p class="meta">출산예정일 · 오늘 주수 · 아기 크기 · 태명 · 카드는 이 기기 안에서만 만들어집니다</p>
<script>window.BODYZIP_WEEKS=${JSON.stringify(WEEKS.map((x) => [x.size, x.len, x.wt]))}</script>
<form class="quick live" data-live="card" style="margin-top:14px">
<div class="live-head"><b>카드 만들기</b><span>바꾸면 바로 다시 그립니다</span></div>
<div class="ye-grid">
<label class="ye-f"><span>출산예정일</span><input data-k="due" type="date" value=""></label>
<label class="ye-f"><span>태명 (선택)</span><input data-k="name" type="text" maxlength="12" placeholder="예: 튼튼이" autocomplete="off"></label>
<label class="ye-f"><span>색</span><select data-k="theme"><option value="hanji">한지 (밝은 크림)</option><option value="teal">청록</option><option value="coral">산호</option><option value="ink">먹 (어두운)</option></select></label>
<label class="ye-f"><span>비율</span><select data-k="size"><option value="tall">세로 4:5 (인스타·카톡)</option><option value="square">정사각 1:1</option></select></label>
</div>
<p class="sub" style="margin-top:10px" data-out="hint"></p>
<div class="card-prev"><img id="card-img" alt="임신 디데이 카드 미리보기"><canvas id="card-canvas" hidden></canvas></div>
<div class="btn-row"><button type="button" class="btn" data-act="save">이미지 저장</button><button type="button" class="btn btn-share" data-act="share">바로 공유</button></div>
<p class="cal-how">저장이 안 되면 카드를 길게 눌러 "이미지 저장"을 고르세요. 바로 공유는 휴대폰에서 카카오톡·인스타그램 등 앱 목록이 열립니다.</p>
</form>
${lead('출산예정일만 넣으면 오늘 기준 디데이와 임신 주수, 이번 주 아기 크기가 들어간 카드가 만들어집니다. 태명을 적으면 카드 위에 올라가고, 색은 네 가지, 비율은 두 가지 중에서 고를 수 있습니다. 예정일을 모르면 마지막 생리일로 먼저 계산하세요.')}
${section('이렇게 써 보세요', null, `<div class="doc">
<p><b>매주 한 장.</b> 주수는 오늘 날짜로 자동 계산되니 같은 설정으로 매주 들어와 저장하면 20주, 21주, 22주 카드가 이어집니다. 인스타 하이라이트나 카톡 프로필에 쌓아 두면 임신 기록이 됩니다.</p>
<p><b>가족 단톡방에.</b> "D-140" 한 장이 말보다 빠릅니다. 예정일과 주수가 같이 적혀 있어 할머니·할아버지가 다시 묻지 않습니다.</p>
<p><b>디데이가 지나면 D+로 바뀝니다.</b> 예정일이 지나도 41주까지는 정상 범위이니 카드는 계속 만들 수 있습니다.</p>
</div>`)}
${ad()}
${section('이어서', null, list([{ href: '/due-date/', title: '출산예정일 계산기', sub: '마지막 생리일로 예정일부터' }, { href: '/pregnancy/week/', title: '임신 주차별 안내', sub: '아기 크기 · 엄마 몸 · 검사' }, { href: '/baby/', title: '아기 개월수 · 예방접종 캘린더', sub: '태어난 뒤에는 이쪽' }]))}
<p class="note">카드 이미지는 브라우저 안에서 그려지며 바디집 서버로 전송되지 않습니다. 주수는 마지막 생리 시작일(출산예정일 − 280일) 기준이고, 아기 크기는 주차별 평균 참고값입니다.</p>` }));

  /* ---------- 아기 개월별 발달 ---------- */
  const monthUrl = (m) => `/baby/month/${m}/`;
  const mLabel = (m) => m === 0 ? '신생아(0개월)' : `${m}개월`;
  /* '2살 키'로도 찾는다 — 두 돌·세 돌은 살로도 적는다 */
  const mHead = (m) => m === 0 ? '신생아(0개월)' : m === 24 || m === 36 ? `${m / 12}살(${m}개월) 아기` : m === 12 ? '돌(12개월) 아기' : `${m}개월 아기`;
  /* 평균(50백분위) — 만 3세 미만 WHO 표준, 만 3세부터 2017 성장도표(/kids/3-boy/ 와 같은 값) */
  const mAvg = (m, s) => m < 36 ? [valueAt('length', s, m, 0), valueAt('weight', s, m, 0)].map(kidsRound) : [kidsValue('height', s, m, 0), kidsValue('weight', s, m, 0)].map(kidsRound);
  const G_SRC = '평균은 질병관리청 「2017 소아청소년 성장도표」의 50백분위입니다(만 3세 미만은 같은 도표가 쓰는 WHO 성장 표준).';
  BM.forEach((x, i) => {
    const m = x.m, url = monthUrl(m);
    let birth = D.addMonths(TODAY, -m); if (birth < babyMin) birth = babyMin;
    const prev = i > 0 ? [monthUrl(BM[i - 1].m), mLabel(BM[i - 1].m)] : null, next = i < BM.length - 1 ? [monthUrl(BM[i + 1].m), mLabel(BM[i + 1].m)] : null;
    const [bh, bw] = mAvg(m, 'm'), [gh, gw] = mAvg(m, 'f');
    const title = `${mHead(m)} 평균 키·몸무게 — 남아 ${bh}cm·${bw}kg, 여아 ${gh}cm·${gw}kg`;
    const desc = `${mHead(m)} 평균 키는 남아 ${bh}cm·여아 ${gh}cm, 몸무게는 남아 ${bw}kg·여아 ${gw}kg입니다. ${x.dev} 먹이기·잠·예방접종까지 한 장에서 봅니다.`;
    const body = `
${crumb([['/baby/', '아기'], ['/baby/month/', '개월별 발달'], [null, mLabel(m)]])}
<h1 class="title">${mHead(m)} 평균 <span class="nb">키·몸무게</span></h1>
<div class="res avg2"><div><small>남아</small><b>${bh}<i>cm</i></b><span class="avg-w">${bw}kg</span></div><div><small>여아</small><b>${gh}<i>cm</i></b><span class="avg-w">${gw}kg</span></div></div>
<div class="ck-go">${m < 36 ? `<a href="/baby/percentile/">우리 아기는 몇 번째?</a>` : '<a href="/kids/">우리 아이는 몇 번째?</a>'}</div>
${section('이 시기 아기는', null, `<div class="doc"><p>${x.dev}</p></div>`)}
${section('돌봄 포인트', null, `<div class="doc"><p>${x.care}</p></div>`)}
${section('먹이기 · 잠 · 접종', null, `<ul class="pt-care pt-box"><li><b>먹이기</b><span>${x.feed}</span></li><li><b>잠</b><span>${x.sleep}</span></li><li><b>접종</b><span>${x.vac || '이번 달 정해진 접종 없음'}</span></li></ul>`)}
${ad()}
${section('내 아기 날짜로 보기', `${D.fmtShort(TODAY)} 기준 ${mLabel(m)}이면 생일은 ${D.fmt(birth)} 무렵`, list([{ href: `/baby/${D.iso(birth)}/`, title: `${D.fmt(birth)}생 아기 일정표`, sub: '접종 날짜 · 100일·돌 · 오늘 개월수' }, { href: '/baby/', title: '다른 생일로 계산', sub: '생년월일을 넣으면 바로' }]))}
${pager(prev, next)}
${section('개월별', null, wrapChips(BM.map((y) => ({ label: y.m === 0 ? '신생아' : `${y.m}개월`, href: monthUrl(y.m), on: y.m === m }))))}
${section('이어서', null, list([...(m <= 12 ? [{ href: `/baby/formula/${m}/`, title: `${mLabel(m)} 분유량`, sub: '몸무게별 1회량 · 하루 횟수' }] : []), { href: '/guide/baby-vaccines/', title: '예방접종 일정 총정리', sub: '언제 무엇을 맞나 · 미뤄도 되나' }, { href: '/child-height/', title: '아이 키 예측', sub: '부모 키로 계산' }, { href: `${SISTERS.saju}/`, title: '아기 사주 (사주첩)', sub: '태어난 시각까지 넣으면' }]))}
<p class="note">${G_SRC} 발달 시기는 평균이며 아기마다 몇 주에서 몇 달까지 차이가 납니다. 걱정되는 점은 영유아 건강검진에서 소아과 의사와 상의하세요. 접종 일정은 질병관리청 표준 예방접종 일정표 기준입니다.</p>`;
    write(url, shell({ url, title, desc, body, nav: 'baby', modified: '2026-12-26' }));
  });
  const M12 = [mAvg(12, 'm'), mAvg(12, 'f')], M24 = [mAvg(24, 'm'), mAvg(24, 'f')];
  write('/baby/month/', shell({ url: '/baby/month/', modified: '2026-12-26', title: '아기 개월별 평균 키·몸무게 표 — 신생아부터 2살·3살까지 남아·여아', desc: `돌 아기 평균 키는 남아 ${M12[0][0]}cm·여아 ${M12[1][0]}cm, 2살(24개월)은 남아 ${M24[0][0]}cm·여아 ${M24[1][0]}cm입니다. 신생아부터 36개월까지 평균 키와 몸무게를 한 표로 보고, 개월을 누르면 그 시기 발달·수유·수면·접종이 나옵니다.`, nav: 'baby', body: `
${crumb([['/baby/', '아기'], [null, '개월별 발달']])}
<h1 class="title">아기 개월별 평균 <span class="nb">키·몸무게</span></h1>
<p class="meta">0~36개월 · 개월을 누르면 발달·수유·수면·접종</p>
<div class="gr-tbl">${table(['개월', '남아', '여아'], BM.map((y) => ({ cells: [`<a href="${monthUrl(y.m)}">${y.m === 0 ? '신생아' : y.m % 12 ? `${y.m}개월` : `${y.m / 12 === 1 ? '돌' : `${y.m / 12}살`}`}</a>`, ...['m', 'f'].map((s) => { const [h, w] = mAvg(y.m, s); return `<b>${h}cm</b> <span>${w}kg</span>`; })], cls: y.m && y.m % 12 === 0 ? 'on' : '' })))}</div>
<p class="note">${G_SRC} 두 돌 전에는 누워서 잰 키예요. 며칠 차이까지 맞춰 보려면 <a href="/baby/percentile/">성장 백분위</a>에 생일을 넣으세요.</p>
${ad()}
${section('이어서', null, list([{ href: '/baby/', title: '아기 개월수 계산기', sub: '생년월일로 오늘 몇 개월·접종 날짜' }, { href: '/guide/baby-vaccines/', title: '예방접종 일정 총정리', sub: '서재' }]))}` }));

  /* ---------- 걸음 수 ---------- */
  const stepUrl = (s) => `/steps/${s}/`;
  const KGS = [50, 60, 70, 80, 90];
  const stepsForm = (n) => `<form class="quick live calc c2" data-live="steps" style="margin-top:14px"><div class="ye-grid g2"><div class="ye-f" style="grid-column:1/-1"><span>걸음 수</span><div class="stepper"><button type="button" data-step="-1000" aria-label="걸음 줄이기">−</button><input data-k="n" type="text" inputmode="numeric" value="${n}" aria-label="걸음 수"><button type="button" data-step="1000" aria-label="걸음 늘리기">+</button></div></div><div class="ye-f"><span>몸무게 (kg)</span><div class="stepper"><button type="button" data-step="-1" aria-label="몸무게 줄이기">−</button><input data-k="w" type="text" inputmode="decimal" value="60" aria-label="몸무게"><button type="button" data-step="1" aria-label="몸무게 늘리기">+</button></div></div><div class="ye-f"><span>키 (cm)</span><div class="stepper"><button type="button" data-step="-1" aria-label="키 줄이기">−</button><input data-k="h" type="text" inputmode="decimal" value="170" aria-label="키"><button type="button" data-step="1" aria-label="키 늘리기">+</button></div></div></div><div class="res" aria-live="polite"><small>쓴 칼로리</small><div class="res-big"><b data-out="kcal">${num(X.steps(n, 60, 170).kcal)}kcal</b></div><p><span data-out="km">${X.steps(n, 60, 170).km}km</span>를 <span data-out="min">${X.steps(n, 60, 170).minutes}분</span>쯤 걸은 거예요.</p></div><div class="live-foot"><a data-out="link" href="/steps/10000/">걸음 수별 표 →</a></div></form>`;
  for (const s of STEPS) {
    const url = stepUrl(s), r = X.steps(s, 60, 170);
    const foods = FOODS.filter((f) => f.kcal <= r.kcal && f.kcal >= r.kcal * 0.5).sort((a, b) => b.kcal - a.kcal).slice(0, 5);
    const title = `${num(s)}보 걸으면 몇 칼로리? — 약 ${num(r.kcal)}kcal · ${r.km}km · ${r.minutes}분 (60kg 기준)`;
    const desc = `하루 ${num(s)}보는 보폭 ${r.stride}m 기준 약 ${r.km}km, 시속 4km로 ${r.minutes}분 걷는 거리이며 60kg 성인은 약 ${num(r.kcal)}kcal을 씁니다. 몸무게·키별 표와 음식 환산.`;
    const body = `
${crumb([['/exercise/', '운동'], ['/steps/', '걸음 수'], [null, `${num(s)}보`]])}
<h1 class="title">${num(s)}보 걸으면</h1>
<p class="meta">60kg · 키 170cm · 보통 걷기(시속 4km) 기준</p>
${tiles([{ label: '거리', value: `${r.km}km` }, { label: '걷는 시간', value: `${r.minutes}분` }, { label: '소모 칼로리', value: `${num(r.kcal)}kcal` }])}
${lead(`${num(s)}보는 보폭 ${r.stride}m(키 170cm)로 약 <b>${r.km}km</b>, 보통 속도로 <b>${r.minutes}분</b> 걷는 거리입니다. 60kg 성인이 쓰는 에너지는 약 <b>${num(r.kcal)}kcal</b>로 밥 ${K.bowls(r.kcal)}공기입니다. 몸무게가 무거울수록, 빨리 걸을수록 더 많이 씁니다.`)}
${stepsForm(s)}
${section('몸무게별 소모 칼로리', `${num(s)}보 · 키 170cm`, table(['몸무게', '칼로리', '밥 공기'], KGS.map((kg) => { const q = X.steps(s, kg, 170); return { cells: [`${kg}kg`, `${num(q.kcal)}kcal`, `${K.bowls(q.kcal)}공기`], cls: kg === 60 ? 'on' : '' }; })))}
${section('키별 거리', '보폭 = 키 × 0.415', table(['키', '보폭', '거리', '시간'], [150, 160, 170, 180, 190].map((cm) => { const q = X.steps(s, 60, cm); return { cells: [`${cm}cm`, `${q.stride}m`, `${q.km}km`, `${q.minutes}분`], cls: cm === 170 ? 'on' : '' }; })))}
${ad()}
${foods.length ? section('이만큼 태우면', `${num(r.kcal)}kcal 안팎의 음식`, list(foods.map((f) => ({ href: `/food/${f.slug}/`, title: f.name, sub: f.serving, value: `${num(f.kcal)}kcal` })))) : ''}
${section('걸음 수별', null, wrapChips(STEPS.map((t) => ({ label: t < 10000 ? `${t / 1000}천보` : t % 10000 === 0 ? `${t / 10000}만보` : `${(t / 10000).toFixed(1)}만보`, href: stepUrl(t), on: t === s }))))}
${section('알아두면 좋은 것', null, `<div class="doc">
<p><b>만보는 마케팅에서 나온 숫자입니다.</b> 1960년대 일본 만보계 이름에서 시작됐고, 최근 연구는 하루 7,000~8,000보부터 사망률 감소 효과가 뚜렷하고 그 이상은 완만하다고 봅니다. 목표는 지금보다 2,000보 늘리는 것부터 잡으세요.</p>
<p><b>스마트폰·워치 숫자와 다를 수 있습니다.</b> 기기는 보폭을 키로 추정하거나 GPS로 재고, 칼로리는 심박수로 추정합니다. 여기 숫자는 MET 3.0(보통 걷기) 공식으로 계산한 값이라 ±20% 차이는 흔합니다.</p>
<p><b>빠르게 걸으면 같은 시간에 칼로리 1.4배.</b> 시속 5.6km(MET 4.3)로 걸으면 같은 시간에 더 많이 쓰고, 같은 거리라면 시간은 30% 줄고 칼로리는 거의 같습니다.</p>
</div>`)}
${section('이어서', null, list([{ href: '/exercise/walking/', title: '걷기 소모 칼로리', sub: '시간별·몸무게별' }, { href: '/exercise/brisk-walking/', title: '빠르게 걷기', sub: '시속 5.6km' }, { href: '/diet/', title: '다이어트 기간 계산', sub: '목표 체중까지 몇 주' }]))}
${NOTE('소모 칼로리 = MET 3.0 × 3.5 × 몸무게 ÷ 200 × 분. 보폭은 키 × 0.415(평균 어림값), 시속 4km 가정.')}`;
    write(url, shell({ og: 'steps', url, title, desc, body, nav: 'exercise', scripts: ['/js/engine.js', '/js/live.js'] }));
  }
  { const r = X.steps(10000, 60, 170);
  write('/steps/', shell({ og: 'steps', url: '/steps/', title: '걸음 수 칼로리 계산기 — 만보 걸으면 몇 칼로리·몇 km (몸무게·키별)', desc: `만보는 약 ${r.km}km, ${r.minutes}분, 60kg 기준 ${num(r.kcal)}kcal입니다. 1,000~30,000보를 걸음 수·몸무게·키별로 거리와 소모 칼로리로 환산했습니다.`, nav: 'exercise', scripts: ['/js/engine.js', '/js/live.js'], body: `
${crumb([['/exercise/', '운동'], [null, '걸음 수']])}
<h1 class="title">걸음 수 칼로리 계산기</h1>
<p class="meta">걸음 수만 넣으면 몇 km를 걸었고 몇 kcal를 썼는지 나와요</p>
${stepsForm(10000)}
${lead(`만보는 키 170cm 기준 약 ${r.km}km, ${r.minutes}분이고 60kg 성인은 ${num(r.kcal)}kcal을 씁니다. 걸음 수를 누르면 몸무게·키별 표와 그만큼의 음식이 나옵니다.`)}
${section('걸음 수별', '60kg · 170cm', table(['걸음', '거리', '시간', '칼로리'], STEPS.map((s) => { const q = X.steps(s, 60, 170); return { cells: [`<a href="${stepUrl(s)}">${num(s)}보</a>`, `${q.km}km`, `${q.minutes}분`, `${num(q.kcal)}kcal`], cls: s === 10000 ? 'on' : '' }; })))}
${ad()}
${section('이어서', null, list([{ href: '/exercise/', title: '운동별 소모 칼로리표', sub: '걷기·달리기·자전거·수영' }, { href: '/guide/calorie-burn/', title: 'MET로 계산하기', sub: '서재 · 치킨 한 마리를 태우려면' }]))}` })); }

  /* ---------- 수면 ---------- */
  const sleepUrl = (min) => `/sleep/${slot(min)}/`;
  const sleepForm = (wake) => `<form class="quick live" data-live="sleep" style="margin-top:14px"><div class="live-head"><b>직접 계산</b><span>바꾸면 바로</span></div><div class="ye-grid"><label class="ye-f"><span>일어날 시각</span><input data-k="wake" type="time" value="${hhmm(wake)}"></label><label class="ye-f"><span>눕는 시각 (기본 지금)</span><input data-k="bed" type="time" value=""></label></div><div class="tiles"><div class="tile"><small>취침 6주기 (9시간)</small><span class="num" data-out="b6"></span></div><div class="tile"><small>5주기 (7.5시간)</small><span class="num" data-out="b5"></span></div><div class="tile"><small>4주기 (6시간)</small><span class="num" data-out="b4"></span></div></div><div class="tiles"><div class="tile"><small>지금 누우면 · 6주기</small><span class="num" data-out="n6"></span></div><div class="tile"><small>5주기</small><span class="num" data-out="n5"></span></div><div class="tile"><small>4주기</small><span class="num" data-out="n4"></span></div></div></form>`;
  for (const wake of WAKES) {
    const url = sleepUrl(wake), bt = X.bedtimes(Math.floor(wake / 60), wake % 60);
    const title = `${hhmm(wake)}에 일어나려면 몇 시에 자야 할까 — 취침 ${bt[1].time} (5주기 7.5시간) · ${bt[0].time} (6주기)`;
    const desc = `${hhmm(wake)} 기상 기준 90분 수면 주기로 계산한 취침 시각: 6주기 ${bt[0].time}, 5주기 ${bt[1].time}, 4주기 ${bt[2].time}, 3주기 ${bt[3].time}. 잠드는 데 걸리는 15분을 감안한 시각입니다.`;
    const body = `
${crumb([['/sleep/', '수면'], [null, `${hhmm(wake)} 기상`]])}
<h1 class="title">${hhmm(wake)}에 일어나려면</h1>
<p class="meta">90분 수면 주기 × n + 잠드는 데 15분 · 얕은 잠 단계에서 깨도록</p>
${tiles(bt.slice(0, 3).map((b) => ({ label: `${b.cycles}주기 · ${b.hours}시간`, value: b.time })))}
${lead(`${hhmm(wake)}에 개운하게 일어나려면 <b>${bt[1].time}</b>(5주기, 7.5시간) 또는 <b>${bt[0].time}</b>(6주기, 9시간)에 눕는 것이 좋습니다. 늦었다면 ${bt[2].time}(4주기, 6시간)이 다음 후보입니다. 잠드는 데 걸리는 15분을 이미 뺀 시각입니다.`)}
${sleepForm(wake)}
${section('취침 시각 후보', `${hhmm(wake)} 기상`, table(['주기', '수면 시간', '눕는 시각'], bt.map((b) => ({ cells: [`${b.cycles}주기`, `${b.hours}시간`, b.time], cls: b.cycles === 5 ? 'on' : '' }))))}
${ad()}
${section('기상 시각별', null, wrapChips(WAKES.map((t) => ({ label: hhmm(t), href: sleepUrl(t), on: t === wake }))))}
${section('알아두면 좋은 것', null, `<div class="doc">
<p><b>성인 권장 수면은 7~9시간</b>(5~6주기)입니다. 4주기(6시간)는 며칠은 버틸 수 있지만 이어지면 집중력·식욕 조절이 무너집니다. 3주기(4.5시간)는 비상용입니다.</p>
<p><b>주기는 사람마다 70~120분.</b> 계산 시각이 안 맞으면 15분씩 당기거나 늦춰 보며 자기 리듬을 찾으세요. 매일 같은 시각에 일어나는 것이 가장 확실한 방법입니다.</p>
<p><b>낮잠은 20분 또는 90분.</b> 30~60분은 깊은 잠 도중 깨어 오히려 멍합니다.</p>
</div>`)}
${section('이어서', null, list([{ href: '/guide/sleep-cycle/', title: '90분 수면 주기 계산', sub: '서재 · 몇 시에 자야 개운할까' }, { href: '/bmr/', title: '기초대사량', sub: '수면 부족은 대사에도 영향' }]))}
<p class="note">수면 주기 90분은 평균값이며, 계산은 참고용입니다. 만성 불면·코골이·주간 졸림은 수면클리닉 상담을 권합니다.</p>`;
    write(url, shell({ og: 'sleep', url, title, desc, body, nav: 'bmr', scripts: ['/js/engine.js', '/js/live.js'] }));
  }
  write('/sleep/', shell({ og: 'sleep', url: '/sleep/', title: '수면 시간 계산기 — 7시에 일어나려면 몇 시에 자야 할까 (90분 수면 주기)', desc: '일어날 시각을 고르면 몇 시에 누울지, 지금 누우면 몇 시에 일어날지가 바로 나옵니다. 90분 수면 주기에 잠드는 15분을 더하고 나이별 권장 수면 시간에 맞췄습니다. 기상 5시~10시 표.', nav: 'bmr', modified: '2026-12-26', dark: true, scripts: ['/js/sleep.js'], body: `
${crumb([['/', '홈'], [null, '수면']])}
<h1 class="title">수면 시간 계산기</h1>
${sleepFirst(7 * 60)}
${section('기상 시각별 취침 시각', '5주기(7.5시간) · 6주기(9시간)', table(['기상', '5주기', '6주기', '4주기'], WAKES.map((t) => { const b = X.bedtimes(Math.floor(t / 60), t % 60); return { cells: [`<a href="${sleepUrl(t)}">${hhmm(t)}</a>`, b[1].time, b[0].time, b[2].time], cls: t === 7 * 60 ? 'on' : '' }; })))}
${section('나이별 권장 수면 시간', '하루 24시간 동안', table(['나이', '권장'], sleepAges.map((c) => ({ cells: c, cls: c[0] === '18~60세' ? 'on' : '' }))))}
${ad()}
${section('왜 90분인가요', null, `<div class="doc">
<p><b>얕은 잠과 깊은 잠이 한 바퀴 도는 시간</b>이 90분 안팎이에요. 바퀴가 끝나는 얕은 잠에서 깨면 덜 멍합니다.</p>
<p><b>사람마다 80~100분으로 달라요.</b> 시각이 잘 안 맞으면 15분씩 당기거나 늦춰 보세요. 바퀴 수를 맞추느라 덜 자는 것보다 충분히 자는 쪽이 먼저예요.</p>
</div>`)}
${section('이어서', null, list([{ href: '/guide/sleep-cycle/', title: '90분 수면 주기 계산', sub: '서재' }, { href: '/baby/month/', title: '아기 개월별 수면 시간', sub: '신생아 14~17시간부터' }]))}
<p class="note">나이별 권장 시간은 <a href="https://www.cdc.gov/sleep/about/index.html" target="_blank" rel="noopener">미국 질병통제예방센터(CDC) 「About Sleep」</a>, 수면 주기 80~100분은 <a href="https://www.nhlbi.nih.gov/health/sleep/stages-of-sleep" target="_blank" rel="noopener">미국 국립심장폐혈액연구소(NHLBI)</a> 안내입니다. 90분은 평균 어림값입니다. 충분히 자도 졸리거나 잠들기 어려운 날이 이어지면 진료를 받아 보세요. <a href="/method/">계산 기준 보기</a></p>` }));

  /* ---------- 아이 키 예측 ---------- */
  const chUrl = (f, m) => `/child-height/${f}-${m}/`;
  const chCard = `<div class="card-wrap" data-card="child"><div class="card-prev"><img alt="아이 예상 키 카드"><canvas hidden></canvas></div><div class="btn-row"><button type="button" class="btn" data-act="save">결과 카드 저장</button><button type="button" class="btn btn-share" data-act="share">바로 공유</button></div><p class="cal-how">위 계산기 숫자로 그린 카드입니다. 아빠·엄마 키를 바꾸면 카드도 바뀝니다.</p></div>`;
  const chForm = (f, m) => { const c = X.childHeight(f, m), rg = (x) => `${Math.round((x - 8.5) * 10) / 10}~${Math.round((x + 8.5) * 10) / 10}cm`; return `<form class="quick live calc c2" data-live="child" style="margin-top:14px"><div class="ye-grid g2"><div class="ye-f"><span>아빠 키 (cm)</span><div class="stepper"><button type="button" data-step="-1" aria-label="아빠 키 줄이기">−</button><input data-k="f" type="text" inputmode="decimal" value="${f}" aria-label="아빠 키"><button type="button" data-step="1" aria-label="아빠 키 늘리기">+</button></div></div><div class="ye-f"><span>엄마 키 (cm)</span><div class="stepper"><button type="button" data-step="-1" aria-label="엄마 키 줄이기">−</button><input data-k="m" type="text" inputmode="decimal" value="${m}" aria-label="엄마 키"><button type="button" data-step="1" aria-label="엄마 키 늘리기">+</button></div></div></div><div class="ch2" aria-live="polite"><div class="res"><small>아들</small><div class="res-big"><b data-out="boy">${c.boy}cm</b></div><p data-out="rb">${rg(c.boy)}</p></div><div class="res"><small>딸</small><div class="res-big"><b data-out="girl">${c.girl}cm</b></div><p data-out="rg">${rg(c.girl)}</p></div></div><div class="live-foot"><a href="/child-height/#combo">다른 키 조합 표 →</a></div></form>`; };
  for (const f of FATHERS) for (const m of MOTHERS) {
    const url = chUrl(f, m), c = X.childHeight(f, m);
    const title = `아빠 ${f}cm 엄마 ${m}cm 아이 예상 키 — 아들 ${c.boy}cm · 딸 ${c.girl}cm (부모 키로 계산)`;
    const desc = `아버지 ${f}cm, 어머니 ${m}cm이면 중간 부모 키 공식으로 아들은 약 ${c.boy}cm(${c.boy - 8.5}~${c.boy + 8.5}), 딸은 약 ${c.girl}cm(${c.girl - 8.5}~${c.girl + 8.5})로 예상됩니다. 유전 외에 키를 좌우하는 것.`;
    const near = (arr, v, k) => { const i = arr.indexOf(v); return arr.slice(Math.max(0, i - k), i + k + 1); };
    const body = `
${crumb([['/child-height/', '아이 키 예측'], [null, `아빠 ${f} · 엄마 ${m}`]])}
<h1 class="title">아빠 ${f}cm · 엄마 ${m}cm</h1>
<p class="meta">중간 부모 키(mid-parental height) · 아들 (아빠+엄마+13)÷2 · 딸 (아빠+엄마−13)÷2</p>
${tiles([{ label: '아들 예상 키', value: `${c.boy}cm` }, { label: '딸 예상 키', value: `${c.girl}cm` }, { label: '95% 범위', value: '±8.5cm' }])}
${lead(`아버지 ${f}cm, 어머니 ${m}cm이면 아들은 약 <b>${c.boy}cm</b>, 딸은 약 <b>${c.girl}cm</b>로 예상됩니다. 실제 성인 키는 이 값 앞뒤 8.5cm 안에 약 95%가 들어가니, 아들은 ${c.boy - 8.5}~${c.boy + 8.5}cm, 딸은 ${c.girl - 8.5}~${c.girl + 8.5}cm 어디든 정상 범위입니다.`)}
${chForm(f, m)}
${chCard}
${section('아빠 키가 다르면', `엄마 ${m}cm 고정`, table(['아빠', '아들', '딸'], near(FATHERS, f, 3).map((x) => { const y = X.childHeight(x, m); return { cells: [`<a href="${chUrl(x, m)}">${x}cm</a>`, `${y.boy}cm`, `${y.girl}cm`], cls: x === f ? 'on' : '' }; })))}
${section('엄마 키가 다르면', `아빠 ${f}cm 고정`, table(['엄마', '아들', '딸'], near(MOTHERS, m, 3).map((x) => { const y = X.childHeight(f, x); return { cells: [`<a href="${chUrl(f, x)}">${x}cm</a>`, `${y.boy}cm`, `${y.girl}cm`], cls: x === m ? 'on' : '' }; })))}
${ad()}
${section('유전 말고 키를 좌우하는 것', null, `<div class="doc">
<p><b>잠.</b> 성장호르몬은 깊은 잠에서 나옵니다. 취학 전 10~12시간, 초등 9~11시간, 늦어도 밤 10시 전에.</p>
<p><b>먹기.</b> 단백질·칼슘·비타민 D. 과도한 열량과 비만은 사춘기를 앞당겨 성장 기간을 줄입니다.</p>
<p><b>움직이기.</b> 줄넘기·농구·달리기처럼 뼈에 자극을 주는 운동. 하루 1시간.</p>
<p><b>사춘기 시기.</b> 여아 8세·남아 9세 전에 2차 성징이 보이면 성조숙증 검사를 받으세요. 또래 3백분위 아래이거나 1년에 4cm 미만 자라면 소아내분비과 진료를 권합니다.</p>
</div>`)}
${section('이어서', null, list([{ href: '/guide/child-height/', title: '우리 아이 키 예측 — 공식과 한계', sub: '서재' }, { href: '/baby/month/', title: '아기 개월별 평균 키·몸무게', sub: '0~36개월' }, { href: '/bmi/', title: '부모 BMI', sub: '키·몸무게별' }]))}
<p class="note">Tanner 중간 부모 키 공식(1970)입니다. 예측값은 통계적 평균이며 실제 키는 영양·수면·질병·사춘기 시기에 따라 달라집니다. 정확한 예측은 손목 X선 뼈 나이 검사로 합니다.</p>`;
    /* 아빠×엄마 806 조합은 허브의 조합표와 겹쳐 검색에서 뺀다(2026-09-13) — 허브 /child-height/ 는 색인 */
    write(url, shell({ og: 'child', url, title, desc, body, nav: 'baby', noindex: 'google', scripts: ['/js/engine.js', '/js/live.js', '/js/child-card.js'] }));
  }
  write('/child-height/', shell({ og: 'child', url: '/child-height/', modified: '2026-11-11', title: '아이 키 예측 계산기 — 부모 키로 아들·딸 예상 키 (중간 부모 키 공식)', desc: '아빠 키와 엄마 키를 넣으면 아들·딸의 예상 성인 키와 95% 범위가 나오고 결과 카드로 저장·공유할 수 있습니다. 아빠 160~190cm × 엄마 150~175cm 조합표.', nav: 'baby', scripts: ['/js/engine.js', '/js/live.js', '/js/child-card.js'], body: `
${crumb([['/', '홈'], [null, '아이 키 예측']])}
<h1 class="title">아이 예상 키 계산기</h1>
<p class="meta">엄마 아빠 키로 어림해요. 열에 아홉 넘게 위아래 8.5cm 안에 들어요</p>
${chForm(175, 162)}
${chCard}
${lead('아이의 최종 키는 유전이 70~80%를 결정합니다. 부모 키로 어림하는 가장 단순한 방법이 중간 부모 키 공식이며, 실제 키는 예측값 앞뒤 8.5cm 안에 약 95%가 들어갑니다. 아래 표에서 아빠 키를 고르면 엄마 키별 페이지가 열립니다.')}
<div id="combo"></div>
${section('아빠 키 × 엄마 키', '아들 예상 키 · cm', `<div class="tbl"><table><thead><tr><th>아빠 \\ 엄마</th>${[150, 155, 160, 165, 170, 175].map((m) => `<th>${m}</th>`).join('')}</tr></thead><tbody>${[160, 165, 170, 175, 180, 185, 190].map((f) => `<tr><td>${f}cm</td>${[150, 155, 160, 165, 170, 175].map((m) => `<td><a href="${chUrl(f, m)}">${X.childHeight(f, m).boy}</a></td>`).join('')}</tr>`).join('')}</tbody></table></div>`)}
${section('딸 예상 키', 'cm', `<div class="tbl"><table><thead><tr><th>아빠 \\ 엄마</th>${[150, 155, 160, 165, 170, 175].map((m) => `<th>${m}</th>`).join('')}</tr></thead><tbody>${[160, 165, 170, 175, 180, 185, 190].map((f) => `<tr><td>${f}cm</td>${[150, 155, 160, 165, 170, 175].map((m) => `<td><a href="${chUrl(f, m)}">${X.childHeight(f, m).girl}</a></td>`).join('')}</tr>`).join('')}</tbody></table></div>`)}
${ad()}
${section('아빠 키별', null, wrapChips(FATHERS.map((f) => ({ label: `${f}`, href: chUrl(f, 162) }))))}
${babyChain('/child-height/')}
${section('이어서', null, list([{ href: '/kids/', title: '아이 키 백분위 (3~18세)', sub: '지금 키가 또래 몇 번째 · 백분위대로 크면 몇 cm' }, { href: '/guide/child-height/', title: '우리 아이 키 예측 — 공식과 한계', sub: '서재' }, { href: '/baby/month/', title: '아기 개월별 발달', sub: '평균 키·몸무게' }]))}
<p class="note">Tanner·Goldstein·Whitehouse(1970, Archives of Disease in Childhood)의 중간 부모 키 공식입니다. 실제 어른 키의 약 95%가 예상값 ±8.5cm 안에 들어가는 어림이며, 영양·수면·질병·사춘기 시기에 따라 달라집니다. 정확한 예측은 손목 X선 뼈 나이 검사로 합니다. <a href="/method/">계산 기준 보기</a></p>` }));

  /* ---------- 혈중알코올농도 ---------- */
  const DR = Object.fromEntries(X.DRINKS.map((d) => [d.key, d]));
  const alUrl = (k, c) => `/alcohol/${k}/${c}/`;
  const alName = (k, c) => `${DR[k].label.split(' ')[0]} ${c}${k === 'wine' ? '잔' : '병'}`;
  /* 술별 페이지의 계산 칸 — 허브 /alcohol/ 은 forms-day.mjs alcoholForm */
  const alForm = (k, c) => `<form class="quick live" data-live="alcohol" style="margin-top:14px"><div class="live-head"><b>직접 계산</b><span>바꾸면 바로</span></div><div class="ye-grid"><label class="ye-f"><span>술</span><select data-k="drink">${X.DRINKS.map((d) => `<option value="${d.key}"${d.key === k ? ' selected' : ''}>${d.label}</option>`).join('')}</select></label><label class="ye-f"><span>양 (병·잔)</span><input data-k="n" type="text" inputmode="decimal" value="${c}"></label><label class="ye-f"><span>성별</span><select data-k="sex"><option value="m">남</option><option value="f">여</option></select></label><label class="ye-f"><span>몸무게 (kg)</span><input data-k="w" type="text" inputmode="numeric" value="70"></label><label class="ye-f"><span>마지막 잔 마신 지 (시간)</span><input data-k="hrs" type="text" inputmode="decimal" value="0"></label></div><div class="tiles"><div class="tile"><small>최고 농도</small><span class="num" data-out="peak"></span></div><div class="tile"><small>지금 농도</small><span class="num" data-out="now"></span></div><div class="tile"><small>판정</small><span class="num" data-out="level"></span></div></div><div class="tiles"><div class="tile"><small>0.03% 아래로 (마지막 잔부터)</small><span class="num" data-out="drive"></span></div><div class="tile"><small>완전 분해</small><span class="num" data-out="sober"></span></div><div class="tile"><small>알코올 양</small><span class="num" data-out="grams"></span></div></div></form>`;
  const ROWS = [['m', 60], ['m', 70], ['m', 80], ['m', 90], ['f', 50], ['f', 55], ['f', 60], ['f', 70]];
  for (const k of DRINK_PAGES) for (const c of DRINK_COUNTS) {
    const d = DR[k], url = alUrl(k, c), g = X.alcoholGrams(d.ml * c, d.abv), m70 = X.bac(g, 70, 'm'), f55 = X.bac(g, 55, 'f');
    const name = alName(k, c);
    const title = `${name} 마시면 혈중알코올농도는? 70kg 남 ${m70.peak}% · 55kg 여 ${f55.peak}% — 다 깨는 데 ${m70.soberHours}~${f55.soberHours}시간`;
    const desc = `${name}(알코올 약 ${Math.round(g)}g)을 마시면 위드마크 공식으로 70kg 남성은 최고 ${m70.peak}%(${X.bacLevel(m70.peak)}), 55kg 여성은 ${f55.peak}%입니다. 마지막 잔부터 0.03% 아래로 내려오는 데 ${m70.driveHours}~${f55.driveHours}시간, 완전 분해까지 ${m70.soberHours}~${f55.soberHours}시간.`;
    const body = `
${crumb([['/alcohol/', '혈중알코올농도'], [null, name]])}
<h1 class="title">${name} 마시면</h1>
<p class="meta">${d.label} × ${c} · 알코올 약 ${Math.round(g)}g · 위드마크 공식 · 마지막 잔 뒤 흡수 1.5시간 + 시간당 0.015%p 분해</p>
${tiles([{ label: '70kg 남성 최고 농도', value: `${m70.peak}%` }, { label: '55kg 여성 최고 농도', value: `${f55.peak}%` }, { label: '0.03% 아래로 (남/여)', value: `${m70.driveHours}/${f55.driveHours}시간` }])}
${lead(`${name}에는 순수 알코올이 약 ${Math.round(g)}g 들어 있습니다. 70kg 남성이 마시면 혈중알코올농도가 최고 <b>${m70.peak}%</b>(${X.bacLevel(m70.peak).split(' (')[0]}), 55kg 여성은 <b>${f55.peak}%</b>(${X.bacLevel(f55.peak).split(' (')[0]})까지 오릅니다. 마지막 잔을 마신 때부터 흡수 시간 1.5시간을 포함해 단속 기준 0.03% 아래로 내려오는 데 남성 ${m70.driveHours}시간, 여성 ${f55.driveHours}시간이 걸리고 완전히 0이 되는 데는 ${m70.soberHours}~${f55.soberHours}시간입니다.`)}
${alForm(k, c)}
${section('몸무게·성별로', `${name}`, table(['구분', '최고 농도', '판정', '0.03% 아래로', '완전 분해'], ROWS.map(([s, kg]) => { const r = X.bac(g, kg, s); return { cells: [`${s === 'm' ? '남' : '여'} ${kg}kg`, `${r.peak}%`, X.bacLevel(r.peak).split(' (')[0], `${r.driveHours}시간`, `${r.soberHours}시간`], cls: (s === 'm' && kg === 70) ? 'on' : '' }; })))}
${ad()}
${section('같은 술 다른 양', null, wrapChips(DRINK_COUNTS.map((x) => ({ label: alName(k, x), href: alUrl(k, x), on: x === c }))))}
${section('다른 술', `${c}${k === 'wine' ? '잔' : '병'} 기준`, wrapChips(DRINK_PAGES.filter((x) => x !== k).map((x) => ({ label: alName(x, c), href: alUrl(x, c) }))))}
${section('단속 기준', '도로교통법', table(['농도', '처분'], [{ cells: ['0.03% 이상', '면허 정지 · 1년 이하 징역 또는 500만원 이하 벌금'] }, { cells: ['0.08% 이상', '면허 취소 · 1~2년 징역 또는 500~1,000만원 벌금'] }, { cells: ['0.2% 이상', '면허 취소 · 2~5년 징역 또는 1,000~2,000만원 벌금'] }]))}
${section('이어서', null, list([{ href: '/guide/alcohol-bac/', title: '소주 한 병 마시면 술은 언제 깨나', sub: '서재 · 위드마크 공식' }, { href: `/food/${k === 'wine' ? 'wine' : k === 'beer' ? 'beer' : k}/`, title: `${DR[k].label.split(' ')[0]} 칼로리`, sub: '음식 칼로리 사전' }]))}
<p class="note">위드마크 공식(흡수율 90%, 남 0.68·여 0.55, 마지막 잔 뒤 흡수 1.5시간, 시간당 0.015%p 분해)의 평균값이며 공복·음주 속도·체지방에 따라 실제 농도는 더 높을 수 있습니다. 실제 단속은 호흡측정기로 하며, 이 계산은 음주운전 가능 여부를 보증하지 않습니다. 술을 마셨다면 운전하지 마세요.</p>`;
    write(url, shell({ og: 'alcohol', url, title, desc, body, nav: 'food', scripts: ['/js/engine.js', '/js/live.js'] }));
  }
  /* 빌드 때 계산한 보기 — 70kg 남성 소주 1병, 마지막 잔 23:00. 느린 분해(0.010%p/h) 값이 '더 늦은' 추정 */
  const EX1 = X.bac(X.alcoholGrams(360, 0.165), 70, 'm'), EX2 = X.bac(X.alcoholGrams(720, 0.165), 70, 'm'), EXF = X.bac(X.alcoholGrams(360, 0.165), 55, 'f');
  const END = 23 * 60, c1 = X.bacClock(END, EX1.driveHours), c1s = X.bacClock(END, EX1.driveHoursSlow), z1s = X.bacClock(END, EX1.soberHoursSlow);
  const c2s = X.bacClock(0, EX2.driveHoursSlow), c2 = X.bacClock(0, EX2.driveHours);
  const hhmmd = (c) => `${c.time}${c.nextDay ? ' (다음 날)' : ''}`;
  write('/alcohol/', shell({ og: 'alcohol', url: '/alcohol/', modified: '2026-12-26', dark: true, title: '혈중알코올농도 계산기 — 소주·맥주 몇 병이면 면허 정지, 술은 언제 다 깨나 (위드마크)', desc: `마신 술과 몸무게를 고르면 최고 혈중알코올농도와 다 깨는 데 걸리는 시간을 곡선으로 보여 줍니다. 소주 1병을 마신 70kg 남성은 늦게 깨면 ${EX1.soberHoursSlow}시간이 걸립니다. 소주·맥주·막걸리·와인 1~5병 표.`, nav: 'food', scripts: ['/js/alcohol.js'], body: `
${crumb([['/', '홈'], [null, '혈중알코올농도']])}
<h1 class="title">혈중알코올농도 계산기</h1>
${alcoholForm()}
${lead(`알코올은 시간당 혈중농도 0.010~0.015%p씩만 분해되고, 물·커피·사우나로 빨라지지 않습니다. 소주 1병을 마신 70kg 남성이 다 깨는 데는 마지막 잔 뒤 평균 ${EX1.soberHours}시간, 분해가 느린 사람은 <b>${EX1.soberHoursSlow}시간</b>이 걸리고, 2병이면 ${EX2.soberHours}~${EX2.soberHoursSlow}시간입니다. 아래 표에서 술 종류와 양을 누르면 몸무게·성별 표가 나옵니다.`)}
${section('셈하는 법과 보기', '늦은 쪽으로 읽으세요', `<div class="doc">
<p><b>셈하는 법.</b> 최고 농도를 시간당 분해량으로 나누고, 마지막 잔 뒤 흡수가 끝나는 1.5시간을 더합니다. 위 계산기의 큰 숫자는 느린 0.010%p로 셈한, 0에 가까워지는 시각입니다. 교과서 평균 분해 속도는 시간당 0.015%p이지만 사람에 따라 0.010%p 안팎까지 느려서(위드마크 β 0.10~0.15g/L/h; 경찰 역추산도 피의자에게 유리하도록 0.008~0.030 범위 가운데 값을 고릅니다), 계산기는 <b>늦은 쪽</b>을 앞세웁니다.</p>
<p><b>보기 — 70kg 남성, 소주 1병(알코올 약 ${Math.round(X.alcoholGrams(360, 0.165))}g), 마지막 잔 23:00.</b> 최고 농도 ${EX1.peak}%(${X.bacLevel(EX1.peak).split(' (')[0]} 기준 위). 0.03% 아래는 시간당 0.015%p면 ${EX1.driveHours}시간 뒤인 ${hhmmd(c1)}, 0.010%p면 ${EX1.driveHoursSlow}시간 뒤인 <b>${hhmmd(c1s)}</b>입니다. 완전히 0이 되는 데는 ${EX1.soberHours}~${EX1.soberHoursSlow}시간, 느린 쪽이면 ${hhmmd(z1s)}까지도 갑니다. 같은 1병을 55kg 여성이 마시면 최고 ${EXF.peak}%로 ${EXF.driveHours}~${EXF.driveHoursSlow}시간입니다.</p>
<p><b>아침 출근길이 고비입니다.</b> 소주 2병을 자정에 끝냈다면 0.03% 아래는 빨라도 ${hhmmd(c2)}, 느리면 <b>${hhmmd(c2s)}</b> 무렵이라 출근 시간에 그대로 걸립니다. 경찰은 출근 시간대에도 숙취 운전을 단속하고, 자고 일어나 머리가 맑아도 농도는 그대로 남아 있을 수 있습니다.</p>
<p><b>이 계산이 보장하지 않는 것.</b> 위드마크 공식은 평균값이라 공복·빠른 속도·체지방·약 복용에 따라 실제 농도는 더 높고 분해는 더 느릴 수 있습니다. 실제 단속은 호흡측정기와 채혈로 하며 결과가 계산과 다를 수 있습니다. 그래서 이 계산으로는 운전해도 되는 시각을 알 수 없고, 술을 마셨다면 운전하지 않는 것이 유일하게 안전한 규칙입니다.</p>
</div>`)}
${section('단속 기준', '도로교통법 제44조 · 제148조의2', table(['농도', '처분'], [{ cells: ['0.03% 이상', '면허 정지 · 1년 이하 징역 또는 500만원 이하 벌금'] }, { cells: ['0.08% 이상', '면허 취소 · 1~2년 징역 또는 500~1,000만원 벌금'] }, { cells: ['0.2% 이상', '면허 취소 · 2~5년 징역 또는 1,000~2,000만원 벌금'] }]))}
${section('송년회 다음 날 아침, 아직 남은 술', '70kg 남성이 0.03% 아래로 내려오는 시각(늦게 깨는 사람). 이 시각이 지나도 술은 남아 있어요', table(['마지막 잔', '소주 1병', '소주 2병', '소주 3병'], [22, 23, 24, 25].map((h) => ({ cells: [(h === 24 ? '자정' : h > 24 ? `새벽 ${h - 24}시` : `밤 ${h - 12}시`), ...[1, 2, 3].map((n) => { const r = X.bac(X.alcoholGrams(360 * n, 0.165), 70, 'm'); const end = Math.round(h * 60 + r.driveHoursSlow * 60); const day = Math.floor(end / 1440), mm = end % 1440; return `${['', '다음 날 ', '그다음 날 '][day] || ''}${String(Math.floor(mm / 60)).padStart(2, '0')}:${String(mm % 60).padStart(2, '0')}`; })] }))) + '<p class="note">송년회·회식 다음 날 — 잠을 자도 분해 속도는 그대로라 아침 출근길 단속에 걸리는 일이 많습니다. 여성이나 몸무게가 적은 사람, 빈속에 빨리 마신 사람은 더 늦어집니다. 다음 날 아침에도 운전대를 잡지 마세요.</p>')}
${section('소주 · 맥주 · 막걸리 · 와인', '몇 병(잔) 마셨을 때 70kg 남자의 최고 농도(%)와, 마지막 잔부터 0.03% 아래로 내려가는 시간', table(['술', '1', '2', '3', '4', '5'], DRINK_PAGES.map((k) => ({ cells: [DR[k].label.split(' ')[0]].concat(DRINK_COUNTS.map((c) => { const r = X.bac(X.alcoholGrams(DR[k].ml * c, DR[k].abv), 70, 'm'); return `<a href="${alUrl(k, c)}">${r.peak}<br><small>${!(r.driveHoursSlow > 0) ? '단속 직전' : Math.ceil(r.driveHours) === Math.ceil(r.driveHoursSlow) ? Math.ceil(r.driveHours) + '시간' : `${Math.ceil(r.driveHours)}~${Math.ceil(r.driveHoursSlow)}시간`}</small></a>`; })) }))) + '<p class="sub" style="margin-top:8px">사람마다 크게 달라요. 한 잔만 마셔도 운전하지 마세요.</p>')}
${ad()}
${section('이어서', null, list([{ href: '/alcohol/team/', title: '회식 음주 표 만들기', sub: '사람별 농도를 한 장으로 · 카드로 공유' }, { href: '/guide/alcohol-bac/', title: '혈중알코올농도 셈하는 법', sub: '서재 · 위드마크 공식' }, { href: '/food/soju/', title: '술 칼로리', sub: '소주 1병 · 맥주 500ml' }]))}
<p class="note">위드마크(Widmark, 1932) 공식: 농도(%) = 알코올(g) × 0.9 ÷ (몸무게 × r × 10), r = 남 0.68 · 여 0.55, 마지막 잔 뒤 흡수 1.5시간, 시간당 0.015%p(평균)·0.010%p(느린 사람) 분해. 단속 기준은 도로교통법 제44조·제148조의2. 이 계산은 참고용이며 음주운전 가능 여부를 보증하지 않습니다. 술을 마셨다면 운전하지 마세요. <a href="/method/">계산 기준 보기</a></p>` }));

  /* ---------- 회식 음주 표 ---------- */
  const teamRow = (i, name, sex, kg, drink, n) => `<div class="team-row" data-row="${i}"><input data-k="name" type="text" placeholder="이름" value="${name}" maxlength="6"><select data-k="sex"><option value="m"${sex === 'm' ? ' selected' : ''}>남</option><option value="f"${sex === 'f' ? ' selected' : ''}>여</option></select><input data-k="kg" type="text" inputmode="numeric" placeholder="kg" value="${kg}"><select data-k="drink">${X.DRINKS.map((d) => `<option value="${d.key}"${d.key === drink ? ' selected' : ''}>${d.label.split(' (')[0]}</option>`).join('')}</select><input data-k="n" type="text" inputmode="decimal" placeholder="양" value="${n}"></div>`;
  write('/alcohol/team/', shell({ og: 'alcohol', url: '/alcohol/team/', title: '회식 다음 날, 술은 언제 깰까 — 우리 팀 혈중알코올농도 표 만들기', desc: '이름·몸무게·마신 술과 양을 넣으면 사람별 최고 혈중알코올농도와 0.03% 아래로 내려오는 시각, 완전 분해 시각이 표와 카드 이미지로 나옵니다. 단톡방에 올려 대리·택시를 정하세요.', nav: 'food', scripts: ['/js/engine.js', '/js/team-card.js'], body: `
${crumb([['/alcohol/', '혈중알코올농도'], [null, '회식 음주 표']])}
<h1 class="title">회식 음주 계산기</h1>
<p class="callout"><b>운전해도 되는 시각이 아니에요.</b> 0.03%보다 낮아도 술이 남아 있으면 운전하지 마세요.</p>
<p class="meta">사람별 · 위드마크 공식 · 마지막 잔 시각 기준 · 표와 카드 이미지</p>
<form class="quick live" data-live="team" style="margin-top:14px">
<div class="live-head"><b>우리 팀</b><span>이름 · 성별 · 몸무게 · 술 · 양(병·잔)</span></div>
<div class="team-rows">${[['김대리', 'm', 70, 'soju', 1], ['이과장', 'm', 80, 'soju', 2], ['박주임', 'f', 55, 'beer', 2], ['', 'm', '', 'soju', ''], ['', 'f', '', 'beer', ''], ['', 'm', '', 'makgeolli', '']].map((r, i) => teamRow(i, ...r)).join('')}</div>
<label class="ye-f" style="margin-top:10px;max-width:220px"><span>마지막 잔 마신 시각</span><input data-k="end" type="time" value="23:00"></label>
<p class="sub" style="margin-top:8px" data-out="hint"></p>
<div class="tbl"><table><thead><tr><th>이름</th><th>최고 농도</th><th>0.03% 아래</th><th>완전 분해</th></tr></thead><tbody data-out="rows"></tbody></table></div>
<div class="card-prev"><img id="card-img" alt="회식 음주 표 카드"><canvas id="card-canvas" hidden></canvas></div>
<div class="btn-row"><button type="button" class="btn" data-act="save">카드 저장</button><button type="button" class="btn btn-share" data-act="share">단톡방에 공유</button></div>
<p class="cal-how">카드는 이 기기 안에서만 그려지고 입력값은 저장되지 않습니다.</p>
</form>
${lead('회식 자리에서 한 사람씩 넣으면 누가 언제부터 운전할 수 있는지 한 장으로 나옵니다. 0.03% 아래 시각은 마지막 잔을 마신 때부터 흡수 시간 1.5시간을 더한 값이고, 그 시각이 되어도 술이 남은 느낌이면 운전하지 마세요.')}
${section('알아두면 좋은 것', null, `<div class="doc">
<p><b>같은 양이라도 몸무게가 가볍고 여성이면 농도가 높습니다.</b> 체수분 비율 차이 때문이며, 표에서 55kg 여성이 70kg 남성보다 1.5배 가까이 높게 나오는 이유입니다.</p>
<p><b>자고 일어나도 남아 있습니다.</b> 소주 2병을 자정에 끝냈다면 0.03% 아래는 다음 날 낮이 되어야 합니다. 숙취 운전은 아침 출근길에 가장 많이 단속됩니다.</p>
<p><b>대리·택시 비용은 벌금의 100분의 1도 안 됩니다.</b> 0.03% 이상은 면허 정지에 500만원 이하 벌금, 0.08% 이상은 면허 취소입니다.</p>
</div>`)}
${ad()}
${section('이어서', null, list([{ href: '/alcohol/', title: '혈중알코올농도 계산기', sub: '한 사람 자세히' }, { href: '/alcohol/soju/2/', title: '소주 2병 마시면', sub: '몸무게·성별 표' }, { href: '/guide/alcohol-bac/', title: '위드마크 공식 설명', sub: '서재' }]))}
<p class="note">위드마크 공식(흡수율 90%, 남 0.68·여 0.55, 마지막 잔 뒤 흡수 1.5시간, 시간당 0.015%p 분해)의 평균값이며 공복·음주 속도·체질에 따라 실제 농도는 더 높을 수 있습니다. 실제 단속은 호흡측정기로 하며, 이 표는 음주운전 가능 여부를 보증하지 않습니다.</p>` }));

  /* ---------- 다이어트 기간 ---------- */
  const dietUrl = (kg) => `/diet/${kg}/`;
  const DEF = [300, 500, 750, 1000];
  const dietForm = (from, to) => `<form class="quick live" data-live="diet" style="margin-top:14px"><div class="live-head"><b>직접 계산</b><span>바꾸면 바로</span></div><div class="ye-grid"><label class="ye-f"><span>지금 몸무게 (kg)</span><input data-k="from" type="text" inputmode="decimal" value="${from}"></label><label class="ye-f"><span>목표 몸무게 (kg)</span><input data-k="to" type="text" inputmode="decimal" value="${to}"></label><label class="ye-f"><span>하루 줄일 칼로리</span><select data-k="def">${DEF.map((d) => `<option value="${d}"${d === 500 ? ' selected' : ''}>${d}kcal${d === 500 ? ' (권장)' : ''}</option>`).join('')}</select></label></div><div class="tiles"><div class="tile"><small>뺄 몸무게</small><span class="num" data-out="diff"></span></div><div class="tile"><small>걸리는 기간</small><span class="num" data-out="weeks"></span></div><div class="tile"><small>목표 날짜</small><span class="num" data-out="date"></span></div></div><div class="live-foot"><span>한 주에 <b class="num" data-out="perweek"></b>kg</span><a data-out="link" href="/diet/5/">감량 kg별 표 →</a></div></form>`;
  for (const kg of DIET_KG) {
    const url = dietUrl(kg), p = X.dietPlan(kg, 0, 500), end = D.addDays(TODAY, p.days);
    const walk = K.minutesFor(500, EX.walking.met, 60), run = K.minutesFor(500, EX['running-8'].met, 60);
    const foods = FOODS.filter((f) => f.kcal >= 400 && f.kcal <= 600).sort((a, b) => Math.abs(a.kcal - 500) - Math.abs(b.kcal - 500)).slice(0, 6);
    const title = `${kg}kg 빼는 데 걸리는 기간 — 하루 500kcal 줄이면 ${p.weeks}주 (${p.days}일), 300·750·1,000kcal일 때`;
    const desc = `체지방 ${kg}kg은 약 ${num(kg * 7700)}kcal입니다. 하루 500kcal을 덜 먹으면 ${p.weeks}주(${p.days}일), 300kcal이면 ${X.dietPlan(kg, 0, 300).weeks}주, 1,000kcal이면 ${X.dietPlan(kg, 0, 1000).weeks}주가 걸립니다. 500kcal은 걷기 ${walk}분·달리기 ${run}분.`;
    const body = `
${crumb([['/diet/', '다이어트 기간'], [null, `${kg}kg 감량`]])}
<h1 class="title">${kg}kg 빼려면</h1>
<p class="meta">체지방 1kg ≈ 7,700kcal · 하루 결손 칼로리별 · 오늘 시작하면</p>
${tiles([{ label: '하루 500kcal 줄이면', value: `${p.weeks}주` }, { label: '날수', value: `${p.days}일` }, { label: '오늘 시작 → 목표일', value: `${end.getUTCFullYear()}.${end.getUTCMonth() + 1}.${end.getUTCDate()}` }])}
${lead(`체지방 ${kg}kg은 약 <b>${num(kg * 7700)}kcal</b>입니다. 하루 500kcal을 덜 먹거나 더 태우면 한 주에 약 0.45kg이 빠져 <b>${p.weeks}주</b>(${p.days}일) 걸립니다. 오늘 시작하면 ${D.fmt(end)} 무렵입니다. 주 0.5~1kg이 의학계가 권하는 안전한 속도입니다.`)}
${dietForm(65 + kg, 65)}
${section('하루 줄이는 칼로리별', `${kg}kg 감량`, table(['하루 결손', '한 주에', '기간', '날수'], DEF.map((d) => { const q = X.dietPlan(kg, 0, d); return { cells: [`${num(d)}kcal`, `${q.perWeek}kg`, `${q.weeks}주`, `${q.days}일`], cls: d === 500 ? 'on' : '' }; })))}
${ad()}
${section('500kcal은 이만큼', '60kg 기준', tiles([{ label: '걷기', value: `${walk}분` }, { label: '달리기 8km/h', value: `${run}분` }, { label: '밥', value: `${K.bowls(500)}공기` }]))}
${section('500kcal 안팎 음식', '이 중 하나를 빼면 하루 결손', list(foods.map((f) => ({ href: `/food/${f.slug}/`, title: f.name, sub: f.serving, value: `${num(f.kcal)}kcal` }))))}
${section('감량 kg별', null, wrapChips(DIET_KG.map((x) => ({ label: `${x}kg`, href: dietUrl(x), on: x === kg }))))}
${section('알아두면 좋은 것', null, `<div class="doc">
<p><b>처음 1~2주는 더 빨리 빠집니다.</b> 탄수화물을 줄이면 글리코겐과 함께 물이 1~2kg 빠지는데, 체지방이 아니라서 곧 멈춥니다. 표의 기간은 그 뒤의 속도입니다.</p>
<p><b>하루 1,000kcal 결손은 의사와 상의할 수준입니다.</b> 근육 손실·담석·생리 불순 위험이 커집니다. 기초대사량 아래로는 먹지 마세요.</p>
<p><b>정체기는 정상입니다.</b> 몸무게가 줄면 하루 필요 칼로리도 줄어 같은 식사로 결손이 작아집니다. 3~4주마다 기초대사량을 다시 계산하세요.</p>
</div>`)}
${section('이어서', null, list([{ href: '/bmr/', title: '기초대사량·하루 칼로리', sub: '내 결손을 어디서 만들지' }, { href: '/guide/bmr-diet/', title: '기초대사량보다 적게 먹으면 왜 살이 안 빠지나', sub: '서재' }, { href: '/bmi/', title: '내 키의 정상 체중', sub: '목표를 어디에 둘지' }]))}
${NOTE('체지방 1kg ≈ 7,700kcal 가정. 실제 감량 속도는 체성분·대사 적응·수분 변화에 따라 달라집니다.')}`;
    write(url, shell({ url, title, desc, body, nav: 'bmr', scripts: ['/js/engine.js', '/js/live.js'] }));
  }
  /* 2026-12-26 감량 계획 — 몸무게·키·나이·활동량으로 하루 먹을 칼로리·도착 날짜·주별 몸무게. 셈은 engine dietSchedule, 화면은 src/js/diet-plan.js. 처음 값은 빌드 때 계산한 보기(/kcal-need/ 와 같은 사람) */
  const PLAN = { sex: 'f', cm: 162, kg: 65, age: 30, target: 60, deficit: 500, act: 'light' }, PL = X.dietSchedule(PLAN), md = (d) => `${d.getUTCMonth() + 1}/${d.getUTCDate()}`;
  const PACT = { sedentary: '안 함', light: '주 1~3회', moderate: '주 3~5회', active: '주 6~7회', very: '육체노동' };
  const inp = (k, lab, v, mode = 'decimal') => `<label class="ye-f"><span>${lab}</span><input data-k="${k}" type="text" inputmode="${mode}" autocomplete="off" value="${v}"></label>`;
  const planRow = (m) => ({ cells: [m.day === 0 ? '시작' : m.day === PL.days ? '목표' : `${m.day / 7}주 뒤`, md(D.addDays(TODAY, m.day)), `${m.kg.toFixed(1)}kg`, m.day === PL.days ? '—' : num(m.intake)] });
  const planForm = `<form class="quick live calc" data-diet-plan><div class="live-head"><b>내 감량 계획</b><span>숫자를 바꾸면 바로 계산</span></div>
<div class="ye-grid g2">${inp('w', '지금 몸무게 (kg)', PLAN.kg)}${inp('to', '목표 몸무게 (kg)', PLAN.target)}</div>
<div class="ye-grid g3">${inp('h', '키 (cm)', PLAN.cm)}${inp('age', '만 나이', PLAN.age, 'numeric')}<label class="ye-f"><span>성별</span><select data-k="sex"><option value="f">여자</option><option value="m">남자</option></select></label></div>
<div class="calc-lab">운동을 얼마나 하나요</div><select data-k="act" data-seg aria-label="활동량">${B.ACTIVITY.map((a) => `<option value="${a.key}"${a.key === PLAN.act ? ' selected' : ''}>${PACT[a.key]}</option>`).join('')}</select>
<div class="calc-lab">하루에 얼마나 줄일까요</div><select data-k="def" data-seg aria-label="하루 줄일 칼로리">${X.GOAL_DEFICITS.map((d) => `<option value="${d}"${d === 500 ? ' selected' : ''}>${d}kcal</option>`).join('')}</select>
<div class="ye-grid g2"><label class="ye-f"><span>시작일</span><input data-k="start" type="date" value="${D.iso(TODAY)}"></label></div>
<div class="ye-checks" style="margin-top:12px"><label><input type="checkbox" data-k="preg"><b style="font-weight:inherit">임신 중이거나 수유 중이에요</b></label></div>
<div class="res" data-plan-res><div data-plan-ok><small>하루에 먹을 칼로리</small><div class="res-big"><span class="num" data-out="intake">${num(PL.intake)}</span><span class="unit">kcal</span></div><p>목표 도착 <b data-out="date">${D.fmt(D.addDays(TODAY, PL.days))}</b> · <span data-out="weeks">약 ${Math.ceil(PL.weeks)}주</span></p></div><p data-plan-msg role="status" hidden></p><div data-plan-fix style="margin-top:10px" hidden><button class="btn" type="button"></button></div></div>
<p class="sub" data-out="hint" hidden></p>
${ctx.KEEP}
</form>
<div data-plan-table>${section('주별 몸무게', '4주마다 줄어든 몸무게로 칼로리를 다시 셈해요', table(['언제', '날짜', '몸무게', '하루 kcal'], X.dietRows(PL).map(planRow)))}</div>`;
  write('/diet/', shell({ og: 'diet', url: '/diet/', modified: '2026-12-26', title: '다이어트 기간 계산기 — 목표 몸무게까지 하루 몇 kcal, 며칠 걸릴까', desc: '지금 몸무게와 목표 몸무게, 키, 나이, 활동량을 넣으면 하루 먹을 칼로리와 목표 날짜, 주별 몸무게가 나와요. 1~30kg 감량 기간표도 있어요.', nav: 'bmr', scripts: ['/js/remember.js', '/js/engine.js', '/js/diet-plan.js'], body: `
${crumb([['/', '홈'], [null, '다이어트 기간']])}
<h1 class="title">다이어트 기간 계산기</h1>
<p class="meta">하루 먹을 칼로리 · 목표 날짜 · 주별 몸무게</p>
${planForm}
<p class="note">기초대사량(Mifflin-St Jeor) × 활동계수에서 줄일 칼로리를 뺀 값이에요. 기초대사량이나 여 1,200·남 1,500kcal 아래로는 내리지 않고, 목표는 정상 체중(BMI 18.5)까지만 받아요. 하루 700kcal를 줄여도 한 주 0.64kg이라 <a href="https://www.cdc.gov/healthy-weight-growth/losing-weight/index.html" target="_blank" rel="noopener">미국 CDC</a>가 말하는 한 주 1~2파운드(약 0.45~0.9kg)를 넘지 않아요. 1kg ≈ 7,700kcal은 어림값이라 실제 날짜는 달라질 수 있어요. 약을 먹고 있거나 앓는 병이 있으면 먼저 의사와 상의하세요. <a href="/method/">계산 기준</a></p>
${section('감량 kg별 기간', '하루 500kcal · 오늘 시작', table(['뺄 몸무게', '기간', '날수', '목표일'], DIET_KG.map((kg) => { const q = X.dietPlan(kg, 0, 500), e = D.addDays(TODAY, q.days); return { cells: [`<a href="${dietUrl(kg)}">${kg}kg</a>`, `${q.weeks}주`, `${q.days}일`, `${e.getUTCFullYear()}.${e.getUTCMonth() + 1}.${e.getUTCDate()}`], cls: kg === 5 ? 'on' : '' }; })))}
${section('새해 1월 1일에 시작하면', '2027-01-01 시작 · 체지방 1kg ≈ 7,700kcal로 어림한 그날까지 빠지는 양', table(['그날까지', '날수', '하루 300kcal', '하루 500kcal', '하루 750kcal'], [['설 연휴 전 (2월 5일)', '2027-02-05'], ['3월 1일', '2027-03-01'], ['봄 (5월 1일)', '2027-05-01'], ['여름휴가 (7월 15일)', '2027-07-15']].map(([lab, d]) => { const n = Math.round((Date.parse(d) - Date.parse('2027-01-01')) / 864e5); return { cells: [lab, `${n}일`, ...[300, 500, 750].map((k) => `${(n * k / 7700).toFixed(1)}kg`)] }; })) + '<p class="note">새해 목표는 하루 500kcal(주 0.45kg) 안쪽이 오래 갑니다. 하루 섭취가 기초대사량(여 1,200·남 1,500kcal) 아래로 내려가면 근육이 먼저 빠지고 요요가 오기 쉽습니다. 내 기초대사량은 <a href="/bmr/">기초대사량 계산기</a>로 확인하세요.</p>')}
${ad()}
${section('이어서', null, list([{ href: '/bmr/', title: '기초대사량·하루 칼로리', sub: '결손을 만들 기준 숫자' }, { href: '/steps/', title: '걸음 수 칼로리', sub: '만보는 몇 칼로리' }, { href: '/guide/bmr-diet/', title: '기초대사량보다 적게 먹으면 왜 살이 안 빠지나', sub: '서재' }, { href: 'https://filecheop.com/form/meal/', title: '일주일 식단표 양식 (파일첩)', sub: '자매 사이트 · 한글·PDF로 저장' }]))}` }));

  /* ---------- 나이별 권장 칼로리 ---------- */
  /* 목표 체중까지 — 빌드 때 계산한 보기: 여 30세 162cm 65→58kg(표), 남 35세 175cm 85→75kg(문장), 하한선에 걸리는 보기 여 50세 155cm 52→47kg */
  const GF = (def) => X.goalPlan('f', 162, 65, 30, 58, def, 'light'), G5 = GF(500), GM = X.goalPlan('m', 175, 85, 35, 75, 500, 'light'), GC = X.goalPlan('f', 155, 52, 50, 47, 700, 'light');
  /* 2026-12-13 화면 개편 — 방문 1위 페이지라 내 칼로리 계산기를 맨 위로. 성별·활동량은 큰 버튼(select[data-seg]), 결과는 하루 필요 칼로리 한 숫자를 크게,
   * 목표 몸무게·기간은 그 아래 이어서. 계산은 그대로 live.js goal (data-k 이름 그대로) */
  const ACT_SHORT = { sedentary: '안 함', light: '주 1~3회', moderate: '주 3~5회', active: '주 6~7회', very: '육체노동' };
  const goalForm = `<form class="quick live calc" data-live="goal"><div class="live-head"><b>내 하루 칼로리</b><span>숫자를 바꾸면 바로 계산</span></div><select data-k="sex" data-seg aria-label="성별"><option value="f">여자</option><option value="m">남자</option></select><div class="ye-grid g3"><label class="ye-f"><span>나이</span><input data-k="age" type="text" inputmode="numeric" value="30"></label><label class="ye-f"><span>키 (cm)</span><input data-k="h" type="text" inputmode="numeric" value="162"></label><label class="ye-f"><span>몸무게 (kg)</span><input data-k="w" type="text" inputmode="decimal" value="65"></label></div><div class="calc-lab">얼마나 움직이나요</div><select data-k="act" data-seg="tight" aria-label="활동량">${B.ACTIVITY.map((a) => `<option value="${a.key}"${a.key === 'light' ? ' selected' : ''}>${ACT_SHORT[a.key] || a.label}</option>`).join('')}</select><div class="calc-lab">어떻게 하고 싶나요</div><select data-k="goal" data-seg aria-label="목표">${X.KCAL_GOALS.map((g) => `<option value="${g.key}">${g.label}</option>`).join('')}</select><div class="res" aria-live="polite"><small data-out="cap">지금 몸무게를 유지하려면 하루</small><div class="res-big"><span class="num" data-out="intake">${num(G5.tdee)}</span><span class="unit">kcal</span></div><p data-out="why">기초대사량 ${num(G5.bmr)}kcal에 활동량을 더한 값</p></div><p class="sub" data-out="hint" hidden></p><div class="calc-sub" data-goal-sub hidden><b>목표 몸무게까지 며칠 걸릴까</b><div class="ye-grid g2"><label class="ye-f"><span>목표 몸무게 (kg)</span><input data-k="to" type="text" inputmode="decimal" placeholder="60"></label></div><div class="tiles"><div class="tile"><small>뺄 몸무게</small><span class="num" data-out="diff">—</span></div><div class="tile"><small>걸리는 기간</small><span class="num" data-out="weeks">—</span></div><div class="tile"><small>오늘 시작하면</small><span class="num" data-out="date">—</span></div></div><p class="sub" data-out="tohint" hidden></p><div class="live-foot"><span>한 주에 <b class="num" data-out="perweek">—</b>kg · 1kg ≈ 7,700kcal(근사치)</span><a href="/diet/">주별 계획 보기 →</a></div></div>${ctx.KEEP}</form>`;
  write('/kcal-need/', shell({ url: '/kcal-need/', modified: '2026-12-26', title: '나이별 하루 권장 칼로리표 — 남녀 1세부터 75세 이상까지 (한국인 영양소 섭취기준 2025)', desc: `한국인 영양소 섭취기준(2025)의 에너지 필요추정량을 나이·성별로 정리했습니다. 성인 남성 19~29세 2,600kcal, 여성 2,000kcal 등. 목표 체중까지 걸리는 기간 계산기: 162cm 65kg 여성이 58kg까지 하루 500kcal 줄이면 ${G5.weeks}주.`, nav: 'bmr', scripts: ['/js/remember.js', '/js/engine.js', '/js/live.js'], body: `
${crumb([['/bmr/', '대사량'], [null, '나이별 권장 칼로리']])}
<h1 class="title">하루 권장 칼로리 계산기</h1>
<p class="meta">내 몸에 맞춘 하루 칼로리 · 유지·감량·증량 · 나이·성별 평균표</p>
${goalForm}
${lead('보건복지부·한국영양학회가 정한 기준 체격과 보통 활동량을 가정한 평균값은 아래 표와 같습니다. 같은 나이라도 키·몸무게·활동량에 따라 ±300kcal 이상 차이 나므로 위 계산기처럼 내 몸으로 구하는 것이 정확합니다.')}
<div data-kcal-table>${section('나이·성별 하루 권장 칼로리', 'kcal/일 · 보통 활동 · 위에 넣은 나이 줄을 칠해 둡니다', table(['나이', '남', '여'], X.KCAL_NEED.map(([a, m, f]) => ({ cells: [a, num(m), num(f)] }))))}</div>
${ad()}
${section('목표 체중까지 — 보기', `여성 30세 · 162cm · 65kg → 58kg (7kg) · 가벼운 활동 · 하루 필요 ${num(G5.tdee)}kcal · 기초대사량 ${num(G5.bmr)}kcal`, table(['하루 줄일 칼로리', '하루 섭취', '한 주에', '기간', '오늘 시작하면'], X.GOAL_DEFICITS.map((d) => { const p = GF(d); return { cells: [p.capped ? `${num(d)} → ${num(p.deficit)}kcal<br><small>기초대사량 하한선에 맞춤</small>` : `${num(d)}kcal`, `${num(p.intake)}kcal`, `${p.perWeek}kg`, `${p.weeks}주 (${p.days}일)`, D.fmt(D.addDays(TODAY, p.days))], cls: d === 500 ? 'on' : '' }; })))}
${section('알아두면 좋은 것', null, `<div class="doc">
<p><b>1kg ≈ 7,700kcal은 근사치입니다.</b> 체지방 1kg의 열량에서 나온 어림값이라 처음 1~2주의 수분 변화나 대사 적응은 담지 못합니다. 175cm 85kg 남성(35세, 가벼운 활동)이 75kg까지 하루 500kcal을 줄이면 계산상 ${GM.weeks}주(${GM.days}일)지만, 실제로는 몸무게가 줄수록 필요 칼로리도 줄어 더 걸리는 편입니다. 3~4주마다 다시 계산하세요.</p>
<p><b>하한선 아래로는 계산하지 않습니다.</b> 하루 섭취가 기초대사량보다, 또는 여성 1,200·남성 1,500kcal보다 적어지는 결손은 그 선까지만 적용합니다. 보기: 155cm 52kg 여성(50세)이 하루 700kcal을 줄이려 하면 섭취가 ${num(GC.tdee - 700)}kcal로 내려가므로 ${num(GC.deficit)}kcal까지만 줄여 ${num(GC.intake)}kcal을 먹는 것으로 셈하고, 기간은 ${GC.weeks}주로 늘어납니다. 그 아래로 먹으면 근육 손실·담석·생리 불순·탈모 위험이 커집니다.</p>
<p><b>큰 변화는 전문가와.</b> 대한비만학회는 6개월에 체중의 5~10%를 먼저 줄이는 것을 권합니다. 체중의 10%를 넘는 감량이나 반년 넘게 걸리는 계획, 당뇨·고혈압 약을 먹고 있거나 임신·수유 중이면 의사·영양사와 상의한 뒤 시작하세요.</p>
<p><b>임신·수유부는 더 필요합니다.</b> 임신 중기 +340kcal, 후기 +450kcal, 수유 중 +340kcal(한국인 영양소 섭취기준).</p>
<p><b>65세 이상은 줄어들지만 단백질은 유지.</b> 근육 손실을 막으려면 몸무게 1kg당 단백질 1~1.2g을 권합니다.</p>
<p><b>청소년 남자 15~18세가 가장 많이 먹어야 하는 시기</b>(2,700kcal)입니다. 다이어트를 한다면 이 시기는 피하세요.</p>
</div>`)}
${section('이어서', null, list([{ href: '/bmr/', title: '기초대사량 계산기', sub: '내 키·몸무게·활동량으로' }, { href: '/diet/', title: '다이어트 기간', sub: '감량 kg별 · 500kcal 만드는 운동과 음식' }, { href: '/macro/', title: '탄단지 계산기', sub: '하루 탄수화물·단백질·지방 g (2025 기준)' }, { href: '/water/', title: '물 · 단백질 권장량', sub: '몸무게별' }, { href: '/food/', title: '음식 칼로리 사전', sub: '하루 섭취량을 채우는 음식' }, { href: 'https://filecheop.com/form/meal/', title: '일주일 식단표 양식 (파일첩)', sub: '자매 사이트 · 한글·PDF로 저장' }]))}
<p class="note">「2025 한국인 영양소 섭취기준」(보건복지부·한국영양학회)의 에너지 필요추정량을 100kcal 단위로 정리했습니다. 목표 체중 계산은 Mifflin-St Jeor 기초대사량 × 활동계수, 1kg ≈ 7,700kcal 근사치, 섭취 하한 = 기초대사량과 여 1,200·남 1,500kcal 중 큰 값. 개인의 필요량은 체격·활동량·건강 상태에 따라 다르며 참고용 정보입니다. 진단이나 처방을 대신하지 않습니다. <a href="/method/">계산 기준 보기</a></p>` }));
}
