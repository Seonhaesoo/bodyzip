/* /alcohol/ — 마신 술 → 늦게 깨는 사람 기준으로 다 깨는 시각과 농도 곡선. 저장하지도 보내지도 않는다.
 * '몇 시부터 운전할 수 있다'는 말은 어떤 값에서도 내지 않는다. 계산은 engine/extra.mjs·drink.mjs(빌드가 아래에 넣는다) */
(function () {
  /*DRINK*/
  var f = document.querySelector('[data-alcohol]'); if (!f) return;
  var sex = f.querySelector('[data-k="sex"]'), w = f.querySelector('[data-k="w"]'), end = f.querySelector('[data-k="end"]'), cards = f.querySelectorAll('[data-dk]'), more = f.querySelector('.dk-m');
  function o(k) { return f.querySelector('[data-out="' + k + '"]'); }
  function count(v) { var t = String(v).trim().replace(',', '.').replace(/\s*(병|잔|캔)$/, ''); return t === '' ? 0 : /^\d{1,2}(\.\d*)?$/.test(t) && +t <= 30 ? +t : null; }
  function draw() {
    var n = {}, bad = '', any = false, kg = B.readBody(w.value), t = /^(\d{2}):(\d{2})/.exec(end.value || '');
    Array.prototype.forEach.call(cards, function (c) {
      var k = c.getAttribute('data-dk'), v = count(c.querySelector('input').value);
      if (v === null) bad = '술은 0~30 사이 숫자로 넣어 주세요.'; else { n[k] = v; if (v > 0) any = true; }
      c.classList.toggle('has', !!v);
      if (v && more.contains(c)) more.open = true;
    });
    if (!bad && !any) bad = '마신 술의 + 를 눌러 주세요.';
    if (!bad && (kg === null || kg < 30 || kg > 200)) bad = '몸무게는 30~200kg 사이로 넣어 주세요.';
    o('bad').textContent = bad; o('bad').hidden = !bad; f.querySelector('[data-ok]').hidden = !!bad;
    if (bad) return;
    var r = X.bac(E.sumGrams(n), kg, sex.value), dur = E.up10(r.soberHoursSlow * 60), d = new Date(), now = d.getHours() * 60 + d.getMinutes(), em = t ? +t[1] * 60 + +t[2] : now, since = E.sinceLast(em, now), abs = E.up10(now - since + dur);
    o('main').textContent = E.dayWord(abs) + ' ' + T.clockText(abs) + '쯤';
    o('dur').textContent = T.durText(dur); o('peak').textContent = r.peak + '%';
    o('level').textContent = r.peak >= 0.4 ? '생명이 위험한 수준' : r.peak >= X.LIMIT_REVOKE ? '면허 취소 수준' : r.peak >= X.LIMIT_SUSPEND ? '면허 정지 수준' : '적게 마셔도 운전은 안 돼요';
    /* 0.4% 이상 — 시각을 셈하는 것보다 도움이 먼저다 */
    var sos = r.peak >= 0.4; if (sos) o('main').textContent = '깨기를 기다리지 마세요';
    o('cap').textContent = sos ? '이만큼 마셨다면' : '다 깨려면 (늦게 깨는 사람)'; o('sos').hidden = !sos; ['after', 'curve', 'read'].forEach(function (k) { o(k).hidden = sos; }); f.querySelector('.al-no').hidden = sos;
    o('curve').innerHTML = E.curveSvg(r, em, since >= 0 ? since : null);
  }
  Array.prototype.forEach.call(f.querySelectorAll('input, select'), function (x) { x.addEventListener('input', draw); x.addEventListener('change', draw); });
  f.addEventListener('submit', function (e) { e.preventDefault(); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) draw(); });
  draw();
})();
