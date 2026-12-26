/* /fasting/ 간헐적 단식 시간표 · /heart-rate/ 운동 심박수(존2) (2026-12-26) — 각각 한 장. 숫자별 페이지는 만들지 않는다 */
import * as FS from '../engine/fasting.mjs';
import * as H from '../engine/heart.mjs';

const ext = (href, t) => `<a href="${href}" target="_blank" rel="noopener">${t}</a>`;
const SRC = {
  review: ext('https://koreascience.kr/article/JAKO202221649019694.pdf', '조윤정, 「간헐적 단식의 임상적 적용」'),
  three: ext('https://doi.org/10.1186/s40885-022-00207-4', '대한비만학회·대한당뇨병학회·대한고혈압학회 합의문'),
  teen: ext('https://health.kdca.go.kr/healthinfo/biz/health/ntcnInfo/healthSourc/thtimtCntnts/thtimtCntntsView.do?thtimt_cntnts_sn=82', '질병관리청 「성장기 비만, 건강하게 체중 관리하기」'),
  niddk: ext('https://www.niddk.nih.gov/health-information/professionals/diabetes-discoveries-practice/patients-intermittent-fasting', '미국 국립당뇨병·소화기·신장질환연구소(NIDDK)'),
  kdca: ext('https://health.kdca.go.kr/healthinfo/biz/health/gnrlzHealthInfo/gnrlzHealthInfo/gnrlzHealthInfoView.do?cntnts_sn=6758', '질병관리청 국가건강정보포털 「노인 운동」'),
  cc: ext('https://health.clevelandclinic.org/exercise-heart-rate-zones-explained', '클리블랜드 클리닉 「Exercise Heart Rate Zones Explained」'),
  aha: ext('https://www.heart.org/en/healthy-living/fitness/fitness-basics/target-heart-rates', '미국심장협회'),
};

