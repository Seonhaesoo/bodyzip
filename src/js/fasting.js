/* /fasting/ — 단식 시간표와 지금 상태. 기록은 '지금부터 재기'를 누른 뒤에만 이 기기(localStorage)에 두고, 지우면 남기지 않는다.
 * 계산은 engine/fasting.mjs(빌드가 아래에 넣는다) */
(function () {
  /*FAST*/
  var f = document.querySelector('[data-fasting]'); if (!f) return;
  var KEY = 'bz.fast.v1', MIN = 6e4, HOUR = 36e5, LOG = 30;
  var hSel = f.querySelector('[data-k="h"]'), mSel = f.querySelector('[data-k="mode"]'), at = f.querySelector('[data-k="at"]'), from = f.querySelector('[data-k="from"]');
  function o(k) { return f.querySelector('[data-out="' + k + '"]'); }
  function span(a, b) { return (E.clockText(a) + ' ~').replace(/ /g, '\u00a0') + ' ' + E.clockText(b).replace(' ', '\u00a0'); }
  function arc(k, start, len) { var c = f.querySelector('[data-arc="' + k + '"]'), per = 1440; c.setAttribute('stroke-dasharray', len + ' ' + (per - len)); c.setAttribute('stroke-dashoffset', String(-start)); }

  /* ---------- 이 기기 기록 ---------- */
  function num(v, lo, hi) { return typeof v === 'number' && isFinite(v) && v >= lo && v <= hi; }
  function load() {
    var d = { run: null, log: [], plan: null }, s;
    try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { s = null; }
    if (!s || typeof s !== 'object') return d;
    var now = Date.now() + MIN;
    if (s.run && num(s.run.s, 1, now) && E.FAST_HOURS.indexOf(s.run.h) >= 0) d.run = { s: s.run.s, h: s.run.h };
    if (Array.isArray(s.log)) d.log = s.log.filter(function (x) { return x && num(x.s, 1, now) && num(x.e, x.s, now) && E.FAST_HOURS.indexOf(x.h) >= 0; }).slice(0, LOG);
    if (s.plan && E.FAST_HOURS.indexOf(s.plan.h) >= 0 && /^(first|last)$/.test(s.plan.mode) && E.minOf(s.plan.at) !== null) d.plan = s.plan;
    return d;
  }
  var data = load(), failed = false;
  function store() {
    try {
      if (!data.run && !data.log.length) { localStorage.removeItem(KEY); return; }
      if (E.minOf(at.value) !== null) data.plan = { h: +hSel.value, mode: mSel.value, at: at.value };
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch (e) { failed = true; }   /* 저장을 막아 둔 브라우저 — 이 화면을 닫기 전까지만 잰다 */
  }
  function pick(sel, v) { sel.value = v; var g = sel.nextElementSibling; if (g && g.classList.contains('segs')) Array.prototype.forEach.call(g.children, function (b, i) { var on = i === sel.selectedIndex; b.className = on ? 'on' : ''; b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); }
  if (data.plan) { pick(hSel, String(data.plan.h)); pick(mSel, data.plan.mode); at.value = data.plan.at; }

  /* ---------- 시간표 ---------- */
  function when(ms) { var d = new Date(ms), n = new Date(), k = Math.round((new Date(d).setHours(0, 0, 0, 0) - new Date(n).setHours(0, 0, 0, 0)) / 864e5); return (k === 0 ? '오늘 ' : k === 1 ? '내일 ' : k === -1 ? '어제 ' : (d.getMonth() + 1) + '/' + d.getDate() + ' ') + E.clockText(d.getHours() * 60 + d.getMinutes()); }
  function plan() {
    var m = E.minOf(at.value), ok = m !== null;
    f.querySelector('[data-ok]').hidden = !ok; o('bad').hidden = ok;
    o('atlab').textContent = mSel.value === 'last' ? '마지막 끼를 다 먹는 시각' : '첫 끼를 먹는 시각';
    if (!ok) return;
    var p = E.fastPlan(+hSel.value, mSel.value, m), d = new Date(), now = d.getHours() * 60 + d.getMinutes(), s = E.fastNow(p, now);
    arc('eat', p.start, p.eatMin); f.querySelector('[data-hand]').setAttribute('transform', 'rotate(' + now / 4 + ' 120 120)');
    f.querySelector('.fs-ring').classList.toggle('eating', s.eating);
    o('state').textContent = s.eating ? '먹는 시간' : '단식 중';
    o('left').textContent = E.durText(s.left) + ' 남음';
    o('until').textContent = E.clockText(now + s.left) + '까지';
    o('eat').textContent = span(p.start, p.end); o('eath').textContent = p.eatH + '시간';
    o('fast').textContent = span(p.end, p.start); o('fasth').textContent = p.fastH + '시간';
  }

  /* ---------- 재기 ---------- */
  function run() {
    var r = data.run, on = !!r;
    f.querySelector('[data-idle]').hidden = on; f.querySelector('[data-running]').hidden = !on;
    if (on) {
      var gone = Math.max(0, Math.floor((Date.now() - r.s) / MIN)), goal = r.h * 60, left = goal - gone;
      o('gone').textContent = E.durText(gone); o('bar').style.width = Math.min(100, gone / goal * 100) + '%';
      o('goal').textContent = left > 0 ? r.h + '시간까지 ' + E.durText(left) + ' · ' + when(r.s + goal * MIN) : r.h + '시간이 지났어요. 이제 드세요.';
      o('long').hidden = gone < 1440;
      if (document.activeElement !== from) { var d = new Date(r.s); from.value = E.hhmm(d.getHours() * 60 + d.getMinutes()); }
    }
    var ul = o('log'); ul.textContent = '';
    data.log.slice(0, 7).forEach(function (x) {
      var li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('b'), d = new Date(x.s);
      a.textContent = (d.getMonth() + 1) + '/' + d.getDate() + ' ' + E.clockText(d.getHours() * 60 + d.getMinutes()) + '부터'; b.textContent = E.durText((x.e - x.s) / MIN);
      li.appendChild(a); li.appendChild(b); ul.appendChild(li);
    });
    f.querySelector('[data-logbox]').hidden = !data.log.length;
    o('fail').hidden = !failed;
  }
  function all() { plan(); run(); }
  var acts = {
    start: function () { data.run = { s: Date.now(), h: +hSel.value }; store(); run(); },
    end: function () { var r = data.run, e = Date.now(); if (r && e - r.s >= MIN) { data.log.unshift({ s: r.s, e: e, h: r.h }); data.log = data.log.slice(0, LOG); } data.run = null; store(); run(); },
    drop: function () { data.run = null; store(); run(); },
    clear: function (b) {   /* 한 번 더 눌러야 지운다 */
      if (b.getAttribute('data-sure')) { data.log = []; store(); b.removeAttribute('data-sure'); b.textContent = '기록 모두 지우기'; run(); return; }
      b.setAttribute('data-sure', '1'); b.textContent = '정말 지울까요? 한 번 더 누르기'; setTimeout(function () { b.removeAttribute('data-sure'); b.textContent = '기록 모두 지우기'; }, 4000);
    },
  };
  Array.prototype.forEach.call(f.querySelectorAll('[data-act]'), function (b) { b.addEventListener('click', function () { acts[b.getAttribute('data-act')](b); }); });
  Array.prototype.forEach.call(f.querySelectorAll('[data-min]'), function (b) { b.addEventListener('click', function () { var m = E.minOf(at.value); at.value = E.hhmm((m === null ? 720 : m) + +b.getAttribute('data-min')); changed(); }); });
  function changed() { plan(); if (data.run && !window.BZ_BACK) store(); }
  [hSel, mSel].forEach(function (s) { s.addEventListener('change', function () {
    /* 첫 끼 ↔ 마지막 끼를 바꾸면 시간표는 그대로 두고 시각만 바꿔 적는다 */
    if (s === mSel && !window.BZ_BACK) { var m = E.minOf(at.value), eat = (24 - hSel.value) * 60; if (m !== null) at.value = E.hhmm(mSel.value === 'last' ? m + eat : m - eat); }
    changed();
  }); });
  at.addEventListener('input', changed); at.addEventListener('change', changed);
  /* 늦게 눌렀을 때 — 시작 시각을 고친다. 지금보다 뒤면 어제로 본다 */
  from.addEventListener('change', function () { var m = E.minOf(from.value); if (m === null || !data.run || window.BZ_BACK) { run(); return; } var d = new Date(data.run.s); d.setHours(Math.floor(m / 60), m % 60, 0, 0); if (d > new Date()) d.setDate(d.getDate() - 1); data.run.s = d.getTime(); store(); from.blur(); run(); });
  f.addEventListener('submit', function (e) { e.preventDefault(); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) all(); });
  setInterval(all, 15000);
  all();
})();
