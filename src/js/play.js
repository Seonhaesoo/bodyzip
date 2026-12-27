/* /reaction/ 반응속도 · /hearing/ 들리는 소리 높이. 결과는 저장하지도 보내지도 않는다 */
(function () {
  var q = function (s, r) { return (r || document).querySelector(s); };

  /* ---------- 반응속도 ---------- 초록이 화면에 그려진 때부터 잰다 */
  var R = q('[data-react]');
  if (R) (function () {
    var pad = q('[data-pad]', R), tx = q('b', pad), sm = q('small', pad), res = q('.res', R), dots = R.querySelectorAll('.rx-d span'), st = 'idle', t0 = 0, tm = 0, ts = [];
    function set(s, a, b) { st = s; pad.className = 'rx ' + s; tx.textContent = a; sm.textContent = b; }
    function wait() { set('wait', '기다리세요', '초록이 되면 바로 누르세요'); clearTimeout(tm); tm = setTimeout(function () { set('go', '지금!', '누르세요'); t0 = 0; requestAnimationFrame(function () { requestAnimationFrame(function (t) { if (st === 'go') t0 = t; }); }); }, 1500 + Math.random() * 2500); }
    function drawDots() { [].forEach.call(dots, function (d, i) { d.textContent = ts[i] ? ts[i] : i + 1; d.className = ts[i] ? 'on' : ''; }); }
    function hit(now) {
      if (st === 'idle' || st === 'next' || st === 'early') { wait(); return; }
      if (st === 'done') { ts = []; drawDots(); res.hidden = true; wait(); return; }
      if (st === 'wait') { clearTimeout(tm); set('early', '너무 빨랐어요', '누르면 이번 것만 다시 해요'); return; }
      if (st !== 'go') return;
      var ms = Math.round(now - t0); if (!t0 || ms < 60) { set('early', '너무 빨랐어요', '누르면 이번 것만 다시 해요'); return; }
      ts.push(ms); drawDots();
      if (ts.length < 5) { set('next', ms + 'ms', '누르면 다음 (' + ts.length + '/5)'); return; }
      var avg = Math.round(ts.reduce(function (a, b) { return a + b; }, 0) / 5), best = Math.min.apply(null, ts);
      set('done', ms + 'ms', '다섯 번 끝! 누르면 처음부터'); res.hidden = false;
      q('[data-out="avg"]', R).textContent = (avg / 1000).toFixed(2); q('[data-out="say"]', R).textContent = '가장 빠를 때 ' + (best / 1000).toFixed(2) + '초였어요. 시속 100km로 달리는 차는 이 사이 ' + (avg / 1000 * 100 / 3.6).toFixed(1) + 'm를 가요.';
    }
    pad.addEventListener('pointerdown', function (e) { if (e.button) return; hit(e.timeStamp || performance.now()); });
    pad.addEventListener('click', function (e) { if (e.detail === 0) hit(performance.now()); });
    document.addEventListener('visibilitychange', function () { if (document.hidden && (st === 'wait' || st === 'go')) { clearTimeout(tm); set('next', '멈췄어요', '누르면 이어서 해요'); } });
  })();

  /* ---------- 들리는 소리 ---------- 작은 소리로만, 앞뒤를 부드럽게 */
  var H = q('[data-hear]');
  if (H) (function () {
    var HZ = [8000, 10000, 12000, 13000, 14000, 15000, 16000, 17000, 18000, 19000, 20000], i = -1, ac = null, osc = null, play = q('[data-play]', H), yes = q('[data-yes]', H), no = q('[data-no]', H), msg = q('[data-out="msg"]', H), res = q('.res', H), bar = q('.hz i', H), tag = q('[data-out="hz"]', H);
    function stop() { if (osc) { try { osc.g.gain.cancelScheduledValues(ac.currentTime); osc.g.gain.setTargetAtTime(0, ac.currentTime, 0.02); osc.o.stop(ac.currentTime + 0.15); } catch (e) { /* 이미 멈춤 */ } osc = null; } }
    function beep(hz) {
      var A = window.AudioContext || window.webkitAudioContext; if (!A) { msg.textContent = '이 브라우저에서는 소리를 낼 수 없어요.'; return; }
      ac = ac || new A(); if (ac.state === 'suspended') ac.resume(); stop();
      var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + 0.03; o.frequency.value = hz; o.type = 'sine';
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.12, t + 0.08); g.gain.setValueAtTime(0.12, t + 1.4); g.gain.linearRampToValueAtTime(0, t + 1.5);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 1.6); osc = { o: o, g: g };
    }
    function name(h) { return h.toLocaleString('ko-KR') + 'Hz'; }
    function show() {
      var h = i < 0 ? 1000 : HZ[i]; tag.textContent = name(h); bar.style.width = (i < 0 ? 0 : (i + 1) / HZ.length * 100) + '%'; yes.disabled = no.disabled = true;
      play.textContent = i < 0 ? '맞춤 소리 듣기' : '소리 듣기'; yes.textContent = i < 0 ? '편하게 들려요' : '들려요'; no.hidden = i < 0; msg.textContent = i < 0 ? '먼저 편하게 들릴 만큼만 소리를 맞추세요. 너무 키우지 마세요.' : '소리 크기는 그대로 두고 누르세요.';
    }
    function end(n) {
      stop(); H.classList.add('fin'); res.hidden = false; var h = n < 0 ? null : HZ[n];
      q('small', res).textContent = h ? '내가 들은 가장 높은 소리' : '이번에는';
      q('[data-out="top"]', H).textContent = h ? h.toLocaleString('ko-KR') : '8,000'; q('[data-out="unit"]', H).textContent = h ? 'Hz까지' : 'Hz부터 안 들렸어요';
      q('[data-out="say"]', H).textContent = h === null ? '이 기기가 높은 소리를 못 냈을 수도 있어요. 이어폰으로 바꿔 다시 해 보세요.' : h === 20000 ? '사람이 들을 수 있는 가장 높은 소리까지 들었어요.' : '말소리는 보통 250~4,000Hz예요. 다른 사람과 같은 기기로 견주어 보세요.';
    }
    play.addEventListener('click', function () { beep(i < 0 ? 1000 : HZ[i]); yes.disabled = no.disabled = false; });
    yes.addEventListener('click', function () { stop(); if (i === HZ.length - 1) { end(i); return; } i++; show(); });
    no.addEventListener('click', function () { end(i - 1); });
    q('[data-again]', H).addEventListener('click', function () { i = -1; H.classList.remove('fin'); res.hidden = true; show(); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); }); show();
  })();
})();
