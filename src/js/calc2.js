/* 새 계산기 공통 화면 (2026-12-27) — 칸이 바뀌면 engine/calc2.mjs 의 run·draw 로 다시 그린다. 넣은 값은 저장하지도 보내지도 않는다 */
(function () {
  /*CALC*/
  var f = document.querySelector('[data-c2]'); if (!f) return;
  var key = f.getAttribute('data-c2'), c = E.CALCS[key], out = f.querySelector('[data-out="c2"]'), now = new Date();
  var today = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  function el(k) { return f.querySelector('[data-k="' + k + '"]'); }
  function get(k) { var e = el(k); if (e) return e.value; var r = f.querySelector('input[name="' + k + '"]:checked'); return r ? r.value : ''; }
  c.fields.forEach(function (x) { if (x[2] === 'date') { var e = el(x[0]); if (e && e.value === e.defaultValue) e.value = E.isoOf(E.plus(today, x[3])); if (e && !e.hasAttribute('data-later')) e.max = E.isoOf(today); } });
  if (key === 'milk' && el('hour').value === '9') el('hour').value = String(now.getHours());
  function draw() {
    c.fields.forEach(function (x) { var s = x[5] && x[5].show; if (s) el(x[0]).closest('.ye-f').hidden = s.slice(1).indexOf(get(s[0])) < 0; });
    out.innerHTML = E.draw(c.run(E.readVals(key, get), today, window.Bodyzip));
  }
  f.addEventListener('input', draw); f.addEventListener('change', draw);
  f.addEventListener('submit', function (e) { e.preventDefault(); draw(); });
  if (c.quiz) {
    /* 답을 고르면 다음 질문으로 */
    f.addEventListener('change', function (e) {
      var q = e.target.closest('.qz'); if (!q) return; q.classList.add('done');
      var n = q.nextElementSibling; while (n && n.classList.contains('done')) n = n.nextElementSibling;
      var all = !f.querySelector('.qz:not(.done)'), to = all ? out : n && n.classList.contains('qz') ? n : null;
      if (to && !window.BZ_BACK) to.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest' });
    });
    var re = f.querySelector('[data-again]'); if (re) re.addEventListener('click', function () { [].forEach.call(f.querySelectorAll('input:checked'), function (i) { i.checked = false; }); [].forEach.call(f.querySelectorAll('.done'), function (q) { q.classList.remove('done'); }); draw(); f.scrollIntoView({ block: 'start' }); });
  }
  /* 다른 검사 항목을 고르면 앞 숫자를 비운다 */
  if (key === 'cbc') el('item').addEventListener('change', function () { el('val').value = ''; draw(); });
  /* 맥박에 맞춰 누르기 — 손가락은 닿는 순간, 자판은 누른 순간을 센다 */
  var tap = f.querySelector('[data-tap]');
  if (tap) (function () {
    var ts = [], tx = tap.querySelector('b'), sm = tap.querySelector('small');
    function hit(t) {
      ts.push(t); var r = E.tapBpm(ts); if (r.n < ts.length) ts = ts.slice(-r.n);
      tap.classList.remove('hit'); void tap.offsetWidth; tap.classList.add('hit');
      if (r.bpm) { tx.textContent = r.bpm + '회'; sm.textContent = r.n < 15 ? '계속 누르면 더 정확해요 (' + r.n + '번)' : '이만하면 됐어요 (' + r.n + '번)'; el('bpm').value = r.bpm; draw(); }
      else { tx.textContent = r.n + '번'; sm.textContent = '맥박이 뛸 때마다 누르세요'; }
    }
    tap.addEventListener('pointerdown', function (e) { hit(e.timeStamp); });
    tap.addEventListener('click', function (e) { if (e.detail === 0) hit(e.timeStamp); });
  })();
  window.addEventListener('pageshow', draw);
  draw();
})();
