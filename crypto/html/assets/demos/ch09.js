// Chapter 09 Interactive Labs: CRC Sender/Receiver & Animated LFSR Hardware Circuit
(function(){
  // --- LAB 1: CRC End-to-End & Burst Error Tester ---
  var l1Out = document.getElementById('l91-out');
  if (l1Out) {
    var msgEl = document.getElementById('l91-msg'), genEl = document.getElementById('l91-gen'), txBox = document.getElementById('l91-tx');
    var errBits = [];

    function crcRem(bitsArr, genInt){
      var deg = CV.polyDeg(genInt);
      var reg = 0;
      for (var i = 0; i < bitsArr.length; i++) {
        reg = (reg << 1) | bitsArr[i];
        if ((reg >> deg) & 1) reg ^= genInt;
      }
      return reg;
    }

    function upd(){
      var raw = (msgEl.value.replace(/[^01]/g, '') || '11010011').slice(0, 12);
      var gen = parseInt(genEl.value, 2);
      var deg = CV.polyDeg(gen);
      var mBits = raw.split('').map(Number);
      var padded = mBits.concat(new Array(deg).fill(0));
      var rem = crcRem(padded, gen);
      var remBits = rem.toString(2).padStart(deg, '0').split('').map(Number);
      var frame = mBits.concat(remBits);

      if (errBits.length !== frame.length) errBits = new Array(frame.length).fill(0);
      var rx = frame.map(function(b, i){ return b ^ errBits[i]; });
      var rxRem = crcRem(rx, gen);

      var html = '';
      rx.forEach(function(b, i){
        var isCrc = i >= mBits.length;
        html += '<button class="bit-btn ' + (errBits[i] ? 'err' : (b ? 'one' : '')) + (isCrc ? ' parity' : '') + '" data-i="' + i + '">' + b + '<small>' + (isCrc ? 'CRC' : 'd' + (i + 1)) + '</small></button>';
      });
      txBox.innerHTML = html;
      txBox.querySelectorAll('button').forEach(function(btn){
        btn.addEventListener('click', function(){
          errBits[+btn.getAttribute('data-i')] ^= 1;
          upd();
        });
      });

      var nErr = errBits.reduce(function(a, b){ return a + b; }, 0);
      l1Out.innerHTML =
        '生成多項式 G(x) = <b>' + CV.polyStr(gen) + '</b>（次数 r = ' + deg + '）<br>' +
        '送信フレーム: <code>' + mBits.join('') + '</code> + CRC <span class="hi">' + remBits.join('') + '</span><br>' +
        '受信側の割り算の余り: <code>' + rxRem.toString(2).padStart(deg, '0') + '</code> → ' +
        (rxRem === 0
          ? (nErr === 0 ? '<span class="ok">✓ 余り 0（正常受信）</span>' : '<span class="warn">⚠ 余り 0！（誤り多項式がたまたま G(x) の倍数になり見逃し発生）</span>')
          : '<span class="ok">✓ 誤りを検出！（余り ≠ 0 → 再送要求）</span>');
    }

    msgEl.addEventListener('input', function(){ errBits = []; upd(); });
    genEl.addEventListener('change', function(){ errBits = []; upd(); });
    document.getElementById('l91-burst').addEventListener('click', function(){
      var gen = parseInt(genEl.value, 2), deg = CV.polyDeg(gen);
      errBits = errBits.map(function(){ return 0; });
      for (var k = 1; k < Math.min(1 + deg, errBits.length); k++) errBits[k] = 1;
      upd();
    });
    document.getElementById('l91-clear').addEventListener('click', function(){ errBits = errBits.map(function(){return 0;}); upd(); });
    upd();
  }

  // --- LAB 2: Hardware LFSR CRC Shift Register Animator (G(x) = x^4 + x + 1) ---
  var regSvg = document.getElementById('l92-svg');
  if (regSvg) {
    // 4-bit shift register for CRC-4 (x^4 + x + 1): taps at bit 0 and bit 1
    var stream = [1, 1, 0, 1, 0, 0, 1, 1, 0, 0, 0, 0]; // 8-bit data + 4 zeros
    var step = 0;
    var reg = [0, 0, 0, 0]; // r0, r1, r2, r3 (r3 is MSB out)

    function drawCircuit(){
      var inBit = step < stream.length ? stream[step] : null;
      var fb = inBit !== null ? (reg[3] ^ inBit) : 0;

      var s = '';
      // Input stream ribbon
      s += '<text x="20" y="28" fill="var(--muted)" font-size="12" font-weight="700">入力ビット列（データ8bit + 0000）:</text>';
      stream.forEach(function(b, i){
        var x = 230 + i * 32;
        var col = i < step ? 'var(--faint)' : (i === step ? 'var(--amber)' : 'var(--ink)');
        var bg = i === step ? 'var(--amber-soft)' : 'var(--surface)';
        s += '<rect x="' + x + '" y="10" width="26" height="26" rx="6" fill="' + bg + '" stroke="' + (i === step ? 'var(--amber)' : 'var(--line)') + '"/>';
        s += '<text x="' + (x + 13) + '" y="28" text-anchor="middle" fill="' + col + '" font-family="var(--mono)" font-weight="800" font-size="13">' + b + '</text>';
      });

      // Shift register boxes r0, r1, r2, r3
      var bx = [130, 275, 410, 535], by = 115;
      // Feedback bus line
      var fbCol = fb ? 'var(--amber)' : 'var(--line)';
      s += '<path d="M620,140 H660 V200 H75 V140 H130" fill="none" stroke="' + fbCol + '" stroke-width="' + (fb ? 3 : 1.6) + '"/>';
      s += '<path d="M235,200 V152" fill="none" stroke="' + fbCol + '" stroke-width="' + (fb ? 3 : 1.6) + '"/>';

      // Connections between boxes
      s += '<line x1="190" y1="140" x2="220" y2="140" stroke="var(--accent)" stroke-width="2"/>';
      s += '<line x1="250" y1="140" x2="275" y2="140" stroke="var(--accent)" stroke-width="2"/>';
      s += '<line x1="335" y1="140" x2="410" y2="140" stroke="var(--accent)" stroke-width="2"/>';
      s += '<line x1="470" y1="140" x2="535" y2="140" stroke="var(--accent)" stroke-width="2"/>';
      s += '<line x1="595" y1="140" x2="620" y2="140" stroke="var(--accent)" stroke-width="2"/>';

      // Input arrow into right XOR
      s += '<line x1="635" y1="70" x2="635" y2="124" stroke="var(--amber)" stroke-width="2"/>';
      s += '<text x="635" y="60" text-anchor="middle" fill="var(--amber)" font-family="var(--mono)" font-size="12" font-weight="800">IN=' + (inBit === null ? '終' : inBit) + '</text>';

      // XOR gates at tap x^1 (x=235) and output (x=635)
      [[235, 140], [635, 140]].forEach(function(pt){
        s += '<circle cx="' + pt[0] + '" cy="' + pt[1] + '" r="14" fill="var(--surface)" stroke="var(--amber)" stroke-width="2"/>';
        s += '<text x="' + pt[0] + '" y="' + (pt[1] + 5) + '" text-anchor="middle" fill="var(--amber)" font-weight="800" font-size="16">⊕</text>';
      });

      // Boxes
      for (var k = 0; k < 4; k++) {
        s += '<rect x="' + bx[k] + '" y="' + by + '" width="60" height="50" rx="10" fill="' + (reg[k] ? 'var(--accent-soft)' : 'var(--surface)') + '" stroke="var(--accent)" stroke-width="2"/>';
        s += '<text x="' + (bx[k] + 30) + '" y="' + (by + 30) + '" text-anchor="middle" fill="var(--ink)" font-family="var(--mono)" font-size="20" font-weight="800">' + reg[k] + '</text>';
        s += '<text x="' + (bx[k] + 30) + '" y="' + (by - 8) + '" text-anchor="middle" fill="var(--muted)" font-family="var(--mono)" font-size="11">r' + k + ' (x^' + k + ')</text>';
      }

      s += '<text x="360" y="224" text-anchor="middle" fill="var(--muted)" font-family="var(--mono)" font-size="12">帰還線（Feedback）= r3 ⊕ IN = ' + (inBit === null ? '—' : fb) + '  ／  回路は G(x) = x⁴ + x + 1 のハードウェア実装</text>';
      regSvg.innerHTML = s;

      var crcStr = '' + reg[3] + reg[2] + reg[1] + reg[0];
      document.getElementById('l92-out').innerHTML =
        'クロック: <b>' + step + ' / ' + stream.length + '</b> ／ 現在のレジスタ (r3 r2 r1 r0) = <span class="hi">' + crcStr + '</span>' +
        (step === stream.length ? ' → <span class="ok">★ 12クロック完了！この 4ビットがそのまま CRC-4 です！</span>' : '');
    }

    function tick(){
      if (step >= stream.length) return;
      var inBit = stream[step];
      var fb = reg[3] ^ inBit;
      reg = [fb, reg[0] ^ fb, reg[1], reg[2]];
      step++;
      drawCircuit();
    }

    document.getElementById('l92-step').addEventListener('click', tick);
    document.getElementById('l92-all').addEventListener('click', function(){ while (step < stream.length) tick(); });
    document.getElementById('l92-reset').addEventListener('click', function(){ step = 0; reg = [0,0,0,0]; drawCircuit(); });
    drawCircuit();
  }
})();
