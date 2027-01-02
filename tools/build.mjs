/* 바디집 정적 사이트 생성기 — node tools/build.mjs → dist/
 * BMI(키×몸무게)·정상 체중·기초대사량·체지방·음식 칼로리·운동 소모 칼로리·출산예정일·배란일·아기 개월수/예방접종·물 섭취량 */
import fs from 'node:fs';
import { coupangFor, DISCLOSURE } from '../data/coupang.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as B from '../engine/body.mjs';
import * as K from '../engine/kcal.mjs';
import * as D from '../engine/dates.mjs';
import * as X from '../engine/extra.mjs';
import * as I from '../engine/ics.mjs';
import * as P from '../engine/pet.mjs';
import { num, pct } from '../engine/fmt.mjs';
import { DAY as DAY_VAL } from '../data/foods-brand.mjs';
import { FOODS, FOOD_CATS, FOODS_ASOF, FOOD_ALIAS } from '../data/foods.mjs';
import { EXERCISES, EX_ALIAS } from '../data/exercises.mjs';
import { makeBundle, makeBmi, makeFasting, makeHeart, makeOvulation, makeSleep, makeAlcohol, makeCaffeine, makeWater, makeCalc2 } from './bundle.mjs';
import { ovulationForm, waterForm } from './forms-day.mjs';
import { buildExtra, STEPS, WAKES, FATHERS, MOTHERS, DIET_KG, DRINK_PAGES, DRINK_COUNTS, BABY_MONTHS } from './pages-extra.mjs';
import { buildPet, DOG_YEARS, CAT_YEARS, DOG_KG, CAT_KG } from './pages-pet.mjs';
import { buildMore, PCT_MONTHS, CAFFEINE_PAGES, CAFFEINE_COUNTS, QUIT_DAYS } from './pages-more.mjs';
import { buildCheckup, SYS, DIA, GLU, TC, LDL, HDL, TG, ALT, URIC } from './pages-checkup.mjs';
import { buildKids } from './pages-kids.mjs';
import { buildFormula } from './pages-formula.mjs';
import * as FM from '../engine/formula.mjs';
import { buildPregWeight } from './pages-pregweight.mjs';
import * as PW from '../engine/pregweight.mjs';
import { buildBpLog } from './pages-bplog.mjs';
import { buildChuseok, CHUSEOK_SLUGS } from './pages-chuseok.mjs';
import { buildSeollal, SEOLLAL_SLUGS } from './pages-seollal.mjs';
import { buildSeason, FLU, CHK, over } from './pages-season.mjs';
import { buildFever } from './pages-fever.mjs';
import { buildDiaper } from './pages-diaper.mjs';
import { buildMacro } from './pages-macro.mjs';
import { buildFasting } from './pages-fasting.mjs';
import * as FV from '../engine/fever.mjs';
import { buildTemp } from './pages-temp.mjs';
import * as TP from '../engine/temp.mjs';
import * as KD from '../engine/kids.mjs';
import { GUIDES } from '../data/guides.mjs';
import { ownNotes, OWN_URLS } from '../data/own-notes.mjs';
import { buildPlay } from './pages-play.mjs';
import { buildCalc2, form as c2form, PAGES as C2PAGES } from './pages-calc2.mjs';
import { GROUPS, TOOLS, TOP, seasonNow } from './tools-list.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'src');
const OUT = path.join(ROOT, 'dist');
const SITE = 'https://bodyzip.com';
const DOMAIN_READY = true;                          /* 도메인 연결 뒤 true → CNAME 생성 */
const GA_ID = 'G-QFFQZVRKQJ';                   /* GA4 측정 ID */
const ADSENSE_META = '<meta name="google-adsense-account" content="ca-pub-9924140539322407">';   /* 2027-01-02 애드센스 사이트 확인용 — 광고 코드가 아니다 */
const ADSENSE = '';   /* 애드센스 코드는 2026-11-25 뺐다(승인 전이라 수익 0) — 다시 신청할 때 넣는다 (게시자 ID ca-pub-9924140539322407) */
/* 검색엔진 소유권 확인 태그 — 사용자가 서치콘솔·서치어드바이저에서 받은 값 */
const VERIFY = [
  '<meta name="google-site-verification" content="BmKABvMzaldm5ivGRxxdylslRPgulwiDNnL5Iculrqw">',
  '<meta name="naver-site-verification" content="9f06f0a8ddadf03eb6d3170a3a51626954f8a03a" />',
];
const SISTERS = { donpyo: 'https://donpyo.com', saju: 'https://sajucheop.com' };
const OG_KEYS = new Set(fs.existsSync(path.join(SRC, 'og')) ? fs.readdirSync(path.join(SRC, 'og')).filter((f) => f.endsWith('.png')).map((f) => f.replace('.png', '')) : []);
const kst = new Date(Date.now() + 9 * 3600 * 1000);
const TODAY = D.utc(kst.getUTCFullYear(), kst.getUTCMonth() + 1, kst.getUTCDate());
const YEAR = TODAY.getUTCFullYear();
const BUILD_ISO = D.iso(TODAY);
const t0 = Date.now();
const urls = [];
const NOINDEX = new Set();   /* shell({ noindex }) 로 쓴 주소 — 사이트맵에서 뺀다 */
const GOOGLE_ONLY = new Set();   /* 그중 구글에만 뺀 주소 — 네이버용 사이트맵(sitemap-naver.xml)에는 넣는다 */
/* 본문을 마지막으로 고친 날 — 사이트맵 lastmod·푸터. 매일 다시 빌드하므로 빌드 날짜를 쓰면 날마다 '새 글'처럼 보인다. 글·기준을 고칠 때만 바꾼다 */
const CONTENT_DATE = '2026-10-15';
/* 페이지별 갱신일 — shell({ modified }) 로 적은 주소만. 사이트맵 lastmod 와 JSON-LD dateModified 에 그 날짜를 쓰고, 나머지는 CONTENT_DATE 그대로
 * (본문이 바뀐 페이지만 '새로 고쳤다'고 알린다) */
const MODIFIED = new Map();
const PRIVACY_DATE = '2027-01-02';
/* 업데이트 기록 — 이용자에게 보이는 변경만, 최근 것부터. 글·기준을 고칠 때 맨 위에 한 줄 더한다 */
const UPDATES = [
  { date: '2027-01-02', text: '<a href="/contact/">문의</a> 페이지를 열고 <a href="/privacy/">개인정보처리방침</a>에 쿠키와 광고 설정을 자세히 적었습니다. <a href="/kids/13-boy/">만 13세 남자</a>, <a href="/kids/grade/e5-girl/">초5 여자</a>처럼 많이 찾는 나이에는 앞으로 남은 키와 그 나이에 챙길 것을, <a href="/pet/dog-age/12/">강아지 12살</a>에는 평균 남은 시간과 치매 신호를 더했습니다. <a href="/food/sujebi/">수제비</a>와 <a href="/food/kimchi-mandu/">김치만두</a>에는 식약처 분석값으로 나트륨까지 견주는 표를 넣었습니다. <a href="/guide/baby-vaccines/">아기 예방접종 일정</a>에 2027년 HPV 무료 대상을 더하고, <a href="/flu/">독감</a> 유행 상황을 질병관리청 12월 발표로 바꿨습니다.' },
  { date: '2026-12-27', text: '화면 전체를 밝은 바탕과 큰 글씨로 바꾸고, 첫 화면에서 갈래를 눌러 고르게 했습니다. 첫 화면을 그림 단추로 새로 짜고 계산기 서른 가지쯤을 더했습니다. 러닝 페이스, 생리 예정일, 혈액형, 단백질, 당화혈색소, 혈액검사 결과, 정상 맥박, 골격근지수, 체력 등급, 반응속도, 평균 키 등이며 <a href="/all/">계산기 전체</a>에서 찾을 수 있습니다. 음식은 라면과 과자 같은 상표 제품까지 백 가지쯤 더했고(<a href="/food/ramen-rank/">라면 칼로리 순위</a>), 고구마와 깐풍기 값을 식약처 자료에 맞춰 바로잡았습니다. 하루 소금 권고(5g 미만)와 LDL 목표치도 새 지침에 맞게 고쳤습니다. 검진 결과지 해석에서 주의혈압을 정상으로 세던 것을 바로잡았습니다.' },
  { date: '2026-12-26', text: '학년별 평균 키·몸무게 표(초1~고3), 간헐적 단식 시간표, 존2 심박수 계산기를 열었습니다. 분유 수유량은 결과와 다음 수유 시각을 위로 올리고, 휴대폰이 어두운 화면일 때 눈부시지 않게 했습니다. 키만 알아도 보는 키별 평균 몸무게 표를 열고, 키 백분위·아기 개월수·강아지·고양이 나이 계산기는 답이 첫 화면에 크게 보이게 바꿨습니다. 배란일은 달력으로, 술 깨는 시각은 곡선으로, 카페인은 막대로 보여 주고, 수면과 물 계산기도 답부터 나옵니다. 물 섭취량 표가 음식에 든 물까지 합친 값이라는 설명을 바로잡았습니다. 개월수 계산기에는 다음 예방접종과 영유아검진 날짜가 함께 나옵니다. 뒤로 가기로 돌아왔을 때 결과가 처음 값으로 바뀌던 것과 혈압 두 칸을 바꿔 넣었을 때 잘못 판정하던 것을 고쳤습니다.' },
  { date: '2026-11-16', text: '아기·어린이 정상 체온과 열 기준 페이지를 열었습니다. 잰 곳(겨드랑이·귀·이마·입·항문)과 나이, 체온을 넣으면 대한소아청소년과학회·서울대학교병원 기준으로 정상·미열·열·바로 진료가 나오고, 생후 3개월 미만의 열과 응급실에 가야 할 신호를 함께 적었습니다. 독감 예방접종 페이지를 질병관리청이 앞당긴 일정에 맞춰 바로잡았습니다(어린이 1회 대상 9월 21일, 75세 이상 10월 6일·70~74세 10월 12일·65~69세 10월 15일). 계산기에 지금까지 맞은 횟수를 넣으면 1회·2회가 나오고, 생후 6개월이 안 된 아기는 6개월이 되는 날부터로 보여 줍니다. 독감과 감기의 차이, 항바이러스제 48시간, 지금 유행 상황을 더했습니다.' },
  { date: '2026-11-16', text: '어린이 해열제 용량 계산기를 열었습니다. 아이 몸무게와 나이를 넣으면 아세트아미노펜·이부프로펜·덱시부프로펜 시럽의 1회 mg·mL와 간격, 하루 최대량이 식약처 허가 용법 기준으로 나오고, 번갈아 먹이는 법과 바로 병원에 가야 할 신호를 함께 적었습니다. 2026년 국가건강검진 페이지에 12월 31일 마감 전 할 일과 남은 날을 더하고, 공단 안내에 맞춰 의료급여 대상 나이(20~64세), 노인신체기능검사 나이(66·70·80세), 확진검사 기한(다음 해 3월 31일, 위·대장암 2차는 1월 31일), 폐암 고위험군 기준, 전년도 미수검자 추가 신청 방법을 바로잡았습니다.' },
  { date: '2026-11-11', text: '분유 수유량에 개월별 1회량 범위와 계산 예시, 소아청소년과에 가야 할 신호를 더했습니다. 아기 성장 백분위와 아이 키 백분위에 "상위 몇 %"로 읽는 법과 백분위·평균의 차이를 더하고, 아이 키 백분위 계산기에 아빠·엄마 키를 넣으면 부모 키로 본 예상 키(중간 부모 키, ±8.5cm)가 함께 나오게 했습니다. 강아지·고양이 사료량과 나이 계산기에 계산 예시와 표를 더하고, 강아지 나이 페이지의 노령견 기준 문장을 소형 10살·중형 8살·대형 7살로 바로잡았습니다.' },
  { date: '2026-11-05', text: '혈중알코올농도 계산기에 "언제쯤 술이 깰까" 칸을 더했습니다. 마지막 잔 시각을 넣으면 분해가 느린 사람(시간당 0.010%p) 기준으로 0.03% 아래가 되는 시각까지 함께 보여 줍니다. 나이별 권장 칼로리 페이지에 목표 체중까지 걸리는 기간 계산기를 더했습니다. 기초대사량과 하루 1,200·1,500kcal 아래로 내려가는 식단은 권하지 않도록 하한선을 두었습니다.' },
  { date: '2026-10-15', text: 'BMI 계산표에 한국·세계 기준 비교, 물 섭취량과 강아지·고양이 사료량에 설명과 자주 묻는 질문을 더했습니다. 편집 원칙 페이지를 열고, 서재 글마다 처음 쓴 날과 실제로 고친 날을 따로 적었습니다.' },
  { date: '2026-10-08', text: '업데이트 기록 페이지를 열고, 키·나이·수치별 표 가운데 찾는 사람이 거의 없던 페이지는 검색 결과에서 빼고 사이트 안 표로만 남겼습니다. 혈압·혈당·체중·체지방·아이 키·분유·반려동물·걸음 수·물·카페인 페이지에 관련 물건을 볼 수 있는 쿠팡 파트너스 링크와 대가성 안내 문구를 달았습니다.' },
  { date: '2026-10-03', text: '서재와 계산기 안내 문장을 읽기 쉽게 다듬었습니다(약 200곳).' },
  { date: '2026-09-23', text: '2026-2027 독감 예방접종 무료 대상과 일정, 2026년 국가건강검진 대상자 페이지를 더했습니다.' },
  { date: '2026-09-19', text: '강아지·고양이 나이 계산기에 환산법, 노령 기준, 자주 묻는 질문을 더하고 새 글을 받아 볼 수 있는 RSS 피드를 열었습니다.' },
  { date: '2026-09-13', text: '서재 글 15편을 더하고 소개와 계산 기준 안내를 정리했습니다.' },
  { date: '2026-09-11', text: '추석 음식 칼로리를 더하고 명절 음식 값을 식약처 검색값에 맞췄습니다.' },
  { date: '2026-09-10', text: '아이 키 백분위(만 3~18세), 분유 수유량, 임신 중 체중 증가, 집에서 잰 혈압 기록을 더했습니다.' },
  { date: '2026-09-09', text: 'bodyzip.com 주소를 열고 건강검진 수치 해석(혈압·혈당·콜레스테롤·간수치·요산), 블로그 위젯, 서재 글을 더했습니다. 고혈압 위기 응급 안내와 LDL 목표치를 검토해 고쳤습니다.' },
  { date: '2026-09-08', text: 'BMI·기초대사량·체지방·칼로리·운동·물·출산예정일·배란일·아기 개월수로 문을 열고, 임신 주차, 아기 발달, 걸음 수, 수면, 아이 키 예측, 예방접종 캘린더, 아기 성장 백분위, 반려동물 계산을 더했습니다.' },
];   /* 개인정보처리방침 시행일 — GA4·광고 안내를 넣고 bodyzip.com 을 연 날. 방침 내용을 고칠 때만 바꾼다 */
/* 색인 정리(2026-10-08, 애드센스 신청 전): 마지막 주소 칸이 숫자만인 페이지(키·나이·주수·수치·시각별)는 실제 수요가 있던 주소
 * (data/index-keep.json: 2026-09-06~10-08 GA4 방문 또는 구글 노출 10회 이상)만 색인하고 나머지는 noindex — 페이지·링크·계산은 그대로.
 * 허브·서재·음식·운동처럼 항목이 다른 페이지와 철 페이지(/checkup/2026/)는 늘 색인 */
const INDEX_KEEP = new Set(JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'index-keep.json'), 'utf8')).keep);
const NUM_LEAF = /^([\d.]+|\d+-(boy|girl)|[ehm]\d-(boy|girl)|\d{4}-\d{2}-\d{2}|\d+-\d+)$/;
/* 2026-12-12: 음식·운동 항목 페이지 308장 중 271장이 90일 조회 5회 미만 — 구글 노출이 0으로 떨어진 뒤라 얇은 페이지로 보고, 수요가 있던 주소
 * (data/index-keep-items.json)만 구글 색인에 남긴다. 네이버(주 유입)·링크·계산은 그대로 */
const ITEM_KEEP = new Set(JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'index-keep-items.json'), 'utf8')).keep);
const ITEM_LEAF = /^\/(food|exercise)\/[^/]+\/$/;
/* 2027-01-02 애드센스 신청 전: 숫자만 다른 쪽은 그 쪽에만 있는 내용(data/own-notes.mjs)이 있는 열두 장만 남기고 구글에서 뺀다. 임신 전 체형별 넉 장도 /pregnancy/weight/ 표와 겹쳐 뺀다 */
const thinPage = (u) => { if (/^\/food\/[a-z]+-rank\/$/.test(u)) return false; if (/^\/pregnancy\/weight\/(under|normal|over|obese)\/$/.test(u)) return true; if (ITEM_LEAF.test(u)) return !ITEM_KEEP.has(u); const p = u.split('/').filter(Boolean); return p.length >= 2 && NUM_LEAF.test(p[p.length - 1]) && !INDEX_KEEP.has(u) && !/^\/checkup\/\d{4}\/$/.test(u); };

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const n = (v, unit = '') => `<span class="num">${typeof v === 'number' ? num(v) : v}${unit}</span>`;
const CHEV = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M6 3.5L10.5 8 6 12.5" stroke="#8A948E" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"></path></svg>';
const LOGO = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="2.5" y="6.5" width="19" height="11" rx="2.5" stroke="#1F6F6B" stroke-width="1.6"></rect><path d="M6.5 6.5v4M10 6.5v6M13.5 6.5v4M17 6.5v6" stroke="#1F6F6B" stroke-width="1.6" stroke-linecap="round"></path></svg>';
const pad = (x) => String(x).padStart(2, '0');

/* 상세 쪽은 답(초록 상자)을 설명 글보다 먼저 보인다 (2026-12-27) — 검색으로 바로 들어온 사람이 답부터 보게 */
function heroFirst(html) {
  const L0 = html.indexOf('<p class="lead">'), H = html.indexOf('<div class="hero">'); if (L0 < 0 || H < L0 || /<section|<form/.test(html.slice(L0, H))) return html;
  const end = (i) => { const re = /<div\b|<\/div>/g; re.lastIndex = i; let d = 0, m; while ((m = re.exec(html))) { d += m[0] === '</div>' ? -1 : 1; if (!d) return re.lastIndex; } return -1; };
  let e = end(H); if (e < 0) return html;
  const t = /^\s*<div class="tiles">/.exec(html.slice(e)); if (t) { const e2 = end(e + t[0].length - 19); if (e2 > 0) e = e2; }
  return html.slice(0, L0) + html.slice(H, e) + '\n' + html.slice(L0, H) + html.slice(e);
}
/* 긴 설명은 앞 문장만 보이고 나머지는 「자세히」로 접는다 (2026-12-27) — 글은 그대로 문서 안에 있다. 이미 접힌 구역 안의 것은 건드리지 않는다 */
function foldLong(html) {
  const plain = (t) => t.replace(/<[^>]+>/g, '').trim(), even = (t) => ['a', 'b', 'span', 'em', 'strong'].every((g) => (t.match(new RegExp(`<${g}[ >]`, 'g')) || []).length === (t.match(new RegExp(`</${g}>`, 'g')) || []).length);
  return html.split(/(<details[\s\S]*?<\/details>)/).map((part, i) => i % 2 ? part : part.replace(/<p class="(lead|note)">((?:(?!<\/p>)[\s\S])*)<\/p>/g, (all, cls, t) => {
    if (plain(t).length <= (cls === 'lead' ? 130 : 170)) return all;
    if (cls === 'note' && /^(출처|근거)|법률? 제\d|시행령 제\d/.test(plain(t).slice(0, 90))) return `<details class="more"><summary>근거와 계산 기준</summary><p class="note">${t}</p></details>`;
    let cut = 0;
    for (const m of t.matchAll(/[다요]\.\s+/g)) { const at = m.index + m[0].length; if (!even(t.slice(0, at))) continue; if (cut && plain(t.slice(0, at)).length > 80) break; cut = at; if (plain(t.slice(0, at)).length >= 45) break; }
    if (!cut || plain(t.slice(cut)).length < 40) return all;
    return `<p class="${cls}">${t.slice(0, cut).trim()}</p><details class="more"><summary>자세히</summary><p class="${cls}">${t.slice(cut)}</p></details>`;
  })).join('');
}
function write(url, html) {
  if (!/^\/(guide|about|contact|privacy|terms|method|editorial|updates|embed)/.test(url)) html = foldLong(heroFirst(html));
  const dir = path.join(OUT, url);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  urls.push(url);
}

