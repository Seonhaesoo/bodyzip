/* /kids/grade/ — 학년·성별과 키·몸무게를 넣으면 그 학년에서 어디쯤인지, 그 키가 몇 학년 평균쯤인지. 계산은 engine.js(kids.mjs), 넣은 값은 저장하지 않는다 */
(function () {
  var M = window.Bodyzip, f = document.querySelector('[data-grade]'); if (!f || !M || !M.gradesNear) return;
  function q(k) { return f.querySelector('[data-k="' + k + '"]'); }
  function o(k) { return f.querySelector('[data-out="' + k + '"]'); }
  function read(k, lo, hi) { var v = q(k).value.trim().replace(',', '.').replace(/\s*(cm|kg|센티|킬로|㎝|㎏)$/i, ''); return !v ? null : /^\d+(\.\d*)?$/.test(v) && +v >= lo && +v <= hi ? +v : NaN; }
  function signed(d, u) { d = M.kidsRound(d); return d === 0 ? '평균과 같아요' : '평균보다 ' + Math.abs(d) + u + (d > 0 ? (u === 'cm' ? ' 커요' : ' 무거워요') : (u === 'cm' ? ' 작아요' : ' 가벼워요')); }
  function row(k, m, v, sex, mo, u) {
    var el = o(k); el.parentNode.hidden = v === null; if (v === null) return;
    var c = M.kidsCheck(m, sex, mo, v); el.textContent = M.kidsRank(c.pct); o(k + 's').textContent = signed(v - c.median, u);
  }
  function draw() {
    var sex = q('sex').value === 'f' ? 'f' : 'm', g = +q('grade').value, h = read('h', 80, 220), w = read('w', 10, 200), bad = [];
    var ko = sex === 'f' ? '여자' : '남자', mo = M.gradeMonths(g), page = '/kids/grade/' + (g <= 6 ? 'e' + g : g <= 9 ? 'm' + (g - 6) : 'h' + (g - 9)) + '-' + (sex === 'f' ? 'girl' : 'boy') + '/';
    if (h !== h) { bad.push('키는 80~220cm'); h = null; } if (w !== w) { bad.push('몸무게는 10~200kg'); w = null; }
    o('bad').hidden = !bad.length; o('bad').textContent = bad.length ? bad.join(', ') + ' 사이로 넣어 주세요.' : '';
    o('who').textContent = M.GRADES[g - 1] + ' ' + ko + ' 평균'; o('avg').textContent = M.kidsRound(M.kidsValue('height', sex, mo, 0)) + 'cm · ' + M.kidsRound(M.kidsValue('weight', sex, mo, 0)) + 'kg';
    row('hp', 'height', h, sex, mo, 'cm'); row('wp', 'weight', w, sex, mo, 'kg');
    var near = o('near'); near.hidden = h === null;
    if (h !== null) {
      var n = M.gradesNear(sex, h), a = n.list, last = a[a.length - 1];
      near.textContent = n.side < 0 ? h + 'cm는 ' + ko + ' 초1 평균보다 작아요.' : n.side > 0 ? h + 'cm는 ' + ko + ' 고3 평균보다 커요.'
        : h + 'cm면 ' + ko + ' ' + M.GRADES[a[0] - 1] + (last !== a[0] ? '~' + M.GRADES[last - 1] : '') + ' 평균쯤이에요. 그 학년 평균 몸무게는 ' + M.kidsRound(M.kidsValue('weight', sex, M.gradeMonths(a[0]), 0)) + (last !== a[0] ? '~' + M.kidsRound(M.kidsValue('weight', sex, M.gradeMonths(last), 0)) : '') + 'kg입니다.';
    }
    o('link').href = page; o('link').textContent = M.GRADES[g - 1] + ' ' + ko + ' 백분위표 →';
    Array.prototype.forEach.call(document.querySelectorAll('.gr-tbl tbody tr'), function (tr, i) { tr.className = i === g - 1 ? 'on' : ''; });
  }
  ['sex', 'grade', 'h', 'w'].forEach(function (k) { ['input', 'change'].forEach(function (t) { q(k).addEventListener(t, draw); }); });
  f.addEventListener('submit', function (e) { e.preventDefault(); draw(); });
  draw();
})();