export function buildFasting(ctx) {
  const { write, shell, crumb, list, section, table, lead, ad } = ctx;

  /* ---------- 간헐적 단식 ---------- */
  const p0 = FS.fastPlan(16, 'first', 720), T = FS.clockText;
  const label = (deg, t) => { const a = (deg - 90) * Math.PI / 180; return `<text x="${(120 + 74 * Math.cos(a)).toFixed(1)}" y="${(120 + 74 * Math.sin(a) + 4).toFixed(1)}">${t}</text>`; };
  const ring = `<div class="fs-ring"><svg viewBox="0 0 240 240" aria-hidden="true"><circle class="fs-fast" cx="120" cy="120" r="100"/><circle class="fs-eat" data-arc="eat" cx="120" cy="120" r="100" pathLength="1440" transform="rotate(-90 120 120)" stroke-dasharray="${p0.eatMin} ${1440 - p0.eatMin}" stroke-dashoffset="${-p0.start}"/>${label(0, '0시')}${label(90, '6')}${label(180, '12')}${label(270, '18')}<g data-hand><line x1="120" y1="8" x2="120" y2="32"/><circle cx="120" cy="20" r="7"/></g></svg><div class="fs-mid"><small>시간표대로면 지금</small><b data-out="state">—</b><span class="num" data-out="left"></span><small data-out="until"></small></div></div>`;
  const seg = (k, opts, on, name) => `<select data-k="${k}" data-seg="tight" aria-label="${name}">${opts.map(([v, t]) => `<option value="${v}"${v === on ? ' selected' : ''}>${t}</option>`).join('')}</select>`;
  const form = `<form class="quick live calc fs" data-fasting autocomplete="off">
<div class="live-head"><b>단식 : 먹는 시간</b></div>
${seg('h', FS.FAST_HOURS.map((h) => [h, `${h}:${24 - h}`]), 16, '단식 시간 : 먹는 시간')}
${seg('mode', [['first', '첫 끼로 맞추기'], ['last', '마지막 끼로 맞추기']], 'first', '기준으로 잡을 끼니')}
<div class="fs-at"><span data-out="atlab">첫 끼를 먹는 시각</span><div class="stepper"><button type="button" data-min="-30" aria-label="30분 앞으로">−</button><input data-k="at" type="time" value="12:00" aria-label="끼니 시각"><button type="button" data-min="30" aria-label="30분 뒤로">+</button></div></div>
<p class="sub warn" data-out="bad" hidden>끼니 시각을 넣으면 시간표가 나와요.</p>
<div data-ok>${ring}
<div class="fs-two"><div class="eat"><small>먹는 시간 <span data-out="eath">8시간</span></small><b data-out="eat">${T(p0.start)} ~ ${T(p0.end)}</b></div><div><small>단식 <span data-out="fasth">16시간</span></small><b data-out="fast">${T(p0.end)} ~ ${T(p0.start)}</b></div></div></div>
<div class="fs-rec"><div data-idle><button type="button" class="btn" data-act="start">다 먹었어요, 지금부터 재기</button><p class="sub">누르면 시작 시각과 시간표를 이 기기에만 저장해요.</p></div>
<div data-running hidden><small>단식한 지</small><p class="fs-gone num" data-out="gone"></p><div class="today-bar"><i class="today-fill" data-out="bar"></i></div><p data-out="goal"></p><p class="sub warn" data-out="long" hidden>24시간이 넘었어요. 끝내기를 잊었다면 ‘기록하지 않기’를 누르세요.</p>
<label class="fs-from"><span>시작 시각 고치기</span><input data-k="from" type="time" aria-label="단식 시작 시각"></label>
<div class="btn-row"><button type="button" class="btn" data-act="end">먹었어요, 끝내기</button><button type="button" class="btn btn-share" data-act="drop">기록하지 않기</button></div></div>
<p class="sub warn" data-out="fail" hidden>이 브라우저는 저장을 막아 두어서 화면을 닫으면 사라져요.</p>
<div data-logbox hidden><div class="calc-lab">지난 기록</div><ul class="fs-log" data-out="log"></ul><button type="button" class="lnk" data-act="clear">기록 모두 지우기</button></div></div>
</form>`;
  const WHO = `<div class="fm-ask fs-no"><b>이런 분은 하지 마세요</b><ul><li><b>임신·수유 중</b></li><li><b>크는 아이·청소년</b></li><li><b>섭식장애</b><span>예전에 앓았어도</span></li><li><b>간질환·신부전·암</b></li></ul><p><b>당뇨가 있다면 권하지 않습니다.</b> 당뇨약이나 인슐린을 쓰는 중에 굶으면 저혈당이 올 수 있어요. 꼭 하려면 담당 의사와 먼저 상의하세요.</p></div>`;
  const firsts = [7, 8, 9, 10, 11, 12, 13].map((h) => ({ cells: [T(h * 60)].concat([12, 14, 16].map((k) => T(FS.fastPlan(k, 'first', h * 60).end))), cls: h === 12 ? 'on' : '' }));
  write('/fasting/', shell({ url: '/fasting/', og: 'diet', nav: 'bmr', modified: '2026-12-26', dark: true, scripts: ['/js/fasting.js'],
    title: '간헐적 단식 시간표·타이머 — 16:8, 14:10, 12:12 언제 먹고 언제 굶나',
    desc: '16:8·14:10·12:12를 고르고 첫 끼나 마지막 끼 시각을 넣으면 먹는 시간과 단식 시간, 지금 단식이 몇 시간 남았는지 24시간 원으로 보여 줍니다. 하면 안 되는 사람도 함께 적었습니다.',
    body: `
${crumb([['/', '홈'], [null, '간헐적 단식']])}
<h1 class="title">간헐적 단식 시간표</h1>
${form}
${WHO}
${section('첫 끼 시각별, 마지막 끼는 언제까지', '이 시각까지 다 먹으면 됩니다', `<div class="fs-t">${table(['첫 끼', '12:12', '14:10', '16:8'], firsts)}</div>`)}
${ad()}
${section('자주 묻는 것', null, `<div class="doc">
<p><b>단식 중에 뭘 마셔도 되나요?</b> 물, 그리고 아무것도 넣지 않은 커피와 차처럼 열량이 없는 음료요. 라떼나 주스는 먹는 시간에 드세요.</p>
<p><b>그냥 덜 먹는 것보다 살이 더 빠지나요?</b> 그렇지는 않았습니다. 똑같이 칼로리를 줄이고 1년을 비교한 연구에서 먹는 시간까지 제한한 쪽과 아닌 쪽의 몸무게 변화에 뚜렷한 차이가 없었어요.</p>
<p><b>왜 16시간까지만 있나요?</b> 지금까지의 연구가 주로 하루 8~12시간 안에 먹는 방식이라, 그보다 길게 굶는 시간표는 넣지 않았습니다.</p>
<p><b>어지럽거나 식은땀이 나면</b> 시간을 채우려고 참지 말고 바로 드세요. 자꾸 그러면 그만두고 진료를 받으세요.</p>
</div>`)}
${section('이어서', null, list([{ href: '/kcal-need/', title: '하루 권장 칼로리', sub: '먹는 시간에 얼마나 먹을지' }, { href: '/macro/', title: '탄단지 계산기', sub: '탄수화물·단백질·지방 몇 g' }, { href: '/sleep/', title: '몇 시에 자야 할까', sub: '일어날 시각으로' }, { href: '/weight/', title: '체중 기록', sub: '이 기기에만 저장' }]))}
<p class="note">하지 말아야 할 사람과 연구 결과는 ${SRC.review}(비만대사연구학술지, 2022), 청소년은 ${SRC.teen}, 당뇨병은 ${SRC.three}(2022, 당뇨병 환자에게 간헐적 단식을 권고하지 않음), 약 조절·섭식장애 병력·마실 것은 ${SRC.niddk}의 전문가 설명을 따랐습니다. 참고용이며 진단이나 치료를 대신하지 않습니다.</p>` }));

  /* ---------- 운동 심박수 ---------- */
  const A0 = 40, rg = (a) => `${a[0]}~${a[1]}`, z2 = H.zoneRange(A0, 1);
  const zones = H.HR_ZONES.map((z, i) => `<li class="z${z.z}${z.z === 2 ? ' on' : ''}"><i>${z.z}</i><div><b>${z.name}</b><small>${z.talk}</small></div><span class="num" data-out="z${z.z}">${rg(H.zoneRange(A0, i))}</span></li>`).join('');
  const hform = `<form class="quick live calc hr" data-heart autocomplete="off">
<div class="ye-grid g2"><div class="ye-f"><span>만 나이</span><div class="stepper"><button type="button" data-step="-1" aria-label="나이 줄이기">−</button><input data-k="age" type="text" inputmode="numeric" value="${A0}" aria-label="만 나이"><button type="button" data-step="1" aria-label="나이 늘리기">+</button></div></div><div class="ye-f"><span>안정 심박수 (몰라도 돼요)</span><div class="stepper"><input data-k="rest" type="text" inputmode="numeric" placeholder="비워 두기" aria-label="안정 심박수"></div></div></div>
<p class="sub warn" data-out="bad" hidden></p><p class="sub warn" data-out="restbad" hidden></p>
<div data-ok><div class="res"><small>존2 심박수</small><div class="res-big"><span class="num" data-out="main">${rg(z2)}</span><span class="unit">회/분</span></div><p>손목 맥을 10초 세면 <b data-out="ten">${rg(H.in10(z2))}번</b> · 옆 사람과 대화가 되는 정도</p></div>
<ol class="hr-z">${zones}</ol>
<p class="sub">어림한 최대 심박수 <b class="num" data-out="max">${H.maxHr(A0)}</b> (220 − 나이) 기준</p>
<div class="calc-sub" data-out="more" hidden><b>안정 심박수까지 넣으면</b><div class="fs-two"><div class="eat"><small>중강도</small><b class="num" data-out="mid"></b></div><div><small>고강도</small><b class="num" data-out="high"></b></div></div><p class="sub">여유 심박수(최대 − 안정)의 40~59%, 60~89%에 안정 심박수를 더한 값이에요. 운동 앱이 존2를 <b class="num" data-out="watch"></b>로 보여 준다면 60~70%를 여유 심박수에 곱한 것이라 위의 존2보다 높게 나옵니다.</p></div></div>
</form>`;
  const ages = [20, 30, 40, 50, 60, 70].map((a) => ({ cells: [`${a}세`, String(H.maxHr(a)), rg(H.zoneRange(a, 1)), rg(H.zoneRange(a, 2))], cls: a === A0 ? 'on' : '' }));
  write('/heart-rate/', shell({ url: '/heart-rate/', og: 'exercise', nav: 'exercise', modified: '2026-12-26', dark: true, scripts: ['/js/heart.js'],
    title: '존2 심박수 계산기 — 나이별 운동 심박수 존1~5 (220 − 나이)',
    desc: `나이를 넣으면 존2 심박수와 존1~5 범위가 나옵니다. 40세 존2는 분당 ${rg(z2)}회. 안정 심박수를 넣으면 여유 심박수로 본 중강도·고강도까지, 시계가 없을 때 10초 맥박과 말하기로 맞추는 법.`,
    body: `
${crumb([['/exercise/', '운동'], [null, '운동 심박수']])}
<h1 class="title">존2 심박수 계산기</h1>
${hform}
${section('나이별 존2', '분당 심박수', table(['나이', '최대', '존2', '존3'], ages))}
${ad()}
${section('숫자보다 말하기가 편할 때', null, `<div class="doc">
<p><b>말은 되는데 노래는 안 되면 중강도</b>입니다. 220 − 나이는 평균에서 나온 어림값이라 내 최대 심박수와 다를 수 있어요. 숫자는 존2인데 말이 끊기면 속도를 늦추세요.</p>
<p><b>심박수를 낮추는 약을 먹고 있다면</b> 운동해도 심박수가 덜 오릅니다. 이 표 대신 말하기로 맞추고, 강도는 담당 의사와 정하세요.</p>
<p><b>안정 심박수</b>는 가만히 쉬고 있을 때 1분 동안 뛰는 횟수입니다. 어른은 보통 60~100회예요.</p>
<p><b>가슴이 아프거나 평소와 다르게 숨이 차고 어지러우면</b> 바로 멈추고 진료를 받으세요. 심장병 같은 지병이 있거나 고강도 운동을 처음 한다면 시작 전에 의사와 상의하세요.</p>
</div>`)}
${section('이어서', null, list([{ href: '/exercise/', title: '운동별 소모 칼로리', sub: '걷기·달리기·자전거' }, { href: '/guide/exercise-intensity/', title: '운동 강도 읽는 법', sub: '중강도 주 150분은 어느 정도인가' }, { href: '/steps/', title: '걸음 수 계산', sub: '거리·시간·칼로리' }]))}
<p class="note">존 1~5는 최대 심박수의 50~60·60~70·70~80·80~90·90~100%로, ${SRC.cc}의 구분입니다. 중강도·고강도의 여유 심박수 비율과 말하기 기준은 ${SRC.kdca}, 안정 심박수 범위와 약에 관한 설명은 ${SRC.aha} 안내를 따랐습니다. 존의 경계는 기관과 운동 앱마다 조금씩 다릅니다. <a href="/method/">계산 기준 보기</a></p>` }));
}
