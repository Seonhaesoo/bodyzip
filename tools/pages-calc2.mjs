/* 2026-12-27 새 계산기 쪽 — 칸과 셈은 engine/calc2.mjs, 여기는 제목·설명·읽을거리만. 새 계산기는 PAGES 와 tools-list.mjs 에 한 줄씩 더한다 */
import * as C from '../engine/calc2.mjs';
import * as KD from '../engine/kids.mjs';
import { TOOLS } from './tools-list.mjs';

const A = (h, t) => `<a href="${h}" target="_blank" rel="noopener">${t}</a>`;
const LAW = 'https://www.law.go.kr/법령/병역판정신체검사등검사규칙';
const GOSI = A('https://www.law.go.kr/LSW/flDownload.do?flSeq=160753137', '건강검진 실시기준(보건복지부고시 제2026-6호)');
const PHQ = A('https://www.phqscreeners.com/select-screener', 'PHQ Screeners 한국어판');
const T = (head, rows) => ({ head, rows });

export const PAGES = [
  { key: 'pace', url: '/pace/', nav: 'exercise', og: 'exercise', h1: '러닝 페이스 계산기', title: '러닝 페이스 계산기 — 10km·하프·풀코스 예상 기록, 러닝머신 속도', desc: '페이스를 넣으면 5km·10km·하프·풀코스 완주 시간이, 목표 시간을 넣으면 1km 페이스가 나옵니다. 러닝머신 속도와 구간별 통과 시간, 다른 거리 예상 기록까지.',
    meta: '페이스와 완주 시간을 서로 바꿔요', more: [
      { h: '페이스와 러닝머신 속도', t: T(['1km에', '시속', '10km', '하프', '풀'], [240, 270, 300, 330, 360, 390, 420, 480].map((s) => [C.hms(s), `${(3600 / s).toFixed(1)}km`, C.hms(s * 10), C.hms(s * 21.0975), C.hms(s * 42.195)])) },
      { h: '처음이라면', p: ['옆 사람과 말할 수 있는 빠르기로 시작하세요. 1km에 7~8분이면 충분해요.', '대회에서는 처음 2km를 목표보다 10초쯤 느리게 뛰면 뒤가 편해요.'] }],
    src: '다른 거리 예상 기록은 Riegel(1981)의 식(기록 × 거리 비율의 1.06제곱)입니다. 풀코스는 긴 거리 연습이 모자라면 이보다 늦어집니다.' },
  { key: 'rm', url: '/1rm/', nav: 'exercise', og: 'exercise', h1: '1RM 계산기', title: '1RM 계산기 — 벤치프레스·스쿼트·데드리프트 최대 중량과 % 무게표', desc: '든 무게와 횟수를 넣으면 한 번 들 수 있는 최대 무게(1RM)와 60~95% 운동 무게가 나옵니다. 벤치프레스, 스쿼트, 데드리프트 모두 쓸 수 있습니다.',
    meta: '벤치프레스·스쿼트·데드리프트 모두', more: [
      { h: '100kg을 목표로 하면', t: T(['몇 번 들면', '이 무게로'], [1, 3, 5, 8, 10].map((r) => [`${r}회`, `${Math.round(100 / (C.oneRm(100, r) / 100) * 10) / 10}kg`])) },
      { h: '3대 중량은', p: ['세 운동의 1RM을 더한 값이에요. 하나씩 넣어 보고 더하세요.', '혼자 있을 때 최대 무게를 직접 들어 보지 마세요. 다섯 번쯤 드는 무게로 셈하는 편이 안전해요.'] }],
    src: 'Epley(1985)와 Brzycki(1993) 공식의 평균입니다. 운동 무게는 2.5kg 단위로 맞췄습니다.' },
  { key: 'period', url: '/period/', nav: 'preg', og: 'preg', h1: '생리 예정일 계산기', title: '생리주기 계산기 — 다음 생리 예정일 6개월치, 배란일·가임기까지', desc: '마지막 생리 시작일과 주기를 넣으면 다음 생리 예정일을 여섯 번까지 한 번에 보여 줍니다. 배란 예상일과 가임기, 며칠 늦었는지도 함께 나옵니다.',
    meta: '여행·시험 날짜와 겹치는지 미리 보세요', more: [
      { h: '내 주기 세는 법', p: ['생리를 <b>시작한 날부터 다음 생리를 시작하기 전날까지</b>가 한 주기예요. 끝난 날부터 세지 않아요.', '석 달쯤 적어서 가운데값을 넣으면 더 잘 맞아요.'] },
      { h: '늦어질 때', p: ['잠이 모자라거나 살이 갑자기 빠지거나 많이 힘들면 며칠씩 밀려요.', '일주일 넘게 늦으면 임신 테스트를 해 보고, 석 달 넘게 없으면 산부인과에 가 보세요.'] }],
    src: '배란은 다음 생리 14일 전, 가임기는 배란 5일 전부터 다음 날까지로 셈합니다. 어림한 날짜라 피임에는 쓸 수 없습니다.' },
  { key: 'ivf', url: '/due-date/ivf/', nav: 'preg', og: 'preg', later: true, h1: '시험관 출산예정일 계산기', title: '시험관 출산예정일 계산기 — 이식일로 임신 주수 (3일·5일 배양)', desc: '배아를 이식한 날과 배양 일수를 넣으면 출산예정일과 오늘 임신 주수, 피검사와 주요 검사 날짜가 나옵니다. 5일 배아는 이식일에서 261일, 3일 배아는 263일 뒤입니다.',
    meta: '신선·냉동 이식 모두 같아요', more: [
      { h: '이식한 날은 임신 몇 주일까', t: T(['배아', '이식한 날', '예정일까지'], [['3일 배양', '2주 3일', '263일'], ['5일 배양', '2주 5일', '261일'], ['6일 배양', '2주 6일', '260일']]) },
      { h: '자연임신과 왜 다른가요', p: ['시험관은 수정된 날을 정확히 알아요. 그래서 마지막 생리일이 아니라 이식한 날로 세는 편이 맞아요.'] }],
    src: `미국산부인과학회 위원회 의견 700호(2017)의 계산입니다. ${A('https://pubmed.ncbi.nlm.nih.gov/28426621/', '원문 정보')}. 검사 날짜는 병원마다 다르니 병원이 정한 날을 따르세요.` },
  { key: 'corrected', url: '/baby/corrected/', nav: 'baby', og: 'baby', h1: '교정 나이 계산기', title: '교정연령 계산기 — 이른둥이 교정 개월수 (태어난 날·주수로)', desc: '태어난 날과 태어난 주수를 넣으면 이른둥이(미숙아)의 교정 나이가 개월과 일로 나옵니다. 성장·발달은 교정 나이로, 예방접종은 태어난 날로 보는 까닭도 적었습니다.',
    meta: '37주 전에 태어난 아기', more: [
      { h: '무엇을 어떤 나이로 볼까', t: T(['', '보는 나이'], [['키·몸무게 백분위', '교정 나이'], ['뒤집기·앉기·걷기', '교정 나이'], ['이유식 시작', '교정 나이를 보며 병원과'], ['예방접종', '태어난 날'], ['100일·돌잔치', '태어난 날']]) },
      { h: '언제까지 쓰나요', p: ['보통 <b>두 돌까지</b> 써요. 그 뒤에는 대부분 또래를 따라잡아 실제 나이로 봐요.'] }],
    src: `교정 나이 = 태어난 지 지난 날 − (40주 − 태어난 주수). ${A('https://www.healthychildren.org/English/ages-stages/baby/preemie/Pages/Corrected-Age-For-Preemies.aspx', '미국소아과학회 안내')}를 따랐습니다.` },
  { key: 'blood', url: '/blood-type/', nav: 'baby', og: 'baby', h1: '혈액형 계산기', title: '혈액형 계산기 — 부모 혈액형으로 아이 혈액형, 나올 수 없는 혈액형 표', desc: '아빠와 엄마 혈액형을 고르면 아이에게 나올 수 있는 혈액형과 나올 수 없는 혈액형이 바로 나옵니다. Rh 혈액형과 부모 조합 전체 표도 있습니다.',
    meta: '엄마 아빠 혈액형만 고르세요', more: [
      { h: '부모 혈액형 조합표', t: T(['부모', '나올 수 있어요', '나오지 않아요'], [['A', 'A'], ['A', 'B'], ['A', 'O'], ['A', 'AB'], ['B', 'B'], ['B', 'O'], ['B', 'AB'], ['O', 'O'], ['O', 'AB'], ['AB', 'AB']].map(([a, b]) => { const c = C.childTypes(a, b); return [`${a} · ${b}`, c.join(', '), ['A', 'B', 'O', 'AB'].filter((t) => !c.includes(t)).join(', ') || '없음']; })) },
      { h: '표와 다르게 나왔다면', p: ['먼저 혈액형을 다시 검사해 보세요. 신생아 때 잰 결과는 틀릴 수 있어요.', '드물게 cis-AB처럼 표와 다르게 물려주는 혈액형도 있어요. 혈액형만으로 친자인지 알 수는 없어요.'] }],
    src: 'ABO와 Rh(D) 유전 규칙으로 셈했습니다. Rh−는 부모가 모두 가지고 있어야 아이에게 나타납니다.' },
  { key: 'waist', url: '/waist/', nav: 'bmi', og: 'bmi', h1: '허리둘레 계산기', title: '허리둘레 기준 계산기 — 남자 90cm·여자 85cm, 복부비만과 인치 환산', desc: '허리둘레와 키를 넣으면 복부비만인지, 기준까지 몇 cm 남았는지, 키에 견준 비율(0.5)까지 나옵니다. 바지 인치 환산표와 바르게 재는 법도 있습니다.',
    meta: '남자 90cm · 여자 85cm부터 복부비만', more: [
      { h: '이렇게 재세요', p: ['두 발을 조금 벌리고 서서 숨을 편하게 내쉬어요.', '<b>갈비뼈 맨 아래와 골반 맨 위의 가운데</b>에 줄자를 둘러요. 배꼽이나 바지 허리선이 아니에요.', '살이 눌리지 않게 재요.'] },
      { h: '바지 인치로 보면', t: T(['인치', 'cm', '남자', '여자'], [26, 28, 30, 32, 33, 34, 35, 36, 38, 40].map((i) => { const c = Math.round(i * 25.4) / 10; return [`${i}인치`, `${c}cm`, c >= 90 ? '복부비만' : '기준 안', c >= 85 ? '복부비만' : '기준 안']; })) , note: '바지에 적힌 인치는 실제 허리보다 작을 때가 많아요. 줄자로 재는 것이 맞아요.' }],
    src: `복부비만 기준은 ${A('https://general.kosso.or.kr/html/user/core/view/reaction/main/kosso/inc/data/guideline2022_vol8.pdf', '대한비만학회 비만 진료지침 2022')}, 허리 ÷ 키(0.5부터 조금 높음, 0.6부터 높음)는 ${A('https://www.nice.org.uk/guidance/ng246', '영국 NICE 지침 NG246')}입니다.` },
  { key: 'a1c', url: '/a1c/', nav: 'checkup', og: 'checkup', h1: '당화혈색소 계산기', title: '당화혈색소 정상수치 — 평균 혈당 변환 계산기와 5.7·6.5 기준', desc: '당화혈색소(%)를 넣으면 지난 두세 달 평균 혈당(mg/dL)과 정상·당뇨 전단계·당뇨병 범위가 나옵니다. 정상은 5.6%까지, 전단계는 5.7~6.4%, 당뇨병은 6.5%부터입니다.',
    meta: '정상은 5.6%까지', more: [
      { h: '공복혈당과 무엇이 다른가요', p: ['공복혈당은 <b>그날 아침</b>의 값, 당화혈색소는 <b>지난 두세 달</b>의 평균이에요. 그래서 검사 전날 굶어도 거의 바뀌지 않아요.', '빈혈이 있거나 최근에 피를 많이 흘렸으면 실제와 다르게 나올 수 있어요.'] },
      { h: '얼마나 자주 재나요', p: ['정상이면 건강검진 때, 전단계면 1년에 한 번, 당뇨병이면 보통 3~6개월마다 재요.'] }],
    src: `평균 혈당 = 28.7 × 당화혈색소 − 46.7 (${A('https://professional.diabetes.org/glucose_calc', '미국당뇨병학회')}). 기준은 대한당뇨병학회 2025 당뇨병 진료지침입니다.` },
  { key: 'egfr', url: '/egfr/', nav: 'checkup', og: 'checkup', h1: '신장 수치 계산기', title: '크레아티닌 정상수치와 사구체여과율(eGFR) 계산기 — 신장 단계', desc: '건강검진 결과표의 크레아티닌과 나이, 성별을 넣으면 사구체여과율(eGFR)과 콩팥 기능 단계(G1~G5)가 나옵니다. 60 아래면 다시 확인할 수치입니다.',
    meta: '검진 결과표의 크레아티닌을 넣으세요', more: [
      { h: '크레아티닌이 뭔가요', p: ['근육에서 나오는 찌꺼기예요. 콩팥이 잘 거르면 피에 조금만 남아요.', '근육이 많으면 높게, 적으면 낮게 나와요. 그래서 나이와 성별을 함께 넣어 봐요.'] },
      { h: '결과표와 조금 다를 때', p: ['국가건강검진은 2009년 식을 쓰고, 이 계산기는 2021년에 고쳐진 식을 써요. 몇 점 차이는 자연스러워요.', '한 번 낮게 나왔다고 콩팥병은 아니에요. <b>석 달 넘게</b> 이어지는지를 봐요.'] }],
    src: `${A('https://www.kidney.org/ckd-epi-creatinine-equation-2021', 'CKD-EPI 2021 식(미국신장재단)')}과 KDIGO 단계입니다. 검진 기준(크레아티닌 1.5 이하, 여과율 60 이상)은 ${GOSI}.` },
  { key: 'anemia', url: '/anemia/', nav: 'checkup', og: 'checkup', h1: '빈혈 수치 계산기', title: '헤모글로빈(혈색소) 정상수치 — 남자·여자·임산부·아이 빈혈 기준', desc: '혈색소(헤모글로빈) 수치를 넣으면 빈혈 범위인지 바로 나옵니다. 남자 13, 여자 12, 임신 초기·후기 11, 임신 중기 10.5g/dL 등 세계보건기구 2024년 기준입니다.',
    meta: '남자 13 · 여자 12 · 임신 중 10.5~11', more: [
      { h: '건강검진 결과표에서는', t: T(['', '정상', '경계', '질환 의심'], [['남자', '13.0~16.5', '12.0~12.9', '12.0 미만'], ['여자', '12.0~15.5', '10.0~11.9', '10.0 미만']]) },
      { h: '철분을 잘 먹으려면', p: ['붉은 고기, 조개, 시금치에 많아요. 귤이나 피망처럼 비타민 C가 든 것과 함께 먹으면 더 잘 흡수돼요.', '커피와 녹차는 밥 먹고 한 시간 뒤에 마시세요.'] }],
    src: `빈혈 기준은 ${A('https://www.who.int/publications/i/item/9789240088542', '세계보건기구 2024년 지침')}, 검진 판정은 ${GOSI}입니다.` },
  { key: 'mil', url: '/military-bmi/', nav: 'bmi', og: 'bmi', h1: '병역 신체등급 계산기', title: '신검 몸무게 등급 계산기 — 키·몸무게로 현역·공익(4급) 기준 BMI', desc: '키와 몸무게를 넣으면 병역판정검사(신검)에서 몇 급인지 나옵니다. 2024년 2월부터 BMI 15 미만이거나 40 이상이면 4급 보충역입니다. 키별 몸무게 표도 있습니다.',
    meta: '2024년 2월에 바뀐 뒤 그대로인 지금 기준', more: [
      { h: '키별 4급 몸무게', t: T(['키', '이보다 가벼우면 4급', '이 몸무게부터 4급'], [160, 165, 170, 175, 180, 185, 190].map((h) => { const m = (h / 100) ** 2, up = (b) => (Math.ceil(b * m * 10 - 1e-9) / 10).toFixed(1); return [`${h}cm`, `${up(15)}kg`, `${up(40)}kg`]; })) },
      { h: '키만으로 정해지는 등급', t: T(['키', '등급'], [['140cm까지', '6급 (병역면제)'], ['140.1~145.9cm', '5급 (전시근로역)'], ['146~158.9cm', '4급 (보충역)'], ['204cm부터', '4급 (보충역)']]) },
      { h: '검사 때 알아 둘 것', p: ['맨발로 키를 재요. 소수 둘째 자리부터는 버려요.', '일부러 살을 찌우거나 뺀 것으로 보이면 다시 재요. 병역을 피하려고 몸을 상하게 하면 처벌받아요.', '몸무게 때문에 4급이 나와도 원하면 현역으로 갈 수 있어요.'] }],
    src: `${A(LAW, '병역판정 신체검사 등 검사규칙')} 별표 2(국방부령 제1139호, 2024년 2월 1일 시행)를 옮겼습니다. 마지막 등급은 병무청 판정을 따릅니다.` },
  { key: 'drug', url: '/obesity-drug/', nav: 'bmi', og: 'bmi', h1: '비만약 처방 기준 계산기', title: '위고비·마운자로 처방 기준 — BMI 30, 27 계산기와 용량 늘리는 순서', desc: '키와 몸무게를 넣으면 위고비·마운자로 허가 기준(BMI 30 이상, 또는 27 이상이면서 관련 질환)에 들어가는지 나옵니다. 식약처 허가사항의 주차별 용량표도 정리했습니다.',
    meta: '식약처 허가 기준 · 처방은 의사가 정해요', noDyn: true, more: [
      { h: '용량은 이렇게 늘려요', t: T(['언제', '위고비', '마운자로'], [['1~4주', '0.25mg', '2.5mg'], ['5~8주', '0.5mg', '5mg'], ['9~12주', '1mg', '모자라면 7.5mg'], ['13~16주', '1.7mg', '모자라면 10mg'], ['그 뒤', '2.4mg', '가장 많아도 15mg']]), note: '둘 다 일주일에 한 번 맞는 주사예요. 마운자로는 5mg에 머물러도 되고, 늘릴 때는 한 용량을 4주 넘게 쓴 다음 올려요.' },
      { h: '청소년은', p: ['위고비는 만 12세부터 허가돼 있어요. 어른 BMI 30에 해당하고 몸무게가 60kg을 넘어야 해요.', '마운자로는 살 빼는 약으로는 어른만 쓸 수 있어요.'] },
      { h: '꼭 알아 두세요', p: ['처방전 없이 사고파는 것은 불법이고, 가짜일 수 있어요.', '속이 메스껍거나 토하는 일이 흔해요. 배가 심하게 아프면 바로 병원에 가세요.', '끊으면 몸무게가 다시 늘기 쉬워 먹는 것과 운동을 함께 바꿔야 해요.'] }],
    src: `식약처 허가사항입니다. ${A('https://nedrug.mfds.go.kr/pbp/CCBBB01/getItemDetail?itemSeq=202301387', '위고비프리필드펜')} · ${A('https://nedrug.mfds.go.kr/pbp/CCBBB01/getItemDetail?itemSeq=202301984', '마운자로프리필드펜')} (2026년 12월에 확인). 특정 약을 권하는 글이 아니며, 제약사나 병원에서 돈을 받지 않았습니다.` },
  { key: 'protein', url: '/protein/', nav: 'bmr', og: 'bmr', h1: '단백질 계산기', title: '하루 단백질 섭취량 계산기 — 몸무게별 권장량, 달걀·닭가슴살로 몇 개', desc: '몸무게를 넣으면 하루에 먹을 단백질 g과 한 끼 분량, 달걀·닭가슴살·두부로 얼마인지 나옵니다. 2025 한국인 영양소 섭취기준 나이별 권장량 표도 있습니다.',
    meta: '운동을 하거나 65세가 넘었으면 더 필요해요', more: [
      { h: '나이별 하루 권장량', t: T(['나이', '남자', '여자'], [...C.PROTEIN_KIDS, ...C.PROTEIN].map(([a, m, f]) => [a, `${m}g`, `${f}g`])), note: '임신 중기에는 10g, 후기에는 30g, 수유 중에는 25g을 더해요.' },
      { h: '한 번에 몰아 먹지 않기', p: ['세 끼에 나눠 먹는 편이 근육에 좋아요. 아침에 달걀 두 개나 우유 한 컵을 더해 보세요.'] }],
    src: `나이별 권장량은 ${A('https://www.kns.or.kr/data/FileRoom/2025123102020340340.pdf', '2025 한국인 영양소 섭취기준')}, 보통은 몸무게 1kg에 0.91g입니다. 근력 운동은 국제스포츠영양학회(2017)의 1.4~2.0g, 65세 이상은 PROT-AGE 연구(2013)의 1.0~1.2g입니다. 음식 속 단백질은 어림값입니다.` },
  { key: 'obesity', url: '/kids/obesity/', nav: 'baby', og: 'kids', h1: '소아 비만도 계산기', title: '소아비만 계산기 — 우리 아이 비만도, 나이별 과체중·비만 BMI 기준표', desc: '아이 생일과 키, 몸무게를 넣으면 저체중·정상·과체중·비만 가운데 어디인지, 이 키에 맞는 몸무게는 몇 kg인지 나옵니다. 질병관리청 2017 성장도표 만 3~18세 기준.',
    meta: '만 3~18세 · 어른 BMI 기준과 달라요', more: [
      { h: '나이별 BMI 기준', t: T(['나이', '남 과체중', '남 비만', '여 과체중', '여 비만'], [4, 6, 8, 10, 12, 14, 16, 18].map((y) => [`만 ${y}세`, ...['m', 'f'].flatMap((s) => [1.0364, 1.6449].map((z, i) => { const x = KD.kidsRound(KD.kidsValue('bmi', s, y * 12, z)); return Math.min(25, x).toFixed(1); }))])), note: '이 숫자부터예요. BMI가 25를 넘으면 나이와 상관없이 비만으로 봐요.' },
      { h: '집에서 먼저 할 것', p: ['음료수와 주스를 물이나 우유로 바꾸세요.', '하루 한 시간은 밖에서 뛰어놀게 하고, 화면 보는 시간을 줄여요.', '아이 혼자가 아니라 온 가족이 같이 바꿔야 오래가요.'] }],
    src: `질병관리청·대한소아청소년과학회 ${A('https://knhanes.kdca.go.kr/', '2017 소아청소년 성장도표')}의 BMI 백분위입니다(5 미만 저체중, 85부터 과체중, 95부터 비만).` },
  { key: 'dogpreg', url: '/pet/dog-pregnancy/', nav: 'pet', og: 'pet', h1: '강아지·고양이 출산일 계산기', title: '강아지 임신기간 계산기 — 교배일로 출산예정일, 고양이도', desc: '교배한 날을 넣으면 강아지·고양이 출산 예상일과 초음파, 먹이, 출산 준비 날짜가 나옵니다. 강아지는 보통 63일, 58~72일 사이에 낳습니다.',
    meta: '강아지 63일 · 고양이 65일 안팎', more: [
      { h: '곧 낳을 신호', p: ['강아지는 낳기 8~24시간 전에 체온이 36.7~37.8℃로 떨어져요. 마지막 주에는 아침저녁으로 재 보세요.', '바닥을 긁고, 밥을 안 먹고, 숨이 가빠져요.'] },
      { h: '바로 병원에 갈 때', p: ['세게 힘을 주는데 30분이 넘도록 새끼가 안 나올 때', '새끼 사이가 두 시간 넘게 벌어질 때', '초록색이나 피 섞인 물이 나오는데 새끼가 없을 때'] }],
    src: `교배한 날과 임신이 된 날은 며칠 다를 수 있어 범위로 보세요. ${A('https://www.merckvetmanual.com/management-and-nutrition/management-of-reproduction-dogs-and-cats/whelping-and-queening-in-dogs-and-cats', '머크 수의학 매뉴얼')}과 ${A('https://pmc.ncbi.nlm.nih.gov/articles/PMC7103129', '고양이 임신 연구 정리')}를 보았습니다.` },
  { key: 'choco', url: '/pet/chocolate/', nav: 'pet', og: 'pet', h1: '강아지가 초콜릿을 먹었어요', title: '강아지 초콜릿 치사량 계산기 — 몸무게별 위험한 양과 대처법', desc: '강아지 몸무게와 초콜릿 종류, 먹은 양을 넣으면 얼마나 위험한지 바로 나옵니다. 밀크·다크·코코아 가루별 위험한 양과 병원에 알려 줄 것을 정리했습니다.',
    meta: '걱정되면 계산보다 전화가 먼저예요', noDyn: true, more: [
      { h: '5kg 강아지라면', t: T(['종류', '증상이 나올 양', '심장이 위험한 양'], C.CHOCO.slice(0, 4).map(([, n, m]) => [n, `${Math.round(100 / m)}g부터`, `${Math.round(200 / m)}g부터`])), note: '색이 진할수록 위험해요. 화이트 초콜릿에는 거의 없지만 기름이 많아 배탈이 날 수 있어요.' },
      { h: '함께 조심할 것', p: ['포도와 건포도, 양파와 마늘, 자일리톨 껌은 적은 양도 위험해요. 먹었다면 바로 병원에 전화하세요.'] }],
    src: `초콜릿 1g에 든 양과 증상이 나오는 양은 ${A('https://www.merckvetmanual.com/toxicology/food-hazards/chocolate-toxicosis-in-animals', '머크 수의학 매뉴얼')}입니다(몸무게 1kg에 20mg부터 가벼운 증상, 40~50mg 심장, 60mg 경련).` },
  { key: 'hcg', url: '/hcg/', nav: 'preg', og: 'preg', noDyn: true, h1: '임신 피검사 수치 계산기', title: '피검사 수치 더블링 계산기 — hCG가 두 배 되는 시간, 이틀 뒤 예상', desc: '임신 초기 피검사(hCG) 수치 두 개와 사이 시간을 넣으면 두 배가 되는 시간과 이틀 뒤 예상 수치가 나옵니다. 처음 수치에 따라 이틀에 최소 33~49% 느는 것을 봅니다.',
    meta: '1차와 2차 수치를 넣으세요', more: [
      { h: '이틀에 이만큼은 늘어요', t: T(['처음 수치', '가장 느려도'], [['1,500보다 낮음', '49%'], ['1,500~3,000', '40%'], ['3,000보다 높음', '33%']]), note: '정상 임신 100명 가운데 99명은 이보다 빨리 늘어요. 꼭 두 배가 되지 않아도 괜찮아요.' },
      { h: '알아 둘 것', p: ['같은 병원에서 잰 수치끼리 비교하세요. 검사 기계마다 숫자가 달라요.', '한 번 잰 숫자가 높고 낮은 것은 큰 뜻이 없어요. 사람마다 아주 달라요.', '배가 한쪽만 몹시 아프거나, 피가 많이 나거나, 어지러우면 숫자와 상관없이 바로 병원에 가세요.'] }],
    src: `늘어나는 폭은 ${A('https://www.aafp.org/pubs/afp/issues/2019/0201/p166.html', '미국가정의학회 임신 초기 출혈 안내(2019)')}입니다.` },
  { key: 'bone', url: '/bone-density/', nav: 'checkup', og: 'checkup', h1: '골밀도 T점수 보기', title: '골밀도 수치 T-score 보는 법 — 골다공증 −2.5, 골감소증 −1.0 기준', desc: '골밀도 검사 결과지의 T점수를 넣으면 정상, 골감소증, 골다공증 가운데 어디인지 나옵니다. T점수와 Z점수의 다른 점, 무료로 검사받는 나이도 정리했습니다.',
    meta: '결과지의 T-score를 그대로 넣으세요', more: [
      { h: 'T점수와 Z점수', t: T(['', '누구와 견주나', '누가 보나'], [['T점수', '뼈가 가장 튼튼한 젊은 사람', '폐경한 여성, 50세부터 남성'], ['Z점수', '같은 나이, 같은 성별', '폐경 전 여성, 젊은 남성, 아이']]) },
      { h: '무료로 재는 나이', p: ['국가건강검진에서 <b>54세·60세·66세 여성</b>은 골밀도 검사를 그냥 받을 수 있어요.'] },
      { h: '뼈를 지키려면', p: ['빠르게 걷기처럼 발에 무게가 실리는 운동과 근력 운동을 하세요.', '우유·멸치·두부로 칼슘을 챙기고, 하루 10~20분 햇볕을 쬐세요.', '집 안에서 넘어지지 않게 욕실 바닥과 문턱을 살피세요.'] }],
    src: `기준은 ${A('https://health.kdca.go.kr/healthinfo/biz/health/gnrlzHealthInfo/gnrlzHealthInfo/gnrlzHealthInfoView.do?cntnts_sn=1738', '질병관리청 국가건강정보포털 골다공증')}(세계보건기구 기준), 검진 나이는 ${A('https://www.korea.kr/news/reporterView.do?newsId=148939799', '대한민국 정책브리핑')}입니다.` },
  { key: 'homa', url: '/homa-ir/', nav: 'checkup', og: 'checkup', h1: '인슐린 저항성 계산기', title: '인슐린 저항성 계산기 HOMA-IR — 공복혈당과 공복 인슐린으로', desc: '공복혈당과 공복 인슐린을 넣으면 인슐린 저항성 지수(HOMA-IR)가 바로 나옵니다. 한국 어른 연구에서 나온 기준 2.34와 견주어 보고, 낮추는 방법도 볼 수 있습니다.',
    meta: '공복 인슐린은 병원에서 따로 재 달라고 해야 해요', more: [
      { h: '이게 뭔가요', p: ['인슐린은 피 속 당을 몸 곳곳으로 넣어 주는 일을 해요. 잘 듣지 않으면 몸이 인슐린을 더 많이 만들어요.', '그래서 <b>혈당은 정상인데 인슐린만 높은</b> 때를 먼저 찾아낼 수 있어요.'] },
      { h: '낮추려면', p: ['밥 먹고 10~15분 걸으세요.', '일주일에 두 번은 근력 운동을 하세요. 근육이 당을 가장 많이 써요.', '허리둘레를 줄이고, 단 음료를 끊으세요.'] }],
    src: `HOMA-IR = 공복혈당(mg/dL) × 공복 인슐린(μU/mL) ÷ 405. 2.34는 당뇨병이 없는 한국 어른 연구(Lee 등, 2006)에서 나온 값이고 나라가 정한 기준은 아닙니다. 연구마다 2.2~3.2로 다릅니다.` },
  { key: 'fib', url: '/fib-4/', nav: 'checkup', og: 'checkup', h1: '간 섬유화 FIB-4 계산기', title: 'FIB-4 계산기 — 간수치와 혈소판으로 보는 간 섬유화 (지방간·간경화)', desc: '나이와 AST, ALT, 혈소판을 넣으면 간이 굳었을 가능성을 보는 FIB-4 지수가 나옵니다. 1.3 미만은 낮음, 2.67 초과는 높음이며 65세부터는 2.0으로 봅니다.',
    meta: '지방간이 있다면 한번 넣어 보세요', more: [
      { h: '숫자는 어디에 있나요', p: ['AST와 ALT는 건강검진 결과표에 있어요. 혈소판은 병원 피검사(CBC)의 PLT예요.', '혈소판이 230,000이라고 적혀 있으면 <b>230</b>을 넣으세요.'] },
      { h: '왜 보나요', p: ['간은 굳어 가도 아프지 않아요. 간수치가 정상이어도 섬유화가 있을 수 있어요.', '낮은 구간이면 보통 1~3년 뒤에 다시 보고, 높으면 초음파나 탄력도 검사로 확인해요.'] }],
    src: `FIB-4 = 나이 × AST ÷ (혈소판 × √ALT). 구간은 ${A('https://doi.org/10.3350/cmh.2024.0506', '대한간학회 비침습 간섬유화 검사 지침(2024)')}과 ${A('https://aasld.org/liver-fellow-network/core-series/clinical-pearls/spare-me-jab-noninvasive-assessment-patients-masld', '미국간학회 안내')}를 보았습니다.` },
  { key: 'ksleep', url: '/kids/sleep/', nav: 'baby', og: 'kids', h1: '아이 잠 시간 계산기', title: '아기·어린이 수면시간 — 나이별 권장 시간과 재우는 시각 계산기', desc: '아이 나이와 밤잠, 낮잠 시간을 넣으면 충분히 자는지, 몇 시간 모자란지, 몇 시에 재우면 되는지 나옵니다. 4개월부터 18세까지 나이별 권장 수면시간표도 있습니다.',
    meta: '낮잠까지 더한 하루 시간으로 봐요', more: [
      { h: '나이별 권장 시간', t: T(['나이', '하루 (낮잠 포함)', '아침 7시에 깨려면'], C.KSLEEP.map((g) => [g[1], `${g[2]}~${g[3]}시간`, ['낮잠에 따라', '낮잠에 따라', '저녁 6~9시', '저녁 7~10시', '밤 9~11시'][['i', 't', 'p', 's', 'h'].indexOf(g[0])]])), note: '4개월이 안 된 아기는 아기마다 아주 달라 정해진 시간이 없어요.' },
      { h: '잘 재우려면', p: ['날마다 같은 순서로 재우세요. 씻기, 책 읽기, 불 끄기면 충분해요.', '자기 한 시간 전에는 화면을 끄세요.', '주말에도 일어나는 시각은 한 시간 넘게 바꾸지 마세요.'] }],
    src: `미국수면의학회 권고(2016)입니다. ${A('https://pmc.ncbi.nlm.nih.gov/articles/PMC4877308/', '원문')} · ${A('https://www.cdc.gov/sleep/about/', '미국 질병통제예방센터')}` },
  { key: 'phq', url: '/depression-test/', nav: 'all', og: 'checkup', noDyn: true, h1: '우울증 자가검사 (PHQ-9)', title: '우울증 테스트 — PHQ-9 자가진단 9문항, 바로 나오는 점수와 뜻', desc: '지난 2주를 떠올리며 아홉 가지 질문에 답하면 점수와 뜻이 바로 나옵니다. 국가건강검진에서 쓰는 우울증 선별검사(PHQ-9)이며, 답은 어디에도 저장되지 않습니다.',
    meta: '지난 2주 동안 이런 문제로 얼마나 자주 힘들었나요? · 답은 저장하지 않아요', opts: ['전혀 없음', '며칠 동안', '7일 이상', '거의 매일'], more: [
      { h: '점수 보는 법', t: T(['점수', '뜻'], [['0~4점', '우울 증상이 거의 없음'], ['5~9점', '가벼운 우울 증상'], ['10~19점', '중간 정도 우울 증상 의심'], ['20점부터', '심한 우울 증상 의심']]), note: '아홉 번째 질문에 하루라도 해당되면 점수와 상관없이 도움을 받아야 해요.' },
      { h: '어디로 가면 되나요', p: ['정신건강의학과에 가도 되고, 시·군·구 <b>정신건강복지센터</b>는 무료로 상담해 줘요. 1577-0199로 걸면 가까운 곳으로 이어져요.', '20~34세는 2년마다, 그 뒤로는 10년에 한 번 국가건강검진에서도 이 검사를 받을 수 있어요.'] }],
    src: `문항은 ${PHQ}, 점수 구간은 ${GOSI}입니다. 병을 진단하는 검사가 아니라 상담이 필요한지 살피는 검사입니다.` },
  { key: 'gad', url: '/anxiety-test/', nav: 'all', og: 'checkup', noDyn: true, h1: '불안 자가검사 (GAD-7)', title: '불안장애 테스트 — GAD-7 자가진단 7문항, 점수와 뜻', desc: '지난 2주를 떠올리며 일곱 가지 질문에 답하면 불안 점수와 뜻이 바로 나옵니다. 병원에서도 쓰는 GAD-7 검사이며, 답은 어디에도 저장되지 않습니다.',
    meta: '지난 2주 동안 이런 문제로 얼마나 자주 힘들었나요? · 답은 저장하지 않아요', opts: ['전혀 없음', '며칠 동안', '절반 이상', '거의 매일'], more: [
      { h: '점수 보는 법', t: T(['점수', '뜻'], [['0~4점', '불안이 거의 없음'], ['5~9점', '가벼운 불안'], ['10~14점', '중간 정도 불안'], ['15점부터', '심한 불안']]), note: '10점부터는 상담을 받아 보라고 권해요.' },
      { h: '갑자기 숨이 막히고 무서울 때', p: ['4초 들이마시고 6초 내쉬기를 5분쯤 해 보세요.', '가슴이 조이듯 아프거나 팔이 저리면 심장 문제일 수 있으니 119에 전화하세요.'] }],
    src: `문항은 ${PHQ}, 점수 구간은 이 검사를 만든 연구진의 안내서입니다. 병을 진단하는 검사가 아닙니다.` },
];

