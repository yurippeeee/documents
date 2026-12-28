// Chapter 07 Interactive Labs: Linear Code Encoder (G) & Syndrome Fingerprint (H)
(function(){
  // Systematic (7,4) Linear Code G = [I_4 | P], H = [P^T | I_3]
  var P = [
    [1, 1, 0],
    [1, 0, 1],
    [0, 1, 1],
    [1, 1, 1]
  ];
  var H = [
    [1, 1, 0, 1, 1, 0, 0],
    [1, 0, 1, 1, 0, 1, 0],
    [0, 1, 1, 1, 0, 0, 1]
  ];

  var u = [1, 0, 1, 1];
  var errMask = [0, 0, 0, 0, 0, 0, 0];

  var encBox = document.getElementById('l71-bits');
  var decBox = document.getElementById('l72-bits');
  if (!encBox && !decBox) return;

  function encode(bits){
    var p0 = bits[0] ^ bits[1] ^ bits[3];
    var p1 = bits[0] ^ bits[2] ^ bits[3];
    var p2 = bits[1] ^ bits[2] ^ bits[3];
    return [bits[0], bits[1], bits[2], bits[3], p0, p1, p2];
  }

  function renderAll(){
    var cw = encode(u);
    var rx = cw.map(function(b, i){ return b ^ errMask[i]; });

    // LAB 1: Encoder
    if (encBox) {
      var h1 = '';
      u.forEach(function(b, i){
        h1 += '<button class="bit-btn ' + (b ? 'one' : '') + '" data-u="' + i + '">' + b + '<small>u' + (i + 1) + '</small></button>';
      });
      encBox.innerHTML = h1;
      encBox.querySelectorAll('button').forEach(function(btn){
        btn.addEventListener('click', function(){
          u[+btn.getAttribute('data-u')] ^= 1;
          renderAll();
        });
      });

      var cwHtml = '';
      cw.forEach(function(b, i){
        var isP = i >= 4;
        cwHtml += '<div class="bit-btn ' + (b ? 'one ' : '') + (isP ? 'parity' : '') + '" style="cursor:default">' + b + '<small>' + (isP ? 'p' + (i - 3) : 'd' + (i + 1)) + '</small></div>';
      });
      document.getElementById('l71-cw').innerHTML = cwHtml;
      document.getElementById('l71-out').innerHTML =
        'パリティ計算（XOR）: p₁ = u₁⊕u₂⊕u₄ = <b>' + cw[4] + '</b> ／ p₂ = u₁⊕u₃⊕u₄ = <b>' + cw[5] + '</b> ／ p₃ = u₂⊕u₃⊕u₄ = <b>' + cw[6] + '</b><br>' +
        '送信する符号語 c = u·G = <span class="hi">' + cw.join('') + '</span>（前4bitが元データ、後3bitが検査ビット）';
    }

    // LAB 2: Syndrome Checker
    if (decBox) {
      var h2 = '';
      rx.forEach(function(b, i){
        var isErr = errMask[i] === 1;
        h2 += '<button class="bit-btn ' + (isErr ? 'err' : (b ? 'one' : '')) + (i >= 4 ? ' parity' : '') + '" data-e="' + i + '">' + b + '<small>r' + (i + 1) + '</small></button>';
      });
      decBox.innerHTML = h2;
      decBox.querySelectorAll('button').forEach(function(btn){
        btn.addEventListener('click', function(){
          errMask[+btn.getAttribute('data-e')] ^= 1;
          renderAll();
        });
      });

      // Compute syndrome s = H * rx^T
      var syn = [0, 0, 0];
      for (var r = 0; r < 3; r++) {
        var acc = 0;
        for (var c = 0; c < 7; c++) acc ^= (H[r][c] & rx[c]);
        syn[r] = acc;
      }

      // Match column of H
      var matchCol = -1;
      for (var c2 = 0; c2 < 7; c2++) {
        if (H[0][c2] === syn[0] && H[1][c2] === syn[1] && H[2][c2] === syn[2]) matchCol = c2;
      }

      // Render H matrix with highlighted matching column
      var mh = '<div class="mat-grid" style="grid-template-columns:repeat(8, minmax(32px,auto))">';
      mh += '<div class="mat-cell hd">H</div>';
      for (var c3 = 0; c3 < 7; c3++) mh += '<div class="mat-cell hd' + (c3 === matchCol ? ' hi' : '') + '">列' + (c3 + 1) + '</div>';
      for (var r2 = 0; r2 < 3; r2++) {
        mh += '<div class="mat-cell hd">s' + (r2 + 1) + '=' + syn[r2] + '</div>';
        for (var c4 = 0; c4 < 7; c4++) {
          var cls = c4 === matchCol ? 'hi' : (H[r2][c4] ? 'one' : '');
          mh += '<div class="mat-cell ' + cls + '">' + H[r2][c4] + '</div>';
        }
      }
      mh += '</div>';
      document.getElementById('l72-hmat').innerHTML = mh;

      var nErr = errMask.reduce(function(a, b){ return a + b; }, 0);
      var msg = '';
      if (syn[0] === 0 && syn[1] === 0 && syn[2] === 0) {
        msg = nErr === 0
          ? '<span class="ok">✓ 誤りなし（s = 000）</span>。好きなビットをクリックして通信ノイズを発生させてみてください！'
          : '<span class="warn">⚠ 見逃し発生！</span> ' + nErr + 'ビット同時反転で別の符号語に化けたため s = 000 になりました。';
      } else {
        msg = 'シンドローム s = <span class="am">' + syn.join('') + '</span> → 検査行列 H の <span class="hi">第 ' + (matchCol + 1) + ' 列</span> と完全一致！' +
          (nErr === 1 ? ' <span class="ok">（壊れた場所 r' + (matchCol + 1) + ' を一発特定！）</span>' : ' <span class="warn">（2ビット以上壊れたため誤訂正が起きます）</span>');
      }
      document.getElementById('l72-out').innerHTML = msg;
    }
  }

  var clr = document.getElementById('l72-clear');
  if (clr) clr.addEventListener('click', function(){ errMask = [0,0,0,0,0,0,0]; renderAll(); });
  renderAll();
})();
