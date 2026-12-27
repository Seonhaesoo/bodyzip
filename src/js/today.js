/* 오늘 담기 — 음식을 담아 하루 칼로리를 세는 장바구니. 이 기기(localStorage)에만 저장 */
(function () {
  var M = window.Bodyzip, G = window.BODYZIP_GRID || {};
  var KEY = 'bz.today', PROF = 'bz.profile';
  function todayKey() { var t = new Date(Date.now() + 9 * 3600e3); return t.toISOString().slice(0, 10); }
  function read(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var LOG = 'bz.today.log';
  /* 날이 바뀌면 어제 합계만 남긴다(최근 14일) */
  function load() {
    var d = read(KEY, null);
    if (d && d.date !== todayKey() && d.items && d.items.length) { var g = read(LOG, {}); g[d.date] = d.items.reduce(function (a, x) { return a + (+x.k || 0); }, 0); Object.keys(g).sort().slice(0, -14).forEach(function (k) { delete g[k]; }); write(LOG, g); write(KEY, { date: todayKey(), items: [] }); }
    if (!d || d.date !== todayKey()) d = { date: todayKey(), items: [] };
    return d;
  }
  function save(d) { write(KEY, d); }

  /* 음식·운동 페이지의 담기 버튼 */
  Array.prototype.forEach.call(document.querySelectorAll('[data-add]'), function (btn) {
    btn.addEventListener('click', function () {
      var d = load();
      var kc = +btn.getAttribute('data-kcal'); if (!isFinite(kc)) return;
      d.items.push({ n: btn.getAttribute('data-name'), k: kc, s: btn.getAttribute('data-add') });
      save(d);
      var t = btn.textContent; btn.textContent = btn.className === 'ff-a' ? '✓' : '담았어요 (' + d.items.length + '개)'; if (btn.className === 'ff-a') { var l = document.querySelector('.ff-s a'); if (l) l.textContent = '오늘 먹은 것 ' + d.items.length + '개 보기 →'; }
      setTimeout(function () { btn.textContent = t; }, 1600);
    });
  });

  var box = document.querySelector('[data-live="today"]');
  if (!box || !M) return;
  var num = M.num;
  var tbody = box.querySelector('[data-out="rows"]');
  function out(k, v) { var e = box.querySelector('[data-out="' + k + '"]'); if (e) e.textContent = v; }
  function profile() {
    var p = read(PROF, {});
    ['sex', 'age', 'h', 'w', 'act'].forEach(function (k) {
      var el = box.querySelector('[data-k="' + k + '"]');
      if (el && p[k] != null && p[k] !== '') el.value = p[k];
    });
  }
  function saveProfile() {
    var p = {};
    ['sex', 'age', 'h', 'w', 'act'].forEach(function (k) { var el = box.querySelector('[data-k="' + k + '"]'); if (el) p[k] = el.value; });
    write(PROF, p);
  }
  function tdee() {
    var sex = (box.querySelector('[data-k="sex"]') || {}).value || 'm';
    var age = parseFloat((box.querySelector('[data-k="age"]') || {}).value) || 30;
    var h = parseFloat((box.querySelector('[data-k="h"]') || {}).value) || 170;
    var w = parseFloat((box.querySelector('[data-k="w"]') || {}).value) || 65;
    var act = (box.querySelector('[data-k="act"]') || {}).value || 'light';
    var b = M.bmr(sex, h, w, age);
    return { bmr: b, tdee: M.tdee(b, act) };
  }
  function esc(x) { return String(x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function add(n, k, slug) { var d = load(); d.items.push({ n: n, k: k, s: slug || '' }); save(d); render(); }
  function render() {
    var d = load(), t = tdee(), total = d.items.reduce(function (a, x) { return a + (+x.k || 0); }, 0), left = Math.round(t.tdee - total), v = function (k) { return (box.querySelector('[data-k="' + k + '"]') || {}).value || ''; };
    out('total', num(total));
    out('left', !total ? '하루에 ' + num(t.tdee) + 'kcal쯤 필요해요.' : left >= 0 ? '하루 ' + num(t.tdee) + 'kcal까지 ' + num(left) + ' 남았어요.' : '하루 ' + num(t.tdee) + 'kcal보다 ' + num(-left) + ' 더 먹었어요. 걸으면 ' + M.minutesFor(-left, 3.0, parseFloat(v('w')) || 65) + '분이에요.');
    out('me', (v('sex') === 'f' ? '여자' : '남자') + ' ' + v('age') + '세 · ' + v('h') + 'cm · ' + v('w') + 'kg');
    var bar = box.querySelector('[data-out="bar"]');
    if (bar) { var r = Math.min(1, total / t.tdee); bar.style.width = (r * 100).toFixed(1) + '%'; bar.className = 'today-fill' + (total > t.tdee ? ' over' : ''); }
    /* 같은 음식은 한 줄로 묶는다 */
    var L = [], at = {}; d.items.forEach(function (x) { var k = x.n + '|' + x.k; if (at[k] == null) { at[k] = L.length; L.push({ n: x.n, k: +x.k || 0, s: x.s, c: 0 }); } L[at[k]].c++; });
    tbody.innerHTML = L.map(function (x, i) { var n = esc(x.n); return '<div><span>' + (x.s ? '<a href="/food/' + esc(x.s) + '/">' + n + '</a>' : n) + '<small>' + num(x.k * x.c) + 'kcal</small></span><button type="button" data-less="' + i + '" aria-label="' + n + ' 하나 빼기">−</button><b>' + x.c + '</b><button type="button" data-more="' + i + '" aria-label="' + n + ' 하나 더하기">+</button></div>'; }).join('') + (L.length ? '<button type="button" class="lnk" data-act="clear">오늘 담은 것 모두 비우기</button>' : '');
    tbody.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return; var m = b.getAttribute('data-more'), l = b.getAttribute('data-less');
      if (m != null) add(L[+m].n, L[+m].k, L[+m].s);
      else if (l != null) { var d2 = load(); for (var i = d2.items.length - 1; i >= 0; i--) if (d2.items[i].n === L[+l].n && +d2.items[i].k === L[+l].k) { d2.items.splice(i, 1); break; } save(d2); render(); }
      else if (confirm('오늘 담은 것을 모두 비울까요?')) { save({ date: todayKey(), items: [] }); render(); }
    };
    var g = read(LOG, {}), ks = Object.keys(g).sort().slice(-7), h = box.querySelector('[data-out="hist"]');
    h.hidden = !ks.length;
    h.innerHTML = ks.length ? '<b>지난 기록</b>' + ks.map(function (k) { var p = k.split('-'); return '<p><span>' + +p[1] + '월 ' + +p[2] + '일</span><i><u style="width:' + Math.min(100, g[k] / t.tdee * 100).toFixed(0) + '%"' + (g[k] > t.tdee ? ' class="over"' : '') + '></u></i><em>' + num(g[k]) + '</em></p>'; }).join('') + '<button type="button" class="lnk" data-act="unlog">지난 기록 지우기</button>' : '';
    var u = h.querySelector('[data-act="unlog"]'); if (u) u.onclick = function () { if (confirm('지난 기록을 지울까요?')) { try { localStorage.removeItem(LOG); } catch (e) {} render(); } };
  }
  /* 음식 찾아 담기 */
  var q = box.querySelector('[data-k="q"]'), sug = box.querySelector('[data-out="sug"]'), first = sug.innerHTML, own = box.querySelector('[data-own]');
  function search() {
    var t = (q.value || '').trim().toLowerCase().replace(/\s+/g, '');
    if (!t || !G.foods) { sug.innerHTML = first; return; }
    var hit = G.foods.filter(function (f) { return (f.ks || []).some(function (k) { return k.replace(/\s+/g, '').indexOf(t) >= 0; }) || f.name.toLowerCase().replace(/\s+/g, '').indexOf(t) >= 0; }).slice(0, 10);
    sug.innerHTML = hit.map(function (f) { return '<button type="button" data-pick="' + f.slug + '" data-name="' + esc(f.name) + '">' + esc(f.name) + ' <i>' + num((G.kcal || {})[f.slug]) + '</i></button>'; }).join('') || '<button type="button" data-none>찾는 음식이 없어요. 직접 넣기</button>';
  }
  sug.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-none')) { own.open = true; box.querySelector('[data-own-n]').value = q.value.trim(); box.querySelector('[data-own-k]').focus(); return; }
    var k = (G.kcal || {})[b.getAttribute('data-pick')]; if (k == null) return;
    add(b.getAttribute('data-name'), k, b.getAttribute('data-pick')); b.classList.add('ok'); setTimeout(function () { b.classList.remove('ok'); }, 700);
    if (q.value) { q.value = ''; setTimeout(search, 700); }
  });
  function addOwn() { var n = box.querySelector('[data-own-n]'), k = box.querySelector('[data-own-k]'), c = Math.round(parseFloat(k.value.replace(/,/g, ''))); if (!(c > 0 && c <= 10000)) { k.focus(); return; } add(n.value.trim() || '직접 넣은 음식', c); n.value = ''; k.value = ''; }
  box.querySelector('[data-act="own"]').addEventListener('click', addOwn);
  q.addEventListener('input', search);
  box.addEventListener('submit', function (e) { e.preventDefault(); if (document.activeElement && document.activeElement.hasAttribute('data-own-k')) addOwn(); else search(); });
  /* 넣어 둔 기준을 먼저 채우고 나서 듣는다 — 열기만 해도 저장되지 않게 */
  profile(); Array.prototype.forEach.call(box.querySelectorAll('select[data-seg]'), function (x) { x.dispatchEvent(new Event('change')); }); render();
  Array.prototype.forEach.call(box.querySelectorAll('[data-k]:not([data-k="q"])'), function (el) { ['input', 'change'].forEach(function (ev) { el.addEventListener(ev, function () { saveProfile(); render(); }); }); });
})();
