/* /bmi/ · /bmi/170/ — 키만 넣으면 정상 체중, 몸무게까지 넣으면 BMI·판정·정상까지 몇 kg을 그 자리에서 보여 준다(2026-12-26).
 * '자세히'도 그 자리에서 펼친다 — 넣은 키·몸무게를 주소(/bmi/173/68/)에 싣지 않으려고(2026-12-26). 표에서 누르는 /bmi/ 페이지들은 그대로다.
 * 계산 함수는 engine/body.mjs 것을 쓴다: 빌드가 아래 표시 자리에 넣는다(tools/bundle.mjs makeBmi). engine.js 129KB를 이 페이지에 싣지 않으려고 */
(function () {
  /*BODY*/
  var f = document.querySelector('form[data-quick="hw"][data-bmi]'), box = f && f.querySelector('[data-bmi-res]');
  if (!f) return;
  var hi = f.querySelector('[name=h]'), wi = f.querySelector('[name=w]'), msg = f.querySelector('[data-out="msg"]'), more = box.querySelector('[data-bmi-more]'), open = false;
  function read(el, lo, hi2) { var v = B.readBody(el.value); return v >= lo && v <= hi2 ? v : null; }
  /* 못 읽는 값이면 무엇이 문제인지 적는다. 치는 중인 한두 자리 숫자는 기다린다 */
  function wrong(el, v, typing) { var t = el.value.trim(); return el.type !== 'hidden' && !!t && v === null && !(typing && document.activeElement === el && /^\d{0,2}([.,]\d*)?$/.test(t)); }
  function out(k, v) { var el = box.querySelector('[data-out="' + k + '"]'); el.innerHTML = v; el.hidden = !v; }
  function draw(e) {
    var h = read(hi, 120, 230), w = read(wi, 25, 300);
    var typing = !!e && e.type === 'input', bad = [];
    if (wrong(hi, h, typing)) bad.push('키는 120~230 사이 숫자(cm)로 넣어 주세요.');
    if (wrong(wi, w, typing)) bad.push('몸무게는 25~300 사이 숫자(kg)로 넣어 주세요.');
    if (msg) { msg.hidden = !bad.length; msg.textContent = bad.join(' '); }
    box.hidden = !h;
    if (!h) return;
    if (!w) { open = false; more.hidden = true; }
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
  /* 몸무게가 몇 kg 달라지면 BMI 가 어떻게 되나 */
  function detail() {
    var h = read(hi, 120, 230), w = read(wi, 25, 300);
    more.hidden = !(open && h && w); if (more.hidden) return;
    more.querySelector('tbody').innerHTML = [-5, -3, 0, 3, 5].filter(function (d) { return w + d >= 25; }).map(function (d) {
      var b = B.bmiOf(h, w + d); return '<tr' + (d ? '' : ' class="on"') + '><td>' + (d ? (d > 0 ? '+' : '−') + Math.abs(d) + 'kg' : '지금') + '</td><td>' + Math.round((w + d) * 10) / 10 + 'kg</td><td>' + b.bmi + '</td><td>' + b.label.replace(/\s*\(.*\)/, '') + '</td></tr>';
    }).join('');
    out('std', '표준체중 남 <b>' + B.standardWeight(h, 'm') + 'kg</b> · 여 <b>' + B.standardWeight(h, 'f') + 'kg</b>');
  }
  function all(e) { draw(e); detail(); }
  [hi, wi].forEach(function (el) { el.addEventListener('input', all); el.addEventListener('change', all); });
  f.addEventListener('submit', function (e) {
    e.preventDefault(); all();
    var h = read(hi, 120, 230), w = read(wi, 25, 300);
    if (!h || !w) {
      var el = h || hi.type === 'hidden' ? wi : hi; el.focus();
      if (msg && msg.hidden) { msg.hidden = false; msg.textContent = !h ? '키를 넣어 주세요. 예: 170' : '몸무게도 넣으면 BMI가 나와요. 예: 65'; }
      return;
    }
    open = true; detail(); document.activeElement.blur(); box.scrollIntoView({ block: 'start', behavior: 'smooth' });
  });
  all();
})();
