/* 반려동물 구역 — 강아지·고양이 나이 환산, 사료량, 예방접종 일정(+캘린더) */
import * as D from '../engine/dates.mjs';
import * as P from '../engine/pet.mjs';
import * as I from '../engine/ics.mjs';
import { num } from '../engine/fmt.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { DOG_LIFE } from '../data/own-notes.mjs';

export const DOG_YEARS = []; for (let y = 1; y <= 20; y++) DOG_YEARS.push(y);
export const CAT_YEARS = []; for (let y = 1; y <= 25; y++) CAT_YEARS.push(y);
export const DOG_KG = []; for (let k = 1; k <= 50; k++) DOG_KG.push(k);
export const CAT_KG = []; for (let k = 1; k <= 12; k++) CAT_KG.push(k);

export function buildPet(ctx) {
  const { write, shell, crumb, tiles, list, section, table, lead, ad, TODAY, OUT } = ctx;
  const wrapChips = (items) => `<div class="chips" style="flex-wrap:wrap;overflow:visible">${items.map((c) => c.on ? `<span class="chip on" style="min-width:0;padding:4px 9px">${c.label}</span>` : `<a class="chip" style="min-width:0;padding:4px 9px" href="${c.href}">${c.label}</a>`).join('')}</div>`;
  const NOTE = (s) => `<p class="note">${s} <a href="/method/">계산 기준 보기</a></p>`;
  const kindName = (k) => k === 'cat' ? '고양이' : '강아지';

  /* ---------- 나이 ---------- */
  const ageUrl = (kind, y) => `/pet/${kind}-age/${y}/`;
  /* 2026-12-26 화면 개편 — 크기는 버튼, 결과는 크게, 그 나이에 챙길 것을 바로 아래에 */
  const careList = (tips) => tips.map(([k, t]) => `<li><b>${k}</b><span>${t}</span></li>`).join('');
  const ageForm = (kind, y) => `<form class="quick live calc pt" data-live="petage" data-kind="${kind}">${kind === 'dog' ? `<div><select data-k="size" data-seg="tight" aria-label="크기"><option value="small">소형견</option><option value="medium">중형견</option><option value="large">대형견</option></select><p class="sub pt-kg" data-out="kg">다 자란 몸무게 10kg 미만</p></div>` : ''}
<div class="ye-grid g2"><div class="ye-f"><span>${kindName(kind)} 나이 (살)</span><div class="stepper"><button type="button" data-step="-1" aria-label="나이 줄이기">−</button><input data-k="y" type="text" inputmode="decimal" value="${y}" aria-label="${kindName(kind)} 나이"><button type="button" data-step="1" aria-label="나이 늘리기">+</button></div></div><label class="ye-f"><span>개월 (몰라도 돼요)</span><input data-k="mo" type="text" inputmode="numeric" value="" placeholder="0"></label></div>
<div class="res"><small data-out="who">사람 나이로</small><div class="res-big"><b data-out="human">${kind === 'cat' ? P.catAge(y) : P.dogAge(y, 'small')}세</b><span class="unit" data-out="stage">${P.petCare(kind, y).stage}</span></div><p data-out="next"></p></div>
<ul class="pt-care" data-out="care">${careList(P.petCare(kind, y).tips)}</ul></form>`;
  const ageTable = (kind, on, short) => { const Y = kind === 'dog' ? DOG_YEARS : CAT_YEARS; return `<div class="tbl" data-pet-tbl><table><thead><tr>${(kind === 'dog' ? ['나이', '소형견', '중형견', '대형견'] : ['나이', '사람 나이', '시기']).map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${Y.map((k) => `<tr data-y="${k}"${k === on ? ' class="on"' : ''}><td><a href="${ageUrl(kind, k)}">${k}살</a></td>${kind === 'dog' ? ['small', 'medium', 'large'].map((s) => `<td${k >= P.seniorAt('dog', s) ? ' class="sr"' : ''}>${P.dogAge(k, s)}세</td>`).join('') : `<td>${P.catAge(k)}세</td><td>${P.petStage('cat', k).split(' —')[0]}</td>`}</tr>`).join('')}</tbody></table></div>`; };
  const AVMA = '<a href="https://ebusiness.avma.org/files/ProductDownloads/mcm-client-brochures-senior-pets-2023.pdf" target="_blank" rel="noopener">미국수의사회(AVMA) 노령 반려동물 안내(2023)</a>';
  const seniorSec = (kind, all = true) => section(kind === 'dog' ? '노령견이 되면' : '노령묘가 되면', kind === 'dog' ? '소형견 10살 · 중형견 8살 · 대형견 7살 무렵부터' : '11살 무렵부터', `${all ? `<ul class="pt-care pt-box">${careList(P.SENIOR_CARE[kind])}</ul>` : ''}<div class="doc"><p><b>이런 변화가 보이면 병원에 가 보세요.</b> ${P.SENIOR_SIGNS}.</p></div><p class="note">${AVMA}를 바탕으로 정리했습니다. 품종과 건강 상태에 따라 다르니 검진 주기는 다니는 병원과 정하세요.</p>`);
  for (const kind of ['dog', 'cat']) {
    const YEARS = kind === 'dog' ? DOG_YEARS : CAT_YEARS;
    for (const y of YEARS) {
      const url = ageUrl(kind, y);
      const h = kind === 'dog' ? P.dogAge(y, 'small') : P.catAge(y);
      const hm = kind === 'dog' ? P.dogAge(y, 'medium') : null, hl = kind === 'dog' ? P.dogAge(y, 'large') : null;
      const title = kind === 'dog' ? `강아지 ${y}살은 사람 나이로 몇 살? — 소형견 ${h}세 · 중형견 ${hm}세 · 대형견 ${hl}세` : `고양이 ${y}살은 사람 나이로 몇 살? — 약 ${h}세 (${P.petStage('cat', y).split(' —')[0]})`;
      const desc = kind === 'dog' ? `강아지 ${y}살은 사람 나이로 소형견 ${h}세, 중형견 ${hm}세, 대형견 ${hl}세에 해당합니다(1살 15세, 2살 24세, 이후 크기별 4·5·6세씩). 소형견 기준 ${P.petStage('dog', y, 'small')}.` : `고양이 ${y}살은 사람 나이로 약 ${h}세입니다(1살 15세, 2살 24세, 이후 해마다 4세씩). ${P.petStage('cat', y)}.`;
      const body = `
${crumb([['/pet/', '반려동물'], [`/pet/${kind}-age/`, `${kindName(kind)} 나이`], [null, `${y}살`]])}
<h1 class="title">${kindName(kind)} ${y}살은 사람 나이로 몇 살?</h1>
<p class="meta">1살 = 15세 · 2살 = 24세 · 이후 ${kind === 'dog' ? '소형 4 · 중형 5 · 대형 6세씩' : '해마다 4세씩'}</p>
${kind === 'dog' ? `<div class="res avg2 avg3"><div><small>소형견</small><b>${h}<i>세</i></b></div><div><small>중형견</small><b>${hm}<i>세</i></b></div><div><small>대형견</small><b>${hl}<i>세</i></b></div></div>` : `<div class="res avg2"><div><small>사람 나이로</small><b>${h}<i>세</i></b></div><div><small>시기</small><b>${P.petStage('cat', y).split(' —')[0].replace(/ \(.*/, '')}</b></div></div>`}
<div class="ck-go">${y > 1 ? `<a href="${ageUrl(kind, y - 1)}">← ${y - 1}살</a>` : ''}${y < YEARS.length ? `<a href="${ageUrl(kind, y + 1)}">${y + 1}살 →</a>` : ''}</div>
${kind === 'dog' ? lead(y >= 3 ? `큰 개일수록 빨리 나이 들어요. 같은 ${y}살이라도 대형견은 소형견보다 사람 나이로 ${hl - h}세 많습니다.` : `두 살까지는 크기와 상관없이 사람 나이가 같아요. 세 살부터 큰 개가 더 빨리 나이 듭니다.`) : ''}
${section(`${y}살에 챙길 것`, kind === 'dog' ? '크기와 개월수를 고르면 바뀌어요' : '개월수까지 넣으면 더 정확해요', ageForm(kind, y))}
${ctx.own(url)}
${y >= P.seniorAt(kind, 'large') ? seniorSec(kind, false) : ''}
${section('나이별 표', kind === 'dog' ? '사람 나이 · 굵은 글씨는 노령기' : '사람 나이와 시기', ageTable(kind, y))}
${ad()}
${section('알아두면 좋은 것', null, `<div class="doc">
<p><b>"1년 = 7살"은 틀린 공식입니다.</b> ${kindName(kind)}는 첫 1~2년에 성장을 거의 끝내기 때문에 어릴 때는 훨씬 빨리, 그 뒤로는 천천히 나이를 먹습니다. 그래서 1살을 15세, 2살을 24세로 봅니다.</p>
${kind === 'dog' ? '<p><b>큰 개가 더 빨리 늙습니다.</b> 대형견은 7세부터 노령견 관리를 시작하고, 소형견은 10세 무렵부터입니다.</p><p><b>2019년 UCSD 연구</b>는 DNA 메틸화로 사람 나이 = 16 × ln(개 나이) + 31이라는 공식을 냈습니다(래브라도 기준). 1살이 31세, 4살이 53세로 어릴 때 더 가파릅니다. 위 표와 함께 참고로 보세요.</p>' : '<p><b>실내 고양이는 15~20년</b>을 삽니다. 11세부터 노령묘로 보고 신장·갑상선·치아 검진을 6개월마다 권합니다.</p>'}
</div>`)}
${section('이어서', null, list([{ href: `/pet/${kind}-food/`, title: `${kindName(kind)} 사료량 계산`, sub: '몸무게·상태별 하루 그램' }, { href: `/pet/${kind}-vaccine/`, title: `${kindName(kind)} 예방접종 일정`, sub: '생일로 날짜 · 캘린더 파일' }, { href: `/pet/${kind === 'dog' ? 'cat' : 'dog'}-age/`, title: `${kindName(kind === 'dog' ? 'cat' : 'dog')} 나이 환산`, sub: '' }]))}
${NOTE('미국수의사회(AVMA) 지침(중형견 기준 1살 15세·2살 24세·이후 해마다 5세)을 크기별 4·5·6세로 나눈 통용 공식입니다. 품종·건강 상태에 따라 다릅니다.')}`;
      write(url, shell({ url, title, desc, body, nav: 'pet', modified: ctx.own(url) ? '2027-01-02' : '2026-12-26', scripts: ['/js/engine.js', '/js/live.js'] }));
    }
    write(`/pet/${kind}-age/`, shell({ url: `/pet/${kind}-age/`, modified: '2026-12-26', title: kind === 'dog' ? '강아지 나이 계산기 — 소형견·중형견·대형견 사람 나이 표 (1~20살)' : '고양이 나이 계산기 — 사람 나이로 환산 (1~25살 표)', desc: kind === 'dog' ? `소형견 10살은 사람 나이로 ${P.dogAge(10, 'small')}세, 중형견은 ${P.dogAge(10, 'medium')}세, 대형견은 ${P.dogAge(10, 'large')}세입니다. 나이와 크기를 고르면 사람 나이와 그 나이에 챙길 검진·사료·생활이 나옵니다. 1~20살 표도 한눈에.` : `고양이 5살은 사람 나이로 ${P.catAge(5)}세, 10살은 ${P.catAge(10)}세, 15살은 ${P.catAge(15)}세입니다. 나이를 넣으면 그 나이에 챙길 검진·사료·생활까지 나옵니다. 1~25살 표와 노령묘 시기.`, nav: 'pet', scripts: ['/js/engine.js', '/js/live.js'], body: `
${crumb([['/pet/', '반려동물'], [null, `${kindName(kind)} 나이`]])}
<h1 class="title">${kindName(kind)} 나이 계산기</h1>
${ageForm(kind, 5)}
${section('나이별 한눈에', kind === 'dog' ? '사람 나이 · 굵은 글씨는 노령기 · 나이를 누르면 자세히' : '사람 나이와 시기 · 나이를 누르면 자세히', ageTable(kind, 5))}
${seniorSec(kind)}
${section('어떻게 계산하나요', null, kind === 'dog' ? `<div class="doc">
<p><b>첫돌은 15세, 두 살은 24세로 봅니다.</b> 세 살부터는 해마다 소형견 4세, 중형견 5세, 대형견 6세씩 더해요. 소형견 12살이면 24 + 4 × 10 = ${P.dogAge(12, 'small')}세입니다.</p>
<p><b>"1년은 7살"은 요즘 쓰지 않아요.</b> 첫 두 해에 거의 다 자라고, 그 뒤로는 몸집이 클수록 빨리 나이 들기 때문입니다.</p>
<p><b>크기는 다 자란 몸무게로 나눴어요.</b> 10kg 아래가 소형견, 10~25kg이 중형견, 25kg부터 대형견입니다.</p>
</div>` : `<div class="doc">
<p><b>첫돌은 15세, 두 살은 24세로 봅니다.</b> 세 살부터는 해마다 4세씩 더해요. 12살이면 24 + 4 × 10 = ${P.catAge(12)}세입니다.</p>
<p><b>20살이면 ${P.catAge(20)}세예요.</b> 몸집 차이가 크지 않아 강아지처럼 크기로 나누지 않습니다.</p>
</div>`)}
${ad()}
${section('이어서', null, list([{ href: `/pet/${kind}-food/`, title: `${kindName(kind)} 사료량`, sub: '몸무게별' }, { href: `/pet/${kind}-vaccine/`, title: `${kindName(kind)} 예방접종 일정`, sub: '캘린더 파일' }, { href: `/pet/${kind === 'dog' ? 'cat' : 'dog'}-age/`, title: `${kindName(kind === 'dog' ? 'cat' : 'dog')} 나이 환산`, sub: '사람 나이로' }]))}
${NOTE('미국수의사회(AVMA) 지침(중형견 기준 1살 15세·2살 24세·이후 해마다 5세)을 크기별 4·5·6세로 나눈 통용 공식입니다(고양이는 해마다 4세). 품종·건강 상태에 따라 다릅니다.')}` }));
  }

  /* ---------- 사료량 ---------- */
  const foodUrl = (kind, kg) => `/pet/${kind}-food/${kg}/`;
  const foodForm = (kind, kg) => { const F = kind === 'cat' ? P.CAT_FACTORS : P.DOG_FACTORS; return `<form class="quick live" data-live="petfood" data-kind="${kind}" style="margin-top:14px"><div class="live-head"><b>직접 계산</b><span>바꾸면 바로</span></div><div class="ye-grid"><div class="ye-f"><span>몸무게 (kg)</span><div class="stepper"><button type="button" data-step="-0.5" aria-label="몸무게 줄이기">−</button><input data-k="kg" type="text" inputmode="decimal" value="${kg}" aria-label="몸무게"><button type="button" data-step="0.5" aria-label="몸무게 늘리기">+</button></div></div><label class="ye-f" style="grid-column:1/-1;order:3"><span>어떤 상태인가요</span><select data-k="factor">${F.map((f) => `<option value="${f.key}">${f.label}</option>`).join('')}</select></label><label class="ye-f"><span>사료 열량 (kcal/100g)</span><input data-k="kcal" type="text" inputmode="numeric" value="${P.KCAL_PER_100G}"></label></div><div class="tiles"><div class="tile"><small>하루 사료</small><span class="num" data-out="grams"></span></div><div class="tile"><small>하루 열량 (DER)</small><span class="num" data-out="der"></span></div><div class="tile"><small>한 끼 (하루 2번 / 3번)</small><span class="num" data-out="meal"></span></div></div></form>`; };
  for (const kind of ['dog', 'cat']) {
    const KGS = kind === 'dog' ? DOG_KG : CAT_KG, F = kind === 'cat' ? P.CAT_FACTORS : P.DOG_FACTORS;
    for (const kg of KGS) {
      const url = foodUrl(kind, kg), r = P.petFood(kind, kg, 'neutered');
      const title = `${kindName(kind)} ${kg}kg 하루 사료량 — 약 ${r.grams}g (${num(r.der)}kcal · 중성화 ${kind === 'cat' ? '성묘' : '성견'} 기준), 상태별 표`;
      const desc = `몸무게 ${kg}kg ${kindName(kind)}의 하루 사료량은 중성화 ${kind === 'cat' ? '성묘' : '성견'} 기준 약 ${r.grams}g(${num(r.der)}kcal, 사료 100g당 ${P.KCAL_PER_100G}kcal)입니다. 기초 열량 RER ${num(r.rer)}kcal에 상태 계수를 곱해 계산합니다. ${kind === 'cat' ? '아기 고양이' : '강아지'}·노령·감량 중 표.`;
      const body = `
${crumb([['/pet/', '반려동물'], [`/pet/${kind}-food/`, `${kindName(kind)} 사료량`], [null, `${kg}kg`]])}
<h1 class="title">${kindName(kind)} ${kg}kg 하루 사료량</h1>
<p class="meta">사료 100g에 ${P.KCAL_PER_100G}kcal인 건사료로 셈했어요</p>
${foodForm(kind, kg)}
${lead(`몸무게 ${kg}kg ${kindName(kind)}가 가만히 있어도 쓰는 기초 열량(RER)은 ${num(r.rer)}kcal이고, 중성화한 성체는 여기에 계수 ${r.factor.f}를 곱한 <b>${num(r.der)}kcal</b>, 사료로는 하루 약 <b>${r.grams}g</b>(두 끼면 ${r.perMeal2}g씩)입니다. 사료 봉지의 100g당 열량이 다르면 위 계산기에 넣으세요.`)}
${section('상태별 하루 사료량', `${kg}kg · 100g당 ${P.KCAL_PER_100G}kcal`, table(['상태', '계수', '하루 열량', '사료'], F.map((f) => { const x = P.petFood(kind, kg, f.key); return { cells: [f.label, `×${f.f}`, `${num(x.der)}kcal`, `${x.grams}g`], cls: f.key === 'neutered' ? 'on' : '' }; })))}
${ad()}
${section('몸무게별', '중성화 성체', wrapChips(KGS.map((k) => ({ label: `${k}kg`, href: foodUrl(kind, k), on: k === kg }))))}
${section('알아두면 좋은 것', null, `<div class="doc">
<p><b>봉지 뒷면 급여표보다 이 계산이 보통 적게 나옵니다.</b> 급여표는 활동량 많은 개체 기준이라 실내 반려동물은 10~20% 과식하기 쉽습니다. 계산값에서 시작해 2주마다 몸무게를 재고 조절하세요.</p>
<p><b>갈비뼈가 만져지되 보이지 않으면 적정 체형(BCS 4~5/9)</b>입니다. 살이 찌면 "실내·살찌기 쉬움" 계수로, 빼야 하면 "체중 감량 중" 계수로 바꿉니다.</p>
<p><b>간식은 하루 열량의 10% 이내.</b> 간식을 주면 그만큼 사료를 빼세요. 사료 열량은 봉지의 "대사에너지(ME) kcal/kg"을 10으로 나누면 100g당 값입니다(3,700kcal/kg → 370).</p>
</div>`)}
${section('이어서', null, list([{ href: `/pet/${kind}-age/`, title: `${kindName(kind)} 나이 환산`, sub: '사람 나이로' }, { href: `/pet/${kind}-vaccine/`, title: `${kindName(kind)} 예방접종 일정`, sub: '캘린더 파일' }, { href: '/food/', title: '사람 음식 칼로리', sub: `치킨 한 조각은 ${kindName(kind)}에게 너무 많습니다` }]))}
${NOTE('RER·DER 계산은 WSAVA 영양 가이드라인의 일반 공식이며 계수는 개체·품종·질환에 따라 수의사가 조정합니다.')}`;
      write(url, shell({ url, title, desc, body, nav: 'pet', scripts: ['/js/engine.js', '/js/live.js'] }));
    }
    write(`/pet/${kind}-food/`, shell({ url: `/pet/${kind}-food/`, modified: '2026-11-11', title: `${kindName(kind)} 사료량 계산기 — 몸무게·상태별 하루 급여량 (g·kcal)`, desc: `${kindName(kind)} 몸무게와 상태(중성화·${kind === 'cat' ? '아기 고양이' : '강아지'}·노령·감량)를 넣으면 하루 열량과 사료 그램이 나옵니다. RER 70×kg^0.75 공식, ${kind === 'dog' ? '1~50' : '1~12'}kg 표.`, nav: 'pet', scripts: ['/js/engine.js', '/js/live.js'], body: `
${crumb([['/pet/', '반려동물'], [null, `${kindName(kind)} 사료량`]])}
<h1 class="title">${kindName(kind)} 하루 사료량</h1>
<p class="meta">몸무게와 상태만 고르면 하루 몇 g인지</p>
${foodForm(kind, kind === 'dog' ? 5 : 4)}
${lead(`몸무게를 누르면 상태별 하루 사료량 표가 나옵니다. 기본값은 사료 100g당 ${P.KCAL_PER_100G}kcal(건사료 평균)이며 봉지의 열량으로 바꿔 넣으면 정확해집니다.`)}
${(() => { const kg0 = kind === 'dog' ? 5 : 4, a = P.petFood(kind, kg0, 'neutered'), b = P.petFood(kind, kg0, 'inactive'), adult = kind === 'cat' ? '성묘' : '성견'; return section('계산 예시', `${kg0}kg 중성화한 ${adult}`, `<div class="doc"><ol><li>기초 열량(RER) = 70 × ${kg0}<sup>0.75</sup> = <b>${num(a.rer)}kcal</b></li><li>하루 열량 = ${num(a.rer)} × ${a.factor.f} = <b>${num(a.der)}kcal</b></li><li>사료 = ${num(a.der)} ÷ ${P.KCAL_PER_100G} × 100 = <b>${a.grams}g</b> (하루 두 번이면 한 끼 ${a.perMeal2}g)</li></ol><p>실내에서만 지내 살이 찌는 편이면 더 낮은 계수 ×${b.factor.f}을 씁니다. 하루 ${num(b.der)}kcal, 사료 ${b.grams}g으로 ${a.grams - b.grams}g 줄어듭니다.</p></div>`) + section('사료 열량이 다르면', `${kg0}kg 중성화한 ${adult} · 하루 ${num(a.der)}kcal`, table(['봉지의 100g당 열량', '하루 사료', '한 끼 (2번)'], [330, 350, 370, 390, 410].map((k) => { const x = P.petFood(kind, kg0, 'neutered', k); return { cells: [`${k}kcal`, `${x.grams}g`, `${x.perMeal2}g`], cls: k === P.KCAL_PER_100G ? 'on' : '' }; })) + `<p class="sub" style="margin-top:8px">같은 열량을 채우는 데 드는 양이라, 열량이 높은 사료일수록 적게 줍니다. 봉지에 "대사에너지(ME) 3,700kcal/kg"처럼 적혀 있으면 10으로 나눈 370이 100g당 값입니다.</p>`); })()}
${section('몸무게별 (중성화 성체)', 'kcal · g', table(['몸무게', '하루 열량', '사료'], KGS.map((k) => { const x = P.petFood(kind, k, 'neutered'); return { cells: [`<a href="${foodUrl(kind, k)}">${k}kg</a>`, `${num(x.der)}kcal`, `${x.grams}g`] }; })))}
${(() => { const kg0 = kind === 'dog' ? 5 : 4, F = kind === 'cat' ? P.CAT_FACTORS : P.DOG_FACTORS; return section('상태에 따라 달라지는 양', `${kg0}kg 기준 · 같은 몸무게라도 중성화·나이·활동량에 따라 필요한 열량이 다릅니다`, table(['상태', '계수', '하루 열량', '사료'], F.map((f) => { const x = P.petFood(kind, kg0, f.key); return { cells: [f.label, `×${f.f}`, `${num(x.der)}kcal`, `${x.grams}g`] }; }))); })()}
${ad()}
${section('자주 묻는 것', null, `<div class="doc">
<p><b>사료 봉지의 급여표보다 적게 나와요.</b> 봉지 급여표는 활동량이 많은 기준으로 넉넉하게 잡는 경우가 많습니다. 실내에서 지내고 중성화했다면 이 계산이 더 가깝습니다. 2~3주 먹이며 몸무게를 재고 10%씩 늘리거나 줄이세요.</p>
<p><b>간식은 얼마나 줘도 되나요?</b> 하루 열량의 10% 안쪽이 흔히 쓰는 기준입니다. 간식을 준 날은 그만큼 사료를 덜어 주세요.</p>
<p><b>하루 몇 번에 나눠 주나요?</b> ${kind === 'dog' ? '성견은 하루 2번이 보통이고, 어린 강아지는 3~4번으로 나눠 줍니다.' : '고양이는 조금씩 여러 번 먹는 습성이 있어 하루 양을 정해 두고 2~4번에 나눠 주면 좋습니다.'} 위의 '한 끼' 칸에서 바로 볼 수 있습니다.</p>
<p><b>살이 쪘는지 어떻게 아나요?</b> 손으로 옆구리를 쓸었을 때 갈비뼈가 살짝 만져지고, 위에서 봤을 때 허리가 잘록하면 알맞은 체형입니다. 갈비뼈가 잘 안 만져지면 양을 줄일 때입니다.</p>
${kind === 'cat' ? '<p><b>굶겨서 빼면 안 되나요?</b> 안 됩니다. 살찐 고양이가 며칠 먹지 않으면 목숨이 위험한 지방간이 올 수 있습니다. 감량은 수의사와 정해 천천히 하고, 밥을 끊으면 기다려 보지 말고 병원에 전화하세요.</p>' : ''}
<p><b>주면 안 되는 음식은요?</b> 초콜릿, 포도·건포도, 양파·마늘, 마카다미아, 자일리톨(무설탕 껌·사탕), 술, 익히지 않은 빵 반죽입니다.${kind === 'cat' ? ' 고양이가 있는 집에는 백합도 두지 마세요.' : ''} 먹었다면 증상이 없어도 바로 동물병원에 전화하세요.</p>
</div>`)}
${section('이어서', null, list([{ href: `/pet/${kind}-age/`, title: `${kindName(kind)} 나이 환산`, sub: '사람 나이로' }, { href: `/pet/${kind}-vaccine/`, title: `${kindName(kind)} 예방접종 일정`, sub: '생일로 날짜 · 캘린더 파일' }, { href: `/pet/${kind === 'dog' ? 'cat' : 'dog'}-food/`, title: `${kindName(kind === 'dog' ? 'cat' : 'dog')} 사료량`, sub: '몸무게·상태별' }]))}
${NOTE('RER = 70 × 몸무게(kg)^0.75 와 상태 계수는 세계소동물수의사회(WSAVA) 영양 가이드라인의 일반 공식입니다. 계수는 개체·품종·질환에 따라 수의사가 조정하며, 2~3주마다 몸무게를 재고 양을 맞추세요.')}` }));
  }

  /* ---------- 예방접종 (생일별, 최근 1년) ---------- */
  const vacUrl = (kind, dt) => `/pet/${kind}-vaccine/${D.iso(dt)}/`;
  const vacForm = (kind, dt) => `<form class="quick live calc c2" data-live="petvac" data-kind="${kind}" style="margin-top:14px"><label class="ye-f"><span>${kindName(kind)} 생일</span><input data-k="birth" type="date" value="${D.iso(dt)}"></label><div class="res" aria-live="polite"><small>다음 접종</small><div class="res-big"><b data-out="next"></b></div><p data-out="age"></p></div><dl class="c2-r"><div><dt>심장사상충 예방 시작</dt><dd data-out="hw"></dd></div></dl><div class="live-foot"><a data-out="link" href="/pet/${kind}-vaccine/">일정 표 →</a><a data-out="ics" href="/pet/${kind}-vaccine/">캘린더 파일(.ics) 받기 →</a></div></form>`;
  const dates = []; for (let k = 365; k >= 0; k--) dates.push(D.addDays(TODAY, -k));
  for (const kind of ['dog', 'cat']) {
    for (const birth of dates) {
      const url = vacUrl(kind, birth), vac = P.petVaccineDates(kind, birth);
      const rows = []; for (const v of vac) for (const ds of v.doses) rows.push({ dt: ds.date, cells: [v.name, ds.label, D.fmt(ds.date), `<a href="${I.gcalUrl(`🐾 ${v.name} ${ds.label}`, ds.date, '동물병원 일반 일정 · 실제 접종은 수의사와 상의', `https://bodyzip.com${url}`)}" target="_blank" rel="noopener" title="구글 캘린더에 추가">＋</a>`], past: ds.date < TODAY, name: v.name, label: ds.label });
      rows.sort((a, b) => a.dt - b.dt);
      const nextDose = rows.find((r) => r.dt >= TODAY);
      const ageDays = D.diffDays(birth, TODAY), weeks = Math.floor(ageDays / 7);
      fs.mkdirSync(path.join(OUT, url), { recursive: true }); fs.writeFileSync(path.join(OUT, url, 'vaccines.ics'), I.petIcs(kind, birth, { now: TODAY }));
      const title = `${D.fmt(birth)}생 ${kindName(kind)} 예방접종 일정 — 오늘 ${weeks}주, 다음 ${nextDose ? `${nextDose.name.startsWith('연간') ? '' : '접종 '}${nextDose.name.split(' (')[0]} ${D.fmtShort(nextDose.dt)}` : '연간 추가 접종'}`;
      const desc = `${D.fmt(birth)}에 태어난 ${kindName(kind)}는 ${D.fmtShort(TODAY)} 기준 생후 ${weeks}주(${num(ageDays)}일)입니다. ${kind === 'dog' ? '종합백신 5회·코로나·켄넬코프·인플루엔자·광견병' : '종합백신 3회·백혈병·광견병'} 날짜와 심장사상충 예방 시작일, 연간 추가 접종. 캘린더 파일로 저장.`;
      const body = `
${crumb([['/pet/', '반려동물'], [`/pet/${kind}-vaccine/`, `${kindName(kind)} 예방접종`], [null, D.fmt(birth)]])}
<h1 class="title">${D.fmt(birth)}생 ${kindName(kind)}</h1>
<p class="meta">${D.fmtShort(TODAY)} 기준 생후 ${weeks}주 · 국내 동물병원 일반 일정 · 실제 일정은 수의사와 상의</p>
${vacForm(kind, birth)}
${lead(`${D.fmt(birth)}에 태어난 ${kindName(kind)}는 오늘 생후 <b>${weeks}주</b>입니다. ${kind === 'dog' ? '종합백신은 6주부터 2주 간격으로 5회, 광견병은 16주에 맞고' : '종합백신은 8주부터 3주 간격으로 3회, 광견병은 16주에 맞고'} 심장사상충 예방약은 ${D.fmtShort(P.heartwormStart(birth))}(8주)부터 매달 먹이거나 바릅니다. 아래 표를 캘린더 파일로 받으면 하루 전 알림이 옵니다.`)}
${section('접종 일정', '지난 접종은 흐리게 · ＋는 구글 캘린더에 하나씩', `<div class="tbl"><table><thead><tr><th>백신</th><th>시기</th><th>날짜</th><th>캘린더</th></tr></thead><tbody>${rows.map((r) => `<tr${r.past ? ' style="color:var(--ghost)"' : ''}>${r.cells.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`)}
<div class="cal-box">
  <div class="cal-head"><b>캘린더에 한 번에 넣기</b><span>접종 · 심장사상충 매달 · 연간 추가 접종 · 중성화 상담</span></div>
  ${nextDose ? `<p class="cal-next">다음 접종 <b>${nextDose.name.split(' (')[0]} ${nextDose.label}</b> · ${D.fmt(nextDose.dt)} (${D.diffDays(TODAY, nextDose.dt) === 0 ? '오늘' : `D-${D.diffDays(TODAY, nextDose.dt)}`})</p>` : ''}
  <div class="btn-row"><a class="btn" href="${url}vaccines.ics">캘린더 파일 받기 (.ics)</a></div>
  <p class="cal-how"><b>아이폰</b> 파일을 열면 캘린더에 "모두 추가" · <b>안드로이드</b> 내려받은 파일을 구글 캘린더 앱으로 열기 · <b>PC</b> calendar.google.com ▸ 설정 ▸ 가져오기.</p>
</div>
${ad()}
${section('알아두면 좋은 것', null, `<div class="doc">
<p><b>접종 뒤 2~3일은 목욕·산책을 쉬고</b> 얼굴 붓기·구토·무기력이 보이면 바로 병원에 연락하세요. 접종 당일은 병원 근처에서 30분 정도 기다렸다 가는 것이 안전합니다.</p>
<p><b>산책은 기초 접종이 끝난 뒤</b>(${kind === 'dog' ? '보통 16주 접종 후 1~2주' : '실내 고양이는 외출 없이도 접종 필요'}). 그 전에는 안고 나가 바깥 소리와 냄새에 익숙해지게 합니다.</p>
<p><b>심장사상충·외부기생충 예방약은 평생 매달.</b> 국내 수의사들은 모기가 없는 겨울에도 거르지 말라고 권합니다. 중성화는 ${kind === 'dog' ? '6개월(대형견은 성장이 끝난 뒤)' : '5개월'} 무렵 상담합니다.</p>
</div>`)}
${section('이어서', null, list([{ href: `/pet/${kind}-food/`, title: `${kindName(kind)} 사료량`, sub: '몸무게별' }, { href: `/pet/${kind}-age/`, title: `${kindName(kind)} 나이 환산`, sub: '사람 나이로' }, { href: '/baby/', title: '아기 예방접종 일정', sub: '사람 아기는 이쪽' }]))}
<p class="note">국내 동물병원에서 흔히 쓰는 일정을 정리한 참고 자료입니다. 백신 종류·간격은 병원과 지역, 동물의 건강 상태에 따라 다르며 수의사의 판단이 우선합니다.</p>`;
      /* 생일별 접종 페이지(강아지·고양이 732장)는 날짜만 다른 부가 페이지라 검색에서 뺀다(2026-09-13) — 허브 /pet/*-vaccine/ 는 색인 */
      write(url, shell({ url, title, desc, body, nav: 'pet', noindex: true, scripts: ['/js/engine.js', '/js/live.js'] }));
    }
    const byMonth = {};
    for (const dt of dates) { const k = `${dt.getUTCFullYear()}년 ${dt.getUTCMonth() + 1}월`; (byMonth[k] = byMonth[k] || []).push(dt); }
    write(`/pet/${kind}-vaccine/`, shell({ url: `/pet/${kind}-vaccine/`, title: `${kindName(kind)} 예방접종 시기 계산기 — 생일로 날짜 · 캘린더 파일 · 심장사상충`, desc: `${kindName(kind)} 생년월일을 넣으면 ${kind === 'dog' ? '종합백신·코로나·켄넬코프·인플루엔자·광견병' : '종합백신·백혈병·광견병'} 접종 날짜와 심장사상충 예방 시작일, 연간 추가 접종이 나오고 캘린더 파일(.ics)로 저장할 수 있습니다.`, nav: 'pet', scripts: ['/js/engine.js', '/js/live.js'], body: `
${crumb([['/pet/', '반려동물'], [null, `${kindName(kind)} 예방접종`]])}
<h1 class="title">${kindName(kind)} 예방접종 일정</h1>
<p class="meta">생일로 · ${kind === 'dog' ? '6주부터 2주 간격 5회' : '8주부터 3주 간격 3회'} · 광견병 16주 · 연간 추가 접종 · 캘린더 파일</p>
${vacForm(kind, D.addDays(TODAY, -60))}
${lead(`생일을 넣으면 접종 날짜와 다음 접종, 심장사상충 예방 시작일이 나오고 캘린더 파일로 받을 수 있습니다. 최근 1년 안에 태어났다면 아래에서 생일을 눌러 전체 표를 보세요.`)}
${section('표준 일정', null, table(['백신', '시기'], (kind === 'dog' ? P.DOG_VACCINES : P.CAT_VACCINES).map((v) => ({ cells: [v.name, v.weeks.map((w) => `${w}주`).join(' · ') + (v.yearly ? ' · 이후 매년' : '')] }))) + '<p class="note">세계소동물수의사회(WSAVA) 2024년 지침은 종합백신의 마지막 접종을 16주나 그 뒤에 하라고 권합니다. 어미에게 받은 항체가 남아 있으면 백신이 잘 듣지 않기 때문입니다. 표대로 14주에 끝난다면 16주 이후에 한 번 더 맞을지, 항체가 검사를 할지 병원에서 물어보세요.</p>')}
${Object.entries(byMonth).map(([k, l]) => section(k, null, `<div class="chips" style="flex-wrap:wrap;overflow:visible">${l.map((dt) => `<a class="chip" style="min-width:0;padding:4px 8px" href="${vacUrl(kind, dt)}">${dt.getUTCDate()}일</a>`).join('')}</div>`)).join('\n')}
${ad()}` }));
  }

  /* ---------- 반려 인덱스 ---------- */
  write('/pet/', shell({ url: '/pet/', modified: '2027-01-02', title: '반려동물 계산 사전 — 강아지·고양이 나이 환산, 사료량, 예방접종 일정과 캘린더', desc: '강아지·고양이 나이를 사람 나이로, 몸무게별 하루 사료량, 생일로 예방접종·심장사상충 날짜를 계산하고 캘린더 파일로 저장합니다.', nav: 'pet', body: `
${crumb([['/', '홈'], [null, '반려동물']])}
<h1 class="title">반려동물</h1>
<p class="meta">나이 · 사료량 · 예방접종 · 출산일 · 초콜릿</p>
${lead(`강아지 5살은 사람 ${P.dogAge(5, 'small')}세, 5kg 강아지(중성화)의 하루 사료는 약 ${P.petFood('dog', 5, 'neutered').grams}g. 생일을 넣으면 예방접종 날짜가 나오고 캘린더에 한 번에 넣을 수 있습니다.`)}
${section('강아지', null, `<div class="dict">
<a href="/pet/dog-age/"><b>강아지 나이</b><span>5살 → 소형견 <span class="num">${P.dogAge(5, 'small')}</span>세 · 대형견 ${P.dogAge(5, 'large')}세</span></a>
<a href="/pet/dog-food/"><b>강아지 사료량</b><span>5kg 중성화 → 하루 <span class="num">${P.petFood('dog', 5, 'neutered').grams}</span>g</span></a>
<a href="/pet/dog-vaccine/"><b>강아지 예방접종</b><span>6·8·10·12·14주 종합백신 · 16주 광견병 · 캘린더 파일</span></a>
<a href="/pet/dog-pregnancy/"><b>강아지 출산일</b><span>교배한 날 → 63일 뒤 · 고양이도 돼요</span></a>
<a href="/pet/chocolate/"><b>초콜릿을 먹었을 때</b><span>몸무게와 먹은 양 → 얼마나 위험한지</span></a>
</div>`)}
${section('고양이', null, `<div class="dict">
<a href="/pet/cat-age/"><b>고양이 나이</b><span>5살 → 사람 <span class="num">${P.catAge(5)}</span>세</span></a>
<a href="/pet/cat-food/"><b>고양이 사료량</b><span>4kg 중성화 → 하루 <span class="num">${P.petFood('cat', 4, 'neutered').grams}</span>g</span></a>
<a href="/pet/cat-vaccine/"><b>고양이 예방접종</b><span>8·11·14주 종합백신 · 16주 광견병 · 캘린더 파일</span></a>
</div>`)}
${section('강아지와 고양이, 다른 점', null, table(['', '강아지', '고양이'], [['첫돌은 사람 나이로', '15세', '15세'], ['10살은 사람 나이로', `소형 ${P.dogAge(10, 'small')}세 · 대형 ${P.dogAge(10, 'large')}세`, `${P.catAge(10)}세`], ['노령기 시작', '소형 10살 · 중형 8살 · 대형 7살', '11살'], ['3kg일 때 하루 사료 (중성화)', `${P.petFood('dog', 3, 'neutered').grams}g`, `${P.petFood('cat', 3, 'neutered').grams}g`], ['종합백신 1차', '6주', '8주']].map((c) => ({ cells: c }))))}
${section('몇 살까지 살까', '그 나이를 맞은 개가 평균 더 산 시간', table(['나이', '평균 남은 시간'], DOG_LIFE.rows.filter((x) => [8, 10, 12, 14, 16].includes(x[0])).map((x) => ({ cells: [`${x[0]}살`, `${x[2].toFixed(1)}년`] }))) + `<div class="doc"><p>개의 평균 수명은 11.2년이지만, 나이를 먹을수록 남은 시간은 생각만큼 빨리 줄지 않습니다. <a href="/pet/dog-age/9/">9살</a>, <a href="/pet/dog-age/12/">12살</a>, <a href="/pet/dog-age/20/">20살</a>은 따로 자세히 적었어요.</p></div><p class="note"><a href="https://doi.org/10.1038/s41598-022-10341-6" target="_blank" rel="noopener">영국 동물병원 기록으로 만든 개 생명표(Scientific Reports, 2022)</a>입니다. 크기와 품종을 나누지 않은 평균이에요.</p>`)}
${ad()}
<p class="note">환산표·급여 공식·접종 일정은 일반적인 기준이며 품종·건강 상태에 따라 수의사가 조정합니다.</p>` }));
}
