// Chapter 10 Interactive Labs: BCH Consecutive Roots Designer & (15,7) 2-bit Error Corrector
(function(){
  // GF(2^4) with primitive polynomial x^4 + x + 1 = 0b10011
  var expT = new Array(32), logT = new Array(16);
  var v = 1;
  for (var i = 0; i < 15; i++) {
    expT[i] = v; expT[i + 15] = v; logT[v] = i;
    v <<= 1; if (v & 16) v ^= 0b10011;
  }
  function gMul(a, b){ return (a === 0 || b === 0) ? 0 : expT[logT[a] + logT[b]]; }
  function gInv(a){ return a === 0 ? 0 : expT[15 - logT[a]]; }

  // --- LAB 1: BCH Consecutive Roots & Design Distance ---
  var rootBox = document.getElementById('l101-roots');
  if (rootBox) {
    var tSel = document.getElementById('l101-t'), out1 = document.getElementById('l101-out');
    function renderRoots(){
      var t = +tSel.value; // 1, 2, 3
      // Conjugate classes in GF(2^4): {1,2,4,8} -> M1, {3,6,12,9} -> M3, {5,10} -> M5
      var needed = [];
      for (var k = 1; k <= 2 * t; k++) needed.push(k);
      var usedM = [1];
      if (t >= 2) usedM.push(3);
      if (t >= 3) usedM.push(5);

      var allRoots = [];
      if (usedM.indexOf(1) !== -1) allRoots = allRoots.concat([1,2,4,8]);
      if (usedM.indexOf(3) !== -1) allRoots = allRoots.concat([3,6,12,9]);
      if (usedM.indexOf(5) !== -1) allRoots = allRoots.concat([5,10]);

      var html = '<div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center">';
      for (var e = 1; e <= 14; e++) {
        var isTarget = needed.indexOf(e) !== -1;
        var isRoot = allRoots.indexOf(e) !== -1;
        var bg = isTarget ? 'var(--accent-soft)' : (isRoot ? 'var(--violet-soft)' : 'var(--surface)');
        var bd = isTarget ? 'var(--accent)' : (isRoot ? 'var(--violet)' : 'var(--line)');
        html += '<div style="padding:.35rem .55rem;border-radius:8px;border:1.5px solid ' + bd + ';background:' + bg + ';font-family:var(--mono);font-size:.8rem;text-align:center"><b>α<sup>' + e + '</sup></b><br><small style="color:var(--muted)">' + (isTarget ? '指定根' : (isRoot ? '共役根' : '—')) + '</small></div>';
      }
      html += '</div>';
      rootBox.innerHTML = html;

      var degG = allRoots.length;
      var kBits = 15 - degG;
      var mNames = usedM.map(function(m){ return 'M_' + m + '(x)'; }).join(' × ');
      out1.innerHTML = '目標: <b>' + t + ' ビット誤り訂正</b> → 連続根 α<sup>1</sup>〜α<sup>' + (2 * t) + '</sup>（計 ' + (2 * t) + ' 個）を指定<br>' +
        '生成多項式 g(x) = <span class="vi">' + mNames + '</span>（次数 ' + degG + '） → <span class="hi">(15, ' + kBits + ') BCH符号</span>（BCH限界より最小距離 d ≥ ' + (2 * t + 1) + '）';
    }
    tSel.addEventListener('change', renderRoots);
    renderRoots();
  }

  // --- LAB 2: Real (15,7) 2-bit Error-Correcting BCH Decoder ---
  var bchBox = document.getElementById('l102-bits');
  if (bchBox) {
    // g(x) = (x^4+x+1)(x^4+x^3+x^2+x+1) = x^8 + x^7 + x^6 + x^4 + 1 = 0b111010001
    // Valid codeword: data = 1011001 -> multiply or take g(x) itself shifted
    var G_BCH = 0b111010001;
    var baseCW = CV.polyMul(0b1011001, G_BCH); // 15-bit valid codeword!
    var cwArr = [];
    for (var b = 14; b >= 0; b--) cwArr.push((baseCW >> b) & 1);
    var errArr = new Array(15).fill(0);

    function evalPoly(arr, alphaPow){
      var sum = 0;
      for (var i = 0; i < 15; i++) {
        var deg = 14 - i;
        if (arr[i]) sum ^= expT[(deg * alphaPow) % 15];
      }
      return sum;
    }

    function renderBCH(){
      var rx = cwArr.map(function(b, i){ return b ^ errArr[i]; });
      var html = '';
      rx.forEach(function(b, i){
        var deg = 14 - i;
        html += '<button class="bit-btn ' + (errArr[i] ? 'err' : (b ? 'one' : '')) + '" data-i="' + i + '" style="width:34px;height:40px">' + b + '<small>x' + deg + '</small></button>';
      });
      bchBox.innerHTML = html;
      bchBox.querySelectorAll('button').forEach(function(btn){
        btn.addEventListener('click', function(){
          errArr[+btn.getAttribute('data-i')] ^= 1;
          renderBCH();
        });
      });

      var S1 = evalPoly(rx, 1);
      var S3 = evalPoly(rx, 3);
      var out = document.getElementById('l102-out');

      if (S1 === 0 && S3 === 0) {
        var nE = errArr.reduce(function(a,b){return a+b;},0);
        out.innerHTML = 'シンドローム: S₁ = <b>0</b>, S₃ = <b>0</b> → ' + (nE === 0 ? '<span class="ok">✓ 誤りなし！</span> 好きなビットを<strong>2箇所まで</strong>クリックして壊してみてください。' : '<span class="warn">⚠ 3ビット以上の誤りで検出限界を超えました</span>');
        return;
      }

      // Peterson's method for t=2 binary BCH:
      // sigma(z) = 1 + sigma1*z + sigma2*z^2, sigma1 = S1, sigma2 = (S1^3 + S3) / S1
      var s1Cube = gMul(gMul(S1, S1), S1);
      var sigma1 = S1;
      var sigma2 = S1 === 0 ? 0 : gMul(s1Cube ^ S3, gInv(S1));

      // Chien search: find roots of 1 + sigma1 * alpha^(-j) + sigma2 * alpha^(-2j) = 0
      var found = [];
      for (var j = 0; j < 15; j++) {
        var z = expT[(15 - j) % 15];
        var val = 1 ^ gMul(sigma1, z) ^ gMul(sigma2, gMul(z, z));
        if (val === 0) found.push(j);
      }

      var nErr = errArr.reduce(function(a,b){return a+b;},0);
      out.innerHTML =
        'シンドローム: S₁ = <code>' + S1.toString(2).padStart(4,'0') + '</code> (α<sup>' + (S1?logT[S1]:'−') + '</sup>), ' +
        'S₃ = <code>' + S3.toString(2).padStart(4,'0') + '</code><br>' +
        '誤り位置多項式 σ(z) = 1 + σ₁z + σ₂z² （σ₁=' + S1 + ', σ₂=' + sigma2 + '）<br>' +
        'チェン探索で見つかった壊れた桁: ' + (found.length ? '<span class="hi">' + found.map(function(p){return 'x^' + p;}).join(', ') + '</span>' : '<span class="warn">解なし（3ビット以上の誤り）</span>') +
        (nErr <= 2 && found.length === nErr ? ' → <span class="ok">★ 完璧に特定！自動修復できます！</span>' : (nErr > 2 ? ' <span class="warn">（2ビット訂正の限界超過）</span>' : ''));
    }

    document.getElementById('l102-fix').addEventListener('click', function(){
      var rx = cwArr.map(function(b, i){ return b ^ errArr[i]; });
      var S1 = evalPoly(rx, 1), S3 = evalPoly(rx, 3);
      if (S1 === 0 && S3 === 0) return;
      var sigma1 = S1, sigma2 = S1 === 0 ? 0 : gMul(gMul(gMul(S1, S1), S1) ^ S3, gInv(S1));
      for (var j = 0; j < 15; j++) {
        var z = expT[(15 - j) % 15];
        if ((1 ^ gMul(sigma1, z) ^ gMul(sigma2, gMul(z, z))) === 0) errArr[14 - j] ^= 1;
      }
      renderBCH();
    });
    document.getElementById('l102-reset').addEventListener('click', function(){ errArr = new Array(15).fill(0); renderBCH(); });
    renderBCH();
  }
})();
