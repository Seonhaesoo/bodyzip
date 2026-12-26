/* /bmi/ — 키만 넣으면 정상 체중, 몸무게까지 넣으면 BMI·판정·정상까지 몇 kg을 그 자리에서 보여 준다(2026-12-26).
 * 계산 함수는 engine/body.mjs 것을 쓴다: 빌드가 아래 표시 자리에 넣는다(tools/bundle.mjs makeBmi). engine.js 129KB를 이 페이지에 싣지 않으려고 */
(function () {
  /*BODY*/
  var f = document.querySelector('form[data-quick="hw"][data-bmi]'), box = f && f.querySelector('[data-bmi-res]');
  if (!f) return;
  var hi = f.querySelector('[name=h]'), wi = f.querySelector('[name=w]'), msg = f.querySelector('[data-out="msg"]');
  function read(el, lo, hi2) { var v = el.value.trim().replace(',', '.'); return /^\d{2,3}(\.\d*)?$/.test(v) && +v >= lo && +v <= hi2 ? +v : null; }
  function out(k, v) { var el = box.querySelector('[data-out="' + k + '"]'); el.innerHTML = v; el.hidden = !v; }
  function draw() {
    var h = read(hi, 120, 230), w = read(wi, 25, 300);
    box.hidden = !h; if (msg) msg.hidden = true;
    if (!h) return;
    var r = B.normalRange(h), has = !!w, scale = box.querySelector('.bmi-scale'), next = box.querySelector('.bmi-next');
    scale.hidden = next.hidden = !has;
    if (!has) {
      out('cap', '키 ' + h + 'cm 정상 체중'); out('big', r.min + '~' + r.max); out('unit', 'kg'); out('go', '');
      out('range', '표준체중 남 ' + B.standardWeight(h, 'm') + 'kg · 여 ' + B.standardWeight(h, 'f') + 'kg'); return;
    }
    var b = B.bmiOf(h, w), n = B.toNormal(h, w);
    out('cap', '내 BMI'); out('big', b.bmi); out('unit', b.label);
    out('go', n.dir === 'lose' ? '정상 체중까지 <b>' + n.kg + 'kg</b> 빼기' : n.dir === 'gain' ? '정상 체중까지 <b>' + n.kg + 'kg</b> 늘리기' : '정상 범위예요');
    var five = Math.round(w * 0.05 * 10) / 10;
    out('range', '키 ' + h + 'cm 정상 체중 <b>' + r.min + '~' + r.max + 'kg</b>' + (b.bmi >= 25 && n.kg > five ? '<br>한 번에 다 빼지 말고 6개월에 5~10%(' + five + '~' + Math.round(w * 0.1 * 10) / 10 + 'kg)부터' : ''));
    scale.querySelector('i').style.left = Math.max(0, Math.min(100, (b.bmi - 15) / 20 * 100)) + '%';
    var a = next.querySelector('a');
    a.href = n.dir === 'lose' ? '/diet/' : '/kcal-need/';
    a.textContent = n.dir === 'lose' ? '며칠 걸릴까' : n.dir === 'gain' ? '얼마나 먹을까' : '유지 칼로리 보기';
  }
  [hi, wi].forEach(function (el) { el.addEventListener('input', draw); });
  draw();
})();