/* 쿠팡 파트너스 상자 — data/coupang.mjs 의 규칙에 맞는 페이지에만, 대가성 문구와 함께 */
function coupangBox(url, max = 99, lead = '') {
  const items = coupangFor(url).slice(0, max);
  if (!items.length) return '';
  return `<aside class="cp-box${lead ? ' cp-in' : ''}"><p class="cp-h">${lead ? esc(lead) : '함께 쓰면 좋은 물건'}</p><div class="cp-list">${items.map((x) => `<a class="cp-item" href="${x.href}" target="_blank" rel="sponsored noopener">${x.img ? `<img class="cp-img" src="${x.img}" alt="" width="80" height="80" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : ''}<span class="cp-t"><b>${esc(x.label)}</b><small>${esc(x.note)}</small></span><span class="cp-go">쿠팡에서 보기</span></a>`).join('')}</div><p class="cp-note">${DISCLOSURE}</p></aside>\n`;
}
/* 많이 들어오는 계산 페이지(GA4 2026-10 상위)는 상자를 맨 끝 대신 계산기 바로 아래에, 물건 1개만 둔다.
 * 휴대폰 방문자가 끝까지 내려가지 않아 클릭이 거의 없었다(10월 클릭 11·구매 0). 나머지 페이지는 그대로 맨 끝 */
const CP_TOP = new Set(['/bmi/', '/bmi/165/', '/bmi/170/', '/bmi/175/', '/bmr/', '/kcal-need/', '/baby/formula/', '/pet/dog-food/', '/pet/cat-food/', '/water/', '/exercise/']);
/* 2026-11-21 클릭은 본문 30~40% 깊이 상자에서 나왔다(바닥 배너는 55~90%라 거의 안 눌림). 사려는 마음이 있는 페이지는
 * 계산 결과·첫 설명 단락 뒤(375px 기준 약 30~40%)에 한 줄 안내와 함께 둔다. before: 그 h2 단락 바로 앞, 없으면 계산기(</form>) 바로 아래 */
const CP_AT = {
  '/baby/formula/': { before: '계산 예시', lead: '수유량을 확인했다면 — 분유 탈 때 쓰는 물건' },
  '/pet/dog-food/': { before: '몸무게별', lead: '하루 사료량을 확인했다면 — 이런 사료도 있어요' },
  '/pet/cat-food/': { before: '몸무게별', lead: '하루 사료량을 확인했다면 — 이런 사료도 있어요' },
  '/bmi/': { before: '판정 기준', lead: '정상 체중 범위를 확인했다면 — 몸무게를 꾸준히 잴 때' },
  '/kcal-need/': { lead: '목표 칼로리를 정했다면 — 먹는 양을 그램으로 재 볼 때' },
  '/bmr/': { lead: '기초대사량을 확인했다면 — 몸무게·체지방률을 함께 잴 때' },
};

/* 2026-11-16 쿠팡 다이나믹 배너 '고객 관심 기반 추천'(파트너스 배너 1019568, subId bodyzip) — 본문 끝·바닥글 위에 한 번.
 * 보는 사람이 쿠팡에서 본 상품을 띄운다. 폭은 화면에 맞춰 최대 680px, 대가성 문구 함께. 소개·약관·개인정보·계산 방법에는 넣지 않는다 */
/* 광고 차례(2026-12-26) — 한 번 들어올 때 쿠팡과 네이버 쇼핑 중 하나만. 네이버 차례면 쿠팡은 부르지 않고 nshop.js 가 첫 배너 자리에 한 칸 그린다. 시험: ?ad=n / ?ad=c */
const AD_TURN = '<script>(function(w,d){var later=[],wait=[],turn=/[?&]ad=([nc])/.exec(location.search);w.__adN=turn?turn[1]===\'n\':Math.random()<.5;w.__cpLater=function(f){later.push(f)};w.__cpRun=function(){w.__adN=false;while(later.length)later.shift()()};function g(cb){if(w.PartnersCoupang)return cb();wait.push(cb);if(wait.length>1)return;var s=d.createElement(\'script\');s.src=\'https://ads-partners.coupang.com/g.js\';s.onload=function(){while(wait.length)wait.shift()()};d.head.appendChild(s)}w.__cpSlot=function(sub){var slot=d.currentScript.parentNode,box=slot.parentNode;function go(){box.style.display=\'\';g(function(){new w.PartnersCoupang.G({id:1019568,trackingCode:"AF3659962",subId:sub,template:"carousel",width:String(Math.min(680,Math.max(280,slot.clientWidth||680))),height:"200",container:slot})})}if(w.__adN){box.style.display=\'none\';later.push(go)}else go()}})(window,document)</script>';
const DYN_BANNER = `<aside class="cp-dyn"><p class="cp-h">쿠팡 추천 상품</p><div class="cp-dyn-slot"><script>__cpSlot("bodyzipcom")</script></div><p class="cp-note">이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.</p></aside>`;

/* 2026-11-25 쿠팡 다이나믹 배너를 본문 중간으로 — 휴대폰에서 맨 아래까지 내려오는 사람이 적다(사용자 요청).
 * 본문 30% 뒤에서 처음 시작하는 구역·소제목 바로 앞에 넣는다. 그런 자리가 없으면 null — 그때는 맨 아래에 둔다 */
function midInsert(body, html, maxPicks = 2) {
  // 2026-11-25 애드센스 자동 광고처럼 글 사이사이에 — 구역(<section, 없으면 <h2) 사이 1/3·2/3 지점 두 곳(구역이 5개 미만이면 가운데 한 곳).
  // 맨 아래 배너는 shell 이 따로 붙인다
  const s = String(body || '');
  for (const re of [/<section\b/g, /<h2\b/g]) {
    const at = [...s.matchAll(re)].map((m) => m.index);
    if (at.length < 2) continue;
    const picks = at.length >= 5 && maxPicks > 1
      ? [...new Set([Math.max(1, Math.round(at.length / 3)), Math.round((at.length * 2) / 3)])]
      : [Math.max(1, Math.floor(at.length * 0.4))];
    let out = s;
    for (const k of picks.sort((a, b) => b - a)) {        // 뒤에서부터 넣어야 앞 자리가 안 밀린다
      const i = at[Math.min(k, at.length - 1)];
      out = out.slice(0, i) + '\n' + html + '\n' + out.slice(i);
    }
    return out;
  }
  return null;
}

const FOOT_TOOLS = ['/bmi/', '/kcal-need/', '/food/', '/ovulation/', '/due-date/', '/baby/', '/baby/formula/', '/checkup/', '/pace/', '/pet/dog-age/'].map((u) => TOOLS.find((t) => t.url === u)).map((t) => `<a href="${t.url}">${t.icon} ${t.name}</a>`).join('');
/* 묻는 것이 이어지는 새 계산기로 잇는다 (2026-12-27) — 앞에서부터 처음 맞는 줄 하나만 */
const NEXT = [
  [/^\/bmi\//, ['/average-height/', '/waist/', '/obesity-drug/', '/military-bmi/', '/bmr/']], [/^\/(bmr|kcal-need|macro)\//, ['/protein/', '/waist/', '/food/', '/diet/']], [/^\/(bodyfat|weight|diet)\//, ['/muscle/', '/protein/', '/waist/', '/obesity-drug/', '/exercise/']],
  [/^\/heart-rate\//, ['/pulse/', '/pace/', '/exercise/', '/grip/']], [/^\/(exercise|steps)\//, ['/timer/', '/fitness-test/', '/pace/', '/grip/', '/shuttle-run/', '/protein/']], [/^\/ovulation\//, ['/period/', '/due-date/', '/hcg/', '/due-date/ivf/']], [/^\/due-date\/$/, ['/due-date/ivf/', '/hcg/', '/blood-type/', '/anemia/']], [/^\/pregnancy\//, ['/anemia/', '/blood-type/', '/due-date/', '/protein/']],
  [/^\/baby\//, ['/baby/breast-milk/', '/baby/formula/', '/baby/corrected/', '/kids/sleep/']], [/^\/(kids|child-height)\//, ['/kids/obesity/', '/kids/sleep/', '/child-height/', '/kids/']],
  [/^\/liver\//, ['/fib-4/', '/alcohol/', '/waist/', '/a1c/']], [/^\/glucose\//, ['/a1c/', '/homa-ir/', '/egfr/', '/waist/']], [/^\/checkup\//, ['/metabolic/', '/a1c/', '/egfr/', '/anemia/', '/bone-density/']], [/^\/(bp|cholesterol|ldl|hdl|triglyceride|liver|uric)\//, ['/metabolic/', '/a1c/', '/egfr/', '/waist/']],
  [/^\/quit-smoking\//, ['/nicotine-test/', '/depression-test/', '/sleep/', '/alcohol/']],
  [/^\/(sleep|caffeine)\//, ['/depression-test/', '/anxiety-test/', '/sleep/', '/caffeine/']], [/^\/pet\//, ['/pet/dog-pregnancy/', '/pet/chocolate/', '/pet/', '/pet/dog-food/']],
];
/* 읽을거리 → 글 내용에 맞는 계산기 */
const GUIDE_NEXT = {
  'alcohol-bac': 'alcohol liver',
  'alcohol-weight': 'alcohol food',
  'baby-food': 'baby/formula baby/percentile',
  'baby-sleep': 'kids/sleep baby/corrected',
  'baby-vaccines': 'baby flu',
  'blood-pressure-home': 'bp bp/log pulse caffeine',
  'bmi-korea': 'bmi average-height waist obesity-drug',
  'bmr-diet': 'bmr kcal-need diet protein',
  'bodyfat-tape': 'bodyfat waist',
  'bp-lifestyle': 'bp bp/log metabolic waist',
  'caffeine-limit': 'caffeine sleep',
  'calorie-burn': 'exercise food',
  'checkup-read': 'blood-test metabolic liver egfr',
  'child-height': 'child-height kids kids/grade kids/sleep',
  'cholesterol-four': 'cholesterol metabolic',
  'diet-plateau': 'kcal-need diet protein exercise',
  'dog-weight': 'pet/dog-food pet/dog-age',
  'due-date-change': 'due-date due-date/ivf',
  'exercise-intensity': 'heart-rate exercise',
  'formula-enough': 'baby/formula baby/breast-milk',
  'growth-percentile': 'baby/percentile kids kids/obesity baby/corrected',
  'growth-spurt': 'child-height kids/grade',
  'hba1c': 'a1c glucose homa-ir metabolic',
  'liver-numbers': 'liver fib-4 alcohol blood-test',
  'muscle-bmr': 'muscle protein bmr grip',
  'ovulation-irregular': 'ovulation period',
  'prediabetes': 'glucose a1c homa-ir waist',
  'pregnancy-food': 'pregnancy/weight caffeine',
  'pregnancy-weeks': 'due-date pregnancy/week',
  'protein-muscle': 'protein muscle',
  'quit-weight': 'nicotine-test quit-smoking',
  'senior-pet': 'pet/dog-age pet/cat-age',
  'sleep-cycle': 'sleep caffeine',
  'sodium': 'bp food egfr metabolic',
  'steps-goal': 'steps exercise',
  'triglyceride-high': 'cholesterol metabolic',
  'uric-gout': 'uric egfr',
  'waist-belly': 'waist metabolic',
  'walk-vs-run': 'pace steps heart-rate exercise',
  'water-intake': 'water kcal-need',
  'weight-fluctuation': 'weight diet',
};
function nextBox(o) {
  if (o.bare || typeof o.body !== 'string' || o.body.includes('<h2>비슷한 계산기')) return;
  const gs = /^\/guide\/([^/]+)\/$/.exec(o.url || ''), n = gs ? GUIDE_NEXT[gs[1]] && [0, GUIDE_NEXT[gs[1]].split(' ').map((u) => `/${u}/`)] : NEXT.find(([re]) => re.test(o.url || '')); if (!n) return;
  const l = n[1].filter((u) => u !== o.url).map((u) => TOOLS.find((t) => t.url === u)).filter(Boolean).slice(0, !gs && o.url.split('/').length > 3 ? 2 : 4); if (l.length < 2) return;
  const box = `<section class="section"><h2>${gs ? '바로 재 보기' : '이것도 재 보세요'}</h2><div class="tls">${l.slice(0, l.length & ~1).map(tbtn).join('')}</div></section>\n`, at = o.body.lastIndexOf('<p class="note">');
  if (gs) { const k = o.body.search(/<section class="section">\s*(<div[^>]*>)?\s*<h2>다른 글/); if (k > 0) { o.body = o.body.slice(0, k) + box + o.body.slice(k); return; } }
  o.body = at > 0 && !/<section(?![\s\S]*<\/section>)/.test(o.body.slice(at)) && o.body.lastIndexOf('<section', at) <= o.body.lastIndexOf('</section>', at) ? o.body.slice(0, at) + box + o.body.slice(at) : o.body + box;
}
/* 근거와 '참고용' 안내 (2027-01-02) — 몸에 관한 쪽인데 본문에 없으면 맨 끝에 붙인다 */
const REF_RE = /^\/(bmi|bmr|bodyfat|weight|diet|water|sleep|steps|heart-rate|quit-smoking|exercise|caffeine|alcohol|kcal-need|child-height|pregnancy|due-date|ovulation|baby|kids|checkup|fever-medicine|flu|fasting|macro|pet)\//;
const REF_SRC = [[/^\/quit-smoking\//, '되찾은 시간은 UCL(2024) 연구의 개비당 20분, 몸의 회복 단계는 미국 CDC와 보건복지부 금연길라잡이를 따랐습니다.'], [/^\/exercise\//, '소모 칼로리는 Compendium of Physical Activities(2011)의 MET 값으로 계산했습니다.'], [/^\/pregnancy\/week\/$/, '아기 크기는 주차별 평균이고, 검사 시기는 국내 산부인과의 일반적인 일정입니다.'], [/^\/pet\/(dog|cat)-vaccine\/$/, '접종 날짜는 국내 동물병원의 일반적인 일정을 생일에 더한 것입니다.']];
function refNote(o) {
  if (o.bare || typeof o.body !== 'string' || !REF_RE.test(o.url || '')) return;
  const t = o.body.replace(/<script[\s\S]*?<\/script>|<[^>]+>/g, ' ');
  if (/참고용|진단(이|을|하지)|진료를 대신/.test(t)) return;
  const s = o.body.includes('<p class="note">') ? null : REF_SRC.find(([re]) => re.test(o.url));
  o.body += `\n<p class="note">${s ? s[1] + ' <a href="/method/">계산 기준 보기</a> · ' : ''}${/^\/pet\//.test(o.url) ? '참고용이며 수의사의 진료를 대신하지 않습니다.' : '참고용이며 진단이나 치료를 대신하지 않습니다.'}</p>`;
}
function shell(o) {
  nextBox(o); refNote(o);
  /* 숫자 조합 페이지는 구글에만 뺀다('google' → googlebot noindex). robots noindex(모든 검색엔진)로 두면 주 유입인 네이버에서도 빠진다
   * (2026-10-24 감사). noindex: true 는 날짜별 부가 페이지·위젯·약관처럼 어디서도 뺄 것 */
  if (!o.noindex && o.url && thinPage(o.url)) o.noindex = 'google';
  if (o.noindex) NOINDEX.add(o.url);
  if (o.noindex === 'google') GOOGLE_ONLY.add(o.url);
  if (CP_TOP.has(o.url) && typeof o.body === 'string') {
    const at = CP_AT[o.url] || {};
    /* 2026-11-25 상품 상자 대신 다이나믹 배너(사용자 결정) — 자리(계산기 아래·해당 단락 앞)는 그대로 */
    const box = o.noDyn ? coupangBox(o.url, 1, at.lead) : DYN_BANNER;
    const re = at.before && new RegExp(`<section\\b[^>]*>\\s*<h2[^>]*>${at.before}`);
    if (re && re.test(o.body)) { o.body = o.body.replace(re, (m) => box + m); o.cpTop = true; }
    else if (o.body.includes('</form>')) { o.body = o.body.replace('</form>', '</form>\n' + box); o.cpTop = true; }
  }
  const GA = GA_ID ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script><script>if(location.hostname.indexOf('localhost')<0&&location.hostname.indexOf('127.0.0.1')<0&&location.protocol!=='file:'&&!navigator.webdriver&&!/bot|crawl|spider|slurp|yeti|daumoa|bingpreview|headless|lighthouse|scrap|facebookexternalhit|compatible;|mediapartners|adsbot/i.test(navigator.userAgent)){window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${GA_ID}');}</script>\n` : '';
  const ADS = ADSENSE && !o.bare ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE}" crossorigin="anonymous"></script>\n` : '';
  /* 검색 결과의 경로 표시 — 쪽 맨 위 「홈 › 운동 › 악력」 줄을 그대로 읽어 만든다 (2026-12-27) */
  const cm = /<div class="crumb">([\s\S]*?)<\/div>/.exec(o.body || ''), cr = cm ? [...cm[1].matchAll(/<a href="([^"]+)">([^<]+)<\/a>|<span>([^<›]+)<\/span>/g)].map((m) => [m[1] ? m[1].replace(/#.*$/, '') : o.url, (m[2] || m[3]).trim()]) : [];
  if (cr.length && cr[0][0] !== '/') cr.unshift(['/', '홈']);
  const crumbLd = cr.length > 1 && o.url && !o.noindex ? { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: cr.map(([h, t], i) => ({ '@type': 'ListItem', position: i + 1, name: t, item: SITE + h })) } : null;
  const ld = o.ld || { '@context': 'https://schema.org', '@type': 'WebPage', name: o.title, description: o.desc, url: SITE + o.url, inLanguage: 'ko', isPartOf: { '@type': 'WebSite', name: '바디집', url: SITE } };
  if (o.modified) { ld.dateModified = o.modified; MODIFIED.set(o.url, o.modified); }
  const on = (k) => o.nav === k ? ' class="on"' : '';
  const _dyn = o.noDyn || /^\/(about|terms|privacy|method|contact)\//.test(o.url || '') ? '' : DYN_BANNER;
  const _mid = _dyn && !o.cpTop ? midInsert(o.body, _dyn, o.dynMid || 2) : null;   /* dynMid: 1 — 본문에 상품 상자가 따로 있는 페이지는 중간 배너 하나만(2026-11-28 기저귀) */
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
${GA}${ADS}<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.desc)}">
${VERIFY.join('\n')}
${ADSENSE_META}
<link rel="canonical" href="${SITE}${o.url}">
${o.noindex === 'google' ? '<meta name="robots" content="max-image-preview:large">\n<meta name="googlebot" content="noindex">\n' : o.noindex ? '<meta name="robots" content="noindex">\n' : '<meta name="robots" content="max-image-preview:large">\n'}<link rel="alternate" type="application/rss+xml" title="새 글" href="/rss.xml">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
${(o.scripts || []).some((x) => /card/.test(x)) ? `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gowun+Batang:wght@400;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap" media="print" onload="this.media='all'"><noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gowun+Batang:wght@400;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap"></noscript>` : ''}
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700&display=swap" media="(min-width: 768px)">
<link rel="stylesheet" href="/css/style.css">
<script type="application/ld+json">${JSON.stringify(ld)}</script>${crumbLd ? `\n<script type="application/ld+json">${JSON.stringify(crumbLd)}</script>` : ''}
<meta property="og:title" content="${esc(o.title)}">
<meta property="og:description" content="${esc(o.desc)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${SITE}${o.url}">
<meta property="og:image" content="${SITE}/og/${OG_KEYS.has(o.og || o.nav) ? (o.og || o.nav) : 'home'}.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
${_dyn ? AD_TURN : ''}
</head>
<body${o.bare ? ' class="bare"' : o.dark ? ' class="dk"' : ''}>
${o.bare ? o.body : `<div class="app">
<header class="hdr">
  <a class="brand" href="/">${LOGO}<span class="brand-name">바디집</span></a>
  <nav class="nav" aria-label="주요 메뉴"><a href="/bmi/"${on('bmi')}>BMI</a><a href="/food/"${o.nav === 'food' || o.nav === 'bmr' ? ' class="on"' : ''}>칼로리</a><a href="/exercise/"${on('exercise')}>운동</a><a href="/due-date/"${on('preg')}>임신</a><a href="/baby/"${on('baby')}>아기</a><a href="/checkup/"${on('checkup')}>검진</a><a href="/pet/" class="nv-w${o.nav === 'pet' ? ' on' : ''}">반려</a><a href="/guide/" class="nv-w${o.nav === 'guide' ? ' on' : ''}">서재</a></nav>
  <a class="all-btn${o.nav === 'all' ? ' on' : ''}" href="/all/"><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M1 1h5v5H1zM8 1h5v5H8zM1 8h5v5H1zM8 8h5v5H8z" fill="currentColor"/></svg>전체</a>
</header>
${_mid ?? o.body}
${_dyn}<footer class="foot foot2">
  <p class="flabel">계산 찾아보기</p>
  <nav class="fgrid" aria-label="계산 찾아보기">${FOOT_TOOLS}<a href="/guide/">📚 읽을거리</a><a href="/all/">전체 보기 →</a></nav>
  <div class="frow2"><nav><a href="/method/">계산 기준</a><a href="/editorial/">편집 원칙</a><a href="/updates/">업데이트 기록</a><a href="/about/">소개</a><a href="/embed/">위젯</a><a href="/contact/">문의</a><a href="/terms/">이용약관</a><a href="/privacy/">개인정보</a></nav><span>© 바디집 · 갱신 ${o.modified || CONTENT_DATE}</span></div>
  <p class="fnote">계산 결과는 참고용입니다. 건강 상태와 체성분에 따라 실제와 다를 수 있으며, 진단이나 치료를 대신하지 않습니다.</p>
</footer>
</div>`}
<script src="/js/app.js" defer></script>
${(o.scripts || []).map((s) => `<script src="${s}" defer></script>`).join('\n')}
${_dyn ? '<script src="/js/cp-stick.js" data-sub="bodyzipcom" defer></script>\n<script src="https://sajucheop.com/js/nshop.js" defer></script>' : ''}
</body>
</html>`;
}

/* ---------- 조각 ---------- */
const crumb = (items) => `<div class="crumb">${items.map(([h, t]) => h ? `<a href="${h}">${t}</a>` : `<span>${t}</span>`).join('<span>›</span>')}</div>`;
const hero = (o) => `<div class="hero"><div class="hero-label">${o.label}</div><div class="hero-num"><span class="num">${o.value}</span><span class="unit">${o.unit == null ? '' : o.unit}</span></div><div class="hero-sub">${o.sub}</div>${o.bars ? `<div class="bar">${o.bars.map((w) => `<i style="width:${(w * 100).toFixed(1)}%"></i>`).join('')}</div><div class="bar-legend"><span>${o.legendL}</span><span>${o.legendR}</span></div>` : ''}</div>`;
const led = (title, unit, rows) => `<div class="ledger"><div class="lg-head"><h2>${title}</h2><span>${unit}</span></div>${rows.map((r) => `<div class="lg-row"><div class="lbl"><span>${r[0]}</span>${r[2] ? `<small>${r[2]}</small>` : ''}</div><span class="num">${r[1]}</span></div>`).join('')}</div>`;
const tiles = (items) => `<div class="tiles${items.some((t) => String(t.value).length >= 11) ? ' tiles-wide' : ''}">${items.map((t) => `<div class="tile"><small>${t.label}</small><span class="num">${t.value}</span></div>`).join('')}</div>`;
const chips = (items) => `<div class="chips">${items.map((c) => c.on ? `<span class="chip on"><small>${c.label}</small><span class="num">${c.value}</span></span>` : `<a class="chip" href="${c.href}"><small>${c.label}</small><span class="num">${c.value}</span></a>`).join('')}</div>`;
const cells = (items, cols = 3) => `<div class="grid${cols === 2 ? ' grid-2' : cols === 4 ? ' grid-4' : ''}">${items.map((c) => c.on ? `<span class="cell on"><small>${c.label}</small><span class="num">${c.value}</span></span>` : `<a class="cell" href="${c.href}"><small>${c.label}</small><span class="num">${c.value}</span></a>`).join('')}</div>`;
const list = (items) => `<div class="list">${items.map((i) => `<a href="${i.href}"><span class="t"><b>${i.title}</b>${i.sub ? `<small>${i.sub}</small>` : ''}</span>${i.value != null ? `<span class="num">${i.value}</span>` : CHEV}</a>`).join('')}</div>`;
/* 아기·아이 계산 길 — 개월수·예방접종 → 분유량 → 개월별 발달 → 성장 백분위 → 아이 키 백분위 → 예상 키. 허브끼리 같은 줄로 잇는다 */
const BABY_CHAIN = [['/baby/', '개월수·예방접종'], ['/baby/formula/', '분유량'], ['/baby/diaper/', '기저귀 단계'], ['/baby/month/', '개월별 발달'], ['/baby/percentile/', '성장 백분위 (0~3세)'], ['/kids/', '아이 키 백분위 (3~18세)'], ['/child-height/', '부모 키로 예상 키']];
const babyChain = (cur) => `<section class="section"><h2>아기·아이 계산 이어 보기</h2><p class="sub">자라는 순서대로</p><div class="chips" style="flex-wrap:wrap;overflow:visible">${BABY_CHAIN.map(([h, t]) => h === cur ? `<span class="chip on" style="min-width:0;padding:4px 9px">${t}</span>` : `<a class="chip" style="min-width:0;padding:4px 9px" href="${h}">${t}</a>`).join('')}</div></section>`;
const section = (title, sub, inner) => `<section class="section"><h2>${title}</h2>${sub ? `<p class="sub">${sub}</p>` : ''}${inner}</section>`;
const ad = () => `<div class="adslot" aria-hidden="true"></div>`;
const lead = (s) => `<p class="lead">${s}</p>`;
const table = (head, rows) => `<div class="tbl"><table><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr${r.cls ? ` class="${r.cls}"` : ''}>${r.cells.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const nearest = (arr, v) => arr.reduce((a, b) => Math.abs(b - v) < Math.abs(a - v) ? b : a);
const neighbors = (arr, v, k = 2) => { const i = arr.indexOf(v); return arr.slice(Math.max(0, i - k), i + k + 1); };
const k1 = (x) => Math.round(x * 10) / 10;
const NOTE_BMI = `<p class="note">BMI 판정은 대한비만학회 「비만 진료지침 2022」의 아시아·한국인 기준(저체중 18.5 미만, 정상 18.5~22.9, 비만 전단계 23~24.9, 1단계 비만 25~29.9, 2단계 30~34.9, 3단계 35 이상)입니다. 근육량이 많으면 BMI가 높아도 비만이 아닐 수 있고, 허리둘레(남 90cm·여 85cm 이상 복부비만)를 함께 봅니다. 기초대사량은 Mifflin-St Jeor 식입니다. <a href="/method/">계산 기준 보기</a></p>`;

const own = ownNotes({ section, table });
for (const u of OWN_URLS) if (thinPage(u)) throw new Error('own-notes 에 있는데 구글에서 빠진 주소: ' + u);

/* ---------- 격자 ---------- */
const HEIGHTS = []; for (let h = 140; h <= 200; h++) HEIGHTS.push(h);
const WMIN = 40, WMAX = 120;
const WEIGHTS = []; for (let w = WMIN; w <= WMAX; w++) WEIGHTS.push(w);
const WATER_KG = []; for (let w = 40; w <= 120; w += 5) WATER_KG.push(w);
const AGES = [20, 30, 40, 50, 60];
const bmiUrl = (h, w) => w ? `/bmi/${h}/${w}/` : `/bmi/${h}/`;
const foodUrl = (s) => `/food/${s}/`;
const exUrl = (s) => `/exercise/${s}/`;
const EX = Object.fromEntries(EXERCISES.map((e) => [e.slug, e]));
const grid = () => `<script>window.BODYZIP_GRID=${JSON.stringify({ heights: HEIGHTS, wmin: WMIN, wmax: WMAX, water: WATER_KG, foods: FOODS.map((f) => ({ ks: [f.name.replace(/\s*\(.*?\)|\s*\d.*$| 한 .*$| 1개.*$| 1잔.*$| 1병.*$| 1봉.*$| 1장.*$| 1조각.*$/g, '').trim().toLowerCase()].concat(FOOD_ALIAS[f.slug] || []), name: f.name, slug: f.slug })), kidsRange: Object.fromEntries(['m', 'f'].flatMap((s) => KD.KIDS_AGES.map((y) => [(s === 'f' ? 'girl' : 'boy') + y, KD.kidsHeightRange(s, y)]))), kcal: Object.fromEntries(FOODS.map((f) => [f.slug, f.kcal])), exercises: EXERCISES.map((e) => ({ ks: [e.short.toLowerCase()].concat(EX_ALIAS[e.slug] || []), name: e.short, slug: e.slug })), months: BABY_MONTHS, wakes: WAKES, fathers: [FATHERS[0], FATHERS[FATHERS.length - 1]], mothers: [MOTHERS[0], MOTHERS[MOTHERS.length - 1]], steps: [STEPS[0], STEPS[STEPS.length - 1]], diet: [DIET_KG[0], DIET_KG[DIET_KG.length - 1]], drinks: DRINK_PAGES, counts: [DRINK_COUNTS[0], DRINK_COUNTS[DRINK_COUNTS.length - 1]], dogYears: [DOG_YEARS[0], DOG_YEARS[DOG_YEARS.length - 1]], catYears: [CAT_YEARS[0], CAT_YEARS[CAT_YEARS.length - 1]], dogKg: [DOG_KG[0], DOG_KG[DOG_KG.length - 1]], catKg: [CAT_KG[0], CAT_KG[CAT_KG.length - 1]], pctMonths: [PCT_MONTHS[0], PCT_MONTHS[PCT_MONTHS.length - 1]], caffeine: CAFFEINE_PAGES, quitDays: QUIT_DAYS, sys: SYS, dia: DIA, glu: GLU, tc: TC, ldl: LDL, hdl: HDL, tg: TG, alt: ALT, uric: URIC })}</script>`;

/* ---------- BMI 키×몸무게 ---------- */
function bmiPage(h, w) {
  const url = bmiUrl(h, w), b = B.bmiOf(h, w), r = B.normalRange(h), tn = B.toNormal(h, w);
  const swM = B.standardWeight(h, 'm'), swF = B.standardWeight(h, 'f');
  const title = `키 ${h}cm 몸무게 ${w}kg — BMI ${b.bmi} ${b.label.replace(/\s*\(.*\)/, '')} · 정상 체중 ${r.min}~${r.max}kg`;
  const desc = `키 ${h}cm에 몸무게 ${w}kg이면 BMI ${b.bmi}로 ${b.label}입니다. 정상 체중 범위 ${r.min}~${r.max}kg, 표준체중 남 ${swM}kg·여 ${swF}kg${tn.dir === 'ok' ? '' : `, 정상까지 ${tn.kg}kg ${tn.dir === 'lose' ? '감량' : '증량'}`}. 나이별 기초대사량·하루 칼로리, 운동 소모 칼로리, 물 섭취량까지.`;
  const wt = B.water(w), pr = B.protein(w);
  const dur = (kg, d = 500) => { const wk = B.weeksFor(kg, d); return wk < 2 ? `${Math.ceil(kg * 7700 / d)}일` : `${wk}주`; };
  const m2 = Math.pow(h / 100, 2), up = k1(23 * m2 - w), down = k1(w - 18.5 * m2);
  const planRows = tn.dir === 'ok' ? [] : [300, 500, 750].map((d) => ({ cells: [`하루 ${num(d)}kcal ${tn.dir === 'lose' ? '덜' : '더'} 먹기`, dur(tn.kg, d), `${k1(d * 7 / 7700)}kg`] }));
  const bmrRows = AGES.map((a) => { const bm = B.bmr('m', h, w, a), bf = B.bmr('f', h, w, a); return { cells: [`${a}세`, num(bm), num(B.tdee(bm, 'light')), num(bf), num(B.tdee(bf, 'light'))] }; });
  const body = `
${crumb([['/bmi/', 'BMI'], [bmiUrl(h), `${h}cm`], [null, `${w}kg`]])}
<h1 class="title">키 ${h}cm · 몸무게 ${w}kg</h1>
<p class="meta">BMI ${b.bmi} · ${b.label} · 대한비만학회 기준 · 남녀 공통</p>
${lead(`키 ${h}cm에 몸무게 ${w}kg이면 체질량지수(BMI)는 ${b.bmi}로 <b>${b.label}</b>에 해당합니다. 이 키의 정상 체중 범위는 ${r.min}~${r.max}kg이고, 표준체중은 남성 ${swM}kg·여성 ${swF}kg입니다. ${tn.dir === 'ok' ? `정상 범위 안이라 지금 몸무게를 유지하면 됩니다. ${up < 0.5 ? '다만 범위의 위쪽 끝이라 조금만 늘어도 비만 전단계입니다.' : down < 0.5 ? '다만 범위의 아래쪽 끝이라 조금만 줄어도 저체중입니다.' : `위로 ${up}kg, 아래로 ${down}kg 여유가 있습니다.`}` : tn.dir === 'lose' ? `정상 범위에 들어가려면 ${tn.kg}kg을 빼야 하고, 하루 500kcal씩 줄이면 약 ${dur(tn.kg)} 걸립니다.` : `정상 범위에 들어가려면 ${tn.kg}kg을 늘려야 하고, 하루 500kcal씩 더 먹으면 약 ${dur(tn.kg)} 걸립니다.`}`)}
${hero({ label: '체질량지수 (BMI)', value: b.bmi, unit: '', sub: `${b.label} · 정상 18.5~22.9 · 몸무게 ÷ 키(m)² = ${w} ÷ ${(h / 100).toFixed(2)}²`, bars: [Math.min(1, b.bmi / 40)], legendL: '0', legendR: '40' })}
${tiles([{ label: '정상 체중 범위', value: `${r.min}~${r.max}kg` }, { label: '표준체중 (남)', value: `${swM}kg` }, { label: '표준체중 (여)', value: `${swF}kg` }])}
${tn.dir === 'ok' ? section('정상 범위 안', null, `<div class="callout">지금 몸무게는 정상 범위 안입니다. <b>${up < 0.5 ? '0.5kg 미만' : up + 'kg'}</b> 더 늘면 비만 전단계, <b>${down < 0.5 ? '0.5kg 미만' : down + 'kg'}</b> 줄면 저체중이 됩니다. 건강에는 체중보다 허리둘레(남 90cm·여 85cm 미만)와 근육량이 더 중요합니다.</div>`) : section(tn.dir === 'lose' ? `정상 범위까지 ${tn.kg}kg 감량` : `정상 범위까지 ${tn.kg}kg 증량`, '체지방 1kg ≈ 7,700kcal · 하루 결손(또는 잉여)량으로 나눈 기간', table(['방법', '걸리는 기간', '1주에'], planRows) + `<div class="callout">${tn.dir === 'lose' ? '한 주에 1kg 넘게 빼면 근육이 함께 빠지고 요요가 오기 쉽습니다. 0.5~1kg이 안전한 속도입니다. 밥 반 공기와 간식 하나를 빼면 하루 500kcal 정도가 줄어듭니다.' : '근육으로 늘리려면 단백질을 몸무게 1kg당 1.2~1.6g 먹고 근력 운동을 곁들이세요.'}</div>`)}
${section('기초대사량과 하루 필요 칼로리', `키 ${h}cm · ${w}kg 기준 · Mifflin-St Jeor · 하루 칼로리는 '가벼운 활동(주 1~3회 운동)' 기준`, table(['나이', '남 기초대사량', '남 하루 필요', '여 기초대사량', '여 하루 필요'], bmrRows) + list([{ href: '/bmr/', title: '활동량·목표를 바꿔 직접 계산', sub: '감량·유지·증량 섭취 칼로리' }]))}
${section('이 몸무게로 30분 운동하면', 'kcal · MET 기준', tiles([{ label: '걷기 (보통)', value: num(K.burn(EX.walking.met, w, 30)) }, { label: '달리기 (8km/h)', value: num(K.burn(EX['running-8'].met, w, 30)) }, { label: '자전거', value: num(K.burn(EX.cycling.met, w, 30)) }]) + list([{ href: '/exercise/', title: '운동별 소모 칼로리표', sub: `${EXERCISES.length}가지 운동 × 몸무게 × 시간` }]))}
${ad()}
${section('물과 단백질', `${w}kg 기준 하루 권장`, tiles([{ label: '물', value: `${num(wt.ml)}ml` }, { label: '컵 (200ml)', value: `${wt.cups}잔` }, { label: '단백질', value: `${pr.base}~${pr.active}g` }]))}
${section('몸무게가 바뀌면', `키 ${h}cm`, chips(neighbors(WEIGHTS, w, 3).map((x) => ({ label: `${x}kg`, value: B.bmi(h, x), href: bmiUrl(h, x), on: x === w }))))}
${section('키가 바뀌면', `${w}kg`, chips([-10, -5, -3, 0, 3, 5, 10].map((d) => h + d).filter((x) => HEIGHTS.includes(x)).map((x) => ({ label: `${x}cm`, value: B.bmi(x, w), href: bmiUrl(x, w), on: x === h }))))}
${section('알아두면 좋은 것', null, `<div class="doc">
<p><b>BMI는 근육과 지방을 구분하지 못합니다.</b> 같은 ${w}kg이라도 근육이 많은 사람과 체지방이 많은 사람의 건강 상태는 다릅니다. BMI가 23~25인데 허리둘레가 정상이고 운동을 하는 사람은 걱정할 필요가 적습니다. <a href="/bodyfat/">체지방률</a>을 함께 보세요.</p>
<p><b>한국 기준은 세계 기준보다 엄격합니다.</b> WHO는 25 이상을 과체중, 30 이상을 비만으로 보지만 아시아인은 같은 BMI에서 당뇨·고혈압 위험이 더 높아 대한비만학회는 23·25를 씁니다.</p>
<p><b>건강검진 결과표의 판정</b>도 같은 기준입니다. "비만 전단계"는 병이 아니라 관리 구간이라는 뜻이고, 5%만 감량해도(${w}kg이면 ${k1(w * 0.05)}kg) 혈압·혈당이 눈에 띄게 좋아진다는 연구가 많습니다.</p>
</div>`)}
${NOTE_BMI}`;
  /* 키×몸무게 조합 4,941장은 키별 페이지의 몸무게별 표와 겹쳐 검색에서 뺀다(애드센스 '가치가 별로 없는 콘텐츠' 대비, 2026-09-13) — 키별 /bmi/{h}/ 는 색인 */
  write(url, shell({ url, title, desc, body, nav: 'bmi', noindex: 'google' }));
}

/* BMI 결과 칸 — /bmi/ 와 /bmi/{키}/ 의 폼 안에서 bmi.js 가 채운다 */
const BMI_RES = `<div class="res bmi-res" data-bmi-res aria-live="polite" hidden><small data-out="cap"></small><div class="res-big"><span class="num" data-out="big"></span><span class="unit" data-out="unit"></span></div>
<div class="bmi-scale" aria-hidden="true" hidden><div><i></i></div><p><span>저체중</span><span>정상</span><span>전단계</span><span>1단계</span><span>2단계~</span></p></div>
<p class="bmi-go" data-out="go"></p><p data-out="range"></p>
<div class="bmi-next" hidden><a href="/diet/"></a><a href="/guide/waist-belly/">허리둘레도 보기</a></div><div class="fs-t" data-bmi-more hidden><div class="tbl"><table><thead><tr><th>달라지면</th><th>몸무게</th><th>BMI</th><th>판정</th></tr></thead><tbody></tbody></table></div><p data-out="std"></p></div></div>`;
function heightPage(h) {
  const url = bmiUrl(h), r = B.normalRange(h), swM = B.standardWeight(h, 'm'), swF = B.standardWeight(h, 'f');
  const rows = []; for (let w = WMIN; w <= WMAX; w += 2) { const b = B.bmiOf(h, w); rows.push({ cls: b.key === 'ok' ? 'on' : '', cells: [`<a href="${bmiUrl(h, w)}">${w}kg</a>`, String(b.bmi), b.label] }); }
  const title = `키 ${h}cm 정상 체중 ${r.min}~${r.max}kg — 표준체중 남 ${swM}kg·여 ${swF}kg, 몸무게별 BMI표`;
  const desc = `키 ${h}cm의 정상 체중은 ${r.min}~${r.max}kg(BMI 18.5~22.9), 표준체중은 남 ${swM}kg·여 ${swF}kg입니다. 몸무게 ${WMIN}~${WMAX}kg별 BMI와 판정, 나이별 기초대사량을 표로 정리했습니다.`;
  const body = `
${crumb([['/bmi/', 'BMI'], [null, `${h}cm`]])}
<h1 class="title">키 ${h}cm — 정상 체중과 몸무게별 BMI</h1>
<p class="meta">정상 ${r.min}~${r.max}kg · 표준체중 남 ${swM}kg · 여 ${swF}kg · 브로카 ${B.broca(h)}kg</p>
${lead(`키 ${h}cm이면 BMI 18.5~22.9에 해당하는 정상 체중은 ${r.min}kg에서 ${r.max}kg 사이입니다. 표준체중(BMI 22·21)은 남성 ${swM}kg, 여성 ${swF}kg이고, ${k1(23 * Math.pow(h / 100, 2))}kg부터 비만 전단계, ${k1(25 * Math.pow(h / 100, 2))}kg부터 1단계 비만으로 봅니다.`)}
${hero({ label: '정상 체중 범위', value: `${r.min}~${r.max}`, unit: 'kg', sub: `BMI 18.5~22.9 · 표준체중 남 ${swM}kg · 여 ${swF}kg` })}
<form class="quick" data-quick="hw" data-bmi data-hr="${HEIGHTS[0]}-${HEIGHTS[HEIGHTS.length - 1]}" data-wr="${WMIN}-${WMAX}"><label>몸무게를 넣으면 바로</label><div class="quick-row"><div class="quick-in"><input type="hidden" name="h" value="${h}"><input name="w" type="text" inputmode="numeric" placeholder="65"><span>kg</span></div><button class="btn" type="submit">BMI 보기</button></div><p class="due-msg" data-out="msg" aria-live="polite" hidden></p>
${BMI_RES}</form>
${section('몸무게별 BMI', `키 ${h}cm · 2kg 간격 · 몸무게를 누르면 상세`, table(['몸무게', 'BMI', '판정'], rows))}
${ad()}
${section('구간 경계', null, tiles([{ label: '이 아래는 저체중', value: `${k1(18.5 * Math.pow(h / 100, 2))}kg` }, { label: '여기부터 비만 전단계', value: `${k1(23 * Math.pow(h / 100, 2))}kg` }, { label: '여기부터 1단계 비만', value: `${k1(25 * Math.pow(h / 100, 2))}kg` }]))}
${section('기초대사량 (표준체중 기준)', `남 ${swM}kg · 여 ${swF}kg`, table(['나이', '남 기초대사량', '여 기초대사량'], AGES.map((a) => ({ cells: [`${a}세`, num(B.bmr('m', h, swM, a)), num(B.bmr('f', h, swF, a))] }))))}
${section('키가 바뀌면', '정상 체중 범위', chips(neighbors(HEIGHTS, h, 3).map((x) => { const rr = B.normalRange(x); return { label: `${x}cm`, value: `${rr.min}~${rr.max}`, href: bmiUrl(x), on: x === h }; })))}
${NOTE_BMI}`;
  write(url, shell({ url, title, desc, body, nav: 'bmi', scripts: ['/js/bmi.js'] }));
}

function bmiIndex() {
  const rows = HEIGHTS.filter((h) => h % 5 === 0).map((h) => { const r = B.normalRange(h); return { cells: [`<a href="${bmiUrl(h)}">${h}cm</a>`, `${r.min}~${r.max}`, String(B.standardWeight(h, 'm')), String(B.standardWeight(h, 'f'))] }; });
  const body = `
${crumb([['/', '홈'], [null, 'BMI']])}
<h1 class="title">BMI 계산기</h1>
<p class="meta">키와 몸무게만 넣으면 정상 체중까지 · 대한비만학회 기준</p>
<form class="quick" data-quick="hw" data-bmi data-hr="${HEIGHTS[0]}-${HEIGHTS[HEIGHTS.length - 1]}" data-wr="${WMIN}-${WMAX}"><label>키와 몸무게를 넣으면 바로 나와요</label><div class="quick-row"><div class="quick-in"><input name="h" type="text" inputmode="numeric" placeholder="키" aria-label="키"><span>cm</span></div><div class="quick-in"><input name="w" type="text" inputmode="decimal" placeholder="몸무게" aria-label="몸무게"><span>kg</span></div><button class="btn" type="submit">계산</button></div><p class="due-msg" data-out="msg" aria-live="polite" hidden></p>
${BMI_RES}${KEEP}</form>
${lead('BMI(체질량지수)는 몸무게(kg)를 키(m)의 제곱으로 나눈 값입니다. 한국 기준으로 18.5 미만은 저체중, 18.5~22.9 정상, 23~24.9 비만 전단계, 25 이상 비만입니다. 키를 누르면 몸무게별 BMI 표와 나이별 기초대사량이 나옵니다.')}
${section('키별 정상 체중', 'kg · 5cm 간격 (사이 키는 검색창에)', table(['키', '정상 체중', '표준체중 남', '표준체중 여'], rows))}
${ad()}
${section('판정 기준', '대한비만학회 비만 진료지침 (아시아·한국인)', table(['BMI', '판정', '뜻'], [{ cells: ['18.5 미만', '저체중', '영양 부족·골다공증 위험'] }, { cells: ['18.5 ~ 22.9', '정상', '유지'] }, { cells: ['23 ~ 24.9', '비만 전단계', '과체중 · 관리 구간'] }, { cells: ['25 ~ 29.9', '1단계 비만', '식이·운동 개선 필요'] }, { cells: ['30 ~ 34.9', '2단계 비만', '의학적 관리 권장'] }, { cells: ['35 이상', '3단계 비만', '고도비만 · 치료 대상'] }]))}
${section('한국 기준과 세계 기준', '같은 BMI라도 기준에 따라 판정이 다릅니다. 한국인은 같은 BMI에서도 당뇨병·고혈압 위험이 먼저 올라가 기준을 낮춰 잡습니다', table(['판정', '한국 (대한비만학회)', '세계 (WHO)'], [{ cells: ['저체중', '18.5 미만', '18.5 미만'] }, { cells: ['정상', '18.5 ~ 22.9', '18.5 ~ 24.9'] }, { cells: ['과체중', '23 ~ 24.9 (비만 전단계)', '25 ~ 29.9'] }, { cells: ['비만', '25 이상', '30 이상'] }]) + list([{ href: '/guide/bmi-korea/', title: 'BMI 23이면 과체중? 한국 기준이 다른 이유', sub: '서재' }]))}
${section('BMI만으로 부족할 때', 'BMI는 근육과 지방을 구분하지 못합니다. 아래를 함께 보면 정확해집니다', list([
  { href: '/guide/waist-belly/', title: '허리둘레 — 남 90cm·여 85cm 이상이면 복부비만', sub: 'BMI가 정상이어도 배가 나왔다면' },
  { href: '/bodyfat/', title: '체지방률 계산기', sub: '줄자로 재는 허리·목둘레 공식' },
  { href: '/bmr/', title: '기초대사량과 하루 필요 칼로리', sub: '감량·증량 섭취량까지' },
  { href: '/pregnancy/weight/', title: '임신 중 체중 증가 계산기', sub: '임신 전 BMI로 권장 범위' },
]))}
${section('자주 묻는 것', null, `<div class="doc">
<p><b>BMI 23이면 과체중인가요?</b> 한국 기준으로 23~24.9는 비만 전단계이고, WHO 기준으로는 정상 범위입니다. 한국인은 같은 BMI에서도 당뇨병·고혈압 위험이 먼저 올라가서 기준을 낮춰 잡습니다.</p>
<p><b>근육이 많으면 BMI가 높게 나오나요?</b> 네. BMI는 몸무게만 보기 때문에 근육이 많은 사람은 실제보다 높게 나옵니다. 허리둘레나 체지방률을 함께 보세요.</p>
<p><b>임신 중에도 BMI로 보나요?</b> 임신 중에는 지금 몸무게 대신 임신 전 BMI를 기준으로 권장 체중 증가 범위를 봅니다. 정상 BMI라면 출산까지 11.5~16kg이 권장 범위입니다.</p>
<p><b>표준체중과 정상 체중은 다른가요?</b> 표준체중은 BMI 22(남)·21(여)에 해당하는 한 점이고, 정상 체중은 BMI 18.5~22.9 범위입니다. "적정 체중"은 보통 이 범위를 말합니다.</p>
<p><b>미용 체중이라는 것도 있나요?</b> 의학 기준은 아니고, 흔히 BMI 19~20 정도를 말합니다. 정상 범위 아래쪽이라 무리하게 맞출 필요는 없습니다.</p>
<p><b>어린이·청소년도 같은 기준인가요?</b> 아닙니다. 만 18세 이하는 성별·나이별 성장도표의 백분위수(95 이상 비만)를 씁니다. 이 표는 성인 기준입니다.</p>
</div>`)}
${NOTE_BMI}`;
  write('/bmi/', shell({ url: '/bmi/', title: `BMI 계산기 · 계산표 — 키별 정상 체중·표준체중 (${YEAR})`, desc: '키 140~200cm의 정상 체중 범위와 표준체중, 몸무게별 BMI 판정을 대한비만학회 기준으로 정리했습니다. 키와 몸무게만 넣으면 바로 나옵니다.', body, nav: 'bmi', modified: '2026-12-27', scripts: ['/js/remember.js', '/js/bmi.js'] }));
}

/* ---------- 기초대사량 · 체지방 (그 자리 계산) ---------- */
/* 2026-12-26 넣은 값 기억하기 — 체크했을 때만 이 기기에(src/js/remember.js). /bmi/·/bmr/·/bodyfat/·/macro/ 가 같은 값을 쓴다 */
const KEEP = `<div class="ye-checks"><label><input type="checkbox" data-keep><b style="font-weight:inherit">넣은 값 기억하기 · <small>이 기기에만 두고 다른 계산기에도 채워 드려요. 체크를 풀면 지워요</small></b></label></div>`;
/* 아기 쪽(/baby/formula/ · /baby/percentile/)은 어른 값과 섞이지 않게 따로 둔다 — src/js/baby-keep.js */
const BABY_KEEP = (to) => `<div class="ye-checks"><label><input type="checkbox" data-baby-keep><b style="font-weight:inherit">넣은 값 기억하기 · <small>이 기기에만 두고 ${to}에도 채워 드려요. 체크를 풀면 지워요</small></b></label></div><p class="sub" data-kept hidden></p>`;
function bmrPage() {
  const rows = [['m', 170, 65], ['m', 175, 75], ['m', 180, 80], ['f', 155, 50], ['f', 160, 55], ['f', 165, 60]].map(([s, h, w]) => { const b = B.bmr(s, h, w, 30); return { cells: [`${s === 'm' ? '남' : '여'} ${h}·${w}kg`, num(b), num(B.tdee(b, 'sedentary')), num(B.tdee(b, 'light')), num(B.tdee(b, 'moderate'))] }; });
  const body = `
${crumb([['/', '홈'], [null, '기초대사량']])}
<h1 class="title">기초대사량 계산기</h1>
<p class="meta">하루에 얼마나 먹으면 되는지까지</p>
<form class="quick live calc c2" data-live="bmr">
<div class="ye-grid g2">
<div class="ye-f full"><span>성별</span><select data-k="sex" data-seg="tight" aria-label="성별"><option value="m">남자</option><option value="f">여자</option></select></div>
<div class="ye-f"><span>나이</span><input data-k="age" type="text" inputmode="numeric" value="30" aria-label="나이"></div>
<div class="ye-f"><span>키 (cm)</span><input data-k="h" type="text" inputmode="decimal" value="170" aria-label="키"></div>
<div class="ye-f full"><span>몸무게 (kg)</span><div class="stepper"><button type="button" data-step="-1" aria-label="몸무게 줄이기">−</button><input data-k="w" type="text" inputmode="decimal" value="65" aria-label="몸무게"><button type="button" data-step="1" aria-label="몸무게 늘리기">+</button></div></div>
<div class="ye-f full"><span>얼마나 움직이나요</span><select data-k="act" aria-label="활동량">${B.ACTIVITY.map((a) => `<option value="${a.key}"${a.key === 'light' ? ' selected' : ''}>${a.label}</option>`).join('')}</select></div>
</div>
<div class="res" aria-live="polite"><small>기초대사량</small><span class="res-big"><b data-out="bmr"></b> kcal</span><p>움직이는 것까지 더하면 하루 <b><span data-out="tdee"></span>kcal</b>를 써요.</p></div>
<dl class="c2-r"><div><dt>살을 빼려면 (하루)</dt><dd><span data-out="lose"></span>kcal</dd></div><div><dt>살을 찌우려면 (하루)</dt><dd><span data-out="gain"></span>kcal</dd></div><div><dt>단백질</dt><dd data-out="protein"></dd></div><div><dt>BMI</dt><dd data-out="bmi"></dd></div><div><dt>다른 식(해리스-베네딕트)으로</dt><dd><span data-out="hb"></span>kcal</dd></div></dl>
<div class="c2-w">살을 빼더라도 기초대사량보다 적게 먹지는 마세요.</div>
${KEEP}
</form>
${lead('기초대사량(BMR)은 아무것도 하지 않고 누워만 있어도 몸이 쓰는 에너지입니다. 여기에 활동량 계수를 곱한 것이 하루 필요 칼로리(TDEE)이고, 이보다 적게 먹으면 빠지고 많이 먹으면 늘어납니다. 하루 500kcal을 줄이면 한 주에 약 0.5kg이 빠집니다.')}
${section('예시', '30세 · kcal', table(['조건', '기초대사량', '안 움직임', '가볍게', '보통'], rows))}
${ad()}
${section('활동량 계수', null, table(['활동량', '계수', '기준'], B.ACTIVITY.map((a) => ({ cells: [a.label.split(' (')[0], String(a.f), a.label.includes('(') ? a.label.split('(')[1].replace(')', '') : ''] }))))}
${section('알아두면 좋은 것', null, `<div class="doc">
<p><b>기초대사량보다 적게 먹지 마세요.</b> 장기간 BMR 아래로 먹으면 근육이 빠지고 대사가 떨어져 오히려 살이 안 빠지는 몸이 됩니다. 감량은 TDEE에서 300~500kcal을 빼는 선이 안전합니다.</p>
<p><b>식은 두 가지가 있습니다.</b> Mifflin-St Jeor(1990)는 현대인에게 가장 잘 맞는다고 평가돼 기본으로 쓰고, Harris-Benedict(1919·1984 개정)는 비교용으로 함께 보여줍니다. 둘의 차이는 보통 5% 안입니다.</p>
<p><b>근육이 많으면 실제 대사량은 더 높습니다.</b> 식은 평균적인 체성분을 가정하므로 체지방률을 알면 <a href="/bodyfat/">Katch-McArdle 방식</a>이 더 정확합니다.</p>
</div>`)}
${section('이어서 계산하기', null, list([{ href: '/macro/', title: '탄단지 계산기', sub: '하루 칼로리를 탄수화물·단백질·지방 g으로' }, { href: '/bmi/', title: 'BMI · 정상 체중', sub: '키·몸무게별 판정' }, { href: '/food/', title: '음식 칼로리 사전', sub: '하루 섭취량을 채우는 음식들' }, { href: '/exercise/', title: '운동 소모 칼로리', sub: '몸무게·시간별' }]))}
${NOTE_BMI}`;
  write('/bmr/', shell({ url: '/bmr/', modified: '2026-12-27', title: '기초대사량 계산기 — 하루 필요 칼로리와 감량·증량 섭취량', desc: '성별·나이·키·몸무게·활동량을 넣으면 기초대사량(Mifflin-St Jeor)과 하루 필요 칼로리, 감량·증량 섭취 칼로리, 단백질 권장량이 바로 나옵니다.', body, nav: 'bmr', scripts: ['/js/remember.js', '/js/engine.js', '/js/live.js'] }));
}

function bodyfatPage() {
  const body = `
${crumb([['/', '홈'], [null, '체지방률']])}
<h1 class="title">체지방률 계산기</h1>
<p class="meta">키·허리·목(여성은 엉덩이 추가) 둘레로 추정 · 인바디 없이 · 오차 ±3~4%p</p>
<form class="quick live calc c2" data-live="bodyfat">
<select data-k="sex" data-seg aria-label="성별"><option value="m">남자</option><option value="f">여자</option></select>
<div class="ye-grid g2">
<div class="ye-f"><span>키 (cm)</span><div class="stepper"><button type="button" data-step="-1" aria-label="키 줄이기">−</button><input data-k="h" type="text" inputmode="decimal" value="175" aria-label="키"><button type="button" data-step="1" aria-label="키 늘리기">+</button></div></div>
<div class="ye-f"><span>허리둘레 (cm)</span><div class="stepper"><button type="button" data-step="-1" aria-label="허리둘레 줄이기">−</button><input data-k="waist" type="text" inputmode="decimal" value="85" aria-label="허리둘레"><button type="button" data-step="1" aria-label="허리둘레 늘리기">+</button></div></div>
<div class="ye-f"><span>목둘레 (cm)</span><div class="stepper"><button type="button" data-step="-1" aria-label="목둘레 줄이기">−</button><input data-k="neck" type="text" inputmode="decimal" value="38" aria-label="목둘레"><button type="button" data-step="1" aria-label="목둘레 늘리기">+</button></div></div>
<div class="ye-f" data-row="hip" hidden><span>엉덩이둘레 (cm)</span><div class="stepper"><button type="button" data-step="-1" aria-label="엉덩이둘레 줄이기">−</button><input data-k="hip" type="text" inputmode="decimal" value="95" aria-label="엉덩이둘레"><button type="button" data-step="1" aria-label="엉덩이둘레 늘리기">+</button></div></div>
<div class="ye-f"><span>몸무게 (없어도 돼요)</span><div class="stepper"><button type="button" data-step="-1" aria-label="몸무게 줄이기">−</button><input data-k="w" type="text" inputmode="decimal" value="" placeholder="kg" aria-label="몸무게"><button type="button" data-step="1" aria-label="몸무게 늘리기">+</button></div></div>
</div>
<div class="res" aria-live="polite"><small>체지방률</small><div class="res-big"><b data-out="pct">—</b><span class="unit" data-out="cat"></span></div><p data-out="mass" hidden>지방 <b data-out="fat"></b>, 나머지 <b data-out="lean"></b></p></div>
<p class="sub">허리는 남자는 배꼽 높이, 여자는 가장 잘록한 곳을 재요.</p>
${KEEP}
</form>
${lead('줄자 하나로 체지방률을 어림하는 방법입니다. 미 해군이 신체검사에 쓰는 공식으로, 허리·목·키(여성은 엉덩이) 둘레로 계산하며 인바디와 대체로 ±3~4%p 안에서 맞습니다. 아침 공복에, 줄자를 피부에 붙이되 조이지 않게 재세요.')}
${section('판정 기준', 'ACE(미국운동협의회) 분류', table(['구분', '남성', '여성'], [{ cells: ['필수 지방', '2~5%', '10~13%'] }, { cells: ['운동선수', '6~13%', '14~20%'] }, { cells: ['건강', '14~17%', '21~24%'] }, { cells: ['평균', '18~24%', '25~31%'] }, { cells: ['비만', '25% 이상', '32% 이상'] }]))}
${ad()}
${section('알아두면 좋은 것', null, `<div class="doc">
<p><b>재는 위치가 가장 중요합니다.</b> 허리는 배꼽 높이에서 숨을 내쉰 뒤, 목은 후두(목젖) 바로 아래, 엉덩이는 가장 넓은 곳입니다. 같은 사람이 아침·저녁에 재면 2cm 이상 차이 나니 조건을 고정하세요.</p>
<p><b>건강 상태는 BMI보다 이 숫자로 더 잘 알 수 있습니다.</b> 체중이 정상이어도 체지방률이 높으면(마른 비만) 대사 질환 위험이 있고, 반대로 BMI가 높아도 체지방률이 낮으면 근육형입니다.</p>
<p><b>인바디와 다르면?</b> 인바디는 수분 상태에 따라 흔들리고 이 공식은 둘레 측정 오차에 흔들립니다. 절대값보다 같은 방법으로 잰 변화 추이를 보세요.</p>
</div>`)}
${section('이어서 계산하기', null, list([{ href: '/bmr/', title: '기초대사량·하루 칼로리', sub: '감량 섭취량' }, { href: '/bmi/', title: 'BMI · 정상 체중', sub: '키·몸무게별' }, { href: '/exercise/', title: '운동 소모 칼로리', sub: '몸무게·시간별' }]))}
<p class="note">Hodgdon & Beckett(1984) 미 해군 공식입니다. 임신 중이거나 근육량이 매우 많은 경우 오차가 커집니다. <a href="/method/">계산 기준 보기</a></p>`;
  write('/bodyfat/', shell({ url: '/bodyfat/', title: '체지방률 계산기 — 줄자로 재는 허리·목둘레 공식 (인바디 없이)', desc: '키·허리둘레·목둘레(여성은 엉덩이둘레)로 체지방률을 계산합니다. 미 해군 공식, 남녀 판정 기준, 체지방량과 제지방량.', body, nav: 'bmr', scripts: ['/js/remember.js', '/js/engine.js', '/js/live.js'] }));
}

/* ---------- 음식 칼로리 ---------- */
const BURN_EX = ['walking', 'brisk-walking', 'running-8', 'cycling', 'swimming', 'stairs'];
/* 먹은 양 바꾸기 (2026-12-27) — 1인분에 g·ml 가 적힌 음식은 무게로도 넣는다 */
function eatForm(f) {
  const m = /(\d+(?:\.\d+)?)\s*(g|ml)/i.exec(f.serving), g = m ? +m[1] : 0, u = m ? m[2] : '', st = g >= 200 ? 50 : 10;
  const step = (k, v, by, name) => `<div class="ye-f"><span>${name}</span><div class="stepper"><button type="button" data-step="-${by}" aria-label="${name} 줄이기">−</button><input data-k="${k}" type="text" inputmode="decimal" value="${v}" aria-label="${name}" autocomplete="off"><button type="button" data-step="${by}" aria-label="${name} 늘리기">+</button></div></div>`;
  return `<form class="quick live calc c2" data-eat data-kcal="${f.kcal}" data-g="${g}" data-u="${u}" data-name="${esc(f.name)}"><div class="ye-grid g2">${step('n', 1, 0.5, `몇 인분 (${f.serving.length > 7 ? '적힌 양 = 1' : f.serving + ' = 1'})`)}${g ? step('g', g, st, `무게로 (${u})`) : ''}</div><div class="res" aria-live="polite"><small>내가 먹은 칼로리</small><div class="res-big"><b data-out="k">${num(f.kcal)}</b><span class="unit">kcal</span></div><p data-out="s">밥 ${K.bowls(f.kcal)}공기 · 60kg이 걸으면 ${K.minutesFor(f.kcal, 3, 60)}분</p></div></form>`;
}
/* 상표 음식 묶음 (2026-12-27) — 견주는 화면 넷. 많이 들은 것을 나란히 볼 수 있게 나트륨(라면)이나 당류를 함께 */
const BRAND_SETS = [
  { g: 'ramen', url: '/food/ramen-rank/', h: '라면 칼로리 순위', key: 'na', kn: '나트륨', ku: 'mg', more: '컵라면까지', words: '신라면·불닭볶음면·짜파게티', src: 'ramen', tips: ['국물을 남기면 나트륨이 많이 줄어요. 볶음면은 소스를 덜 넣어 보세요.', '하루 나트륨 기준은 2,000mg이에요. 국물 라면 하나면 거의 다 차요.', '밥 한 공기를 말면 300kcal가 더해져요.', '컵누들처럼 당면으로 만든 것은 칼로리가 낮지만 나트륨은 적지 않아요.'] },
  { g: 'snack', url: '/food/snack-rank/', h: '과자 칼로리 순위', key: 'sugar', kn: '당류', ku: 'g', more: '초코파이는 한 개', words: '새우깡·초코파이·빼빼로', tips: ['봉지마다 크기가 달라요. 견줄 때는 100g당 칼로리를 보세요.', '파이는 한 개 기준이에요. 두 개 먹으면 두 배예요.', '하루 당류 기준은 100g이에요.'] },
  { g: 'ice', url: '/food/icecream-rank/', h: '아이스크림 칼로리 순위', key: 'sugar', kn: '당류', ku: 'g', more: '한 개 기준', words: '메로나·월드콘·붕어싸만코', tips: ['하드는 대체로 가볍고, 콘과 샌드는 과자까지 더해 높아요.', '칼로리가 낮아도 당류는 비슷한 것이 많아요.', '하루 당류 기준은 100g이에요.'] },
  { g: 'drink', url: '/food/drink-rank/', h: '음료수 칼로리 순위', key: 'sugar', kn: '당류', ku: 'g', more: '한 캔 기준', words: '칠성사이다·핫식스·밀키스', tips: ['같은 캔이라도 크기가 달라요. 양을 함께 보세요.', '에너지음료는 <a href="/caffeine/">카페인</a>도 확인하세요.', '하루 당류 기준은 100g이에요. 큰 캔 하나면 40g 안팎이에요.'] },
  { g: 'burger', eat: true, url: '/food/burger-rank/', h: '햄버거 칼로리 순위', key: 'na', kn: '나트륨', ku: 'mg', more: '버거 한 개, 세트 아님', words: '빅맥·와퍼·싸이버거', tips: ['버거만 셈한 값이에요. 세트는 감자튀김과 음료가 더해져요.', '음료를 제로로 바꾸면 100kcal 넘게 줄어요.', '치즈와 패티가 늘수록 나트륨도 같이 늘어요.'] },
  { g: 'cafe', eat: true, url: '/food/cafe-rank/', h: '카페 음료 칼로리 순위', key: 'sugar', kn: '당류', ku: 'g', more: '한 잔 기준', words: '메가커피·컴포즈·스타벅스', tips: ['가게마다 컵 크기가 달라요. 양을 함께 보세요.', '아메리카노는 한 잔에 20kcal이 안 돼요.', '시럽을 빼거나 줄이면 당류가 크게 줄어요.', '잠이 걱정되면 <a href="/caffeine/">카페인 계산기</a>도 보세요.'] },
];
const brandRows = (st, on = '') => FOODS.filter((x) => x.label && x.label.g === st.g).sort((a, b) => b.kcal - a.kcal || a.slug.localeCompare(b.slug)).map((x) => ({ cls: x.slug === on ? 'on' : '', cells: [`<a href="${foodUrl(x.slug)}">${x.name}</a><br><small>${x.serving}</small>`, num(x.kcal), `${num(x.label[st.key])}${st.ku}`] }));
const BRAND_SRC = `<a href="https://various.foodsafetykorea.go.kr/nutrient/" target="_blank" rel="noopener">식품의약품안전처 식품영양성분 데이터베이스</a>`;
function brandPages() {
  for (const [g, L] of Object.entries(BRAND_OF)) for (const x of L) if (!FOODS.some((f) => f.slug === x)) throw new Error('BRAND_OF 에 없는 음식: ' + g + '/' + x);
  for (const st of BRAND_SETS) {
    const L = FOODS.filter((x) => x.label && x.label.g === st.g).sort((a, b) => b.kcal - a.kcal), hi = L[0], lo = L[L.length - 1], top = L.slice().sort((a, b) => b.label[st.key] - a.label[st.key]);
    const bars = top.slice(0, 5);
    const body = `
${crumb([['/food/', '음식 칼로리'], [null, st.h]])}
<h1 class="title">${st.h}</h1>
<p class="meta">${L.length}가지 · ${st.more} · ${st.eat ? '식약처 외식 자료' : '제품에 적힌 영양 표시 기준'}</p>
<div class="bk-t"><div><small>가장 높아요</small><b>${num(hi.kcal)}<i>kcal</i></b><span>${hi.name}</span></div><div><small>가장 낮아요</small><b>${num(lo.kcal)}<i>kcal</i></b><span>${lo.name}</span></div></div>
<div class="segs bk-s" data-bks hidden role="group" aria-label="줄 세우기"><button type="button" class="on" aria-pressed="true" data-k="1" data-d="-1">칼로리 높은</button><button type="button" aria-pressed="false" data-k="1" data-d="1">칼로리 낮은</button><button type="button" aria-pressed="false" data-k="2" data-d="1">${st.kn} 적은</button></div>
<div class="bk" data-long>${table(['이름', 'kcal', st.kn], brandRows(st))}</div>
${ad()}
${section(`${st.kn}${st.key === 'sugar' ? '가' : '이'} 많은 다섯`, `하루 기준 ${num(DAY_VAL[st.key])}${st.ku}와 견주면`, `<div class="bk-b">${bars.map((x) => `<p><a href="${foodUrl(x.slug)}">${x.name}</a><i><u style="width:${Math.min(100, x.label[st.key] / DAY_VAL[st.key] * 100).toFixed(0)}%"></u></i><b>${Math.round(x.label[st.key] / DAY_VAL[st.key] * 100)}%</b></p>`).join('')}</div>`)}
${L.length < 10 ? '' : section(`${st.kn}${st.key === 'sugar' ? '가' : '이'} 적은 다섯`, '낮은 것부터', `<div class="bk-b">${top.slice(-5).reverse().map((x) => `<p><a href="${foodUrl(x.slug)}">${x.name}</a><i><u style="width:${Math.min(100, x.label[st.key] / DAY_VAL[st.key] * 100).toFixed(0)}%"></u></i><b>${num(x.label[st.key])}${st.ku}</b></p>`).join('')}</div>`)}
${section('알아두면 좋은 것', null, `<ul class="c2-l">${st.tips.map((t) => `<li>${t}</li>`).join('')}</ul>`)}
${section('다른 순위', null, `<div class="tls">${BRAND_SETS.filter((x) => x !== st).map((x) => `<a class="tl" href="${x.url}"><span><b>${x.h}</b><small>${x.words}</small></span></a>`).join('')}<a class="tl" href="/today/"><span><b>오늘 먹은 것</b><small>담으면 더해 줘요</small></span></a></div>`)}
<p class="note">${BRAND_SRC}에 ${st.eat ? '실린' : '제조사가 신고한'} 값을 한 ${st.g === 'cafe' ? '잔' : '개'} 양으로 셈하고 5kcal 단위로 맞췄습니다. 제품이 바뀌면 값도 달라지니 ${st.eat ? '매장' : '봉지'}에 적힌 표시가 먼저입니다. 순위는 여기 모은 ${L.length}가지 안에서 매긴 것입니다.</p>`;
    write(st.url, shell({ url: st.url, nav: 'food', og: 'food', modified: '2026-12-27', title: `${st.h} — ${st.words} ${L.length}가지 비교 (${st.kn} 포함)`, desc: `${L.slice(0, 3).map((x) => `${x.name} ${num(x.kcal)}kcal`).join(', ')} 순으로 높고 ${lo.name}이(가) ${num(lo.kcal)}kcal로 가장 낮습니다. ${L.length}가지의 칼로리와 ${st.kn}${st.key === 'sugar' ? '를' : '을'} 한눈에 견주어 보세요.`.replace(/(.)이\(가\)/g, (m, c) => c + ((c.charCodeAt(0) - 0xac00) % 28 > 0 ? '이' : '가')), body, scripts: ['/js/today.js'] }));
  }
}
/* 상표가 없는 예전 음식 쪽(라면 한 봉지, 햄버거…)에도 상표별 표를 붙인다 */
const BRAND_OF = { ramen: ['ramen', 'cup-ramen', 'cup-noodle-small', 'ramyeon-tteok'], burger: ['hamburger', 'cheeseburger', 'chicken-burger'], cafe: ['americano', 'americano-iced', 'latte', 'vanilla-latte', 'caramel-macchiato', 'green-tea-latte', 'frappuccino'], drink: ['cider', 'cola', 'energy-drink', 'sports-drink'], ice: ['ice-cream', 'yogurt-icecream'] };
function foodPage(f) {
  const lb = f.label, st = lb && BRAND_SETS.find((x) => x.g === lb.g), near = !lb && BRAND_SETS.find((x) => (BRAND_OF[x.g] || []).includes(f.slug));
  const url = foodUrl(f.slug);
  const same = FOODS.filter((x) => x.cat === f.cat && x.slug !== f.slug).slice(0, 8);
  const tiny = f.kcal < 30;
  const title = tiny ? `${f.name} 칼로리 — ${num(f.kcal)}kcal (${f.serving}) · 칼로리가 거의 없는 음식` : `${f.name} 칼로리 — ${num(f.kcal)}kcal (${f.serving}) · 밥 ${K.bowls(f.kcal)}공기 · 태우려면 걷기 ${K.minutesFor(f.kcal, EX.walking.met, 60)}분`;
  const desc = tiny ? `${f.name}(${f.serving}): 약 ${num(f.kcal)}kcal로 칼로리가 거의 없습니다. 같은 종류 음식과 비교.` : `${f.name}(${f.serving}): 약 ${num(f.kcal)}kcal, 밥 ${K.bowls(f.kcal)}공기와 같습니다.${f.per100 ? ` 100g당 ${num(f.per100)}kcal.` : ''} 60kg 기준 걷기 ${K.minutesFor(f.kcal, EX.walking.met, 60)}분, 달리기 ${K.minutesFor(f.kcal, EX['running-8'].met, 60)}분이면 태웁니다. 같은 종류 음식과 비교.`;
  const burnRows = BURN_EX.map((s) => ({ cells: [EX[s].short].concat([50, 60, 70, 80].map((kg) => `${K.minutesFor(f.kcal, EX[s].met, kg)}분`)) }));
  const body = `
${crumb([['/food/', '음식 칼로리'], [null, f.name]])}
<h1 class="title">${f.name} 칼로리</h1>
<p class="meta">${f.serving} 기준 · ${f.cat} · ${lb ? (st.eat ? '식약처 외식 자료' : '제품에 적힌 영양 표시') : '식약처 식품영양성분 DB 대략값'}</p>
${lead(tiny ? `${f.name} ${f.serving} 기준 약 <b>${num(f.kcal)}kcal</b>로 칼로리가 거의 없어 밥 공기·운동 환산이 의미 없습니다. 설탕·시럽·크림이 들어가면 얘기가 달라지니 같은 종류의 다른 음식과 비교해 보세요.` : `${f.name} ${f.serving} 기준 약 <b>${num(f.kcal)}kcal</b>입니다. 밥 한 공기(300kcal)의 ${K.bowls(f.kcal)}배이고, 성인 하루 필요 칼로리(약 2,000kcal)의 ${pct(f.kcal / 2000, 0)}입니다. 60kg인 사람이 걷기로 태우려면 ${K.minutesFor(f.kcal, EX.walking.met, 60)}분, 달리기로는 ${K.minutesFor(f.kcal, EX['running-8'].met, 60)}분이 걸립니다.`)}
${hero({ label: `${f.name} (${f.serving})`, value: num(f.kcal), unit: 'kcal', sub: tiny ? '칼로리가 거의 없는 음식' : `밥 ${K.bowls(f.kcal)}공기 · 하루 2,000kcal의 ${pct(f.kcal / 2000, 0)}${f.per100 ? ` · 100g당 ${num(f.per100)}kcal` : ''}`, bars: [Math.min(1, f.kcal / 2000)], legendL: '0', legendR: '하루 2,000kcal' })}
${tiny ? '' : eatForm(f)}
<div class="btn-row"><button type="button" class="btn btn-share" data-add="${f.slug}" data-name="${f.name}" data-kcal="${f.kcal}">오늘 먹은 것에 담기</button><a class="btn" href="/today/">오늘 담은 것 보기 →</a></div>
${own(url)}
${lb ? section('영양 표시', `${f.serving} · 하루 기준과 견주면`, `<div class="bk-b">${[['na', '나트륨', 'mg'], ['sugar', '당류', 'g'], ['carb', '탄수화물', 'g'], ['fat', '지방', 'g'], ['protein', '단백질', 'g']].filter(([k]) => lb[k] != null).map(([k, n, u]) => `<p><span>${n} <small>${num(lb[k])}${u}</small></span><i><u style="width:${Math.min(100, lb[k] / DAY_VAL[k] * 100).toFixed(0)}%"></u></i><b>${Math.round(lb[k] / DAY_VAL[k] * 100)}%</b></p>`).join('')}</div>`) + section(st.h, `${st.kn}까지 견주기`, table(['이름', 'kcal', st.kn], brandRows(st, f.slug)) + `<p class="sub" style="margin-top:8px"><a href="${st.url}">${st.h} 자세히 →</a></p>`) : ''}
${near ? section(near.h.replace(' 순위', ''), `상표별 · ${near.kn}까지`, table(['이름', 'kcal', near.kn], brandRows(near)) + `<p class="sub" style="margin-top:8px"><a href="${near.url}">${near.h} 자세히 →</a></p>`) : ''}
${tiny ? '' : section('태우려면', '몸무게별 · 분', table(['운동', '50kg', '60kg', '70kg', '80kg'], burnRows))}
${ad()}
${same.length ? section(`다른 ${f.cat}`, 'kcal', chips(same.map((x) => ({ label: x.name.length > 9 ? x.name.slice(0, 9) + '…' : x.name, value: num(x.kcal), href: foodUrl(x.slug) })))) : ''}
${section('이어서 계산하기', null, list((SEOLLAL_SLUGS.has(f.slug) ? [{ href: '/food/seollal/', title: '설 음식 칼로리 한눈에', sub: '떡국·전·갈비찜을 접시에 담아 한 상 합계' }] : []).concat(CHUSEOK_SLUGS.has(f.slug) ? [{ href: '/food/chuseok/', title: '추석 음식 칼로리 한눈에', sub: '송편·전·갈비찜을 접시에 담아 한 상 합계' }] : []).concat([{ href: '/bmr/', title: '내 하루 필요 칼로리', sub: '이 음식이 하루의 몇 %인지' }, { href: '/exercise/', title: '운동 소모 칼로리표', sub: '몸무게·시간별' }, { href: '/bmi/', title: 'BMI · 정상 체중', sub: '키·몸무게별' }])))}
<p class="note">${lb ? `${BRAND_SRC}에 ${st.eat ? '실린' : '제조사가 신고한'} 값(자료 ${lb.day.replace('-', '년 ').replace(/ 0/, ' ')}월)을 ${f.serving}으로 셈하고 5kcal 단위로 맞췄습니다. 제품이 바뀌면 달라지니 ${st.eat ? '매장' : '봉지'}에 적힌 표시가 먼저입니다.` : `${FOODS_ASOF} 기준 대략값입니다. 식당·브랜드·조리법·양에 따라 ±20% 이상 차이 날 수 있으니 정확한 값은 제품 영양성분표를 보세요.`} <a href="/method/">계산 기준 보기</a></p>`;
  write(url, shell({ url, title, desc, body, nav: 'food', modified: own(url) ? '2027-01-02' : undefined, scripts: ['/js/food.js', '/js/today.js'] }));
}

function foodIndex() {
  const body = `
${crumb([['/', '홈'], [null, '음식 칼로리']])}
<h1 class="title">음식 칼로리 사전</h1>
<p class="meta">${FOODS.length}가지 · 1인분 기준 · +를 누르면 오늘 먹은 것에 담겨요</p>
<form class="quick ff" data-ff><label for="ff">음식 이름</label><div class="quick-in"><input id="ff" type="search" placeholder="치킨, 라면, 커피" autocomplete="off" enterkeyhint="search"></div>
<div class="ff-c" role="group" aria-label="갈래">${FOOD_CATS.map((c) => `<button type="button" data-c="${c}" aria-pressed="false">${c}</button>`).join('')}</div>
<div class="ff-c ff-s" role="group" aria-label="줄 세우기"><button type="button" data-s="lo" aria-pressed="false">칼로리 낮은 순</button><button type="button" data-s="hi" aria-pressed="false">칼로리 높은 순</button><a href="/today/">오늘 먹은 것 보기 →</a></div></form>
<section class="section" data-fr hidden aria-live="polite"><h2></h2><div class="tbl ff-t"><table><thead><tr><th>음식</th><th>kcal</th><th>밥 공기</th><th>담기</th></tr></thead><tbody></tbody></table></div></section>
<div class="tls">${BRAND_SETS.map((x) => `<a class="tl" href="${x.url}"><span><b>${x.h}</b><small>${x.words}</small></span></a>`).join('')}</div>
${list([{ href: '/food/seollal/', title: '설 음식 칼로리', sub: '떡국·전·갈비찜 한 상을 접시에 담아 합계와 걷기 시간까지' }, { href: '/food/chuseok/', title: '추석 음식 칼로리', sub: '송편·전·갈비찜 한 상을 접시에 담아 합계와 걷기 시간까지' }])}
${FOOD_CATS.map((c) => { const items = FOODS.filter((f) => f.cat === c); return items.length ? `<section class="section" data-fc="${c}"><h2>${c}</h2><div class="tbl ff-t"><table><thead><tr><th>음식</th><th>kcal</th><th>밥 공기</th><th>담기</th></tr></thead><tbody>${items.map((f) => `<tr data-n="${esc([f.name, c, ...(FOOD_ALIAS[f.slug] || [])].join(' ').toLowerCase().replace(/\s+/g, ''))}" data-kc="${f.kcal}"><td><a href="${foodUrl(f.slug)}">${f.name}</a><small>${f.serving}</small></td><td>${num(f.kcal)}</td><td>${K.bowls(f.kcal)}</td><td><button type="button" class="ff-a" data-add="${f.slug}" data-name="${esc(f.name)}" data-kcal="${f.kcal}" aria-label="${esc(f.name)} 담기">+</button></td></tr>`).join('')}</tbody></table></div></section>` : ''; }).join('\n')}
${ad()}
<p class="note">${FOODS_ASOF} 기준 대략값(식품의약품안전처 식품영양성분 DB·외식 영양성분 자료). 브랜드·조리법에 따라 다릅니다.</p>`;
  write('/food/', shell({ url: '/food/', title: `음식 칼로리표 — ${FOODS.length}가지 1인분 칼로리와 밥 공기 환산 (${YEAR})`, desc: '치킨·라면·삼겹살·커피·술·과일까지 자주 먹는 음식의 1인분 칼로리를 밥 공기와 걷기 시간으로 환산해 정리했습니다.', body, nav: 'food', modified: '2026-12-27', scripts: ['/js/food.js', '/js/today.js'] }));
}

/* ---------- 운동 소모 칼로리 ---------- */
const EX_KG = [50, 60, 70, 80, 90, 100];
function exercisePage(e) {
  const url = exUrl(e.slug);
  const rows = EX_KG.map((kg) => ({ cells: [`${kg}kg`].concat([10, 30, 60, 90].map((m) => num(K.burn(e.met, kg, m)))) }));
  const foods = ['rice', 'ramen', 'fried-chicken', 'americano', 'latte', 'beer'].map((s) => FOODS.find((f) => f.slug === s));
  const title = `${e.name} 칼로리 소모 — 30분 ${num(K.burn(e.met, 60, 30))}kcal (60kg), 몸무게·시간별 표`;
  const desc = `${e.name}: MET ${e.met}, 60kg 기준 30분에 ${num(K.burn(e.met, 60, 30))}kcal, 1시간에 ${num(K.burn(e.met, 60, 60))}kcal을 씁니다. 몸무게 50~100kg × 10·30·60·90분 표와 치킨·라면·밥을 태우는 데 걸리는 시간.`;
  const body = `
${crumb([['/exercise/', '운동 칼로리'], [null, e.short]])}
<h1 class="title">${e.name} — 소모 칼로리</h1>
<p class="meta">MET ${e.met} · ${e.cat} · 소모 kcal = MET × 3.5 × 몸무게 ÷ 200 × 분</p>
${lead(`${e.name}의 운동 강도 지수(MET)는 ${e.met}입니다. 60kg인 사람이 30분 하면 약 ${num(K.burn(e.met, 60, 30))}kcal, 1시간이면 ${num(K.burn(e.met, 60, 60))}kcal을 씁니다. 몸무게가 무거울수록 같은 시간에 더 많이 태웁니다.`)}
${hero({ label: `30분 소모 (60kg)`, value: num(K.burn(e.met, 60, 30)), unit: 'kcal', sub: `1시간 ${num(K.burn(e.met, 60, 60))}kcal · 70kg이면 30분 ${num(K.burn(e.met, 70, 30))}kcal` })}
${section('몸무게 × 시간', 'kcal', table(['몸무게', '10분', '30분', '1시간', '90분'], rows))}
${section('이걸로 태우려면', '60kg 기준 · 분', table(['음식', 'kcal', '걸리는 시간'], foods.map((f) => ({ cells: [`<a href="${foodUrl(f.slug)}">${f.name}</a>`, num(f.kcal), `${K.minutesFor(f.kcal, e.met, 60)}분`] }))))}
${ad()}
${section('다른 운동', '60kg · 30분 kcal', chips(EXERCISES.filter((x) => x.slug !== e.slug).slice(0, 10).map((x) => ({ label: x.short, value: num(K.burn(x.met, 60, 30)), href: exUrl(x.slug) }))))}
<p class="note">MET는 Compendium of Physical Activities의 대략값이고, 실제 소모량은 강도·체력·자세에 따라 ±30% 차이 납니다. 스마트워치 수치와 다를 수 있습니다. <a href="/method/">계산 기준 보기</a></p>`;
  write(url, shell({ url, title, desc, body, nav: 'exercise' }));
}

function exerciseIndex() {
  const rows = EXERCISES.slice().sort((a, b) => b.met - a.met).map((e) => ({ cells: [`<a href="${exUrl(e.slug)}">${e.name}</a>`, String(e.met), num(K.burn(e.met, 60, 30)), num(K.burn(e.met, 60, 60))] }));
  const body = `
${crumb([['/', '홈'], [null, '운동 칼로리']])}
<h1 class="title">운동 칼로리 계산기</h1>
<p class="meta">${EXERCISES.length}가지 운동 · 몸무게와 시간을 바꿔 보세요</p>
${c2form({ key: 'burn' }, TODAY)}
${lead('같은 30분이라도 걷기는 약 95kcal, 달리기는 260kcal, 줄넘기는 350kcal 가까이 씁니다. 운동 강도 지수(MET)에 몸무게와 시간을 곱해 계산하며, 몸무게가 무거울수록 더 많이 태웁니다.')}
${list([{ href: '/heart-rate/', title: '존2 심박수 계산기', sub: '나이로 존1~5 · 대화가 되는 정도로 맞추기' }])}
${section('강도 순', 'kcal · 60kg', table(['운동', 'MET', '30분', '1시간'], rows))}
${ad()}
${section('자주 묻는 것', null, `<div class="doc">
<p><b>MET가 뭔가요?</b> 가만히 앉아 있을 때 쓰는 에너지를 1로 두고 그 몇 배인지 나타낸 값입니다. 걷기 3, 달리기 8~10, 줄넘기 11 정도입니다.</p>
<p><b>살을 빼려면 운동이 먼저인가요?</b> 치킨 한 마리(1,900kcal)를 태우려면 60kg인 사람이 3시간을 넘게 뛰어야 합니다. 감량은 식사 조절이 7, 운동이 3이고, 운동은 근육을 지켜 요요를 막는 역할이 큽니다.</p>
<p><b>스마트워치 숫자와 다른데요?</b> 기기는 심박수로 추정하고 바디집은 평균 MET로 계산하므로 ±30%쯤 차이 나는 게 보통입니다. 어느 쪽이든 추세를 보는 용도로 쓰세요.</p>
</div>`)}`;
  write('/exercise/', shell({ url: '/exercise/', scripts: ['/js/calc2.js'], modified: '2026-12-27', title: `운동 칼로리 계산기 — 걷기·달리기·자전거·수영·헬스 소모 칼로리표 (${YEAR})`, desc: `몸무게와 시간을 넣으면 소모 칼로리가 바로 나옵니다. 걷기·달리기·자전거·수영·등산·줄넘기·헬스 등 ${EXERCISES.length}가지 운동의 소모 칼로리를 MET 기준으로 몸무게·시간별로 정리했습니다.`, body, nav: 'exercise' }));
}

/* ---------- 물 · 단백질 ---------- */
function waterPage(kg) {
  const url = `/water/${kg}/`, wt = B.water(kg), pr = B.protein(kg);
  const body = `
${crumb([['/water/', '물 섭취량'], [null, `${kg}kg`]])}
<h1 class="title">${kg}kg — 하루 물 섭취량과 단백질</h1>
<p class="meta">몸무게 × 33ml (30~35ml) · 단백질 0.8~1.4g/kg</p>
${lead(`몸무게 ${kg}kg이면 하루 물은 음식에 든 것까지 합쳐 약 ${num(wt.ml)}ml, 200ml 컵으로 ${wt.cups}잔입니다. 이만큼을 전부 물로 마실 필요는 없습니다. 단백질은 일반 성인 기준 하루 ${pr.base}g, 운동을 하면 ${pr.active}g 안팎이 좋습니다. 커피·차도 수분에 포함되지만, 카페인 음료보다는 물로 채우는 편이 좋습니다.`)}
${hero({ label: '하루 물', value: num(wt.ml), unit: 'ml', sub: `200ml 컵 ${wt.cups}잔 · 500ml 생수 ${k1(wt.ml / 500)}병` })}
${tiles([{ label: '단백질 (일반)', value: `${pr.base}g` }, { label: '단백질 (운동)', value: `${pr.active}g` }, { label: '닭가슴살로', value: `${Math.round(pr.active / 23 * 100)}g` }])}
${section('몸무게가 바뀌면', 'ml', chips(neighbors(WATER_KG, kg, 3).map((x) => ({ label: `${x}kg`, value: num(B.water(x).ml), href: `/water/${x}/`, on: x === kg }))))}
${ad()}
<p class="note">물 30~35ml/kg은 임상에서 널리 쓰는 어림 기준으로, 유럽식품안전청(EFSA)·미국 의학한림원의 하루 총 수분 권장량(여 2.0~2.7L·남 2.5~3.7L)과 비슷한 수준입니다. 신장·심장 질환이 있으면 의사 지시를 따르세요. 단백질 0.8g/kg은 세계보건기구(WHO)·미국 권장량 기준이며, 한국인 영양소 섭취기준(2025)의 성인 권장섭취량은 0.91g/kg입니다.</p>`;
  write(url, shell({ url, title: `${kg}kg 하루 물 섭취량 ${num(wt.ml)}ml (${wt.cups}잔) · 단백질 ${pr.base}~${pr.active}g`, desc: `몸무게 ${kg}kg의 하루 물 권장량은 약 ${num(wt.ml)}ml, 단백질은 ${pr.base}~${pr.active}g입니다. 컵·생수병 환산과 닭가슴살 환산.`, body, nav: 'bmr' }));
}
function waterIndex() {
  const body = `
${crumb([['/', '홈'], [null, '물 섭취량']])}
<h1 class="title">하루 물 섭취량 계산기</h1>
${waterForm(KEEP)}
${section('몸무게별 물과 단백질', '물은 음식에 든 것까지 합친 어림값 · 컵은 200ml', table(['몸무게', '물 (ml)', '컵', '단백질'], WATER_KG.map((kg) => { const w = B.water(kg), p = B.protein(kg); return { cells: [`<a href="/water/${kg}/">${kg}kg</a>`, num(w.ml), `${w.cups}잔`, `${p.base}~${p.active}g`] }; })))}
${section('나라 기준', '하루 충분섭취량 · 마실 양 / 음식까지 합친 양 (ml)', table(['나이', '남', '여'], B.WATER_AI.map((r) => ({ cells: [r.label, r.m.map(num).join(' / '), r.f.map(num).join(' / ')] }))) + '<p class="note">마실 양은 물·음료·우유를 모두 더한 값입니다. 임신부는 합친 양 200ml, 수유부는 마실 양 500ml를 포함해 700ml를 더합니다.</p>')}
${section('이럴 때는 더 마셔요', '표의 양은 보통 날 기준입니다. 몸에서 물이 더 빠져나가는 날은 그만큼 채워 주세요', `<div class="doc"><p><b>땀을 많이 흘린 날</b> 운동·사우나·더운 날씨로 땀을 흘렸다면 흘린 만큼 더 마십니다. 운동 전후로 몸무게를 재면 줄어든 무게가 빠져나간 물의 양에 가깝습니다.</p>
<p><b>열이 나거나 설사할 때</b> 몸에서 물과 전해질이 함께 빠져나갑니다. 물만 많이 마시기보다 이온음료나 경구수액으로 전해질도 채우는 편이 좋습니다.</p>
<p><b>임신·수유 중</b> 아기에게 가는 수분과 모유만큼 필요량이 늘어납니다. 목이 마르기 전에 조금씩 자주 마셔 주세요.</p>
<p><b>술을 마신 날</b> 알코올은 소변을 늘려 몸의 물을 빼냅니다. 술 한 잔에 물 한 잔을 같이 마시면 다음 날이 훨씬 편합니다.</p></div>`)}
${section('자주 묻는 것', null, `<div class="doc">
<p><b>커피나 차도 물로 치나요?</b> 수분으로는 들어갑니다. 다만 카페인 음료는 많이 마시면 잠과 심장 두근거림에 영향을 주니, 하루 물의 대부분은 맹물로 채우는 편이 좋습니다.</p>
<p><b>한꺼번에 많이 마셔도 되나요?</b> 짧은 시간에 아주 많은 물을 마시면 혈액 속 나트륨이 묽어져 두통·구역질이 날 수 있습니다. 한 번에 한두 컵씩 하루에 나눠 마시세요.</p>
<p><b>음식으로도 물을 먹나요?</b> 네. 밥·국·과일·채소에도 물이 많습니다. 나라 기준으로 30대 남성은 하루 2,500ml 가운데 1,300ml를 음식에서 얻는다고 봅니다. 몸무게별 표의 양도 음식까지 합친 값이라 그만큼을 전부 물로 마실 필요는 없습니다.</p>
<p><b>소변 색으로 알 수 있나요?</b> 옅은 노란색이면 충분히 마시고 있는 것이고, 진한 노란색이면 더 마셔야 한다는 신호입니다. 비타민 B를 먹은 날은 색이 진해질 수 있습니다.</p>
</div>`)}
<p class="note">몸무게로 정한 공식 물 권장량은 없습니다. 1kg당 30~35ml는 임상에서 널리 쓰는 어림 기준으로, 음식까지 합친 나라 기준(남 2.1~2.6L·여 1.8~2.1L)과 비슷한 수준입니다. 나이별 충분섭취량은 <a href="https://www.kns.or.kr/data/FileRoom/2025123102020340340.pdf" target="_blank" rel="noopener">보건복지부·한국영양학회 「2025 한국인 영양소 섭취기준」 요약표</a> xi쪽입니다. 신장·심장 질환이 있으면 의사 지시를 따르세요. 단백질 0.8g/kg은 세계보건기구(WHO)·미국 권장량 기준이며, 한국인 영양소 섭취기준(2025)의 성인 권장섭취량은 0.91g/kg입니다.</p>`;
  write('/water/', shell({ og: 'water', url: '/water/', modified: '2026-12-26', dark: true, title: '하루 물 섭취량 계산기 — 몸무게별 ml·컵, 나이별 나라 기준 (단백질 함께)', desc: '몸무게를 넣으면 하루 물의 양을 어림하고, 2025 한국인 영양소 섭취기준으로 나이·성별에 맞는 마실 양을 컵으로 보여 줍니다. 몸무게 40~120kg 물·단백질 표.', body, nav: 'bmr', scripts: ['/js/remember.js', '/js/water.js'] }));
}

/* ---------- 출산예정일 ---------- */
const MONTHS = []; for (let m = 1; m <= 12; m++) for (let d = 1; d <= D.daysInMonth(2024, m); d++) MONTHS.push([m, d]);
const dueUrl = (m, d) => `/due-date/${pad(m)}-${pad(d)}/`;
const ovUrl = (m, d) => `/ovulation/${pad(m)}-${pad(d)}/`;
function lmpYears(m, d, mode = 'due') {
  /* 이 날짜의 발생 후보(2월 29일은 윤년만). due: 아직 예정일이 지나지 않은 가장 최근 발생, 없으면 다가오는 발생 · cycle: 가장 최근 발생(오늘 포함) */
  const y0 = TODAY.getUTCFullYear();
  const cands = [];
  for (let y = y0 - 4; y <= y0 + 4; y++) { if (m === 2 && d === 29 && D.daysInMonth(y, 2) < 29) continue; cands.push(D.utc(y, m, d)); }
  let recent;
  if (mode === 'due') recent = cands.filter((x) => x <= TODAY && D.addDays(x, 280) >= TODAY).pop() || cands.find((x) => x > TODAY) || cands[cands.length - 1];
  else recent = cands.filter((x) => x <= TODAY).pop() || cands[0];
  const next = cands.find((x) => x > recent) || recent;
  return { recent, next };
}
function duePage(m, d) {
  const url = dueUrl(m, d), { recent, next } = lmpYears(m, d);
  const p = D.pregnancy(recent), pn = D.pregnancy(next);
  const w = D.weeksOn(recent, TODAY);
  const rows = D.MILESTONES.map((ms) => ({ cells: [`${ms.week}주`, `${D.fmtShort(D.addDays(recent, ms.week * 7))} (${D.wd(D.addDays(recent, ms.week * 7)).slice(0, 1)})`, ms.label] }));
  fs.mkdirSync(path.join(OUT, url), { recursive: true }); fs.writeFileSync(path.join(OUT, url, 'pregnancy.ics'), I.pregnancyIcs(recent, { now: TODAY }));
  const title = `마지막 생리 ${m}월 ${d}일 출산예정일 — ${D.fmt(p.due)} (${D.wd(p.due)}) · 주수별 일정`;
  const desc = `마지막 생리 시작일이 ${recent.getUTCFullYear()}년 ${m}월 ${d}일이면 출산예정일은 ${D.fmt(p.due)}입니다. 임신 확인, 기형아 검사, 정밀 초음파, 임신성 당뇨 검사, 만삭까지 주수별 날짜와 오늘 몇 주인지.`;
  const body = `
${crumb([['/due-date/', '출산예정일'], [null, `${m}월 ${d}일`]])}
<h1 class="title">마지막 생리 ${m}월 ${d}일 — 출산예정일</h1>
<p class="meta">네겔레 법칙 · 마지막 생리 시작일 + 280일(40주) · 생리주기 28일 가정</p>
${lead(`마지막 생리가 ${recent.getUTCFullYear()}년 ${m}월 ${d}일에 시작했다면 출산예정일은 <b>${D.fmt(p.due)} ${D.wd(p.due)}</b>입니다. 배란·수정은 ${D.fmtShort(p.conception)} 무렵이고, ${D.fmtShort(p.fullTerm)}부터 만삭입니다. ${w.days >= 0 && w.days <= 300 ? `오늘(${D.fmtShort(TODAY)})은 임신 ${w.weeks}주 ${w.rem}일, ${D.TRIMESTER_KO[w.trimester - 1]}입니다.` : ''} ${next > recent ? `${next.getUTCFullYear()}년 ${m}월 ${d}일이 마지막 생리라면 ${D.fmt(pn.due)}입니다.` : ''}`)}
${hero({ label: `출산예정일 (${recent.getUTCFullYear()}년 ${m}월 ${d}일 시작)`, value: `${p.due.getUTCMonth() + 1}월 ${p.due.getUTCDate()}일`, unit: '', sub: `${p.due.getUTCFullYear()}년 · ${D.wd(p.due)} · 만삭 ${D.fmtShort(p.fullTerm)}부터 · 수정 무렵 ${D.fmtShort(p.conception)}` })}
<form class="quick live" data-live="due" data-lmp="${D.iso(recent)}" data-ics="${url}pregnancy.ics" style="margin-top:14px"><div class="live-head"><b>오늘 몇 주?</b><span>날짜를 바꾸면 바로</span></div><div class="ye-grid"><label class="ye-f"><span>마지막 생리 시작일</span><input data-k="lmp" type="date" value="${D.iso(recent)}"></label></div><p class="due-msg" data-out="msg" aria-live="polite" hidden></p><div class="tiles"><div class="tile"><small>출산예정일</small><span class="num" data-out="due"></span></div><div class="tile"><small>오늘 주수</small><span class="num" data-out="week"></span></div><div class="tile"><small>남은 날</small><span class="num" data-out="left"></span></div></div><div class="live-foot"><a data-out="ics" href="${url}pregnancy.ics">검사 일정 캘린더 파일(.ics) →</a><a href="/pregnancy/card/?lmp=${D.iso(recent)}">디데이 카드 →</a></div></form>
${section('주수별 일정', `${recent.getUTCFullYear()}년 ${m}월 ${d}일 시작 기준 · ＋는 구글 캘린더에 하나씩`, table(['주수', '날짜', '이 무렵', '캘린더'], rows.map((r, i) => ({ cells: r.cells.concat([`<a href="${I.gcalUrl(`🤰 ${D.MILESTONES[i].week}주 ${D.MILESTONES[i].label.split(' — ')[0].split(' · ')[0]}`, D.addDays(recent, D.MILESTONES[i].week * 7), D.MILESTONES[i].label, `${SITE}${url}`)}" target="_blank" rel="noopener" title="구글 캘린더에 추가">＋</a>`]) }))))}
<div class="cal-box">
  <div class="cal-head"><b>검사 일정을 캘린더에</b><span>${D.MILESTONES.length}개 일정 · 하루 전 알림</span></div>
  <div class="btn-row"><a class="btn" href="${url}pregnancy.ics">캘린더 파일 받기 (.ics)</a></div>
  <p class="cal-how"><b>아이폰</b> 파일을 열면 캘린더에 "모두 추가" · <b>안드로이드</b> 내려받은 파일을 구글 캘린더 앱으로 열기 · <b>PC</b> calendar.google.com ▸ 설정 ▸ 가져오기. 생리 시작일이 다르면 위 계산기에서 바꾼 뒤 받으세요.</p>
</div>
${ad()}
${section('알아두면 좋은 것', null, `<div class="doc">
<p><b>예정일은 어디까지나 예정일입니다.</b> 실제로 예정일 당일에 태어나는 아기는 5% 정도이고, 대부분 예정일 앞뒤 2주(38~42주) 안에 태어납니다. 초기 초음파(8~12주)에서 아기 크기로 예정일을 다시 잡는 경우도 흔합니다.</p>
<p><b>생리주기가 28일이 아니면.</b> 주기가 길면 배란이 늦어 예정일도 뒤로 밀립니다. 주기 35일이면 약 7일 뒤로, 21일이면 7일 앞으로 조정합니다. 정확한 값은 초음파 기준입니다.</p>
<p><b>임신 주수 세는 법.</b> 수정일이 아니라 마지막 생리 시작일을 0주 0일로 셉니다. 그래서 "임신 4주"에 실제 아기는 2주 된 셈입니다.</p>
</div>`)}
${section('날짜가 바뀌면', '출산예정일', chips([-2, -1, 0, 1, 2].map((k) => { const dt = D.addDays(D.utc(2024, m, d), k); const mm = dt.getUTCMonth() + 1, dd = dt.getUTCDate(); const pp = D.pregnancy(lmpYears(mm, dd).recent); return { label: `${mm}/${dd}`, value: `${pp.due.getUTCMonth() + 1}/${pp.due.getUTCDate()}`, href: dueUrl(mm, dd), on: k === 0 }; })))}
${section('이어서', null, list([{ href: `/pregnancy/card/?lmp=${D.iso(recent)}`, title: '임신 디데이 카드 만들기', sub: `D-${Math.max(0, D.diffDays(TODAY, p.due))} · 카톡·인스타에 올릴 이미지` }, { href: `/pregnancy/week/${Math.min(42, Math.max(1, w.weeks || 1))}/`, title: `임신 ${Math.min(42, Math.max(1, w.weeks || 1))}주 안내`, sub: '아기 크기 · 엄마 몸 · 검사' }, { href: ovUrl(m, d), title: `${m}월 ${d}일 시작 배란일·가임기`, sub: '임신 준비 중이라면' }, { href: '/baby/', title: '아기 개월수·예방접종 일정', sub: '태어난 뒤' }, { href: `${SISTERS.saju}/`, title: '출산 택일 (사주첩)', sub: '자매 사이트' }]))}
<p class="note">네겔레 법칙(마지막 생리 시작일 + 280일)에 따른 계산이며 생리주기 28일·배란 14일째를 가정합니다. 진단이 아니므로 병원 초음파 예정일을 기준으로 하세요.</p>`;
  /* 날짜별 366장은 날짜만 다른 부가 페이지라 검색에서 뺀다(2026-09-13) — 허브 /due-date/ 는 색인 */
  write(url, shell({ url, title, desc, body, nav: 'preg', noindex: true, scripts: ['/js/engine.js', '/js/live.js'] }));
}
function dueIndex() {
  const grid12 = [];
  for (let m = 1; m <= 12; m++) grid12.push(`<div class="cell" style="flex-direction:column;align-items:stretch"><small>${m}월</small><div class="chips" style="margin-top:6px;overflow:visible;flex-wrap:wrap">${Array.from({ length: D.daysInMonth(2024, m) }, (_, i) => i + 1).map((d) => `<a class="chip" style="min-width:0;padding:4px 7px" href="${dueUrl(m, d)}">${d}</a>`).join('')}</div></div>`);
  const body = `
${crumb([['/', '홈'], [null, '출산예정일']])}
<h1 class="title">출산예정일 계산기</h1>
<p class="meta">날짜만 넣으면 예정일과 오늘 몇 주인지 나와요</p>
<form class="quick live" data-live="due" style="margin-top:14px"><div class="live-head"><b>직접 계산</b><span>날짜를 넣으면 바로</span></div><div class="due-mode"><select data-k="mode" data-seg aria-label="계산 방법"><option value="lmp" selected>마지막 생리일로</option><option value="due">병원 예정일로</option></select></div><div class="ye-grid"><label class="ye-f" data-for="lmp"><span>마지막 생리 시작일</span><input data-k="lmp" type="date" value="${D.iso(D.addDays(TODAY, -56))}"></label><label class="ye-f" data-for="lmp"><span>생리주기 (일, 선택)</span><input data-k="len" type="text" inputmode="numeric" maxlength="4" value="28"></label><label class="ye-f" data-for="due" hidden><span>병원에서 알려 준 예정일</span><input data-k="due" type="date"></label></div><p class="due-msg" data-out="msg" aria-live="polite" hidden></p><div class="tiles"><div class="tile"><small>출산예정일</small><span class="num" data-out="due"></span></div><div class="tile"><small>오늘 주수</small><span class="num" data-out="week"></span></div><div class="tile"><small>남은 날</small><span class="num" data-out="left"></span></div></div><div class="live-foot"><a data-out="link" href="/due-date/">이 날짜의 주수별 일정 →</a></div><div class="due-plan" data-out="plan" hidden>${table(['주수', '날짜', '이 무렵'], [])}</div></form>
${lead('출산예정일은 마지막 생리 시작일에 280일(40주)을 더해 구합니다. 아래에서 날짜를 누르면 그 날짜 기준 주수별 검사 일정과 오늘 몇 주인지가 나옵니다.')}
<p class="note">주기가 28일보다 길면 그만큼 늦춰서, 짧으면 당겨서 계산해요. <a href="https://www.nhs.uk/pregnancy/finding-out/due-date-calculator/" target="_blank" rel="noopener">영국 국민보건서비스(NHS) 계산기</a>도 28일이 아니면 주기를 바꿔 넣으라고 안내해요. 어디까지나 어림한 날짜라, 병원에서 알려 준 예정일이 있으면 그 날짜가 먼저예요.</p>
<details class="more pick"><summary>날짜별 주수 일정표에서 고르기</summary><div class="grid grid-2">${grid12.join('')}</div></details>
${ad()}
${section('이어서', null, list([{ href: '/pregnancy/week/', title: '임신 주차별 안내', sub: '아기 크기 · 엄마 몸 · 검사' }, { href: '/pregnancy/weight/', title: '임신 중 체중 증가', sub: '임신 전 BMI로 주차별 권장 범위' }, { href: '/baby/', title: '태어난 뒤 — 아기 개월수·예방접종', sub: '생년월일로 접종 날짜 · 100일 · 돌' }, { href: '/baby/formula/', title: '분유 수유량', sub: '신생아 첫 주부터 개월별' }]))}`;
  write('/due-date/', shell({ url: '/due-date/', modified: '2026-12-26', title: '출산예정일 계산기 — 마지막 생리일로 예정일·임신 주수·검사 일정', desc: '마지막 생리 시작일을 넣으면 출산예정일과 오늘 임신 주수, 기형아 검사·정밀 초음파·임신성 당뇨 검사 등 주수별 일정이 나옵니다.', body, nav: 'preg', scripts: ['/js/engine.js', '/js/live.js'] }));
}

/* ---------- 배란일 ---------- */
const CYCLES = [24, 26, 28, 30, 32, 35];
function ovPage(m, d) {
  const url = ovUrl(m, d), { recent } = lmpYears(m, d, 'cycle');
  const c28 = D.cycle(recent, 28);
  const rows = CYCLES.map((len) => { const c = D.cycle(recent, len); return { cls: len === 28 ? 'on' : '', cells: [`${len}일`, D.fmtShort(c.ovulation), `${D.fmtShort(c.fertileStart)} ~ ${D.fmtShort(c.fertileEnd)}`, D.fmtShort(c.next)] }; });
  fs.mkdirSync(path.join(OUT, url), { recursive: true }); fs.writeFileSync(path.join(OUT, url, 'cycle.ics'), I.cycleIcs(recent, 28, { now: TODAY }));
  const title = `생리 시작 ${m}월 ${d}일 배란일·가임기 — 배란 ${D.fmtShort(c28.ovulation)}, 가임기 ${D.fmtShort(c28.fertileStart)}~${D.fmtShort(c28.fertileEnd)} (주기 28일)`;
  const desc = `${recent.getUTCFullYear()}년 ${m}월 ${d}일에 생리가 시작했다면 주기 28일 기준 배란일은 ${D.fmtShort(c28.ovulation)}, 가임기는 ${D.fmtShort(c28.fertileStart)}~${D.fmtShort(c28.fertileEnd)}, 다음 생리는 ${D.fmtShort(c28.next)}입니다. 주기 24~35일별 표.`;
  const ago = D.diffDays(recent, TODAY), fresh = ago >= 0 && ago <= 28;   /* 최근 한 달 안의 날짜는 달력 있는 계산기, 그 밖은 날짜 답 */
  const leadHtml = lead(`${recent.getUTCFullYear()}년 ${m}월 ${d}일에 생리가 시작했고 주기가 28일이면 배란일은 <b>${D.fmt(c28.ovulation)}</b>, 임신 가능성이 높은 가임기는 ${D.fmtShort(c28.fertileStart)}부터 ${D.fmtShort(c28.fertileEnd)}까지, 다음 생리는 ${D.fmtShort(c28.next)} 무렵입니다. 주기가 다르면 아래 표에서 내 주기를 찾으세요.`);
  const old = `${hero({ label: '배란일 (주기 28일)', value: `${c28.ovulation.getUTCMonth() + 1}월 ${c28.ovulation.getUTCDate()}일`, unit: '', sub: `가임기 ${D.fmtShort(c28.fertileStart)} ~ ${D.fmtShort(c28.fertileEnd)} · 다음 생리 ${D.fmtShort(c28.next)}` })}
<form class="quick live" data-live="cycle" data-lmp="${D.iso(recent)}" data-ics="${url}cycle.ics" style="margin-top:14px"><div class="live-head"><b>내 주기로</b><span>바꾸면 바로</span></div><div class="ye-grid"><label class="ye-f"><span>생리 시작일</span><input data-k="lmp" type="date" value="${D.iso(recent)}"></label><label class="ye-f"><span>생리주기 (일)</span><input data-k="len" type="text" inputmode="numeric" value="28"></label></div><div class="tiles"><div class="tile"><small>배란일</small><span class="num" data-out="ov"></span></div><div class="tile"><small>가임기</small><span class="num" data-out="fertile"></span></div><div class="tile"><small>다음 생리</small><span class="num" data-out="next"></span></div></div><div class="live-foot"><a data-out="ics" href="${url}cycle.ics">생리·배란·가임기 캘린더 파일(.ics) →</a></div></form>`;
  const body = `
${crumb([['/ovulation/', '배란일'], [null, `${m}월 ${d}일`]])}
<h1 class="title">생리 시작 ${m}월 ${d}일 — 배란일과 가임기</h1>
<p class="meta">다음 생리 예정일 − 14일 = 배란일 · 가임기 = 배란 5일 전 ~ 1일 뒤</p>
${fresh ? ovulationForm(TODAY, recent) + '\n' + leadHtml : leadHtml + '\n' + old}
${section('주기별', `${m}월 ${d}일 시작`, table(['주기', '배란일', '가임기', '다음 생리'], rows))}
<div class="cal-box">
  <div class="cal-head"><b>앞으로 6번의 주기를 캘린더에</b><span>생리 예정일 · 배란 예정일 · 가임기 (주기 28일)</span></div>
  <div class="btn-row"><a class="btn" href="${url}cycle.ics">캘린더 파일 받기 (.ics)</a></div>
  <p class="cal-how"><b>아이폰</b> 파일을 열면 캘린더에 "모두 추가" · <b>안드로이드</b> 내려받은 파일을 구글 캘린더 앱으로 열기. 주기가 28일이 아니면 위 계산기에서 바꾼 뒤 "캘린더 파일" 링크를 누르세요.</p>
</div>
${ad()}
${section('알아두면 좋은 것', null, `<div class="doc">
<p><b>배란은 다음 생리의 14일 전.</b> 주기가 길든 짧든 배란 뒤 생리까지는 대체로 14일이라, 주기가 불규칙하면 배란일도 함께 움직입니다. 최근 3~6개월 주기를 평균해 넣으세요.</p>
<p><b>가임기는 배란 5일 전부터.</b> 정자는 몸 안에서 최대 5일, 난자는 배란 뒤 하루 정도 살아 있어 배란 5일 전~1일 뒤가 임신 가능성이 가장 높습니다. 배란테스트기는 배란 1~2일 전에 양성이 나옵니다.</p>
<p><b>피임 목적으로는 쓰지 마세요.</b> 배란은 스트레스·수면·체중 변화로 쉽게 밀립니다. 이 계산은 임신 준비용 참고이지 피임 방법이 아닙니다.</p>
</div>`)}
${section('날짜가 바뀌면', '배란일 (28일)', chips([-2, -1, 0, 1, 2].map((k) => { const dt = D.addDays(D.utc(2024, m, d), k); const mm = dt.getUTCMonth() + 1, dd = dt.getUTCDate(); const cc = D.cycle(lmpYears(mm, dd, 'cycle').recent, 28); return { label: `${mm}/${dd}`, value: `${cc.ovulation.getUTCMonth() + 1}/${cc.ovulation.getUTCDate()}`, href: ovUrl(mm, dd), on: k === 0 }; })))}
${section('이어서', null, list([{ href: dueUrl(m, d), title: `${m}월 ${d}일 시작 출산예정일`, sub: '임신했다면' }, { href: '/bmi/', title: 'BMI · 정상 체중', sub: '임신 준비 체중 관리' }]))}
<p class="note">평균 주기와 황체기 14일을 가정한 추정입니다. 다낭성난소증후군 등으로 주기가 불규칙하면 맞지 않을 수 있습니다.</p>`;
  /* 날짜별 366장 — 검색 제외(2026-09-13), 허브 /ovulation/ 은 색인 */
  write(url, shell({ url, title, desc, body, nav: 'preg', noindex: true, dark: fresh, scripts: fresh ? ['/js/ovulation.js'] : ['/js/engine.js', '/js/live.js'] }));
}
function ovIndex() {
  const grid12 = [];
  for (let m = 1; m <= 12; m++) grid12.push(`<div class="cell" style="flex-direction:column;align-items:stretch"><small>${m}월</small><div class="chips" style="margin-top:6px;overflow:visible;flex-wrap:wrap">${Array.from({ length: D.daysInMonth(2024, m) }, (_, i) => i + 1).map((d) => `<a class="chip" style="min-width:0;padding:4px 7px" href="${ovUrl(m, d)}">${d}</a>`).join('')}</div></div>`);
  const body = `
${crumb([['/', '홈'], [null, '배란일']])}
<h1 class="title">배란일 계산기</h1>
${ovulationForm(TODAY)}
${section('어떻게 셈하나요', null, `<div class="doc">
<p><b>규칙적일 때</b> 다음 생리 예정일에서 14일을 뺀 날이 배란 예상일이고, 그 5일 전부터 하루 뒤까지가 가임기예요. 실제 배란은 다음 생리 10~16일 전 사이에서 움직입니다.</p>
<p><b>들쭉날쭉할 때</b> 최근 6번 이상의 주기에서 가장 짧은 주기 − 18이 가임기 첫날, 가장 긴 주기 − 11이 마지막 날이에요. 26일과 33일이면 생리 시작 8일째부터 22일째까지입니다. 달마다 달라서 다음 달 날짜는 내지 않아요.</p>
<p><b>더 좁히고 싶다면</b> 배란 테스트기나 기초체온을 함께 보세요. 주기가 21일보다 짧거나 35일보다 길게 이어지면 산부인과에서 상의하세요.</p>
</div>`)}
<details class="more pick"><summary>생리 시작일별 표에서 고르기</summary><div class="grid grid-2">${grid12.join('')}</div></details>
${ad()}
${section('이어서', null, list([{ href: '/guide/ovulation-irregular/', title: '생리가 불규칙할 때 배란일 찾기', sub: '테스트기·기초체온·점액' }, { href: '/due-date/', title: '출산예정일 계산', sub: '임신했다면' }]))}
<p class="note">어림한 날짜이며 피임이나 진단에 쓸 수 없습니다. 들쭉날쭉한 주기의 셈법은 <a href="https://cdn.who.int/media/docs/default-source/wpro---documents/countries/philippines/reports/phfphandbook-compressed.pdf?sfvrsn=1b2e1b63_1" target="_blank" rel="noopener">필리핀 보건부 「가족계획 안내서 2023」(세계보건기구 필리핀 사무소 발행)</a> 237~238쪽, 배란이 다음 생리 10~16일 전이라는 것과 주기 21~35일은 <a href="https://www.nhs.uk/conditions/periods/fertility-in-the-menstrual-cycle/" target="_blank" rel="noopener">NHS</a>, 임신 테스트 시기는 <a href="https://www.nhs.uk/pregnancy/trying-for-a-baby/doing-a-pregnancy-test/" target="_blank" rel="noopener">영국 국민보건서비스(NHS)</a> 안내를 따랐습니다. <a href="/method/">계산 기준 보기</a></p>`;
  write('/ovulation/', shell({ url: '/ovulation/', modified: '2026-12-26', dark: true, title: '배란일 계산기 — 가임기·배란일·생리 예정일 달력 (불규칙한 주기도)', desc: '마지막 생리 시작일과 주기를 넣으면 가임기와 배란 예상일, 다음 생리 예정일을 달력으로 보여 줍니다. 앞으로 세 번의 주기와 들쭉날쭉한 주기, 임신 테스트를 해 볼 수 있는 날까지.', body, nav: 'preg', scripts: ['/js/ovulation.js'] }));
}

/* ---------- 아기 개월수 · 예방접종 ---------- */
const babyUrl = (dt) => `/baby/${D.iso(dt)}/`;
function babyPage(birth) {
  const url = babyUrl(birth), age = D.ageOn(birth, TODAY);
  const vac = D.vaccineDates(birth);
  const rows = []; for (const v of vac) for (const ds of v.doses) rows.push({ dt: ds.date, cells: [v.name, ds.label, `${D.fmt(ds.date)}`, `<a href="${I.gcalUrl(`💉 ${v.name} ${ds.label}`, ds.date, '국가예방접종 표준 일정 시작 시기 · 실제 접종은 소아과와 상의', `${SITE}${url}`)}" target="_blank" rel="noopener" title="구글 캘린더에 추가">＋</a>`], past: ds.date <= TODAY, name: v.name, label: ds.label });
  rows.sort((a, b) => a.dt - b.dt);
  const nextDose = rows.find((r) => r.dt >= TODAY);
  const checks = D.checkupDates(birth);
  const events = I.babyEvents(birth);
  fs.mkdirSync(path.join(OUT, url), { recursive: true }); fs.writeFileSync(path.join(OUT, url, 'vaccines.ics'), I.babyIcs(birth, { now: TODAY }));
  const marks = [['100일', D.addDays(birth, 99)], ['200일', D.addDays(birth, 199)], ['첫돌', D.addMonths(birth, 12)], ['두돌', D.addMonths(birth, 24)], ['세돌', D.addMonths(birth, 36)]];
  const title = `${D.fmt(birth)}생 아기 — ${D.fmtShort(TODAY)} 기준 ${age.months}개월 ${age.days}일, 예방접종 일정과 100일·돌`;
  const desc = `${D.fmt(birth)}에 태어난 아기는 ${D.fmtShort(TODAY)} 기준 ${age.months}개월 ${age.days}일(생후 ${num(age.totalDays)}일)입니다. 국가예방접종 표준 일정 날짜, 100일·200일·첫돌·두돌, 초등학교 입학 연도까지.`;
  const body = `
${crumb([['/baby/', '아기 개월수'], [null, D.fmt(birth)]])}
<h1 class="title">${D.fmt(birth)}생 아기</h1>
<p class="meta">${D.wd(birth)} 출생 · 초등학교 입학 ${D.schoolYear(birth)}년 3월 · 접종 일정은 질병관리청 표준 일정</p>
<form class="quick live calc bb" data-live="baby"><label class="ye-f"><span>아기 생일</span><input data-k="birth" type="date" value="${D.iso(birth)}"></label>
<div class="res"><small>오늘</small><div class="res-big"><b data-out="age">${age.months}개월 ${age.days}일</b></div><p><b data-out="days"></b> <span data-out="weeks"></span> <span data-out="year"></span></p><p data-out="mark"></p></div>
${['shot', 'check'].map((k) => `<div class="bb-part" data-out="${k}" hidden><small></small><b></b><span></span></div>`).join('')}</form>
${lead(`${D.fmt(birth)}에 태어난 아기는 이 페이지를 만든 ${D.fmtShort(TODAY)} 기준 <b>${age.months}개월 ${age.days}일</b>, 생후 ${num(age.totalDays + 1)}일째입니다(위 상자는 열 때마다 오늘로 다시 계산). 100일은 ${D.fmt(marks[0][1])}, 첫돌은 ${D.fmt(marks[2][1])}이고 초등학교는 ${D.schoolYear(birth)}년 3월에 입학합니다.`)}
${section('기념일', null, tiles(marks.slice(0, 3).map(([l, dt]) => ({ label: l, value: `${dt.getUTCFullYear()}.${dt.getUTCMonth() + 1}.${dt.getUTCDate()}` }))) + tiles(marks.slice(3).concat([['초등 입학', D.utc(D.schoolYear(birth), 3, 2)]]).map(([l, dt]) => ({ label: l, value: `${dt.getUTCFullYear()}.${dt.getUTCMonth() + 1}.${dt.getUTCDate()}` }))))}
${section('예방접종 일정', '국가예방접종(무료) 표준 일정 · 날짜는 접종 시작 시기 · 지난 접종은 흐리게 · ＋는 구글 캘린더에 하나씩 추가', `<div class="tbl"><table><thead><tr><th>백신</th><th>시기</th><th>날짜</th><th>캘린더</th></tr></thead><tbody>${rows.map((r) => `<tr${r.past ? ' style="color:var(--ghost)"' : ''}>${r.cells.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`)}
<div class="cal-box">
  <div class="cal-head"><b>캘린더에 한 번에 넣기</b><span>접종일 ${events.filter((e) => e.kind === 'vaccine').length}회 · 건강검진 ${checks.length}회 · 이유식 4단계 · 100일·돌</span></div>
  ${nextDose ? `<p class="cal-next">다음 접종 <b>${nextDose.name.split(' (')[0]} ${nextDose.label}</b> · ${D.fmt(nextDose.dt)} (${D.diffDays(TODAY, nextDose.dt) === 0 ? '오늘' : `D-${D.diffDays(TODAY, nextDose.dt)}`})</p>` : '<p class="cal-next">표준 일정의 영유아 접종은 모두 지났습니다. 만 4~6세·11~12세 접종은 표에서 확인하세요.</p>'}
  <div class="btn-row"><a class="btn" href="${url}vaccines.ics">캘린더 파일 받기 (.ics)</a>${nextDose ? `<a class="btn btn-share" href="${I.gcalUrl(`💉 ${nextDose.name} ${nextDose.label}`, nextDose.dt, '국가예방접종 표준 일정 시작 시기 · 실제 접종은 소아과와 상의', `${SITE}${url}`)}" target="_blank" rel="noopener">다음 접종만 구글 캘린더에</a>` : ''}</div>
  <p class="cal-how"><b>아이폰</b> 파일을 열면 캘린더에 "모두 추가" · <b>안드로이드</b> 내려받은 파일을 구글 캘린더 앱으로 열기 · <b>PC</b> calendar.google.com ▸ 설정 ▸ 가져오기. 하루 전 오전 9시에 알림이 울립니다.</p>
</div>
${section('영유아 건강검진', '검진 기간 시작일 · 기간 안에 지정 병원에서', table(['검진', '기간 시작', '구강검진'], checks.map((c) => ({ cells: [c.label, D.fmt(c.date), c.dental || '—'] }))))}
${section('이유식 단계', '시작 시기는 아기의 준비 신호가 우선 (4~6개월)', table(['단계', '시작 무렵', '이렇게'], I.FOOD_STAGES.map((f) => ({ cells: [f.label, D.fmt(D.addMonths(birth, f.m)), f.desc.split('.')[0]], cls: D.addMonths(birth, f.m) <= TODAY && D.addMonths(birth, f.m + (f.m === 6 ? 1 : f.m === 7 ? 2 : f.m === 9 ? 3 : 4)) > TODAY ? 'on' : '' }))) + `<p class="sub" style="margin-top:8px"><a href="/guide/baby-food/">이유식 시작 시기·재료 순서 자세히 →</a></p>`)}
${ad()}
${section('알아두면 좋은 것', null, `<div class="doc">
<p><b>개월수는 달력으로 셉니다.</b> 태어난 날짜와 같은 날짜가 될 때마다 1개월이고, 그 사이 남은 날을 "일"로 붙입니다. 육아수첩·병원의 기준과 같습니다.</p>
<p><b>접종은 시작 시기부터 몇 주 여유가 있습니다.</b> 표의 날짜는 "이때부터 맞을 수 있다"는 뜻이고, 감기 등으로 미뤄도 다음 접종 간격만 지키면 됩니다. 예방접종도우미(질병관리청) 앱에서 실제 기록을 관리하세요.</p>
<p><b>초등학교 입학</b>은 만 6세가 되는 해의 다음 해 3월, 즉 태어난 해 + 7년입니다. 1~2월생도 같은 해에 입학합니다(2009년 이후).</p>
</div>`)}
${section('이어서', null, list([{ href: `/baby/card/?birth=${D.iso(birth)}`, title: '100일·돌 카드 만들기', sub: `오늘 D+${age.totalDays + 1} · 카톡·인스타용 이미지` }, { href: `/baby/percentile/boy/${Math.min(36, age.months)}/`, title: `${age.months}개월 성장 백분위`, sub: '몸무게·키·머리둘레가 또래 어디쯤' }, { href: `/baby/month/${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 18, 21, 24, 30, 36].reduce((a, x) => age.months >= x ? x : a, 0)}/`, title: '이 시기 발달·돌봄', sub: '할 수 있는 것 · 수유 · 수면' }, { href: `/baby/formula/${Math.min(12, age.months)}/`, title: age.months === 0 ? '신생아 분유량' : age.months <= 12 ? `${age.months}개월 분유량` : '돌 이후 우유량', sub: '1회량 · 하루 횟수' }, { href: '/bmi/', title: '엄마·아빠 BMI', sub: '키·몸무게별 정상 체중' }, { href: `${SISTERS.saju}/`, title: '아기 사주 (사주첩)', sub: '태어난 시각까지 넣으면' }]))}
<p class="note">질병관리청 「표준 예방접종 일정표」를 바탕으로 한 안내이며, 아기의 건강 상태에 따라 소아과에서 일정을 조정합니다.</p>`;
  /* 생년월일별 1,096장 — 검색 제외(2026-09-13), 허브 /baby/ 는 색인 */
  write(url, shell({ url, title, desc, body, nav: 'baby', noindex: true, scripts: ['/js/engine.js', '/js/live.js'] }));
}
function babyIndex(dates) {
  const byMonth = {};
  for (const dt of dates) { const k = `${dt.getUTCFullYear()}년 ${dt.getUTCMonth() + 1}월`; (byMonth[k] = byMonth[k] || []).push(dt); }
  const planRow = (r) => `<tr><td><b>${r.at}</b><small></small></td><td>${r.shots.map(([n]) => `<span class="nb">${n}</span>`).join(' · ')}${r.check ? `${r.shots.length ? '<br>' : ''}<span class="bb-ck">건강검진 ${r.check}차${r.dental ? ` · 구강 ${r.dental}차` : ''}</span>` : ''}</td></tr>`;
  const part = (k) => `<div class="bb-part" data-out="${k}" hidden><small></small><b></b><span></span></div>`;
  /* 2026-12-26 화면 개편 — 개월수를 크게, 다음 접종·검진을 바로 아래에. 생일별 페이지 1,096장으로 가는 날짜 칩은 접어 둔다 */
  const body = `
${crumb([['/', '홈'], [null, '아기 개월수']])}
<h1 class="title">아기 개월수 계산기</h1>
<form class="quick live calc bb" data-live="baby"><label class="ye-f"><span>아기 생일</span><input data-k="birth" type="date" value="${D.iso(D.addDays(TODAY, -100))}"></label>
<div class="res"><small>오늘</small><div class="res-big"><b data-out="age"></b></div><p><b data-out="days"></b> <span data-out="weeks"></span> <span data-out="year"></span></p><p data-out="mark"></p></div>
${part('shot')}${part('check')}
${BABY_KEEP('분유량·성장 백분위')}
<div class="live-foot"><a href="#plan">우리 아기 일정표 ↓</a><a data-out="ics" href="/baby/" hidden>캘린더에 넣기 (.ics)</a></div></form>
<div id="plan">${section('예방접종·건강검진 일정', '생일을 넣으면 날짜가 채워져요 · 날짜는 그 시기가 시작되는 날', `<div class="fs-t bb-plan" data-baby-plan><div class="tbl"><table><thead><tr><th>시기</th><th>할 것</th></tr></thead><tbody>${D.BABY_PLAN.map(planRow).join('')}</tbody></table></div></div>`)}</div>
<p class="note">접종은 질병관리청 <a href="https://nip.kdca.go.kr/irhp/infm/goVcntInfo.do?menuLv=1&menuCd=115" target="_blank" rel="noopener">표준 예방접종 일정표(2026)</a>, 검진은 질병관리청 <a href="https://health.kdca.go.kr/healthinfo/biz/health/ntcnInfo/healthSourc/thtimtCntnts/thtimtCntntsView.do?thtimt_cntnts_sn=131" target="_blank" rel="noopener">영유아 건강검진 안내</a> 기준입니다. 이미 맞은 접종은 알 수 없으니 예방접종도우미에서 기록을 확인하고, 백신 종류나 아기 상태에 따른 날짜는 소아청소년과와 정하세요.</p>
${ad()}
${section('개월수 세는 법', null, `<div class="doc">
<p><b>개월수는 달력으로 셉니다.</b> 태어난 날짜와 같은 날이 돌아올 때마다 1개월이에요. 9월 17일생은 10월 17일에 1개월이 됩니다.</p>
<p><b>100일은 태어난 날을 1일째로 셉니다.</b> 그래서 생일에 99일을 더한 날이 100일이에요.</p>
</div>`)}
<details class="hw-d"><summary>생일별 일정표에서 찾기</summary>${Object.entries(byMonth).map(([k, list]) => `<p class="sub">${k}</p><div class="chips" style="flex-wrap:wrap;overflow:visible">${list.map((dt) => `<a class="chip" style="min-width:0;padding:4px 8px" href="${babyUrl(dt)}">${dt.getUTCDate()}일</a>`).join('')}</div>`).join('\n')}</details>
${babyChain('/baby/')}
${section('함께 보면 좋은 것', null, list([{ href: '/baby/month/', title: '개월별 발달', sub: '0~36개월 평균 키·몸무게' }, { href: '/baby/formula/', title: '분유 수유량 계산기', sub: '개월·몸무게로 1회량과 하루 총량' }, { href: '/baby/percentile/', title: '아기 성장 백분위', sub: '몸무게·키가 또래 100명 중 몇 번째' }, { href: '/baby/card/', title: '100일·돌 카드 만들기', sub: '카톡·인스타용 이미지' }, { href: '/kids/', title: '아이 키 백분위', sub: '만 3세부터 · 부모 키로 예상 키까지' }, { href: 'https://filecheop.com/guide/baby-passport-photo/', title: '아기 여권사진 찍는 법 (파일첩)', sub: '자매 사이트 · 눕혀서 찍기, 규격' }]))}`;
  write('/baby/', shell({ url: '/baby/', modified: '2026-12-26', title: '아기 개월수 계산기 — 오늘 몇 개월 며칠, 다음 예방접종·영유아검진 날짜', desc: '아기 생일만 넣으면 오늘 몇 개월 며칠인지, 태어난 지 며칠째인지 바로 나옵니다. 다음 예방접종과 영유아 건강검진 날짜, 100일·돌까지 남은 날도 함께. 질병관리청 2026 표준 일정 기준.', body, nav: 'baby', scripts: ['/js/engine.js', '/js/baby-keep.js', '/js/live.js'] }));
}

/* ---------- 홈 ---------- */
/* 첫 화면(2026-12-27) — 찾기 → 많이 쓰는 여덟 개 → 요즘 → 갈래별 전체. 목록은 tools-list.mjs 한 곳 */
const tbtn = (t) => `<a class="tl g-${t.group}" href="${t.url}" data-w="${esc(`${t.name} ${t.sub} ${t.words}`)}"><i aria-hidden="true">${t.icon}</i><span><b>${t.name}</b><small>${t.sub}</small></span></a>`;
const toolGroups = () => GROUPS.map((g) => `<section class="section tg" id="${g.key}"><h2>${g.name}</h2><div class="tls">${TOOLS.filter((t) => t.group === g.key).map(tbtn).join('')}</div></section>`).join('\n');
const toolFind = (id, label, ph) => `<form class="quick quick-smart" data-quick="smart" data-find><label for="${id}">${label}</label><div class="quick-row"><div class="quick-in"><input id="${id}" type="search" placeholder="${ph}" autocomplete="off" enterkeyhint="search"></div><button class="btn" type="submit">찾기</button></div><div class="quick-hint off" data-hint aria-live="polite" hidden></div><div class="tls find" data-found hidden></div>`;
function home() {
  const season = seasonNow(BUILD_ISO.slice(5));
  const body = `
<div class="hm"><div class="hm-in"><div class="home-hero">
  <h1>내 몸 숫자, 바로 계산</h1>
  <p>키·몸무게·날짜만 넣으면 답이 나와요. 넣은 값은 어디로도 보내지 않아요.</p>
</div>
${toolFind('q-home', '무엇이 궁금하세요?', '예: 배란일, 키 170 몸무게 65')}<div class="quick-ex"><button type="button">키 170 몸무게 65</button><button type="button">치킨 칼로리</button><button type="button">2개월 분유량</button><button type="button">혈압 130 85</button><button type="button">소주 1병</button></div></form></div></div>
${grid()}
<nav class="top8" aria-label="많이 쓰는 계산기">${TOP.map((u) => TOOLS.find((t) => t.url === u)).map((t) => `<a class="g-${t.group}" href="${t.url}"><i aria-hidden="true">${t.icon}</i><b>${t.name}</b></a>`).join('')}</nav>
${season.length ? `<section class="section now"><h2>요즘 많이 찾아요</h2><div class="nows">${season.map(([, , u, t, d]) => `<a href="${u}"><b>${t}</b><small>${d}</small></a>`).join('')}</div></section>` : ''}
<section class="section cat-h"><h2>계산기 고르기</h2><div class="cats" data-cats role="group" aria-label="갈래">${GROUPS.map((g, k) => `<button type="button" data-c="${g.key}" aria-pressed="${k === 0}">${g.name}</button>`).join('')}<button type="button" data-c="all" aria-pressed="false">모두</button></div></section>
<noscript><style>.tgs .tg { display: block !important; }</style></noscript>
<div class="tgs" data-c="body">${toolGroups().replace(/<section/g, '<div').replace(/<\/section>/g, '</div>')}</div>
${section('많이 보는 표', null, list([170, 175, 160, 165, 180].map((h) => { const rr = B.normalRange(h); return { href: bmiUrl(h), title: `키 ${h}cm 정상 체중`, sub: `표준체중 남 ${B.standardWeight(h, 'm')} · 여 ${B.standardWeight(h, 'f')}kg`, value: `${rr.min}~${rr.max}kg` }; })))}
${ad()}
<section class="section intro"><p class="intro-label">바디집 이야기</p><h2>바디집은 이렇게 계산해요</h2><div class="why"><details><summary>공개된 기준과 공식으로 계산합니다</summary><p>BMI 판정은 대한비만학회 「비만 진료지침 2022」, 기초대사량은 Mifflin-St Jeor 식, 음식 칼로리는 식품의약품안전처 식품영양성분 DB, 운동 소모 칼로리는 Compendium of Physical Activities의 MET 값을 씁니다. 혈압·혈당·콜레스테롤은 대한고혈압학회·대한당뇨병학회·한국지질동맥경화학회 진료지침으로, 아이 성장은 질병관리청 「2017 소아청소년 성장도표」와 WHO 성장 표준으로 판정합니다.</p></details><details><summary>배포할 때마다 값을 대조합니다</summary><p>표와 계산기는 같은 계산 엔진에서 나옵니다. 자동 테스트로 공식이 기준 사례와 같은 값을 내는지 확인하고, 성장도표 값은 국민건강보험공단 공공데이터와, 명절 음식 칼로리는 식약처 식품영양성분 검색값과 대조했습니다. 기준이 개정되면 모든 페이지를 한 번에 다시 계산하고, 날짜가 들어가는 표는 매일 오늘 기준으로 새로 만듭니다.</p></details><details><summary>결과는 참고용입니다</summary><p>같은 BMI라도 근육량에 따라, 같은 검진 수치라도 나이와 병력에 따라 뜻이 달라집니다. 진단이나 치료가 필요한 결정은 의료진과 상의하세요.</p></details></div><div class="intro-links"><a href="/method/">계산 기준과 출처</a><a href="/guide/">서재: 기준을 풀어 쓴 글</a><a href="/about/">바디집 소개</a></div></section>
${section('처음이라면 읽어 볼 글', '숫자가 나온 기준을 풀어 쓴 서재 글', list(['bmi-korea', 'waist-belly', 'checkup-read', 'bmr-diet', 'growth-percentile', 'due-date-change'].map((s) => GUIDES.find((g) => g.slug === s)).filter(Boolean).map((g) => ({ href: `/guide/${g.slug}/`, title: g.title.split(' — ')[0] }))) + `<p class="sub" style="margin-top:8px"><a href="/guide/">서재 전체 보기 →</a></p>`)}`;
  write('/', shell({ url: '/', title: `바디집 — BMI·기초대사량·칼로리·출산예정일·아기 개월수 계산 사전 (${YEAR})`, desc: '키·몸무게별 BMI와 정상 체중, 기초대사량과 하루 칼로리, 음식·운동 칼로리, 출산예정일·배란일, 아기 개월수와 예방접종 일정을 숫자별로 미리 계산한 몸 계산 사전.', body }));
  write('/all/', shell({ url: '/all/', nav: 'all', modified: '2026-12-27', title: `계산기 전체 보기 — 몸무게·임신·아기·건강검진 계산기 ${TOOLS.length}가지 | 바디집`, desc: 'BMI, 하루 칼로리, 배란일, 출산예정일, 분유량, 건강검진 수치, 러닝 페이스까지 바디집 계산기를 한곳에 모았습니다.', body: `${crumb([['/', '홈'], [null, '계산기 전체']])}\n<h1 class="title">계산기 전체</h1>\n${toolFind('q-all', '이름으로 찾기', '예: 혈압, 분유, 페이스')}</form>\n<nav class="tg-nav" aria-label="갈래">${GROUPS.map((g) => `<a href="#${g.key}">${g.name}</a>`).join('')}</nav>\n${grid()}\n${toolGroups()}` }));
}

/* ---------- 오늘 담기 · 체중 기록 ---------- */
const TODAY_QUICK = ['rice', 'kimchi-jjigae', 'ramen', 'kimbap', 'samgyeopsal', 'fried-chicken', 'boiled-egg', 'egg', 'chicken-breast', 'americano', 'cafe-latte', 'latte', 'banana', 'apple', 'soju', 'beer'];
/* 하루 식단 예 (2027-01-02) — 음식표 값을 그대로 더한다. 목록을 바꾸면 합계와 글이 따라 바뀐다 */
const DAY_MENU = [['아침', ['rice', 'doenjang-jjigae', 'boiled-egg']], ['점심', ['jeyuk-bowl']], ['간식', ['latte', 'banana']], ['저녁', ['kimbap', 'ramen']]];
function dayMenu() {
  const F = (s) => { const f = FOODS.find((x) => x.slug === s); if (!f) throw new Error('DAY_MENU 에 없는 음식: ' + s); return f; }, sum = (L) => L.reduce((a, s) => a + F(s).kcal, 0), all = DAY_MENU.reduce((a, [, L]) => a + sum(L), 0), need = X.KCAL_NEED.slice(6, 10);
  return section('하루를 담아 보면', '보통 양으로 먹은 날', table(['끼니', '먹은 것', 'kcal'], [...DAY_MENU.map(([k, L]) => ({ cells: [k, L.map((s) => F(s).name).join(', '), num(sum(L))] })), { cells: ['합계', '', `<b>${num(all)}</b>`], cls: 'on' }]))
    + section('내 하루 기준은 몇 kcal일까', '보통으로 움직이는 어른', table(['나이', '남자', '여자'], need.map(([a, m, f]) => ({ cells: [a, `${num(m)}kcal`, `${num(f)}kcal`] }))) + `<div class="doc"><p>위 식단 ${num(all)}kcal은 30대 남자에게는 ${num(X.KCAL_NEED[7][1] - all)}kcal 모자라고, 30대 여자에게는 ${num(all - X.KCAL_NEED[7][2])}kcal 넘칩니다. 똑같이 먹어도 사람마다 달라요.</p></div>`)
    + section('정확하게 담으려면', null, `<div class="doc"><p><b>먹은 만큼만 담으세요.</b> 표의 숫자는 1인분입니다. 둘이 나눠 먹었으면 '직접 넣기'에 절반만 적으세요.</p><p><b>마신 것도 음식입니다.</b> 라떼 한 잔은 ${num(F('latte').kcal)}kcal, 맥주는 ${num(F('beer').kcal)}kcal이에요. 빠뜨리기 쉬운 것부터 담으면 합계가 실제에 가까워집니다.</p><p><b>하루 넘쳤다고 굶지 마세요.</b> 지난 14일 합계가 함께 나오니 며칠을 묶어서 보면 됩니다.</p></div><p class="note">나이별 기준은 「2025 한국인 영양소 섭취기준」입니다. <a href="/kcal-need/">나이별 권장 칼로리</a></p>`);
}
function toolPages() {
  const todayBody = `
${crumb([['/', '홈'], [null, '오늘 담기']])}
<h1 class="title">오늘 먹은 것</h1>
<p class="meta">먹은 음식을 누르면 더해 드려요 · 자정에 새로 시작</p>
<form class="quick live calc c2" data-live="today">
<div class="ye-f full"><span>무엇을 먹었나요?</span><input data-k="q" type="search" placeholder="치킨, 라면, 아메리카노" autocomplete="off" enterkeyhint="search" aria-label="음식 찾기"></div>
<div class="td-c" data-out="sug" aria-live="polite">${TODAY_QUICK.map((x) => FOODS.find((f) => f.slug === x)).filter(Boolean).map((f) => `<button type="button" data-pick="${f.slug}" data-name="${esc(f.name)}">${f.name} <i>${num(f.kcal)}</i></button>`).join('')}</div>
<details class="pw-l" data-own><summary>목록에 없으면 직접 넣기</summary><div class="td-o"><input data-own-n type="text" placeholder="음식 이름" maxlength="20" aria-label="음식 이름" autocomplete="off"><input data-own-k type="text" inputmode="numeric" placeholder="kcal" aria-label="칼로리"><button type="button" class="btn" data-act="own">담기</button></div></details>
<div class="res" aria-live="polite"><small>오늘 먹은 것</small><div class="res-big"><b data-out="total">0</b><span class="unit">kcal</span></div><div class="today-bar"><i class="today-fill" data-out="bar"></i></div><p data-out="left"></p></div>
<div class="td-l" data-out="rows"></div>
<details class="pw-l"><summary>내 기준 바꾸기 <span data-out="me"></span></summary><div class="ye-grid g2">
<div class="ye-f full"><span>성별</span><select data-k="sex" data-seg aria-label="성별"><option value="m">남자</option><option value="f">여자</option></select></div>
<label class="ye-f"><span>나이</span><input data-k="age" type="text" inputmode="numeric" value="30"></label>
<label class="ye-f"><span>키 (cm)</span><input data-k="h" type="text" inputmode="numeric" value="170"></label>
<label class="ye-f"><span>몸무게 (kg)</span><input data-k="w" type="text" inputmode="decimal" value="65"></label>
<div class="ye-f full"><span>활동량</span><select data-k="act" aria-label="활동량">${B.ACTIVITY.map((a) => `<option value="${a.key}"${a.key === 'light' ? ' selected' : ''}>${a.label}</option>`).join('')}</select></div>
</div></details>
<div class="td-h" data-out="hist" hidden></div>
<p class="cal-how">담은 것은 이 기기에만 남고 어디로도 보내지 않아요.</p>
</form>
${dayMenu()}
${ad()}
${section('이어서', null, list([{ href: '/weight/', title: '체중 기록', sub: '매일 재서 그래프로' }, { href: '/bmr/', title: '기초대사량 계산', sub: '내 하루 필요 칼로리' }, { href: '/food/', title: '음식 칼로리 사전', sub: `${FOODS.length}가지` }]))}
<p class="note">칼로리는 1인분 대략값이며 조리법·양에 따라 다릅니다. 기록은 참고용입니다.</p>
${grid()}`;
  write('/today/', shell({ url: '/today/', og: 'food', modified: '2027-01-02', title: '오늘 먹은 칼로리 담기 — 하루 필요 칼로리와 비교 (기기에만 저장)', desc: '음식을 담으면 오늘 먹은 칼로리가 쌓이고 내 하루 필요 칼로리(TDEE)와 견줘 남은 양을 보여 줍니다. 회원 가입 없이 이 기기에만 저장됩니다.', body: todayBody, nav: 'today', scripts: ['/js/engine.js', '/js/today.js'] }));

  const weightBody = `
${crumb([['/', '홈'], [null, '체중 기록']])}
<h1 class="title">체중 기록</h1>
<p class="meta">매일 같은 시간에 재서 넣으면 그래프와 추세, 목표 도달일이 나옵니다 · 이 기기에만 저장</p>
<form class="quick live calc c2" data-live="weight">
<div class="ye-grid g2">
<label class="ye-f"><span>날짜</span><input data-k="date" type="date"></label>
<div class="ye-f"><span>몸무게 (kg)</span><div class="stepper"><button type="button" data-step="-0.1" aria-label="몸무게 줄이기">−</button><input data-k="w" type="text" inputmode="decimal" value="" placeholder="65.4" aria-label="몸무게"><button type="button" data-step="0.1" aria-label="몸무게 늘리기">+</button></div></div>
<label class="ye-f"><span>키 (cm)</span><input data-k="h" type="text" inputmode="numeric" value="170"></label>
<label class="ye-f"><span>목표 (kg)</span><input data-k="goal" type="text" inputmode="decimal" placeholder="60"></label>
</div>
<button type="button" class="btn log-add" data-act="add">오늘 몸무게 적기</button>
<div class="tiles"><div class="tile"><small>지금</small><span class="num" data-out="now"></span></div><div class="tile"><small>BMI</small><span class="num" data-out="bmi"></span></div><div class="tile"><small>처음과 비교</small><span class="num" data-out="diff"></span></div></div>
<div class="chart" data-out="chart"></div>
<div class="live-foot"><span>목표 도달 예상 <b class="num" data-out="eta"></b></span><a href="/diet/">감량 기간 계산 →</a></div>
<div class="tbl wr" style="margin-top:12px"><table><thead><tr><th>날짜</th><th>몸무게</th><th>변화</th><th></th></tr></thead><tbody data-out="rows"></tbody></table></div>
<button type="button" class="log-clr" data-act="clear">기록 모두 지우기</button>
<p class="cal-how">기록은 이 브라우저 안에만 저장되고 서버로 보내지 않습니다. 브라우저 데이터를 지우면 함께 사라집니다.</p>
</form>
${lead('몸무게는 하루에도 1kg 넘게 오르내립니다. 아침 화장실을 다녀온 뒤 같은 옷차림으로 재고, 하루하루가 아니라 주 단위 흐름을 보세요. 기록이 쌓이면 목표까지 얼마나 걸릴지 추세로 계산해 드립니다.')}
${section('재는 법', null, `<div class="doc">
<p><b>아침 공복이 가장 안정적입니다.</b> 자고 일어나 소변을 본 뒤, 식사 전에 재세요. 저녁에 재면 낮에 먹고 마신 무게가 1~2kg 더해집니다.</p>
<p><b>여성은 생리 주기에 따라 몸무게가 늘었다 줄어듭니다.</b> 평균 0.5kg 안팎이고 붓기가 심하면 1~2kg까지 오갑니다. 생리 전후의 부종은 체지방이 아니라 수분입니다.</p>
<p><b>주 0.5~1kg이 안전한 속도입니다.</b> 그보다 빠르면 근육이 함께 빠집니다.</p>
</div>`)}
${ad()}
${section('이어서', null, list([{ href: '/today/', title: '오늘 먹은 칼로리 담기', sub: '먹은 양을 세면 변화가 더 빨리 보입니다' }, { href: '/diet/', title: '다이어트 기간 계산', sub: '목표까지 몇 주' }, { href: '/bmi/', title: 'BMI · 정상 체중', sub: '내 키의 정상 범위' }, { href: '/bp/log/', title: '혈압 기록', sub: '집에서 잰 혈압 7일 평균' }]))}
<p class="note">체중 변화는 수분·식사·배변에 크게 좌우됩니다. 급격한 체중 변화가 이유 없이 이어지면 진료를 받으세요.</p>`;
  write('/weight/', shell({ url: '/weight/', og: 'diet', title: '체중 기록 그래프 — 매일 재서 목표까지 며칠 남았는지 (기기에만 저장)', desc: '몸무게를 날짜별로 기록하면 그래프와 추세, 목표 도달 예상일이 나옵니다. 회원 가입 없이 이 기기에만 저장되고 서버로 전송하지 않습니다.', body: weightBody, nav: 'bmr', scripts: ['/js/engine.js', '/js/weight.js'] }));
}

/* ---------- 임베드 위젯 ---------- */
function embedPages() {
  const brandRow = (title) => `<div class="em-head"><a class="em-brand" href="${SITE}/?utm_source=embed" target="_top" rel="noopener">${LOGO}<b>바디집</b></a><span>${title}</span></div>`;
  const bmi = `<form class="em" data-embed="bmi">
${brandRow('BMI · 정상 체중')}
<div class="em-row"><label><span>키 (cm)</span><input type="text" inputmode="numeric" data-k="h" value="170"></label><label><span>몸무게 (kg)</span><input type="text" inputmode="numeric" data-k="w" value="65"></label></div>
<div class="tiles"><div class="tile"><small>BMI</small><span class="num" data-out="bmi"></span></div><div class="tile"><small>판정</small><span class="num" data-out="cat"></span></div><div class="tile"><small>정상 체중</small><span class="num" data-out="range"></span></div></div>
<div class="em-foot"><span>대한비만학회 2022 기준 · <b class="num" data-out="to"></b></span><a data-out="link" href="${SITE}/bmi/" target="_top" rel="noopener">자세히 보기 →</a></div>
</form>`;
  const due = `<form class="em" data-embed="due">
${brandRow('출산예정일')}
<div class="em-row"><label><span>마지막 생리 시작일</span><input type="date" data-k="lmp" value="${D.iso(D.addDays(TODAY, -140))}"></label></div>
<div class="tiles"><div class="tile"><small>출산예정일</small><span class="num" data-out="due"></span></div><div class="tile"><small>오늘 주수</small><span class="num" data-out="week"></span></div><div class="tile"><small>남은 날</small><span class="num" data-out="left"></span></div></div>
<div class="em-foot"><span>네겔레 법칙 · 마지막 생리일 + 280일</span><a data-out="link" href="${SITE}/due-date/" target="_top" rel="noopener">검사 일정 보기 →</a></div>
</form>`;
  write('/embed/bmi/', shell({ url: '/embed/bmi/', title: 'BMI 계산기 위젯 — 바디집', desc: '블로그에 붙이는 BMI·정상 체중 계산기 위젯.', body: bmi, bare: true, noindex: true, scripts: ['/js/engine.js', '/js/embed.js'] }));
  write('/embed/due/', shell({ url: '/embed/due/', title: '출산예정일 계산기 위젯 — 바디집', desc: '블로그에 붙이는 출산예정일·임신 주수 계산기 위젯.', body: due, bare: true, noindex: true, scripts: ['/js/engine.js', '/js/embed.js'] }));
  const snip = (kind, h, label) => `&lt;iframe src="${SITE}/embed/${kind}/" width="100%" height="${h}" style="border:0;max-width:640px" loading="lazy" title="바디집 ${label} 계산기"&gt;&lt;/iframe&gt;`;
  const body = `
${crumb([['/', '홈'], [null, '위젯']])}
<h1 class="title">블로그에 붙이는 계산기 위젯</h1>
<p class="meta">코드 한 줄을 글에 붙여 넣으면 방문자가 그 자리에서 BMI와 출산예정일을 계산합니다 · 무료 · 회원가입 없음</p>
${section('BMI · 정상 체중 위젯', '키와 몸무게를 넣으면 BMI 판정과 정상 체중 범위', `<iframe class="em-preview" src="/embed/bmi/" width="100%" height="270" style="border:0" title="BMI 계산기 미리보기"></iframe>
<textarea class="copybox" id="em-code-bmi" rows="3" readonly onclick="this.select()">${snip('bmi', 270, 'BMI')}</textarea><div class="btn-row"><button class="btn btn-share" type="button" data-copy="#em-code-bmi">코드 복사</button></div>`)}
${section('출산예정일 위젯', '마지막 생리 시작일을 넣으면 예정일과 오늘 주수', `<iframe class="em-preview" src="/embed/due/" width="100%" height="270" style="border:0" title="출산예정일 계산기 미리보기"></iframe>
<textarea class="copybox" id="em-code-due" rows="3" readonly onclick="this.select()">${snip('due', 270, '출산예정일')}</textarea><div class="btn-row"><button class="btn btn-share" type="button" data-copy="#em-code-due">코드 복사</button></div>`)}
${ad()}
${section('붙이는 방법', null, `<div class="doc">
<p><b>티스토리·워드프레스·자체 사이트</b>: 글 편집기를 HTML 모드로 바꾸고 원하는 자리에 위 코드를 붙여 넣으면 끝입니다. 폭은 글 영역에 맞춰 늘어나고, 높이가 잘리면 <code>height</code> 값을 키우세요.</p>
<p><b>네이버 블로그·카페, 브런치</b>: iframe을 허용하지 않아 붙일 수 없습니다. 대신 결과 페이지 링크(예: <a href="/bmi/170/65/">bodyzip.com/bmi/170/65/</a>)를 넣어 주세요.</p>
<p><b>조건</b>: 위젯 안의 '바디집' 표시와 링크는 지우지 말아 주세요. 위젯 안에는 광고가 나오지 않고, 입력값은 방문자의 브라우저 안에서만 처리됩니다. 기준이 바뀌면 위젯도 함께 갱신됩니다.</p>
</div>`)}
${section('이어서', null, list([{ href: '/bmi/', title: 'BMI 계산표', sub: '키·몸무게별 전체 표' }, { href: '/due-date/', title: '출산예정일 계산기', sub: '주수별 검사 일정·캘린더' }, { href: '/method/', title: '계산 기준', sub: '공식과 출처' }]))}
<p class="note">위젯은 방문자의 브라우저 안에서만 계산하며 입력값을 서버로 보내지 않습니다. 결과는 참고용이며 진단을 대신하지 않습니다.</p>`;
  write('/embed/', shell({ url: '/embed/', title: '블로그에 붙이는 BMI·출산예정일 계산기 위젯 — 바디집', desc: '코드 한 줄로 블로그·홈페이지에 BMI 계산기와 출산예정일 계산기를 붙이세요. 무료, 회원가입 없음, 기준 자동 갱신.', body }));
}

/* ---------- 문서 ---------- */
function docs() {
  const doc = (url, title, desc, inner, modified) => write(url, shell({ url, title, desc, modified, body: `${crumb([['/', '홈'], [null, title.split(' — ')[0]]])}<h1 class="title">${title.split(' — ')[0]}</h1><div class="doc">${inner}</div>`, }));
  doc('/method/', '계산 기준과 출처 — 바디집', '바디집의 BMI·기초대사량·체지방률·칼로리·출산예정일·예방접종 계산 방식과 출처.', `
<h2>BMI와 정상 체중</h2><p>BMI = 몸무게(kg) ÷ 키(m)². 판정은 대한비만학회 「비만 진료지침 2022」의 한국인 기준(18.5 미만 저체중, 18.5~22.9 정상, 23~24.9 비만 전단계, 25~29.9 1단계, 30~34.9 2단계, 35 이상 3단계 비만)을 씁니다. 정상 체중 범위는 BMI 18.5~22.9, 표준체중은 키(m)² × 22(남)·21(여), 브로카 변법은 (키 − 100) × 0.9입니다. 감량 기간은 체지방 1kg ≈ 7,700kcal로 계산합니다.</p>
<h2>기초대사량과 하루 필요 칼로리</h2><p>Mifflin-St Jeor(1990): 남 10 × 몸무게 + 6.25 × 키 − 5 × 나이 + 5, 여 −161. 비교용 Harris-Benedict는 1984년 개정식. 하루 필요 칼로리는 기초대사량 × 활동 계수(1.2 · 1.375 · 1.55 · 1.725 · 1.9). 단백질 권장량은 WHO·미국 기준 0.8g/kg(한국인 영양소 섭취기준 2025은 0.91g/kg)과 운동 시 1.4g/kg 안팎.</p>
<h2>체지방률</h2><p>미 해군 공식(Hodgdon & Beckett 1984), cm 단위. 남 495 ÷ (1.0324 − 0.19077·log(허리 − 목) + 0.15456·log(키)) − 450, 여 495 ÷ (1.29579 − 0.35004·log(허리 + 엉덩이 − 목) + 0.22100·log(키)) − 450. 판정은 ACE 분류.</p>
<h2>칼로리</h2><p>음식 칼로리는 식품의약품안전처 식품영양성분 DB와 외식 영양성분 자료를 1인분 기준으로 반올림한 대략값입니다. 라면·과자·아이스크림·음료는 제조사가 신고한 100g(ml)당 값에, 햄버거와 카페 음료는 같은 곳의 외식 자료에 한 개 양을 곱해 5kcal 단위로 맞췄습니다. 운동 소모 칼로리 = MET × 3.5 × 몸무게(kg) ÷ 200 × 분, MET는 Compendium of Physical Activities(2011)의 보통 강도 값. 물 섭취량은 몸무게 × 33ml(임상 어림 기준 30~35ml/kg, 음식에 든 물 포함)이고, 마실 양은 「2025 한국인 영양소 섭취기준」의 액체 충분섭취량입니다.</p>
<h2>운동 심박수</h2><p>최대 심박수 = 220 − 만 나이. 존 1~5는 최대 심박수의 50~60·60~70·70~80·80~90·90~100%(클리블랜드 클리닉). 안정 심박수를 넣으면 (최대 − 안정) × 강도 + 안정으로 중강도 40~59%, 고강도 60~89%를 함께 보여 줍니다(질병관리청 국가건강정보포털).</p>
<h2>출산예정일·배란일</h2><p>출산예정일 = 마지막 생리 시작일 + 280일(네겔레 법칙, 주기 28일 기준). 주기를 넣으면 28일과 차이 나는 만큼 옮깁니다. 임신 주수는 마지막 생리 시작일을 0주 0일로 셉니다. 배란일 = 다음 생리 예정일 − 14일, 가임기 = 배란 5일 전 ~ 1일 뒤. 주기가 들쭉날쭉하면 가장 짧은 주기 − 18일째부터 가장 긴 주기 − 11일째까지를 가임기로 봅니다. 모두 평균값이며 초음파·검사 결과가 우선합니다.</p>
<h2>아기 개월수·예방접종</h2><p>개월수는 달력 기준(같은 날짜가 될 때 1개월). 예방접종 일정은 질병관리청 「표준 예방접종 일정표」의 국가예방접종 항목을 생년월일에 더해 계산했으며, 실제 접종은 소아과의 판단에 따릅니다. 초등학교 입학 연도 = 출생연도 + 7.</p>
<h2>걸음 수·수면·다이어트 기간</h2><p>보폭 = 키(cm) × 0.415, 시속 4km(MET 3.0) 가정. 수면 주기는 90분, 잠드는 시간 15분, 나이별 권장 수면 시간은 미국 질병통제예방센터(CDC). 다이어트 기간 = 감량 kg × 7,700 ÷ 하루 결손 kcal(1kg ≈ 7,700kcal 은 근사치). 나이별 권장 칼로리는 「2025 한국인 영양소 섭취기준」 에너지 필요추정량. 목표 체중까지 걸리는 기간은 Mifflin-St Jeor 기초대사량 × 활동계수로 하루 필요 칼로리를 구한 뒤, 섭취가 기초대사량과 하루 1,200(여)·1,500(남)kcal 중 큰 값 아래로 내려가지 않는 범위에서만 결손을 적용합니다.</p>
<h2>아이 예상 키</h2><p>Tanner 중간 부모 키: 아들 (아버지 + 어머니 + 13) ÷ 2, 딸 (아버지 + 어머니 − 13) ÷ 2, 95% 범위 ±8.5cm. 출처는 Tanner·Goldstein·Whitehouse, 「Standards for children's height at ages 2–9 years allowing for height of parents」(Archives of Disease in Childhood, 1970)입니다. 아이 키 백분위 계산기에 부모 키를 넣으면 이 값과 지금 백분위를 만 18세까지 따라간 값을 나란히 보여 주며, 둘 다 어림값입니다.</p>
<h2>백분위와 평균</h2><p>표의 '평균 키·몸무게'는 성장도표의 50백분위(중앙값)입니다. 백분위와 평균의 차이를 설명하는 칸의 평균값은 LMS 분포를 z −3~+3 구간에서 수치 적분한 값입니다. "상위 N%"는 100 − 백분위(50 미만이면 "하위 N%")입니다.</p>
<h2>혈중알코올농도</h2><p>위드마크(Widmark) 공식: 알코올(g) = 양(ml) × 도수 × 0.7894. 농도(%) = 알코올(g) × 0.9(흡수율) ÷ (몸무게 × r × 10), r = 남 0.68 · 여 0.55. 마지막 잔을 마신 뒤 흡수 1.5시간이 지나면 0.015%p/시간으로 분해. 분해 속도는 사람마다 시간당 0.010~0.015%p 범위이므로 계산기는 느린 쪽 0.010%p/시간으로 0에 가까워지는 시각을 앞세웁니다. 운전해도 되는 시각이라는 뜻이 아닙니다. 단속 기준은 도로교통법 제44조·제148조의2(0.03% 이상 면허 정지, 0.08% 이상 취소).</p>
<h2>건강검진 수치</h2><p>혈압은 대한고혈압학회 「2026 고혈압 진료지침」(정상 120/80 미만, 주의 수축기 120~129이면서 이완기 80 미만, 고혈압 전단계 130~139 또는 80~89, 1기 140~159 또는 90~99, 2기 160 이상 또는 100 이상, 180/120 이상 고혈압 위기는 미국심장협회 기준), 혈당은 대한당뇨병학회 「2025 당뇨병 진료지침」(공복 100 미만 정상·100~125 공복혈당장애·126 이상 당뇨, 당화혈색소 5.7·6.5%), 지질은 한국지질동맥경화학회 「2026 이상지질혈증 진료지침」(총콜레스테롤 200·240, LDL 100·130·160·190, HDL 40·60, 중성지방 150·200·500), 간수치는 국가건강검진 일반 참고치(AST·ALT 40 IU/L 이하, 감마지티피 남 11~63·여 8~35), 요산은 남 3.4~7.0·여 2.4~6.0 mg/dL를 기준으로 판정합니다. LDL 추정은 Friedewald 식(총콜레스테롤 − HDL − 중성지방/5, 중성지방 400 미만에서만 유효)입니다. 검진 수치는 한 번의 결과로 진단하지 않으며 재검과 진료가 우선합니다.</p>
<h2>캘린더 내보내기</h2><p>.ics 파일은 iCalendar(RFC 5545) 형식으로 접종·건강검진·기념일을 하루 종일 일정으로 담고, 하루 전 오전 9시 알림(VALARM)을 넣습니다. 영유아 건강검진은 2021년 개편 8차(14~35일, 4~6, 9~12, 18~24, 30~36, 42~48, 54~60, 66~71개월)와 구강검진 4회 기준입니다. 파일은 기기 안에서만 열리며 바디집 서버에 저장되지 않습니다.</p>
<h2>아기 성장 백분위</h2><p>WHO Child Growth Standards(2006)의 LMS 값으로 z점수 = ((측정값/M)^L − 1) ÷ (L × S)를 구하고 표준정규분포로 백분위를 냅니다. 질병관리청 2017 소아청소년 성장도표는 0~35개월에 이 표준을 그대로 채택했습니다. WHO 일 단위 표에서 개월 × 30.4375일 행을 뽑아 월 값으로 쓰며(공식 월 표와 최대 0.06cm·0.02kg 차이), 이웃한 달 사이는 선형 보간.</p>
<h2>반려동물</h2><p>나이 환산은 AVMA 지침(중형견 기준 1살 15세, 2살 24세, 이후 해마다 5세)을 크기별 4·5·6세로 나눈 통용 공식(고양이는 4세). 사료량은 RER = 70 × 몸무게^0.75(kcal)에 WSAVA 상태 계수를 곱한 하루 열량을 사료 100g당 열량(기본 370kcal)으로 나눕니다. 접종 일정은 국내 동물병원 일반 일정.</p>
<h2>새 계산기 (2026년 12월)</h2><ul>${C2PAGES.map((p) => `<li><b><a href="${p.url}">${p.h1}</a></b> ${p.src}</li>`).join('')}</ul>
<h2>카페인·금연</h2><p>카페인 함량은 식약처 DB·매장 공개값의 대표치, 권고량은 식약처(성인 400mg·임산부 300mg·청소년 2.5mg/kg), 반감기 5시간. 금연 계산의 되찾은 시간은 개비당 20분(UCL 2024), 회복 단계는 미국 CDC·보건복지부 금연길라잡이.</p>
<h2>아이 키 백분위 (만 3~18세)</h2><p>질병관리청·대한소아청소년과학회 「2017 소아청소년 성장도표」의 연령별 신장·체중·체질량지수 LMS 값(36~227개월, 월 단위)으로 z점수를 구해 백분위를 냅니다. 이웃한 달 사이는 선형 보간합니다. 나이별 페이지는 만 N세 0개월, 키별 페이지는 그 나이의 한가운데인 만 N세 6개월 기준이고, 학년별 페이지는 9월 1일 기준 7월생 나이(초1 = 만 7세 2개월, 한 학년에 12개월씩)로 읽었습니다. 판정은 키 3백분위 미만이면 성장 평가 권장, BMI는 5백분위 미만 저체중·85백분위 이상 과체중·95백분위 이상 또는 25 이상 비만입니다. 만 18세 키 어림은 지금 z점수를 216개월에 그대로 대입한 값이라 사춘기 시기에 따라 실제와 차이가 납니다. LMS 표는 공식 엑셀을 옮긴 공개 자료에서 가져왔고, 표 안의 LMS와 백분위 값이 반올림 범위로 맞는지, 국민건강보험공단 공공데이터(영유아 성장도표 LMS 기준)와 겹치는 개월의 값이 같은지 확인했습니다.</p>
<h2>분유 수유량</h2><p>미국소아과학회(AAP) HealthyChildren 「Amount and Schedule of Baby Formula Feedings」(2022)의 규칙대로 하루 총량을 몸무게 1파운드(453g)당 2.5온스(75ml), 즉 1kg당 약 165ml로 잡고 하루 평균 960ml(32온스)를 넘지 않게 자릅니다. 생후 1주 안은 1회 30~60ml를 2~3시간마다(하루 8~12회, 미국 CDC) 먹이는 것으로 안내하고 몸무게 계산은 하지 않습니다. 이후 하루 횟수는 0개월 8회 · 1개월 7회 · 2~3개월 6회 · 4~5개월 5회를 기준으로 두고(AAP·CDC의 3~4시간 간격과 6개월 무렵 4~5회를 이은 값), 1회량은 하루 총량을 횟수로 나눠 10ml 단위로 반올림합니다. 1회량 범위는 같은 하루 총량을 개월별 횟수 범위(0개월 7~8회 · 1개월 6~8회 · 2개월 6~7회 · 3~4개월 5~6회 · 5개월 4~5회)의 양 끝으로 나눈 값입니다. 6~11개월은 이유식과 함께 1회 180~240ml(AAP 6개월 무렵)를 이유식 단계에 맞춘 횟수로, 돌 이후는 생우유 하루 400~500ml로 안내합니다. 개월별 보통 몸무게는 WHO 성장 표준 50백분위의 남녀 평균이고, 개월 페이지는 그 달의 한가운데(N개월 15일 무렵) 기준입니다.</p>
<h2>임신 중 체중 증가</h2><p>미국 국립의학원(IOM) 「Weight Gain During Pregnancy: Reexamining the Guidelines」(2009)의 임신 전 BMI별 권장 총 증가량(저체중 12.5~18kg · 정상 11.5~16kg · 과체중 7~11.5kg · 비만 5~9kg, 쌍둥이 잠정 권고 정상 17~25 · 과체중 14~23 · 비만 11~19kg)을 씁니다. 임신 전 BMI 구간은 세계보건기구 기준(18.5 · 25 · 30)입니다. 주차별 범위는 초기(13주까지) 0.5~2kg을 주수에 비례해 나누고, 14주부터 40주까지는 총 증가 범위의 하한·상한으로 곧게 이었습니다. 총 증가량에 맞춰 이은 값이라 한 주 증가는 IOM의 중기·후기 주당 권고(저체중 0.44~0.58 · 정상 0.35~0.50 · 과체중 0.23~0.33 · 비만 0.17~0.27kg)와 조금 다를 수 있습니다. 정상 BMI의 하한은 한 주 약 0.41kg으로 권고(0.35kg)보다 높고, 나머지는 한 주 0.03kg 안으로 같습니다. 시기별 추가 칼로리(중기 하루 약 340kcal · 후기 약 450kcal)는 미국 CDC 안내입니다.</p>
<h2>혈압 기록</h2><p>집에서 잰 혈압은 이 브라우저(localStorage)에만 저장하고 서버로 보내지 않습니다. 최근 7일 안의 측정값을 모두 산술평균해 대한고혈압학회의 가정혈압 고혈압 기준(135/85mmHg, 수축기나 이완기 중 하나라도 이상)과 비교하고, 시각으로 아침(4~12시)·저녁(18~4시)을 나눠 따로 평균을 냅니다. 잰 날이 5일이 안 되면 더 모으라고 안내합니다. 한 번 잰 값은 180/120 이상이면 매우 높음(혈압 수치표의 위기 기준과 같음), 135/85 이상 높음, 90/60 미만 낮음으로 표시합니다.</p>
<h2>임신 주차·아기 개월별 발달</h2><p>주차별 아기 크기·길이·몸무게와 개월별 평균 키·몸무게(질병관리청 2017 성장도표 50백분위 부근)는 일반적인 참고값이며 개인차가 큽니다. 검사 시기는 국내 산부인과의 일반적 일정, 발달 이정표는 소아과 일반 안내를 따랐습니다.</p>
<h2>국가건강검진 대상</h2><p>일반건강검진은 2년마다(직장가입자 비사무직은 매년) 받고, 출생연도 끝자리가 짝수면 짝수 해, 홀수면 홀수 해에 대상이 됩니다(국민건강보험공단 안내). 대상은 직장가입자, 지역 세대주, 20세 이상 세대원·피부양자, 20~64세 의료급여수급권자입니다. 계산기는 검진 나이를 "올해 − 태어난 해"로 셉니다. 공단이 나이 세는 법을 따로 적어 두지는 않았으므로, 생일 무렵 항목이 헷갈리면 공단 대상 조회(건강모아·The건강보험 앱·1577-1000)가 기준입니다. 나이별 항목은 공단 「일반건강검진 안내」, 2026년 변경(폐기능검사 56·66세, 이상지질혈증·당화혈색소 확진검사 본인부담 면제, 확진검사 기한 다음 해 3월 31일)은 보건복지부 보도자료와 공단 안내, 암검진은 국가암정보센터·공단 「국가암검진 안내」, 과태료는 산업안전보건법 시행령 별표35를 따릅니다.</p>
<h2>독감 예방접종 무료 대상</h2><p>질병관리청 2026-2027절기 인플루엔자 국가예방접종 발표(2026.8.25)와 일정을 앞당긴 발표(9.16·10.2), 예방접종도우미 사업안내를 따릅니다. 무료 대상은 생후 6개월~14세(2012.1.1.~2026.8.31. 출생), 임신부, 65세 이상(1961.12.31. 이전 출생)이고, 2027년 4월 30일까지입니다. 계산기는 생년월일로 어린이·연령대를 가르고, 어린이는 생후 6개월이 되는 날과 9월 21일 가운데 늦은 날을 시작일로 보여 줍니다. 오늘 기준 9세 미만이고 접종이 처음이거나 기록을 모르거나 2026년 6월 30일까지 1회만 맞았다면 2회(1개월 간격)로 표시합니다. 최종 횟수와 접종 가능 여부는 예진 의사가 정합니다.</p>
<h2>아기 체온 판정</h2><p>대한소아청소년과학회 「소아 발열」의 기준(항문 체온 38℃ 이상 발열, 겨드랑이 37.3℃ 이상 미열, 38.0℃ 이상이면 진찰 권장, 39.0℃ 이상 고열, 생후 3개월 미만의 발열과 3~36개월의 39℃ 이상은 심한 세균 감염 가능성이 높음)과 서울대학교병원 「소아정상체온」의 기준(항문 36.6~37.9℃ 정상, 체온계 종류에 상관없이 37.8℃ 이상 발열·35.5℃ 이하 저체온)을 씁니다. 판정은 35.5℃ 이하 낮음, 생후 3개월 미만이 항문 38.0℃·그 밖의 곳 37.8℃ 이상이거나 3~36개월이 39.0℃ 이상이면 바로 진료, 38.0℃ 이상 열(39.0℃ 이상 고열), 겨드랑이 37.3℃·귀·이마·입 37.8℃ 이상 미열, 그 아래는 정상입니다. 출처에 부위별 숫자가 없는 귀·이마·입은 37.8℃ 기준만 쓰고 정상 범위 숫자는 따로 만들지 않았습니다. 응급실에 가야 할 신호는 서울아산병원 소아응급실 안내(2022.11)만 옮겼습니다.</p>
<h2>어린이 해열제</h2><p>식약처 의약품안전나라의 허가 용법·용량을 씁니다. 아세트아미노펜 시럽(32mg/mL): 만 12세 이하 1회 10~15mg/kg, 4~6시간마다, 하루 5회(75mg/kg)·4,000mg 이하, 1회 640mg(설명서 표의 만 12세 칸) 이하, 생후 4개월부터. 덱시부프로펜 시럽(12mg/mL): 생후 6개월 이상 1회 5~7mg/kg, 하루 최대 4회(28mg/kg), 1회 300mg·하루 1,200mg(표의 12세 칸) 이하. 이부프로펜 시럽(20mg/mL): 설명서의 나이별 1회·하루 최대량(1~2세 50~100mg·400mg, 3~6세 100~150mg·600mg, 7~10세 150~200mg·800mg, 11~14세 200~250mg·1,000mg) 안에서 식품의약품안전평가원 안내의 1회 5~10mg/kg과 겹치는 범위만 보이고, 겹치지 않거나 표가 없는 나이(1세 미만)는 계산하지 않습니다. 간격은 이부프로펜·덱시부프로펜 모두 식약처 안내의 6~8시간을 씁니다(덱시부프로펜 설명서는 4~6시간). mL는 아래쪽을 올림, 위쪽을 내림해 소수 첫째 자리로 보여 주므로 설명서 상한을 넘지 않습니다. 번갈아 먹이기와 병원에 가야 할 신호는 식약처 컨슈머 뉴스레터(2026.1)와 「아이들을 위한 해열소염진통제, 안전하게 사용하기」(2023.11) 내용만 옮겼습니다.</p>
<h2>주의</h2><p>바디집의 모든 결과는 공개된 공식과 기준에 따른 참고용 정보이며 의학적 진단·치료를 대신하지 않습니다. 건강 문제는 의사와 상의하세요.</p>`, '2026-11-16');
  doc('/about/', '바디집 소개 — 계산 근거와 검증, 갱신 방식', '바디집이 BMI·칼로리·검진 수치·아이 성장을 무엇을 근거로 계산하고 어떻게 검증·갱신하는지, 한계와 개인정보, 문의 방법을 정리했습니다.', `
<p>바디집은 몸에 관한 숫자를 한곳에 모아 둔 집입니다. "키 170에 65kg이면 정상인가?", "치킨 한 마리는 밥 몇 공기인가?", "공복혈당 110이면 괜찮은가?", "우리 아이 키는 또래 몇 번째인가?" 같은 질문에 숫자만 넣으면 바로 답이 나오도록, 공개된 기준으로 미리 계산해 표와 계산기로 묶었습니다. 회원 가입도, 입력값 저장도 없습니다.</p>
<h2>무엇을 근거로 계산하나요</h2>
<ul>
<li><b>체중과 대사</b>: BMI 판정은 대한비만학회 「비만 진료지침 2022」의 한국인 기준, 기초대사량은 Mifflin-St Jeor 식, 체지방률은 미 해군 공식, 나이별 권장 칼로리는 「2025 한국인 영양소 섭취기준」입니다.</li>
<li><b>먹고 움직이기</b>: 음식 칼로리는 식품의약품안전처 식품영양성분 DB를 1인분으로 환산한 값, 운동 소모 칼로리는 Compendium of Physical Activities의 MET 값, 카페인 권고량은 식약처 기준입니다.</li>
<li><b>건강검진 수치</b>: 혈압은 대한고혈압학회 「2026 고혈압 진료지침」, 혈당은 대한당뇨병학회 「2025 당뇨병 진료지침」, 콜레스테롤·중성지방은 한국지질동맥경화학회 「2026 이상지질혈증 진료지침」으로 판정합니다.</li>
<li><b>임신과 아이</b>: 출산예정일은 네겔레 법칙, 예방접종은 질병관리청 표준 예방접종 일정, 성장 백분위는 WHO 성장 표준과 질병관리청 「2017 소아청소년 성장도표」, 분유량은 미국소아과학회(AAP)와 미국 질병통제예방센터(CDC) 안내, 임신 중 체중 증가는 미국 국립의학원(IOM) 2009 권고입니다.</li>
<li><b>반려동물</b>: 나이 환산은 미국수의사회(AVMA) 지침, 사료량은 휴식 에너지 요구량(RER) 공식과 세계소동물수의사회(WSAVA) 계수입니다.</li>
</ul>
<p>공식과 기준의 원문 이름, 반영하지 않은 예외는 <a href="/method/">계산 기준과 출처</a>에 모두 적어 두었습니다.</p>
<h2>어떻게 검증하나요</h2>
<p>표와 계산기는 같은 계산 엔진에서 나옵니다. 배포할 때마다 자동 테스트를 돌려 공식이 기준 사례와 같은 값을 내는지, 페이지끼리 숫자가 어긋나지 않는지 확인합니다. 성장도표 LMS 값은 국민건강보험공단 공공데이터(영유아 성장도표 LMS 기준)와 겹치는 개월을 하나씩 대조했고, 음식 칼로리는 1인분 무게와 100g당 열량이 맞는지 검사하면서 식약처 식품영양성분 검색값과 대조해 고쳐 왔습니다. 분유 수유량과 임신 중 체중 증가는 미국소아과학회·CDC·IOM 원문을 직접 확인해 옮겼습니다.</p>
<h2>언제 바뀌나요</h2>
<p>학회 진료지침이나 공공 기준이 개정되면 공식을 고치고 모든 페이지를 다시 계산합니다. 날짜가 들어가는 표(오늘 몇 주, 아기 개월수, 접종 날짜)는 매일 새로 만들어 오늘 기준으로 맞춥니다. 페이지 아래에 갱신일을 적어 둡니다.</p>
<h2>한계</h2>
<p>바디집의 숫자는 참고용입니다. BMI는 근육량을 반영하지 못하고, 칼로리는 조리법과 양에 따라 달라지며, 검진 수치는 한 번의 결과로 진단하지 않습니다. 임신·아기·아이 성장은 산부인과와 소아청소년과의 판단이, 반려동물은 수의사의 판단이 우선입니다. 혈중알코올농도 계산은 운전해도 된다는 보증이 아닙니다.</p>
<h2>개인정보와 광고</h2>
<p>계산기에 넣은 숫자는 서버로 보내지 않고 브라우저 안에서만 계산합니다. 체중·혈압 기록과 오늘 먹은 음식(지난 14일 합계 포함), '넣은 값 기억하기'를 체크한 값은 이 기기의 브라우저 저장소에만 남습니다. 방문 통계를 위해 Google 애널리틱스를 쓰고, 운영비를 위해 쿠팡 파트너스와 네이버 쇼핑 커넥트 상품을 보여 주고 수수료를 받을 수 있습니다. 물건 링크는 판정과 풀이에 영향을 주지 않습니다. 자세한 내용은 <a href="/privacy/">개인정보처리방침</a>과 <a href="/editorial/">편집 원칙</a>에 있습니다.</p>
<h2>누가 만드나요</h2>
<p>바디집은 한 사람이 기획하고 만들고 고치는 1인 운영 사이트입니다. 같은 운영자가 돈 계산 사전 <a href="${SISTERS.donpyo}/">돈표</a>와 사주 풀이 사이트 <a href="${SISTERS.saju}/">사주첩</a>도 운영합니다. 글과 표를 어떤 원칙으로 만드는지는 <a href="/editorial/">편집 원칙</a>에 적어 두었습니다.</p>
<h2>고친 기록</h2>
<ul>
${UPDATES.slice(0, 4).map((x) => `<li>${x.date.replace(/^(\d+)-0?(\d+)-0?(\d+)$/, '$1년 $2월 $3일')}: ${x.text}</li>`).join('')}
</ul>
<p><a href="/updates/">전체 업데이트 기록 보기</a></p>
<h2>문의</h2>
<p>오류 제보와 기준 갱신 요청은 인스타그램 <a href="https://www.instagram.com/sajucheop/" target="_blank" rel="noopener">@sajucheop</a> 다이렉트 메시지로 보내 주세요. 무엇을 적으면 되는지, 어떻게 고치는지는 <a href="/contact/">문의</a>에 있습니다.</p>`, UPDATES[0].date);
  doc('/editorial/', '편집 원칙 — 바디집이 글과 표를 만드는 방법', '바디집이 어떤 근거로 숫자를 쓰고, 어떻게 검증하고 고치는지, 광고와 본문을 어떻게 나누는지 정리한 편집 원칙입니다.', `
<p>바디집은 한 사람이 운영하는 몸 계산 사전입니다. 숫자 하나가 누군가의 건강 판단에 쓰일 수 있어서, 아래 원칙을 지켜 글과 표를 만들고 고칩니다.</p>
<h2>1. 근거가 있는 숫자만 씁니다</h2>
<p>판정 기준은 대한비만학회·대한고혈압학회·대한당뇨병학회·한국지질동맥경화학회의 진료지침, 질병관리청·식품의약품안전처 같은 공공기관 자료, WHO·미국소아과학회 같은 국제 기준에서 가져옵니다. 근거를 찾을 수 없는 민간요법이나 속설은 쓰지 않습니다. 공식과 원문 이름은 <a href="/method/">계산 기준과 출처</a>에 모두 적어 둡니다.</p>
<h2>2. 계산은 한 곳에서 하고, 배포할 때마다 확인합니다</h2>
<p>표와 계산기, 서재 글의 숫자는 모두 같은 계산 엔진에서 나옵니다. 사이트를 고칠 때마다 자동 테스트로 공식이 기준 사례와 같은 값을 내는지, 페이지끼리 숫자가 어긋나지 않는지 확인합니다.</p>
<h2>3. 진단하지 않습니다</h2>
<p>바디집의 판정은 기준표에 따른 참고값입니다. 병을 진단하거나 약·치료를 권하지 않고, 위험할 수 있는 수치(예: 혈압 180/120 이상)에는 병원 안내를 먼저 적습니다. 임신·아이 성장은 산부인과와 소아청소년과, 반려동물은 수의사의 판단이 우선입니다.</p>
<h2>4. 광고와 본문을 나눕니다</h2>
<p>일부 페이지에는 쿠팡 파트너스 링크가 있고, 그 상자에는 대가성 안내 문구를 함께 붙입니다. 물건 링크는 계산 결과와 판정에 영향을 주지 않으며, 특정 제품의 효과를 주장하지 않습니다. 지금까지 제조사·병원·약국의 후원을 받거나 돈을 받고 쓴 글은 없습니다.</p>
<h2>5. 날짜를 정직하게 적습니다</h2>
<p>서재 글에는 처음 쓴 날과 실제로 내용을 고친 날을 따로 적고, 내용을 고칠 때만 날짜를 바꿉니다. 오늘 날짜에 따라 달라지는 표(임신 주수, 아기 개월수, 접종 날짜)는 매일 다시 계산하며, 그 표에는 오늘 기준이라고 밝혀 둡니다.</p>
<h2>6. 틀리면 바로 고치고 기록합니다</h2>
<p>기준이 개정되거나 오류 제보가 오면 같은 엔진을 쓰는 모든 표와 글을 함께 고치고 <a href="/updates/">업데이트 기록</a>에 날짜와 함께 남깁니다. 틀린 값을 발견하면 인스타그램 <a href="https://www.instagram.com/sajucheop/" target="_blank" rel="noopener">@sajucheop</a> 다이렉트 메시지로 페이지 주소와 함께 알려 주세요.</p>
<h2>7. 쉬운 말로 씁니다</h2>
<p>전문 용어는 처음 나올 때 풀어 쓰고, 판정에는 기준 이름을 함께 적습니다. 같은 숫자라도 근육량·나이·병력에 따라 뜻이 달라질 수 있다는 점을 숨기지 않습니다.</p>`);
  doc('/updates/', '업데이트 기록 — 바디집', '바디집이 언제 어떤 계산기와 글을 더하고 기준을 고쳤는지 날짜순으로 정리한 기록입니다.', `
<p class="meta">최근 갱신 ${UPDATES[0].date}</p>
<p>바디집의 계산은 대한비만학회·대한고혈압학회·질병관리청·식품의약품안전처·WHO 같은 기관의 기준을 따릅니다. 기준이 개정되거나 오류 제보가 오면 같은 계산 엔진을 쓰는 모든 표와 글에 함께 반영하고, 아래에 날짜와 함께 남깁니다.</p>
<ul>
${UPDATES.map((x) => `<li><b>${x.date}</b> ${x.text}</li>`).join('\n')}
</ul>
<h2>다음 갱신 예정</h2>
<ul>
<li>2027-2028 독감 예방접종 무료 대상과 일정 — 질병관리청 발표 뒤(보통 9월)</li>
</ul>
<p>틀린 값을 발견하면 인스타그램 <a href="https://www.instagram.com/sajucheop/" target="_blank" rel="noopener">@sajucheop</a> 다이렉트 메시지로 알려 주세요. <a href="/contact/">문의 안내</a></p>`, UPDATES[0].date);
  doc('/contact/', '문의 — 바디집', '계산이 이상하거나 틀린 숫자를 찾았을 때, 새 계산기를 부탁하고 싶을 때 바디집에 알리는 방법입니다.', `
<p>틀린 숫자, 눌러도 움직이지 않는 화면, 있었으면 하는 계산기를 알려 주세요. 인스타그램 다이렉트 메시지(DM)로 받습니다.</p>
<p><a class="btn" href="https://www.instagram.com/sajucheop/" target="_blank" rel="noopener">인스타그램 @sajucheop 열기</a></p>
<p>같은 운영자가 만드는 사주첩과 함께 쓰는 계정입니다. 메시지 첫머리에 <b>바디집</b>이라고 적어 주세요.</p>
<h2>적어 주시면 좋은 것</h2>
<table><tr><th>이런 일</th><th>함께 적을 것</th></tr>
<tr><td>숫자가 틀린 것 같아요</td><td>페이지 주소, 넣은 값, 나온 값. 맞는 값의 출처를 아시면 그것도요</td></tr>
<tr><td>화면이 깨지거나 눌리지 않아요</td><td>페이지 주소, 휴대폰이나 컴퓨터 종류, 화면 사진</td></tr>
<tr><td>기준이 바뀌었어요</td><td>새 지침이나 공고의 이름과 주소</td></tr>
<tr><td>이런 계산기가 필요해요</td><td>무엇을 넣고 무엇을 알고 싶은지</td></tr>
<tr><td>글이나 표를 쓰고 싶어요</td><td>쓰려는 곳과 범위. 출처를 밝힌 인용은 묻지 않고 쓰셔도 됩니다</td></tr></table>
<h2>고치는 순서</h2>
<ol><li>보내 주신 값을 그대로 넣어 같은 결과가 나오는지 봅니다.</li><li>학회 지침이나 공공기관 원문과 견줍니다.</li><li>틀렸으면 같은 계산을 쓰는 표와 글까지 함께 고칩니다.</li><li>결과가 달라지는 수정은 <a href="/updates/">업데이트 기록</a>에 날짜와 함께 남깁니다.</li></ol>
<p>원문과 견주어 지금 값이 맞으면 고치지 않습니다. 무엇을 기준으로 삼는지는 <a href="/method/">계산 기준과 출처</a>, 어떤 원칙으로 쓰는지는 <a href="/editorial/">편집 원칙</a>에 있습니다.</p>
<h2>답해 드릴 수 없는 것</h2>
<p>바디집은 병원이 아닙니다. 검사 결과 풀이, 약이나 치료에 관한 질문에는 답하지 않으니 진료를 받은 병원에 물어보세요. 급할 때는 119에 전화하세요.</p>
<h2>보내지 말아 주세요</h2>
<p>이름, 주민등록번호, 연락처, 검사 결과지 사진은 필요하지 않습니다. 숫자가 맞는지 확인하는 데는 계산기에 넣은 값이면 충분합니다.</p>`, '2027-01-02');
  doc('/terms/', '이용약관 — 바디집', '바디집 이용약관.', `
<p>바디집(이하 "사이트")은 몸에 관한 계산 결과를 보여 주는 무료 정보 서비스입니다. 사이트를 이용하면 아래 내용에 동의한 것으로 봅니다.</p>
<h2>1. 계산 결과</h2><p>모든 결과는 공개된 공식과 기준에 따른 참고용 정보이며 의학적 진단, 치료, 처방을 대신하지 않습니다. 건강·임신·육아에 관한 결정은 의료인과, 반려동물에 관한 결정은 수의사와 상의하세요.</p>
<h2>2. 책임의 범위</h2><p>사이트는 기준이 바뀌거나 오류가 확인되면 고치지만, 결과가 언제나 정확하고 완전하다고 보증하지 않습니다. 계산 결과를 근거로 한 결정과 그에 따른 손해는 이용자가 책임집니다. 혈중알코올농도 계산은 운전해도 된다는 뜻이 아닙니다.</p>
<h2>3. 저장과 기록</h2><p>회원 가입이 없습니다. 체중·혈압 기록처럼 저장되는 값은 쓰는 기기의 브라우저에만 남으므로, 브라우저 데이터를 지우면 함께 사라지고 되살려 드릴 수 없습니다. 자세한 내용은 <a href="/privacy/">개인정보처리방침</a>에 있습니다.</p>
<h2>4. 광고와 상품 링크</h2><p>사이트에는 쿠팡 파트너스와 네이버 쇼핑 커넥트 상품이 나오고, 이를 통해 구매가 이루어지면 사이트가 수수료를 받을 수 있습니다. 상품의 판매, 배송, 환불은 판매처가 맡습니다.</p>
<h2>5. 글과 표의 이용</h2><p>사이트의 글과 표는 저작권법의 보호를 받습니다. 출처(바디집, bodyzip.com)를 밝힌 인용과 링크, <a href="/embed/">위젯</a> 사용은 자유롭게 할 수 있으나 전체 복제·재배포는 금합니다.</p>
<h2>6. 문의</h2><p>오류 제보와 이용 문의는 <a href="/contact/">문의</a> 페이지의 안내대로 보내 주세요. 약관을 고치면 이 페이지에 바로 반영합니다. 고친 날 2027-01-02.</p>`, '2027-01-02');
  doc('/privacy/', '개인정보처리방침 — 바디집', '바디집 개인정보처리방침.', `
<p class="meta">시행일 ${PRIVACY_DATE}</p>
<h2>1. 수집하는 정보</h2><p>바디집은 회원 가입이나 개인정보 입력을 요구하지 않습니다. 계산기에 넣는 키·몸무게·날짜는 이용자의 브라우저 안에서만 처리되며 바디집 서버로 전송·저장되지 않습니다.</p>
<p>체중·혈압 기록, 오늘 먹은 것(지난 14일 합계 포함), '기억하기'를 누른 값은 이 기기의 브라우저에만 남고, 각 화면이나 브라우저 설정에서 지울 수 있습니다.</p>
<h2>2. 방문 통계</h2><p>Google 애널리틱스로 어떤 페이지를 보았는지, 기기 종류, 들어온 경로, 상품 배너를 눌렀는지를 모읍니다. 이때 Google이 쿠키를 씁니다. 원하지 않으면 <a href="https://tools.google.com/dlpage/gaoptout?hl=ko" target="_blank" rel="noopener">Google 애널리틱스 차단 기능</a>을 설치하거나 브라우저에서 쿠키를 막으면 됩니다.</p>
<h2>3. Google 광고와 쿠키</h2><p>지금은 Google 광고가 나오지 않습니다. Google 애드센스 광고를 실으면 아래 내용이 적용됩니다.</p>
<ul>
<li>Google을 포함한 제3자 광고 사업자는 쿠키를 사용해, 이용자가 바디집이나 다른 웹사이트를 방문한 기록을 바탕으로 광고를 보여 줍니다.</li>
<li>Google은 광고 쿠키를 사용해, 바디집과 인터넷의 다른 사이트를 방문한 기록에 맞는 광고를 Google과 파트너가 보여 주게 합니다.</li>
<li>맞춤 광고를 원하지 않으면 <a href="https://adssettings.google.com/" target="_blank" rel="noopener">Google 광고 설정</a>에서 끌 수 있습니다.</li>
<li>다른 광고 사업자의 맞춤 광고 쿠키는 <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener">aboutads.info</a>에서 거부할 수 있습니다.</li>
<li>Google이 정보를 쓰는 방법은 <a href="https://policies.google.com/technologies/ads?hl=ko" target="_blank" rel="noopener">Google 광고 안내</a>에 있습니다.</li>
</ul>
<h2>4. 쿠팡과 네이버 쇼핑</h2><p>대부분의 페이지에 쿠팡 파트너스 배너나 네이버 쇼핑 커넥트 상품이 나옵니다. 상품을 누르면 쿠팡이나 네이버로 옮겨 가고, 그 뒤 구매가 생기면 바디집이 수수료를 받을 수 있습니다.</p>
<ul>
<li>쿠팡 배너는 쿠팡이 직접 보내는 화면입니다. 쿠팡은 쿠키로 이용자가 본 상품을 알아보고 비슷한 상품을 보여 주며, 구매가 어느 사이트에서 왔는지 확인합니다.</li>
<li>네이버 상품은 사진을 네이버 서버에서 불러옵니다. 상품을 누르면 네이버가 쿠키로 어느 사이트에서 왔는지 확인할 수 있습니다.</li>
<li>바디집은 누가 무엇을 샀는지 알 수 없습니다. 이 쿠키는 쿠팡과 네이버가 각자의 방침에 따라 관리합니다.</li>
</ul>
<h2>5. 쿠키 끄기</h2><p>브라우저 설정에서 쿠키를 지우거나 막을 수 있습니다. 쿠키를 막아도 계산기는 그대로 쓸 수 있습니다. 다만 사이트 데이터까지 지우면 이 기기에 남겨 둔 체중·혈압 기록도 함께 사라집니다.</p>
<h2>6. 제3자 제공</h2><p>바디집은 이용자의 정보를 팔지 않습니다. 위에 적은 Google·쿠팡·네이버는 이용자의 브라우저에서 바로 접속 정보(IP 주소, 브라우저 종류 등)를 받을 수 있습니다.</p>
<h2>7. 문의</h2><p>개인정보에 관한 문의는 인스타그램 <a href="https://www.instagram.com/sajucheop/" target="_blank" rel="noopener">@sajucheop</a> 다이렉트 메시지로 보내 주세요. 보내는 방법은 <a href="/contact/">문의</a>에 있습니다.</p>
<p>방침을 고치면 이 페이지에 적고 시행일을 바꿉니다. 이전 시행일 2026-09-10.</p>`, PRIVACY_DATE);
  fs.writeFileSync(path.join(OUT, '404.html'), shell({ url: '/404.html', title: '페이지를 찾을 수 없어요 — 바디집', desc: '없는 페이지', noindex: true, body: `<h1 class="title" style="margin-top:40px">페이지를 찾을 수 없어요</h1><p class="lead">주소가 바뀌었거나 없는 페이지입니다. <a href="/">홈에서 키·몸무게를 넣어 보세요</a>.</p>` }));
}

/* ---------- 빌드 ---------- */
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
fs.cpSync(SRC, OUT, { recursive: true });
home();
bmiIndex(); for (const h of HEIGHTS) { heightPage(h); for (const w of WEIGHTS) bmiPage(h, w); }
bmrPage(); bodyfatPage();
foodIndex(); brandPages(); FOODS.forEach(foodPage);
exerciseIndex(); EXERCISES.forEach(exercisePage);
waterIndex(); WATER_KG.forEach(waterPage);
dueIndex(); MONTHS.forEach(([m, d]) => duePage(m, d));
ovIndex(); MONTHS.forEach(([m, d]) => ovPage(m, d));
const babyDates = []; for (let k = 3 * 365; k >= 0; k--) babyDates.push(D.addDays(TODAY, -k));
babyIndex(babyDates); babyDates.forEach(babyPage);
const CTX = { own, KEEP, BABY_KEEP, write, shell, crumb, tiles, list, section, table, lead, ad, hero, babyChain, coupangBox, TODAY, SISTERS, OUT, babyMin: D.addDays(TODAY, -3 * 365) };
buildExtra(CTX); buildPet(CTX); buildMore(CTX); buildCheckup(CTX); buildKids(CTX); buildFormula(CTX); buildPregWeight(CTX); buildBpLog(CTX); buildChuseok(CTX); buildSeollal(CTX); buildSeason(CTX); buildFever(CTX); buildTemp(CTX); buildDiaper(CTX); buildMacro(CTX); buildFasting(CTX); buildCalc2(CTX); buildPlay(CTX);
fs.writeFileSync(path.join(OUT, 'js', 'engine.js'), makeBundle());
fs.writeFileSync(path.join(OUT, 'js', 'bmi.js'), makeBmi());
fs.writeFileSync(path.join(OUT, 'js', 'fasting.js'), makeFasting());
fs.writeFileSync(path.join(OUT, 'js', 'heart.js'), makeHeart());
for (const [f, make] of [['ovulation', makeOvulation], ['sleep', makeSleep], ['alcohol', makeAlcohol], ['caffeine', makeCaffeine], ['water', makeWater], ['calc2', makeCalc2]]) fs.writeFileSync(path.join(OUT, 'js', f + '.js'), make());
embedPages();
toolPages();
docs();
/* noindex 페이지(위젯·약관·조합·날짜별 부가 페이지)는 사이트맵에서 뺀다 */
const indexable = urls.filter((u) => !NOINDEX.has(u));
/* 사이트맵 분할 — 구역별 파일 + 인덱스 (색인 속도·구역별 색인 현황 확인용) */
const SM_GROUPS = [['bmi', /^\/bmi\//], ['food', /^\/(food|caffeine)\//], ['exercise', /^\/(exercise|steps|heart-rate)\//], ['pregnancy', /^\/(due-date|ovulation|pregnancy)\//], ['baby', /^\/(baby|fever-medicine)\//], ['pet', /^\/pet\//], ['life', /^\/(bmr|macro|bodyfat|water|sleep|diet|alcohol|quit-smoking|kcal-need|child-height|today|weight|flu|fasting)\//], ['checkup', /^\/(checkup|bp|glucose|cholesterol|ldl|hdl|triglyceride|liver|uric)\//], ['kids', /^\/kids\//], ['more', /^\/(all|waist|obesity-drug|military-bmi|protein|pace|1rm|period|blood-type|a1c|egfr|anemia|depression-test|anxiety-test|hcg|bone-density|homa-ir|fib-4|grip|shuttle-run|metabolic|average-height|blood-test|nicotine-test|pulse|muscle|reaction|hearing|fitness-test|timer)\//], ['guide', /.*/]];
const smFiles = [];
for (const [key, re] of SM_GROUPS) {
  const list = indexable.filter((u) => re.test(u) && !smFiles.some((f) => f.set.has(u)));
  if (!list.length) continue;
  const file = `sitemap-${key}.xml`;
  fs.writeFileSync(path.join(OUT, file), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${list.map((u) => `<url><loc>${SITE}${u}</loc><lastmod>${u === '/' || u === '/today/' ? BUILD_ISO : MODIFIED.get(u) || CONTENT_DATE}</lastmod></url>`).join('\n')}\n</urlset>\n`);
  smFiles.push({ file, set: new Set(list), n: list.length, mod: list.reduce((m, u) => { const d = MODIFIED.get(u); return d && d > m ? d : m; }, CONTENT_DATE) });
}
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${smFiles.map((f) => `<sitemap><loc>${SITE}/${f.file}</loc><lastmod>${f.mod}</lastmod></sitemap>`).join('\n')}\n</sitemapindex>\n`);
console.log('사이트맵:', smFiles.map((f) => `${f.file} ${f.n}`).join(' · '));
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
/* 네이버용 전체 목록 — 구글에만 뺀 숫자 조합 페이지까지. robots.txt 에는 적지 않고(구글이 보지 않게) 네이버 서치어드바이저에 직접 제출한다 */
const naverList = urls.filter((u) => (!NOINDEX.has(u) || GOOGLE_ONLY.has(u)))
  /* 2026-11-25 얕은 주소(허브·대표 숫자)부터 — 수천 개 숫자 조합이 앞을 막지 않게. 같은 깊이는 원래 순서 */
  .map((u, i) => [u, i]).sort((x, y) => x[0].split('/').length - y[0].split('/').length || x[1] - y[1]).map((x) => x[0]);
fs.writeFileSync(path.join(OUT, 'sitemap-naver.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${naverList.map((u) => `<url><loc>${SITE}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log('네이버용 사이트맵:', naverList.length);
if (DOMAIN_READY) fs.writeFileSync(path.join(OUT, 'CNAME'), 'bodyzip.com\n');
console.log(`바디집 빌드 완료: 페이지 ${urls.length}장, ${((Date.now() - t0) / 1000).toFixed(1)}s`);

/* RSS 피드 — 네이버 서치어드바이저에 한 번 등록하면 새 글을 알아서 가져간다 (tools/feeds.mjs) */
await import('./feeds.mjs');
