/* 넣은 값 기억하기 — [data-keep] 를 체크했을 때만 성별·나이·키·몸무게·둘레를 이 기기(localStorage)에 두고, BMI·기초대사량·체지방·탄단지 계산기가 함께 쓴다.
 * 체크를 풀면 지운다. 계산 스크립트보다 먼저 불러야 채운 값으로 첫 계산이 나온다 */
(function () {
  var KEY = 'bz.body.v1', keep = document.querySelector('[data-keep]'), f = keep && keep.form;
  if (!f) return;
  /* 값마다 받아들일 범위 — 범위 밖이거나 엉뚱한 값은 채우지도 저장하지도 않는다 */
  var LIMIT = { age: [1, 120], h: [50, 250], w: [10, 300], waist: [30, 250], neck: [15, 80], hip: [40, 250] };
  var fields = [];
  ['sex', 'age', 'h', 'w', 'waist', 'neck', 'hip'].forEach(function (k) {
    var el = f.querySelector('[data-k="' + k + '"], #mc-' + k + ', input[name="' + k + '"]');
    if (el) fields.push([k, el]);
  });
  function clean(k, v) {
    v = String(v == null ? '' : v).trim();
    if (k === 'sex') return v === 'm' || v === 'f' ? v : null;
    return /^\d{1,3}(\.\d{1,2})?$/.test(v) && +v >= LIMIT[k][0] && +v <= LIMIT[k][1] ? v : null;
  }
  function read() { try { var o = JSON.parse(localStorage.getItem(KEY) || 'null'); return o && typeof o === 'object' ? o : null; } catch (e) { return null; } }
  function save() {
    try {
      if (!keep.checked) { localStorage.removeItem(KEY); return; }
      var o = read() || {};
      fields.forEach(function (x) { var v = clean(x[0], x[1].value); if (v !== null) o[x[0]] = v; });
      localStorage.setItem(KEY, JSON.stringify(o));
    } catch (e) { keep.checked = false; }   /* 저장을 막아 둔 브라우저 */
  }
  var old = read();
  keep.checked = !!old;
  if (old) fields.forEach(function (x) { var v = clean(x[0], old[x[0]]); if (v !== null) x[1].value = v; });
  keep.addEventListener('change', save);
  fields.forEach(function (x) { ['input', 'change'].forEach(function (t) { x[1].addEventListener(t, function () { if (keep.checked && !window.BZ_BACK) save(); }); }); });
  window.addEventListener('pageshow', function () { keep.checked = !!read(); });   /* 뒤로 왔을 때 다른 화면에서 껐거나 켠 것을 따른다 */
})();
