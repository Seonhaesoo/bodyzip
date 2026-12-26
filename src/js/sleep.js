/* /sleep/ — 일어날 시각 → 누울 시각, 또는 지금 누우면 일어날 시각. 저장하지도 보내지도 않는다. 계산은 engine/sleep.mjs(빌드가 아래에 넣는다) */
(function () {
  /*SLEEP*/
  var f = document.querySelector('[data-sleep]'); if (!f) return;
  var mode = f.querySelector('[data-k="mode"]'), age = f.querySelector('[data-k="age"]'), wake = f.querySelector('[data-k="wake"]'), bed = f.querySelector('[data-k="bed"]'), quick = f.querySelectorAll('[data-t]');
  function o(k) { return f.querySelector('[data-out="' + k + '"]'); }
  function minOf(v) { var t = /^(\d{2}):(\d{2})/.exec(v || ''); return t ? +t[1] * 60 + +t[2] : null; }
  function draw() {
    var isBed = mode.value === 'bed', d = new Date(), m = minOf(isBed ? bed.value : wake.value), now = isBed && m === null, a = E.SLEEP_AGES.filter(function (x) { return x.key === age.value; })[0] || E.SLEEP_AGES[0];
    if (now) m = d.getHours() * 60 + d.getMinutes();
    Array.prototype.forEach.call(f.querySelectorAll('[data-for]'), function (x) { x.hidden = x.getAttribute('data-for') !== mode.value; });
    Array.prototype.forEach.call(quick, function (b) { var on = b.getAttribute('data-t') === wake.value.slice(0, 5); b.className = on ? 'on' : ''; b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    f.querySelector('[data-ok]').hidden = m === null; o('bad').hidden = m !== null;
    if (m === null) return;
    var rows = E.sleepRows(m, mode.value, a.key), r = rows.filter(function (x) { return x.main; })[0];
    o('nowtag').textContent = now ? '지금 ' + E.dayTime(m) : '지우면 지금';
    o('cap').textContent = (now ? '지금(' + E.dayTime(m) + ') 누우면' : E.dayTime(m) + (isBed ? '에 누우면' : '에 일어나려면'));
    o('main').textContent = E.dayTime(r.time); o('unit').textContent = isBed ? '에 일어나세요' : '에 누우세요';
    o('hours').textContent = E.hourText(r.hours); o('wave').innerHTML = E.waveSvg(r.cycles);
    o('lab').textContent = isBed ? '다른 시각에 일어난다면' : '다른 시각에 눕는다면'; o('rows').innerHTML = E.rowsHtml(rows);
    o('need').innerHTML = '권장 수면은 하루 <b>' + a.text + '</b>이에요.';
  }
  Array.prototype.forEach.call(quick, function (b) { b.addEventListener('click', function () { wake.value = b.getAttribute('data-t'); draw(); }); });
  [mode, age, wake, bed].forEach(function (x) { x.addEventListener('input', draw); x.addEventListener('change', draw); });
  f.addEventListener('submit', function (e) { e.preventDefault(); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) draw(); });
  setInterval(function () { if (mode.value === 'bed' && !bed.value) draw(); }, 20000);
  draw();
})();
