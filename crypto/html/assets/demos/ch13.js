// Chapter 13 Interactive Labs: Interactive LFSR Circuit & Stream Reuse Visual
(function(){
  // --- LAB 1: Interactive 5-bit LFSR Circuit ---
  var lfsrCanvas = document.getElementById('l131-canvas');
  if (lfsrCanvas) {
    // 5-bit LFSR: state[0..4], taps on bit indices (default x^5 + x^2 + 1 -> taps at idx 1 and 4 -> period 31!)
    var taps = [false, true, false, false, true]; // 1-based positions 1..5 -> idx 4 is always rightmost
    var state = [1, 0, 1, 1, 0];
    var history = [];
    var tapBox = document.getElementById('l131-taps'), out1 = document.getElementById('l131-out');

    function calcPeriod(tArr){
      var s = [1, 0, 0, 0, 0], seen = {}, steps = 0;
      while (steps < 64) {
        var key = s.join('');
        if (seen[key] !== undefined) return steps - seen[key];
        seen[key] = steps;
        var fb = 0;
        for (var i = 0; i < 5; i++) if (tArr[i]) fb ^= s[i];
        s = [fb, s[0], s[1], s[2], s[3]];
        steps++;
      }
      return steps;
    }

    function renderTaps(){
      var h = '';
      for (var i = 0; i < 5; i++) {
        h += '<button class="bit-btn ' + (taps[i] ? 'one' : '') + '" data-i="' + i + '" style="width:48px">' + (taps[i] ? 'ON' : 'OFF') + '<small>x^' + (i + 1) + '</small></button>';
      }
      tapBox.innerHTML = h;
      tapBox.querySelectorAll('button').forEach(function(btn){
        btn.addEventListener('click', function(){
          var idx = +btn.getAttribute('data-i');
          taps[idx] = !taps[idx];
          if (!taps.some(Boolean)) taps[4] = true;
          history = []; state = [1, 0, 1, 1, 0];
          renderTaps(); drawLFSR();
        });
      });
    }

    function drawLFSR(){
      var ctx = CV.setupCanvas(lfsrCanvas, 640, 230);
      var bg = CV.css('--surface2'), ink = CV.css('--ink'), muted = CV.css('--muted'), line = CV.css('--line');
      var acc = CV.css('--accent'), amb = CV.css('--amber'), vio = CV.css('--violet');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, 640, 230);

      var bx = [95, 195, 295, 395, 495], by = 78;
      // Feedback line
      ctx.beginPath(); ctx.moveTo(525, 32); ctx.lineTo(48, 32); ctx.lineTo(48, 102); ctx.lineTo(95, 102);
      ctx.strokeStyle = amb; ctx.lineWidth = 2.2; ctx.stroke();

      var fb = 0;
      for (var i = 0; i < 5; i++) {
        if (taps[i]) fb ^= state[i];
        // Box
        ctx.fillStyle = state[i] ? CV.css('--accent-soft') : CV.css('--surface');
        ctx.strokeStyle = taps[i] ? amb : acc; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(bx[i], by, 60, 48, 10); ctx.fill(); ctx.stroke();
        ctx.fillStyle = ink; ctx.font = '800 20px ' + CV.css('--mono');
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(String(state[i]), bx[i] + 30, by + 24);
        ctx.fillStyle = muted; ctx.font = '600 11px ' + CV.css('--mono');
        ctx.fillText('s' + (i + 1), bx[i] + 30, by + 62);

        if (i < 4) {
          ctx.beginPath(); ctx.moveTo(bx[i] + 60, by + 24); ctx.lineTo(bx[i + 1], by + 24);
          ctx.strokeStyle = line; ctx.lineWidth = 2; ctx.stroke();
        }
        if (taps[i]) {
          ctx.beginPath(); ctx.moveTo(bx[i] + 30, by); ctx.lineTo(bx[i] + 30, 32);
          ctx.strokeStyle = amb; ctx.lineWidth = 2.2; ctx.stroke();
          ctx.beginPath(); ctx.arc(bx[i] + 30, 32, 8, 0, Math.PI * 2);
          ctx.fillStyle = amb; ctx.fill();
          ctx.fillStyle = '#000'; ctx.font = '800 12px ' + CV.css('--mono');
          ctx.fillText('⊕', bx[i] + 30, 33);
        }
      }

      ctx.fillStyle = amb; ctx.font = '700 12px ' + CV.css('--mono'); ctx.textAlign = 'left';
      ctx.fillText('次の入力 (Feedback) = ' + fb, 20, 18);

      // Output waveform
      ctx.fillStyle = muted; ctx.font = '600 11px ' + CV.css('--sans');
      ctx.fillText('出力ビット列（最新32bit）:', 24, 162);
      var show = history.slice(-32);
      for (var k = 0; k < show.length; k++) {
        var wx = 24 + k * 18.5, wy = show[k] ? 178 : 204;
        ctx.fillStyle = show[k] ? acc : line;
        ctx.fillRect(wx, wy, 14, show[k] ? 32 : 6);
      }

      var per = calcPeriod(taps);
      var isM = per === 31;
      out1.innerHTML = '現在の周期: <b>' + per + ' / 31</b> ' +
        (isM ? '<span class="ok">★ 最長周期の M系列（原始多項式）！</span>' : '<span class="am">（原始多項式でないため周期が短くなっています。例: x² と x⁵ をONにすると周期31！）</span>') +
        '<br>出力ストリーム: <code>' + (history.length ? history.slice(-36).join('') : '「1ステップ」または「31回回す」を押してください') + '</code>';
    }

    function stepOnce(){
      var outBit = state[4];
      var fb = 0;
      for (var i = 0; i < 5; i++) if (taps[i]) fb ^= state[i];
      history.push(outBit);
      state = [fb, state[0], state[1], state[2], state[3]];
      drawLFSR();
    }

    document.getElementById('l131-step').addEventListener('click', stepOnce);
    document.getElementById('l131-run').addEventListener('click', function(){ for (var k = 0; k < 31; k++) stepOnce(); });
    document.getElementById('l131-reset').addEventListener('click', function(){ history = []; state = [1,0,1,1,0]; drawLFSR(); });
    window.addEventListener('cv-theme-change', drawLFSR);
    renderTaps(); drawLFSR();
  }

  // --- LAB 2: Why Keystream Reuse Breaks Stream Ciphers (C1 ⊕ C2 = M1 ⊕ M2) ---
  var l2Out = document.getElementById('l132-out');
  if (l2Out) {
    var m1El = document.getElementById('l132-m1'), m2El = document.getElementById('l132-m2');
    var keyBytes = [0xA5, 0x3C, 0x91, 0x6E, 0x4B, 0xF2, 0x18, 0xC7];

    function updReuse(){
      var s1 = (m1El.value || 'HELLO').padEnd(6, ' ').slice(0, 6);
      var s2 = (m2El.value || 'WORLD').padEnd(6, ' ').slice(0, 6);
      var c1 = [], c2 = [], x12 = [], mx = [];
      for (var i = 0; i < 6; i++) {
        var b1 = s1.charCodeAt(i), b2 = s2.charCodeAt(i), k = keyBytes[i];
        c1.push(b1 ^ k); c2.push(b2 ^ k);
        x12.push((b1 ^ k) ^ (b2 ^ k));
        mx.push(b1 ^ b2);
      }
      var hex = function(arr){ return arr.map(CV.hex2).join(' '); };
      l2Out.innerHTML =
        '暗号文1 C₁ = M₁ ⊕ K : <code>' + hex(c1) + '</code><br>' +
        '暗号文2 C₂ = M₂ ⊕ K : <code>' + hex(c2) + '</code><br>' +
        '<span class="warn">C₁ ⊕ C₂</span> = <code>' + hex(x12) + '</code>  ← 鍵 K が完全に消滅して <b>M₁ ⊕ M₂</b> (<code>' + hex(mx) + '</code>) と一致！<br>' +
        'もし M₁ が分かれば <code>C₁ ⊕ C₂ ⊕ M₁</code> で M₂ = <span class="hi">"' + s2.trim() + '"</span> が鍵なしで丸見えになります。だからストリーム暗号は<strong>Nonce（毎回違う初期値）</strong>が必須です！';
    }
    m1El.addEventListener('input', updReuse);
    m2El.addEventListener('input', updReuse);
    updReuse();
  }
})();
