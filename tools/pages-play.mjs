/* 놀이처럼 재는 것 (2026-12-27) — 반응속도 · 들리는 소리. 화면은 src/js/play.js, 점수 등급은 공식 기준이 없어 매기지 않는다 */
import { TOOLS } from './tools-list.mjs';
export function buildPlay({ write, shell, crumb, section }) {
  const near = (us) => section('이것도 해 보세요', null, `<div class="tls">${us.map((u) => TOOLS.find((t) => t.url === u)).filter(Boolean).map((t) => `<a class="tl" href="${t.url}"><i aria-hidden="true">${t.icon}</i><span><b>${t.name}</b><small>${t.sub}</small></span></a>`).join('')}</div>`);
  const ul = (xs) => `<ul class="c2-l">${xs.map((x) => `<li>${x}</li>`).join('')}</ul>`, base = { og: 'home', nav: 'all', modified: '2026-12-27', scripts: ['/js/play.js'] };
  const T = (h, rs) => `<div class="tbl"><table><thead><tr>${h.map((x) => `<th>${x}</th>`).join('')}</tr></thead><tbody>${rs.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const go = (sec, v) => (sec * v / 3.6).toFixed(1) + 'm';
  write('/reaction/', shell({ ...base, url: '/reaction/', modified: '2027-01-02', title: '반응속도 테스트 — 초록불에 누르기, 다섯 번 평균 (ms)', desc: '화면이 초록으로 바뀌면 바로 누르세요. 다섯 번 재서 평균 반응속도와 가장 빠른 기록을 보여 드립니다. 그 사이 달리는 차가 몇 m를 가는지도 알려 드려요.', body: `
${crumb([['/', '홈'], ['/all/#life', '마음·생활'], [null, '반응속도']])}
<h1 class="title">반응속도 테스트</h1>
<p class="meta">초록이 되면 바로 누르기 · 다섯 번 재서 평균</p>
<form class="quick live calc c2" data-react onsubmit="return false">
<button type="button" class="rx idle" data-pad><b>눌러서 시작</b><small>초록이 되면 바로 누르세요</small></button>
<div class="rx-d" aria-hidden="true">${[1, 2, 3, 4, 5].map((n) => `<span>${n}</span>`).join('')}</div>
<div class="res" aria-live="polite" hidden><small>다섯 번 평균</small><div class="res-big"><b data-out="avg">—</b><span class="unit">초</span></div><p data-out="say"></p></div></form>
${section('반응이 늦으면 이만큼 더 가요', '브레이크를 밟기도 전에 차가 가는 거리', T(['반응', '시속 30km', '시속 50km', '시속 100km'], [0.2, 0.3, 0.5, 1].map((s) => [`${s}초`, go(s, 30), go(s, 50), go(s, 100)])) + `<p class="sub">어린이 보호구역에서 시속 30km를 지켜도 1초 늦으면 ${go(1, 30)}를 더 갑니다. 휴대폰을 1초 보는 것도 같아요.</p>`)}
${section('왜 다섯 번 재나요', null, ul(['한 번은 우연히 빠를 수 있어요. 초록이 될 때를 짐작해 누르면 실제보다 좋게 나옵니다.', '기다리는 시간을 매번 다르게 해서 짐작으로 맞히기 어렵게 했어요. 초록이 되기 전에 누르면 그 번은 다시 잽니다.', '평균과 함께 가장 빠른 기록도 보여 드려요. 둘의 차이가 크면 집중이 흐트러진 거예요. 쉬었다 다시 해 보세요.']))}
${section('잘 재려면', null, ul(['휴대폰과 컴퓨터는 결과가 달라요. 견줄 때는 같은 기기로 하세요.', '화면과 손가락 신호가 늦게 닿는 시간도 조금 들어가요. 실제 반응은 이보다 빨라요.', '졸릴 때와 개운할 때를 견주어 보세요. <a href="/sleep/">잠자는 시간 맞추기</a>', '술을 마셨다면 숫자가 좋아도 운전하지 마세요. <a href="/alcohol/">술 깨는 시간</a>']))}
${near(['/hearing/', '/sleep/', '/caffeine/', '/pulse/', '/grip/', '/alcohol/'])}
<p class="note">거리는 속도에 시간을 곱한 값입니다. 재미로 재는 것이며 기록은 저장하지 않습니다.</p>` }));
  write('/hearing/', shell({ ...base, url: '/hearing/', title: '고주파 듣기 테스트 — 몇 Hz까지 들리나 (8,000~20,000Hz)', desc: '8,000Hz부터 20,000Hz까지 점점 높은 소리를 들려 드립니다. 들리면 다음, 안 들리면 끝. 내 귀가 어디까지 듣는지 가족이나 친구와 견주어 보세요.', body: `
${crumb([['/', '홈'], ['/all/#life', '마음·생활'], [null, '고주파 듣기']])}
<h1 class="title">고주파 듣기 테스트</h1>
<p class="meta">조용한 곳에서, 이어폰을 끼면 더 잘 돼요</p>
<form class="quick live calc c2" data-hear onsubmit="return false">
<div class="hz-b"><div class="hz-n" data-out="hz">1,000Hz</div><div class="hz"><i></i></div><p class="sub" data-out="msg" aria-live="polite">먼저 편하게 들릴 만큼만 소리를 맞추세요. 너무 키우지 마세요.</p>
<button type="button" class="hz-p" data-play>맞춤 소리 듣기</button>
<div class="hz-a"><button type="button" data-yes disabled>편하게 들려요</button><button type="button" data-no disabled hidden>안 들려요</button></div></div>
<div class="res" aria-live="polite" hidden><small>내가 들은 가장 높은 소리</small><div class="res-big"><b data-out="top">—</b><span class="unit" data-out="unit">Hz까지</span></div><p data-out="say"></p></div>
<button type="button" class="hz-r" data-again>처음부터 다시</button></form>
${section('소리 높이는 이쯤이에요', null, T(['소리', '높이'], [['낮은 저음', '50~60Hz'], ['사람 말소리', '250~4,000Hz'], ['청력 검사에서 듣는 소리', '250~8,000Hz'], ['날카로운 높은 소리', '10,000Hz부터'], ['사람이 듣는 범위', '20~20,000Hz']]))}
${section('알아두면 좋은 것', null, ul(['안 들린다고 소리를 키우지 마세요. 귀에는 안 들려도 소리는 크게 나고 있을 수 있어요.', '휴대폰 스피커와 무선 이어폰은 아주 높은 소리를 못 내기도 해요. 안 들려도 귀 때문이 아닐 수 있어요.', '85dB보다 큰 소리를 몇 시간 들으면 청력이 나빠질 수 있어요.', '<b>갑자기 한쪽 귀가 안 들리면</b> 바로 이비인후과에 가세요.', '말소리가 자꾸 안 들리면 이 테스트 말고 병원에서 청력 검사를 받으세요.']))}
${near(['/reaction/', '/pulse/', '/sleep/', '/grip/', '/anxiety-test/', '/caffeine/'])}
<p class="note">소리 높이와 85dB 안내는 미국 국립의학도서관 <a href="https://medlineplus.gov/ency/article/003341.htm" target="_blank" rel="noopener">MedlinePlus 청력 검사</a>를 따랐습니다. 재미로 해 보는 것이며 청력 검사가 아닙니다.</p>` }));
  const st = (k, n, name, d) => `<div class="ye-f"><span>${name}</span><div class="stepper"><button type="button" data-step="-${d}" aria-label="${name} 줄이기">−</button><input data-k="${k}" type="text" inputmode="numeric" value="${n}" aria-label="${name}"><button type="button" data-step="${d}" aria-label="${name} 늘리기">+</button></div></div>`;
  const PRE = [['타바타', '20,10,8', '20초 하고 10초 쉬기'], ['플랭크', '30,15,4', '30초 버티기'], ['달리기 인터벌', '60,90,6', '1분 빠르게, 1분 반 천천히'], ['근력 운동', '40,20,10', '40초 하고 20초 쉬기']];
  write('/timer/', shell({ ...base, og: 'exercise', nav: 'exercise', url: '/timer/', scripts: ['/js/timer.js'], title: '타바타 타이머 — 20초 운동 10초 휴식 인터벌 타이머 (소리·화면 켜짐)', desc: '시작만 누르면 되는 타바타·인터벌 타이머입니다. 20초 운동 10초 휴식 8번부터 플랭크, 달리기 인터벌까지 고르고 시간과 횟수를 바꿀 수 있습니다. 바뀔 때 소리가 나고 화면이 꺼지지 않습니다.', body: `
${crumb([['/', '홈'], ['/all/#move', '운동'], [null, '타바타 타이머']])}
<h1 class="title">타바타·인터벌 타이머</h1>
<p class="meta">바뀔 때 소리가 나요 · 하는 동안 화면이 꺼지지 않아요</p>
<form class="quick live calc c2 tm-f" data-timer onsubmit="return false">
<div class="tm-p" role="group" aria-label="운동 고르기">${PRE.map(([n, p], i) => `<button type="button" data-p="${p}"${i ? '' : ' class="on"'}>${n}</button>`).join('')}</div>
<div class="tmr ready"><small data-out="lab">준비</small><b data-out="num">5</b><span data-out="rnd">1 / 8번</span><div><i></i></div></div>
<div class="tm-g"><button type="button" class="tm-go" data-go>시작</button><button type="button" class="tm-r" data-rst>처음으로</button></div>
<p class="sub tm-t" data-out="tot">모두 3분 50초 · 시작을 누르면 5초 뒤에 시작해요</p>
<div class="ye-grid g2 tm-s">${st('work', 20, '운동 (초)', 5)}${st('rest', 10, '쉬기 (초)', 5)}${st('n', 8, '횟수', 1)}<label class="tm-c"><input type="checkbox" data-k="snd" checked> 소리 내기</label></div></form>
${section('어떤 것을 고를까', null, T(['운동', '이렇게 해요', '모두'], PRE.map(([n, p, d]) => { const [w, r, k] = p.split(',').map(Number), t = w * k + r * (k - 1); return [n, `${d}<br>${k}번`, `${Math.floor(t / 60)}분${t % 60 ? ` ${t % 60}초` : ''}`]; })))}
${section('다치지 않게', null, ul(['시작하기 전에 5분쯤 가볍게 걷거나 몸을 풀어요.', '타바타는 숨이 아주 차는 운동이에요. 처음이면 횟수를 4번으로 줄이세요.', '가슴이 아프거나 어지러우면 바로 멈추세요.', '심장병이나 고혈압이 있으면 하기 전에 의사와 상의하세요.']))}
${section('무음인데 소리가 안 나면', null, ul(['아이폰은 옆면 무음 스위치를 켜 두면 소리가 안 날 수 있어요.', '음악 앱과 함께 틀어도 돼요.']))}
${near(['/exercise/', '/heart-rate/', '/fitness-test/', '/1rm/', '/pace/', '/pulse/'])}
<p class="note">넣은 시간은 저장하지 않습니다.</p>` }));
}
