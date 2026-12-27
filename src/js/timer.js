/* /timer/ 타바타·인터벌 타이머 — 시계는 performance.now 로 재서 화면이 멈칫해도 밀리지 않는다. 저장·전송 없음 */
(function () {
  var f = document.querySelector('[data-timer]'); if (!f) return;
  var q = function (s) { return f.querySelector(s); }, face = q('.tmr'), num = q('[data-out="num"]'), lab = q('[data-out="lab"]'), rnd = q('[data-out="rnd"]'), bar = q('.tmr i'), go = q('[data-go]'), rst = q('[data-rst]'), tot = q('[data-out="tot"]'), snd = q('[data-k="snd"]');
  var ac = null, plan = [], total = 0, at = 0, t0 = 0, run = false, said = '', raf = 0, lock = null, every = 0;
  function v(k, lo, hi) { var n = Math.round(Number(String(q('[data-k="' + k + '"]').value).normalize('NFKC').replace(/[^\d.]/g, ''))); return isFinite(n) && n >= lo && n <= hi ? n : null; }
  function clock(s) { s = Math.ceil(s - 1e-6); return s >= 60 ? Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2) : String(s); }
  function long(s) { var m = Math.floor(s / 60), r = s % 60; return (m ? m + '분' : '') + (m && r ? ' ' : '') + (r || !m ? r + '초' : ''); }
  function build() {
    var w = v('work', 1, 3600), r = v('rest', 0, 3600), n = v('n', 1, 100); plan = []; total = 0; at = 0; run = false; said = '';
    if (w === null || r === null || n === null) { tot.textContent = '운동과 쉬기는 초로, 횟수는 1~100으로 넣어 주세요.'; go.disabled = true; return; }
    go.disabled = false; plan.push({ k: 'ready', s: 5, a: 0, r: 1 }); total = 5;
    for (var i = 1; i <= n; i++) { plan.push({ k: 'work', s: w, a: total, r: i }); total += w; if (r && i < n) { plan.push({ k: 'rest', s: r, a: total, r: i }); total += r; } }
    tot.textContent = '모두 ' + long(total - 5) + ' · 시작을 누르면 5초 뒤에 시작해요'; paint();
  }
  function beep(hz, len) {
    if (!ac || !snd.checked) return; var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
    o.frequency.value = hz; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.25, t + 0.01); g.gain.setValueAtTime(0.25, t + len - 0.03); g.gain.linearRampToValueAtTime(0, t + len); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + len + 0.02);
  }
  function now() { return run ? at + (performance.now() - t0) / 1000 : at; }
  function paint() {
    var x = now(), n = v('n', 1, 100);
    if (!plan.length) return;
    if (x >= total) { if (run) { beep(1320, 0.6); done(); } face.className = 'tmr end'; lab.textContent = '끝났어요'; num.textContent = '잘했어요'; rnd.textContent = n + '번을 다 했어요'; bar.style.width = '100%'; return; }
    var p = plan[0]; for (var i = 0; i < plan.length; i++) if (x >= plan[i].a) p = plan[i];
    var left = p.s - (x - p.a), sec = Math.ceil(left - 1e-6), key = p.a + ':' + sec;
    face.className = 'tmr ' + p.k; lab.textContent = { ready: '준비', work: '운동', rest: '쉬기' }[p.k]; num.textContent = clock(left); rnd.textContent = p.r + ' / ' + n + '번'; bar.style.width = Math.min(100, (x - p.a) / p.s * 100) + '%';
    if (run && key !== said) { if (sec === p.s && p.k !== 'ready') beep(p.k === 'work' ? 1320 : 660, 0.45); else if (sec <= 3) beep(880, 0.12); said = key; }
  }
  function loop() { paint(); if (run) raf = requestAnimationFrame(loop); }
  function wake(on) { try { if (on && navigator.wakeLock) navigator.wakeLock.request('screen').then(function (l) { if (run) lock = l; else l.release(); }, function () {}); else if (lock) { lock.release(); lock = null; } } catch (e) { /* 무시 */ } }
  function done() { at = total; run = false; clearInterval(every); go.textContent = '다시 시작'; wake(false); f.classList.remove('on'); }
  function start() {
    var A = window.AudioContext || window.webkitAudioContext; if (A && !ac) ac = new A(); if (ac && ac.state === 'suspended') ac.resume();
    if (at >= total) { at = 0; said = ''; } t0 = performance.now(); run = true; go.textContent = '잠깐 멈춤'; f.classList.add('on'); wake(true); clearInterval(every); every = setInterval(paint, 250); loop();   /* 화면이 뒤로 가도 소리는 난다 */
  }
  function pause() { at = now(); run = false; clearInterval(every); cancelAnimationFrame(raf); go.textContent = '이어서'; wake(false); f.classList.remove('on'); paint(); }
  function reset() { clearInterval(every); cancelAnimationFrame(raf); wake(false); f.classList.remove('on'); go.textContent = '시작'; build(); }
  go.addEventListener('click', function () { if (run) pause(); else start(); });
  rst.addEventListener('click', reset);
  function mark() { [].forEach.call(f.querySelectorAll('[data-p]'), function (b) { b.classList.toggle('on', b.getAttribute('data-p') === ['work', 'rest', 'n'].map(function (k) { return q('[data-k="' + k + '"]').value; }).join(',')); }); }
  [].forEach.call(f.querySelectorAll('[data-p]'), function (b) { b.addEventListener('click', function () { var x = b.getAttribute('data-p').split(','); ['work', 'rest', 'n'].forEach(function (k, i) { q('[data-k="' + k + '"]').value = x[i]; }); mark(); reset(); }); });
  ['work', 'rest', 'n'].forEach(function (k) { ['input', 'change'].forEach(function (e) { q('[data-k="' + k + '"]').addEventListener(e, function () { mark(); reset(); }); }); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && run) wake(true); });
  f.addEventListener('submit', function (e) { e.preventDefault(); }); mark(); build();
})();
