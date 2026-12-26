/* /diet/ 감량 계획 — 셈은 engine 의 dietSchedule·dietRows. 넣은 값은 어디로도 보내지 않는다('넣은 값 기억하기'는 remember.js) */
(function () {
  var M = window.Bodyzip, f = document.querySelector('[data-diet-plan]');
  if (!f || !M || !M.dietSchedule) return;
  function q(k) { return f.querySelector('[data-k="' + k + '"]'); }
  function o(k) { return f.querySelector('[data-out="' + k + '"]'); }
  function n(k) { var v = q(k).value.trim().replace(',', '.'); return /^\d+(\.\d+)?$/.test(v) ? +v : NaN; }
  var okBox = f.querySelector('[data-plan-ok]'), msg = f.querySelector('[data-plan-msg]'), fix = f.querySelector('[data-plan-fix]'), fixBtn = fix.querySelector('button'), hint = o('hint');
  var table = document.querySelector('[data-plan-table]'), rows = table.querySelector('tbody'), start = q('start');
  var t = new Date(Date.now() + 9 * 3600e3), today = M.utc(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate());
  start.min = start.value = M.iso(today);
  /* 기억해 둔 몸무게가 들어왔으면 보기용 목표는 비운다 */
  if (q('w').value !== q('w').defaultValue) q('to').value = '';

  function startDay() {
    var p = start.value.split('-').map(Number);
    if (p.length !== 3 || !p[0] || p[0] > t.getUTCFullYear() + 5) return today;
    var d = M.utc(p[0], p[1], p[2]); return d < today ? today : d;
  }
  var NAME = { age: '나이', cm: '키', kg: '지금 몸무게', target: '목표 몸무게' }, KEY = { age: 'age', cm: 'h', kg: 'w', target: 'to' };
  function text(p) {
    if (p.status === 'doctor') return '임신·수유 중에는 감량 계획을 만들지 않아요. 몸무게가 걱정되면 산부인과 의사와 먼저 이야기해 보세요.';
    if (p.status === 'minor') return '만 19세 미만은 아직 자라는 때라 감량 계획을 만들지 않아요. 몸무게가 고민이면 소아청소년과 의사와 이야기해 보세요.';
    if (p.status === 'input') {
      var wrong = p.bad.filter(function (k) { return q(KEY[k]).value.trim(); }), names = function (a) { return a.map(function (k) { return NAME[k]; }).join(', '); };
      return wrong.length ? names(wrong) + ' 칸의 숫자를 다시 봐 주세요.' : names(p.bad) + ' 칸을 채우면 계획이 나와요.';
    }
    if (p.status === 'under') return '지금 몸무게가 저체중 범위(BMI 18.5 미만)라 줄이는 계획은 만들지 않아요. 더 줄이고 싶거나 몸무게가 자꾸 빠지면 의사와 상의하세요.';
    if (p.status === 'low') return '이 키에서는 ' + p.minGoal + 'kg 아래가 저체중(BMI 18.5 미만)이에요. 목표는 ' + p.minGoal + 'kg부터 받아요.';
    if (p.status === 'same') return '목표가 지금 몸무게와 같아요. 유지하려면 하루 ' + M.num(p.tdee) + 'kcal 정도예요.';
    if (p.status === 'gain') return '목표가 지금보다 커요. 여기서는 줄이는 계획만 셈해요. 지금 몸무게를 유지하는 데는 하루 ' + M.num(p.tdee) + 'kcal 정도예요.';
    return '먹는 양을 하루 ' + M.num(p.floor) + 'kcal 아래로 내려야 해서 계획을 만들지 않았어요. 활동량을 늘리는 쪽을 먼저 생각해 보고, 꼭 줄여야 한다면 의사와 상의하세요.';
  }
  function draw() {
    var sex = q('sex').value, def = +q('def').value;
    var p = M.dietSchedule({ sex: sex, cm: n('h'), kg: n('w'), age: n('age'), target: n('to'), deficit: def, act: q('act').value, pregnant: q('preg').checked });
    var ok = p.status === 'ok';
    okBox.hidden = table.hidden = !ok; msg.hidden = ok; hint.hidden = true;
    fix.hidden = !(p.status === 'low' && p.canFix);
    if (!ok) { var s = text(p); if (msg.textContent !== s) msg.textContent = s; if (!fix.hidden) { fixBtn.textContent = '목표를 ' + p.minGoal + 'kg으로'; fixBtn.value = p.minGoal; } return; }
    var d0 = startDay(), end = M.addDays(d0, p.days);
    o('intake').textContent = M.num(p.intake); o('date').textContent = M.fmt(end); o('weeks').textContent = p.days < 14 ? p.days + '일' : '약 ' + Math.ceil(p.weeks) + '주';
    var h = [];
    if (start.value && start.value < start.min) h.push('시작일이 지난 날짜라 오늘부터로 셈했어요.');
    if (p.first.capped) h.push(def + 'kcal를 다 줄이면 너무 적게 먹게 돼서 ' + M.num(p.first.deficit) + 'kcal만 줄였어요.');
    if (p.big) h.push('줄일 양이 많거나 오래 걸리는 계획이에요. 대한비만학회는 6개월에 5~10%를 먼저 권해요. ' + (p.diff > n('w') * 0.1 && Math.ceil(n('w') * 9.5) / 10 >= p.minGoal ? '첫 목표를 ' + Math.ceil(n('w') * 9.5) / 10 + 'kg으로 잡고 ' : '') + '의사와 상의하며 가면 좋아요.');
    hint.textContent = h.join(' '); hint.hidden = !h.length; hint.className = 'sub warn';
    var many = end.getUTCFullYear() !== d0.getUTCFullYear() && p.days > 330;
    rows.textContent = '';
    M.dietRows(p).forEach(function (m) {
      var d = M.addDays(d0, m.day), tr = document.createElement('tr'), last = m.day === p.days;
      [m.day === 0 ? '시작' : last ? '목표' : m.day / 7 + '주 뒤', (many ? String(d.getUTCFullYear()).slice(2) + '/' : '') + (d.getUTCMonth() + 1) + '/' + d.getUTCDate(), m.kg.toFixed(1) + 'kg', last ? '—' : M.num(m.intake)].forEach(function (x) { var td = document.createElement('td'); td.textContent = x; tr.appendChild(td); });
      rows.appendChild(tr);
    });
  }
  fixBtn.addEventListener('click', function () { q('to').value = fixBtn.value; draw(); });
  f.addEventListener('input', draw); f.addEventListener('change', draw);
  f.addEventListener('submit', function (e) { e.preventDefault(); draw(); });
  draw();
})();
