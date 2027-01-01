/* 아이 키·몸무게 백분위 — 만 3~18세 (질병관리청 2017 소아청소년 성장도표)
 * /kids/ 계산기 · /kids/10-boy/ 나이별 표 · /kids/10-boy/140/ 키별 · /kids/grade/e3-boy/ 학년별 */
import * as K from '../engine/kids.mjs';
import { lmsMean } from '../engine/growth.mjs';

export const KIDS_SEX = ['m', 'f'];
const slug = (s) => s === 'f' ? 'girl' : 'boy';
const kid = (s, y = 0) => y >= 13 ? (s === 'f' ? '여자' : '남자') : (s === 'f' ? '여자아이' : '남자아이');
const kidShort = (s, y = 0) => y >= 13 ? (s === 'f' ? '여자' : '남자') : (s === 'f' ? '여아' : '남아');
const other = (s) => s === 'm' ? 'f' : 'm';
export const ageUrl = (y, s) => `/kids/${y}-${slug(s)}/`;
export const heightUrl = (y, s, cm) => `/kids/${y}-${slug(s)}/${cm}/`;
export const gradeSlug = (g) => g <= 6 ? `e${g}` : g <= 9 ? `m${g - 6}` : `h${g - 9}`;
export const gradeUrl = (g, s) => `/kids/grade/${gradeSlug(g)}-${slug(s)}/`;
const pctTxt = (p) => p < 0.1 ? '0.1 미만' : p > 99.9 ? '99.9 초과' : String(p);
const peers = (p) => p < 0.5 ? '또래 100명 가운데 가장 작은 쪽입니다' : p > 99.5 ? '또래 100명 가운데 가장 큰 쪽입니다' : `같은 나이 100명 가운데 약 ${Math.round(p)}명보다 큽니다`;
const range = (a, b) => { const r = []; for (let i = a; i <= b; i++) r.push(i); return r; };
const Z = { 3: -1.8808, 5: -1.6449, 85: 1.0364, 95: 1.6449, 97: 1.8808 };

