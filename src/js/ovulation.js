/* /ovulation/ — 생리 시작일과 주기 → 달력. 넣은 날짜는 보내지 않고, '기억하기'를 체크했을 때만 이 기기(localStorage)에 두며 풀면 지운다.
 * 계산은 engine/cycle.mjs(빌드가 아래에 넣는다) */
(function () {
  /*CYCLE*/
  var f = document.querySelector('[data-ovulation]'); if (!f) return;
  var KEY = 'bz.cycle.v1', L = E.CYCLE_LEN, keep = f.querySelector('[data-keep-cycle]'), el = {}, view = null, spec = null, lim = null, url = null;
  ['lmp', 'reg', 'len', 'lo', 'hi'].forEach(function (k) { el[k] = f.querySelector('[data-k="' + k + '"]'); });
  function o(k) { return f.querySelector('[data-out="' + k + '"]'); }
  function today() { var t = new Date(Date.now() + 9 * 3600e3); return D.utc(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()); }
  function dateOf(v) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); return m ? D.utc(+m[1], +m[2], +m[3]) : null; }
  function days(v) { var t = String(v || '').trim().replace(/\s*일$/, ''); return /^\d{1,3}$/.test(t) && +t >= L[0] && +t <= L[1] ? +t : null; }
  function md(d) { return D.fmtShort(d); }
  function day(d) { return md(d) + ' (' + D.wd(d).charAt(0) + ')'; }
  function span(a, b) { return md(a) + ' ~ ' + (a.getUTCMonth() === b.getUTCMonth() && a.getUTCFullYear() === b.getUTCFullYear() ? b.getUTCDate() + '일' : md(b)); }
  function nb(t) { return t.replace(/월 /g, '월\u00a0'); }   /* '1월 / 15일'로 갈라지지 않게 */
  function mon(d) { return d.getUTCFullYear() * 12 + d.getUTCMonth(); }

  /* ---------- 기억하기 ---------- */
  function read() { try { var s = JSON.parse(localStorage.getItem(KEY) || 'null'); return s && typeof s === 'object' ? s : null; } catch (e) { return null; } }
  function save() {
    try {
      if (!keep.checked) { localStorage.removeItem(KEY); return; }
      var s = read() || {};
      if (dateOf(el.lmp.value)) s.lmp = el.lmp.value;
      s.reg = el.reg.value;
      ['len', 'lo', 'hi'].forEach(function (k) { var v = days(el[k].value); if (v !== null) s[k] = v; });
      localStorage.setItem(KEY, JSON.stringify(s));
    } catch (e) { keep.checked = false; }   /* 저장을 막아 둔 브라우저 */
  }
  var old = keep ? read() : null; if (keep) keep.checked = !!old;
  if (old) {
    if (dateOf(old.lmp)) el.lmp.value = old.lmp;
    ['len', 'lo', 'hi'].forEach(function (k) { if (days(old[k]) !== null) el[k].value = old[k]; });
    if (old.reg === '0') { el.reg.value = '0'; el.reg.dispatchEvent(new Event('change', { bubbles: true })); }
  }
  if (keep) { keep.addEventListener('change', save); window.addEventListener('pageshow', function () { keep.checked = !!read(); }); }

  /* ---------- 달력 ---------- */
  function drawMonth() {
    var y = Math.floor(view / 12), m = view % 12 + 1;
    o('mon').textContent = y + '년 ' + m + '월'; o('cal').innerHTML = E.monthHtml(y, m, spec, today());
    f.querySelector('[data-mon="-1"]').disabled = view <= lim[0]; f.querySelector('[data-mon="1"]').disabled = view >= lim[1];
  }
  Array.prototype.forEach.call(f.querySelectorAll('[data-mon]'), function (b) { b.addEventListener('click', function () { view = Math.min(lim[1], Math.max(lim[0], view + +b.getAttribute('data-mon'))); drawMonth(); }); });

  function draw() {
    var irr = el.reg.value === '0', lmp = dateOf(el.lmp.value), t = today(), len = days(el.len.value), lo = days(el.lo.value), hi = days(el.hi.value), bad = '', ago;
    f.querySelector('[data-reg]').hidden = irr; f.querySelector('[data-irr]').hidden = !irr;
    if (!lmp) bad = '마지막 생리 시작일을 넣어 주세요.';
    else if ((ago = D.diffDays(lmp, t)) < 0) bad = '오늘보다 뒤 날짜예요. 시작일을 다시 확인해 주세요.';
    else if (ago > 365) bad = '1년이 넘은 날짜예요. 가장 최근 시작일을 넣어 주세요.';
    else if (irr ? lo === null || hi === null : len === null) bad = '주기는 ' + L[0] + '~' + L[1] + '일 사이로 넣어 주세요. 이보다 짧거나 길면 산부인과에서 상의하세요.';
    else if (irr && lo > hi) bad = '짧은 주기와 긴 주기가 바뀐 것 같아요.';
    o('bad').textContent = bad; o('bad').hidden = !bad; f.querySelector('[data-ok]').hidden = !!bad;
    if (bad) return;
    var c, n, late, tip = '', big, cap;
    spec = irr ? { lmp: lmp, irregular: true, lo: lo, hi: hi } : { lmp: lmp, len: len };
    c = irr ? E.cycleSpan(lmp, lo, hi) : E.cycleAt(lmp, len, 0);
    late = D.diffDays(irr ? c.nextTo : c.next, t);
    if (late > 0) {
      cap = irr ? '가장 긴 주기로 봐도' : '생리 예정일이'; big = late + '일 지났어요';
      tip = '그 뒤에 생리를 했다면 시작일을 바꿔 주세요. 아직이라면 임신 테스트를 해 볼 수 있어요.';
    } else {
      n = c; cap = '이번 가임기';
      if (t > c.to) { if (irr) cap = '이번 가임기 (지났어요)'; else { n = E.cycleAt(lmp, len, 1); cap = '다음 가임기'; } }
      big = span(n.from, n.to);
      if (irr) tip = '이 가운데 언제일지는 달마다 달라요.';
    }
    o('cap').textContent = cap; o('main').textContent = big; o('tip').textContent = tip; o('tip').hidden = !tip;
    o('ov').textContent = irr ? nb(span(c.ovFrom, c.ovTo)) : day(late > 0 ? c.ov : n.ov);
    o('next').textContent = irr ? nb(span(c.nextFrom, c.nextTo)) : day(c.next);
    var te = o('test'); te.textContent = '';
    te.appendChild(document.createTextNode(irr ? '가장 긴 주기까지 기다린 ' : '생리가 늦어진 첫날인 '));
    var b = document.createElement('b'); b.textContent = md(irr ? c.nextTo : c.next); te.appendChild(b);
    te.appendChild(document.createTextNode('부터 해 볼 수 있어요.' + (irr ? ' 예정일을 모르겠다면 마지막 관계에서 21일이 지난 뒤에 하세요.' : '')));
    f.querySelector('[data-next3]').hidden = irr;
    lim = [mon(lmp), mon(irr ? c.nextTo : E.cycleAt(lmp, len, E.CYCLES_AHEAD - 1).next)];
    if (late > 0) lim[1] = Math.max(lim[1], mon(t));
    view = Math.min(lim[1], Math.max(lim[0], mon(late > 0 ? t : n.from))); drawMonth();
    if (irr) return;
    var tb = o('rows'), k0 = Math.max(0, Math.floor(ago / len)); tb.textContent = '';
    for (var i = 0; i < E.CYCLES_AHEAD; i++) {
      var r = E.cycleAt(lmp, len, i), tr = document.createElement('tr');
      if (i === k0 && late <= 0) tr.className = 'on';
      [span(r.from, r.to), md(r.ov), md(r.next)].forEach(function (x) { var td = document.createElement('td'); td.textContent = x; tr.appendChild(td); });
      tb.appendChild(tr);
    }
    var a = o('ics');
    try { if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(new Blob([I.cycleIcs(lmp, len)], { type: 'text/calendar;charset=utf-8' })); a.href = url; a.download = '생리주기.ics'; a.hidden = false; } catch (e) { a.hidden = true; }
  }
  Object.keys(el).forEach(function (k) { ['input', 'change'].forEach(function (t) { el[k].addEventListener(t, function () { draw(); if (keep && keep.checked && !window.BZ_BACK) save(); }); }); });
  f.addEventListener('submit', function (e) { e.preventDefault(); draw(); });
  draw();
})();
