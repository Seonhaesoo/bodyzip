/* /caffeine/ — 마신 잔 수 → 하루 기준과 견준 막대, 잘 때 남는 양. 저장하지도 보내지도 않는다. 계산은 engine/extra.mjs(빌드가 아래에 넣는다) */
(function () {
  /*CAF*/
  var f = document.querySelector('[data-caffeine]'); if (!f) return;
  var lim = f.querySelector('[data-k="limit"]'), kg = f.querySelector('[data-k="kg"]'), last = f.querySelector('[data-k="last"]'), bed = f.querySelector('[data-k="bed"]'), cards = f.querySelectorAll('[data-dk]'), more = f.querySelector('.dk-m');
  function o(k) { return f.querySelector('[data-out="' + k + '"]'); }
  function count(v) { var t = String(v).trim().replace(',', '.').replace(/\s*(잔|봉|캔|샷)$/, ''); return t === '' ? 0 : /^\d{1,2}(\.\d*)?$/.test(t) && +t <= 30 ? +t : null; }
  function minOf(v) { var t = /^(\d{2}):(\d{2})/.exec(v || ''); return t ? +t[1] * 60 + +t[2] : null; }
  function put(k, a, b, c) { var p = o(k), x = document.createElement('b'); p.textContent = a; x.textContent = b; p.appendChild(x); p.appendChild(document.createTextNode(c)); }
  function draw() {
    var sum = 0, bad = '', teen = lim.value === 'teen', w = B.readBody(kg.value);
    Array.prototype.forEach.call(cards, function (c) {
      var k = c.getAttribute('data-dk'), v = count(c.querySelector('input').value);
      if (v === null) bad = '잔 수는 0~30 사이 숫자로 넣어 주세요.'; else X.CAFFEINE.forEach(function (x) { if (x.key === k) sum += x.mg * v; });
      c.classList.toggle('has', !!v);
      if (v && more.contains(c)) more.open = true;
    });
    sum = Math.round(sum);
    f.querySelector('[data-teen]').hidden = !teen;
    if (teen && (w === null || w < 20 || w > 150)) bad = bad || '몸무게는 20~150kg 사이로 넣어 주세요.';
    o('bad').textContent = bad; o('bad').hidden = !bad;
    var res = f.querySelector('.res'); res.classList.toggle('off', !!bad);
    if (bad) { o('total').textContent = '—'; o('lim').textContent = ''; o('bar').innerHTML = ''; o('say').textContent = ''; o('bedline').textContent = ''; res.classList.remove('over'); return; }
    var L = X.caffeineLimit(lim.value, w), over = sum > L, a = minOf(last.value), b = minOf(bed.value);
    o('total').textContent = sum.toLocaleString('ko-KR'); o('lim').textContent = '/ 하루 ' + L + 'mg까지';
    res.classList.toggle('over', over);
    o('bar').innerHTML = over ? '<i style="width:' + (L / sum * 100).toFixed(1) + '%"></i><i class="ex" style="width:' + ((sum - L) / sum * 100).toFixed(1) + '%"></i>' : '<i style="width:' + (sum / L * 100).toFixed(1) + '%"></i>';
    if (over) put('say', '하루 기준보다 ', (sum - L).toLocaleString('ko-KR') + 'mg', ' 많아요. 오늘은 여기까지'); else if (sum === L) put('say', '', '하루 기준', '을 다 채웠어요'); else put('say', '', (L - sum) + 'mg', ' 남았어요');
    if (!sum) o('bedline').textContent = '마신 음료의 + 를 눌러 주세요';
    else if (a === null || b === null) o('bedline').textContent = '마신 시각과 잘 시각을 넣으면 잘 때 남는 양이 나와요';
    else put('bedline', E.dayTime(b) + '에 잘 때 ', X.caffeineLeft(sum, (b - a + (b < a ? 1440 : 0)) / 60) + 'mg', ' 남아요');
  }
  Array.prototype.forEach.call(f.querySelectorAll('input, select'), function (x) { x.addEventListener('input', draw); x.addEventListener('change', draw); });
  f.addEventListener('submit', function (e) { e.preventDefault(); });
  draw();
})();
