/* 바디집 — 페이지 스크립트 (정적 사이트)
 * 1) 스마트 검색: "키 170 몸무게 65", "치킨 칼로리", "출산예정일 3월 5일", "아기 2025-01-31" → 알맞은 페이지
 * 2) 빠른 찾기 폼, 변형 토글, 복사 버튼 */
(function () {
  var G = window.BODYZIP_GRID || {};
  function nearest(arr, v) { if (!arr || !arr.length) return v; return arr.reduce(function (a, b) { return Math.abs(b - v) < Math.abs(a - v) ? b : a; }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  /* 이름·별칭 가운데 가장 긴 것이 검색어에 들어 있는 항목 — 같은 길이면 앞 항목 */
  function best(items, t) {
    var hit = null, len = 0;
    (items || []).forEach(function (it) { (it.ks || []).forEach(function (k) { if (k && t.indexOf(k) >= 0 && k.length > len) { hit = it; len = k.length; } }); });
    return hit;
  }

  function parseSmart(s) {
    var t = (s || '').replace(/\s+/g, ' ').trim().toLowerCase();
    if (!t) return null;
    var nums = (t.match(/\d+(?:\.\d+)?/g) || []).map(Number);
    // 날짜: 3월 5일 / 3/5 / 2025-01-31
    var ymd = t.match(/(20\d\d)[-./년\s]+(\d{1,2})[-./월\s]+(\d{1,2})/);
    var md = t.match(/(\d{1,2})\s*월\s*(\d{1,2})\s*일?/) || t.match(/(?:^|\s)(\d{1,2})\/(\d{1,2})(?:\s|$)/);
    if (/오늘\s*먹은|칼로리\s*담|담기|식단\s*기록|하루\s*칼로리\s*계산/.test(t)) return { href: '/today/', label: '오늘 먹은 칼로리 담기' };
    if (/체중\s*기록|몸무게\s*기록|체중\s*그래프|다이어트\s*기록/.test(t)) return { href: '/weight/', label: '체중 기록 그래프' };
    // 새 계산기 (2026-12-27) — 숫자를 함께 쳐도 바로 간다
    var neo = [[/(햄버거|버거).*(순위|비교)/, '/food/burger-rank/', '햄버거 칼로리 순위'], [/카페.*(순위|비교|음료)|메가커피|컴포즈|스타벅스|빽다방/, '/food/cafe-rank/', '카페 음료 칼로리 순위'], [/라면.*순위|순위.*라면|라면\s*(비교|종류)/, '/food/ramen-rank/', '라면 칼로리 순위'], [/과자.*(순위|비교)/, '/food/snack-rank/', '과자 칼로리 순위'], [/아이스크림.*(순위|비교)/, '/food/icecream-rank/', '아이스크림 칼로리 순위'], [/음료.*(순위|비교)/, '/food/drink-rank/', '음료수 칼로리 순위'], [/타바타|인터벌|타이머|플랭크/, '/timer/', '타바타 타이머'], [/체력\s*(등급|검사|테스트|인증)|국민체력|윗몸|멀리\s*뛰기|유연성/, '/fitness-test/', '내 체력 등급'], [/반응\s*속도|순발력|반사\s*신경/, '/reaction/', '반응속도 테스트'], [/고주파|청력|귀\s*나이|가청/, '/hearing/', '고주파 듣기 테스트'], [/골격근|근감소|근육량|인바디\s*근육|smi/i, '/muscle/', '골격근지수 · 근감소증'], [/맥박|안정\s*(시)?\s*심박|정상\s*심박|빈맥|서맥/, '/pulse/', '정상 맥박'], [/니코틴|담배\s*중독|흡연\s*(검사|테스트)/, '/nicotine-test/', '니코틴 의존도 검사'], [/혈액\s*검사|피\s*검사\s*(수치|결과|정상)|백혈구|혈소판|호중구|림프구|호산구|칼륨\s*수치|알부민|빌리루빈/, '/blood-test/', '혈액검사 결과 보기'], [/평균\s*키|평균\s*신장/, '/average-height/', '나이별 평균 키·몸무게'], [/대사\s*증후군/, '/metabolic/', '대사증후군 계산기'], [/모유|유축/, '/baby/breast-milk/', '모유 보관 시간 계산기'], [/악력/, '/grip/', '악력 계산기'], [/셔틀\s*런|왕복\s*오래/, '/shuttle-run/', '셔틀런 기준 계산기'], [/당화\s*혈색소|a1c/, '/a1c/', '당화혈색소 계산기'], [/크레아티닌|사구체|여과율|신장\s*수치|콩팥|egfr/, '/egfr/', '신장 수치 계산기'], [/빈혈|헤모글로빈|혈색소/, '/anemia/', '빈혈 수치 계산기'], [/hcg|피검|더블링|임신\s*수치/, '/hcg/', '임신 피검사 수치 계산기'], [/골밀도|골다공|골감소|t-?\s*score/, '/bone-density/', '골밀도 T점수 보기'], [/homa|호마|인슐린/, '/homa-ir/', '인슐린 저항성 계산기'], [/fib|섬유화|간경화/, '/fib-4/', '간 섬유화 FIB-4 계산기'], [/(아기|아이|신생아|개월|유아|초등).*(수면|잠)/, '/kids/sleep/', '아이 잠 시간 계산기'], [/혈액형/, '/blood-type/', '혈액형 계산기'], [/페이스|마라톤|서브\s*[34]|하프\s*기록|러닝머신\s*속도/, '/pace/', '러닝 페이스 계산기'], [/1\s*rm|벤치|스쿼트|데드리프트|3대\s*중량/, '/1rm/', '1RM 계산기'], [/생리/, '/period/', '생리 예정일 계산기'], [/시험관|배아|이식일|ivf/, '/due-date/ivf/', '시험관 출산예정일'], [/교정\s*(연령|나이|개월)|미숙아|이른둥이|조산/, '/baby/corrected/', '교정 나이 계산기'], [/위고비|마운자로|삭센다|비만\s*(약|주사)/, '/obesity-drug/', '비만약 처방 기준'], [/신검|병역|현역|공익|군대/, '/military-bmi/', '병역 신체등급 계산기'], [/허리|복부\s*비만/, '/waist/', '허리둘레 계산기'], [/단백질/, '/protein/', '단백질 계산기'], [/소아\s*비만|아이\s*비만|어린이\s*비만/, '/kids/obesity/', '소아 비만도 계산기'], [/우울/, '/depression-test/', '우울증 자가검사'], [/불안|공황/, '/anxiety-test/', '불안 자가검사'], [/초콜릿|초콜렛/, /강아지|개|먹었|치사/.test(t) ? '/pet/chocolate/' : '', '강아지 초콜릿 계산기'], [/(강아지|개|고양이|반려).*(임신|출산|교배)|교배/, '/pet/dog-pregnancy/', '강아지·고양이 출산일']];
    if (!/칼로리/.test(t)) for (var ni = 0; ni < neo.length; ni++) if (neo[ni][1] && neo[ni][0].test(t)) return { href: neo[ni][1], label: neo[ni][2] };
    // 설 음식 — "설 음식 칼로리", "떡국 칼로리", "설날 음식" (2026-11-28)
    if (/설날|설\s*음식|설\s*명절|떡국|세배/.test(t)) return { href: '/food/seollal/', label: '설 음식 칼로리' };
    // 추석·명절 음식 — "추석 음식 칼로리", "명절 음식 칼로리", "차례상 칼로리"
    if (/추석|명절|한가위|차례\s*상|제사\s*음식/.test(t)) return { href: '/food/chuseok/', label: '추석 음식 칼로리' };
    // 분유 수유량 — "2개월 분유량", "생후 3주 분유", "5kg 분유량", "100일 분유량", "신생아 분유량"
    if (/분유|수유\s*량|수유\s*양|젖병/.test(t)) {
      var fk = t.match(/(\d+(?:\.\d+)?)\s*(?:kg|킬로|키로)/), fw = t.match(/(\d{1,2})\s*주/), fm = t.match(/(\d{1,2})\s*개월/), fd = t.match(/(\d{1,3})\s*일/);
      if (fk) { var fkk = Math.max(2.5, Math.min(9, Math.round(+fk[1] * 2) / 2)); return { href: '/baby/formula/kg/' + fkk + '/', label: fkk + 'kg 아기 분유량' }; }
      if (fw && +fw[1] >= 1 && +fw[1] <= 8) return { href: '/baby/formula/week/' + (+fw[1]) + '/', label: '생후 ' + (+fw[1]) + '주 분유량' };
      if (fm) { var fmm = Math.max(0, Math.min(12, +fm[1])); return { href: '/baby/formula/' + fmm + '/', label: (fmm ? '생후 ' + fmm + '개월' : '신생아') + ' 분유량' }; }
      if (fd) { var fdd = +fd[1]; if (fdd < 7) return { href: '/baby/formula/0/', label: '신생아 첫 주 분유량' }; if (fdd < 60) return { href: '/baby/formula/week/' + Math.max(1, Math.min(8, Math.round(fdd / 7))) + '/', label: '생후 ' + fdd + '일 무렵 분유량' }; var fdm = Math.min(12, Math.floor(fdd / 30.4375)); return { href: '/baby/formula/' + fdm + '/', label: '생후 ' + fdd + '일 무렵 분유량' }; }
      if (/신생아/.test(t)) return { href: '/baby/formula/0/', label: '신생아 분유량' };
      if (/돌|12\s*개월/.test(t)) return { href: '/baby/formula/12/', label: '돌 아기 분유와 우유' };
      return { href: '/baby/formula/', label: '분유 수유량 계산기' };
    }
    // 임신 중 체중 증가 — "임신 20주 몸무게", "임신 체중 증가", "임신 몇 kg 늘어야"
    if (/임신|임산부/.test(t) && /체중|몸무게|살\s*찌|늘어|증가|kg|킬로/.test(t) && !/아기|태아|예정일|배란|기록/.test(t)) {
      var pgw = t.match(/(\d{1,2})\s*주/);
      if (pgw && +pgw[1] >= 4 && +pgw[1] <= 40) return { href: '/pregnancy/weight/week/' + (+pgw[1]) + '/', label: '임신 ' + (+pgw[1]) + '주 체중 증가 범위' };
      return { href: '/pregnancy/weight/', label: '임신 중 체중 증가 계산' };
    }
    // 아이 키 백분위 — "초3 평균 키", "중2 여자 몸무게", "10살 키 140", "만 7세 키"
    var ksex = /여자|여아|딸|소녀/.test(t) ? 'girl' : 'boy', ksn = ksex === 'girl' ? '여자' : '남자';
    if (!/임신|개월|주차|강아지|고양이|반려/.test(t)) {
      var kgr = t.match(/(초|중|고)(?:등학교|학교|등)?\s*([1-6])\s*(?:학년)?/);
      if (kgr && /키|몸무게|체중|평균|백분위|성장/.test(t)) { var gi = +kgr[2], gp = kgr[1] === '초' ? 'e' : kgr[1] === '중' ? 'm' : 'h'; if (gp === 'e' || gi <= 3) return { href: '/kids/grade/' + gp + gi + '-' + ksex + '/', label: kgr[1] + gi + ' ' + ksn + ' 평균 키·몸무게' }; }
      /* '5학년 여자 평균 몸무게' — 초·중·고가 없으면 초등학교, 숫자도 없으면 학년별 표 */
      var kgo = t.match(/([1-6])\s*학년/); if (kgo) return { href: '/kids/grade/e' + kgo[1] + '-' + ksex + '/', label: '초' + kgo[1] + ' ' + ksn + ' 평균 키·몸무게' };
      if (/(몸무게|체중)/.test(t) && /평균/.test(t) && !/학년|개월|살|세/.test(t) && nums.filter(function (x) { return x >= 97 && x <= 174; }).length) return { href: '/kids/weight/', label: '키별 평균 몸무게 (아이)' };
      if (/학년/.test(t) || (/평균/.test(t) && /\d\s*(?:cm|센치|센티)/i.test(t))) return { href: '/kids/grade/', label: '학년별 평균 키·몸무게' };
      var kag = t.match(/(?:만\s*)?(\d{1,2})\s*(?:살|세)/);
      if (kag && +kag[1] >= 3 && +kag[1] <= 18 && /키|몸무게|체중|평균|백분위|성장|또래/.test(t) && !/아빠|엄마|부모/.test(t)) {
        var ky = +kag[1], kh = nums.filter(function (x) { return x >= 70 && x <= 200; })[0], kr = (G.kidsRange || {})[ksex + ky];
        if (kh && kr && Math.round(kh) >= kr[0] && Math.round(kh) <= kr[1]) return { href: '/kids/' + ky + '-' + ksex + '/' + Math.round(kh) + '/', label: '만 ' + ky + '세 ' + ksn + ' 키 ' + Math.round(kh) + 'cm 백분위' };
        return { href: '/kids/' + ky + '-' + ksex + '/', label: '만 ' + ky + '세 ' + ksn + '아이 평균 키·몸무게' };
      }
    }
    // 혈압 기록 — "혈압 기록", "가정혈압", "혈압 수첩", "집에서 잰 혈압"
    if (/혈압\s*(기록|수첩|일지|관리)|가정\s*혈압|집에서\s*(잰|재는|잴)?\s*혈압|아침\s*저녁\s*혈압/.test(t)) return { href: '/bp/log/', label: '혈압 기록 (7일 평균)' };
    // 건강검진 수치
    if (/혈압/.test(t)) { var bpn = (t.match(/\d{2,3}/g) || []).map(Number).filter(function (x) { return x >= 40 && x <= 200; }); if (bpn.length >= 2) { var bs = nearest(G.sys || [bpn[0]], bpn[0]), bd = nearest(G.dia || [bpn[1]], bpn[1]); return { href: '/bp/' + bs + '-' + bd + '/', label: '혈압 ' + bs + '/' + bd + ' 판정' }; } return { href: '/bp/', label: '혈압 정상 수치' }; }
    if (/공복\s*혈당|혈당|당뇨/.test(t) && !/당화/.test(t)) { var gn = nums.filter(function (x) { return x >= 50 && x <= 300; }); if (gn.length) return { href: '/glucose/' + nearest(G.glu || [gn[0]], gn[0]) + '/', label: '공복혈당 ' + gn[0] + ' 판정' }; return { href: '/glucose/', label: '공복혈당 정상 수치' }; }
    if (/ldl|엘디엘|나쁜\s*콜레스테롤/.test(t)) { var ln = nums.filter(function (x) { return x >= 30 && x <= 300; }); if (ln.length) return { href: '/ldl/' + nearest(G.ldl || [ln[0]], ln[0]) + '/', label: 'LDL ' + ln[0] + ' 판정' }; return { href: '/ldl/', label: 'LDL 정상 수치' }; }
    if (/hdl|에이치디엘|좋은\s*콜레스테롤/.test(t)) { var hn = nums.filter(function (x) { return x >= 10 && x <= 150; }); if (hn.length) return { href: '/hdl/' + nearest(G.hdl || [hn[0]], hn[0]) + '/', label: 'HDL ' + hn[0] + ' 판정' }; return { href: '/hdl/', label: 'HDL 정상 수치' }; }
    if (/중성지방|트리글리/.test(t)) { var tn = nums.filter(function (x) { return x >= 20 && x <= 900; }); if (tn.length) return { href: '/triglyceride/' + nearest(G.tg || [tn[0]], tn[0]) + '/', label: '중성지방 ' + tn[0] + ' 판정' }; return { href: '/triglyceride/', label: '중성지방 정상 수치' }; }
    if (/콜레스테롤/.test(t)) { var cn = nums.filter(function (x) { return x >= 80 && x <= 400; }); if (cn.length) return { href: '/cholesterol/' + nearest(G.tc || [cn[0]], cn[0]) + '/', label: '총콜레스테롤 ' + cn[0] + ' 판정' }; return { href: '/cholesterol/', label: '콜레스테롤 정상 수치' }; }
    if (/간\s*수치|ast|alt|sgot|sgpt|지방간|감마지티피|간\s*효소/.test(t)) { var an = nums.filter(function (x) { return x >= 3 && x <= 400; }); if (an.length) return { href: '/liver/' + nearest(G.alt || [an[0]], an[0]) + '/', label: '간수치 ' + an[0] + ' 판정' }; return { href: '/liver/', label: '간수치 정상 범위' }; }
    if (/요산|통풍/.test(t)) { var un = nums.filter(function (x) { return x >= 1 && x <= 20; }); if (un.length) return { href: '/uric/' + nearest(G.uric || [un[0]], un[0]) + '/', label: '요산 ' + un[0] + ' 판정' }; return { href: '/uric/', label: '요산 정상 수치' }; }
    if (/건강검진|검진\s*결과|당화혈색소|검진표|결과지/.test(t)) return { href: '/checkup/', label: '건강검진 결과 해석' };
    if (/아기\s*카드|돌\s*카드|백일\s*카드|100일\s*카드|기념일\s*카드/.test(t)) return { href: '/baby/card/', label: '아기 100일·돌 카드' };
    if (/디데이|d-?day|카드/.test(t) && !/아기\s*카드/.test(t)) return { href: '/pregnancy/card/', label: '임신 디데이 카드 만들기' };
    if (/백분위|또래|성장\s*곡선|성장\s*도표/.test(t)) { var ps = /여아|여자|딸/.test(t) ? 'girl' : 'boy', pmm = t.match(/(\d{1,2})\s*개월/); if (pmm) { var pm2 = Math.max(0, Math.min(36, +pmm[1])); return { href: '/baby/percentile/' + ps + '/' + pm2 + '/', label: (ps === 'girl' ? '여아 ' : '남아 ') + pm2 + '개월 백분위표' }; } return /초등|중학|고등|청소년|학년|아이\s*키|어린이/.test(t) ? { href: '/kids/', label: '아이 키 백분위 계산 (3~18세)' } : { href: '/baby/percentile/', label: '아기 성장 백분위 계산' }; }
    if (/강아지|반려견|고양이|냥이|반려묘|사료|반려\s*동물|개\s*나이|멍멍/.test(t)) {
      var pk = /고양이|냥이|반려묘/.test(t) ? 'cat' : 'dog', pn = pk === 'cat' ? '고양이 ' : '강아지 ';
      if (/사료|급여|밥\s*양/.test(t)) { var km = t.match(/(\d+(?:\.\d+)?)\s*(?:kg|킬로|키로)/), rg = pk === 'cat' ? (G.catKg || [1, 12]) : (G.dogKg || [1, 50]); if (km) { var kk = Math.max(rg[0], Math.min(rg[1], Math.round(+km[1]))); return { href: '/pet/' + pk + '-food/' + kk + '/', label: pn + kk + 'kg 하루 사료량' }; } return { href: '/pet/' + pk + '-food/', label: pn + '사료량 계산' }; }
      if (/접종|백신|심장사상충|예방/.test(t)) { if (ymd) return { href: '/pet/' + pk + '-vaccine/' + ymd[1] + '-' + pad(+ymd[2]) + '-' + pad(+ymd[3]) + '/', label: pn + '예방접종 일정' }; return { href: '/pet/' + pk + '-vaccine/', label: pn + '예방접종 일정' }; }
      var ym = t.match(/(\d{1,2})\s*(?:살|세|년)/); if (ym) { var yr = pk === 'cat' ? (G.catYears || [1, 25]) : (G.dogYears || [1, 20]), yy = Math.max(yr[0], Math.min(yr[1], +ym[1])); return { href: '/pet/' + pk + '-age/' + yy + '/', label: pn + yy + '살은 사람 나이로' }; }
      return { href: '/pet/', label: '반려동물 계산' };
    }
    if (/카페인/.test(t)) { var ck = /믹스/.test(t) ? 'mix' : /캔커피/.test(t) ? 'canned' : /에너지|몬스터|레드불|핫식스/.test(t) ? 'energy' : /콜라/.test(t) ? 'cola' : /녹차/.test(t) ? 'green-tea' : /아메리카노|커피/.test(t) ? 'americano' : null, cn = t.match(/(\d+)\s*(?:잔|캔|병|봉)/); if (ck) { var cc = Math.max(1, Math.min(5, cn ? +cn[1] : 1)); return { href: '/caffeine/' + ck + '/' + cc + '/', label: cc + '잔 카페인' }; } return { href: '/caffeine/', label: '오늘 카페인 계산' }; }
    if (/금연|담배\s*끊|끊은\s*지/.test(t)) { var qd = t.match(/(\d+)\s*일/), qm = t.match(/(\d+)\s*개월/), qy = t.match(/(\d+)\s*년/), dd2 = qd ? +qd[1] : qm ? +qm[1] * 30 : qy ? +qy[1] * 365 : null; if (dd2 && G.quitDays) { var qq = nearest(G.quitDays, dd2); return { href: '/quit-smoking/' + qq + '/', label: '금연 ' + qq + '일' }; } return { href: '/quit-smoking/', label: '금연 계산기' }; }
    // 임신 N주
    var pw = t.match(/임신\s*(\d{1,2})\s*주/) || t.match(/(\d{1,2})\s*주\s*(?:차|째)?\s*(?:임신|아기|태아)/);
    if (pw) { var wn = Math.max(1, Math.min(42, +pw[1])); return { href: '/pregnancy/week/' + wn + '/', label: '임신 ' + wn + '주 아기 크기·엄마 몸·검사' }; }
    // 아기 N개월 (생년월일 없이)
    var pm = t.match(/(\d{1,2})\s*개월/);
    if (pm && !ymd && /아기|아이|발달|신생아|개월/.test(t)) { var mo = nearest(G.months || [+pm[1]], +pm[1]); return { href: '/baby/month/' + mo + '/', label: mo + '개월 아기 발달·수유·수면·접종' }; }
    if (/신생아/.test(t)) return { href: '/baby/month/0/', label: '신생아 발달·수유·수면' };
    // 걸음 수
    if (/걸음|만\s*보|천\s*보|\d\s*보(?:\s|$)|만보/.test(t)) {
      var st = null, mw = t.match(/(\d+(?:\.\d+)?)\s*만\s*보/), tw = t.match(/(\d+)\s*천\s*보/), nw = t.match(/(\d[\d,]*)\s*(?:걸음|보)/);
      if (mw) st = Math.round(+mw[1] * 10000); else if (tw) st = +tw[1] * 1000; else if (/만\s*보/.test(t)) st = 10000; else if (nw) st = +nw[1].replace(/,/g, '');
      if (st) { var rg = G.steps || [1000, 30000]; st = Math.max(rg[0], Math.min(rg[1], Math.round(st / 1000) * 1000)); return { href: '/steps/' + st + '/', label: st.toLocaleString() + '보 거리·칼로리' }; }
      return { href: '/steps/', label: '걸음 수 칼로리 계산' };
    }
    // 수면
    if (/수면|취침|기상|몇\s*시에?\s*자|자야|일어나/.test(t)) {
      var tm = t.match(/(\d{1,2})\s*시\s*(반|(\d{1,2})\s*분)?/) || t.match(/(\d{1,2}):(\d{2})/);
      if (tm && G.wakes) { var hh = +tm[1], mm = tm[2] === '반' ? 30 : (tm[3] != null ? +tm[3] : (tm[2] && /^\d+$/.test(tm[2]) ? +tm[2] : 0)); if (hh <= 12 && /오후|저녁|밤/.test(t)) hh += 12; var mins = nearest(G.wakes, hh * 60 + mm); var lab = pad(Math.floor(mins / 60)) + ':' + pad(mins % 60); return { href: '/sleep/' + lab.replace(':', '-') + '/', label: lab + ' 기상 → 취침 시각' }; }
      return { href: '/sleep/', label: '몇 시에 자야 할까 (수면 주기)' };
    }
    // 아이 키 예측
    if (/아이\s*키|자녀\s*키|아들|딸|아빠|아버지|엄마|어머니|부모\s*키|키\s*예측/.test(t) && !/개월|아기\s*키/.test(t)) {
      var hs = nums.filter(function (x) { return x >= 140 && x <= 200; });
      if (hs.length >= 2 && G.fathers) { var fa = hs[0], ma = hs[1]; if (/엄마|어머니/.test(t) && /아빠|아버지/.test(t) && t.indexOf('엄마') >= 0 && t.indexOf('엄마') < t.indexOf('아빠')) { fa = hs[1]; ma = hs[0]; } fa = Math.max(G.fathers[0], Math.min(G.fathers[1], Math.round(fa))); ma = Math.max(G.mothers[0], Math.min(G.mothers[1], Math.round(ma))); return { href: '/child-height/' + fa + '-' + ma + '/', label: '아빠 ' + fa + ' 엄마 ' + ma + ' 아이 예상 키' }; }
      return { href: '/child-height/', label: '아이 키 예측 계산' };
    }
    // 혈중알코올농도
    if (/회식|팀\s*음주|단체|우리\s*팀/.test(t)) return { href: '/alcohol/team/', label: '회식 음주 표 만들기' };
    if (/혈중|음주|알코올|알콜|알코홀|숙취|소주|맥주|막걸리|와인|운전/.test(t) && !/칼로리|kcal/.test(t)) {
      var dk = /맥주/.test(t) ? 'beer' : /막걸리/.test(t) ? 'makgeolli' : /와인/.test(t) ? 'wine' : 'soju';
      var cm = t.match(/(\d+(?:\.\d+)?)\s*(?:병|잔|캔)/), cnt = cm ? Math.round(+cm[1]) : 1; if (/반\s*병/.test(t)) cnt = 1;
      cnt = Math.max(1, Math.min(5, cnt));
      return { href: '/alcohol/' + dk + '/' + cnt + '/', label: ({ soju: '소주', beer: '맥주', makgeolli: '막걸리', wine: '와인' })[dk] + ' ' + cnt + (dk === 'wine' ? '잔' : '병') + ' 혈중알코올농도' };
    }
    // 다이어트 기간
    if (/다이어트|감량|빼|살\s*빼|몇\s*주/.test(t)) {
      var dm = t.match(/(\d+(?:\.\d+)?)\s*(?:kg|킬로|키로)/);
      if (dm) { var dk2 = Math.max(1, Math.min(30, Math.round(+dm[1]))); return { href: '/diet/' + dk2 + '/', label: dk2 + 'kg 빼는 데 걸리는 기간' }; }
      return { href: '/diet/', label: '다이어트 기간 계산' };
    }
    if (/단식|공복\s*시간|\b(16\s*:\s*8|14\s*:\s*10|12\s*:\s*12)\b/.test(t)) return { href: '/fasting/', label: '간헐적 단식 시간표' };
    if (/심박|존\s*2|zone\s*2/i.test(t)) return { href: '/heart-rate/', label: '존2 심박수 계산기' };
    if (/권장\s*칼로리|나이별|연령별|섭취\s*기준/.test(t)) return { href: '/kcal-need/', label: '나이별 하루 권장 칼로리' };
    if (/출산|예정일|임신|생리\s*시작|마지막\s*생리/.test(t) && !/배란|가임/.test(t)) {
      if (md) return { href: '/due-date/' + pad(+md[1]) + '-' + pad(+md[2]) + '/', label: '마지막 생리 ' + (+md[1]) + '월 ' + (+md[2]) + '일 출산예정일' };
      if (ymd) return { href: '/due-date/' + pad(+ymd[2]) + '-' + pad(+ymd[3]) + '/', label: '출산예정일' };
      return { href: '/due-date/', label: '출산예정일 계산' };
    }
    if (/배란|가임|생리\s*주기|생리/.test(t)) {
      if (md) return { href: '/ovulation/' + pad(+md[1]) + '-' + pad(+md[2]) + '/', label: (+md[1]) + '월 ' + (+md[2]) + '일 시작 배란일·가임기' };
      if (ymd) return { href: '/ovulation/' + pad(+ymd[2]) + '-' + pad(+ymd[3]) + '/', label: '배란일·가임기' };
      return { href: '/ovulation/', label: '배란일 계산' };
    }
    if (/아기|아이|개월|생일|예방접종|돌/.test(t) && ymd) {
      return { href: '/baby/' + ymd[1] + '-' + pad(+ymd[2]) + '-' + pad(+ymd[3]) + '/', label: ymd[1] + '년 ' + (+ymd[2]) + '월 ' + (+ymd[3]) + '일생 아기 개월수·접종 일정' };
    }
    if (/체지방|허리|목둘레/.test(t)) return { href: '/bodyfat/', label: '체지방률 계산' };
    if (/기초대사|대사량|하루\s*칼로리|필요\s*칼로리|섭취/.test(t)) return { href: '/bmr/', label: '기초대사량·하루 칼로리' };
    if (/물\s|물$|수분/.test(t) && nums.length) { var wkg = nearest(G.water || [nums[0]], nums[0]); return { href: '/water/' + wkg + '/', label: wkg + 'kg 하루 물 섭취량' }; }
    // 키·몸무게
    var h = null, w = null;
    var hm = t.match(/키\s*(\d{3})/); if (hm) h = +hm[1];
    var wm = t.match(/(?:몸무게|체중)\s*(\d{2,3})/); if (wm) w = +wm[1];
    if (h == null || w == null) {
      var big = nums.filter(function (x) { return x >= 130 && x <= 220; }), small = nums.filter(function (x) { return x >= 25 && x < 130; });
      if (h == null && big.length) h = big[0];
      if (w == null && small.length) w = small[0];
    }
    if (h != null && w != null) { var hh = nearest(G.heights || [h], h), ww = Math.max(G.wmin || 30, Math.min(G.wmax || 150, Math.round(w))); return { href: '/bmi/' + hh + '/' + ww + '/', label: '키 ' + hh + 'cm 몸무게 ' + ww + 'kg BMI' }; }
    if (h != null) { var h2 = nearest(G.heights || [h], h); return { href: '/bmi/' + h2 + '/', label: '키 ' + h2 + 'cm 정상 체중' }; }
    // 운동
    var ex = best(G.exercises, t);
    if (ex) return { href: '/exercise/' + ex.slug + '/', label: ex.name + ' 소모 칼로리' };
    // 음식
    var fd = best(G.foods, t);
    if (fd) return { href: '/food/' + fd.slug + '/', label: fd.name + ' 칼로리' };
    if (/칼로리|kcal/.test(t)) return { href: '/food/', label: '음식 칼로리 사전' };
    if (w != null) return { href: '/water/' + nearest(G.water || [w], w) + '/', label: w + 'kg 하루 물·단백질' };
    return null;
  }

  var smart = document.querySelector('form[data-quick="smart"]');
  if (smart) {
    var sin = smart.querySelector('input'), hint = smart.querySelector('[data-hint]'), idle = hint ? hint.textContent : '';
    /* 계산기 이름·찾는 말로 고르기 (2026-12-27) — 화면에 있는 단추를 그대로 걸러 보여 준다 */
    var box = smart.querySelector('[data-found]'), all = [].slice.call(document.querySelectorAll('.tl[data-w]'));
    var norm = function (x) { return x.toLowerCase().replace(/\s+/g, '').replace(/계산기?$/, ''); };
    var pick = function (v) {
      var q = norm(v); if (!q) return [];
      return all.map(function (a) { var w = a.getAttribute('data-w').toLowerCase(), nm = norm(a.querySelector('b').textContent); return { a: a, s: nm === q ? 4 : nm.indexOf(q) === 0 ? 3 : nm.indexOf(q) > 0 ? 2 : w.replace(/\s+/g, '').indexOf(q) >= 0 ? 1 : 0 }; })
        .filter(function (x) { return x.s; }).sort(function (x, y) { return y.s - x.s; }).slice(0, 6).map(function (x) { return x.a; });
    };
    var show = function () {
      var v = sin.value.trim(), r = parseSmart(v), l = pick(v);
      if (box) { box.innerHTML = ''; l.forEach(function (a) { box.appendChild(a.cloneNode(true)); }); box.hidden = !l.length; }
      if (!hint) return;
      hint.hidden = !v || (!r && l.length > 0);
      hint.classList.toggle('off', !r);
      if (r) { hint.innerHTML = ''; var k = document.createElement('a'); k.href = r.href; k.textContent = '→ ' + r.label; hint.appendChild(k); }
      else hint.textContent = '딱 맞는 계산기가 없어요. 짧은 말로 찾아보세요. 예: 혈압, 분유';
    };
    sin.addEventListener('input', show); sin.addEventListener('change', show);
    smart.addEventListener('submit', function (e) { e.preventDefault(); var l = pick(sin.value), r = parseSmart(sin.value); if (l.length && (!r || !/\d/.test(sin.value))) location.href = l[0].getAttribute('href'); else if (r) location.href = r.href; else { sin.focus(); show(); } });
    Array.prototype.forEach.call(smart.querySelectorAll('.quick-ex button'), function (bt) { bt.addEventListener('click', function () { sin.value = bt.textContent; show(); sin.focus(); }); });
  }

  /* 첫 화면 갈래 고르기 (2026-12-27) */
  var cats = document.querySelector('[data-cats]'), tgs = document.querySelector('.tgs');
  if (cats && tgs) {
    var cat = function (k) { tgs.setAttribute('data-c', k); [].forEach.call(cats.children, function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-c') === k); }); };
    cats.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) cat(b.getAttribute('data-c')); });
    var hs = location.hash.slice(1); if (hs && cats.querySelector('[data-c="' + hs.replace(/[^a-z]/g, '') + '"]')) cat(hs);
  }

  /* 키·몸무게 두 칸 폼 */
  var hw = document.querySelector('form[data-quick="hw"]:not([data-bmi])');   /* data-bmi 는 bmi.js 가 그 자리에서 보여 준다 */
  if (hw) hw.addEventListener('submit', function (e) {
    e.preventDefault();
    /* 페이지가 있는 범위(data-hr·data-wr) 안에서만 옮겨 간다. 몸무게를 비우면 키 페이지로 */
    var hi = hw.querySelector('[name=h]'), wi = hw.querySelector('[name=w]'), m = hw.querySelector('[data-out="msg"]');
    var hr = (hw.getAttribute('data-hr') || '140-200').split('-').map(Number), wr = (hw.getAttribute('data-wr') || '40-120').split('-').map(Number);
    var h = parseInt(hi.value, 10), w = parseInt(wi.value, 10), noW = !wi.value.trim();
    var badH = !(h >= hr[0] && h <= hr[1]), badW = !noW && !(w >= wr[0] && w <= wr[1]);
    if (m) { m.hidden = !(badH || badW); m.textContent = badH || badW ? (hi.type === 'hidden' ? '' : '키는 ' + hr.join('~') + 'cm, ') + '몸무게는 ' + wr.join('~') + 'kg 사이로 넣어 주세요.' : ''; }
    if (badH || badW) { (badH && hi.type !== 'hidden' ? hi : wi).focus(); return; }
    location.href = noW ? '/bmi/' + h + '/' : '/bmi/' + h + '/' + w + '/';
  });

  /* 변형 토글 (남/여 등) */
  Array.prototype.forEach.call(document.querySelectorAll('[data-variants]'), function (g) {
    var state = {}, segs = g.querySelectorAll('[data-dim]');
    function apply() {
      var key = Array.prototype.map.call(segs, function (s) { return state[s.getAttribute('data-dim')]; }).join('-');
      Array.prototype.forEach.call(g.querySelectorAll('[data-variant]'), function (b) { b.hidden = b.getAttribute('data-variant') !== key; });
      var url = new URL(location.href);
      Array.prototype.forEach.call(segs, function (s) { url.searchParams.set(s.getAttribute('data-dim'), state[s.getAttribute('data-dim')]); });
      history.replaceState(null, '', url.pathname + url.search);
    }
    Array.prototype.forEach.call(segs, function (s) {
      var dim = s.getAttribute('data-dim'), q = new URL(location.href).searchParams.get(dim), btns = s.querySelectorAll('button'), initial = null;
      Array.prototype.forEach.call(btns, function (b) { if (b.getAttribute('data-value') === q) initial = q; });
      state[dim] = initial || s.getAttribute('data-default');
      Array.prototype.forEach.call(btns, function (b) {
        b.classList.toggle('on', b.getAttribute('data-value') === state[dim]);
        b.addEventListener('click', function () { state[dim] = b.getAttribute('data-value'); Array.prototype.forEach.call(btns, function (x) { x.classList.toggle('on', x === b); }); apply(); });
      });
    });
    apply();
  });

  Array.prototype.forEach.call(document.querySelectorAll('[data-copy]'), function (b) {
    b.addEventListener('click', function () {
      var el = document.querySelector(b.getAttribute('data-copy')); if (!el) return;
      var text = el.value || el.textContent;
      var done = function () { var t = b.textContent; b.textContent = '복사했어요'; setTimeout(function () { b.textContent = t; }, 1500); };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, function () { el.select && el.select(); }); else { el.select && el.select(); }
    });
  });

  /* 큰 숫자 타일 2열 */
  function wideTiles() { Array.prototype.forEach.call(document.querySelectorAll('.tiles:not(.tiles-wide)'), function (t) { var nums = t.querySelectorAll('.num'); for (var i = 0; i < nums.length; i++) { if (nums[i].textContent.trim().length >= 11) { t.classList.add('tiles-wide'); break; } } }); }
  wideTiles(); setTimeout(wideTiles, 0); document.addEventListener('input', function () { setTimeout(wideTiles, 0); });

  /* 2026-12-13 큰 버튼 선택 — select[data-seg] 옆에 버튼 줄을 만들고 select 는 숨긴다(값·change 이벤트는 select 그대로라 계산 코드는 안 바뀜) */
  Array.prototype.forEach.call(document.querySelectorAll('select[data-seg]'), function (sel) {
    var g = document.createElement('div'); g.className = 'segs' + (sel.getAttribute('data-seg') === 'tight' ? ' tight' : ''); g.setAttribute('role', 'group'); if (sel.getAttribute('aria-label')) g.setAttribute('aria-label', sel.getAttribute('aria-label'));
    Array.prototype.forEach.call(sel.options, function (o) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = o.text; b.setAttribute('aria-pressed', o.selected ? 'true' : 'false'); if (o.selected) b.className = 'on';
      b.addEventListener('click', function () { sel.value = o.value; Array.prototype.forEach.call(g.children, function (x) { x.className = x === b ? 'on' : ''; x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); sel.dispatchEvent(new Event('change', { bubbles: true })); });
      g.appendChild(b);
    });
    sel.addEventListener('change', function () { Array.prototype.forEach.call(g.children, function (x, i) { var on = i === sel.selectedIndex; x.className = on ? 'on' : ''; x.setAttribute('aria-pressed', on ? 'true' : 'false'); }); });
    sel.hidden = true; sel.parentNode.insertBefore(g, sel.nextSibling);
  });
  /* 결과 보내기 (2026-12-27) — 누를 때만. 넣은 값은 주소에 싣지 않고, 화면에 보이는 답 두 줄만 글로 보낸다. 마음 검사·임신 피검사에는 달지 않는다 */
  (function () {
    var f = document.querySelector('form.c2'); if (!f || f.classList.contains('c2-q') || f.getAttribute('data-c2') === 'hcg' || f.getAttribute('data-live') === 'child' || !f.querySelector('.res')) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'c2-send'; b.textContent = '결과 보내기';
    var cp = document.createElement('p'); cp.className = 'c2-said'; cp.setAttribute('role', 'status'); cp.hidden = true;
    f.appendChild(b); f.appendChild(cp);
    b.addEventListener('click', function () {
      var r = f.querySelector('.res'); if (!r) { cp.textContent = '값을 먼저 넣어 주세요'; cp.hidden = false; return; }
      var g = function (q) { var e = r.querySelector(q); return e ? e.innerText.replace(/\s+/g, ' ').trim() : ''; }, h = document.querySelector('h1').textContent.trim(), url = location.origin + location.pathname, t = h + '\n' + [g('small'), g('.res-big'), [].map.call(r.querySelectorAll('.mc-g span'), function (e) { return e.firstChild.textContent + ' ' + e.lastChild.textContent; }).join(', ')].filter(Boolean).join(' ') + (g('p') ? '\n' + g('p') : '');
      var done = function (m) { cp.textContent = m; cp.hidden = false; setTimeout(function () { cp.hidden = true; }, 2500); };
      if (navigator.share && matchMedia('(pointer: coarse)').matches) navigator.share({ title: h, text: t, url: url }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(t + '\n' + url).then(function () { done('복사했어요. 붙여 넣어 보내세요'); }, function () { done('복사하지 못했어요'); });
    });
  })();
  /* 휴대폰에서 오른쪽이 잘리는 표는 칸 안에서 줄을 바꾼다 (2026-12-27) */
  /* 넘치는 표는 칸 안에서 줄을 바꾼다. 값을 넣어 나중에 채워지는 표도 다시 본다 (2026-12-27 밤) */
  function fitT() { if (innerWidth <= 640) [].forEach.call(document.querySelectorAll('.tbl:not(.wr)'), function (t) { if (t.scrollWidth > t.clientWidth + 1) t.classList.add('wr'); }); }
  var fitW; function fitL() { clearTimeout(fitW); fitW = setTimeout(fitT, 60); }
  fitT(); ['input', 'change', 'click', 'toggle'].forEach(function (e) { document.addEventListener(e, fitL, true); });
  /* 긴 표는 앞부분만 보이고 단추로 편다 (2026-12-27) — 글은 문서에 그대로 있다. 눈에 띄게 칠한 줄은 늘 보이게 */
  [].forEach.call(document.querySelectorAll('main .tbl, .wrap .tbl, body .tbl'), function (t) {
    if (t._cut || t.closest('form, details, [data-fc], [data-fr], [data-long], .gr-tbl')) return; t._cut = 1;
    var rs = [].slice.call(t.querySelectorAll('tbody tr')), last = 0; rs.forEach(function (r, i) { if (r.classList.contains('on')) last = i + 1; });
    var keep = Math.max(12, last + 2); if (rs.length < keep + 6) return;
    rs.slice(keep).forEach(function (r) { r.classList.add('cut'); });
    var b = document.createElement('button'); b.type = 'button'; b.className = 'tbl-more'; b.textContent = '더 보기 (' + (rs.length - keep) + '줄) ▾';
    b.addEventListener('click', function () { rs.forEach(function (r) { r.classList.remove('cut'); }); b.remove(); });
    t.parentNode.insertBefore(b, t.nextSibling);
  });
  /* −/+ 버튼 — .stepper 안의 입력칸을 data-step 만큼 */
  Array.prototype.forEach.call(document.querySelectorAll('.stepper [data-step]'), function (b) {
    b.addEventListener('click', function () {
      var inp = b.parentNode.querySelector('input'), st = parseFloat(b.getAttribute('data-step')), cur = parseFloat(inp.value);
      if (isNaN(cur)) cur = parseFloat(inp.placeholder) || 0;
      inp.value = String(Math.max(0, Math.round((cur + st) * 10) / 10));
      inp.dispatchEvent(new Event('input', { bubbles: true }));
    });
  });

  /* 2026-12-26 뒤로 가기 — 브라우저가 칸의 값만 되돌리고 결과는 처음 값으로 남던 것. 스크립트가 처음 본 값과 달라진 칸이 있으면 다시 계산시킨다.
   * window.BZ_BACK 이 켜진 동안의 change 는 사람이 고친 것이 아니다: 저장(remember·baby-keep)이나 시각 바꾸기(fasting)를 하지 않는다. 기억하기 체크는 각 스크립트가 맞춘다 */
  var boxes = Array.prototype.filter.call(document.querySelectorAll('input, select, textarea'), function (el) { return el.type !== 'hidden' && !el.hasAttribute('data-keep') && !el.hasAttribute('data-baby-keep'); });
  function now(el) { return el.type === 'checkbox' || el.type === 'radio' ? String(el.checked) : el.value; }
  var first = boxes.map(now);
  window.addEventListener('pageshow', function () {
    var back = boxes.filter(function (el, i) { return now(el) !== first[i]; }), forms = [];
    first = boxes.map(now);
    if (!back.length) return;
    window.BZ_BACK = true;
    try {
      back.forEach(function (el) { if (el.form && forms.indexOf(el.form) < 0) { forms.push(el.form); el.form.dispatchEvent(new Event('bz:back')); } });
      back.forEach(function (el) { el.dispatchEvent(new Event('change', { bubbles: true })); });
    } finally { window.BZ_BACK = false; }
    first = boxes.map(now); wideTiles();
  });
})();
/* 순위 화면: 칼로리·나트륨·당류로 줄 세우기 */
(function () {
  var bar = document.querySelector('[data-bks]'), tb = document.querySelector('.bk tbody'); if (!bar || !tb) return;
  var bs = [].slice.call(bar.querySelectorAll('button')), val = function (r, k) { return parseFloat(r.cells[k].textContent.replace(/,/g, '')) || 0; };
  bar.hidden = false;
  bs.forEach(function (b) { b.addEventListener('click', function () {
    var k = +b.getAttribute('data-k'), d = +b.getAttribute('data-d');
    bs.forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
    [].slice.call(tb.rows).sort(function (p, q) { return (val(p, k) - val(q, k)) * d; }).forEach(function (r) { tb.appendChild(r); });
  }); });
})();
