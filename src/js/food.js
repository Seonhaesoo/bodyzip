/* 음식 칼로리 (2026-12-27) — ① 음식 쪽: 먹은 양을 바꾸면 칼로리가 바뀐다 ② 사전: 이름·갈래로 거르고 칼로리순으로 줄 세운다 */
(function () {
  function comma(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ','); }
  var q = document.querySelector('[data-eat]');
  if (q) {
    var K = +q.getAttribute('data-kcal'), G = +q.getAttribute('data-g') || 0, U = q.getAttribute('data-u') || 'g', nm = q.getAttribute('data-name');
    var n = q.querySelector('[data-k="n"]'), g = q.querySelector('[data-k="g"]'), add = document.querySelector('[data-add]');
    var val = function (e) { var v = parseFloat(String(e.value).replace(/[,\s]/g, '')); return isFinite(v) && v > 0 ? v : 0; };
    var draw = function (e) {
      if (g && e && e.target === g) n.value = Math.round(val(g) / G * 100) / 100;
      else if (g) g.value = Math.round(val(n) * G);
      var x = Math.min(50, g && e && e.target === g ? val(g) / G : val(n)), k = K * x;
      q.querySelector('[data-out="k"]').textContent = comma(k);
      q.querySelector('[data-out="s"]').textContent = x ? '밥 ' + Math.round(k / 30) / 10 + '공기 · 60kg이 걸으면 ' + comma(k / (3 * 3.5 * 60 / 200)) + '분' : '먹은 양을 넣어 주세요';
      if (add) { add.setAttribute('data-kcal', Math.round(k)); add.setAttribute('data-name', nm + (Math.abs(x - 1) < 0.005 ? '' : ' ×' + Math.round(x * 100) / 100)); add.disabled = !x; }
    };
    q.addEventListener('input', draw); q.addEventListener('change', draw); q.addEventListener('submit', function (e) { e.preventDefault(); }); draw();
  }
  var f = document.querySelector('[data-ff]'); if (!f) return;
  var inp = f.querySelector('input'), secs = [].slice.call(document.querySelectorAll('[data-fc]')), rows = [].slice.call(document.querySelectorAll('tr[data-n]')), res = document.querySelector('[data-fr]'), tb = res.querySelector('tbody'), cnt = res.querySelector('h2'), cat = '', sort = '';
  rows.forEach(function (r) { r._home = r.parentNode; r._c = r.closest('[data-fc]').getAttribute('data-fc'); });
  function norm(s) { return s.toLowerCase().replace(/\s+/g, '').replace(/칼로리.*$/, ''); }
  function show() {
    var s = norm(inp.value), on = !!(s || cat || sort), hit = [];
    rows.forEach(function (r) { r._home.appendChild(r); if ((!cat || r._c === cat) && (!s || r.getAttribute('data-n').indexOf(s) >= 0)) hit.push(r); });
    if (sort) hit.sort(function (a, b) { return (a.getAttribute('data-kc') - b.getAttribute('data-kc')) * (sort === 'lo' ? 1 : -1); });
    if (on) hit.forEach(function (r) { tb.appendChild(r); });
    secs.forEach(function (x) { x.hidden = on; }); res.hidden = !on;
    cnt.textContent = hit.length ? (s ? '「' + inp.value.trim() + '」 ' : cat ? cat + ' ' : '') + hit.length + '가지' : '찾는 음식이 없어요. 더 짧은 말로 찾아보세요';
    res.querySelector('.tbl').hidden = !hit.length;
  }
  inp.addEventListener('input', show);
  f.addEventListener('submit', function (e) { e.preventDefault(); show(); inp.blur(); });
  f.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-c], button[data-s]'); if (!b) return;
    var at = b.hasAttribute('data-c') ? 'data-c' : 'data-s', v = b.getAttribute(at), cur = at === 'data-c' ? cat : sort; v = v === cur ? '' : v;
    if (at === 'data-c') cat = v; else sort = v;
    [].forEach.call(f.querySelectorAll('button[' + at + ']'), function (x) { x.setAttribute('aria-pressed', String(x.getAttribute(at) === v)); });
    show();
  });
  if (inp.value) show();
})();
