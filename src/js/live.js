/* 바디집 — 그 자리에서 계산하는 화면들 (window.Bodyzip 엔진)
 * [data-live="bmr"] 기초대사량 · [data-live="bodyfat"] 체지방 · [data-live="baby"] 아기 개월수 · [data-live="due"] 출산예정일 · [data-live="cycle"] 배란일 · [data-live="bmi"] BMI */
(function () {
  var M = window.Bodyzip; if (!M) return;
  var num = M.num;
  function q(box, k) { return box.querySelector('[data-k="' + k + '"]'); }
  function out(box, k, v) { var el = box.querySelector('[data-out="' + k + '"]'); if (el) el.textContent = v; }
  function val(box, k) { var el = q(box, k); return el ? parseFloat(String(el.value).replace(/,(?=\d{3}(\D|$))/g, '').replace(',', '.')) || 0 : 0; }
  function sel(box, k) { var el = q(box, k); return el ? el.value : ''; }
  function dateOf(box, k) { var v = sel(box, k); if (!v) return null; var p = v.split('-').map(Number); return M.utc(p[0], p[1], p[2]); }
  function rk(p) { return (M.rankText || M.kidsRank)(p); }   /* 엔진 파일이 한발 늦게 갱신돼도 멈추지 않게 */
  function today() { var t = new Date(Date.now() + 9 * 3600e3); return M.utc(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()); }

  function blobLink(a, text, name) { try { if (a._url) URL.revokeObjectURL(a._url); a._url = URL.createObjectURL(new Blob([text], { type: 'text/calendar;charset=utf-8' })); a.href = a._url; a.download = name; a.hidden = false; } catch (e) { a.hidden = true; } }
  function bind(box, fn) {
    Array.prototype.forEach.call(box.querySelectorAll('input, select'), function (el) { el.addEventListener('input', fn); el.addEventListener('change', fn); });
    box.addEventListener('submit', function (e) { e.preventDefault(); fn(); });
    fn();
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-live="bmr"]'), function (box) {
    bind(box, function () {
      var sex = sel(box, 'sex') || 'm', cm = val(box, 'h') || 170, kg = val(box, 'w') || 65, age = val(box, 'age') || 30, act = sel(box, 'act') || 'light';
      var b = M.bmr(sex, cm, kg, age), t = M.tdee(b, act);
      out(box, 'bmr', num(b)); out(box, 'tdee', num(t)); out(box, 'lose', num(Math.max(b, t - 500))); out(box, 'gain', num(t + 300));
      out(box, 'hb', num(M.bmrHB(sex, cm, kg, age)));
      var p = M.protein(kg); out(box, 'protein', p.base + '~' + p.active + 'g');
      var bm = M.bmiOf(cm, kg); out(box, 'bmi', bm.bmi + ' · ' + bm.label);
    });
  });

  Array.prototype.forEach.call(document.querySelectorAll('[data-live="bodyfat"]'), function (box) {
    bind(box, function () {
      var sex = sel(box, 'sex') || 'm', cm = val(box, 'h') || 170, waist = val(box, 'waist') || 80, neck = val(box, 'neck') || 38, hip = val(box, 'hip') || 95;
      var hipRow = box.querySelector('[data-row="hip"]'); if (hipRow) hipRow.hidden = sex !== 'f';
      if (sex === 'm' && waist <= neck) { out(box, 'pct', '—'); out(box, 'cat', '허리가 목보다 커야 합니다'); return; }
      if (sex === 'f' && waist + hip <= neck) { out(box, 'pct', '—'); out(box, 'cat', '값을 확인하세요'); return; }
      var p = M.bodyFatNavy(sex, cm, waist, neck, hip);
      out(box, 'pct', p + '%'); out(box, 'cat', M.bodyFatCat(sex, p));
      var kg = val(box, 'w'); if (kg) { out(box, 'fat', Math.round(kg * p / 100 * 10) / 10 + 'kg'); out(box, 'lean', Math.round(kg * (1 - p / 100) * 10) / 10 + 'kg'); }
    });
  });

  Array.prototype.forEach.call(document.querySelectorAll('[data-live="baby"]'), function (box) {
    var ics = box.querySelector('[data-out="ics"]'), plan = document.querySelector('[data-baby-plan]');
    function part(k, on, small, big, list) {
      var el = box.querySelector('[data-out="' + k + '"]'); if (!el) return; el.hidden = !on; if (!on) return;
      el.children[0].textContent = small; el.children[1].textContent = big; el.children[2].textContent = list || ''; el.children[2].hidden = !list;
    }
    function day(d) { return (d.getUTCFullYear() !== today().getUTCFullYear() ? d.getUTCFullYear() + '년 ' : '') + M.fmtShort(d); }
    function check(r) { return '영유아 건강검진 ' + r.check + '차' + (r.dental ? ' · 구강 ' + r.dental + '차' : ''); }
    function rows(p) {   /* 아래 일정표에 우리 아기 날짜를 채운다 */
      if (plan) Array.prototype.forEach.call(plan.querySelectorAll('tbody tr'), function (tr, i) { var r = p && p.rows[i]; tr.className = r ? { now: 'on', past: 'past', next: '' }[r.state] : ''; tr.querySelector('small').textContent = r ? r.from.getUTCFullYear() + '. ' + (r.from.getUTCMonth() + 1) + '. ' + r.from.getUTCDate() + '.' : ''; Array.prototype.forEach.call(tr.querySelectorAll('.nb'), function (e, k) { e.className = r && r.shots[k].now ? 'nb now' : 'nb'; }); });
    }
    bind(box, function () {
      var b = dateOf(box, 'birth'), t = today(), a = b && M.ageOn(b, t);
      if (!b || a.totalDays < 0 || a.months > 1440) {
        out(box, 'age', b && a.totalDays < 0 ? '태어나기 ' + num(-a.totalDays) + '일 전' : '생일을 넣어 주세요'); ['days', 'weeks', 'year', 'growth', 'mark'].forEach(function (k) { out(box, k, ''); });
        part('shot', false); part('check', false); if (ics) ics.hidden = true; rows(null); return;
      }
      out(box, 'age', (a.months ? a.months + '개월 ' : '') + (a.days || !a.months ? a.days + '일' : '')); out(box, 'days', num(a.totalDays + 1) + '일째'); out(box, 'weeks', a.weeks + '주' + (a.totalDays % 7 ? ' ' + a.totalDays % 7 + '일' : ''));   /* 태어난 날이 1일째 — 100일(생일 + 99일)과 같은 셈법 */
      out(box, 'year', '만 ' + a.years + '세' + (a.remMonths ? ' ' + a.remMonths + '개월' : '')); out(box, 'growth', M.growthText(a.months));
      var marks = [['100일', M.addDays(b, 99)], ['200일', M.addDays(b, 199)], ['첫돌', M.addMonths(b, 12)], ['두 돌', M.addMonths(b, 24)], ['세 돌', M.addMonths(b, 36)]].filter(function (m) { return m[1] >= t; })[0];
      out(box, 'mark', marks ? (M.diffDays(t, marks[1]) ? marks[0] + '까지 D-' + M.diffDays(t, marks[1]) + ' · ' + day(marks[1]) : '오늘이 ' + marks[0] + '이에요') : '');
      if (box.querySelector('[data-out="shot"]') && M.babyPlan) {
        var p = M.babyPlan(b, t), s = p.nextShot;
        if (p.nowShots.length) part('shot', true, '지금 맞는 시기' + (s ? ' · 다음은 ' + day(s.from) + '(' + s.at + ')' : ''), '예방접종 ' + p.nowShots.length + '가지', p.nowShots.join(' · '));
        else part('shot', true, '다음 예방접종' + (s ? ' · ' + day(s.from) + '부터' : ''), s ? s.at + ' 접종 D-' + num(s.left) : '표준 일정이 모두 지났어요', s ? s.shots.map(function (x) { return x.name; }).join(' · ') : '');
        if (p.nowCheck) part('check', true, '지금 받는 시기', check(p.nowCheck), ''); else part('check', !!p.nextCheck, '다음 건강검진' + (p.nextCheck ? ' · ' + day(p.nextCheck.from) + '부터' : ''), p.nextCheck ? check(p.nextCheck) + ' D-' + num(p.nextCheck.left) : '');
        rows(p);
      }
      /* 캘린더 파일은 이 화면에서 만든다 — 생일을 주소에 싣지 않는다 */
      if (ics && M.babyIcs) { ics.hidden = false; try { if (ics._url) URL.revokeObjectURL(ics._url); ics._url = URL.createObjectURL(new Blob([M.babyIcs(b)], { type: 'text/calendar;charset=utf-8' })); ics.href = ics._url; ics.download = '아기 예방접종 일정.ics'; } catch (e) { ics.hidden = true; } }
    });
  });

  Array.prototype.forEach.call(document.querySelectorAll('[data-live="due"]'), function (box) {
    /* 허브(/due-date/)에만 있는 칸: 계산 방법(mode) · 병원 예정일(due) · 생리주기(len). 날짜별 페이지에는 없어서 아래는 예전 그대로 */
    var plan = box.querySelector('[data-out="plan"]');
    if (plan && !M.dueCycle) { plan = null; Array.prototype.forEach.call(box.querySelectorAll('.due-mode, [data-for="lmp"] + [data-for="lmp"]'), function (el) { el.hidden = true; }); }   /* 옛 엔진 파일이 남아 있으면 예전 계산만 */
    function blank(t) { ['due', 'week', 'left'].forEach(function (k) { out(box, k, '-'); }); ['link', 'ics'].forEach(function (k) { var a = box.querySelector('[data-out="' + k + '"]'); if (a) a.hidden = true; }); msg(t); }
    function msg(t) { var el = box.querySelector('[data-out="msg"]'); if (el) { el.textContent = t; el.hidden = !t; } }
    function drawPlan(l) {
      if (!plan) return;
      plan.hidden = !l; if (!l) return;
      var t = today(), next = false;
      plan.querySelector('tbody').innerHTML = M.milestoneDates(l).map(function (m) {
        var on = !next && m.date >= t; if (on) next = true;
        return '<tr' + (on ? ' class="on"' : '') + '><td>' + m.week + '주</td><td>' + M.fmtShort(m.date) + ' (' + M.wd(m.date).slice(0, 1) + ')</td><td>' + m.label + '</td></tr>';
      }).join('');
    }
    bind(box, function () {
      var byDue = !!plan && sel(box, 'mode') === 'due', link = box.querySelector('[data-out="link"]'), l, len = 28;
      if (plan) {
        Array.prototype.forEach.call(box.querySelectorAll('[data-for]'), function (el) { el.hidden = el.getAttribute('data-for') !== (byDue ? 'due' : 'lmp'); });
        drawPlan(null);
      }
      msg(''); if (link) link.hidden = byDue;
      if (byDue) {
        var due = dateOf(box, 'due'), chk = due && M.dueCheck(due, today());
        if (chk !== 'ok') { blank(!due ? '병원에서 알려 준 예정일을 넣어 주세요.' : chk === 'early' ? '예정일까지 40주 넘게 남았어요. 연도를 다시 확인해 주세요.' : '3주 넘게 지난 예정일이에요. 연도를 다시 확인해 주세요.'); return; }
        l = M.lmpFromDue(due);
      } else {
        l = dateOf(box, 'lmp');
        if (!l) { blank('마지막 생리 시작일을 넣어 주세요.'); return; }
        if (plan) {
          var c = M.dueCycle(sel(box, 'len'));
          if (c === null) msg('주기는 21~40일 사이로 넣어 주세요. 지금은 28일로 계산했어요.'); else len = c;
          if (len !== 28) { l = M.lmpForCycle(l, len); msg('주기가 ' + len + '일이라 예정일과 주수를 ' + Math.abs(len - 28) + '일 ' + (len > 28 ? '늦춰' : '당겨') + ' 잡았어요.'); link.hidden = true; }
        }
      }
      if (!byDue && M.dueCheck && M.dueCheck(M.pregnancy(l).due, today()) === 'late') { blank('임신 43주가 넘는 날짜예요. 시작일을 다시 확인해 주세요.'); return; }
      if (byDue || len !== 28) drawPlan(l);
      var p = M.pregnancy(l), w = M.weeksOn(l, today()), left = M.diffDays(today(), p.due);
      out(box, 'due', M.fmt(p.due) + ' (' + M.wd(p.due) + ')');
      out(box, 'week', w.days < 0 ? '아직 시작 전' : w.weeks + '주 ' + w.rem + '일 (' + ['초기', '중기', '후기'][w.trimester - 1] + ')');
      out(box, 'left', left < 0 ? '예정일 ' + (-left) + '일 지남' : left + '일 남음');
      if (link) { var mm = l.getUTCMonth() + 1, dd = l.getUTCDate(); link.href = '/due-date/' + (mm < 10 ? '0' : '') + mm + '-' + (dd < 10 ? '0' : '') + dd + '/'; }
      var ics = box.querySelector('[data-out="ics"]'); if (ics && M.pregnancyIcs) { ics.hidden = false; if (box.getAttribute('data-lmp') === M.iso(l) && box.getAttribute('data-ics')) { ics.href = box.getAttribute('data-ics'); ics.removeAttribute('download'); } else blobLink(ics, M.pregnancyIcs(l), '임신 일정 ' + M.iso(l) + '.ics'); }
    });
  });

  Array.prototype.forEach.call(document.querySelectorAll('[data-live="cycle"]'), function (box) {
    bind(box, function () {
      var l = dateOf(box, 'lmp'); if (!l) return;
      var len = Math.min(45, Math.max(20, val(box, 'len') || 28)), c = M.cycle(l, len);
      out(box, 'ov', M.fmt(c.ovulation)); out(box, 'fertile', M.fmtShort(c.fertileStart) + ' ~ ' + M.fmtShort(c.fertileEnd)); out(box, 'next', M.fmt(c.next));
      var ics = box.querySelector('[data-out="ics"]'); if (ics && M.cycleIcs) { if (len === 28 && box.getAttribute('data-lmp') === M.iso(l) && box.getAttribute('data-ics')) { ics.href = box.getAttribute('data-ics'); ics.removeAttribute('download'); } else blobLink(ics, M.cycleIcs(l, len), '생리주기 ' + len + '일 ' + M.iso(l) + '.ics'); }
    });
  });

  Array.prototype.forEach.call(document.querySelectorAll('[data-live="bmi"]'), function (box) {
    bind(box, function () {
      var cm = val(box, 'h') || 170, kg = val(box, 'w') || 65;
      var b = M.bmiOf(cm, kg), r = M.normalRange(cm), tn = M.toNormal(cm, kg);
      out(box, 'bmi', b.bmi); out(box, 'cat', b.label); out(box, 'range', r.min + '~' + r.max + 'kg');
      out(box, 'to', tn.dir === 'ok' ? '정상 범위 안' : (tn.dir === 'lose' ? '−' : '+') + tn.kg + 'kg');
      var link = box.querySelector('[data-out="link"]'); if (link) link.href = '/bmi/' + Math.round(cm) + '/' + Math.round(kg) + '/';
    });
  });

  /* 걸음 수 */
  Array.prototype.forEach.call(document.querySelectorAll('[data-live="steps"]'), function (box) {
    bind(box, function () {
      var n = Math.max(0, Math.round(val(box, 'n'))) || 10000, kg = val(box, 'w') || 60, cm = val(box, 'h') || 170;
      var r = M.steps(n, kg, cm);
      out(box, 'km', r.km + 'km'); out(box, 'min', r.minutes + '분'); out(box, 'kcal', num(r.kcal) + 'kcal');
      var link = box.querySelector('[data-out="link"]'); if (link) { var s = Math.max(1000, Math.min(30000, Math.round(n / 1000) * 1000)); link.href = '/steps/' + s + '/'; link.textContent = num(s) + '보 표 →'; }
    });
  });

  /* 수면 */
  Array.prototype.forEach.call(document.querySelectorAll('[data-live="sleep"]'), function (box) {
    bind(box, function () {
      var w = sel(box, 'wake') || '07:00', b = sel(box, 'bed');
      var wp = w.split(':').map(Number), bt = M.bedtimes(wp[0], wp[1]);
      out(box, 'b6', bt[0].time); out(box, 'b5', bt[1].time); out(box, 'b4', bt[2].time);
      var bp; if (b) bp = b.split(':').map(Number); else { var now = new Date(); bp = [now.getHours(), now.getMinutes()]; }
      var wt = M.waketimes(bp[0], bp[1]);
      out(box, 'n6', wt[0].time); out(box, 'n5', wt[1].time); out(box, 'n4', wt[2].time);
    });
  });

  /* 아이 키 */
  Array.prototype.forEach.call(document.querySelectorAll('[data-live="child"]'), function (box) {
    bind(box, function () {
      var f = val(box, 'f') || 175, m = val(box, 'm') || 162, c = M.childHeight(f, m);
      out(box, 'boy', c.boy + 'cm'); out(box, 'girl', c.girl + 'cm'); out(box, 'range', '아들 ' + Math.round((c.boy - 8.5) * 10) / 10 + '~' + Math.round((c.boy + 8.5) * 10) / 10);
    });
  });

  /* 혈중알코올 */
  Array.prototype.forEach.call(document.querySelectorAll('[data-live="alcohol"]'), function (box) {
    bind(box, function () {
      var key = sel(box, 'drink') || 'soju', n = val(box, 'n') || 1, kg = val(box, 'w') || 70, sex = sel(box, 'sex') || 'm', hrs = val(box, 'hrs') || 0;
      var d = null; for (var i = 0; i < M.DRINKS.length; i++) if (M.DRINKS[i].key === key) d = M.DRINKS[i];
      if (!d) return;
      var g = M.alcoholGrams(d.ml * n, d.abv), r = M.bac(g, kg, sex, hrs);
      out(box, 'peak', r.peak + '%'); out(box, 'now', r.now + '%'); out(box, 'level', M.bacLevel(r.now).split(' (')[0]);
      out(box, 'drive', r.driveHours <= 0 ? '기준 미만' : '마지막 잔 뒤 ' + r.driveHours + '시간'); out(box, 'sober', '마지막 잔 뒤 ' + r.soberHours + '시간'); out(box, 'grams', Math.round(g) + 'g');
      /* 느린 분해(0.010%p/h) 기준의 '더 늦은' 추정 — /alcohol/ 허브의 "언제쯤 술이 깰까" 칸 */
      var hrsText = function (fast, slow) { return fast <= 0 ? '기준 미만' : fast + '~' + slow + '시간 뒤'; };
      out(box, 'drive2', hrsText(r.driveHours, r.driveHoursSlow)); out(box, 'sober2', r.soberHours + '~' + r.soberHoursSlow + '시간 뒤');
      out(box, 'nowslow', r.nowSlow + '%');
      var clock = box.querySelector('[data-out="clock"]');
      if (clock) {
        var end = sel(box, 'end');
        if (!/^\d{2}:\d{2}$/.test(end)) { clock.textContent = '마지막 잔 시각을 넣으면 느린 분해 기준으로 0.03% 아래가 되는 시각을 셈합니다.'; }
        else if (r.peak <= 0.03) { clock.textContent = '최고 농도가 0.03%에 못 미치는 양입니다. 그래도 술을 마셨다면 운전은 하지 마세요.'; }
        else {
          var em = parseInt(end.slice(0, 2), 10) * 60 + parseInt(end.slice(3), 10);
          var d1 = M.bacClock(em, r.driveHours), d2 = M.bacClock(em, r.driveHoursSlow), s2 = M.bacClock(em, r.soberHoursSlow);
          var day = function (c) { return c.time + (c.nextDay ? ' (다음 날)' : ''); };
          clock.textContent = '마지막 잔 ' + end + ' → 0.03% 아래는 빠르면 ' + day(d1) + ', 분해가 느린 사람은 ' + day(d2) + ' 무렵. 완전히 0이 되는 데는 ' + day(s2) + '까지도 걸립니다. 적어도 ' + d2.time + ' 전에는 핸들을 잡지 말고, 그 뒤라도 "운전해도 된다"는 뜻이 아니라 단속 기준 아래로 내려왔을 가능성이 생겼다는 뜻입니다.';
        }
      }
    });
  });

  /* /kcal-need/ — 계산기에 넣은 나이·성별 칸을 표에서 칠한다 */
  function markKcalRow(age, sex) {
    var wrap = document.querySelector('[data-kcal-table]'); if (!wrap) return;
    Array.prototype.forEach.call(wrap.querySelectorAll('tbody tr, tr'), function (tr) {
      var c = tr.cells; if (!c || c.length < 3) return;
      var m = (c[0].textContent || '').match(/(\d+)(?:~(\d+))?/); if (!m) return;
      var lo = +m[1], hi = m[2] ? +m[2] : 200, hit = age >= lo && age <= hi;
      tr.classList.toggle('on', hit);
      c[1].classList.toggle('me', hit && sex === 'm'); c[2].classList.toggle('me', hit && sex === 'f');
    });
  }

  /* /kcal-need/ — 유지·천천히 감량·감량·증량을 고르면 하루 칼로리가 바뀌고, 감량이면 목표 몸무게까지 날수도 낸다(2026-12-26).
   * 하한선(기초대사량과 여 1,200·남 1,500kcal 중 큰 값), 만 19세 미만·저체중은 감량 숫자를 내지 않음 — 셈은 engine kcalGoal·goalPlan */
  Array.prototype.forEach.call(document.querySelectorAll('[data-live="goal"]'), function (box) {
    var toEl = q(box, 'to'), sub = box.querySelector('[data-goal-sub]'), mine = false, back = false;
    box.addEventListener('bz:back', function () { back = true; });   /* 뒤로 왔을 때 되살아난 목표가 직접 넣은 값인지는 아래에서 가린다 */
    toEl.addEventListener('input', function () { mine = !!toEl.value.trim(); });
    function say(k, t, warn) { var el = box.querySelector('[data-out="' + k + '"]'); el.textContent = t || ''; el.hidden = !t; el.className = warn ? 'sub warn' : 'sub'; }
    bind(box, function () {
      var sex = sel(box, 'sex') || 'f', cm = val(box, 'h'), kg = val(box, 'w'), age = val(box, 'age'), act = sel(box, 'act') || 'light', goal = sel(box, 'goal') || 'keep', lose = goal === 'slow' || goal === 'lose';
      var r = M.kcalGoal({ sex: sex, cm: cm, kg: kg, age: age, act: act, goal: goal });
      sub.hidden = true; say('hint', '');
      if (r.status === 'input') {
        out(box, 'cap', '하루 칼로리'); out(box, 'intake', '—'); out(box, 'why', { age: '나이', h: '키', w: '몸무게' }[r.bad[0]] + ' 칸을 다시 확인해 주세요.'); return;
      }
      markKcalRow(age, sex); out(box, 'intake', num(r.intake));
      if (r.status === 'minor') {
        out(box, 'cap', '이 나이 평균 권장량 하루'); out(box, 'why', '만 18세까지는 어른 공식 대신 나이별 표의 값을 보여 드려요.');
        if (goal !== 'keep') say('hint', '자라는 나이에는 감량·증량 칼로리를 따로 셈하지 않아요. 몸무게가 걱정되면 소아청소년과에서 상의하세요.', true);
        return;
      }
      var keepIt = r.status === 'under' || r.status === 'hard';
      out(box, 'cap', goal === 'keep' || keepIt ? '지금 몸무게를 유지하려면 하루' : lose ? '이만큼 먹으면 줄어요 · 하루' : '조금씩 늘리려면 하루');
      out(box, 'why', goal === 'keep' || keepIt ? '기초대사량 ' + num(r.bmr) + 'kcal에 활동량을 더한 값' : '유지 칼로리 ' + num(r.tdee) + (r.add < 0 ? ' − ' : ' + ') + num(Math.abs(r.add)) + 'kcal' + (lose ? ' · 아무리 줄여도 ' + num(r.floor) + 'kcal까지' : ''));
      if (r.status === 'under') { say('hint', '지금 몸무게가 저체중(BMI 18.5 미만)이라 감량 칼로리는 내지 않아요. 유지나 증량을 골라 보세요.', true); return; }
      if (r.status === 'hard') { say('hint', '유지 칼로리가 하한선(' + num(r.floor) + 'kcal)과 거의 같아 덜 먹기만으로는 안전하게 줄이기 어려워요. 활동량을 늘리는 쪽을 먼저 해 보세요.', true); return; }
      if (goal === 'gain') { say('hint', r.over ? '지금 BMI가 25 이상이에요. 늘리기보다 유지나 감량이 맞는지 먼저 살펴보세요.' : '근력 운동을 함께 해야 근육으로 가요. 단백질 양은 탄단지 계산기에서 볼 수 있어요.', r.over); return; }
      if (goal === 'keep') return;
      if (r.capped) say('hint', '하한선에 맞춰 ' + num(-r.add) + 'kcal만 줄였어요.', true);
      sub.hidden = false;
      var nr = M.normalRange(cm), auto = String(kg > nr.max ? Math.floor(nr.max) : Math.max(r.minGoal, Math.round((kg - 2) * 10) / 10));
      if (back) { back = false; mine = !!toEl.value.trim() && toEl.value !== auto; }
      if (!mine) toEl.value = auto;   /* 직접 넣기 전에는 정상 체중 위쪽, 이미 정상이면 2kg 아래(저체중 선까지) */
      var to = val(box, 'to'), p = to > 0 ? M.goalPlan(sex, cm, kg, age, to, -r.add, act) : null;
      if (!p || p.dir !== 'lose' || to < r.minGoal) {
        ['diff', 'weeks', 'date', 'perweek'].forEach(function (k) { out(box, k, '—'); });
        say('tohint', !p ? '목표 몸무게를 넣어 주세요.' : to < r.minGoal ? '이 키에서 정상 체중은 ' + r.minGoal + 'kg부터예요. 그 아래로는 날짜를 내지 않아요.' : '목표를 지금 몸무게보다 작게 넣어 주세요.', !!p); return;
      }
      out(box, 'diff', p.diff + 'kg'); out(box, 'weeks', p.weeks + '주 (' + p.days + '일)'); out(box, 'date', M.fmt(M.addDays(today(), p.days))); out(box, 'perweek', p.perWeek);
      say('tohint', p.big ? '체중의 10%를 넘거나 반년 넘게 걸려요. 6개월에 5~10%를 중간 목표로 두고 의사·영양사와 상의하세요.' : '', true);
    });
  });

  /* 다이어트 기간 */
  Array.prototype.forEach.call(document.querySelectorAll('[data-live="diet"]'), function (box) {
    bind(box, function () {
      var from = val(box, 'from') || 75, to = val(box, 'to') || 68, def = val(box, 'def') || 500;
      if (to >= from) { out(box, 'diff', '목표가 지금보다 작아야'); out(box, 'weeks', '—'); out(box, 'date', '—'); out(box, 'perweek', '—'); return; }
      var p = M.dietPlan(from, to, def), end = M.addDays(today(), p.days);
      out(box, 'diff', p.diff + 'kg'); out(box, 'weeks', p.weeks + '주 (' + p.days + '일)'); out(box, 'date', M.fmt(end)); out(box, 'perweek', p.perWeek);
      var link = box.querySelector('[data-out="link"]'); if (link) { var k = Math.max(1, Math.min(30, Math.round(p.diff))); link.href = '/diet/' + k + '/'; link.textContent = k + 'kg 감량 표 →'; }
    });
  });

  /* 임신 주차 → 예정일 */
  Array.prototype.forEach.call(document.querySelectorAll('[data-live="week"]'), function (box) {
    bind(box, function () {
      var w = Math.max(0, Math.min(45, Math.round(val(box, 'w')))), d = Math.max(0, Math.min(6, Math.round(val(box, 'd'))));
      var t = today(), lmp = M.addDays(t, -(w * 7 + d)), due = M.addDays(lmp, 280), left = M.diffDays(t, due);
      out(box, 'due', M.fmt(due) + ' (' + M.wd(due) + ')'); out(box, 'left', left >= 0 ? left + '일 남음' : (-left) + '일 지남'); out(box, 'lmp', M.fmt(lmp));
      var link = box.querySelector('[data-out="link"]'); if (link) { var mm = lmp.getUTCMonth() + 1, dd = lmp.getUTCDate(); link.href = '/due-date/' + (mm < 10 ? '0' : '') + mm + '-' + (dd < 10 ? '0' : '') + dd + '/'; }
      var wl = box.querySelector('[data-out="wlink"]'); if (wl) { var ww = Math.max(1, Math.min(42, w || 1)); wl.href = '/pregnancy/week/' + ww + '/'; wl.textContent = '임신 ' + ww + '주 안내 →'; }
    });
  });

  /* 성장 백분위 */
  Array.prototype.forEach.call(document.querySelectorAll('[data-live="percentile"]'), function (box) {
    bind(box, function () {
      var sex = sel(box, 'sex') || 'm', b = dateOf(box, 'birth'), mo = val(box, 'month'), future = !!b && M.diffDays(b, today()) < 0, bad = [];
      if (b) { var dd = M.diffDays(b, today()); if (dd >= 0) { mo = M.babyMonths(b, today()); var mi = q(box, 'month'); if (mi) mi.value = mo; } }
      var over = mo > M.MAX_MONTH + 0.99;
      mo = Math.max(0, Math.min(M.MAX_MONTH, mo || 0));
      if (box.hasAttribute('data-hint')) [['w', 'weight'], ['h', 'length'], ['hc', 'head']].forEach(function (o) { q(box, o[0]).placeholder = M.round(o[1], M.valueAt(o[1], sex, mo, 0)); });   /* 빈 칸은 그 개월 가운데 값에서 −/+ 시작 */
      var notes = [], reads = [];
      [['w', 'weight', 'wp'], ['h', 'length', 'hp'], ['hc', 'head', 'hcp']].forEach(function (o) {
        var v = val(box, o[0]), lim = { weight: [0.5, 45], length: [30, 135], head: [20, 65] }[o[1]]; if (!v || over || future) { out(box, o[2], '—'); return; }
        if (v < lim[0] || v > lim[1]) { out(box, o[2], '—'); bad.push(M.MEASURES[o[1]].label); return; }
        var r = M.growthCheck(o[1], sex, mo, v); out(box, o[2], r.pct + ' · ' + rk(r.pct));
        reads.push(M.MEASURES[o[1]].label + '는 약 ' + Math.min(99, Math.max(1, Math.round(r.pct))) + '명보다 ' + (o[1] === 'weight' ? '무겁고' : '크고') + '(' + rk(r.pct) + ')');
        notes.push(M.MEASURES[o[1]].label + ': ' + r.band.label + ' (중간값 ' + r.median + M.MEASURES[o[1]].unit + ')');
      });
      out(box, 'note', future ? '생년월일이 오늘보다 뒤예요. 날짜를 다시 확인해 주세요.' : bad.length ? bad.join('·') + ' 숫자를 다시 확인해 주세요. 몸무게는 kg, 키와 머리둘레는 cm로 넣어요.' : over ? '이 계산은 ' + M.MAX_MONTH + '개월까지입니다. 만 3세부터는 어린이 키·몸무게 백분위에서 봐 주세요.' : notes.length ? notes.join(' · ') : '몸무게·키·머리둘레 가운데 아는 것만 넣어도 됩니다.');
      /* 허브의 '상위 몇 %' 한 줄 — 같은 성별·개월 100명 가운데 몇 명보다 큰지 */
      out(box, 'read', reads.length ? '같은 개월 ' + (sex === 'f' ? '여아' : '남아') + ' 100명 가운데 ' + reads.join(', ').replace(/(무겁고|크고)(\([^)]*\))$/, function (x, a, b) { return (a === '무겁고' ? '무겁습니다' : '큽니다') + b + '.'; }) + ' 50에 가까울수록 한가운데입니다.' : '수치를 넣으면 또래 100명 가운데 몇 번째인지 풀어서 보여 줍니다.');
      var link = box.querySelector('[data-out="link"]'); if (link) { var mm = Math.max(0, Math.min(36, Math.round(mo))); link.href = '/baby/percentile/' + (sex === 'f' ? 'girl' : 'boy') + '/' + mm + '/'; link.textContent = (sex === 'f' ? '여아 ' : '남아 ') + mm + '개월 백분위표 →'; }
    });
  });

  /* 임신 중 체중 증가 (IOM 2009, 임신 전 BMI 기준) */
  Array.prototype.forEach.call(document.querySelectorAll('[data-live="pregweight"]'), function (box) {
    bind(box, function () {
      var h = val(box, 'h'), pre = val(box, 'pre'), now = val(box, 'now'), week = val(box, 'week'), twins = sel(box, 'twins') === '1', l = dateOf(box, 'lmp');
      if (l) { var wd = Math.floor(M.diffDays(l, today()) / 7); if (wd >= 0 && wd <= 42) { week = wd; var wi = q(box, 'week'); if (wi && document.activeElement !== wi) wi.value = wd; } }
      var link = box.querySelector('[data-out="link"]');
      if (!h || !pre) { ['bmi', 'total', 'target', 'range', 'gain'].forEach(function (k) { out(box, k, '—'); }); out(box, 'verdict', ''); out(box, 'note', '키와 임신 전 몸무게를 넣으면 권장 범위가 나옵니다.'); return; }
      var r = M.pregWeight(h, pre, now, week, twins), notes = [];
      out(box, 'bmi', r.bmi + ' · ' + r.cat.label);
      out(box, 'total', r.total ? r.total[0] + '~' + r.total[1] + 'kg' : '권고치 없음');
      out(box, 'target', r.target ? r.target[0] + '~' + r.target[1] + 'kg' : '—');
      out(box, 'range', r.range ? r.range[0] + '~' + r.range[1] + 'kg' : '—');
      out(box, 'gain', r.gain != null ? (r.gain > 0 ? '+' : '') + r.gain + 'kg' : '—');
      out(box, 'verdict', r.status ? Math.round(week) + '주 기준 ' + M.PW_STATUS[r.status] + '.' : '');
      if (!r.status) notes.push(twins ? '쌍둥이는 출산까지 총량으로만 봅니다.' : week > 0 ? '지금 몸무게를 넣으면 판정합니다.' : '주수나 마지막 생리 시작일을 넣으면 이번 주 범위가 나옵니다.');
      if (twins && !r.total) notes.push('임신 전 저체중인 쌍둥이 임신은 IOM 권고치가 없어 담당 의사와 목표를 정합니다.');
      if (r.status === 'below') notes.push(week <= 13 ? '1분기에는 입덧으로 늘지 않거나 조금 빠지기도 합니다.' : '너무 적게 늘면 아기가 작게 태어날 수 있어 식사량을 담당 의사와 상의하세요.');
      if (r.status === 'above') notes.push('많이 늘면 아기가 크게 자라고 출산 뒤 몸무게가 남기 쉽습니다. 1주에 1kg 넘게 늘거나 갑자기 부으면 병원에 알리세요.');
      if (r.bmi >= 23 && r.bmi < 25) notes.push('BMI 23~24.9는 한국 성인 기준으로 비만 전 단계라, 목표는 담당 의사와 정하세요.');
      out(box, 'note', notes.join(' '));
      if (link) { if (week >= 4 && !twins) { var ww = Math.min(40, Math.round(week)); link.href = '/pregnancy/weight/week/' + ww + '/'; link.textContent = '임신 ' + ww + '주 표 →'; } else { link.href = '/pregnancy/weight/' + r.cat.key + '/'; link.textContent = '임신 전 ' + r.cat.label + ' 표 →'; } }
    });
  });

  /* 분유 수유량 (미국소아과학회 1kg당 하루 165ml · 960ml 이내) */
  /* 숫자 한 칸 — 비었거나 숫자가 아니거나 범위 밖이면 null. 쉼표 소수점(5,6)도 받는다 */
  function numIn(box, k, lo, hi) { var v = sel(box, k).trim().replace(',', '.').replace(/\s*(개월|kg|킬로|㎏)$/i, ''); return /^\d+(\.\d*)?$/.test(v) && +v >= lo && +v <= hi ? +v : null; }
  function clock(d, base) { var h = d.getHours(), m = d.getMinutes(), dd = Math.round((new Date(d).setHours(0, 0, 0, 0) - new Date(base).setHours(0, 0, 0, 0)) / 864e5); return (dd > 0 ? '내일 ' : dd < 0 ? '어제 ' : '') + (h < 12 ? '오전 ' : '오후 ') + (h % 12 || 12) + ':' + (m < 10 ? '0' : '') + m; }
  /* 다음 수유 시각 — 마지막으로 먹인 시각 + 24시간 ÷ 횟수(첫 주는 2~3시간). 10분 단위로 맞춘다 */
  function feedTimes(box, p, days, fe) {
    var wrap = box.querySelector('[data-time]'); if (!wrap) return;
    var on = p && (p.stage === 'week1' || p.stage === 'weight'), list = wrap.querySelector('[data-list]'), next = wrap.querySelector('[data-next]'), t = /^(\d\d):(\d\d)/.exec(sel(box, 'last')), i;
    wrap.hidden = !on; if (!on) return;
    list.textContent = '';
    out(box, 'tip', days < 30 ? (fe && fe < 6 ? '첫 달에는 보통 3~4시간마다 먹어요. ' : '') + '첫 몇 주에는 4~5시간 넘게 자면 깨워서 먹여 보세요(미국소아과학회).' : '시각은 어림이에요. 배고파하면 먼저 먹이세요.');
    if (!t) { next.textContent = '누르면 다음 수유 시각이 나와요.'; return; }
    var now = new Date(), last = new Date(now), TEN = 6e5; last.setHours(+t[1], +t[2], 0, 0); if (last > now) last.setDate(last.getDate() - 1);
    var at = function (h) { return new Date(Math.round((last.getTime() + h * 36e5) / TEN) * TEN); }, head = clock(last, now) + '에 먹였다면 ';
    var b = document.createElement('b');
    if (p.stage === 'week1') { b.textContent = clock(at(2), now) + ' ~ ' + clock(at(3), now).replace('내일 ', '') + ' 사이'; next.textContent = head + '다음은 '; next.appendChild(b); next.appendChild(document.createTextNode(at(3) < now ? '였어요. 배고파하는지 봐 주세요.' : '')); return; }
    var gap = 24 / p.feeds; b.textContent = clock(at(gap), now) + '쯤';
    next.textContent = head + '다음은 '; next.appendChild(b); if (at(gap) < now) next.appendChild(document.createTextNode('이었어요.'));
    var said = false;
    for (i = 1; i < p.feeds; i++) { var li = document.createElement('li'), d = at(gap * i), tx = clock(d, now); li.textContent = said ? tx.replace('내일 ', '') : tx; if (/^내일/.test(tx)) said = true; if (d < now) li.className = 'past'; list.appendChild(li); }
  }
  /* 몸무게가 또래 어디쯤 — 성별을 묻지 않고 남아·여아 둘 다 */
  function babyRank(box, mo, kg) {
    var r = box.querySelector('[data-rank]'); if (!r) return;
    r.hidden = !(kg && mo !== null && mo <= M.MAX_MONTH); if (r.hidden) return;
    ['m', 'f'].forEach(function (s) { var p = M.growthCheck('weight', s, mo, kg).pct; out(box, 'r' + s, p < 1 ? '맨 앞' : p > 99 ? '맨 뒤' : Math.round(p) + '번째'); });
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-live="formula"]'), function (box) {
    var fed = box.querySelector('[data-fed]'), lastEl = q(box, 'last');
    function calc() {
      var b = dateOf(box, 'birth'), mo = numIn(box, 'mo', 0, 240), kg = numIn(box, 'kg', 1, 20), kgRaw = sel(box, 'kg').trim(), fe = parseInt(sel(box, 'feeds'), 10) || 0, days = mo === null ? null : mo * 30.4375, bad = '';
      if (b) { var dd = M.diffDays(b, today()); if (dd >= 0) { days = dd; mo = M.babyMonths(b, today()); var mi = q(box, 'mo'); if (mi) mi.value = mo; } else bad = '생년월일이 오늘보다 뒤예요. 다시 확인해 주세요.'; }
      else if (days === null) bad = '개월이나 생년월일을 넣으면 분유량이 나옵니다.';
      if (bad) { ['per', 'feeds', 'daily', 'interval'].forEach(function (k) { out(box, k, '—'); }); out(box, 'note', bad); var x0 = box.querySelector('.res-x'); if (x0) x0.hidden = true; feedTimes(box, null); babyRank(box, null, null); return; }
      var p = M.formulaPlan(days, kg, fe, mo), mm = Math.max(0, Math.min(12, Math.floor(mo))), link = box.querySelector('[data-out="link"]');
      feedTimes(box, p.stage === 'weight' && !kg ? null : p, days, fe); babyRank(box, mo, kg);
      if (p.stage === 'week1') { out(box, 'per', '30~60ml'); out(box, 'feeds', '8~12회'); out(box, 'daily', '—'); out(box, 'interval', '2~3시간'); out(box, 'note', '태어나서 1주까지는 1회 30~60ml로 시작해 배고파할 때마다 먹입니다(미국 CDC·소아과학회). 몸무게로 계산하는 하루 총량은 1주가 지난 뒤부터 봅니다.'); }
      else if (p.stage === 'weight') {
        if (!kg) { ['per', 'feeds', 'daily', 'interval'].forEach(function (k) { out(box, k, '—'); }); out(box, 'note', kgRaw ? '몸무게를 kg으로 확인해 주세요(예: 5.6).' : '몸무게를 넣으면 하루 총량과 1회량이 나옵니다.'); }
        else { out(box, 'per', p.per + 'ml'); out(box, 'feeds', p.feeds + '회'); out(box, 'daily', num(p.daily) + 'ml'); out(box, 'interval', '평균 ' + p.hours + '시간'); out(box, 'note', (p.capped ? '몸무게로는 ' + num(p.raw) + 'ml지만 하루 960ml를 넘기지 않게 잡았습니다. ' : '') + (kg < 2.5 ? '2.5kg 미만이면 병원에서 정한 양을 먼저 따르세요. ' : '') + (fe || !p.range ? '' : '이 개월에는 보통 하루 ' + p.range.feeds[0] + '~' + p.range.feeds[1] + '회 먹고, 그렇게 나누면 1회 ' + p.range.per[0] + '~' + p.range.per[1] + 'ml 범위입니다. ') + '아기가 덜 먹거나 더 찾으면 아기에게 맞춰 주세요.'); }
      } else if (p.stage === 'solids') { out(box, 'per', '180~240ml'); out(box, 'feeds', p.feeds[0] === p.feeds[1] ? p.feeds[0] + '회' : p.feeds[0] + '~' + p.feeds[1] + '회'); out(box, 'daily', num(p.daily[0]) + '~' + num(p.daily[1]) + 'ml'); out(box, 'interval', '이유식 사이'); out(box, 'note', p.solids + '와 함께 먹는 시기입니다. 이유식을 잘 먹을수록 분유는 줄어듭니다.'); }
      else { out(box, 'per', '—'); out(box, 'feeds', '—'); out(box, 'daily', '우유 ' + p.milk[0] + '~' + p.milk[1] + 'ml'); out(box, 'interval', '끼니 사이'); out(box, 'note', '돌이 지나면 분유 대신 생우유와 밥(하루 3끼 + 간식 2회)으로 바꿉니다.'); }
      var rx = box.querySelector('.res-x'), fo = box.querySelector('[data-out="feeds"]'); if (rx && fo) rx.hidden = fo.textContent === '—';
      if (link) { link.href = '/baby/formula/' + mm + '/'; link.textContent = mm === 12 ? '돌 아기 우유량 →' : (mm ? '생후 ' + mm + '개월' : '신생아') + ' 분유량 표 →'; }
    }
    if (fed && lastEl) { fed.addEventListener('click', function () { var n = new Date(); lastEl.value = ('0' + n.getHours()).slice(-2) + ':' + ('0' + n.getMinutes()).slice(-2); lastEl.dispatchEvent(new Event('input', { bubbles: true })); }); document.addEventListener('visibilitychange', function () { if (!document.hidden) calc(); }); }
    bind(box, calc);
  });

  /* 단위를 붙여 적은 숫자도 읽는다 — 빈칸 null, 못 읽거나 범위 밖이면 NaN. 치는 중인 짧은 숫자는 빈칸처럼 기다린다 */
  function body(box, k, lo, hi) {
    var el = q(box, k), v = el ? el.value.trim().replace(',', '.').replace(/\s*(cm|센티|㎝|kg|킬로|㎏)$/i, '') : ''; if (!v) return null;
    if (document.activeElement === el && /^\d{1,2}$/.test(v) && +v < lo) return null;
    return /^\d+(\.\d*)?$/.test(v) && +v >= lo && +v <= hi ? +v : NaN;
  }

  /* 어린이·청소년 백분위 (만 3~18세, 2017 소아청소년 성장도표) */
  Array.prototype.forEach.call(document.querySelectorAll('[data-live="kids"]'), function (box) {
    function say(k, t) { var el = box.querySelector('[data-out="' + k + '"]'); if (el) { el.textContent = t || ''; el.hidden = !t; } }
    function gap(d, u) { d = M.kidsRound(d); return d === 0 ? '평균과 같아요' : '평균보다 ' + Math.abs(d) + u + (u === 'cm' ? (d > 0 ? ' 커요' : ' 작아요') : (d > 0 ? ' 무거워요' : ' 가벼워요')); }
    var bEl = q(box, 'birth');
    ['y', 'mo'].forEach(function (k) { q(box, k).addEventListener('input', function () { if (bEl) bEl.value = ''; }); });   /* 나이를 직접 고치면 생년월일보다 그 값을 따른다 */
    bind(box, function () {
      var sex = sel(box, 'sex') || 'm', ko = sex === 'f' ? '여자' : '남자', b = dateOf(box, 'birth'), months = val(box, 'y') * 12 + val(box, 'mo'), bad = [], link = box.querySelector('[data-out="link"]'), s2 = sex === 'f' ? 'girl' : 'boy';
      if (b) { var dd = M.diffDays(b, today()); if (dd < 0) bad.push('생년월일이 오늘보다 뒤예요.'); else { var ag = M.ageOn(b, today()); months = ag.months + Math.min(0.99, ag.days / 30.4375);   /* 달력으로 센다 — 10번째 생일이면 만 10세 0개월 */ q(box, 'y').value = Math.floor(months / 12); q(box, 'mo').value = Math.floor(months % 12); } }
      var h = body(box, 'h', 60, 220), w = body(box, 'w', 5, 200);
      if (h !== h) { bad.push('키는 60~220cm로 넣어 주세요.'); h = null; } if (w !== w) { bad.push('몸무게는 5~200kg으로 넣어 주세요.'); w = null; }
      if (!b && !/^\s*\d/.test(sel(box, 'y'))) bad.push('만 나이를 숫자로 넣어 주세요.');
      say('bad', bad.join(' '));
      ['hp', 'wp', 'bp', 'adult', 'note'].forEach(function (k) { say(k, ''); }); out(box, 'pct', ''); var bar = box.querySelector('[data-out="bar"]'); bar.hidden = true; box.querySelector('[data-out="big"]').className = h || w ? '' : 'sm';
      function go(href, t) { if (link) { link.href = href; link.textContent = t; } }
      if (q(box, 'pf') && M.adultHeight) {
        var ah = M.adultHeight(sex, val(box, 'pf'), val(box, 'pm'), months, h || 0), who = sex === 'f' ? '딸' : '아들';
        out(box, 'mph', ah.mph == null ? '두 칸을 모두 넣으면 예상 키가 나와요.' : who + ' 예상 키는 약 ' + ah.mph + 'cm(' + ah.lo + '~' + ah.hi + 'cm)예요.' + (ah.track == null || ah.inRange ? '' : ' 지금 백분위대로 크면 ' + ah.track + 'cm라 차이가 큽니다. 소아청소년과에서 성장 속도를 확인해 보세요.'));
      }
      if (!b && !/^\s*\d/.test(sel(box, 'y'))) { out(box, 'who', '키 백분위'); out(box, 'big', '—'); return; }
      if (months < 36) { out(box, 'who', '만 3세 미만'); out(box, 'big', '아기 백분위에서 봐요'); go('/baby/percentile/', '아기 성장 백분위 →'); return; }
      var adult = months >= 228, mo = adult ? 222 : months, y = Math.floor(mo / 12), age = '만 ' + Math.floor(months / 12) + '세' + (adult || !Math.floor(months % 12) ? '' : ' ' + Math.floor(months % 12) + '개월');
      if (adult) { w = null; say('note', '성장도표가 만 18세까지라 만 18세 키와 견준 값이에요. 몸무게는 BMI로 봅니다.'); }
      out(box, 'who', age + ' ' + ko + (h ? ' · 키 ' + h + 'cm' : w ? ' · 몸무게 ' + w + 'kg' : ' 평균'));
      if (!h && !w) out(box, 'big', M.kidsRound(M.kidsValue('height', sex, mo, 0)) + 'cm' + (adult ? '' : ' · ' + M.kidsRound(M.kidsValue('weight', sex, mo, 0)) + 'kg'));
      else {
        var rh = h ? M.kidsCheck('height', sex, mo, h) : null, rw = w ? M.kidsCheck('weight', sex, mo, w) : null, m = rh || rw, pos = Math.min(99, Math.max(1, Math.round(m.pct)));
        out(box, 'big', M.kidsRank(m.pct)); out(box, 'pct', '백분위 ' + (m.pct < 0.1 ? '0.1 미만' : m.pct > 99.9 ? '99.9 초과' : m.pct));
        bar.hidden = false; bar.querySelector('i').style.left = Math.min(98, Math.max(2, m.pct)) + '%'; bar.querySelectorAll('span')[0].textContent = rh ? '작은 쪽' : '가벼운 쪽'; bar.querySelectorAll('span')[2].textContent = rh ? '큰 쪽' : '무거운 쪽';
        if (rh) { say('hp', '100명 중 작은 순서로 ' + pos + '번째 · ' + gap(h - rh.median, 'cm')); if (rw) say('wp', '몸무게 ' + M.kidsRank(rw.pct) + ' · ' + gap(w - rw.median, 'kg')); }
        else say('wp', '100명 중 가벼운 쪽에서 ' + pos + '번째쯤 · ' + gap(w - rw.median, 'kg'));
        if (rh && rw) { var bmi = M.kidsBmi(h, w); say('bp', 'BMI ' + bmi + ' · ' + M.kidsCheck('bmi', sex, mo, bmi).band.label.replace(/ \(.*/, '')); }
        if (rh && months < 204) say('adult', '이대로 크면 만 18세에 약 ' + M.trackAdult(sex, mo, h) + 'cm');
        if (!adult && rh && rh.band.key === 'low2') say('note', '3백분위보다 작아요. 병이라는 뜻은 아니지만 소아청소년과에서 성장 상태를 한번 확인해 보세요.');
      }
      if (adult) go('/bmi/', 'BMI 보기 →'); else go('/kids/' + y + '-' + s2 + '/', '만 ' + y + '세 ' + ko + ' 백분위표 →');   /* 넣은 키는 주소에 싣지 않는다 */
    });
  });

  /* 키만으로 평균 몸무게 — /kids/weight/ */
  Array.prototype.forEach.call(document.querySelectorAll('[data-live="hw"]'), function (box) {
    if (!M.weightForHeight) return;
    var badEl = box.querySelector('[data-out="bad"]');
    bind(box, function () {
      var h = body(box, 'h', 60, 220), none = true;
      ['m', 'f'].forEach(function (s) {
        var r = h ? M.weightForHeight(s, h) : null; if (r) none = false;
        out(box, s + 'w', r ? r.weight : '—'); out(box, s + 'r', r ? '정상 ' + r.lo + '~' + r.hi : h ? (h > 150 ? '평균 어른 키보다 커요' : '만 3세보다 작아요') : ''); out(box, s + 'a', r ? M.ageLabel(r.months) + ' 평균 키' : '');
      });
      badEl.textContent = h !== h ? '키는 60~220cm로 넣어 주세요.' : h && none ? (h > 150 ? '어른 키라면 BMI 계산기에서 정상 체중을 보세요.' : '만 3세 전이라면 아기 백분위에서 보세요.') : ''; badEl.hidden = !badEl.textContent;
    });
  });

  /* 반려동물 나이 */
  Array.prototype.forEach.call(document.querySelectorAll('[data-live="petage"]'), function (box) {
    var kind = box.getAttribute('data-kind') || 'dog', care = box.querySelector('[data-out="care"]');
    bind(box, function () {
      var size = sel(box, 'size') || 'small', yt = sel(box, 'y').trim().replace(',', '.').replace(/\s*(살|년|세)$/, ''), mt = sel(box, 'mo').trim().replace(/\s*개월$/, ''), num1 = /^\d+(\.\d*)?$/;
      var good = (yt || mt) && (!yt || num1.test(yt)) && (!mt || (num1.test(mt) && +mt < 12)), y = good ? (+yt || 0) + (+mt || 0) / 12 : 0; if (y > 30) good = false;
      var name = kind === 'cat' ? '고양이' : { small: '소형견', medium: '중형견', large: '대형견' }[size];
      if (kind !== 'cat') out(box, 'kg', '다 자란 몸무게 ' + { small: '10kg 미만', medium: '10~25kg', large: '25kg 이상' }[size]);
      if (!good || !y) { out(box, 'who', name); out(box, 'human', '—'); out(box, 'stage', good ? '' : yt || mt ? '나이는 30살까지, 개월은 0~11로 넣어 주세요' : '나이를 넣어 주세요'); out(box, 'next', ''); care.hidden = true; return; }
      var h = function (v) { return kind === 'cat' ? M.catAge(v) : M.dogAge(v, size); }, c = M.petCare(kind, y, size), full = Math.floor(y + 1e-9), left = Math.round((y - full) * 12);
      out(box, 'who', name + ' ' + (full ? full + '살' : '') + (left ? (full ? ' ' : '') + left + '개월' : '') + '이면 사람 나이로'); out(box, 'human', h(y) + '세'); out(box, 'stage', c.stage); out(box, 'next', '다음 생일에는 ' + h(full + 1) + '세');
      care.hidden = false; care.innerHTML = c.tips.map(function (t) { return '<li><b>' + t[0] + '</b><span>' + t[1] + '</span></li>'; }).join('');
      Array.prototype.forEach.call(document.querySelectorAll('[data-pet-tbl] tbody tr'), function (tr) { tr.className = +tr.getAttribute('data-y') === full ? 'on' : ''; });
    });
  });

  /* 반려동물 사료량 */
  Array.prototype.forEach.call(document.querySelectorAll('[data-live="petfood"]'), function (box) {
    var kind = box.getAttribute('data-kind') || 'dog';
    bind(box, function () {
      var kg = val(box, 'kg') || 5, f = sel(box, 'factor') || 'neutered', kcal = val(box, 'kcal') || M.KCAL_PER_100G;
      var r = M.petFood(kind, kg, f, kcal);
      out(box, 'grams', r.grams + 'g'); out(box, 'der', num(r.der) + 'kcal'); out(box, 'meal', r.perMeal2 + 'g / ' + r.perMeal3 + 'g');
    });
  });

  /* 반려동물 예방접종 */
  Array.prototype.forEach.call(document.querySelectorAll('[data-live="petvac"]'), function (box) {
    var kind = box.getAttribute('data-kind') || 'dog', name = kind === 'cat' ? '고양이' : '강아지';
    bind(box, function () {
      var b = dateOf(box, 'birth'); if (!b) return;
      var t = today(), days = M.diffDays(b, t), ics = box.querySelector('[data-out="ics"]'), link = box.querySelector('[data-out="link"]');
      if (days < 0) { out(box, 'age', '아직 태어나기 전'); out(box, 'next', '—'); out(box, 'hw', '—'); if (ics) ics.hidden = true; return; }
      out(box, 'age', Math.floor(days / 7) + '주 (' + num(days) + '일)');
      var rows = []; M.petVaccineDates(kind, b).forEach(function (v) { v.doses.forEach(function (d) { rows.push({ n: v.name, d: d.date }); }); }); rows.sort(function (a, c) { return a.d - c.d; });
      var nx = null; for (var i = 0; i < rows.length; i++) if (rows[i].d >= t) { nx = rows[i]; break; }
      out(box, 'next', nx ? nx.n.split(' (')[0] + ' · ' + M.fmtShort(nx.d) : '연간 추가 접종만'); out(box, 'hw', M.fmt(M.heartwormStart(b)));
      if (link) { if (days <= 365) { link.href = '/pet/' + kind + '-vaccine/' + M.iso(b) + '/'; link.textContent = M.fmt(b) + '생 일정 표 →'; } else { link.href = '/pet/' + kind + '-vaccine/'; link.textContent = '일정 표는 최근 1년생만 →'; } }
      if (ics && M.petIcs) { if (days <= 365) { ics.hidden = false; ics.href = '/pet/' + kind + '-vaccine/' + M.iso(b) + '/vaccines.ics'; ics.removeAttribute('download'); } else blobLink(ics, M.petIcs(kind, b), name + ' 예방접종 ' + M.iso(b) + '.ics'); }
    });
  });

  /* 카페인 */
  Array.prototype.forEach.call(document.querySelectorAll('[data-live="caffeine"]'), function (box) {
    bind(box, function () {
      var total = 0; M.CAFFEINE.forEach(function (c) { var n = val(box, 'c-' + c.key); if (n) total += n * c.mg; });
      var mode = sel(box, 'limit') || '400', kg = val(box, 'kg') || 50, lim = M.caffeineLimit(mode, kg);
      var last = sel(box, 'last') || '14:00', bed = sel(box, 'bed') || '23:00', lp = last.split(':').map(Number), bp = bed.split(':').map(Number);
      var hrs = (bp[0] * 60 + bp[1] - (lp[0] * 60 + lp[1])) / 60; if (hrs < 0) hrs += 24;
      var left = M.caffeineLeft(total, hrs);
      out(box, 'total', total + 'mg'); out(box, 'ratio', Math.round(total / lim * 100) + '% (기준 ' + lim + 'mg)'); out(box, 'left', left + 'mg');
      out(box, 'note', !total ? '마신 잔 수를 넣어 주세요.' : total > lim ? '하루 기준을 넘었습니다. 오늘은 여기까지.' : left > 100 ? '잘 때 ' + left + 'mg이 남아 잠들기 어려울 수 있습니다. 마지막 잔을 앞당겨 보세요.' : '기준 안이고 잘 때 남는 양도 적습니다.');
    });
  });

  /* 금연 */
  Array.prototype.forEach.call(document.querySelectorAll('[data-live="quit"]'), function (box) {
    bind(box, function () {
      var d0 = dateOf(box, 'date'); if (!d0) return;
      var days = M.diffDays(d0, today()); if (days < 0) { out(box, 'days', '아직 시작 전'); return; }
      var per = val(box, 'per') || 20, price = val(box, 'price') || 4500, r = M.quitStats(days, per, price), st = M.quitStage(days), y = M.quitStats(365, per, price);
      out(box, 'days', days + '일'); out(box, 'cigs', num(r.cigs) + '개비'); out(box, 'money', num(r.money) + '원'); out(box, 'life', r.lifeText); out(box, 'stage', st.label + ': ' + st.text); out(box, 'year', num(y.money) + '원');
    });
  });

  /* 건강검진 — 단일 수치 */
  function simple(kind, fn, fmt) {
    Array.prototype.forEach.call(document.querySelectorAll('[data-live="' + kind + '"]'), function (box) {
      bind(box, function () {
        var v = val(box, 'v'); if (!v) return;
        var r = fn(v, sel(box, 'sex') || 'm');
        out(box, 'label', r.label); out(box, 'note', r.note);
        var link = box.querySelector('[data-out="link"]'); if (link) link.href = fmt(v);
      });
    });
  }
  var nearOf = function (arr, v) { if (!arr || !arr.length) return v; return arr.reduce(function (a, b) { return Math.abs(b - v) < Math.abs(a - v) ? b : a; }); };
  var G2 = window.BODYZIP_GRID || {};
  simple('glucose', M.glucose, function (v) { return '/glucose/' + nearOf(G2.glu, v) + '/'; });
  simple('chol', M.totalChol, function (v) { return '/cholesterol/' + nearOf(G2.tc, v) + '/'; });
  simple('ldl', M.ldl, function (v) { return '/ldl/' + nearOf(G2.ldl, v) + '/'; });
  simple('hdl', M.hdl, function (v) { return '/hdl/' + nearOf(G2.hdl, v) + '/'; });
  simple('tg', M.triglyceride, function (v) { return '/triglyceride/' + nearOf(G2.tg, v) + '/'; });
  simple('uric', function (v, sex) { return M.uric(v, sex); }, function (v) { return '/uric/' + nearOf(G2.uric, v) + '/'; });

  /* 혈압 */
  Array.prototype.forEach.call(document.querySelectorAll('[data-live="bp"]'), function (box) {
    bind(box, function () {
      var s = val(box, 'sys'), d = val(box, 'dia'), link = box.querySelector('[data-out="link"]');
      if (!s || !d) { out(box, 'label', '—'); out(box, 'pulse', '—'); out(box, 'note', '수축기와 이완기를 모두 넣어 주세요.'); if (link) link.hidden = true; return; }
      var r = M.bloodPressure(s, d);
      out(box, 'label', r.label); out(box, 'pulse', r.pulse == null ? '—' : r.pulse + 'mmHg'); out(box, 'note', r.note);
      if (link) link.hidden = r.key === 'ask';
      if (link) link.href = '/bp/' + nearOf(G2.sys, s) + '-' + nearOf(G2.dia, d) + '/';
    });
  });

  /* 간수치 */
  Array.prototype.forEach.call(document.querySelectorAll('[data-live="liver"]'), function (box) {
    bind(box, function () {
      var a = val(box, 'ast'), b = val(box, 'alt'); if (!a && !b) return;
      var r = M.liver(a, b);
      out(box, 'label', r.label); out(box, 'ratio', r.ratio == null ? '—' : r.ratio + (r.alcoholHint ? ' (음주 의심)' : ''));
      out(box, 'note', r.note);
      var link = box.querySelector('[data-out="link"]'); if (link) link.href = '/liver/' + nearOf(G2.alt, b || a) + '/';
    });
  });

  /* 검진 종합 */
  Array.prototype.forEach.call(document.querySelectorAll('[data-live="checkup"]'), function (box) {
    bind(box, function () {
      var v = {}, keys = ['sys', 'dia', 'glucose', 'hba1c', 'total', 'hdl', 'ldl', 'tg', 'ast', 'alt', 'ggt', 'uric'];
      keys.forEach(function (k) { var x = val(box, k); if (x) v[k] = x; });
      var r = M.summary(v, sel(box, 'sex') || 'm');
      out(box, 'summary', r.text);
      var tb = box.querySelector('[data-out="rows"]');
      if (tb) tb.innerHTML = r.rows.length ? r.rows.map(function (x) {
        return '<tr><td>' + x.name + '</td><td>' + x.value + '<small>' + x.unit + '</small></td><td>' + x.label + '<small>' + x.note + '</small></td></tr>';
      }).join('') : '<tr><td colspan="3">수치를 넣으면 여기에 판정이 나옵니다</td></tr>';
    });
  });

  /* 어린이 해열제 — 몸무게·나이 → 성분별 1회 mg·mL, 간격, 하루 최대 (engine/fever.mjs, 식약처 허가 용법) */
  Array.prototype.forEach.call(document.querySelectorAll('[data-live="fever"]'), function (box) {
    if (!M.feverAll) return;
    bind(box, function () {
      var kg = val(box, 'kg'), ageEl = q(box, 'age'), tb = box.querySelector('[data-out="rows"]'), msg = box.querySelector('[data-out="msg"]');
      var mo = ageEl && ageEl.value !== '' ? parseInt(ageEl.value, 10) : -1;
      if (!kg || mo < 0) { if (tb) tb.innerHTML = '<tr><td colspan="4">몸무게와 나이를 넣으면 성분별 1회 용량이 나옵니다</td></tr>'; if (msg) msg.innerHTML = ''; return; }
      var rows = M.feverAll(kg, mo);
      if (tb) tb.innerHTML = rows.map(function (r) {
        var head = '<td><b>' + r.name + '</b><small>' + r.strength + '</small></td>';
        if (!r.ok) return '<tr>' + head + '<td colspan="3">' + r.reason + '</td></tr>';
        var mg = r.mg[0] === r.mg[1] ? r.mg[0] : r.mg[0] + '~' + r.mg[1], ml = r.ml[0] === r.ml[1] ? r.ml[0] : r.ml[0] + '~' + r.ml[1];
        var lab = r.label ? '<small>설명서 표(' + r.label.age + ' · ' + (r.label.kg[1] > 900 ? r.label.kg[0] + 'kg 이상' : r.label.kg[0] + '~' + r.label.kg[1] + 'kg') + '): ' + r.label.ml + 'mL</small>' : r.band ? '<small>설명서 ' + r.band.label + ': ' + r.band.lo + '~' + r.band.hi + 'mg</small>' : '';
        return '<tr>' + head + '<td><b class="num">' + ml + 'mL</b><small>' + mg + 'mg</small>' + lab + '</td><td>' + r.interval + '<small>하루 ' + r.maxDoses + '번까지</small></td><td>' + num(r.dayMg) + 'mg<small>' + r.dayMl + 'mL</small></td></tr>' + (r.notes.length ? '<tr><td></td><td colspan="3"><small>' + r.notes.join(' ') + '</small></td></tr>' : '');
      }).join('');
      if (msg) msg.innerHTML = mo < 3 ? '<b>생후 3개월 미만은 38℃ 이상이면 해열제보다 진료가 먼저입니다.</b> 바로 병원(응급실)으로 가세요.' : '병에 적힌 농도가 위와 같을 때만 mL 값을 쓰세요. 농도가 다르면 mg으로 설명서와 맞춰 보고, <b>제품 설명서의 용량이 우선</b>입니다.';
    });
  });

  /* 아기·어린이 체온 — 잰 곳·나이·체온 → 정상/미열/열/바로 진료 (engine/temp.mjs, 대한소아청소년과학회·서울대병원 기준) */
  Array.prototype.forEach.call(document.querySelectorAll('[data-live="temp"]'), function (box) {
    if (!M.tempCheck) return;
    bind(box, function () {
      var raw = (q(box, 't') || {}).value || '', t = parseFloat(String(raw).replace(',', '.'));
      var badge = box.querySelector('[data-out="label"]'), msg = box.querySelector('[data-out="msg"]');
      if (!raw) { if (badge) { badge.textContent = '—'; badge.className = 'num'; } if (msg) msg.innerHTML = '잰 곳과 나이를 고르고 체온을 넣어 보세요.'; return; }
      var r = M.tempCheck(t, sel(box, 'site'), sel(box, 'age'));
      if (badge) { badge.textContent = r.label; badge.className = 'num temp-' + (r.key || 'none'); }
      if (msg) msg.innerHTML = r.why;
    });
  });
})();
