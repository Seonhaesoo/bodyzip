/* /heart-rate/ — 나이(와 안정 심박수) → 존 1~5 심박수. 넣은 값은 저장하지도 보내지도 않는다. 계산은 engine/heart.mjs(빌드가 아래에 넣는다) */
(function () {
  /*HEART*/
  var f = document.querySelector('[data-heart]'); if (!f) return;
  var age = f.querySelector('[data-k="age"]'), rest = f.querySelector('[data-k="rest"]');
  function o(k) { return f.querySelector('[data-out="' + k + '"]'); }
  function read(el, r) { var v = el.value.trim().replace(/\s*(만|세|살|회|bpm)\s*$/i, ''); return /^\d{1,3}(\.\d*)?$/.test(v) && +v >= r[0] && +v <= r[1] ? +v : null; }
  function rg(a) { return a[0] + '~' + a[1]; }
  function draw() {
    var a = read(age, E.HR_AGE), r = read(rest, E.HR_REST), i, box = o('more');
    f.querySelector('[data-ok]').hidden = a === null; o('bad').hidden = a !== null;
    if (a === null) { o('bad').textContent = age.value.trim() ? '나이는 ' + E.HR_AGE[0] + '~' + E.HR_AGE[1] + '세로 넣어 주세요.' : '나이를 넣으면 존2 심박수가 나와요.'; return; }
    for (i = 0; i < 5; i++) o('z' + (i + 1)).textContent = rg(E.zoneRange(a, i));
    var z2 = E.zoneRange(a, 1), t = E.in10(z2);
    o('main').textContent = rg(z2); o('ten').textContent = t[0] === t[1] ? t[0] + '번' : rg(t) + '번'; o('max').textContent = E.maxHr(a);
    var mid = r === null ? null : E.reserveRange(a, r, E.HRR_MID);
    box.hidden = !mid; o('restbad').hidden = !!mid || !rest.value.trim();
    if (!mid) { o('restbad').textContent = '안정 심박수는 ' + E.HR_REST[0] + '~' + E.HR_REST[1] + ' 사이로 넣어 주세요. 비워 둬도 됩니다.'; return; }
    o('mid').textContent = rg(mid); o('high').textContent = rg(E.reserveRange(a, r, E.HRR_HIGH)); o('watch').textContent = rg(E.reserveRange(a, r, [60, 70]));
  }
  [age, rest].forEach(function (el) { el.addEventListener('input', draw); el.addEventListener('change', draw); });
  f.addEventListener('submit', function (e) { e.preventDefault(); draw(); });
  draw();
})();