export function buildKids(ctx) {
  const { write, shell, crumb, tiles, list, section, table, lead, ad, babyChain } = ctx;
  const chipsWrap = (items) => `<div class="chips" style="flex-wrap:wrap;overflow:visible">${items.map((c) => c.on ? `<span class="chip on" style="min-width:0;padding:4px 9px">${c.label}</span>` : `<a class="chip" style="min-width:0;padding:4px 9px" href="${c.href}">${c.label}</a>`).join('')}</div>`;
  const SRC = '질병관리청·대한소아청소년과학회 「2017 소아청소년 성장도표」의 LMS 값으로 계산했습니다(만 3세 미만은 WHO 표준). 백분위는 같은 성별·나이 100명을 작은 순서로 세웠을 때의 위치이고, 한 번 잰 값보다 1년 넘게 이어지는 성장 곡선이 중요합니다. 참고용이며 진단은 소아청소년과에서 받으세요.';
  const NOTE = `<p class="note">${SRC} <a href="/method/">계산 기준 보기</a></p>`;
  const val = (m, s, mo, z) => K.kidsRound(K.kidsValue(m, s, mo, z));
  const med = (m, s, mo) => val(m, s, mo, 0);
  const at = (row, p) => row.find((x) => x[0] === p)[1];
  /* par: 아빠·엄마 키 칸 — 허브·나이별·학년별에만(키별 1,038장은 그대로) */
  /* 2026-12-26 화면 개편 — '상위 몇 %'를 크게, 막대 위 자리로 한눈에. 부모 키는 접어 두고 /child-height/ 로 가는 버튼을 결과 바로 아래에 */
  const form = (s, months, h = '', w = '', par = false) => `<form class="quick live calc gr kd" data-live="kids"><div class="live-head"><b>우리 아이는 몇 번째?</b><span>저장하지 않아요</span></div>
<div class="gr-top"><label class="ye-f"><span>생년월일</span><input data-k="birth" type="date" value=""></label><div><select data-k="sex" data-seg="tight" aria-label="성별"><option value="m"${s === 'm' ? ' selected' : ''}>남자</option><option value="f"${s === 'f' ? ' selected' : ''}>여자</option></select></div></div>
<div class="ye-grid kd-4"><label class="ye-f"><span>만 나이</span><input data-k="y" type="text" inputmode="numeric" value="${Math.floor(months / 12)}"></label><label class="ye-f"><span>개월</span><input data-k="mo" type="text" inputmode="numeric" value="${Math.round(months % 12)}"></label><label class="ye-f"><span>키 (cm)</span><input data-k="h" type="text" inputmode="decimal" value="${h}" placeholder="키"></label><label class="ye-f"><span>몸무게 (kg)</span><input data-k="w" type="text" inputmode="decimal" value="${w}" placeholder="몸무게"></label></div>
<p class="sub warn" data-out="bad" role="status" hidden></p>
<div class="res"><small data-out="who"></small><div class="res-big"><b data-out="big">—</b><span class="unit" data-out="pct"></span></div><div class="pbar" data-out="bar" hidden><div><i></i></div><p><span>작은 쪽</span><span>한가운데</span><span>큰 쪽</span></p></div><p data-out="hp" hidden></p><p data-out="wp" hidden></p><p data-out="bp" hidden></p><p data-out="adult" hidden></p><p class="kd-warn" data-out="note" hidden></p></div>
${par ? '<a class="btn kd-go" href="/child-height/">부모 키로 예상 키 보기</a><details class="birth"><summary>여기에 아빠·엄마 키 넣기</summary><div class="ye-grid g2"><label class="ye-f"><span>아빠 키 (cm)</span><input data-k="pf" type="text" inputmode="decimal" value=""></label><label class="ye-f"><span>엄마 키 (cm)</span><input data-k="pm" type="text" inputmode="decimal" value=""></label></div><p class="sub" data-out="mph"></p></details>' : ''}<div class="live-foot"><a href="/kids/weight/">이 키엔 몇 kg? →</a><a data-out="link" href="/kids/">표 보기 →</a></div></form>`;
  /* 검색어의 답(평균 키·몸무게)을 첫 화면에 크게 */
  const answer = (H, W, swap, tail) => `<div class="res avg2"><div><small>평균 키</small><b>${at(H, 50)}<i>cm</i></b><span>정상 ${at(H, 3)}~${at(H, 97)}</span></div><div><small>평균 몸무게</small><b>${at(W, 50)}<i>kg</i></b><span>정상 ${at(W, 3)}~${at(W, 97)}</span></div></div>
<div class="ck-go">${swap}${tail}</div>`;
  const pctTable = (s, mo) => { const H = K.kidsRow('height', s, mo), W = K.kidsRow('weight', s, mo), B = K.kidsRow('bmi', s, mo); return table(['백분위', '키 (cm)', '몸무게 (kg)', 'BMI'], K.KIDS_PCTS.map((p, i) => ({ cells: [`${p}`, String(H[i][1]), String(W[i][1]), String(B[i][1])], cls: p === 50 ? 'on' : '' }))); };

  /* ---------- 키별 (나이·성별·키) ---------- */
  for (const s of KIDS_SEX) for (const y of K.KIDS_AGES) {
    const [lo, hi] = K.kidsHeightRange(s, y);
    const mid = Math.min(K.KIDS_END, y * 12 + 6);
    const inYear = [0, 3, 6, 9, 11].map((k) => Math.min(K.KIDS_END, y * 12 + k));
    const g = K.gradeFor(mid);
    const [ol, oh] = K.kidsHeightRange(other(s), y);
    for (let cm = lo; cm <= hi; cm++) {
      const c = K.kidsCheck('height', s, mid, cm), rank = K.kidsRank(c.pct), diff = K.kidsRound(cm - c.median);
      const n3 = val('height', s, mid, Z[3]), n97 = val('height', s, mid, Z[97]);
      const adult = y < 17 ? K.trackAdult(s, mid, cm) : null;
      const url = heightUrl(y, s, cm);
      const title = `만 ${y}세 ${kid(s, y)} 키 ${cm}cm, 또래 중 몇 번째? — ${rank} (백분위 ${pctTxt(c.pct)})`;
      const desc = `만 ${y}세 ${kid(s, y)} 키 ${cm}cm는 만 ${y}세 6개월 기준 백분위 ${pctTxt(c.pct)}, ${rank}입니다. 또래 한가운데(50백분위)는 ${c.median}cm, 정상 범위(3~97백분위)는 ${n3}~${n97}cm.${adult ? ` 이 백분위를 따라가면 만 18세 약 ${adult}cm.` : ''} 질병관리청 2017 성장도표 기준.`;
      const warn = c.band.key === 'low2'
        ? `<p class="sub" style="margin-top:6px"><b>3백분위 미만</b>은 병이라는 뜻이 아니라 한 번 확인해 보자는 기준입니다. 부모를 닮은 작은 키나 사춘기가 늦게 오는 체질이 흔하지만, 1년에 4cm 미만으로 자라거나 곡선이 아래로 꺾이면 소아청소년과에서 성장 평가를 받아 보세요.</p>`
        : c.band.key === 'high2' ? `<p class="sub" style="margin-top:6px"><b>97백분위 초과</b>는 대부분 부모를 닮은 큰 키입니다. 다만 사춘기 변화(여아 만 8세 전 가슴 멍울, 남아 만 9세 전 고환 커짐)가 또래보다 일찍 보이면 성조숙증 확인을 위해 소아청소년과에 가 보세요.</p>` : '';
      const near = range(Math.max(lo, cm - 4), Math.min(hi, cm + 4));
      const ages = K.KIDS_AGES.filter((a) => a !== y && Math.abs(a - y) <= 3 && (() => { const [l2, h2] = K.kidsHeightRange(s, a); return cm >= l2 && cm <= h2; })());
      const body = `
${crumb([['/kids/', '아이 키 백분위'], [ageUrl(y, s), `만 ${y}세 ${kidShort(s, y)}`], [null, `${cm}cm`]])}
<h1 class="title">만 ${y}세 ${kid(s, y)} 키 ${cm}cm</h1>
<p class="meta">만 ${y}세 6개월 기준 · 질병관리청 2017 소아청소년 성장도표 · 개월마다 달라지는 값은 아래 표</p>
${tiles([{ label: '키 백분위', value: pctTxt(c.pct) }, { label: '또래 100명 중', value: rank }, { label: '또래 한가운데', value: `${c.median}cm` }, { label: '한가운데와 차이', value: `${diff > 0 ? '+' : ''}${diff}cm` }])}
${lead(`만 ${y}세 ${kid(s, y)} 키 <b>${cm}cm</b>는 백분위 <b>${pctTxt(c.pct)}</b>로, ${peers(c.pct)}. 판정은 <b>${c.band.label}</b>입니다. 한가운데(50백분위)는 ${c.median}cm이고, 3백분위 ${n3}cm부터 97백분위 ${n97}cm까지가 정상 범위입니다.`)}
${warn}
${form(s, mid, cm)}
${section('개월에 따라', `같은 ${cm}cm라도 생일이 지날수록 백분위가 내려갑니다`, table(['나이', '백분위', '또래 한가운데'], inYear.map((mo) => { const r = K.kidsCheck('height', s, mo, cm); return { cells: [K.ageLabel(mo), pctTxt(r.pct), `${r.median}cm`], cls: mo === mid ? 'on' : '' }; })))}
${adult ? section('이대로 자라면', '만 18세 키 어림', `<div class="doc"><p>지금 백분위(${pctTxt(c.pct)})를 만 18세까지 그대로 따라가면 약 <b>${adult}cm</b>입니다. 사춘기가 또래보다 빠르면 지금 백분위가 높게 나오고 늦으면 낮게 나오기 때문에, 실제 키와는 몇 cm씩 차이가 날 수 있습니다. 부모 키로 보는 예상 키와 함께 보세요.</p></div>`) : ''}
${ad()}
${section('근처 키', `만 ${y}세 6개월 ${kidShort(s, y)}`, table(['키', '백분위', '또래 100명 중'], near.map((k) => { const r = K.kidsCheck('height', s, mid, k); return { cells: [k === cm ? `${k}cm` : `<a href="${heightUrl(y, s, k)}">${k}cm</a>`, pctTxt(r.pct), K.kidsRank(r.pct)], cls: k === cm ? 'on' : '' }; })))}
${ages.length ? section('같은 키, 다른 나이', `${kidShort(s, y)} ${cm}cm`, chipsWrap(ages.map((a) => ({ label: `만 ${a}세`, href: heightUrl(a, s, cm) })))) : ''}
${section('이어서', null, list([
  { href: ageUrl(y, s), title: `만 ${y}세 ${kid(s, y)} 평균 키·몸무게`, sub: '백분위표 · 비만도 기준' },
  cm >= ol && cm <= oh ? { href: heightUrl(y, other(s), cm), title: `만 ${y}세 ${kid(other(s), y)} ${cm}cm`, sub: '같은 키, 다른 성별' } : null,
  g ? { href: gradeUrl(g, s), title: `${K.GRADE_NAMES[g - 1]} ${kidShort(s, y)} 평균 키`, sub: '학년별' } : null,
  { href: '/child-height/', title: '부모 키로 예상 키', sub: '아빠·엄마 키로 어른 키' },
].filter(Boolean)))}
${NOTE}`;
      /* 키별 1,038장은 나이별 백분위표와 겹쳐 검색에서 뺀다(2026-09-13) — 나이별·학년별·허브는 색인 */
      write(url, shell({ og: 'kids', url, title, desc, body, nav: 'baby', noindex: 'google', scripts: ['/js/engine.js', '/js/live.js'] }));
    }
  }

  /* ---------- 나이별 ---------- */
  for (const s of KIDS_SEX) for (const y of K.KIDS_AGES) {
    const m0 = y * 12, mid = Math.min(K.KIDS_END, y * 12 + 6);
    const H = K.kidsRow('height', s, m0), W = K.kidsRow('weight', s, m0), BM = K.kidsRow('bmi', s, m0);
    const [lo, hi] = K.kidsHeightRange(s, y);
    const grades = K.gradesForAge(y);
    const gradeHint = grades.length ? `학년으로는 ${grades.map((g) => K.GRADES[g - 1]).join('~')} 나이` : y < 7 ? '초등학교 들어가기 전' : '고등학교 졸업 무렵';
    const obese = Math.min(25, at(BM, 95)), hRef = at(H, 50);
    const url = ageUrl(y, s);
    const title = `${y}살(만 ${y}세) ${kid(s, y)} 평균 키 ${at(H, 50)}cm·몸무게 ${at(W, 50)}kg — 백분위표`;
    const desc = `만 ${y}세 ${y < 13 ? kidShort(s, y) : kid(s, y)} 평균 키는 ${at(H, 50)}cm, 평균 몸무게는 ${at(W, 50)}kg입니다. 키 ${at(H, 3)}~${at(H, 97)}cm, 몸무게 ${at(W, 3)}~${at(W, 97)}kg 사이면 정상 범위예요. 우리 아이 키를 넣으면 또래 중 몇 번째인지 바로 나옵니다. 질병관리청 2017 성장도표 기준.`;
    const body = `
${crumb([['/kids/', '아이 키 백분위'], [null, `만 ${y}세 ${kidShort(s, y)}`]])}
<h1 class="title">만 ${y}세 ${kid(s, y)} 평균 <span class="nb">키·몸무게</span></h1>
<p class="meta">만 ${y}세 생일 기준 · ${gradeHint} · 질병관리청 2017 소아청소년 성장도표</p>
${answer(H, W, `<a href="${ageUrl(y, other(s))}">만 ${y}세 ${kid(other(s), y)}</a>`, y < 18 ? `<a href="${ageUrl(y + 1, s)}">만 ${y + 1}세 ${kidShort(s, y + 1)}</a>` : `<a href="/kids/#adult">어른 키 백분위</a>`)}
${lead(`만 ${y}세 6개월이 되면 평균 키는 ${med('height', s, mid)}cm, 평균 몸무게는 ${med('weight', s, mid)}kg이 됩니다. 여기서 평균은 또래 100명을 세웠을 때 한가운데(50백분위) 값이에요.`)}
${form(s, mid, '', '', true)}
${ctx.own(url)}
${section('백분위표', `만 ${y}세 0개월 ${kidShort(s, y)}`, pctTable(s, m0))}
${section('개월별 한가운데', '50백분위', table(['나이', '키', '몸무게'], [0, 3, 6, 9].map((k) => Math.min(K.KIDS_END, m0 + k)).map((mo) => ({ cells: [K.ageLabel(mo), `${med('height', s, mo)}cm`, `${med('weight', s, mo)}kg`] }))))}
${section('비만도 기준', `만 ${y}세 0개월 ${kidShort(s, y)} BMI`, `<div class="doc"><p>어린이·청소년은 어른 기준을 그대로 쓰지 않고 같은 성별·나이의 BMI 백분위로 봅니다. 만 ${y}세 ${kidShort(s, y)}는 ${at(BM, 85) < obese ? `BMI <b>${at(BM, 85)}</b> 이상이면 과체중(85백분위), <b>${obese}</b> 이상이면 비만(95백분위 또는 25 이상),` : `BMI <b>25</b> 이상이면 비만(95백분위보다 먼저 25에 닿습니다),`} ${at(BM, 5)} 미만이면 저체중(5백분위)입니다.</p><p>예를 들어 키가 ${hRef}cm라면 몸무게 ${at(BM, 85) < obese ? `${K.kidsRound(at(BM, 85) * Math.pow(hRef / 100, 2))}kg부터 과체중, ` : ''}${K.kidsRound(obese * Math.pow(hRef / 100, 2))}kg부터 비만입니다.</p></div>`)}
${ad()}
${section('키별로 보기', `만 ${y}세 ${kidShort(s, y)} · 누르면 백분위`, chipsWrap(range(lo, hi).map((k) => ({ label: `${k}`, href: heightUrl(y, s, k) }))))}
<div class="pager">${y > 3 ? `<a href="${ageUrl(y - 1, s)}">← 만 ${y - 1}세</a>` : '<span></span>'}${y < 18 ? `<a href="${ageUrl(y + 1, s)}">만 ${y + 1}세 →</a>` : '<span></span>'}</div>
${section('이어서', null, list([
  { href: ageUrl(y, other(s)), title: `만 ${y}세 ${kid(other(s), y)} 평균 키·몸무게`, sub: '' },
  ...grades.map((g) => ({ href: gradeUrl(g, s), title: `${K.GRADE_NAMES[g - 1]} ${kidShort(s, y)} 평균 키`, sub: '학년별' })),
  { href: '/child-height/', title: '부모 키로 예상 키', sub: '아빠·엄마 키 조합표 · 위 계산기에 넣어도 나옵니다' },
]))}
${NOTE}`;
    write(url, shell({ og: 'kids', url, modified: ctx.own(url) ? '2027-01-02' : '2026-12-26', title, desc, body, nav: 'baby', scripts: ['/js/engine.js', '/js/live.js'] }));
  }

  /* ---------- 학년별 ---------- */
  for (const s of KIDS_SEX) for (let g = 1; g <= 12; g++) {
    const mid = K.gradeMonths(g), old = Math.min(K.KIDS_END, mid + 6), young = mid - 5;
    const H = K.kidsRow('height', s, mid), W = K.kidsRow('weight', s, mid), BM = K.kidsRow('bmi', s, mid);
    const gn = K.GRADE_NAMES[g - 1], gs = K.GRADES[g - 1], ay = Math.floor(mid / 12), y = ay;
    const url = gradeUrl(g, s);
    const title = `${gn} ${s === 'f' ? '여자' : '남자'} 평균 키 ${at(H, 50)}cm·몸무게 ${at(W, 50)}kg — ${gs} 백분위표`;
    const desc = `${gn} ${s === 'f' ? '여자' : '남자'} 평균 키는 ${at(H, 50)}cm, 평균 몸무게는 ${at(W, 50)}kg입니다. 키 ${at(H, 3)}~${at(H, 97)}cm, 몸무게 ${at(W, 3)}~${at(W, 97)}kg 사이면 정상 범위예요. 1월생과 12월생의 차이도 함께 보고, 우리 아이가 ${gs} 또래 중 몇 번째인지 계산해 보세요.`;
    const body = `
${crumb([['/kids/', '아이 키 백분위'], ['/kids/grade/', '학년별'], [null, `${gs} ${kidShort(s, y)}`]])}
<h1 class="title">${gn} ${s === 'f' ? '여자' : '남자'} 평균 <span class="nb">키·몸무게</span></h1>
<p class="meta">9월 1일, 7월생(${K.ageLabel(mid)}) 기준 · 질병관리청 2017 소아청소년 성장도표</p>
${answer(H, W, `<a href="${gradeUrl(g, other(s))}">${gs} ${s === 'f' ? '남자' : '여자'}</a>`, g < 12 ? `<a href="${gradeUrl(g + 1, s)}">${K.GRADES[g]} ${s === 'f' ? '여자' : '남자'}</a>` : '<a href="/kids/#adult">어른 키 백분위</a>')}
${lead(`같은 반이라도 1월생과 12월생은 평균 키가 ${K.kidsRound(med('height', s, old) - med('height', s, young))}cm 차이 납니다. 생일을 함께 보세요.`)}
${section('생일에 따라', '같은 학년 · 50백분위', table(['생일', '9월 1일 나이', '키', '몸무게'], [['1월생', old], ['7월생', mid], ['12월생', young]].map(([lb, mo]) => ({ cells: [lb, K.ageLabel(mo), `${med('height', s, mo)}cm`, `${med('weight', s, mo)}kg`], cls: mo === mid ? 'on' : '' }))))}
${form(s, mid, '', '', true)}
${ctx.own(url)}
${section('백분위표', `${gs} ${kidShort(s, y)} · ${K.ageLabel(mid)}`, pctTable(s, mid))}
${ad()}
${section('다른 학년', kidShort(s, y), chipsWrap(K.GRADES.map((x, i) => ({ label: x, href: gradeUrl(i + 1, s), on: i + 1 === g }))))}
${section('이어서', null, list([
  { href: gradeUrl(g, other(s)), title: `${gn} ${kid(other(s), y)} 평균 키`, sub: '' },
  { href: ageUrl(ay, s), title: `만 ${ay}세 ${kid(s, y)} 백분위표`, sub: '나이별' },
  { href: '/kids/grade/', title: '초1~고3 평균 키·몸무게 한눈에', sub: '남녀 한 표 · 우리 아이와 견주기' },
  { href: '/kids/weight/', title: '키별 평균 몸무게', sub: '이 키면 보통 몇 kg' },
]))}
<p class="note">학년 평균은 성장도표를 학년 한가운데 나이에 맞춰 읽은 값이라, 교육부 학생건강검사의 실측 평균과는 조금 다를 수 있습니다. ${SRC} <a href="/method/">계산 기준 보기</a></p>`;
    write(url, shell({ og: 'kids', url, modified: ctx.own(url) ? '2027-01-02' : '2026-12-26', title, desc, body, nav: 'baby', scripts: ['/js/engine.js', '/js/live.js'] }));
  }

  /* ---------- 학년별 한눈에 (2026-12-26) — /kids/grade/ ---------- */
  {
    const gm = (m, s, g) => med(m, s, K.gradeMonths(g)), G12 = range(1, 12);
    const cell = (g, s) => `<a href="${gradeUrl(g, s)}"><b>${gm('height', s, g)}cm</b><span>${gm('weight', s, g)}kg</span></a>`;
    const near = (s, cm) => { const n = K.gradesNear(s, cm); return n.side < 0 ? '초1보다 작음' : n.side > 0 ? '고3보다 큼' : n.list.length > 1 ? `${K.GRADES[n.list[0] - 1]}~${K.GRADES[n.list[n.list.length - 1] - 1]}` : K.GRADES[n.list[0] - 1]; };
    const g0 = 3, a0 = `${gm('height', 'f', g0)}cm · ${gm('weight', 'f', g0)}kg`;
    const gform = `<form class="quick live calc gr" data-grade autocomplete="off"><div class="live-head"><b>우리 아이는 어디쯤?</b><span>저장하지 않아요</span></div>
<div class="gr-top"><label class="ye-f"><span>학년</span><select data-k="grade">${K.GRADE_NAMES.map((x, i) => `<option value="${i + 1}"${i + 1 === g0 ? ' selected' : ''}>${x}</option>`).join('')}</select></label><div><select data-k="sex" data-seg="tight" aria-label="성별"><option value="f" selected>여자</option><option value="m">남자</option></select></div></div>
<div class="ye-grid g2"><label class="ye-f"><span>키 (cm)</span><input data-k="h" type="text" inputmode="decimal" placeholder="139"></label><label class="ye-f"><span>몸무게 (kg)</span><input data-k="w" type="text" inputmode="decimal" placeholder="33"></label></div>
<p class="sub warn" data-out="bad" hidden></p>
<div class="res"><small data-out="who">${K.GRADES[g0 - 1]} 여자 평균</small><div class="res-big"><b data-out="avg">${a0}</b></div><p hidden>키 <b data-out="hp"></b> · <span data-out="hps"></span></p><p hidden>몸무게 <b data-out="wp"></b> · <span data-out="wps"></span></p><p class="gr-near" data-out="near" hidden></p></div>
<div class="live-foot"><a href="/kids/">생년월일로 정확히 →</a><a data-out="link" href="${gradeUrl(g0, 'f')}">${K.GRADES[g0 - 1]} 여자 백분위표 →</a></div></form>`;
    write('/kids/grade/', shell({ og: 'kids', url: '/kids/grade/', modified: '2026-12-26', nav: 'baby', scripts: ['/js/engine.js', '/js/grade.js'],
      title: '학년별 평균 키·몸무게 — 초1부터 고3까지 남자·여자 한 표 (2017 성장도표)',
      desc: `초등학교 3학년 평균 몸무게는 남자 ${gm('weight', 'm', 3)}kg·여자 ${gm('weight', 'f', 3)}kg, 5학년은 남자 ${gm('weight', 'm', 5)}kg·여자 ${gm('weight', 'f', 5)}kg입니다. 초1~고3 평균 키와 몸무게를 한 표로 보고, 우리 아이 키를 넣으면 또래 어디쯤인지, 몇 학년 평균쯤인지 나옵니다.`,
      body: `
${crumb([['/kids/', '아이 키 백분위'], [null, '학년별']])}
<h1 class="title">학년별 평균 키·몸무게</h1>
${gform}
${section('초1~고3 한눈에', '누르면 그 학년 백분위표', `<div class="gr-tbl">${table(['학년', '남자', '여자'], G12.map((g) => ({ cells: [K.GRADES[g - 1], cell(g, 'm'), cell(g, 'f')], cls: g === g0 ? 'on' : '' })))}</div>`)}
${ad()}
${section('이 키면 몇 학년 평균쯤?', '평균 키가 가장 가까운 학년', `<div class="fs-t">${table(['키', '남자', '여자'], range(24, 35).map((k) => k * 5).map((cm) => ({ cells: [`${cm}cm`, near('m', cm), near('f', cm)] })))}</div>`)}
${section('표 읽는 법', null, `<div class="doc">
<p><b>9월 1일, 7월생 기준입니다.</b> 같은 학년이라도 1월생은 이보다 조금 크고 12월생은 조금 작습니다. 새 학년이 막 시작했거나 끝날 무렵이면 생년월일로 보는 <a href="/kids/">백분위 계산기</a>가 더 정확해요.</p>
<p><b>평균과 달라도 괜찮습니다.</b> 또래 100명 중 3번째부터 97번째까지가 정상 범위예요. 한 번 잰 값보다 해마다 비슷한 자리를 지키며 자라는지가 중요합니다.</p>
</div>`)}
${section('이어서', null, list([{ href: '/kids/', title: '아이 키 백분위 계산기', sub: '생년월일로 · 비만도까지' }, { href: '/child-height/', title: '부모 키로 예상 키', sub: '아빠·엄마 키로 어른 키' }, { href: '/guide/growth-spurt/', title: '사춘기와 키 성장', sub: '언제 크고 언제 멈추나' }]))}
<p class="note">여기서 평균은 성장도표의 50백분위(한가운데 값)를 학년 한가운데 나이에 맞춰 읽은 값이라, 교육부 학생건강검사의 실측 평균과는 조금 다를 수 있습니다. ${SRC} <a href="/method/">계산 기준 보기</a></p>` }));
  }

  /* ---------- 키별 평균 몸무게 (2026-12-26) — /kids/weight/ 한 장. '139cm 평균 몸무게'처럼 나이 없이 키만 아는 사람용 ---------- */
  {
    const wf = (s, cm) => K.weightForHeight(s, cm), cell = (s, cm) => { const r = wf(s, cm); return r ? `<b>${r.weight}kg</b><small>${r.lo}~${r.hi}</small>` : '—'; };
    const block = (a, b, open) => `<details class="hw-d"${open ? ' open' : ''}><summary>${a}~${b}cm</summary><div class="fs-t hw-t">${table(['키', '남자', '여자'], range(a, b).map((cm) => ({ cells: [`${cm}cm`, cell('m', cm), cell('f', cm)] })))}</div></details>`;
    const e = (cm) => `${cm}cm는 남자 ${wf('m', cm).weight}kg·여자 ${wf('f', cm).weight}kg`;
    write('/kids/weight/', shell({ og: 'kids', url: '/kids/weight/', modified: '2026-12-26', nav: 'baby', scripts: ['/js/engine.js', '/js/live.js'],
      title: '키별 평균 몸무게 — 100cm부터 170cm까지 아이 키에 맞는 몸무게 (남·여)',
      desc: `키 ${e(139)}이 평균입니다. ${e(120)}, ${e(150)}. 나이를 몰라도 키만 넣으면 평균 몸무게와 정상 범위가 나오는 어린이·청소년 표예요. 질병관리청 2017 성장도표 기준.`,
      body: `
${crumb([['/kids/', '아이 키 백분위'], [null, '키별 몸무게']])}
<h1 class="title">키별 평균 몸무게</h1>
<p class="meta">어린이·청소년 · 질병관리청 2017 소아청소년 성장도표</p>
<form class="quick live calc gr" data-live="hw"><div class="live-head"><b>이 키면 보통 몇 kg?</b><span>저장하지 않아요</span></div>
<label class="ye-f"><span>아이 키 (cm)</span><input data-k="h" type="text" inputmode="decimal" value="139"></label>
<p class="sub warn" data-out="bad" role="status" hidden></p>
<div class="res avg2"><div><small>남자</small><b><em data-out="mw">${wf('m', 139).weight}</em><i>kg</i></b><span data-out="mr">정상 ${wf('m', 139).lo}~${wf('m', 139).hi}</span><span data-out="ma">${K.ageLabel(wf('m', 139).months)} 평균 키</span></div><div><small>여자</small><b><em data-out="fw">${wf('f', 139).weight}</em><i>kg</i></b><span data-out="fr">정상 ${wf('f', 139).lo}~${wf('f', 139).hi}</span><span data-out="fa">${K.ageLabel(wf('f', 139).months)} 평균 키</span></div></div>
<div class="live-foot"><a href="/kids/">나이로 백분위 보기 →</a><a href="/kids/grade/">학년별 평균 →</a></div></form>
${section('키별 표', '작은 숫자는 정상 범위(kg)', block(97, 119) + block(120, 139, true) + block(140, 159, true) + block(160, 174))}
${ad()}
${section('어떻게 계산했나요', null, `<div class="doc"><p><b>그 키가 평균인 나이를 찾아, 그 나이의 평균 몸무게를 적었습니다.</b> 139cm는 여자 ${K.ageLabel(wf('f', 139).months)}, 남자 ${K.ageLabel(wf('m', 139).months)}의 평균 키예요.</p><p><b>정상 범위는 비만도(BMI)로 봅니다.</b> 같은 나이 BMI 5~85백분위에 드는 몸무게입니다. 또래보다 많이 크거나 작은 아이는 <a href="/kids/">나이까지 넣어 보는 계산기</a>가 더 정확해요.</p></div>`)}
${section('이어서', null, list([{ href: '/kids/', title: '키 백분위 계산기', sub: '우리 아이는 상위 몇 %' }, { href: '/kids/grade/', title: '학년별 평균 키·몸무게', sub: '초1~고3 한 표' }, { href: '/child-height/', title: '부모 키로 예상 키', sub: '아빠·엄마 키로 어른 키' }]))}
${NOTE}` }));
  }

  /* ---------- 계산기 (허브) ---------- */
  /* '상위 몇 %' 읽는 법 · 백분위와 평균 · 예상 성인 키 — 숫자는 모두 성장도표 LMS 와 엔진에서 계산 */
  const RM = 120, RP = [3, 10, 25, 50, 75, 90, 97];
  const rowOf = (m, s) => Object.fromEntries(K.kidsRow(m, s, RM));
  const HM = rowOf('height', 'm'), HF = rowOf('height', 'f'), WM = rowOf('weight', 'm');
  const hL = K.kidsLms('height', 'm', RM), wL = K.kidsLms('weight', 'm', RM);
  const rankLabel = (p) => p === 50 ? '한가운데' : `${K.kidsRank(p)} · ${p}명보다 큼`;
  const exM = K.adultHeight('m', 175, 162, RM, 145), exF = K.adultHeight('f', 175, 162), exP = K.kidsCheck('height', 'm', RM, 145).pct;
  const MEAN_DOC = `<div class="doc">
<p><b>50백분위는 한가운데 아이입니다.</b> 100명을 작은 순서로 세웠을 때 50번째 값(중앙값)이고, 평균은 모두 더해 사람 수로 나눈 값입니다. 이 사이트의 "평균 키·평균 몸무게"는 성장도표의 50백분위입니다.</p>
<p><b>키는 둘이 거의 같고, 몸무게는 평균이 더 높습니다.</b> 만 10세 남자 키는 50백분위 ${K.kidsRound(hL[1])}cm, 분포로 계산한 평균은 ${lmsMean(...hL).toFixed(1)}cm로 거의 같습니다. 몸무게는 50백분위 ${K.kidsRound(wL[1])}kg에서 97백분위까지 +${K.kidsRound(WM[97] - WM[50])}kg, 3백분위까지 −${K.kidsRound(WM[50] - WM[3])}kg으로 무거운 쪽이 훨씬 넓게 퍼져 있어, 평균이 약 ${lmsMean(...wL).toFixed(1)}kg으로 올라갑니다.</p>
<p><b>그래서 몸무게는 평균보다 백분위로 봅니다.</b> 몸무게가 "평균보다 가볍다"는 아이가 절반을 넘습니다. 키는 3~97백분위, 비만도는 BMI 5~85백분위가 정상 범위입니다.</p>
</div>`;
  const ADULT_DOC = `<div class="doc">
<p><b>① 부모 키로 (중간 부모 키).</b> 아들 = (아빠 + 엄마 + 13) ÷ 2, 딸 = (아빠 + 엄마 − 13) ÷ 2. 아빠 175cm·엄마 162cm면 아들 약 ${exM.mph}cm, 딸 약 ${exF.mph}cm입니다.</p>
<p><b>② 지금 백분위대로.</b> 지금 키의 백분위를 만 18세까지 그대로 따라간 값입니다. 만 10세 남자 145cm(백분위 ${pctTxt(exP)})면 약 ${exM.track}cm입니다.</p>
<p><b>얼마나 맞나요?</b> 둘 다 어림값입니다. 부모 키 공식은 실제 어른 키의 약 95%가 예상값 ±${K.MPH_RANGE}cm 안에 들어가는 정도라, 위 예의 아들은 ${exM.lo}~${exM.hi}cm 어디든 될 수 있습니다. 백분위를 따라간 값은 사춘기가 이르면 높게, 늦으면 낮게 나옵니다. 정확한 예측은 소아청소년과에서 손목 X선으로 뼈 나이를 보고 합니다.</p>
<p>위 계산기에 아빠·엄마 키를 넣으면 두 값이 함께 나옵니다. 공식 출처는 Tanner·Goldstein·Whitehouse(1970, Archives of Disease in Childhood)입니다. <a href="/child-height/">부모 키 조합표 →</a></p>
</div>`;
  const AD = 222, adRow = (s, cm) => K.kidsRank(K.kidsCheck('height', s, AD, cm).pct);
  write('/kids/', shell({ og: 'kids', url: '/kids/', modified: '2026-12-26', title: '키 백분위 계산기 — 우리 아이 키 상위 몇 %? 남자·여자 키 백분위표', desc: `나이와 키를 넣으면 또래 100명 중 몇 번째인지 바로 나옵니다. 다 자란 만 18세 기준으로 남자 175cm는 ${adRow('m', 175)}, 180cm는 ${adRow('m', 180)}, 여자 165cm는 ${adRow('f', 165)}예요. 몸무게·비만도 백분위와 부모 키로 보는 예상 키까지. 질병관리청 2017 성장도표 기준.`, nav: 'baby', scripts: ['/js/engine.js', '/js/live.js'], body: `
${crumb([['/', '홈'], [null, '아이 키 백분위']])}
<h1 class="title">키 백분위 계산기</h1>
<p class="meta">만 3~18세 · 질병관리청 2017 성장도표 · 만 3세 전은 <a href="/baby/percentile/">아기 백분위</a></p>
${form('m', 126, '', '', true)}
${lead('백분위는 같은 성별·나이 100명을 작은 순서로 세웠을 때 몇 번째인지예요. 50이 한가운데, 3~97 사이면 정상 범위입니다.')}
<div id="adult">${section('다 자란 키는 상위 몇 %?', '만 18세 남자·여자 키 백분위', `<div class="fs-t">${table(['키', '남자', '여자'], range(30, 38).map((k) => k * 5).map((cm) => ({ cells: [`${cm}cm`, adRow('m', cm), adRow('f', cm)] })))}</div><p class="sub" style="margin-top:8px">만 18세 6개월 기준이에요. 한가운데는 남자 ${med('height', 'm', AD)}cm, 여자 ${med('height', 'f', AD)}cm. 성장도표가 만 18세까지라 어른도 이 값과 견줍니다. 나이가 많을수록 또래 평균은 이보다 조금 작아요.</p>`)}</div>
${section('우리 아이는 상위 몇 %?', '100에서 백분위를 빼면 됩니다 · 예: 만 10세 키', table(['백분위', '또래 100명 중', '남자 키', '여자 키'], RP.map((p) => ({ cells: [`${p}`, rankLabel(p), `${HM[p]}cm`, `${HF[p]}cm`], cls: p === 50 ? 'on' : '' }))) + `<p class="sub" style="margin-top:8px">75백분위는 100명 중 75명보다 크다는 뜻이라 상위 25%입니다. 50보다 작으면 "하위 몇 %"로 읽습니다. 위 계산기에 키를 넣으면 우리 아이의 상위·하위 %가 바로 나옵니다.</p>`)}
${section('나이별 평균 키·몸무게', '만 N세 0개월 · 50백분위 · 누르면 백분위표', table(['나이', '남자 키', '남자 몸무게', '여자 키', '여자 몸무게'], K.KIDS_AGES.map((y) => ({ cells: [`만 ${y}세`, `<a href="${ageUrl(y, 'm')}">${med('height', 'm', y * 12)}cm</a>`, `${med('weight', 'm', y * 12)}kg`, `<a href="${ageUrl(y, 'f')}">${med('height', 'f', y * 12)}cm</a>`, `${med('weight', 'f', y * 12)}kg`] }))))}
${section('초1~고3 평균 키·몸무게', null, list([{ href: '/kids/grade/', title: '학년별로 한눈에 보기', sub: '남녀 한 표 · 키를 넣으면 몇 학년 평균쯤인지' }, { href: '/kids/weight/', title: '키별 평균 몸무게', sub: '이 키면 보통 몇 kg' }]))}
${section('학년별 평균 키', '남자', chipsWrap(K.GRADES.map((x, i) => ({ label: x, href: gradeUrl(i + 1, 'm') }))))}
${section('학년별 평균 키', '여자', chipsWrap(K.GRADES.map((x, i) => ({ label: x, href: gradeUrl(i + 1, 'f') }))))}
${ad()}
${section('백분위와 평균은 다릅니다', null, MEAN_DOC)}
${section('예상 성인 키 — 두 가지 어림', '부모 키로 · 지금 백분위대로', ADULT_DOC)}
${section('알아두면 좋은 것', null, `<div class="doc">
<p><b>한 번 잰 숫자보다 곡선이 중요합니다.</b> 10백분위든 90백분위든 자기 곡선을 따라 자라면 정상입니다. 1년 사이 큰 구간을 두 칸 넘게(예: 50 → 10) 내려가면 소아청소년과에 물어보세요.</p>
<p><b>3백분위 미만이면 성장 평가를 받아 봅니다.</b> 부모를 닮은 작은 키나 사춘기가 늦게 오는 체질이 흔하지만, 사춘기 전에 1년 동안 4cm 미만으로 자라면 원인을 확인하는 것이 좋습니다.</p>
<p><b>사춘기가 이르면 지금은 커 보여도 일찍 멈춥니다.</b> 여아 만 8세 전 가슴 멍울, 남아 만 9세 전 고환 커짐은 성조숙증 확인이 필요합니다.</p>
<p><b>비만은 BMI 백분위로 봅니다.</b> 85백분위 이상 과체중, 95백분위 이상(또는 BMI 25 이상) 비만, 5백분위 미만 저체중입니다.</p>
<p><b>재는 법.</b> 아침에 신발을 벗고 발뒤꿈치·엉덩이·어깨를 벽에 붙여 잽니다. 저녁에는 1cm가량 줄어듭니다.</p>
</div>`)}
${babyChain('/kids/')}
${section('이어서', null, list([{ href: '/child-height/', title: '부모 키로 예상 키', sub: '아빠·엄마 키로 아들·딸 어른 키' }, { href: '/baby/percentile/', title: '아기 성장 백분위', sub: '0~36개월 · WHO' }, { href: '/baby/month/', title: '아기 개월별 발달', sub: '0~36개월 평균 키·몸무게' }]))}
${NOTE}` }));
}
