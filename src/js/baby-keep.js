/* 아기 값 기억하기 — [data-baby-keep] 를 체크했을 때만 성별·생년월일(또는 개월)·몸무게·마지막 수유 시각을 이 기기(localStorage)에 두고
 * /baby/formula/ 와 /baby/percentile/ 가 함께 쓴다. 체크를 풀면 지운다. live.js 보다 먼저 불러야 채운 값으로 첫 계산이 나온다 */
(function () {
  var KEY = 'bz.baby.v1', keep = document.querySelector('[data-baby-keep]'), f = keep && keep.form;
  if (!f) return;
  var moShown = null, DAY = 864e5, $ = function (k) { return f.querySelector('[data-k="' + k + '"]'); };
  var el = { sex: $('sex'), birth: $('birth'), mo: $('mo') || $('month'), kg: $('kg') || $('w'), last: $('last') };
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dec(v, lo, hi) { v = String(v == null ? '' : v).trim().replace(',', '.'); return /^\d{1,2}(\.\d{1,2})?$/.test(v) && +v >= lo && +v <= hi ? v : null; }
  function day(v) { return /^\d{4}-\d{2}-\d{2}$/.test(v || '') && Date.parse(v) <= Date.now() + DAY ? v : null; }
  function read() { try { var o = JSON.parse(localStorage.getItem(KEY) || 'null'); return o && typeof o === 'object' ? o : null; } catch (e) { return null; } }
  function save(sex) {
    try {
      if (!keep.checked) { localStorage.removeItem(KEY); return; }
      var o = read() || {}, now = Date.now(), v;
      if (el.sex) o.sex = el.sex.value === 'f' ? 'f' : 'm';
      if (sex === 'm' || sex === 'f') o.sex = sex;
      if (el.birth) { v = day(el.birth.value); if (v) o.birth = v; else delete o.birth; }
      if (el.mo) { v = dec(el.mo.value, 0, 60); if (v !== null && (v !== moShown || o.mo == null)) { o.mo = v; o.moAt = now; moShown = v; } }
      if (el.kg) { v = dec(el.kg.value, 1, 30); if (v !== null && v !== o.kg) { o.kg = v; o.kgAt = now; } else if (!String(el.kg.value).trim()) { delete o.kg; delete o.kgAt; } }
      if (el.last) { v = /^(\d\d):(\d\d)$/.exec(el.last.value); if (v) { var d = new Date(); d.setHours(+v[1], +v[2], 0, 0); if (d > now) d.setDate(d.getDate() - 1); o.last = d.getTime(); } else delete o.last; }
      localStorage.setItem(KEY, JSON.stringify(o));
    } catch (e) { keep.checked = false; }   /* 저장을 막아 둔 브라우저 */
  }
  var old = read();
  keep.checked = !!old;
  if (old) {
    if (el.sex && (old.sex === 'm' || old.sex === 'f')) { el.sex.value = old.sex; var g = el.sex.nextElementSibling; if (g && g.classList.contains('segs')) g.children[el.sex.selectedIndex].click(); }   /* app.js 가 먼저 만든 버튼도 맞춘다 */
    if (el.birth && day(old.birth)) { el.birth.value = old.birth; var dt = el.birth.closest('details'); if (dt) dt.open = true; }
    /* 개월만 넣었다면 저장한 뒤 지난 날만큼 더한다 */
    var mo = dec(old.mo, 0, 60);
    if (el.mo && mo !== null) { var gone = Math.max(0, Math.floor((Date.now() - (+old.moAt || Date.now())) / DAY)); el.mo.value = gone ? String(Math.round((+mo + gone / 30.4375) * 10) / 10) : mo; moShown = el.mo.value; }
    var kg = dec(old.kg, 1, 30);
    if (el.kg && kg !== null) {
      el.kg.value = kg;
      var at = new Date(+old.kgAt), note = f.querySelector('[data-kept]');
      if (note && Date.now() - at > 7 * DAY) { note.textContent = '몸무게는 ' + (at.getMonth() + 1) + '월 ' + at.getDate() + '일에 넣은 값이에요. 그새 자랐다면 고쳐 주세요.'; note.hidden = false; el.kg.addEventListener('input', function () { note.hidden = true; }); }
    }
    if (el.last && Date.now() - old.last >= 0 && Date.now() - old.last < DAY) { var l = new Date(old.last); el.last.value = pad(l.getHours()) + ':' + pad(l.getMinutes()); }
  }
  /* 개월을 손으로 고치면 생년월일은 비운다 — 안 그러면 −/+ 가 먹지 않는다 */
  if (el.mo && el.birth) el.mo.addEventListener('input', function () { el.birth.value = ''; });
  function later() { if (keep.checked && !window.BZ_BACK) setTimeout(save, 0); }
  window.addEventListener('pageshow', function () { keep.checked = !!read(); });   /* 뒤로 왔을 때 다른 화면에서 껐거나 켠 것을 따른다 */
  keep.addEventListener('change', function () { save(); });
  Object.keys(el).forEach(function (k) { if (el[k]) ['input', 'change'].forEach(function (t) { el[k].addEventListener(t, later); }); });
  /* 분유량 화면에서 '남아면 · 여아면'을 누르면 성별까지 이어 준다(기억하기를 켰을 때만) */
  Array.prototype.forEach.call(f.querySelectorAll('[data-sex-go]'), function (a) { a.addEventListener('click', function () { if (keep.checked) save(a.getAttribute('data-sex-go')); }); });
})();
