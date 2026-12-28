// Chapter 02 Interactive Labs: Cayley Table Checker & Cyclic Rotation Group
(function(){
  // --- LAB 1: Cayley Table Explorer ---
  (function(){
  var tblBox = document.getElementById('l21-tbl');
  if (tblBox) {
    var selN = document.getElementById('l21-n'), vN = document.getElementById('l21-nv'), selOp = document.getElementById('l21-op');
    var badgesBox = document.getElementById('l21-badges'), out = document.getElementById('l21-out');
    function render(){
      var n = +selN.value, op = selOp.value;
      if (vN) vN.textContent = n + (CV.isPrime(n) ? '（素数）' : '（合成数）');
      var elems = [];
      for (var i = (op === 'mul_nz' ? 1 : 0); i < n; i++) elems.push(i);
      var sz = elems.length;
      var sym = op === 'add' ? '+' : '×';
      var identity = op === 'add' ? 0 : 1;

      var closed = true, hasAllInv = true, zeroDiv = [];
      var cellW = sz >= 11 ? '26px' : '32px';
      var html = '<div class="mat-grid" style="grid-template-columns:repeat(' + (sz + 1) + ', minmax(' + cellW + ',auto))">';
      html += '<div class="mat-cell hd">' + sym + '</div>';
      elems.forEach(function(b){ html += '<div class="mat-cell hd">' + b + '</div>'; });

      elems.forEach(function(a){
        html += '<div class="mat-cell hd">' + a + '</div>';
        var rowHasId = false;
        elems.forEach(function(b){
          var v = op === 'add' ? (a + b) % n : (a * b) % n;
          if (elems.indexOf(v) === -1) closed = false;
          if (v === identity) rowHasId = true;
          if (op !== 'add' && a !== 0 && b !== 0 && v === 0) zeroDiv.push(a + '×' + b + '=0');
          var cls = v === identity ? 'one' : (v === 0 && op !== 'add' ? 'zero' : '');
          html += '<div class="mat-cell ' + cls + '" title="' + a + ' ' + sym + ' ' + b + ' ≡ ' + v + ' (mod ' + n + ')">' + v + '</div>';
        });
        if (!rowHasId) hasAllInv = false;
      });
      html += '</div>';
      tblBox.innerHTML = html;

      var isGroup = closed && hasAllInv;
      var isPrime = CV.isPrime(n);
      var isRing = n >= 2;
      var isField = isPrime;

      // Find an example zero divisor for composite n even if current view is addition
      var zdSample = zeroDiv.slice(0, 3);
      if (!isPrime && zdSample.length === 0) {
        for (var x = 2; x < n && zdSample.length < 2; x++) {
          for (var y = x; y < n && zdSample.length < 2; y++) {
            if ((x * y) % n === 0) zdSample.push(x + '×' + y + '≡0');
          }
        }
      }

      var opName = op === 'add' ? '加算 (+)' : (op === 'mul_nz' ? '0以外の乗算 (×)' : '0を含む乗算 (×)');
      if (badgesBox) {
        var card = function(title, ok, desc){
          var bd = ok ? 'var(--accent)' : 'var(--rose)';
          var bg = ok ? 'var(--accent-soft)' : 'var(--rose-soft)';
          var col = ok ? 'var(--accent)' : 'var(--rose)';
          return '<div class="sum-card" style="border-color:' + bd + ';background:' + bg + '">' +
            '<b style="color:' + col + '">' + title + '：' + (ok ? '✓ 該当' : '✗ 非該当') + '</b>' +
            '<p style="color:var(--ink)">' + desc + '</p></div>';
        };
        var gDesc = isGroup
          ? '「' + opName + '」は閉じており、単位元 ' + identity + ' と全員の逆元があります。'
          : (op === 'mul' ? '0 に何を掛けても 1 にならず、0 の逆元がないため群になりません。' : '0 が出て閉じない・逆元がない数があるため群になりません。');
        var rDesc = 'Z_' + n + ' は (＋) が群で、(×) も閉じて分配法則を満たすため常に環になります。';
        var fDesc = isField
          ? '法 ' + n + ' は素数！＋でも 0以外の×でも群になり、四則演算ぜんぶOKの「体」です。'
          : '法 ' + n + ' は合成数（ゼロ因子例: ' + zdSample.join(', ') + '）。0以外の×が群にならず環止まりです。';
        badgesBox.innerHTML =
          card('① 群（' + opName + '）', isGroup, gDesc) +
          card('② 環（Z_' + n + ' 全体）', isRing, rDesc) +
          card('③ 体（Z_' + n + ' 全体）', isField, fDesc);
      }

      out.innerHTML = '法 <b>n = ' + n + '</b>（' + (isPrime ? '<span class="ok">素数</span>' : '<span class="warn">合成数</span>') + '） ／ ' +
        '表示中「' + opName + '」: ' + (isGroup ? '<span class="ok">群 ✓</span>' : '<span class="warn">群 ✗</span>') +
        ' ／ Z_' + n + ' 全体: <span class="hi">環 ✓</span> ・ ' + (isField ? '<span class="ok">体 ✓（GF(' + n + ')）</span>' : '<span class="warn">体 ✗</span>');
    }
    selN.addEventListener('input', render);
    selOp.addEventListener('change', render);
    render();
  }
  })();

  // Polygon rotation group & Lagrange's theorem moved to Chapter 03 where cycle orders & Fermat's little theorem appear.
})();
