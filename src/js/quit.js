/* /quit-smoking/ — 끊은 날(또는 끊을 날)과 하루 개비 → 모은 돈, 몸의 변화 줄. '기억하기'를 체크했을 때만 이 기기에 둔다. 계산은 engine/extra.mjs(window.Bodyzip) */
(function () {
  var M = window.Bodyzip, f = document.querySelector('[data-quit]'); if (!M || !f) return;
  var KEY = 'bodyzip_quit', el = function (k) { return f.querySelector('[data-k="' + k + '"]'); }, mode = el('mode'), date = el('date'), per = el('per'), price = el('price'), keep = f.querySelector('[data-keep]'), N = +f.getAttribute('data-n') || 30;
  function o(k) { return f.querySelector('[data-out="' + k + '"]'); }
  function n(v) { return Number(String(v).normalize('NFKC').replace(/[,\s원개비]/g, '')); }
  function won(v) { return v.toLocaleString('ko-KR'); }
  function pick(s) { var a = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return a ? new Date(Date.UTC(+a[1], a[2] - 1, +a[3])) : null; }
  function now() { var t = new Date(); return new Date(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate())); }
  function iso(x) { return x.toISOString().slice(0, 10); }
  function md(x, t) { return (x.getUTCFullYear() !== t.getUTCFullYear() ? x.getUTCFullYear() + '년 ' : '') + (x.getUTCMonth() + 1) + '월 ' + x.getUTCDate() + '일'; }
  /* 끊을 날의 처음 값 — 11·12월이면 새해 첫날, 아니면 내일 */
  function later() { var t = now(); return t.getUTCMonth() >= 10 ? new Date(Date.UTC(t.getUTCFullYear() + 1, 0, 1)) : M.addDays(t, 1); }
  function draw() {
    var plan = mode.value === 'plan', t = now(), d = pick(date.value), c = n(per.value), p = n(price.value), bad = '', days = d ? M.diffDays(d, t) : 0;
    o('dl').textContent = plan ? '끊을 날' : '끊은 날';
    if (!d) bad = plan ? '끊을 날을 골라 주세요.' : '끊은 날을 골라 주세요.';
    else if (!(c >= 1 && c <= 100)) bad = '하루 개비는 1~100 사이로 넣어 주세요.';
    else if (!(p >= 100 && p <= 100000)) bad = '한 갑 가격을 원으로 넣어 주세요. 4500처럼요.';
    else if (!plan && days < 0) bad = '아직 오지 않은 날이에요. 위에서 「이제 끊을래요」를 눌러 보세요.';
    else if (plan && days > 0) bad = '이미 지난 날이에요. 위에서 「이미 끊었어요」를 눌러 보세요.';
    else if (days > 36500) bad = '날짜를 다시 확인해 주세요.';
    o('bad').textContent = bad; o('bad').hidden = !bad; f.querySelector('[data-ok]').hidden = !!bad;
    save(); if (bad) return;
    var a = M.quitStats(plan ? 365 : days, c, p), st = M.quitStage(days);
    o('lab').textContent = plan ? (days === 0 ? '오늘' : md(d, t) + '에') + ' 끊으면 1년 뒤' : days === 0 ? '오늘 끊었어요' : '끊은 지 ' + won(days) + '일, 모은 돈';
    o('money').textContent = won(a.money); o('say').textContent = plan ? (days === 0 ? '오늘이 첫날이에요. ' : '첫날까지 ' + won(-days) + '일 남았어요. ') + '담배 ' + won(a.cigs) + '개비를 안 피우게 돼요' : days === 0 ? '첫날이 가장 힘들어요. 하루만 넘겨 봐요' : '담배 ' + won(a.cigs) + '개비를 안 피웠어요';
    [['m1', 30], ['y1', 365], ['y5', 1825]].forEach(function (x) { o(x[0]).textContent = won(M.quitStats(x[1], c, p).money) + '원'; });
    Array.prototype.forEach.call(f.querySelectorAll('[data-days]'), function (li) {
      var at = +li.getAttribute('data-days'), done = !plan && days >= at, on = !plan && st.days === at, w = M.addDays(d, Math.floor(at));
      li.className = on ? 'on' : done ? 'done' : ''; li.querySelector('small').textContent = at < 1 ? '' : done && !on ? '' : on ? '지금 여기' : md(w, t) + '부터';
    });
  }
  function save() { if (keep) try { if (keep.checked) localStorage.setItem(KEY, JSON.stringify({ m: mode.value, d: date.value, c: per.value, p: price.value })); else localStorage.removeItem(KEY); } catch (e) { /* 무시 */ } }
  if (keep) try { var s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && pick(s.d)) { mode.value = s.m === 'plan' ? 'plan' : 'done'; date.value = s.d; per.value = s.c; price.value = s.p; keep.checked = true; if (mode.value === 'plan' && M.diffDays(pick(s.d), now()) >= 0) mode.value = 'done'; } } catch (e) { /* 무시 */ }
  if (!keep || !keep.checked) date.value = iso(mode.value === 'plan' ? later() : M.addDays(now(), -N));
  var held = true;   /* 처음 한 번은 버튼 모양만 맞춘다 */
  mode.addEventListener('change', function () { if (!held) date.value = iso(mode.value === 'plan' ? later() : M.addDays(now(), -N)); draw(); });
  [date, per, price, keep].forEach(function (x) { if (x) { x.addEventListener('input', draw); x.addEventListener('change', draw); } });
  f.addEventListener('submit', function (e) { e.preventDefault(); draw(); });
  mode.dispatchEvent(new Event('change')); held = false;
})();