const num = (k, v, name, mode = 'decimal') => `<input data-k="${k}" type="text" inputmode="${mode}" value="${v}" aria-label="${name}" autocomplete="off">`;
export function form(p, today) {
  const c = C.CALCS[p.key], vals = {};
  const parts = c.fields.map(([k, name, kind, def, x, more]) => {
    vals[k] = kind === 'date' ? C.isoOf(C.plus(today, def)) : def;
    if (kind === 'ans') return `<fieldset class="qz"><legend><i>${k.slice(1)}</i>${name}</legend><div class="qa">${p.opts.map((t, i) => `<label><input type="radio" name="${k}" value="${i}"><span>${t}</span></label>`).join('')}</div></fieldset>`;
    const show = (Array.isArray(x) || typeof x === 'number' ? more : x) || {}, hide = show.show && vals[show.show[0]] !== show.show[1];
    const wide = kind === 'seg' || kind === 'sel' || kind === 'date';
    const inner = kind === 'seg' || kind === 'sel' ? `<select data-k="${k}"${kind === 'seg' ? ' data-seg="tight"' : ''} aria-label="${name}">${x.map(([v, t]) => `<option value="${v}"${v === def ? ' selected' : ''}>${t}</option>`).join('')}</select>` : kind === 'date' ? `<input data-k="${k}" type="date" value="${vals[k]}"${p.later ? ' data-later' : ''} aria-label="${name}">` : kind === 'step' ? `<div class="stepper"><button type="button" data-step="-${x}" aria-label="${name} 줄이기">−</button>${num(k, def, name)}<button type="button" data-step="${x}" aria-label="${name} 늘리기">+</button></div>` : num(k, def, name, 'decimal');
    return `<div class="ye-f${wide ? ' full' : ''}"${hide ? ' hidden' : ''}><span>${name}</span>${inner}</div>`;
  });
  const out = C.draw(c.run(C.readVals(p.key, (k) => vals[k]), today, KD));
  return c.quiz ? `<form class="quick live calc c2 c2-q" data-c2="${p.key}">${parts.join('')}<div data-out="c2" aria-live="polite">${out}</div><button type="button" class="lnk" data-again>처음부터 다시</button></form>` : `<form class="quick live calc c2" data-c2="${p.key}"><div class="ye-grid g2">${parts.join('')}</div><div data-out="c2" aria-live="polite">${out}</div></form>`;
}
export function buildCalc2(ctx) {
  const { write, shell, crumb, section, TODAY } = ctx;
  const tbl = (t) => `<div class="tbl c2-x"><table><thead><tr>${t.head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${t.rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  for (const p of PAGES) {
    const me = TOOLS.find((t) => t.url === p.url), grp = TOOLS.filter((t) => t.group === me.group), gi = grp.indexOf(me), near = [...grp.slice(gi + 1), ...grp.slice(0, gi)].slice(0, 6);
    const body = `
${crumb([['/', '홈'], ['/all/#' + me.group, { body: '몸무게·체형', eat: '먹기', move: '운동', preg: '임신', baby: '아기·아이', check: '검진·건강', life: '마음·생활', pet: '반려동물' }[me.group]], [null, me.name]])}
<h1 class="title">${p.h1}</h1>
<p class="meta">${p.meta}</p>
${form(p, TODAY)}
${p.more.map((m) => section(m.h, null, `${m.t ? tbl(m.t) : ''}${m.p ? `<ul class="c2-l">${m.p.map((x) => `<li>${x}</li>`).join('')}</ul>` : ''}${m.note ? `<p class="sub">${m.note}</p>` : ''}`)).join('\n')}
${section('비슷한 계산기', null, `<div class="tls">${near.slice(0, near.length & ~1).map((t) => `<a class="tl" href="${t.url}"><i aria-hidden="true">${t.icon}</i><span><b>${t.name}</b><small>${t.sub}</small></span></a>`).join('')}</div>`)}
<p class="note">${p.src} 참고용이며 진단이나 치료를 대신하지 않습니다.</p>`;
    write(p.url, shell({ url: p.url, nav: p.nav, og: p.og, modified: '2026-12-27', title: p.title, desc: p.desc, body, noDyn: p.noDyn, dynMid: 1, scripts: [...(C.CALCS[p.key].kids ? ['/js/engine.js'] : []), '/js/calc2.js'] }));
  }
}
