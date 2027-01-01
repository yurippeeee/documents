// Chapter 15 Interactive Labs (Each lab in its own isolated scope):
// 1. Fast Modular Exponentiation (moved from Ch 01 to where large powers are actually needed!)
// 2. Euler's Totient Function φ(n) Grid & Euler's Theorem check
// 3. Chinese Remainder Theorem (CRT) Solver
// 4. Miller-Rabin Primality Test
(function(){
  // --- LAB 1: Fast Modular Exponentiation (Square-and-Multiply visual shortcut) ---
  (function(){
    var out = document.getElementById('l150-out');
    if (!out) return;
    var bEl = document.getElementById('l150-base'), eEl = document.getElementById('l150-exp'), mEl = document.getElementById('l150-mod');
    var vis = document.getElementById('l150-vis');

    function updPow(){
      var base = Math.max(1, parseInt(bEl.value, 10) || 3);
      var exp = Math.max(1, Math.min(4095, parseInt(eEl.value, 10) || 13));
      var mod = Math.max(2, parseInt(mEl.value, 10) || 17);
      var bits = exp.toString(2);

      var cur = base % mod, acc = 1, cards = [], picked = [];
      for (var k = 0; k < bits.length; k++) {
        var bit = (exp >> k) & 1;
        var p2 = 1 << k;
        if (bit) { acc = (acc * cur) % mod; picked.push({p2: p2, val: cur}); }
        cards.push({k: k, p2: p2, val: cur, bit: bit});
        cur = (cur * cur) % mod;
      }

      var html = '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">';
      cards.forEach(function(c, idx){
        html += '<div style="padding:.5rem .7rem;border-radius:10px;border:1.8px solid ' + (c.bit ? 'var(--accent)' : 'var(--line)') + ';background:' + (c.bit ? 'var(--accent-soft)' : 'var(--surface)') + ';font-family:var(--mono);font-size:.82rem;text-align:center;min-width:86px">' +
          '<div style="font-size:.7rem;color:var(--muted)">' + base + '<sup>' + c.p2 + '</sup> mod ' + mod + '</div>' +
          '<div style="font-size:1.1rem;font-weight:800;color:' + (c.bit ? 'var(--accent)' : 'var(--muted)') + '">' + c.val + '</div>' +
          '<div style="font-size:.7rem;font-weight:700;color:' + (c.bit ? 'var(--green)' : 'var(--faint)') + '">' + (c.bit ? '★ 採用' : '使わない') + '</div></div>';
        if (idx < cards.length - 1) html += '<span style="color:var(--muted);font-family:var(--mono);font-size:.75rem">2乗→</span>';
      });
      html += '</div>';
      vis.innerHTML = html;

      var decomp = picked.map(function(p){ return p.p2; }).reverse().join(' + ');
      var mulStr = picked.map(function(p){ return p.val; }).reverse().join(' × ');
      var naive = Math.max(1, exp - 1);
      var fast = (cards.length - 1) + Math.max(0, picked.length - 1);

      out.innerHTML =
        '① 指数 ' + exp + ' を「2のべき乗の足し算」に分解: <b>' + exp + ' = <span class="vi">' + decomp + '</span></b>（2進数 <code>' + bits + '</code>）<br>' +
        '② 採用したカードだけ掛け算: <b>(' + mulStr + ') mod ' + mod + ' = <span class="hi">' + acc + '</span></b><br>' +
        '③ 掛け算の回数: 愚直だと <b>' + naive + ' 回</b> → 繰り返し二乗法ならたった <span class="ok">' + fast + ' 回</span>！';
    }
    [bEl, eEl, mEl].forEach(function(el){ el.addEventListener('input', updPow); });
    updPow();
  })();

  // --- LAB 2: Euler's Totient Function φ(n) Grid ---
  (function(){
    var phiGrid = document.getElementById('l151-grid');
    if (!phiGrid) return;
    var nEl = document.getElementById('l151-n'), nV = document.getElementById('l151-nv'), out1 = document.getElementById('l151-out');
    function updPhi(){
      var n = +nEl.value;
      nV.textContent = n;
      var coprimes = [];
      var html = '<div style="display:flex;flex-wrap:wrap;gap:5px">';
      for (var k = 1; k <= n; k++) {
        var ok = CV.gcd(k, n) === 1;
        if (ok) coprimes.push(k);
        html += '<div class="mat-cell ' + (ok ? 'one' : '') + '" style="width:34px;height:32px;opacity:' + (ok ? '1' : '0.4') + '">' + k + '</div>';
      }
      html += '</div>';
      phiGrid.innerHTML = html;

      var phi = coprimes.length;
      var testA = coprimes.length > 1 ? coprimes[1] : 1;
      var chk = CV.modPow(testA, phi, n);
      out1.innerHTML = 'n = <b>' + n + '</b> と互いに素な数の個数: <span class="hi">φ(' + n + ') = ' + phi + '</span>' +
        (CV.isPrime(n) ? ' <span class="ok">（素数なので φ(p) = p − 1！）</span>' : '') +
        '<br>オイラーの定理の検算: 互いに素な数 a = ' + testA + ' に対し、<b>' + testA + '<sup>' + phi + '</sup> mod ' + n + ' = <span class="ok">' + chk + '</span></b>';
    }
    nEl.addEventListener('input', updPhi);
    updPhi();
  })();

  // --- LAB 3: Chinese Remainder Theorem (CRT) Solver (mod 3, 5, 7 -> mod 105) ---
  (function(){
    var crtOut = document.getElementById('l152-out');
    if (!crtOut) return;
    var r3 = document.getElementById('l152-r3'), r5 = document.getElementById('l152-r5'), r7 = document.getElementById('l152-r7');
    var v3 = document.getElementById('l152-v3'), v5 = document.getElementById('l152-v5'), v7 = document.getElementById('l152-v7');
    function updCRT(){
      var a = +r3.value, b = +r5.value, c = +r7.value;
      v3.textContent = a; v5.textContent = b; v7.textContent = c;
      var x = (a * 70 + b * 21 + c * 15) % 105;
      crtOut.innerHTML =
        '連立条件: x ≡ <b>' + a + '</b> (mod 3),  x ≡ <b>' + b + '</b> (mod 5),  x ≡ <b>' + c + '</b> (mod 7)<br>' +
        'CRT公式: x = (' + a + '×70 + ' + b + '×21 + ' + c + '×15) mod 105 = <span class="hi">' + x + '</span><br>' +
        '<span class="ok">✓ 検算:</span> ' + x + ' ÷ 3 = 余り ' + (x % 3) + ' ／ ÷ 5 = 余り ' + (x % 5) + ' ／ ÷ 7 = 余り ' + (x % 7) + '（0〜104の中に答えは必ずただ1つ！）';
    }
    [r3, r5, r7].forEach(function(el){ el.addEventListener('input', updCRT); });
    updCRT();
  })();

  // --- LAB 4: Miller-Rabin Primality Test ---
  (function(){
    var mrOut = document.getElementById('l153-out');
    if (!mrOut) return;
    var mrN = document.getElementById('l153-n'), mrTbl = document.getElementById('l153-tbl');
    function runMR(){
      var n = Math.max(5, parseInt(mrN.value, 10) || 561);
      if (n % 2 === 0) n++;
      var d = n - 1, s = 0;
      while (d % 2 === 0) { d /= 2; s++; }
      var bases = [2, 3, 5, 7].filter(function(a){ return a < n - 1; });
      var allPass = true;
      var html = '<table class="dtbl"><thead><tr><th class="c nw">底 a</th><th class="c nw">a<sup>d</sup></th><th>2乗の連鎖</th><th class="c nw">判定</th></tr></thead><tbody>';
      bases.forEach(function(a){
        var x = CV.modPow(a, d, n);
        var chain = [x];
        var pass = (x === 1 || x === n - 1);
        for (var r = 1; r < s && !pass; r++) {
          x = (x * x) % n;
          chain.push(x);
          if (x === n - 1) pass = true;
        }
        if (!pass) allPass = false;
        html += '<tr><td class="k c nw">' + a + '</td><td class="c nw"><code>' + chain[0] + '</code></td><td><code>' + chain.join(' → ') + '</code></td><td class="c nw">' +
          (pass ? '<span class="mk-ok">通過</span>' : '<span class="mk-ng">合成数</span>') + '</td></tr>';
      });
      html += '</tbody></table>';
      mrTbl.innerHTML = html;

      var realP = CV.isPrime(n);
      mrOut.innerHTML = 'n − 1 = ' + (n - 1) + ' = 2<sup>' + s + '</sup> × ' + d + '<br>' +
        (allPass ? '<span class="ok">★ すべての底を通過 → 確率的素数！</span>' : '<span class="warn">✗ 合成数と確定！</span>（カーマイケル数 561 も一発で見抜きます！）') +
        '  （実際の判定: ' + (realP ? '素数' : '合成数') + '）';
    }
    mrN.addEventListener('input', runMR);
    document.querySelectorAll('.mr-preset').forEach(function(b){
      b.addEventListener('click', function(){ mrN.value = b.getAttribute('data-n'); runMR(); });
    });
    runMR();
  })();
})();
