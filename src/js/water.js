/* /water/ — 몸무게 → 하루 물 어림값, 나이·성별 → 나라 기준에서 마실 양. 저장은 '기억하기'(remember.js)를 체크했을 때 몸무게·성별만. 계산은 engine/body.mjs(빌드가 아래에 넣는다) */
(function () {
  /*WATER*/
  var f = document.querySelector('[data-water]'); if (!f) return;
  var w = f.querySelector('[data-k="w"]'), sex = f.querySelector('[data-k="sex"]'), age = f.querySelector('[data-k="band"]');   /* remember.js 의 나이(age)와 섞이지 않게 */
  function o(k) { return f.querySelector('[data-out="' + k + '"]'); }
  function num(v) { return v.toLocaleString('ko-KR'); }
  function draw() {
    var kg = E.readBody(w.value), ok = kg !== null && kg >= 30 && kg <= 200, a = E.waterAi(sex.value, age.value);
    f.querySelector('[data-ok]').hidden = !ok; o('bad').hidden = ok;
    if (ok) o('ml').textContent = num(E.water(kg).ml); else o('bad').textContent = w.value.trim() ? '몸무게는 30~200kg 사이로 넣어 주세요.' : '몸무게를 넣어 주세요.';
    o('drink').textContent = num(a.drink) + 'ml'; o('n').textContent = a.drink / 200 + '잔'; o('who').textContent = a.label + (sex.value === 'm' ? ' 남성' : ' 여성');
    o('cups').innerHTML = E.cupList(a.drink).map(function (v) { return '<i style="--f:' + v + '"></i>'; }).join('');
  }
  [w, sex, age].forEach(function (x) { x.addEventListener('input', draw); x.addEventListener('change', draw); });
  f.addEventListener('submit', function (e) { e.preventDefault(); draw(); });
  sex.dispatchEvent(new Event('change'));   /* 기억해 둔 성별을 버튼에도 */
  draw();
})();
