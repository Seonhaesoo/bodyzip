/* 바디집 — 회식 음주 표 카드: 사람별 술·양·몸무게 → 최고 농도, 0.03% 아래 시각, 완전 분해 시각. /alcohol/team/ 전용 */
(function () {
  var M = window.Bodyzip, box = document.querySelector('[data-live="team"]');
  if (!M || !box) return;
  var canvas = document.getElementById('card-canvas'), img = document.getElementById('card-img'), tbody = box.querySelector('[data-out="rows"]');
  var DR = {}; M.DRINKS.forEach(function (d) { DR[d.key] = d; });
  function rows() {
    var out = [];
    Array.prototype.forEach.call(box.querySelectorAll('[data-row]'), function (r) {
      var num = function (k) { return parseFloat(r.querySelector('[data-k="' + k + '"]').value) || 0; }, kg = num('kg'), g = 0, dr = [];
      if (r.hidden || !(kg >= 20 && kg <= 250)) return;
      [['soju', '소주 ', '병'], ['beer', '맥주 ', '잔'], ['makgeolli', '막걸리 ', '병']].forEach(function (d) { var n = Math.min(30, Math.max(0, num(d[0]))); if (n) { g += M.alcoholGrams(DR[d[0]].ml * n, DR[d[0]].abv); dr.push(d[1] + n + d[2]); } });
      if (!g) return;
      var name = (r.querySelector('[data-k="name"]').value || '').trim(), b = M.bac(g, kg, r.querySelector('[data-k="sex"]').value || 'm');
      out.push({ name: name || (out.length + 1) + '번', drink: dr.join(' + '), kg: kg, peak: b.peak, drive: b.driveHoursSlow, sober: b.soberHoursSlow, level: M.bacLevel(b.peak).split(' (')[0] });
    });
    return out;
  }
  /* 다음 날 오전 8:48 — [날, 시각] */
  function clock(base, hours) { var m = Math.round(base + hours * 60), d = Math.floor(m / 1440), t = m % 1440, h = Math.floor(t / 60); return [d > 1 ? '이틀 뒤' : d ? '다음 날' : '', (h < 6 ? '새벽 ' : h < 12 ? '오전 ' : h < 18 ? '오후 ' : '밤 ') + (h % 12 || (h ? 12 : 0)) + ':' + (t % 60 < 10 ? '0' : '') + (t % 60)]; }
  function esc(x) { return String(x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function endMin() { var v = box.querySelector('[data-k="end"]').value || '23:00'; var p = v.split(':').map(Number); return p[0] * 60 + p[1]; }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function draw(list, end) {
    var W = 1080, H = 1350; canvas.width = W; canvas.height = H;
    var c = canvas.getContext('2d');
    c.fillStyle = '#F6F1E8'; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#DED2BC'; c.lineWidth = 3; rr(c, 48, 48, W - 96, H - 96, 28); c.stroke();
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '500 36px "Noto Sans KR", sans-serif'; c.fillStyle = '#6B6259'; c.fillText('회식 다음 날, 술은 언제 깰까 · 마지막 잔 ' + (box.querySelector('[data-k="end"]').value || '23:00'), W / 2, 150);
    c.font = '700 64px "Gowun Batang", serif'; c.fillStyle = '#211C15'; c.fillText('우리 팀 혈중알코올농도', W / 2, 250);
    var top = 360, rowH = list.length > 6 ? 100 : 125, cols = [120, 505, 695, 885];
    c.font = '500 30px "Noto Sans KR", sans-serif'; c.fillStyle = '#8A948E';
    ['이름 · 마신 것', '최고 농도', '0.03% 아래', '다 깨는 때'].forEach(function (h, i) { c.textAlign = i === 0 ? 'left' : 'center'; c.fillText(h, cols[i], top); });
    c.strokeStyle = '#DED2BC'; c.lineWidth = 2; c.beginPath(); c.moveTo(120, top + 40); c.lineTo(W - 120, top + 40); c.stroke();
    list.slice(0, 8).forEach(function (r, i) {
      var y = top + 40 + rowH * (i + 0.55);
      c.textAlign = 'left'; c.font = '700 36px "Noto Sans KR", sans-serif'; c.fillStyle = '#211C15'; c.fillText(r.name, cols[0], y - 18);
      c.font = '400 25px "Noto Sans KR", sans-serif'; c.fillStyle = '#6B6259'; c.fillText(r.drink, cols[0], y + 24, 300);
      c.textAlign = 'center'; c.font = '600 40px "IBM Plex Mono", monospace'; c.fillStyle = r.peak >= 0.08 ? '#C96B3F' : r.peak >= 0.03 ? '#B8862D' : '#1F6F6B'; c.fillText(r.peak + '%', cols[1], y - 12);
      c.font = '400 26px "Noto Sans KR", sans-serif'; c.fillStyle = '#6B6259'; c.fillText(r.level, cols[1], y + 26);
      [r.drive > 0 ? clock(end, r.drive) : ['기준 아래여도', '운전 금지'], clock(end, r.sober)].forEach(function (t, k) { c.font = '400 26px "Noto Sans KR", sans-serif'; c.fillStyle = '#6B6259'; c.fillText(t[0], cols[2 + k], y - 24); c.font = '700 34px "Noto Sans KR", sans-serif'; c.fillStyle = '#211C15'; c.fillText(t[1], cols[2 + k], y + 14); });
      c.strokeStyle = '#EEE6D6'; c.beginPath(); c.moveTo(120, y + rowH / 2); c.lineTo(W - 120, y + rowH / 2); c.stroke();
    });
    c.textAlign = 'center'; c.font = '400 28px "Noto Sans KR", sans-serif'; c.fillStyle = '#8A948E';
    c.fillText('위드마크 공식 · 늦게 깨는 사람 기준 · 운전해도 된다는 뜻은 아니에요', W / 2, H - 150);
    c.fillText('bodyzip.com/alcohol/team/', W / 2, H - 96);
    img.src = canvas.toDataURL('image/png');
  }
  var timer = null;
  function render() {
    var list = rows(), end = endMin();
    if (tbody) tbody.innerHTML = list.map(function (r) { var d = clock(end, r.drive), z = clock(end, r.sober); return '<div class="tmr-i"><span><b>' + esc(r.name) + '</b><small>' + r.drink + '</small></span><strong>' + (r.drive > 0 ? (d.join(' ').trim() + '<i>까지 0.03% 넘음</i>') : '기준 아래여도 운전 금지') + '</strong><p>가장 높을 때 ' + r.peak + '% · ' + r.level + '<br>다 깨는 때 ' + z.join(' ').trim() + '</p></div>'; }).join('') || '<p class="c2-bad">몸무게와 마신 양을 넣으면 나와요.</p>';
    clearTimeout(timer); timer = setTimeout(function () { draw(list, end); }, 80);
  }
  var ready = (document.fonts && document.fonts.load) ? Promise.all([document.fonts.load('600 40px "IBM Plex Mono"'), document.fonts.load('700 60px "Gowun Batang"'), document.fonts.load('400 30px "Noto Sans KR"')]).catch(function () {}) : Promise.resolve();
  ready.then(function () { render(); setTimeout(render, 800); });
  Array.prototype.forEach.call(box.querySelectorAll('input, select'), function (el) { el.addEventListener('input', render); el.addEventListener('change', render); });
  var more = box.querySelector('[data-act="more"]');
  if (more) more.addEventListener('click', function () { var h = box.querySelector('[data-row][hidden]'); if (h) { h.hidden = false; h.querySelector('input').focus(); } more.hidden = !box.querySelector('[data-row][hidden]'); });
  box.addEventListener('submit', function (e) { e.preventDefault(); render(); });
  function blob(cb) { draw(rows(), endMin()); canvas.toBlob(function (b) { cb(b); }, 'image/png'); }
  var save = box.querySelector('[data-act="save"]'), share = box.querySelector('[data-act="share"]');
  if (save) save.addEventListener('click', function () { blob(function (b) { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = '회식 음주 표.png'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500); }); });
  if (share) {
    if (!(navigator.share && navigator.canShare)) share.hidden = true;
    else share.addEventListener('click', function () { blob(function (b) { var f = new File([b], 'team.png', { type: 'image/png' }); if (navigator.canShare({ files: [f] })) navigator.share({ files: [f], title: '회식 다음 날, 술은 언제 깰까', text: '우리 팀 혈중알코올농도 표 — bodyzip.com/alcohol/team/' }).catch(function () {}); }); });
  }
})();
