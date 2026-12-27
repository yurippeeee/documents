// Chapter 11 Interactive Labs: Reed-Solomon Polynomial Interpolation & Interleaving Burst Demo
(function(){
  // --- LAB 1: Reed-Solomon Intuition via Polynomial Interpolation ---
  var rsCanvas = document.getElementById('l111-canvas');
  if (rsCanvas) {
    // True quadratic polynomial: f(x) = 0.25*x^2 - 1.2*x + 2.8 (3 coeffs -> 3 data symbols, 7 transmitted points!)
    var xs = [0, 1, 2, 3, 4, 5, 6];
    function fTrue(x){ return 0.28 * (x - 3) * (x - 3) + 1.1 + 0.18 * (x - 3); }
    var ys = xs.map(fTrue);
    var erased = [false, false, true, false, true, false, false]; // 2 points erased initially

    function lagrange(pts, x){
      var sum = 0;
      for (var i = 0; i < pts.length; i++) {
        var term = pts[i][1];
        for (var j = 0; j < pts.length; j++) {
          if (i !== j) term *= (x - pts[j][0]) / (pts[i][0] - pts[j][0]);
        }
        sum += term;
      }
      return sum;
    }

    function toPx(x, y){
      return [65 + x * 85, 225 - y * 44];
    }

    function drawRS(){
      var ctx = CV.setupCanvas(rsCanvas, 640, 265);
      var bg = CV.css('--surface2'), ink = CV.css('--ink'), muted = CV.css('--muted'), line = CV.css('--line');
      var acc = CV.css('--accent'), amb = CV.css('--amber'), rose = CV.css('--rose');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, 640, 265);

      // Grid
      ctx.strokeStyle = line; ctx.lineWidth = 1;
      for (var g = 0; g <= 4; g++) {
        var gy = 225 - g * 44;
        ctx.beginPath(); ctx.moveTo(45, gy); ctx.lineTo(605, gy); ctx.stroke();
      }

      var alive = [];
      xs.forEach(function(x, i){ if (!erased[i]) alive.push([x, ys[i]]); });
      var canRecover = alive.length >= 3;

      // Draw true curve (faint)
      ctx.beginPath();
      for (var t = 0; t <= 120; t++) {
        var x = t / 20, p = toPx(x, fTrue(x));
        if (t === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]);
      }
      ctx.strokeStyle = line; ctx.lineWidth = 2; ctx.setLineDash([4, 4]); ctx.stroke(); ctx.setLineDash([]);

      // Draw recovered curve if >= 3 points survive (take first 3 surviving points -> exact quadratic!)
      if (canRecover) {
        var base3 = alive.slice(0, 3);
        ctx.beginPath();
        for (var t2 = 0; t2 <= 120; t2++) {
          var x2 = t2 / 20, p2 = toPx(x2, lagrange(base3, x2));
          if (t2 === 0) ctx.moveTo(p2[0], p2[1]); else ctx.lineTo(p2[0], p2[1]);
        }
        ctx.strokeStyle = acc; ctx.lineWidth = 3; ctx.stroke();
      }

      // Draw 7 sample points
      xs.forEach(function(x, i){
        var p = toPx(x, ys[i]);
        ctx.beginPath(); ctx.arc(p[0], p[1], 13, 0, Math.PI * 2);
        if (erased[i]) {
          ctx.fillStyle = canRecover ? CV.css('--amber-soft') : CV.css('--rose-soft');
          ctx.strokeStyle = canRecover ? amb : rose;
          ctx.lineWidth = 2.4; ctx.setLineDash([3, 3]); ctx.fill(); ctx.stroke(); ctx.setLineDash([]);
          ctx.fillStyle = canRecover ? amb : rose;
          ctx.font = '800 13px ' + CV.css('--mono'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(canRecover ? '✓' : '×', p[0], p[1]);
        } else {
          ctx.fillStyle = acc; ctx.fill();
          ctx.fillStyle = '#061314';
          ctx.font = '800 11px ' + CV.css('--mono'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('P' + i, p[0], p[1]);
        }
        ctx.fillStyle = muted; ctx.font = '600 11px ' + CV.css('--mono');
        ctx.textAlign = 'center';
        ctx.fillText('x=' + x, p[0], 246);
      });

      var out = document.getElementById('l111-out');
      var lost = 7 - alive.length;
      if (canRecover) {
        out.innerHTML = '元の情報＝2次曲線（3点で完全に決まる）を <b>7点</b> に冗長化して送信！<br>' +
          'いま <b>' + lost + ' 点</b>が欠損（クリックで増減可）→ 残存 <b>' + alive.length + ' 点 ≥ 3</b> なので、<span class="ok">★ ラグランジュ補間で消えた点も100%完全復元！</span>';
      } else {
        out.innerHTML = '残存点が <b>' + alive.length + ' 点（3点未満）</b>になりました → <span class="warn">2次曲線が一意に決まらず復元不能！</span>（最低 k = 3 点が必要）';
      }
    }

    rsCanvas.addEventListener('click', function(ev){
      var rect = rsCanvas.getBoundingClientRect();
      var mx = (ev.clientX - rect.left) * (640 / rect.width);
      var my = (ev.clientY - rect.top) * (265 / rect.height);
      xs.forEach(function(x, i){
        var p = toPx(x, ys[i]);
        if (Math.hypot(mx - p[0], my - p[1]) <= 22) {
          erased[i] = !erased[i]; drawRS();
        }
      });
    });
    document.getElementById('l111-reset').addEventListener('click', function(){ erased = [false,false,false,false,false,false,false]; drawRS(); });
    window.addEventListener('cv-theme-change', drawRS);
    drawRS();
  }

  // --- LAB 2: Burst Error vs Interleaving Visualizer ---
  var ilBox = document.getElementById('l112-vis');
  if (ilBox) {
    var burstPos = document.getElementById('l112-pos'), burstLen = document.getElementById('l112-len');
    var vPos = document.getElementById('l112-pv'), vLen = document.getElementById('l112-lv'), out2 = document.getElementById('l112-out');

    function renderIL(){
      var pos = +burstPos.value, len = +burstLen.value;
      vPos.textContent = pos; vLen.textContent = len + ' バイト';
      // 4 RS blocks (A, B, C, D), each 4 bytes long (16 bytes total), each block can correct 1 byte error!
      var cols = ['var(--accent)', 'var(--blue)', 'var(--violet)', 'var(--amber)'];
      var names = ['A', 'B', 'C', 'D'];

      // Normal order: A0 A1 A2 A3 B0 B1 B2 B3 C0 C1 C2 C3 D0 D1 D2 D3
      // Interleaved:  A0 B0 C0 D0 A1 B1 C1 D1 A2 B2 C2 D2 A3 B3 C3 D3
      var normErr = [0,0,0,0], ilErr = [0,0,0,0];
      var hNorm = '', hIL = '';
      for (var i = 0; i < 16; i++) {
        var hit = (i >= pos && i < pos + len);
        var nb = Math.floor(i / 4), ni = i % 4;
        if (hit) normErr[nb]++;
        var ib = i % 4, ii = Math.floor(i / 4);
        if (hit) ilErr[ib]++;

        hNorm += '<div style="padding:5px 2px;border-radius:6px;text-align:center;font-family:var(--mono);font-size:.74rem;font-weight:700;border:1.5px solid ' + (hit ? 'var(--rose)' : cols[nb]) + ';background:' + (hit ? 'var(--rose-soft);color:var(--rose)' : 'var(--surface)') + '">' + names[nb] + ni + '</div>';
        hIL += '<div style="padding:5px 2px;border-radius:6px;text-align:center;font-family:var(--mono);font-size:.74rem;font-weight:700;border:1.5px solid ' + (hit ? 'var(--rose)' : cols[ib]) + ';background:' + (hit ? 'var(--rose-soft);color:var(--rose)' : 'var(--surface)') + '">' + names[ib] + ii + '</div>';
      }

      var normFail = normErr.filter(function(e){return e > 1;}).length;
      var ilFail = ilErr.filter(function(e){return e > 1;}).length;

      ilBox.innerHTML =
        '<div style="font-size:.8rem;color:var(--muted);margin-bottom:4px">① そのまま送信（赤＝CDの傷・連続バースト誤り）</div>' +
        '<div style="display:grid;grid-template-columns:repeat(16,1fr);gap:3px;margin-bottom:12px">' + hNorm + '</div>' +
        '<div style="font-size:.8rem;color:var(--muted);margin-bottom:4px">② インターリーブして送信（順番をシャッフルして並べ替え）</div>' +
        '<div style="display:grid;grid-template-columns:repeat(16,1fr);gap:3px">' + hIL + '</div>';

      out2.innerHTML = '各ブロックの訂正限界＝<strong>1バイト</strong>としたとき:<br>' +
        '① そのまま送信: ブロック別破損数 [' + normErr.join(', ') + '] → ' + (normFail ? '<span class="warn">✗ ' + normFail + ' ブロックが訂正不能でデータ消失！</span>' : '<span class="ok">✓ 全復元</span>') + '<br>' +
        '② インターリーブ: ブロック別破損数 [' + ilErr.join(', ') + '] → ' + (ilFail ? '<span class="warn">✗ ' + ilFail + ' ブロックが限界超過</span>' : '<span class="ok">★ 4バイト連続破壊が各ブロック1バイトに分散され、全ブロック100%修復！</span>');
    }
    burstPos.addEventListener('input', renderIL);
    burstLen.addEventListener('input', renderIL);
    renderIL();
  }
})();
